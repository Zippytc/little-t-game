// =============================================================
// main.js - Starts Phaser. Loaded last (see index.html).
// =============================================================

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#8bd15f',
  // Scale to fit any screen (laptop or tablet), keeping the shape.
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 3 },
  scene: [TitleScene, GameScene, WinScene, LoseScene, ScoresScene, NameScene],
});

// Browsers only allow sound after the first tap or click.
window.addEventListener('pointerdown', () => Sound.init());
