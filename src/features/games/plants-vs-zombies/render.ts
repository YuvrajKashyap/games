import {
  ENEMIES,
  SEEDS,
  type Game,
  type Seed,
  type Enemy,
  type Theme,
} from "./engine";

export const WIDTH = 1120,
  HEIGHT = 660;
export const BOARD = { x: 155, y: 185, cw: 96, ch: 76 };
type Ctx = CanvasRenderingContext2D;
function ellipse(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  stroke?: string,
  rotation = 0,
) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 2.5;
    c.stroke();
  }
}
function path(c: Ctx, points: number[], fill: string, stroke?: string) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 2.5;
    c.stroke();
  }
}
function line(
  c: Ctx,
  x: number,
  y: number,
  x2: number,
  y2: number,
  color: string,
  width = 3,
) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.stroke();
}
function rounded(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string,
  stroke?: string,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 2.5;
    c.stroke();
  }
}
function eye(c: Ctx, x: number, y: number, scale = 1) {
  ellipse(c, x, y, 3.2 * scale, 5 * scale, "#192d25");
  ellipse(c, x + 1, y - 1.7, 0.9 * scale, 1.5 * scale, "#fff");
}
function leaf(c: Ctx, x: number, y: number, flip = 1, color = "#4c9b42") {
  c.save();
  c.translate(x, y);
  c.scale(flip, 1);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-8, -23, -33, -18, -32, -18);
  c.bezierCurveTo(-32, -4, -16, 8, 0, 0);
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = "#28683b";
  c.lineWidth = 2;
  c.stroke();
  line(c, -5, -3, -24, -13, "#88c75c", 1.5);
  c.restore();
}

