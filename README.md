# Aeolian Foundry - Kinetic Wind Sculptures

A responsive 2D kinetic wind-sculpture platformer built with HTML, CSS, JavaScript, and Canvas — deployable directly on **GitHub Pages** using relative paths and zero build tools.

## Features
- **5 Progressive Sectors**:
  1. **Lower Gears**
  2. **Copper Turbine Hall**
  3. **Bellows Gallery**
  4. **Pendulum Vault**
  5. **Grand Wind Spire**
- **Wind-Up Automaton & Sail Glide**: Frame-rate independent physics with acceleration, friction, gravity, coyote time, jump buffering, variable jump height, and a wind-reactive glide sail.
- **Kinetic Machinery**: Spinning gears with green safe gaps, crank linkages, stroboscopes (shutter disc + white flash freeze + cooldown), and conveyor belts that reverse every 3rd flash (`REV X/3`).
- **Dynamic Wind & Gust Lulls**: Wind oscillates around `14 kt` with warned periodic lulls that stall turbines, gears, and conveyors.
- **8 Glowing Orbs & Passengers**: Collect all 8 orbs and deliver the waiting passenger to the marked `DROP` station to awaken each sector's beacon.
- **3 Hearts & Local High Score**: Losing all 3 hearts triggers **Out of Hearts / Game over** with `Score` and `Best` persisted in `localStorage`.
- **Procedural Web Audio**: Synthesized jump, flash, orb, gust, damage, conveyor reverse, victory, and ambient wind sounds (no external audio files).

## Controls
- **Move**: `A` / `D` or `←` / `→`
- **Jump & Wind-Sail Glide**: `W`, `↑`, or `Space` (hold in air to open sail and drift with the wind)
- **Flash Stroboscope**: `Space` or tap/click near a stroboscope
- **Gust Pulse**: `E` or `Shift` (spins up turbines & boosts wind, 5s cooldown)
- **Checkpoint Reset**: `R` (returns to last checkpoint beacon)
- **Pause / Menu**: `Esc` or `P`
- **Toggle Sound**: `M` (or click `Sound : on` / `Sound : off`)
- **Mobile / Touch**: On-screen touch buttons appear automatically on touch devices, and tapping the canvas near a stroboscope fires a shutter disc.

## Project Structure
- `index.html` — Page shell, responsive canvas, HUD, overlays, and control bar
- `style.css` — Dusk foundry styling, smooth overlay transitions, and responsive layout
- `js/input.js` — Keyboard, touch, and canvas tap input handler
- `js/audio.js` — Procedural Web Audio API synthesizer
- `js/wind.js` — Updrafts, crosswinds, and ambient wind streaks
- `js/gears.js` — Decorative gears, rideable gears with green gaps, orbs, checkpoints, and beacon
- `js/player.js` — Wind-up automaton physics and rendering
- `js/levels.js` — 5 handcrafted progressive sectors
- `js/main.js` — Frame-rate independent game loop, camera, stroboscopes, conveyors, particles, and UI wiring

## Deploy to GitHub Pages
1. Push this repository to GitHub (make sure `index.html` is at the repository root).
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose your default branch (e.g. `main`) and folder **`/ (root)`**, then click **Save**.
5. After a minute, your game will be live at `https://<username>.github.io/<repo-name>/`.
