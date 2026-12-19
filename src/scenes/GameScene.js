// =============================================================
// GameScene.js - The garden, the creatures and the number pad.
//
// How a turn works:
//   1. Creatures walk in from the right, each holding a problem.
//   2. The one closest to the garden is the target (its sign glows,
//      and its question is shown big at the top).
//   3. Tap the right number -> a Sprout Slinger launches a veggie,
//      the creature is knocked out and you earn sunshine coins.
//   4. Tap a wrong number -> the creature hops toward the garden.
//      (Set WRONG.showHints in config.js to show counting dots too.)
//   5. Spend coins in the shop (above the numbers) on defender plants,
//      or pick the shovel to dig a plant up.
//   6. A creature that reaches the garden munches the plants in its
//      lane, one by one. Eaten Sprout Slingers grow back. If a creature
//      eats every plant in its lane and walks off the left edge, you lose
//      (and can try that round again).
//   7. A game is 11 rounds (see levels.js). The garden and coins carry
//      over from one round to the next.
// =============================================================

class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  // data.round = which round to start at. When retrying a lost round,
  // or carrying on a saved game, the rest of data brings back what you had
  // when that round began (see roundStart in startRound).
  init(data) {
    data = data || {};
    this.roundIndex = Phaser.Math.Clamp(data.round || 0, 0, ROUNDS.length - 1);
    this.mode = data.mode === 'night' ? 'night' : 'day';
    this.night = this.mode === 'night';
    this.startCoins = data.coins != null ? data.coins : ECONOMY.startCoins;
    this.startPlants = data.plants || [];
    this.score = data.score || 0;
    this.startCorrect = data.correct || 0;
    this.startSeconds = data.seconds || 0;
    this.runId = data.runId || Date.now(); // one game = one place on the high score list
  }

  create() {
    // ----- game state -----
    this.coins = this.startCoins;
    this.creatures = [];
    this.plants = [];          // every plant in the garden, Sprout Slingers included
    this.target = null;        // the creature we're answering
    this.busy = false;         // true while a veggie is in the air
    this.lastLane = -1;
    this.lastAnswer = null;
    this.wrongInARow = 0;      // each one makes the next hop longer
    this.finished = false;
    this.selected = null;      // a plant picked in the shop, 'shovel', or null
    this.stats = { correct: this.startCorrect, tries: 0, startedAt: this.time.now - this.startSeconds * 1000 };

    this.drawBackground();
    this.createShop();         // before the garden: planting refreshes the shop
    this.createGarden();
    this.createTopBar();
    this.createNumberPad();
    this.startPlants.forEach(p => this.setCharge(this.addPlant(p.key, p.lane, p.col, true), p.charge || 0));
    this.startRound(this.roundIndex);
  }

  // Set up a round: which problems and which creatures come next.
  startRound(index) {
    this.roundIndex = index;
    this.round = ROUNDS[index];
    // Remember the garden as it was, in case this round has to be tried again.
    this.roundStart = {
      round: index,
      mode: this.mode,
      runId: this.runId,
      seconds: this.secondsPlayed(),
      coins: this.coins,
      score: this.score,
      correct: this.stats.correct,
      plants: this.plants.filter(p => p.key !== 'sproutSlinger').map(p => ({ key: p.key, lane: p.lane, col: p.col, charge: p.charge })),
    };
    Progress.save(this.roundStart); // so he can stop here and keep going later
    this.spawnIndex = 0;       // next creature in the round's list
    this.bossAnnounced = false;
    this.nextSpawnAt = this.time.now + 2200;
    this.setPrompt('Get ready!');
    this.banner(this.round.name);
    Speech.say(this.round.name.replace('\n', '. '));
  }

  secondsPlayed() { return Math.round((this.time.now - this.stats.startedAt) / 1000); }

  // Everyone in this round has been knocked out.
  roundComplete() {
    const standing = this.plants.filter(p => p.key !== 'sproutSlinger').length;
    if (standing) {
      this.addScore(standing * SCORING.plantBonus);
      floatText(this, GAME_WIDTH / 2 + 100, 560, `Plant bonus: +${standing * SCORING.plantBonus} points!`, { size: 36, color: '#e1bee7', hold: 1300 });
    }
    if (this.roundIndex >= ROUNDS.length - 1) { this.finishLevel(); return; }
    Sound.fanfare();
    floatText(this, GAME_WIDTH / 2 + 100, 300, 'Round done!', { size: 48, color: '#fff176', hold: 900 });
    this.startRound(this.roundIndex + 1);
    this.nextSpawnAt = this.time.now + 3500; // a moment to enjoy it (and go shopping)
  }

  // =============================================================
  // Building the screen
  // =============================================================

  drawBackground() {
    let g = this.add.graphics();
    const lawnBottom = LAYOUT.laneTop + LANES * LAYOUT.laneHeight;
    // sky behind the top bar
    g.fillStyle(0x9ad8ff); g.fillRect(0, 0, GAME_WIDTH, LAYOUT.laneTop);
    // lawn lanes with mowed stripes
    for (let lane = 0; lane < LANES; lane++) {
      const top = LAYOUT.laneTop + lane * LAYOUT.laneHeight;
      for (let i = 0; i < 16; i++) {
        g.fillStyle((i + lane) % 2 ? 0x8bd15f : 0x7cc653);
        g.fillRect(i * 80, top, 80, LAYOUT.laneHeight);
      }
      g.fillStyle(0x6ab547); g.fillRect(0, top + LAYOUT.laneHeight - 3, GAME_WIDTH, 3);
    }
    // garden soil on the left, with a row line per lane
    const soilW = LAYOUT.fenceX - 20, soilH = LANES * LAYOUT.laneHeight;
    g.fillStyle(0x9c6b3f); g.fillRect(0, LAYOUT.laneTop, soilW, soilH);
    g.fillStyle(0x8a5c34);
    for (let i = 0; i < 90; i++) {
      g.fillCircle(Phaser.Math.Between(5, soilW - 5), Phaser.Math.Between(LAYOUT.laneTop + 5, lawnBottom - 5), Phaser.Math.Between(2, 4));
    }
    for (let lane = 1; lane < LANES; lane++) {
      g.fillStyle(0x7d5230); g.fillRect(0, LAYOUT.laneTop + lane * LAYOUT.laneHeight - 2, soilW, 4);
    }
    // white picket fence
    const fx = LAYOUT.fenceX - 14;
    g.fillStyle(0xe0d6c0); g.fillRect(fx - 2, LAYOUT.laneTop, 6, soilH);
    for (let y = LAYOUT.laneTop + 6; y < lawnBottom - 20; y += 30) {
      g.fillStyle(0xffffff); g.fillRoundedRect(fx - 8, y, 18, 24, 8);
      g.lineStyle(2, 0xc9bea5); g.strokeRoundedRect(fx - 8, y, 18, 24, 8);
    }
    if (this.night) nightShade(this, 0, LAYOUT.laneTop, LAYOUT.shopTop);
    // shop row
    g = this.add.graphics();
    g.fillStyle(0xe8d3a0); g.fillRect(0, LAYOUT.shopTop, GAME_WIDTH, LAYOUT.padTop - LAYOUT.shopTop);
    g.fillStyle(0xc9a865); g.fillRect(0, LAYOUT.shopTop, GAME_WIDTH, 5);
    // number pad area
    g.fillStyle(0xf6e3b4); g.fillRect(0, LAYOUT.padTop, GAME_WIDTH, GAME_HEIGHT - LAYOUT.padTop);
    g.fillStyle(0xd9b77a); g.fillRect(0, LAYOUT.padTop, GAME_WIDTH, 5);
  }

  // A Sprout Slinger in every lane, plus tappable garden spots.
  createGarden() {
    this.markers = [];
    for (let lane = 0; lane < LANES; lane++) {
      this.addPlant('sproutSlinger', lane, 0, false);
      LAYOUT.gardenCols.forEach((x, col) => {
        const y = laneY(lane);

        // Markers for the columns you can plant in: a "+" while planting, a brown ring while digging.
        if (col > 0) {
          const m = this.add.container(x, y).setDepth(60).setVisible(false);
          const plus = this.add.container(0, 0);
          const ring = this.add.graphics();
          ring.fillStyle(0xffffff, 0.25); ring.fillCircle(0, 0, 36);
          ring.lineStyle(4, 0xffffff, 0.9); ring.strokeCircle(0, 0, 36);
          plus.add([ring, this.add.text(0, 0, '+', { fontFamily: FONT, fontSize: '46px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5)]);
          const dig = this.add.graphics();
          dig.lineStyle(5, 0xffe082, 1); dig.strokeCircle(0, -6, 48);
          m.add([plus, dig]);
          this.tweens.add({ targets: m, scale: 1.12, duration: 450, yoyo: true, repeat: -1 });
          this.markers.push({ lane, col, container: m, plus, dig });
        }

        const zone = this.add.zone(x, y, 96, LAYOUT.laneHeight - 6).setInteractive({ useHandCursor: true }).setDepth(41);
        zone.on('pointerdown', () => this.tapGarden(lane, col));
      });
    }
    this.refreshShop();
  }

  createTopBar() {
    // Sunshine coin counter (top left)
    this.coinIcon = Art.sunCoin(this, 24).setPosition(48, 50).setDepth(1000);
    this.coinText = this.add.text(84, 50, String(this.coins), {
      fontFamily: FONT, fontSize: '46px', fontStyle: 'bold', color: '#ffffff', stroke: '#c77800', strokeThickness: 7,
    }).setOrigin(0, 0.5).setDepth(1000);

    // Score (top right)
    const star = this.add.graphics().setPosition(1072, 50).setDepth(1000);
    star.fillStyle(0xffd23f); star.fillPoints(Art.starPoints(0, 0, 26, 12), true);
    star.lineStyle(3, 0xe09b00); star.strokePoints(Art.starPoints(0, 0, 26, 12), true);
    this.scoreText = this.add.text(1108, 50, String(this.score), {
      fontFamily: FONT, fontSize: '46px', fontStyle: 'bold', color: '#ffffff', stroke: '#7e57c2', strokeThickness: 7,
    }).setOrigin(0, 0.5).setDepth(1000);

    // The big question (top middle). Tap it to hear it again.
    const px = GAME_WIDTH / 2, w = 600, h = 80;
    const box = this.add.graphics().setDepth(1000);
    box.fillStyle(0xffffff, 0.95); box.fillRoundedRect(px - w / 2, 50 - h / 2, w, h, 22);
    box.lineStyle(5, 0x4fc3f7); box.strokeRoundedRect(px - w / 2, 50 - h / 2, w, h, 22);
    this.promptText = this.add.text(px, 50, '', {
      fontFamily: FONT, fontSize: '46px', fontStyle: 'bold', color: '#2b4a6f',
    }).setOrigin(0.5).setDepth(1001);
    this.add.zone(px, 50, w, h).setInteractive().setDepth(1002).on('pointerdown', () => this.readAloud());

    // Speaker button (off by default)
    if (Speech.supported) this.createSpeakerButton(px + w / 2 + 55, 50);
  }

  createSpeakerButton(x, y) {
    const c = this.add.container(x, y).setDepth(1000);
    const g = this.add.graphics();
    const draw = () => {
      g.clear();
      g.fillStyle(Speech.enabled ? 0x29b6f6 : 0xb0bec5); g.fillCircle(0, 0, 32);
      g.lineStyle(3, 0xffffff); g.strokeCircle(0, 0, 32);
      g.fillStyle(0xffffff);
      g.fillRect(-15, -7, 9, 14);
      g.fillPoints([{ x: -7, y: -7 }, { x: 5, y: -16 }, { x: 5, y: 16 }, { x: -7, y: 7 }], true);
      if (Speech.enabled) { // sound waves
        g.lineStyle(3, 0xffffff);
        g.beginPath(); g.arc(6, 0, 9, -0.8, 0.8); g.strokePath();
        g.beginPath(); g.arc(6, 0, 16, -0.8, 0.8); g.strokePath();
      } else {              // a line through it = off
        g.lineStyle(4, 0xffffff); g.lineBetween(-18, -18, 18, 18);
      }
    };
    draw();
    const zone = this.add.zone(0, 0, 72, 72).setInteractive({ useHandCursor: true });
    c.add([g, zone]);
    zone.on('pointerdown', () => {
      Sound.tap();
      Speech.enabled = !Speech.enabled;
      draw();
      if (Speech.enabled) this.readAloud(); else Speech.stop();
    });
  }

  // One card per plant, plus the shovel at the end.
  createShop() {
    this.shopCards = {};
    const keys = [...Object.keys(PLANT_TYPES).filter(k => !!PLANT_TYPES[k].night === this.night), 'shovel'];
    const w = this.night ? 160 : 133, h = 82, gap = 6;
    const total = keys.length * w + (keys.length - 1) * gap;
    const startX = (GAME_WIDTH - total) / 2 + w / 2;
    const y = (LAYOUT.shopTop + LAYOUT.padTop) / 2 + 2;

    keys.forEach((key, i) => {
      const c = this.add.container(startX + i * (w + gap), y).setDepth(1000);
      const bg = this.add.graphics();
      const isShovel = key === 'shovel';
      const icon = (isShovel ? Art.shovel(this) : Art[key](this)).setScale(0.5).setPosition(-43, isShovel ? 0 : -2);
      const label = this.add.text(21, -17, isShovel ? 'Shovel' : PLANT_TYPES[key].power, {
        fontFamily: FONT, fontSize: '19px', fontStyle: 'bold', color: '#2e7d32',
      }).setOrigin(0.5);
      label.setScale(Math.min(1, 78 / label.width)); // shrink long words to fit the card
      const parts = [bg, icon, label];
      if (isShovel) {
        parts.push(this.add.text(21, 17, 'Dig up', { fontFamily: FONT, fontSize: '22px', fontStyle: 'bold', color: '#5d4037' }).setOrigin(0.5));
      } else {
        parts.push(Art.sunCoin(this, 10).setPosition(0, 18));
        parts.push(this.add.text(36, 18, String(PLANT_TYPES[key].cost), {
          fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', color: '#5d4037',
        }).setOrigin(0.5));
      }
      const zone = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
      parts.push(zone);
      c.add(parts);
      zone.on('pointerdown', () => this.selectItem(key));
      this.shopCards[key] = { container: c, bg, w, h };
    });
  }

  // Redraw shop cards (greyed out if you can't afford it, gold if picked)
  // and show the garden markers that go with the picked item.
  refreshShop() {
    if (!this.shopCards) return;
    for (const [key, card] of Object.entries(this.shopCards)) {
      const affordable = key === 'shovel' || this.coins >= PLANT_TYPES[key].cost;
      const selected = this.selected === key;
      const g = card.bg;
      g.clear();
      g.fillStyle(selected ? 0xfff3b0 : 0xffffff, 0.95);
      g.fillRoundedRect(-card.w / 2, -card.h / 2, card.w, card.h, 16);
      g.lineStyle(selected ? 6 : 3, selected ? 0xffb300 : (key === 'shovel' ? 0x8d6e63 : 0x8bc34a));
      g.strokeRoundedRect(-card.w / 2, -card.h / 2, card.w, card.h, 16);
      card.container.setAlpha(affordable || selected ? 1 : 0.45);
    }
    (this.markers || []).forEach(m => {
      const plant = this.plantAt(m.lane, m.col);
      const showPlus = !!this.selected && this.selected !== 'shovel' && !plant;
      const showDig = this.selected === 'shovel' && !!plant;
      m.plus.setVisible(showPlus);
      m.dig.setVisible(showDig);
      m.container.setVisible(showPlus || showDig);
    });
  }

  // Two rows of number buttons: 0-10 on top, 11-20 below.
  createNumberPad() {
    const colors = [0xff6b6b, 0xff9f43, 0xf9c22e, 0x1dd1a1, 0x2ec4f1, 0x54a0ff, 0x7e57c2, 0xf368e0, 0x00b8a9, 0xee5253, 0x10ac84];
    const w = 104, h = 68, gap = 10, rowGap = 8;
    const top = LAYOUT.padTop + 12;
    const rows = [[], []];
    for (let n = 0; n <= PAD_MAX; n++) rows[n <= 10 ? 0 : 1].push(n);

    rows.forEach((nums, r) => nums.forEach((n, i) => {
      const total = nums.length * w + (nums.length - 1) * gap;
      const x = (GAME_WIDTH - total) / 2 + w / 2 + i * (w + gap);
      const y = top + h / 2 + r * (h + rowGap);
      const c = this.add.container(x, y).setDepth(1000);
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.18); g.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 22);
      g.fillStyle(colors[n % colors.length]); g.fillRoundedRect(-w / 2, -h / 2, w, h, 20);
      g.fillStyle(0xffffff, 0.25); g.fillRoundedRect(-w / 2 + 8, -h / 2 + 5, w - 16, h * 0.32, 12);
      const t = this.add.text(0, 1, String(n), {
        fontFamily: FONT, fontSize: '48px', fontStyle: 'bold', color: '#ffffff', stroke: 'rgba(0,0,0,0.3)', strokeThickness: 6,
      }).setOrigin(0.5);
      const zone = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
      c.add([g, t, zone]);
      zone.on('pointerdown', () => {
        this.tweens.add({ targets: c, scale: 0.88, duration: 70, yoyo: true });
        this.handleAnswer(n, c);
      });
    }));
  }

  // =============================================================
  // Text helpers
  // =============================================================

  setPrompt(text) { this.promptText.setText(text); }

  readAloud() {
    if (this.target) Speech.say(this.target.problem.speech);
  }

  announceProblem() {
    if (!this.target) return;
    this.setPrompt(this.target.problem.prompt);
    Speech.say(this.target.problem.speech);
  }

  // Big message across the middle of the lawn.
  banner(text) {
    const t = this.add.text(GAME_WIDTH / 2 + 100, 400, text, {
      fontFamily: FONT, fontSize: '60px', fontStyle: 'bold', color: '#ffffff', stroke: '#2e7d32', strokeThickness: 10, align: 'center',
    }).setOrigin(0.5).setDepth(3000).setScale(0);
    this.tweens.add({ targets: t, scale: 1, duration: 400, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, delay: 2000, duration: 500, onComplete: () => t.destroy() });
  }

  // =============================================================
  // Coins and the shop
  // =============================================================

  addScore(points) {
    this.score += points;
    this.scoreText.setText(String(this.score));
  }

  setCoins(n) {
    this.coins = n;
    this.coinText.setText(String(n));
    this.refreshShop();
  }

  // A coin flies from (x, y) up to the counter, then the total goes up.
  earnCoins(amount, x, y) {
    floatText(this, x, y - 30, '+' + amount, { color: '#ffe066', size: 34 });
    const coin = Art.sunCoin(this, 18).setPosition(x, y).setDepth(2500);
    this.tweens.add({
      targets: coin, x: 48, y: 50, scale: 0.7, duration: 750, ease: 'Cubic.easeIn',
      onComplete: () => {
        coin.destroy();
        this.setCoins(this.coins + amount);
        Sound.coin();
        this.tweens.add({ targets: this.coinIcon, scale: 1.3, duration: 120, yoyo: true });
      },
    });
  }

  // Tap a shop card: pick it (tap again to put it back).
  selectItem(key) {
    Sound.tap();
    const hintY = LAYOUT.shopTop - 40;
    if (this.selected === key) {
      this.selected = null;
    } else if (key === 'shovel') {
      this.selected = 'shovel';
      floatText(this, 420, hintY, 'Tap a plant to dig it up', { size: 28, color: '#fff59d', hold: 1400 });
    } else {
      const info = PLANT_TYPES[key];
      if (this.coins < info.cost) {
        floatText(this, this.shopCards[key].container.x, hintY, `Need ${info.cost} coins`, { size: 26 });
        return;
      }
      this.selected = key;
      floatText(this, 480, hintY, `${info.name}: ${info.tip}!\nTap a + spot!`, { size: 26, color: '#fff59d', hold: 1800 });
    }
    this.refreshShop();
  }

  // Tap a spot in the garden: plant, dig, or nothing.
  tapGarden(lane, col) {
    const sel = this.selected;
    if (!sel) return;
    const plant = this.plantAt(lane, col);

    if (sel === 'shovel') {
      if (!plant) return;
      if (plant.key === 'sproutSlinger') {
        floatText(this, plant.x + 40, laneY(lane) - 60, 'Sprout Slingers stay!', { size: 24 });
        return;
      }
      this.digUp(plant);
      return;
    }

    if (col === 0 || plant) return; // column 0 is for Sprout Slingers only
    const info = PLANT_TYPES[sel];
    if (this.coins < info.cost) return;
    this.selected = null;
    this.setCoins(this.coins - info.cost);
    Sound.plant();
    this.addPlant(sel, lane, col, true);
    floatText(this, LAYOUT.gardenCols[col], laneY(lane) - 65, info.name + '!', { size: 26 });
  }

  digUp(plant) {
    const refund = Math.floor(plant.info.cost * SHOVEL.refund);
    this.selected = null;
    Sound.dig();
    floatText(this, plant.x, plant.art.y - 60, 'Dug up!', { size: 26, color: '#ffe0b2' });
    this.removePlant(plant, 'dug');
    if (refund > 0) this.earnCoins(refund, plant.x, plant.art.y - 20);
  }

  // =============================================================
  // Plants
  // =============================================================

  plantAt(lane, col) {
    return this.plants.find(p => p.lane === lane && p.col === col);
  }

  // Put a plant in the garden. pop = grow in with a bounce.
  addPlant(key, lane, col, pop) {
    const info = key === 'sproutSlinger' ? SLINGER : PLANT_TYPES[key];
    const x = LAYOUT.gardenCols[col];
    const art = Art[key](this, this.night).setPosition(x, laneY(lane) - 4).setDepth(50 + lane);
    const plant = {
      key, info, lane, col, x, art,
      alive: true,
      munchLeft: info.munchMs || MUNCH.defaultMs, // milliseconds of munching it can take
      readyAt: 0,                                  // when its power can be used again
      timer: null,
      charge: 0,                                   // right answers stored up (Bubble Truffle)
    };

    // gentle breathing, so every plant looks alive
    const breathe = () => this.tweens.add({
      targets: art, scaleY: PLANT_SCALE * 1.05, duration: 900 + lane * 120 + col * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
    if (pop) {
      art.setScale(0);
      this.tweens.add({ targets: art, scale: PLANT_SCALE, duration: 400, ease: 'Back.easeOut', onComplete: () => { if (plant.alive) breathe(); } });
    } else {
      art.setScale(PLANT_SCALE);
      breathe();
    }

    if (key === 'tickleTulip') {
      this.tweens.add({ targets: art.feather, angle: { from: -25, to: 25 }, duration: 250, yoyo: true, repeat: -1 });
    }
    if (info.coinEveryMs) { // Coin Cabbage and Sunny Sunflower
      plant.timer = this.time.addEvent({ delay: info.coinEveryMs, loop: true, callback: () => this.makeCoins(plant) });
    }

    this.plants.push(plant);
    this.refreshShop();
    return plant;
  }

  // Take a plant out of the garden. how = 'eaten', 'popped' or 'dug'.
  removePlant(plant, how) {
    if (!plant.alive) return;
    plant.alive = false;
    Phaser.Utils.Array.Remove(this.plants, plant);
    if (plant.timer) plant.timer.remove();
    const art = plant.art;
    this.tweens.killTweensOf(art);
    if (art.feather) this.tweens.killTweensOf(art.feather);
    if (art.lid) this.tweens.killTweensOf(art.lid);
    if (art.eyes) this.tweens.killTweensOf(art.eyes);

    if (how === 'dug') {        // hops out of the ground
      this.tweens.add({ targets: art, y: art.y - 70, angle: 25, alpha: 0, duration: 500, ease: 'Quad.easeOut', onComplete: () => art.destroy() });
    } else if (how === 'popped') { // spicy pop!
      this.burst(art.x, art.y - 20, 0xff7043);
      art.destroy();
    } else {                    // eaten
      this.crumbs(art.x, art.y - 10);
      this.tweens.add({ targets: art, scale: 0, angle: 60, duration: 350, onComplete: () => art.destroy() });
    }

    if (plant.key === 'sproutSlinger') this.regrowSlinger(plant.lane);
    this.refreshShop();
  }

  // An eaten Sprout Slinger grows back after a while.
  regrowSlinger(lane) {
    const x = LAYOUT.gardenCols[0];
    const seed = Art.seedling(this).setPosition(x, laneY(lane) + 28).setDepth(45);
    this.tweens.add({ targets: seed, scaleY: 1.25, duration: 500, yoyo: true, repeat: -1 });
    this.time.delayedCall(SLINGER.regrowMs, () => {
      seed.destroy();
      if (this.finished || this.plantAt(lane, 0)) return;
      Sound.plant();
      this.addPlant('sproutSlinger', lane, 0, true);
      floatText(this, x + 30, laneY(lane) - 60, "I'm back!", { size: 24, color: '#c5e1a5' });
    });
  }

  // Coin Cabbage and Sunny Sunflower make coins every so often.
  makeCoins(plant) {
    if (this.finished || !plant.alive) return;
    this.tweens.add({ targets: plant.art, scaleX: PLANT_SCALE * 0.9, duration: 120, yoyo: true });
    floatText(this, plant.x, plant.art.y - 60, plant.info.coinWord, { size: 24, color: '#c5e1a5' });
    this.earnCoins(plant.info.coins, plant.x, plant.art.y - 40);
  }

  // Plants and mushrooms with powers use their powers when a creature is in range.
  updatePlantPowers(time) {
    for (const p of this.plants) {
      if (time < p.readyAt) continue;
      if (p.key === 'bubbleBean') this.bubbleBeanPower(p, time);
      else if (p.key === 'tangleVine') this.vinePower(p, time);
      else if (p.key === 'flipTop') this.flipTopPower(p, time);
      else if (p.key === 'sneezyPuff') this.sneezyPower(p, time);
      else if (p.key === 'boogieCap') this.boogiePower(p, time);
      else if (p.key === 'bubbleTruffle') this.trufflePower(p, time);
    }
  }

  // Can a plant power grab this creature right now?
  canGrab(c, lane, time) {
    return c.lane === lane && c.mode !== 'dying' && c.mode !== 'floating' && !c.entering && !c.jumping && !c.frozen && !c.pushing && !c.hopping && !c.isHeld(time);
  }

  // Bubble Bean: floats a close creature back down the lane.
  bubbleBeanPower(p, time) {
    const info = PLANT_TYPES.bubbleBean;
    const victim = this.creatures.find(c => this.canGrab(c, p.lane, time) && c.x < info.triggerX && c.x > p.x - 20);
    if (!victim) return;
    p.readyAt = time + info.cooldownMs;
    Sound.bubble();
    this.tweens.add({ targets: p.art, scaleX: PLANT_SCALE * 1.3, duration: 120, yoyo: true });
    victim.bubbleBack(info.pushBack);
  }

  // Tangle Vine: shoots a vine at the closest creature in its lane.
  vinePower(p, time) {
    const info = PLANT_TYPES.tangleVine;
    let victim = null;
    for (const c of this.creatures) {
      if (!this.canGrab(c, p.lane, time) || c.x <= p.x || c.x > info.rangeX) continue;
      if (!victim || c.x < victim.x) victim = c;
    }
    if (!victim) return;
    p.readyAt = time + info.cooldownMs;
    this.shootVine(p, victim, info.trapMs);
  }

  // A wiggly vine grows from the plant to the creature, ties it up, then pulls back.
  shootVine(p, c, trapMs) {
    Sound.vine();
    this.tweens.add({ targets: p.art, scaleX: PLANT_SCALE * 1.25, duration: 120, yoyo: true });
    const g = this.add.graphics().setDepth(2000);
    const sx = p.x + 30, sy = p.art.y - 26;
    const tw = { t: 0 };
    const draw = () => {
      const ex = sx + (c.x - sx) * tw.t, ey = sy + (c.y - 10 - sy) * tw.t;
      g.clear();
      g.lineStyle(6, 0x2e7d32);
      g.beginPath(); g.moveTo(sx, sy);
      for (let i = 1; i <= 16; i++) {
        const f = i / 16;
        g.lineTo(sx + (ex - sx) * f, sy + (ey - sy) * f + Math.sin(f * Math.PI * 6) * 7 * tw.t);
      }
      g.strokePath();
      g.fillStyle(0x66bb6a); g.fillCircle(ex, ey, 8);
    };
    this.tweens.add({
      targets: tw, t: 1, duration: 350, onUpdate: draw,
      onComplete: () => {
        if (c.active && c.mode !== 'dying') c.trap(trapMs);
        this.tweens.add({ targets: tw, t: 0, delay: 150, duration: 300, onUpdate: draw, onComplete: () => g.destroy() });
      },
    });
  }

  // Flip-Top Pumpkin: its lid bounces down the lane and lands on creatures' eyes.
  flipTopPower(p, time) {
    const info = PLANT_TYPES.flipTop;
    if (!this.creatures.some(c => this.canGrab(c, p.lane, time) && c.x > p.x && c.x <= info.rangeX)) return;
    p.readyAt = time + info.cooldownMs;
    Sound.boing();
    this.tweens.add({ targets: p.art, scaleX: PLANT_SCALE * 1.2, duration: 120, yoyo: true });

    // the plant's own lid is gone until a new one grows
    p.art.lid.setScale(0);
    this.time.delayedCall(info.cooldownMs - 500, () => {
      if (p.alive) this.tweens.add({ targets: p.art.lid, scale: 1, duration: 450, ease: 'Back.easeOut' });
    });

    const startX = p.x + 10, floorY = laneY(p.lane) + 25;
    const lid = Art.pumpkinLid(this).setPosition(startX, floorY - 70).setDepth(2000);
    const tw = { x: startX }, endX = GAME_WIDTH + 60;
    const hit = [];
    const flight = this.tweens.add({
      targets: tw, x: endX, duration: (endX - startX) / info.lidSpeed * 1000,
      onUpdate: () => {
        lid.x = tw.x;
        lid.y = floorY - Math.abs(Math.cos((tw.x - startX) / 70)) * 70; // bounce, bounce, bounce
        lid.angle = (tw.x - startX) * 0.8;
        const c = this.creatures.find(o => !hit.includes(o) && o.active && o.mode !== 'dying' && !o.entering &&
          o.lane === p.lane && o.x > p.x && Math.abs(o.x - tw.x) < 30);
        if (!c) return;
        hit.push(c);
        c.blind(info.blindMs);
        Sound.bonk();
        this.burst(lid.x, lid.y, 0xffa726);
        if (hit.length >= info.maxHits) { flight.stop(); lid.destroy(); }
      },
      onComplete: () => lid.destroy(),
    });
  }

  // ---------- night mushrooms ----------

  // Sneezy Puff: purple spores drift over, and the creature sneezes itself backwards.
  sneezyPower(p, time) {
    const info = PLANT_TYPES.sneezyPuff;
    const victim = this.creatures.find(c => this.canGrab(c, p.lane, time) && c.x > p.x && c.x < p.x + info.reach);
    if (!victim) return;
    p.readyAt = time + info.cooldownMs;
    Sound.poof();
    this.tweens.add({ targets: p.art, scaleX: PLANT_SCALE * 1.3, duration: 120, yoyo: true });
    for (let i = 0; i < 10; i++) {
      const s = this.add.circle(p.x + 25, p.art.y - 10, Phaser.Math.Between(5, 10), Phaser.Utils.Array.GetRandom([0xab47bc, 0xce93d8, 0x8e24aa]), 0.85).setDepth(2000);
      this.tweens.add({
        targets: s, x: victim.x + Phaser.Math.Between(-25, 25), y: victim.y + Phaser.Math.Between(-50, 10), alpha: 0.2,
        delay: i * 25, duration: 450, onComplete: () => s.destroy(),
      });
    }
    this.time.delayedCall(550, () => {
      if (!this.finished && victim.active && this.canGrab(victim, victim.lane, this.time.now)) victim.sneeze(info.pushBack);
    });
  }

  // Boogie Mushroom: everyone in its lane dances on the spot.
  boogiePower(p, time) {
    const info = PLANT_TYPES.boogieCap;
    const dancers = this.creatures.filter(c => this.canGrab(c, p.lane, time) && c.x > p.x && c.x <= info.rangeX);
    if (!dancers.length) return;
    p.readyAt = time + info.cooldownMs;
    Sound.boogie();
    this.tweens.add({ targets: p.art.eyes, scale: 1.5, duration: 250, yoyo: true, repeat: 2 });
    dancers.forEach(c => c.dance(info.danceMs));
  }

  // A right answer fills one dot on the fullest Bubble Truffle that still has room.
  chargeTruffle() {
    const needed = PLANT_TYPES.bubbleTruffle.chargesNeeded;
    const p = this.plants.filter(q => q.key === 'bubbleTruffle' && q.charge < needed).sort((a, b) => b.charge - a.charge)[0];
    if (!p) return;
    this.setCharge(p, p.charge + 1);
    Sound.bubble();
    if (p.charge === needed) floatText(this, p.x, p.art.y - 60, 'Full!', { size: 26, color: '#b3e5fc' });
  }

  setCharge(p, n) {
    p.charge = n;
    if (p.art.showCharge) p.art.showCharge(n);
  }

  // Bubble Truffle: once it's full, a bubble carries a creature up, pops, and
  // the creature drops and is knocked out. (A boss is too big: it loses one hit.)
  trufflePower(p, time) {
    const info = PLANT_TYPES.bubbleTruffle;
    if (p.charge < info.chargesNeeded) return;
    const inReach = this.creatures.filter(c => this.canGrab(c, p.lane, time) && c.x > p.x && c.x <= info.rangeX);
    const victim = inReach.sort((a, b) => a.x - b.x)[0];
    if (!victim) return;
    this.setCharge(p, 0);
    Sound.bubble();
    this.tweens.add({ targets: p.art, scaleX: PLANT_SCALE * 1.3, duration: 120, yoyo: true });
    const b = this.add.circle(p.x + 20, p.art.y - 30, 14, 0x81d4fa, 0.5).setStrokeStyle(3, 0xffffff).setDepth(2000);
    this.tweens.add({
      targets: b, x: victim.x, y: victim.y - 20, scale: 2.5, duration: 400,
      onComplete: () => {
        b.destroy();
        if (this.finished) return;
        if (!victim.active || !this.canGrab(victim, victim.lane, this.time.now)) { // too late: keep the bubble for next time
          if (p.alive) this.setCharge(p, info.chargesNeeded);
          return;
        }
        this.floatAway(victim);
      },
    });
  }

  floatAway(c) {
    if (c === this.target) {
      this.target = null;
      c.setTarget(false);
      // the question is about to change: ignore taps meant for the old one
      this.busy = true;
      this.time.delayedCall(700, () => { this.busy = false; });
    }
    c.floatUp(() => {
      if (this.finished) return;
      Sound.bonk();
      this.burst(c.x, c.y, 0x81d4fa);
      this.addScore(PLANT_TYPES.bubbleTruffle.points);
      if (c.info.boss && !c.hit()) {
        c.resumeWalking();
        c.wobbleHit();
      } else {
        c.knockout(() => Phaser.Utils.Array.Remove(this.creatures, c));
      }
    });
  }

  // Tickle Tulip: a little feather flies over and the creature giggles.
  tickle(tulip, c) {
    const f = this.add.graphics().setPosition(tulip.x + 20, tulip.art.y).setDepth(2000);
    f.fillStyle(0xffe066); f.fillEllipse(0, 0, 30, 10);
    f.lineStyle(2, 0xe0a800); f.lineBetween(-15, 0, 15, 0);
    this.tweens.add({
      targets: f, x: c.x, y: c.y - 30, angle: 720, duration: 600, ease: 'Sine.easeInOut',
      onComplete: () => {
        f.destroy();
        if (c.active && c.mode !== 'dying') c.say('hee hee!', '#f8bbd0');
      },
    });
  }

  // How fast a creature moves (and munches) right now. 1 = full speed.
  speedFactor(c, time) {
    let factor = 1;
    const tulip = this.plants.find(p => p.key === 'tickleTulip' && p.lane === c.lane);
    if (tulip && (c.mode === 'walking' || c.mode === 'munching') && c.x < GAME_WIDTH - 100) {
      factor *= PLANT_TYPES.tickleTulip.slowFactor;
      if (time > c.nextGiggleAt) {
        c.nextGiggleAt = time + 3000;
        this.tickle(tulip, c);
      }
    }
    return factor;
  }

  // =============================================================
  // Munching
  // =============================================================

  // The next plant a creature will reach: the closest plant ahead of it in its lane.
  nextPlant(c) {
    let best = null;
    for (const p of this.plants) {
      if (p.lane !== c.lane || p.x + MUNCH.reach > c.x + 2) continue;
      if (!best || p.x > best.x) best = p;
    }
    return best;
  }

  updateMunch(c, munchDelta, time) {
    const p = c.food;
    if (!p || !p.alive) { c.stopMunch(); return; } // dug up or already gone
    if (c.frozen || c.pushing) return;
    p.munchLeft -= munchDelta;

    if (time >= c.nextMunchFx) {
      c.nextMunchFx = time + 900;
      Sound.munch();
      this.crumbs(p.x + 20, p.art.y - 15, 4);
      this.tweens.add({ targets: p.art, angle: { from: -6, to: 6 }, duration: 80, yoyo: true, repeat: 1, onComplete: () => { if (p.alive) p.art.setAngle(0); } });
      if (p.key === 'sturdySpud' && Math.random() < 0.3) floatText(this, p.x, p.art.y - 60, 'Too tough!', { size: 22 });
    }

    if (p.munchLeft > 0) return;
    c.stopMunch();
    if (p.key === 'zingPepper') {
      this.removePlant(p, 'popped');
      Sound.spicy();
      c.spicyRun(PLANT_TYPES.zingPepper.sendBackTo);
    } else {
      this.removePlant(p, 'eaten');
      Sound.gulp();
      c.say('Gulp!');
    }
  }

  // Little bits of leaf flying off a plant.
  crumbs(x, y, n = 8) {
    for (let i = 0; i < n; i++) {
      const bit = this.add.circle(x, y, Phaser.Math.Between(3, 6), Phaser.Utils.Array.GetRandom([0x6fd35a, 0x3c8d2f, 0xa8e07f])).setDepth(2000);
      this.tweens.add({
        targets: bit, x: x + Phaser.Math.Between(-40, 40), y: y + Phaser.Math.Between(-40, 10), alpha: 0,
        duration: 500, onComplete: () => bit.destroy(),
      });
    }
  }

  // =============================================================
  // Creatures
  // =============================================================

  makeProblem(creature) {
    const p = Problems.make(this.round.problem, {
      kind: creature.info.boss ? 'bat' : null, // (only used by counting problems)
      avoid: this.lastAnswer,
    });
    this.lastAnswer = p.answer;
    return p;
  }

  spawn(key) {
    const boss = CREATURE_TYPES[key].boss;
    let lane = boss ? Math.floor(LANES / 2) : Phaser.Math.Between(0, LANES - 1);
    if (!boss && lane === this.lastLane) lane = (lane + Phaser.Math.Between(1, LANES - 1)) % LANES;
    this.lastLane = lane;

    const c = new Creature(this, key, lane);
    c.setProblem(this.makeProblem(c));
    this.creatures.push(c);
    // Slide in quickly so the question can be answered right away.
    this.tweens.add({ targets: c, x: LAYOUT.entryX, duration: 600, ease: 'Quad.easeOut', onComplete: () => { c.entering = false; } });
    Sound.spawn();
    floatText(this, GAME_WIDTH - 150, laneY(lane) - 50, CREATURE_TYPES[key].name + '!', { size: 30, hold: 1200 });
  }

  updateSpawning(time) {
    const list = this.round.creatures;
    const alive = this.creatures.filter(c => c.mode !== 'dying').length;

    // Everyone has come and gone: round complete!
    if (this.spawnIndex >= list.length) {
      if (this.creatures.length === 0) this.roundComplete();
      return;
    }

    // Empty lawn? Don't keep him waiting long.
    if (alive === 0 && this.spawnIndex > 0) this.nextSpawnAt = Math.min(this.nextSpawnAt, time + 800);
    if (time < this.nextSpawnAt || alive >= this.round.maxOnScreen) return;

    const key = list[this.spawnIndex];
    if (CREATURE_TYPES[key].boss) {
      if (this.creatures.length > 0) return; // boss waits for an empty lawn
      if (!this.bossAnnounced) {
        this.bossAnnounced = true;
        this.banner(`Here comes\n${CREATURE_TYPES[key].name}!`);
        Speech.say(`Here comes ${CREATURE_TYPES[key].name}!`);
        this.nextSpawnAt = time + 2500;
        return;
      }
    }
    this.spawn(key);
    this.spawnIndex++;
    this.nextSpawnAt = time + this.round.spawnGapMs;
  }

  // The target is the creature closest to the garden. We keep the same
  // target until it's knocked out, so the question never jumps around.
  // A creature can be the target as soon as it appears.
  updateTarget() {
    if (this.target && this.target.active && this.target.mode !== 'dying') return;
    let best = null;
    for (const c of this.creatures) {
      if (c.mode === 'dying' || c.mode === 'floating') continue;
      if (!best || c.x < best.x) best = c;
    }
    this.target = best;
    if (best) {
      best.setTarget(true);
      this.announceProblem();
    } else if (!this.finished) {
      this.setPrompt(this.spawnIndex === 0 ? 'Get ready!' : 'Here they come...');
    }
  }

  // =============================================================
  // Answering
  // =============================================================

  handleAnswer(n, button) {
    Sound.tap();
    if (this.busy || !this.target || this.finished) return;
    this.stats.tries++;
    const problem = this.target.problem;
    const firstTry = !problem.tried;
    MathLog.record(problem, n); // remembers the most missed ones
    problem.tried = true;
    if (n === problem.answer) {
      this.addScore(SCORING.correct + (firstTry ? SCORING.firstTry : 0));
      this.onCorrect();
    } else {
      this.onWrong(button);
    }
  }

  onCorrect() {
    const c = this.target;
    this.busy = true;
    c.frozen = true;
    this.stats.correct++;
    this.wrongInARow = 0;
    this.chargeTruffle();
    Sound.correct();
    floatText(this, c.signX(), c.y - 85, Phaser.Utils.Array.GetRandom(PRAISE), { size: 36, color: '#fff176' });
    this.earnCoins(ECONOMY.coinsPerCorrect, c.signX(), c.y - 20);

    this.fireVeggie(c, () => {
      Sound.bonk();
      if (c.hit()) {
        this.target = null;
        c.knockout(() => Phaser.Utils.Array.Remove(this.creatures, c));
      } else {
        // Needs more answers (Mummy Wobbler and the bosses): new problem, same creature.
        c.wobbleHit();
        c.setProblem(this.makeProblem(c));
        c.frozen = false;
        this.announceProblem();
      }
      this.busy = false;
    });
  }

  // Wrong answer: the creature hops toward the garden. No buzzer.
  onWrong(button) {
    const c = this.target;
    this.tweens.add({ targets: button, angle: { from: -8, to: 8 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => button.setAngle(0) });

    if (WRONG.showHints) {
      floatText(this, c.signX(), c.y - 85, c.problem.hintText, { size: 30, color: '#b3e5fc', hold: 1200 });
      Speech.say(c.problem.hintText);
      c.showHint();
    } else {
      floatText(this, c.signX(), c.y - 85, 'Try again!', { size: 30, color: '#ffffff', hold: 800 });
    }

    if (c.hopping || c.jumping) return; // already in the air (so a double tap doesn't count twice)
    this.wrongInARow++;
    // How far can it hop? Not past the plant it would munch, or the creature ahead.
    let toX = c.x;
    if (c.mode === 'walking' && !c.entering && !c.pushing && !c.isHeld(this.time.now)) {
      const stopX = this.stopXFor(this.nextPlant(c));
      toX = Math.min(c.x, Math.max(c.x - WRONG.jumpForward * this.wrongInARow, stopX, this.blockX(c)));
    }
    c.jumpForward(toX, this.wrongInARow); // (munching, tied up or sliding in: it hops in place)
  }

  // The Sprout Slinger closest to this lane (its own, unless it was eaten).
  slingerFor(lane) {
    let best = null;
    for (const p of this.plants) {
      if (p.key !== 'sproutSlinger') continue;
      if (!best || Math.abs(p.lane - lane) < Math.abs(best.lane - lane)) best = p;
    }
    return best;
  }

  // A Sprout Slinger spits a veggie out of its mouth at the creature.
  fireVeggie(c, onHit) {
    const plant = this.slingerFor(c.lane);
    let sx = 20, sy = laneY(c.lane) - 30; // (if every slinger was eaten, it flies in from the edge)
    if (plant) {
      this.tweens.add({ targets: plant.art, scaleX: PLANT_SCALE * 1.3, duration: 90, yoyo: true });
      sx = plant.x + 42; sy = plant.art.y - 20;
    }
    Sound.launch();

    const v = Art.veggie(this).setPosition(sx, sy).setDepth(2000);
    const tw = { t: 0 };
    this.tweens.add({
      targets: tw, t: 1, duration: 550,
      // follow the creature even if it moves, in a nice arc
      onUpdate: () => {
        const tx = c.x - 10, ty = c.y - 20;
        v.x = sx + (tx - sx) * tw.t;
        v.y = sy + (ty - sy) * tw.t - Math.sin(Math.PI * tw.t) * 90;
        v.angle = tw.t * 540;
      },
      onComplete: () => {
        this.burst(v.x, v.y);
        v.destroy();
        onHit();
      },
    });
  }

  // Little star-burst when a veggie lands.
  burst(x, y, color = 0xffd23f) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const p = this.add.circle(x, y, 6, color).setDepth(2000);
      this.tweens.add({ targets: p, x: x + Math.cos(a) * 50, y: y + Math.sin(a) * 50, alpha: 0, scale: 0.3, duration: 400, onComplete: () => p.destroy() });
    }
  }

  // =============================================================
  // Main loop
  // =============================================================

  update(time, delta) {
    if (this.finished) return;
    this.updateSpawning(time);

    for (const c of this.creatures) {
      if (c.mode === 'dying' || c.mode === 'floating') continue;
      c.updateSignSide();
      if (c.vines && !c.isTrapped(time)) c.untangle();
      if (c.blindfold && !c.isBlind(time)) c.seeAgain();
      if (c.dancing && !c.isDancing(time)) c.stopDancing();

      const factor = this.speedFactor(c, time);
      if (c.isHeld(time)) continue; // tied up by a vine, can't see, or dancing

      if (c.mode === 'munching') {
        this.updateMunch(c, delta * factor, time);
        continue;
      }

      // Walk up to the next plant in the lane (or, if it's all eaten, the edge).
      const food = this.nextPlant(c);
      if (c.update(time, delta, factor, this.stopXFor(food), this.blockX(c))) {
        if (food) { c.startMunch(food); continue; }
        c.arrive();
        this.loseGame();
        return;
      }
    }

    this.updatePlantPowers(time);
    this.updateTarget();
  }

  // Where a creature stops: next to the plant it will munch, or at the
  // left edge if every plant in its lane is gone.
  stopXFor(food) {
    return food ? food.x + MUNCH.reach : LAYOUT.loseX;
  }

  // Creatures in the same lane line up instead of walking through each
  // other, so their signs never cover one another. Returns the closest
  // x this creature may walk to (-Infinity if the lane ahead is clear).
  blockX(c) {
    let block = -Infinity;
    for (const other of this.creatures) {
      if (other === c || other.mode === 'dying' || other.lane !== c.lane || other.x >= c.x) continue;
      // the creature ahead holds its sign on its back: leave room for it
      const gap = LAYOUT.queueGap + (other.signBehind && !c.signBehind ? LAYOUT.signBehindGap : 0);
      block = Math.max(block, other.x + gap);
    }
    return block;
  }

  // A creature got all the way through. Off to the try-again screen.
  loseGame() {
    this.finished = true;
    this.selected = null;
    this.setPrompt('Oh no!');
    Sound.uhOh();
    Speech.say('Oh no! The creatures got into the garden!');
    this.banner('Oh no!\nThey got in!');
    this.time.delayedCall(2200, () => this.scene.start('Lose', {
      round: this.roundIndex,
      mode: this.mode,
      coins: this.roundStart.coins,
      plants: this.roundStart.plants,
      score: this.roundStart.score,     // where the score goes back to
      correct: this.roundStart.correct,
      seconds: this.roundStart.seconds,
      lostScore: this.score,            // what he had when the round was lost
      runId: this.runId,
    }));
  }

  finishLevel() {
    this.finished = true;
    Progress.clear(this.mode); // the next game starts from round 1
    this.setPrompt('You did it!');
    Sound.fanfare();
    Speech.say('Hooray! You saved the garden!');
    this.time.delayedCall(1800, () => this.scene.start('Win', {
      correct: this.stats.correct,
      coins: this.coins,
      score: this.score,
      runId: this.runId,
      mode: this.mode,
      seconds: this.secondsPlayed(),
    }));
  }
}
