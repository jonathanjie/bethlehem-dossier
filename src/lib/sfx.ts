import type { SfxKind } from "../../shared/gameEngine";

class SoundEngine {
  private ctx: AudioContext | null = null;
  muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType, gainVal: number, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainVal, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  play(kind: SfxKind) {
    if (this.muted) return;
    if (kind === "click") {
      this.tone(540, 0.06, "triangle", 0.05);
    } else if (kind === "pin") {
      this.tone(440, 0.12, "triangle", 0.08, 0);
      this.tone(660, 0.18, "sine", 0.08, 0.08);
    } else if (kind === "wax") {
      this.tone(180, 0.09, "sawtooth", 0.06, 0);
      this.tone(240, 0.12, "triangle", 0.05, 0.05);
    } else if (kind === "beacon") {
      this.tone(523.25, 0.25, "sine", 0.07, 0);
      this.tone(783.99, 0.35, "sine", 0.07, 0.12);
    } else if (kind === "twist") {
      this.tone(220, 0.35, "sawtooth", 0.08, 0);
      this.tone(207.65, 0.45, "triangle", 0.08, 0.18);
      this.tone(146.83, 0.6, "sine", 0.09, 0.35);
    } else if (kind === "victory") {
      this.tone(392.0, 0.25, "triangle", 0.08, 0);
      this.tone(493.88, 0.25, "triangle", 0.08, 0.15);
      this.tone(587.33, 0.3, "triangle", 0.08, 0.3);
      this.tone(783.99, 0.55, "sine", 0.1, 0.45);
    } else if (kind === "error") {
      this.tone(190, 0.16, "sawtooth", 0.06, 0);
      this.tone(155, 0.22, "sawtooth", 0.06, 0.11);
    }
  }
}

export const sfx = new SoundEngine();
