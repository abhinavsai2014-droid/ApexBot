let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) sharedCtx = new Ctx();
  return sharedCtx;
}

export function playBootChime(): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  if (ctx.state !== "running") return false;

  const now = ctx.currentTime;

  const tickOsc = ctx.createOscillator();
  const tickGain = ctx.createGain();
  tickOsc.type = "triangle";
  tickOsc.frequency.setValueAtTime(1600, now);
  tickOsc.frequency.exponentialRampToValueAtTime(420, now + 0.02);
  tickGain.gain.setValueAtTime(0.11, now);
  tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
  tickOsc.connect(tickGain);
  tickGain.connect(ctx.destination);
  tickOsc.start(now);
  tickOsc.stop(now + 0.028);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(750, now + 0.34);
  filter.frequency.exponentialRampToValueAtTime(2400, now + 0.95);
  filter.connect(ctx.destination);

  const notes: Array<[number, number]> = [
    [293.66, 0.34],
    [440.0, 0.44],
    [739.99, 0.54],
  ];

  notes.forEach(([freq, offset]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + offset);
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.linearRampToValueAtTime(0.08, now + offset + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.72);
    osc.connect(gain);
    gain.connect(filter);
    osc.start(now + offset);
    osc.stop(now + offset + 0.75);
  });

  return true;
}
