import React from "react";
import { GalapagosStageName } from "./types";
import { clamp01, ease, seg, pop, Piko, Ctx } from "./IslandiaStages";

/**
 * Episode Kepulauan Galapagos: ilustrasi 2D gaya jurnal naturalis (kertas krem, tinta navy, laut biru tua, lava oranye).
 * Semua vektor (tanpa klip). Skala nyata dijaga: gunung perisai ±1.100 m, kura-kura ±1,2 m, penguin ±49 cm.
 * Sumber: Wikipedia (Galapagos penguin, marine iguana, Sierra Negra, Galapagos tortoise), USGS, Oceana, National Geographic,
 * Galapagos Conservancy, Darwin Online (burung finch dari Beagle).
 */

export const GALAPAGOS_LT: Record<GalapagosStageName, number[]> = {
  glHook: [0.8, 3.2],
  glDarwin: [0.2, 8.6],
  glKura: [0.2, 8.6],
  glPenguin: [0.2, 8.6],
  glGunung: [0.2, 8.6],
  glPemburu: [0.2, 8.6],
  glIguana: [0.2, 8.6],
  glTutup: [0.8, 5.0],
};

export const GALAPAGOS_DESIGN: Record<GalapagosStageName, number> = {
  glHook: 7, glDarwin: 10, glKura: 10, glPenguin: 10, glGunung: 10, glPemburu: 10, glIguana: 10, glTutup: 8,
};

const PAPER = "#F3E9D2";
const INK = "#1D2B3A";
const SEA = "#0F5C7A";
const SEA_D = "#0A3E57";
const SEA_L = "#6FC1D3";
const ROCK = "#3A3640";
const ROCK_L = "#5A5560";
const LAVA = "#FF5A1F";
const LAVA_Y = "#FFB347";
const MOSS = "#5F8F4E";
const SAND = "#E8D5A8";
const SKY = "#CDE9EE";
const YEL = "#F4B63F";
const TEAL = "#1B8A8F";
const RED = "#D9482B";
const SK = "#9C9468";
const SK_D = "#756E4C";
const SHELL = "#7C6E46";
const SHELL_D = "#54492C";
const PINKF = "#E88C9A";

const BACK: Record<GalapagosStageName, string> = {
  glHook: `linear-gradient(to bottom, ${SKY} 0 1010px, ${SEA} 1010px)`,
  glDarwin: `repeating-linear-gradient(0deg, transparent 0 46px, rgba(29,43,58,0.07) 46px 48px), ${PAPER}`,
  glKura: `linear-gradient(to bottom, #F7E7B8 0 800px, ${SAND} 800px)`,
  glPenguin: `linear-gradient(to bottom, ${SKY} 0 560px, ${SEA} 560px, ${SEA_D} 1500px)`,
  glGunung: `linear-gradient(to bottom, #35264B 0%, #B5476B 46%, #F59A55 72%, #F8C98A 82%)`,
  glPemburu: `radial-gradient(circle at 50% 40%, #4A3F36 0, #2A2420 90%)`,
  glIguana: `linear-gradient(to bottom, ${SKY} 0 520px, ${SEA} 520px, ${SEA_D} 1560px)`,
  glTutup: `repeating-linear-gradient(0deg, transparent 0 46px, rgba(29,43,58,0.07) 46px 48px), ${PAPER}`,
};

export const GalapagosBackdrop: React.FC<{ stage: string }> = ({ stage }) => {
  const b = BACK[stage as GalapagosStageName];
  if (!b) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: b }} />;
};

/* ---------- dasar ---------- */

const Tx: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number; stroke?: string; sw?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, size = 24, fill = INK, anchor = "middle", weight = 900, stroke, sw = 8, rot = 0, children,
}) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor}
    stroke={stroke} strokeWidth={stroke ? sw : 0} paintOrder="stroke" strokeLinejoin="round"
    transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} style={{ fontFamily: "inherit" }}>
    {children}
  </text>
);

const M: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g transform="translate(0 -170) scale(2)">
    <defs>
      <filter id="gl-sh" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0A1A24" floodOpacity="0.35" />
      </filter>
      <filter id="gl-blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
    {children}
  </g>
);

const Head: React.FC<{ t: number; at?: number; y: number; a: string; b: string; ca?: string; cb?: string; sb?: number }> = ({ t, at = 0.2, y, a, b, ca = INK, cb = RED, sb = 52 }) => {
  const k = pop(t, at);
  return (
    <g opacity={clamp01(k * 1.5)} transform={`translate(270 ${y}) scale(${k}) translate(-270 ${-y})`}>
      <Tx x={270} y={y} size={32} fill={ca}>{a}</Tx>
      <Tx x={270} y={y + 54} size={sb} fill={cb}>{b}</Tx>
    </g>
  );
};

const Title: React.FC<{ t: number; at?: number; y: number; size?: number; fill?: string; stroke?: string; rot?: number; sw?: number; children: React.ReactNode }> = ({
  t, at = 0.2, y, size = 56, fill = INK, stroke, rot = 0, sw = 11, children,
}) => {
  const k = pop(t, at);
  return (
    <g opacity={clamp01(k * 1.5)} transform={`translate(270 ${y}) scale(${k}) translate(-270 ${-y})`}>
      <Tx x={270} y={y} size={size} fill={fill} stroke={stroke} sw={sw} rot={rot}>{children}</Tx>
    </g>
  );
};

const VERDICT: Record<string, { c: string; t: string; w: number; size: number }> = {
  MITOS: { c: RED, t: "#FFFFFF", w: 200, size: 30 },
  FAKTA: { c: TEAL, t: "#FFFFFF", w: 200, size: 30 },
  "SEBAGIAN BENAR": { c: YEL, t: INK, w: 250, size: 23 },
};

const Stamp: React.FC<{ v?: string; t: number; x: number; y: number; at?: number }> = ({ v, t, x, y, at = 8.6 }) => {
  const st = v ? VERDICT[v] : undefined;
  if (!st || t < at) return null;
  const u = clamp01((t - at) / 0.35);
  const sc = 1 + (1 - ease(u)) * 0.8 + Math.sin(u * Math.PI) * 0.06;
  const cx = x + st.w / 2;
  return (
    <g opacity={clamp01(u * 2)} transform={`translate(${cx} ${y + 28}) rotate(-5) scale(${sc}) translate(${-cx} ${-(y + 28)})`}>
      <rect x={x} y={y} width={st.w} height={56} rx={28} fill={st.c} stroke="#FFFFFF" strokeWidth={5} filter="url(#gl-sh)" />
      <Tx x={cx} y={y + 39} size={st.size} fill={st.t}>{v}</Tx>
    </g>
  );
};

const PikoM: React.FC<{ id: string; x: number; y: number; s: number; t: number; happyAt?: number; wave?: boolean }> = ({ id, x, y, s, t, happyAt = 8.6, wave }) => {
  const happy = t >= happyAt;
  return (
    <g>
      <ellipse cx={x + 220 * s} cy={y + 520 * s} rx={150 * s} ry={20 * s} fill={INK} opacity={0.22} />
      <Piko id={id} x={x} y={y} s={s} expr={happy ? "happy" : "curious"} t={t} arm={happy ? -14 : -26 * seg(t, 0.6, 1.4)} wave={wave ? Math.sin(t * 7) * 14 : 0} />
    </g>
  );
};

