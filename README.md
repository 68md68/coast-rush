# Coast Rush

Open [index.html](index.html) in Chrome. The game runs offline. Keep the files together if you move it.

Select a circuit with the left and right arrows. Press Enter to start. Beat seven cars over two laps. Tap the steering keys to make small corrections on the bends. The blue pads give you a speed boost and recharge nitro. Passing a rival cleanly also restores nitro. After emptying the tank, release the nitro key before using it again.

| Action | Key |
| --- | --- |
| Accelerate | W or ↑ |
| Steer | A and D or ← and → |
| Brake | S or ↓ |
| Nitro | Space or Shift |
| Pause | Esc or P |
| Restart | R |
| Toggle sound | M |
| Toggle fullscreen | F |

Touch controls appear on touchscreens. Best times and sound preferences are stored locally in the browser when storage is available.

## Development

- [engine/race.cpp](engine/race.cpp) coordinates the 120 Hz C++ simulation. Vehicle dynamics, rivals, collisions, tracks and projection have separate source files in the same folder. [tracks/catalog.js](tracks/catalog.js) contains the layouts.
- [engine/engine.js](engine/engine.js) embeds the compiled WebAssembly so opening the game from disk works without a server. [engine/bridge.js](engine/bridge.js) describes its shared memory layout.
- [The renderer](renderer/main.js) draws the scenery and cars with Canvas 2D. [audio/sound.js](audio/sound.js) synthesizes the soundtrack and sound effects. [game/main.js](game/main.js) handles input, timing and menus.
- [assets/artwork.md](assets/artwork.md) records the source of the title illustration. The logo, pixel font, in-game art and music are original to this project.

After changing C++, run `./build.sh` with Zig 0.14.1 on your path or set `ZIG` to the compiler executable. Reload the page. Node.js is only needed for `node tests/race.cjs`, which checks controls, complete races, pad pickups, projection and repeatability.
