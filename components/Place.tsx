import type { Mood } from "../lib/config.ts";

// Six places, one for each mood. Each is painted well past the edges, so it fills phones of any shape.
const SKY: Record<Mood, [string, string, string]> = {
  glad: ["#3A2A3D", "#B8646A", "#FFCE8E"], even: ["#223240", "#6D8B9B", "#EBD3B4"],
  settle: ["#14201D", "#33504A", "#B07F5C"], lift: ["#3A3A22", "#8A7436", "#F0C06A"],
  focus: ["#26363B", "#6E8486", "#E8C493"], ease: ["#2A1D16", "#3F2A1D", "#4A3120"],
};

const Trunk = ({ x, w, dark }: { x: number; w: number; dark: string }) => (
  <path d={`M${x - w * 0.8} 330C${x - w * 0.4} 230 ${x - w * 0.45} 60 ${x - w * 0.35} -420H${x + w * 0.35}C${x + w * 0.4} 60 ${x + w * 0.5} 230 ${x + w * 0.9} 330Z`} fill={dark} />
);
export const Diya = ({ x, y, s = 1, wait = 0 }: { x: number; y: number; s?: number; wait?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle className="flicker" style={{ animationDelay: `-${wait}s` }} cx="0" cy="-16" r="58" fill="url(#lamp)" />
    <path className="flame" style={{ animationDelay: `-${wait}s` }} d="M0 -36C9 -23 8 -10 0 -8C-8 -10 -9 -23 0 -36Z" fill="#FFD98A" />
    <path d="M-23 -10C-15 -5 15 -5 23 -10C20 6 9 11 0 11C-9 11 -20 6 -23 -10Z" fill="#A65A35" /><ellipse cx="0" cy="-9.5" rx="22" ry="4" fill="#6B3320" />
  </g>
);

function River() {
  return (
    <>
      <circle cx="292" cy="62" r="21" fill="#F3E4BF" opacity=".85" /><circle cx="292" cy="62" r="64" fill="url(#lamp)" opacity=".5" />
      <path d="M-300 214C-200 160 -110 190 -20 158C60 130 120 196 200 176C290 152 350 116 440 164C530 200 600 160 700 196V260H-300Z" fill="#24403A" />
      <path d="M-300 236C-160 196 -60 222 40 204C140 188 210 228 320 212C430 196 540 226 700 214V262H-300Z" fill="#1B322D" />
      <rect x="-300" y="240" width="1000" height="110" fill="#2F4F4B" /><rect x="-300" y="240" width="1000" height="46" fill="#B07F5C" opacity=".22" />
      {[[250, 252, 84], [60, 262, 60], [300, 270, 70], [120, 281, 96], [20, 292, 56], [330, 297, 88]].map(([x, y, w], i) => (
        <path key={i} className="shimmer" opacity=".45" style={{ animationDelay: `-${i * 1.3}s` }} d={`M${x - w / 2} ${y}Q${x} ${y - 3} ${x + w / 2} ${y}`} fill="none" stroke="#F3E4BF" strokeWidth="1.8" strokeLinecap="round" />
      ))}
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(390 0) scale(-1 1)" : undefined}><g className={side ? "reeds late" : "reeds"} stroke="#142520" strokeWidth="3.5" fill="none" strokeLinecap="round">
          <path d="M-8 320C-4 270 2 230 -2 178" /><path d="M8 322C14 280 24 250 26 206" /><path d="M20 322C28 292 42 274 50 246" /><path d="M-22 320C-24 260 -20 220 -30 172" />
          <path d="M-2 178V206M26 206V230" stroke="#6B4A2E" strokeWidth="8" />
        </g></g>
      ))}
    </>
  );
}

