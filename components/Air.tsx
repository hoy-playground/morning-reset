import { PLAN, type Mood } from "../lib/config.ts";
import { Place } from "./Place.tsx";

/** Early light and leaf shadows, behind the daytime screens. */
export function Air() {
  const leaf = "M0 0C10 -18 32 -24 54 -16C46 4 22 14 0 0Z";
  const twig = [[6, 10, 20], [30, 22, -28], [52, 40, 34], [74, 56, -12], [92, 80, 48], [106, 104, 6], [116, 132, 62]];
  return (
    <svg className="air" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="dawnsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#EFE8CF" /><stop offset=".45" stopColor="#DFE4CE" /><stop offset="1" stopColor="#CFDAC0" /></linearGradient>
        <radialGradient id="sun"><stop offset="0" stopColor="#FFF3CF" /><stop offset="1" stopColor="#FFF3CF" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="390" height="844" fill="url(#dawnsky)" />
      <circle className="sun" cx="310" cy="96" r="250" fill="url(#sun)" />
      <path d="M0 742C70 706 150 728 220 712C290 696 340 708 390 690V844H0Z" fill="#B9C9A6" opacity=".45" />
      <path d="M0 786C90 756 170 784 250 768C310 756 350 762 390 750V844H0Z" fill="#9FB48C" opacity=".4" />
      {[["translate(402 40) scale(-1.35 1.35)", "shade"], ["translate(-26 566) scale(1.1)", "shade late"]].map(([place, name]) => (
        <g key={name} transform={place}><g className={name} fill="#7C9468" opacity=".22">
          <path d="M0 0C44 18 96 60 122 150" fill="none" stroke="#7C9468" strokeWidth="3" />
          {twig.map(([x, y, turn]) => <path key={x} d={leaf} transform={`translate(${x} ${y}) rotate(${turn})`} />)}
        </g></g>
      ))}
    </svg>
  );
}

/** The chosen place, filling the screen behind the steps before and after a session. */
export const Backdrop = ({ mood }: { mood: Mood }) => (
  <svg className="air" viewBox="0 -300 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <Place mood={mood} ground={PLAN[mood].deep} />
    <rect x="-300" y="-420" width="1000" height="1300" fill={PLAN[mood].deep} opacity=".58" />
  </svg>
);

/** A small view of a place, for its button. */
export const View = ({ mood }: { mood: Mood }) => (
  <svg viewBox="35 -30 320 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Place mood={mood} ground={PLAN[mood].deep} /></svg>
);
