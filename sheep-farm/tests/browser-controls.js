(function(){
 var run=document.createElement('button');run.id='qa-run';run.textContent='运行按钮回归测试';run.style.cssText='position:fixed;bottom:4px;left:4px;z-index:10000;font-size:12px';document.body.appendChild(run);
 var out=document.createElement('pre');out.id='qa-results';out.hidden=true;document.body.appendChild(out);
 run.addEventListener('click',async function(){
  var q=window.FarmQA,reports=[];
  function assert(v,label){if(!v)throw Error(label);reports.push(label);}
  function click(selector){var n=document.querySelector(selector);if(!n||n.disabled)throw Error('不可点击 '+selector);n.click();return n;}
  function action(name){return click('[data-action="'+name+'"]');}
  function pause(){return new Promise(function(resolve){setTimeout(resolve,330);});}
  function s(){return q.state;}
  try{
   q.reset(1);s().hay=0;s().water=0;q.render();var cash=s().gold;
   action('feed');action('water');assert(s().gold===cash-4,'草/水实际扣费');
   action('shear');assert(s().woolDrops.length===3,'剪毛落地');
   var drop=document.querySelector('.wool-drop');q.tick();assert(drop.isConnected,'刷新保留羊毛按钮');
   click('[data-drop-id]');assert(s().woolDrops.length===2,'羊毛拾取响应');
   action('sell-wool');assert(s().wool===0,'出售羊毛');action('sell-meat');assert(s().meat===0,'出售羊肉');
   action('level-up');assert(s().level===2,'等级升级');
   for(var tab of ['market','upgrade','order','flock','breeding','ledger']){click('.control-tab[data-panel-tab="'+tab+'"]');assert(document.querySelector('[data-panel-view="'+tab+'"]').classList.contains('active'),'功能标签 '+tab);}
   action('buy');var b=document.querySelector('[data-buy-breed="normal"]');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
   s().gold-=1;q.tick();assert(b.isConnected,'跨刷新长按保留购羊按钮');
   b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));cash=s().gold;var count=s().sheep.length;b.click();b.click();
   assert(s().sheep.length===count+1&&s().gold===cash-160,'双击购羊只扣一次');action('close-modal');await pause();
   q.reset(8);action('buy');
   for(var key of ['gift','mint','peach','wish','rainbow']){click('[data-unlock-breed="'+key+'"]');assert(s().breeds[key],'解锁 '+key);await pause();click('[data-buy-breed="'+key+'"]');assert(s().sheep.some(function(x){return x.breed===key;}),'购买 '+key);}
   assert(s().workshopUnlocked&&s().contracts.specialUnlocked,'绒糖/星愿入口生效');action('close-modal');
   for(var group of ['pasture','flock','staff','trade']){click('[data-upgrade-group="'+group+'"]');var keys=Array.from(document.querySelectorAll('[data-upgrade]')).map(function(b){return b.getAttribute('data-upgrade');});for(var key of keys){var button=document.querySelector('[data-upgrade="'+key+'"]');if(button.disabled)continue;var before=s().upgrades[key];button.click();assert(s().upgrades[key]===before+1,'设施 '+key);}}
   click('[data-feed-kind="wool"]');assert(s().feeds.wool>0,'长毛精料');click('[data-feed-kind="growth"]');assert(s().feeds.growth>0,'成长精料');
   click('.control-tab[data-panel-tab="workshop"]');click('[data-recipe="wool"]');action('start-workshop');for(var i=0;i<4;i++)q.tick();assert(s().boxes.wool>0,'羊毛礼盒加工');action('sell-boxes');assert(s().boxes.wool===0,'礼盒出售');
   click('[data-recipe="meat"]');action('start-workshop');for(var i=0;i<4;i++)q.tick();assert(s().boxes.meat>0,'羊肉礼盒加工');
   s().boxes[s().order.type]=s().order.qty;q.render();var completed=s().contracts.completed;action('deliver-order');assert(s().contracts.completed===completed+1,'礼盒订单交付');
   click('.control-tab[data-panel-tab="order"]');var order=document.querySelector('[data-contract-id]'),completed=s().contracts.completed;order.click();assert(s().contracts.completed===completed+1,'原料订单交付');
   s().contracts.pendingRainbow=1;q.render();action('claim-rainbow');assert(s().contracts.pendingRainbow===0,'彩虹奖励领取');
   action('butcher');var checkbox=document.querySelector('[data-sale-id]');checkbox.click();assert(!document.querySelector('[data-action="sale-live-selected"]').disabled,'出栏勾选');
   var count=s().sheep.length;action('sale-live-selected');assert(s().sheep.length===count-1&&!document.querySelector('#modal').hidden,'单只出栏窗口保持');await pause();
   action('sale-select-all');action('sale-meat-selected');assert(document.querySelector('#modal').hidden,'全出栏自动关闭');
   q.reset(8);document.querySelector('#deposit-amount').value='123';cash=s().gold;action('deposit');assert(s().savings===123&&s().gold===cash-123,'输入金额存退休金');
   action('deposit-all');assert(s().gold===0&&s().savings===cash,'全部存入守恒');s().savings=50000000;q.render();action('retire');assert(s().retirementClaimed,'5000万退休');action('close-modal');
   action('save');await pause();assert(document.querySelector('#save-status').textContent.includes('保存'),'手动存档反馈');
   for(var tab of ['quick','route','valley','breeds','travel','rules']){action('rules');click('[data-help-tab="'+tab+'"]');assert(document.querySelector('#modal-body').textContent.length>100,'帮助 '+tab);action('close-modal');}
   action('rules');action('replay-tutorial');assert(!s().tutorial.done,'重新体验引导');action('tutorial-go');action('skip-tutorial');assert(s().tutorial.done,'跳过引导');
   q.reset(1);s().tutorial.seen=false;s().tutorial.done=false;action('rules');action('close-modal');
   q.render();assert(getComputedStyle(document.querySelector('#modal')).display==='none','隐藏弹窗不拦截页面');
   q.reset(8);s().breeds.rainbow=true;action('buy');cash=s().gold;
   for(var n=0;n<7;n++){await pause();click('[data-buy-breed="rainbow"]');assert(s().sheep.filter(function(x){return x.breed==='rainbow';}).length===n+1,'彩虹羊连续购买 '+(n+1));}
   assert(s().gold===cash-28000,'7只彩虹羊逐笔正确扣费');
   assert(document.querySelector('#nursery-list .breed-card.breed-rainbow').textContent.includes('品种数量不限'),'商店取消旧数量限制说明');
   s().contracts.pendingRainbow=1;q.render();action('claim-rainbow');assert(s().sheep.filter(function(x){return x.breed==='rainbow';}).length===8,'第8只彩虹奖励可领取');action('close-modal');
   q.reset(8);s().gold=500000;s().sheep=s().sheep.slice(0,2);s().sheep[1].breed='mint';q.render();
   click('[data-upgrade-group="flock"]');click('[data-upgrade="breederPen"]');assert(s().upgrades.breederPen===1,'种羊牧栏付费解锁');
   click('.control-tab[data-panel-tab="flock"]');var parentIds=s().sheep.map(function(x){return x.id;});
   click('[data-flock-move="'+parentIds[0]+'"]');click('[data-flock-move="'+parentIds[1]+'"]');assert(s().sheep.every(function(x){return x.area==='breeding';}),'两只成年羊分流');
   assert(!document.querySelector('#breeder-paddock').hidden&&document.querySelectorAll('[data-breeder-id]').length===2,'独立种羊牧栏显示完整羊');
   click('.control-tab[data-panel-tab="breeding"]');assert(document.querySelector('[data-panel-view="breeding"]').classList.contains('active'),'独立育种面板');function choose(selector,value){var el=document.querySelector(selector);el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));}
   choose('#breeder-parent-a',parentIds[0]);choose('#breeder-parent-b',parentIds[1]);choose('#breeding-target','sage');
   assert(!document.querySelector('[data-action="start-breeding"]').disabled,'选择亲羊与配方后可培育');cash=s().gold;action('start-breeding');
   assert(s().breeding.active.breed==='sage'&&s().gold<cash,'培育扣费并保存任务');assert(q.moveSheepArea(parentIds[0])===false,'育种中的亲羊禁止转栏');
   for(var i=0;i<15;i++)q.tick();assert(s().breeding.pending.breed==='sage'&&s().breedStars.sage===2,'培育完成产生二星新品种');
   action('claim-bred');assert(s().sheep.length===3&&s().sheep[2].star===2,'后代领回普通羊群');
   click('[data-flock-tab="atlas"]');assert(document.querySelectorAll('.atlas-species').length===24,'24种育种图鉴');assert(document.querySelector('.atlas-species.is-discovered').textContent.includes('青叶羊'),'图鉴区分已发现品种');
   action('buy');assert(document.querySelector('[data-buy-breed="sage"]'),'培育成功后商店开放购买');count=s().sheep.length;click('[data-buy-breed="sage"]');assert(s().sheep.length===count+1&&s().sheep.at(-1).star===2,'可购买当前星级育种羊');action('close-modal');
   await pause();q.reset(8);action('buy');click('[data-buy-count="5"]');await pause();count=s().sheep.length;cash=s().gold;click('[data-buy-breed="normal"]');await pause();
   assert(s().sheep.length===count+5&&s().gold===cash-800,'批量购买5只准确扣费');
   var qty=document.querySelector('#nursery-quantity');qty.value='99';qty.dispatchEvent(new Event('change',{bubbles:true}));await pause();assert(document.querySelector('[data-buy-breed="normal"]').disabled,'批量空位不足不可购买');
   click('[data-buy-count="1"]');action('close-modal');q.reset(8);s().upgrades.breederPen=1;q.render();click('.control-tab[data-panel-tab="breeding"]');action('breeder-transfer');
   click('[data-breeder-add="s1"]');await pause();click('[data-breeder-add="s2"]');await pause();assert(s().sheep.filter(function(x){return x.area==='breeding';}).length===2,'育种页快捷选两只入棚');action('close-modal');
   assert(document.querySelector('#breeder-parent-a').value==='s1'&&document.querySelector('#breeder-parent-b').value==='s2','入棚自动选为亲羊');
   q.reset(8);click('.control-tab[data-panel-tab="upgrade"]');click('[data-upgrade-group="staff"]');
   for(var hire=0;hire<3;hire++){click('[data-upgrade="worker"]');await pause();}assert(document.querySelectorAll('.farm-worker').length===3&&s().upgrades.worker===3,'逐次雇佣3名独立工人');
   q.reset(8);action('butcher');var allButton=document.querySelector('[data-action="sale-select-all"]');allButton.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));allButton.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));allButton.click();await pause();await new Promise(function(resolve){setTimeout(resolve,180);});
   assert(document.querySelector('#sale-selection-quote').textContent.includes('已选 3 只')&&document.querySelector('#sale-selection-quote').textContent.includes('kg'),'全选后延迟刷新仍显示总售价肉量');
   assert(document.querySelector('[data-action="sale-live-selected"]').textContent.includes('¥')&&document.querySelector('[data-action="sale-meat-selected"]').textContent.includes('kg'),'出栏按钮同步显示金额与肉量');action('close-modal');
   q.reset(8);for(var pair of [[0,'spring'],[30,'summer'],[60,'autumn'],[90,'winter']]){s().day=pair[0];q.render();assert(document.querySelector('#pasture-scene').getAttribute('data-season')===pair[1],'四季场景 '+pair[1]);}
   assert(Array.from(document.images).every(function(im){return !im.complete||im.naturalWidth>0;}),'页面可见羊素材无缺失');
   out.textContent=JSON.stringify({ok:true,count:reports.length,checks:reports});run.textContent='PASS · '+reports.length+' 项';
  }catch(error){out.textContent=JSON.stringify({ok:false,error:error.message,checks:reports});run.textContent='FAIL · '+error.message;}
 });
}());
