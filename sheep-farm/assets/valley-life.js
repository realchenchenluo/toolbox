/* Farm calendar, collection and events. Every action is settled against the saved farm,
   never against the visible quote or the wall clock. */
(function(root){
  'use strict';
  var mutations={
    gold:['黄金羊','#ffbd28','金绒'], celestial:['星空羊','#6157bc','星斑'],
    phantom:['幽灵羊','#88ffd6','萤光'], prism:['晶钻羊','#86dafa','晶纹'],
    blossom:['花信羊','#ff98ba','春花'], reed:['青荷羊','#4fc596','夏荷'],
    chestnut:['栗子羊','#de8034','秋栗'], frost:['雾凇羊','#d6ecff','冬霜'],
    myth:['日月羊','#bc74fa','传说'], alpine:['高山羊','#bdb176','山风'],
    glacier:['冰川羊','#6398ed','冰晶'], tide:['珊瑚羊','#ff7865','海潮']
  };
  var lands=[
    ['云朵谷','原野','',''],
    ['高山牧场','山茶','alpine','高山羊'],
    ['雪山牧场','冰花','glacier','冰川羊'],
    ['海岛牧场','贝壳','tide','珊瑚羊']
  ];
  var pals=['collie','duck','cat','rabbit'];
  var events=[
    ['丰收日','谷仓送来一格干草','收干草'],
    ['阵雨','用木桶接一格雨水','接雨水'],
    ['高价收购','织坊今天收 1 kg 羊毛','交羊毛'],
    ['迷路的小羊','摸摸自家的羊，引小羊跟着回来','送它回家'],
    ['流星之夜','今天开始育种，变异率翻倍','拾星星'],
    ['旅行商人','以一枚山谷印花换一格草和一格水','换补给']
  ];
  var contests=[
    ['羊毛大赛','蓬松度 60 · 饱腹和饮水各 20','蜜蜡黄'],
    ['最美羊选拔','饱腹和饮水各 35 · 羊毛 20 · 摸摸 10','玫瑰红'],
    ['育种大赛','每星 12 · 成年 20 · 饱腹和饮水各 10','鸢尾紫']
  ];
  var buildings=['旧木棚','红瓦羊舍','风车磨坊','双层粮仓','山谷驿站','育种暖房','山坡钟楼','牧云小镇'];
  var skins=['原色','蜂蜜','玫瑰','鸢尾'];
  function clamp(n,limit){return Math.min(limit,Math.max(0,Math.floor(Number(n)||0)));}
  function day(n){return Number.isSafeInteger(n)&&n>=0?n:-1;}
  function valid(id){return typeof id==='string'&&Object.prototype.hasOwnProperty.call(mutations,id)?id:'';}
  function normalize(old,retired){
    old=old||{};
    function array(name,length,max){return Array.from({length:length},function(_,i){return clamp(old[name]&&old[name][i],max);});}
    var state={
      seed:clamp(old.seed,2147483646)||1+Math.floor(Math.random()*2147483645),
      acted:day(old.acted), stamps:clamp(old.stamps,9999), xp:array('xp',4,6),
      helped:day(old.helped),land:retired?clamp(old.land,3):0, gathered:day(old.gathered),
      local:array('local',3,99),misses:clamp(old.misses,9),
      seen:Array.isArray(old.seen)?Object.keys(mutations).filter(function(id){return old.seen.indexOf(id)>=0;}):[],
      cup:day(old.cup),score:clamp(old.score,100),medals:array('medals',3,9999),
      ribbon:clamp(old.ribbon,3),lastWinner:String(old.lastWinner||'').slice(0,64)
    };
    if(state.ribbon&&!state.medals[state.ribbon-1])state.ribbon=0;
    return state;
  }
  function remember(s,id){if(valid(id)&&s.life.seen.indexOf(id)<0)s.life.seen.push(id);}
  function event(s){
    // Every six days contain all six invitations. Rotate the pack using the saved seed.
    var block=Math.floor(s.day/6), n=(s.life.seed+block*2654435761)>>>0;
    var deck=[0,1,2,3,4,5];
    for(var i=5;i>0;i--){
      n=(Math.imul(1664525,n)+1013904223)>>>0;
      var j=n%(i+1),tmp=deck[i];deck[i]=deck[j];deck[j]=tmp;
    }
    if(block===0){
      var first=deck.indexOf(2);deck[first]=deck[0];deck[0]=2;
    }
    return deck[s.day%6];
  }
  function rate(s){return s.life.misses>=9?100:event(s)===4?16:8;}
  function roll(s,random){
    if(s.life.misses<9&&random()*100>=rate(s)){s.life.misses+=1;return '';}
    s.life.misses=0;
    var n=random()*100;
    return n<3?'myth':n<25?['blossom','reed','chestnut','frost'][Math.floor(s.day/30)%4]:
      n<45?'gold':n<65?'celestial':n<85?'phantom':'prism';
  }
  function palLevel(s,i){return 1+Math.floor(s.life.xp[i]/3);}
  function contest(s){return Math.floor(s.day/3);}
  function score(s,sheep){
    var h=sheep.hunger,w=sheep.thirst,f=sheep.wool,pat=s.trails.last===s.day&&s.trails.greeted.indexOf(sheep.id)>=0;
    var points=[f*.6+(h+w)*.2,(h+w)*.35+f*.2+(pat?10:0),sheep.star*12+(sheep.age>=60?20:0)+(h+w)*.1];
    return clamp(Math.round(points[contest(s)%3])+(valid(sheep.variant)?5:0),100);
  }
  function medal(s){return contest(s)%3===2?70:85;}
  function ticket(s,io){
    var id=event(s),a=events[id],blocked='',used=s.life.acted===s.day;
    if(used)blocked='今天已完成';
    else if((id===0||id===5)&&s.hay>=io.hayCapacity())blocked='草槽已满';
    else if((id===1||id===5)&&s.water>=io.waterCapacity())blocked='水槽已满';
    else if(id===2&&s.wool<1)blocked='还差 '+(Math.ceil((1-s.wool)*100)/100).toFixed(2)+' kg 羊毛';
    else if(id===3&&s.trails.last!==s.day)blocked='先去草场摸一只羊';
    else if(id===5&&s.life.stamps<1)blocked='还需 1 枚印花';
    return {id:id,used:used,title:a[0],label:blocked||a[2],blocked:blocked,
      detail:a[1]+(id===2?' · ¥'+Math.round(io.woolPrice()*1.15):id===5?'':' · 得 1 枚印花')};
  }
  function helper(s,io,i){
    if(s.trails.pal!==pals[i])return '先派到草场';
    if(s.life.helped===s.day)return '今日已出勤';
    if(i===0&&!s.woolDrops.length)return '暂无落地羊毛';
    if(i===1&&s.water>=io.waterCapacity())return '水槽已满';
    if(i===3&&!s.sheep.some(function(a){return a.age<60;}))return '没有幼羊';
    return '';
  }
  function skill(s,i){
    var rank=palLevel(s,i);
    return ['拾取最多 '+(rank+1)+' 堆羊毛','补 '+(rank*5+5)+'% 水槽','找到 '+rank+' 枚印花','采草药，幼羊成长 +'+rank+' 日龄'][i];
  }
  function settle(s,io,op,n,when){
    if(when!==s.day)return '';
    var log=s.life,msg='',i;
    function award(num){log.stamps=Math.min(9999,log.stamps+num);}
    function supply(type,pct){
      var cap=type==='hay'?io.hayCapacity():io.waterCapacity();
      s[type]=Math.min(cap,s[type]+cap*pct/100);
      io.advanceTutorial(0,type);
    }
    if(op==='event'){
      var t=ticket(s,io);
      if(t.id!==n||t.blocked)return '';
      log.acted=s.day;
      if(n===0||n===5)supply('hay',10);
      if(n===1||n===5)supply('water',10);
      if(n===2){
        s.wool-=1;var cash=Math.round(io.woolPrice()*1.15);io.bookIncome(cash);io.advanceTutorial(3);msg='收入 ¥'+cash+'，';
      }
      if(n===5){log.stamps--;return '收到干草和清水各一格';}
      award(1);return msg+'山谷印花 +1';
    }
    if(op==='pal'&&pals[n]&&s.trails.best.length>=root.FarmTrails.friends[n].need){
      s.trails.pal=s.trails.pal===pals[n]?'':pals[n];
      return s.trails.pal?'伙伴来到草场':'伙伴回窝休息';
    }
    if(op==='work'&&pals[n]&&!helper(s,io,n)){
      var rank=palLevel(s,n);log.helped=s.day;
      if(n===0){
        var picked=s.woolDrops.splice(0,rank+1);
        picked.forEach(function(d){s.wool+=d.amount;});
        io.advanceTutorial(2);msg='羊毛入库 '+picked.length+' 堆';
      }
      if(n===1){supply('water',rank*5+5);msg='水槽补好了';}
      if(n===2){award(rank);msg='收集印花 +'+rank;}
      if(n===3){s.sheep.forEach(function(a){if(a.age<60)a.age=Math.min(60,a.age+rank);});msg='幼羊成长 +'+rank+' 日龄';}
      log.xp[n]=Math.min(6,log.xp[n]+1);
      return msg+(palLevel(s,n)>rank?' · 伙伴升级了！':'');
    }
    if(op==='train'&&pals[n]&&s.trails.best.length>=root.FarmTrails.friends[n].need&&log.stamps>=2&&log.xp[n]<6){
      log.stamps-=2;log.xp[n]++;return '训练完成 · 经验 +1';
    }
    if(op==='enter'&&s.level>=2&&log.cup!==contest(s)){
      var sheep=s.sheep.find(function(a){return a.id===n;});
      if(!sheep)return '';
      log.cup=contest(s);log.lastWinner=sheep.id;log.score=score(s,sheep);
      if(log.score>=medal(s)){
        i=log.cup%3;log.medals[i]=Math.min(9999,log.medals[i]+1);log.ribbon=i+1;
        award(2);return '夺冠！获得'+contests[i][2]+'缎带和 2 枚印花';
      }
      award(1);return '参赛纪念 · 印花 +1';
    }
    if(op==='ribbon'&&(n===0||log.medals[n-1]>0)){log.ribbon=n;return '缎带已更换';}
    if(!s.retired||!s.retirementClaimed)return '';
    if(op==='travel'&&lands[n]){log.land=n;return '抵达'+lands[n][0];}
    i=log.land-1;
    if(i<0||n!==log.land)return '';
    if(op==='gather'&&log.gathered!==s.day&&log.local[i]<99){
      log.gathered=s.day;log.local[i]++;return lands[n][1]+' +1';
    }
    if(op==='adopt'&&log.local[i]>=3&&io.free()>0){
      log.local[i]-=3;io.adopt(lands[n][2]);remember(s,lands[n][2]);return lands[n][3]+'来到草场';
    }
    return '';
  }
  root.ValleyLife={normalize:normalize,valid:valid,mutations:mutations,remember:remember,
    lands:lands,pals:pals,events:events,contests:contests,buildings:buildings,skins:skins,
    event:event,rate:rate,roll:roll,palLevel:palLevel,score:score,medal:medal,contest:contest,
    ticket:ticket,helper:helper,skill:skill,settle:settle};
})(window);
