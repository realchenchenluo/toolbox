(function(root){
  'use strict';
  var tabs=[['quick','四步入门'],['route','发育路线'],['valley','山谷日常'],['breeds','羊种培育'],['travel','退休旅行'],['rules','常见问题']];
  function esc(value){return String(value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function go(label,target){return '<button type="button" class="help-go" data-help-go="'+target+'">'+label+' ↗</button>';}
  function icon(name){return '<img class="guide-pixel" src="./assets/'+name+'.png" alt="">';}
  function note(text){return '<p class="help-start-note">'+text+'</p>';}
  function list(rows){
    return '<ol class="help-quick">'+rows.map(function(row,i){
      return '<li><b>'+(i+1)+'</b><div><h3>'+row[0]+'</h3><p>'+row[1]+'</p>'+(row[2]||'')+'</div></li>';
    }).join('')+'</ol>';
  }
  function questions(rows){
    return '<div class="help-faq">'+rows.map(function(row){
      return '<details><summary>'+row[0]+'</summary><p>'+row[1]+'</p>'+(row[2]||'')+'</details>';
    }).join('')+'</div>';
  }
  var tips={
    normal:'幼羊也能剪毛，适合起步。',
    gift:'首次买回家就永久开启礼盒工坊。',
    mint:'每只让全场长毛加快 20%，最多加快 60%。',
    peach:'每只让全场幼羊成长加快 20%，最多加快 60%。',
    wish:'首次买回家就开启稀有订单资格。',
    rainbow:'产毛量是云朵羊的 4 倍，长大用时翻倍。数量只受羊圈空位限制。'
  };
  function breedTip(key,star){
    var special=root.FarmBreeding&&root.FarmBreeding.byId[key];
    return special?root.FarmBreeding.abilityText(special,star||1)+'。成年后在场生效，同品种取最高星。':tips[key]||tips.normal;
  }
  function quick(){
    return list([
      ['添草加水','左边黄槽添草，右边蓝槽加水。各点一次，开局每格 2 金币。羊会自己吃喝。'],
      ['等「剪羊毛」亮起','毛长到 100% 就能剪，幼羊也行。点一下能剪所有长满的羊。'],
      ['点草地上的毛团','捡起来才会进仓库。雇工捡走的毛，要等他送回收纳棚。'],
      ['到集市出售','点「集市 → 出售羊毛」。遇到「高价收购」，可以先交 1 kg 多赚 15%，剩下的再卖。']
    ])+'<button type="button" class="welcome-start" data-action="replay-tutorial">跟着指引玩一遍</button>'+
      '<p class="guide-fine">重看指引会保留牧场进度。</p>'+note('新档从第 0 天开始，有 300 金币、3 只幼羊。先留够草水钱，再买羊或升级。')+
      go('看发育路线','route')+go('去集市','market');
  }
  function route(c){
    var next=c.levels[c.level];
    var heading=next?'升到 LV'+(c.level+1)+' 需要累计收入 ¥'+next.income+'，再付 ¥'+next.cost+'。':'小镇已建成。试试收集稀有花色，拿齐三种比赛的缎带。';
    var stages=[
      ['LV1','卖出第一批毛','先卖羊毛，再升等级。集市里的建筑图会显示还差多少收入和现金。',go('去升级','upgrade')],
      ['LV2','比赛与礼盒','羊毛赛先参赛再剪毛。想做礼盒，先在「购入羊仔」解锁并买回一只绒糖羊。',go('看比赛','cup')+go(c.workshop?'去工坊':'看羊种',c.workshop?'workshop':'buy')],
      ['LV3–5','让雇工帮忙，按订单备货','LV3 可雇第一人、接两张订单。LV4 薄荷羊加快长毛。LV5 可雇第二人、接第三张单，还能买蜜桃羊。',(c.level<3?go('去升级','upgrade'):go('雇工管理','staff'))+go('看订单','order')],
      ['LV6–7','配出第一只新品种','购买种羊牧栏，用成年的云朵羊和薄荷羊培育青叶羊。买星愿羊开启稀有订单。LV7 可雇第三人、培育二阶羊。',go('学育种','breeds')],
      ['LV8','集齐图鉴，准备退休','可买彩虹羊、培育三阶和四阶羊。分批存够 5000 万，再带羊群去旅行。',go('看退休路线','travel')]
    ];
    return note('<strong>当前 LV'+c.level+'</strong>　'+heading)+'<ol class="help-route">'+stages.map(function(s,i){
      return '<li'+(i===[0,1,2,2,2,3,3,4][c.level-1]?' aria-current="step"':'')+'><h3><span class="help-level">'+s[0]+'</span>'+s[1]+'</h3><p>'+s[2]+'</p>'+s[3]+'</li>';
    }).join('')+'</ol>';
  }
  function valley(){
    return questions([
      [icon('news-8')+'来信在哪儿看？','草场下方第一格显示当天的事件名，清晨 06:00 换信。点开可看明天的安排。<br><br>丰收日领一格草，阵雨接一格水。高价收购只收 1 kg 毛，加价 15%。迷路的小羊要先点自家羊，再点「摸摸它」，回到来信点「送它回家」。流星之夜当天配种，基础变异率翻倍。旅行商人用 1 枚印花换草和水各一格。',go('打开来信','today')],
      [icon('pal-collie')+'赶羊怎么过关？','滑动棋盘或点方向键，所有羊一起走，碰到石头、边界或其他羊才停。让羊经过红屋顶小屋就能回家。卡住时可以点「提示」或「撤销」。',go('去赶羊','trails')],
      [icon('pal-cat')+'伙伴怎么帮忙和升级？','第 1 关解锁牧羊犬，帮你捡毛。第 4 关黄小鸭补水，第 8 关灰花猫找印花，第 12 关雪兔帮幼羊长大。<br><br>在「伙伴」点「派上场」，再点「帮我一次」。全队每天共用一次机会。出勤一次或花 2 枚印花训练可得 1 经验，每 3 经验升一级，最高三级。',go('选伙伴','pals')],
      [icon('news-6')+'比赛选哪只羊？','LV2 开放，每 3 个游戏日一届。先看每只羊的预估分，点「参赛」立即结算，每届只能选一次。<br><br>羊毛大赛先喂饱、喝足，等满毛再报名。最美羊选拔前点参赛羊，选「摸摸它」。两项均需 85 分夺冠。育种大赛选高星成年羊，70 分夺冠。稀有花色加 5 分。<br><br>参赛得 1 枚印花，夺冠共得 2 枚和缎带。参赛羊会留下。',go('去比赛','cup')],
      [icon('news-9')+'印花和纪念章怎么用？','来信、比赛和灰花猫能带来印花，可用来训练伙伴或换补给。手帐记录牧场成就，获得 1、3、6 枚纪念章后可换彩旗、花环和星灯。',go('翻开手帐','album')]
    ]);
  }
  function breeds(c){
    return questions([
      ['第一次育种怎么配？','LV6 后，在「升级 → 羊群培育」买种羊牧栏。点「育种 → 选择成年羊入棚」，送入成年云朵羊和薄荷羊。确认「后代配方」选了青叶羊，再点「培育新品种」。完成后点「领回羊群」。亲羊会留下，羊圈满了也能等腾出空位再领。',(c.level<6?go('查看升级条件','upgrade'):go('找种羊牧栏','pen'))+go('去育种','breeding')],
      ['怎样提升星级和能力？','新增 24 种育种羊各有特殊能力。首次培育成功后可在商店购买。把两只已发现的同种育种羊配对，后代星级取双亲平均值向下取整再加一，最高五星。<br><br>每多一星，羊毛和肉量提高 12%，五星共提高 48%。能力成年后生效，种羊栏也算，同品种取最高星。五星能力一般为一星的 1.6 倍，背篓加成按星数增加 1 到 5 堆。',go('查看品种图鉴','atlas')],
      ['怎么收集 12 种稀有花色？','育种能得到 9 种花色，另外 3 种要去旅行。花色在开始配种时确定，出生时揭晓。平日变异率 8%，流星之夜当天 16%。连续 9 次没出，第 10 次必出。<br><br>在变异结果中，当季限定占 22%，日月羊占 3%。原品种、星级和能力保留，参赛加 5 分。商店只卖原种。',go('看奇遇图鉴','rares')]
    ])+'<div class="help-breeds">'+Object.keys(tips).map(function(key){
      var m=c.breeds[key];
      return '<article>'+icon('sheep/young-'+key+'-wool-idle')+'<div><strong>'+esc(m.name)+' · LV'+m.level+'</strong><p>'+esc(breedTip(key))+'</p></div></article>';
    }).join('')+'</div>'+go('购入羊仔','buy');
  }
  function travel(){
    var lands=root.ValleyLife.lands;
    return list([
      ['把现金存到账本','在「账本」输入正整数，点「存入退休金」。钱包会扣掉同样的金额，存入后不能取回，记得留足经营费用。',go('打开账本','ledger')],
      ['收下退休生活','退休金存满 5000 万后，在账本点「收下退休生活」。点草场上方的远景也能打开旅行地图。旅行免费，羊群、物资和存款都会跟着你。',go('打开旅行地图','map')],
      ['攒三份同种特产','到达目的地后，再点远景进入地图采集。每天所有牧场共用一次采集机会。羊圈留一个空位，就能用三份特产领养当地羊仔。']
    ])+'<div class="guide-lands">'+lands.slice(1).map(function(place,i){
      return '<div><img src="./assets/region-'+(i+1)+'.png" alt=""><strong>'+place[0]+'</strong><span>'+place[1]+' × 3 → '+place[3]+'</span></div>';
    }).join('')+'</div>'+note('当地羊仔按云朵羊成长，参赛加 5 分。想回家时，打开地图选「云朵谷」。');
  }
  function rules(c){
    return questions([
      ['剪完毛为什么还不能卖？','点草地上的毛团才会入库。雇工在路上时，等他把毛送回收纳棚。出售会卖掉库存里的全部羊毛，有订单时先交货，再卖余下的毛。',go('去集市','market')],
      ['买羊、雇工和出栏怎么选？','购入时可选单只、5 只、10 只或自定数量。整批现金或空位不足时不扣钱。基础羊圈可扩至 20 只，还能靠订单增加名额。<br><br>LV3、5、7 可分别付费雇一人，最多 3 人。满 60 日龄的羊才能「成年出栏」。勾选后可查看总价和肉量，卖活羊直接得钱，换肉后可出售或加工。配对中的亲羊要等育种完成。',go('看羊群','flock')+(c.level<3?go('查看升级条件','upgrade'):go('雇工管理','staff'))],
      ['经营收支和升级怎么算？','卖货增加现金和累计收入。升级要先达到收入门槛，再付现金。退休进度只看账本里存了多少钱。LV1 到 LV8，草水每格依次花 2、3、6、15、50、150、500、2000 金币，每格补给量也会增加。',go('查看升级条件','upgrade')],
      ['幸福度和精料有什么用？','保持草水充足能让羊更幸福，剪毛时产量更高。LV3 可在集市买精料。长绒精料让长毛速度提高 20%，成长精料让幼羊成长加快 30%。同一种精料同时只能用一份。'],
      ['礼盒怎么做？','LV2 后先解锁并买一只绒糖羊，工坊会永久开放。选羊毛或鲜肉礼盒，备足原料点「开始打包」。完成后可以交付礼盒委托，或点「出售成品」。',c.workshop?go('去工坊','workshop'):go('找绒糖羊','buy')],
      ['客户满意度怎么提高？','普通原料订单加 1 点，稀有订单加 2 点，最高 100 点。满分时产毛量提高 20%，长毛速度提高 10%，普通原料订单和礼盒委托报酬提高 5%。稀有订单概率不变。',go('查看订单','order')],
      ['稀有订单多久出现一次？','先买星愿羊，并累计完成至少 15 单。符合条件的刷新中，羊圈永久增加 2 个名额的概率为 0.6%，LV8 起奖励彩虹羊仔的概率为 3.15%。同场最多一张稀有单，领奖后至少间隔 40 单。满圈时奖励羊仔会保留。'],
      ['四季和昼夜怎么变？','每天 06:00 天亮，18:00 入夜。白天 48 秒，夜晚 12 秒。每季 30 天，春季成长、夏季长毛、秋季原料售价分别提高 6%，冬季维持正常水平。'],
      ['怎么保存进度？','游戏每 12 秒自动保存。退出前可点草场上方的「保存」，等提示成功。普通网页进度留在当前浏览器，请用原来的设备和浏览器打开同一网址。正式档和体验档分开保存。']
    ]);
  }
  function render(tab,c){
    var sections={
      quick:['四步赚到第一笔金币。',quick],
      route:['从旧木棚到牧云小镇，按等级找下一步。',route],
      valley:['点开问题看做法，也能直接去体验。',valley],
      breeds:['品种图鉴查配方，奇遇图鉴查花色。',breeds],
      travel:['存够 5000 万后，带羊群去三个新牧场。',travel],
      rules:['点开问题查看做法和条件。',rules]
    };
    var page=Object.prototype.hasOwnProperty.call(sections,tab)?sections[tab]:sections.quick;
    return {title:'玩法说明',copy:page[0],html:page[1](c)};
  }
  root.FarmHelp={render:render,breedTip:breedTip,tabs:tabs};
}(window));
