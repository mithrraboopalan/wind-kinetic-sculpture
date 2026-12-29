window.Aeolian = window.Aeolian || {};

Aeolian.Audio = (function () {
  let ctx = null;
  let muted = false;
  let windGain = null;
  let windFilter = null;
  let chimeIndex = 0;

  // Warm pentatonic wind-chime frequencies (C5, D5, E5, G5, A5, C6, D6)
  const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      setupWindAmbience();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setupWindAmbience() {
    if (!ctx) return;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 340;
    windFilter.Q.value = 1.4;

    windGain = ctx.createGain();
    windGain.gain.value = 0;

    noise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ctx.destination);
    noise.start();
  }

  function unlock() {
    ensureContext();
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    if (windGain && ctx) {
      windGain.gain.setTargetAtTime(muted ? 0 : 0.02, ctx.currentTime, 0.08);
    }
    return muted;
  }

  function updateWind(intensity) {
    if (!ctx || !windGain || !windFilter) return;
    if (muted) {
      windGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      return;
    }
    const clamped = Math.max(0, Math.min(1, intensity));
    windGain.gain.setTargetAtTime(0.015 + clamped * 0.055, ctx.currentTime, 0.12);
    windFilter.frequency.setTargetAtTime(260 + clamped * 680, ctx.currentTime, 0.12);
  }

  function playJump() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  function playLand(strength) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.09);

    const vol = Math.min(0.12, 0.04 + strength * 0.06);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  function playChime() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const freq = CHIME_NOTES[chimeIndex % CHIME_NOTES.length];
    chimeIndex++;

    [1, 2.02].forEach((mult, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * mult, now);

      const amp = idx === 0 ? 0.12 : 0.045;
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (idx === 0 ? 0.8 : 0.45));

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.85);
    });
  }

  function playCheckpoint() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    [440, 659.25].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.09, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.45);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.48);
    });
  }

  function playHazard() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.25);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  function playBeacon() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "triangle";
      const t = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }

  function playFlash() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    // Crisp camera/stroboscope shutter ping
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.16);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  function playGust() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    const bufferSize = Math.floor(c.sampleRate * 0.45);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(1250, now + 0.2);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.44);
    filter.Q.value = 1.6;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noise.start(now);
    noise.stop(now + 0.45);
  }

  function playConveyorReverse() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;

    [330, 261.63, 392].forEach((freq, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "square";
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  return {
    unlock,
    isMuted,
    toggleMute,
    updateWind,
    playJump,
    playLand,
    playChime,
    playOrb: playChime,
    playCheckpoint,
    playFlash,
    playGust,
    playConveyorReverse,
    playHazard,
    playDamage: playHazard,
    playBeacon,
    playVictory: playBeacon
  };
})();
