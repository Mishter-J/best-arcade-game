// Lumen Harvest — all drawing: sky, ship, seeds, thorns, HUD and screens.
function lhDrawSky(ctx, world) {
  const grad = ctx.createLinearGradient(0, 0, 0, LH_HEIGHT);
  grad.addColorStop(0, LH_COLORS.skyTop);
  grad.addColorStop(1, LH_COLORS.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LH_WIDTH, LH_HEIGHT);

  ctx.strokeStyle = LH_COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= LH_WIDTH; x += 48) { ctx.moveTo(x, 0); ctx.lineTo(x, LH_HEIGHT); }
  for (let y = 0; y <= LH_HEIGHT; y += 48) { ctx.moveTo(0, y); ctx.lineTo(LH_WIDTH, y); }
  ctx.stroke();

  ctx.fillStyle = '#cfe0ff';
  for (const star of world.stars) {
    ctx.globalAlpha = 0.35 + star.s * 0.25;
    ctx.fillRect(star.x, star.y, star.s, star.s);
  }
  ctx.globalAlpha = 1;

  const horizon = ctx.createLinearGradient(0, LH_HEIGHT - 60, 0, LH_HEIGHT);
  horizon.addColorStop(0, 'rgba(255,211,77,0)');
  horizon.addColorStop(1, 'rgba(255,211,77,0.13)');
  ctx.fillStyle = horizon;
  ctx.fillRect(0, LH_HEIGHT - 60, LH_WIDTH, 60);
}

