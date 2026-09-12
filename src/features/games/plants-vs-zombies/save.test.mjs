import test from "node:test";
import assert from "node:assert/strict";
import { loadProgress, saveProgress } from "./save.ts";
test("blocked and malformed storage safely fall back", () => {
  assert.equal(
    loadProgress({
      getItem() {
        throw Error("blocked");
      },
    }).unlocked,
    0,
  );
  assert.equal(
    loadProgress({
      getItem() {
        return "{bad";
      },
    }).unlocked,
    0,
  );
  assert.equal(
    loadProgress({
      getItem() {
        return '{"unlocked":999,"stars":[-2,null,5],"bestWave":"oops"}';
      },
    }).unlocked,
    11,
  );
  assert.doesNotThrow(() =>
    saveProgress(
      {
        setItem() {
          throw Error("quota");
        },
      },
      { unlocked: 1, stars: [3], bestWave: 2 },
    ),
  );
});
test("completed levels and best endless wave roundtrip", () => {
  let value = "";
  const storage = {
    getItem() {
      return value;
    },
    setItem(_key, v) {
      value = v;
    },
  };
  saveProgress(storage, { unlocked: 4, stars: [3, 2, 1, 3], bestWave: 12 });
  const result = loadProgress(storage);
  assert.equal(result.unlocked, 4);
  assert.equal(result.stars[3], 3);
  assert.equal(result.bestWave, 12);
});
