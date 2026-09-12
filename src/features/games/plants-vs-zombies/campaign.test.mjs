import test from "node:test";
import assert from "node:assert/strict";
import { createGame, collectSun, plant, step, LEVELS } from "./engine.ts";

// A repeatable player: obeys costs/cooldowns/unlocks and uses only public actions.
function defend(s) {
  for (const sun of [...s.suns]) collectSun(s, sun.id);
  const occupied = (r, c) => s.plants.some((p) => p.row === r && p.col === c);
  const threat = [...s.zombies].sort((a, b) => a.x - b.x);
  const urgent = threat.find((z) => z.x < 3.5);
  if (
    urgent &&
    plant(
      s,
      "cherry",
      urgent.row,
      Math.max(0, Math.min(8, Math.floor(urgent.x))),
    )
  )
    return;
  // First cover incoming lanes, then invest in sunshine and additional firepower.
  for (const z of threat) {
    const shooters = s.plants.filter(
      (p) => p.row === z.row && ["pea", "frost", "repeater"].includes(p.kind),
    );
    if (!shooters.length && plant(s, "pea", z.row, 2)) return;
  }
  if (s.plants.filter((p) => p.kind === "sunflower").length < 8) {
    for (let col = 0; col < 2; col++)
      for (let row = 0; row < 5; row++)
        if (!occupied(row, col) && plant(s, "sunflower", row, col)) return;
  }
  for (const z of threat) {
    if (z.x < 5.8 && !occupied(z.row, 5) && plant(s, "walnut", z.row, 5))
      return;
    for (const col of [3, 4, 2])
      if (
        !occupied(z.row, col) &&
        plant(s, s.level >= 5 ? "repeater" : "pea", z.row, col)
      )
        return;
  }
  for (let row = 0; row < 5; row++)
    if (!occupied(row, 2) && plant(s, "pea", row, 2)) return;
}
for (let level = 0; level < LEVELS.length; level++)
  test(`garden ${level + 1} is winnable using legal actions`, () => {
    const s = createGame(level);
    for (let frame = 0; frame < 60 * 420 && s.phase === "playing"; frame++) {
      if (frame % 30 === 0) defend(s);
      step(s, 1 / 60);
    }
    assert.equal(
      s.phase,
      "won",
      `garden ${level + 1}: ${s.kills} kills at ${s.time.toFixed(1)}s, ${s.sun} sun`,
    );
  });
test("doing nothing eventually loses, and endless mode continues after a cleared set", () => {
  const s = createGame(0);
  for (let i = 0; i < 60 * 420 && s.phase === "playing"; i++) step(s, 1 / 60);
  assert.equal(s.phase, "lost");
  const e = createGame(5, true);
  e.schedule = [];
  e.spawnedAll = true;
  e.wave = 4;
  step(e, 1 / 60);
  assert.equal(e.phase, "playing");
  assert.ok(e.schedule.length > 0);
  assert.ok(e.schedule[0].wave > 4);
});
