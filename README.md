# Garden Guardians

A math lane-defense game for a 6-year-old. Silly creatures (never scary) walk toward the garden holding math problems. Tap the right number and a plant launches a veggie that knocks the creature out. Correct answers earn sunshine coins to spend on defender plants.

## How to run it

### Online
Play at **https://zippytc.github.io/little-t-game/** (GitHub Pages, updates a minute or two after each push to `main`).

### On this computer
Double-click **`index.html`**. It opens in your browser and runs. Nothing to install: Phaser is already in `lib/`.

### On a tablet (same Wi-Fi)
1. On the computer, in this folder, run:
   ```
   python -m http.server 8000
   ```
2. Find the computer's IP address (run `ipconfig` and look for "IPv4 Address", for example `192.168.1.20`).
3. On the tablet, open `http://192.168.1.20:8000` in the browser.
4. Optional: "Add to Home Screen" for a full-screen app icon.

Windows may ask to allow Python through the firewall: allow it on private networks.

## How to play
- A game is **5 rounds**. Your garden and coins carry over from round to round:
  1. **Little Sums:** addition with numbers 1 to 4 (like 3 + 4)
  2. **Big Sums:** addition with numbers up to 9 (like 7 + 8)
  3. **Take Away:** subtraction within 10 (like 9 − 4)
  4. **Mix It Up:** both, with bigger take-aways (like 15 − 7)
  5. **Boss Battle:** more of the mix, then Count Countula shows up
- Creatures slide in fast and can be answered as soon as they appear.
- The number buttons go from 0 to 20 (two rows).
- The creature closest to the garden has a **glowing sign**. Its question is also shown big at the top.
- Tap the number buttons along the bottom to answer.
- **Right answer:** a veggie flies, the creature is knocked out, and you get **10 sunshine coins**.
- **Wrong answer:** no buzzer and no hints. The creature hops forward toward the garden ("Boing!"). It never hops past a plant or the creature ahead of it. (To bring back the counting-dots hints, set `showHints: true` in `src/config.js`.)
- There are **5 lanes**. Each lane has a Sprout Slinger (it spits veggies out of its mouth) and 2 spots for plants you buy.
- If a creature climbs over the fence, it holds its sign behind its back and **munches the plants in its lane**, one at a time. An eaten Sprout Slinger grows back after 12 seconds.
- **You lose** if a creature eats every plant in its lane and walks off the left edge. (You can still knock it out on the way!) Then **Try again** replays that round with the plants and coins you had when it started.
- **Shop (row above the numbers):** tap a plant, then tap a **+** spot in the garden.
  - **Tickle Tulip** (20): tickles creatures in its lane so they walk (and munch) at half speed.
  - **Coin Cabbage** (30): burps up 5 coins every 12 seconds.
  - **Bubble Bean** (40): floats creatures that get close back down the lane.
  - **Tangle Vine** (35): shoots a vine that ties up a creature in its lane for 5 seconds.
  - **Sturdy Spud** (25): takes 25 seconds to munch, so it holds creatures back.
  - **Zing Pepper** (25): one bite and the creature runs all the way back down the lane.
  - **Shovel:** tap it, then tap a plant to dig it up and get half its coins back. (Sprout Slingers stay.)
- **Speaker button** (next to the question): turns read-aloud on or off. Off by default. Tap the question to hear it again.

## The creatures
| Creature | What's special |
|---|---|
| Bonejangles | Skeleton. Collapses into a pile of bones. |
| Mummy Wobbler | Slow, needs 2 correct answers. |
| Boo Buddy | Fast ghost, goes "poof". |
| Pumpkin Ghoul | Hops between lanes. |
| Count Countula | The boss in round 5. A friendly vampire who needs 3 correct answers, and looks more beat-up (bandages, ragged cape, dizzy stars) after each one. |

## Tweaking the game
Everything is plain JavaScript. Edit a file, save, and refresh the browser.

| Want to change... | Edit |
|---|---|
| Speeds, coins, prices, plant powers, number of lanes, munching | `src/config.js` |
| The rounds: which problems, which creatures, how many, how often | `src/levels.js` |
| The math problems | `src/problems.js` |
| How anything looks | `src/art.js` |
| Sounds | `src/sound.js` |
| Read-aloud voice speed/pitch | `src/speech.js` |
| Game rules (answering, spawning, shop) | `src/scenes/GameScene.js` |
| Creature behaviour and knock-out animations | `src/creature.js` |

Testing shortcut: open `index.html?start=game` to skip the title screen, or `index.html?start=game&round=3` to jump to round 3.

## File structure
```
index.html              loads Phaser, then the game scripts in order
lib/phaser.min.js       Phaser 3.90 game engine
src/config.js           all the tuning numbers
src/levels.js           the 5 rounds
src/problems.js         math problem generator
src/sound.js            synthesized sound effects (no audio files)
src/speech.js           read-aloud (Web Speech API)
src/art.js              every picture, drawn with shapes in code
src/ui.js               shared helpers (buttons, floating text)
src/creature.js         the Creature class
src/scenes/TitleScene.js
src/scenes/GameScene.js
src/scenes/WinScene.js
src/scenes/LoseScene.js   the "Oh no!" screen with Try again
src/main.js             starts the game
```

## Roadmap
1. ~~Counting objects to 10~~ (v1; still in `problems.js` as type `counting`)
2. ~~Addition and subtraction in 5 rounds~~ (done)

## Why no build step?
v1 uses plain script tags so double-clicking `index.html` just works and no tools need installing. It can move to Vite later if it grows.
