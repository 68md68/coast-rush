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

## Corners, jumps and rival pace

The sign above the road points toward the next bend and gives a target speed in km/h. Brake on red, release the brake near the target and save nitro for the exit. Entering too fast causes a skid. Uphill sections slow acceleration and downhill sections increase speed.

Yellow chevrons mark a jump. Approach at 130 km/h or more. Line up before takeoff because steering is limited in the air. Landing in the center lane gives you speed and nitro. Landing near the guardrail costs speed.

**Bay Flyer** pays 55 coins once. On Sunset Bay, follow the coins to the right as you exit the downhill left turn. Hit the second blue pad, steer back toward the center on the climb and land the first jump in the green lane. You can try again on lap two. Finish the race to collect the reward.

Choose **Rivals** on the title screen to switch between Sport and Pro. Sport is balanced for the starter car. Pro is for upgraded cars. Rivals brake for the road ahead and follow their own pace independently of your position.

## Editing constants

Open **Pause → Edit constants** with Esc or P. Drag a slider or type a value. **Apply** changes the current setup and returns to Pause. **Cancel** discards your edits. Choose **Defaults** and then **Apply** to reset all 14 values. Check **Remember after reload** to save them in this browser.

Percentages scale the current car or course. Braking and gravity use m/s². Jump lift and gravity take effect at the next launch. Once you drive with modified settings, that attempt counts as custom even if you restore defaults mid-race. Custom, Sport and Pro times are tracked separately for each revised circuit. Records from the old layouts remain stored. Your garage, wallet and challenge progress are unchanged.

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

- Add courses to [tracks/catalog.js](tracks/catalog.js). Sectors use metres, signed curvature, grade and an optional takeoff offset. Place takeoffs on straight sectors at least 48 m from the start with at least 172 m left to land. The current engine accepts at most 128 sectors and 4,096 metres per lap. Keep existing course indices and names stable for best times and challenge saves. Every course uses two laps.
- [game/tuning.js](game/tuning.js) edits the WebAssembly buffer declared in [engine/race.h](engine/race.h). Keep the field order in sync. The compiled defaults live in [engine/tuning.cpp](engine/tuning.cpp).
- [renderer/biomes.js](renderer/biomes.js) handles the snow, blossom and rain environments. [renderer/pickups.js](renderer/pickups.js) reads the same per-metre table that [engine/pickups.cpp](engine/pickups.cpp) uses for collection.
- Add a car with a stable ID to [game/garage.js](game/garage.js) and draw its bodywork in [renderer/cars.js](renderer/cars.js). Tuning values go through the WebAssembly bridge when a race starts.
- [game/profile.js](game/profile.js) handles coin balances, purchases and local saves. [game/challenges.js](game/challenges.js) defines goals and rewards. [game/career.js](game/career.js) renders the garage and challenge panels.
- All scripts load in dependency order in [index.html](index.html). Changes to the JavaScript, CSS or track catalog only require a page reload. Rebuild and commit the generated WebAssembly wrapper with any C++ changes.

Run the test suites from the repository root with Node.js. No package install is required.

```sh
node tests/race.cjs
node tests/career.cjs
node tests/tuning.cjs
node tests/flyer.cjs
```

The suites compare driving strategies on all six courses and check pickups, collisions, spending limits, persistence, one-time rewards, jumps and changes to the live simulation. The Bay Flyer test compares both lines on each lap with full and nearly empty nitro tanks.
