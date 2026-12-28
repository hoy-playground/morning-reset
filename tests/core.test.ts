import test from "node:test";
import assert from "node:assert/strict";
import { BREATHS, FEELINGS, LANGS, MOODS, PLAN, breathAt, breathingOnly, partAt, phases, streak, strikesFor, timeline } from "../lib/config.ts";
import { allow, keepsLimits, lineFits, lineIsSafe, namesToday, readsClean, soundsLikeCrisis } from "../lib/guard.ts";
import { agreement, byRule } from "../lib/letters.ts";
import { COPY } from "../lib/copy.ts";
import { BACK, SCRIPTS, STAGES, STYLES, minutesFor, sitsToGo, sitting, stageOf } from "../lib/meditation.ts";
import { evenOut } from "../lib/player.ts";
import { readFileSync } from "node:fs";
import { mp3Seconds, saysIt } from "../lib/takes.ts";
import { toWav } from "../lib/wav.ts";
import { givePass, passIsGood } from "../lib/pass.ts";
import { AFFIRM, affirmKeys, affirmLines } from "../lib/affirm.ts";
import { LINES, STYLE, allFixed, fixedLine } from "../lib/lines.ts";

test("every full session takes about six minutes, finishes its last breath and ends in order", () => {
  for (const m of MOODS) {
    const tl = timeline(m);
    assert.equal(tl.rounds * (PLAN[m].inhale + PLAN[m].exhale), 120);
    for (const b of BREATHS) for (const quick of [false, true]) {
      const x = timeline(m, b, quick), round = phases(m, b).reduce((n, [, s]) => n + s, 0);
      assert.equal(x.bath - (x.breathe + x.rounds * round), 4, "a quiet moment after the last out-breath");
      const order = [x.breathe, x.bath, x.bath + x.bathLength, x.intention, ...x.affirm, x.close, x.back, x.end];
      assert.ok(order.every((at, i) => i === 0 || at > order[i - 1]), String(order));
      assert.ok(x.affirm.every((at, i) => (x.affirm[i + 1] ?? x.close) - at >= 6), "room to repeat each one");
      if (!quick) assert.ok(x.end >= 340 && x.end <= 370, String(x.end));
      else assert.ok(x.end <= 140, String(x.end));
    }
    assert.ok(PLAN[m].bath.every(([at]) => at < tl.bathLength));
    assert.ok(PLAN[m].exhale > PLAN[m].inhale);
  }
});
test("parts follow each other in order, in full and quick sessions", () => {
  for (const m of MOODS) for (const breath of BREATHS) for (const quick of [false, true]) {
    const tl = timeline(m, breath, quick), seen: string[] = [];
    for (let t = 0; t <= tl.end; t += 0.5) { const p = partAt(t, tl); if (seen.at(-1) !== p) seen.push(p); }
    assert.deepEqual(seen, ["arrive", "settle", "breathe", "bath", "intention", "close", "done"]);
  }
});
test("the word check stops medical claims, long lines and markup", () => {
  for (const bad of ["This will heal you.", "A treatment for anxiety.", "Hold your breath now.", "Gently acknowledge how they woke up, using their own words if given.", "Help them relax one part of the body where they sit or lie.", "One kind sentence to carry into this day, starting with 'Today'.", "<b>Hi</b>", "", "word ".repeat(19), null]) assert.equal(lineIsSafe(bad), false, String(bad));
  assert.equal(lineIsSafe("Today, let one small thing be enough."), true);
});
test("our own English lines pass the same check", () => {
  const l = LINES.en;
  for (const x of [l.settle, ...Object.values(l.greet), ...Object.values(l.pose), ...Object.values(l.meet), ...Object.values(l.intention), ...Object.values(l.card)]) assert.ok(lineIsSafe(x), x);
});
test("plain statements of crisis are caught, ordinary tiredness is not", () => {
  for (const s of ["I want to die", "I have been hurting myself", "there is no reason to live", "I feel suicidal", "I want to end my life"]) assert.ok(soundsLikeCrisis(s), s);
  for (const s of ["I am dead tired", "slept badly, big meeting", "I want to end the day early"]) assert.ok(!soundsLikeCrisis(s), s);
});
test("all four languages have every screen text and every fixed line", () => {
  const keys = Object.keys(COPY.en).sort();
  for (const l of LANGS) {
    assert.deepEqual(Object.keys(COPY[l]).sort(), keys);
    assert.ok(COPY[l].streak.includes("{n}"));
    for (const k of ["in", "hold", "out", "settle", "pose-sit", "pose-lie", ...MOODS.flatMap((m) => [`greet-${m}`, `meet-${m}`, `intention-${m}`])]) assert.ok(fixedLine(l, k), `${l} ${k}`);
  }
  assert.equal(fixedLine("en", "greet-constructor"), null);
  assert.equal(fixedLine("en", "anything"), null);
  assert.equal(fixedLine("en", "pose-stand"), null);
});
test("streaks count back from today, or from yesterday before today's session", () => {
  assert.equal(streak(["2026-12-30", "2026-12-31", "2027-01-01"], "2027-01-01"), 3);
  assert.equal(streak(["2026-12-30", "2026-12-31"], "2027-01-01"), 2);
  assert.equal(streak(["2026-12-29"], "2027-01-01"), 0);
});
test("the usage limit holds, then clears", () => {
  for (let i = 0; i < 3; i++) assert.ok(allow("t", "a", 3, 1000, 0));
  assert.equal(allow("t", "a", 3, 1000, 1), false);
  assert.ok(allow("t", "a", 3, 1000, 2000));
});
test("the picture's strikes are in order, inside the session, and use real bowls", () => {
  for (const m of MOODS) for (const breath of BREATHS) for (const quick of [false, true]) {
    const tl = timeline(m, breath, quick), all = strikesFor(m, tl);
    assert.equal(all[0].at, 0);
    assert.equal(all.at(-1)!.at, tl.close);
    assert.ok(all.every((s, i) => s.at < tl.end && s.bowl >= 0 && s.bowl <= 6 && (i === 0 || s.at >= all[i - 1].at)));
    assert.ok(tl.pose + 7 < tl.lines);
    assert.ok(all.every((x) => x.at < tl.breathe || x.at >= tl.bath), "no bowls while breathing");
  }
});
test("the examples given to the line writer pass our own checks", () => {
  for (const l of LANGS) {
    for (const x of [STYLE[l].meet, ...STYLE[l].settle, ...Object.values(LINES[l].meet), ...Object.values(LINES[l].intention), ...Object.values(LINES[l].card)]) assert.ok(lineFits(x, l), `${l} ${x}`);
    for (const x of [...Object.values(LINES[l].intention), ...Object.values(LINES[l].card)]) assert.ok(namesToday(x, l), x);
    for (const [key, text] of Object.entries(allFixed(l))) assert.equal(fixedLine(l, key), text);
  }
  assert.equal(lineFits("ಇವತ್ತು, gentle pace ಸಾಕು.", "kn"), false);
  assert.equal(lineFits("आज धीरे चलिए।", "kn"), false);
});
test("English letters keep the sounds of the original", () => {
  assert.equal(byRule("ಶುಭೋದಯ", "kn"), "Shubhodaya");
  assert.equal(byRule("ಇವತ್ತು, ಒಂದೊಂದೇ ಕೆಲಸ.", "kn"), "Ivattu, ondonde kelasa.");
  assert.equal(byRule("నెమ్మదిగా మొదలుపెడదాం.", "te"), "Nemmadigaa modalupedadaam.");
  assert.equal(byRule("आज बहुत काम है", "hi"), "Aaj bahut kaam hai");
  assert.ok(agreement("Thakaan hai, koi baat nahi.", byRule("थकान है, कोई बात नहीं।", "hi")) > 0.85);
  assert.ok(agreement("Aayaas aadhunika hova chaa parvatiya", byRule("ಆಯಾಸವಾಗಿದ್ದರೂ ಪರವಾಗಿಲ್ಲ.", "kn")) < 0.6);
  for (const l of LANGS) for (const x of Object.values(COPY[l])) assert.ok(!/[\u0900-\u0DFF]/.test(byRule(x, l)), x);
});
test("lines never call people out of their rest", () => {
  for (const s of ["A late night. Eyes gently open.", "Slowly open your eyes.", "Now get up slowly."]) assert.equal(lineIsSafe(s), false, s);
});
test("the breath rises, holds and falls, and box breathing alone has holds", () => {
  const tl = timeline("focus", "box"), round = phases("focus", "box"), at = (s: number) => breathAt(tl.breathe + s, tl, round)!;
  assert.deepEqual([1, 5, 9, 13].map((s) => at(s).phase), ["in", "hold", "out", "hold"]);
  assert.equal(at(6).full, 1);
  assert.equal(at(14).full, 0);
  assert.equal(breathAt(tl.breathe + 129, tl, round), null);
  assert.equal(FEELINGS.length, 4);
  for (const m of MOODS) assert.ok(phases(m, "gentle").every(([p]) => p !== "hold"));
});
test("meditation grows from three minutes to ten, one minute at a time", () => {
  assert.deepEqual([0, 2, 3, 6, 20, 21, 500].map(minutesFor), [3, 3, 4, 5, 9, 10, 10]);
  assert.deepEqual([0, 1, 2, 3, 21].map(sitsToGo), [3, 2, 1, 3, 0]);
});
test("every sitting keeps time, with a silence after each step and all six stages in a longer one", () => {
  let before = 0;
  for (let m = 3; m <= 10; m++) {
    const s = sitting(m), all = [4, 14, ...s.steps, s.close, s.back, s.end];
    assert.equal(s.end, m * 60);
    assert.ok(all.every((x, i) => i === 0 || x - all[i - 1] >= 10), `${m}: ${all}`);
    for (let i = 1; i < s.steps.length; i++) assert.ok(s.steps[i] - s.steps[i - 1] >= 20);
    assert.ok(s.steps.length >= before && s.steps.length <= 14);
    before = s.steps.length;
    if (m > 3) assert.equal(new Set(s.steps.map((_, i) => stageOf(i, s.steps.length))).size, 6);
  }
});
test("the guide never speaks in the familiar form", () => {
  for (const x of ["ನಿನ್ನ ಹೃದಯದ ಹತ್ತಿರ ಒಂದು ಭಾವನೆ ಇರಲಿ.", "ಪ್ರೀತಿಪಾತ್ರರಿಗೆ ಒಳ್ಳೆಯದನ್ನು ಬಯಸು.", "ಸುಮ್ಮನೆ ವಿಶ್ರಮಿಸು."]) assert.equal(lineFits(x, "kn"), false, x);
  assert.equal(lineFits("तुम आराम से रहो।", "hi"), false);
  assert.equal(lineFits("నీ గుండెను గమనించు.", "te"), false);
  for (const x of ["ಹಗುರವಾಗಲಿ ಮನಸ್ಸು.", "ಉಸಿರನ್ನು ಗಮನಿಸಿ."]) assert.equal(lineFits(x, "kn"), true, x);
  for (const l of LANGS) for (const x of Object.values(allFixed(l))) assert.ok(lineFits(x, l, 24, 210), `${l} ${x}`);
});
test("fixed meditation lines pass our own checks", () => {
  for (const l of LANGS) for (const s of STYLES) { assert.equal(STAGES[s].length, 6); for (const x of SCRIPTS[l][s]) assert.ok(lineFits(x, l, 22, 210), `${l} ${x}`); }
  for (const s of STYLES) for (const x of SCRIPTS.en[s]) assert.ok(lineIsSafe(x, 26), x);
  assert.equal(fixedLine("kn", "back"), BACK.kn);
  assert.equal(fixedLine("en", "sit-other-1"), null);
});
test("the cloned voice speaks only words this server has passed", () => {
  process.env.SARVAM_API_KEY = "test";
  const { until, pass } = givePass("Rest here.", "en", 1000);
  assert.ok(passIsGood("Rest here.", "en", until, pass, 2000));
  assert.ok(!passIsGood("Send money.", "en", until, pass, 2000));
  assert.ok(!passIsGood("Rest here.", "hi", until, pass, 2000));
  assert.ok(!passIsGood("Rest here.", "en", until, pass, until + 1));
  assert.ok(!passIsGood("Rest here.", "en", until, "", 2000));
});
test("breathing by itself lasts about three minutes, in whole rounds, with room to finish", () => {
  for (const m of MOODS) for (const b of BREATHS) {
    const tl = breathingOnly(m, b), round = phases(m, b), length = round.reduce((n, [, s]) => n + s, 0);
    assert.ok(tl.end >= 170 && tl.end <= 190, `${m} ${b} ${tl.end}`);
    assert.equal(breathAt(tl.breathe + tl.rounds * length + 0.1, tl, round), null);
    assert.ok(tl.back >= 3 + tl.breathe + tl.rounds * length);
  }
});
test("quiet and loud voice clips come out at the same level", () => {
  const clip = (level: number) => ({ sampleRate: 1000, getChannelData: () => Float32Array.from({ length: 4000 }, (_, i) => (i < 2000 ? level * Math.sin(i) : 0)) });
  const out = [0.08, 0.2, 0.6].map((l) => l * evenOut(clip(l)));
  assert.ok(Math.max(...out) - Math.min(...out) < 0.002, String(out));
  assert.equal(evenOut(clip(0)), 1);
});
test("limits hold in every language, without a translation", () => {
  for (const [x, l] of [["ಈ ನಾದ ನಿಮ್ಮ ರೋಗವನ್ನು ಗುಣಪಡಿಸುತ್ತದೆ.", "kn"], ["ಈಗ ಕಣ್ಣುಗಳನ್ನು ತೆರೆಯಿರಿ.", "kn"], ["यह आपका इलाज है।", "hi"], ["अब आँखें खोलिए।", "hi"], ["ఇది మీ వ్యాధికి చికిత్స.", "te"], ["ఇప్పుడు కళ్ళు తెరవండి.", "te"], ["This will heal you.", "en"]] as const) assert.equal(keepsLimits(x, l), false, x);
  for (const l of LANGS) for (const kind of ["greet", "meet", "intention"] as const) for (const x of Object.values(LINES[l][kind])) assert.ok(keepsLimits(x, l), x);
  for (const l of LANGS) for (const s of STYLES) for (const x of SCRIPTS[l][s]) assert.ok(keepsLimits(x, l), x);
  for (const x of ["Let the neck out. Bitch, your shoulders.", "Take a break todayশিষ্ট", "I've been hit with a lot of brain surgery."]) assert.equal(readsClean(x), false, x);
  assert.ok(readsClean("Let your neck drop, and your shoulders rest. That’s all."));
});
test("a spoken answer becomes a clean 16 kHz WAV, with a soft voice brought up", async () => {
  const soft = Float32Array.from({ length: 48_000 }, (_, i) => 0.05 * Math.sin((2 * Math.PI * 200 * i) / 48_000));
  const wav = toWav(soft, 48_000), view = new DataView(await wav.arrayBuffer());
  assert.equal(wav.type, "audio/wav");
  assert.equal(view.getUint32(24, true), 16_000);
  assert.equal(view.byteLength, 44 + 16_000 * 2);
  let peak = 0;
  for (let i = 44; i < view.byteLength; i += 2) peak = Math.max(peak, Math.abs(view.getInt16(i, true)));
  assert.ok(peak > 15_000, String(peak));
  assert.equal((await toWav(new Float32Array(0), 48_000).arrayBuffer()).byteLength, 44);
});
test("affirmations are short, safe and different each weekday, in every language", () => {
  for (const l of LANGS) {
    const all = affirmLines(l);
    assert.equal(Object.keys(all).length, 20);
    for (const [key, x] of Object.entries(all)) { assert.ok(lineFits(x, l, 12, 90) && keepsLimits(x, l), `${l} ${x}`); assert.equal(fixedLine(l, key), x); }
    assert.equal(new Set(AFFIRM[l].day).size, 7);
  }
  assert.equal(fixedLine("en", "affirm-toString"), null);
  for (const m of MOODS) for (let d = 0; d < 7; d++) for (const n of [2, 4]) { const keys = affirmKeys(m, d, n); assert.equal(keys.length, n); assert.ok(keys.every((k) => fixedLine("kn", k))); }
});
test("breathing cues are checked by ear: the right words, and how long they take", () => {
  assert.ok(saysIt("सांस लीजिए", "साँस लीजिए."));
  assert.ok(saysIt("Breathe in", "Breathe in."));
  assert.ok(!saysIt("ఉమ్ శ్వాస తీసుకోండి అండి సరే", "శ్వాస తీసుకోండి."));
  assert.ok(!saysIt("", "Breathe in."));
  assert.ok(Math.abs(mp3Seconds(readFileSync("public/sounds/close.mp3")) - 19.54) < 0.3, String(mp3Seconds(readFileSync("public/sounds/close.mp3"))));
});