/** Shared original character art for the lawn and seed packet portraits. */
export function drawPlant(
  c: Ctx,
  kind: Seed,
  x: number,
  y: number,
  time = 0,
  scale = 1,
  hp = 1,
  age = 20,
  timer = 0,
) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  ellipse(c, 0, 25, 29, 8, "#183a252d");
  const sway = Math.sin(time * 2.7 + x) * 2;
  c.translate(sway, Math.sin(time * 3 + x) * 1.3);
  if (kind === "walnut") {
    const g = c.createLinearGradient(-23, -35, 25, 25);
    g.addColorStop(0, "#e7bd7b");
    g.addColorStop(1, "#a9693b");
    c.beginPath();
    c.moveTo(-25, 15);
    c.bezierCurveTo(-35, -35, -13, -49, 10, -40);
    c.bezierCurveTo(35, -37, 35, 3, 24, 24);
    c.bezierCurveTo(8, 32, -18, 31, -25, 15);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = "#714825";
    c.lineWidth = 3;
    c.stroke();
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(-20 + i * 13, -28);
      c.bezierCurveTo(-27 + i * 13, -10, -15 + i * 13, -4, -22 + i * 13, 15);
      c.strokeStyle = "#9e693847";
      c.lineWidth = 2;
      c.stroke();
    }
    eye(c, -8, -10);
    eye(c, 11, -10);
    c.beginPath();
    c.arc(2, 0, 8, 0.15, Math.PI - 0.15);
    c.strokeStyle = "#694022";
    c.stroke();
    if (hp < 0.6) {
      line(c, -23, -22, -9, -11, "#744325", 3);
      line(c, -9, -11, -17, 0, "#744325", 3);
    }
  } else if (kind === "cherry") {
    line(c, -14, -11, 0, -42, "#407038", 4);
    line(c, 15, -9, 0, -42, "#407038", 4);
    leaf(c, 0, -40, -1);
    for (const dx of [-15, 15]) {
      ellipse(c, dx, 3, 20, 23, "#e34d51", "#862f3a");
      ellipse(c, dx - 6, -5, 6, 8, "#ff8d78");
      eye(c, dx + 3, 0);
    }
    line(c, -9, -8, 0, -4, "#572f33");
    line(c, 18, -4, 27, -8, "#572f33");
  } else if (kind === "mine") {
    ellipse(c, 0, 18, 29, 13, age < 8 ? "#896a48" : "#cea273", "#76533c");
    if (age >= 8) {
      eye(c, -9, 15);
      eye(c, 8, 15);
    }
    line(c, 0, 10, 0, -9, "#616b5b", 4);
    ellipse(
      c,
      0,
      -12,
      7,
      7,
      age < 8 ? "#bdc1a0" : Math.sin(time * 9) > 0 ? "#ff645c" : "#d83038",
      "#854333",
    );
  } else {
    line(c, 0, 20, 0, -18, "#286735", 9);
    line(c, -1, 17, -1, -18, "#74b950", 4);
    leaf(c, -1, 18);
    leaf(c, 2, 22, -1, "#6daf43");
    if (kind === "sunflower") {
      c.save();
      c.translate(0, -20);
      c.rotate(Math.sin(time * 2) * 0.055);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ellipse(
          c,
          Math.cos(a) * 25,
          Math.sin(a) * 25,
          11,
          18,
          i % 2 ? "#ffcd47" : "#ffb62e",
          "#c48124",
          a - Math.PI / 2,
        );
      }
      ellipse(c, 0, 0, 24, 25, "#995328", "#663b25");
      ellipse(c, -2, -3, 21, 21, "#bf7b37");
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4;
        ellipse(c, Math.sin(a) * 18, Math.cos(a) * 17, 1.2, 1.2, "#dca85a");
      }
      eye(c, -8, -3);
      eye(c, 8, -3);
      c.beginPath();
      c.arc(0, 2, 10, 0.1, Math.PI - 0.1);
      c.strokeStyle = "#4e3628";
      c.lineWidth = 2.5;
      c.stroke();
      ellipse(c, -14, 5, 4, 2, "#e39b51");
      ellipse(c, 14, 5, 4, 2, "#e39b51");
      c.restore();
    } else if (kind === "chomper") {
      ellipse(c, 0, -17, 30, 28, "#a261bc", "#58326f");
      c.save();
      c.translate(3, -12);
      c.rotate(-0.1);
      rounded(c, -28, -4, 57, timer > 1 ? 5 : 17, 8, "#3a264e");
      for (let i = 0; i < 5; i++)
        path(
          c,
          [-23 + i * 10, -4, -18 + i * 10, 4, -13 + i * 10, -4],
          "#fff1c3",
        );
      c.restore();
      ellipse(c, -10, -32, 7, 5, "#d18bdd");
      eye(c, 12, -32);
      path(c, [-27, -28, -37, -40, -19, -34], "#8051a0");
    } else {
      const frost = kind === "frost",
        color = frost ? "#83d6de" : kind === "repeater" ? "#62ae53" : "#8ec955",
        outline = frost ? "#377c96" : "#3f7937";
      ellipse(c, -3, -24, 25, 23, color, outline);
      ellipse(c, -10, -32, 13, 9, frost ? "#b8f1eb" : "#b9e67c");
      rounded(c, 8, -29, 29, 19, 8, color, outline);
      ellipse(c, 36, -19, 10, 13, color, outline);
      ellipse(c, 38, -19, 5, 8, frost ? "#335f86" : "#355b2c");
      eye(c, 4, -31);
      ellipse(c, -11, -13, 4, 2, frost ? "#d1ffff" : "#afd974");
      if (frost)
        for (let i = 0; i < 3; i++)
          path(
            c,
            [-22 + i * 12, -39, -17 + i * 12, -55, -10 + i * 12, -39],
            "#c4f6f0",
            "#508ca7",
          );
      else {
        leaf(c, -22, -32, 1, kind === "repeater" ? "#285d3b" : "#66a647");
        if (kind === "repeater") line(c, -4, -39, 12, -36, "#326339", 5);
      }
    }
  }
  c.restore();
}

