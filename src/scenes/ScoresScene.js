// =============================================================
// ScoresScene.js - High scores, and the math problems to practice.
// Both lists come from storage.js.
// =============================================================

class ScoresScene extends Phaser.Scene {
  constructor() { super('Scores'); }

  create() {
    drawMeadow(this);
    this.add.text(GAME_WIDTH / 2, 50, 'High Scores', {
      fontFamily: FONT, fontSize: '84px', fontStyle: 'bold', color: '#ffffff', stroke: '#ef6c00', strokeThickness: 14,
    }).setOrigin(0.5);

    const list = Scores.list();
    const scores = list.map((e, i) => [
      `${i + 1}.  ${e.score}`,
      e.name || '(add name)',
      e.won ? 'Won!' : `Round ${e.round}`,
      new Date(e.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    ]);
    this.panel(60, 680, 'Best games', scores, [30, 195, 415, 560], 'Play a game to get on the list!');
    // a little moon next to games played at night
    list.forEach((e, r) => { if (e.mode === 'night') Art.moon(this, 12, 0x5c6bc0).setPosition(720, 240 + r * 66); });
    // Tap a game to add or change its name.
    list.forEach((e, r) => this.add.zone(400, 240 + r * 66, 660, 62).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => { Sound.tap(); askName(this, e.id, () => this.scene.restart()); }));

    const missed = MathLog.mostMissed(SCORING.keepTop).map(e => [e.key.replace('-', '−'), `missed ${e.missed} of ${e.asked}`]);
    this.panel(780, 440, 'Tricky ones to practice', missed, [30, 245], 'Nothing here yet!');

    makeButton(this, GAME_WIDTH / 2, 650, 'Home', () => this.scene.start('Title'), { w: 260, h: 100, color: 0x29b6f6, size: 48 });
  }

  // A white card with a heading and rows of text. cols = the x of each column.
  panel(x, w, heading, rows, cols, emptyText) {
    const top = 125, h = 440;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.95); g.fillRoundedRect(x, top, w, h, 26);
    g.lineStyle(5, 0x8bc34a); g.strokeRoundedRect(x, top, w, h, 26);
    const write = (tx, ty, text, size, color) => this.add.text(tx, ty, text, {
      fontFamily: FONT, fontSize: size + 'px', fontStyle: 'bold', color,
    }).setOrigin(0, 0.5);
    write(x + 30, top + 45, heading, 34, '#2e7d32');
    if (!rows.length) write(x + 30, top + 120, emptyText, 26, '#5d4037');
    rows.forEach((row, r) => row.forEach((text, i) =>
      write(x + cols[i], top + 115 + r * 66, text, i === 0 ? 36 : 26, i === 0 ? '#ef6c00' : '#5d4037')));
  }
}
