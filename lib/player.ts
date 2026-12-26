// Plays one session on a single Web Audio clock. Everything the session needs is scheduled up front,
// so it finishes by itself if the network drops. New lines replace the fixed ones when they arrive.
import { PAN, PLAN, SINGLE, breatheStrikes, strikesFor, timeline, type Lang, type Mood, type Pose, type Strike, type Timeline } from "./config.ts";
import { LINES } from "./lines.ts";

type Sound = "low" | "mid" | "high" | "rim" | "close";
const RECORDED: readonly Sound[] = ["low", "mid", "high", "close"]; // no rim recording yet
type Clip = { source: AudioBufferSourceNode; gain: GainNode };
type Slot = "meet" | "settle" | "intention";

const TONE: Record<Sound, [hz: number, seconds: number]> = { low: [132, 14], mid: [220, 11], high: [396, 7], rim: [176, 12], close: [330, 9] };

/** A plain bowl-like tone, used only where a real recording is missing. */
function placeholder(ctx: BaseAudioContext, name: Sound): AudioBuffer {
  const [hz, seconds] = TONE[name], rate = ctx.sampleRate, n = Math.floor(seconds * rate);
  const buf = ctx.createBuffer(1, n, rate), d = buf.getChannelData(0), rim = name === "rim";
  const partials = rim ? [[1, 0.5, 0], [1.004, 0.4, 0], [2.72, 0.08, 0]] : [[1, 0.5, 0.35], [1.005, 0.35, 0.35], [2.72, 0.2, 0.7], [5.2, 0.06, 1.6]];
  for (const [ratio, amp, decay] of partials) {
    const w = (2 * Math.PI * hz * ratio) / rate;
    for (let i = 0; i < n; i++) d[i] += amp * Math.exp((-decay * i) / rate) * Math.sin(w * i);
  }
  const attack = Math.floor((rim ? 1.5 : 0.015) * rate), release = Math.floor(1.5 * rate);
  for (let i = 0; i < n; i++) d[i] *= 0.6 * Math.min(1, i / attack, (n - i) / release);
  return buf;
}

export class Player {
  readonly ctx: AudioContext;
  private out: GainNode;
  private bowls: GainNode;
  private room: ConvolverNode;
  private sounds: Partial<Record<Sound, AudioBuffer>> = {};
  private loading: Promise<void>;
  private slots: Partial<Record<Slot, Clip>> = {};
  private started = 0;
  private closed = false;
  tl: Timeline = timeline("ease");
  /** Every bowl strike in this session, for the picture. */
  strikes: Strike[] = [];
  text: Record<Slot | "greet" | "pose", string> = { greet: "", pose: "", meet: "", settle: "", intention: "" };

  /** Must be created inside a tap, or phones will keep it silent. */
  constructor() {
    this.ctx = new AudioContext();
    this.mode("playback");
    void this.ctx.resume();
    this.out = this.ctx.createGain();
    const limiter = this.ctx.createDynamicsCompressor();
    limiter.threshold.value = -6; limiter.ratio.value = 12;
    this.out.connect(limiter).connect(this.ctx.destination);
    this.bowls = this.ctx.createGain();
    this.bowls.connect(this.out);
    // A soft room around the bowls: two and a half seconds of fading echo, different in each ear.
    this.room = this.ctx.createConvolver();
    const rate = this.ctx.sampleRate, echo = this.ctx.createBuffer(2, Math.floor(rate * 2.5), rate), wet = this.ctx.createGain();
    for (let ear = 0; ear < 2; ear++) {
      const d = echo.getChannelData(ear);
      let soft = 0;
      for (let i = 0; i < d.length; i++) { soft += 0.25 * (Math.random() * 2 - 1 - soft); d[i] = soft * Math.exp((-2.6 * i) / rate); }
    }
    this.room.buffer = echo;
    wet.gain.value = 0.22;
    this.bowls.connect(this.room).connect(wet).connect(this.out);
    this.loading = Promise.all((Object.keys(TONE) as Sound[]).map(async (name) => {
      this.sounds[name] = (RECORDED.includes(name) ? await this.fetchClip(`/sounds/${name}.mp3`) : null) ?? placeholder(this.ctx, name);
    })).then(() => undefined);
  }

  /** On iPhone, "playback" keeps sound on when the ring switch is set to silent. */
  mode(type: "playback" | "play-and-record") {
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    try { if (session) session.type = type; } catch { /* not supported */ }
  }