function lhDrawSeed(ctx, seed) {
  const pulse = 1 + Math.sin(seed.pulse) * 0.12;
  const glow = ctx.createRadialGradient(seed.x, seed.y, 1, seed.x, seed.y, 26 * pulse);
  glow.addColorStop(0, 'rgba(255,243,176,0.85)');
  glow.addColorStop(0.45, 'rgba(255,211,77,0.35)');
  glow.addColorStop(1, 'rgba(255,211,77,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(seed.x, seed.y, 26 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = LH_COLORS.seed;
  ctx.beginPath();
  ctx.arc(seed.x, seed.y, seed.r * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = LH_COLORS.seedCore;
  ctx.beginPath();
  ctx.arc(seed.x - 2, seed.y - 2, seed.r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function lhDrawThorn(ctx, thorn) {
  const colors = { thorn: LH_COLORS.thorn, weaver: LH_COLORS.weaver, splitter: LH_COLORS.splitter };
  ctx.save();
  ctx.translate(thorn.x, thorn.y);
  ctx.rotate(thorn.spin);
  ctx.fillStyle = colors[thorn.kind] || LH_COLORS.thorn;
  ctx.beginPath();
  const spikes = thorn.kind === 'splitter' ? 6 : 5;
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (i / (spikes * 2)) * Math.PI * 2;
    const radius = i % 2 === 0 ? thorn.r + 5 : thorn.r * 0.45;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = LH_COLORS.thornDark;
  ctx.beginPath();
  ctx.arc(0, 0, thorn.r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function lhDrawShip(ctx, world) {
  const ship = world.ship;
  if (!ship.alive) return;
  if (ship.shield > 0 && Math.floor(world.time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.save();
  ctx.translate(ship.x, ship.y);

  const flame = 10 + Math.sin(world.time * 26) * 3 + (ship.dashLeft > 0 ? 14 : 0);
  ctx.fillStyle = ship.dashLeft > 0 ? '#ffe27a' : '#ff9a3d';
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(0, 12 + flame);
  ctx.lineTo(6, 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = LH_COLORS.shipDark;
  ctx.beginPath();
  ctx.moveTo(-20, 12);
  ctx.lineTo(-8, 2);
  ctx.lineTo(-8, 12);
  ctx.closePath();
  ctx.moveTo(20, 12);
  ctx.lineTo(8, 2);
  ctx.lineTo(8, 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = LH_COLORS.ship;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(9, 6);
  ctx.lineTo(5, 13);
  ctx.lineTo(-5, 13);
  ctx.lineTo(-9, 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e8fbff';
  ctx.beginPath();
  ctx.arc(0, -4, 4, 0, Math.PI * 2);
  ctx.fill();

  if (ship.dashLeft > 0) {
    ctx.strokeStyle = 'rgba(125,255,154,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (world.grazePulse > 0) {
    const frac = 1 - world.grazePulse / 0.28;
    ctx.strokeStyle = `rgba(125,255,154,${(0.75 * (1 - frac)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 18 + frac * 30, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

function lhDrawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function lhDrawFloaters(ctx, world) {
  ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.min(1, f.life / 0.35);
    ctx.font = `bold ${f.size}px Arial, sans-serif`;
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function lhPadScore(score) {
  return String(score).padStart(6, '0');
}

function lhDrawHud(ctx, world) {
  ctx.textBaseline = 'top';

  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.dim;
  ctx.fillText(`WAVE ${world.wave}`, 16, 12);
  ctx.font = '13px Arial, sans-serif';
  ctx.fillText(`SEEDS ${world.seedsThisWave}/${lhSeedQuota(world.wave)}`, 16, 34);
  const quotaFrac = Math.min(1, world.seedsThisWave / lhSeedQuota(world.wave));
  ctx.fillStyle = 'rgba(255,211,77,0.25)';
  ctx.fillRect(16, 54, 120, 6);
  ctx.fillStyle = LH_COLORS.seed;
  ctx.fillRect(16, 54, 120 * quotaFrac, 6);

  ctx.textAlign = 'center';
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.dim;
  ctx.fillText('SCORE', LH_WIDTH / 2, 8);
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.text;
  ctx.fillText(lhPadScore(world.score), LH_WIDTH / 2, 24);
  if (world.combo >= 2) {
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillStyle = LH_COLORS.good;
    ctx.fillText(`COMBO x${lhComboStep(world)}  (${world.combo})`, LH_WIDTH / 2, 58);
    const comboFrac = Math.max(0, world.comboTimer / LH_TUNING.comboWindow);
    ctx.fillStyle = 'rgba(125,255,154,0.25)';
    ctx.fillRect(LH_WIDTH / 2 - 55, 80, 110, 5);
    ctx.fillStyle = LH_COLORS.good;
    ctx.fillRect(LH_WIDTH / 2 - 55, 80, 110 * comboFrac, 5);
  }

  ctx.textAlign = 'right';
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.dim;
  ctx.fillText('LIVES', LH_WIDTH - 16, 10);
  for (let i = 0; i < Math.max(0, world.lives); i++) {
    const x = LH_WIDTH - 28 - i * 26;
    ctx.fillStyle = LH_COLORS.ship;
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x + 7, 46);
    ctx.lineTo(x - 7, 46);
    ctx.closePath();
    ctx.fill();
  }
  ctx.font = '12px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.dim;
  ctx.fillText(`BEST ${lhPadScore(world.bestScore)}`, LH_WIDTH - 16, 52);

  ctx.textAlign = 'left';
  ctx.font = 'bold 11px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.dim;
  ctx.fillText('DASH', 16, LH_HEIGHT - 34);
  const dashFrac = world.ship.dashCooldown <= 0 ? 1 : 1 - world.ship.dashCooldown / LH_TUNING.dashCooldown;
  ctx.fillStyle = 'rgba(77,232,255,0.25)';
  ctx.fillRect(16, LH_HEIGHT - 18, 90, 6);
  ctx.fillStyle = LH_COLORS.ship;
  ctx.fillRect(16, LH_HEIGHT - 18, 90 * dashFrac, 6);
}

function lhDrawBanner(ctx, world) {
  if (!world.banner || world.bannerTimer <= 0) return;
  const alpha = Math.min(1, world.bannerTimer / 0.4);
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.seed;
  ctx.fillText(world.banner.title, LH_WIDTH / 2, LH_HEIGHT / 2 - 70);
  ctx.font = '18px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.text;
  ctx.fillText(world.banner.sub, LH_WIDTH / 2, LH_HEIGHT / 2 - 28);
  ctx.globalAlpha = 1;
}

function lhDrawMenu(ctx, world) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 76px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.seed;
  ctx.fillText('LUMEN HARVEST', LH_WIDTH / 2, 120);
  ctx.font = '20px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.text;
  ctx.fillText('Catch the falling light. Dodge the thorns. Graze them for bonus.', LH_WIDTH / 2, 196);

  ctx.font = '17px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.dim;
  const lines = [
    'Move: mouse or WASD / arrow keys',
    'Dash: Space, Shift or click — double seed score, brief shield',
    'Gold seeds build your combo multiplier; missing one breaks it',
    'Clear each wave quota to advance. Extra life every 5,000 points',
  ];
  lines.forEach((line, i) => ctx.fillText(line, LH_WIDTH / 2, 248 + i * 26));

  if (Math.floor(world.time * 1.6) % 2 === 0) {
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillStyle = LH_COLORS.good;
    ctx.fillText('PRESS ENTER OR CLICK TO START', LH_WIDTH / 2, 400);
  }
  ctx.font = '15px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.dim;
  ctx.fillText(`BEST ${lhPadScore(world.bestScore)}`, LH_WIDTH / 2, 440);
}

function lhDrawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(6,8,20,0.72)';
  ctx.fillRect(0, 0, LH_WIDTH, LH_HEIGHT);
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.warn;
  ctx.fillText('GAME OVER', LH_WIDTH / 2, 120);
  ctx.font = '18px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.text;
  ctx.fillText(world.deathCause, LH_WIDTH / 2, 196);

  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.dim;
  ctx.fillText('FINAL SCORE', LH_WIDTH / 2, 232);
  ctx.font = 'bold 52px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.seed;
  ctx.fillText(lhPadScore(world.score), LH_WIDTH / 2, 252);

  ctx.font = '18px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.text;
  ctx.fillText(`Wave reached: ${world.wave}    Seeds harvested: ${world.seedsCaught}    Best combo: ${world.bestCombo}`, LH_WIDTH / 2, 330);
  ctx.font = '15px Arial, sans-serif';
  ctx.fillStyle = LH_COLORS.dim;
  ctx.fillText(`Best score: ${lhPadScore(world.bestScore)}`, LH_WIDTH / 2, 360);

  if (Math.floor(world.time * 1.6) % 2 === 0) {
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillStyle = LH_COLORS.good;
    ctx.fillText('PRESS R OR CLICK FOR INSTANT RETRY', LH_WIDTH / 2, 424);
  }
}

function lhDrawScene(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const mag = world.shake * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  lhDrawSky(ctx, world);
  for (const seed of world.seeds) lhDrawSeed(ctx, seed);
  for (const thorn of world.thorns) lhDrawThorn(ctx, thorn);
  if (world.mode !== 'menu') lhDrawShip(ctx, world);
  lhDrawParticles(ctx, world);
  lhDrawFloaters(ctx, world);
  ctx.restore();

  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,60,60,${(world.flash * 0.5).toFixed(3)})`;
    ctx.fillRect(0, 0, LH_WIDTH, LH_HEIGHT);
  }

  if (world.mode === 'menu') {
    lhDrawMenu(ctx, world);
  } else {
    lhDrawHud(ctx, world);
    lhDrawBanner(ctx, world);
    if (world.mode === 'gameover') lhDrawGameOver(ctx, world);
    if (world.paused && world.mode === 'playing') {
      ctx.textAlign = 'center';
      ctx.font = 'bold 36px Arial, sans-serif';
      ctx.fillStyle = LH_COLORS.text;
      ctx.fillText('PAUSED — P TO RESUME', LH_WIDTH / 2, LH_HEIGHT / 2);
    }
  }
}
