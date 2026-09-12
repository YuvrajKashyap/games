export type Progress = { unlocked: number; stars: number[]; bestWave: number };
export const SAVE_KEY = "arcade.garden-siege.v1";
const integer = (v: unknown, max: number) =>
  typeof v === "number" && Number.isFinite(v)
    ? Math.max(0, Math.min(max, Math.floor(v)))
    : 0;
export function loadProgress(storage?: Pick<Storage, "getItem">): Progress {
  try {
    const value = JSON.parse(storage?.getItem(SAVE_KEY) || "{}");
    return {
      unlocked: integer(value.unlocked, 11),
      stars: Array.from({ length: 12 }, (_, i) => integer(value.stars?.[i], 3)),
      bestWave: integer(value.bestWave, 99999),
    };
  } catch {
    return { unlocked: 0, stars: Array(12).fill(0), bestWave: 0 };
  }
}
export function saveProgress(
  storage: Pick<Storage, "setItem"> | undefined,
  progress: Progress,
) {
  try {
    storage?.setItem(SAVE_KEY, JSON.stringify(progress));
    return Boolean(storage);
  } catch {
    return false;
  }
}
