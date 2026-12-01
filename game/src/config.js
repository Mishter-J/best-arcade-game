// Lumen Harvest — every tuning number in one place.
const LH_WIDTH = 960;
const LH_HEIGHT = 540;

const LH_COLORS = {
  skyTop: '#0a0e24',
  skyBottom: '#141b3d',
  grid: 'rgba(90,120,255,0.10)',
  seed: '#ffd34d',
  seedCore: '#fff3b0',
  thorn: '#ff4d7e',
  thornDark: '#c21847',
  weaver: '#ff8a3d',
  splitter: '#b45dff',
  ship: '#4de8ff',
  shipDark: '#0e7d99',
  text: '#eaf2ff',
  dim: '#8fa3cc',
  good: '#7dff9a',
  warn: '#ff5d5d',
};

const LH_TUNING = {
  shipRadius: 14,
  shipKeyboardSpeed: 430,
  shipMousePull: 16,
  dashTime: 0.16,
  dashCooldown: 1.15,
  dashBoost: 3.1,
  respawnShield: 1.6,
  seedRadius: 10,
  seedScore: 10,
  grazeScore: 25,
  grazeRange: 38,
  comboWindow: 2.6,
  comboPerStep: 8,
  comboMaxStep: 5,
  extraLifeEvery: 5000,
  startLives: 3,
  waveBonusPerWave: 250,
  bannerTime: 1.9,
};

function lhSeedQuota(wave) {
  return 10 + wave * 3;
}

function lhSeedInterval(wave) {
  return Math.max(0.34, 0.62 - wave * 0.03);
}

function lhThornInterval(wave) {
  return Math.max(0.42, 1.15 - wave * 0.09);
}

function lhThornSpeed(wave) {
  return 150 + wave * 16;
}

function lhSeedSpeed(wave) {
  return 105 + wave * 7;
}
