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
- The creature closest to the garden has a **glowing sign**. Its question is also shown big at the top.
- Tap the number buttons along the bottom to answer.
- **Right answer:** a veggie flies, the creature is knocked out, and you get **10 sunshine coins**.
- **Wrong answer:** no buzzer. The creature slows down and its sign counts along with you (1, 2, 3...).
- If a creature reaches the fence it just dances and knocks. There's no game over.
- **Shop (top right):** tap a plant, then tap a glowing spot in the garden.
  - **Tickle Tulip** (20): creatures in that lane giggle and walk at half speed.
  - **Coin Cabbage** (30): burps up 5 coins every 12 seconds.
  - **Bubble Bean** (40): floats creatures that get close back down the lane.
- **Speaker button** (next to the question): turns read-aloud on or off. Off by default. Tap the question to hear it again.

## The creatures
| Creature | What's special |
|---|---|
| Bonejangles | Skeleton. Collapses into a pile of bones. |
| Mummy Wobbler | Slow, needs 2 correct answers. |
| Boo Buddy | Fast ghost, goes "poof". |
| Pumpkin Ghoul | Hops between lanes. |
| Count Countula | The boss. A friendly vampire: count the bats! Needs 3 answers. |

## Tweaking the game
Everything is plain JavaScript. Edit a file, save, and refresh the browser.

| Want to change... | Edit |
|---|---|
| Speeds, coins, prices, plant powers | `src/config.js` |
| Which creatures come, how many, how often | `src/levels.js` |
| The math problems | `src/problems.js` |
| How anything looks | `src/art.js` |
| Sounds | `src/sound.js` |
| Read-aloud voice speed/pitch | `src/speech.js` |
| Game rules (answering, spawning, shop) | `src/scenes/GameScene.js` |
| Creature behaviour and knock-out animations | `src/creature.js` |

Testing shortcut: open `index.html?start=game` to skip the title screen.

## File structure
```
index.html              loads Phaser, then the game scripts in order
lib/phaser.min.js       Phaser 3.90 game engine
src/config.js           all the tuning numbers
src/levels.js           level list
src/problems.js         math problem generator
src/sound.js            synthesized sound effects (no audio files)
src/speech.js           read-aloud (Web Speech API)
src/art.js              every picture, drawn with shapes in code
src/ui.js               shared helpers (buttons, floating text)
src/creature.js         the Creature class
src/scenes/TitleScene.js
src/scenes/GameScene.js
src/scenes/WinScene.js
src/main.js             starts the game
```

## Roadmap
1. ~~Counting objects to 10~~ (done)
2. +1 and +2
3. Sums to 10
4. Simple subtraction

## Why no build step?
v1 uses plain script tags so double-clicking `index.html` just works and no tools need installing. It can move to Vite later if it grows.
