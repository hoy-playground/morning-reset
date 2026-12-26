"use client";
import { useEffect, useRef } from "react";
import { PLAN, partAt, type Mood, type Pose } from "../lib/config.ts";
import type { Player } from "../lib/player.ts";
import { Figure } from "./Figure.tsx";

// Seven bowls around the person, lowest to highest: [x, y, width].
const BOWLS: [number, number, number][] = [
  [195, 512, 100], [86, 478, 84], [304, 478, 80], [44, 402, 64], [346, 402, 60], [36, 322, 46], [354, 322, 42],
];
const DRAW_ORDER = [5, 6, 3, 4, 1, 2, 0]; // far to near
const RIPPLES = [0, 1, 2];
const SPARKS = [[60, 250, 0], [110, 180, 5], [158, 120, 9], [232, 150, 3], [276, 205, 11], [330, 235, 7], [205, 70, 13], [90, 90, 15]];

const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

function Bowl({ width: w }: { width: number }) {
  const h = w * 0.5, rim = w * 0.12;
  return (
    <g>
      <ellipse cx="0" cy="3" rx={w * 0.4} ry={w * 0.09} fill="#7A3B2A" />
      <path d={`M${-w / 2} ${-h}C${-w / 2} ${-h * 0.2} ${-w * 0.32} 0 0 0C${w * 0.32} 0 ${w / 2} ${-h * 0.2} ${w / 2} ${-h}Z`} fill="url(#brass)" />
      <path d={`M${-w * 0.42} ${-h * 0.55}C${-w * 0.2} ${-h * 0.42} ${w * 0.2} ${-h * 0.42} ${w * 0.42} ${-h * 0.55}`} fill="none" stroke="#6E4A1F" strokeOpacity=".55" strokeWidth="1.5" />
      <ellipse cx="0" cy={-h} rx={w / 2} ry={rim} fill="#4A3216" stroke="#F0CC85" strokeWidth="2" />
    </g>
  );
}