function Forest() {
  return (
    <>
      <circle cx="195" cy="170" r="230" fill="url(#lamp)" opacity=".9" />
      {[[70, 9], [128, 7], [262, 8], [322, 7], [196, 5], [-60, 10], [450, 10]].map(([x, w]) => <Trunk key={x} x={x} w={w} dark="#6B5A30" />)}
      <g className="shafts" fill="#FFE7AE"><path d="M150 -420L236 -420L120 330L10 330Z" opacity=".13" /><path d="M270 -420L320 -420L300 330L220 330Z" opacity=".12" /><path d="M20 -420L70 -420L-20 330L-90 330Z" opacity=".1" /></g>
      {[[20, 20], [366, 22], [-110, 24], [500, 24]].map(([x, w]) => <Trunk key={x} x={x} w={w} dark="#2E2415" />)}
      <g className="flock" fill="none" stroke="#3A2C16" strokeWidth="2.4" strokeLinecap="round">
        <path d="M0 0Q6 -7 12 0Q18 -7 24 0" /><path d="M34 14Q39 8 44 14Q49 8 54 14" /><path d="M-16 20Q-12 15 -8 20Q-4 15 0 20" />
      </g>
      <path d="M-300 300C-180 268 -80 296 20 282C130 268 240 298 350 280C460 266 580 296 700 278V350H-300Z" fill="#33301B" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(390 -40) scale(-1 1)" : "translate(0 -40)"}><g className={side ? "branch late" : "branch"} fill="#5F7A3E">
          <path d="M-6 6C40 14 84 40 112 84" fill="none" stroke="#3F4F24" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M26 13C32 34 48 44 66 40C62 22 46 10 26 13Z" /><path d="M44 21C58 6 78 4 92 14C82 30 62 34 44 21Z" /><path d="M66 36C68 58 82 70 98 70C98 50 84 38 66 36Z" /><path d="M84 52C100 42 118 44 130 58C116 68 98 68 84 52Z" /><path d="M112 84C108 102 114 116 128 124C134 106 128 92 112 84Z" />
        </g></g>
      ))}
    </>
  );
}

function Courtyard() {
  const arch = (x: number, w: number, top: number) => `M${x - w / 2} 312V${top + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${top + w / 2}V312Z`;
  const holes = [arch(195, 190, 40), arch(26, 104, 96), arch(364, 104, 96), arch(-108, 104, 96), arch(498, 104, 96)].join("");
  return (
    <>
      <circle cx="195" cy="210" r="150" fill="url(#lamp)" />
      <path d="M-300 262C-120 236 20 256 150 240C280 226 420 254 700 236V320H-300Z" fill="#4C6260" />
      <path fillRule="evenodd" d={`M-300 -420H700V312H-300Z${holes}`} fill="#223035" />
      {[[195, 190, 40], [26, 104, 96], [364, 104, 96]].map(([x, w, top]) => <path key={x} d={arch(x, w + 12, top - 6)} fill="none" stroke="#7E8F8D" strokeOpacity=".55" strokeWidth="2.5" />)}
      <g stroke="#7E8F8D" strokeOpacity=".3" strokeWidth="2"><path d="M-300 22H700M-300 12H700" /></g>
      <g className="bell"><path d="M195 -420V74" stroke="#7E8F8D" strokeWidth="1.6" /><circle className="flicker" cx="195" cy="88" r="46" fill="url(#lamp)" /><path d="M181 96C181 78 187 74 195 74C203 74 209 78 209 96C213 98 213 101 209 102H181C177 101 177 98 181 96Z" fill="#C8963F" /></g>
      <path d="M-300 312H700V360H-300Z" fill="#2B3B3F" />
      <g stroke="#7E8F8D" strokeOpacity=".22" strokeWidth="1.5"><path d="M-300 326H700M195 312L195 360M60 312L20 360M330 312L370 360M-60 312L-150 360M450 312L540 360" /></g>
    </>
  );
}

