// Lumen Harvest — the world: ship, seeds, thorns, waves and scoring.
function lhCreateWorld(seed) {
  const rng = lhCreateRng(seed);
  const stars = [];
  for (let i = 0; i < 110; i++) {
    stars.push({ x: rng.range(0, LH_WIDTH), y: rng.range(0, LH_HEIGHT), s: rng.range(0.6, 2.2), v: rng.range(8, 42) });
  }
  return {
    rng,
    mode: 'menu',
    time: 0,
    score: 0,
    bestScore: 0,
    lives: LH_TUNING.startLives,
    wave: 1,
    seedsCaught: 0,
    seedsThisWave: 0,
    combo: 0,
    bestCombo: 0,
    comboTimer: 0,
    nextExtraLifeAt: LH_TUNING.extraLifeEvery,
    ship: { x: LH_WIDTH / 2, y: LH_HEIGHT - 90, vx: 0, vy: 0, dashLeft: 0, dashCooldown: 0, shield: 0, alive: true },
    seeds: [],
    thorns: [],
    particles: [],
    floaters: [],
    stars,
    seedTimer: 0.4,
    thornTimer: 1.2,
    banner: null,
    bannerTimer: 0,
    grazePulse: 0,
    shake: 0,
    flash: 0,
    deathCause: '',
    paused: false,
  };
}

function lhComboStep(world) {
  return Math.min(LH_TUNING.comboMaxStep, 1 + Math.floor(world.combo / LH_TUNING.comboPerStep));
}

function lhStartRun(world, seed) {
  const fresh = lhCreateWorld(seed);
  fresh.bestScore = world.bestScore;
  fresh.mode = 'playing';
  lhShowBanner(fresh, 'WAVE 1', 'Catch the gold seeds — dodge the thorns');
  return fresh;
}

function lhShowBanner(world, title, sub) {
  world.banner = { title, sub: sub || '' };
  world.bannerTimer = LH_TUNING.bannerTime;
}

function lhAddFloater(world, x, y, text, color, size) {
  if (world.floaters.length > 24) world.floaters.shift();
  world.floaters.push({ x, y, text, color, size: size || 16, life: 0.9, maxLife: 0.9 });
}

function lhBurst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    if (world.particles.length > 320) return;
    const angle = world.rng.range(0, Math.PI * 2);
    const v = world.rng.range(speed * 0.3, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      life: world.rng.range(0.25, 0.6),
      maxLife: 0.6,
      color,
      size: world.rng.range(1.5, 3.5),
    });
  }
}

function lhSpawnSeed(world) {
  world.seeds.push({
    x: world.rng.range(30, LH_WIDTH - 30),
    y: -16,
    vy: lhSeedSpeed(world.wave) * world.rng.range(0.85, 1.2),
    sway: world.rng.range(0, Math.PI * 2),
    swayAmp: world.rng.range(8, 26),
    r: LH_TUNING.seedRadius,
    pulse: world.rng.range(0, Math.PI * 2),
  });
}

function lhSpawnThorn(world) {
  const roll = world.rng.next();
  let kind = 'thorn';
  if (world.wave >= 4 && roll < 0.2) kind = 'splitter';
  else if (world.wave >= 2 && roll < 0.5) kind = 'weaver';
  world.thorns.push({
    x: world.rng.range(26, LH_WIDTH - 26),
    y: -20,
    vy: lhThornSpeed(world.wave) * world.rng.range(0.85, 1.25),
    vx: world.rng.range(-22, 22),
    kind,
    r: kind === 'splitter' ? 14 : 11,
    spin: world.rng.range(0, Math.PI * 2),
    spinV: world.rng.range(-2.4, 2.4),
    sway: world.rng.range(0, Math.PI * 2),
    grazed: false,
    splitDone: false,
  });
}

function lhAward(world, points, x, y, label, color) {
  world.score += points;
  lhAddFloater(world, x, y, `${label} +${points}`, color, 16);
  if (world.score >= world.nextExtraLifeAt) {
    world.nextExtraLifeAt += LH_TUNING.extraLifeEvery;
    world.lives += 1;
    lhShowBanner(world, 'EXTRA LIFE', 'The harvest provides');
    return 'extraLife';
  }
  return '';
}

