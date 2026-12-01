// Lumen Harvest — boot, main loop and the menu / playing / game-over flow.
function lhBoot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const input = lhCreateInput(canvas);
  const audio = lhCreateAudio();
  let world = lhCreateWorld(20261202);
  let lastTs = 0;

  function beginRun(seed) {
    audio.unlock();
    audio.start();
    world = lhStartRun(world, seed || (Date.now() % 2147483647));
    input.mouseX = world.ship.x;
    input.mouseY = world.ship.y;
    input.mouseSeen = false;
  }

  function frame(ts) {
    const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
    lastTs = ts;

    if (input.takeMute()) audio.toggleMute();
    if (world.mode === 'menu' && input.takeStart()) beginRun();
    else if (world.mode === 'gameover' && (input.takeRestart() || input.takeStart())) beginRun();
    else if (world.mode === 'playing' && input.takeRestart()) beginRun();
    if (input.takePause() && world.mode === 'playing') world.paused = !world.paused;

    lhUpdateWorld(world, input, dt, audio);
    lhDrawScene(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Staging hooks: let the maker pose real game states for screenshots.
  window.__game = {
    world: () => world,
    start: (seed) => beginRun(seed),
    stageAction() {
      beginRun(777);
      world.wave = 3;
      world.score = 4820;
      world.lives = 3;
      world.combo = 17;
      world.bestCombo = 17;
      world.comboTimer = LH_TUNING.comboWindow;
      world.seedsThisWave = 11;
      world.seedsCaught = 41;
      world.banner = null;
      world.bannerTimer = 0;
      for (let i = 0; i < 7; i++) lhSpawnSeed(world);
      for (let i = 0; i < 6; i++) lhSpawnThorn(world);
      world.seeds.forEach((s, i) => { s.y = 90 + i * 52; });
      world.thorns.forEach((t, i) => { t.y = 70 + i * 58; t.x = 120 + i * 130; });
      world.ship.x = LH_WIDTH / 2 - 40;
      world.ship.y = LH_HEIGHT - 120;
      lhAddFloater(world, world.ship.x + 60, world.ship.y - 50, 'GRAZE +75', LH_COLORS.good, 18);
      lhAddFloater(world, world.ship.x - 80, world.ship.y - 90, 'SEED +30', LH_COLORS.seed, 16);
      lhBurst(world, world.ship.x + 30, world.ship.y - 20, LH_COLORS.seed, 12, 140);
    },
    stageWaveClear() {
      beginRun(888);
      world.wave = 4;
      world.score = 7650;
      world.lives = 2;
      world.seedsThisWave = 0;
      world.seedsCaught = 58;
      lhShowBanner(world, 'WAVE 3 CLEAR  +750', 'Wave 4 — the thorns fall faster');
      for (let i = 0; i < 5; i++) lhSpawnSeed(world);
      world.seeds.forEach((s, i) => { s.y = 80 + i * 70; });
    },
    stageGameOver() {
      beginRun(999);
      world.wave = 5;
      world.score = 12480;
      world.bestScore = 12480;
      world.seedsCaught = 96;
      world.bestCombo = 23;
      world.lives = 0;
      world.ship.alive = false;
      world.mode = 'gameover';
      world.banner = null;
      world.bannerTimer = 0;
      world.deathCause = 'Hull breached by a weaver thorn on wave 5.';
      lhBurst(world, world.ship.x, world.ship.y, LH_COLORS.ship, 30, 240);
    },
  };
}

lhBoot();
