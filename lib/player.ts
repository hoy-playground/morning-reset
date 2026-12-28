// Plays one session on a single Web Audio clock. Everything the session needs is scheduled up front,
// so it finishes by itself if the network drops. New lines replace the fixed ones when they arrive.
import { PAN, PLAN, SINGLE, breathingOnly, phases, strikesFor, timeline, type Breath, type Lang, type Mood, type Phase, type Pose, type Strike, type Timeline } from "./config.ts";
import { affirmKeys } from "./affirm.ts";
import { LINES, fixedLine } from "./lines.ts";
import { asTimeline, sitting, sittingStrikes, stageOf, type Style } from "./meditation.ts";

type Sound = "low" | "mid" | "high" | "rim" | "close";
/** Raise this whenever the guide's voice changes, so no phone mixes in clips it saved of the old one. */
const VOICE = 5;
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

/** How loud nature is: about 20 decibels behind the voice and the bowls. Heard if you listen for it. The four recordings differ, so each has its own level. */
const NATURE: Record<Mood, number> = { glad: 0.65, even: 0.55, settle: 0.45, lift: 0.7, focus: 0.55, ease: 0.8 };

/** The gain that brings a spoken line to one calm, clear level, measured on its words and not its pauses. */
export function evenOut(buffer: Pick<AudioBuffer, "sampleRate" | "getChannelData">): number {
  const x = buffer.getChannelData(0), size = Math.max(1, Math.floor(buffer.sampleRate / 20)), power: number[] = [];
  let peak = 0;
  for (let i = 0; i + size <= x.length; i += size) {
    let sum = 0;
    for (let k = i; k < i + size; k++) { sum += x[k] * x[k]; peak = Math.max(peak, Math.abs(x[k])); }
    power.push(sum / size);
  }
  const loudest = Math.max(0, ...power), words = power.filter((p) => p > loudest / 300);
  if (!loudest || !words.length) return 1;
  const level = Math.sqrt(words.reduce((a, b) => a + b, 0) / words.length);
  return Math.min(3.5, Math.max(0.3, 0.126 / level), 0.92 / peak); // 0.126 is -18 decibels
}

export class Player {
  readonly ctx: AudioContext;
  private out: GainNode;
  private bowls: GainNode;
  private guide: GainNode;
  private wild: GainNode;
  private room: ConvolverNode;
  private sounds: Partial<Record<Sound, AudioBuffer>> = {};
  private loading: Promise<void>;
  private slots: Record<string, Clip> = {};
  private started = 0;
  private closed = false;
  /** When the last words or bowl fall silent. */
  private heard = 0;
  tl: Timeline = timeline("ease");
  round: [Phase, number][] = phases("ease", "gentle");
  /** Which picture belongs to this session. */
  kind: "bath" | "breathing" | Style = "bath";
  /** When a meditation's own steps begin and end. */
  span: [number, number] = [0, 1];
  /** Outside the sound bath: what to show, and from when. */
  script: { at: number; text: string }[] = [];
  /** The affirmations of a sound bath, and when each is said. */
  affirm: { at: number; text: string }[] = [];
  /** Every bowl strike in this session, for the picture. */
  strikes: Strike[] = [];
  text: Record<Slot | "greet" | "pose" | "back", string> = { greet: "", pose: "", back: "", meet: "", settle: "", intention: "" };

  /** Must be created inside a tap, or phones will keep it silent. */
  constructor() {
    this.ctx = new AudioContext();
    this.mode("playback");
    void this.ctx.resume();
    this.out = this.ctx.createGain();
    const limiter = this.ctx.createDynamicsCompressor();
    limiter.threshold.value = -6; limiter.ratio.value = 12;
    this.out.connect(limiter).connect(this.ctx.destination);
    // Three layers. The guide leads, the bowls sing just behind, and nature stays far back.
    this.bowls = this.ctx.createGain();
    this.guide = this.ctx.createGain();
    this.wild = this.ctx.createGain();
    /** Takes a little edge off the top, for a rounder sound. */
    const round = (from: AudioNode, above: number, by: number) => {
      const shelf = this.ctx.createBiquadFilter();
      shelf.type = "highshelf"; shelf.frequency.value = above; shelf.gain.value = by;
      from.connect(shelf).connect(this.out);
    };
    round(this.bowls, 4000, -3);
    round(this.guide, 5500, -2.5);
    round(this.wild, 3500, -5);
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
    // The guide shares the same room, very faintly, so the voice doesn't sound pasted on top.
    const near = this.ctx.createGain();
    near.gain.value = 0.16;
    this.guide.connect(near).connect(this.room);
    this.loading = Promise.all((Object.keys(TONE) as Sound[]).map(async (name) => {
      this.sounds[name] = (RECORDED.includes(name) ? await this.fetchClip(`/sounds/${name}.mp3`) : null) ?? placeholder(this.ctx, name);
    })).then(() => undefined);
  }

