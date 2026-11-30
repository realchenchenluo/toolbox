(function(root){
  'use strict';
  var species=[
    {id:'sage',name:'青叶羊',parents:['normal','mint'],color:'#86b782',wool:1.32,meat:1.16,price:6200},
    {id:'honey',name:'蜜糖羊',parents:['normal','gift'],color:'#e5b75f',wool:1.28,meat:1.22,price:6400},
    {id:'moon',name:'月光羊',parents:['normal','wish'],color:'#c2c8e6',wool:1.4,meat:1.14,price:6800},
    {id:'ember',name:'赤焰羊',parents:['normal','rainbow'],color:'#e88969',wool:1.24,meat:1.32,price:7200},
    {id:'clover',name:'四叶羊',parents:['mint','peach'],color:'#9cce83',wool:1.3,meat:1.2,price:6500},
    {id:'berry',name:'莓果羊',parents:['gift','peach'],color:'#c97791',wool:1.36,meat:1.23,price:6900},
    {id:'aurora',name:'极光羊',parents:['sage','moon'],color:'#68c5bc',wool:1.48,meat:1.24,price:15000},
    {id:'sunshine',name:'暖阳羊',parents:['honey','ember'],color:'#f0ce5d',wool:1.4,meat:1.42,price:15800},
    {id:'lavender',name:'薰衣草羊',parents:['clover','berry'],color:'#aa8bc7',wool:1.52,meat:1.26,price:16500},
    {id:'stardust',name:'星尘羊',parents:['sage','honey'],color:'#d3a8dc',wool:1.55,meat:1.3,price:17200},
    {id:'snow',name:'雪绒羊',parents:['moon','clover'],color:'#b5d8e4',wool:1.6,meat:1.27,price:17800},
    {id:'maple',name:'枫叶羊',parents:['ember','berry'],color:'#df8a55',wool:1.47,meat:1.5,price:18500},
    {id:'galaxy',name:'银河羊',parents:['aurora','stardust'],color:'#737cc5',wool:1.78,meat:1.46,price:34000},
    {id:'candy',name:'糖霜羊',parents:['sunshine','lavender'],color:'#e88db5',wool:1.72,meat:1.54,price:35500},
    {id:'jade',name:'翡翠羊',parents:['snow','maple'],color:'#4fa88b',wool:1.64,meat:1.72,price:37000},
    {id:'phoenix',name:'凤凰羊',parents:['ember','aurora'],color:'#d86c58',wool:1.58,meat:1.86,price:39000},
    {id:'cloud',name:'云海羊',parents:['snow','stardust'],color:'#9cbed8',wool:1.88,meat:1.53,price:40500},
    {id:'nebula',name:'星云羊',parents:['maple','lavender'],color:'#aa76b7',wool:1.92,meat:1.58,price:42000},
    {id:'dream',name:'幻梦羊',parents:['galaxy','candy'],color:'#d789ce',wool:2.12,meat:1.72,price:76000},
    {id:'crystal',name:'水晶羊',parents:['jade','nebula'],color:'#63b9c6',wool:2.08,meat:1.86,price:79000},
    {id:'golden-sun',name:'金辉羊',parents:['phoenix','galaxy'],color:'#e8bb47',wool:1.96,meat:2.12,price:82000},
    {id:'flower',name:'繁花羊',parents:['cloud','dream'],color:'#e3989d',wool:2.28,meat:1.8,price:85000},
    {id:'meteor',name:'流星羊',parents:['crystal','phoenix'],color:'#8793d7',wool:2.18,meat:2.06,price:89000},
    {id:'universe',name:'万象羊',parents:['flower','meteor'],color:'#64a99f',wool:2.45,meat:2.22,price:96000}
  ];
  var talents=[
    ['hunger',.08,'节粮','全场饱腹消耗减少 8%'],
    ['hayRefill',.10,'草料管家','每次添草多补充 10%'],
    ['nightWool',.12,'月下长绒','夜晚全场长毛加快 12%'],
    ['packing',.34,'炉火助手','礼盒加工速度提高 34%'],
    ['grazing',2,'寻草','全场闲逛啃草额外恢复 2 点饱腹'],
    ['woolSale',.03,'织物鉴赏','散装羊毛售价提高 3%'],
    ['breedSpeed',.08,'育种共鸣','新启动的培育时间缩短约 8%'],
    ['dayGrowth',.08,'向阳生长','白天全场成长加快 8%'],
    ['restCare',.3,'安神','每只羊开始休息时额外恢复 0.3 幸福度'],
    ['woolFeedDuration',.15,'长绒调配','新购买的长绒精料持续时间增加 15%'],
    ['thirst',.10,'耐渴','全场口渴消耗减少 10%'],
    ['meatSale',.03,'鲜肉鉴赏','散装羊肉售价提高 3%'],
    ['order',.03,'熟客牵线','普通原料订单报酬提高 3%'],
    ['boxSavings',.04,'巧手包装','每份礼盒少消耗 4% 原料'],
    ['waterRefill',.10,'引泉','每次加水多补充 10%'],
    ['growthFeedDuration',.15,'成长调配','新购买的成长精料持续时间增加 15%'],
    ['workerSpeed',.10,'顺风搬运','雇工行走速度提高 10%'],
    ['pickupRange',8,'寻绒','雇工顺手拾取范围扩大 8 像素'],
    ['pureDiscount',.08,'纯系传承','同品种提星的培育费降低 8%'],
    ['storage',.08,'补给扩容','干草槽与水槽容量增加 8%'],
    ['dayWool',.08,'日光长绒','白天全场长毛加快 8%'],
    ['care',.15,'花香陪伴','每 4 秒额外恢复 0.15 幸福度'],
    ['workerCarry',1,'轻巧背篓','雇工每趟多搬 1 堆羊毛'],
    ['season',.03,'四季祝福','当前春夏秋季节加成由 6% 提高至 9%']
  ];
  var byId=Object.create(null);species.forEach(function(item,index){item.tier=Math.floor(index/6)+1;item.ability={key:talents[index][0],value:talents[index][1],name:talents[index][2],text:talents[index][3]};byId[item.id]=item;});
  function abilityScale(star){return 1+(Math.max(1,Math.min(5,Math.floor(Number(star)||1)))-1)*.15;}
  function abilityValue(item,star){return item.ability.key==='workerCarry'?Math.max(1,Math.min(5,Math.floor(Number(star)||1))):Number((item.ability.value*abilityScale(star)).toFixed(4));}
  function abilityText(item,star){
    var value=abilityValue(item,star),format=function(n){return String(Number(n.toFixed(2)));};
    if(item.ability.key==='season')return '春夏秋对应季节加成由 6% 提高至 '+format((.06+value)*100)+'%';
    if(item.ability.text.indexOf('%')>=0)return item.ability.text.replace(/[\d.]+%/,format(value*100)+'%');
    return item.ability.text.replace(/[\d.]+(?= (?:点|幸福|像素|堆))/,format(value));
  }
  function effects(flock){
    var result={active:[],stars:{}};talents.forEach(function(t){result[t[0]]=0;});
    var present=Object.create(null);(flock||[]).forEach(function(s){if(s.age>=60&&byId[s.breed])present[s.breed]=Math.max(present[s.breed]||0,Math.max(1,Math.min(5,Math.floor(Number(s.star)||1))));});
    species.forEach(function(s){if(present[s.id]){result[s.ability.key]=abilityValue(s,present[s.id]);result.active.push(s.id);result.stars[s.id]=present[s.id];}});
    return result;
  }
  function isSpecial(id){return !!byId[id];}
  function starYield(star){return 1+Math.max(0,Math.min(4,Math.floor(Number(star)||1)-1))*.12;}
  function offspringStar(a,b){return Math.min(5,Math.max(1,Math.floor(((Number(a)||1)+(Number(b)||1))/2)+1));}
  function breedCost(item,star){return Math.ceil(item.price*(.6+(Math.max(1,star)-1)*.12)/10)*10;}
  function incubationTicks(item){return 10+item.tier*5;}
  function breederCapacity(upgrade){return Math.max(0,Math.min(3,Math.floor(Number(upgrade)||0)))*2;}
  function byOrder(){return species.slice();}
  root.FarmBreeding={species:species,byId:byId,isSpecial:isSpecial,starYield:starYield,offspringStar:offspringStar,breedCost:breedCost,incubationTicks:incubationTicks,breederCapacity:breederCapacity,byOrder:byOrder,effects:effects,abilityScale:abilityScale,abilityValue:abilityValue,abilityText:abilityText};
}(window));
