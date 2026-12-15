// Run tools/prepare-ui-check.py first. Pass a local Playwright module via PLAYWRIGHT_PATH if needed.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const assert=require('node:assert/strict');

async function test(){
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',error=>errors.push(String(error)));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
    page.setDefaultTimeout(5000);
    const base=process.env.FARM_URL||'http://127.0.0.1:8090/sheep-farm/';
    const tap=async k=>page.locator('[data-trail="'+k+'"]').tap();
    const action=async k=>page.locator('[data-action="'+k+'"]:visible').first().tap();
    await page.goto(base);
    await action('skip-tutorial');
    await action('trails');
    await tap('hint');
    assert.match(await page.locator('#trail-result').innerText(),/往上/);
    const board=page.locator('#trail-board');
    await board.evaluate(n=>{
      for(const [type,y] of [['touchstart',180],['touchend',90]]){
        const touch=new Touch({identifier:1,target:n,clientX:50,clientY:y});
        n.dispatchEvent(new TouchEvent(type,{changedTouches:[touch],touches:type==='touchstart'?[touch]:[]}));
      }
    });
    assert.equal(await page.locator('#trail-steps').innerText(),'1 步');
    await action('close-modal');await action('trails');
    assert.equal(await page.locator('#trail-steps').innerText(),'1 步');
    await tap('undo');await tap('reset');
    const solutions=await page.evaluate(()=>FarmTrails.levels.map(b=>FarmTrails.solve(b,b.sheep)));
    for(let i=0;i<solutions.length;i++){
      if(i)await tap('next');
      for(const dir of solutions[i])await tap(dir);
      assert.match(await page.locator('#trail-result').innerText(),/★★★/);
    }
    await page.locator('#trail-result [data-trail="hub"]').tap();await tap('pick-cat');
    await page.reload();await page.waitForSelector('#field-pal[data-pal="cat"]');
    await action('trails');assert.match(await page.locator('#modal-body').innerText(),/36 \/ 36/);
    await tap('rest');assert.ok(await page.locator('#field-pal').isHidden());
    await page.locator('[data-sheep-id]').first().tap();await action('greet');
    assert.ok(await page.locator('[data-action="greet"]').isDisabled());
    await action('close-modal');await action('album');
    assert.match(await page.locator('.farm-stamps').innerText(),/摸摸羊 1 \/ 5/);
    assert.ok(await page.locator('[data-trim-choice="3"]').isDisabled());
    await page.locator('[data-trim-choice="1"]').tap();
    await action('close-modal');
    await page.reload();
    await page.waitForSelector('.pasture-card .valley-view[data-trim="1"]');
    const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('muyun-sheep-farm-v2')));
    assert.equal(state.gold,300);assert.equal(state.earned,0);assert.equal(state.savings,0);
    assert.equal(state.trails.days,1);
    console.log('PASS touch, undo, hint, replay, 12 levels, 36 stars, companion change, petting, reload, wallet');
    if(!process.env.FARM_URL){
      await page.goto(base+'.work/ui-check/index.html');
      await page.locator('#qa-run').click();
      await page.waitForFunction(()=>document.getElementById('qa-results').textContent.length>0,null,{timeout:60000});
      let result=JSON.parse(await page.locator('#qa-results').textContent());
      assert.ok(result.ok,result.error);console.log('PASS '+result.count+' farm actions');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
test().catch(e=>{console.error(e);process.exitCode=1;});