type Cu = (phrase: string, fallback: number) => number;
const cueOf = (ctx: Ctx): Cu => ctx.cue ?? ((_p, fb) => fb);
const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const Chip: React.FC<{ x: number; y: number; w: number; h?: number; k: number; fill?: string; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, h = 44, k, fill = YEL, color = INK, size = 22, children }) => (
  <g opacity={clamp01(k * 1.5)} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${k}) translate(${-(x + w / 2)} ${-(y + h / 2)})`}>
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={INK} strokeWidth={4} />
    <Tx x={x + w / 2} y={y + h / 2 + size * 0.35} size={size} fill={color}>{children}</Tx>
  </g>
);

/* ---------- hewan (digambar dari ciri referensi) ---------- */

/** Kura-kura raksasa Galapagos, tampak samping, menghadap kanan. Panjang tubuh ±120 satuan = ±1,2 m. Kaki di y. */
const Tortoise: React.FC<{ x: number; y: number; s: number; t?: number; flip?: boolean; walk?: boolean; ghost?: boolean }> = ({ x, y, s, t = 0, flip, walk, ghost }) => {
  const sw = walk ? Math.sin(t * 3.2) : 0;
  const sk = ghost ? "none" : SK;
  const skd = ghost ? "none" : SK_D;
  const sh = ghost ? "none" : SHELL;
  const ln = ghost ? "#D9CDB0" : INK;
  const sd = ghost ? "#D9CDB0" : SHELL_D;
  const dash = ghost ? "5 4" : undefined;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={ghost ? 0.85 : 1}>
      {/* kaki jauh */}
      <rect x={-24 - sw * 5} y={-24} width={20} height={24} rx={8} fill={skd} stroke={ln} strokeWidth={2.5} strokeDasharray={dash} />
      <rect x={16 + sw * 5} y={-24} width={20} height={24} rx={8} fill={skd} stroke={ln} strokeWidth={2.5} strokeDasharray={dash} />
      {/* ekor */}
      <path d="M-52,-14 L-62,-8 L-52,-8 Z" fill={sk} stroke={ln} strokeWidth={2.5} strokeDasharray={dash} strokeLinejoin="round" />
      {/* leher panjang berkerut dan kepala */}
      <path d={`M42,-28 Q62,${-36 - sw * 2} 84,-52`} stroke={ln} strokeWidth={19} strokeLinecap="round" fill="none" strokeDasharray={ghost ? "1 9" : undefined} />
      <path d={`M42,-28 Q62,${-36 - sw * 2} 84,-52`} stroke={sk} strokeWidth={14.5} strokeLinecap="round" fill="none" strokeDasharray={ghost ? "1 9" : undefined} />
      {!ghost && <path d="M58,-38 q3,4 7,0 M66,-43 q3,4 7,0 M74,-49 q3,4 6,0" stroke={SK_D} strokeWidth={2} fill="none" strokeLinecap="round" />}
      <path d="M80,-58 Q92,-66 104,-56 Q110,-50 106,-46 Q96,-40 84,-44 Z" fill={sk} stroke={ln} strokeWidth={2.5} strokeDasharray={dash} strokeLinejoin="round" />
      <circle cx={96} cy={-56} r={2.6} fill={ghost ? ln : INK} />
      <path d="M100,-48 Q106,-48 107,-46" stroke={ln} strokeWidth={2} fill="none" strokeLinecap="round" />
      <circle cx={104} cy={-53} r={1.3} fill={ln} />
      {/* karapas berkubah */}
      <path d="M-56,-8 C-60,-42 -32,-74 2,-74 C38,-74 62,-44 56,-8 Z" fill={sh} stroke={ln} strokeWidth={3} strokeDasharray={dash} strokeLinejoin="round" />
      {!ghost && <path d="M2,-74 C38,-74 62,-44 56,-8 L22,-8 C36,-30 30,-58 2,-74Z" fill={INK} opacity={0.14} />}
      <path d="M2,-74 V-9 M-24,-68 L-34,-12 M30,-68 L42,-12 M-52,-30 Q2,-48 56,-30 M-44,-52 Q2,-62 50,-50" stroke={sd} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeDasharray={dash} />
      <path d="M-56,-8 Q2,0 56,-8" stroke={sd} strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={dash} />
      {/* kaki dekat */}
      <rect x={-40 + sw * 5} y={-26} width={22} height={26} rx={9} fill={sk} stroke={ln} strokeWidth={2.5} strokeDasharray={dash} />
      <rect x={26 - sw * 5} y={-26} width={22} height={26} rx={9} fill={sk} stroke={ln} strokeWidth={2.5} strokeDasharray={dash} />
      {!ghost && (
        <g fill="#E8DDB8" stroke={INK} strokeWidth={1.2}>
          <path d={`M${-36 + sw * 5},-2 h4 v5 h-4z M${-30 + sw * 5},-2 h4 v5 h-4z M${-24 + sw * 5},-2 h4 v5 h-4z`} />
          <path d={`M${30 - sw * 5},-2 h4 v5 h-4z M${36 - sw * 5},-2 h4 v5 h-4z M${42 - sw * 5},-2 h4 v5 h-4z`} />
        </g>
      )}
    </g>
  );
};

/** Penguin Galapagos berjalan, menghadap kanan. Tinggi ±100 satuan = ±49 cm. Postur membungkuk, sirip direntangkan, kaki bergantian. */
const PenguinWalk: React.FC<{ x: number; y: number; s: number; t: number; flip?: boolean; still?: boolean }> = ({ x, y, s, t, flip, still }) => {
  const a = still ? 0 : Math.sin(t * 7);
  const hop = still ? 0 : Math.abs(Math.sin(t * 7)) * -2.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={1} rx={26} ry={4} fill={INK} opacity={0.22} />
      {/* kaki merah muda bergantian */}
      <g fill={PINKF} stroke={INK} strokeWidth={1.6} strokeLinejoin="round">
        <path d={`M${-10 + a * 7},-5 h14 q3,0 3,4 q-8,2 -17,0 z`} />
        <path d={`M${4 - a * 7},${-5 + (a < 0 ? -2 : 0)} h14 q3,0 3,4 q-8,2 -17,0 z`} />
      </g>
      <g transform={`translate(0 ${hop}) rotate(13 0 -6)`}>
        {/* sirip jauh */}
        <g transform={`translate(-3 -64) rotate(${-46 - a * 6})`}>
          <path d="M-2,0 Q6,14 1,34 Q-7,14 -2,0Z" fill={ROCK} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        </g>
        {/* badan hitam dan perut putih */}
        <path d="M-5,-84 C-26,-76 -30,-38 -21,-8 L16,-8 C24,-36 22,-68 12,-82 Z" fill="#14181F" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <path d="M5,-80 C17,-66 20,-40 14,-10 L-1,-10 C7,-38 5,-62 1,-78 Z" fill="#F7F4EA" />
        <path d="M9,-64 Q17,-52 12,-32" stroke="#14181F" strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* kepala */}
        <ellipse cx={5} cy={-90} rx={13} ry={12} fill="#14181F" stroke={INK} strokeWidth={2} />
        <path d="M2,-101 Q-8,-90 1,-79" stroke="#F7F4EA" strokeWidth={3.2} fill="none" strokeLinecap="round" />
        <path d="M14,-95 L33,-90 Q27,-85 15,-84 Z" fill="#2B2F36" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        <path d="M14,-95 L20,-93.5 L19,-85 L15,-84 Z" fill={PINKF} />
        <circle cx={9} cy={-93} r={3.4} fill="#FFFFFF" /><circle cx={9.8} cy={-93} r={1.8} fill={INK} />
        {/* sirip dekat */}
        <g transform={`translate(0 -62) rotate(${-52 - a * -6})`}>
          <path d="M-3,0 Q7,16 2,38 Q-8,16 -3,0Z" fill="#232831" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
};

/** Penguin berenang (menghadap kanan): badan mendatar seperti torpedo, sirip mengepak seperti terbang, kaki di belakang sebagai kemudi. */
const PenguinSwim: React.FC<{ x: number; y: number; s: number; t: number; flip?: boolean }> = ({ x, y, s, t, flip }) => {
  const f = Math.sin(t * 6);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 3) * 3}) scale(${flip ? -s : s} ${s}) rotate(${-4 + Math.sin(t * 3) * 3})`}>
      <path d="M-34,2 L-52,-4 Q-48,2 -52,9 Z" fill={PINKF} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M-38,-2 C-30,-18 12,-20 36,-9 C44,-4 44,5 36,9 C12,18 -30,14 -38,-2 Z" fill="#14181F" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M-30,4 C-8,15 24,13 38,5 C24,10 -8,9 -30,4 Z" fill="#F7F4EA" />
      <ellipse cx={42} cy={-4} rx={11} ry={8.5} fill="#14181F" stroke={INK} strokeWidth={2} />
      <path d="M38,-11 Q44,-4 38,2" stroke="#F7F4EA" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M51,-6 L68,-3 Q61,2 51,0 Z" fill="#2B2F36" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M51,-6 L56,-5 L55,0.5 L51,0 Z" fill={PINKF} />
      <circle cx={46} cy={-7} r={2.8} fill="#FFFFFF" /><circle cx={46.6} cy={-7} r={1.5} fill={INK} />
      <g transform={`translate(8 4) rotate(${60 + f * 36})`}>
        <path d="M-4,0 Q4,22 0,44 Q-8,22 -4,0Z" fill="#232831" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      </g>
    </g>
  );
};

