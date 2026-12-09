// =============================================================
// creature.js - The silly undead visitors.
//
// Each creature walks left along its lane holding up a sign with
// a math problem. The creature closest to the garden is the
// "target": its sign glows and the number buttons answer it.
//
// mode is one of:
//   'walking' - heading for the garden
//   'waiting' - reached the fence; dances and waits (no penalty!)
//   'dying'   - playing its knock-out animation
// =============================================================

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
    this.pushing = false;  // true while a Bubble Bean floats it back
    this.hopping = false;  // Pumpkin Ghoul mid-hop
    this.slowUntil = 0;    // slowed down until this time (after a wrong answer)
    this.isTarget = false;
    this.nextHopAt = scene.time.now + (this.info.hopEveryMs || 0);
    this.nextGiggleAt = 0;

    // The body drawing and the sign are separate so each can animate.
    this.art = Art[typeKey](scene);
    if (this.info.boss) this.art.setScale(1.15);
    this.sign = scene.add.container(SIGN.offsetX, SIGN.offsetY);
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
    floatText(this.scene, this.x, this.y - 85, text, { size: 28, color });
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

    const title = this.scene.add.text(0, -h / 2 + 22, problem.signText, {
      fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', color: '#3a2a1a',
    }).setOrigin(0.5);
    this.sign.add(title);

    // Things to count, in up to 2 rows of 5 (just like a ten-frame).
    // (Future problem types like "3 + 2" would draw their text here instead.)
    this.items = [];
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

    // Pop the new sign in.
    this.stopPulse();
    this.sign.setScale(0.2);
    this.scene.tweens.add({
      targets: this.sign, scale: 1, duration: 350, ease: 'Back.easeOut',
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
    this.pulse = this.scene.tweens.add({ targets: this.sign, scale: 1.06, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  stopPulse() {
    if (this.pulse) { this.pulse.stop(); this.pulse = null; }
    this.sign.setScale(1);
  }

  // Hint after a wrong answer: count the things on the sign together,
  // one by one. Each gets a blue ring and the counter bubble shows 1, 2, 3...
  showHint() {
    if (this.hintRunning || !this.items || !this.items.length) return;
    this.hintRunning = true;
    const s = this.scene;

    // clear an older hint on this same sign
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

  // ---------- moving ----------

  // Called every frame by the GameScene.
  // speedFactor < 1 means slowed down. stopX is where to stop at the fence.
  // blockX is how far it may walk without bumping the creature ahead.
  update(time, delta, speedFactor, stopX, blockX = -Infinity) {
    if (this.mode !== 'walking' || this.frozen || this.pushing) return;
    const newX = this.x - this.info.speed * speedFactor * delta / 1000;
    // never walk into the creature ahead (and never jump backwards either)
    this.x = Math.max(newX, Math.min(this.x, blockX));

    // Pumpkin Ghoul hops to a neighbouring lane every few seconds.
    if (this.info.hopEveryMs && !this.hopping && time >= this.nextHopAt &&
        this.x < GAME_WIDTH - 100 && this.x > stopX + 150) {
      this.hop();
    }

    if (this.x <= stopX) {
      this.x = stopX;
      this.arrive();
    }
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

  // Reached the fence. No penalty: it just does a silly dance and waits.
  arrive() {
    this.mode = 'waiting';
    this.idleTween.stop();
    this.art.angle = 0; this.art.y = 0;
    this.idleTween = this.scene.tweens.add({ targets: this.art, y: -12, angle: { from: -8, to: 8 }, duration: 350, yoyo: true, repeat: -1 });
    this.say('Knock knock!');
  }

  // A Bubble Bean traps it in a bubble and floats it back.
  bubbleBack(dist) {
    const s = this.scene;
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
        if (this.mode === 'waiting') { // back to walking
          this.mode = 'walking';
          this.idleTween.stop();
          this.idleTween = this.makeIdleTween();
        }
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
    } else if (this.typeKey === 'countula') {
      this.say(this.hp === 1 ? 'Bleh! One more!' : 'Bleh! Lucky guess!', '#e1bee7');
    } else {
      this.say('Ouch!');
    }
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
    s.tweens.killTweensOf(this.sign);
    this.sign.setVisible(false);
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
      if (i === 0) { // the skull, still smiling
        b.fillCircle(0, 0, 18);
        Art.eye(b, -6, -3, 6); Art.eye(b, 6, -3, 6);
        Art.smile(b, 0, 3, 7, INK, 2);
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
