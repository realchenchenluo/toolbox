(function(root){
  'use strict';
  var SAVE_KEY='muyun-sheep-preview-v13-save',ACTION_KEY='muyun-sheep-preview-v13-next';
  var tour=!!(root.location&&/[?&]tour=1(?:&|$)/.test(root.location.search||''));
  if(tour){SAVE_KEY+='-village';ACTION_KEY+='-village';}
  var memory=null;
  function read(key){try{return root.localStorage.getItem(key);}catch(error){return null;}}
  function write(key,value){try{root.localStorage.setItem(key,value);return true;}catch(error){return false;}}
  function remove(key){try{root.localStorage.removeItem(key);}catch(error){}}
  function sheep(breed,index,area,star,age){return {id:'preview-'+area+'-'+index,breed:breed,star:star||1,area:area,age:age===undefined?80:age,hunger:100,thirst:100,wool:index%4===0?0:100,x:14+(index%6)*14,y:20+Math.floor(index/6)*16,zone:index%4,direction:index%2?-1:1};}
  function createSave(mode){
    var collection=mode==='collection',basics=['normal','gift','mint','peach','wish','rainbow'];
    var state={calendarVersion:1,progressionVersion:1,level:8,day:0,dayPhase:0,cycle:0,gold:100000000,earned:100000000,savings:0,happiness:100,hay:8880,water:8880,wool:50000,meat:30000,savedAt:Date.now(),careDone:true,retired:false,retirementClaimed:false,
      upgrades:{capacity:7,feeder:3,wool:4,growth:4,meat:3,worker:3,workshop:1,boots:3,basket:3,hayBarn:3,cistern:3,clover:3,shade:3,shears:3,merchant:3,breederPen:3},
      worker:{x:50,y:88,mode:'idle',targetId:'',carry:0,count:0,direction:1,until:0},contracts:root.FarmOrders.normalize(null,8),
      breeds:{},breedStars:{},breeding:{active:null,pending:null},feeds:{wool:0,growth:0},tutorial:{seen:true,done:true,steps:[true,true,true,true],supplies:{hay:true,water:true}},
      woolDrops:[],boxes:{wool:30,meat:30},workshopUnlocked:true,workshop:{recipe:'wool',progress:0,running:false},conveyor:{wool:{progress:0,running:false},meat:{progress:0,running:false}},order:{type:'wool',qty:2,reward:420},sheep:[],previewMode:collection?'collection':'breeding'};
    state.contracts.completed=100;state.contracts.satisfaction=100;state.contracts.specialUnlocked=true;state.contracts.flockBonus=collection?20:0;
    basics.forEach(function(id){state.breeds[id]=true;state.breedStars[id]=1;});
    root.FarmBreeding.species.forEach(function(item,index){state.breeds[item.id]=collection;state.breedStars[item.id]=collection?5:0;if(collection)state.sheep.push(sheep(item.id,index,'pasture',5));});
    if(collection){
      state.sheep.push(sheep('normal',24,'pasture',1,8),sheep('rainbow',25,'pasture',1,18));
      ['sage','sage','aurora','stardust','flower','meteor'].forEach(function(id,index){state.sheep.push(sheep(id,index,'breeding',index<2?4:5));});
    }else{
      ['normal','gift','mint','peach','wish','rainbow','normal','rainbow'].forEach(function(id,index){state.sheep.push(sheep(id,index,'pasture',1,index>=6?12:80));});
      basics.forEach(function(id,index){state.sheep.push(sheep(id,index,'breeding',1));});
    }
    if(mode==='village'){
      state.day=12;state.savings=50000000;state.retired=true;state.retirementClaimed=true;
      state.trails={best:root.FarmTrails.levels.map(function(b){return b.par;}),pal:'collie',trim:1};
      state.life={seed:173,local:[3,3,3],stamps:8,misses:9,medals:[1,1,1],ribbon:2};
      var patterns=['gold','celestial','phantom','prism','myth','blossom','reed','chestnut'];
      state.sheep.slice(0,8).forEach(function(a,i){
        a.wool=100;a.variant=patterns[i];a.x=18+i%4*21;a.y=i<4?27:65;
      });
    }
    return state;
  }
  function load(){
    if(memory)return memory;
    try{memory=JSON.parse(read(SAVE_KEY));}catch(error){memory=null;}
    if(!memory||!Array.isArray(memory.sheep))memory=createSave(tour?'village':'breeding');
    var action=read(ACTION_KEY);remove(ACTION_KEY);
    if(action==='village'||action==='breeding'||action==='collection')memory=createSave(action);
    else if(action==='finish'&&memory.breeding&&memory.breeding.active)memory.breeding.active.ticks=1;
    else if(action==='restock'){memory.gold=100000000;memory.hay=8880;memory.water=8880;memory.wool=50000;memory.meat=30000;}
    write(SAVE_KEY,JSON.stringify(memory));return memory;
  }
  // This adapter is loaded only by preview/index.html. Production uses its own existing storage APIs.
  root.xhs={launchOptions:{userId:'muyun-isolated-preview-v13'},miniTool:{
    getStorage:function(){return Promise.resolve({errMsg:'getStorage:ok',data:JSON.stringify(load())});},
    setStorage:function(options){try{memory=JSON.parse(options.data);}catch(error){return Promise.resolve({errMsg:'setStorage:fail invalid preview data'});}return Promise.resolve({errMsg:write(SAVE_KEY,options.data)?'setStorage:ok':'setStorage:fail preview storage unavailable'});}
  }};
  root.FarmPreview={createSave:createSave,saveKey:SAVE_KEY,actionKey:ACTION_KEY};
  document.addEventListener('DOMContentLoaded',function(){
    var panel=document.createElement('details');panel.className='preview-tools';panel.setAttribute('aria-label','独立测试存档工具');
    panel.innerHTML='<summary>测试档 · 1 亿金币 <span>▴</span></summary><div class="preview-tools-body"><strong>独立测试存档</strong><p>LV8 · 满级设施 · 充足物资。正式入口的进度单独保留。</p><div class="preview-tool-grid"><button type="button" data-preview-action="breeding">重置为育种体验档</button><button type="button" data-preview-action="collection">切换全图鉴五星档</button><button type="button" data-preview-action="finish">完成当前培育</button><button type="button" data-preview-action="restock">补满金币和物资</button></div><small>点主面板「育种」，选择两只成年种羊。全图鉴档可以体验24种成年羊能力。完成按钮会重进页面，将当前培育缩短至 4 秒；切换测试档只重置本测试进度。</small><a href="./?v=20261215-village-17">返回正式入口 ↗</a></div>';
    if(tour){
      panel.querySelector('summary').innerHTML='山谷体验档 <span>▴</span>';
      panel.querySelector('.preview-tool-grid').innerHTML='<button type="button" data-preview-action="village">重置山谷体验档</button><button type="button" data-preview-action="finish">完成培育</button>';
      panel.querySelector('small').textContent='点远景选旅行地图。三地特产各有三份，首次配种必出变异。体验档单独保存。';
    }
    document.body.appendChild(panel);
    panel.addEventListener('click',function(event){var button=event.target.closest('[data-preview-action]');if(!button)return;var action=button.getAttribute('data-preview-action');if(!write(ACTION_KEY,action)){panel.querySelector('p').textContent='浏览器禁止保存测试档，请允许本站存储后再试。';return;}root.location.reload();});
  });
}(window));
