import { toWav } from "./wav.ts";

/** Why no answer came: the microphone is not allowed, or it is on but silent. */
export type NoAnswer = "blocked" | "silent" | "cancelled";
const LONGEST = 15_000, PAUSE = 1_800, NOTHING = 8_000;

/**
 * Records one spoken answer: stops after a pause, on finish(), after 8 seconds of silence, or at 15 seconds.
 * It reads the microphone directly and makes its own WAV. Phones differ in the formats their built-in recorders
 * produce, so that one runs only as a spare.
 */
export class Recorder {
  /** How loud the voice is right now, from 0 to 1, for the picture. */
  level = 0;
  private stream?: MediaStream;
  private ctx?: AudioContext;
  private done?: () => void;
  private over = false;
  private cancelled = false;

  async record(): Promise<{ audio: Blob } | { none: NoAnswer }> {
    try {
      if (!navigator.mediaDevices?.getUserMedia) return { none: "blocked" };
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch { return { none: this.cancelled ? "cancelled" : "blocked" }; }
    if (this.cancelled) { this.release(); return { none: "cancelled" }; }

    // Its own sound engine, made after the microphone opens: one made earlier can stay silent on iPhones.
    const ctx = (this.ctx = new AudioContext());
    void ctx.resume().catch(() => {});
    const input = ctx.createMediaStreamSource(this.stream), tap = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain();
    mute.gain.value = 0;
    input.connect(tap).connect(mute).connect(ctx.destination);
    const parts: Float32Array[] = [];
    let floor = 0.02, spoken = 0, quiet = 0, loudest = 0, arrived = 0;
    tap.onaudioprocess = (e) => {
      const heard = new Float32Array(e.inputBuffer.getChannelData(0)), ms = (heard.length / ctx.sampleRate) * 1000;
      parts.push(heard);
      const loud = Math.sqrt(heard.reduce((sum, x) => sum + x * x, 0) / heard.length);
      this.level = Math.max(this.level * 0.7, Math.min(1, Math.sqrt(loud * 7)));
      loudest = Math.max(loudest, loud);
      // The room's own hum sets what counts as speaking, so soft voices are heard and fans are not.
      floor = loud < floor ? loud : floor * 1.01;
      if (loud > Math.max(0.006, floor * 3)) { spoken += ms; quiet = 0; } else quiet += ms;
      arrived += ms;
      if (quiet > PAUSE && (spoken > 350 || arrived > NOTHING)) this.finish();
    };

    const spare = this.spare(this.stream);
    await new Promise<void>((done) => {
      this.done = done;
      if (this.over) done();
      setTimeout(done, LONGEST);
    });
    tap.onaudioprocess = null;
    const rate = ctx.sampleRate, backup = loudest === 0 ? await this.sound(ctx, await spare()) : (void spare(), null);
    this.release();
    if (this.cancelled) return { none: "cancelled" };

    if (loudest > 0.002) {
      const all = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
      let at = 0;
      for (const p of parts) { all.set(p, at); at += p.length; }
      return { audio: toWav(all, rate) };
    }
    // Nothing at all arrived, not even the hiss of a quiet room: the direct route failed, so use the spare.
    return backup ? { audio: backup } : { none: "silent" };
  }

  /** The spare recording, only if there is something to hear in it. */
  private async sound(ctx: AudioContext, clip: Blob | null): Promise<Blob | null> {
    if (!clip) return null;
    try {
      const heard = await ctx.decodeAudioData(await clip.arrayBuffer()), samples = heard.getChannelData(0);
      return samples.some((x) => Math.abs(x) > 0.004) ? toWav(samples, heard.sampleRate) : null;
    } catch { return clip; }
  }

  /** The phone's built-in recorder. */
  private spare(stream: MediaStream): () => Promise<Blob | null> {
    try {
      const type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((t) => MediaRecorder.isTypeSupported(t));
      const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined), parts: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      rec.start();
      return () => new Promise((done) => {
        const end = () => done(parts.length ? new Blob(parts, { type: (rec.mimeType || type || "audio/webm").split(";")[0] }) : null);
        if (rec.state === "inactive") return end();
        rec.onstop = end;
        setTimeout(end, 1500);
        rec.stop();
      });
    } catch { return async () => null; }
  }

  finish() { this.over = true; this.done?.(); }
  cancel() { this.cancelled = true; this.finish(); }
  private release() {
    this.level = 0;
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.ctx?.close().catch(() => {});
  }
}
