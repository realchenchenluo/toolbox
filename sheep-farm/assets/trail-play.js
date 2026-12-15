(function(root){
  'use strict';
  var engine=root.FarmTrails, levels=engine.levels, friends=engine.friends;
  var arrows={left:'←',up:'↑',down:'↓',right:'→'}, words={left:'左',up:'上',down:'下',right:'右'};
  var seasons=['spring','summer','autumn','winter'];
  function img(id){return '<img alt="" src="./assets/pal-'+id+'.png">';}
  function rating(n){return '★★★'.slice(0,n)+'☆☆☆'.slice(n);}
  function button(action,label,disabled){
    return '<button type="button" data-trail="'+action+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
  }
  function create(api){
    var byId=function(id){return document.getElementById(id);};
    var modal=byId('modal'),body=byId('modal-body'),current=-1,history=[],flock=[],start=null,paused=null;
    function data(){return api.state().trails;}
    function active(){return !modal.hidden&&modal.classList.contains('trail-open');}
    function panel(title,copy,html){
      modal.classList.add('trail-open');
      byId('modal-kicker').textContent='牧羊小径';
      byId('modal-title').textContent=title;
      byId('modal-copy').textContent=copy;
      body.innerHTML=html;
      api.reset();
      modal.hidden=false;
      modal.querySelector('.modal-close').focus({preventScroll:true});
    }
    function hub(){
      current=-1;
      var save=data(),total=save.best.reduce(function(s,v,i){return s+engine.stars(levels[i],v);},0);
      var html='<div class="trail-summary"><strong>归途 '+save.best.length+' / 12</strong><b>★ '+total+' / 36</b></div><div class="trail-levels">';
      levels.forEach(function(level,i){
        var locked=i>save.best.length;
        html+=button('level-'+i,'<span class="season-'+seasons[Math.floor(i/3)]+'"></span><strong>'+(i+1)+' '+level.name+'</strong><small>'+(locked?'待解锁':save.best[i]?rating(engine.stars(level,save.best[i]))+' '+save.best[i]+' 步':'出发 →')+'</small>',locked);
      });
      html+='</div><div class="trail-summary"><strong>草场伙伴</strong>'+(save.pal?button('rest','回窝休息'):'')+'</div><div class="trail-friends">';
      friends.forEach(function(p){
        var ready=p.need<=save.best.length;
        html+=button('pick-'+p.id,img(p.id)+'<strong>'+p.name+'</strong><small>'+(ready?save.pal===p.id?'陪伴中':'去草场':'过第 '+p.need+' 关')+'</small>',!ready);
      });
      panel('牧羊小径','把羊赶回红屋顶的小屋，沿途结识新伙伴。',html+'</div>');
    }
    function launch(index,resume){
      if(!levels[index]||index>data().best.length)return;
      current=index;
      if(resume){flock=paused.flock;history=paused.history;}
      else {flock=levels[index].sheep.slice();history=[];}
      paused=null;
      var b=levels[index];
      var html='<div class="trail-top">'+button('hub','选关')+'<strong id="trail-steps"></strong><span>三星 '+b.par+' 步</span></div>'+
      '<div class="trail-board season-'+seasons[Math.floor(index/3)]+'" id="trail-board" aria-label="赶羊棋盘">';
      for(var i=0;i<25;i++)html+='<div class="trail-cell'+(i===b.home?' trail-barn':b.rocks.indexOf(i)>=0?' trail-rock':'')+'"></div>';
      flock.forEach(function(_,n){html+='<img alt="小羊" class="trail-lamb" src="./assets/sheep/young-'+['normal','peach','mint'][n]+'-wool-idle.png">';});
      html+='</div><div id="trail-result" role="status"></div><div id="trail-input"><div class="trail-arrows">';
      Object.keys(arrows).forEach(function(k){html+='<button type="button" data-trail="'+k+'" title="向'+words[k]+'" aria-label="向'+words[k]+'">'+arrows[k]+'</button>';});
      html+='</div><div class="trail-tools">'+button('undo','撤销')+button('reset','重来')+button('hint','提示')+'</div></div>';
      panel('第 '+(index+1)+' 关 · '+b.name,'羊群同向跑，遇到石头、围栏或同伴才停下。',html);
      var board=byId('trail-board');
      board.addEventListener('touchstart',function(e){
        var t=e.touches[0];start=e.touches.length===1?[t.clientX,t.clientY]:null;
      },{passive:true});
      board.addEventListener('touchcancel',function(){start=null;});
      board.addEventListener('touchend',function(e){
        if(!start)return;
        var t=e.changedTouches[0],dx=t.clientX-start[0],dy=t.clientY-start[1];
        start=null;
        if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;
        act(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');
      },{passive:true});
      redraw('',true);
    }
    function redraw(message,initial){
      var b=levels[current],won=engine.home(flock);
      byId('trail-steps').textContent=history.length+' 步';
      body.querySelectorAll('.trail-lamb').forEach(function(node,i){
        var p=flock[i]===-1?b.home:flock[i];
        node.style.left=(p%5)*20+'%';
        node.style.top=Math.floor(p/5)*20+'%';
        node.style.opacity=flock[i]===-1?'0':'1';
      });
      byId('trail-input').hidden=won;
      body.querySelector('[data-trail="undo"]').disabled=!history.length;
      var result=byId('trail-result');
      result.textContent=message || (initial&&current===0?'先往上跑，再向右进屋。':'还有 '+flock.filter(function(p){return p>=0;}).length+' 只在外面');
      if(!won)return;
      var pal=engine.complete(data(),current,history.length);
      api.save();
      var last=current===levels.length-1;
      result.innerHTML='<strong>'+rating(engine.stars(b,history.length))+'  全部到家！</strong>'+
        (pal?'<div class="new-friend">'+img(pal.id)+pal.name+'来草场了</div>':'<div>最佳纪录 '+data().best[current]+' 步</div>')+
        '<div class="trail-tools">'+button('reset','再试一次')+button(last?'hub':'next',last?'查看星星':'下一关 →')+'</div>';
      result.querySelector('button:last-child').focus({preventScroll:true});
      result.scrollIntoView({block:'nearest'});
    }
    function act(k){
      if(!active()||!api.ready())return;
      if(k==='hub'){stash();hub();return;}
      if(k==='rest'||k.indexOf('pick-')===0){
        var friend=friends.find(function(p){return p.id===k.slice(5)&&p.need<=data().best.length;});
        if(!friend&&k!=='rest')return;
        data().pal=friend?friend.id:'';
        api.save();api.close();return;
      }
      if(k.indexOf('level-')===0){var n=Number(k.slice(6));launch(n,paused&&paused.index===n);return;}
      if(current<0)return;
      if(k==='reset'){launch(current);return;}
      if(engine.home(flock)){if(k==='next')launch(current+1);return;}
      var b=levels[current];
      if(k==='undo'&&history.length){flock=history.pop();redraw();return;}
      if(k==='hint'){
        var path=engine.solve(b,flock);
        redraw(path?'下一步往'+words[path[0]]+' '+arrows[path[0]]+'，最快还要 '+path.length+' 步':'这条路走不通了，撤销或重来吧。');return;
      }
      if(!arrows[k])return;
      if(history.length>=9999){redraw('步数已满，请重来。');return;}
      var next=engine.move(b,flock,k);
      if(next.join()===flock.join()){redraw('这边被挡住了，试试别的方向。');return;}
      history.push(flock);flock=next;
      redraw();
    }
    function stash(){
      if(current>=0&&!engine.home(flock))paused={index:current,history:history,flock:flock};
      current=-1;
    }
    document.addEventListener('keydown',function(e){
      if(!active()||current<0||e.altKey||e.ctrlKey||e.metaKey)return;
      var direction={ArrowLeft:'left',ArrowUp:'up',ArrowRight:'right',ArrowDown:'down'}[e.key];
      if(direction){e.preventDefault();if(!e.repeat)act(direction);}
    });
    return {
      open:function(){if(paused&&paused.index<=data().best.length)launch(paused.index,true);else if(!data().best.length)launch(0);else hub();},
      close:function(){stash();modal.classList.remove('trail-open');},
      act:act
    };
  }
  root.createTrailGame=create;
})(window);
