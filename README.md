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

## Day and night
Pick **Day** or **Night** at the top of the start screen. Night has the same 11 rounds of math, with its own garden, coins and **Keep going!** place. The Sprout Slingers wear nightcaps, and the shop sells mushrooms:
- **Sneezy Puff** (15): puffs purple spores. A close creature sneezes itself back a little.
- **Boogie Mushroom** (45): everyone in its lane dances on the spot for 5 seconds.
- **Bubble Truffle** (60): each right answer fills one dot. With 3 dots it floats a creature in its lane up, then drops it and knocks it out. (Bosses lose one hit instead.) With several truffles, an answer fills only one dot on one of them.

## How to play
- A game is **11 rounds**. Your garden and coins carry over from round to round:
  1. **Little Sums:** addition with numbers 1 to 4 (like 3 + 4)
  2. **Big Sums:** addition with numbers up to 9 (like 7 + 8)
  3. **Take Away:** subtraction within 10 (like 9 − 4)
  4. **Mix It Up:** both, with bigger take-aways (like 15 − 7)
  5. **Mystery Numbers:** find the missing number (like 6 + ? = 13)
  6. **Boss Battle:** more of the round 4 mix, then Count Countula shows up
  7. **Teen Time:** bigger numbers, up to 20 (like 13 + 5 or 19 − 7)
  8. **Triple Sums:** add three numbers (like 3 + 5 + 4)
  9. **Mystery Take Away:** find the missing number (like 14 − ? = 8)
  10. **Two Steps:** add, then take away (like 8 + 5 − 3)
  11. **The Final Boss:** a mix of rounds 7 to 10, then Baron Button shows up
- Creatures slide in fast and can be answered as soon as they appear.
- The number buttons go from 0 to 20 (two rows).
- The creature closest to the garden has a **glowing sign**. Its question is also shown big at the top.
- Tap the number buttons along the bottom to answer.
- **Right answer:** a veggie flies, the creature is knocked out, and you get **10 sunshine coins**.
- **Wrong answer:** no buzzer and no hints. The creature hops forward toward the garden ("Boing!"). Wrong answers in a row make it hop farther each time: 2x, 3x and so on, until a right answer resets it. It never hops past a plant or the creature ahead of it. (To bring back the counting-dots hints, set `showHints: true` in `src/config.js`.)
- There are **5 lanes**. Each lane has a Sprout Slinger (it spits veggies out of its mouth) and 3 spots for plants you buy.
- If a creature climbs over the fence, it holds its sign behind its back and **munches the plants in its lane**, one at a time. An eaten Sprout Slinger grows back after 12 seconds.
- **You lose** if a creature eats every plant in its lane and walks off the left edge. (You can still knock it out on the way!) Then **Try again** replays that round with the plants and coins you had when it started.
- **Shop (row above the numbers):** tap a plant, then tap a **+** spot in the garden.
  - **Tickle Tulip** (20): tickles creatures in its lane so they walk (and munch) at half speed.
  - **Coin Cabbage** (30): burps up 5 coins every 12 seconds.
  - **Sunny Sunflower** (50): shines out 15 coins every 20 seconds.
  - **Bubble Bean** (40): floats creatures that get close back down the lane.
  - **Tangle Vine** (35): shoots a vine that ties up a creature in its lane for 5 seconds.
  - **Flip-Top Pumpkin** (40): bounces its lid down the lane. It lands on up to 2 creatures, and they can't see, walk or munch for 3.5 seconds.
  - **Sturdy Spud** (25): takes 25 seconds to munch, so it holds creatures back.
  - **Zing Pepper** (25): one bite and the creature runs all the way back down the lane.
  - **Shovel:** tap it, then tap a plant to dig it up and get half its coins back. (Sprout Slingers stay.)
- **Speaker button** (next to the question): turns read-aloud on or off. Off by default. Tap the question to hear it again.

- **Stopping partway:** the game remembers the round he got to (from round 2 on). **Keep going!** on the start screen carries on from the start of that round, with the same plants, coins and score. **New game** starts over, and the old place is kept until the new game reaches round 2.

## Scores and tricky problems
- **Score (star, top right):** 10 points for a right answer, 5 more if it's right the first time, and 5 at the end of each round for every plant you bought that is still standing. Change these in `SCORING` in `src/config.js`.
- Trying a lost round again puts the score back to what it was when that round began.
- **High Scores** on the start screen shows the best 5 games, next to the 5 math problems missed most often.
- **Names:** a game that makes the list can have a name. The win screen asks for one, the try-again screen has an **Add your name** button, and tapping a game on the High Scores screen changes its name.
- Both lists (and the names) are saved in the browser on this device only. Nothing is sent anywhere. Clearing the browser's site data erases them.

## The creatures
| Creature | What's special |
|---|---|
| Bonejangles | Skeleton. Collapses into a pile of bones. |
| Mummy Wobbler | Slow, needs 2 correct answers. |
| Boo Buddy | Fast ghost, goes "poof". |
| Pumpkin Ghoul | Hops between lanes. |
| Count Countula | The boss in round 6. A friendly vampire who needs 5 correct answers, and looks more beat-up (bandages, ragged cape, dizzy stars) after each one. |
| Baron Button | The final boss in round 11. A patchwork rag doll who needs 6 correct answers, and loses a bit more stuffing after each one. |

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
src/levels.js           the 11 rounds
src/problems.js         math problem generator
src/storage.js          high scores, saved progress and the missed-problems log (saved in the browser)
src/sound.js            synthesized sound effects (no audio files)
src/speech.js           read-aloud (Web Speech API)
src/art.js              every picture, drawn with shapes in code
src/ui.js               shared helpers (buttons, floating text)
src/creature.js         the Creature class
src/scenes/TitleScene.js
src/scenes/GameScene.js
src/scenes/WinScene.js
src/scenes/LoseScene.js   the "Oh no!" screen with Try again
src/scenes/ScoresScene.js high scores and tricky problems
src/scenes/NameScene.js   type a name for the high score list
src/main.js             starts the game
```

## Roadmap
1. ~~Counting objects to 10~~ (v1; still in `problems.js` as type `counting`)
2. ~~Addition and subtraction, missing numbers, three-number problems: 11 rounds, bosses in rounds 6 and 11~~ (done)
3. Decide how to use the missed-problems log (for example, ask those more often)

## Why no build step?
v1 uses plain script tags so double-clicking `index.html` just works and no tools need installing. It can move to Vite later if it grows.