function LampRoom() {
  return (
    <>
      <path d="M248 196V84A48 48 0 0 1 344 84V196Z" fill="#23303A" stroke="#7A5436" strokeWidth="6" /><path d="M296 36V196M248 118H344" stroke="#7A5436" strokeWidth="4" />
      {[[270, 78], [322, 66], [282, 104], [318, 146], [264, 158]].map(([x, y], i) => <circle key={i} className="star" style={{ animationDelay: `-${i * 1.7}s` }} cx={x} cy={y} r="1.7" fill="#F3E4BF" />)}
      <path d="M22 178H158V187H22Z" fill="#7A5436" />
      <Diya x={52} y={167} s={0.8} wait={0.4} /><Diya x={92} y={167} s={0.95} wait={1.9} /><Diya x={132} y={167} s={0.8} wait={1.1} />
      <path d="M-300 296H700V360H-300Z" fill="#33221A" /><path d="M-300 296H700" stroke="#7A5436" strokeOpacity=".5" strokeWidth="2" />
      <Diya x={18} y={272} s={1.15} wait={2.4} /><Diya x={372} y={272} s={1.15} wait={0.9} />
    </>
  );
}

/** Rows of marigolds, with the sun coming up behind the hills. */
function Garden() {
  const bloom = (x: number, y: number, r: number, i: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      <path d={`M0 0C${i % 2 ? 4 : -4} ${r * 2} 0 ${r * 4} ${i % 2 ? -3 : 3} ${r * 7}`} fill="none" stroke="#3F5230" strokeWidth={r * 0.28} />
      <path d={`M0 ${r * 3}C${r * 1.4} ${r * 2.2} ${r * 2.2} ${r * 2.6} ${r * 2.7} ${r * 3.4}C${r * 1.6} ${r * 3.8} ${r * 0.7} ${r * 3.7} 0 ${r * 3}Z`} fill="#4F6A3A" transform={i % 2 ? "scale(-1 1)" : undefined} />
      <circle r={r} fill={["#EE8E22", "#F6B133", "#E46F1C"][i % 3]} stroke={["#F9B04A", "#FFD36B", "#F39436"][i % 3]} strokeWidth={r * 0.42} strokeDasharray={`${r * 0.44} ${r * 0.2}`} />
      <circle r={r * 0.58} fill="none" stroke={["#D9761A", "#E39A22", "#CC5C16"][i % 3]} strokeWidth={r * 0.26} strokeDasharray={`${r * 0.34} ${r * 0.18}`} /><circle r={r * 0.24} fill="#B9560F" />
    </g>
  );
  return (
    <>
      <circle cx="195" cy="196" r="210" fill="url(#lamp)" /><circle cx="195" cy="196" r="44" fill="#FFF0C4" opacity=".95" />
      <path d="M-300 226C-190 178 -90 206 10 186C90 170 150 214 230 200C320 184 380 160 470 190C560 214 620 190 700 210V300H-300Z" fill="#7D4550" />
      <path d="M-300 246C-150 214 -40 244 70 226C180 210 260 244 370 228C480 212 590 240 700 226V320H-300Z" fill="#5B3543" />
      <path d="M-300 262H700V360H-300Z" fill="#3E3A2A" />
      {Array.from({ length: 21 }, (_, i) => bloom(-218 + i * 41, 262 + (i % 3) * 3, 6, i + 1))}
      {Array.from({ length: 13 }, (_, i) => bloom(-230 + i * 71, 284 + (i % 2) * 7, 11, i))}
      {[[96, 118, 0], [292, 96, 3], [330, 214, 6]].map(([x, y, wait]) => (
        <g key={x} transform={`translate(${x} ${y})`}><g className="branch" style={{ animationDelay: `-${wait}s` }}>
          <path d="M0 0C-4 -13 -17 -15 -18 -6C-18 2 -8 4 0 0ZM0 0C4 -13 17 -15 18 -6C18 2 8 4 0 0Z" fill="#FFE3B8" /><path d="M0 0C-7 3 -10 10 -5 12C-1 12 0 6 0 0ZM0 0C7 3 10 10 5 12C1 12 0 6 0 0Z" fill="#F7B98C" /><path d="M0 -5V9" stroke="#5B3543" strokeWidth="2" strokeLinecap="round" />
        </g></g>
      ))}
    </>
  );
}

