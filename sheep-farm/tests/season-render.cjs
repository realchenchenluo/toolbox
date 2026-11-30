const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
function boot(reduced=false){
 let season='spring',next=1,night=false;const frames=new Map(),events={},docEvents={},paints=[];
 const ctx={fillStyle:'',clearRect(){paints.length=0;},fillRect(x,y,w,h){paints.push([this.fillStyle,x,y,w,h]);}};
 const scene={getAttribute(){return season;},getBoundingClientRect(){return {width:600,height:350};},classList:{contains(){return night;}}},canvas={getContext(){return ctx;}};
 const doc={hidden:false,getElementById:id=>id==='pasture-scene'?scene:canvas,addEventListener:(name,fn)=>docEvents[name]=fn};
 const root={matchMedia:()=>({matches:reduced}),requestAnimationFrame(fn){const id=next++;frames.set(id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id),addEventListener:(name,fn)=>events[name]=fn};
 const context=vm.createContext({window:root,document:doc,Math});vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets/seasons.js'),'utf8'),context);
 return {root,frames,events,docEvents,doc,paints,setSeason:name=>season=name,setNight:value=>night=value};
}
const t=boot();assert.equal(t.frames.size,1);const snapshots=[];
for(const name of ['spring','summer','autumn','winter']){t.setSeason(name);t.root.FarmSeasons.refresh();snapshots.push(JSON.stringify(t.paints));assert.ok(t.paints.length>=12);}
assert.equal(new Set(snapshots).size,4);
t.events.pagehide();assert.equal(t.frames.size,0);t.events.pageshow();t.events.pageshow();assert.equal(t.frames.size,1);
t.doc.hidden=true;t.docEvents.visibilitychange();assert.equal(t.frames.size,0);t.doc.hidden=false;t.docEvents.visibilitychange();assert.equal(t.frames.size,1);
const reduced=boot(true);assert.equal(reduced.frames.size,0);const spring=JSON.stringify(reduced.paints);reduced.setSeason('winter');reduced.root.FarmSeasons.refresh();assert.notEqual(JSON.stringify(reduced.paints),spring);assert.equal(reduced.frames.size,0);
console.log('PASS: four distinct seasonal renders, static reduced-motion refresh, background pause/resume and a single animation loop.');
