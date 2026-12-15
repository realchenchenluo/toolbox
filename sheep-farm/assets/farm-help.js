(function(root){
  'use strict';
  function esc(value){return String(value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function go(label,target){return '<button type="button" class="help-go" data-help-go="'+target+'">'+label+' ↗</button>';}
  var tips={normal:'前期主力。幼羊也能剪毛。',gift:'买入一只就永久开启礼盒工坊。',mint:'在场有长毛光环，3 只达到 +60%。',peach:'成长光环适合搭配幼羊，3 只达到 +60%。',wish:'买入一只，永久开启稀有订单资格。',rainbow:'长大慢、产毛多；LV8 开放，品种数量不限。'};
  function breedTip(key,star){var special=root.FarmBreeding&&root.FarmBreeding.byId[key];return special?root.FarmBreeding.abilityText(special,star||1)+'。成年后在场生效，同品种取最高星。':tips[key]||tips.normal;}
  function render(tab,c){
    var html='',copy='',title='玩法说明';
    if(tab==='quick'){
      copy='四步赚到第一笔金币。羊会自己走动和吃喝。';
      var steps=[['添草加水','点左边草槽、右边水槽，各补一次。'],['剪羊毛','羊毛满 100% 后，点「剪羊毛」。幼羊也能剪。'],['捡起毛团','点草地上的羊毛，捡起才进入仓库。'],['到集市出售','点「集市 → 出售羊毛」，金币就进钱包。']];
      html='<ol class="help-quick">'+steps.map(function(s,i){return '<li><b>'+(i+1)+'</b><div><h3>'+s[0]+'</h3><p>'+s[1]+'</p></div></li>';}).join('')+'</ol><p class="help-start-note">新档：第 0 天、300 金币、3 只幼羊。先留补给钱，再升级和买羊。</p><button type="button" class="welcome-start" data-action="replay-tutorial">跟着指引玩一遍</button>';
      html+='<p class="help-start-note">等羊毛长满时可以去赶羊。滑动棋盘或点箭头，让羊群回到红屋顶小屋。第 1、4、8、12 关各有一位伙伴。点草场上的羊可以摸摸它，每个游戏日记一次陪伴。手帐集齐 1、3、6 枚纪念章能换彩旗、花环和星灯。</p>';
    }else if(tab==='route'){
      copy='先稳住收入，再添帮手，最后育种和攒退休金。';
      var stages=[['LV1–2','剪毛赚钱','先卖羊毛，再升等级。绒糖羊可开启礼盒工坊。','market','去集市'],['LV3–5','雇工与搭配','雇工帮你拾毛；薄荷羊加快长毛，蜜桃羊帮助幼羊成长。','upgrade','去升级'],['LV6–8','培育新品种','建种羊牧栏，选两只成年羊，按图鉴配方培育。发现后才能购买。','breeding','去育种'],['经营稳定后','攒够退休金','在账本输入金额存钱，现金会等额减少。存够 5000 万即可退休。','ledger','去账本']];
      html='<ol class="help-route">'+stages.map(function(s){return '<li><span class="help-level">'+s[0]+'</span><h3>'+s[1]+'</h3><p>'+s[2]+'</p>'+go(s[4],s[3])+'</li>';}).join('')+'</ol>';
    }else if(tab==='breeds'){
      copy='基础特殊羊先解锁再购买。育种羊首次必须亲自培育。';
      html='<div class="help-breeds">'+Object.keys(tips).map(function(key){var m=c.breeds[key];return '<article><img src="./assets/sheep/young-'+key+'-wool-idle.png" width="56" height="56" alt=""><div><strong>'+m.name+' · LV'+m.level+'</strong><p>'+esc(breedTip(key))+'</p></div></article>';}).join('')+'</div><p class="help-start-note">新增 24 种育种羊各有特殊能力。成年后生效，在种羊栏也有效；同品种取最高星，五星能力为一星的1.6倍，背篓额外容量按星数增加。五星最高增加 48% 羊毛和肉量。</p>'+go('查看育种图鉴','breeding');
    }else{
      copy='遇到问题，展开对应一条就好。';
      var faq=[['为什么剪完毛还不能卖？','剪下来的毛在草地上，要点毛团拾取。雇工搬回收纳棚后也会入库。'],['怎么育种？','LV6 后先建种羊牧栏。点「育种 → 选择成年羊入棚」，送入两只后直接选配方。等待完成后领取，亲羊会保留。'],['新品种、星级有什么用？','新羊成年后有各自能力，图鉴可查。培育成功后商店开放购买；两只同品种成年羊可继续提星，每星多 12% 产量，最高五星 +48%；特殊能力也随星级提高，同品种只取最高星。'],['为什么有羊不能卖？','60 日龄才能出栏。正在育种的亲羊会锁定，等培育完成再操作。'],['经营收支和退休金怎么算？','售卖收入先进入现金。升级看累计收入，存退休金则会扣掉同额现金。补给每格随等级为 2/3/6/15/50/150/500/2000 金币，容量也会扩大。'],['稀有订单概率是多少？','先购入星愿羊并完成至少 15 单。满足条件的刷新中，羊圈 +2 为 0.6%；LV8 彩虹羊仔为 3.15%。同场最多一张稀有单，领奖后至少隔 40 单；满圈羊仔会保留。'],['进度怎么保存？','每 12 秒自动保存，也可点草场标题旁的「保存」。退出前留意保存成功提示。'],['雇工、批量购买怎么用？','LV3/5/7各能付费雇一人，最多3人独立拾毛。购羊页可选单只、5只、10只或自定数量；钱或空位不足时整批不扣费。'],['客户满意度有什么用？','普通单+1，稀有单+2，最高100。产毛最多+20%、长毛+10%、普通原料订单和礼盒委托报酬+5%，不提高稀有奖励概率。'],['白天、季节有什么区别？','白天 48 秒，夜晚 12 秒。每季 30 天：春季成长、夏季长毛、秋季售价各 +6%，冬季正常经营。']];
      faq.unshift(
        ['山谷来信和印花怎么用？','草场下第一格是当天的事件。每天清晨换一封信。比赛和来信能获得印花，用来训练伙伴或找旅行商人换补给。'],
        ['比赛要准备什么？','LV2 后每 3 个游戏日一届。羊毛赛先别剪毛，选美赛记得摸摸羊，育种赛选高星成年羊。报名立即计分，每届一次。'],
        ['怎么获得变异羊？','LV6 开始配种时抽取花色，平日 8%，流星日 16%，连续 9 次没出则下次必出。变异羊沿用原种能力，参赛加 5 分。'],
        ['退休后去哪儿？','存入 5000 万并在账本领取退休生活。点草场远景前往高山、雪山或海岛，每天任选一地采集，集齐 3 份同种特产领养当地羊仔。']
      );
      html='<div class="help-faq">'+faq.map(function(q){return '<details><summary>'+q[0]+'</summary><p>'+q[1]+'</p></details>';}).join('')+'</div>';
    }
    return {title:title,copy:copy,html:html};
  }
  root.FarmHelp={render:render,breedTip:breedTip};
}(window));
