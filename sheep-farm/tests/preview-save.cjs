const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),boot=require('./farm-harness.cjs');
const store={'muyun-sheep-farm-v2':'{"gold":987,"day":90,"sheep":[]}'},original=store['muyun-sheep-farm-v2'],writes=[];
function preview(){
 const window={localStorage:{getItem:key=>store[key]||null,setItem(key,value){writes.push(key);store[key]=value;},removeItem(key){delete store[key];}},location:{reload(){}}};
 const context=vm.createContext({window,document:{addEventListener(){}},Date,Promise});
 for(const file of ['assets/farm-orders.js','assets/farm-breeding.js','preview/save.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context);
 return window;
}
(async()=>{
 let p=preview(),api=p.xhs.miniTool,s=JSON.parse((await api.getStorage({key:'any-platform-key'})).data);
 assert.equal(s.gold,100000000);assert.equal(s.level,8);assert.equal(s.savings,0);assert.equal(s.upgrades.breederPen,3);assert.equal(s.sheep.filter(x=>x.area==='breeding').length,6);
 assert.equal(Object.keys(s.breeds).filter(key=>s.breeds[key]).length,6);assert.equal(boot(s).game.state.gold,100000000);
 s.gold=123;await api.setStorage({data:JSON.stringify(s)});p=preview();s=JSON.parse((await p.xhs.miniTool.getStorage({})).data);assert.equal(s.gold,123,'preview progress persists');
 store[p.FarmPreview.actionKey]='collection';
 await p.xhs.miniTool.setStorage({data:JSON.stringify(s)}); // An outgoing page can finish its own save before reload.
 p=preview();s=JSON.parse((await p.xhs.miniTool.getStorage({})).data);assert.equal(s.gold,100000000);assert.equal(Object.keys(s.breeds).filter(key=>s.breeds[key]).length,30);
 assert.equal(s.sheep.filter(x=>x.area==='pasture').length,26);assert.equal(s.contracts.flockBonus,20);assert.equal(Object.keys(boot(s).game.state.breeds).filter(k=>boot(s).game.state.breeds[k]).length,30);
 s.breeding.active={breed:'sage',star:5,ticks:15,total:15,parents:['preview-breeding-0','preview-breeding-1']};await p.xhs.miniTool.setStorage({data:JSON.stringify(s)});store[p.FarmPreview.actionKey]='finish';
 p=preview();s=JSON.parse((await p.xhs.miniTool.getStorage({})).data);assert.equal(s.breeding.active.ticks,1);const g=boot(s).game;g.tick();assert.equal(g.state.breeding.pending.breed,'sage');
 assert.equal(store['muyun-sheep-farm-v2'],original);assert.ok(writes.every(key=>key.startsWith('muyun-sheep-preview-v13-')));
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');assert.ok(!html.includes('preview/save.js'),'production never loads the preview adapter');
 console.log('PASS: rich preview seeds, full compendium, persistent test progress, quick breeding, outgoing-save reset ordering, and original save isolation.');
})().catch(e=>{console.error(e);process.exitCode=1;});
