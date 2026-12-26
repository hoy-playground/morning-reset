"use client";
import { useEffect, useRef } from "react";
import { PLAN, breathAt, type Mood, type Phase, type Pose } from "../lib/config.ts";
import type { Copy } from "../lib/copy.ts";
import type { Style } from "../lib/meditation.ts";
import type { Player } from "../lib/player.ts";
import { Figure } from "./Figure.tsx";
import { Diya, Place } from "./Place.tsx";

// Each practice has its own moving picture. The bowls belong to the sound bath alone.

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const PETALS = Array.from({ length: 12 }, (_, i) => i * 30);
const LOTUS = "M0 0C-26 -30 -24 -78 0 -104C24 -78 26 -30 0 0Z";

function useFrames(draw: (part: (name: string) => SVGElement[]) => void) {
  const root = useRef<SVGSVGElement>(null), latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    const found = new Map<string, SVGElement[]>(), svg = root.current!;
    const part = (name: string) => found.get(name) ?? (found.set(name, [...svg.querySelectorAll<SVGElement>(`[data-part="${name}"]`)]), found.get(name)!);
    let frame = 0;
    const loop = () => { frame = requestAnimationFrame(loop); latest.current(part); };
    loop();
    return () => cancelAnimationFrame(frame);
  }, []);
  return root;
}

const Behind = ({ mood, shade = 0.55 }: { mood: Mood; shade?: number }) => (
  <>
    <Place mood={mood} ground={PLAN[mood].deep} />
    <rect x="-300" y="-420" width="1000" height="1300" fill={PLAN[mood].deep} opacity={shade} />
  </>
);

/** Breathing: a flower that opens and closes, inside a square for box breathing. The number counts down each part. */
export function BreathScene({ player, mood, t }: { player: Player; mood: Mood; t: Copy }) {
  const X = 195, Y = 270, S = 262, box = player.round.length === 4;
  const corners = [[X - S / 2, Y + S / 2], [X - S / 2, Y - S / 2], [X + S / 2, Y - S / 2], [X + S / 2, Y + S / 2]];
  const R = 150, round = player.round, total = round.reduce((n, [, s]) => n + s, 0);
  const at = (a: number, r = R) => [X + r * Math.sin(a), Y - r * Math.cos(a)];
  const root = useFrames((part) => {
    const now = player.t, b = breathAt(now, player.tl, round), full = b?.full ?? 0;
    part("petals").forEach((g, ring) => {
      const size = (ring ? 0.62 : 0.5) + (ring ? 0.42 : 0.72) * full;
      g.setAttribute("transform", `translate(${X} ${Y}) rotate(${(ring ? -1 : 1) * full * 16}) scale(${size})`);
      g.style.opacity = String((ring ? 0.75 : 0.45) + 0.2 * full);
    });
    part("halo")[0].setAttribute("transform", `translate(${X} ${Y}) scale(${0.75 + 0.6 * full})`);
    part("count")[0].textContent = b ? String(b.left) : "";
    const dot = part("dot")[0], sides = part("side");
    sides.forEach((s, i) => { s.style.opacity = b?.step === i ? "1" : "0.28"; });
    dot.style.opacity = b ? "1" : "0";
    if (!b) return;
    if (box) {
      const [ax, ay] = corners[b.step], [bx, by] = corners[(b.step + 1) % 4];
      dot.setAttribute("transform", `translate(${ax + (bx - ax) * b.done} ${ay + (by - ay) * b.done})`);
    } else {
      const before = round.slice(0, b.step).reduce((n, [, s]) => n + s, 0);
      const [x, y] = at(((before + b.done * round[b.step][1]) / total) * Math.PI * 2);
      dot.setAttribute("transform", `translate(${x} ${y})`);
    }
  });
  const word = (phase: Phase) => t[phase];
  let from = 0;
  return (
    <svg ref={root} className="scene" viewBox="0 0 390 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <Behind mood={mood} />
      <defs>
        <radialGradient id="bloom"><stop offset="0" stopColor="#FFF1C9" stopOpacity=".95" /><stop offset=".5" stopColor="#F2B98A" stopOpacity=".5" /><stop offset="1" stopColor="#F2B98A" stopOpacity="0" /></radialGradient>
        <linearGradient id="petal" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stopColor="#FFE9BE" /><stop offset="1" stopColor="#E59A86" /></linearGradient>
      </defs>
      <circle data-part="halo" r="128" fill="url(#bloom)" />
      {[0, 1].map((ring) => <g key={ring} data-part="petals">{PETALS.map((a) => <path key={a} d={LOTUS} transform={`rotate(${a + ring * 15})`} fill="url(#petal)" stroke="#FFF4DC" strokeOpacity=".55" strokeWidth="1.2" opacity={ring ? 0.8 : 0.6} />)}</g>)}
      <circle cx={X} cy={Y} r="34" fill="#5A3326" opacity=".72" />
      <text data-part="count" x={X} y={Y + 13} textAnchor="middle" fontSize="38" fontWeight="600" fill="#FFF4DC" />
      {box ? round.map(([phase], i) => {
        const [ax, ay] = corners[i], [bx, by] = corners[(i + 1) % 4];
        const label = [[ax - 16, Y, -90], [X, ay - 16, 0], [ax + 16, Y, 90], [X, ay + 32, 0]][i];
        return (
          <g key={i} data-part="side">
            <path d={`M${ax} ${ay}L${bx} ${by}`} stroke="#FFE3A3" strokeWidth="6" strokeLinecap="round" />
            <text transform={`translate(${label[0]} ${label[1]}) rotate(${label[2]})`} textAnchor="middle" fontSize="17" fontWeight="600" fill="#FFF4DC">{word(phase)}</text>
          </g>
        );
      }) : round.map(([phase, seconds], i) => {
        const a = (from / total) * Math.PI * 2 + 0.05, b = ((from += seconds) / total) * Math.PI * 2 - 0.05, [ax, ay] = at(a), [bx, by] = at(b);
        return <path key={i} data-part="side" d={`M${ax} ${ay}A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${bx} ${by}`} fill="none" stroke={phase === "in" ? "#FFE3A3" : "#BFE0D4"} strokeWidth="6" strokeLinecap="round" />;
      })}
      <g data-part="dot"><circle r="17" fill="#FFE3A3" opacity=".35" /><circle r="9" fill="#FFF8E2" /></g>
    </svg>
  );
}