  private async fetchClip(url: string): Promise<AudioBuffer | null> {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (!res.ok || !(res.headers.get("content-type") ?? "").startsWith("audio")) return null;
      return await this.ctx.decodeAudioData(await res.arrayBuffer());
    } catch { return null; }
  }

  /** Seconds since the session began. Stands still while paused. */
  get t() { return this.started ? this.ctx.currentTime - this.started : 0; }

  private play(buffer: AudioBuffer, at: number, volume: number, into: AudioNode, stopAfter?: number): Clip {
    const source = this.ctx.createBufferSource(), gain = this.ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain).connect(into);
    const when = this.started + at, now = this.ctx.currentTime;
    // If a clip arrives a little late, start it now rather than skipping it.
    source.start(Math.max(when, now));
    if (stopAfter) {
      const end = Math.max(when, now) + stopAfter;
      gain.gain.setValueAtTime(volume, end - 3);
      gain.gain.linearRampToValueAtTime(0, end);
      source.stop(end);
    }
    return { source, gain };
  }

  private say(slot: Slot, buffer: AudioBuffer, at: number) {
    const old = this.slots[slot];
    if (old) try { old.source.stop(); } catch { /* already over */ }
    this.slots[slot] = this.play(buffer, at, 1, this.out);
  }

  /** A place between the left and right ear, feeding the bowls. */
  private seat(pan: number): { node: AudioNode; pan: AudioParam | null } {
    if (!this.ctx.createStereoPanner) return { node: this.bowls, pan: null };
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(this.bowls);
    return { node: p, pan: p.pan };
  }

  /** Real birds, water, wind or fire, looped quietly under the whole session. */
  private async nature(mood: Mood, tl: Timeline) {
    const buffer = await this.fetchClip(`/sounds/place-${mood}.mp3`);
    if (!buffer || this.closed || this.t > tl.close) return;
    const source = this.ctx.createBufferSource(), gain = this.ctx.createGain(), now = this.ctx.currentTime, s = this.started;
    source.buffer = buffer;
    // Each file holds a 40-second loop with a spare second on either side.
    source.loop = true; source.loopStart = 1; source.loopEnd = 41;
    source.connect(gain).connect(this.out);
    gain.gain.setValueAtTime(0, now);
    gain.gain.setTargetAtTime(1.15, now, 3);
    if (this.t < tl.bath) gain.gain.setTargetAtTime(0.5, s + tl.bath, 2);
    if (this.t < tl.intention) gain.gain.setTargetAtTime(0.9, s + tl.intention, 2);
    gain.gain.setTargetAtTime(0, s + tl.end - 7, 2);
    source.start(now, 1);
    source.stop(s + tl.end + 1);
  }

  /** Quietens the bowls while the guide speaks. */
  private duck(from: number, to: number) {
    const g = this.bowls.gain, s = this.started;
    g.setTargetAtTime(0.45, s + from, 0.5);
    g.setTargetAtTime(1, s + to, 1.2);
  }

  async start(mood: Mood, pose: Pose, lang: Lang, said: string, quick: boolean, roman: Record<string, string> | null = null) {
    const plan = PLAN[mood], tl = (this.tl = timeline(mood, quick)), lines = LINES[lang];
    this.strikes = strikesFor(mood, tl);
    const shown = (key: string, text: string) => roman?.[key] ?? text;
    this.text = {
      greet: shown(`greet-${mood}`, lines.greet[mood]), pose: shown(`pose-${pose}`, lines.pose[pose]), meet: shown(`meet-${mood}`, lines.meet[mood]),
      settle: shown("settle", lines.settle), intention: shown(`intention-${mood}`, lines.intention[mood]),
    };
    // Ask for the new lines straight away; the opening bowl covers the wait.
    const live = fetch("/api/session", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mood, lang, said, roman: !!roman, day: new Date().getDay() }), signal: AbortSignal.timeout(45_000),
    }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const voice = (line: string) => this.fetchClip(`/api/voice?lang=${lang}&line=${line}`);
    const greet = voice(`greet-${mood}`), settleIn = voice(`pose-${pose}`), breathIn = voice("in"), breathOut = voice("out");
    const meet = voice(`meet-${mood}`), settle = voice("settle"), intention = voice(`intention-${mood}`);

    await this.loading;
    if (this.closed) return;
    const s = this.sounds as Record<Sound, AudioBuffer>;
    this.started = this.ctx.currentTime + 0.15;

    void this.nature(mood, tl);
    const main = this.seat(PAN[SINGLE[plan.opening]]).node, chime = this.seat(PAN[SINGLE.high]).node;
    this.play(s[plan.opening], 0, 0.9, main);
    const round = plan.inhale + plan.exhale;
    for (const at of breatheStrikes(mood, tl)) this.play(s[plan.opening], at, 0.3, main);
    for (let i = 0; i < tl.rounds; i++) this.play(s.high, tl.breathe + i * round, 0.1, chime);
    // The sound bath is a continuous performance, chosen by mood. A layered version stands by
    // on its own channel and plays only if the recording doesn't arrive in time.
    const layers = this.ctx.createGain();
    layers.connect(this.bowls);
    void this.fetchClip(`/sounds/bath-${mood}.mp3`).then((b) => {
      if (!b || this.closed || this.t > tl.bath - 0.5) return;
      layers.gain.value = 0;
      // The recording leans towards each bowl just before it is struck.
      const seat = this.seat(0);
      for (const { at, bowl } of this.strikes) if (at >= tl.bath && at < tl.intention) seat.pan?.setTargetAtTime(PAN[bowl] * 0.7, Math.max(this.started + at - 1, 0), 0.4);
      this.play(b, tl.bath, 0.9, seat.node, Math.min(b.duration, tl.bathLength + 1));
    });
    // Standby: the rim tone underneath, repeated with overlaps if the recording is short.
    const step = Math.max(6, Math.min(s.rim.duration, 60) - 3);
    for (let at = 0; at < tl.bathLength - 4; at += step) {
      const length = Math.min(s.rim.duration, tl.bathLength - at + 2, step + 3);
      const clip = this.play(s.rim, tl.bath + at, 0.35, layers, length), when = this.started + tl.bath + at;
      clip.gain.gain.setValueAtTime(0, when);
      clip.gain.gain.linearRampToValueAtTime(0.35, when + 3);
    }
    const squeeze = tl.bathLength / 75;
    for (const [at, bowl, volume] of plan.bath) this.play(s[bowl], tl.bath + at * squeeze, volume, layers);
    this.play(s.close, tl.close, 0.8, this.bowls);
    this.duck(3.5, tl.pose + 7);
    this.duck(tl.lines - 0.5, tl.breathe - 1);
    this.duck(tl.intention + 0.5, tl.close - 5);

    const settleAt = tl.lines + (tl.breathe - tl.lines) / 2;
    const place = (slot: Slot) => (slot === "meet" ? tl.lines : slot === "settle" ? settleAt : tl.intention + 1);
    void greet.then((b) => { if (b && !this.closed && this.t < tl.pose - 5) this.play(b, 4, 1, this.out); });
    void settleIn.then((b) => { if (b && !this.closed && this.t < tl.pose + 1) this.play(b, tl.pose, 1, this.out); });
    const replaced = new Set<Slot>();
    for (const [slot, clip] of [["meet", meet], ["settle", settle], ["intention", intention]] as const)
      void clip.then((b) => { if (b && !this.closed && !replaced.has(slot) && this.t < place(slot) + 1) this.say(slot, b, place(slot)); });
    void Promise.all([breathIn, breathOut]).then(([i, o]) => {
      if (this.closed) return;
      for (let r = 0; r < Math.min(3, tl.rounds); r++) {
        const at = tl.breathe + r * round;
        if (i && this.t < at) this.play(i, at + 0.2, 0.9, this.out);
        if (o && this.t < at + plan.inhale) this.play(o, at + plan.inhale + 0.1, 0.9, this.out);
      }
    });
    void live.then(async (fresh) => {
      if (!fresh) return;
      await Promise.all((["meet", "settle", "intention"] as Slot[]).map(async (slot) => {
        const line = fresh[slot];
        if (!line?.audio) return;
        const bytes = Uint8Array.from(atob(line.audio), (c) => c.charCodeAt(0));
        const buffer = await this.ctx.decodeAudioData(bytes.buffer).catch(() => null);
        // Too long for its place, or too late: keep the fixed line.
        const room = slot === "intention" ? tl.close - place(slot) + 2 : settleAt - tl.lines;
        if (!buffer || this.closed || buffer.duration > room + 1 || this.t > place(slot) - 0.3) return;
        replaced.add(slot);
        this.text[slot] = line.text;
        this.say(slot, buffer, place(slot));
      }));
    });
  }

  /** One bowl, so people can check their volume before they begin. */
  async test() {
    await this.ctx.resume();
    await this.loading;
    if (!this.closed && !this.started && this.sounds.mid) this.play(this.sounds.mid, 0, 0.9, this.bowls);
  }

  pause() { return this.ctx.suspend(); }
  resume() { return this.ctx.resume(); }

  stop() {
    if (this.closed) return;
    this.closed = true;
    const ctx = this.ctx;
    if (ctx.state === "running") {
      this.out.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      setTimeout(() => void ctx.close(), 700);
    } else void ctx.close();
  }
}