const Bubbles: React.FC<{ x: number; y: number; t: number; n?: number; spread?: number }> = ({ x, y, t, n = 6, spread = 40 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const u = (t * 0.6 + i / n) % 1;
      return <circle key={i} cx={x + Math.sin(i * 5 + t * 2) * spread * 0.4 + (i % 3) * 8 - spread * 0.3} cy={y - u * 110} r={2.5 + (i % 3) * 1.6} fill="none" stroke="#FFFFFF" strokeWidth={1.8} opacity={(1 - u) * 0.85} />;
    })}
  </g>
);

/** Iguana laut: badan abu gelap, duri punggung, moncong tumpul, kerak garam putih di kepala, ekor pipih. Menghadap kanan. Panjang ±170 satuan = ±1,3 m. */
const Iguana: React.FC<{ x: number; y: number; s: number; t: number; swim?: boolean; flip?: boolean }> = ({ x, y, s, t, swim, flip }) => {
  const N = 26;
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const px = -u * 170;
    const py = swim ? Math.sin(u * 7.5 - t * 9) * (3 + u * 16) : Math.sin(u * 3) * 2 - u * 2;
    const w = u < 0.08 ? 9 + u * 40 : u < 0.5 ? 13 - (u - 0.08) * 5 : 11 * (1 - (u - 0.5) * 1.55) + 1.5;
    pts.push([px, py, w]);
  }
  const top = pts.map(([px, py, w]) => `${px.toFixed(1)},${(py - w).toFixed(1)}`);
  const bot = pts.map(([px, py, w]) => `${px.toFixed(1)},${(py + w).toFixed(1)}`).reverse();
  const body = `M${top.join(" L")} L${bot.join(" L")} Z`;
  const spines = pts.filter((_, i) => i > 1 && i < 22 && i % 1 === 0).map(([px, py, w], i) => {
    const h = 8 * (1 - i / 26);
    return <path key={i} d={`M${px - 3},${py - w + 1} L${px - 1.5},${py - w - h} L${px + 1.5},${py - w + 1}Z`} fill="#222830" stroke={INK} strokeWidth={0.8} strokeLinejoin="round" />;
  });
  const h0 = pts[0];
  const leg = (i: number, front: boolean) => {
    const [px, py, w] = pts[i];
    const k = swim ? 0 : Math.sin(t * 2 + i) * 2;
    return swim
      ? <path d={`M${px},${py + w - 2} l${front ? 6 : -6},9`} stroke="#2B323A" strokeWidth={5} strokeLinecap="round" fill="none" />
      : <g><path d={`M${px},${py + w - 3} q${front ? 8 : -8},10 ${front ? 14 : -14},${20 + k}`} stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" /><path d={`M${px},${py + w - 3} q${front ? 8 : -8},10 ${front ? 14 : -14},${20 + k}`} stroke="#3A414A" strokeWidth={6} strokeLinecap="round" fill="none" /><path d={`M${px + (front ? 14 : -14)},${py + w + 17 + k} l${front ? 8 : -8},3 M${px + (front ? 14 : -14)},${py + w + 17 + k} l${front ? 6 : -6},7`} stroke={INK} strokeWidth={2.5} strokeLinecap="round" /></g>;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {leg(15, false)}
      {leg(5, true)}
      <path d={body} fill="#3B424B" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d={`M${pts.slice(0, 20).map(([px, py, w]) => `${px.toFixed(1)},${(py + w * 0.35).toFixed(1)}`).join(" L")}`} stroke="#59616B" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
      {spines}
      {/* kepala tumpul */}
      <path d={`M${h0[0] - 4},${h0[1] - 10} Q${h0[0] + 10},${h0[1] - 13} ${h0[0] + 22},${h0[1] - 5} Q${h0[0] + 27},${h0[1] + 2} ${h0[0] + 21},${h0[1] + 9} Q${h0[0] + 8},${h0[1] + 12} ${h0[0] - 4},${h0[1] + 9} Z`} fill="#454D57" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <ellipse cx={h0[0] + 8} cy={h0[1] - 8} rx={6.5} ry={2.6} fill="#F4F2E6" />
      <ellipse cx={h0[0] + 17} cy={h0[1] - 4} rx={3} ry={1.8} fill="#F4F2E6" />
      <circle cx={h0[0] + 10} cy={h0[1] - 2} r={3.2} fill="#E8A33D" stroke={INK} strokeWidth={1.2} /><circle cx={h0[0] + 10.6} cy={h0[1] - 2} r={1.5} fill={INK} />
      <path d={`M${h0[0] + 24},${h0[1] + 6} Q${h0[0] + 14},${h0[1] + 8} ${h0[0] + 4},${h0[1] + 6}`} stroke={INK} strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Burung finch Darwin, menghadap kanan, dengan empat bentuk paruh. */
const Finch: React.FC<{ x: number; y: number; s: number; beak: 0 | 1 | 2 | 3; body?: string; t?: number }> = ({ x, y, s, beak, body = "#6E5238", t = 0 }) => {
  const bob = Math.sin(t * 3 + beak) * 1.5;
  const beaks = [
    <path key="b" d="M16,-30 L34,-24 Q28,-14 15,-20 Z" fill="#2B2F36" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />,
    <path key="b" d="M16,-28 Q34,-26 44,-14 Q30,-20 16,-22 Z" fill="#2B2F36" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />,
    <path key="b" d="M16,-27 L40,-27 L16,-24 Z" fill="#2B2F36" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />,
    <path key="b" d="M16,-31 Q32,-34 33,-20 Q28,-23 16,-21 Z" fill="#2B2F36" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />,
  ];
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <path d="M-14,-8 H4 M-6,-10 v14 M6,-10 v14" stroke={INK} strokeWidth={0} />
      <path d="M-4,2 V12 M6,2 V12 M-8,12 h8 M2,12 h8" stroke={INK} strokeWidth={2} strokeLinecap="round" fill="none" />
      <path d="M-18,-6 L-34,-2 L-18,4 Z" fill={body} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <ellipse cx={-2} cy={-8} rx={19} ry={13} fill={body} stroke={INK} strokeWidth={2} />
      <path d="M-10,-6 Q0,-2 12,-8 Q4,2 -10,-6Z" fill="#4C3724" />
      <circle cx={8} cy={-24} r={11} fill={body} stroke={INK} strokeWidth={2} />
      <circle cx={11} cy={-26} r={2.6} fill="#FFFFFF" /><circle cx={11.6} cy={-26} r={1.4} fill={INK} />
      {beaks[beak]}
    </g>
  );
};

