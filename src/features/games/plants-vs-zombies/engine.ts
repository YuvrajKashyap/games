/** Pure, fixed-step garden simulation. Coordinates are measured in lawn tiles. */
export const SEEDS = {
  sunflower: {
    name: "Sunflower",
    cost: 50,
    cooldown: 5,
    hp: 180,
    color: "#ffc43d",
    description:
      "Grows 25 sunshine every 11 seconds. Plant early to fund your defense.",
    unlock: 0,
  },
  pea: {
    name: "Peashooter",
    cost: 100,
    cooldown: 5,
    hp: 180,
    color: "#86cf4b",
    description:
      "Fires a pea down its lane every 1.35 seconds. Your reliable front-line friend.",
    unlock: 0,
  },
  walnut: {
    name: "Wall-nut",
    cost: 50,
    cooldown: 14,
    hp: 1400,
    color: "#c99a5b",
    description:
      "A sturdy shield. Put it in front of your shooters to buy them time.",
    unlock: 0,
  },
  cherry: {
    name: "Cherry Bomb",
    cost: 150,
    cooldown: 28,
    hp: 9999,
    color: "#ee6673",
    description: "Explodes after one second, clearing enemies in a 3 × 3 area.",
    unlock: 0,
  },
  frost: {
    name: "Snow Pea",
    cost: 175,
    cooldown: 7,
    hp: 180,
    color: "#94e2ed",
    description:
      "Chilling peas slow enemies to half speed and reduce their bite rate.",
    unlock: 2,
  },
  mine: {
    name: "Potato Mine",
    cost: 25,
    cooldown: 16,
    hp: 160,
    color: "#e0ae79",
    description:
      "Needs 8 seconds to arm. Then destroys enemies that step on it.",
    unlock: 3,
  },
  repeater: {
    name: "Repeater",
    cost: 200,
    cooldown: 7,
    hp: 180,
    color: "#4ea56b",
    description:
      "Two peas per volley. Double the firepower, same sunny disposition.",
    unlock: 5,
  },
  chomper: {
    name: "Chomper",
    cost: 150,
    cooldown: 12,
    hp: 280,
    color: "#bc80d5",
    description:
      "Swallows one nearby enemy whole, then takes 16 seconds to digest.",
    unlock: 7,
  },
} as const;
export type Seed = keyof typeof SEEDS;
export const SEED_IDS = Object.keys(SEEDS) as Seed[];
export const ENEMIES = {
  walker: {
    name: "Garden wanderer",
    hp: 120,
    speed: 0.105,
    damage: 24,
    description: "Slow, persistent, and very interested in your front door.",
  },
  cone: {
    name: "Conehead",
    hp: 290,
    speed: 0.095,
    damage: 24,
    description: "Traffic cone armor soaks up extra peas.",
  },
  bucket: {
    name: "Buckethead",
    hp: 530,
    speed: 0.085,
    damage: 26,
    description: "Heavy armor. Bring repeaters, bombs, or a hungry chomper.",
  },
  runner: {
    name: "Track star",
    hp: 170,
    speed: 0.205,
    damage: 32,
    description: "Fast feet and a big appetite. Slow it with a Snow Pea.",
  },
  giant: {
    name: "The groundskeeper",
    hp: 1250,
    speed: 0.065,
    damage: 80,
    description: "A towering bruiser. Layer your defenses and save a bomb.",
  },
  imp: {
    name: "Little trouble",
    hp: 65,
    speed: 0.24,
    damage: 18,
    description: "Small, quick, and usually travels with friends.",
  },
} as const;
export type Enemy = keyof typeof ENEMIES;
export const LEVELS = [
  {
    name: "A quiet morning",
    subtitle: "Every great defense starts with a sunflower.",
    theme: "day",
    waves: 4,
    types: ["walker"],
    count: 3,
    sun: 200,
  },
  {
    name: "Uninvited guests",
    subtitle: "The neighbors have brought their cones.",
    theme: "day",
    waves: 3,
    types: ["walker", "cone"],
    count: 4,
    sun: 200,
  },
  {
    name: "Cold shoulder",
    subtitle: "Meet your newest recruit: the Snow Pea.",
    theme: "day",
    waves: 4,
    types: ["walker", "cone", "runner"],
    count: 4,
    sun: 225,
  },
  {
    name: "Lawn and order",
    subtitle: "Buried surprises. Very unwelcome visitors.",
    theme: "day",
    waves: 4,
    types: ["walker", "cone", "bucket"],
    count: 5,
    sun: 225,
  },
  {
    name: "Golden hour",
    subtitle: "A beautiful evening for a terrible invasion.",
    theme: "dusk",
    waves: 4,
    types: ["walker", "runner", "cone"],
    count: 5,
    sun: 225,
  },
  {
    name: "Double trouble",
    subtitle: "Two peas are better than one.",
    theme: "dusk",
    waves: 4,
    types: ["cone", "bucket", "walker"],
    count: 6,
    sun: 250,
  },
  {
    name: "Rush hour",
    subtitle: "Keep something in reserve. They run.",
    theme: "dusk",
    waves: 5,
    types: ["runner", "imp", "cone"],
    count: 6,
    sun: 250,
  },
  {
    name: "Dinner is served",
    subtitle: "A new friend with a very large appetite.",
    theme: "dusk",
    waves: 5,
    types: ["bucket", "cone", "walker"],
    count: 6,
    sun: 250,
  },
  {
    name: "After dark",
    subtitle: "Less falling sunshine. Grow your own.",
    theme: "night",
    waves: 4,
    types: ["walker", "imp", "bucket"],
    count: 7,
    sun: 300,
  },
  {
    name: "Heavy footsteps",
    subtitle: "Something big is coming down the street.",
    theme: "night",
    waves: 5,
    types: ["cone", "bucket", "giant"],
    count: 6,
    sun: 300,
  },
  {
    name: "Midnight company",
    subtitle: "They are bringing everyone this time.",
    theme: "night",
    waves: 5,
    types: ["runner", "bucket", "imp", "giant"],
    count: 7,
    sun: 325,
  },
  {
    name: "The last stand",
    subtitle: "One garden. One night. Make it count.",
    theme: "night",
    waves: 6,
    types: ["bucket", "runner", "giant", "cone", "imp"],
    count: 8,
    sun: 350,
  },
] as const;
export type Theme = "day" | "dusk" | "night";
export type Plant = {
  id: number;
  kind: Seed;
  row: number;
  col: number;
  hp: number;
  timer: number;
  age: number;
  flash: number;
};
export type Zombie = {
  id: number;
  kind: Enemy;
  row: number;
  x: number;
  hp: number;
  slow: number;
  bite: number;
  flash: number;
};
export type Sun = {
  id: number;
  x: number;
  y: number;
  targetY: number;
  age: number;
  value: number;
};
export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
};
export type Game = {
  level: number;
  endless: boolean;
  theme: Theme;
  phase: "playing" | "paused" | "won" | "lost";
  sun: number;
  time: number;
  kills: number;
  wave: number;
  rng: number;
  nextId: number;
  skyTimer: number;
  plants: Plant[];
  zombies: Zombie[];
  suns: Sun[];
  shots: { id: number; x: number; row: number; frost: boolean }[];
  particles: Particle[];
  mowers: { used: boolean; x: number; active: boolean }[];
  cooldowns: Record<Seed, number>;
  schedule: { at: number; row: number; kind: Enemy; wave: number }[];
  spawnedAll: boolean;
  banner: string;
  bannerTime: number;
  sounds: ("plant" | "sun" | "hit" | "boom" | "wave" | "win" | "lose")[];
};
function random(s: Game) {
  s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0;
  return s.rng / 4294967296;
}
function scheduleWaves(
  s: Game,
  start: number,
  waves: number,
  count: number,
  types: readonly Enemy[],
  offset = 0,
) {
  for (let w = 0; w < waves; w++) {
    for (let i = 0; i < count + w * 2; i++) {
      s.schedule.push({
        at: start + w * 34 + i * 2.25,
        row: Math.floor(random(s) * 5),
        kind: types[Math.floor(random(s) * types.length)],
        wave: offset + w + 1,
      });
    }
  }
  s.schedule.sort((a, b) => a.at - b.at);
}
export function createGame(level: number, endless = false): Game {
  level = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(level) || 0));
  const config = LEVELS[level];
  const s: Game = {
    level,
    endless,
    theme: config.theme,
    phase: "playing",
    sun: config.sun,
    time: 0,
    kills: 0,
    wave: 0,
    rng: 1709 + level * 999,
    nextId: 1,
    skyTimer: 3,
    plants: [],
    zombies: [],
    suns: [],
    shots: [],
    particles: [],
    cooldowns: Object.fromEntries(SEED_IDS.map((k) => [k, 0])) as Record<
      Seed,
      number
    >,
    mowers: Array.from({ length: 5 }, () => ({
      used: false,
      x: -0.85,
      active: false,
    })),
    schedule: [],
    spawnedAll: false,
    banner: "Ready, set, plant!",
    bannerTime: 3.5,
    sounds: [],
  };
  scheduleWaves(s, 22, config.waves, config.count, config.types);
  return s;
}
export function burst(
  s: Game,
  x: number,
  y: number,
  color: string,
  count = 12,
) {
  for (let i = 0; i < count; i++) {
    const angle = random(s) * Math.PI * 2,
      speed = 0.5 + random(s) * 2;
    s.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.5 + random(s) * 0.45,
      max: 1,
      color,
      size: 3 + random(s) * 5,
    });
  }
}
export function plant(s: Game, kind: Seed, row: number, col: number) {
  const spec = SEEDS[kind];
  if (
    s.phase !== "playing" ||
    !spec ||
    !Number.isInteger(row) ||
    !Number.isInteger(col) ||
    row < 0 ||
    row > 4 ||
    col < 0 ||
    col > 8 ||
    s.sun < spec.cost ||
    s.cooldowns[kind] > 0 ||
    s.plants.some((p) => p.row === row && p.col === col) ||
    (!s.endless && spec.unlock > s.level)
  )
    return false;
  s.sun -= spec.cost;
  s.cooldowns[kind] = spec.cooldown;
  s.plants.push({
    id: s.nextId++,
    kind,
    row,
    col,
    hp: spec.hp,
    timer: kind === "sunflower" ? 5 : kind === "cherry" ? 1 : 0.25,
    age: 0,
    flash: 0,
  });
  burst(s, col + 0.5, row + 0.8, "#addc68", 9);
  s.sounds.push("plant");
  return true;
}
export function dig(s: Game, row: number, col: number) {
  if (s.phase !== "playing") return false;
  const i = s.plants.findIndex((p) => p.row === row && p.col === col);
  if (i < 0) return false;
  s.plants.splice(i, 1);
  burst(s, col + 0.5, row + 0.7, "#96734c");
  return true;
}
export function collectSun(s: Game, id: number) {
  if (s.phase !== "playing") return false;
  const i = s.suns.findIndex((sun) => sun.id === id);
  if (i < 0) return false;
  const sun = s.suns[i];
  s.sun += sun.value;
  s.suns.splice(i, 1);
  burst(s, sun.x, sun.y, "#ffdf6e", 8);
  s.sounds.push("sun");
  return true;
}
export function spawnZombie(s: Game, kind: Enemy, row: number, x = 9.3) {
  s.zombies.push({
    id: s.nextId++,
    kind,
    row,
    x,
    hp: ENEMIES[kind].hp * (s.endless ? 1 + Math.max(0, s.wave - 6) * 0.07 : 1),
    slow: 0,
    bite: 0,
    flash: 0,
  });
}
function explode(s: Game, p: Plant, radius: number) {
  for (const z of s.zombies)
    if (
      Math.abs(z.row - p.row) <= radius &&
      Math.abs(z.x - (p.col + 0.5)) <= radius + 0.8
    )
      z.hp -= 1800;
  p.hp = 0;
  burst(s, p.col + 0.5, p.row + 0.5, "#ffbe4d", 45);
  s.sounds.push("boom");
}
export function step(s: Game, dt: number) {
  if (s.phase !== "playing" || !Number.isFinite(dt) || dt <= 0) return;
  dt = Math.min(dt, 0.05);
  s.time += dt;
  s.bannerTime = Math.max(0, s.bannerTime - dt);
  for (const key of SEED_IDS)
    s.cooldowns[key] = Math.max(0, s.cooldowns[key] - dt);
  s.skyTimer -= dt;
  if (s.skyTimer <= 0) {
    s.suns.push({
      id: s.nextId++,
      x: 0.5 + random(s) * 8,
      y: -0.6,
      targetY: 0.5 + random(s) * 4,
      age: 0,
      value: 25,
    });
    s.skyTimer = s.theme === "night" ? 12 : 6.5;
  }
  while (s.schedule.length && s.schedule[0].at <= s.time) {
    const event = s.schedule.shift()!;
    if (event.wave > s.wave) {
      s.wave = event.wave;
      s.banner = `Wave ${s.wave}${!s.endless && s.wave === LEVELS[s.level].waves ? " · Final wave!" : " is approaching"}`;
      s.bannerTime = 3;
      s.sounds.push("wave");
    }
    spawnZombie(s, event.kind, event.row);
    if (!s.schedule.length) s.spawnedAll = true;
  }
  for (const sun of s.suns) {
    sun.age += dt;
    sun.y = Math.min(sun.targetY, sun.y + dt * 0.55);
  }
  s.suns = s.suns.filter((sun) => sun.age < 22);
  for (const p of s.plants) {
    p.age += dt;
    p.timer -= dt;
    p.flash = Math.max(0, p.flash - dt);
    if (p.hp <= 0) continue;
    if (p.kind === "sunflower" && p.timer <= 0) {
      s.suns.push({
        id: s.nextId++,
        x: p.col + 0.7,
        y: p.row + 0.2,
        targetY: p.row + 0.55,
        age: 0,
        value: 25,
      });
      p.timer = 11;
      p.flash = 0.3;
    }
    if (p.kind === "cherry" && p.timer <= 0) explode(s, p, 1);
    if (
      p.kind === "mine" &&
      p.age >= 8 &&
      s.zombies.some(
        (z) =>
          z.hp > 0 && z.row === p.row && Math.abs(z.x - p.col - 0.5) < 0.48,
      )
    )
      explode(s, p, 0);
    if (p.kind === "chomper" && p.timer <= 0) {
      const z = s.zombies.find(
        (z) =>
          z.hp > 0 &&
          z.row === p.row &&
          z.x >= p.col + 0.15 &&
          z.x < p.col + 1.65,
      );
      if (z) {
        z.hp = 0;
        p.timer = 16;
        p.flash = 0.5;
        s.sounds.push("boom");
      }
    }
    if (
      (p.kind === "pea" || p.kind === "frost" || p.kind === "repeater") &&
      p.timer <= 0 &&
      s.zombies.some(
        (z) => z.hp > 0 && z.row === p.row && z.x > p.col + 0.35 && z.x < 9.4,
      )
    ) {
      s.shots.push({
        id: s.nextId++,
        x: p.col + 0.95,
        row: p.row,
        frost: p.kind === "frost",
      });
      if (p.kind === "repeater")
        s.shots.push({
          id: s.nextId++,
          x: p.col + 0.63,
          row: p.row,
          frost: false,
        });
      p.timer = 1.35;
      p.flash = 0.15;
    }
  }
  for (const shot of s.shots) {
    const oldX = shot.x;
    shot.x += dt * 5.6;
    const z = s.zombies
      .filter(
        (z) =>
          z.hp > 0 &&
          z.row === shot.row &&
          z.x + 0.25 >= oldX &&
          z.x - 0.2 <= shot.x,
      )
      .sort((a, b) => a.x - b.x)[0];
    if (z) {
      z.hp -= 20;
      z.flash = 0.12;
      if (shot.frost) z.slow = 3;
      burst(s, z.x, z.row + 0.42, shot.frost ? "#c1f8ff" : "#bbe676", 4);
      shot.x = 20;
    }
  }
  s.shots = s.shots.filter((shot) => shot.x < 10);
  for (const z of s.zombies) {
    if (z.hp <= 0) continue;
    z.slow = Math.max(0, z.slow - dt);
    z.flash = Math.max(0, z.flash - dt);
    const p = s.plants.find(
      (p) =>
        p.hp > 0 &&
        p.row === z.row &&
        z.x - (p.col + 0.5) < 0.5 &&
        z.x - (p.col + 0.5) > -0.4,
    );
    if (p) {
      p.hp -= ENEMIES[z.kind].damage * dt * (z.slow ? 0.65 : 1);
      z.bite += dt;
    } else {
      z.x -= ENEMIES[z.kind].speed * dt * (z.slow ? 0.5 : 1);
      z.bite = 0;
    }
    if (z.x < -0.4) {
      const mower = s.mowers[z.row];
      if (!mower.used) {
        mower.used = true;
        mower.active = true;
        s.sounds.push("boom");
      } else if (!mower.active) {
        s.phase = "lost";
        s.sounds.push("lose");
      }
    }
  }
  s.mowers.forEach((mower, row) => {
    if (mower.active) {
      const before = mower.x;
      mower.x += dt * 7;
      for (const z of s.zombies)
        if (z.row === row && z.x > before - 0.5 && z.x < mower.x + 0.7)
          z.hp = 0;
      if (mower.x > 10) mower.active = false;
    }
  });
  for (const z of s.zombies)
    if (z.hp <= 0) {
      s.kills++;
      burst(s, z.x, z.row + 0.6, "#abc589", 10);
    }
  s.zombies = s.zombies.filter((z) => z.hp > 0);
  s.plants = s.plants.filter((p) => p.hp > 0);
  for (const p of s.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += dt * 2;
  }
  s.particles = s.particles.filter((p) => p.life > 0).slice(-350);
  if (s.spawnedAll && s.zombies.length === 0 && s.phase === "playing") {
    if (s.endless) {
      s.spawnedAll = false;
      scheduleWaves(
        s,
        s.time + 12,
        3,
        7 + Math.floor(s.wave / 2),
        ["walker", "cone", "runner", "bucket", "giant", "imp"],
        s.wave,
      );
      s.sun += 150;
      s.banner = "A moment to breathe. +150 sun";
      s.bannerTime = 4;
    } else {
      s.phase = "won";
      s.sounds.push("win");
    }
  }
}
