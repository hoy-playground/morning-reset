import { PLAN, type Mood } from "../lib/config.ts";
import type { Style } from "../lib/meditation.ts";
import { Bowl, Brass } from "./Bowl.tsx";
import { Figure } from "./Figure.tsx";
import { Place } from "./Place.tsx";

const LEAF = "M0 0C10 -18 32 -24 54 -16C46 4 22 14 0 0Z";
const TWIG = [[6, 10, 20], [30, 22, -28], [52, 40, 34], [74, 56, -12], [92, 80, 48], [106, 104, 6], [116, 132, 62]];
const PETALS = [[40, 12, 0], [120, 17, 6], [205, 14, 11], [290, 19, 3], [350, 13, 8], [85, 21, 14]];

/** Bowls resting in front of a picture, each with rings of sound that come and go. */
const Front = ({ y, scale = 1 }: { y: number; scale?: number }) => (
  <g transform={`translate(195 ${y}) scale(${scale})`}>
    {[[-142, -16, 104, 2.6], [146, -14, 100, 5.1], [0, 8, 146, 0]].map(([x, top, w, wait]) => (
      <g key={x} transform={`translate(${x} ${top})`}>
        <ellipse cx="0" cy="4" rx={w * 0.62} ry={w * 0.13} fill="#000" opacity=".22" />
        {[0, 1].map((r) => <ellipse key={r} className="ringing" style={{ animationDelay: `${wait + r * 1.1 - 8}s` }} cx="0" cy={-w * 0.5} rx={w * 0.56} ry={w * 0.15} fill="none" stroke="#FFE9B8" strokeWidth="1.8" />)}
        <Bowl width={w} />
      </g>
    ))}
  </g>
);

/** Sunrise over hills and water, behind the daytime screens. */
export function Air() {
  return (
    <svg className="air" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="dawnsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFF3DA" /><stop offset=".34" stopColor="#FCE0BC" /><stop offset=".62" stopColor="#F3CFAE" /><stop offset="1" stopColor="#DDE0C0" /></linearGradient>
        <radialGradient id="sun"><stop offset="0" stopColor="#FFF8E2" /><stop offset=".3" stopColor="#FFE7AE" stopOpacity=".85" /><stop offset="1" stopColor="#FFDCA0" stopOpacity="0" /></radialGradient>
        <linearGradient id="water" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F2D9B0" /><stop offset="1" stopColor="#A9C3A6" /></linearGradient>
      </defs>
      <rect width="390" height="844" fill="url(#dawnsky)" />
      <circle className="sun" cx="285" cy="205" r="300" fill="url(#sun)" /><circle cx="285" cy="205" r="46" fill="#FFF6DA" opacity=".9" />
      <g fill="#FFFFFF" opacity=".5"><g className="cloud"><ellipse cx="70" cy="150" rx="74" ry="11" /><ellipse cx="104" cy="140" rx="42" ry="10" /></g><g className="cloud far"><ellipse cx="300" cy="300" rx="82" ry="10" /><ellipse cx="262" cy="292" rx="40" ry="8" /></g></g>
      <path d="M0 520C60 458 120 470 178 502C232 444 300 440 390 498V844H0Z" fill="#D9C6A2" opacity=".75" />
      <path d="M0 566C74 516 142 540 206 556C268 520 330 524 390 552V844H0Z" fill="#C0C999" opacity=".9" />
      <path d="M0 612C90 578 176 604 262 596C318 590 356 592 390 600V844H0Z" fill="#A6BE8C" />
      <path d="M0 650C120 632 270 660 390 640V760H0Z" fill="url(#water)" />
      {[[285, 662, 90], [250, 676, 60], [306, 690, 74], [90, 672, 56], [140, 698, 80]].map(([x, y, w], i) => (
        <path key={i} className="shimmer" opacity=".5" style={{ animationDelay: `-${i * 1.4}s` }} d={`M${x - w / 2} ${y}Q${x} ${y - 3} ${x + w / 2} ${y}`} fill="none" stroke="#FFF8E2" strokeWidth="2.4" strokeLinecap="round" />
      ))}
      <path d="M0 736C96 712 210 738 390 718V844H0Z" fill="#8FAE79" />
      <g className="flock" fill="none" stroke="#7A6A4C" strokeWidth="2.2" strokeLinecap="round"><path d="M0 80Q6 73 12 80Q18 73 24 80" /><path d="M34 94Q39 88 44 94Q49 88 54 94" /><path d="M-18 98Q-14 93 -10 98Q-6 93 -2 98" /></g>
      {[["translate(404 26) scale(-1.3 1.3)", "shade"], ["translate(-30 470) scale(.95)", "shade late"]].map(([place, name]) => (
        <g key={name} transform={place}><g className={name} fill="#6F935C" opacity=".5">
          <path d="M0 0C44 18 96 60 122 150" fill="none" stroke="#6F935C" strokeWidth="3" />
          {TWIG.map(([x, y, turn]) => <path key={x} d={LEAF} transform={`translate(${x} ${y}) rotate(${turn})`} />)}
        </g></g>
      ))}
      {PETALS.map(([x, time, wait]) => <path key={x} className="petal" style={{ animationDuration: `${time}s`, animationDelay: `-${wait}s` }} d={`M${x} -20c7 -9 17 -8 20 0c-5 7 -14 8 -20 0Z`} fill="#F4A98A" opacity=".5" />)}
    </svg>
  );
}

