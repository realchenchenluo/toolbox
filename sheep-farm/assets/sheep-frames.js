(function (root) {
  'use strict';
  // Atlas files reduce package entries; every displayed src is still one complete 32px sheep.
  var rows = {idle:[0,2],walk:[1,4],sit:[2,2],eat:[3,3],drink:[4,3],lie:[5,2],sleep:[6,2]};
  var cache = Object.create(null);
  function hexColor(value){var m=/^#?([0-9a-f]{6})$/i.exec(value||'');return m?[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]:null;}
  function recolor(ctx,palette,variant){
    var imageData=ctx.getImageData(0,0,32,32),data=imageData.data,target=hexColor(palette);
    if(!target)return;
    for(var i=0;i<data.length;i+=4){
      if(data[i+3]<180)continue;
      var r=data[i],g=data[i+1],b=data[i+2],max=Math.max(r,g,b),min=Math.min(r,g,b),avg=(r+g+b)/3;
      if(avg<145||max-min>46||r-g>37||g-b>42)continue;
      // The bright catchlight sits immediately beside the dark pupil in both age groups.
      if(r===255&&g===254&&b===251&&data[i+4]===55&&data[i+5]===40&&data[i+6]===52)continue;
      var shade=Math.max(.62,Math.min(1.13,(avg-22)/205));
      data[i]=Math.round(target[0]*shade);data[i+1]=Math.round(target[1]*shade);data[i+2]=Math.round(target[2]*shade);
      if(variant){
        var x=(i/4)%32,y=Math.floor(i/128);
        if(x>=18||y<7)continue;
        var mark=(x+3*y)%13===0;
        if(variant==='celestial'||variant==='myth'||variant==='gold'){
          mark=Math.abs(x-11)+Math.abs(y-15)<=1||Math.abs(x-14)+Math.abs(y-20)<=1||(x===7&&y===18);
        }
        if(variant==='tide'||variant==='reed')mark=(y+Math.floor(x/3)%2)%5===0;
        if(variant==='prism'||variant==='glacier')mark=(x+y)%6===0;
        if(variant==='blossom'||variant==='chestnut')mark=(x%6===2||x%6===3)&&y%5<=1;
        if(mark){data[i]=255;data[i+1]=variant==='blossom'?202:248;data[i+2]=variant==='myth'||variant==='gold'?137:222;}
      }
    }
    ctx.putImageData(imageData,0,0);
  }
  function load(prefix,palette,variant) {
    var cacheKey=prefix+'|'+(palette||'')+'|'+(variant||'');
    if (cache[cacheKey]) return cache[cacheKey];
    var entry = cache[cacheKey] = {frames:Object.create(null),status:'loading'};
    var image = document.createElement('img');
    image.onload = function () {
      try {
        if (image.naturalWidth !== 128 || image.naturalHeight !== 224) throw new Error('invalid sheep sheet');
        var canvas = document.createElement('canvas');canvas.width=32;canvas.height=32;
        var context = canvas.getContext('2d');if(!context) throw new Error('canvas unavailable');
        context.imageSmoothingEnabled=false;
        Object.keys(rows).forEach(function (pose) {
          var row=rows[pose];
          for(var frame=0;frame<row[1];frame+=1){
            context.clearRect(0,0,32,32);
            context.drawImage(image,frame*32,row[0]*32,32,32,0,0,32,32);
            if(palette)recolor(context,palette,variant);
            entry.frames[pose+'-'+frame]=canvas.toDataURL('image/png');
          }
        });
        entry.status='ready';
        if(typeof root.FarmSheepFrames.onReady==='function')root.FarmSheepFrames.onReady();
      } catch(error) {entry.frames=Object.create(null);entry.status='fallback';}
      image.onload=null;image.onerror=null;
    };
    image.onerror=function(){entry.status='fallback';image.onload=null;image.onerror=null;};
    image.src=prefix+'-sequence.png?v=19';
    return entry;
  }
  function resolve(path,variant) {
    var match=/^(\.\/assets\/sheep\/(young|adult)-([a-z][a-z0-9-]*)-(wool|shorn))-(idle|walk|sit|eat|drink|lie|sleep)-([0-3])\.png$/.exec(path);
    if(!match)return path;
    var base=match[1],pose=match[5],frame=match[6],breed=match[3],isBase=['normal','gift','mint','peach','wish','rainbow'].indexOf(breed)>=0;
    if(match[4]==='wool'&&root.ValleyLife&&root.ValleyLife.valid(variant)){
      base='./assets/sheep/'+match[2]+'-normal-wool';
      var rare=load(base,root.ValleyLife.mutations[variant][1],variant);
      return rare.frames[pose+'-'+frame]||base+'-idle.png';
    }
    if(!isBase){
      var species=root.FarmBreeding&&root.FarmBreeding.byId[breed];
      if(!species)return path;
      base='./assets/sheep/'+match[2]+'-normal-'+match[4];
      var tinted=load(base,match[4]==='wool'?species.color:null);
      return tinted.frames[pose+'-'+frame]||tinted.frames['idle-0']||base+'-idle.png';
    }
    var entry=load(base);
    return entry.frames[pose+'-'+frame] || base+'-idle.png';
  }
  function preload(prefix){
    var match=/^\.\/assets\/sheep\/(young|adult)-([a-z][a-z0-9-]*)-(wool|shorn)$/.exec(prefix);
    if(match&&root.FarmBreeding&&root.FarmBreeding.byId[match[2]]){
      var base='./assets/sheep/'+match[1]+'-normal-'+match[3],species=root.FarmBreeding.byId[match[2]];
      return load(base,match[3]==='wool'?species.color:null);
    }
    return load(prefix);
  }
  root.FarmSheepFrames={resolve:resolve,preload:preload};
}(window));
