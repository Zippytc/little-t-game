// =============================================================
// WinScene.js - Celebration after a level. Always 3 stars:
// finishing is the win, no matter how many tries it took.
// =============================================================

class WinScene extends Phaser.Scene {
  constructor() { super('Win'); }

  create(data) {
    data = data || {};
    drawMeadow(this, data.mode === 'night');
    Sound.fanfare();

    // confetti
    const colors = [0xff6b6b, 0xf9c22e, 0x1dd1a1, 0x2ec4f1, 0xf368e0, 0xff9f43];
    for (let i = 0; i < 70; i++) {
      const p = this.add.rectangle(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(-700, -150), 12, 18, Phaser.Utils.Array.GetRandom(colors));
      this.tweens.add({
        targets: p, y: GAME_HEIGHT + 40, angle: Phaser.Math.Between(180, 720),
        duration: Phaser.Math.Between(3000, 6000), repeat: -1, delay: Phaser.Math.Between(0, 2000),
      });
    }

    this.add.text(GAME_WIDTH / 2, 110, 'Hooray!', {
      fontFamily: FONT, fontSize: '110px', fontStyle: 'bold', color: '#ffffff', stroke: '#ef6c00', strokeThickness: 16,
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 205, 'You saved the garden!', {
      fontFamily: FONT, fontSize: '52px', fontStyle: 'bold', color: '#1b5e20', stroke: '#ffffff', strokeThickness: 8,
    }).setOrigin(0.5);

    // three big stars pop in one at a time
    [-1, 0, 1].forEach((k, i) => {
      const g = this.add.graphics().setPosition(GAME_WIDTH / 2 + k * 130, 315 - (k === 0 ? 15 : 0)).setScale(0);
      g.fillStyle(0xffd23f); g.fillPoints(Art.starPoints(0, 0, 55, 25), true);
      g.lineStyle(5, 0xe09b00); g.strokePoints(Art.starPoints(0, 0, 55, 25), true);
      this.tweens.add({ targets: g, scale: 1, delay: 300 + i * 350, duration: 400, ease: 'Back.easeOut', onStart: () => Sound.count(i * 2) });
    });

    // how it went
    const mins = Math.floor((data.seconds || 0) / 60), secs = String((data.seconds || 0) % 60).padStart(2, '0');
    const style = { fontFamily: FONT, fontSize: '32px', fontStyle: 'bold', color: data.mode === 'night' ? '#ffffff' : '#3e2723' };
    const isBest = Scores.add({ id: data.runId, score: data.score, round: ROUNDS.length, won: true, mode: data.mode });
    this.add.text(GAME_WIDTH / 2, 405, `Score: ${data.score || 0}` + (isBest ? '  New high score!' : ''), {
      fontFamily: FONT, fontSize: '46px', fontStyle: 'bold', color: '#ffffff', stroke: '#7e57c2', strokeThickness: 10,
    }).setOrigin(0.5);
    // On the high score list? Ask for a name, once the stars have popped in.
    const saved = Scores.find(data.runId);
    if (saved && !saved.name) this.time.delayedCall(2500, () => askName(this, data.runId));
    this.add.text(GAME_WIDTH / 2, 452, `Correct answers: ${data.correct || 0}`, style).setOrigin(0.5);
    const coinLine = this.add.text(GAME_WIDTH / 2 + 20, 491, `Sunshine coins: ${data.coins || 0}`, style).setOrigin(0.5);
    Art.sunCoin(this, 16).setPosition(coinLine.x - coinLine.width / 2 - 28, 491);
    this.add.text(GAME_WIDTH / 2, 530, `Time: ${mins}:${secs}`, style).setOrigin(0.5);

    // the plants do a happy dance
    const p1 = Art.sproutSlinger(this, data.mode === 'night').setPosition(150, 600).setScale(1.8);
    const p2 = (data.mode === 'night' ? Art.boogieCap(this) : Art.tickleTulip(this)).setPosition(1130, 600).setScale(1.8);
    [p1, p2].forEach(p => this.tweens.add({ targets: p, angle: { from: -10, to: 10 }, duration: 400, yoyo: true, repeat: -1 }));

    makeButton(this, GAME_WIDTH / 2 - 170, 610, 'Play again', () => this.scene.start('Game', { round: 0, mode: data.mode }),
      { w: 300, h: 100, color: 0x43a047, size: 44 });
    makeButton(this, GAME_WIDTH / 2 + 170, 610, 'Home', () => this.scene.start('Title'),
      { w: 240, h: 100, color: 0x29b6f6, size: 44 });
  }
}
