// Run against a static server rooted at the repository, or set FARM_URL.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');
const base=process.env.FARM_URL||'http://127.0.0.1:8090/sheep-farm/';
const shots=process.env.FARM_SHOTS;
async function verify(browser,width,height){
  const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
  p.setDefaultTimeout(5000);
  const tap=sel=>p.locator(sel).first().tap();
  const action=name=>tap('[data-action="'+name+'"]:visible');
  const tab=name=>tap('[data-help-tab="'+name+'"]');
  const open=async name=>{await action('rules');await tab(name);};
  async function go(name){
    const link=p.locator('[data-help-go="'+name+'"]').first();
    const parent=link.locator('xpath=ancestor::details[not(@open)]/summary');
    if(await parent.count())await parent.tap();
    await link.tap();
  }
  async function check(name){
    const modal=p.locator('#modal-scroll');
    assert.ok(await modal.evaluate(n=>n.scrollWidth<=n.clientWidth+1),name+' overflow');
    const close=await p.locator('.modal-close').boundingBox();
    assert.ok(close&&close.y>0&&close.x+close.width<=width&&close.y+close.height<height);
    if(shots)await p.screenshot({path:shots+'/help-'+width+'-'+name+'.png'});
  }
  await p.goto(base+'?v=20261216-meadow-19',{waitUntil:'networkidle'});
  await action('skip-tutorial');
  await action('rules');
  assert.equal(await p.locator('[data-help-tab]').count(),6);
  const header=await p.locator('.modal-close').boundingBox();
  for(const name of ['quick','route','valley','breeds','travel','rules']){
    await tab(name);
    assert.equal(await p.locator('[data-help-tab][aria-pressed=true]').getAttribute('data-help-tab'),name);
    await check(name);
    assert.equal((await p.locator('.modal-close').boundingBox()).y,header.y);
    if(name==='valley'||name==='rules'){
      await p.locator('.help-faq summary').first().tap();
      await check(name+'-open');
    }
  }
  await tab('quick');await go('route');await go('breeds');await go('atlas');
  assert.ok(await p.locator('[data-flock-view="atlas"]').isVisible());
  await open('breeds');await go('breeding');
  assert.ok(await p.locator('[data-flock-view="breeding"]').isVisible());
  await open('route');await go('buy');
  assert.ok(await p.locator('#nursery-list').isVisible());
  await action('close-modal');
  if(width===390){
    for(const [k,expected] of [['trails',/第 1 关/],['today',/高价收购/],['cup',/山谷赛会/],['pals',/草场伙伴/],['album',/牧场手帐/],['rares',/奇遇图鉴/],['map',/我的牧场/]]){
      await open(k==='map'?'travel':k==='rares'?'breeds':'valley');await go(k);
      await p.locator('#modal:not(.rules-open) #modal-title').waitFor();
      assert.match(await p.locator('#modal-title').textContent(),expected);
      await action('close-modal');
    }
    for(const [k,page] of [['ledger','travel'],['flock','rules'],['upgrade','route'],['order','route'],['market','quick']]){
      await open(page);await go(k);
      assert.ok(await p.locator('[data-panel-view="'+k+'"].active').isVisible(),k);
    }
  }
  await p.goto(base+'preview/?tour=1&v=20261216-preview-7',{waitUntil:'networkidle'});
  await open('route');await check('tour');await go('staff');
  assert.ok(await p.locator('[data-upgrade-group="staff"].active').isVisible());
  await open('breeds');await go('pen');
  assert.ok(await p.locator('[data-upgrade-group="flock"].active').isVisible());
  await open('route');await go('workshop');
  assert.ok(await p.locator('[data-panel-view="workshop"].active').isVisible());
  await open('travel');await go('map');
  assert.ok(await p.locator('[data-village="travel"][data-arg="3"]').isEnabled());
  await action('close-modal');
  assert.deepEqual(errors,[]);
  console.log('PASS handbook '+width+'x'+height);
  await p.close();
}
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined});
  try{
    for(const [w,h] of (process.env.FARM_URL?[[390,844]]:[[390,844],[320,568],[844,390],[1024,768]]))await verify(browser,w,h);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
