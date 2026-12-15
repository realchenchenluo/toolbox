const assert=require('node:assert/strict');
const boot=require('./farm-harness.cjs');
async function test(){
  const t=boot(),g=t.game,s=g.state,r=g.life,io=g.io;
  function act(op,n,day=s.day){return r.settle(s,io,op,n,day);}
  assert.equal(s.day,0);assert.equal(s.gold,300);
  assert.equal(r.event(s),2);
  assert.equal(act('event',2),'');
  s.wool=2;
  assert.ok(act('event',2));assert.equal(s.wool,1);
  assert.equal(s.earned,Math.round(g.woolPrice()*1.15));
  assert.equal(act('event',2),'');
  for(let block=0;block<24;block++){
    const deck=new Set();
    for(let i=0;i<6;i++){
      s.day=block*6+i;
      const e=r.event(s);deck.add(e);
      assert.equal(r.rate(s),e===4?16:8);
      if(s.day){
        s.hay=0;s.water=0;s.trails.last=s.day;s.wool=1;
        assert.equal(act('event',e,s.day-1),'');
        assert.ok(act('event',e));assert.equal(act('event',e),'');
        if(e===1||e===5)assert.equal(s.water,4);
        if(e===0||e===5)assert.equal(s.hay,4);
      }
    }
    assert.equal(deck.size,6);
  }
  s.day=150;
  assert.equal(act('enter','s1'),'');s.level=8;
  s.sheep[0].star=5;s.sheep[0].age=90;s.sheep[0].hunger=100;s.sheep[0].thirst=100;s.sheep[0].wool=100;
  for(let day of [153,156,159]){
    s.day=day;assert.ok(act('enter','s1'));assert.equal(act('enter','s2'),'');
    s.day++;assert.equal(act('enter','s2'),'');
  }
  assert.deepEqual(Array.from(s.life.medals),[1,1,1]);
  assert.ok(act('ribbon',1));
  assert.equal(act('work',0),'');
  s.trails.best=[2,3,4,4,5,6,7,7,8,9,10,12];
  assert.ok(act('pal',0));s.upgrades.worker=1;
  s.woolDrops=[{id:'d',amount:2,x:55,y:70},{id:'e',amount:3,x:52,y:66}];
  s.worker.mode='picking';s.worker.targetId='d';s.worker.until=0;
  let wool=s.wool;
  assert.ok(act('work',0));assert.equal(s.wool,wool+5);
  t.step();assert.equal(s.worker.carry,0);assert.equal(s.woolDrops.length,0);
  assert.ok(act('pal',1));s.water=0;
  assert.equal(act('work',1),'');s.day++;
  assert.ok(act('work',1));assert.ok(s.water>0);
  s.day++;act('pal',2);let stamps=s.life.stamps;
  assert.ok(act('work',2));assert.equal(s.life.stamps,stamps+1);
  for(let i=0;i<5;i++)assert.ok(act('train',2));
  assert.equal(act('train',2),'');assert.equal(r.palLevel(s,2),3);
  s.day++;act('pal',3);const age=s.sheep[1].age;
  assert.ok(act('work',3));assert.equal(s.sheep[1].age,age+1);
  assert.equal(act('travel',1),'');s.savings=50000000;g.retire();
  const gold=s.gold;
  for(let n=1;n<=3;n++){
    assert.ok(act('travel',n));
    for(let i=0;i<3;i++){
      s.day++;assert.ok(act('gather',n));assert.equal(act('gather',n),'');
      act('travel',n===3?1:3);assert.equal(act('gather',n===3?1:3),'');act('travel',n);
    }
    assert.ok(act('adopt',n));assert.equal(act('adopt',n),'');
    assert.equal(s.sheep.at(-1).variant,r.lands[n][2]);
  }
  s.life.local[2]=3;assert.equal(act('adopt',3),'');assert.equal(s.life.local[2],3);
  assert.equal(s.gold,gold);
  await g.saveState(false);let again=boot(t.saved()).game;
  assert.equal(again.state.life.land,3);assert.equal(again.state.sheep.at(-1).variant,'tide');
  assert.equal(again.state.life.cup,s.life.cup);
  assert.equal(again.state.life.seed,s.life.seed);
  const parents=['normal','mint'].map((breed,i)=>({breed,id:'p'+i,age:90,area:'breeding',star:1}));
  const old=boot({calendarVersion:1,level:8,day:8,sheep:parents,gold:99999,upgrades:{breederPen:1}});
  const a=old.game;
  assert.equal(a.state.day,8);
  for(let i=0;i<9;i++)assert.equal(r.roll(a.state,()=>.99),'');
  assert.equal(r.rate(a.state),100);
  assert.ok(a.startBreeding('p0','p1','sage'));
  let variant=a.state.breeding.active.variant;
  assert.ok(variant);assert.equal(a.state.life.misses,0);
  await a.saveState(false);let loaded=boot(old.saved());
  assert.equal(loaded.game.state.breeding.active.variant,variant);
  loaded.game.finishBreeding();await loaded.game.saveState(false);
  let end=boot(loaded.saved()).game;
  assert.ok(end.claimBredSheep());assert.equal(end.state.sheep.at(-1).variant,variant);
  assert.equal(end.state.sheep.at(-1).breed,'sage');assert.equal(end.state.sheep.at(-1).star,2);
  assert.ok(end.state.life.seen.includes(variant));
  assert.equal(end.state.sheep.length,3);
  const malformed=r.normalize({land:3,seen:['bogus','tide','tide'],xp:[-1,100],misses:11},false);
  assert.equal(malformed.land,0);assert.deepEqual(Array.from(malformed.seen),['tide']);
  assert.deepEqual(Array.from(malformed.xp),[0,6,0,0]);assert.equal(malformed.misses,9);
  console.log('PASS 144 calendar days, bounded premiums, rollover, cups, worker contention, all companions, travel, capacity, variant inheritance and migration');
}
test().catch(e=>{console.error(e);process.exitCode=1;});
