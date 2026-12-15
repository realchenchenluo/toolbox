/* A whistle moves the whole flock. Front sheep move first and leave through the barn. */
(function(root){
  'use strict';
  var levels = [
    {name:'初春小径', home:4, rocks:[11,13,16,23], sheep:[20], par:2},
    {name:'杏花坡', home:10, rocks:[0,1,11,7], sheep:[9], par:3},
    {name:'风车桥', home:6, rocks:[16,12,4,18], sheep:[15], par:4},
    {name:'夏日池塘', home:5, rocks:[4,19,10,20], sheep:[18,7], par:4},
    {name:'苜蓿地', home:13, rocks:[3,2,6,22,1], sheep:[23,7], par:5},
    {name:'溪水湾', home:23, rocks:[6,20,18,21,19,10], sheep:[7,8], par:6},
    {name:'红枫林', home:6, rocks:[22,20,3], sheep:[13,14,15], par:7},
    {name:'南瓜田', home:17, rocks:[19,18,6,24,11], sheep:[21,16,22], par:7},
    {name:'晒谷坡', home:7, rocks:[0,1,8,20,22,2], sheep:[13,9,21], par:8},
    {name:'落雪崖', home:23, rocks:[6,21,24,4,3], sheep:[15,18,10], par:9},
    {name:'白松岭', home:8, rocks:[9,0,13,11,1], sheep:[20,24,22], par:10},
    {name:'星灯雪夜', home:24, rocks:[5,3,10,18,6,22], sheep:[0,8,1], par:12}
  ];
  var friends = [
    {id:'collie',name:'牧羊犬',need:1},{id:'duck',name:'黄小鸭',need:4},
    {id:'cat',name:'灰花猫',need:8},{id:'rabbit',name:'雪兔',need:12}
  ];
  var offsets = {up:-5,right:1,down:5,left:-1};
  function move(board, flock, direction) {
    var step = offsets[direction], next = flock.slice();
    if (typeof step !== 'number') return next;
    var order = next.map(function(_,i){return i;});
    order.sort(function(a,b){ return step*(flock[b]-flock[a]); });
    order.forEach(function(i){
      var p = next[i];
      if(p<0)return;
      while(true){
        var target=p+step;
        if(target<0 || target>=25 || (Math.abs(step)===1 && Math.floor(target/5)!==Math.floor(p/5)))break;
        if(board.rocks.indexOf(target)>=0 || next.indexOf(target)>=0)break;
        p=target;
        if(p===board.home){p=-1;break;}
      }
      next[i]=p;
    });
    return next;
  }
  function home(flock){return flock.every(function(n){return n<0;});}
  function key(flock){return flock.slice().sort(function(a,b){return a-b;}).join(',');}
  // At most C(25,3) distinct arrangements. Search only on hint requests, never on a farm tick.
  function solve(board,flock){
    var queue=[{flock:flock,path:[]}], seen=Object.create(null);
    seen[key(flock)]=true;
    for(var i=0;i<queue.length;i++){
      var node=queue[i];
      if(home(node.flock))return node.path;
      Object.keys(offsets).forEach(function(dir){
        var next=move(board,node.flock,dir),k=key(next);
        if(!seen[k]){
          seen[k]=true;
          queue.push({flock:next,path:node.path.concat(dir)});
        }
      });
    }
    return null;
  }
  function stars(level,n){return !n?0:n<=level.par?3:n<=level.par+2?2:1;}
  function normalize(saved){
    var data={best:[],pal:'',greeted:[],days:0,last:-1,trim:0};
    if(!saved)return data;
    if([1,3,6].indexOf(saved.trim)>=0)data.trim=saved.trim;
    levels.forEach(function(level,i){
      var score=Number(saved.best&&saved.best[i]);
      if(i===data.best.length && score>=level.par && score<=9999 && Math.floor(score)===score)data.best.push(score);
    });
    if(friends.some(function(f){return f.id===saved.pal && data.best.length>=f.need;}))data.pal=saved.pal;
    data.days=Math.max(0,Math.min(9999,Math.floor(Number(saved.days)||0)));
    if(Number.isSafeInteger(saved.last)&&saved.last>=0)data.last=saved.last;
    if(Array.isArray(saved.greeted))data.greeted=saved.greeted.filter(function(id){return typeof id==='string';}).slice(0,100);
    return data;
  }
  function complete(data,index,steps){
    var level=levels[index];
    if(!level||index>data.best.length||!Number.isInteger(steps)||steps<level.par||steps>9999)return null;
    var newPal=null;
    if(index===data.best.length){
      newPal=friends.filter(function(p){return p.need===index+1;})[0];
      if(newPal)data.pal=newPal.id;
    }
    data.best[index]=Math.min(data.best[index]||steps,steps);
    return newPal;
  }
  root.FarmTrails={levels:levels,move:move,solve:solve,home:home,normalize:normalize,complete:complete,stars:stars,friends:friends};
})(window);
