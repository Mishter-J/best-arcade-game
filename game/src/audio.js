// Lumen Harvest — tiny WebAudio synth: no audio files, every sound is made here.
function lhCreateAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    return true;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted || !ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, gain) {
    if (muted || !ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(amp);
    amp.connect(ctx.destination);
    src.start(t);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    catchSeed(step) { tone(520 + step * 90, 0.09, 'sine', 0.16, 880 + step * 120); },
    graze() { tone(1180, 0.07, 'triangle', 0.10, 1560); },
    dash() { noise(0.14, 0.10); tone(240, 0.14, 'sawtooth', 0.05, 620); },
    hit() { noise(0.35, 0.22); tone(160, 0.3, 'square', 0.12, 55); },
    waveClear() { tone(523, 0.12, 'triangle', 0.14); setTimeout(() => tone(784, 0.16, 'triangle', 0.14), 90); },
    extraLife() { tone(659, 0.1, 'sine', 0.14); setTimeout(() => tone(988, 0.18, 'sine', 0.14), 80); },
    gameOver() { tone(392, 0.2, 'triangle', 0.14); setTimeout(() => tone(262, 0.34, 'triangle', 0.14), 160); },
    start() { tone(440, 0.08, 'triangle', 0.12, 660); },
  };
}
