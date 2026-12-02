// Original synthesized sounds: every effect is a small WebAudio patch, no
// audio files and no network. The context is created on the first user
// gesture, so the game stays silent on the title screen until play starts.

export class SoundEngine {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.context = new AudioContext();
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone({ frequency, endFrequency, duration, type, volume, delay = 0 }) {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.05);
  }

  pickup(combo) {
    const base = 620 + Math.min(combo, 8) * 45;
    this.tone({ frequency: base, endFrequency: base * 1.5, duration: 0.12, type: 'sine', volume: 0.16 });
  }

  pop() {
    this.tone({ frequency: 320, endFrequency: 90, duration: 0.16, type: 'square', volume: 0.12 });
    this.tone({ frequency: 960, endFrequency: 240, duration: 0.1, type: 'triangle', volume: 0.1 });
  }

  hurt() {
    this.tone({ frequency: 180, endFrequency: 60, duration: 0.3, type: 'sawtooth', volume: 0.18 });
  }

  petal() {
    [523, 659, 784, 1047].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.22, type: 'sine', volume: 0.12, delay: i * 0.07 });
    });
  }

  waveClear() {
    [392, 523, 659, 784].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.18, type: 'triangle', volume: 0.14, delay: i * 0.08 });
    });
  }

  gameOver() {
    [392, 330, 262, 196].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.32, type: 'triangle', volume: 0.14, delay: i * 0.16 });
    });
  }

  click() {
    this.tone({ frequency: 880, endFrequency: 660, duration: 0.06, type: 'sine', volume: 0.08 });
  }
}