/** Kapal HMS Beagle (brig layar tiga tiang), menghadap kanan. */
const Beagle: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2.2) * 3}) rotate(${Math.sin(t * 2.2) * 2}) scale(${s})`}>
    <path d="M-72,0 H76 L60,22 H-56 Z" fill="#6A4A2E" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M-68,6 H72" stroke="#F3E9D2" strokeWidth={3} />
    <path d="M-40,-4 V-98 M0,-4 V-112 M40,-4 V-90" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    {[[-40, -94, 70, 36], [0, -108, 78, 42], [40, -86, 62, 32]].map(([cx, ty, w, h], i) => (
      <path key={i} d={`M${cx - w / 2},${ty + 6} Q${cx},${ty - 2 + Math.sin(t * 2 + i) * 2} ${cx + w / 2},${ty + 6} L${cx + w / 2 - 4},${ty + h} Q${cx},${ty + h + 5} ${cx - w / 2 + 4},${ty + h} Z`} fill="#FBF6E8" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
    ))}
    <path d="M0,-112 l18,6 l-18,6" fill={RED} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    <path d="M76,0 L102,-12 L78,-4" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
  </g>
);

const Waves: React.FC<{ y: number; t: number; c?: string; o?: number; h?: number }> = ({ y, t, c = SEA_L, o = 0.9, h = 70 }) => {
  const k = 38;
  const sh = (t * 24) % (k * 2);
  let d = `M${-80 - sh},${y}`;
  for (let i = 0; i < 20; i++) d += ` q${k / 2},${-9} ${k},0 t${k},0`;
  return <path d={`${d} V${y + h} H${-80 - sh} Z`} fill={c} opacity={o} />;
};

/** Titik karang/kaktus kecil. */
const Opuntia: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-3,0 V-40 M-3,-26 L-20,-34" stroke="#5E4A32" strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={-3} cy={-52} rx={13} ry={17} fill="#7DA356" stroke={INK} strokeWidth={2} />
    <ellipse cx={-23} cy={-40} rx={10} ry={13} fill="#6C9449" stroke={INK} strokeWidth={2} />
    <ellipse cx={14} cy={-34} rx={9} ry={12} fill="#6C9449" stroke={INK} strokeWidth={2} />
    <path d="M-8,-58 l-2,-3 M0,-60 l1,-4 M-3,-46 l-3,-2 M-26,-45 l-3,-2 M16,-39 l3,-2" stroke="#F3E9D2" strokeWidth={1.4} strokeLinecap="round" />
  </g>
);

/** Peta zoom Galapagos dan pantai Ekuador (1° ≈ 22 satuan), khatulistiwa mendatar di y = eq. */
const ISLANDS: [number, number, number, number, number][] = [
  // lon, lat, rx, ry, rot
  [-91.3, -0.55, 0.42, 1.0, 12], // Isabela besar (selatan khatulistiwa)
  [-91.15, 0.2, 0.28, 0.45, 20], // Isabela utara (Volcan Wolf, di atas khatulistiwa)
  [-91.55, -0.3, 0.3, 0.3, 0], // Fernandina
  [-90.7, -0.25, 0.35, 0.3, 0], // Santiago
  [-90.35, -0.62, 0.38, 0.3, 0], // Santa Cruz
  [-89.5, -0.85, 0.4, 0.3, 0], // San Cristobal
  [-90.43, -1.3, 0.2, 0.2, 0], // Floreana
  [-89.65, -1.38, 0.2, 0.15, 0], // Espanola
  [-89.95, 0.32, 0.16, 0.16, 0], // Genovesa
];
const KM = 34;
const lonX = (lon: number, ox: number) => ox + (lon + 91) * KM;
const latY = (lat: number, eq: number) => eq - lat * KM;

const MapGalapagos: React.FC<{ ox: number; eq: number; t: number; show: number }> = ({ ox, eq, t, show }) => (
  <g>
    <path d={`M${lonX(-80.1, ox)},${eq - 150} Q${lonX(-80.6, ox)},${eq - 110} ${lonX(-80.2, ox)},${eq - 74} Q${lonX(-80.9, ox)},${eq - 46} ${lonX(-80.3, ox)},${eq - 18} Q${lonX(-81.1, ox)},${eq + 6} ${lonX(-80.7, ox)},${eq + 34} Q${lonX(-80.2, ox)},${eq + 70} ${lonX(-80.5, ox)},${eq + 100} L${lonX(-78, ox)},${eq + 100} V${eq - 150} Z`} fill="#8FA662" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <Tx x={486} y={eq - 60} size={15} fill={INK} weight={800}>EKUADOR</Tx>
    {ISLANDS.map(([lo, la, rx, ry, rot], i) => {
      const k = ease((show * 9 - i * 0.6) / 1.2);
      return <ellipse key={i} cx={lonX(lo, ox)} cy={latY(la, eq)} rx={rx * KM * k} ry={ry * KM * k} transform={`rotate(${rot} ${lonX(lo, ox)} ${latY(la, eq)})`} fill={ROCK} stroke={INK} strokeWidth={2.4} />;
    })}
  </g>
);

/* ---------- adegan ---------- */

const Hook: React.FC<Ctx> = (ctx) => {
  const { t } = ctx;
  const cu = cueOf(ctx);
  const pill = ease((t - cu("Kepulauan Galapagos", 0.3)) / 0.5);
  const drop = ease((t - cu("Aku Piko", 2.3)) / 0.7);
  const mp = seg(t, cu("Aku Piko", 2.3), cu("Aku Piko", 2.3) + 1.6);
  const ox = 60, eq = 616;
  const ringT = (t * 0.7) % 1;
  return (
    <M>
      <Title t={t} at={cu("Mitos, atau", 3)} y={176} size={50} rot={-4}>MITOS</Title>
      <Title t={t} at={cu("atau sebagian", 3.6)} y={236} size={30} fill={SEA}>atau</Title>
      <Title t={t} at={cu("fakta", 3.3)} y={330} size={100} fill={RED} stroke="#FFFFFF" rot={3} sw={16}>FAKTA?</Title>
      <g opacity={pill} transform={`translate(0 ${(1 - pill) * 40})`}>
        <rect x={40} y={352} width={460} height={76} rx={38} fill={SEA_D} stroke="#FFFFFF" strokeWidth={6} />
        <Tx x={270} y={405} size={34} fill="#FFFFFF">KEPULAUAN GALAPAGOS</Tx>
      </g>
      <g opacity={mp}>
        <rect x={20} y={470} width={500} height={300} rx={26} fill={SEA_L} stroke="#FFFFFF" strokeWidth={6} />
        <clipPath id="gl-mapclip"><rect x={20} y={470} width={500} height={300} rx={26} /></clipPath>
        <g clipPath="url(#gl-mapclip)">
          <path d="M20,520 q30,-6 60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 M20,700 q30,-6 60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0" stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.35} />
          <MapGalapagos ox={ox} eq={eq} t={t} show={mp} />
          <path d={`M20,${eq} H520`} stroke={RED} strokeWidth={4} strokeDasharray="12 8" />
          <g transform={`translate(${lonX(-91, ox)} ${eq})`} opacity={seg(t, cu("Galapagos", 4.2), cu("Galapagos", 4.2) + 0.5)}>
            <circle r={12 + ringT * 40} fill="none" stroke={RED} strokeWidth={4} opacity={1 - ringT} />
          </g>
        </g>
        <rect x={40} y={rect_y(eq)} width={170} height={36} rx={18} fill={RED} stroke="#FFFFFF" strokeWidth={4} opacity={seg(t, cu("khatulistiwa", 4.8), cu("khatulistiwa", 4.8) + 0.4)} />
        <g opacity={seg(t, cu("khatulistiwa", 4.8), cu("khatulistiwa", 4.8) + 0.4)}>
          <Tx x={125} y={rect_y(eq) + 26} size={20} fill="#FFFFFF">0° KHATULISTIWA</Tx>
        </g>
        <g opacity={seg(t, cu("Ekuador", 5.6), cu("Ekuador", 5.6) + 0.5)}>
          <path d={`M${lonX(-90, ox)},${eq + 72} H${lonX(-80.6, ox)} M${lonX(-90, ox)},${eq + 62} v20 M${lonX(-80.6, ox)},${eq + 62} v20`} stroke={INK} strokeWidth={3} fill="none" />
          <Tx x={(lonX(-90, ox) + lonX(-80.6, ox)) / 2} y={eq + 104} size={22} fill={INK}>±900 km dari Ekuador</Tx>
        </g>
      </g>
      <g opacity={drop} transform={`translate(0 ${(1 - drop) * -120})`}>
        <PikoM id="p-ghook" x={340} y={760} s={0.2} t={t} happyAt={99} wave />
      </g>
      <Tortoise x={92} y={832} s={0.6} t={t} walk />
    </M>
  );
};
const rect_y = (eq: number) => eq - 18;

const Darwin: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tShip = cu("tahun delapan belas", 2.2), tMix = cu("dicampur", 4.8), tTheory = cu("bertahun-tahun", 6.6);
  const ship = seg(t, 0.4, tShip + 0.6);
  const mix = seg(t, tMix, tMix + 0.8);
  const th = seg(t, tTheory, tTheory + 0.8);
  const tags = ["Pulau ?", "Pulau ?", "Pulau ?", "Pulau ?"];
  return (
    <M>
      <Head t={t} y={122} a="Darwin menemukan evolusi" b="LEWAT BURUNG FINCH?" sb={36} />
      <Waves y={252} t={t} c={SEA} o={0.95} h={30} />
      <Beagle x={-30 + ship * 200} y={236} s={0.5} t={t} />
      <g opacity={seg(t, tShip, tShip + 0.5)}>
        <rect x={306} y={240} width={214} height={34} rx={17} fill={YEL} stroke={INK} strokeWidth={3} />
        <Tx x={413} y={263} size={17}>1835: kapal HMS Beagle</Tx>
      </g>
      <rect x={24} y={300} width={492} height={198} rx={22} fill="#FBF6E8" stroke={INK} strokeWidth={4} />
      <Tx x={270} y={330} size={20} weight={800}>{"4 burung dari 4 pulau? Paruhnya beda-beda"}</Tx>
      {[0, 1, 2, 3].map((i) => {
        const cx = 84 + i * 124;
        const pk = pop(t, 1.0 + i * 0.35);
        return (
          <g key={i} opacity={clamp01(pk * 1.4)} transform={`translate(${cx} 430) scale(${pk}) translate(${-cx} -430)`}>
            <Finch x={cx} y={430} s={1.25} beak={i as 0 | 1 | 2 | 3} t={t} body={["#6E5238", "#5C4630", "#8B6A44", "#6A4F34"][i]} />
            <g opacity={1 - mix}>
              <rect x={cx - 38} y={458} width={76} height={26} rx={13} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />
              <Tx x={cx} y={476} size={16}>{tags[i]}</Tx>
            </g>
            <g opacity={mix}>
              <rect x={cx - 48} y={458} width={96} height={26} rx={13} fill={RED} stroke={INK} strokeWidth={2.5} />
              <Tx x={cx} y={476} size={13} fill="#FFFFFF">tanpa label</Tx>
            </g>
          </g>
        );
      })}
      <g opacity={mix} transform={`translate(0 ${(1 - mix) * 14})`}>
        <path d="M60,262 L480,262" stroke="none" />
        <rect x={80} y={514} width={380} height={52} rx={26} fill={INK} />
        <Tx x={270} y={547} size={19} fill={PAPER}>Burung dicampur dalam satu karung</Tx>
      </g>
      {/* garis waktu */}
      <g>
        <path d="M44,660 H496" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {[[100, "1835", "mampir 5 minggu"], [270, "1837", "ahli burung memilah"], [440, "1859", "buku Origin"]].map(([x, y, l], i) => {
          const k = i === 0 ? seg(t, tShip, tShip + 0.5) : i === 1 ? mix : th;
          return (
            <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 10})`}>
              <circle cx={x as number} cy={660} r={11} fill={i === 2 ? RED : YEL} stroke={INK} strokeWidth={4} />
              <Tx x={x as number} y={636} size={26}>{y as string}</Tx>
              <Tx x={x as number} y={700} size={16} weight={800}>{l as string}</Tx>
            </g>
          );
        })}
        <g opacity={th}>
          <path d="M100,660 H440" stroke={RED} strokeWidth={6} strokeDasharray="2 12" strokeLinecap="round" />
        </g>
      </g>
      <Stamp v={labels[1]} t={t} x={50} y={735} at={V} />
      <PikoM id="p-dar" x={400} y={700} s={0.24} t={t} happyAt={V} />
    </M>
  );
};