  /** On iPhone, "playback" keeps sound on when the ring switch is set to silent, but it shuts the microphone out. "auto" lets it in. */
  mode(type: "playback" | "auto") {
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    try { if (session) session.type = type; } catch { /* not supported */ }
  }

  private async fetchClip(url: string, send?: object): Promise<AudioBuffer | null> {
    try {
      const post = send && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(send) };
      const res = await fetch(url, { ...post, signal: AbortSignal.timeout(20_000) });
      if (!res.ok || !(res.headers.get("content-type") ?? "").startsWith("audio")) return null;
      return await this.ctx.decodeAudioData(await res.arrayBuffer());
    } catch { return null; }
  }

  /** Seconds since the session began. Stands still while paused. */
  get t() { return this.started ? this.ctx.currentTime - this.started : 0; }

  /** True once everything has been said and has rung out, with a few seconds of nature after it. Never cuts a word or a bowl short. */
  get finished() { return this.started > 0 && this.t >= Math.max(this.tl.end, this.heard + 5); }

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
      gain.gain.setValueAtTime(volume, end - 4);
      gain.gain.linearRampToValueAtTime(0, end);
      source.stop(end);
    }
    return { source, gain };
  }

  /** The guide's voice: every line at the same loudness, with the bowls and nature stepping back while it speaks. */
  private speak(buffer: AudioBuffer, at: number, volume = 1, cue = false): Clip {
    const from = Math.max(this.started + at, this.ctx.currentTime), to = from + buffer.duration;
    this.heard = Math.max(this.heard, to - this.started);
    for (const [bus, low] of [[this.bowls, 0.4], [this.wild, cue ? 0.8 : 0.5]] as const) {
      bus.gain.setTargetAtTime(low, Math.max(from - 0.6, 0), 0.35);
      bus.gain.setTargetAtTime(1, to + 0.2, 1.1);
    }
    return this.play(buffer, at, volume * evenOut(buffer), this.guide);
  }

  private say(slot: string, buffer: AudioBuffer, at: number) {
    const old = this.slots[slot];
    if (old) try { old.source.stop(); } catch { /* already over */ }
    this.slots[slot] = this.speak(buffer, at);
  }

  /** A place between the left and right ear, feeding the bowls. */
  private seat(pan: number): { node: AudioNode; pan: AudioParam | null } {
    if (!this.ctx.createStereoPanner) return { node: this.bowls, pan: null };
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(this.bowls);
    return { node: p, pan: p.pan };
  }

  /** Real birds, water, wind or fire under the whole session, and a breeze that breathes with the person. */
  private async nature(mood: Mood, tl: Timeline, round: [Phase, number][]) {
    const [place, breeze] = await Promise.all([this.fetchClip(`/sounds/place-${mood}.mp3`), this.fetchClip("/sounds/breeze.mp3")]);
    if (this.closed || this.t > tl.end - 8) return;
    const s = this.started, now = this.ctx.currentTime;
    // Each file holds a 40-second loop with a spare second on either side.
    const loop = (buffer: AudioBuffer, into: AudioNode) => {
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true; source.loopStart = 1; source.loopEnd = 41;
      source.connect(into);
      source.start(now, 1);
      source.stop(s + tl.end + 45);
    };
    /** Rises on the inhale, falls on the exhale and stays put on a hold. */
    const swell = (param: AudioParam, rest: number, low: number, high: number) => {
      param.setValueAtTime(rest, 0);
      param.setValueAtTime(rest, s + tl.breathe - 4);
      param.linearRampToValueAtTime(low, s + tl.breathe);
      let at = s + tl.breathe, level = low;
      for (let r = 0; r < tl.rounds; r++) for (const [phase, seconds] of round) {
        at += seconds;
        level = phase === "in" ? high : phase === "out" ? low : level;
        param.linearRampToValueAtTime(level, at);
      }
      param.linearRampToValueAtTime(rest, Number.isFinite(tl.bath) ? Math.max(at + 3, s + tl.bath + 3) : at + 3);
    };
    if (place) {
      const level = this.ctx.createGain(), breath = this.ctx.createGain();
      breath.connect(level).connect(this.wild);
      level.gain.setValueAtTime(0, now);
      level.gain.setTargetAtTime(NATURE[mood], now, 4);
      if (Number.isFinite(tl.bath) && this.t < tl.bath) level.gain.setTargetAtTime(NATURE[mood] * 0.45, s + tl.bath, 3);
      if (Number.isFinite(tl.intention) && this.t < tl.intention) level.gain.setTargetAtTime(NATURE[mood] * 0.8, s + tl.intention, 3);
      // It carries on under the last screen, where stop() fades it. This is only for a phone that has gone to sleep.
      level.gain.setTargetAtTime(0, s + tl.end + 20, 6);
      if (tl.rounds) swell(breath.gain, 1, 0.75, 1.3);
      loop(place, breath);
    }
    if (breeze && tl.rounds && this.t < tl.breathe) {
      const air = this.ctx.createGain(), tone = this.ctx.createBiquadFilter();
      tone.type = "lowpass";
      air.connect(tone).connect(this.wild);
      swell(air.gain, 0, 0.04, 0.62);
      swell(tone.frequency, 400, 400, 2200);
      loop(breeze, air);
    }
  }

  async start(mood: Mood, pose: Pose, breath: Breath, lang: Lang, said: string, quick: boolean, roman: Record<string, string> | null = null) {
    const plan = PLAN[mood], tl = (this.tl = timeline(mood, breath, quick)), lines = LINES[lang];
    this.strikes = strikesFor(mood, tl);
    const shown = (key: string, text: string) => roman?.[key] ?? text;
    this.text = {
      greet: shown(`greet-${mood}`, lines.greet[mood]), pose: shown(`pose-${pose}`, lines.pose[pose]), meet: shown(`meet-${mood}`, lines.meet[mood]),
      settle: shown("settle", lines.settle), intention: shown(`intention-${mood}`, lines.intention[mood]), back: shown("back", fixedLine(lang, "back")!),
    };
    // Ask for the new lines straight away; the opening bowl covers the wait.
    const live = fetch("/api/session", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mood, lang, said, roman: !!roman, day: new Date().getDay() }), signal: AbortSignal.timeout(45_000),
    }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const voice = (line: string) => this.fetchClip(`/api/voice?v=${VOICE}&lang=${lang}&line=${line}`);
    const greet = voice(`greet-${mood}`), settleIn = voice(`pose-${pose}`), round = phases(mood, breath);
    this.round = round;
    const cues = this.cueClips(round, lang);
    const meet = voice(`meet-${mood}`), settle = voice("settle"), intention = voice(`intention-${mood}`), back = voice("back");
    const wishes = affirmKeys(mood, new Date().getDay(), tl.affirm.length).map((key, i) => ({ at: tl.affirm[i], text: shown(key, fixedLine(lang, key)!), clip: voice(key) }));
    this.affirm = wishes;

    await this.loading;
    if (this.closed) return;
    const s = this.sounds as Record<Sound, AudioBuffer>;
    this.started = this.ctx.currentTime + 0.15;

    void this.nature(mood, tl, round);
    const main = this.seat(PAN[SINGLE[plan.opening]]).node;
    this.play(s[plan.opening], 0, 0.9, main);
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
    this.lastBowl(s.close, tl.close);
    this.comeBack(back, tl);
    for (const { at, clip } of wishes) void clip.then((b) => { if (b && !this.closed && this.t < at + 1) this.speak(b, at); });

    const settleAt = tl.lines + (tl.breathe - tl.lines) / 2;
    const place = (slot: Slot) => (slot === "meet" ? tl.lines : slot === "settle" ? settleAt : tl.intention + 1);
    void greet.then((b) => { if (b && !this.closed && this.t < tl.pose - 5) this.speak(b, 4); });
    void settleIn.then((b) => { if (b && !this.closed && this.t < tl.pose + 1) this.speak(b, tl.pose); });
    const replaced = new Set<Slot>();
    for (const [slot, clip] of [["meet", meet], ["settle", settle], ["intention", intention]] as const)
      void clip.then((b) => { if (b && !this.closed && !replaced.has(slot) && this.t < place(slot) + 1) this.say(slot, b, place(slot)); });
    this.cue(cues, tl, round);
    void live.then(async (fresh) => {
      if (!fresh) return;
      await Promise.all((["meet", "settle", "intention"] as Slot[]).map(async (slot) => {
        const line = fresh[slot];
        if (!line?.audio) return;
        const bytes = Uint8Array.from(atob(line.audio), (c) => c.charCodeAt(0));
        const buffer = await this.ctx.decodeAudioData(bytes.buffer).catch(() => null);
        // Too long for its place, or too late: keep the fixed line.
        const room = slot === "intention" ? tl.affirm[0] - place(slot) - 1 : settleAt - tl.lines;
        if (!buffer || this.closed || buffer.duration > room + 1 || this.t > place(slot) - 0.3) return;
        replaced.add(slot);
        this.text[slot] = line.text;
        this.say(slot, buffer, place(slot));
      }));
    });
  }

  private lastBowl(bowl: AudioBuffer, at: number) {
    this.play(bowl, at, 0.8, this.bowls);
    this.heard = Math.max(this.heard, at + bowl.duration);
  }

  /** The guide always brings people back, however late the clip arrives: the session waits for it. */
  private comeBack(clip: Promise<AudioBuffer | null>, tl: Timeline) {
    void clip.then((b) => { if (b && !this.closed && !this.finished) this.speak(b, tl.back); });
  }

  private cueClips(round: [Phase, number][], lang: Lang) {
    return Promise.all((["in", "hold", "out"] as const).map(async (phase) => [phase, round.some(([p]) => p === phase) ? await this.fetchClip(`/api/voice?v=${VOICE}&lang=${lang}&line=${phase}`) : null] as const));
  }

  /** Every breath is guided to the last one, with the voice growing a little softer. */
  private cue(clips: ReturnType<Player["cueClips"]>, tl: Timeline, round: [Phase, number][]) {
    void clips.then((found) => {
      if (this.closed) return;
      const spoken = Object.fromEntries(found);
      let at = tl.breathe;
      for (let r = 0; r < tl.rounds; r++) for (const [phase, seconds] of round) {
        const clip = spoken[phase], loud = Math.max(0.5, 0.9 - r * 0.06);
        if (clip && this.t < at) this.speak(clip, at + 0.15, loud, true);
        at += seconds;
      }
    });
  }

  /** A breathing exercise by itself: the guide, and nature rising and falling with the breath. No bowls. */
  async breathe(breath: Breath, mood: Mood, pose: Pose, lang: Lang, quick: boolean, roman: Record<string, string> | null = null) {
    const tl = (this.tl = breathingOnly(mood, breath, quick)), round = (this.round = phases(mood, breath));
    this.kind = "breathing";
    this.strikes = [];
    const fixed = [{ at: 3, key: `greet-${mood}` }, { at: tl.pose, key: `pose-${pose}` }, { at: tl.back, key: "back" }];
    this.script = fixed.map(({ at, key }) => ({ at, text: roman?.[key] ?? fixedLine(lang, key) ?? "" }));
    const clips = fixed.map(({ key }) => this.fetchClip(`/api/voice?v=${VOICE}&lang=${lang}&line=${key}`)), cues = this.cueClips(round, lang);
    await this.ctx.resume();
    if (this.closed) return;
    this.started = this.ctx.currentTime + 0.15;
    void this.nature(mood, tl, round);
    fixed.forEach(({ at }, i) => at === tl.back ? this.comeBack(clips[i], tl) : void clips[i].then((b) => { if (b && !this.closed && this.t < at + 2) this.speak(b, at); }));
    this.cue(cues, tl, round);
  }

  /** A guided meditation: nature throughout, a bowl to begin and end, and long silences between the guide's words. */
  async meditate(style: Style, minutes: number, mood: Mood, pose: Pose, lang: Lang, said: string, quick: boolean, roman: Record<string, string> | null = null) {
    const plan = sitting(minutes, quick), tl = (this.tl = asTimeline(plan)), n = plan.steps.length;
    this.round = [];
    this.kind = style;
    this.span = [plan.steps[0], plan.close];
    this.strikes = sittingStrikes(mood, plan);
    const words = (key: string) => roman?.[key] ?? fixedLine(lang, key) ?? "";
    // Each stage has one fixed line. A step without one stays silent unless a new line arrives.
    const steps = plan.steps.map((at, i) => {
      const stage = stageOf(i, n), first = i === 0 || stageOf(i - 1, n) !== stage;
      return { at, name: `step${i}`, key: first ? `sit-${style}-${stage}` : null, new: false };
    });
    const fixed = [{ at: 4, key: `greet-${mood}` }, { at: tl.pose, key: `pose-${pose}` }, { at: plan.back, key: "back" }];
    this.script = [...fixed.map(({ at, key }) => ({ at, text: words(key) })), ...steps.map(({ at, key }) => ({ at, text: key ? words(key) : "" }))].sort((a, b) => a.at - b.at);

    const written = fetch("/api/meditate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ style, minutes, mood, lang, said, quick, roman: !!roman, day: new Date().getDay() }), signal: AbortSignal.timeout(45_000),
    }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const clips = new Map([...fixed.map((f) => f.key), ...steps.flatMap((s) => s.key ?? [])].map((key) => [key, this.fetchClip(`/api/voice?v=${VOICE}&lang=${lang}&line=${key}`)]));

    await this.loading;
    if (this.closed) return;
    const s = this.sounds as Record<Sound, AudioBuffer>;
    this.started = this.ctx.currentTime + 0.15;
    void this.nature(mood, tl, []);
    this.play(s[PLAN[mood].opening], 0, 0.9, this.seat(PAN[SINGLE[PLAN[mood].opening]]).node);
    this.lastBowl(s.close, plan.close);
    for (const { at, key } of fixed) if (key === "back") this.comeBack(clips.get(key)!, tl); else void clips.get(key)!.then((b) => { if (b && !this.closed && this.t < at + 2) this.speak(b, at); });
    for (const step of steps) if (step.key) void clips.get(step.key)!.then((b) => { if (b && !this.closed && !step.new && this.t < step.at + 1) this.say(step.name, b, step.at); });

    const fresh = (await written)?.steps as ({ text: string; shown: string; until: number; pass: string } | null)[] | undefined;
    if (!fresh) return;
    // Voices are fetched in order, three at a time, so the first steps are ready first.
    let next = 0;
    const worker = async () => {
      while (next < n && !this.closed) {
        const i = next++, step = steps[i], line = fresh[i];
        if (!line || this.t > step.at - 1) continue;
        const b = await this.fetchClip("/api/say", { text: line.text, lang, until: line.until, pass: line.pass });
        const room = (plan.steps[i + 1] ?? plan.close) - step.at;
        if (!b || this.closed || b.duration > room - 1 || this.t > step.at - 0.3) continue;
        step.new = true;
        this.say(step.name, b, step.at);
        const cue = this.script.find((c) => c.at === step.at);
        if (cue) cue.text = line.shown;
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  }

  /** One bowl, so people can check their volume before they begin. */
  async test() {
    await this.ctx.resume();
    await this.loading;
    if (!this.closed && !this.started && this.sounds.mid) this.play(this.sounds.mid, 0, 0.9, this.bowls);
  }

  pause() { return this.ctx.suspend(); }
  resume() { return this.ctx.resume(); }

  /** Fades everything out: quickly if someone ends early, slowly under the next screen after a whole session. */
  stop(whole = false) {
    if (this.closed) return;
    this.closed = true;
    const ctx = this.ctx;
    if (ctx.state === "running") {
      this.out.gain.setTargetAtTime(0, ctx.currentTime + (whole ? 2 : 0), whole ? 3 : 0.4);
      setTimeout(() => void ctx.close(), whole ? 18_000 : 2200);
    } else void ctx.close();
  }
}