/** The chosen place, filling the screen behind the steps before and after a session. */
export const Backdrop = ({ mood, bowls = false }: { mood: Mood; bowls?: boolean }) => (
  <svg className="air" viewBox="0 -190 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <Brass />
      <linearGradient id="veil" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={PLAN[mood].deep} stopOpacity=".78" /><stop offset=".3" stopColor={PLAN[mood].deep} stopOpacity=".5" /><stop offset=".55" stopColor={PLAN[mood].deep} stopOpacity=".12" /><stop offset="1" stopColor={PLAN[mood].deep} stopOpacity="0" /></linearGradient>
      <radialGradient id="pool"><stop offset="0" stopColor="#F0C27A" stopOpacity=".5" /><stop offset=".5" stopColor={PLAN[mood].color} stopOpacity=".55" /><stop offset="1" stopColor={PLAN[mood].color} stopOpacity="0" /></radialGradient>
    </defs>
    <Place mood={mood} ground={PLAN[mood].deep} />
    <ellipse className="sun" cx="195" cy="470" rx="330" ry="200" fill="url(#pool)" />
    <ellipse cx="195" cy="506" rx="270" ry="86" fill="none" stroke="#F6E3B4" strokeOpacity=".22" strokeWidth="1.6" /><ellipse cx="195" cy="506" rx="226" ry="66" fill="none" stroke="#F6E3B4" strokeOpacity=".16" strokeWidth="1.6" />
    {bowls && <Front y={512} />}
    {[[50, 430, 0], [120, 520, 5], [170, 380, 9], [240, 470, 3], [290, 540, 11], [345, 410, 7], [205, 300, 13], [80, 330, 15]].map(([x, y, wait]) => <circle key={wait} className="spark" cx={x} cy={y} r="2.2" fill="#FFE9B8" style={{ animationDelay: `-${wait}s` }} />)}
    <rect x="-300" y="-420" width="1000" height="1300" fill="url(#veil)" />
  </svg>
);

/** A small view of a place, for its button. */
export const View = ({ mood }: { mood: Mood }) => (
  <svg viewBox="35 -30 320 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Place mood={mood} ground={PLAN[mood].deep} /></svg>
);

