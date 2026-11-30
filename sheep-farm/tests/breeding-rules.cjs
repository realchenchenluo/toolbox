const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const boot = require('./farm-harness.cjs');

const context = vm.createContext({ window: {} });
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname, '../assets/farm-breeding.js'), 'utf8'), context);
const rules = context.window.FarmBreeding;
assert.equal(rules.species.length, 24);
assert.deepEqual(Array.from(rules.species,item => item.tier), Array.from({ length: 24 }, (_, i) => Math.floor(i / 6) + 1));
const basic = new Set(['normal', 'gift', 'mint', 'peach', 'wish', 'rainbow']);
const seen = new Set(basic);
for (const species of rules.species) {
  assert.ok(species.parents.every(parent => seen.has(parent)), `${species.id} must follow an already available recipe`);
  seen.add(species.id);
  assert.ok(species.price > 0 && species.wool > 1 && species.meat > 1);
  assert.match(species.color, /^#[0-9a-f]{6}$/i);
}
assert.deepEqual([0, 1, 2, 3].map(rules.breederCapacity), [0, 2, 4, 6]);
assert.deepEqual([1, 2, 3, 4, 5].map(n=>Number(rules.starYield(n).toFixed(2))), [1, 1.12, 1.24, 1.36, 1.48]);
assert.equal(rules.offspringStar(1, 1), 2);
assert.equal(rules.offspringStar(4, 5), 5);

assert.equal(new Set(Array.from(rules.species,s=>s.ability.key)).size,24,'every species has a distinct gameplay ability');
for(const species of rules.species){
  assert.ok(species.ability.text.length>5);
  assert.equal(rules.effects([{breed:species.id,age:59}])[species.ability.key],0,'juveniles do not activate talents');
  const effect=rules.effects([{breed:species.id,age:60},{breed:species.id,age:90}]);
  assert.equal(effect[species.ability.key],species.ability.value,'duplicate adults do not stack');
  assert.equal(effect.active.length,1);
}
async function integration() {
// Talent changes use the same price, input and storage paths as the actual game.
{
 const talents=boot({calendarVersion:1,level:8,gold:500000,workshopUnlocked:true,
  sheep:rules.species.map((b,i)=>({id:'talent-'+i,breed:b.id,age:60,hunger:90,thirst:90,wool:0}))});
 const g=talents.game,s=g.state;
 assert.equal(g.abilities().active.length,24);
 assert.equal(g.recipeInput('wool'),1.92);assert.equal(g.recipeInput('meat'),2.4);
 s.wool=1.92;g.startConveyor('wool');assert.equal(s.wool,0);assert.equal(s.conveyor.wool.running,true);
 g.advanceConveyor('wool');g.advanceConveyor('wool');g.advanceConveyor('wool');assert.equal(s.boxes.wool,1);
 assert.equal(g.workerCapacity(0),5);
 const cap=g.hayCapacity();s.hay=0;const wallet=s.gold;g.refillSupply('hay');
 assert.ok(Math.abs(s.hay-cap/10*1.1)<1e-9);assert.equal(wallet-s.gold,2000);
 g.buySpecialFeed('wool');g.buySpecialFeed('growth');assert.equal(s.feeds.wool,35);assert.equal(s.feeds.growth,52);
 await g.saveState(false);const again=boot(talents.saved()).game;assert.equal(again.state.feeds.growth,52);
 const dream=g.state.sheep.find(x=>x.breed==='dream'),other={breed:'dream',star:1};
 assert.ok(g.breedingFee(rules.byId.dream,dream,other)<rules.breedCost(rules.byId.dream,rules.offspringStar(dream.star,1)));
 s.sheep=[];assert.equal(g.abilities().active.length,0);assert.equal(g.recipeInput('wool'),2);
}

  const saved = {
    level: 6,
    gold: 20000,
    earned: 40000,
    breeds: { normal: true, mint: true },
    upgrades: { breederPen: 1 },
    sheep: [
      { id: 'parent-normal', breed: 'normal', age: 90, star: 1, area: 'breeding', wool: 20, hunger: 85, thirst: 80 },
      { id: 'parent-mint', breed: 'mint', age: 70, star: 1, area: 'breeding', wool: 25, hunger: 85, thirst: 80 }
    ]
  };
  const t = boot(saved), game = t.game, state = game.state;
  assert.equal(state.day, 0);
  assert.equal(game.breederCapacity(), 2);
  assert.equal(game.capacity() + game.breederCapacity(), 8);
  assert.equal(game.unlockBreed('sage'), false, 'special breeds cannot be unlocked by paying directly');
  const before = state.gold;
  assert.equal(game.startBreeding('parent-normal', 'parent-mint', 'honey'), false, 'wrong recipe must not charge');
  assert.equal(state.gold, before);
  assert.equal(game.startBreeding('parent-normal', 'parent-mint', 'sage'), true);
  assert.equal(state.gold, before - rules.breedCost(rules.byId.sage, 2));
  await game.saveState(false);
  const restored = boot(t.saved()).game;
  assert.equal(restored.state.breeding.active.breed, 'sage');
  assert.deepEqual(Array.from(restored.state.breeding.active.parents), ['parent-normal', 'parent-mint']);
  for (let i = 0; i < rules.incubationTicks(rules.byId.sage); i += 1) restored.tick();
  assert.equal(restored.state.breeding.active, null);
  assert.equal(restored.state.breeding.pending.breed, 'sage');
  assert.equal(restored.state.breeds.sage, true);
  assert.equal(restored.state.breedStars.sage, 2);
  assert.equal(restored.state.sheep.length, 2, 'parents remain in the flock until the reward is claimed');
  assert.equal(restored.buySheep('sage'), true, 'a discovered breed becomes available in the nursery');
  assert.equal(restored.state.sheep[2].star, 2);
  assert.equal(restored.claimBredSheep(), true);
  assert.equal(restored.state.sheep[3].star, 2);
  assert.ok(restored.meatYield(restored.state.sheep[3]) > restored.meatYield({ breed: 'normal', age: 0, star: 1 }));
  const season = restored.seasonInfo();
  restored.state.day = 60;
  assert.equal(restored.seasonInfo().name, '秋');
  assert.equal(restored.woolPrice(), 59, 'seasonal price effects stay small and predictable');
  assert.ok(season.wool >= 1);
  // Every recipe is reachable, pays once, retains parents and yields a finite bounded bonus.
  for(const species of rules.species){
    const test=boot({calendarVersion:1,level:8,gold:500000,earned:500000,day:90,upgrades:{breederPen:1},sheep:species.parents.map((breed,i)=>({id:'recipe-'+i,breed,area:'breeding',star:Math.min(4,species.tier),age:60,hunger:90,thirst:90}))});
    const g=test.game,cash=g.state.gold;
    assert.equal(g.startBreeding('recipe-0','recipe-1',species.id),true,species.id);
    const active=JSON.parse(JSON.stringify(g.state.breeding.active));
    assert.equal(g.startBreeding('recipe-0','recipe-1',species.id),false);
    assert.equal(g.moveSheepArea('recipe-0'),false);
    assert.equal(g.sellLiveSheep('recipe-0'),false);
    assert.equal(g.state.gold,cash-rules.breedCost(species,active.star));
    for(let i=0;i<active.total;i++)g.tick();
    assert.equal(g.claimBredSheep(),true);const child=g.state.sheep.at(-1);
    assert.equal(child.age,0);assert.equal(child.breed,species.id);assert.ok(child.star>=2&&child.star<=5);
    assert.ok(species.wool*rules.starYield(child.star)<4,'new stars cannot exceed rainbow wool output');
    assert.equal(g.sellLiveSheep(child.id),false,'newborn cannot be cashed out');
    child.age=60;
    const wallet=g.state.gold;g.sellLiveSheep(child.id);
    assert.ok(g.state.gold-wallet<=rules.breedCost(species,active.star),'no immediate adult breeding arbitrage');
  }
  const pure=boot({calendarVersion:1,level:8,gold:500000,breeds:{sage:true},upgrades:{breederPen:1},sheep:[0,1].map(i=>({id:'pure-'+i,breed:'sage',area:'breeding',star:4,age:60,hunger:90,thirst:90}))}).game;
  assert.equal(pure.startBreeding('pure-0','pure-1','sage'),true);assert.equal(pure.state.breeding.active.star,5);
  const full=boot({calendarVersion:1,level:8,gold:12345,savings:98765,breeding:{pending:{breed:'sage',star:3}},upgrades:{breederPen:1},sheep:Array.from({length:6},(_,i)=>({id:'full-'+i,breed:'normal',age:70,hunger:90,thirst:90,wool:0}))});
  assert.equal(full.game.claimBredSheep(),false);assert.equal(full.game.state.breeding.pending.star,3);await full.game.saveState(false);
  const fullBack=boot(full.saved()).game;assert.equal(fullBack.state.gold,12345);assert.equal(fullBack.state.savings,98765);assert.equal(fullBack.state.breeds.sage,true);
  assert.equal(fullBack.moveSheepArea('full-0'),true);assert.equal(fullBack.claimBredSheep(),true);assert.equal(fullBack.state.sheep.length,7);
  const starred=fullBack.state.sheep.at(-1);starred.wool=100;fullBack.shear();
  const wool=fullBack.state.woolDrops.at(-1).amount;assert.ok(Math.abs(wool-(1.2+fullBack.state.happiness/100*.35)*1.32*1.24)<1e-9);
}

integration().then(() => process.stdout.write('breeding-rules: passed\n')).catch(error => { console.error(error); process.exitCode = 1; });
