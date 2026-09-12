# Plants vs. Zombies: Garden Siege

An original browser lane-defense adaptation, available from the first home-screen card and `/games/plants-vs-zombies`. It is not the full commercial Plants vs. Zombies release. All character art is drawn locally and sound effects are synthesized; there are no downloaded game assets or external game services.

## Included

- Twelve campaign levels across daylight, dusk, and moonlight.
- Eight plants: Sunflower, Peashooter, Wall-nut, Cherry Bomb, Snow Pea, Potato Mine, Repeater, and Chomper.
- Six enemies with different health, speed, and damage.
- Sunshine economy, seed cooldowns, projectiles, slowing, area explosions, delayed mines, digestion, and single-use lawnmowers.
- Campaign unlocks and one-to-three-star results saved on this device; endless survival with increasing health and wave sizes.
- Almanac, synthesized effects, mute, pause, restart, and automatic pause on lost focus, hidden tab, or the shared theater help overlay.
- Mouse/touch input and keyboard controls. Desktop or landscape is recommended; portrait scales the entire field down.

## Controls

Click a seed packet, then a lawn tile. Click floating suns to collect sunshine. `1`–`8` selects plants, `C` collects visible suns, `X` selects the shovel, and `P` pauses. Arrow keys select a tile; Enter plants there. Removing a plant does not refund sunshine.

Three stars require at least four unused lawnmowers; two stars require at least two; surviving always earns one. Later plants unlock when reaching their introductory level. Endless mode makes every plant available immediately.

## Structure

`engine.ts` owns simulation and rules, independent of React and browser APIs. `render.ts` owns original procedural art and Canvas rendering. `garden-game.tsx` connects the fixed 60 Hz simulation to menus, input, and a lightweight UI snapshot. `save.ts` validates local progress and handles denied storage. `audio.ts` is optional synthesized feedback. No game state is exposed on `window`.

## Verification

With Node 22.18+ (development uses Node 24):

```sh
npm run test:garden
npm run check
```

The simulation suite exercises legal actions, lane targeting, economy, cooldowns, emergency defenses, pause, victory/defeat, save validation, endless continuation, and complete legal-action playthroughs of every campaign level. These deterministic checks are a baseline, not proof of perfect game balance.

For browser verification, provide Playwright through your environment, start the app on port 3017, and run `node scripts/garden-browser-check.mjs`. Set `GARDEN_URL` for a different port. The script tests real UI planting and a full first-level victory, pause/help, progression after reload, the home-screen card, and landscape layout. Screenshots go to ignored `test-results/garden/`. Set `UPDATE_GARDEN_THUMBNAIL=1` only to intentionally refresh the catalog screenshot.

## Deliberate scope

This campaign has its own levels and balance. It does not include the original game's full plant roster, pool/roof mechanics, original music, minigames, shop, or Zen Garden. Campaign progress saves between levels; an in-progress battle restarts when the runtime is remounted or the page reloads.