type Sit = { player: Player; mood: Mood; pose: Pose };

/** How far a sitting has come, from 0 to 1, between the guide's first step and the call back. */
const progress = (player: Player) => clamp((player.t - player.span[0]) / (player.span[1] - player.span[0]));
const slow = (t: number) => { const p = t % 11; return 0.5 - 0.5 * Math.cos(Math.PI * (p < 5 ? p / 5 : 1 - (p - 5) / 6)); };

/** Breath awareness: ribbons of air that drift in and out with a slow, unhurried breath. */
function Air({ player, mood, pose }: Sit) {
  const lines = [[-46, 1], [-24, 0.8], [0, 1], [24, 0.8], [46, 0.6]];
  const root = useFrames((part) => {
    const k = slow(player.t);
    part("air").forEach((p, i) => { p.setAttribute("stroke-dashoffset", String(420 - 420 * k + i * 26)); p.style.opacity = String(0.25 + 0.7 * k); });
    part("glow")[0].setAttribute("transform", `translate(195 ${pose === "sit" ? 300 : 352}) scale(${0.75 + 0.45 * k})`);
    part("body")[0].setAttribute("transform", `translate(195 ${pose === "sit" ? 420 : 400}) scale(${pose === "sit" ? 1.6 : 1.35} ${(pose === "sit" ? 1.6 : 1.35) * (1 + 0.02 * k)})`);
  });
  const face = pose === "sit" ? [195, 285] : [84, 368];
  return (
    <svg ref={root} className="scene" viewBox="0 0 390 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <Behind mood={mood} shade={0.42} />
      <defs><radialGradient id="glowair"><stop offset="0" stopColor="#D8F2E8" stopOpacity=".75" /><stop offset="1" stopColor="#8CC9BB" stopOpacity="0" /></radialGradient></defs>
      <circle data-part="glow" r="170" fill="url(#glowair)" />
      <g data-part="body"><Figure pose={pose} /></g>
      {[-1, 1].filter((side) => pose === "sit" || side === 1).map((side) => lines.map(([dy, o]) => (
        <path key={`${side}${dy}`} data-part="air" d={`M${face[0] + side * 230} ${face[1] + dy * 2.6 - 40}C${face[0] + side * 150} ${face[1] + dy * 3 - 100} ${face[0] + side * 110} ${face[1] + dy * 1.6 + 26} ${face[0] + side * 26} ${face[1] + dy * 0.12}`}
          fill="none" stroke="#E4F7F0" strokeOpacity={o} strokeWidth="3.2" strokeLinecap="round" strokeDasharray="210 210" />
      )))}
    </svg>
  );
}

