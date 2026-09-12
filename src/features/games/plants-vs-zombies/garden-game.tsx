"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { GameActivityContext } from "../shared/game-activity";
import {
  collectSun,
  createGame,
  dig,
  ENEMIES,
  LEVELS,
  plant,
  SEEDS,
  SEED_IDS,
  step,
  type Enemy,
  type Game,
  type Seed,
} from "./engine";
import {
  background,
  BOARD,
  draw,
  drawPlant,
  drawZombie,
  HEIGHT,
  WIDTH,
} from "./render";
import { loadProgress, saveProgress, type Progress } from "./save";
import { GardenAudio } from "./audio";
import "./garden.css";

type Screen = "menu" | "map" | "play" | "almanac";
type Selection = Seed | "shovel" | null;
function snapshot(s: Game) {
  return {
    sun: s.sun,
    wave: s.wave,
    kills: s.kills,
    time: s.time,
    phase: s.phase,
    cooldowns: { ...s.cooldowns },
    banner: s.banner,
    bannerTime: s.bannerTime,
    level: s.level,
    endless: s.endless,
    suns: s.suns.map((sun) => ({ ...sun })),
    mowers: s.mowers.map((m) => ({ ...m })),
  };
}
function storage() {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
function Portrait({
  kind,
  enemy = false,
}: {
  kind: Seed | Enemy;
  enemy?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 120, 110);
    if (enemy) drawZombie(c, kind as Enemy, 60, 76, 0);
    else drawPlant(c, kind as Seed, 58, 67, 0, 1.12);
  }, [kind, enemy]);
  return <canvas ref={ref} width={120} height={110} aria-hidden="true" />;
}
export default function GardenGame() {
  const container = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [initial] = useState(() => createGame(0));
  const game = useRef<Game>(initial),
    audio = useRef<GardenAudio | null>(null);
  const [screen, setScreen] = useState<Screen>("menu");
  const screenRef = useRef<Screen>("menu");
  const [progress, setProgress] = useState<Progress>(() =>
    loadProgress(storage()),
  );
  const progressRef = useRef(progress);
  const [selection, setSelection] = useState<Selection>("sunflower");
  const selectionRef = useRef<Selection>("sunflower");
  const hover = useRef<{ row: number; col: number } | null>(null);
  const [size, setSize] = useState({ width: 1120, height: 660, scale: 1 });
  const [hud, setHud] = useState(() => snapshot(initial));
  const [muted, setMuted] = useState(false),
    [help, setHelp] = useState(false),
    [saved, setSaved] = useState(true),
    [toast, setToast] = useState("");
  const [encyclopedia, setEncyclopedia] = useState<"plants" | "zombies">(
    "plants",
  );
  const theaterActive = useContext(GameActivityContext),
    activeRef = useRef(theaterActive);
  useEffect(() => {
    activeRef.current = theaterActive;
    if (
      !theaterActive &&
      game.current.phase === "playing" &&
      screenRef.current === "play"
    )
      game.current.phase = "paused";
  }, [theaterActive]);
  useEffect(() => {
    audio.current = new GardenAudio();
    return () => audio.current?.close();
  }, []);
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      const scale = Math.min(width / WIDTH, height / HEIGHT);
      setSize({ width: WIDTH * scale, height: HEIGHT * scale, scale });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const c = el.getContext("2d");
    if (!c) return;
    const bg = document.createElement("canvas");
    bg.width = WIDTH;
    bg.height = HEIGHT;
    let theme = "";
    let previous = performance.now(),
      accumulator = 0,
      ui = 0,
      frame = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.1);
      previous = now;
      const s = game.current;
      if (theme !== s.theme) {
        background(bg.getContext("2d")!, s.theme);
        theme = s.theme;
      }
      if (screenRef.current === "play" && activeRef.current) {
        accumulator += dt;
        while (accumulator >= 1 / 60) {
          step(s, 1 / 60);
          accumulator -= 1 / 60;
        }
      } else accumulator = 0;
      s.sounds.splice(0).forEach((event) => audio.current?.play(event));
      draw(
        c,
        s,
        now / 1000,
        screenRef.current === "play" ? selectionRef.current : null,
        hover.current,
        bg,
      );
      if (screenRef.current !== "play") {
        for (let r = 0; r < 5; r++) {
          drawPlant(
            c,
            "sunflower",
            BOARD.x + 50,
            BOARD.y + r * 76 + 47,
            now / 1000 + r,
          );
          drawPlant(
            c,
            r % 2 ? "frost" : "pea",
            BOARD.x + 242,
            BOARD.y + r * 76 + 47,
            now / 1000 + r,
          );
        }
        drawPlant(c, "walnut", BOARD.x + 530, BOARD.y + 47, now / 1000);
        drawPlant(c, "cherry", BOARD.x + 620, BOARD.y + 275, now / 1000);
        drawZombie(c, "cone", BOARD.x + 750, BOARD.y + 130, now / 1000);
        drawZombie(c, "walker", BOARD.x + 660, BOARD.y + 205, now / 1000);
        drawZombie(c, "bucket", BOARD.x + 780, BOARD.y + 350, now / 1000);
      }
      ui += dt;
      if (ui > 0.08) {
        ui = 0;
        setHud(snapshot(s));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (screen !== "play") return;
    const s = game.current;
    if (hud.phase !== "won" && hud.phase !== "lost") return;
    const p = { ...progressRef.current, stars: [...progressRef.current.stars] };
    if (s.endless) p.bestWave = Math.max(p.bestWave, s.wave);
    else if (hud.phase === "won") {
      p.unlocked = Math.min(11, Math.max(p.unlocked, s.level + 1));
      p.stars[s.level] = Math.max(
        p.stars[s.level] || 0,
        Math.max(1, 3 - Math.floor(s.mowers.filter((m) => m.used).length / 2)),
      );
    }
    progressRef.current = p;
    setProgress(p);
    setSaved(saveProgress(storage(), p));
  }, [hud.phase, screen]);
  useEffect(() => {
    const pause = () => {
      if (screenRef.current === "play" && game.current.phase === "playing")
        game.current.phase = "paused";
    };
    const visibility = () => {
      if (document.hidden) pause();
    };
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  function choose(next: Selection) {
    selectionRef.current = next;
    setSelection(next);
  }
  function navigate(next: Screen) {
    screenRef.current = next;
    setScreen(next);
    setHelp(false);
    setToast("");
  }
  function start(level: number, endless = false) {
    audio.current?.unlock();
    game.current = createGame(level, endless);
    choose("sunflower");
    hover.current = null;
    setHud(snapshot(game.current));
    navigate("play");
  }
  function pauseToggle() {
    if (!activeRef.current) return;
    const s = game.current;
    if (s.phase === "playing") s.phase = "paused";
    else if (s.phase === "paused") s.phase = "playing";
    setHelp(false);
  }
  function place(row: number, col: number) {
    audio.current?.unlock();
    const s = game.current,
      selected = selectionRef.current;
    if (!selected || s.phase !== "playing") return;
    if (selected === "shovel") {
      dig(s, row, col);
      return;
    }
    if (!plant(s, selected, row, col)) {
      setToast(
        s.plants.some((p) => p.row === row && p.col === col)
          ? "That tile is already planted."
          : s.sun < SEEDS[selected].cost
            ? "Collect more sunshine first."
            : "This seed packet is recharging.",
      );
    } else setToast("");
  }
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (screenRef.current !== "play" || !activeRef.current) return;
      if (
        e.target instanceof HTMLButtonElement &&
        (e.key === "Enter" || e.key === " ")
      )
        return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const s = game.current,
        k = e.key.toLowerCase();
      if (k === "p" || k === "escape" || k === " ") {
        e.preventDefault();
        if (s.phase === "playing") s.phase = "paused";
        else if (s.phase === "paused") s.phase = "playing";
        setHelp(false);
        return;
      }
      if (s.phase !== "playing") return;
      if (/^[1-8]$/.test(k)) {
        const seed = SEED_IDS[Number(k) - 1];
        if (s.endless || SEEDS[seed].unlock <= s.level) {
          selectionRef.current = seed;
          setSelection(seed);
        }
      }
      if (k === "x" || k === "9") {
        selectionRef.current = "shovel";
        setSelection("shovel");
      }
      if (k === "c") for (const sun of [...s.suns]) collectSun(s, sun.id);
      if (k.startsWith("arrow")) {
        e.preventDefault();
        const h = hover.current ?? { row: 2, col: 0 };
        hover.current = {
          row: Math.max(
            0,
            Math.min(
              4,
              h.row + (k === "arrowdown" ? 1 : k === "arrowup" ? -1 : 0),
            ),
          ),
          col: Math.max(
            0,
            Math.min(
              8,
              h.col + (k === "arrowright" ? 1 : k === "arrowleft" ? -1 : 0),
            ),
          ),
        };
      }
      if (k === "enter" && hover.current && selectionRef.current) {
        const h = hover.current;
        if (selectionRef.current === "shovel") dig(s, h.row, h.col);
        else plant(s, selectionRef.current, h.row, h.col);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const current = hud,
    config = LEVELS[current.level];
  const stars = progress.stars.reduce((a, b) => a + b, 0);
  return (
    <div
      ref={container}
      className="garden-game"
      aria-label="Plants vs. Zombies: Garden Siege"
    >
      <div
        className="garden-fit"
        style={{ width: size.width, height: size.height }}
      >
        <div
          className="garden-stage"
          style={{ transform: `scale(${size.scale})` }}
        >
          <canvas
            ref={canvas}
            width={WIDTH}
            height={HEIGHT}
            className="garden-canvas"
            aria-label="Five-lane garden battlefield"
          />
          {screen === "menu" && (
            <div className="garden-menu">
              <div className="garden-menu-copy">
                <div className="garden-eyebrow">
                  AN ARCADE ORIGINAL RECREATION
                </div>
                <h1>
                  <span>PLANTS</span>
                  <i>vs.</i>
                  <strong>ZOMBIES</strong>
                </h1>
                <div className="garden-subtitle">
                  G A R D E N &nbsp; S I E G E
                </div>
                <p>
                  A little sunshine.
                  <br />A lot of uninvited guests.
                </p>
                <button
                  className="garden-primary"
                  onClick={() => {
                    audio.current?.unlock();
                    navigate("map");
                  }}
                >
                  Play adventure <span>➜</span>
                </button>
                <div className="garden-menu-secondary">
                  <button onClick={() => start(5, true)}>
                    Endless survival
                  </button>
                  <button onClick={() => navigate("almanac")}>
                    The almanac
                  </button>
                </div>
                <div className="garden-menu-stats">
                  12 gardens to defend <b>·</b> 8 plant allies <b>·</b> {stars}
                  /36 stars
                </div>
              </div>
              <div className="garden-postcard">
                <span>HOME SWEET HOME</span>
                <strong>
                  Protect what
                  <br />
                  you grow.
                </strong>
                <div>DAYLIGHT → MIDNIGHT</div>
              </div>
              <div className="garden-credit">
                Original browser adaptation · Art & sound made for Arcade
              </div>
            </div>
          )}
          {screen === "map" && (
            <div className="garden-overlay garden-map">
              <header>
                <div>
                  <div className="garden-eyebrow">THE ADVENTURE</div>
                  <h2>One lawn at a time.</h2>
                </div>
                <button
                  className="garden-small"
                  onClick={() => navigate("menu")}
                >
                  ← Back
                </button>
              </header>
              <div className="garden-chapters">
                {[
                  "01 / THE SUNNY SUBURBS",
                  "02 / GOLDEN HOUR",
                  "03 / AFTER DARK",
                ].map((name, chapter) => (
                  <section key={name}>
                    <h3>{name}</h3>
                    <div className="garden-levels">
                      {LEVELS.slice(chapter * 4, chapter * 4 + 4).map(
                        (level, j) => {
                          const i = chapter * 4 + j,
                            locked = i > progress.unlocked;
                          return (
                            <button
                              key={level.name}
                              disabled={locked}
                              onClick={() => start(i)}
                              className={`garden-level ${locked ? "locked" : ""}`}
                            >
                              <span className="garden-level-number">
                                {locked ? "⌑" : String(i + 1).padStart(2, "0")}
                              </span>
                              <span>
                                <strong>{level.name}</strong>
                                <small>
                                  {locked
                                    ? "Complete the previous garden"
                                    : level.subtitle}
                                </small>
                              </span>
                              <span className="garden-stars">
                                {[0, 1, 2].map((n) => (
                                  <i
                                    key={n}
                                    className={
                                      n < (progress.stars[i] || 0)
                                        ? "earned"
                                        : ""
                                    }
                                  >
                                    ★
                                  </i>
                                ))}
                              </span>
                            </button>
                          );
                        },
                      )}
                    </div>
                  </section>
                ))}
              </div>
              <footer>
                Progress saves on this device.{" "}
                <span>{stars} / 36 stars earned</span>
              </footer>
            </div>
          )}
          {screen === "almanac" && (
            <div className="garden-overlay garden-almanac">
              <header>
                <div>
                  <div className="garden-eyebrow">KNOW YOUR GARDEN</div>
                  <h2>The almanac.</h2>
                </div>
                <button
                  className="garden-small"
                  onClick={() => navigate("menu")}
                >
                  ← Back
                </button>
              </header>
              <nav>
                <button
                  aria-pressed={encyclopedia === "plants"}
                  onClick={() => setEncyclopedia("plants")}
                >
                  Your plants · 8
                </button>
                <button
                  aria-pressed={encyclopedia === "zombies"}
                  onClick={() => setEncyclopedia("zombies")}
                >
                  The uninvited · 6
                </button>
              </nav>
              <div className="garden-entries">
                {encyclopedia === "plants"
                  ? SEED_IDS.map((kind) => (
                      <article key={kind}>
                        <Portrait kind={kind} />
                        <div>
                          <h3>{SEEDS[kind].name}</h3>
                          <p>{SEEDS[kind].description}</p>
                          <small>
                            ☀ {SEEDS[kind].cost} ·{" "}
                            {SEEDS[kind].unlock
                              ? `Unlocks in garden ${SEEDS[kind].unlock + 1}`
                              : "Ready from the start"}
                          </small>
                        </div>
                      </article>
                    ))
                  : (Object.keys(ENEMIES) as Enemy[]).map((kind) => (
                      <article key={kind}>
                        <Portrait kind={kind} enemy />
                        <div>
                          <h3>{ENEMIES[kind].name}</h3>
                          <p>{ENEMIES[kind].description}</p>
                          <small>{ENEMIES[kind].hp} health</small>
                        </div>
                      </article>
                    ))}
              </div>
            </div>
          )}
          {screen === "play" && (
            <>
              <div className="garden-topline">
                <span>
                  <b>
                    {current.endless
                      ? "SURVIVAL"
                      : `GARDEN ${String(current.level + 1).padStart(2, "0")}`}
                  </b>{" "}
                  / {current.endless ? "Until the last leaf" : config.name}
                </span>
                <div>
                  <button
                    onClick={() => {
                      const next = !muted;
                      setMuted(next);
                      if (audio.current) {
                        audio.current.enabled = !next;
                        audio.current.unlock();
                      }
                    }}
                    aria-label={muted ? "Enable sound" : "Mute sound"}
                  >
                    {muted ? "Sound off" : "Sound on"}
                  </button>
                  <button
                    onClick={() => {
                      game.current.phase = "paused";
                      setHelp(true);
                    }}
                  >
                    How to play
                  </button>
                  <button onClick={pauseToggle}>
                    {hud.phase === "paused" ? "Resume" : "Pause"} <kbd>P</kbd>
                  </button>
                </div>
              </div>
              <div className="garden-seed-tray">
                <div className="garden-sun-meter">
                  <span>☀</span>
                  <strong aria-label="Sunshine">{hud.sun}</strong>
                  <small>SUNSHINE</small>
                </div>
                {SEED_IDS.map((kind, i) => {
                  const spec = SEEDS[kind],
                    locked = !current.endless && spec.unlock > current.level,
                    cd = hud.cooldowns[kind];
                  return (
                    <button
                      key={kind}
                      className={`garden-seed ${selection === kind ? "selected" : ""} ${hud.sun < spec.cost ? "unaffordable" : ""}`}
                      aria-label={`${spec.name}, ${spec.cost} sun${locked ? ", locked" : ""}`}
                      aria-pressed={selection === kind}
                      disabled={locked || hud.phase !== "playing"}
                      onClick={() => {
                        choose(kind);
                        audio.current?.unlock();
                      }}
                      title={
                        locked
                          ? `Unlocks in garden ${spec.unlock + 1}`
                          : spec.description
                      }
                    >
                      <kbd>{i + 1}</kbd>
                      <Portrait kind={kind} />
                      <strong>{spec.name}</strong>
                      <span className="garden-seed-price">
                        {locked
                          ? `Garden ${spec.unlock + 1}`
                          : `☀ ${spec.cost}`}
                      </span>
                      {cd > 0 && !locked && (
                        <span
                          className="garden-recharge"
                          style={{ height: `${(cd / spec.cooldown) * 100}%` }}
                        />
                      )}
                      {cd > 0 && !locked && (
                        <span className="garden-recharge-label">
                          {Math.ceil(cd)}s
                        </span>
                      )}
                    </button>
                  );
                })}
                <button
                  className={`garden-shovel ${selection === "shovel" ? "selected" : ""}`}
                  onClick={() =>
                    choose(selection === "shovel" ? null : "shovel")
                  }
                  aria-label="Shovel: remove a plant"
                  aria-pressed={selection === "shovel"}
                >
                  <span>♠</span>
                  <strong>SHOVEL</strong>
                  <kbd>X</kbd>
                </button>
              </div>
              <div
                className="garden-lawn-input"
                style={{ left: BOARD.x, top: BOARD.y, width: 864, height: 380 }}
                onPointerLeave={() => (hover.current = null)}
              >
                {Array.from({ length: 45 }, (_, i) => {
                  const row = Math.floor(i / 9),
                    col = i % 9;
                  return (
                    <button
                      key={i}
                      aria-label={`Plant in row ${row + 1}, column ${col + 1}`}
                      disabled={hud.phase !== "playing"}
                      onPointerEnter={() => (hover.current = { row, col })}
                      onFocus={() => (hover.current = { row, col })}
                      onClick={() => place(row, col)}
                    />
                  );
                })}
              </div>
              <div className="garden-sun-input">
                {current.suns.map((sun) => (
                  <button
                    key={sun.id}
                    aria-label="Collect 25 sunshine"
                    style={{
                      left: BOARD.x + sun.x * 96 - 30,
                      top: BOARD.y + sun.y * 76 - 30,
                    }}
                    onClick={() => {
                      audio.current?.unlock();
                      collectSun(game.current, sun.id);
                    }}
                    disabled={hud.phase !== "playing"}
                  />
                ))}
              </div>
              <div className="garden-bottom">
                <div>
                  <span className="garden-eyebrow">
                    {selection === "shovel"
                      ? "MAKE SOME ROOM"
                      : selection
                        ? SEEDS[selection].name.toUpperCase()
                        : "YOUR GARDEN"}
                  </span>
                  <p>
                    {toast ||
                      (selection === "shovel"
                        ? "Click a plant to remove it. No sun is refunded."
                        : selection
                          ? SEEDS[selection].description
                          : "Choose a seed packet, then a lawn tile.")}
                  </p>
                </div>
                <div className="garden-wave-meter">
                  <div>
                    <span>
                      {current.endless
                        ? "SURVIVAL"
                        : `WAVE ${hud.wave} / ${config.waves}`}
                    </span>
                    <strong>{hud.kills} defeated</strong>
                  </div>
                  <div className="garden-wave-track">
                    <i
                      style={{
                        width: `${Math.min(100, (hud.time / (22 + (config.waves - 1) * 34 + (config.count + (config.waves - 1) * 2) * 2.25)) * 100)}%`,
                      }}
                    />
                  </div>
                  <small>
                    {hud.wave === 0
                      ? "First visitors arrive soon. Plant your sunflowers!"
                      : `${Math.floor(hud.time / 60)}:${String(Math.floor(hud.time % 60)).padStart(2, "0")} · ${current.mowers.filter((m) => !m.used).length} lawnmowers remaining`}
                  </small>
                </div>
              </div>
              {hud.bannerTime > 0 && hud.phase === "playing" && (
                <div className="garden-wave-banner" key={hud.banner}>
                  {hud.banner}
                </div>
              )}
              {hud.phase === "paused" && (
                <div className="garden-modal-shade">
                  <section
                    className="garden-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-label={help ? "How to play" : "Paused"}
                  >
                    <div className="garden-eyebrow">TAKE A BREATHER</div>
                    <h2>
                      {help ? "A gardener’s guide." : "The garden can wait."}
                    </h2>
                    {help ? (
                      <div className="garden-help">
                        <p>
                          <b>1. Grow your sunshine.</b> Plant sunflowers near
                          the left. Click floating suns to collect them.
                        </p>
                        <p>
                          <b>2. Build your defense.</b> Pick a seed packet, then
                          a tile. Zombies enter from the right. Protect every
                          lane.
                        </p>
                        <p>
                          <b>3. Survive every wave.</b> Wall-nuts buy time.
                          Bombs save emergencies. Each lawnmower rescues its
                          lane once.
                        </p>
                        <p>
                          <b>Keys:</b> 1–8 seeds · Arrows + Enter to plant · C
                          collect suns · X shovel · P pause.
                        </p>
                        <p>
                          Earn 3 stars with at least 4 lawnmowers left, 2 with
                          at least 2, and 1 for surviving.
                        </p>
                      </div>
                    ) : (
                      <p>
                        Your plants and their uninvited guests are both on a
                        break.
                      </p>
                    )}
                    <button className="garden-primary" onClick={pauseToggle}>
                      Back to the garden <span>➜</span>
                    </button>
                    <button
                      className="garden-text"
                      onClick={() => start(current.level, current.endless)}
                    >
                      Restart this garden
                    </button>
                    <button
                      className="garden-text"
                      onClick={() => navigate("menu")}
                    >
                      Return to menu
                    </button>
                  </section>
                </div>
              )}
              {(hud.phase === "won" || hud.phase === "lost") && (
                <div className="garden-modal-shade">
                  <section
                    className="garden-modal garden-result"
                    role="dialog"
                    aria-modal="true"
                    aria-label={
                      hud.phase === "won" ? "Garden defended" : "Garden overrun"
                    }
                  >
                    <div className="garden-eyebrow">
                      {hud.phase === "won"
                        ? "THE LAWN LIVES ANOTHER DAY"
                        : "THEY MADE IT TO THE PORCH"}
                    </div>
                    <h2>
                      {hud.phase === "won"
                        ? current.level === 11
                          ? "A garden worth fighting for."
                          : "Beautifully defended."
                        : "One more try?"}
                    </h2>
                    {hud.phase === "won" && (
                      <div className="garden-result-stars">
                        {"★".repeat(progress.stars[current.level] || 1)}
                      </div>
                    )}
                    <p>
                      {hud.kills} zombies defeated · {Math.floor(hud.time / 60)}
                      m {Math.floor(hud.time % 60)}s
                      {current.endless ? ` · Wave ${hud.wave}` : ""}
                    </p>
                    {hud.phase === "lost" && (
                      <p>
                        Grow sunshine early, cover all five lanes, and keep a
                        Cherry Bomb in reserve.
                      </p>
                    )}
                    {hud.phase === "won" &&
                      SEED_IDS.filter(
                        (k) => SEEDS[k].unlock === current.level + 1,
                      ).map((k) => (
                        <div className="garden-unlock" key={k}>
                          <Portrait kind={k} />
                          <span>
                            NEW ALLY UNLOCKED<strong>{SEEDS[k].name}</strong>
                          </span>
                        </div>
                      ))}
                    {!saved && (
                      <p className="garden-save-warning">
                        This browser could not save progress. Keep this tab open
                        to continue.
                      </p>
                    )}
                    <button
                      className="garden-primary"
                      onClick={() =>
                        hud.phase === "won" && current.level < 11
                          ? start(current.level + 1)
                          : start(current.level, current.endless)
                      }
                    >
                      {hud.phase === "won" && current.level < 11
                        ? "Next garden"
                        : "Play again"}{" "}
                      <span>➜</span>
                    </button>
                    <button
                      className="garden-text"
                      onClick={() => navigate("map")}
                    >
                      Adventure map
                    </button>
                    <button
                      className="garden-text"
                      onClick={() => navigate("menu")}
                    >
                      Main menu
                    </button>
                  </section>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
