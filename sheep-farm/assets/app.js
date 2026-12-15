(function () {
  'use strict';

  var SAVE_KEY = 'muyun-sheep-farm-v2';
  var PLATFORM_SAVE_KEY = 'muyun-sheep-farm-v3';
  var AUTO_SAVE_INTERVAL = 12000;
  var RETIREMENT_GOAL = 50000000;
  var contractsEngine = window.FarmOrders;
  var breedingEngine = window.FarmBreeding, life=window.ValleyLife;
  var supplyPrices = [2,3,6,15,50,150,500,2000];
  var supplyScales = [1,1.3,2,3,5,12,30,80];
  function refillPrice() { return supplyPrices[Math.max(0,Math.min(7,state.level-1))]; }
  function supplyScale() { return supplyScales[Math.max(0,Math.min(7,state.level-1))]; }
  var levelMeta = [
    { cost: 0, income: 0, opens: '添草加水、剪毛售卖、退休金' },
    { cost: 160, income: 120, opens: '绒糖羊、礼盒工坊、补给设施' },
    { cost: 420, income: 450, opens: '雇佣工人、精细剪毛、订单、特殊精料' },
    { cost: 1200, income: 1600, opens: '薄荷羊、三叶草地、冷藏仓' },
    { cost: 2800, income: 4000, opens: '蜜桃羊、营养配方、工人装备' },
    { cost: 6500, income: 10000, opens: '星愿羊、育种棚、集市商路' },
    { cost: 16000, income: 25000, opens: '树荫休憩、二阶育种' },
    { cost: 34000, income: 60000, opens: '彩虹羊、彩虹羊仔奖励、珍品礼盒' }
  ];
  var breedMeta = {
    normal: { name: '云朵羊', level: 1, unlock: 0, price: 160, sale: 420, wool: 1, desc: '普通羊。幼羊也可剪毛。' },
    gift: { name: '绒糖羊', level: 2, unlock: 480, price: 320, sale: 680, wool: 1.2, desc: '首次购入：永久开启礼盒工坊。产毛 ×1.2。' },
    mint: { name: '薄荷羊', level: 4, unlock: 1200, price: 900, sale: 1700, wool: 1.5, desc: '在场每只：全场长毛 +20%，最多 +60%。产毛 ×1.5。' },
    peach: { name: '蜜桃羊', level: 5, unlock: 2800, price: 1600, sale: 3200, wool: 1.8, desc: '在场每只：全场成长 +20%，最多 +60%。产毛 ×1.8。' },
    wish: { name: '星愿羊', level: 6, unlock: 5500, price: 3000, sale: 5200, wool: 2.2, desc: '首次购入：永久开启订单特殊奖励。产毛 ×2.2。' },
    rainbow: { name: '彩虹羊', level: 8, unlock: 7200, price: 4000, sale: 18000, wool: 4, desc: '产毛 ×4，长大耗时翻倍。成年活羊 ¥18,000 起。' }
  };
  breedingEngine.species.forEach(function(species){breedMeta[species.id]={name:species.name,level:Math.min(8,5+species.tier),unlock:0,price:species.price,sale:Math.round(species.price*.72),wool:species.wool,meat:species.meat,tier:species.tier,color:species.color,special:true,desc:species.ability.name+'：'+species.ability.text+'。成年在场生效，同品种不叠加。'};});
  var upgradeLevels = { capacity: 1, hayBarn: 2, cistern: 2, feeder: 2, worker: 3, wool: 3, shears: 3, clover: 4, meat: 4, growth: 5, boots: 5, basket: 5, merchant: 6, breederPen: 6, shade: 7, workshop: 8 };
  var sheepNames = ['棉花糖', '小麦穗', '云朵', '黑豆', '露珠', '山风', '奶盖', '星星'];
  var tips = [
    '让草槽和水槽里都有补给。幸福度越高，每次剪下的羊毛越多。',
    '羊毛达到 100% 就能剪，剪完会重新开始生长。',
    '成年羊可以出栏卖肉，留下优秀的羊继续产毛会更划算。',
    '雇工会走到羊毛旁拾取，装满背篓后送回收纳棚。',
    '升级草料仓和蓄水池，每次补充的一格也会变大。',
    'LV3 起可接原料订单。先看需要多少货，再把剩下的卖给集市。'
  ];
  var upgradeMeta = {
    capacity: { icon: '⌂', name: '羊圈扩建', desc: function (level) { return '基础名额 ' + Math.min(20,6 + level * 2) + ' 只' + (state.contracts.flockBonus ? ' · 订单 +' + state.contracts.flockBonus : ''); }, base: 180, max: 7 },
    feeder: { icon: '✣', name: '食槽改良', desc: function (level) { return '每次进食恢复 +' + level * 6 + ' 饱腹'; }, base: 120, max: 3 },
    wool: { icon: '✦', name: '羊毛品种', desc: function (level) { return '羊毛品质提升 +' + (level * 10) + '%'; }, base: 220, max: 4 },
    growth: { icon: '↗', name: '营养配方', desc: function (level) { return '成长速度提升 +' + (level * 12) + '%'; }, base: 460, max: 4 },
    meat: { icon: '◇', name: '冷藏仓', desc: function (level) { return '羊肉售价提升 +' + (level * 15) + '%'; }, base: 620, max: 3 },
    worker: { icon: '♙', name: '雇佣牧场工', desc: function (level) { return level>=3?'3人齐备，各自拾毛搬回仓库':level ? '已雇 '+level+'/3 人；下一人 LV'+workerUnlockAt(level+1) : 'LV3/5/7 可依次雇佣，共3人'; }, base: 480, max: 3 },
    boots: { icon: '↟', name: '工人靴子', desc: function (level) { return '行走速度 +' + level * 25 + '%'; }, base: 280, max: 3, requires: 'worker' },
    basket: { icon: '▤', name: '搬运背篓', desc: function (level) { return '每趟可搬 ' + workerCapacity(level) + ' 堆羊毛'; }, base: 360, max: 3, requires: 'worker' },
    hayBarn: { icon: '▥', name: '草料仓', desc: function (level) { return '干草容量 +' + Math.round(level * 12 * supplyScale()); }, base: 80, max: 3 },
    cistern: { icon: '≈', name: '蓄水池', desc: function (level) { return '清水容量 +' + Math.round(level * 12 * supplyScale()); }, base: 70, max: 3 },
    clover: { icon: '♧', name: '三叶草地', desc: function (level) { return '闲逛啃草恢复 ' + level * 4 + ' 饱腹'; }, base: 440, max: 3 },
    shade: { icon: '♠', name: '树荫休憩', desc: function (level) { return '休息恢复幸福度 +' + level * .5; }, base: 320, max: 3 },
    shears: { icon: '✂', name: '精细剪毛', desc: function (level) { return '每次剪毛产量 +' + level * 15 + '%'; }, base: 200, max: 3 },
    merchant: { icon: '¥', name: '集市商路', desc: function (level) { return '原料售价、委托奖励 +' + level * 8 + '%'; }, base: 560, max: 3 },
    breederPen: { icon: '♧', name: '种羊牧栏', desc: function (level) { return '独立种羊位 '+breedingEngine.breederCapacity(level)+' 个'; }, base: 18000, max: 3, unlockAt: 6 },
    workshop: { icon: '▣', name: '礼盒车间', desc: function (level) { return level ? '已解锁礼盒加工' : '牧场 LV8 后解锁礼盒加工'; }, base: 1600, max: 1, unlockAt: 8 }
  };
  var upgradeGroups = { pasture: ['capacity', 'hayBarn', 'cistern', 'feeder', 'clover', 'shade'], flock: ['wool', 'growth', 'shears','breederPen'], staff: ['worker', 'boots', 'basket'], trade: ['meat', 'merchant'] };
  var activeUpgradeGroup = 'pasture';
  var activeFlockTab='breeding',nurseryQuantity=1,transferModalOpen=false;
  var recipeMeta = {
    wool: { name: '羊毛礼盒', input: 'wool', amount: 2, price: 220, label: '羊毛礼盒' },
    meat: { name: '鲜肉礼盒', input: 'meat', amount: 2.5, price: 380, label: '鲜肉礼盒' }
  };
  var defaultState = {
    trails: window.FarmTrails.normalize(), life:life.normalize(),
    calendarVersion: 1, progressionVersion: 1, level: 1, savings: 0, breeds: { normal: true, gift:false, mint: false, peach: false, wish:false, rainbow: false }, breedStars:{}, day: 0, dayPhase: 0, gold: 300, earned: 0, careDone: false, retired: false, retirementClaimed: false, hay: 26, water: 22, wool: 0, meat: 0, happiness: 88, cycle: 0, savedAt: 0,
    upgrades: { capacity: 0, feeder: 0, wool: 0, growth: 0, meat: 0, worker: 0, workshop: 0, boots: 0, basket: 0, hayBarn: 0, cistern: 0, clover: 0, shade: 0, shears: 0, merchant: 0, breederPen: 0 },
    worker: { x: 50, y: 88, mode: 'idle', targetId: '', carry: 0, count: 0, direction: 1, until: 0 }, extraWorkers:[],
    contracts: contractsEngine.normalize(null,1), breeding:{active:null,pending:null},
    feeds: {wool:0,growth:0},
    tutorial: {seen:false,done:false,steps:[false,false,false,false],supplies:{hay:false,water:false}},
    woolDrops: [], boxes: { wool: 0, meat: 0 }, workshopUnlocked: false, workshop: { recipe: 'wool', progress: 0, running: false }, conveyor: { wool: { progress: 0, running: false }, meat: { progress: 0, running: false } }, order: { type: 'wool', qty: 2, reward: 420 },
    sheep: [
      { id: 's1', name: '棉花糖', star:1, area:'pasture', age: 8, hunger: 82, thirst: 91, wool: 0, zone: 0, x: 22, y: 28, tx: 22, ty: 28, direction: 1, action: 'idle', actionUntil: 0 },
      { id: 's2', name: '小麦穗', star:1, area:'pasture', age: 12, hunger: 73, thirst: 69, wool: 15, zone: 1, x: 66, y: 26, tx: 66, ty: 26, direction: -1, action: 'idle', actionUntil: 0 },
      { id: 's3', name: '云朵', star:1, area:'pasture', age: 16, hunger: 93, thirst: 86, wool: 30, zone: 2, x: 30, y: 68, tx: 30, ty: 68, direction: 1, action: 'idle', actionUntil: 0 }
    ]
  };
  Object.keys(breedMeta).forEach(function(key){defaultState.breeds[key]=key==='normal';defaultState.breedStars[key]=key==='normal'?1:0;});
  defaultState.sheep.forEach(function(s){s.breed='normal';});
  var miniTool = window.xhs && window.xhs.miniTool;
  var platformStorage = !!(miniTool && typeof miniTool.getStorage === 'function' && typeof miniTool.setStorage === 'function');
  var accountScope = accountStorageScope();
  var state = window.xhs ? cloneState() : loadState();
  var toastTimer = null;
  var storageHydrated = !platformStorage;
  var pendingPlatformSave = false;
  var cloudStore = null, cloudEnabled = false, cloudBusy = false, lastCloudSave = 0;
  var saveQueue = Promise.resolve(), saveStatus = platformStorage ? '正在读取存档' : state.savedAt ? '本机存档已载入' : '新羊场';
  var lastLifecycleSave = 0, lastAutoSaveRequest = 0;
  var sheepSequence = 0;
  var clockPhaseStartedAt = Date.now();
  var grassField = null;
  var modalReturnFocus = null;
  var onboardingOpen = false;
  var villageIO={
    state:function(){return state;},esc:esc,label:lambName,art:sheepArtSource,
    hayCapacity:hayCapacity,waterCapacity:waterCapacity,woolPrice:woolPrice,bookIncome:bookIncome,
    advanceTutorial:advanceTutorial,free:function(){return capacity()-pastureSheep().length;},
    adopt:function(variant){addSheep('normal',1,'pasture',variant);},
    reset:resetModalScroll,list:listHTML,close:closeModal,toast:showToast,
    save:function(){render();saveState(false);},
    go:function(name){
      closeModal();
      if(name==='trails'){modalReturnFocus=document.querySelector('[data-action="trails"]');trailGame.open();return;}
      showPanel(name,true);
    }
  };
  var village=window.createVillageUI&&window.createVillageUI(villageIO);
  var selectedLamb='', albumOpen=false;
  var trailGame=window.createTrailGame && window.createTrailGame({
    state:function(){return state;},
    ready:function(){return storageHydrated&&!cloudBusy;},
    reset:resetModalScroll,
    close:closeModal,
    save:function(){renderKeepsakes();if(village)village.refresh();saveState(false);}
  });
  var saleModalOpen = false, saleSelection = Object.create(null);
  var sheepAnimations = {}, sheepArtCache = {};
  var breedingSelection={parentA:'',parentB:'',breed:''};
  var sheepSequences = {idle:[2,700],walk:[4,130],sit:[2,800],eat:[3,280],drink:[3,320],lie:[2,900],sleep:[2,1000]};
  var pressedControl = null, pendingLists = [], pressSequence=0, hydrationFlight = null, platformWritePending = null, cloudRequest = 0;
  function deadline(work) {
    return new Promise(function(resolve,reject){
      var timer=setTimeout(function(){var e=new Error('存储响应超时');e.errCode='TIMEOUT';reject(e);},8000);
      Promise.resolve().then(work).then(function(v){clearTimeout(timer);resolve(v);},function(e){clearTimeout(timer);reject(e);});
    });
  }
  function listHTML(node,html) {
    if(!node)return;
    if(pressedControl && typeof node.contains==='function' && node.contains(pressedControl)) {
      node._farmPendingHTML=html;if(pendingLists.indexOf(node)<0)pendingLists.push(node);return;
    }
    if(node._farmHTML===html){node._farmPendingHTML=null;return;}
    node.innerHTML=html;node._farmHTML=html;node._farmPendingHTML=null;
  }
  function releaseControls() {
    pressSequence+=1;
    pressedControl=null;
    setTimeout(function(){var nodes=pendingLists.slice();pendingLists=[];nodes.forEach(function(n){if(n._farmPendingHTML!==null)listHTML(n,n._farmPendingHTML);});},0);
  }

  function cloneState() { return JSON.parse(JSON.stringify(defaultState)); }
  function isNight() { return Number(state.dayPhase) >= 12; }
  function clockSnapshot(phase, elapsed) {
    phase = Math.max(0, Math.min(14, Number(phase) || 0));
    var fraction = Math.max(0, Math.min(.999, (Number(elapsed) || 0) / 4000));
    var night = phase >= 12;
    var minutes = Math.floor((night ? 1080 + (phase - 12 + fraction) * 240 : 360 + (phase + fraction) * 60) % 1440);
    var seconds = Math.max(1, Math.ceil(((night ? 15 : 12) - phase - fraction) * 4));
    function pad(value) { return value < 10 ? '0' + value : String(value); }
    return { time: pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60), night: night, seconds: seconds, progress: (phase + fraction) / 15 * 100 };
  }
  function renderClock() {
    var ready = !(platformStorage && !storageHydrated) && !cloudBusy && !onboardingOpen;
    var clock = clockSnapshot(state.dayPhase, ready ? Date.now() - clockPhaseStartedAt : 0);
    setText('season-label', '第 ' + state.day + ' 天');
    var season=seasonInfo();setText('farm-season',season.name+'季 · '+season.day+'/30');
    setText('game-clock', clock.time);
    setText('day-night-icon', clock.night ? '☾' : '☀');
    setText('clock-period', clock.night ? '夜晚' : '白昼');
    setText('clock-countdown', ready ? clock.seconds + ' 秒后' + (clock.night ? '天亮' : '入夜') : onboardingOpen ? '开始放牧后计时' : '读取进度中');
    var fill = document.getElementById('clock-fill'), widget = document.getElementById('game-clock-widget');
    if (fill) fill.style.width = clock.progress.toFixed(1) + '%';
    if (widget) { widget.classList.toggle('is-night', clock.night); widget.setAttribute('aria-label', '第 ' + state.day + ' 天，' + clock.time + '，' + (clock.night ? '夜晚' : '白昼') + '，' + clock.seconds + ' 秒后' + (clock.night ? '天亮' : '入夜')); }
  }
  function loadState() {
    var fresh = cloneState();
    try {
      var raw = window.localStorage && window.localStorage.getItem(SAVE_KEY);
      if (!raw) return fresh;
      var saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.sheep)) return fresh;
      return mergeState(fresh, saved);
    } catch (error) { return fresh; }
  }
  function accountStorageScope() {
    var xhs = window.xhs || {}, launch = xhs.launchOptions || {}, env = launch.miniToolEnv || {};
    var candidates = [launch.userId, launch.openId, launch.accountId, launch.uid, env.userId, env.openId, env.accountId, env.userDataPath];
    for (var i = 0; i < candidates.length; i += 1) {
      if (typeof candidates[i] === 'string' && candidates[i].trim()) return 'acct-' + stableHash(candidates[i].trim());
    }
    return 'acct-platform';
  }
  function stableHash(value) {
    var hash = 2166136261;
    for (var i = 0; i < value.length; i += 1) { hash ^= value.charCodeAt(i); hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24); }
    return (hash >>> 0).toString(36);
  }
  function platformStorageKey() { return PLATFORM_SAVE_KEY + ':' + accountScope; }
  function parseStorageData(result) {
    var data = result && result.data;
    if (data === null || data === undefined || data === '') return null;
    if (typeof data === 'string') { return JSON.parse(data); }
    return data;
  }
  function readPlatformState() {
    if (!platformStorage) return Promise.resolve({ ok: false, data: null });
    return deadline(function () { return miniTool.getStorage({ key: platformStorageKey() }); }).then(function (result) {
      if (!result || !Object.prototype.hasOwnProperty.call(result, 'data') || (result.errMsg && result.errMsg !== 'getStorage:ok')) throw new Error('save read failed');
      var data = parseStorageData(result);
      if (data !== null && (!data || !Array.isArray(data.sheep))) throw new Error('invalid save');
      return { ok: true, data: data };
    }).catch(function () { return { ok: false, data: null }; });
  }
  function writePlatformState(snapshot) {
    if (!platformStorage) return Promise.resolve(false);
    // A timed-out native write may still finish: never overlap it with a newer write.
    if(platformWritePending)return Promise.resolve(false);
    var nativeWrite=Promise.resolve().then(function(){return miniTool.setStorage({key:platformStorageKey(),data:snapshot});});
    platformWritePending=nativeWrite;
    nativeWrite.then(function(){if(platformWritePending===nativeWrite)platformWritePending=null;},function(){if(platformWritePending===nativeWrite)platformWritePending=null;});
    return deadline(function(){return nativeWrite;}).then(function(result){return !!result&&result.errMsg==='setStorage:ok';}).catch(function(){return false;});
  }
  function hydratePlatformState() {
    if (!platformStorage) return;
    if(storageHydrated)return Promise.resolve(true);
    if(hydrationFlight)return hydrationFlight;
    hydrationFlight=readPlatformState().then(function (result) {
      if (!result.ok) { saveStatus = '存档读取失败'; render(); showToast('账号存档读取失败，已暂停保存，避免覆盖原进度。'); return; }
      if (result.data && Array.isArray(result.data.sheep)) state = mergeState(cloneState(), result.data);
      storageHydrated = true;
      clockPhaseStartedAt = Date.now();
      saveStatus = state.savedAt ? '本机存档已载入' : '全新羊场 · 第 0 天';
      render();
      setupCloudStorage();
      maybeStartTutorial();
      if (pendingPlatformSave) { pendingPlatformSave = false; showToast('账号存档已加载，请再操作一次保存。'); }
    }).then(function(){hydrationFlight=null;},function(){hydrationFlight=null;saveStatus='存档读取失败';render();});
    return hydrationFlight;
  }
  function setupCloudStorage() {
    if (!miniTool || typeof window.createFarmCloudSave !== 'function') return;
    var launch = window.xhs.launchOptions || {}, build = Number(launch.miniToolEnv && launch.miniToolEnv.buildVersion) || 0;
    var launchPromise = build || typeof miniTool.getLaunchOptions !== 'function' ? Promise.resolve(launch) : Promise.resolve().then(function () { return miniTool.getLaunchOptions(); });
    launchPromise.then(function (options) {
      var env = options && options.miniToolEnv;
      cloudStore = window.createFarmCloudSave(miniTool, env && env.buildVersion);
      document.getElementById('cloud-save-button').hidden = !cloudStore;
    }).catch(function () {});
  }
  function syncCloudStorage(manual) {
    if (!cloudStore || cloudBusy) return Promise.resolve(false);
    cloudBusy = true; setText('save-status', '正在同步云存档');render();
    var token=++cloudRequest;
    var ready = cloudEnabled && !manual ? Promise.resolve(null) : deadline(function(){return cloudStore.load();});
    return ready.then(function (remote) {
      if(token!==cloudRequest)throw new Error('过期同步');
      if (remote && (Number(remote.savedAt) || 0) > state.savedAt) {
        state = mergeState(cloneState(), remote); clockPhaseStartedAt = Date.now(); render();
        return saveState(false).then(function (ok) { if (!ok) throw new Error('云端已读取，本机保存失败'); return true; });
      }
      var copy = JSON.parse(JSON.stringify(state)); copy.savedAt = Date.now();
      return deadline(function(){return cloudStore.save(copy);});
    }).then(function () {
      cloudEnabled = true; lastCloudSave = Date.now(); setText('save-status', '云端已同步');
      if (manual) showToast('云存档已同步，同账号换设备可以恢复。'); return true;
    }).catch(function (error) {
      var unauthorized = Number(error.errCode) === 1006;
      if (unauthorized) { document.getElementById('cloud-save-button').hidden = true; cloudStore = null; }
      setText('save-status', unauthorized ? '本机存档 · 云端待开通' : '本机存档 · 云同步未完成');
      if (manual) showToast(unauthorized ? '云存档尚未开通，请先申请平台权限；本机进度仍可保存。' : '云存档未同步成功，本机进度保留；请稍后重试。');
      return false;
    }).then(function (ok) { cloudBusy = false;cloudRequest+=1;render();return ok; });
  }
  function mergeState(base, saved) {
    Object.keys(base).forEach(function (key) { if (saved[key] !== undefined && ['upgrades', 'sheep', 'worker', 'contracts', 'tutorial', 'breeds','feeds','breedStars','breeding','extraWorkers'].indexOf(key) < 0) base[key] = saved[key]; });
    base.day = Math.max(0, (Number(saved.day) || 0) - (saved.calendarVersion === 1 ? 0 : 8));
    base.trails=window.FarmTrails.normalize(saved.trails);
    base.calendarVersion = 1;
    base.dayPhase = Math.max(0, Math.min(14, Math.floor(Number(base.dayPhase) || 0)));
    if (saved.upgrades) Object.keys(base.upgrades).forEach(function (key) { if (saved.upgrades[key] !== undefined) base.upgrades[key] = Number(saved.upgrades[key]) || 0; });
    base.level = Math.max(1, Math.min(levelMeta.length, Math.floor(Number(saved.level) || 1)));
    if (saved.progressionVersion !== 1) Object.keys(base.upgrades).forEach(function (key) { if (base.upgrades[key]) base.level = Math.max(base.level, upgradeLevels[key] || 1); });
    base.progressionVersion = 1;
    base.savings = Math.max(0, Math.floor(Number(saved.savings) || 0));
    // Legacy retired saves without a stored amount used the former 100-million goal.
    if (saved.retirementClaimed && saved.savings === undefined) base.savings = 100000000;
    base.retired = base.savings >= RETIREMENT_GOAL;if(!base.retired)base.retirementClaimed=false;
    base.life=life.normalize(saved.life,base.retired&&base.retirementClaimed);
    Object.keys(breedMeta).forEach(function (key) { base.breeds[key] = key === 'normal' || !!(saved.breeds && saved.breeds[key]); });
    if (Array.isArray(saved.woolDrops)) base.woolDrops = saved.woolDrops.map(function (drop) { return { id: drop.id || 'drop-' + Date.now(), x: Number(drop.x) || 50, y: Number(drop.y) || 50, amount: Number(drop.amount) || .8 }; });
    if (saved.boxes) Object.keys(base.boxes).forEach(function (key) { if (saved.boxes[key] !== undefined) base.boxes[key] = Number(saved.boxes[key]) || 0; });
    base.workshopUnlocked = Boolean(saved.workshopUnlocked || (saved.upgrades && saved.upgrades.workshop > 0));
    if (saved.workshop) { base.workshop.recipe = saved.workshop.recipe === 'meat' ? 'meat' : 'wool'; base.workshop.progress = Number(saved.workshop.progress) || 0; base.workshop.running = Boolean(saved.workshop.running); }
    if (saved.conveyor) ['wool', 'meat'].forEach(function (key) { if (saved.conveyor[key]) { base.conveyor[key].progress = Number(saved.conveyor[key].progress) || 0; base.conveyor[key].running = Boolean(saved.conveyor[key].running); } });
    if (saved.order) { base.order.type = saved.order.type === 'meat' ? 'meat' : 'wool'; base.order.qty = Number(saved.order.qty) || 2; base.order.reward = Number(saved.order.reward) || (base.order.type === 'meat' ? 720 : 420); }
    if (saved.worker) {
      Object.keys(base.worker).forEach(function (key) { if (saved.worker[key] !== undefined) base.worker[key] = saved.worker[key]; });
      if (['idle', 'walking', 'picking', 'carrying', 'unloading'].indexOf(base.worker.mode) < 0) base.worker.mode = 'idle';
      base.worker.carry = Math.max(0, Number(base.worker.carry) || 0); base.worker.count = Math.max(0, Number(base.worker.count) || 0);
    }
    base.upgrades.worker=Math.max(0,Math.min(3,Math.floor(base.upgrades.worker||0)));
    base.extraWorkers=[0,1].map(function(i){return normalizeWorker(saved.extraWorkers&&saved.extraWorkers[i],i+1);});
    base.contracts = contractsEngine.normalize(saved.contracts,base.level,saved.tradeOrder);
    base.breedStars=Object.create(null);Object.keys(breedMeta).forEach(function(key){base.breedStars[key]=key==='normal'?1:Math.max(0,Math.min(5,Math.floor(Number(saved.breedStars&&saved.breedStars[key])||0)));});
    base.breeding = {active:null,pending:null};
    if(saved.breeding){
      if(saved.breeding.active&&breedingEngine.isSpecial(saved.breeding.active.breed))base.breeding.active={breed:saved.breeding.active.breed,star:Math.max(1,Math.min(5,Math.floor(Number(saved.breeding.active.star)||1))),ticks:Math.max(0,Math.floor(Number(saved.breeding.active.ticks)||0)),total:Math.max(1,Math.floor(Number(saved.breeding.active.total)||1)),parents:Array.isArray(saved.breeding.active.parents)?saved.breeding.active.parents.slice(0,2).map(String):[]};
      if(saved.breeding.pending&&breedingEngine.isSpecial(saved.breeding.pending.breed))base.breeding.pending={breed:saved.breeding.pending.breed,star:Math.max(1,Math.min(5,Math.floor(Number(saved.breeding.pending.star)||1)))};
    }
    ['wool','growth'].forEach(function (kind) {base.feeds[kind] = Math.max(0,Math.min(72,Math.floor(Number(saved.feeds && saved.feeds[kind]) || 0)));});
    base.tutorial = saved.tutorial ? {seen:!!saved.tutorial.seen,done:!!saved.tutorial.done,steps:[0,1,2,3].map(function (i) {return !!(saved.tutorial.steps && saved.tutorial.steps[i]);})} : {seen:true,done:true,steps:[true,true,true,true]};
    base.tutorial.supplies={hay:!!(base.tutorial.steps[0] || saved.tutorial&&saved.tutorial.supplies&&saved.tutorial.supplies.hay),water:!!(base.tutorial.steps[0] || saved.tutorial&&saved.tutorial.supplies&&saved.tutorial.supplies.water)};
    base.sheep = saved.sheep.map(function (sheep, index) {
      var positions = [{ x: 16, y: 24 }, { x: 78, y: 20 }, { x: 41, y: 58 }, { x: 68, y: 68 }], pos = positions[index % positions.length];
      var breed = breedMeta[sheep.breed] ? sheep.breed : 'normal';
      if (breed !== 'normal' && !saved.breeds) base.breeds[breed] = true;
      var star=Math.max(1,Math.min(5,Math.floor(Number(sheep.star)||1)));
      if(breedingEngine.isSpecial(breed)){base.breeds[breed]=true;base.breedStars[breed]=Math.max(base.breedStars[breed]||0,star);}
      return { id: sheep.id || 's' + (index + 1), breed: breed, star:star,area:sheep.area==='breeding'?'breeding':'pasture',name: sheep.name || sheepNames[index % sheepNames.length], age: Math.max(0, Number(sheep.age) || 0), hunger: Number(sheep.hunger) || 0, thirst: Number(sheep.thirst) || 0, wool: Number(sheep.wool) || 0, zone: Number(sheep.zone) || (index % 4), x: Math.max(13, Math.min(87, Number(sheep.x) || pos.x)), y: Math.max(18, Math.min(78, Number(sheep.y) || pos.y)), direction: Number(sheep.direction) < 0 ? -1 : 1, action: 'idle', actionUntil: 0 };
    });
    base.sheep.forEach(function(a,i){
      a.variant=life.valid(saved.sheep[i].variant);
      life.remember(base,a.variant);
    });
    ['active','pending'].forEach(function(k){
      if(base.breeding[k])base.breeding[k].variant=life.valid(saved.breeding[k].variant);
    });
    if(base.breeding.pending)life.remember(base,base.breeding.pending.variant);
    base.upgrades.breederPen=Math.max(0,Math.min(3,Math.floor(base.upgrades.breederPen||0)));
    if(base.breeding.pending){var pending=base.breeding.pending;base.breeds[pending.breed]=true;base.breedStars[pending.breed]=Math.max(base.breedStars[pending.breed]||0,pending.star);}
    if(base.breeding.active){var active=base.breeding.active;active.total=Math.max(1,Math.min(active.total,breedingEngine.incubationTicks(breedingEngine.byId[active.breed])));active.ticks=Math.min(active.total,active.ticks);if(active.parents.length!==2||active.parents[0]===active.parents[1]||!active.parents.every(function(id){return base.sheep.some(function(s){return s.id===id&&s.area==='breeding'&&s.age>=60;});}))base.breeding.active=null;}
    if(base.sheep.some(function (s) {return s.breed==='gift';})) base.workshopUnlocked = true;
    if(base.sheep.some(function (s) {return s.breed==='wish';})) base.contracts.specialUnlocked = true;
    // rainbowLimit is retained inside old save data for compatibility; it no longer gates play.
    return base;
  }
  function saveState(showMessage, reason) {
    if (platformStorage && !storageHydrated) { pendingPlatformSave = true; if (showMessage) showToast('正在读取账号进度，请稍候。'); return Promise.resolve(false); }
    var snapshot = JSON.parse(JSON.stringify(state)), savedAt = Date.now(); snapshot.savedAt = savedAt;
    var serialized = JSON.stringify(snapshot);
    var automatic = reason === 'auto' || reason === 'lifecycle';
    saveStatus = automatic ? '自动保存中' : '保存中';
    var operation = saveQueue.then(function () {
      if (platformStorage) return writePlatformState(serialized);
      // This branch is only for the separate local browser preview.
      if (window.xhs) return false;
      try { if (!window.localStorage) return false; window.localStorage.setItem(SAVE_KEY, serialized); return true; } catch (error) { return false; }
    }).then(function (ok) {
      if (ok) { state.savedAt = Math.max(state.savedAt, savedAt); saveStatus = automatic ? '自动已保存' : '本机已保存'; setText('last-save', relativeSave(state.savedAt)); }
      else saveStatus = '保存失败，请重试';
      setText('save-status', saveStatus);
      if (showMessage) showToast(ok ? '进度已保存。' : '保存失败，当前进度尚未落盘，请稍后重试。');
      if (ok && cloudEnabled && !cloudBusy && Date.now() - lastCloudSave >= 60000) syncCloudStorage(false);
      return ok;
    });
    saveQueue = operation.catch(function () { return false; });
    render();
    return operation;
  }
  function autoSave() {
    if ((platformStorage && !storageHydrated) || cloudBusy) return Promise.resolve(false);
    var now = Date.now();
    if (now - lastAutoSaveRequest < AUTO_SAVE_INTERVAL - 1000) return Promise.resolve(false);
    lastAutoSaveRequest = now;
    return saveState(false, 'auto');
  }
  function saveOnLifecycle() {
    var now = Date.now();
    if (now - lastLifecycleSave < 2000) return;
    lastLifecycleSave = now;
    saveState(false, 'lifecycle');
  }
  function handleVisibilityChange() {
    if (document.visibilityState === 'hidden') saveOnLifecycle();
  }
  function number(value, digits) { return Number(value).toFixed(digits === undefined ? 0 : digits); }
  function gold(value) { return Math.round(value).toLocaleString('zh-CN'); }
  function formatIncome(value) { return gold(Math.floor(value)); }
  function walletAmount(value) {
    if(window.innerWidth<=760 && value>=1000000){
      return value>=100000000?(Math.floor(value/1000000)/100)+'亿':(Math.floor(value/1000)/10)+'万';
    }
    return gold(value);
  }
  function bookIncome(amount) {
    var income = Math.max(0, Number(amount) || 0);
    state.gold += income; state.earned += income;
  }
  function depositSavings(amount) {
    var text = String(amount === undefined ? document.getElementById('deposit-amount').value : amount).trim();
    if (!/^\d+$/.test(text)) { showToast('请输入要存入的整数金额。'); return false; }
    var value = Number(text);
    if (!Number.isSafeInteger(value) || !Number.isSafeInteger(state.savings + value) || value <= 0 || value > Math.floor(state.gold)) { showToast('存入金额需要大于 0，且不能超过钱包余额。'); return false; }
    state.gold -= value; state.savings += value;
    state.retired = state.savings >= RETIREMENT_GOAL;
    document.getElementById('deposit-amount').value = '';
    render(); saveState(false); showToast('已存入退休金 ¥' + gold(value) + (state.retired ? ' · 退休目标达成！' : '。'));
    return true;
  }
  function levelUp() {
    var next = levelMeta[farmLevel()];
    if (!next) return false;
    if (state.earned < next.income) { showToast('累计营业收入达到 ¥' + gold(next.income) + ' 后才能升级。'); return false; }
    if (state.gold < next.cost) { showToast('牧场升级需要钱包余额 ¥' + gold(next.cost) + '。'); return false; }
    state.gold -= next.cost; state.level += 1;
    contractsEngine.ensureSlots(state.contracts,state.level);
    render(); saveState(false); showToast('牧场升至 LV' + state.level + ' · 可解锁' + next.opens);
    return true;
  }
  function unlockBreed(key) {
    var meta = breedMeta[key];
    if (!meta || meta.special || state.breeds[key]) return false;
    if (farmLevel() < meta.level || state.gold < meta.unlock) { showToast('需要 LV' + meta.level + ' 和 ¥' + gold(meta.unlock) + ' 解锁费。'); return false; }
    state.gold -= meta.unlock; state.breeds[key] = true;
    render(); saveState(false); showToast(meta.name + '品种已解锁，现在可以购买羊仔。'); return true;
  }
  function retire() {
    if (state.savings < RETIREMENT_GOAL) { showToast('退休积蓄还差 ¥' + formatIncome(RETIREMENT_GOAL - state.savings) + '。'); return; }
    state.retired = true; state.retirementClaimed = true; saveState(false);
    var modal = document.getElementById('modal');
    document.getElementById('modal-kicker').textContent = '五千万退休计划';
    document.getElementById('modal-title').textContent = '退休啦，带羊群去旅行';
    document.getElementById('modal-copy').textContent = '高山、雪山和海岛牧场已开放。带上原来的羊群，收集各地特产，领养当地的小羊。';
    document.getElementById('modal-body').innerHTML = '<div class="retirement-ending"><span class="ending-sheep">♧</span><strong>¥' + formatIncome(state.savings) + '</strong></div><button type="button" class="v-primary" data-action="map">打开旅行地图</button>';
    render();
    modal.hidden = false;resetModalScroll();
  }
  function capacity() { return Math.min(20,6+state.upgrades.capacity*2)+state.contracts.flockBonus; }
  function pastureSheep() { return state.sheep.filter(function(s){return s.area!=='breeding';}); }
  function breederSheep() { return state.sheep.filter(function(s){return s.area==='breeding';}); }
  function breederCapacity() { return farmLevel()>=6?breedingEngine.breederCapacity(state.upgrades.breederPen):0; }
  function seasonInfo() { var names=['春','夏','秋','冬'],index=Math.floor((Math.max(0,state.day)%120)/30);return {name:names[index],index:index,day:Math.max(0,state.day)%30+1,wool:index===1?1.06+abilities().season:1,growth:index===0?1.06+abilities().season:1,sales:index===2?1.06+abilities().season:1}; }
  function abilities(){return breedingEngine.effects(state.sheep);}
  function breedingFee(species,a,b){var star=breedingEngine.offspringStar(a.star,b.star),discount=a.breed===b.breed?abilities().pureDiscount:0;return Math.ceil(breedingEngine.breedCost(species,star)*(1-discount)/10)*10;}
  function recipeInput(type){return Number((recipeMeta[type].amount*(1-abilities().boxSavings)).toFixed(2));}
  function starYield(sheep) { return breedingEngine.starYield(sheep&&sheep.star); }
  function rainbowCount() { return state.sheep.filter(function (s) {return s.breed==='rainbow';}).length; }
  function hayCapacity() { return Math.round((40 + state.upgrades.capacity * 5 + state.upgrades.hayBarn * 12) * supplyScale() * (1+abilities().storage)); }
  function waterCapacity() { return Math.round((40 + state.upgrades.capacity * 5 + state.upgrades.cistern * 12) * supplyScale() * (1+abilities().storage)); }
  function tradeBonus() { return 1 + state.upgrades.merchant * .08; }
  function woolPrice() { return Math.round((56 + state.upgrades.wool * 7) * tradeBonus() * seasonInfo().sales * (1+abilities().woolSale)); }
  function meatPrice() { return Math.round(118 * (1 + state.upgrades.meat * .15) * tradeBonus() * seasonInfo().sales * (1+abilities().meatSale)); }
  function customerBonuses() { return contractsEngine.bonuses(state.contracts.satisfaction); }
  function workerUnlockAt(count){return [3,5,7][Math.max(0,Math.min(2,count-1))];}
  function upgradeCost(key) { if(key==='worker')return [480,1600,5200][Math.min(2,state.upgrades.worker)];return Math.round(upgradeMeta[key].base * [1,2.25,4.5,8,12,18,26][Math.min(6,state.upgrades[key])] / 10) * 10; }
  function recipeUnitPrice(type) { var meta = recipeMeta[type],stage=Math.max(0,farmLevel()-1); return Math.max(Math.ceil(meta.price*(1+stage*.04)),Math.ceil(meta.amount * (type === 'wool' ? woolPrice() : meatPrice()) * (1.25+stage*.03))); }
  function specialFeedPrice(kind) { return (kind==='wool'?500:800)*[1,1,1,2,4,8,16,32][Math.min(7,Math.max(0,farmLevel()-1))]; }
  function buySpecialFeed(kind) {
    if(['wool','growth'].indexOf(kind)<0||farmLevel()<3) {showToast('牧场 LV3 后开放特殊精料。');return false;}
    if(state.feeds[kind]>0) {showToast('这份精料正在生效，效果不叠加。');return false;}
    var price=specialFeedPrice(kind);if(state.gold<price) {showToast('特殊精料需要 ¥'+gold(price)+'，先留好日常补给钱。');return false;}
    state.gold-=price;state.feeds[kind]=Math.ceil((kind==='wool'?30:45)*(1+(kind==='wool'?abilities().woolFeedDuration:abilities().growthFeedDuration)));render();saveState(false);showToast((kind==='wool'?'长绒精料：长毛 +20%':'成长精料：幼羊成长 +30%')+'，持续 '+state.feeds[kind]*4+' 秒。');return true;
  }
  function renderSpecialFeeds() {
    var panel=document.getElementById('special-feed-panel');if(panel)panel.hidden=farmLevel()<3;
    ['wool','growth'].forEach(function(kind){var active=state.feeds[kind]>0,button=document.querySelector('[data-feed-kind="'+kind+'"]');setText(kind+'-feed-price','¥'+gold(specialFeedPrice(kind)));setText(kind+'-feed-time',active?'剩余 '+state.feeds[kind]*4+' 秒':'未使用');if(button){button.disabled=!!(platformStorage&&!storageHydrated)||active||state.gold<specialFeedPrice(kind);button.textContent=active?'生效中':'购买使用';}});
  }
  function orderReward() { return Math.ceil(Math.max(state.order.reward,Math.ceil(state.order.qty * recipeUnitPrice(state.order.type) * 1.15))*customerBonuses().order); }
  function farmLevel() { return state.level; }
  function featureLevel(key) { return upgradeLevels[key] || 1; }
  function flockBonus(breed) { return 1 + Math.min(3, state.sheep.filter(function (s) { return s.breed === breed; }).length) * .2; }
  function isAdult(sheep) { return sheep.age >= 60; }
  function canShear(sheep) { return sheep.wool >= 100; }
  function readyAdults() { return state.sheep.filter(function(s){return isAdult(s)&&!isActiveBreedingParent(s.id);}); }
  function readySheep() { return state.sheep.filter(canShear); }
  function find(id) { return state.sheep.filter(function (sheep) { return sheep.id === id; })[0]; }
  function esc(value) { return String(value).replace(/[&<>"']/g, function (char) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]; }); }

  function showToast(message) {
    var toast = document.getElementById('toast');
    toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2500);
  }
  function setText(id, text) { var node = document.getElementById(id); if (node && node.textContent!==String(text)) node.textContent = text; }
  function setFill(id, value) {
    var node = document.getElementById(id);
    if (node) node.style.height = Math.max(0, Math.min(100, value)).toFixed(1) + '%';
  }
  function renderSupplies() {
    ['hay', 'water'].forEach(function (type) {
      var limit = type === 'hay' ? hayCapacity() : waterCapacity();
      var label = type === 'hay' ? '干草槽' : '清水槽';
      var button = document.querySelector('.' + type + '-station');
      var full = state[type] >= limit;
      setText(type + '-value', Math.floor(state[type]));
      setText(type + '-capacity', limit);
      setFill(type + '-fill', state[type] / limit * 100);
      var price = refillPrice(), priceNode = button.querySelector('.refill-price');
      if(priceNode) priceNode.textContent = '+1格 ¥' + price;
      button.setAttribute('aria-label', label + '，' + Math.floor(state[type]) + '/' + limit + '，点击花费 ' + price + ' 金币补充一格');
      button.title = full ? label + '已满' : '点击补一格 · ¥' + price + ' · +' + number(limit/10,1);
      button.classList.toggle('full', full);
    });
  }

  function render() {
    renderClock();
    renderKeepsakes();
    if(village)village.refresh();
    setText('weather-icon', isNight() ? '☾' : '☀');
    if (document.body && document.body.classList) document.body.classList.toggle('night-mode', isNight());
    if(document.body&&document.body.classList){['spring','summer','autumn','winter'].forEach(function(name,i){document.body.classList.toggle('season-'+name,seasonInfo().index===i);var scene=document.getElementById('pasture-scene');if(scene&&seasonInfo().index===i)scene.setAttribute('data-season',name);});}
    if (document.getElementById('pasture-scene')) document.getElementById('pasture-scene').classList.toggle('night-mode', isNight());
    if(window.FarmSeasons&&window.FarmSeasons.refresh)window.FarmSeasons.refresh();
    setText('gold-value', walletAmount(state.gold));
    document.getElementById('gold-value').title=gold(state.gold);
    setText('sheep-count', state.sheep.length); setText('sheep-capacity', '/ ' + (capacity()+breederCapacity()));
    setText('happiness-value', Math.round(state.happiness) + '%');
    renderSupplies();
    setText('wool-stock', number(state.wool, 1)); setText('meat-stock', number(state.meat, 1)); setText('wool-price', woolPrice()); setText('meat-price', meatPrice());
    setText('wool-quality', '+' + (state.upgrades.wool * 12.5) + '%'); setText('meat-quality', '+' + (state.upgrades.meat * 15) + '%'); setText('farm-level', farmLevel());
    setText('shear-ready', readySheep().length + ' 只可剪'); setText('butcher-ready', readyAdults().length + ' 只可出栏');
    setText('last-save', state.savedAt ? relativeSave(state.savedAt) : '尚未保存'); setText('save-status', saveStatus);
    var progress = Math.min(100, Math.max(0, state.savings / RETIREMENT_GOAL * 100));
    setText('retirement-income', '¥' + formatIncome(state.savings));
    setText('savings-short', '¥' + walletAmount(Math.floor(state.savings)));
    setText('deposit-available', '钱包可用 ¥' + gold(Math.floor(state.gold)));
    setText('lifetime-income', '累计收入 ¥' + gold(Math.floor(state.earned)));
    setText('retirement-percent', progress >= 100 ? '目标达成' : (progress < .1 && state.savings > 0 ? '<0.1%' : progress.toFixed(1) + '%'));
    document.getElementById('retirement-fill').style.width = progress + '%';
    document.querySelector('.retirement-meter').setAttribute('aria-valuenow', Math.floor(Math.min(RETIREMENT_GOAL, state.savings)));
    document.getElementById('retire-action').hidden = state.savings < RETIREMENT_GOAL || state.retirementClaimed;
    renderSheep(); renderDrops(); renderWorker(); renderTable(); renderUpgrades(); renderTradeOrder(); renderWorkshop(); renderControls(); renderProgression(); renderBreeds();renderSpecialFeeds();renderBreedingYard();if(activeFlockTab==='atlas')renderBreedAtlas();
    if (grassField) grassField.attach();
    if (saleModalOpen) renderButcherChoices();
    if(transferModalOpen)renderBreederTransfer();
    document.getElementById('pasture-clover').hidden = !state.upgrades.clover;
    document.getElementById('shade-tree').hidden = !state.upgrades.shade;
    var tip = tips[state.cycle % tips.length]; setText('tip-text', tip);
    var fieldSheep=pastureSheep(),sleeping = fieldSheep.filter(function (s) { return s.action === 'sleeping'; }).length;
    var sceneStatus = fieldSheep.some(function (s) { return s.hunger < 35 || s.thirst < 35; }) ? '有羊羔口渴了，记得照看它们' : (isNight() ? fieldSheep.length && sleeping === fieldSheep.length ? '夜深了，羊群正在睡觉' : '夜幕降临，羊群准备休息' : (readySheep().length ? '羊毛蓬松得像云朵，可以开剪啦' : '羊群正在自由吃草'));
    setText('scene-status', sceneStatus);
  }
  function milestones(){
    var log=state.trails;
    var stars=log.best.reduce(function(sum,n,i){return sum+window.FarmTrails.stars(window.FarmTrails.levels[i],n);},0);
    var found=breedingEngine.species.filter(function(b){return state.breeds[b.id];}).length;
    return [
      ['coin','第一桶金','累计收入',Math.floor(state.earned),120,'元'],
      ['sheep','好朋友','摸摸羊',log.days,5,'天'],
      ['hay','草场小队','雇工',state.upgrades.worker,3,'人'],
      ['order','老主顾','完成订单',state.contracts.completed,20,'单'],
      ['clover','育种笔记','新品种',found,24,'种'],
      ['market','山谷之星','赶羊星星',stars,36,'颗'],
      ['growth','四季轮转','经营',state.day,120,'天'],
      ['barn','悠闲余生','已存退休金',Math.floor(state.savings),RETIREMENT_GOAL,'元']
    ];
  }
  function renderKeepsakes(){
    var log=state.trails, pal=document.getElementById('field-pal');
    var view=document.querySelector('.valley-view');
    if(view&&view.getAttribute('data-trim')!==String(log.trim))view.setAttribute('data-trim',log.trim);
    if(pal){
      pal.hidden=!log.pal;
      if(pal.getAttribute('data-pal')!==log.pal)pal.setAttribute('data-pal',log.pal);
    }
    setText('trail-count',log.best.length+' / 12');
    if(albumOpen){
      var goals=milestones(),count=0;
      var cards=goals.map(function(m){
        var value=Math.min(m[3],m[4]),done=value>=m[4];
        if(done)count++;
        return '<li class="'+(done?'stamped':'')+'"><span class="px-icon icon-'+m[0]+'"></span><div><strong>'+m[1]+'</strong><small>'+m[2]+' '+gold(value)+' / '+gold(m[4])+' '+m[5]+'</small><i><b style="width:'+value/m[4]*100+'%"></b></i></div><em>'+(done?'✓':'')+'</em></li>';
      });
      setText('modal-copy','已收集 '+count+' 枚纪念章，共 '+goals.length+' 枚');
      var trims=[[0,'原色'],[1,'彩旗'],[3,'花环'],[6,'星灯']].map(function(t){
        return '<button type="button" aria-pressed="'+(log.trim===t[0])+'" data-trim-choice="'+t[0]+'"'+(count<t[0]?' disabled':'')+'>'+t[1]+(count<t[0]?'<small>'+t[0]+' 枚</small>':'')+'</button>';
      }).join('');
      listHTML(document.getElementById('modal-body'),'<div class="valley-view" data-trim="'+log.trim+'"></div><div class="trim-switch" aria-label="围栏装饰">'+trims+'</div><ul class="farm-stamps">'+cards.join('')+'</ul>');
    }
    if(selectedLamb)renderLamb();
  }
  function openAlbum(button){
    modalReturnFocus=button;albumOpen=true;
    var modal=document.getElementById('modal');
    modal.classList.add('album-open');
    setText('modal-kicker','');setText('modal-title','牧场手帐');
    resetModalScroll();renderKeepsakes();modal.hidden=false;
    modal.querySelector('.modal-close').focus({preventScroll:true});
  }
  function lambName(sheep){
    var rare=life.mutations[life.valid(sheep.variant)];
    return rare?rare[0]:breedMeta[sheep.breed||'normal'].name;
  }
  function renderLamb(){
    var sheep=find(selectedLamb);
    if(!sheep){closeModal();return;}
    var log=state.trails,today=log.last===state.day&&log.greeted.indexOf(sheep.id)>=0;
    var breed=breedMeta[sheep.breed],status=isAdult(sheep)?'成年':'幼羊';
    setText('modal-title',lambName(sheep)+' · '+Math.floor(sheep.age)+' 日龄');
    setText('modal-copy',(sheep.variant?'原种 '+breed.name+' · 比赛 +5 分。':'')+status+'  ★'+sheep.star+'    '+window.FarmHelp.breedTip(sheep.breed,sheep.star));
    var stats=[['羊毛',sheep.wool],['饱腹',sheep.hunger],['饮水',sheep.thirst]];
    var html='<div class="lamb-profile"><div class="lamb-photo"><img alt="" src="'+esc(sheepArtSource(sheep))+'">'+(today?'<b>♥</b>':'')+'</div><div>'+
      stats.map(function(m){var n=Math.floor(Math.min(100,Math.max(0,m[1])));return '<div class="lamb-stat">'+m[0]+'<strong>'+n+'%</strong><i><b style="width:'+n+'%"></b></i></div>';}).join('')+
      '</div></div><button class="greet-lamb" type="button" data-action="greet"'+(today?' disabled':'')+'>'+(today?'今天摸过啦 · 已陪伴 '+log.days+' 天':'摸摸它')+'</button>';
    listHTML(document.getElementById('modal-body'),html);
  }
  function greet(){
    var log=state.trails;
    if(!selectedLamb||!find(selectedLamb))return;
    if(log.last!==state.day){log.greeted=[];log.last=state.day;log.days=Math.min(9999,log.days+1);}
    if(log.greeted.indexOf(selectedLamb)>=0)return;
    log.greeted.push(selectedLamb);renderLamb();saveState(false);
  }
  function inspectSheep(node){
    selectedLamb=node.getAttribute('data-sheep-id');
    if(!find(selectedLamb)){selectedLamb='';return;}
    modalReturnFocus=node;
    var modal=document.getElementById('modal');
    setText('modal-kicker','');
    resetModalScroll();renderLamb();modal.hidden=false;
    modal.querySelector('.modal-close').focus({preventScroll:true});
  }
  function renderControls() {
    var ready = readySheep().length, adults = readyAdults().filter(function(s){return !isActiveBreedingParent(s.id);}).length, free = capacity() - pastureSheep().length;
    var nextWool = state.sheep.reduce(function (max, sheep) { return Math.max(max, sheep.wool); }, 0);
    var loading = platformStorage && !storageHydrated;
    var notice=document.getElementById('storage-notice');if(notice)notice.hidden=!(loading||cloudBusy);
    var retry=document.querySelector('[data-action="retry-storage"]');if(retry)retry.disabled=cloudBusy;
    setText('storage-notice-copy',cloudBusy?'正在同步云存档，请稍候；超时会自动恢复操作。':saveStatus==='存档读取失败'?'读档未完成，经营已暂停以保护旧进度。请点重试。':'正在读取账号进度，完成后即可经营。');
    var shearButton = document.querySelector('[data-action="shear"]'), buyButton = document.querySelector('[data-action="buy"]'), butcherButton = document.querySelector('[data-action="butcher"]');
    shearButton.disabled = loading || !ready; shearButton.classList.toggle('is-ready', ready > 0);
    shearButton.title = ready ? '剪下羊毛后，点击草地上的羊毛拾取' : '羊毛生长到 100% 后可剪';
    // Browsing the nursery stays available even when the pen or wallet is full/empty.
    buyButton.disabled = loading;
    setText('buy-price', '¥' + breedMeta.normal.price + ' 起');
    butcherButton.disabled = loading || !adults; butcherButton.classList.toggle('is-ready', adults > 0);
    setText('shear-ready', ready ? ready + ' 只可剪' : '长毛 ' + Math.floor(nextWool) + '%');
    setText('shear-hint', ready ? '剪下后点击草地拾取' : '羊毛长满后再开剪');
    setText('buy-hint', free <= 0 ? '羊圈已满，仍可查看羊种' : '羊圈还有 ' + free + ' 个空位');
    setText('butcher-ready', adults ? adults + ' 只成年' : '小羊成长中');
    setText('butcher-hint', adults ? '选择成年羊换取羊肉' : '长到 60 日龄可出栏');
    document.getElementById('shear-progress').style.width = Math.min(100, nextWool) + '%';
    ['wool', 'meat'].forEach(function (type) {
      var button = document.querySelector('[data-action="sell-' + type + '"]');
      button.disabled = loading || state[type] <= 0;
      setText(type + '-revenue', state[type] > 0 ? '+¥' + gold(state[type] * (type === 'wool' ? woolPrice() : meatPrice())) : '暂无可售');
    });
    var step = 1, title = '先给羊添一次草或水', copy = '点击两侧槽位，每次补一格并消耗金币。';
    if (!state.sheep.length) { title = '羊圈空了，先购入一只小羊'; copy = '点购入按钮，每只小羊需要 ¥' + breedMeta.normal.price + '。'; }
    else if (state.hay < hayCapacity() * .2 || state.water < waterCapacity() * .2) { title = '补给见底了，先添草加水'; }
    else if (state.woolDrops.length) { step = 3; title = '草地上有 ' + state.woolDrops.length + ' 堆羊毛待拾取'; copy = state.upgrades.worker ? '雇工正在搬运，你也可以点击羊毛帮忙。' : '点击草地上的羊毛，收进仓库再卖。'; }
    else if (ready) { step = 2; title = ready + ' 只羊可以剪毛了'; copy = '剪下的毛团会落到草地上。'; }
    else if (state.wool > 0 || state.meat > 0) { step = 4; title = '仓库有货，去集市出售'; copy = '收入进入钱包；可用于升级、购买羊仔或存入退休金。'; }
    else if (state.careDone || state.cycle > 0) { step = 2; title = '羊毛正在生长 · ' + Math.floor(nextWool) + '%'; copy = '羊会自己寻找草和水。'; }
    if(step===2&&!ready&&state.breeding.pending)title='育种棚的小羊等你领回';
    else if(step===4&&state.wool>=1&&life.event(state)===2&&state.life.acted!==state.day)title='织坊高价收毛 · 点下方「高价收购」';
    else if(step===2&&!ready&&state.level<levelMeta.length&&state.gold>=levelMeta[state.level].cost&&state.earned>=levelMeta[state.level].income)title='可以升到 LV'+(state.level+1)+' 了';
    if (loading) { title = '正在读取你的羊场'; copy = '读取完成后开始经营，避免覆盖已有进度。'; }
    setText('guide-title', title); setText('guide-copy', copy); setText('guide-step', '0' + step + ' / 04');
    renderTutorialGuide();
    document.querySelector('.hay-station').classList.toggle('supply-attention', state.hay < hayCapacity() * .2);
    document.querySelector('.water-station').classList.toggle('supply-attention', state.water < waterCapacity() * .2);
  }
  function relativeSave(time) { var seconds = Math.max(0, Math.floor((Date.now() - time) / 1000)); return seconds < 8 ? '刚刚' : seconds < 60 ? seconds + ' 秒前' : Math.floor(seconds / 60) + ' 分钟前'; }
  function sheepPose(sheep) {
    var action = sheep.action || 'idle';
    return action === 'walking' ? 'walk' : action === 'sitting' ? 'sit' : action === 'lying' ? 'lie' : action === 'sleeping' ? 'sleep' : action === 'drinking' ? 'drink' : action === 'eating' || action === 'grazing' ? 'eat' : 'idle';
  }
  function sheepArtPrefix(sheep) { return './assets/sheep/' + (isAdult(sheep) ? 'adult' : 'young') + '-' + (sheep.breed || 'normal') + '-' + (sheep.wool > 0 ? 'wool' : 'shorn'); }
  function sheepImage(sheep, time) {
    var now = typeof time === 'number' ? time : Date.now(), pose = sheepPose(sheep), key = sheepArtPrefix(sheep) + '-' + pose;
    var animation = sheepAnimations[sheep.id];
    if (!animation || animation.key !== key) animation = sheepAnimations[sheep.id] = {key:key, started:now};
    var elapsed = Math.max(0, now - animation.started), sequence = sheepSequences[pose];
    var frame = pose === 'idle' || pose === 'sit' ? (elapsed % 4200 >= 4060 ? 1 : 0) : Math.floor(elapsed / sequence[1]) % sequence[0];
    return key + '-' + frame + '.png';
  }
  function sheepArtSource(sheep,time) {var path=sheepImage(sheep,time);return window.FarmSheepFrames ? window.FarmSheepFrames.resolve(path,sheep.variant) : path;}
  function preloadSheepArt(sheep) {
    var prefix = sheepArtPrefix(sheep);
    if(window.FarmSheepFrames){window.FarmSheepFrames.preload(prefix);return;}
    if (sheepArtCache[prefix]) return;
    sheepArtCache[prefix] = [];
    Object.keys(sheepSequences).forEach(function (pose) {
      for (var i = 0; i < sheepSequences[pose][0]; i += 1) {
        var image = document.createElement('img'); image.src = prefix + '-' + pose + '-' + i + '.png'; sheepArtCache[prefix].push(image);
      }
    });
  }
  function animateSheepFrames() {
    if (document.hidden || (platformStorage && !storageHydrated) || cloudBusy) return;
    state.sheep.forEach(function (sheep) {
      var art = sheep.area==='breeding'?document.querySelector('[data-breeder-id="'+sheep.id.replace(/"/g,'')+'"]'):document.querySelector('[data-sheep-id="' + sheep.id.replace(/"/g, '') + '"] .sheep-art');
      var source = sheepArtSource(sheep);
      if (art && art.getAttribute('src') !== source) art.setAttribute('src', source);
    });
  }
  function sheepClass(sheep) { return 'sheep ' + (sheep.action || 'idle') + (sheep.wool > 0 ? ' woolly' : ' sheared') + (isAdult(sheep) ? ' adult-sheep' : ' young-sheep') + ' breed-' + (sheep.breed || 'normal'); }
  function sheepFeet(sheep) { return isAdult(sheep) ? 21 : 20; }
  function grassActors() {
    var actors = pastureSheep().map(function (sheep) { return { id:'sheep-' + sheep.id, x:sheep.x, y:sheep.y, feet:sheepFeet(sheep), direction:sheep.direction }; });
    workerTeam().forEach(function(w,i){actors.push({id:'farm-worker-'+i,x:w.x,y:w.y,feet:8,direction:w.direction});});
    return actors;
  }
  function renderSheep() {
    var field = document.getElementById('sheep-field');
    var height = field.getBoundingClientRect().height;
    var fieldSheep=pastureSheep(),alive = {}; fieldSheep.forEach(function (sheep) { alive[sheep.id] = true; preloadSheepArt(sheep); });
    Object.keys(sheepAnimations).forEach(function (id) { if (!alive[id]) delete sheepAnimations[id]; });
    var nodes=Object.create(null);
    Array.prototype.forEach.call(field.querySelectorAll('[data-sheep-id]'),function(n){var id=n.getAttribute('data-sheep-id');if(!alive[id])n.remove();else nodes[id]=n;});
    fieldSheep.forEach(function(sheep){
      var node=nodes[sheep.id];
      if(!node){node=document.createElement('div');node.setAttribute('data-sheep-id',sheep.id);node.innerHTML='<span class="sheep-emoji" aria-hidden="true"><img class="sheep-art" width="52" height="52" alt="" draggable="false"></span><span class="sleep-z" aria-hidden="true">💤</span>';field.appendChild(node);}
      node.setAttribute('role','button');
      node.setAttribute('tabindex','0');
      node.setAttribute('aria-label',lambName(sheep)+'，羊毛 '+Math.floor(sheep.wool)+'%');
      node.className=sheepClass(sheep);node.style.left=sheep.x.toFixed(2)+'%';node.style.top=sheep.y.toFixed(2)+'%';node.style.zIndex=Math.round(sheep.y*height/100+sheepFeet(sheep)-1);node.style.setProperty('--flip',sheep.direction);
      var img=node.querySelector('.sheep-art'),src=sheepArtSource(sheep);if(img.getAttribute('src')!==src)img.setAttribute('src',src);
    });
  }
  function renderDrops() {
    var field = document.getElementById('sheep-field');
    var nodes=Object.create(null);
    Array.prototype.forEach.call(field.querySelectorAll('.wool-drop'),function(n){var id=n.getAttribute('data-drop-id');if(!state.woolDrops.some(function(d){return d.id===id;}))n.remove();else nodes[id]=n;});
    state.woolDrops.forEach(function (drop) {
      var button = nodes[drop.id];if(!button){button=document.createElement('button');button.type='button';button.className='wool-drop';button.setAttribute('data-drop-id',drop.id);button.innerHTML='<span class="wool-drop-sprite"></span>';field.appendChild(button);}button.style.left=drop.x.toFixed(1)+'%';button.style.top=drop.y.toFixed(1)+'%';button.setAttribute('aria-label','拾取 '+number(drop.amount,1)+' kg 羊毛');
    });
  }
  function renderTable() {
    var table = document.getElementById('sheep-table');
    var html = state.sheep.map(function (sheep, index) {
      var status = canShear(sheep) ? '<span class="row-tag ready">羊毛可收</span>' : isAdult(sheep) ? '<span class="row-tag adult">已成年</span>' : '<span class="row-tag">成长中</span>';
      var ageLabel = isAdult(sheep) ? '成年 · ' + Math.floor(sheep.age) + ' 日龄' : '幼羊 · ' + Math.floor(sheep.age) + ' 日龄';
      var parent=isActiveBreedingParent(sheep.id),area=sheep.area==='breeding'?'种羊棚':'羊群';
      var action=isAdult(sheep)?parent?'<span class="row-tag breeding-lock">培育中</span>':'<button class="area-toggle" type="button" data-flock-move="'+sheep.id+'">'+(sheep.area==='breeding'?'移回羊群':'送入种羊棚')+'</button>':'';
      return '<div class="sheep-row"><span class="row-avatar"><img class="flock-portrait" src="' + sheepArtSource(sheep) + '" alt=""></span><div><span class="row-name">' + lambName(sheep) + (sheep.star>1?' · ★'+sheep.star:'') + ' #' + (index + 1) + '</span><span class="row-meta">' + area+' · '+ageLabel + ' · 饱腹 ' + Math.round(sheep.hunger) + '%</span></div><div class="meter"><span style="width:' + Math.min(100, sheep.wool) + '%"></span></div>' + status+action+'</div>';
    }).join('');
    listHTML(table,html);
  }
  function renderUpgrades() {
    var list = document.getElementById('upgrade-list');
    var html = upgradeGroups[activeUpgradeGroup].map(function (key) {
      var meta = upgradeMeta[key], level = state.upgrades[key], cost = upgradeCost(key), maxed = level >= meta.max, required = key==='worker'?workerUnlockAt(level+1):featureLevel(key), locked = farmLevel() < required && !maxed;
      if (locked&&!level) return required === farmLevel() + 1 ? '<div class="locked-feature"><span>▣</span><div><strong>' + meta.name + '</strong><small>牧场 LV' + required + ' 后开放 · 再花费 ¥' + cost + ' 解锁</small></div></div>' : '';
      var prerequisite = meta.requires && !state.upgrades[meta.requires];
      var dots = ''; for (var i = 0; i < meta.max; i += 1) dots += '<i class="' + (i < level ? 'filled' : '') + '"></i>';
      var symbols = { capacity: 'barn', feeder: 'hay', wool: 'sheep', growth: 'clover', meat: 'meat', worker: 'worker', boots: 'worker', basket: 'order', hayBarn: 'hay', cistern: 'water', clover: 'clover', shade: 'tree', shears: 'shear', merchant: 'market', workshop: 'barn' };
      var unaffordable = state.gold < cost;
      return '<div class="upgrade-item"><span class="upgrade-symbol"><span class="px-icon icon-' + symbols[key] + '" aria-hidden="true"></span></span><div class="upgrade-copy"><strong>' + meta.name + '<span class="upgrade-level">' + level + '/' + meta.max + '</span></strong><small>' + (maxed ? meta.desc(level) : '下一级：' + meta.desc(level + 1)) + '</small><span class="level-dots">' + dots + '</span></div><button class="upgrade-button" type="button" data-upgrade="' + key + '" ' + (maxed || locked || prerequisite || unaffordable ? 'disabled' : '') + ' title="' + (unaffordable && !maxed ? '还差 ¥' + gold(cost - state.gold) : '升级立即生效') + '">' + (maxed ? (meta.max === 1 ? '已解锁' : '已满级') : prerequisite ? '先雇工' : locked ? '需 LV' + required : '升级<br>¥' + gold(cost)) + '</button></div>';
    }).join('') || '<p class="progression-note">继续提升牧场等级，逐步开放这里的新设施。</p>';
    listHTML(list,html);
    document.getElementById('staff-status').hidden = activeUpgradeGroup !== 'staff' || !state.upgrades.worker;
  }
  function renderProgression() {
    var next = levelMeta[farmLevel()], loading = platformStorage && !storageHydrated;
    document.getElementById('next-build').hidden=!next;
    if(next){
      var incomeLeft=Math.max(0,next.income-Math.floor(state.earned)),short=Math.max(0,next.cost-Math.floor(state.gold));
      document.getElementById('next-art').setAttribute('data-stage',farmLevel()+1);
      setText('next-building','LV'+(farmLevel()+1)+' · '+life.buildings[farmLevel()]);
      setText('next-budget',(incomeLeft?'还需收入 ¥'+gold(incomeLeft):'收入已达标')+(short?' · 还缺 ¥'+gold(short)+' 现金':' · ¥'+gold(next.cost)+' 升级'));
    }
    setText('current-level', 'LV' + farmLevel());
    setText('level-next-title', next ? '下一等级 · LV' + (farmLevel() + 1) : '牧场已达最高等级');
    setText('level-next-copy', next ? '开放：' + next.opens : '全部成长路线已开放，继续经营攒退休金。');
    setText('level-requirement', next ? '累计收入 ¥' + gold(Math.floor(state.earned)) + ' / ¥' + gold(next.income) : '全部等级达成');
    var button = document.getElementById('level-up-button');
    button.disabled = loading || !next || state.earned < next.income || state.gold < next.cost;
    button.textContent = next ? '升到 LV' + (farmLevel() + 1) + ' · ¥' + gold(next.cost) : '等级已满';
    var ordersLocked = farmLevel() < 3;
    document.getElementById('order-content').hidden = ordersLocked;
    document.getElementById('order-locked').hidden = !ordersLocked;
    document.getElementById('late-workshop').hidden = !state.workshopUnlocked;var workshopTab=document.querySelector('.control-tab[data-panel-tab="workshop"]');if(workshopTab)workshopTab.hidden=!state.workshopUnlocked;document.querySelector('.control-tabs').style.gridTemplateColumns='repeat('+(state.workshopUnlocked?7:6)+',minmax(0,1fr))';
    renderAbilitySummary();
    setText('flock-bonus', '羊种光环：长毛 +' + Math.round((flockBonus('mint') - 1) * 100) + '% · 成长 +' + Math.round((flockBonus('peach') - 1) * 100) + '%；客户加成：产毛 +' + number((customerBonuses().yield-1)*100,1) + '% · 长毛 +' + number((customerBonuses().growth-1)*100,2) + '%');
  }
  function breedCards() {
    var loading=platformStorage && !storageHydrated;
    var html = Object.keys(breedMeta).filter(function(key){return !breedMeta[key].special||state.breeds[key];}).map(function (key) {
      var meta = breedMeta[key], unlocked = state.breeds[key], locked = farmLevel() < meta.level, price=breedPurchasePrice(key),quote=buyQuote(key,nurseryQuantity),count=nurseryQuantity;
      var canBuy = quote.ok;
      var reason=loading?'存档读取中':locked?'需要牧场 LV'+meta.level:unlocked?quote.reason:state.gold<meta.unlock?'解锁还差 ¥'+gold(meta.unlock-state.gold):'';
      var star=meta.special?' · 当前星级 ★'+Math.max(1,state.breedStars[key]||1):'';
      var visual=meta.special?' data-breed-color="'+meta.color+'"':' class="breed-portrait"';
      if(meta.special&&window.FarmSheepFrames){window.FarmSheepFrames.preload('./assets/sheep/young-'+key+'-wool');visual=' class="breed-portrait"';}
      var portrait=meta.special&&window.FarmSheepFrames?window.FarmSheepFrames.resolve('./assets/sheep/young-'+key+'-wool-idle-0.png'):'./assets/sheep/young-'+key+'-wool-idle.png';
      return '<div class="breed-card breed-' + key + (locked ? ' future-breed' : '') + '"><img '+visual+' src="'+portrait+'" width="64" height="64" alt="' + meta.name + '羊仔"><div><strong>' + meta.name + star+'</strong><small>' + (meta.special?breedingEngine.abilityText(breedingEngine.byId[key],state.breedStars[key]||1)+'。成年生效，同种取最高星。':meta.desc) + (key==='rainbow'?'<br>品种数量不限，仍受羊圈总容量限制':'') + '</small><details class="breed-tip"><summary>什么时候值得买？</summary><p>'+esc(window.FarmHelp.breedTip(key,state.breedStars[key]||1))+'</p></details><em>LV' + meta.level + (meta.unlock ? ' · 解锁 ¥' + gold(meta.unlock) : ' · 无需解锁') + '<br>羊仔 ¥' + gold(price) + ' / 只</em>'+(reason?'<span class="purchase-reason">'+reason+'</span>':'')+'</div><button type="button" ' + (unlocked ? 'data-buy-breed="' + key + '"' : 'data-unlock-breed="' + key + '"') + (loading || locked || (unlocked ? !canBuy : state.gold < meta.unlock) ? ' disabled' : '') + '>' + (locked ? 'LV' + meta.level + '开放' : unlocked ? '购买 '+count+' 只<br>¥' + gold(quote.total) : '解锁品种<br>¥' + gold(meta.unlock)) + '</button></div>';
    }).join('');
    if (state.contracts.pendingRainbow) html = '<div class="rainbow-claim"><img src="./assets/sheep/young-rainbow-wool-idle.png" alt="彩虹羊仔"><div><strong>订单奖励 · 彩虹羊仔 ×'+state.contracts.pendingRainbow+'</strong><small>' + (farmLevel()<8?'奖励已保留，达到 LV8 后领取。': pastureSheep().length >= capacity() ? '羊圈已满，扩建或腾出空位后领取。' : '已为你保留，每次领取 1 只加入羊群。') + '</small></div><button type="button" data-action="claim-rainbow"' + (farmLevel()<8 || pastureSheep().length >= capacity() || loading ? ' disabled' : '') + '>领取羊仔</button></div>' + html;
    return html;
  }
  function renderBreeds() {
    var inline = document.getElementById('breed-list'), nursery = document.getElementById('nursery-list');if(!inline&&!nursery)return;var html = breedCards();
    document.querySelectorAll('[data-buy-count]').forEach(function(n){n.classList.toggle('active',Number(n.getAttribute('data-buy-count'))===nurseryQuantity);});
    listHTML(inline,html);listHTML(nursery,html);
  }
  function renderAbilitySummary(){var e=abilities(),node=document.getElementById('ability-summary');if(!node)return;listHTML(node,e.active.length?'<strong>成年羊正在帮忙</strong>'+e.active.map(function(id){var b=breedingEngine.byId[id];return '<p><b>'+b.name+' ★'+e.stars[id]+'</b><span>'+breedingEngine.abilityText(b,e.stars[id])+'</span></p>';}).join(''):'<p>育种羊成年后生效。星级越高能力越强；同品种只取场内最高星，不重复叠加。</p>');}
  function renderBreederTransfer(){
    var available=pastureSheep().filter(function(s){return isAdult(s)&&!isActiveBreedingParent(s.id);}),free=breederCapacity()-breederSheep().length;
    setText('modal-copy','点击入棚后自动留作种羊；成年后才能转入。现余 '+Math.max(0,free)+' 个位置。');
    listHTML(document.getElementById('modal-body'),'<div class="transfer-list">'+(available.length?available.map(function(s){return '<article><img src="'+sheepArtSource(s)+'" width="52" height="52" alt=""><div><strong>'+breedMeta[s.breed].name+' ★'+s.star+'</strong><small>'+Math.floor(s.age)+' 日龄 · 羊毛 '+Math.floor(s.wool)+'%</small></div><button type="button" data-breeder-add="'+esc(s.id)+'" '+(free<=0?'disabled':'')+'>入棚</button></article>';}).join(''):'<p>草场里暂时没有空闲成年羊，等羊仔长到60日龄再来。</p>')+'</div>');
  }
  function openBreederTransfer(){
    if(!breederCapacity()){showToast('LV6 后先购买种羊牧栏。');return;}
    closeModal();transferModalOpen=true;modalReturnFocus=document.activeElement;
    setText('modal-kicker','育种管理');setText('modal-title','选成年羊入棚');document.getElementById('modal').hidden=false;
    renderBreederTransfer();resetModalScroll();
  }
  function isActiveBreedingParent(id){return !!(state.breeding.active&&state.breeding.active.parents.indexOf(id)>=0);}
  function renderBreedingYard(){
    var panel=document.getElementById('breeding-yard');if(!panel)return;
    var flock=breederSheep(),adults=flock.filter(function(s){return isAdult(s)&&!isActiveBreedingParent(s.id);}),active=state.breeding.active,pending=state.breeding.pending;
    var paddock=document.getElementById('breeder-paddock');if(paddock){paddock.hidden=breederCapacity()===0;listHTML(paddock,'<div class="pen-shed" aria-hidden="true"><i></i></div><div class="pen-sign"><strong>种羊牧栏</strong><small>'+flock.length+' / '+breederCapacity()+'</small></div><div class="pen-ground">'+flock.map(function(s,i){return '<img data-breeder-id="'+esc(s.id)+'" src="'+sheepArtSource(s)+'" alt="'+breedMeta[s.breed].name+'" style="left:'+(12+i*14)+'%;top:'+(i%2?44:30)+'%">';}).join('')+'</div><i class="pen-hay" aria-hidden="true"></i><i class="pen-water" aria-hidden="true"></i><div class="pen-front" aria-hidden="true"></div>');}
    var options='<option value="">选择成年种羊</option>'+adults.map(function(s){return '<option value="'+esc(s.id)+'">'+esc(breedMeta[s.breed].name)+' · ★'+s.star+' · #'+esc(s.id.slice(-4))+'</option>';}).join('');
    if(adults.every(function(s){return s.id!==breedingSelection.parentA;}))breedingSelection.parentA='';
    if(adults.every(function(s){return s.id!==breedingSelection.parentB;}))breedingSelection.parentB='';
    var a=state.sheep.filter(function(s){return s.id===breedingSelection.parentA;})[0],b=state.sheep.filter(function(s){return s.id===breedingSelection.parentB;})[0];
    var targets=a&&b&&a.id!==b.id?breedingEngine.species.filter(function(species){return (species.parents[0]===a.breed&&species.parents[1]===b.breed)||(species.parents[0]===b.breed&&species.parents[1]===a.breed)||(a.breed===species.id&&b.breed===species.id&&state.breeds[species.id]);}):[];
    if(targets.every(function(s){return s.id!==breedingSelection.breed;}))breedingSelection.breed='';
    if(!breedingSelection.breed&&targets.length===1&&farmLevel()>=breedMeta[targets[0].id].level)breedingSelection.breed=targets[0].id;
    var targetOptions='<option value="">选择培育目标</option>'+targets.map(function(s){return '<option value="'+s.id+'">'+s.name+' · '+s.tier+'阶 · ¥'+gold(breedingFee(s,a,b))+'</option>';}).join('');
    var markup='';
    if(farmLevel()<6)markup='<div class="breeding-locked"><strong>种羊棚 · 牧场 LV6 开放</strong><p>成年羊可以分流到种羊棚。达到 LV6 后升级「种羊牧栏」，两只成年羊就能按培育顺序繁育新品种。</p></div>';
    else {
      var capacityNow=breederCapacity(),space=capacityNow-flock.length;
      markup='<div class="breeding-summary"><span>种羊 '+flock.length+' / '+capacityNow+'</span><span>成年种羊 '+flock.filter(isAdult).length+' 只</span><span>种羊棚自带草料与水位</span></div><div class="breeder-roster">'+(flock.length?flock.map(function(s){return '<div class="breeder-animal"><img src="'+sheepArtSource(s)+'" alt=""><span>'+breedMeta[s.breed].name+(s.star>1?' ★'+s.star:'')+'</span><small>'+(isAdult(s)?'成年':'幼羊 · '+Math.floor(s.age)+' 日龄')+(isActiveBreedingParent(s.id)?' · 配对中':'')+'</small></div>';}).join(''):'<p>种羊栏空着。点下方按钮，直接选成年羊入棚。</p>')+'</div>';
      if(state.upgrades.breederPen>0)markup+='<button type="button" class="breeder-transfer-button" data-action="breeder-transfer" '+(space<=0?'disabled':'')+'>＋ 选择成年羊入棚 · 余 '+Math.max(0,space)+' 位</button>';
      if(state.upgrades.breederPen<1)markup+='<p class="breeding-upgrade-hint">先到「升级 · 羊群培育」购买种羊牧栏，解锁 2 个独立位置。</p>';
      else if(!active&&!pending)markup+='<div class="breeding-form"><label>种羊 A<select id="breeder-parent-a" data-breeder-parent="a">'+options+'</select></label><label>种羊 B<select id="breeder-parent-b" data-breeder-parent="b">'+options+'</select></label><label>后代配方<select id="breeding-target" data-breeding-target>'+targetOptions+'</select></label><button type="button" class="pixel-primary" data-action="start-breeding" '+(!breedingSelection.parentA||!breedingSelection.parentB||!breedingSelection.breed?'disabled':'')+'>培育新品种</button></div>';
      if(active){var percent=Math.round((active.total-active.ticks)/active.total*100);markup+='<div class="breeding-active"><div><strong>培育中 · '+breedMeta[active.breed].name+' ★'+active.star+'</strong><span>'+active.ticks*4+' 秒后完成</span></div><div class="breeding-meter"><i style="width:'+percent+'%"></i></div><small>所选种羊暂时不能转栏或出栏，仍会生长羊毛。</small></div>';}
      if(pending){var meta=breedMeta[pending.breed];markup+='<div class="breeding-result"><span class="breed-star">★'+pending.star+'</span><div><strong>'+meta.name+' 培育成功</strong><p>'+breedingEngine.abilityText(breedingEngine.byId[pending.breed],pending.star)+'</p><small>产毛 ×'+(meta.wool*breedingEngine.starYield(pending.star)).toFixed(2)+' · 羊肉 ×'+(meta.meat*breedingEngine.starYield(pending.star)).toFixed(2)+' · 已加入羊种商店</small></div><button type="button" class="pixel-primary" data-action="claim-bred" '+(pastureSheep().length>=capacity()?'disabled':'')+'>领回羊群</button></div>';}
      if(space<=0&&state.upgrades.breederPen>0)markup+='<p class="breeding-note">'+(state.upgrades.breederPen<3?'种羊棚已满；升级牧栏可增加 2 个位置，最高 6 只。':'6 个种羊位已满，可把空闲种羊移回羊群。')+'</p>';
    }
    if(farmLevel()>=6&&!active&&!pending)markup='<div class="breed-odds">本次变异率 '+life.rate(state)+'% · 已连续 '+state.life.misses+' 次未变异 <button type="button" data-action="rares">图鉴 ↗</button></div>'+markup;
    if(pending&&pending.variant)markup='<div class="rare-birth">发现 '+lambName(pending)+'！保留 '+breedMeta[pending.breed].name+' 的能力</div>'+markup;
    listHTML(panel,markup);
    var parentA=document.getElementById('breeder-parent-a'),parentB=document.getElementById('breeder-parent-b'),targetSelect=document.getElementById('breeding-target');
    if(parentA)parentA.value=breedingSelection.parentA;if(parentB)parentB.value=breedingSelection.parentB;if(targetSelect)targetSelect.value=breedingSelection.breed;
  }
  function renderBreedAtlas(){
    var atlas=document.getElementById('breed-atlas');if(!atlas)return;
    var markup=breedingEngine.species.map(function(species){
      var discovered=!!state.breeds[species.id],best=state.breedStars[species.id]||0,parents=species.parents.map(function(id){return breedMeta[id].name;}).join(' + '),meta=breedMeta[species.id];
      var art=window.FarmSheepFrames?window.FarmSheepFrames.resolve('./assets/sheep/young-'+species.id+'-wool-idle-0.png'):'./assets/sheep/young-normal-wool-idle.png';
      return '<article class="atlas-species '+(discovered?'is-discovered':'is-hidden')+'"><div class="atlas-art"><img src="'+art+'" alt="" loading="lazy"></div><div class="atlas-copy"><strong>'+species.name+(discovered?' · ★'+best:' · 未发现')+'</strong><p class="atlas-ability">'+species.ability.name+' · '+breedingEngine.abilityText(species,best||1)+'</p><small>配方：'+parents+'</small><small>'+(discovered?'羊毛 ×'+(meta.wool*breedingEngine.starYield(best)).toFixed(2)+' · 羊肉 ×'+(meta.meat*breedingEngine.starYield(best)).toFixed(2):'需要牧场 LV'+meta.level+' · 培育后可购买')+'</small></div><span class="atlas-tier">'+species.tier+'阶</span></article>';
    }).join('');
    listHTML(atlas,markup);
    setText('atlas-progress',breedingEngine.species.filter(function(s){return state.breeds[s.id];}).length+' / '+breedingEngine.species.length+' 已发现');
  }
  function openNursery() {
    saleModalOpen=false;transferModalOpen=false;modalReturnFocus=document.activeElement;
    document.getElementById('modal-kicker').textContent = '羊种商店 · LV' + farmLevel();
    document.getElementById('modal-title').textContent = '挑一只羊仔回家';
    document.getElementById('modal-copy').textContent = '幼羊也可剪毛，60 日龄后才能出栏。基础特殊品种付费解锁；育种新品种首次培育后才会出现在这里，高星羊仔价格更高。';
    document.getElementById('modal-body').innerHTML = '<div class="nursery-quantity"><strong>每次购买数量</strong><div class="quantity-options"><button type="button" data-buy-count="1">单只</button><button type="button" data-buy-count="5">5只</button><button type="button" data-buy-count="10">10只</button><label>自定 <input id="nursery-quantity" type="number" min="1" max="9999" step="1" inputmode="numeric" value="'+nurseryQuantity+'" aria-label="每次购羊数量"></label></div><p>整批购买；金币或空位不足时不会扣费。</p></div><div id="nursery-list">' + breedCards() + '</div>';
    document.getElementById('modal').hidden = false;resetModalScroll();
  }
  function tutorialStep() { return state.tutorial.steps.indexOf(false) < 0 ? 4 : state.tutorial.steps.indexOf(false); }
  function advanceTutorial(index,supply) {
    if (state.tutorial.done) return;
    if(index===0){state.tutorial.supplies[supply]=true;if(!state.tutorial.supplies.hay||!state.tutorial.supplies.water)return;}
    state.tutorial.steps[index] = true;
    if (tutorialStep() === 4) {state.tutorial.done = true;state.tutorial.seen = true;}
  }
  function maybeStartTutorial() {
    if ((platformStorage && !storageHydrated) || cloudBusy || state.tutorial.seen || state.tutorial.done || onboardingOpen) return;
    onboardingOpen = true; modalReturnFocus = document.activeElement;
    var modal = document.getElementById('modal');
    document.getElementById('modal-kicker').textContent = '欢迎回家';
    document.getElementById('modal-title').textContent = '从三只小羊开始';
    document.getElementById('modal-copy').textContent = '你继承了家里的羊场。用 300 金币起步，攒够 5000 万退休。';
    document.getElementById('modal-body').innerHTML = '<div class="welcome-flock"><img src="./assets/sheep/young-normal-wool-idle.png" alt="小羊"><img src="./assets/sheep/young-normal-wool-sit.png" alt=""><img src="./assets/sheep/young-normal-wool-idle.png" alt=""></div><ol class="welcome-steps"><li><b>1</b><div><strong>左边添草，右边加水</strong><small>各点一次就够，每次补一格，花 2 金币。</small></div></li><li><b>2</b><div><strong>毛满 100% 后点“剪羊毛”</strong><small>幼羊也能剪，不用等成年；等按钮亮起。</small></div></li><li><b>3</b><div><strong>点草地上的羊毛，把它捡起来</strong><small>剪完只是掉在地上，捡起才进入仓库。</small></div></li><li><b>4</b><div><strong>去集市，出售羊毛</strong><small>卖出才有现金。先留补给钱，再升级或买羊。</small></div></li></ol><button class="welcome-start" type="button" data-action="start-tutorial">带我赚第一笔金币</button><button class="welcome-skip" type="button" data-action="skip-tutorial">我会玩了，跳过指引</button>';
    modal.classList.add('onboarding-open');modal.hidden = false;resetModalScroll();renderClock();
    var start = modal.querySelector('.welcome-start');if (start && typeof start.focus === 'function') start.focus();
  }
  function finishTutorial() {
    state.tutorial.done = true;state.tutorial.seen = true;
    if (onboardingOpen) closeModal(); else {render();saveState(false);}
  }
  function restartTutorial() {
    state.tutorial={seen:true,done:false,steps:[false,false,false,false],supplies:{hay:false,water:false}};
    closeModal();render();pointTutorial();saveState(false);
  }
  function renderTutorialGuide() {
    var active = state.tutorial.seen && !state.tutorial.done, step = tutorialStep(), guide = document.querySelector('.farm-guide');
    guide.classList.toggle('learning',active);
    var actions = document.getElementById('tutorial-actions');if (actions) actions.hidden = !active;
    var targets = ['.hay-station','.water-station','[data-action="shear"]','[data-panel-tab="market"]','[data-action="sell-wool"]','.wool-drop'];
    targets.forEach(function (selector) {var node = document.querySelector(selector);if(node) node.classList.toggle('tutorial-focus',active && (step === 0 ? selector.indexOf('station') >= 0 : step === 1 ? selector.indexOf('shear') >= 0 : step === 3 ? selector.indexOf('market') >= 0 || selector.indexOf('sell-wool') >= 0 : false));});
    if (!active) return;
    var maxWool=state.sheep.reduce(function(max,s){return Math.max(max,s.wool);},0);
    var titles = [state.tutorial.supplies.hay?'再点右边的蓝色水槽':'先点左边的黄色草槽',readySheep().length?'毛满了，点“剪羊毛”':'等羊毛长满 · '+Math.floor(maxWool)+'%','点击草地上的奶白色毛团','去集市，点“出售羊毛”'];
    var copies = ['草和水各补一次；每次 ' + refillPrice() + ' 金币，不用反复补满。','长到 100% 按钮会亮起；羊会自己吃喝，幼羊也能剪。','捡起后才进仓库。羊毛都被雇工捡走时，等它搬回收纳棚。','在草场下方找到“集市”，卖出才会增加现金。'];
    setText('guide-title',(step+1) + '/4 · ' + titles[step]);setText('guide-copy',copies[step]);
    setText('tutorial-go',step === 3 ? '去卖羊毛' : '带我操作');
    document.querySelectorAll('.wool-drop').forEach(function(n){n.classList.toggle('tutorial-focus',step===2);});
  }
  function showPanel(name,reveal) {
    var grid=document.querySelector('.game-grid');if(grid)grid.classList.toggle('workshop-open',name==='workshop');
    var nextView=document.querySelector('[data-panel-view="'+name+'"]');if(nextView)nextView.scrollTop=0;
    document.querySelectorAll('[data-panel-tab]').forEach(function (tab) {tab.classList.toggle('active',tab.getAttribute('data-panel-tab') === name);});
    document.querySelectorAll('[data-panel-view]').forEach(function (view) {view.classList.toggle('active',view.getAttribute('data-panel-view') === name);});
    if(name==='breeding'){
      document.querySelectorAll('[data-flock-tab]').forEach(function(n){n.classList.toggle('active',n.getAttribute('data-flock-tab')===activeFlockTab);});
      document.querySelectorAll('[data-flock-view]').forEach(function(n){n.classList.toggle('active',n.getAttribute('data-flock-view')===activeFlockTab);});
      if(activeFlockTab==='atlas')renderBreedAtlas();else renderBreedingYard();
    }
    if(reveal){
      var tabs=document.querySelector('.control-tabs');
      if(tabs&&tabs.scrollIntoView)tabs.scrollIntoView({block:'start',inline:'nearest'});
    }
  }
  function pointTutorial() {
    var step = tutorialStep();if (step === 3) showPanel('market');
    var target = document.querySelector(step === 0 ? state.tutorial.supplies.hay?'.water-station':'.hay-station' : step === 1 ? '[data-action="shear"]' : step === 2 ? '.wool-drop' : '[data-action="sell-wool"]');
    if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function helpContext(){return {level:farmLevel(),breeds:breedMeta,levels:levelMeta,workshop:state.workshopUnlocked};}
  function helpTabs(tab){return '<nav class="help-tabs" aria-label="玩法分类">'+window.FarmHelp.tabs.map(function(t){return '<button type="button" data-help-tab="'+t[0]+'" aria-pressed="'+(tab===t[0])+'">'+t[1]+'</button>';}).join('')+'</nav>';}
  function openRules(tab) {
    saleModalOpen=false;transferModalOpen=false;
    tab=typeof tab==='string'?tab:'quick';
    var modal = document.getElementById('modal');
    var switching=!modal.hidden&&modal.classList.contains&&modal.classList.contains('rules-open');
    if(!switching)modalReturnFocus=document.querySelector('[data-action="rules"]');
    var content=window.FarmHelp.render(tab,helpContext());
    setText('modal-kicker','牧场手册');setText('modal-title',content.title);setText('modal-copy',content.copy);
    document.getElementById('modal-body').innerHTML=helpTabs(tab)+content.html;
    modal.classList.add('rules-open'); modal.hidden = false;resetModalScroll();
    var focus=modal.querySelector(switching?'[data-help-tab][aria-pressed="true"]':'.modal-close');
    if(focus&&focus.focus)focus.focus({preventScroll:true});
  }
  function chooseUpgradeGroup(group){
    activeUpgradeGroup=group;
    document.querySelectorAll('[data-upgrade-group]').forEach(function(button){
      button.classList.toggle('active',button.getAttribute('data-upgrade-group')===group);
    });
    renderUpgrades();
  }
  function followHelp(destination){
    if(window.FarmHelp.tabs.some(function(t){return t[0]===destination;})){openRules(destination);return;}
    if(!storageHydrated||cloudBusy){showToast('正在同步存档，请稍后再试。');return;}
    closeModal();
    var button=document.querySelector('[data-action="'+destination+'"]');
    if(['today','cup','rares','map','pals','album','trails','buy'].indexOf(destination)>=0){
      if(button)button.click();
      return;
    }
    if(destination==='breeding'||destination==='atlas'){
      activeFlockTab=destination;
      showPanel('breeding',true);return;
    }
    if(destination==='staff'||destination==='pen'){
      if(farmLevel()<(destination==='pen'?6:3)){showPanel('upgrade',true);return;}
      chooseUpgradeGroup(destination==='staff'?'staff':'flock');
      showPanel('upgrade',true);
      var selected=document.querySelector('[data-upgrade="'+(destination==='staff'?'worker':'breederPen')+'"]');
      if(selected)selected.scrollIntoView({block:'center',inline:'nearest'});
      return;
    }
    showPanel(destination,true);
  }
  function resetModalScroll() {
    var scroll=document.getElementById('modal-scroll'),body=document.getElementById('modal-body');
    if(scroll)scroll.scrollTop=0;
    // Discard an older list update when a different dialog takes over this body.
    body._farmHTML=null;body._farmPendingHTML=null;
  }
  function closeModal() {
    var modal = document.getElementById('modal'); modal.hidden = true; modal.classList.remove('rules-open');
    if(village)village.close();
    if(trailGame)trailGame.close();
    selectedLamb='';albumOpen=false;modal.classList.remove('album-open');
    modal.classList.remove('sale-open');saleModalOpen=false;transferModalOpen=false;saleSelection=Object.create(null);
    modal.classList.remove('onboarding-open');
    var wasOnboarding = onboardingOpen; onboardingOpen = false;
    if (wasOnboarding) {state.tutorial.seen = true;clockPhaseStartedAt = Date.now();render();saveState(false);}
    if (modalReturnFocus && typeof modalReturnFocus.focus === 'function') modalReturnFocus.focus();
    modalReturnFocus = null;
  }
  function renderTradeOrder() {
    var book = state.contracts, bonus = customerBonuses(), locked = farmLevel() < 3, loading = platformStorage && !storageHydrated;
    setText('trade-count',book.completed);setText('customer-score',book.satisfaction + '/100');
    setText('customer-yield','+' + number((bonus.yield-1)*100,1) + '%');setText('customer-order','+'+number((bonus.order-1)*100,2)+'%');setText('customer-title',book.satisfaction>=100?'长期客户':book.satisfaction>=60?'熟客':book.satisfaction>=25?'回头客':'新客');
    setText('customer-growth','+' + number((bonus.growth-1)*100,2) + '%');
    document.getElementById('customer-fill').style.width = book.satisfaction + '%';
    var contractsHTML = book.slots.slice(0,contractsEngine.slotsForLevel(farmLevel())).map(function (order,index) {
      var rare = contractsEngine.isRare(order), ready = Object.keys(order.goods).every(function (key) {return state[key]+1e-9 >= order.goods[key];});
      var specialTitle = order.kind==='flock-cap'?'扩建委托 · 草场合作社':'稀有委托 · 彩虹牧场';
      var specialReward = order.kind==='flock-cap'?'永久羊圈名额 +2':'彩虹羊仔 ×1';
      var goods = Object.keys(order.goods).map(function (key) {var label=key==='wool'?'羊毛':'羊肉',enough=state[key]+1e-9>=order.goods[key];return '<div class="contract-goods'+(enough?' enough':'')+'"><span class="product-icon '+key+'" aria-hidden="true"></span><span>'+label+' <strong>'+number(order.goods[key],1)+' kg</strong><small>仓库 '+number(state[key],1)+' kg</small></span><b>'+(enough?'✓':'待备货')+'</b></div>';}).join('');
      return '<article class="contract-card'+(rare?' rainbow-contract':'')+'"><header><span>'+(rare?specialTitle:order.lane==='mixed'?'邻里合购':order.lane==='meat'?'山谷餐馆':'织物小铺')+'</span><small>NO. '+(index+1)+'</small></header>'+goods+'<footer><div><strong>¥'+gold(tradeReward(order))+'</strong><small>'+(rare?specialReward+' · 满意度 +2':'客户满意度 +1')+'</small></div><button type="button" data-contract-id="'+esc(order.id)+'"'+(locked||loading||!ready?' disabled':'')+'>'+(locked?'LV3 开放':ready?'交付订单':'备货中')+'</button></footer>'+(rare?'<p class="rare-order-note">高额交付，返还八成货款，另获上述奖励。</p>':'')+'</article>';
    }).join('') + (farmLevel()<5?'<p class="contract-slot-note">牧场 LV5 开放第 3 张合购订单</p>':'')+'<p class="contract-slot-note">羊圈 '+capacity()+' 只（订单扩容 +'+book.flockBonus+'） · 彩虹羊不限品种数量</p><p class="contract-slot-note">'+(book.specialUnlocked?'特殊奖励已开启 · 羊圈扩容 0.6%<br>LV8 起彩虹羊仔订单 3.15%。满足交付次数、40单间隔且无其他稀有单时才会抽取。':'购入星愿羊后，开启订单特殊奖励。')+'</p>';
    listHTML(document.getElementById('contract-list'),contractsHTML);
    var pending = document.getElementById('pending-rainbow');if(pending) pending.hidden = !book.pendingRainbow;
    setText('pending-rainbow-copy','奖励羊仔 ×'+book.pendingRainbow+' 已保留');
    if(pending){var claim=pending.querySelector('button');if(claim){claim.disabled=farmLevel()<8||pastureSheep().length>=capacity()||loading;claim.textContent=farmLevel()<8?'LV8 领取':'领取';}}
  }
  function tradeReward(order) { return Math.round(contractsEngine.reward(order || state.contracts.slots[0],{wool:woolPrice(),meat:meatPrice()})*(contractsEngine.isRare(order||state.contracts.slots[0])?1:(1+abilities().order)*customerBonuses().order)); }
  function placeRainbowReward() {
    if (!state.contracts.pendingRainbow || farmLevel()<8 || pastureSheep().length>=capacity()) return false;
    state.contracts.pendingRainbow -= 1;addSheep('rainbow');return true;
  }
  function claimRainbowReward() {
    if(farmLevel()<8){showToast('彩虹羊仔奖励已保留，牧场 LV8 后可领取。');return false;}
    if (!placeRainbowReward()) {showToast('先给彩虹羊仔腾一个羊圈空位。');return false;}
    render();saveState(false);showToast('彩虹羊仔加入羊群，继续长大吧！');return true;
  }
  function deliverTradeOrder(id) {
    var target = id || state.contracts.slots[0].id,sourceOrder=state.contracts.slots.filter(function(o){return o.id===target;})[0],quoted=sourceOrder?tradeReward(sourceOrder):0;
    var result = contractsEngine.complete(state.contracts,target,farmLevel(),{wool:state.wool,meat:state.meat},{wool:woolPrice(),meat:meatPrice()},Math.random);
    if (!result.ok) {if(result.reason==='level')showToast('牧场 LV3 后开放山谷订单。');else if(result.reason==='stock')showToast('仓库原料不足，先准备这张订单的货物。');return false;}
    Object.keys(result.goods).forEach(function (key) {state[key]=Math.max(0,state[key]-result.goods[key]);});
    result.cash=quoted;state.contracts=result.book;bookIncome(result.cash);var placed=result.rainbow&&placeRainbowReward();
    var extra=result.rewardKind==='flock-cap'?' · 永久羊圈名额 +2！':result.rainbow?placed?' · 彩虹羊仔已入住！':' · 彩虹羊仔已暂存，可到购羊界面领取。':' · 客户满意度 +1';
    render();saveState(false);showToast('订单完成 · +¥'+gold(result.cash)+extra);return true;
  }
  function renderWorkshop() {
    var locked = !state.workshopUnlocked;
    var lockedPanel = document.getElementById('workshop-locked'), unlockedPanel = document.getElementById('workshop-unlocked');
    if (lockedPanel) lockedPanel.hidden = !locked;
    if (unlockedPanel) unlockedPanel.hidden = locked;
    if (locked) return;
    var recipe = recipeMeta[state.workshop.recipe], line = state.conveyor[state.workshop.recipe], stateBadge = document.getElementById('workshop-state');
    ['wool','meat'].forEach(function(type){var tab=document.querySelector('[data-recipe="'+type+'"]'),label=tab&&tab.querySelector('small');if(label)label.textContent=number(recipeInput(type),2)+' kg → ¥'+gold(recipeUnitPrice(type));if(tab)tab.setAttribute('aria-selected',String(type===state.workshop.recipe));});
    var input=recipeInput(state.workshop.recipe),value=recipeUnitPrice(state.workshop.recipe),rawPrice=state.workshop.recipe==='wool'?woolPrice():meatPrice();
    var loading=platformStorage&&!storageHydrated,start=document.querySelector('[data-action="start-workshop"]'),sell=document.querySelector('[data-action="sell-boxes"]'),deliver=document.querySelector('[data-action="deliver-order"]');
    if(start){start.disabled=loading||line.running||state[recipe.input]<input;start.textContent=line.running?'打包中':state[recipe.input]<input?'原料不足':'开始打包';}
    if(sell)sell.disabled=loading||state.boxes.wool+state.boxes.meat===0;
    if(deliver)deliver.disabled=loading||state.boxes[state.order.type]<state.order.qty;
    setText('workshop-input',number(input,2)+' kg');setText('workshop-value','¥'+gold(value));setText('workshop-profit','+¥'+gold(Math.round(value-input*rawPrice)));
    setText('box-inventory','羊毛礼盒 '+state.boxes.wool+' · 鲜肉礼盒 '+state.boxes.meat);
    var landscape=document.getElementById('workshop-landscape');if(landscape)landscape.classList.toggle('is-working',line.running);
    stateBadge.textContent = line.running ? '加工中' : line.progress >= 100 ? '已完成' : '待机';
    stateBadge.className = 'workshop-state ' + (line.running ? 'running' : line.progress >= 100 ? 'done' : '');
    setText('workshop-status', line.running ? '正在制作 · ' + recipe.name : line.progress >= 100 ? recipe.name + ' 已出炉' : recipe.name + ' · 需要 ' + number(input, 2) + ' kg 原料');
    setText('workshop-progress-label', Math.round(line.progress) + '%');
    var progress = document.getElementById('workshop-progress'); if (progress) progress.style.width = Math.min(100, line.progress) + '%';
    setText('box-stock', state.boxes.wool + state.boxes.meat);
    var orderMeta = recipeMeta[state.order.type]; setText('order-copy', orderMeta.label + ' × ' + state.order.qty); setText('order-reward', '¥' + gold(orderReward()));
    var tabs = document.querySelectorAll('[data-recipe]'); for (var i = 0; i < tabs.length; i += 1) tabs[i].classList.toggle('active', tabs[i].getAttribute('data-recipe') === state.workshop.recipe);
  }
  function refillSupply(type) {
    var limit = type === 'hay' ? hayCapacity() : waterCapacity();
    var label = type === 'hay' ? '干草' : '清水';
    var price = refillPrice();
    if (state[type] >= limit) { advanceTutorial(0,type);renderControls();showToast(label + '槽已满，无需补充。'); return; }
    if (state.gold < price) { showToast('补充一格' + label + '需要 ' + price + ' 金币。'); return; }
    state.gold -= price;
    state[type] = Math.min(limit, state[type] + limit / 10 * (1+(type==='hay'?abilities().hayRefill:abilities().waterRefill)));
    state.careDone = true;
    advanceTutorial(0,type);
    render(); saveState(false);
    showToast(label + '补充一格 · −¥' + price);
  }
  function shear() {
    var ready = readySheep();
    if (!ready.length) { showToast('还没有羊毛长满，等一会儿再来看看。'); return; }
    var amount = ready.reduce(function (sum, sheep) { var wool = (1.2 + state.upgrades.wool * .18 + (state.happiness / 100) * .35) * (1 + state.upgrades.shears * .15) * breedMeta[sheep.breed || 'normal'].wool * starYield(sheep) * customerBonuses().yield; sheep.wool = 0; var x=sheep.area==='breeding'?46+Math.random()*8:sheep.x+(Math.random()*8-4),y=sheep.area==='breeding'?40+Math.random()*8:sheep.y+(Math.random()*8-4);state.woolDrops.push({ id: 'drop-' + sheep.id + '-' + Date.now() + '-' + Math.floor(Math.random() * 999), x: Math.max(14, Math.min(86, x)), y: Math.max(18, Math.min(78, y)), amount: wool }); return sum + wool; }, 0);
    advanceTutorial(1);
    render(); saveState(false); showToast('剪下 ' + number(amount, 1) + ' kg 羊毛，掉在草地上，点击羊毛拾取。');
  }
  function addSheep(key,star,area,variant) {
    var index = state.sheep.length, spawnX = 28 + Math.random() * 42, spawnY = 25 + Math.random() * 42;
    state.sheep.push({ id: 's' + Date.now() + '-' + (++sheepSequence), breed: key, star:Math.max(1,Math.min(5,Math.floor(Number(star)||1))),area:area==='breeding'?'breeding':'pasture',name: sheepNames[index % sheepNames.length], age: 0, hunger: 100, thirst: 100, wool: 0, zone: index % 4, x: spawnX, y: spawnY, tx: spawnX, ty: spawnY, direction: 1, action: 'idle', actionUntil: 0 });
    if(life.valid(variant))state.sheep[index].variant=variant;
  }
  function moveSheepArea(id){
    var sheep=find(id);if(!sheep||!isAdult(sheep)||isActiveBreedingParent(id))return false;
    if(sheep.area==='breeding'){
      if(pastureSheep().length>=capacity()){showToast('羊圈已满，先扩建或卖出一只成年羊。');return false;}
      sheep.area='pasture';sheep.tx=undefined;sheep.action='idle';sheep.actionUntil=0;render();saveState(false);showToast('已将成年羊移回羊群。');return true;
    }
    if(farmLevel()<6||!state.upgrades.breederPen){showToast('牧场 LV6 后，在升级页购买种羊牧栏才能分流成年羊。');return false;}
    if(breederSheep().length>=breederCapacity()){showToast('种羊棚已满，升级牧栏可增加 2 个位置。');return false;}
    sheep.area='breeding';if(!breedingSelection.parentA)breedingSelection.parentA=id;else if(!breedingSelection.parentB)breedingSelection.parentB=id;sheep.tx=undefined;sheep.action='idle';sheep.actionUntil=0;render();saveState(false);showToast('成年羊已分流到种羊棚。');return true;
  }
  function startBreeding(parentAId,parentBId,targetId){
    var a=find(parentAId),b=find(parentBId),species=breedingEngine.byId[targetId];
    if(farmLevel()<6||!state.upgrades.breederPen){showToast('先达到牧场 LV6 并购买种羊牧栏。');return false;}
    if(species&&farmLevel()<breedMeta[targetId].level){showToast('这个配方需要牧场 LV'+breedMeta[targetId].level+'。');return false;}
    if(!a||!b||a.id===b.id||!isAdult(a)||!isAdult(b)||a.area!=='breeding'||b.area!=='breeding'||isActiveBreedingParent(a.id)||isActiveBreedingParent(b.id)){showToast('请选择种羊棚里的两只空闲成年羊。');return false;}
    if(!species||!(((species.parents[0]===a.breed&&species.parents[1]===b.breed)||(species.parents[0]===b.breed&&species.parents[1]===a.breed))||(a.breed===targetId&&b.breed===targetId&&state.breeds[targetId]))){showToast('这两种羊不符合该培育顺序，请查看图鉴配方。');return false;}
    if(state.breeding.active||state.breeding.pending){showToast('先完成当前培育，再开始下一组配方。');return false;}
    var star=breedingEngine.offspringStar(a.star,b.star),cost=breedingFee(species,a,b),ticks=Math.max(1,Math.ceil(breedingEngine.incubationTicks(species)/(1+abilities().breedSpeed)));
    if(state.gold<cost){showToast('本次育种需要 ¥'+gold(cost)+'，先经营积累一些金币。');return false;}
    state.gold-=cost;state.breeding.active={breed:species.id,star:star,ticks:ticks,total:ticks,parents:[a.id,b.id],variant:life.roll(state,Math.random)};
    render();saveState(false);showToast('开始培育 '+species.name+'，种羊不会消耗，约 '+ticks*4+' 秒后完成。');return true;
  }
  function finishBreeding(){
    var active=state.breeding.active;if(!active)return;
    state.breeding.pending={breed:active.breed,star:active.star};state.breeding.active=null;state.breeds[state.breeding.pending.breed]=true;state.breedStars[state.breeding.pending.breed]=Math.max(state.breedStars[state.breeding.pending.breed]||0,state.breeding.pending.star);
    state.breeding.pending.variant=life.valid(active.variant);
    life.remember(state,active.variant);
    render();saveState(false);showToast(lambName(state.breeding.pending)+' ★'+active.star+(active.variant?' · 发现稀有花色！':' 培育成功，已开放购买。'));
  }
  function claimBredSheep(){
    var pending=state.breeding.pending;if(!pending)return false;
    if(pastureSheep().length>=capacity()){showToast('羊圈已满，腾出位置后再领回新品种。');return false;}
    addSheep(pending.breed,pending.star,'pasture',pending.variant);state.breeding.pending=null;state.happiness=Math.min(100,state.happiness+2);render();saveState(false);showToast(lambName(pending)+' ★'+pending.star+' 已加入羊群。');return true;
  }
  function breedPurchasePrice(key){var meta=breedMeta[key];return meta?Math.round(meta.price*(meta.special?1+(Math.max(1,state.breedStars[key]||1)-1)*.35:1)):0;}
  function buyQuote(key,quantity){
    var meta=breedMeta[key],qty=Number(quantity),price=breedPurchasePrice(key),free=capacity()-pastureSheep().length;
    var reason=!meta?'无效品种':!isFinite(qty)||Math.floor(qty)!==qty||qty<1||qty>9999?'数量需为1至9999的整数':!state.breeds[key]||farmLevel()<meta.level?'先解锁品种':free<qty?'空位不足，还需 '+(qty-free)+' 位':state.gold<price*qty?'还差 ¥'+gold(price*qty-state.gold):'';
    return {ok:!reason,reason:reason,quantity:qty,total:price*qty};
  }
  function buySheep(key,quantity) {
    key=key||'normal';var quote=buyQuote(key,quantity===undefined?1:quantity),meta=breedMeta[key];
    if(!quote.ok){showToast(quote.reason);return false;}
    state.gold-=quote.total;
    for(var i=0;i<quote.quantity;i++)addSheep(key,meta.special?Math.max(1,state.breedStars[key]||1):1);
    if(key==='gift')state.workshopUnlocked=true;if(key==='wish')state.contracts.specialUnlocked=true;
    state.happiness=Math.min(100,state.happiness+1);render();saveState(false);
    showToast(meta.name+'羊仔 ×'+quote.quantity+' 加入羊群 · −¥'+gold(quote.total)+(key==='gift'?' · 礼盒工坊已开启':key==='wish'?' · 订单特殊奖励已开启':''));return true;
  }
  function sellWool() {
    if (state.wool <= 0) { showToast('仓库里还没有可出售的羊毛。'); return; }
    var revenue = state.wool * woolPrice(); bookIncome(revenue); state.wool = 0; advanceTutorial(3); render(); saveState(false); showToast('羊毛卖出 ¥' + gold(revenue) + '，行情不错！');
  }
  function sellMeat() {
    if (state.meat <= 0) { showToast('还没有羊肉库存，先让成年羊出栏。'); return; }
    var revenue = state.meat * meatPrice(); bookIncome(revenue); state.meat = 0; render(); saveState(false); showToast('羊肉卖出 ¥' + gold(revenue) + '，冷鲜仓很值钱。');
  }
  function pickWool(id) {
    var picked = null; state.woolDrops = state.woolDrops.filter(function (drop) { if (drop.id === id) { picked = drop; return false; } return true; });
    if (!picked) return; state.wool += picked.amount; advanceTutorial(2); render(); saveState(false); showToast('拾取 ' + number(picked.amount, 1) + ' kg 羊毛，送进仓库。');
  }
  function startConveyor(type) {
    if (!state.workshopUnlocked) { showToast('先在购羊界面购入绒糖羊，开启礼盒工坊。'); return; }
    var meta = recipeMeta[type], line = state.conveyor[type];
    if (line.running) { showToast('这条包装线正在工作。'); return; }
    var amount=recipeInput(type);
    if (state[meta.input] < amount) { showToast(meta.name + ' 需要 ' + number(amount, 2) + ' kg 原料。'); return; }
    state[meta.input] -= amount; line.progress = 1; line.running = true; render(); saveState(false); showToast(meta.name + ' 已开始包装。');
  }
  function advanceConveyor(type) {
    var line = state.conveyor[type]; if (!line.running) return;
    line.progress = Math.min(100, line.progress + 25*(1+abilities().packing));
    if (line.progress >= 100) { line.running = false; state.boxes[type] += 1; showToast(recipeMeta[type].name + ' 包装完成。'); }
  }
  function chooseRecipe(type) {
    if (!state.workshopUnlocked || !recipeMeta[type] || state.conveyor[type].running) return;
    state.workshop.recipe = type; render();
  }
  function startWorkshop() {
    startConveyor(state.workshop.recipe);
  }
  function sellBoxes() {
    if (!state.workshopUnlocked) { showToast('礼盒车间还未解锁。'); return; }
    var woolBoxes = state.boxes.wool, meatBoxes = state.boxes.meat;
    if (!woolBoxes && !meatBoxes) { showToast('还没有完成的礼盒，先开工制作一批。'); return; }
    var revenue = woolBoxes * recipeUnitPrice('wool') + meatBoxes * recipeUnitPrice('meat'); bookIncome(revenue); state.boxes.wool = 0; state.boxes.meat = 0; render(); saveState(false); showToast('礼盒售出 ¥' + gold(revenue) + '，加工比散卖更划算。');
  }
  function deliverOrder() {
    if (!state.workshopUnlocked) { showToast('礼盒车间还未解锁。'); return; }
    var order = state.order, available = state.boxes[order.type];
    if (available < order.qty) { showToast('订单需要 ' + recipeMeta[order.type].label + ' × ' + order.qty + '，车间库存还不够。'); return; }
    var reward = orderReward();
    state.boxes[order.type] -= order.qty; bookIncome(reward);state.contracts.completed += 1;state.contracts.satisfaction = Math.min(100,state.contracts.satisfaction+1); state.order = { type: order.type === 'wool' ? 'meat' : 'wool', qty: order.type === 'wool' ? 1 : 2, reward: order.type === 'wool' ? 520 : 420 }; render(); saveState(false); showToast('订单交付完成，奖励 ¥' + gold(reward) + ' · 客户满意度 +1。');
  }
  function openButcher() {
    var adults = readyAdults(), modal = document.getElementById('modal');
    if (!adults.length) { showToast('还没有成年羊，成长到 60 日龄后才能出栏。'); return; }
    saleModalOpen=true;saleSelection=Object.create(null);modalReturnFocus=document.activeElement;
    document.getElementById('modal-kicker').textContent='成年羊出栏';document.getElementById('modal-title').textContent='选好这一批，再出栏';
    document.getElementById('modal-copy').textContent='勾选成年羊，可卖活羊或换取羊肉。卖完可继续选择，右上角随时关闭；幼羊不会被选中。';
    modal.classList.add('sale-open');modal.hidden=false;renderButcherChoices();resetModalScroll();
  }
  function meatYield(sheep) { return (1.8+Math.min(1.4,sheep.age/60*.6))*(breedMeta[sheep.breed||'normal'].meat||1)*starYield(sheep); }
  function renderButcherChoices() {
    var adults=readyAdults().filter(function(s){return !isActiveBreedingParent(s.id);});
    Object.keys(saleSelection).forEach(function(id){if(!adults.some(function(s){return s.id===id;}))delete saleSelection[id];});
    var chosen=adults.filter(function(x){return saleSelection[x.id];}),totalCash=0,totalMeat=0;chosen.forEach(function(x){totalCash+=liveSheepPrice(x);totalMeat+=meatYield(x);});var quote='已选 '+chosen.length+' 只 · 卖活羊 ¥'+gold(totalCash)+' / 换羊肉 '+number(totalMeat,1)+' kg';
    var saleHTML='<div class="sale-tools"><span>可出栏 '+adults.length+' 只</span><button type="button" data-action="sale-select-all">全选 / 取消</button></div><p class="sale-selection-quote" id="sale-selection-quote">'+quote+'</p><div class="sale-flock-list">'+adults.map(function(sheep,index){return '<label class="sale-sheep"><input type="checkbox" data-sale-id="'+esc(sheep.id)+'"'+(saleSelection[sheep.id]?' checked':'')+'><img src="'+sheepArtSource(sheep)+'" alt=""><span><strong>'+lambName(sheep)+' #'+(index+1)+'</strong><small>'+Math.floor(sheep.age)+' 日龄 · 肉品 '+number(meatYield(sheep),1)+' kg</small></span><b>¥'+gold(liveSheepPrice(sheep))+'</b></label>';}).join('')+'</div><div class="sale-summary"><p id="sale-total">'+quote+'</p><div><button type="button" data-action="sale-live-selected" '+(chosen.length?'':'disabled')+'>卖出 · ¥'+gold(totalCash)+'</button><button type="button" data-action="sale-meat-selected" '+(chosen.length?'':'disabled')+'>换肉 · '+number(totalMeat,1)+' kg</button></div><small>薄荷羊、蜜桃羊离场后，其加成也会减少。</small></div>';
    listHTML(document.getElementById('modal-body'),saleHTML);
    renderSaleSummary();
  }
  function selectSaleSheep(id,checked) {if(find(id)&&isAdult(find(id))) {if(checked)saleSelection[id]=true;else delete saleSelection[id];}renderSaleSummary();}
  function renderSaleSummary() {
    var selected=readyAdults().filter(function(s){return !!saleSelection[s.id];}),cash=0,kg=0;
    selected.forEach(function(s){cash+=liveSheepPrice(s);kg+=meatYield(s);});
    setText('sale-selection-quote','已选 '+selected.length+' 只 · 卖活羊 ¥'+gold(cash)+' / 换羊肉 '+number(kg,1)+' kg');
    setText('sale-total','已选 '+selected.length+' 只 · 活羊 ¥'+gold(cash)+' / 肉品 '+number(kg,1)+' kg');
    ['live','meat'].forEach(function(mode){var button=document.querySelector('[data-action="sale-'+mode+'-selected"]');if(button){button.disabled=!selected.length;button.textContent=mode==='live'?'卖出 · ¥'+gold(cash):'换肉 · '+number(kg,1)+' kg';}});
    return {count:selected.length,cash:cash,meat:kg};
  }
  function selectAllSaleSheep() {
    var adults=readyAdults(),all=adults.every(function(s){return saleSelection[s.id];});saleSelection=Object.create(null);
    if(!all)adults.forEach(function(s){saleSelection[s.id]=true;});renderButcherChoices();
  }
  function sellSelectedSheep(mode) { return processSheepSale(Object.keys(saleSelection),mode); }
  function processSheepSale(ids,mode) {
    var selected=readyAdults().filter(function(s){return ids.indexOf(s.id)>=0&&!isActiveBreedingParent(s.id);});
    if(!selected.length) {showToast('先勾选要出栏的成年羊。');return false;}
    var cash=0,kg=0;selected.forEach(function(s){cash+=liveSheepPrice(s);kg+=meatYield(s);});
    state.sheep=state.sheep.filter(function(s){return !selected.some(function(chosen){return chosen.id===s.id;});});
    if(mode==='meat'){state.meat+=kg;state.happiness=Math.max(30,state.happiness-selected.length);}else bookIncome(cash);
    saleSelection=Object.create(null);if(saleModalOpen&&!readyAdults().length)closeModal();
    render();saveState(false);showToast(mode==='meat'?selected.length+' 只羊已出栏，获得 '+number(kg,1)+' kg 羊肉。':'已出售 '+selected.length+' 只成年羊 · +¥'+gold(cash));return true;
  }
  function butcher(id) { var sheep=find(id);if(!sheep||!isAdult(sheep)){showToast('幼羊还不能出栏。');return false;}return processSheepSale([id],'meat'); }
  function liveSheepPrice(sheep) { return Math.round(breedMeta[sheep.breed || 'normal'].sale * tradeBonus() * (1 + Math.min(.5, Math.max(0, sheep.age - 60) / 240))); }
  function sellLiveSheep(id) {
    var sheep = find(id); if (!sheep || !isAdult(sheep)) { showToast('幼羊还不能出售。'); return false; }
    return processSheepSale([id],'live');
  }
  function upgrade(key) {
    var meta = upgradeMeta[key]; if (!meta) return;
    if ((key==='worker'&&farmLevel()<workerUnlockAt(state.upgrades.worker+1))||(!state.upgrades[key] && farmLevel() < featureLevel(key))) { showToast(meta.name + '需要牧场 LV' + (key==='worker'?workerUnlockAt(state.upgrades.worker+1):featureLevel(key)) + ' 后开放。'); return; }
    var level = state.upgrades[key]; if (level >= meta.max) return;
    if (meta.requires && !state.upgrades[meta.requires]) { showToast('先雇佣一位牧场工。'); return; }
    if (meta.unlockAt && farmLevel() < meta.unlockAt) { showToast('先把牧场升到 LV' + meta.unlockAt + '，再解锁礼盒车间。'); return; }
    var cost = upgradeCost(key);
    if (state.gold < cost) { showToast('升级还差 ¥' + gold(cost - state.gold) + '，继续经营攒一攒。'); return; }
    state.gold -= cost; state.upgrades[key] += 1; if (key === 'workshop') state.workshopUnlocked = true; render(); saveState(false); showToast(meta.name + '升级完成，效果已生效。');
  }
  function chooseSheepTarget(sheep) {
    var needFood = sheep.hunger < 70 && state.hay >= .5, needWater = sheep.thirst < 70 && state.water >= .5;
    var action = needFood && (!needWater || sheep.hunger <= sheep.thirst) ? 'eating' : needWater ? 'drinking' : '';
    var slot = action ? troughTarget(sheep, action) : null;
    if (!slot && needFood && needWater) { action = action === 'eating' ? 'drinking' : 'eating'; slot = troughTarget(sheep, action); }
    if (slot) { sheep.tx = slot.x; sheep.ty = slot.y; sheep.troughSlot = slot.slot; sheep.actionTarget = action; return; }
    var zones = [{ x: 22, y: 21, w: 21, h: 21 }, { x: 55, y: 20, w: 20, h: 23 }, { x: 24, y: 53, w: 21, h: 23 }, { x: 55, y: 53, w: 20, h: 23 }];
    // Let sheep change grazing areas as well as rest in place.
    var zone = zones[Math.random() < .35 ? Math.floor(Math.random() * zones.length) : sheep.zone % zones.length];
    var candidate, attempts = 0, size = fieldSize();
    do {
      candidate = { x: zone.x + Math.random() * zone.w, y: zone.y + Math.random() * zone.h };
      attempts += 1;
    } while (attempts < 12 && pastureSheep().some(function (other) {
      var dx = ((typeof other.tx === 'number' ? other.tx : other.x) - candidate.x) * size.width / 100;
      var dy = ((typeof other.ty === 'number' ? other.ty : other.y) - candidate.y) * size.height / 100;
      return other !== sheep && dx * dx + dy * dy < 58 * 58;
    }));
    sheep.tx = candidate.x; sheep.ty = candidate.y; sheep.actionTarget = 'grass'; sheep.troughSlot = null;
  }
  function fieldSize() { return document.getElementById('sheep-field').getBoundingClientRect(); }
  function troughTarget(sheep, action) {
    var field = fieldSize(), trough = document.querySelector(action === 'eating' ? '.hay-station .station-meter' : '.water-station .station-meter').getBoundingClientRect();
    var type = action === 'eating' ? 'hay' : 'water', limit = type === 'hay' ? hayCapacity() : waterCapacity();
    var filled = Math.max(.1, state[type] / limit);
    var usable = Math.max(18, trough.height * filled - 12), slots = Math.max(1, Math.floor(usable / 32)), occupied = {};
    pastureSheep().forEach(function (other) { if (other !== sheep && other.actionTarget === action && (typeof other.tx === 'number' || other.action === action)) occupied[other.troughSlot] = true; });
    var free = -1;
    for (var i = 0; i < slots; i += 1) { if (!occupied[i]) { free = i; break; } }
    if (free < 0) return null;
    // Mouth coordinates come from the complete single-frame PNG, for each age group.
    var young = !isAdult(sheep), mouthX = young ? 26 : 29, mouthY = young ? 22 : 23;
    var mouthOffsetX = (mouthX - 16) * 52 / 32, mouthOffsetY = (mouthY - 16) * 52 / 32;
    var x = action === 'eating' ? trough.right + mouthOffsetX - 1 : trough.left - mouthOffsetX + 1;
    var y = trough.bottom - 16 - free * (usable - 18) / Math.max(1, slots - 1) - mouthOffsetY;
    return { x: (x - field.left) / field.width * 100, y: (y - field.top) / field.height * 100, slot: free };
  }
  function updateSheepNode(sheep, size) {
    var node = document.querySelector('[data-sheep-id="' + sheep.id.replace(/"/g, '') + '"]');
    if (node) {
      node.style.left = sheep.x.toFixed(2) + '%'; node.style.top = sheep.y.toFixed(2) + '%'; node.style.zIndex = Math.round(sheep.y * size.height / 100 + sheepFeet(sheep) - 1); node.style.setProperty('--flip', sheep.direction); node.className = sheepClass(sheep);
      var art = node.querySelector('.sheep-art'), source = sheepArtSource(sheep);
      if (art && art.getAttribute('src') !== source) art.setAttribute('src', source);
    }
  }
  function restPose() { var roll = Math.random(); return roll < .45 ? 'idle' : roll < .72 ? 'sitting' : 'lying'; }
  function animateSheep() {
    if ((platformStorage && !storageHydrated) || cloudBusy || onboardingOpen) return;
    var now = Date.now(), size = fieldSize();
    pastureSheep().forEach(function (sheep) {
      var needsFood = sheep.hunger < 70 && state.hay >= .5, needsWater = sheep.thirst < 70 && state.water >= .5;
      if (isNight() && !needsFood && !needsWater) {
        sheep.action = 'sleeping'; sheep.actionUntil = 0; sheep.tx = sheep.x; sheep.ty = sheep.y; sheep.actionTarget = ''; sheep.troughSlot = null;
        updateSheepNode(sheep, size); return;
      }
      if (!isNight() && sheep.action === 'sleeping') { sheep.action = 'idle'; sheep.tx = undefined; sheep.actionUntil = 0; }
      if (sheep.actionUntil && now < sheep.actionUntil) { updateSheepNode(sheep, size); return; }
      if (sheep.actionUntil && now >= sheep.actionUntil) { sheep.actionUntil = 0; sheep.action = 'walking'; sheep.tx = undefined; }
      if (typeof sheep.tx !== 'number' || !isFinite(sheep.tx)) {
        chooseSheepTarget(sheep);
        sheep.action = 'walking';
      }
      var dx = (sheep.tx - sheep.x) * size.width / 100, dy = (sheep.ty - sheep.y) * size.height / 100, distance = Math.sqrt(dx * dx + dy * dy);
      if (distance <= 3.5) {
        sheep.x = sheep.tx; sheep.y = sheep.ty;
        if (sheep.actionTarget === 'eating' && state.hay >= .5) { state.hay -= .5; sheep.hunger = Math.min(100, sheep.hunger + 28 + state.upgrades.feeder * 6); sheep.action = 'eating'; sheep.direction = -1; }
        else if (sheep.actionTarget === 'drinking' && state.water >= .5) { state.water -= .5; sheep.thirst = Math.min(100, sheep.thirst + 32); sheep.action = 'drinking'; sheep.direction = 1; }
        else if ((state.upgrades.clover||abilities().grazing) && sheep.hunger < 85 && Math.random() < .5) { sheep.action = 'grazing'; sheep.hunger = Math.min(100, sheep.hunger + state.upgrades.clover * 4+abilities().grazing); }
        else { sheep.action = restPose(); state.happiness = Math.min(100, state.happiness + state.upgrades.shade * .5+abilities().restCare); }
        sheep.actionUntil = now + (sheep.action === 'eating' || sheep.action === 'drinking' || sheep.action === 'grazing' ? 3400 : 2400 + Math.random() * 5000);
        sheep.tx = undefined;
        renderSupplies();
      } else { var step = 4.2; sheep.x += dx / distance * step / size.width * 100; sheep.y += dy / distance * step / size.height * 100; if (Math.abs(dx) > .1) sheep.direction = dx < 0 ? -1 : 1; sheep.action = 'walking'; }
      updateSheepNode(sheep, size);
    });
    animateWorker(now, size);
    if (grassField) grassField.refresh();
  }
  function normalizeWorker(saved,index){
    var data=saved||{},modes=['idle','walking','picking','carrying','unloading'];
    return {x:Math.max(5,Math.min(95,isFinite(data.x)?Number(data.x):50+index*4)),y:Math.max(10,Math.min(90,isFinite(data.y)?Number(data.y):88)),mode:modes.indexOf(data.mode)>=0?data.mode:'idle',targetId:typeof data.targetId==='string'?data.targetId:'',carry:Math.max(0,Number(data.carry)||0),count:Math.max(0,Math.floor(Number(data.count)||0)),direction:data.direction<0?-1:1,until:Math.max(0,Number(data.until)||0)};
  }
  function workerTeam(){
    var count=Math.max(0,Math.min(3,Math.floor(state.upgrades.worker||0))),team=[];
    if(!Array.isArray(state.extraWorkers))state.extraWorkers=[];
    for(var i=0;i<count;i++){if(i===0)team.push(state.worker);else{if(!state.extraWorkers[i-1])state.extraWorkers[i-1]=normalizeWorker(null,i);team.push(state.extraWorkers[i-1]);}}
    return team;
  }
  function renderWorker() {
    var team=workerTeam(),depot=document.getElementById('worker-depot'),field=document.getElementById('sheep-field');depot.hidden=!team.length;
    var labels={idle:'等候羊毛',walking:'前往拾取',picking:'弯腰拾取',carrying:'搬回收纳棚',unloading:'卸下羊毛'},load=0;
    for(var i=0;i<3;i++){
      var id=i?'farm-worker-'+(i+1):'farm-worker',node=document.getElementById(id),w=team[i];
      if(!w){if(node)node.remove();continue;}
      if(!node){node=document.createElement('div');node.id=id;node.innerHTML='<span class="worker-sprite" aria-hidden="true"></span><span class="worker-cargo" aria-hidden="true"></span>';field.appendChild(node);}
      var moving=w.mode==='walking'||w.mode==='carrying';
      node.className='farm-worker '+w.mode+(w.count?' loaded':'')+(w.direction<0?' facing-left':'');node.setAttribute('data-worker-index',String(i));
      node.style.left=w.x.toFixed(2)+'%';node.style.top=w.y.toFixed(2)+'%';node.style.zIndex=Math.round(w.y*field.getBoundingClientRect().height/100+7);node.style.setProperty('--flip',w.direction);
      var frame=w.mode==='picking'?3:w.mode==='unloading'?4:moving?1+Math.floor(Date.now()/180)%2:0;
      node.querySelector('.worker-sprite').style.backgroundPosition=(-frame*36)+'px 0';node.setAttribute('aria-label','雇工'+(i+1)+' · '+labels[w.mode]);load+=w.count;
    }
    setText('staff-copy',team.length+'名雇工 · '+team.filter(function(w){return w.mode!=='idle';}).length+'人工作中');setText('staff-load',load+' / '+team.length*workerCapacity());
  }
  function reservedWool(id,worker,team){return team.some(function(other){return other!==worker&&(other.mode==='walking'||other.mode==='picking')&&other.targetId===id;});}
  function nearestWool(worker,team) {
    var size=fieldSize();return state.woolDrops.filter(function(drop){return !reservedWool(drop.id,worker,team||workerTeam());}).sort(function(a,b){function distance(d){return Math.pow((d.x-worker.x)*size.width,2)+Math.pow((d.y-worker.y)*size.height,2);}return distance(a)-distance(b);})[0];
  }
  function workerCapacity(level) { return (2+(level===undefined?state.upgrades.basket:level))*2+Math.floor(abilities().workerCarry); }
  function animateOneWorker(w,index,team,now,size){
    var target=state.woolDrops.filter(function(drop){return drop.id===w.targetId;})[0];
    if(w.mode==='picking'){
      if(now<w.until)return;
      if(target){
        var nearby=state.woolDrops.filter(function(drop){var dx=(drop.x-w.x)*size.width/100,dy=(drop.y-w.y)*size.height/100;return drop.id!==target.id&&!reservedWool(drop.id,w,team)&&dx*dx+dy*dy<=Math.pow(40+abilities().pickupRange,2);});
        var picked=[target].concat(nearby).slice(0,Math.min(2,Math.max(0,workerCapacity()-w.count)));
        picked.forEach(function(drop){w.carry+=drop.amount;w.count+=1;});state.woolDrops=state.woolDrops.filter(function(drop){return !picked.some(function(item){return item.id===drop.id;});});renderDrops();
      }
      w.targetId='';w.mode='idle';
    }
    if(w.mode==='unloading'){
      if(now<w.until)return;
      var collected=w.carry;state.wool+=collected;w.carry=0;w.count=0;w.mode='idle';if(collected>0){advanceTutorial(2);saveState(false);}
    }
    if(w.mode==='idle'||(w.mode==='walking'&&!target)){
      target=nearestWool(w,team);
      if(w.count&&(!target||w.count>=workerCapacity())){w.mode='carrying';w.targetId='';}
      else if(target){w.mode='walking';w.targetId=target.id;}
      else{w.mode=w.carry?'carrying':'idle';w.targetId='';}
    }
    if(w.mode==='walking'||w.mode==='carrying'){
      var tx=w.mode==='carrying'?(index===0?50:index===1?42:58):target.x,ty=w.mode==='carrying'?88:target.y;
      var dx=(tx-w.x)*size.width/100,dy=(ty-w.y)*size.height/100,dist=Math.sqrt(dx*dx+dy*dy),step=6.72*1.3*2*(1+state.upgrades.boots*.25)*(1+abilities().workerSpeed);
      if(dist<=step){w.x=tx;w.y=ty;w.mode=w.mode==='carrying'?'unloading':'picking';w.until=now+780;}
      else{w.x+=dx/dist*step/size.width*100;w.y+=dy/dist*step/size.height*100;if(Math.abs(dx)>.1)w.direction=dx<0?-1:1;}
    }
  }
  function animateWorker(now,size){var team=workerTeam();team.forEach(function(w,i){animateOneWorker(w,i,team,now,size);});renderWorker();}
  function tick() {
    if ((platformStorage && !storageHydrated) || cloudBusy || onboardingOpen) return;
    state.cycle += 1; state.dayPhase = (Number(state.dayPhase) + 1) % 15; if (state.dayPhase === 0) state.day += 1;
    clockPhaseStartedAt = Date.now();
    state.sheep.forEach(function (sheep) {
      if(sheep.area!=='breeding'){sheep.hunger = Math.max(0, sheep.hunger - 2.5*(1-abilities().hunger)); sheep.thirst = Math.max(0, sheep.thirst - 3*(1-abilities().thirst));}else{sheep.hunger=Math.min(100,sheep.hunger+4);sheep.thirst=Math.min(100,sheep.thirst+4);sheep.action=isNight()?'sleeping':'idle';}
      var juvenile=!isAdult(sheep),ageRate=(sheep.breed==='rainbow' ? .45 : .9)+state.upgrades.growth*(sheep.breed==='rainbow' ? .1 : .2);
      sheep.age += ageRate * flockBonus('peach') * (juvenile&&state.feeds.growth>0?1.3:1) * seasonInfo().growth * (isNight()?1:1+abilities().dayGrowth); sheep.wool = Math.min(100, sheep.wool + (8.4 + state.upgrades.wool * 1.05) * flockBonus('mint') * customerBonuses().growth * (state.feeds.wool>0?1.2:1) * seasonInfo().wool * (1+(isNight()?abilities().nightWool:abilities().dayWool)));
    });
    if(state.breeding.active){state.breeding.active.ticks=Math.max(0,state.breeding.active.ticks-1);if(state.breeding.active.ticks===0)finishBreeding();}
    ['wool','growth'].forEach(function(kind){state.feeds[kind]=Math.max(0,state.feeds[kind]-1);});
    if (state.workshopUnlocked) { advanceConveyor('wool'); advanceConveyor('meat'); }
    var flock=pastureSheep(),average = flock.length ? flock.reduce(function (sum, sheep) { return sum + Math.min(sheep.hunger, sheep.thirst); }, 0) / flock.length : 0;
    state.happiness = Math.max(30, Math.min(100, state.happiness + (average > 65 ? .4 : -.8)+abilities().care));
    render(); if (state.cycle % 3 === 0) autoSave();
  }

  function holdControl(event){pressSequence+=1;pressedControl=event.target.closest?event.target.closest('button,input,select,summary,label'):null;}
  ['pointerdown','mousedown','touchstart'].forEach(function(name){document.addEventListener(name,holdControl,true);});
  ['pointerup','mouseup','touchend'].forEach(function(name){document.addEventListener(name,function(){var sequence=pressSequence;setTimeout(function(){if(sequence===pressSequence)releaseControls();},450);},true);});
  ['pointercancel','touchcancel'].forEach(function(name){document.addEventListener(name,releaseControls,true);});
  document.addEventListener('click',function(){var sequence=pressSequence;setTimeout(function(){if(sequence===pressSequence)releaseControls();},0);},true);
  window.addEventListener('blur',releaseControls);
  document.addEventListener('visibilitychange',function(){if(document.hidden)releaseControls();});
  var lastPaidAction='',lastPaidAt=0;
  document.addEventListener('click', function (event) {
    var vButton=event.target.closest?event.target.closest('[data-village]'):null;
    if(vButton&&village){
      if(!storageHydrated||cloudBusy){showToast('正在同步存档，请稍候。');return;}
      village.act(vButton);return;
    }
    var trim=event.target.closest?event.target.closest('[data-trim-choice]'):null;
    if(trim&&albumOpen&&storageHydrated&&!cloudBusy){
      var choice=Number(trim.getAttribute('data-trim-choice'));
      if([0,1,3,6].indexOf(choice)>=0&&choice<=milestones().filter(function(m){return m[3]>=m[4];}).length){
        state.trails.trim=choice;renderKeepsakes();saveState(false);
      }
      return;
    }
    var target=event.target.closest?event.target.closest('[data-trail],[data-sheep-id]'):null;
    if(target&&storageHydrated&&!cloudBusy){
      if(target.hasAttribute('data-trail')&&trailGame)trailGame.act(target.getAttribute('data-trail'));
      else if(document.getElementById('modal').hidden)inspectSheep(target);
      return;
    }
    var helpTab=event.target.closest?event.target.closest('[data-help-tab]'):null;
    if(helpTab){openRules(helpTab.getAttribute('data-help-tab'));return;}
    var helpGo=event.target.closest?event.target.closest('[data-help-go]'):null;
    if(helpGo){followHelp(helpGo.getAttribute('data-help-go'));return;}
    var quantityButton=event.target.closest?event.target.closest('[data-buy-count]'):null;if(quantityButton){nurseryQuantity=Number(quantityButton.getAttribute('data-buy-count'));var quantityInput=document.getElementById('nursery-quantity');if(quantityInput)quantityInput.value=nurseryQuantity;renderBreeds();return;}
    var actionButton = event.target.closest ? event.target.closest('[data-action]') : null;
    var upgradeButton = event.target.closest ? event.target.closest('[data-upgrade]') : null;
    var butcherButton = event.target.closest ? event.target.closest('[data-butcher-id]') : null;
    var dropButton = event.target.closest ? event.target.closest('[data-drop-id]') : null;
    var breedButton = event.target.closest ? event.target.closest('[data-buy-breed]') : null;
    var unlockButton = event.target.closest ? event.target.closest('[data-unlock-breed]') : null;
    var liveButton = event.target.closest ? event.target.closest('[data-live-sale-id]') : null;
    var contractButton = event.target.closest ? event.target.closest('[data-contract-id]') : null;
    var feedButton = event.target.closest ? event.target.closest('[data-feed-kind]') : null;
    var flockTab=event.target.closest?event.target.closest('[data-flock-tab]'):null;
    if(flockTab){activeFlockTab=flockTab.getAttribute('data-flock-tab');document.querySelectorAll('[data-flock-tab]').forEach(function(n){n.classList.toggle('active',n.getAttribute('data-flock-tab')===activeFlockTab);});document.querySelectorAll('[data-flock-view]').forEach(function(n){n.classList.toggle('active',n.getAttribute('data-flock-view')===activeFlockTab);});if(activeFlockTab==='atlas')renderBreedAtlas();else if(activeFlockTab==='breeding')renderBreedingYard();return;}
    if (actionButton && actionButton.getAttribute('data-action') === 'rules') { openRules(); return; }
    if (actionButton && actionButton.getAttribute('data-action') === 'retry-storage') { hydratePlatformState();return; }
    if (actionButton && actionButton.getAttribute('data-action') === 'replay-tutorial') {restartTutorial();return;}
    if (actionButton && actionButton.getAttribute('data-action') === 'close-modal') { closeModal(); return; }
    if (actionButton && actionButton.getAttribute('data-action') === 'start-tutorial') {closeModal();pointTutorial();return;}
    if (actionButton && actionButton.getAttribute('data-action') === 'skip-tutorial') {finishTutorial();return;}
    var flockMove=event.target.closest?event.target.closest('[data-flock-move]'):null;var breederAdd=event.target.closest?event.target.closest('[data-breeder-add]'):null;
    if ((actionButton || upgradeButton || butcherButton || dropButton || breedButton || unlockButton || liveButton || contractButton || feedButton || flockMove || breederAdd) && ((platformStorage && !storageHydrated) || cloudBusy)) {
      if (actionButton && actionButton.getAttribute('data-action') === 'save' && !cloudBusy) hydratePlatformState();
      showToast('正在读取存档，请稍候再操作。'); return;
    }
    var paidKey=breedButton?'buy:'+breedButton.getAttribute('data-buy-breed'):unlockButton?'breed:'+unlockButton.getAttribute('data-unlock-breed'):upgradeButton?'upgrade:'+upgradeButton.getAttribute('data-upgrade'):contractButton?'order:'+contractButton.getAttribute('data-contract-id'):feedButton?'feed:'+feedButton.getAttribute('data-feed-kind'):actionButton&&['deposit','deposit-all','level-up','sale-live-selected','sale-meat-selected','retire','start-breeding','claim-bred'].indexOf(actionButton.getAttribute('data-action'))>=0?actionButton.getAttribute('data-action'):'';
    if(paidKey){if(lastPaidAction===paidKey&&Date.now()-lastPaidAt<300)return;lastPaidAction=paidKey;lastPaidAt=Date.now();}
    if (actionButton) {
      var action = actionButton.getAttribute('data-action');
      if(village&&['today','cup','map','pals','rares'].indexOf(action)>=0){
        if(document.getElementById('modal').hidden)modalReturnFocus=actionButton;
        village.open(action);return;
      }
      if(action==='trails'&&trailGame){modalReturnFocus=actionButton;trailGame.open();return;}
      if(action==='album'){openAlbum(actionButton);return;}
      if(action==='greet'){greet();return;}
      if (action === 'feed') refillSupply('hay'); else if (action === 'water') refillSupply('water'); else if (action === 'shear') shear(); else if (action === 'buy') openNursery(); else if (action === 'sell-wool') sellWool(); else if (action === 'sell-meat') sellMeat(); else if (action === 'butcher') openButcher(); else if (action === 'start-workshop') startWorkshop(); else if (action === 'sell-boxes') sellBoxes(); else if (action === 'deliver-order') deliverOrder(); else if (action === 'retire') retire(); else if (action === 'close-modal') document.getElementById('modal').hidden = true; else if (action === 'save') saveState(true);
      else if (action === 'trade-order') deliverTradeOrder();
      else if (action === 'cloud-save') syncCloudStorage(true);
      else if (action === 'deposit') depositSavings();
      else if (action === 'deposit-all') depositSavings(Math.floor(state.gold));
      else if (action === 'level-up') levelUp();
      else if (action === 'tutorial-go') pointTutorial();
      else if (action === 'claim-rainbow') claimRainbowReward();
      else if (action === 'sale-select-all') selectAllSaleSheep();
      else if (action === 'sale-live-selected') sellSelectedSheep('live');
      else if (action === 'sale-meat-selected') sellSelectedSheep('meat');
      else if(action==='breeder-transfer')openBreederTransfer();
      else if (action === 'start-breeding') startBreeding(breedingSelection.parentA,breedingSelection.parentB,breedingSelection.breed);
      else if (action === 'claim-bred') claimBredSheep();
    }
    if (upgradeButton && !upgradeButton.disabled) upgrade(upgradeButton.getAttribute('data-upgrade'));
    if (butcherButton) butcher(butcherButton.getAttribute('data-butcher-id'));
    if (dropButton) pickWool(dropButton.getAttribute('data-drop-id'));
    if (breedButton && !breedButton.disabled) buySheep(breedButton.getAttribute('data-buy-breed'),nurseryQuantity);
    if (unlockButton && !unlockButton.disabled) unlockBreed(unlockButton.getAttribute('data-unlock-breed'));
    if (liveButton) sellLiveSheep(liveButton.getAttribute('data-live-sale-id'));
    if (contractButton && !contractButton.disabled) deliverTradeOrder(contractButton.getAttribute('data-contract-id'));
    if (feedButton && !feedButton.disabled) buySpecialFeed(feedButton.getAttribute('data-feed-kind'));
    if(breederAdd&&!breederAdd.disabled){var entering=find(breederAdd.getAttribute('data-breeder-add'));if(entering&&entering.area!=='breeding')moveSheepArea(entering.id);}
    if (flockMove) moveSheepArea(flockMove.getAttribute('data-flock-move'));
    var groupButton = event.target.closest ? event.target.closest('[data-upgrade-group]') : null;
    if(groupButton)chooseUpgradeGroup(groupButton.getAttribute('data-upgrade-group'));
    var panelTab = event.target.closest ? event.target.closest('[data-panel-tab]') : null;
    if (panelTab) {
      showPanel(panelTab.getAttribute('data-panel-tab'),!panelTab.classList.contains('control-tab'));
    }
    var recipeButton = event.target.closest ? event.target.closest('[data-recipe]') : null;
    if (recipeButton) chooseRecipe(recipeButton.getAttribute('data-recipe'));
  });
  document.getElementById('modal').addEventListener('click', function (event) { if (event.target === this) closeModal(); });
  document.addEventListener('change',function(event){var input=event.target;if(input&&input.id==='nursery-quantity'){nurseryQuantity=Math.max(1,Math.min(9999,Math.floor(Number(input.value)||1)));input.value=nurseryQuantity;renderBreeds();return;}if(input&&input.getAttribute){if(input.getAttribute('data-sale-id'))selectSaleSheep(input.getAttribute('data-sale-id'),input.checked);var parent=input.getAttribute('data-breeder-parent');if(parent){breedingSelection[parent==='a'?'parentA':'parentB']=input.value;breedingSelection.breed='';renderBreedingYard();}if(input.hasAttribute&&input.hasAttribute('data-breeding-target')){breedingSelection.breed=input.value;renderBreedingYard();}}});
  document.addEventListener('keydown',function (event) {
    if((event.key==='Enter'||event.key===' ')&&event.target.hasAttribute&&event.target.hasAttribute('data-sheep-id')){
      event.preventDefault();event.target.click();return;
    }
    var modal = document.getElementById('modal'); if (modal.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeModal(); return; }
    if (event.key !== 'Tab') return;
    var focusable = Array.prototype.slice.call(modal.querySelectorAll('button:not([disabled]),input:not([disabled]),summary,[tabindex="0"]')).filter(function (node) { return node.offsetParent !== null; });
    if (!focusable.length) return;
    var first = focusable[0], last = focusable[focusable.length - 1], active = document.activeElement;
    if (event.shiftKey && (active === first || focusable.indexOf(active) < 0)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (active === last || focusable.indexOf(active) < 0)) { event.preventDefault(); first.focus(); }
  });
  window.addEventListener('resize', function () {
    setText('gold-value',walletAmount(state.gold));setText('savings-short','¥'+walletAmount(Math.floor(state.savings)));
    state.sheep.forEach(function (sheep) { sheep.tx = undefined; sheep.actionUntil = 0; sheep.action = 'idle'; sheep.actionTarget = ''; sheep.troughSlot = null; });
  });
  if (typeof window.createFarmGrassField === 'function') grassField = window.createFarmGrassField({ field:document.getElementById('sheep-field'), scene:document.getElementById('pasture-scene'), getActors:grassActors });
  if(window.FarmSheepFrames)window.FarmSheepFrames.onReady=function(){
    if(activeFlockTab==='atlas')renderBreedAtlas();
    if(village)village.updatePortraits();
    renderBreeds();
  };
  render(); hydratePlatformState(); setInterval(tick, 4000); setInterval(autoSave, AUTO_SAVE_INTERVAL); setInterval(animateSheep, 260); setInterval(animateSheepFrames, 80); setInterval(renderClock, 250);
  if (document.addEventListener) document.addEventListener('visibilitychange', handleVisibilityChange);
  if (window.addEventListener) { window.addEventListener('pagehide', saveOnLifecycle); window.addEventListener('beforeunload', saveOnLifecycle); }
  if (!window.xhs) maybeStartTutorial();
}());