function lhCatchSeed(world, seed, audio) {
  world.combo += 1;
  world.bestCombo = Math.max(world.bestCombo, world.combo);
  world.comboTimer = LH_TUNING.comboWindow;
  world.seedsCaught += 1;
  world.seedsThisWave += 1;
  const dashing = world.ship.dashLeft > 0;
  const points = LH_TUNING.seedScore * lhComboStep(world) * (dashing ? 2 : 1);
  const event = lhAward(world, points, seed.x, seed.y - 14, dashing ? 'DASH CATCH' : 'SEED', LH_COLORS.seed);
  lhBurst(world, seed.x, seed.y, LH_COLORS.seed, 10, 130);
  audio.catchSeed(lhComboStep(world));
  if (event === 'extraLife') audio.extraLife();
  if (world.seedsThisWave >= lhSeedQuota(world.wave)) {
    const bonus = LH_TUNING.waveBonusPerWave * world.wave;
    world.score += bonus;
    world.wave += 1;
    world.seedsThisWave = 0;
    world.thorns.length = 0;
    lhShowBanner(world, `WAVE ${world.wave - 1} CLEAR  +${bonus}`, `Wave ${world.wave} — the thorns fall faster`);
    audio.waveClear();
  }
}

function lhHitShip(world, thorn, audio) {
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.shake = 0.45;
  world.flash = 0.3;
  lhBurst(world, world.ship.x, world.ship.y, LH_COLORS.ship, 26, 220);
  audio.hit();
  const names = { thorn: 'a thorn shard', weaver: 'a weaver thorn', splitter: 'a splitter thorn' };
  world.deathCause = `Hull breached by ${names[thorn.kind] || 'a thorn'} on wave ${world.wave}.`;
  if (world.lives <= 0) {
    world.ship.alive = false;
    world.mode = 'gameover';
    world.bestScore = Math.max(world.bestScore, world.score);
    audio.gameOver();
  } else {
    world.ship.x = LH_WIDTH / 2;
    world.ship.y = LH_HEIGHT - 90;
    world.ship.vx = 0;
    world.ship.vy = 0;
    world.ship.shield = LH_TUNING.respawnShield;
    lhAddFloater(world, world.ship.x, world.ship.y - 30, 'HULL BREACH!', LH_COLORS.warn, 20);
  }
}

function lhUpdateShip(world, input, dt, audio) {
  const ship = world.ship;
  const ax = input.axisX();
  const ay = input.axisY();
  let moveX = 0;
  let moveY = 0;
  if (ax !== 0 || ay !== 0) {
    const len = Math.sqrt(ax * ax + ay * ay) || 1;
    moveX = (ax / len) * LH_TUNING.shipKeyboardSpeed;
    moveY = (ay / len) * LH_TUNING.shipKeyboardSpeed;
    ship.x += moveX * dt;
    ship.y += moveY * dt;
    input.mouseX = ship.x;
    input.mouseY = ship.y;
  } else if (input.mouseSeen) {
    const pull = Math.min(1, dt * LH_TUNING.shipMousePull);
    moveX = (input.mouseX - ship.x) * LH_TUNING.shipMousePull;
    moveY = (input.mouseY - ship.y) * LH_TUNING.shipMousePull;
    ship.x += (input.mouseX - ship.x) * pull;
    ship.y += (input.mouseY - ship.y) * pull;
  }
  ship.dashCooldown = Math.max(0, ship.dashCooldown - dt);
  if (input.takeDash() && ship.dashCooldown <= 0 && ship.dashLeft <= 0) {
    ship.dashLeft = LH_TUNING.dashTime;
    ship.dashCooldown = LH_TUNING.dashCooldown;
    const len = Math.sqrt(moveX * moveX + moveY * moveY);
    ship.vx = len > 1 ? (moveX / len) * LH_TUNING.shipKeyboardSpeed * LH_TUNING.dashBoost : 0;
    ship.vy = len > 1 ? (moveY / len) * LH_TUNING.shipKeyboardSpeed * LH_TUNING.dashBoost : -LH_TUNING.shipKeyboardSpeed * LH_TUNING.dashBoost;
    audio.dash();
  }
  if (ship.dashLeft > 0) {
    ship.dashLeft -= dt;
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    lhBurst(world, ship.x, ship.y + 10, LH_COLORS.ship, 1, 40);
  }
  ship.shield = Math.max(0, ship.shield - dt);
  ship.x = lhClamp(ship.x, 22, LH_WIDTH - 22);
  ship.y = lhClamp(ship.y, 70, LH_HEIGHT - 24);
}

