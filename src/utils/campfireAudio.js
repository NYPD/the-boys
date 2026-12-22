// Synthesizes a gentle, cozy ambient campfire crackle using Web Audio API.
// Zero external audio files required — works offline and anywhere!

class CampfireAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.crackleTimer = null;
    this.nodes = [];
  }

  start() {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.28, this.ctx.currentTime + 1.1);
    this.masterGain.connect(this.ctx.destination);

    // 1. Warm low rumble (filtered brown-ish noise)
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.2;
    }

    const rumble = this.ctx.createBufferSource();
    rumble.buffer = noiseBuffer;
    rumble.loop = true;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 180;

    const rumbleGain = this.ctx.createGain();
    rumbleGain.gain.value = 0.45;

    rumble.connect(lowpass);
    lowpass.connect(rumbleGain);
    rumbleGain.connect(this.masterGain);
    rumble.start();
    this.nodes.push(rumble);

    // 2. Soft mid flame whoosh
    const whoosh = this.ctx.createBufferSource();
    whoosh.buffer = noiseBuffer;
    whoosh.loop = true;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 460;
    bandpass.Q.value = 0.9;

    const whooshGain = this.ctx.createGain();
    whooshGain.gain.value = 0.16;

    whoosh.connect(bandpass);
    bandpass.connect(whooshGain);
    whooshGain.connect(this.masterGain);
    whoosh.start();
    this.nodes.push(whoosh);

    this.isPlaying = true;
    this.scheduleCrackle();
  }

  scheduleCrackle() {
    if (!this.isPlaying || !this.ctx) return;
    const delay = 140 + Math.random() * 620;
    this.crackleTimer = window.setTimeout(() => {
      if (!this.isPlaying || !this.ctx) return;
      this.playPop();
      if (Math.random() < 0.35) {
        window.setTimeout(() => this.isPlaying && this.playPop(0.6), 45 + Math.random() * 70);
      }
      this.scheduleCrackle();
    }, delay);
  }

  playPop(scale = 1) {
    if (!this.ctx || !this.masterGain) return;
    const dur = 0.014 + Math.random() * 0.024;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 2.4);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 1800 + Math.random() * 3400;
    hp.Q.value = 1.6;

    const g = this.ctx.createGain();
    g.gain.value = (0.14 + Math.random() * 0.25) * scale;

    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start();
  }

  stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.crackleTimer) {
      clearTimeout(this.crackleTimer);
      this.crackleTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      const oldCtx = this.ctx;
      const oldNodes = this.nodes;
      this.ctx = null;
      this.masterGain = null;
      this.nodes = [];
      window.setTimeout(() => {
        oldNodes.forEach((n) => {
          try {
            n.stop();
          } catch {}
        });
        oldCtx.close().catch(() => {});
      }, 420);
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }
}

export const campfireAudio = new CampfireAudio();

