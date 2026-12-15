(function(root){
  'use strict';
  var rules=root.ValleyLife, friends=root.FarmTrails.friends;
  function byId(id){return document.getElementById(id);}
  function text(id,value){if(byId(id).textContent!==String(value))byId(id).textContent=value;}
  function image(id,path){if(byId(id).getAttribute('src')!==path)byId(id).src=path;}
  function art(idx){return '<img class="v-art" src="./assets/news-'+idx+'.png" alt="">';}
  function postcard(land,level){
    return '<div class="v-postcard" data-land="'+land+'" data-stage="'+level+'"></div>';
  }
  function create(io){
    var modal=byId('modal'),body=byId('modal-body'),page='',previous='',at=0;
    function btn(op,n,label,disabled,style){
      return '<button type="button" class="'+(style||'v-primary')+'" data-village="'+op+'" data-arg="'+io.esc(n)+'" data-for-day="'+io.state().day+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
    }
    function panel(title,copy,html){
      text('modal-title',title);text('modal-copy',copy);io.list(body,html);
    }
    function news(s){
      var t=rules.ticket(s,io),tomorrow=rules.events[rules.event({life:s.life,day:s.day+1})][0];
      var messages=[
        '麦田收割完了，邻居留了一捆新草给你。',
        '屋檐滴答作响，正好给羊群存点清水。',
        '山下织坊赶着做新毯子，愿意多付 15% 收一公斤毛。',
        '有只小羊在篱笆外打转。让它看看你和羊群有多亲近吧。',
        '今夜有流星划过。趁今天配种，小羊更容易长出稀有花色。',
        '商人的小车停在树下，愿意用草和水换一枚印花。'
      ];
      var extra=t.id===2?'仓库有 '+s.wool.toFixed(2)+' kg · 卖出只扣 1 kg。':t.id===3?'完成后，它会和家人一起回去。':t.id===4?'配种加成整天有效，和拾星分开计算。':'补给最多补到槽满。';
      var html='<div class="v-letter">'+art(t.id)+'<p>'+messages[t.id]+'</p><strong>'+t.detail+'</strong><small>'+extra+'</small></div>'+
        btn('event',t.id,t.label,!!t.blocked)+
        '<p class="v-foot">下一封来信 · '+tomorrow+'<br>每天清晨 06:00 换信。印花可用于训练伙伴或交换补给。</p>';
      if(t.id===4&&s.level>=6)html+=btn('go','breeding','前往育种棚',false,'v-secondary');
      panel('第 '+s.day+' 天 · '+t.title,'山谷印花 '+s.life.stamps+' 枚',html);
    }
    function cup(s){
      var round=rules.contest(s),type=round%3,info=rules.contests[type],done=s.life.cup===round;
      var html='<div class="v-podium">'+art(6)+'<div><strong>'+info[0]+' · '+rules.medal(s)+' 分夺冠</strong><small>'+info[1]+'。稀有花色另加 5 分，上限 100 分。</small></div></div>';
      if(s.level<2)html+='<p>升到 LV2 就能参赛。趁羊毛长满还没剪时，来看看谁的分数最高。</p>'+btn('go','upgrade','查看升级条件');
      else if(done)html+='<div class="v-win"><strong>'+s.life.score+' 分 · '+(s.life.score>=rules.medal(s)?'获得冠军，解锁'+info[2]+'缎带':'获得参赛纪念')+'</strong><small>下届 · '+rules.contests[(type+1)%3][0]+'</small></div>';
      else{
        html+='<p class="v-foot">选 1 只羊，按报名时的状态计分。参赛得 1 枚印花，夺冠共得 2 枚和一款缎带。羊会留在牧场。</p>';
        if(!s.sheep.length)html+='<p>先买一只羊仔再来吧。</p>';
        else {
          html+='<div class="v-entries">'+s.sheep.map(function(a,i){
            var score=rules.score(s,a);
            return '<div class="v-entry"><img src="'+io.esc(io.art(a))+'" alt=""><div><strong>'+io.label(a)+' #'+(i+1)+'</strong><small>★'+a.star+' · '+Math.floor(a.age)+' 日龄</small></div><b>'+score+' 分</b>'+btn('enter',a.id,'参赛',false,'v-small')+'</div>';
          }).join('')+'</div>';
        }
      }
      html+='<h3>我的奖杯</h3><div class="v-ribbons">'+rules.contests.map(function(c,i){
        var n=s.life.medals[i],wearing=s.life.ribbon===i+1;
        return btn('ribbon',wearing?0:i+1,'<i></i>'+c[2]+' × '+n+'<small>'+(wearing?'取下':n?'挂在牧场':'未赢得')+'</small>',!n,'v-ribbon');
      }).join('')+'</div>';
      panel('山谷赛会','每 3 天一届，每届一次 · 距下届 '+(3-s.day%3)+' 天',html);
    }
    function pals(s){
      var html=friends.map(function(f,i){
        var got=s.trails.best.length>=f.need,active=s.trails.pal===f.id,l=rules.palLevel(s,i),reason=rules.helper(s,io,i);
        var actions=!got?btn('go','trails','去赶羊',false,'v-small'):btn('pal',i,active?'回窝':'派上场',false,'v-small');
        var growth=got?(l===3?' · 满级':' · 经验 '+s.life.xp[i]%3+'/3'):' · 第 '+f.need+' 关';
        return '<section class="v-buddy"><div class="v-entry"><img alt="" src="./assets/pal-'+f.id+'.png"><div><strong>'+f.name+(got?' LV'+l:'')+'</strong><small>'+rules.skill(s,i)+growth+'</small></div>'+actions+'</div>'+
          (active?'<div class="v-pair">'+btn('work',i,reason||'帮我一次',!!reason)+(l<3?btn('train',i,'训练 · 2 枚',s.life.stamps<2,'v-secondary'):'')+'</div>':'')+'</section>';
      }).join('')+'<p class="v-foot">赶羊过关解锁伙伴。全队每天出勤一次，换伙伴也不会重置。出勤或训练各加 1 经验，每 3 经验升级。</p>';
      panel('草场伙伴','印花 '+s.life.stamps+' 枚 · '+(s.life.helped===s.day?'今天已出勤':'今天可以帮忙一次'),html);
    }
    function rares(s){
      var html='<div class="v-odds"><strong>下次配种 · '+rules.rate(s)+'% 变异</strong><small>平日 8%，流星日 16%。连续 9 次没出，第 10 次必出。当前已连续 '+s.life.misses+' 次没出。</small></div>';
      var ids=Object.keys(rules.mutations);
      function gallery(list){
        return '<div class="v-gallery">'+list.map(function(id){
          var m=rules.mutations[id],seen=s.life.seen.indexOf(id)>=0;
          var portrait=root.FarmSheepFrames.resolve('./assets/sheep/adult-normal-wool-idle-0.png',id);
          return '<div class="'+(seen?'found':'unknown')+'"><img data-coat="'+id+'" alt="" src="'+portrait+'"><strong>'+m[0]+'</strong><small>'+(seen?'已发现':m[2])+'</small></div>';
        }).join('')+'</div>';
      }
      html+=gallery(ids.slice(0,9))+'<p class="v-foot">配种时确定花色，出生时揭晓。保留原品种、能力和星级，参赛加 5 分。商店只卖原种。变异中当季限定占 22%，日月羊占 3%。</p>';
      html+=btn('go','breeding',s.level<6?'了解 LV6 育种棚':'去育种棚');
      html+='<h3>旅行限定</h3>'+gallery(ids.slice(9))+btn('open','map','打开地图',false,'v-secondary');
      panel('奇遇图鉴','已收集 '+s.life.seen.length+' / 12 种花色',html);
    }
    function map(s){
      var l=s.life.land,travel=s.retired&&s.retirementClaimed,b=rules.buildings;
      var html=postcard(l,s.level)+'<div class="v-build"><strong>'+rules.lands[l][0]+' · LV'+s.level+'</strong><small>'+ (l?'每天采集一次，三份特产能领养一只当地羊仔。':'已建成 '+b[s.level-1]+(s.level<8?'，下一级建造'+b[s.level]+'。':'，小镇竣工啦！'))+'</small></div>';
      if(!l&&s.level<8)html+=btn('go','upgrade','查看牧场升级');
      if(l&&travel){
        var item=rules.lands[l],amount=s.life.local[l-1],full=io.free()<=0;
        html+='<div class="v-pair">'+btn('gather',l,(s.life.gathered===s.day?'今天已采':amount>=99?'已满':'采集')+item[1]+' ×'+amount,s.life.gathered===s.day||amount>=99)+btn('adopt',l,full?'羊圈已满':'领养'+item[3]+' · 3 份',full||amount<3,'v-secondary')+'</div>';
      }
      html+='<h3>旅行地图</h3><div class="v-lands">'+rules.lands.map(function(a,i){
        return btn('travel',i,postcard(i,s.level)+'<strong>'+a[0]+'</strong><small>'+(l===i?'当前牧场':i?a[1]+' · '+a[3]:'回到家乡')+'</small>',!travel||l===i,'v-land');
      }).join('')+'</div>';
      html+=travel?'<p class="v-foot">旅行免费，所有牧场共用羊群、背包和存款。每天只能在一处采集。当地羊按云朵羊成长，比赛加 5 分。</p>':'<p class="v-foot">在账本存满 5000 万并领取退休生活后，可以带着羊群出发。</p>'+btn('go','ledger','打开退休账本');
      panel('我的牧场','在云朵谷升级牧场，见证小镇一点点建成。',html);
    }
    var pages={today:news,cup:cup,pals:pals,rares:rares,map:map};
    function refresh(){
      var s=io.state(),log=s.life,t=rules.ticket(s,io),view=byId('village'),dock=byId('news-title').closest('button');
      view.setAttribute('data-land',log.land);view.setAttribute('data-stage',s.level);
      view.setAttribute('data-ribbon',log.ribbon);
      text('village-title',(log.land?rules.lands[log.land][0]:'LV'+s.level+' '+rules.buildings[s.level-1])+'  ›');
      text('news-title',t.title);text('stall-news',t.title+(t.used?' ✓':' ›'));image('news-art','./assets/news-'+t.id+'.png');
      text('news-short',t.used?'已完成':t.blocked?'今日来信':'可参与');
      dock.classList.toggle('has-mail',!t.used&&!t.blocked);
      byId('pasture-scene').setAttribute('data-weather',t.id);
      text('cup-short',s.level<2?'LV2 开放':log.cup===rules.contest(s)?log.score+' 分':'可报名');
      text('rares-short',log.seen.length+' / 12');
      text('buddy-short',!s.trails.pal?(s.trails.best.length?'选伙伴':'去解锁'):log.helped===s.day?'已出勤':'可出勤');
      image('buddy-art',s.trails.pal?'./assets/pal-'+s.trails.pal+'.png':'./assets/news-7.png');
      if(page)pages[page](s);
    }
    function open(name){
      if(!Object.prototype.hasOwnProperty.call(pages,name))return;
      page=name;modal.classList.add('village-open');modal.hidden=false;
      byId('toast').classList.remove('show');
      io.reset();refresh();modal.querySelector('.modal-close').focus({preventScroll:true});
    }
    function act(node){
      if(!page||node.disabled||modal.hidden||!body.contains(node))return;
      var op=node.getAttribute('data-village'),arg=node.getAttribute('data-arg'),when=Number(node.getAttribute('data-for-day'));
      if(op==='open'){open(arg);return;}
      if(op==='go'){io.go(arg);return;}
      var now=Date.now(),key=op+'-'+arg;
      if(previous===key&&now-at<360)return;
      previous=key;at=now;
      var message=rules.settle(io.state(),io,op,op==='enter'?arg:Number(arg),when);
      if(!message){refresh();io.toast('状态已更新，请重新查看。');return;}
      io.save();
      if(op==='travel'||op==='work'||op==='event'||op==='adopt')io.close();
      else if(op==='enter')byId('modal-scroll').scrollTop=0;
      io.toast(message);
    }
    function updatePortraits(){
      if(page!=='rares')return;
      body.querySelectorAll('[data-coat]').forEach(function(img){
        var src=root.FarmSheepFrames.resolve('./assets/sheep/adult-normal-wool-idle-0.png',img.getAttribute('data-coat'));
        if(img.getAttribute('src')!==src)img.src=src;
      });
    }
    return {open:open,act:act,refresh:refresh,updatePortraits:updatePortraits,close:function(){page='';modal.classList.remove('village-open');}};
  }
  root.createVillageUI=create;
})(window);
