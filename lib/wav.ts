/** Turns recorded sound into a plain 16 kHz WAV, which every phone can make and every speech service can read. */
export function toWav(samples: Float32Array, rate: number, target = 16_000): Blob {
  const step = Math.max(1, rate / target), length = Math.floor(samples.length / step), out = new Float32Array(length);
  let peak = 0;
  for (let i = 0; i < length; i++) {
    // Averaging the samples in between keeps the voice clean when the rate comes down.
    const from = Math.floor(i * step), to = Math.max(from + 1, Math.floor((i + 1) * step));
    let sum = 0;
    for (let j = from; j < to; j++) sum += samples[j];
    out[i] = sum / (to - from);
    peak = Math.max(peak, Math.abs(out[i]));
  }
  // A soft voice is brought up, within reason.
  const gain = peak > 0 ? Math.min(0.9 / peak, 12) : 1, view = new DataView(new ArrayBuffer(44 + length * 2));
  const word = (at: number, s: string) => { for (let i = 0; i < 4; i++) view.setUint8(at + i, s.charCodeAt(i)); };
  const hz = Math.round(rate / step);
  word(0, "RIFF"); view.setUint32(4, 36 + length * 2, true); word(8, "WAVE"); word(12, "fmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, hz, true); view.setUint32(28, hz * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  word(36, "data"); view.setUint32(40, length * 2, true);
  for (let i = 0; i < length; i++) view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, out[i] * gain)) * 32767), true);
  return new Blob([view.buffer], { type: "audio/wav" });
}
