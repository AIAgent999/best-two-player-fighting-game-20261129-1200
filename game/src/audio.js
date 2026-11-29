// Synthesised sound effects with WebAudio — no audio files, nothing downloaded.
// The context is created lazily on the first key press, so autoplay rules never block it.

export class SoundBank {
  constructor() {
    this.ctx = null;
  }

  unlock() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  // name: 'hit' | 'block' | 'ko' | 'select'. power 1..3 scales the thump.
  play(name, power = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (name === 'hit') this.thump(t, 160 + power * 60, 0.09 + power * 0.03, 0.5);
    else if (name === 'block') this.thump(t, 320, 0.05, 0.25);
    else if (name === 'ko') {
      this.thump(t, 90, 0.35, 0.7);
      this.thump(t + 0.08, 60, 0.3, 0.6);
    } else if (name === 'select') this.thump(t, 520, 0.06, 0.3);
  }

  thump(t, freq, dur, gain) {
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * 0.4), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
}
