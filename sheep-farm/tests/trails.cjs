const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const boot=require('./farm-harness.cjs');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../assets/trails.js'),'utf8'),ctx);
const engine=ctx.window.FarmTrails;

async function verify(){
  const save=engine.normalize(), earned=[];
  assert.equal(engine.complete(save,5,6),null);
  assert.equal(save.best.length,0);
  for(const [index,board] of engine.levels.entries()){
    let flock=board.sheep;
    const path=engine.solve(board,flock);
    assert.equal(path.length,board.par);
    for(const dir of path){
      flock=engine.move(board,flock,dir);
      const visible=flock.filter(v=>v>=0);
      assert.equal(visible.length,new Set(visible).size);
      assert.ok(visible.every(n=>n<25&&n!==board.home&&!board.rocks.includes(n)));
    }
    assert.ok(engine.home(flock));
    const friend=engine.complete(save,index,path.length);
    if(friend)earned.push(friend.id);
    assert.equal(engine.complete(save,index,path.length+2),null);
    assert.equal(save.best[index],board.par);
    assert.equal(engine.stars(board,save.best[index]),3);
    assert.equal(engine.stars(board,board.par+1),2);
    assert.equal(engine.stars(board,board.par+3),1);
  }
  assert.deepEqual(earned,['collie','duck','cat','rabbit']);
  assert.equal(engine.normalize({best:[2,0,5],pal:'rabbit'}).pal,'');
  assert.equal(engine.normalize({best:[2,0,5]}).best.length,1);
  const farm=boot({sheep:[{id:'abc',breed:'rainbow',age:70,wool:46}],gold:24000,savings:13000,level:8,day:7,calendarVersion:1,upgrades:{worker:2}});
  const g=farm.game;
  assert.equal(g.state.trails.best.length,0);
  g.state.trails=save;
  await g.saveState(false);
  const restored=boot(farm.saved()).game.state;
  assert.equal(restored.gold,24000);assert.equal(restored.savings,13000);
  assert.equal(restored.upgrades.worker,2);assert.equal(restored.sheep[0].breed,'rainbow');
  assert.equal(restored.trails.pal,'rabbit');assert.equal(restored.trails.best.length,12);
  const accounts={};
  const first=boot(null,600,400,'alpha',accounts).game;
  await first.hydratePlatformState();first.state.trails=save;await first.saveState(false);
  const second=boot(null,600,400,'beta',accounts).game;
  await second.hydratePlatformState();assert.equal(second.state.trails.best.length,0);
  const again=boot(null,600,400,'alpha',accounts).game;
  await again.hydratePlatformState();assert.equal(again.state.trails.best.length,12);
  console.log('PASS 12 optimal routes, four unlocks, replay, legacy economics and separate accounts');
}
verify().catch(e=>{console.error(e);process.exitCode=1;});