const Kura: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tW = cu("alam liar", 3.8), tH = cu("Harriet", 5.8);
  const bars: [string, number, string, number][] = [
    ["Manusia (rata-rata)", 80, SEA, cu("Tebak", 1.2) + 0.4],
    ["Kura-kura di alam liar", 100, MOSS, tW],
    ["Harriet, rekor penangkaran", 175, RED, tH],
  ];
  const sc = 400 / 180;
  return (
    <M>
      <Head t={t} y={122} a="Kura-kura raksasa Galapagos" b="BISA HIDUP 100+ TAHUN?" sb={34} />
      <ellipse cx={270} cy={400} rx={250} ry={14} fill={INK} opacity={0.12} />
      <Opuntia x={64} y={398} s={1.2} />
      <Tortoise x={225} y={400} s={1.9} t={t} walk />
      <g opacity={seg(t, 0.6, 1.1)}>
        <path d="M110,408 H334" stroke={INK} strokeWidth={3} />
        <path d="M110,398 v20 M334,398 v20" stroke={INK} strokeWidth={3} />
        <Tx x={222} y={436} size={20} weight={800}>±1,2 m</Tx>
      </g>
      {/* penggaris umur */}
      <g>
        {bars.map(([l, v, c, at], i) => {
          const g = seg(t, at, at + 1.1);
          const y = 500 + i * 74;
          return (
            <g key={i}>
              <Tx x={50} y={y - 8} size={17} anchor="start" weight={800}>{l}</Tx>
              <rect x={50} y={y} width={v * sc * g} height={30} rx={15} fill={c} stroke={INK} strokeWidth={4} />
              <g opacity={g > 0.85 ? 1 : 0}>
                <Tx x={50 + v * sc * g - 12} y={y + 23} size={19} fill="#FFFFFF" anchor="end">{`${i === 1 ? "100+" : v}`}</Tx>
              </g>
            </g>
          );
        })}
        <path d="M50,728 H450" stroke={INK} strokeWidth={4} />
        {[0, 50, 100, 150].map((n) => (
          <g key={n}>
            <path d={`M${50 + n * sc},722 v14`} stroke={INK} strokeWidth={3} />
            <Tx x={50 + n * sc} y={760} size={17} weight={800}>{String(n)}</Tx>
          </g>
        ))}
        <Tx x={474} y={760} size={17} weight={800}>tahun</Tx>
      </g>
      <Stamp v={labels[1]} t={t} x={50} y={790} at={V} />
      <PikoM id="p-kura" x={420} y={716} s={0.2} t={t} happyAt={V} />
    </M>
  );
};

