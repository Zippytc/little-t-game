// =============================================================
// GameScene.js - The garden, the creatures and the number pad.
//
// How a turn works:
//   1. Creatures walk in from the right, each holding a problem.
//   2. The one closest to the garden is the target (its sign glows,
//      and its question is shown big at the top).
//   3. Tap the right number -> a Sprout Slinger launches a veggie,
//      the creature is knocked out and you earn sunshine coins.
//   4. Tap a wrong number -> the creature slows down and its sign
//      counts along with you. Nothing bad happens.
//   5. Spend coins in the shop (top right) on defender plants.
// =============================================================

class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) {
    this.levelIndex = (data && data.level) || 0;
    this.level = LEVELS[this.levelIndex];
  }

  create() {
    // ----- game state -----
    this.coins = ECONOMY.startCoins;
    this.creatures = [];
    this.target = null;        // the creature we're answering
    this.busy = false;         // true while a veggie is in the air
    this.spawnIndex = 0;       // next creature in the level's list
    this.nextSpawnAt = this.time.now + 2500;
    this.lastLane = -1;
    this.lastAnswer = null;
    this.bossAnnounced = false;
    this.finished = false;
    this.selectedPlant = null; // shop item picked, waiting for a garden spot
    this.extraPlants = [null, null, null];
    this.stats = { correct: 0, tries: 0, startedAt: this.time.now };

    this.drawBackground();
    this.createPlants();
    this.createTopBar();
    this.createShop();
    this.createNumberPad();
    this.setPrompt('Get ready!');
    this.banner(this.level.name);
  }

  // =============================================================
  // Building the screen
  // =============================================================

  drawBackground() {
    const g = this.add.graphics();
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
    // garden soil on the left
    const soilW = LAYOUT.fenceX - 20, soilH = LANES * LAYOUT.laneHeight;
    g.fillStyle(0x9c6b3f); g.fillRect(0, LAYOUT.laneTop, soilW, soilH);
    g.fillStyle(0x8a5c34);
    for (let i = 0; i < 60; i++) {
      g.fillCircle(Phaser.Math.Between(5, soilW - 5), Phaser.Math.Between(LAYOUT.laneTop + 5, LAYOUT.padTop - 5), Phaser.Math.Between(2, 4));
    }
    // white picket fence
    const fx = LAYOUT.fenceX - 14;
    g.fillStyle(0xe0d6c0); g.fillRect(fx - 2, LAYOUT.laneTop, 6, soilH);
    for (let y = LAYOUT.laneTop + 6; y < LAYOUT.padTop - 20; y += 30) {
      g.fillStyle(0xffffff); g.fillRoundedRect(fx - 8, y, 18, 24, 8);
      g.lineStyle(2, 0xc9bea5); g.strokeRoundedRect(fx - 8, y, 18, 24, 8);
    }
    // number pad area
    g.fillStyle(0xf6e3b4); g.fillRect(0, LAYOUT.padTop, GAME_WIDTH, GAME_HEIGHT - LAYOUT.padTop);
    g.fillStyle(0xd9b77a); g.fillRect(0, LAYOUT.padTop, GAME_WIDTH, 5);
  }

  createPlants() {
    this.slingers = [];
    this.slots = [];
    for (let lane = 0; lane < LANES; lane++) {
      const y = laneY(lane);

      // The Sprout Slinger that launches veggies in this lane.
      const s = Art.sproutSlinger(this).setPosition(LAYOUT.slingerX, y - 5).setScale(1.2).setDepth(50 + lane);
      this.tweens.add({ targets: s, scaleY: 1.26, duration: 900 + lane * 120, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.slingers.push(s);

      // An empty garden spot for a bought plant (shown while shopping).
      const slot = this.add.container(LAYOUT.slotX, y).setDepth(40).setVisible(false);
      const ring = this.add.graphics();
      ring.fillStyle(0xffffff, 0.25); ring.fillCircle(0, 0, 42);
      ring.lineStyle(4, 0xffffff, 0.9); ring.strokeCircle(0, 0, 42);
      const plus = this.add.text(0, 0, '+', { fontFamily: FONT, fontSize: '52px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
      slot.add([ring, plus]);
      this.tweens.add({ targets: slot, scale: 1.12, duration: 450, yoyo: true, repeat: -1 });
      this.slots.push(slot);

      const zone = this.add.zone(LAYOUT.slotX, y, 120, LAYOUT.laneHeight - 10).setInteractive({ useHandCursor: true }).setDepth(41);
      zone.on('pointerdown', () => this.tryPlant(lane));
    }
  }

  createTopBar() {
    // Sunshine coin counter (top left)
    this.coinIcon = Art.sunCoin(this, 24).setPosition(48, 50).setDepth(1000);
    this.coinText = this.add.text(84, 50, String(this.coins), {
      fontFamily: FONT, fontSize: '46px', fontStyle: 'bold', color: '#ffffff', stroke: '#c77800', strokeThickness: 7,
    }).setOrigin(0, 0.5).setDepth(1000);

    // The big question (top middle). Tap it to hear it again.
    const px = 500, w = 520, h = 80;
    const box = this.add.graphics().setDepth(1000);
    box.fillStyle(0xffffff, 0.95); box.fillRoundedRect(px - w / 2, 50 - h / 2, w, h, 22);
    box.lineStyle(5, 0x4fc3f7); box.strokeRoundedRect(px - w / 2, 50 - h / 2, w, h, 22);
    this.promptText = this.add.text(px, 50, '', {
      fontFamily: FONT, fontSize: '46px', fontStyle: 'bold', color: '#2b4a6f',
    }).setOrigin(0.5).setDepth(1001);
    this.add.zone(px, 50, w, h).setInteractive().setDepth(1002).on('pointerdown', () => this.readAloud());

    // Speaker button (off by default)
    if (Speech.supported) this.createSpeakerButton(805, 50);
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

  createShop() {
    this.shopCards = {};
    Object.keys(PLANT_TYPES).forEach((key, i) => {
      const x = 938 + i * 132, y = 50, w = 124, h = 88;
      const c = this.add.container(x, y).setDepth(1000);
      const bg = this.add.graphics();
      const icon = Art[key](this).setScale(0.6).setPosition(-30, -2);
      const coin = Art.sunCoin(this, 11).setPosition(24, -18);
      const price = this.add.text(24, 16, String(PLANT_TYPES[key].cost), {
        fontFamily: FONT, fontSize: '30px', fontStyle: 'bold', color: '#5d4037',
      }).setOrigin(0.5);
      const zone = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
      c.add([bg, icon, coin, price, zone]);
      zone.on('pointerdown', () => this.selectPlant(key));
      this.shopCards[key] = { container: c, bg, w, h };
    });
    this.refreshShop();
  }

  // Redraw shop cards: greyed out if you can't afford it, gold if picked.
  refreshShop() {
    for (const [key, card] of Object.entries(this.shopCards)) {
      const affordable = this.coins >= PLANT_TYPES[key].cost;
      const selected = this.selectedPlant === key;
      const g = card.bg;
      g.clear();
      g.fillStyle(selected ? 0xfff3b0 : 0xffffff, 0.95);
      g.fillRoundedRect(-card.w / 2, -card.h / 2, card.w, card.h, 16);
      g.lineStyle(selected ? 6 : 3, selected ? 0xffb300 : 0x8bc34a);
      g.strokeRoundedRect(-card.w / 2, -card.h / 2, card.w, card.h, 16);
      card.container.setAlpha(affordable || selected ? 1 : 0.45);
    }
    // Empty garden spots only show while you're choosing where to plant.
    this.slots.forEach((slot, lane) => slot.setVisible(!!this.selectedPlant && !this.extraPlants[lane]));
  }

  createNumberPad() {
    const colors = [0xff6b6b, 0xff9f43, 0xf9c22e, 0x1dd1a1, 0x2ec4f1, 0x54a0ff, 0x7e57c2, 0xf368e0, 0x00b8a9, 0xee5253, 0x10ac84];
    const w = 104, h = 92, gap = 10;
    const total = 11 * w + 10 * gap;
    const startX = (GAME_WIDTH - total) / 2 + w / 2;
    const y = LAYOUT.padTop + (GAME_HEIGHT - LAYOUT.padTop) / 2 + 2;

    for (let n = 0; n <= 10; n++) {
      const c = this.add.container(startX + n * (w + gap), y).setDepth(1000);
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.18); g.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 22);
      g.fillStyle(colors[n]); g.fillRoundedRect(-w / 2, -h / 2, w, h, 22);
      g.fillStyle(0xffffff, 0.25); g.fillRoundedRect(-w / 2 + 8, -h / 2 + 6, w - 16, h * 0.32, 14);
      const t = this.add.text(0, 2, String(n), {
        fontFamily: FONT, fontSize: '60px', fontStyle: 'bold', color: '#ffffff', stroke: 'rgba(0,0,0,0.3)', strokeThickness: 6,
      }).setOrigin(0.5);
      const zone = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
      c.add([g, t, zone]);
      zone.on('pointerdown', () => {
        this.tweens.add({ targets: c, scale: 0.88, duration: 70, yoyo: true });
        this.handleAnswer(n, c);
      });
    }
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
    const t = this.add.text(GAME_WIDTH / 2 + 100, 330, text, {
      fontFamily: FONT, fontSize: '60px', fontStyle: 'bold', color: '#ffffff', stroke: '#2e7d32', strokeThickness: 10, align: 'center',
    }).setOrigin(0.5).setDepth(3000).setScale(0);
    this.tweens.add({ targets: t, scale: 1, duration: 400, ease: 'Back.easeOut' });
    this.tweens.add({ targets: t, alpha: 0, delay: 2000, duration: 500, onComplete: () => t.destroy() });
  }

  // =============================================================
  // Coins and the shop
  // =============================================================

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

  selectPlant(key) {
    Sound.tap();
    const info = PLANT_TYPES[key];
    if (this.selectedPlant === key) {
      this.selectedPlant = null; // tap again to cancel
    } else if (this.coins < info.cost) {
      floatText(this, this.shopCards[key].container.x, 120, `Need ${info.cost} coins`, { size: 24 });
      return;
    } else {
      this.selectedPlant = key;
      floatText(this, LAYOUT.slotX + 60, 140, 'Tap a garden spot!', { size: 28, color: '#fff59d', hold: 1200 });
    }
    this.refreshShop();
  }

  tryPlant(lane) {
    const key = this.selectedPlant;
    if (!key || this.extraPlants[lane]) return;
    const info = PLANT_TYPES[key];
    if (this.coins < info.cost) return;

    this.selectedPlant = null;
    this.setCoins(this.coins - info.cost);
    Sound.plant();

    const art = Art[key](this).setPosition(LAYOUT.slotX, laneY(lane) - 5).setDepth(50 + lane).setScale(0);
    this.tweens.add({ targets: art, scale: 1.2, duration: 400, ease: 'Back.easeOut' });
    floatText(this, LAYOUT.slotX, laneY(lane) - 75, info.name + '!', { size: 26 });

    const plant = { key, art, lane, readyAt: 0 };
    if (key === 'tickleTulip') {
      this.tweens.add({ targets: art.feather, angle: { from: -25, to: 25 }, duration: 250, yoyo: true, repeat: -1 });
    }
    if (key === 'coinCabbage') {
      this.time.addEvent({ delay: info.coinEveryMs, loop: true, callback: () => this.cabbageBurp(plant) });
    }
    this.extraPlants[lane] = plant;
    this.refreshShop();
  }

  cabbageBurp(plant) {
    if (this.finished) return;
    this.tweens.add({ targets: plant.art, scaleY: 0.9, duration: 120, yoyo: true });
    floatText(this, plant.art.x, plant.art.y - 70, 'Burp!', { size: 24, color: '#c5e1a5' });
    this.earnCoins(PLANT_TYPES.coinCabbage.coins, plant.art.x, plant.art.y - 40);
  }

  // Bubble Beans float nearby creatures back down the lane.
  updateBubbleBeans(time) {
    const info = PLANT_TYPES.bubbleBean;
    this.extraPlants.forEach((plant, lane) => {
      if (!plant || plant.key !== 'bubbleBean' || time < plant.readyAt) return;
      const victim = this.creatures.find(c =>
        c.lane === lane && c.mode !== 'dying' && !c.frozen && !c.pushing && !c.hopping && c.x < info.triggerX);
      if (!victim) return;
      plant.readyAt = time + info.cooldownMs;
      Sound.bubble();
      this.tweens.add({ targets: plant.art, scaleX: 1.45, duration: 120, yoyo: true });
      victim.bubbleBack(info.pushBack);
    });
  }

  // =============================================================
  // Creatures
  // =============================================================

  makeProblem(creature) {
    const progress = this.spawnIndex / Math.max(1, this.level.creatures.length - 1);
    const p = Problems.make(this.level, progress, {
      kind: creature.info.boss ? 'bat' : null,
      avoid: this.lastAnswer,
    });
    this.lastAnswer = p.answer;
    return p;
  }

  spawn(key) {
    const boss = CREATURE_TYPES[key].boss;
    let lane = boss ? 1 : Phaser.Math.Between(0, LANES - 1);
    if (!boss && lane === this.lastLane) lane = (lane + Phaser.Math.Between(1, LANES - 1)) % LANES;
    this.lastLane = lane;

    const c = new Creature(this, key, lane);
    c.setProblem(this.makeProblem(c));
    this.creatures.push(c);
    Sound.spawn();
    floatText(this, GAME_WIDTH - 150, laneY(lane) - 60, CREATURE_TYPES[key].name + '!', { size: 30, hold: 1200 });
  }

  updateSpawning(time) {
    const list = this.level.creatures;
    const alive = this.creatures.filter(c => c.mode !== 'dying').length;

    // Everyone has come and gone: level complete!
    if (this.spawnIndex >= list.length) {
      if (this.creatures.length === 0) this.finishLevel();
      return;
    }

    // Empty lawn? Don't keep him waiting long.
    if (alive === 0) this.nextSpawnAt = Math.min(this.nextSpawnAt, time + 1500);
    if (time < this.nextSpawnAt || alive >= this.level.maxOnScreen) return;

    const key = list[this.spawnIndex];
    if (CREATURE_TYPES[key].boss) {
      if (this.creatures.length > 0) return; // boss waits for an empty lawn
      if (!this.bossAnnounced) {
        this.bossAnnounced = true;
        this.banner('Here comes\nCount Countula!');
        Speech.say('Here comes Count Countula! Count the bats!');
        this.nextSpawnAt = time + 2500;
        return;
      }
    }
    this.spawn(key);
    this.spawnIndex++;
    this.nextSpawnAt = time + this.level.spawnGapMs;
  }

  // The target is the creature closest to the garden. We keep the same
  // target until it's knocked out, so the question never jumps around.
  updateTarget() {
    if (this.target && this.target.active && this.target.mode !== 'dying') return;
    let best = null;
    for (const c of this.creatures) {
      if (c.mode === 'dying' || c.x > GAME_WIDTH - 60) continue;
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
    if (n === this.target.problem.answer) this.onCorrect();
    else this.onWrong(button);
  }

  onCorrect() {
    const c = this.target;
    this.busy = true;
    c.frozen = true;
    this.stats.correct++;
    Sound.correct();
    floatText(this, c.x + SIGN.offsetX, c.y - 95, Phaser.Utils.Array.GetRandom(PRAISE), { size: 36, color: '#fff176' });
    this.earnCoins(ECONOMY.coinsPerCorrect, c.x + SIGN.offsetX, c.y - 20);

    this.fireVeggie(c, () => {
      Sound.bonk();
      if (c.hit()) {
        this.target = null;
        c.knockout(() => Phaser.Utils.Array.Remove(this.creatures, c));
      } else {
        // Needs more answers (Mummy Wobbler, Count Countula): new problem, same creature.
        c.wobbleHit();
        c.setProblem(this.makeProblem(c));
        c.frozen = false;
        this.announceProblem();
      }
      this.busy = false;
    });
  }

  // Gentle: the creature slows down and the sign counts along. No buzzer.
  onWrong(button) {
    const c = this.target;
    Sound.gentle();
    c.slowUntil = this.time.now + SLOW.wrongAnswerMs;
    this.tweens.add({ targets: button, angle: { from: -8, to: 8 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => button.setAngle(0) });
    floatText(this, c.x + SIGN.offsetX, c.y - 95, c.problem.hintText, { size: 30, color: '#b3e5fc', hold: 1200 });
    Speech.say(c.problem.hintText);
    c.showHint();
  }

  // The lane's Sprout Slinger lobs a veggie at the creature.
  fireVeggie(c, onHit) {
    const plant = this.slingers[c.lane];
    this.tweens.add({ targets: plant, scaleX: 1.45, duration: 90, yoyo: true });
    Sound.launch();

    const sx = plant.x + 45, sy = plant.y - 35;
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
  burst(x, y) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const p = this.add.circle(x, y, 6, 0xffd23f).setDepth(2000);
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
      if (c.mode === 'dying') continue;
      let factor = time < c.slowUntil ? SLOW.wrongAnswerFactor : 1;
      const plant = this.extraPlants[c.lane];
      if (plant && plant.key === 'tickleTulip' && c.mode === 'walking') {
        factor *= PLANT_TYPES.tickleTulip.slowFactor;
        if (time > c.nextGiggleAt && c.x < GAME_WIDTH - 100) {
          c.nextGiggleAt = time + 3000;
          c.say('hee hee!', '#f8bbd0');
        }
      }
      c.update(time, delta, factor, LAYOUT.stopX, this.blockX(c));
    }

    this.updateBubbleBeans(time);
    this.updateTarget();
  }

  // Creatures in the same lane line up instead of walking through each
  // other, so their signs never cover one another. Returns the closest
  // x this creature may walk to (-Infinity if the lane ahead is clear).
  blockX(c) {
    let block = -Infinity;
    for (const other of this.creatures) {
      if (other === c || other.mode === 'dying' || other.lane !== c.lane || other.x >= c.x) continue;
      block = Math.max(block, other.x + LAYOUT.queueGap);
    }
    return block;
  }

  finishLevel() {
    this.finished = true;
    this.setPrompt('You did it!');
    Sound.fanfare();
    Speech.say('Hooray! You saved the garden!');
    this.time.delayedCall(1800, () => this.scene.start('Win', {
      level: this.levelIndex,
      correct: this.stats.correct,
      coins: this.coins,
      seconds: Math.round((this.time.now - this.stats.startedAt) / 1000),
    }));
  }
}
