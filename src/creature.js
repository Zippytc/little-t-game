// =============================================================
// creature.js - The silly undead visitors.
//
// Each creature walks left along its lane holding up a sign with
// a math problem. The creature closest to the garden is the
// "target": its sign glows and the number buttons answer it.
//
// mode is one of:
//   'walking'  - heading for the garden
//   'munching' - eating a plant in its lane (GameScene runs the eating)
//   'waiting'  - got all the way through the garden: the game is lost
//   'floating' - up in a Bubble Truffle's bubble
//   'dying'    - playing its knock-out animation
//
// Once a creature climbs into the garden, its sign swings round to
// its back so it never covers the plants.
// =============================================================

// How high each creature's eyes are (where a pumpkin lid lands).
const EYE_Y = { bonejangles: -36, mummy: -30, booBuddy: -22, pumpkin: -14, countula: -54, baronButton: -58 };

class Creature extends Phaser.GameObjects.Container {
  constructor(scene, typeKey, lane) {
    super(scene, LAYOUT.spawnX, laneY(lane));
    scene.add.existing(this);

    this.typeKey = typeKey;
    this.info = CREATURE_TYPES[typeKey];
    this.lane = lane;
    this.hp = this.info.hp;
    this.mode = 'walking';
    this.frozen = false;   // true while a veggie is flying at it
    this.entering = true;  // sliding in from the edge (GameScene runs the slide)
    this.pushing = false;  // true while a Bubble Bean floats it back (or it runs from a Zing Pepper)
    this.hopping = false;  // Pumpkin Ghoul mid-hop
    this.jumping = false;  // mid-hop after a wrong answer
    this.isTarget = false;
    this.nextHopAt = scene.time.now + (this.info.hopEveryMs || 0);
    this.nextGiggleAt = 0;
    this.trappedUntil = 0; // tied up by a Tangle Vine until this time
    this.vines = null;     // the vine drawing while it's tied up
    this.blindUntil = 0;   // can't see until this time (Flip-Top Pumpkin)
    this.blindfold = null; // the pumpkin lid over its eyes
    this.danceUntil = 0;   // dancing until this time (Boogie Mushroom)
    this.dancing = false;
    this.food = null;      // the plant it is munching
    this.nextMunchFx = 0;
    this.signBehind = false;

    // The body drawing and the sign are separate so each can animate.
    this.art = Art[typeKey](scene);
    this.art.setScale(this.info.boss ? BOSS_SCALE : CREATURE_SCALE);
    this.sign = scene.add.container(SIGN.offsetX, SIGN.offsetY).setScale(SIGN.scale);
    this.sign.setAlpha(0.6);
    this.add([this.art, this.sign]);

    this.setDepth(100 + this.y);
    this.idleTween = this.makeIdleTween();
  }

  // ---------- animation helpers ----------

