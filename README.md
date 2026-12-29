# Aeolian Foundry - Kinetic Wind Sculptures

A 2D platformer game built with HTML, CSS, JavaScript, and Canvas — deployable directly on GitHub Pages.

## Theme
**Kinetic Sculpture Expedition**: Traverse elevated stone and brass walkways, ride rising thermals, glide across crosswinds with your canvas sail, collect wind chimes, and awaken the towering Aeolian Beacon across three stages:
1. **Dawn Terrace**
2. **Copper Turbine Hall**
3. **Aeolian Spire**

## Controls
- **Move**: `A` / `D` or `←` / `→`
- **Jump**: `W`, `↑`, or `Space`
- **Glide Sail**: Hold `Space` in mid-air or hold `Shift` / `K`
- **Restart Stage**: `R`
- **Pause**: `P` or `Esc`
- **Toggle Audio**: `M`
- Touch controls appear automatically on touch devices.

## Project Structure
- `index.html` — Page shell, responsive canvas, HUD, and overlays
- `style.css` — Responsive layout and brass/verdigris foundry styling
- `js/input.js` — Keyboard and touch input manager
- `js/audio.js` — Procedural Web Audio wind ambience and chimes
- `js/wind.js` — Updrafts, crosswinds, and ambient wind streaks
- `js/gears.js` — Rotating kinetic gears, moving platforms, chimes, checkpoints, and beacon
- `js/player.js` — Player physics (coyote time, jump buffer, glide sail, trailing scarf)
- `js/levels.js` — Three handcrafted expedition stages
- `js/main.js` — Responsive DPR-aware canvas loop, camera, parallax renderer, and UI wiring
