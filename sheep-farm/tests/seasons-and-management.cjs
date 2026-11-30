const assert=require('node:assert/strict');
const boot=require('./farm-harness.cjs');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets/farm-breeding.js'),'utf8'),context);const rules=context.window.FarmBreeding;
async function run(){
  for(const breed of rules.species){
    let previous=0;
    for(let star=1;star<=5;star++){
      const effect=rules.effects([{breed:breed.id,star:1,age:60},{breed:breed.id,star,age:80},{breed:breed.id,star:5,age:1}]);
      assert.ok(effect[breed.ability.key]>previous,breed.id+' ability must improve each star');previous=effect[breed.ability.key];assert.equal(effect.stars[breed.id],star);
      assert.equal(effect[breed.ability.key],rules.abilityValue(breed,star));
      assert.ok(rules.abilityText(breed,star).includes(String(Number((breed.ability.key==='season'?(.06+previous)*100:breed.ability.text.includes('%')?previous*100:previous).toFixed(2)))));
    }
  }
  // Bulk purchase is all or nothing and cannot bypass unlock, quantity, wallet or capacity checks.
  const bulk=boot(),g=bulk.game,s=g.state;s.level=8;s.gold=10000;s.upgrades.capacity=7;
  assert.equal(g.buySheep('normal',5),true);assert.equal(s.gold,9200);assert.equal(s.sheep.length,8);assert.equal(new Set(s.sheep.map(x=>x.id)).size,8);
  const snapshot=JSON.stringify(s);
  for(const quantity of [0,-1,1.5,NaN,Infinity,10000,13])assert.equal(g.buySheep('normal',quantity),false);
  assert.equal(g.buySheep('rainbow',1),false);assert.equal(JSON.stringify(s),snapshot);
  s.gold=100;assert.equal(g.buySheep('normal',2),false);assert.equal(s.gold,100);
  s.gold=10000;assert.equal(g.buySheep('normal',12),true);assert.equal(s.sheep.length,20);assert.equal(g.buySheep('normal',1),false);
  // Existing single-worker saves retain their carried wool; the two new workers have their own inventories.
  const old=boot({calendarVersion:1,progressionVersion:1,level:8,gold:22000,savings:12345678,retirementClaimed:true,upgrades:{worker:1},worker:{x:30,y:40,mode:'carrying',carry:7.5,count:3},sheep:[]});
  assert.equal(old.game.state.worker.carry,7.5);assert.equal(old.game.state.savings,12345678);assert.equal(old.game.state.retirementClaimed,false);assert.equal(old.game.state.retired,false);
  assert.equal(old.game.workerTeam().length,1);old.game.upgrade('worker');old.game.upgrade('worker');assert.equal(old.game.state.gold,22000-1600-5200);assert.equal(old.game.workerTeam().length,3);old.game.upgrade('worker');assert.equal(old.game.workerTeam().length,3);
  const gated=boot().game;gated.state.level=3;gated.state.gold=10000;gated.upgrade('worker');gated.upgrade('worker');assert.equal(gated.state.upgrades.worker,1);gated.state.level=5;gated.upgrade('worker');gated.upgrade('worker');assert.equal(gated.state.upgrades.worker,2);
  const team=boot(),tg=team.game,ts=tg.state;ts.sheep=[];ts.upgrades.worker=3;ts.wool=0;
  ts.woolDrops=Array.from({length:30},(_,i)=>({id:'team-'+i,x:15+(i%6)*14,y:22+Math.floor(i/6)*12,amount:.75+i*.1}));
  const total=ts.woolDrops.reduce((a,d)=>a+d.amount,0);let savedCarry=false;
  for(let i=0;i<1200&&ts.wool<total-1e-8;i++){
    team.step();const workers=tg.workerTeam(),sum=ts.wool+workers.reduce((a,w)=>a+w.carry,0)+ts.woolDrops.reduce((a,d)=>a+d.amount,0);assert.ok(Math.abs(sum-total)<1e-8,'three workers conserve every wool drop');
    const targets=workers.filter(w=>w.targetId).map(w=>w.targetId);assert.equal(new Set(targets).size,targets.length,'workers reserve different targets');
    if(!savedCarry&&workers.filter(w=>w.carry>0).length===3){await tg.saveState(false);const back=boot(team.saved()).game;assert.equal(back.workerTeam().length,3);assert.ok(Math.abs(back.workerTeam().reduce((a,w)=>a+w.carry,0)-workers.reduce((a,w)=>a+w.carry,0))<1e-8);savedCarry=true;}
  }
  assert.ok(savedCarry);assert.ok(Math.abs(ts.wool-total)<1e-8);assert.equal(ts.woolDrops.length,0);
  // Shortcut uses the existing transfer guards and preselects parents; full pen and juvenile remain safe.
  const pen=boot().game;pen.state.level=6;pen.state.upgrades.breederPen=1;pen.state.sheep[0].age=80;pen.state.sheep[1].age=70;pen.state.sheep[1].breed='mint';
  pen.openBreederTransfer();assert.equal(pen.moveSheepArea('s1'),true);assert.equal(pen.moveSheepArea('s2'),true);assert.equal(pen.moveSheepArea('s3'),false);assert.equal(pen.state.sheep.filter(x=>x.area==='breeding').length,2);
  // Satisfaction caps are stronger without granting money on load or changing rare probabilities.
  s.contracts.satisfaction=100;assert.equal(g.customerBonuses().yield,1.2);assert.equal(g.customerBonuses().growth,1.1);assert.equal(g.customerBonuses().order,1.05);
  for(const [day,season]of [[0,'春'],[30,'夏'],[60,'秋'],[90,'冬'],[120,'春']]){s.day=day;assert.equal(g.seasonInfo().name,season);}
  s.savings=49999999;g.retire();assert.equal(s.retirementClaimed,false);s.gold=1;g.depositSavings(1);g.retire();assert.equal(s.retirementClaimed,true);assert.equal(s.gold,0);assert.equal(s.savings,50000000);
  console.log('PASS: 24 increasing star abilities, highest-star selection, atomic batch purchases, 3 paid/gated workers, preserved transit inventory, wool conservation, breeding shortcut, strengthened capped loyalty, seasons and 50-million retirement.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
