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

After changing C++, run `./build.sh` with Zig 0.14.1 on your path or set `ZIG` to the compiler executable. Reload the page. Node.js is only needed for the automated tests below.

## Garage and challenges

Drive through the gold coins. A pink magnet collects across all lanes for six seconds. A green shield absorbs one crash. Pickups return on lap two.

Finish to bank your pickups and earn a placement bonus of 20 to 40 coins. Quitting or restarting forfeits that attempt. Challenges pay once at the finish line. Shop purchases use only these in-game coins.

| Car | Price | Specialty |
| --- | ---: | --- |
| Rush GT | Free | Balanced starter |
| Wave RS | 95 | Cornering |
| Nova Z | 245 | Longer nitro bursts |
| Comet V8 | 450 | Top speed |

Buy a car to equip it. Selecting an owned car is free. Each car has its own engine, grip and nitro levels. Each part costs 25, 60 and 110 coins to upgrade in order. Progress is browser-local. Keep the same browser profile and file location to retain it. Clearing local storage can erase saves. Git tracks the game files separately from player progress.

## Extending the game

- Add courses to [tracks/catalog.js](tracks/catalog.js). Sectors use metres, signed curvature and grade. The current engine accepts at most 128 sectors and 4,096 metres per lap. Keep existing course indices and names stable for best times and challenge saves. Every course uses two laps.
- [renderer/biomes.js](renderer/biomes.js) handles the snow, blossom and rain environments. [renderer/pickups.js](renderer/pickups.js) reads the same per-metre table that [engine/pickups.cpp](engine/pickups.cpp) uses for collection.
- Add a car with a stable ID to [game/garage.js](game/garage.js) and draw its bodywork in [renderer/cars.js](renderer/cars.js). Tuning values go through the WebAssembly bridge when a race starts.
- [game/profile.js](game/profile.js) handles coin balances, purchases and local saves. [game/challenges.js](game/challenges.js) defines goals and rewards. [game/career.js](game/career.js) renders the garage and challenge panels.
- All scripts load in dependency order in [index.html](index.html). Changes to the JavaScript, CSS or track catalog only require a page reload. Rebuild and commit the generated WebAssembly wrapper with any C++ changes.

Run both test suites from the repository root with Node.js. No package install is required.

```sh
node tests/race.cjs
node tests/career.cjs
```

The first suite drives all six courses. The second checks pickups, collisions, tuning, spending limits, persistence and one-time rewards.
