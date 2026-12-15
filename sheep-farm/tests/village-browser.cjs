// Run tools/prepare-ui-check.py first. Set FARM_URL for a deployed site (without the native test fixture).
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined});
const url=process.env.FARM_URL||'http://127.0.0.1:8090/sheep-farm/';
try{
for(const [w,h] of (process.env.FARM_URL?[[390,844]]:[[390,844],[1280,850],[320,568],[844,390],[1024,768]])){
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<1000,hasTouch:true});
 let errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});p.setDefaultTimeout(5000);
 const a=(name)=>p.locator('[data-action="'+name+'"]:visible').first().tap(),v=(op,n)=>p.locator('[data-village="'+op+'"]'+(n===undefined?'':'[data-arg="'+n+'"]')).first().tap();
 async function shot(k){await p.waitForTimeout(180);if(process.env.FARM_SHOTS)await p.screenshot({path:process.env.FARM_SHOTS+'/v17-'+w+'-'+k+'.png'});
 let data=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#modal-scroll').scrollWidth-document.querySelector('#modal-scroll').clientWidth,document.querySelector('main').scrollWidth-document.querySelector('main').clientWidth]);assert.ok(data[0]<=w&&data[1]<=3&&data[2]<=3,k+' overflow '+data);}
 await p.goto(url+'?v=20261215-village-17',{waitUntil:'networkidle'});
 await a('skip-tutorial');await shot('base');
 await a('today');await shot('event');await a('close-modal');
 await a('map');await shot('home');await v('go','upgrade');
 const checkUpgrade=async()=>{
  const upgrade=p.locator('[data-panel-view="upgrade"].active');
  await upgrade.waitFor({state:'visible'});
  const pos=await upgrade.boundingBox();
  assert.ok(pos.y>=0&&pos.y<h-60,'upgrade controls must be visible at '+w);
 };
 await checkUpgrade();
 await p.locator('.control-tab[data-panel-tab="market"]').tap();
 await p.locator('#next-build').tap();
 await checkUpgrade();
 await p.goto(url+'preview/?tour=1&v=20261215-preview-5',{waitUntil:'networkidle'});
 await shot('full');await a('cup');await shot('cup');await v('enter');await shot('won');await a('close-modal');
 await a('rares');await shot('rares');await a('close-modal');
 await a('pals');await shot('pals');await v('pal',2);await p.waitForTimeout(70);await v('work',2);
 await a('map');await shot('travel');await v('travel',3);await shot('island');await a('map');await v('adopt',3);
 await p.reload({waitUntil:'networkidle'});assert.equal(await p.locator('#village').getAttribute('data-land'),'3');
 let s=await p.evaluate(()=>JSON.parse(localStorage.getItem(FarmPreview.saveKey)));
 assert.equal(s.sheep.at(-1).variant,'tide');assert.equal(s.life.local[2],0);assert.ok(s.life.score>0);assert.equal(s.life.xp[2],1);
 if(!process.env.FARM_URL){
  await p.goto(url+'.work/ui-check/index.html',{waitUntil:'networkidle'});
  await p.evaluate(()=>document.querySelector('#qa-run').hidden=true);
  for(const k of ['cup','pals','rares','map','today','rules','buy','butcher']){
   await a(k);let rect=await p.locator('.modal-close').boundingBox();
   let limit=await p.locator('.native-test-button').evaluateAll(ns=>Math.max(...ns.map(n=>n.getBoundingClientRect().bottom)));
   assert.ok(rect.y>=limit&&rect.x>=0&&rect.x+rect.width<=(w+1)&&rect.y+rect.height<h,JSON.stringify({k,rect,limit}));await a('close-modal');
  }
 }

 assert.deepEqual(errors,[]);console.log('PASS village '+w+'x'+h);await p.close();
}
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)})