/** Someone at rest in the morning sun, at the top of the first screen. */
export const Welcome = () => (
  <svg className="welcome" viewBox="0 6 346 184" aria-hidden="true">
    <defs><Brass /></defs>
    <circle className="sun" style={{ transformOrigin: "173px 96px" }} cx="173" cy="96" r="150" fill="url(#sun)" />
    {[58, 82, 106].map((r, i) => <circle key={r} className="ringing" style={{ animationDelay: `${i * 1.2 - 8}s` }} cx="173" cy="96" r={r} fill="none" stroke="#E0A35C" strokeWidth="1.8" />)}
    <circle cx="173" cy="92" r="58" fill="#F8C27C" opacity=".8" />
    <g transform="translate(173 164)"><Figure pose="sit" /></g>
    <g transform="translate(46 178)"><Bowl width={62} /></g><g transform="translate(300 178)"><Bowl width={62} /></g>
  </svg>
);

/** Pictures for the two practices and the four kinds of meditation. */
export const SoundArt = () => (
  <svg viewBox="0 0 346 118" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><Brass /></defs>
    <Front y={106} scale={0.78} />
  </svg>
);
const ART: Record<Style, React.JSX.Element> = {
  breath: <g fill="none" stroke="#E8F4EE" strokeWidth="3.4" strokeLinecap="round"><path d="M14 30H74C92 30 92 8 78 8C69 8 67 18 74 20" /><path d="M26 44H104C120 44 121 64 107 64C99 64 97 56 102 53" opacity=".8" /><path d="M8 56H66C80 56 80 74 68 74C61 74 60 67 64 65" opacity=".55" /></g>,
  body: <g transform="translate(60 62) scale(.44)"><Figure pose="lie" /></g>,
  kindness: <g transform="translate(60 66)"><circle className="sun" style={{ transformOrigin: "0 -20px" }} cy="-20" r="42" fill="#FFE0C2" opacity=".35" /><g fill="#F7C3AE" stroke="#FFF0E2" strokeWidth="1.4"><path d="M0 0C-44 -4 -46 -26 -44 -32C-26 -32 -8 -18 0 0Z" opacity=".8" /><path d="M0 0C44 -4 46 -26 44 -32C26 -32 8 -18 0 0Z" opacity=".8" /><path d="M0 0C-26 -14 -28 -38 -22 -46C-8 -38 0 -20 0 0Z" /><path d="M0 0C26 -14 28 -38 22 -46C8 -38 0 -20 0 0Z" /><path d="M0 0C-14 -20 -12 -46 0 -56C12 -46 14 -20 0 0Z" fill="#FFD9C6" /></g></g>,
  gratitude: <g transform="translate(60 60)"><circle className="flicker" cy="-22" r="40" fill="#FFE2A0" opacity=".4" /><path className="flame" d="M0 -46C11 -29 10 -12 0 -9C-10 -12 -11 -29 0 -46Z" fill="#FFE39A" /><path d="M-34 -12C-22 -5 22 -5 34 -12C30 10 13 16 0 16C-13 16 -30 10 -34 -12Z" fill="#B7653C" /><ellipse cy="-11" rx="33" ry="6" fill="#74381F" /></g>,
};
export const BreathArt = ({ box }: { box: boolean }) => (
  <svg viewBox="0 0 120 80" aria-hidden="true">
    <g transform="translate(60 40)">
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 0C-9 -9 -8 -22 0 -29C8 -22 9 -9 0 0Z" transform={`rotate(${i * 45}) scale(${box ? 0.72 : 1.15})`} fill="#FFE3C4" stroke="#FFF6E6" strokeWidth="1" opacity=".85" />)}
      {box && <><rect x="-31" y="-31" width="62" height="62" rx="5" fill="none" stroke="#FFE3A3" strokeWidth="3.4" /><circle cx="31" cy="-31" r="6" fill="#FFF8E2" /></>}
    </g>
  </svg>
);
export const StyleArt = ({ style }: { style: Style }) => <svg viewBox="0 0 120 80" aria-hidden="true">{ART[style]}</svg>;
