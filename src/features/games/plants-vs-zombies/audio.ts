/** Quiet synthesized plucks and percussion; no downloaded audio assets. */
export class GardenAudio {
  private ctx: AudioContext | null = null;
  enabled = true;
  private lastHit = 0;
  unlock() {
    try {
      this.ctx ??= new AudioContext();
      void this.ctx.resume().catch(() => {});
    } catch {
      /* Audio is optional. */
    }
  }
  private note(
    hz: number,
    start: number,
    duration: number,
    volume = 0.035,
    type: OscillatorType = "sine",
  ) {
    if (!this.ctx || !this.enabled) return;
    const osc = this.ctx.createOscillator(),
      gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }
  play(event: string) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    if (event === "sun") {
      this.note(880, t, 0.16);
      this.note(1320, t + 0.06, 0.25);
    }
    if (event === "plant") {
      this.note(220, t, 0.09, 0.04, "triangle");
      this.note(330, t + 0.035, 0.1, 0.03, "triangle");
    }
    if (event === "boom") {
      this.note(72, t, 0.35, 0.065, "triangle");
      this.note(45, t + 0.05, 0.4, 0.06, "sawtooth");
    }
    if (event === "hit" && t - this.lastHit > 0.1) {
      this.note(140, t, 0.055, 0.014, "triangle");
      this.lastHit = t;
    }
    if (event === "wave") {
      this.note(196, t, 0.4, 0.03, "triangle");
      this.note(147, t + 0.22, 0.5, 0.03, "triangle");
    }
    if (event === "win")
      [392, 494, 587, 784].forEach((f, i) =>
        this.note(f, t + i * 0.12, 0.5, 0.045),
      );
    if (event === "lose")
      [330, 294, 220, 147].forEach((f, i) =>
        this.note(f, t + i * 0.2, 0.4, 0.035, "triangle"),
      );
  }
  close() {
    void this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}