const Penguin: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tEq = cu("khatulistiwa", 2.2), tCold = cu("arus laut dingin", 3.8), tPop = cu("dua ribu", 6.4);
  const eq = seg(t, tEq, tEq + 0.7);
  const cold = seg(t, tCold, tCold + 0.9);
  const n = Math.round(2000 * seg(t, tPop, tPop + 1.0));
  const swimX = ((t * 70) % 640) - 60;
  const wlk = Math.min(1, seg(t, 0.4, 1.0));
  return (
    <M>
      <Head t={t} y={122} a="Penguin cuma hidup" b="DI TEMPAT DINGIN?" ca={INK} sb={44} />
      {/* pantai lava di kiri, laut kanan */}
      <path d="M0,290 H540 V560 H0 Z" fill={SEA} opacity={0} />
      <path d="M0,238 Q70,232 120,258 Q170,282 200,330 L200,330 H0 Z" fill={ROCK} />
      <path d="M0,238 Q70,232 120,258 Q170,282 200,330 H0 Z" fill="none" stroke={INK} strokeWidth={3} />
      <path d="M30,264 q20,-6 40,0 M60,296 q20,-6 40,0 M100,276 q14,-5 28,0" stroke={ROCK_L} strokeWidth={4} fill="none" strokeLinecap="round" />
      <PenguinWalk x={40 + wlk * 90} y={258 + (wlk * 22)} s={0.9} t={t} />
      {/* garis khatulistiwa */}
      <g opacity={eq}>
        <path d="M0,206 H540" stroke={RED} strokeWidth={4} strokeDasharray="12 8" />
        <rect x={340} y={186} width={186} height={32} rx={16} fill={RED} stroke="#FFFFFF" strokeWidth={4} />
        <Tx x={433} y={209} size={19} fill="#FFFFFF">0° KHATULISTIWA</Tx>
      </g>
      {/* penampang laut */}
      <Waves y={330} t={t} c={SEA_L} o={0.95} h={26} />
      <rect x={0} y={352} width={540} height={420} fill={SEA} opacity={0.0} />
      <g opacity={cold}>
        {[0, 1, 2, 3].map((i) => {
          const u = ((t * 0.5 + i / 4) % 1);
          return <path key={i} d={`M${[50, 140, 400, 490][i]},${760 - u * 300} v-60 m-12,14 l12,-18 l12,18`} stroke="#BFE6FF" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={(1 - u) * 0.95} />;
        })}
        <rect x={70} y={622} width={400} height={44} rx={22} fill="#BFE6FF" stroke={INK} strokeWidth={4} />
        <Tx x={270} y={651} size={20}>Arus laut dingin naik dari bawah</Tx>
      </g>
      {/* penguin berenang dan ikan */}
      <g>
        {[0, 1, 2, 3].map((i) => {
          const fx = ((swimX + 140 + i * 36 + Math.sin(t * 3 + i) * 6) % 640) - 40;
          return <path key={i} d={`M${fx},${440 + (i % 2) * 22} q12,-8 24,0 q-12,8 -24,0 M${fx + 24},${440 + (i % 2) * 22} l8,-6 v12 z`} fill="#E6EAF0" stroke={INK} strokeWidth={1.4} />;
        })}
        <PenguinSwim x={swimX} y={440} s={0.8} t={t} />
        <Bubbles x={swimX - 40} y={450} t={t} />
      </g>
      <g opacity={seg(t, tPop, tPop + 0.4)}>
        <rect x={150} y={502} width={240} height={64} rx={20} fill={YEL} stroke={INK} strokeWidth={4} />
        <Tx x={270} y={546} size={44}>{`±${fmt(n)}`}</Tx>
        <Tx x={270} y={494} size={20} weight={800} fill="#FFFFFF">penguin Galapagos tersisa</Tx>
      </g>
      <Stamp v={labels[1]} t={t} x={50} y={725} at={V} />
      <PikoM id="p-peng" x={400} y={700} s={0.22} t={t} happyAt={V} />
    </M>
  );
};