/** A quiet beach at first light, with coconut palms on either side. */
function Shore() {
  const frond = (turn: number) => <path key={turn} d="M0 0C22 -20 52 -20 78 4C54 -4 26 -2 0 0Z" transform={`rotate(${turn})`} />;
  return (
    <>
      <circle cx="195" cy="222" r="190" fill="url(#lamp)" opacity=".8" /><circle cx="195" cy="222" r="26" fill="#FFF3D6" opacity=".9" />
      <g fill="#FFFFFF" opacity=".16"><ellipse className="cloud" cx="110" cy="92" rx="92" ry="9" /><ellipse className="cloud far" cx="300" cy="132" rx="74" ry="7" /></g>
      <rect x="-300" y="222" width="1000" height="140" fill="#41687A" /><path d="M150 222H240L286 300H104Z" fill="#F4D9B0" opacity=".2" />
      <g transform="translate(286 220)"><path d="M-17 0H17C13 7 -12 7 -17 0Z" fill="#22323D" /><path d="M0 -2V-26C10 -20 13 -10 12 -2Z" fill="#E9DDC6" /></g>
      {[[200, 234, 120], [70, 243, 90], [320, 247, 96], [180, 257, 150], [20, 268, 120], [360, 271, 130]].map(([x, y, w], i) => (
        <path key={i} className="shimmer" opacity=".5" style={{ animationDelay: `-${i * 1.4}s` }} d={`M${x - w / 2} ${y}Q${x - w / 4} ${y - 4} ${x} ${y}T${x + w / 2} ${y}`} fill="none" stroke="#F3E9D4" strokeWidth="1.8" strokeLinecap="round" />
      ))}
      <path d="M-300 292C-200 276 -100 300 0 286C110 272 210 302 320 286C430 272 560 298 700 282V360H-300Z" fill="#E9E2D2" opacity=".55" />
      <path d="M-300 300C-200 284 -100 308 0 294C110 280 210 310 320 294C430 280 560 306 700 290V360H-300Z" fill="#7A6B58" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(390 0) scale(-1 1)" : undefined}>
          <path d="M-26 330C-20 240 -8 160 24 92" fill="none" stroke="#2B2A26" strokeWidth="9" strokeLinecap="round" />
          <g transform="translate(24 92)"><g className={side ? "branch late" : "branch"} fill="#26382F">{[-62, -28, 6, 40, 124, 158, 196, 232].map(frond)}</g><circle cx="-4" cy="8" r="5.5" fill="#4A3524" /><circle cx="7" cy="9" r="5.5" fill="#3E2C1E" /></g>
        </g>
      ))}
    </>
  );
}

const PLACE: Record<Mood, () => React.JSX.Element> = { glad: Garden, even: Shore, settle: River, lift: Forest, focus: Courtyard, ease: LampRoom };

export function Place({ mood, ground }: { mood: Mood; ground: string }) {
  const [top, middle, low] = SKY[mood], Picture = PLACE[mood];
  return (
    <g>
      <defs>
        <linearGradient id={`sky-${mood}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-200" y2="250"><stop offset="0" stopColor={top} /><stop offset=".62" stopColor={middle} /><stop offset="1" stopColor={low} /></linearGradient>
        <linearGradient id={`floor-${mood}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="262" y2="366"><stop offset="0" stopColor={ground} stopOpacity="0" /><stop offset="1" stopColor={ground} /></linearGradient>
        <radialGradient id="lamp"><stop offset="0" stopColor="#FFDD96" stopOpacity=".6" /><stop offset="1" stopColor="#FFDD96" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="-300" y="-420" width="1000" height="780" fill={`url(#sky-${mood})`} />
      <rect x="-300" y="318" width="1000" height="60" fill={ground} />
      <Picture />
      <rect x="-300" y="262" width="1000" height="106" fill={`url(#floor-${mood})`} />
      <rect x="-300" y="365" width="1000" height="500" fill={ground} />
    </g>
  );
}
