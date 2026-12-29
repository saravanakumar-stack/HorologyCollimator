# Horology Collimator

An antique mechanical pocketwatch 2D educational puzzle game built with **HTML5 Canvas**, **CSS3**, and **vanilla JavaScript**.

## Game Concept

Inside a brushed-brass and midnight-navy pocketwatch, players narrow divergent particle beams through **escapement-pallet collimators** and align parallel rays into ruby target apertures while managing conveyor reversals and avoiding slipping blued-steel mainspring coils.

## Core Mechanics

- **Interactive Particle Beams:** Divergent (`wide`) rays must be narrowed into parallel (`collimated`) beams to lock target apertures.
- **Two-Node & Multi-Node Collimators:** Click/tap (or use keyboard controls) to rotate and cycle each collimator's pallet aperture.
- **3rd-Activation Conveyor Reversal:** Every **3rd** collimator activation trips the ratchet lever and automatically reverses adjacent conveyor directions.
- **Slipping Mainspring Hazards:** Moving spiral blued-steel coils drain watch integrity on beam contact and trigger Game Over at 0 integrity.
- **Procedural Audio:** Web Audio API ambient pocketwatch tick-tock music and synthesized mechanical SFX (independently toggleable).

## Four Progressive Levels

1. **Level I — Introduction Collimation:** Single-screen intro with one two-node collimator, one parallel beam, one target aperture, and no active hazards.
2. **Level II — Mechanical Reversal:** Multi-node collimators, active reversing conveyors, and a slipping mainspring hazard.
3. **Level III — Gear Interlock:** Interconnected collimators, dual target apertures, faster mechanical gears (`1.85x`), and small moving hazards.
4. **Level IV — Master Horology Challenge:** Four interconnected collimators, dual beam targets, rapid reversing conveyors (`2.4x` gear speed), and three small slipping mainspring hazards.

## Controls

| Action | Mouse / Touch | Keyboard |
| --- | --- | --- |
| Select collimator | Tap / Click node | `Tab` / `←` / `→` |
| Activate / rotate & narrow | Tap / Click node or **Activate** button | `Space` / `Enter` |
| Restart calibre | `↺` HUD button | `R` |
| Pause / Resume | `❚❚` HUD button | `P` / `Esc` |

## Project Structure

- `index.html` — Semantic shell, HUD, mobile touch bar, and menu/pause/victory/game-over overlays.
- `style.css` — Steampunk pocketwatch styling, metallic brass/bronze gradients, and responsive layout.
- `audio.js` — Procedural Web Audio API synthesizer for SFX and tick-tock ambience.
- `levels.js` — Four handcrafted progressive levels with educational horology & optics notes.
- `game.js` — Responsive high-DPI Canvas engine, beam-tracing physics, hazard collisions, and state management.

## How to Run

Open `index.html` directly in any modern web browser. No build step or external dependencies required.
