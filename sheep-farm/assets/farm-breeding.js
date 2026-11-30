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
  var byId=Object.create(null);species.forEach(function(item,index){item.tier=Math.floor(index/6)+1;byId[item.id]=item;});
  function isSpecial(id){return !!byId[id];}
  function starYield(star){return 1+Math.max(0,Math.min(4,Math.floor(Number(star)||1)-1))*.12;}
  function offspringStar(a,b){return Math.min(5,Math.max(1,Math.floor(((Number(a)||1)+(Number(b)||1))/2)+1));}
  function breedCost(item,star){return Math.ceil(item.price*(.6+(Math.max(1,star)-1)*.12)/10)*10;}
  function incubationTicks(item){return 10+item.tier*5;}
  function breederCapacity(upgrade){return Math.max(0,Math.min(3,Math.floor(Number(upgrade)||0)))*2;}
  function byOrder(){return species.slice();}
  root.FarmBreeding={species:species,byId:byId,isSpecial:isSpecial,starYield:starYield,offspringStar:offspringStar,breedCost:breedCost,incubationTicks:incubationTicks,breederCapacity:breederCapacity,byOrder:byOrder};
}(window));