  // Each creature has its own little walk wiggle.
  makeIdleTween() {
    const s = this.scene, a = this.art;
    a.angle = 0; a.y = 0;
    switch (this.typeKey) {
      case 'bonejangles': return s.tweens.add({ targets: a, angle: { from: -4, to: 4 }, duration: 300, yoyo: true, repeat: -1 });
      case 'mummy':       return s.tweens.add({ targets: a, angle: { from: -7, to: 7 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      case 'booBuddy':    return s.tweens.add({ targets: a, y: { from: -6, to: 6 }, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      case 'pumpkin':     return s.tweens.add({ targets: a, y: { from: 0, to: -10 }, duration: 250, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
      default:            return s.tweens.add({ targets: a, angle: { from: -3, to: 3 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  say(text, color = '#ffffff') {
    floatText(this.scene, this.x, this.y - 75, text, { size: 28, color });
  }

  // ---------- the problem sign ----------

  setProblem(problem) {
    this.problem = problem;
    this.hintRunning = false;
    this.hintBits = [];
    this.sign.removeAll(true);

    const { width: w, height: h } = SIGN;
    this.board = this.scene.add.graphics();
    this.sign.add(this.board);
    this.drawBoard();

    this.items = [];
    if (problem.type !== 'counting') {
      // A sum like "3 + 4 = ?" in big letters. Dots show up only as a hint.
      const eq = this.scene.add.text(0, -22, problem.signText, {
        fontFamily: FONT, fontSize: '50px', fontStyle: 'bold', color: '#3a2a1a',
      }).setOrigin(0.5);
      eq.setScale(Math.min(1, (w - 20) / eq.width)); // shrink long ones like "13 − 5 = ?" to fit
      this.sign.add(eq);
      this.popSign();
      return;
    }

    const title = this.scene.add.text(0, -h / 2 + 22, problem.signText, {
      fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', color: '#3a2a1a',
    }).setOrigin(0.5);
    this.sign.add(title);

    // Things to count, in up to 2 rows of 5 (just like a ten-frame).
    const n = problem.count, perRow = 5, rows = Math.ceil(n / perRow);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / perRow), col = i % perRow;
      const inRow = Math.min(perRow, n - row * perRow);
      const x = (col - (inRow - 1) / 2) * 40;
      const y = rows === 1 ? 22 : 4 + row * 40;
      const item = Art.item(this.scene, problem.kind, 16).setPosition(x, y);
      this.sign.add(item);
      this.items.push(item);
    }
    this.popSign();
  }

  // Pop the new sign in.
  popSign() {
    this.stopPulse();
    this.sign.setScale(0.2 * SIGN.scale);
    this.scene.tweens.add({
      targets: this.sign, scale: SIGN.scale, duration: 350, ease: 'Back.easeOut',
      onComplete: () => { if (this.isTarget) this.startPulse(); },
    });
  }

  drawBoard() {
    const g = this.board, { width: w, height: h } = SIGN;
    if (!g) return;
    g.clear();
    g.fillStyle(0x8b5a2b); g.fillRect(-5, h / 2 - 4, 10, 22); // sign stick
    if (this.isTarget) { // golden glow around the sign we're answering
      g.fillStyle(0xffd23f); g.fillRoundedRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 22);
    }
    g.fillStyle(0xfff8e7); g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    g.lineStyle(4, this.isTarget ? 0xe09b00 : 0xa08060); g.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
  }

  setTarget(on) {
    if (this.isTarget === on) return;
    this.isTarget = on;
    this.drawBoard();
    this.sign.setAlpha(on ? 1 : 0.6);
    if (on) this.startPulse(); else this.stopPulse();
  }

  startPulse() {
    this.stopPulse();
    this.pulse = this.scene.tweens.add({ targets: this.sign, scale: SIGN.scale * 1.06, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  stopPulse() {
    if (this.pulse) { this.pulse.stop(); this.pulse = null; }
    this.sign.setScale(SIGN.scale);
  }

  // Sign in front on the lawn, on its back inside the garden.
  updateSignSide() {
    const behind = this.x < LAYOUT.signFlipX;
    if (behind === this.signBehind) return;
    this.signBehind = behind;
    this.scene.tweens.add({ targets: this.sign, x: behind ? -SIGN.offsetX : SIGN.offsetX, duration: 350, ease: 'Back.easeOut' });
  }

  // Where the sign is on the screen (for floating text).
  signX() { return this.x + this.sign.x; }

  // Hint after a wrong answer: count the things on the sign together,
  // one by one. Each gets a blue ring and the counter bubble shows 1, 2, 3...
  showHint() {
    if (this.problem.type !== 'counting') { this.showDotHint(); return; }
    if (this.hintRunning || !this.items || !this.items.length) return;
    this.hintRunning = true;
    const s = this.scene;
    const { bubble, label } = this.makeHintBubble();

    this.items.forEach((item, i) => {
      s.time.delayedCall(300 + i * 550, () => {
        if (!this.active || !item.active) return; // sign changed or creature gone
        label.setText(String(i + 1));
        s.tweens.add({ targets: bubble, scale: { from: 1.3, to: 1 }, duration: 200 });
        const ring = s.add.graphics();
        ring.fillStyle(0x4fc3f7, 0.3); ring.fillCircle(0, 0, 20);
        ring.lineStyle(3, 0x0288d1); ring.strokeCircle(0, 0, 20);
        ring.setPosition(item.x, item.y);
        this.sign.addAt(ring, 2); // behind the items
        this.hintBits.push(ring);
        s.tweens.add({ targets: item, scale: 1.5, duration: 150, yoyo: true });
        Sound.count(i);
        if (i === this.items.length - 1) this.hintRunning = false;
      });
    });
  }

  // A round counter bubble on the sign's corner. Clears any older hint.
  makeHintBubble() {
    const s = this.scene;
    (this.hintBits || []).forEach(b => b.destroy());
    this.hintBits = [];
    const bubble = s.add.container(SIGN.width / 2 - 2, -SIGN.height / 2 + 2);
    const bg = s.add.graphics();
    bg.fillStyle(0x4fc3f7); bg.fillCircle(0, 0, 26);
    bg.lineStyle(4, 0xffffff); bg.strokeCircle(0, 0, 26);
    const label = s.add.text(0, 0, '', { fontFamily: FONT, fontSize: '32px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
    bubble.add([bg, label]);
    this.sign.add(bubble);
    this.hintBits.push(bubble);
    return { bubble, label };
  }

  // Hint for a sum: dots appear under it, and we count them together.
  //   3 + 4: 3 blue dots and 4 orange dots, then count all 7.
  //   9 - 4: 9 dots, 4 get crossed out, then count the 5 that are left.
  showDotHint() {
    if (this.hintRunning) return;
    this.hintRunning = true;
    const s = this.scene, p = this.problem;
    const { bubble, label } = this.makeHintBubble();

    const n = p.op === '+' ? p.a + p.b : p.a;
    const perRow = 10, rows = Math.ceil(n / perRow);
    const dots = [];
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / perRow), col = i % perRow;
      const inRow = Math.min(perRow, n - row * perRow);
      const x = (col - (inRow - 1) / 2) * 20;
      const y = rows === 1 ? 32 : 22 + row * 24;
      const second = p.op === '+' && i >= p.a;
      const d = s.add.circle(x, y, 8.5, second ? 0xff9f43 : 0x29b6f6).setStrokeStyle(2, 0xffffff).setScale(0);
      this.sign.add(d);
      this.hintBits.push(d);
      dots.push(d);
      s.tweens.add({ targets: d, scale: 1, delay: i * 40, duration: 200, ease: 'Back.easeOut' });
    }

    let t = 300 + n * 40;
    let toCount = p.missing ? dots.slice(p.a) : dots; // 6 + ? = 13: count only the second lot
    if (p.op === '-') { // take away the last b dots, one by one
      for (let k = 0; k < p.b; k++) {
        const d = dots[n - 1 - k];
        s.time.delayedCall(t + k * 350, () => {
          if (!this.active || !d.active) return;
          d.setFillStyle(0xbdbdbd).setAlpha(0.5);
          const x = s.add.text(d.x, d.y, '×', { fontFamily: FONT, fontSize: '24px', fontStyle: 'bold', color: '#e53935' }).setOrigin(0.5);
          this.sign.add(x);
          this.hintBits.push(x);
          Sound.pop();
        });
      }
      t += p.b * 350 + 300;
      toCount = p.missing ? dots.slice(n - p.b) : dots.slice(0, n - p.b); // 14 - ? = 8: count the crossed-out ones
    }

    if (!toCount.length) { // everything was taken away: zero is left
      s.time.delayedCall(t, () => { if (label.active) label.setText('0'); this.hintRunning = false; });
      return;
    }
    toCount.forEach((d, i) => {
      s.time.delayedCall(t + i * 450, () => {
        if (!this.active || !d.active) return; // sign changed or creature gone
        label.setText(String(i + 1));
        s.tweens.add({ targets: bubble, scale: { from: 1.3, to: 1 }, duration: 200 });
        s.tweens.add({ targets: d, scale: 1.6, duration: 150, yoyo: true });
        Sound.count(i);
        if (i === toCount.length - 1) this.hintRunning = false;
      });
    });
  }

  // ---------- moving ----------

  // Called every frame by the GameScene.
  // speedFactor < 1 means slowed down. stopX is where it stops (next to
  // the plant it will munch). blockX is how far it may walk without
  // bumping the creature ahead. Returns true when it reaches stopX.
  update(time, delta, speedFactor, stopX, blockX = -Infinity) {
    if (this.mode !== 'walking' || this.frozen || this.pushing || this.entering || this.jumping) return false;
    const newX = this.x - this.info.speed * speedFactor * delta / 1000;
    // never walk into the creature ahead (and never jump backwards either)
    this.x = Math.max(newX, Math.min(this.x, blockX));

    // Pumpkin Ghoul hops to a neighbouring lane every few seconds.
    if (this.info.hopEveryMs && !this.hopping && time >= this.nextHopAt &&
        this.x < GAME_WIDTH - 100 && this.x > LAYOUT.signFlipX + 150) {
      this.hop();
    }

    if (this.x <= stopX) {
      this.x = stopX;
      return true;
    }
    return false;
  }

  hop() {
    const options = [this.lane - 1, this.lane + 1].filter(l => l >= 0 && l < LANES);
    const newLane = Phaser.Utils.Array.GetRandom(options);
    this.hopping = true;
    this.lane = newLane;
    Sound.boing();
    this.say('Hop!', '#ffcc80');
    this.scene.tweens.add({
      targets: this, y: laneY(newLane), duration: 700, ease: 'Back.easeInOut',
      onComplete: () => {
        this.hopping = false;
        this.setDepth(100 + this.y);
        this.nextHopAt = this.scene.time.now + this.info.hopEveryMs + Phaser.Math.Between(0, 2000);
      },
    });
  }

  // Ate its way through the whole lane and got to the end: a happy dance.
  arrive() {
    this.mode = 'waiting';
    this.idleTween.stop();
    this.art.angle = 0; this.art.y = 0;
    this.idleTween = this.scene.tweens.add({ targets: this.art, y: -12, angle: { from: -8, to: 8 }, duration: 350, yoyo: true, repeat: -1 });
    this.say('We got in!');
  }

  // Wrong answer: a big hop toward the garden (toX can equal x: hop in place).
  // times = wrong answers in a row: more means a higher hop.
  jumpForward(toX, times = 1) {
    const s = this.scene;
    const baseY = laneY(this.lane);
    this.jumping = true;
    Sound.boing();
    this.say(times > 1 ? `Boing x${times}!` : 'Boing!', '#ffcc80');
    s.tweens.add({ targets: this, x: toX, duration: 450, ease: 'Sine.easeInOut' });
    s.tweens.add({
      targets: this, y: baseY - Math.min(40 * times, 120), duration: 225, yoyo: true, ease: 'Quad.easeOut',
      onComplete: () => { this.y = baseY; this.jumping = false; },
    });
  }

  // Back to walking after waiting, munching or being pushed.
  resumeWalking() {
    if (this.mode === 'dying' || this.mode === 'walking') return;
    this.mode = 'walking';
    this.food = null;
    this.idleTween.stop();
    this.idleTween = this.makeIdleTween();
  }

  // ---------- munching plants ----------

  startMunch(plant) {
    this.mode = 'munching';
    this.food = plant;
    this.nextMunchFx = 0;
    this.idleTween.stop();
    this.art.angle = 0; this.art.y = 0;
    // lean forward and chomp
    this.idleTween = this.scene.tweens.add({ targets: this.art, angle: { from: -14, to: -2 }, duration: 180, yoyo: true, repeat: -1 });
    this.say('Munch munch!');
  }

  stopMunch() {
    if (this.mode === 'munching') this.resumeWalking();
  }

  // ---------- plant powers ----------

  isTrapped(time) { return this.trappedUntil > time; }

  // A Tangle Vine ties it up: it can't walk or munch for a while.
  trap(ms) {
    const s = this.scene;
    this.trappedUntil = s.time.now + ms;
    if (!this.vines) {
      const v = s.add.graphics();
      v.lineStyle(6, 0x2e7d32);
      for (let i = 0; i < 4; i++) v.strokeEllipse(0, -42 + i * 24, 78, 20);
      v.fillStyle(0x66bb6a);
      [[-36, -40], [36, -16], [-35, 8], [37, 32]].forEach(([x, y]) => v.fillEllipse(x, y, 16, 9));
      v.setScale(0);
      this.add(v);
      this.vines = v;
      s.tweens.add({ targets: v, scale: 1, duration: 250, ease: 'Back.easeOut' });
    }
    this.say('Tangled!', '#c5e1a5');
  }

  untangle() {
    this.trappedUntil = 0;
    if (!this.vines) return;
    const v = this.vines;
    this.vines = null;
    this.scene.tweens.add({ targets: v, scale: 0, alpha: 0, duration: 250, onComplete: () => v.destroy() });
  }

  isBlind(time) { return this.blindUntil > time; }

  // Stuck on the spot: no walking, no munching.
  isHeld(time) { return this.isTrapped(time) || this.isBlind(time) || this.isDancing(time); }

  isDancing(time) { return this.danceUntil > time; }

  // A Boogie Mushroom makes it dance on the spot.
  dance(ms) {
    const s = this.scene;
    this.danceUntil = s.time.now + ms;
    this.dancing = true;
    this.idleTween.stop();
    this.idleTween = this.modeTween();
    this.say('Boogie time!', '#f8bbd0');
    this.notes = s.time.addEvent({ delay: 700, loop: true, callback: () => {
      floatText(s, this.x + Phaser.Math.Between(-45, 45), this.y - 60, '♪', { size: 34, color: Phaser.Utils.Array.GetRandom(['#f48fb1', '#81d4fa', '#fff176']), hold: 100 });
    } });
  }

  stopDancing() {
    this.danceUntil = 0;
    if (!this.dancing) return;
    this.dancing = false;
    this.notes.remove();
    this.idleTween.stop();
    this.idleTween = this.modeTween();
  }

  // Spores! Achoo! It blows itself back a little.
  sneeze(dist) {
    this.stopMunch();
    this.pushing = true;
    this.say('ACHOO!', '#e1bee7');
    Sound.achoo();
    this.scene.tweens.add({
      targets: this, x: Math.max(this.x, Math.min(this.x + dist, GAME_WIDTH - 100)), duration: 350, ease: 'Quad.easeOut',
      onComplete: () => { this.pushing = false; },
    });
  }

  // Up in a bubble, a little wobble, then pop! and down. onLand runs at the bottom.
  floatUp(onLand) {
    const s = this.scene;
    this.stopMunch();
    this.mode = 'floating';
    this.sign.setVisible(false);
    this.setDepth(900);
    const homeY = laneY(this.lane), topY = Math.max(70, homeY - 140);
    const bubble = s.add.graphics();
    bubble.fillStyle(0x81d4fa, 0.35); bubble.fillCircle(0, -12, 74);
    bubble.lineStyle(4, 0xffffff, 0.8); bubble.strokeCircle(0, -12, 74);
    bubble.fillStyle(0xffffff, 0.7); bubble.fillCircle(-26, -42, 10);
    this.add(bubble);
    this.say('Wheee!', '#b3e5fc');
    s.tweens.add({
      targets: this, y: topY, duration: 1100, ease: 'Sine.easeOut',
      onComplete: () => s.time.delayedCall(700, () => {
        if (!this.active) return;
        bubble.destroy();
        Sound.pop();
        this.say('Uh-oh!');
        s.tweens.add({
          targets: this, y: homeY, duration: 350, ease: 'Quad.easeIn',
          onComplete: () => {
            this.setDepth(100 + this.y);
            this.sign.setVisible(true);
            onLand();
          },
        });
      }),
    });
  }

  // A pumpkin lid lands over its eyes: it can't go anywhere until it can see.
  blind(ms) {
    const s = this.scene;
    this.blindUntil = s.time.now + ms;
    if (!this.blindfold) {
      const lid = Art.pumpkinLid(s).setPosition(0, EYE_Y[this.typeKey] || -30).setScale(0);
      this.addAt(lid, 1); // over the body, under the sign
      this.blindfold = lid;
      s.tweens.add({ targets: lid, scale: 1.25, duration: 200, ease: 'Back.easeOut' });
      s.tweens.add({ targets: lid, angle: { from: -8, to: 8 }, duration: 220, yoyo: true, repeat: -1 });
    }
    this.say("I can't see!", '#ffcc80');
  }

  seeAgain() {
    this.blindUntil = 0;
    if (!this.blindfold) return;
    const lid = this.blindfold;
    this.blindfold = null;
    this.scene.tweens.killTweensOf(lid);
    this.scene.tweens.add({ targets: lid, y: lid.y - 50, angle: 120, alpha: 0, duration: 300, onComplete: () => lid.destroy() });
  }

  // Bit a Zing Pepper! Runs all the way back down the lane.
  spicyRun(toX) {
    const s = this.scene;
    this.stopMunch();
    this.untangle();
    this.pushing = true;
    this.say('SPICY! Hot hot hot!', '#ff8a65');
    for (let i = 0; i < 6; i++) { // puffs of steam
      const p = s.add.circle(this.x + Phaser.Math.Between(-20, 20), this.y - 50, Phaser.Math.Between(8, 14), 0xffffff, 0.8).setDepth(this.depth + 1);
      s.tweens.add({ targets: p, y: p.y - 70, alpha: 0, scale: 2, delay: i * 80, duration: 700, onComplete: () => p.destroy() });
    }
    s.tweens.add({
      targets: this, x: Math.max(this.x, toX), duration: 1300, ease: 'Quad.easeOut',
      onComplete: () => { this.pushing = false; this.resumeWalking(); },
    });
  }

  // A Bubble Bean traps it in a bubble and floats it back.
  bubbleBack(dist) {
    const s = this.scene;
    this.stopMunch();
    this.untangle();
    this.pushing = true;
    const bubble = s.add.graphics();
    bubble.fillStyle(0x81d4fa, 0.35); bubble.fillCircle(0, 0, 70);
    bubble.lineStyle(4, 0xffffff, 0.8); bubble.strokeCircle(0, 0, 70);
    bubble.fillStyle(0xffffff, 0.7); bubble.fillCircle(-25, -30, 10);
    bubble.setScale(0);
    this.add(bubble);
    this.say('Wheee!', '#b3e5fc');
    s.tweens.add({ targets: bubble, scale: 1, duration: 250, ease: 'Back.easeOut' });
    s.tweens.add({
      targets: this, x: Math.min(this.x + dist, GAME_WIDTH - 100), duration: 1400, delay: 250, ease: 'Sine.easeInOut',
      onComplete: () => {
        bubble.destroy();
        Sound.pop();
        this.pushing = false;
        this.resumeWalking();
      },
    });
  }

  // ---------- getting hit ----------

  // Returns true when the creature is knocked out.
  hit() {
    this.hp -= 1;
    return this.hp <= 0;
  }

  // Hit, but it needs more correct answers (Mummy Wobbler, Count Countula).
  wobbleHit() {
    const s = this.scene;
    s.tweens.add({ targets: this.art, x: { from: -10, to: 10 }, duration: 60, yoyo: true, repeat: 3, onComplete: () => { this.art.x = 0; } });
    if (this.typeKey === 'mummy') {
      this.say('Oops! My bandages!');
      this.flyingBandage();
    } else if (this.info.boss) {
      const words = { // what each boss says with this many hits left
        countula: { 4: 'Bleh! Lucky guess!', 3: 'My hair! Bleh!', 2: 'Ooh, so dizzy!', 1: 'Bleh! One more!' },
        baronButton: { 5: 'My stuffing!', 4: 'My lovely hat!', 3: 'My button!', 2: 'That tickles!', 1: 'One more? Uh-oh!' },
      };
      this.say((words[this.typeKey] || {})[this.hp] || 'Ouch!', '#e1bee7');
      this.showDamage();
    } else {
      this.say('Ouch!');
    }
  }

  // Redraw the creature to match how many hits it has taken
  // (the bosses get more beat-up each time).
  showDamage() {
    const s = this.scene;
    const old = this.art;
    this.idleTween.stop();
    s.tweens.killTweensOf(old);
    if (old.stars) s.tweens.killTweensOf(old.stars);
    this.art = Art[this.typeKey](s, this.info.hp - this.hp);
    this.art.setScale(this.info.boss ? BOSS_SCALE : CREATURE_SCALE);
    this.addAt(this.art, 0);
    old.destroy();
    for (let i = 0; i < 6; i++) { // a puff of dust
      const p = s.add.circle(this.x + Phaser.Math.Between(-30, 30), this.y + Phaser.Math.Between(-60, 30), Phaser.Math.Between(8, 14), 0xdddddd, 0.8).setDepth(this.depth + 1);
      s.tweens.add({ targets: p, scale: 2, alpha: 0, duration: 500, onComplete: () => p.destroy() });
    }
    // keep doing whatever it was doing
    this.idleTween = this.modeTween();
  }

  // The body animation that goes with whatever it is doing now.
  modeTween() {
    const s = this.scene;
    this.art.angle = 0; this.art.y = 0;
    if (this.dancing) return s.tweens.add({ targets: this.art, y: -16, angle: { from: -20, to: 20 }, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (this.mode === 'munching') return s.tweens.add({ targets: this.art, angle: { from: -14, to: -2 }, duration: 180, yoyo: true, repeat: -1 });
    if (this.mode === 'waiting') return s.tweens.add({ targets: this.art, y: -12, angle: { from: -8, to: 8 }, duration: 350, yoyo: true, repeat: -1 });
    return this.makeIdleTween();
  }

  flyingBandage() {
    const s = this.scene;
    const r = s.add.graphics().setPosition(this.x, this.y - 20).setDepth(this.depth + 1);
    r.lineStyle(7, 0xeee3c4);
    r.beginPath(); r.moveTo(0, 0);
    for (let i = 1; i <= 8; i++) r.lineTo(i * 8, Math.sin(i) * 10);
    r.strokePath();
    s.tweens.add({ targets: r, x: r.x + 120, y: r.y - 100, angle: 360, alpha: 0, duration: 1000, onComplete: () => r.destroy() });
  }

  // Knocked out! Each creature leaves in its own funny way.
  knockout(onDone) {
    const s = this.scene;
    this.mode = 'dying';
    this.setTarget(false);
    s.tweens.killTweensOf(this);
    s.tweens.killTweensOf(this.art);
    if (this.art.stars) s.tweens.killTweensOf(this.art.stars);
    s.tweens.killTweensOf(this.sign);
    this.sign.setVisible(false);
    this.seeAgain();
    this.stopDancing();
    s.tweens.killTweensOf(this.art);
    const finish = () => { this.destroy(); if (onDone) onDone(); };

    switch (this.typeKey) {
      case 'bonejangles': // collapses into a pile of bones
        this.say('Clatter!');
        Sound.rattle();
        this.collapseBones();
        finish();
        break;

      case 'booBuddy': // goes "poof"
        this.say('POOF!', '#e1f5fe');
        Sound.poof();
        for (let i = 0; i < 8; i++) {
          const p = s.add.circle(this.x + Phaser.Math.Between(-25, 25), this.y + Phaser.Math.Between(-35, 20),
            Phaser.Math.Between(12, 22), 0xffffff, 0.9).setDepth(this.depth + 1);
          s.tweens.add({ targets: p, scale: 2.2, alpha: 0, duration: 600, onComplete: () => p.destroy() });
        }
        s.tweens.add({ targets: this.art, alpha: 0, scale: 0.3, duration: 250, onComplete: finish });
        break;

      case 'pumpkin': // bounces away, spinning
        this.say('Boing!', '#ffcc80');
        Sound.boing();
        s.tweens.add({ targets: this, x: this.x + 450, y: this.y - 80, angle: 720, alpha: 0, duration: 1100, ease: 'Quad.easeOut', onComplete: finish });
        break;

      case 'mummy': // unwraps into a spin
        this.say('Unwrapped!');
        this.flyingBandage();
        s.tweens.add({ targets: this.art, angle: 720, scale: 0, duration: 900, ease: 'Quad.easeIn', onComplete: finish });
        break;

      case 'countula': // turns into a little bat and flaps away happily
        this.say('Bat-tastic! Bye-bye!', '#e1bee7');
        Sound.poof();
        s.tweens.add({
          targets: this.art, scale: 0.1, duration: 400, onComplete: () => {
            const bat = Art.item(s, 'bat', 30).setPosition(this.x, this.y - 20).setDepth(2000);
            s.tweens.add({ targets: bat, scaleY: 0.6, duration: 120, yoyo: true, repeat: -1 });
            s.tweens.add({ targets: bat, x: bat.x + 400, y: -60, duration: 2200, ease: 'Sine.easeIn', onComplete: () => bat.destroy() });
            finish();
          },
        });
        break;

      case 'baronButton': // comes unstuffed: fluff and buttons everywhere
        this.say('I need a nap! Bye-bye!', '#ffe0b2');
        Sound.poof();
        for (let i = 0; i < 18; i++) {
          const color = i % 3 ? 0xffffff : Phaser.Utils.Array.GetRandom([0xe53935, 0x29b6f6, 0xffca28]);
          const p = s.add.circle(this.x, this.y - 20, i % 3 ? Phaser.Math.Between(12, 22) : 9, color, 0.95).setDepth(this.depth + 1);
          s.tweens.add({
            targets: p, x: p.x + Phaser.Math.Between(-130, 60), y: p.y + Phaser.Math.Between(-110, 70), alpha: 0,
            delay: i * 25, duration: 1100, ease: 'Quad.easeOut', onComplete: () => p.destroy(),
          });
        }
        s.tweens.add({ targets: this.art, scaleY: 0.05, y: 45, duration: 900, ease: 'Bounce.easeOut', onComplete: finish });
        break;

      default:
        finish();
    }
  }

  // Bonejangles: bones tumble down into a little pile, then fade.
  collapseBones() {
    const s = this.scene;
    this.art.setVisible(false);
    const pieces = [];
    for (let i = 0; i < 9; i++) {
      const b = s.add.graphics().setPosition(this.x + Phaser.Math.Between(-15, 15), this.y + Phaser.Math.Between(-50, 10)).setDepth(this.depth);
      b.fillStyle(0xfaf8ef);
      if (i === 0) { // the skull
        b.fillCircle(0, 0, 18);
        Art.eye(b, -6, -3, 6); Art.eye(b, 6, -3, 6);
        Art.wobblyMouth(b, 0, 8, 12, INK, 2);
      } else {       // a bone
        b.fillRect(-12, -3, 24, 6);
        b.fillCircle(-12, -3, 4); b.fillCircle(-12, 3, 4); b.fillCircle(12, -3, 4); b.fillCircle(12, 3, 4);
      }
      s.tweens.add({
        targets: b,
        x: this.x + Phaser.Math.Between(-40, 40),
        y: this.y + (i === 0 ? 26 : 40 - Phaser.Math.Between(0, 12)),
        angle: Phaser.Math.Between(-180, 180),
        duration: 600, ease: 'Bounce.easeOut',
      });
      pieces.push(b);
    }
    s.tweens.add({ targets: pieces, alpha: 0, delay: 1800, duration: 600, onComplete: () => pieces.forEach(p => p.destroy()) });
  }
}
