/* Seasonal decoration only. No currency, saved state, or sheep pixels are modified. */
(function(root){
  'use strict';
  var themes={spring:{name:'春',colors:['#f8dce3','#fff9dd','#f1c562'],count:18},summer:{name:'夏',colors:['#b8d96b','#e5efb2','#d4e796'],count:12},autumn:{name:'秋',colors:['#cb783f','#e1aa54','#a55d38'],count:22},winter:{name:'冬',colors:['#fffdf3','#e6f2f3','#f9fcff'],count:30}};
  root.FarmSeasons={themes:themes,theme:function(name){return themes[name]||themes.spring;}};
  var scene=document.getElementById('pasture-scene'),canvas=document.getElementById('pixel-ambience');if(!scene||!canvas||!canvas.getContext)return;
  var ctx=canvas.getContext('2d');if(!ctx)return;
  var width=160,height=90,frame=0,last=0,paused=false,reduced=false;
  try{reduced=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(error){}
  function season(){return scene.getAttribute('data-season')||'spring';}
  function resize(){var box=scene.getBoundingClientRect();width=Math.max(80,Math.floor(box.width/3));height=Math.max(60,Math.floor(box.height/3));canvas.width=width;canvas.height=height;paint(0);}
  function paint(time){
    var name=season(),theme=themes[name]||themes.spring,night=scene.classList.contains('night-mode');ctx.clearRect(0,0,width,height);ctx.globalAlpha=night ? .5 : 1;
    for(var i=0;i<theme.count;i++){
      var x=((i*47+19)%97)/100*width,y=(.12+((i*29+13)%73)/100)*height,phase=i*1.73;
      if(name==='spring'){
        ctx.fillStyle='#547e41';ctx.fillRect(Math.round(x),Math.round(y),1,3);ctx.fillStyle=theme.colors[i%3];ctx.fillRect(Math.round(x)-1,Math.round(y)-1,3,1);ctx.fillRect(Math.round(x),Math.round(y)-2,1,3);ctx.fillStyle='#f4c860';ctx.fillRect(Math.round(x),Math.round(y)-1,1,1);
      }else if(name==='summer'){
        x+=Math.sin(time*.0006+phase)*3;ctx.fillStyle=theme.colors[i%3];ctx.fillRect(Math.round(x),Math.round(y),1,1);
      }else{
        x+=Math.sin(time*.00045+phase)*(name==='winter'?5:8);y=(y+time*(name==='winter' ? .008 : .012)*(1+i%3*.1))%height;
        ctx.fillStyle=theme.colors[i%3];ctx.fillRect(Math.round(x),Math.round(y),name==='winter'?1:2,1);if(name==='autumn')ctx.fillRect(Math.round(x)+1,Math.round(y)-1,1,1);
      }
    }
    var weather=scene.getAttribute('data-weather');
    if(weather==='1'){
      ctx.fillStyle='#b6e7ff';ctx.globalAlpha=.64;
      for(var j=0;j<36;j++){
        var rx=Math.floor((j*31+width-(time*.013%width))%width);
        var ry=Math.floor((j*19+time*.073)%height);
        ctx.fillRect(rx,ry,1,3);ctx.fillRect(rx-1,ry+3,1,2);
      }
    }
    if(weather==='4'&&night){
      for(var k=0;k<4;k++){
        var progress=((time+k*850)%3200)/950;
        if(progress>1)continue;
        for(var p=0;p<11;p++){
          ctx.globalAlpha=(1-p/11)*.92;ctx.fillStyle=p?'#fdd180':'#ffffde';
          ctx.fillRect(Math.floor((.27+k*.2)*width-progress*45+p*2),Math.floor(4+progress*height*.7-p),p?2:3,p?1:3);
        }
      }
    }
    ctx.globalAlpha=1;
  }
  function loop(time){frame=0;if(paused||document.hidden)return;if(time-last>50){last=time;paint(time);}frame=root.requestAnimationFrame(loop);}
  function pause(){paused=true;if(frame&&root.cancelAnimationFrame)root.cancelAnimationFrame(frame);frame=0;}
  function resume(){paused=false;paint(0);if(!reduced&&root.requestAnimationFrame&&!frame&&!document.hidden)frame=root.requestAnimationFrame(loop);}
  root.FarmSeasons.refresh=function(){paint(0);};
  root.addEventListener('resize',resize);root.addEventListener('pagehide',pause);root.addEventListener('pageshow',resume);document.addEventListener('visibilitychange',function(){if(document.hidden)pause();else resume();});resize();resume();
}(window));