/** Body scan: a warm light that travels slowly from head to feet. */
function Scan({ player, mood, pose }: Sit) {
  const lie = pose === "lie", size = lie ? 1.5 : 2.1, base = lie ? 330 : 440;
  const spot = (p: number) => (lie ? [195 + (-92 + 196 * p) * size, base - (24 - 14 * p) * size] : [195, base - (98 - 96 * p) * size]);
  const root = useFrames((part) => {
    const p = progress(player), [x, y] = spot(p), k = slow(player.t);
    part("light")[0].setAttribute("transform", `translate(${x} ${y}) scale(${0.9 + 0.2 * k})`);
    part("mark").forEach((m, i) => { m.style.opacity = String(soft((p * 6 - i) * 2 + 0.4)); });
    part("body")[0].setAttribute("transform", `translate(195 ${base}) scale(${size} ${size * (1 + 0.015 * k)})`);
  });
  return (
    <svg ref={root} className="scene" viewBox="0 0 390 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <Behind mood={mood} shade={0.66} />
      <defs><radialGradient id="scan"><stop offset="0" stopColor="#FFE9A8" stopOpacity=".95" /><stop offset=".45" stopColor="#F2B25E" stopOpacity=".5" /><stop offset="1" stopColor="#F2B25E" stopOpacity="0" /></radialGradient></defs>
      {Array.from({ length: 6 }, (_, i) => { const [x, y] = spot((i + 0.5) / 6); return <circle key={i} data-part="mark" cx={x} cy={y} r={lie ? 46 : 62} fill="url(#scan)" opacity="0" />; })}
      <g data-part="body"><Figure pose={pose} /></g>
      <g data-part="light" style={{ mixBlendMode: "screen" }}><circle r={lie ? 62 : 82} fill="url(#scan)" /><circle r={lie ? 74 : 98} fill="none" stroke="#FFE9A8" strokeOpacity=".5" strokeWidth="1.5" /></g>
    </svg>
  );
}

