/** Records one spoken answer: stops after a pause, on finish(), or at 15 seconds. */
export class Recorder {
  private stream?: MediaStream;
  private rec?: MediaRecorder;
  private timer?: ReturnType<typeof setInterval>;
  private cancelled = false;

  async record(ctx: AudioContext): Promise<Blob | null> {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    if (this.cancelled) { this.release(); return null; }
    const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
    const rec = (this.rec = new MediaRecorder(this.stream, type ? { mimeType: type } : undefined));
    const parts: Blob[] = [];
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };

    const meter = ctx.createAnalyser(), input = ctx.createMediaStreamSource(this.stream);
    input.connect(meter);
    const level = new Float32Array(meter.fftSize);
    const began = Date.now();
    let heard = 0, quietSince = 0;
    this.timer = setInterval(() => {
      meter.getFloatTimeDomainData(level);
      const loud = Math.sqrt(level.reduce((sum, x) => sum + x * x, 0) / level.length) > 0.015;
      const now = Date.now();
      if (loud) { heard += 100; quietSince = 0; } else if (!quietSince) quietSince = now;
      if (now - began > 15_000 || (heard > 400 && quietSince && now - quietSince > 2_000)) this.finish();
    }, 100);

    await new Promise<void>((done) => { rec.onstop = () => done(); rec.start(); });
    input.disconnect();
    this.release();
    return this.cancelled || !parts.length ? null : new Blob(parts, { type: (rec.mimeType || type || "audio/webm").split(";")[0] });
  }

  finish() { if (this.rec?.state === "recording") this.rec.stop(); }
  cancel() { this.cancelled = true; this.finish(); this.release(); }
  private release() { clearInterval(this.timer); this.stream?.getTracks().forEach((t) => t.stop()); }
}
