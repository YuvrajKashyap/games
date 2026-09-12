import test from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  plant,
  step,
  collectSun,
  dig,
  spawnZombie,
  LEVELS,
  SEEDS,
} from "./engine.ts";

test("planting validates economy, occupancy, cooldown and bounds", () => {
  const s = createGame(0);
  const before = s.sun;
  assert.equal(plant(s, "pea", 2, 1), true);
  assert.equal(s.sun, before - SEEDS.pea.cost);
  assert.equal(plant(s, "pea", 2, 2), false);
  assert.equal(plant(s, "sunflower", 2, 1), false);
  assert.equal(plant(s, "sunflower", -1, 0), false);
  assert.equal(s.plants.length, 1);
});
test("sun can only be collected once; digging refunds nothing", () => {
  const s = createGame(0);
  s.suns.push({ id: 100, x: 3, y: 2, targetY: 2, age: 0, value: 25 });
  const before = s.sun;
  collectSun(s, 100);
  collectSun(s, 100);
  assert.equal(s.sun, before + 25);
  plant(s, "sunflower", 0, 0);
  const after = s.sun;
  assert.equal(dig(s, 0, 0), true);
  assert.equal(s.sun, after);
});
test("shooters kill enemies in their lane and do not hit adjacent lanes", () => {
  const s = createGame(0);
  s.schedule = [];
  s.spawnedAll = false;
  plant(s, "pea", 2, 0);
  spawnZombie(s, "walker", 2, 4);
  spawnZombie(s, "walker", 1, 7);
  for (let i = 0; i < 600; i++) step(s, 1 / 60);
  assert.equal(s.kills, 1);
  assert.equal(s.zombies[0].row, 1);
});
test("lawnmower saves a lane once, subsequent breach loses", () => {
  const s = createGame(0);
  spawnZombie(s, "walker", 0, -0.6);
  step(s, 1 / 60);
  assert.equal(s.mowers[0].used, true);
  assert.equal(s.phase, "playing");
  for (let i = 0; i < 180; i++) step(s, 1 / 60);
  spawnZombie(s, "walker", 0, -0.6);
  step(s, 1 / 60);
  assert.equal(s.phase, "lost");
});
test("pause freezes simulation and a cleared final wave wins", () => {
  const s = createGame(0);
  s.phase = "paused";
  const before = s.time;
  step(s, 5);
  assert.equal(s.time, before);
  s.phase = "playing";
  s.schedule = [];
  s.spawnedAll = true;
  step(s, 1 / 60);
  assert.equal(s.phase, "won");
});
test("blast damages adjacent lanes, frost slows, mine arms before exploding", () => {
  const s = createGame(3);
  s.sun = 2000;
  plant(s, "cherry", 2, 3);
  spawnZombie(s, "walker", 1, 3.3);
  spawnZombie(s, "walker", 4, 6);
  for (let i = 0; i < 80; i++) step(s, 1 / 60);
  assert.equal(s.kills, 1);
  assert.equal(s.zombies[0].row, 4);
  plant(s, "frost", 4, 0);
  for (let i = 0; i < 180; i++) step(s, 1 / 60);
  assert.ok(s.zombies[0].slow > 0);
  const m = createGame(0);
  plant(m, "mine", 0, 2);
  spawnZombie(m, "walker", 0, 2.3);
  step(m, 1 / 60);
  assert.equal(m.kills, 0);
});
test("campaign schedules are finite, sorted, varied, and deterministic", () => {
  assert.equal(LEVELS.length, 12);
  for (let level = 0; level < LEVELS.length; level++) {
    const a = createGame(level),
      b = createGame(level);
    assert.deepEqual(a.schedule, b.schedule);
    assert.ok(a.schedule.length > 5);
    assert.ok(
      a.schedule.every(
        (e, i) =>
          e.row >= 0 && e.row < 5 && (!i || e.at >= a.schedule[i - 1].at),
      ),
    );
  }
});

test('locked seeds cannot be planted, while endless permits the full roster', () => {
  const s=createGame(0);s.sun=2000;
  assert.equal(plant(s,'chomper',0,0),false);
  const e=createGame(0,true);e.sun=2000;
  assert.equal(plant(e,'chomper',0,0),true);
});
test('armed mines detonate on contact and chompers must finish digesting', () => {
  const s=createGame(7);s.sun=2000;
  assert.equal(plant(s,'mine',2,2),true);
  for(let i=0;i<540;i++)step(s,1/60);
  spawnZombie(s,'bucket',2,2.6);step(s,1/60);
  assert.equal(s.kills,1);assert.equal(s.plants.length,0);
  plant(s,'chomper',0,2);spawnZombie(s,'giant',0,3);
  for(let i=0;i<30;i++)step(s,1/60);
  assert.equal(s.kills,2);
  spawnZombie(s,'walker',0,3);
  for(let i=0;i<30;i++)step(s,1/60);
  assert.equal(s.kills,2);assert.ok(s.plants[0].timer>14);
});
test('repeaters fire two projectiles and sunflower production funds the economy', () => {
  const s=createGame(5);s.sun=200;
  plant(s,'repeater',0,0);spawnZombie(s,'bucket',0,8);
  for(let i=0;i<20;i++)step(s,1/60);
  assert.equal(s.shots.length,2);
  const f=createGame(0);f.sun=50;plant(f,'sunflower',0,0);
  for(let i=0;i<360;i++)step(f,1/60);
  assert.ok(f.suns.length>=2);
  for(const sun of [...f.suns])collectSun(f,sun.id);
  assert.ok(f.sun>=50);
});
test('invalid timesteps cannot corrupt the simulation',()=>{
  const s=createGame(0);
  for(const dt of [NaN,Infinity,-1,0])step(s,dt);
  assert.equal(s.time,0);assert.equal(s.sun,200);
});