/** Loving-kindness: a lotus opens, and the warmth reaches one person after another. */
function Kindness({ player, mood }: Sit) {
  const others = [[88, 420, 0.82, 2], [302, 420, 0.82, 3], [40, 344, 0.55, 4], [350, 344, 0.55, 4], [118, 322, 0.5, 4.4], [272, 322, 0.5, 4.4]];
  const root = useFrames((part) => {
    const p = progress(player), k = slow(player.t);
    part("petal").forEach((el, i) => {
      const side = i - 4, open = soft(p * 1.5 + 0.25);
      el.setAttribute("transform", `translate(195 ${372}) rotate(${side * (5 + 16 * open)}) scale(${(1.75 - Math.abs(side) * 0.1) * (1 + 0.03 * k)})`);
    });
    part("warm")[0].setAttribute("transform", `translate(195 340) scale(${(0.5 + 1.1 * soft(p)) * (0.94 + 0.12 * k)})`);
    part("other").forEach((el) => { el.style.opacity = String(0.08 + 0.92 * soft((p * 6 - Number(el.dataset.from)) * 1.4 + 0.3)); });
  });
  return (
    <svg ref={root} className="scene" viewBox="0 0 390 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <Behind mood={mood} shade={0.55} />
      <defs>
        <radialGradient id="warm"><stop offset="0" stopColor="#FFE0C2" stopOpacity=".85" /><stop offset=".5" stopColor="#E8907C" stopOpacity=".45" /><stop offset="1" stopColor="#E8907C" stopOpacity="0" /></radialGradient>
        <linearGradient id="lotus" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stopColor="#FFE7D2" /><stop offset="1" stopColor="#DE7F7C" /></linearGradient>
      </defs>
      <circle data-part="warm" r="190" fill="url(#warm)" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} data-part="petal" d={LOTUS} fill="url(#lotus)" stroke="#FFF0E2" strokeOpacity=".7" strokeWidth="1" opacity=".86" />)}
      {others.map(([x, y, s, from]) => <g key={`${x}`} data-part="other" data-from={from} opacity=".08"><circle cx={x} cy={y - 50 * s} r={74 * s} fill="url(#warm)" /><g transform={`translate(${x} ${y}) scale(${s})`}><Figure pose="sit" /></g></g>)}
      <g transform="translate(195 452) scale(1.25)"><Figure pose="sit" /></g>
    </svg>
  );
}

/** Gratitude: lamps on dark water, lit one by one. */
function Lamps({ player, mood }: Sit) {
  const lamps = [[195, 470, 1.7], [84, 428, 1.35], [306, 428, 1.35], [150, 372, 1.05], [250, 372, 1.05], [195, 338, 0.85]];
  const root = useFrames((part) => {
    const p = progress(player), t = player.t;
    part("lit").forEach((el, i) => { el.style.opacity = String(soft((p * 6 - (i >> 1)) * 1.4 + 0.5)); });
    part("lamp").forEach((el, i) => { const [x, y, s] = lamps[i]; el.setAttribute("transform", `translate(${x + 3 * Math.sin(t / 3.1 + i)} ${y + 2.4 * Math.sin(t / 2.3 + i * 1.7)}) scale(${s})`); });
  });
  return (
    <svg ref={root} className="scene" viewBox="0 0 390 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <Behind mood={mood} shade={0.5} />
      <defs>
        <linearGradient id="night" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#24384A" /><stop offset="1" stopColor="#0F1A24" /></linearGradient>
        <radialGradient id="shine"><stop offset="0" stopColor="#FFD98A" stopOpacity=".8" /><stop offset="1" stopColor="#FFB45E" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="-300" y="292" width="1000" height="600" fill="url(#night)" />
      <g transform="translate(195 282) scale(1)"><Figure pose="sit" /></g>
      {[[90, 320, 90], [290, 348, 110], [60, 392, 80], [330, 470, 90], [120, 502, 120], [230, 532, 150]].map(([x, y, w], i) => <path key={i} className="shimmer" opacity=".4" style={{ animationDelay: `-${i * 1.3}s` }} d={`M${x - w / 2} ${y}Q${x} ${y - 4} ${x + w / 2} ${y}`} fill="none" stroke="#FFDD9C" strokeWidth="2" strokeLinecap="round" />)}
      {lamps.map(([x, y], i) => (
        <g key={i} data-part="lamp" transform={`translate(${x} ${y})`}>
          <g data-part="lit" opacity="0"><ellipse cy="26" rx="20" ry="30" fill="url(#shine)" /><circle cy="-14" r="70" fill="url(#shine)" opacity=".7" /></g>
          <path d="M-23 -10C-15 -5 15 -5 23 -10C20 6 9 11 0 11C-9 11 -20 6 -23 -10Z" fill="#7A4630" />
          <g data-part="lit" opacity="0"><Diya x={0} y={0} wait={i * 0.7} /></g>
        </g>
      ))}
    </svg>
  );
}

export function SitScene({ style, ...rest }: Sit & { style: Style }) {
  if (style === "breath") return <Air {...rest} />;
  if (style === "body") return <Scan {...rest} />;
  if (style === "kindness") return <Kindness {...rest} />;
  return <Lamps {...rest} />;
}