export function drawZombie(
  c: Ctx,
  kind: Enemy,
  x: number,
  y: number,
  time: number,
  slow = false,
  flash = false,
  bite = 0,
) {
  c.save();
  c.translate(x, y);
  const size = kind === "giant" ? 1.48 : kind === "imp" ? 0.7 : 1;
  c.scale(size, size);
  ellipse(c, 0, 29, 25, 6, "#102a2538");
  const walk =
    Math.sin(time * (kind === "runner" ? 10 : 5) + x) * (bite ? 1 : 6);
  c.rotate(bite ? Math.sin(time * 10) * 0.03 : 0.025);
  const skin = slow ? "#8fced7" : "#a2b58a",
    dark = slow ? "#527d9d" : "#536b50";
  line(c, -7, 7, -13 + walk, 26, "#344954", 10);
  line(c, 8, 9, 15 - walk, 27, "#425463", 9);
  rounded(c, -23 + walk, 23, 22, 8, 4, "#473d32");
  rounded(c, 4 - walk, 24, 24, 8, 4, "#473d32");
  path(
    c,
    [-17, -27, 13, -25, 21, 11, -17, 13, -23, -2],
    kind === "runner" ? "#b15842" : kind === "giant" ? "#586172" : "#746552",
    "#41493e",
  );
  path(c, [-5, -24, 6, -23, 9, 6, -7, 2], "#d5c7a0");
  path(c, [0, -18, 5, -15, 2, -7, 6, 4, -2, 7, -3, -6], "#963e38");
  line(c, -14, -20, -25, -5, "#766450", 9);
  line(c, -25, -5, -35 + Math.sin(time * 5) * 3, -10, skin, 7);
  line(c, 12, -21, 24, -12, "#766450", 9);
  line(c, 24, -12, 36, -16, skin, 7);
  for (let i = 0; i < 3; i++)
    line(c, 33, -17 + i * 3, 41, -20 + i * 4, skin, 2);
  rounded(c, -18, -59, 39, 37, 12, skin, dark);
  ellipse(c, 20, -40, 5, 7, skin, dark);
  ellipse(c, -9, -45, 9, 10, "#f7efcf", dark);
  ellipse(c, 8, -43, 8, 9, "#f7efcf", dark);
  ellipse(c, -12, -44, 2.8, 4, "#293d38");
  ellipse(c, 6, -41, 2.6, 3.8, "#293d38");
  rounded(c, -12, -30, 24, bite ? 10 : 7, 3, "#414039");
  for (let i = 0; i < 3; i++) rounded(c, -9 + i * 7, -30, 4, 4, 0, "#efe0b0");
  line(c, -17, -57, -12, -66, "#465248", 2);
  line(c, -8, -58, -4, -67, "#465248", 2);
  if (kind === "cone") {
    path(c, [-24, -57, 0, -98, 22, -57], "#e38b3e", "#92542c");
    path(c, [-13, -76, 10, -76, 15, -66, -18, -66], "#f6d294");
    rounded(c, -26, -60, 51, 6, 2, "#f0a24b", "#945d34");
  }
  if (kind === "bucket") {
    path(c, [-23, -58, -20, -90, 19, -87, 24, -57], "#acbabb", "#586c70");
    line(c, -17, -85, 13, -83, "#e1e4cb", 3);
    line(c, -25, -60, 25, -58, "#667b7e", 5);
    line(c, -12, -85, -13, -64, "#d3dbcf", 2);
  }
  if (kind === "runner") {
    rounded(c, -23, -59, 44, 10, 4, "#b75942", "#6f3c32");
    line(c, -19, -54, 15, -54, "#edc395", 3);
  }
  if (kind === "giant") {
    line(c, 32, -14, 39, 20, "#614d37", 8);
    rounded(c, 26, 9, 31, 18, 3, "#828b88", "#444e4e");
  }
  if (flash) {
    c.globalAlpha = 0.4;
    ellipse(c, 0, -24, 24, 40, "#fff5c3");
  }
  c.restore();
}