function lhUpdateWorld(world, input, dt, audio) {
  world.time += dt;
  world.bannerTimer = Math.max(0, world.bannerTimer - dt);
  world.grazePulse = Math.max(0, world.grazePulse - dt);
  world.shake = Math.max(0, world.shake - dt);
  world.flash = Math.max(0, world.flash - dt);

  for (const star of world.stars) {
    star.y += star.v * dt;
    if (star.y > LH_HEIGHT + 2) { star.y = -2; star.x = world.rng.range(0, LH_WIDTH); }
  }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floaters.length - 1; i >= 0; i--) {
    const f = world.floaters[i];
    f.life -= dt;
    f.y -= 34 * dt;
    if (f.life <= 0) world.floaters.splice(i, 1);
  }

  if (world.mode === 'menu') {
    world.seedTimer -= dt;
    if (world.seedTimer <= 0) { lhSpawnSeed(world); world.seedTimer = 0.5; }
    for (let i = world.seeds.length - 1; i >= 0; i--) {
      const s = world.seeds[i];
      s.y += s.vy * dt;
      s.x += Math.sin(world.time * 2 + s.sway) * s.swayAmp * dt;
      if (s.y > LH_HEIGHT + 20) world.seeds.splice(i, 1);
    }
    return;
  }
  if (world.mode !== 'playing' || world.paused) return;

  lhUpdateShip(world, input, dt, audio);

  world.comboTimer -= dt;
  if (world.comboTimer <= 0 && world.combo > 0) {
    world.combo = 0;
    lhAddFloater(world, world.ship.x, world.ship.y - 26, 'COMBO LOST', LH_COLORS.dim, 14);
  }

  world.seedTimer -= dt;
  if (world.seedTimer <= 0) { lhSpawnSeed(world); world.seedTimer = lhSeedInterval(world.wave); }
  world.thornTimer -= dt;
  if (world.thornTimer <= 0) { lhSpawnThorn(world); world.thornTimer = lhThornInterval(world.wave); }

  const ship = world.ship;
  for (let i = world.seeds.length - 1; i >= 0; i--) {
    const s = world.seeds[i];
    s.y += s.vy * dt;
    s.x += Math.sin(world.time * 2.2 + s.sway) * s.swayAmp * dt;
    s.pulse += dt * 5;
    if (lhDistance(s.x, s.y, ship.x, ship.y) < s.r + LH_TUNING.shipRadius + 4) {
      lhCatchSeed(world, s, audio);
      world.seeds.splice(i, 1);
    } else if (s.y > LH_HEIGHT + 18) {
      world.seeds.splice(i, 1);
      if (world.combo >= 4) lhAddFloater(world, s.x, LH_HEIGHT - 30, 'SEED LOST', LH_COLORS.dim, 13);
      world.combo = 0;
      world.comboTimer = 0;
    }
  }

  for (let i = world.thorns.length - 1; i >= 0; i--) {
    const t = world.thorns[i];
    t.spin += t.spinV * dt;
    t.y += t.vy * dt;
    if (t.kind === 'weaver') t.x += Math.sin(world.time * 3.1 + t.sway) * 120 * dt;
    else t.x += t.vx * dt;
    if (t.kind === 'splitter' && !t.splitDone && t.y > LH_HEIGHT * 0.45) {
      t.splitDone = true;
      for (const dir of [-1, 1]) {
        world.thorns.push({
          x: t.x + dir * 12, y: t.y, vy: t.vy * 1.15, vx: dir * 70,
          kind: 'thorn', r: 9, spin: t.spin, spinV: dir * 3, sway: t.sway, grazed: false, splitDone: true,
        });
      }
    }
    const dist = lhDistance(t.x, t.y, ship.x, ship.y);
    const hitRange = t.r + LH_TUNING.shipRadius - 3;
    if (dist < hitRange && ship.shield <= 0 && ship.dashLeft <= 0) {
      world.thorns.splice(i, 1);
      lhHitShip(world, t, audio);
      if (world.mode !== 'playing') return;
      continue;
    }
    if (!t.grazed && dist < LH_TUNING.grazeRange && dist >= hitRange) {
      t.grazed = true;
      world.grazePulse = 0.28;
      const event = lhAward(world, LH_TUNING.grazeScore * lhComboStep(world), t.x, t.y - 12, 'GRAZE', LH_COLORS.good);
      lhBurst(world, t.x, t.y, LH_COLORS.good, 5, 90);
      audio.graze();
      if (event === 'extraLife') audio.extraLife();
    }
    if (t.y > LH_HEIGHT + 24 || t.x < -30 || t.x > LH_WIDTH + 30) world.thorns.splice(i, 1);
  }
}