/** Gunung perisai (lereng landai 2-5 derajat, kaldera lebar dangkal). Lebar 760, tinggi 150 (di layar) = ±1.100 m. */
const Perisai: React.FC<{ x: number; y: number; t: number; glow: number; flow: number }> = ({ x, y, t, glow, flow }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-380,0 C-300,-34 -190,-96 -88,-132 L-66,-136 Q-34,-128 -8,-136 Q22,-128 56,-136 L82,-132 C190,-92 300,-34 380,0 Z" fill={ROCK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M-380,0 C-300,-34 -190,-96 -88,-132 L-66,-136 Q-34,-128 -8,-136 L-20,0 Z" fill={ROCK_L} opacity={0.5} />
    <path d="M-70,-135 Q-34,-122 -8,-132 Q22,-122 60,-135" stroke={LAVA} strokeWidth={5} fill="none" opacity={glow} strokeLinecap="round" />
    <ellipse cx={-6} cy={-135} rx={60} ry={9} fill={LAVA} opacity={0.35 + glow * 0.5} />
    {/* aliran lava turun ke lereng */}
    <path d={`M-14,-134 C-40,-100 -70,-72 -${96 + flow * 150},${-40 + flow * 30}`} stroke="#FF8A2B" strokeWidth={9} fill="none" strokeLinecap="round" opacity={flow > 0 ? 0.95 : 0} strokeDasharray={`${flow * 300} 400`} />
    <path d={`M30,-134 C60,-100 110,-70 ${130 + flow * 120},${-34 + flow * 26}`} stroke="#FFB347" strokeWidth={7} fill="none" strokeLinecap="round" opacity={flow > 0 ? 0.95 : 0} strokeDasharray={`${flow * 280} 400`} />
    <path d="M-250,-36 q30,10 60,2 M150,-50 q40,10 80,2" stroke={ROCK_L} strokeWidth={3} fill="none" opacity={0.6} />
    {/* semburan */}
    {glow > 0.2 && Array.from({ length: 14 }, (_, i) => {
      const u = (t * 0.9 + i / 14) % 1;
      const dx = Math.sin(i * 2.7) * 38 * u;
      return <circle key={i} cx={-6 + dx} cy={-136 - u * (70 + (i % 4) * 22)} r={(5 - u * 3) * glow} fill={i % 2 ? LAVA_Y : LAVA} opacity={(1 - u) * glow} />;
    })}
  </g>
);

const Gunung: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tE = cu("enam gunung", 3.6), tOld = cu("pulau tertuanya", 6.4);
  const glow = seg(t, tE - 0.4, tE + 0.8);
  const flow = seg(t, tE, tE + 1.8);
  const cnt = Math.min(6, Math.round(6 * seg(t, tE, tE + 1.8)));
  const mag = seg(t, 0.4, 1.2);
  return (
    <M>
      <Head t={t} y={122} a="Gunung api Galapagos" b="SUDAH LAMA MATI?" ca="#FFE9C8" cb="#FFFFFF" sb={44} />
      {/* bintang */}
      {[[60, 190], [130, 150], [220, 210], [330, 160], [440, 200], [500, 150]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={2.4} fill="#FFE9C8" opacity={0.7 - glow * 0.4} />)}
      <Perisai x={270} y={520} t={t} glow={glow} flow={flow} />
      {/* laut di kaki gunung */}
      <Waves y={512} t={t} c={SEA} o={1} h={140} />
      <rect x={0} y={560} width={540} height={420} fill={SEA_D} />
      {/* penggaris 1.100 m */}
      <g opacity={mag}>
        <path d="M24,386 V520 M12,386 h24 M12,520 h24" stroke="#FFFFFF" strokeWidth={4} fill="none" />
        <Tx x={50} y={453} size={20} fill="#FFFFFF" rot={-90}>±1.100 m</Tx>
      </g>
      {/* kura-kura kecil dan kaca pembesar: skala nyata */}
      <g opacity={mag}>
        <circle cx={452} cy={512} r={2.2} fill="#FFFFFF" />
        <path d="M452,512 L430,586" stroke="#FFFFFF" strokeWidth={2} strokeDasharray="4 4" />
        <circle cx={400} cy={640} r={80} fill={SAND} stroke="#FFFFFF" strokeWidth={5} />
        <clipPath id="gl-lens"><circle cx={400} cy={640} r={76} /></clipPath>
        <g clipPath="url(#gl-lens)">
          <rect x={320} y={640} width={160} height={80} fill="#C9AE72" />
          <Tortoise x={382} y={676} s={0.85} t={t} walk />
        </g>
        <Tx x={400} y={742} size={20} fill="#FFFFFF" weight={800}>kura-kura ±1,2 m</Tx>
        <Tx x={400} y={764} size={15} fill="#FFE9C8" weight={700}>(titik putih, diperbesar)</Tx>
      </g>
      {/* hitungan letusan sejak 1990 */}
      <g opacity={seg(t, tE - 0.4, tE)}>
        <rect x={50} y={196} width={250} height={64} rx={20} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        <Tx x={175} y={216} size={17} weight={800}>meletus sejak 1990</Tx>
        <Tx x={175} y={250} size={34} fill={RED}>{`${cnt} gunung`}</Tx>
      </g>
      <g opacity={seg(t, tOld, tOld + 0.4)}>
        <rect x={50} y={278} width={280} height={44} rx={22} fill={YEL} stroke={INK} strokeWidth={4} />
        <Tx x={190} y={306} size={17}>pulau tertua: 3-4 juta tahun</Tx>
      </g>
      <Stamp v={labels[1]} t={t} x={50} y={725} at={V} />
      <PikoM id="p-gun" x={20} y={580} s={0.2} t={t} happyAt={V} />
    </M>
  );
};

const Pemburu: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tH = cu("dua ratus ribu", 2.6), tG = cu("empat spesies", 4.8), tL = cu("dua puluh ribuan", 6.6);
  const hunt = seg(t, tH, tH + 1.2);
  const live = seg(t, tL, tL + 0.9);
  const ghost = seg(t, tG, tG + 0.8);
  const nH = Math.round(200000 * hunt);
  return (
    <M>
      <Head t={t} y={122} a="Kura-kura hampir punah" b="GARA-GARA PELAUT?" ca="#F3E9D2" cb={YEL} sb={38} />
      {/* kapal dan perburuan */}
      <g opacity={seg(t, 0.4, 1.0)}>
        <Waves y={300} t={t} c={SEA} o={0.95} h={34} />
        <Beagle x={90 + hunt * 40} y={282} s={0.5} t={t} />
        <rect x={250} y={190} width={250} height={92} rx={24} fill="#F3E9D2" stroke={INK} strokeWidth={4} opacity={seg(t, tH, tH + 0.3)} />
        <g opacity={seg(t, tH, tH + 0.3)}>
          <Tx x={375} y={222} size={17} weight={800}>diburu abad ke-19</Tx>
          <Tx x={375} y={266} size={36} fill={RED}>{`±${fmt(nH)}`}</Tx>
        </g>
      </g>
      {/* deret kura-kura: yang tersisa hijau, yang hilang bayangan */}
      <rect x={30} y={350} width={480} height={190} rx={26} fill="#3A322C" stroke="#F3E9D2" strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => {
        const k = pop(t, tG + i * 0.25);
        return (
          <g key={i} opacity={clamp01(k * 1.6)}>
            <Tortoise x={74 + i * 114} y={470} s={0.62} ghost />
            <g opacity={ghost} transform={`translate(${112 + i * 114} 430)`}>
              <path d="M-14,-14 L14,14 M14,-14 L-14,14" stroke={RED} strokeWidth={6} strokeLinecap="round" />
            </g>
          </g>
        );
      })}
      <g opacity={seg(t, tG, tG + 0.4)}>
        <Tx x={270} y={510} size={23} fill="#F3E9D2">4 spesies sudah punah</Tx>
        <Tx x={270} y={532} size={15} fill={YEL} weight={800}>si George (Pinta), yang terakhir, wafat 2012</Tx>
      </g>
      {/* bar perbandingan */}
      <g opacity={seg(t, tH, tH + 0.4)}>
        <rect x={34} y={590} width={472 * hunt} height={38} rx={19} fill={RED} stroke="#F3E9D2" strokeWidth={3.5} />
        <Tx x={44} y={618} size={19} fill="#FFFFFF" anchor="start">dulu diburu</Tx>
      </g>
      <g opacity={live}>
        <rect x={34} y={644} width={472 * live * 0.11} height={38} rx={19} fill={MOSS} stroke="#F3E9D2" strokeWidth={3.5} />
        <Tx x={34 + 472 * 0.11 + 14} y={672} size={21} anchor="start" fill="#F3E9D2">±20.000 masih hidup di alam liar</Tx>
      </g>
            <Stamp v={labels[1]} t={t} x={30} y={730} at={V} />
      <PikoM id="p-pem" x={420} y={690} s={0.2} t={t} happyAt={V} />
    </M>
  );
};