const palettes = {
  day: {
    sky: "#a8d7c1",
    haze: "#e9e8b7",
    grass: "#669b48",
    light: "#80af52",
    dark: "#73a24b",
    hedge: "#3d713f",
  },
  dusk: {
    sky: "#d3a08f",
    haze: "#f3caa0",
    grass: "#7a8847",
    light: "#a0a355",
    dark: "#91964d",
    hedge: "#5a6541",
  },
  night: {
    sky: "#32465f",
    haze: "#7b8399",
    grass: "#375c4d",
    light: "#47725d",
    dark: "#406854",
    hedge: "#294d45",
  },
};
export function background(c: Ctx, theme: Theme) {
  const p = palettes[theme];
  const sky = c.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, p.sky);
  sky.addColorStop(0.4, p.haze);
  sky.addColorStop(0.41, p.grass);
  sky.addColorStop(1, p.grass);
  c.fillStyle = sky;
  c.fillRect(0, 0, WIDTH, HEIGHT);
  if (theme === "night") {
    for (let i = 0; i < 35; i++)
      ellipse(
        c,
        (i * 173) % 1120,
        20 + ((i * 47) % 140),
        1.5,
        1.5,
        "#dfedddaa",
      );
    ellipse(c, 976, 60, 33, 33, "#e7e5bb");
    ellipse(c, 989, 51, 29, 29, p.sky);
  } else {
    ellipse(c, 972, 54, 32, 32, "#fff1c277");
    for (let i = 0; i < 5; i++) {
      ellipse(c, 190 + i * 220, 60 + (i % 2) * 28, 64, 17, "#fff5db50");
      ellipse(c, 160 + i * 220, 49 + (i % 2) * 28, 32, 24, "#fff5db50");
    }
  }
  for (let i = 0; i < 18; i++) ellipse(c, i * 73, 162, 55, 44, p.hedge);
  // A picket fence and a little porch anchor the lawn in a lived-in garden.
  rounded(c, 118, 144, 945, 8, 2, "#c8c19a");
  for (let i = 0; i < 44; i++) {
    const x = 125 + i * 22;
    path(
      c,
      [x, 176, x, 125, x + 8, 117, x + 16, 125, x + 16, 176],
      theme === "night" ? "#8d9b88" : "#ece2b9",
      "#abae88",
    );
  }
  rounded(c, 125, 150, 943, 7, 1, theme === "night" ? "#7e8e7e" : "#cfcca3");
  c.fillStyle = theme === "night" ? "#8c9887" : "#dfcf9f";
  c.fillRect(0, 89, 77, 464);
  path(c, [0, 65, 94, 134, 75, 156, 0, 101], "#764d3d", "#593c32");
  rounded(c, 8, 214, 47, 154, 4, "#72543b", "#573e30");
  rounded(c, 14, 222, 35, 60, 3, theme === "night" ? "#ebca79" : "#b4c8b2");
  line(c, 31, 222, 31, 280, "#765943", 4);
  line(c, 14, 251, 49, 251, "#765943", 4);
  ellipse(c, 46, 303, 3, 3, "#e4c079");
  for (let i = 0; i < 7; i++)
    rounded(
      c,
      3,
      382 + i * 25,
      70,
      21,
      2,
      theme === "night" ? "#929886" : "#c9ba91",
    );
  // Earth border, inset turf, and individually seeded grass details.
  rounded(c, BOARD.x - 9, BOARD.y - 9, 882, 398, 16, "#42552f");
  rounded(c, BOARD.x - 5, BOARD.y - 5, 874, 390, 12, "#b3a16a");
  for (let r = 0; r < 5; r++)
    for (let col = 0; col < 9; col++) {
      const x = BOARD.x + col * 96,
        y = BOARD.y + r * 76;
      c.fillStyle = (r + col) % 2 ? p.light : p.dark;
      c.fillRect(x, y, 96, 76);
      c.fillStyle = "#fff8cb0b";
      c.fillRect(x, y, 96, 3);
      for (let t = 0; t < 6; t++) {
        const gx = x + 8 + ((col * 17 + t * 29 + r * 13) % 80),
          gy = y + 14 + ((t * 19 + col * 7) % 53);
        line(c, gx, gy, gx - 2, gy - 3, "#c8dc7b33", 1);
        line(c, gx, gy, gx + 2, gy - 4, "#c8dc7b33", 1);
      }
    }
  c.fillStyle = "#c4b390";
  c.fillRect(1042, 177, 78, 410);
  for (let i = 0; i < 9; i++) {
    line(c, 1043, 178 + i * 47, 1120, 178 + i * 47, "#a79779", 2);
    line(
      c,
      1080 + (i % 2) * 22,
      178 + i * 47,
      1080 + (i % 2) * 22,
      225 + i * 47,
      "#b1a180",
      2,
    );
  }
  for (let i = 0; i < 55; i++) {
    const x = (i * 137) % 1120,
      y = 592 + ((i * 23) % 65);
    leaf(c, x, y, i % 2 ? 1 : -1, p.hedge);
    if (i % 7 === 0) {
      ellipse(
        c,
        x - 18,
        y - 12,
        5,
        5,
        theme === "night" ? "#96bda2" : "#e6cf71",
      );
      ellipse(c, x - 18, y - 12, 2, 2, "#a27842");
    }
  }
  const shade = c.createRadialGradient(560, 350, 210, 560, 340, 700);
  shade.addColorStop(0, "#142c2000");
  shade.addColorStop(1, "#142c2055");
  c.fillStyle = shade;
  c.fillRect(0, 0, WIDTH, HEIGHT);
}
export function draw(
  c: Ctx,
  s: Game,
  ambient: number,
  selected: Seed | "shovel" | null,
  hover: { row: number; col: number } | null,
  bg: HTMLCanvasElement,
) {
  c.clearRect(0, 0, WIDTH, HEIGHT);
  c.drawImage(bg, 0, 0);
  if (hover && selected && s.phase === "playing") {
    const valid = !s.plants.some(
      (p) => p.row === hover.row && p.col === hover.col,
    );
    c.fillStyle =
      selected === "shovel" ? "#ffe2a540" : valid ? "#ecffc03b" : "#ff80634d";
    c.fillRect(BOARD.x + hover.col * 96, BOARD.y + hover.row * 76, 96, 76);
    c.strokeStyle = "#f5edb1";
    c.lineWidth = 2;
    c.strokeRect(
      BOARD.x + hover.col * 96 + 3,
      BOARD.y + hover.row * 76 + 3,
      90,
      70,
    );
    if (selected !== "shovel" && valid) {
      c.globalAlpha = 0.42;
      drawPlant(
        c,
        selected,
        BOARD.x + (hover.col + 0.5) * 96,
        BOARD.y + (hover.row + 0.6) * 76,
        ambient,
      );
      c.globalAlpha = 1;
    }
  }
  s.mowers.forEach((m, row) => {
    if (m.used && !m.active) return;
    const x = BOARD.x + m.x * 96,
      y = BOARD.y + (row + 0.63) * 76;
    c.save();
    c.translate(x, y);
    ellipse(c, 0, 21, 24, 5, "#18392533");
    line(c, -15, 1, -25, -30, "#576951", 4);
    line(c, -25, -30, -9, -30, "#495d4a", 4);
    rounded(c, -23, 0, 49, 19, 5, "#c56148", "#713b31");
    rounded(c, -10, -7, 21, 11, 3, "#e59a5d", "#8c4d37");
    ellipse(c, -14, 18, 7, 7, "#3c493e");
    ellipse(c, 17, 18, 7, 7, "#3c493e");
    line(c, -16, 4, 18, 4, "#f5b17b", 2);
    c.restore();
  });
  for (let row = 0; row < 5; row++) {
    for (const p of s.plants.filter((p) => p.row === row)) {
      drawPlant(
        c,
        p.kind,
        BOARD.x + (p.col + 0.5) * 96,
        BOARD.y + (row + 0.61) * 76,
        ambient + p.id * 0.7,
        1,
        p.hp / SEEDS[p.kind].hp,
        p.age,
        p.timer,
      );
      if (p.hp < SEEDS[p.kind].hp * 0.8) {
        rounded(
          c,
          BOARD.x + p.col * 96 + 25,
          BOARD.y + row * 76 + 67,
          46,
          4,
          2,
          "#334a34",
        );
        rounded(
          c,
          BOARD.x + p.col * 96 + 25,
          BOARD.y + row * 76 + 67,
          (46 * p.hp) / SEEDS[p.kind].hp,
          4,
          2,
          "#d6d875",
        );
      }
    }
    for (const z of s.zombies
      .filter((z) => z.row === row)
      .sort((a, b) => b.x - a.x)) {
      drawZombie(
        c,
        z.kind,
        BOARD.x + z.x * 96,
        BOARD.y + (row + 0.6) * 76,
        ambient,
        z.slow > 0,
        z.flash > 0,
        z.bite,
      );
      if (z.kind === "giant") {
        rounded(
          c,
          BOARD.x + z.x * 96 - 30,
          BOARD.y + row * 76 - 24,
          60,
          5,
          2,
          "#304634",
        );
        rounded(
          c,
          BOARD.x + z.x * 96 - 30,
          BOARD.y + row * 76 - 24,
          60 * Math.min(1, z.hp / ENEMIES.giant.hp),
          5,
          2,
          "#e5b668",
        );
      }
    }
  }
  for (const shot of s.shots) {
    const x = BOARD.x + shot.x * 96,
      y = BOARD.y + (shot.row + 0.31) * 76;
    ellipse(c, x - 7, y, 12, 4, shot.frost ? "#bceeff44" : "#d6ec8a44");
    ellipse(
      c,
      x,
      y,
      7,
      7,
      shot.frost ? "#b9f3f3" : "#bbeb70",
      shot.frost ? "#539dab" : "#558d36",
    );
    ellipse(c, x - 2, y - 3, 2, 2, "#fff9cf");
  }
  for (const p of s.particles) {
    c.globalAlpha = Math.min(1, p.life * 2);
    ellipse(
      c,
      BOARD.x + p.x * 96,
      BOARD.y + p.y * 76,
      p.size,
      p.size * 0.7,
      p.color,
    );
  }
  c.globalAlpha = 1;
  for (const sun of s.suns) {
    const x = BOARD.x + sun.x * 96,
      y = BOARD.y + sun.y * 76;
    c.save();
    c.globalAlpha = sun.age > 18 ? 0.5 + Math.sin(ambient * 9) * 0.35 : 1;
    c.translate(x, y);
    c.rotate(ambient * 0.3);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      path(
        c,
        [
          Math.cos(a) * 16,
          Math.sin(a) * 16,
          Math.cos(a + 0.17) * 29,
          Math.sin(a + 0.17) * 29,
          Math.cos(a + 0.35) * 16,
          Math.sin(a + 0.35) * 16,
        ],
        "#ffe285",
      );
    }
    ellipse(c, 0, 0, 18, 18, "#ffce48", "#f4a82d");
    ellipse(c, -4, -5, 8, 7, "#fff19b");
    c.restore();
  }
  // Drifting pollen / fireflies live outside the simulation.
  for (let i = 0; i < 13; i++) {
    const x = (i * 113 + Math.sin(ambient * 0.3 + i) * 23) % 1120,
      y = 150 + ((i * 67) % 450) + Math.sin(ambient * 0.7 + i) * 12;
    c.globalAlpha = 0.2 + Math.sin(ambient + i) * 0.15;
    ellipse(
      c,
      x,
      y,
      s.theme === "night" ? 2.5 : 1.5,
      s.theme === "night" ? 2.5 : 1.5,
      "#ffffbc",
    );
  }
  c.globalAlpha = 1;
}