export function Scene({ player, mood, pose }: { player: Player; mood: Mood; pose: Pose }) {
  const root = useRef<SVGSVGElement>(null);
  const plan = PLAN[mood];

  useEffect(() => {
    const svg = root.current!;
    const all = (name: string) => [...svg.querySelectorAll<SVGElement>(`[data-part="${name}"]`)];
    const aura = all("aura")[0], dawn = all("dawn")[0], person = all("person")[0], mallet = all("mallet")[0];
    const bowls = all("bowl").sort((a, b) => Number(a.dataset.n) - Number(b.dataset.n));
    const glows = bowls.map((b) => b.querySelector<SVGElement>(".glow")!);
    const ripples = bowls.map((b) => [...b.querySelectorAll<SVGElement>(".ripple")]);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const round = plan.inhale + plan.exhale;
    let frame = 0;

    const draw = () => {
      frame = requestAnimationFrame(draw);
      const t = player.t, tl = player.tl, part = partAt(t, tl);

      // The light and the body follow the breath: guided first, then at a slow resting pace.
      const p = part === "breathe" ? (t - tl.breathe) % round : t % 11;
      const inhale = part === "breathe" ? plan.inhale : 5, exhale = part === "breathe" ? plan.exhale : 6;
      const k = 0.5 - 0.5 * Math.cos(Math.PI * (p < inhale ? p / inhale : 1 - (p - inhale) / exhale));
      const depth = part === "breathe" ? 1 : 0.35;
      aura.setAttribute("transform", `translate(195 ${pose === "sit" ? 262 : 300}) scale(${still ? 1 : 0.8 + 0.42 * k * depth})`);
      aura.style.opacity = String(0.55 + 0.35 * k * depth);
      person.setAttribute("transform", `translate(195 ${pose === "sit" ? 322 : 330}) scale(1 ${still ? 1 : 1 + 0.018 * k})`);
      dawn.style.opacity = String(0.2 + 0.65 * smooth(t / tl.end));

      const strikes = player.strikes;
      let next = strikes.findIndex((s) => s.at > t);
      if (next < 0) next = strikes.length;
      bowls.forEach((bowl, n) => {
        let last = -1;
        for (let i = next - 1; i >= 0 && t - strikes[i].at < 9; i--) if (strikes[i].bowl === n) { last = i; break; }
        const age = last < 0 ? 99 : t - strikes[last].at, force = last < 0 ? 0 : strikes[last].force;
        glows[n].style.opacity = String(age < 9 ? force * Math.exp(-age / 2.6) : 0);
        const w = BOWLS[n][2];
        const hum = still || age > 2.5 ? 0 : Math.sin(age * 70) * 0.9 * force * Math.exp(-age * 1.8);
        bowl.setAttribute("transform", `translate(${BOWLS[n][0] + hum} ${BOWLS[n][1]})`);
        ripples[n].forEach((r, i) => {
          const a = age - i * 0.7, on = a > 0 && a < 6;
          r.style.opacity = String(on ? force * 0.75 * (1 - a / 6) ** 1.5 : 0);
          if (on) { const size = still ? 0.8 : 0.5 + a * 0.3; r.setAttribute("rx", String(w * size)); r.setAttribute("ry", String(w * size * 0.28)); }
        });
      });

      // One mallet glides to the next bowl, taps it as the note sounds, then rests out of sight.
      const from = strikes[next - 1], to = strikes[next];
      const since = from ? t - from.at : 99, until = to ? to.at - t : 99;
      const spot = (n: number) => ({ x: BOWLS[n][0] + BOWLS[n][2] / 2, y: BOWLS[n][1] - BOWLS[n][2] * 0.5 });
      const near = until < 1.8 ? to : since < 1.6 ? from : undefined;
      let seen = 0;
      if (near && !still) {
        const target = spot(near.bowl);
        const start = from && since + until < 3.4 ? spot(from.bowl) : { x: target.x + 14, y: target.y - 34 };
        const travel = near === to ? smooth(1 - (until - 0.35) / 1.3) : 1;
        const swing = near === to ? (until < 0.35 ? smooth(1 - until / 0.35) : 0) : 1 - smooth(since / 0.7);
        seen = near === to ? smooth((1.8 - until) / 0.6) : 1 - smooth((since - 0.7) / 0.8);
        mallet.setAttribute("transform", `translate(${mix(start.x, target.x, travel) + 9 * (1 - swing)} ${mix(start.y, target.y, travel) - 7 * (1 - swing)}) rotate(${mix(26, 4, swing)})`);
      }
      mallet.style.opacity = String(seen);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [player, plan, pose]);

  return (
    <svg ref={root} className="scene" viewBox="0 0 390 560" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="brass" x1="0" x2="1">
          <stop offset="0" stopColor="#7A5526" /><stop offset=".3" stopColor="#D9A650" /><stop offset=".48" stopColor="#F2CF8A" /><stop offset=".7" stopColor="#B9813A" /><stop offset="1" stopColor="#6B4820" />
        </linearGradient>
        <radialGradient id="dawn"><stop offset="0" stopColor="#F0C27A" stopOpacity=".75" /><stop offset=".45" stopColor="#D98F55" stopOpacity=".32" /><stop offset="1" stopColor="#D98F55" stopOpacity="0" /></radialGradient>
        <radialGradient id="aura"><stop offset="0" stopColor="#F6E3B4" stopOpacity=".7" /><stop offset=".55" stopColor={plan.color} stopOpacity=".6" /><stop offset="1" stopColor={plan.color} stopOpacity="0" /></radialGradient>
        <radialGradient id="ring"><stop offset="0" stopColor="#FFE3A3" stopOpacity=".95" /><stop offset="1" stopColor="#FFE3A3" stopOpacity="0" /></radialGradient>
      </defs>

      <ellipse data-part="dawn" cx="195" cy="205" rx="300" ry="215" fill="url(#dawn)" />
      {SPARKS.map(([x, y, wait]) => <circle key={wait} className="spark" cx={x} cy={y} r="1.8" fill="#F6E3B4" style={{ animationDelay: `-${wait}s` }} />)}
      <ellipse cx="195" cy="420" rx="212" ry="126" fill="#000" opacity=".2" />
      <ellipse cx="195" cy="416" rx="200" ry="116" fill="none" stroke="#E6EBDC" strokeOpacity=".12" strokeWidth="1.5" />

      <circle data-part="aura" r="128" fill="url(#aura)" transform={`translate(195 ${pose === "sit" ? 262 : 300})`} />
      <g data-part="person" transform={`translate(195 ${pose === "sit" ? 322 : 330})`}><Figure pose={pose} /></g>

      {DRAW_ORDER.map((n) => {
        const [x, y, w] = BOWLS[n];
        return (
          <g key={n} data-part="bowl" data-n={n} transform={`translate(${x} ${y})`}>
            {RIPPLES.map((i) => <ellipse key={i} className="ripple" cx="0" cy={-w * 0.5} rx={w / 2} ry={w * 0.12} fill="none" stroke="#F6E3B4" strokeWidth="1.6" opacity="0" />)}
            <ellipse className="glow" cx="0" cy={-w * 0.42} rx={w * 0.95} ry={w * 0.62} fill="url(#ring)" opacity="0" />
            <Bowl width={w} />
          </g>
        );
      })}

      <g data-part="mallet" opacity="0">
        <path d="M5 -3L46 -34" stroke="#A8743F" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="4" cy="-2" rx="9" ry="8" fill="#E6D9BD" stroke="#B9A67F" strokeWidth="1.5" />
      </g>

      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(390 0) scale(-1 1)" : undefined}>
          <g className={side ? "branch late" : "branch"} fill="#7C9A6E">
            <path d="M-6 6C40 14 84 40 112 84" fill="none" stroke="#5B7550" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M26 13C32 34 48 44 66 40C62 22 46 10 26 13Z" /><path d="M44 21C58 6 78 4 92 14C82 30 62 34 44 21Z" />
            <path d="M66 36C68 58 82 70 98 70C98 50 84 38 66 36Z" opacity=".85" /><path d="M84 52C100 42 118 44 130 58C116 68 98 68 84 52Z" opacity=".85" />
            <path d="M112 84C108 102 114 116 128 124C134 106 128 92 112 84Z" opacity=".7" />
          </g>
        </g>
      ))}
    </svg>
  );
}