const IguanaS: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tDive = cu("menyelam", 2.4), tSneeze = cu("bersin", 6.2), tOnly = cu("nggak ada", 7.4);
  const dive = seg(t, tDive, tDive + 1.2);
  const sn = seg(t, tSneeze, tSneeze + 0.5);
  const iy = 250 + dive * 200;
  return (
    <M>
      <Head t={t} y={122} a="Iguana laut Galapagos" b="BERENANG CARI MAKAN?" ca={INK} cb={RED} sb={36} />
      {/* batu pantai atas */}
      <path d="M0,300 L0,236 Q60,214 150,224 Q230,230 260,262 L270,300 Z" fill={ROCK} stroke={INK} strokeWidth={3} />
      <Opuntia x={470} y={290} s={1.1} />
      <Waves y={300} t={t} c={SEA_L} o={1} h={22} />
      <rect x={0} y={320} width={540} height={500} fill={SEA} />
      <rect x={0} y={320} width={540} height={500} fill={SEA_D} opacity={0.28} />
      {/* iguana: batu, menyelam, balik ke batu lalu bersin */}
      {t < tDive || t >= tSneeze - 0.3 ? (
        <g>
          <Iguana x={250} y={226} s={1.15} t={t} />
          {sn > 0 && Array.from({ length: 9 }, (_, i) => {
            const u = clamp01((t - tSneeze) / 1.1 + i * 0.02);
            return <circle key={i} cx={262 + u * (40 + i * 7)} cy={196 - Math.sin(u * 3) * (22 + i * 3)} r={3.2 * (1 - u * 0.5)} fill="#FFFFFF" stroke={INK} strokeWidth={0.8} opacity={1 - u * 0.7} />;
          })}
        </g>
      ) : (
        <Iguana x={150 + dive * 190 + Math.sin(t * 1.4) * 14} y={iy} s={1.15} t={t} swim />
      )}
      {/* rumput laut */}
      {[40, 90, 380, 430, 480].map((sx, i) => (
        <path key={i} d={`M${sx},800 q${Math.sin(t * 2 + i) * 8},-34 0,-70 q${-Math.sin(t * 2 + i) * 8},-34 4,-70`} stroke="#5FAF6B" strokeWidth={7} fill="none" strokeLinecap="round" />
      ))}
      <path d="M0,800 H540" stroke={ROCK} strokeWidth={26} />
      {/* ukuran kedalaman */}
      <g opacity={seg(t, tDive, tDive + 0.6)}>
        <path d="M500,322 V610 M490,322 h20 M490,610 h20" stroke="#FFFFFF" strokeWidth={3.5} fill="none" />
        <Tx x={470} y={470} size={20} fill="#FFFFFF" rot={-90} weight={900}>sampai ±30 m</Tx>
      </g>
      {t >= tDive && t < tSneeze - 0.3 ? <Bubbles x={150 + dive * 190} y={iy - 10} t={t} n={5} /> : null}
      <g opacity={seg(t, tOnly, tOnly + 0.4)}>
        <rect x={120} y={650} width={300} height={40} rx={20} fill={YEL} stroke={INK} strokeWidth={4} />
        <Tx x={270} y={678} size={20}>cuma ada di Galapagos</Tx>
      </g>
      <Stamp v={labels[1]} t={t} x={50} y={725} at={V} />
      <PikoM id="p-igu" x={400} y={690} s={0.22} t={t} happyAt={V} />
    </M>
  );
};

const Tutup: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const tq = cu("Daerah mana", 3.2);
  const cues = [cu("tiga mitos", 1.0), cu("satu sebagian", 1.5), cu("dua fakta", 2.0)];
  const items: [string, number, string, string, number][] = [["MITOS", 3, RED, "#FFFFFF", 110], ["SEBAGIAN", 1, YEL, INK, 270], ["FAKTA", 2, TEAL, "#FFFFFF", 430]];
  return (
    <M>
      <Title t={t} y={150} size={44} fill={INK}>{(labels[0] ?? "SKOR GALAPAGOS").toUpperCase()}</Title>
      {items.map(([l, n, c, tc, cx], i) => {
        const k = pop(t, cues[i]);
        return (
          <g key={l} opacity={clamp01(k * 1.5)} transform={`translate(${cx} 290) scale(${k})`}>
            <circle r={76} fill="#FFFFFF" filter="url(#gl-sh)" />
            <circle r={64} fill={c} />
            <Tx x={0} y={24} size={72} fill={tc}>{String(n)}</Tx>
            <Tx x={0} y={102} size={22} fill={INK}>{l}</Tx>
          </g>
        );
      })}
      <g opacity={seg(t, tq, tq + 0.6)} transform={`translate(0 ${(1 - seg(t, tq, tq + 0.6)) * 30})`}>
        <rect x={50} y={470} width={440} height={80} rx={40} fill={INK} />
        <Tx x={270} y={522} size={28} fill={PAPER}>{labels[1] ?? "Daerah mana berikutnya?"}</Tx>
      </g>
      <path d="M0,790 Q135,770 270,786 T540,780 V840 H0 Z" fill={ROCK} />
      <Tortoise x={92} y={792} s={0.78} t={t} walk />
      <PenguinWalk x={452} y={792} s={0.9} t={t} flip />
      <PikoM id="p-gtutup" x={200} y={600} s={0.3} t={t} happyAt={0} wave />
    </M>
  );
};

export const GALAPAGOS_STAGES: Record<GalapagosStageName, React.FC<Ctx>> = {
  glHook: Hook, glDarwin: Darwin, glKura: Kura, glPenguin: Penguin, glGunung: Gunung, glPemburu: Pemburu, glIguana: IguanaS, glTutup: Tutup,
};
