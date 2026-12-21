import React from "react";
import { AokigaharaStageName } from "./types";
import { clamp01, ease, seg, pop, Piko, Ctx } from "./IslandiaStages";

/**
 * Episode Hutan Aokigahara (Jepang): ilustrasi 2D gelap bergaya buku dongeng (hutan malam, kabut, lentera).
 * Sengaja tidak menyinggung hal sensitif; fokus ke alam, geologi, dan cerita rakyat.
 * Sumber: Wikipedia (Aokigahara, Ubasute), Unseen Japan, Japan National Tourism Org (gua es), JGSDF (latihan navigasi sejak 1956).
 */

export const AOKIGAHARA_LT: Record<AokigaharaStageName, number[]> = {
  akHook: [0.8, 3.2],
  akKompas: [0.2, 8.6],
  akUmur: [0.2, 8.6],
  akSunyi: [0.2, 8.6],
  akAngker: [0.2, 8.6],
  akUbasute: [0.2, 8.6],
  akGua: [0.2, 8.6],
  akTutup: [0.8, 5.0],
};

export const AOKIGAHARA_DESIGN: Record<AokigaharaStageName, number> = {
  akHook: 7, akKompas: 10, akUmur: 10, akSunyi: 10, akAngker: 10, akUbasute: 10, akGua: 10, akTutup: 8,
};

const NIGHT = "#0B1F1E";
const NIGHT2 = "#14403B";
const MOSS = "#2F6B45";
const MOSS_L = "#5E9B5E";
const FOG = "#B7D4C6";
const LANT = "#FFB547";
const LANT_L = "#FFE08A";
const ROCK = "#2B2A30";
const ROCK_L = "#4A4852";
const BONE = "#EADFC4";
const BLOOD = "#E0553A";
const TEAL = "#2A9D8F";
const YEL = "#F2B544";
const ICE = "#CFEFFF";
const INKD = "#07130F";

const BACK: Record<AokigaharaStageName, string> = {
  akHook: `radial-gradient(circle at 70% 24%, rgba(255,224,138,0.35) 0 90px, transparent 260px), linear-gradient(to bottom, #0F2B3A 0%, #14403B 60%, ${NIGHT} 100%)`,
  akKompas: `linear-gradient(to bottom, #12302E, ${NIGHT})`,
  akUmur: `linear-gradient(to bottom, #3A1E1A 0%, #2A1F2A 45%, ${NIGHT} 100%)`,
  akSunyi: `linear-gradient(to bottom, #123A34, ${NIGHT})`,
  akAngker: `radial-gradient(circle at 50% 40%, #2B3A5A 0, #111A2C 95%)`,
  akUbasute: `repeating-linear-gradient(0deg, transparent 0 46px, rgba(234,223,196,0.05) 46px 48px), #231A12`,
  akGua: `linear-gradient(to bottom, #123A34 0 640px, #1B1B22 640px, #0A0B10 100%)`,
  akTutup: `linear-gradient(to bottom, #12302E, ${NIGHT})`,
};

export const AokigaharaBackdrop: React.FC<{ stage: string }> = ({ stage }) => {
  const b = BACK[stage as AokigaharaStageName];
  if (!b) return null;
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: b }} />;
};

/* ---------- dasar ---------- */

const Tx: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number; stroke?: string; sw?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, size = 24, fill = BONE, anchor = "middle", weight = 900, stroke, sw = 8, rot = 0, children,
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
      <filter id="ak-sh" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.5" />
      </filter>
      <filter id="ak-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="8" />
      </filter>
    </defs>
    {children}
  </g>
);

const Head: React.FC<{ t: number; at?: number; y: number; a: string; b: string; ca?: string; cb?: string; sb?: number }> = ({ t, at = 0.2, y, a, b, ca = BONE, cb = LANT, sb = 50 }) => {
  const k = pop(t, at);
  return (
    <g opacity={clamp01(k * 1.5)} transform={`translate(270 ${y}) scale(${k}) translate(-270 ${-y})`}>
      <Tx x={270} y={y} size={32} fill={ca}>{a}</Tx>
      <Tx x={270} y={y + 54} size={sb} fill={cb}>{b}</Tx>
    </g>
  );
};

const Title: React.FC<{ t: number; at?: number; y: number; size?: number; fill?: string; stroke?: string; rot?: number; sw?: number; children: React.ReactNode }> = ({
  t, at = 0.2, y, size = 56, fill = BONE, stroke, rot = 0, sw = 11, children,
}) => {
  const k = pop(t, at);
  return (
    <g opacity={clamp01(k * 1.5)} transform={`translate(270 ${y}) scale(${k}) translate(-270 ${-y})`}>
      <Tx x={270} y={y} size={size} fill={fill} stroke={stroke} sw={sw} rot={rot}>{children}</Tx>
    </g>
  );
};

const VERDICT: Record<string, { c: string; t: string; w: number; size: number }> = {
  MITOS: { c: BLOOD, t: "#FFFFFF", w: 200, size: 30 },
  FAKTA: { c: TEAL, t: "#FFFFFF", w: 200, size: 30 },
  "SEBAGIAN BENAR": { c: YEL, t: INKD, w: 250, size: 23 },
};

const Stamp: React.FC<{ v?: string; t: number; x: number; y: number; at?: number }> = ({ v, t, x, y, at = 8.6 }) => {
  const st = v ? VERDICT[v] : undefined;
  if (!st || t < at) return null;
  const u = clamp01((t - at) / 0.35);
  const sc = 1 + (1 - ease(u)) * 0.8 + Math.sin(u * Math.PI) * 0.06;
  const cx = x + st.w / 2;
  return (
    <g opacity={clamp01(u * 2)} transform={`translate(${cx} ${y + 28}) rotate(-5) scale(${sc}) translate(${-cx} ${-(y + 28)})`}>
      <rect x={x} y={y} width={st.w} height={56} rx={28} fill={st.c} stroke="#FFFFFF" strokeWidth={5} filter="url(#ak-sh)" />
      <Tx x={cx} y={y + 39} size={st.size} fill={st.t}>{v}</Tx>
    </g>
  );
};

const PikoM: React.FC<{ id: string; x: number; y: number; s: number; t: number; happyAt?: number; wave?: boolean }> = ({ id, x, y, s, t, happyAt = 8.6, wave }) => {
  const happy = t >= happyAt;
  return (
    <g>
      <ellipse cx={x + 220 * s} cy={y + 520 * s} rx={150 * s} ry={20 * s} fill="#000000" opacity={0.35} />
      <Piko id={id} x={x} y={y} s={s} expr={happy ? "happy" : "curious"} t={t} arm={happy ? -14 : -26 * seg(t, 0.6, 1.4)} wave={wave ? Math.sin(t * 7) * 14 : 0} />
    </g>
  );
};

type Cu = (phrase: string, fallback: number) => number;
const cueOf = (ctx: Ctx): Cu => ctx.cue ?? ((_p, fb) => fb);

const Chip: React.FC<{ x: number; y: number; w: number; h?: number; k: number; fill?: string; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, h = 44, k, fill = YEL, color = INKD, size = 20, children }) => (
  <g opacity={clamp01(k * 1.5)} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${k}) translate(${-(x + w / 2)} ${-(y + h / 2)})`}>
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={INKD} strokeWidth={4} />
    <Tx x={x + w / 2} y={y + h / 2 + size * 0.35} size={size} fill={color}>{children}</Tx>
  </g>
);

/* ---------- gambar ---------- */

/** Pohon runcing (cemara/cypress), dasar di y. */
const Conifer: React.FC<{ x: number; y: number; s: number; c?: string; sway?: number }> = ({ x, y, s, c = MOSS, sway = 0 }) => (
  <g transform={`translate(${x} ${y}) skewX(${sway}) scale(${s})`}>
    <rect x={-4} y={-14} width={8} height={14} fill="#3B2A1C" />
    <path d="M0,-110 L-22,-62 H-10 L-30,-28 H-14 L-36,-8 H36 L14,-28 H30 L10,-62 H22 Z" fill={c} />
  </g>
);

/** Pohon berdaun lebar, akar menjalar di batu lava. */
const Broad: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = MOSS_L }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-4,0 C-6,-20 -2,-40 -4,-56 H6 C4,-40 8,-20 6,0 Z M-4,0 q-14,2 -22,8 M6,0 q14,2 22,8" fill="#3B2A1C" stroke="#3B2A1C" strokeWidth={4} strokeLinecap="round" />
    <circle cx={0} cy={-72} r={30} fill={c} />
    <circle cx={-22} cy={-56} r={20} fill={c} />
    <circle cx={22} cy={-58} r={22} fill={c} />
  </g>
);

const Fuji: React.FC<{ x: number; y: number; s: number; snow?: string; body?: string }> = ({ x, y, s, snow = "#EAF2F5", body = "#1E3A52" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-260,0 C-170,-30 -90,-120 -36,-170 L-14,-176 Q0,-180 14,-176 L36,-170 C90,-120 170,-30 260,0 Z" fill={body} />
    <path d="M-36,-170 L-14,-176 Q0,-180 14,-176 L36,-170 L22,-150 L10,-160 L0,-142 L-12,-158 L-24,-148 Z" fill={snow} />
  </g>
);

/** Kompas: kelopak, huruf mata angin, jarum merah-putih. ang = sudut jarum (0 = utara). */
const Compass: React.FC<{ x: number; y: number; r: number; ang: number }> = ({ x, y, r, ang }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 8} fill="#7A5A2E" stroke={INKD} strokeWidth={4} />
    <circle r={r} fill="#F3E9D2" stroke={INKD} strokeWidth={3} />
    {Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const l = i % 6 === 0 ? 10 : 5;
      return <path key={i} d={`M${Math.sin(a) * (r - 4)},${-Math.cos(a) * (r - 4)} L${Math.sin(a) * (r - 4 - l)},${-Math.cos(a) * (r - 4 - l)}`} stroke={INKD} strokeWidth={2} />;
    })}
    <Tx x={0} y={-r + 26} size={16} fill={BLOOD}>U</Tx>
    <Tx x={0} y={r - 14} size={14} fill={INKD}>S</Tx>
    <Tx x={r - 16} y={5} size={14} fill={INKD}>T</Tx>
    <Tx x={-r + 16} y={5} size={14} fill={INKD}>B</Tx>
    <g transform={`rotate(${ang})`}>
      <path d={`M0,${-r + 14} L7,0 L-7,0 Z`} fill={BLOOD} stroke={INKD} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={`M0,${r - 14} L7,0 L-7,0 Z`} fill="#FFFFFF" stroke={INKD} strokeWidth={1.6} strokeLinejoin="round" />
      <circle r={4} fill={INKD} />
    </g>
  </g>
);

/** Beruang hitam Asia (referensi ADW): bulu hitam gondrong, telinga besar berjauhan, moncong pucat, bercak V krem di dada, bulan sabit di tenggorokan. Menghadap kanan. */
const Bear: React.FC<{ x: number; y: number; s: number; t?: number }> = ({ x, y, s, t = 0 }) => {
  const w = Math.sin(t * 3) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={56} ry={6} fill="#000" opacity={0.3} />
      <rect x={-40} y={-32} width={18} height={32} rx={8} fill="#0F1116" />
      <rect x={24} y={-32} width={18} height={32} rx={8} fill="#0F1116" />
      <rect x={-26 + w} y={-34} width={18} height={34} rx={8} fill="#1A1D24" />
      <rect x={12 - w} y={-34} width={18} height={34} rx={8} fill="#1A1D24" />
      <path d="M-52,-34 C-56,-68 -20,-84 14,-80 C40,-78 56,-62 54,-38 C46,-24 -40,-22 -52,-34 Z" fill="#15181F" />
      <path d="M-44,-62 l-4,-6 M-30,-72 l-3,-7 M-14,-76 l-2,-7 M2,-78 l0,-7 M18,-76 l2,-6" stroke="#262A33" strokeWidth={3} strokeLinecap="round" />
      <circle cx={34} cy={-82} r={12} fill="#15181F" /><circle cx={34} cy={-82} r={6} fill="#3A2F2C" />
      <circle cx={68} cy={-82} r={12} fill="#15181F" /><circle cx={68} cy={-82} r={6} fill="#3A2F2C" />
      <circle cx={52} cy={-62} r={22} fill="#15181F" />
      <ellipse cx={66} cy={-54} rx={15} ry={11} fill="#CDB892" />
      <ellipse cx={74} cy={-58} rx={5} ry={3.6} fill="#0B0B0F" />
      <path d="M64,-46 q6,4 12,0" stroke="#3A2F2C" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <circle cx={61} cy={-48} r={3} fill="#F4F0E6" />
      <circle cx={52} cy={-68} r={2.8} fill="#FFFFFF" /><circle cx={52.8} cy={-68} r={1.5} fill="#000" />
      <path d="M38,-44 Q50,-38 62,-44 L58,-40 Q50,-34 42,-40 Z" fill="#F0E6D2" />
      <path d="M40,-40 L52,-10 L64,-40 L58,-42 L52,-26 L46,-42 Z" fill="#F0E6D2" />
    </g>
  );
};

/** Rusa sika (referensi ADW): cokelat kastanye, bintik putih berbaris di punggung, garis gelap di tengah punggung, bercak putih di pantat, tanduk ramping tegak miring ke belakang. Menghadap kanan. */
const Deer: React.FC<{ x: number; y: number; s: number; t?: number }> = ({ x, y, s, t = 0 }) => {
  const b = Math.sin(t * 2.4) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={44} ry={5} fill="#000" opacity={0.3} />
      <path d="M-30,-40 V-4 M-16,-40 V-4 M18,-40 V-4 M32,-40 V-4" stroke="#7C4A28" strokeWidth={6} strokeLinecap="round" />
      <path d="M-30,-6 v6 M-16,-6 v6 M18,-6 v6 M32,-6 v6" stroke="#1D1410" strokeWidth={6} strokeLinecap="round" />
      <path d="M-44,-52 C-44,-72 -10,-78 18,-76 C40,-74 46,-56 38,-44 C20,-34 -34,-34 -44,-52 Z" fill="#A8683A" />
      <path d="M-40,-44 C-20,-34 20,-34 38,-44 C34,-38 20,-32 -4,-32 C-24,-32 -36,-38 -40,-44Z" fill="#D9B98A" />
      <path d="M-40,-66 Q0,-80 34,-70" stroke="#4B2A16" strokeWidth={3} fill="none" strokeLinecap="round" />
      {[[-30, -62], [-18, -68], [-6, -70], [6, -70], [18, -68], [-26, -52], [-12, -56], [2, -58], [14, -56], [26, -54]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r={2.4} fill="#F6EEDA" />)}
      <path d="M-44,-60 Q-52,-56 -48,-46 Q-40,-46 -40,-54 Z" fill="#F6EEDA" />
      <path d="M32,-62 L48,-92" stroke="#A8683A" strokeWidth={14} strokeLinecap="round" />
      <ellipse cx={56 + b} cy={-96} rx={15} ry={9} fill="#A8683A" transform={`rotate(-24 ${56 + b} -96)`} />
      <path d={`M${49 + b},-104 l-6,-8 l9,3 Z`} fill="#A8683A" />
      <circle cx={61 + b} cy={-99} r={2.4} fill="#000" /><circle cx={69 + b} cy={-92} r={2.6} fill="#1D1410" />
      <g transform={`translate(${b} 0)`} stroke="#E8D9B4" strokeWidth={3.2} strokeLinecap="round" fill="none">
        <path d="M50,-104 L40,-144 M46,-122 L56,-134 M41,-140 L31,-152 M41,-140 L48,-152" />
        <path d="M56,-102 L52,-134 M54,-118 L62,-128" opacity={0.7} />
      </g>
    </g>
  );
};

/** Monyet macaca Jepang (referensi Primate Info Net): bulu abu-cokelat, wajah dan pantat merah muda, ekor pendek. */
const Macaque: React.FC<{ x: number; y: number; s: number; t?: number }> = ({ x, y, s, t = 0 }) => {
  const b = Math.sin(t * 3.4) * 1.5;
  return (
    <g transform={`translate(${x} ${y + b}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={28} ry={4} fill="#000" opacity={0.3} />
      <path d="M-20,0 C-30,-24 -24,-48 0,-54 C24,-48 30,-24 20,0 Z" fill="#8E8878" />
      <path d="M-18,-6 q-6,6 -14,2" stroke="#8E8878" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-26} rx={11} ry={16} fill="#A39D8C" />
      <path d="M-18,-44 Q-34,-36 -30,-12 M18,-44 Q34,-34 30,-12" stroke="#8E8878" strokeWidth={7} fill="none" strokeLinecap="round" />
      <circle cx={-30} cy={-10} r={5} fill="#E58C84" /><circle cx={30} cy={-10} r={5} fill="#E58C84" />
      <circle cx={0} cy={-66} r={18} fill="#8E8878" />
      <path d="M-14,-78 Q0,-88 14,-78 Q0,-72 -14,-78Z" fill="#6F6A5D" />
      <ellipse cx={0} cy={-62} rx={12} ry={11} fill="#E58C84" />
      <circle cx={-4.5} cy={-66} r={2.2} fill="#000" /><circle cx={5} cy={-66} r={2.2} fill="#000" />
      <ellipse cx={0} cy={-60} rx={3} ry={2} fill="#B8625B" />
      <path d="M-4,-55 q4,3 8,0" stroke="#7A2230" strokeWidth={1.6} fill="none" />
      <circle cx={-19} cy={-66} r={5} fill="#E58C84" /><circle cx={19} cy={-66} r={5} fill="#E58C84" />
    </g>
  );
};

/** Hitodama: bola api hantu biru-hijau melayang. */
const Hitodama: React.FC<{ x: number; y: number; s: number; t: number; c?: string }> = ({ x, y, s, t, c = "#7FE0D2" }) => {
  const f = Math.sin(t * 5 + x) * 3;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 2 + x) * 6}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={22} ry={22} fill={c} opacity={0.22} filter="url(#ak-glow)" />
      <path d={`M0,-22 C${14 + f},-6 16,6 0,14 C-16,6 -14,-6 0,-22 Z`} fill={c} opacity={0.95} />
      <path d={`M0,-8 C6,-2 6,4 0,8 C-6,4 -6,-2 0,-8 Z`} fill="#F2FFFB" />
      <path d={`M0,14 Q${-10 - f},26 ${-16},40`} stroke={c} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

/** Yurei (referensi yurei-zu, Maruyama Okyo): kimono putih ala kain kafan, rambut hitam panjang kusut, ikat segitiga di dahi, lengan terulur tangan menggantung, tanpa badan bawah (memudar). */
const Yurei: React.FC<{ x: number; y: number; s: number; t: number; op?: number }> = ({ x, y, s, t, op = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 5}) scale(${s})`} opacity={op}>
    <defs>
      <linearGradient id="ak-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#EEF3F8" stopOpacity="1" />
        <stop offset="0.6" stopColor="#EEF3F8" stopOpacity="0.85" />
        <stop offset="1" stopColor="#EEF3F8" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d="M-38,-132 C-60,-104 -54,-40 -40,10 L-24,-60 Z M38,-132 C60,-104 54,-40 40,10 L24,-60 Z" fill="#0E1118" />
    <path d="M-28,-92 C-40,-60 -34,-10 -30,40 Q-12,60 0,70 Q12,60 30,40 C34,-10 40,-60 28,-92 Z" fill="url(#ak-fade)" />
    <path d="M-28,-82 L-62,-52 Q-70,-44 -64,-38 L-30,-60 Z M28,-82 L62,-52 Q70,-44 64,-38 L30,-60 Z" fill="#EEF3F8" opacity={0.95} />
    <path d="M-62,-40 q-4,10 -2,18 M-58,-38 q-2,10 0,16 M-54,-40 q2,8 4,14 M62,-40 q4,10 2,18 M58,-38 q2,10 0,16 M54,-40 q-2,8 -4,14" stroke="#EEF3F8" strokeWidth={3} strokeLinecap="round" fill="none" />
    <path d="M-12,-92 L0,-62 L12,-92" fill="none" stroke="#B8C6D6" strokeWidth={2.4} />
    <path d="M-4,-62 V20 M-18,-50 L-14,10 M18,-50 L14,10" stroke="#C9D6E4" strokeWidth={2} opacity={0.6} />
    <ellipse cx={0} cy={-112} rx={25} ry={30} fill="#F4F7FA" />
    <path d="M-27,-122 Q-20,-146 0,-146 Q20,-146 27,-122 Q12,-132 0,-128 Q-12,-132 -27,-122 Z" fill="#0E1118" />
    <path d="M-12,-134 L0,-120 L12,-134 Z" fill="#F4F7FA" stroke="#B8C6D6" strokeWidth={1.6} />
    <ellipse cx={-9} cy={-110} rx={4} ry={7} fill="#0E1118" /><ellipse cx={9} cy={-110} rx={4} ry={7} fill="#0E1118" />
    <path d="M-5,-92 q5,3 10,0" stroke="#0E1118" strokeWidth={2.2} fill="none" />
  </g>
);

/** Pendaki berhelm kuning (skala ±1,7 m = ±78 satuan). crouch = merangkak/membungkuk untuk bagian gua yang rendah. */
const Hiker: React.FC<{ x: number; y: number; s: number; crouch?: boolean; t?: number }> = ({ x, y, s, crouch, t = 0 }) => {
  const w = Math.sin(t * 4) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {crouch ? (
        <g>
          <path d={`M-30,0 L-14,-14 M-16,0 L2,-12`} stroke="#27384D" strokeWidth={9} strokeLinecap="round" />
          <path d="M-34,-12 C-30,-34 4,-38 14,-22 L10,-8 L-30,-6 Z" fill="#3B6EA8" stroke={INKD} strokeWidth={2} />
          <circle cx={22} cy={-26} r={11} fill="#E0AE86" stroke={INKD} strokeWidth={2} />
          <path d="M10,-30 Q22,-46 34,-30 Z" fill="#F2B544" stroke={INKD} strokeWidth={2} />
          <path d="M18,-10 L32,0" stroke="#3B6EA8" strokeWidth={7} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path d={`M-7,-36 L${-9 + w},0 M7,-36 L${9 - w},0`} stroke="#27384D" strokeWidth={10} strokeLinecap="round" />
          <path d={`M-12,2 h-6 M${12 - w},2 h6`} stroke={INKD} strokeWidth={5} strokeLinecap="round" />
          <rect x={-18} y={-62} width={11} height={28} rx={5} fill="#7A4A2B" stroke={INKD} strokeWidth={1.5} />
          <path d="M-14,-34 C-20,-66 20,-66 14,-34 Z" fill="#3B6EA8" stroke={INKD} strokeWidth={2} />
          <path d="M-13,-58 L-9,-44 L5,-44 M13,-58 L9,-46 L-1,-46" stroke="#3B6EA8" strokeWidth={7} strokeLinecap="round" fill="none" />
          <circle cx={-2} cy={-45} r={3.6} fill="#E0AE86" /><circle cx={2} cy={-45} r={3.6} fill="#E0AE86" />
          <circle cx={0} cy={-72} r={10} fill="#E0AE86" stroke={INKD} strokeWidth={2} />
          <path d="M-12,-74 Q0,-92 12,-74 Z" fill="#F2B544" stroke={INKD} strokeWidth={2} />
          <circle cx={4} cy={-72} r={1.6} fill={INKD} /><circle cx={-4} cy={-72} r={1.6} fill={INKD} />
        </g>
      )}
    </g>
  );
};

/** Lantai hutan Aokigahara (referensi foto NatGeo): batu lava gelap, lumut tebal hijau, akar menjalar di atas batu, sulur anggur liar. */
const Ground: React.FC<{ x: number; y: number; w: number; seed?: number }> = ({ x, y, w, seed = 0 }) => {
  const n = Math.max(3, Math.round(w / 70));
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: n }, (_, i) => {
        const cx = (i + 0.5) * (w / n);
        const r = 30 + ((i * 7 + seed * 5) % 5) * 6;
        const hgt = 16 + ((i * 3 + seed) % 4) * 6;
        return (
          <g key={i}>
            <path d={`M${cx - r},0 C${cx - r * 0.8},${-hgt} ${cx + r * 0.6},${-hgt - 4} ${cx + r},0 Z`} fill={ROCK} />
            <path d={`M${cx - r * 0.9},${-hgt * 0.3} C${cx - r * 0.6},${-hgt - 3} ${cx + r * 0.4},${-hgt - 6} ${cx + r * 0.9},${-hgt * 0.35} C${cx + r * 0.3},${-hgt * 0.6} ${cx - r * 0.4},${-hgt * 0.7} ${cx - r * 0.9},${-hgt * 0.3} Z`} fill={MOSS_L} opacity={0.9} />
            <path d={`M${cx - r * 0.2},${-hgt - 2} q${-r * 0.5},${hgt * 0.4} ${-r * 0.7},${hgt} M${cx + r * 0.1},${-hgt - 4} q${r * 0.3},${hgt * 0.5} ${r * 0.8},${hgt}`} stroke="#5A3F26" strokeWidth={4.5} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      <rect x={0} y={-2} width={w} height={14} fill={NIGHT} />
    </g>
  );
};

const Vines: React.FC<{ x: number; y: number; len: number; t: number; seed?: number }> = ({ x, y, len, t, seed = 0 }) => {
  const sw = Math.sin(t * 1.2 + seed) * 6;
  return (
    <g>
      <path d={`M${x},${y} q${14 + sw},${len * 0.4} ${-6 + sw},${len * 0.7} q${-10 + sw},${len * 0.2} ${4 + sw},${len * 0.3}`} stroke="#3C6A3A" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      {[0.25, 0.5, 0.75].map((u, i) => <ellipse key={i} cx={x + (i % 2 ? 10 : -8) + sw * u} cy={y + len * u} rx={6} ry={4} fill="#5E9B5E" transform={`rotate(${i % 2 ? 30 : -30} ${x + sw * u} ${y + len * u})`} />)}
    </g>
  );
};

const Lantern: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => {
  const f = 0.85 + Math.sin(t * 9) * 0.08;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={46 * f} fill={LANT} opacity={0.25} filter="url(#ak-glow)" />
      <path d="M-8,-18 H8 M0,-18 V-26" stroke={INKD} strokeWidth={3} />
      <rect x={-12} y={-14} width={24} height={30} rx={8} fill={LANT} stroke={INKD} strokeWidth={3} />
      <rect x={-6} y={-8} width={12} height={18} rx={5} fill={LANT_L} />
    </g>
  );
};

const Fog: React.FC<{ y: number; t: number; o?: number }> = ({ y, t, o = 0.18 }) => (
  <g opacity={o}>
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={((t * (8 + i * 4) + i * 200) % 760) - 120} cy={y + i * 18} rx={150} ry={22} fill={FOG} />
    ))}
  </g>
);

const Stars: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[[40, 150], [110, 210], [190, 140], [300, 190], [380, 130], [470, 200], [510, 150], [250, 240]].map(([sx, sy], i) => (
      <circle key={i} cx={sx} cy={sy} r={1.6 + (i % 3) * 0.5} fill={BONE} opacity={0.35 + 0.35 * Math.sin(t * 2 + i)} />
    ))}
  </g>
);

/* ---------- adegan ---------- */

const Hook: React.FC<Ctx> = (ctx) => {
  const { t } = ctx;
  const cu = cueOf(ctx);
  const pill = ease((t - cu("Hutan Aokigahara", 0.3)) / 0.5);
  const drop = ease((t - cu("Aku Piko", 2.3)) / 0.7);
  const chip = pop(t, cu("kaki Gunung Fuji", 1.2));
  return (
    <M>
      <Stars t={t} />
      <Title t={t} at={cu("Mitos, atau", 3)} y={176} size={50} rot={-4}>MITOS</Title>
      <Title t={t} at={cu("atau sebagian", 3.6)} y={236} size={30} fill={FOG}>atau</Title>
      <Title t={t} at={cu("fakta", 3.3)} y={330} size={100} fill={LANT} stroke={INKD} rot={3} sw={16}>FAKTA?</Title>
      <circle cx={430} cy={520} r={34} fill={LANT_L} opacity={0.9} />
      <Fuji x={270} y={672} s={1.25} />
      <g opacity={pill} transform={`translate(0 ${(1 - pill) * 40})`}>
        <rect x={40} y={352} width={460} height={76} rx={38} fill={MOSS} stroke={BONE} strokeWidth={6} />
        <Tx x={270} y={405} size={34} fill="#FFFFFF">HUTAN AOKIGAHARA</Tx>
      </g>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
        <Conifer key={i} x={20 + i * 46} y={655 + (i % 3) * 10} s={0.52 + (i % 4) * 0.1} c={i % 2 ? MOSS : "#1F5236"} sway={Math.sin(t * 1.2 + i) * 1.4} />
      ))}
      <rect x={0} y={652} width={540} height={160} fill={NIGHT} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Conifer key={i} x={30 + i * 62} y={760 + (i % 2) * 12} s={0.95 + (i % 3) * 0.15} c={i % 2 ? "#1B4A31" : "#14392A"} sway={Math.sin(t * 1.4 + i * 2) * 1.6} />
      ))}
      <Ground x={0} y={806} w={540} seed={1} />
      <Fog y={690} t={t} o={0.22} />
      {[[24, 88, 150], [498, 88, 190], [150, 88, 90], [392, 88, 110]].map(([vx, vy, vl], i) => <Vines key={i} x={vx} y={vy} len={vl} t={t} seed={i} />)}
      <g opacity={chip} transform={`translate(0 ${(1 - chip) * 10})`}>
        <rect x={110} y={590} width={320} height={40} rx={20} fill={BONE} stroke={INKD} strokeWidth={4} />
        <Tx x={270} y={617} size={19} fill={INKD}>±35 km² di kaki Gunung Fuji</Tx>
      </g>
      <g opacity={drop} transform={`translate(0 ${(1 - drop) * -120})`}>
        <PikoM id="p-akhook" x={330} y={740} s={0.2} t={t} happyAt={99} wave />
        <Lantern x={300} y={766} s={0.7} t={t} />
      </g>
    </M>
  );
};

const Kompas: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tL = cu("batu lava", 2.6), tH = cu("setinggi dada", 4.6), tA = cu("seribu sembilan ratus", 6.6);
  const wob = seg(t, tL, tL + 0.4);
  const needleL = wob * (Math.sin(t * 3.1) * 48 + Math.sin(t * 7.3) * 18 + 55);
  const needleR = seg(t, tH, tH + 0.5) * (Math.sin(t * 5) * 1.6);
  return (
    <M>
      <Head t={t} y={122} a="Kompas di Aokigahara" b="SELALU ERROR?" sb={46} />
      {/* kiri: kompas di batu lava */}
      <g>
        <path d="M18,600 Q70,560 130,572 Q190,580 250,566 V640 H18 Z" fill={ROCK} stroke={ROCK_L} strokeWidth={3} />
        {[[50, 600], [110, 612], [170, 598], [220, 612], [80, 628]].map(([bx, by], i) => <circle key={i} cx={bx} cy={by} r={3 + (i % 2)} fill={ROCK_L} />)}
        <Compass x={134} y={514} r={50} ang={needleL} />
        <g opacity={seg(t, tL, tL + 0.4)}>
          <rect x={26} y={656} width={214} height={36} rx={18} fill={BLOOD} stroke={INKD} strokeWidth={4} />
          <Tx x={133} y={680} size={15} fill="#FFFFFF">di batu lava: melenceng</Tx>
        </g>
      </g>
      {/* kanan: dipegang setinggi dada */}
      <g>
        <Hiker x={392} y={640} s={2.1} t={t} />
        <Compass x={392} y={640 - 45 * 2.1} r={26} ang={needleR} />
        <g opacity={seg(t, tH, tH + 0.4)}>
          <rect x={290} y={656} width={224} height={36} rx={18} fill={TEAL} stroke={INKD} strokeWidth={4} />
          <Tx x={402} y={681} size={17} fill="#FFFFFF">setinggi dada: normal</Tx>
        </g>
      </g>
      <Chip x={24} y={716} w={384} h={34} size={14} k={pop(t, tA)} fill={BONE}>tentara Jepang latihan navigasi sejak 1956</Chip>
      <Stamp v={labels[1]} t={t} x={40} y={768} at={V} />
      <PikoM id="p-akkom" x={420} y={716} s={0.18} t={t} happyAt={V} />
    </M>
  );
};

const Umur: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const t864 = cu("delapan ratus enam puluh empat", 2.6), tN = cu("seribu seratus enam puluh", 4.6), tR = cu("bukan ribuan", 6.4);
  const prog = seg(t, t864, t864 + 3.2);
  const n = Math.round(1162 * seg(t, tN, tN + 1.2));
  const cards: [string, string][] = [["864", "lava Fuji"], ["+100", "batu dingin"], ["+300", "lumut"], ["+700", "pohon kecil"], ["2026", "hutan lebat"]];
  return (
    <M>
      <Head t={t} y={122} a="Hutan Aokigahara" b="UMURNYA RIBUAN TAHUN?" sb={33} />
      <Fuji x={270} y={384} s={0.75} body="#3A2236" />
      <g opacity={seg(t, t864 - 0.4, t864 + 0.4)}>
        <path d="M270,252 C255,272 246,320 214,384 H326 C294,320 285,272 270,252 Z" fill={BLOOD} opacity={0.85} />
        <path d="M270,252 C264,280 260,330 244,384 H296 C280,330 276,280 270,252 Z" fill={LANT} opacity={0.9} />
      </g>
      {/* satu panel lanskap: lava panas -> batu dingin -> lumut -> bibit -> hutan lebat */}
      <g opacity={seg(t, t864 - 0.2, t864 + 0.5)}>
        <rect x={18} y={400} width={504} height={176} rx={18} fill="#16262A" stroke={BONE} strokeWidth={3} />
        <clipPath id="ak-pan"><rect x={18} y={400} width={504} height={176} rx={18} /></clipPath>
        <g clipPath="url(#ak-pan)">
          <rect x={18} y={400} width={504} height={176} fill="#1B2F33" />
          <rect x={18} y={520} width={504} height={56} fill={ROCK} />
          <path d="M18,520 Q80,508 150,518 T290,516 T430,518 T522,514 V528 H18 Z" fill={ROCK_L} opacity={0.6} />
          {/* lava panas memudar */}
          <g opacity={1 - seg(prog, 0.05, 0.3)}>
            <rect x={18} y={500} width={504} height={76} fill={BLOOD} />
            <path d={`M18,516 q40,-14 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t24,0`} stroke={LANT} strokeWidth={7} fill="none" />
          </g>
          {/* lumut */}
          <g opacity={seg(prog, 0.3, 0.5)}>
            {Array.from({ length: 16 }, (_, j) => <ellipse key={j} cx={40 + j * 30} cy={520 + (j % 3)} rx={13} ry={6} fill={MOSS_L} />)}
          </g>
          {/* bibit lalu pohon */}
          {Array.from({ length: 13 }, (_, j) => {
            const k = seg(prog, 0.5 + (j % 5) * 0.04, 0.95);
            const sc = 0.12 + 0.55 * k + (j % 3) * 0.06 * k;
            return <Conifer key={j} x={34 + j * 38} y={522 + (j % 2) * 4} s={sc} c={j % 2 ? MOSS : "#1F5236"} sway={Math.sin(t * 1.4 + j) * 1.2} />;
          })}
        </g>
        <path d="M18,400 H522" stroke="none" />
        <Tx x={34} y={426} size={14} fill={FOG} weight={800} anchor="start">tahun</Tx>
        <Tx x={84} y={428} size={22} fill={LANT} anchor="start">{String(864 + Math.round(1162 * prog))}</Tx>
        <Tx x={506} y={426} size={14} fill={BONE} weight={800} anchor="end">{prog < 0.3 ? "lava panas" : prog < 0.5 ? "batu dingin" : prog < 0.78 ? "lumut dan bibit" : "hutan lebat"}</Tx>
      </g>
      <path d={`M30,604 H${30 + 480 * prog}`} stroke={LANT} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${30 + 480 * prog},604 l-12,-10 M${30 + 480 * prog},604 l-12,10`} stroke={LANT} strokeWidth={6} strokeLinecap="round" opacity={prog > 0.02 ? 1 : 0} />
      <g opacity={seg(t, tN, tN + 0.3)}>
        <rect x={110} y={630} width={320} height={80} rx={22} fill={BONE} stroke={INKD} strokeWidth={4} />
        <Tx x={270} y={684} size={40} fill={INKD}>{`±${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} tahun`}</Tx>
        <Tx x={270} y={652} size={14} fill={INKD} weight={800}>umur hutan sampai sekarang</Tx>
      </g>
      <g opacity={seg(t, tR, tR + 0.4)}>
        <rect x={150} y={722} width={240} height={30} rx={15} fill="none" stroke={FOG} strokeWidth={2.5} strokeDasharray="6 5" />
        <Tx x={270} y={743} size={15} fill={FOG}>bukan ribuan tahun</Tx>
        <path d="M156,737 H384" stroke={BLOOD} strokeWidth={3} />
      </g>
      <Stamp v={labels[1]} t={t} x={40} y={772} at={V} />
      <PikoM id="p-akumur" x={430} y={730} s={0.16} t={t} happyAt={V} />
    </M>
  );
};

const Sunyi: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tB = cu("beruang", 2.4), tD = cu("rusa", 3.4), tM = cu("monyet", 4.2), tR = cu("berpori", 5.8);
  const wave = (t * 0.8) % 1;
  return (
    <M>
      <Head t={t} y={122} a="Hutan Aokigahara sunyi" b="KARENA TANPA HEWAN?" sb={34} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Conifer key={i} x={30 + i * 100} y={470} s={1.1 + (i % 3) * 0.2} c={i % 2 ? "#1B4A31" : "#14392A"} sway={Math.sin(t * 1.3 + i) * 1.2} />)}
      <Ground x={0} y={474} w={540} seed={3} />
      <g opacity={clamp01(pop(t, tD) * 1.5)} transform={`translate(0 ${(1 - pop(t, tD)) * 20})`}><Deer x={140} y={466} s={1.1} t={t} /></g>
      <g opacity={clamp01(pop(t, tB) * 1.5)} transform={`translate(0 ${(1 - pop(t, tB)) * 20})`}><Bear x={300} y={466} s={1.2} t={t} /></g>
      <g opacity={clamp01(pop(t, tM) * 1.5)} transform={`translate(0 ${(1 - pop(t, tM)) * 20})`}><Macaque x={450} y={466} s={1.3} t={t} /></g>
      {[[140, "rusa", tD], [300, "beruang hitam", tB], [450, "monyet", tM]].map(([x, l, at], i) => (
        <g key={i} opacity={seg(t, (at as number) + 0.3, (at as number) + 0.7)}>
          <Tx x={x as number} y={496} size={17} fill={LANT}>{l as string}</Tx>
        </g>
      ))}
      {/* batu lava berpori */}
      <rect x={20} y={540} width={500} height={150} rx={20} fill={ROCK} stroke={ROCK_L} strokeWidth={4} />
      {Array.from({ length: 22 }, (_, i) => <ellipse key={i} cx={60 + (i % 11) * 42} cy={580 + Math.floor(i / 11) * 70 + (i % 3) * 6} rx={10 + (i % 3) * 3} ry={8 + (i % 2) * 3} fill="#0E0E12" />)}
      <g opacity={seg(t, tR - 0.3, tR + 0.4)}>
        {[0, 1, 2].map((i) => {
          const u = (wave + i * 0.18) % 1;
          return <path key={i} d={`M${20 + u * 120},${560 + i * 40} q10,-14 0,-28 q-10,14 0,28`} stroke={LANT_L} strokeWidth={4} fill="none" opacity={1 - u} />;
        })}
        <path d="M40,610 H210" stroke={LANT_L} strokeWidth={3} strokeDasharray="4 8" />
        <Tx x={270} y={716} size={20} fill={BONE}>batu lava berpori menyerap suara</Tx>
      </g>
      <Stamp v={labels[1]} t={t} x={40} y={745} at={V} />
      <PikoM id="p-aksun" x={420} y={716} s={0.18} t={t} happyAt={V} />
    </M>
  );
};

const Angker: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tY = cu("yurei", 2.4), tN = cu("novel", 5.2), tF = cu("seram", 6.8);
  const y = seg(t, tY - 0.3, tY + 0.5);
  const nv = pop(t, tN);
  return (
    <M>
      <Head t={t} y={122} a="Hutan ini angker" b="SEJAK ZAMAN DULU?" sb={44} />
      <Stars t={t} />
      <g opacity={y}>
        <circle cx={150} cy={340} r={110} fill="#6E8DB8" opacity={0.18} />
        <Yurei x={150} y={440} s={1.25} t={t} />
        <Hitodama x={46} y={330} s={0.8} t={t} />
        <Hitodama x={252} y={372} s={0.65} t={t} c="#9FE8B4" />
        <rect x={24} y={510} width={252} height={34} rx={17} fill={BONE} stroke={INKD} strokeWidth={4} />
        <Tx x={150} y={532} size={14} fill={INKD}>cerita hantu yurei: sudah lama</Tx>
      </g>
      <g opacity={seg(t, tN - 0.4, tN)}>
        <path d="M262,380 H300 M290,368 L304,380 L290,392" stroke={LANT} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g opacity={clamp01(nv * 1.5)} transform={`translate(400 400) scale(${nv}) translate(-400 -400)`}>
        <rect x={340} y={318} width={120} height={168} rx={8} fill="#7A2B2B" stroke={INKD} strokeWidth={4} />
        <rect x={340} y={318} width={16} height={168} rx={4} fill="#5A1E1E" />
        <rect x={366} y={344} width={80} height={60} rx={6} fill={BONE} />
        <Tx x={406} y={368} size={13} fill={INKD}>NOVEL</Tx>
        <Tx x={406} y={388} size={13} fill={INKD}>FIKSI</Tx>
        <Tx x={406} y={440} size={34} fill={LANT_L}>1960</Tx>
        <path d="M366,456 H446" stroke={LANT_L} strokeWidth={3} />
      </g>
      <g opacity={seg(t, tF, tF + 0.5)}>
        <rect x={290} y={512} width={236} height={50} rx={25} fill={LANT} stroke={INKD} strokeWidth={4} />
        <Tx x={408} y={544} size={18} fill={INKD}>makin terkenal seram</Tx>
      </g>
      <g opacity={seg(t, tF + 0.4, tF + 1.0)}>
        {[0, 1, 2].map((i) => <Conifer key={i} x={300 + i * 66} y={680} s={0.9} c="#14392A" />)}
        <Fog y={650} t={t} o={0.25} />
      </g>
      <Stamp v={labels[1]} t={t} x={40} y={730} at={V} />
      <PikoM id="p-akang" x={420} y={716} s={0.18} t={t} happyAt={V} />
    </M>
  );
};

const Ubasute: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tU = cu("ubasute", 2.4), tK = cu("Kodansha", 4.8), tI = cu("India", 6.6);
  const arc = seg(t, tI - 0.4, tI + 1.6);
  const ax = 100 + (440 - 100) * arc;
  const ay = 500 - Math.sin(arc * Math.PI) * 110;
  return (
    <M>
      <Head t={t} y={122} a="Orang tua dibuang ke hutan" b="TRADISI ZAMAN DULU?" sb={36} />
      <g opacity={seg(t, tU - 0.2, tU + 0.5)}>
        <rect x={70} y={210} width={400} height={110} rx={14} fill={BONE} stroke={INKD} strokeWidth={4} />
        <rect x={56} y={202} width={20} height={126} rx={10} fill="#C7B68E" stroke={INKD} strokeWidth={3} />
        <rect x={464} y={202} width={20} height={126} rx={10} fill="#C7B68E" stroke={INKD} strokeWidth={3} />
        <Tx x={270} y={254} size={26} fill={INKD}>legenda "ubasute"</Tx>
        <Tx x={270} y={290} size={16} fill="#5A4A2E" weight={800}>cerita rakyat, bukan catatan sejarah</Tx>
      </g>
      <g opacity={seg(t, tK - 0.2, tK + 0.5)}>
        <rect x={40} y={350} width={460} height={110} rx={18} fill="#3A2C1C" stroke={BONE} strokeWidth={3} />
        <Tx x={270} y={384} size={17} fill={LANT}>Ensiklopedia Kodansha:</Tx>
        <Tx x={270} y={414} size={20} fill={BONE}>"tidak pernah jadi kebiasaan umum"</Tx>
        <circle cx={460} cy={440} r={16} fill="none" stroke={LANT} strokeWidth={4} /><path d="M472,452 L486,466" stroke={LANT} strokeWidth={5} strokeLinecap="round" />
      </g>
      <g opacity={seg(t, tI - 0.5, tI)}>
        <path d="M100,560 Q270,440 440,560" stroke={FOG} strokeWidth={3} fill="none" strokeDasharray="8 8" />
        <circle cx={100} cy={560} r={10} fill={YEL} stroke={INKD} strokeWidth={3} /><Tx x={100} y={592} size={18} fill={YEL}>India</Tx>
        <circle cx={440} cy={560} r={10} fill={BLOOD} stroke={INKD} strokeWidth={3} /><Tx x={440} y={592} size={18} fill={BLOOD}>Jepang</Tx>
        <g transform={`translate(${ax} ${ay + 60})`}>
          <rect x={-14} y={-10} width={28} height={20} rx={4} fill={BONE} stroke={INKD} strokeWidth={3} />
          <rect x={-18} y={-12} width={6} height={24} rx={3} fill="#C7B68E" stroke={INKD} strokeWidth={2} /><rect x={12} y={-12} width={6} height={24} rx={3} fill="#C7B68E" stroke={INKD} strokeWidth={2} />
        </g>
        <rect x={30} y={622} width={480} height={34} rx={17} fill={YEL} stroke={INKD} strokeWidth={4} />
        <Tx x={270} y={645} size={15} fill={INKD}>ceritanya ditelusuri ke mitologi Buddha dari India</Tx>
      </g>
      <Stamp v={labels[1]} t={t} x={40} y={700} at={V} />
      <PikoM id="p-akubs" x={420} y={716} s={0.18} t={t} happyAt={V} />
    </M>
  );
};

const Gua: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 8.6);
  const tC = cu("Gua Es", 3.2), tF = cu("nggak mencair", 6.0);
  const cv = seg(t, tC - 0.6, tC + 0.6);
  const sp = (t * 3) % 6;
  return (
    <M>
      <Head t={t} y={122} a="Di kawasan hutan ini" b="ADA GUA ES SETAHUN?" sb={40} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Conifer key={i} x={30 + i * 100} y={330} s={0.9 + (i % 3) * 0.2} c={i % 2 ? "#1B4A31" : "#14392A"} />)}
      <rect x={0} y={328} width={540} height={20} fill="#2B2A30" />
      <rect x={0} y={348} width={540} height={460} fill="#1E1D24" />
      {[[40, 400], [120, 560], [400, 430], [470, 600], [320, 700], [60, 700]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx={26} ry={12} fill="#2B2A32" />)}
      {/* gua es: lorong lava, bagian tinggi (tiang es ±3 m) lalu bagian rendah (langit-langit ±90 cm); 1 m ≈ 46 satuan */}
      <g opacity={cv}>
        <path d="M138,348 H164 L196,580 H108 Z" fill={LANT_L} opacity={0.16} />
        <path d="M24,580 L24,462 Q70,434 130,444 T250,440 L304,472 L332,542 L400,548 T516,542 L516,580 Z" fill="#0A1630" stroke={ICE} strokeWidth={3} strokeLinejoin="round" />
        <path d="M24,580 L24,462 Q70,434 130,444 T250,440 L304,472 L332,542 L400,548 T516,542 L516,580 Z" fill="#3C7BFF" opacity={0.16} />
        {[[70, 46, 22], [132, 62, 28], [196, 52, 22], [276, 34, 18]].map(([sx, h, w], i) => (
          <path key={"c" + i} d={`M${sx - w / 2},${446 + (i % 2) * 2} L${sx},${446 + h} L${sx + w / 2},${446 + (i % 2) * 2} Z`} fill={ICE} stroke="#FFFFFF" strokeWidth={1.6} />
        ))}
        {[[96, 70, 24], [228, 76, 26]].map(([sx, h, w], i) => (
          <path key={"s" + i} d={`M${sx - w / 2},580 L${sx - 3},${580 - h} L${sx + 3},${580 - h} L${sx + w / 2},580 Z`} fill="#A8DBF5" stroke="#FFFFFF" strokeWidth={1.6} />
        ))}
        <path d="M166,456 L162,580 H182 L178,456 Z" fill="#CDEBFB" stroke="#FFFFFF" strokeWidth={2} />
        <path d="M168,470 V570" stroke="#FFFFFF" strokeWidth={2} opacity={0.6} />
        {[[352, 548, 12], [392, 549, 14], [450, 546, 12]].map(([sx, sy, h], i) => <path key={"m" + i} d={`M${sx - 5},${sy} L${sx},${sy + h} L${sx + 5},${sy} Z`} fill={ICE} />)}
        {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={60 + i * 56} cy={470 + ((i * 37) % 100)} r={1.6 + ((i + Math.floor(sp)) % 3) * 0.6} fill="#FFFFFF" opacity={0.35 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}
        <Hiker x={56} y={580} s={1} t={t} />
        <Hiker x={430} y={580} s={1} crouch />
        {/* penanda ukuran */}
        <path d="M292,446 V580 M286,446 h12 M286,580 h12" stroke={YEL} strokeWidth={2.5} fill="none" />
        <Tx x={298} y={512} size={13} fill={YEL} anchor="start">±3 m</Tx>
        <path d="M486,548 V580 M480,548 h12 M480,580 h12" stroke={YEL} strokeWidth={2.5} fill="none" />
        <Tx x={500} y={534} size={12} fill={YEL} anchor="end">±90 cm</Tx>
      </g>
      <g opacity={seg(t, tC + 0.6, tC + 1.1)}>
        <Chip x={60} y={604} w={420} h={32} size={15} k={1} fill={ICE}>lorong lava: dingin 0-3°C, tiang es sampai 3 m</Chip>
      </g>
      <g opacity={seg(t, tC, tC + 0.4)}>
        <rect x={110} y={360} width={320} height={44} rx={22} fill={BONE} stroke={INKD} strokeWidth={4} />
        <Tx x={270} y={390} size={22} fill={INKD}>Gua Es Narusawa</Tx>
      </g>
      {/* kalender 12 bulan: es tidak mencair */}
      <g opacity={seg(t, tF - 0.2, tF + 0.3)}>
        {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map((m, i) => (
          <g key={i} opacity={seg(t, tF + i * 0.08, tF + i * 0.08 + 0.2)}>
            <rect x={36 + i * 38} y={694} width={32} height={32} rx={8} fill={ICE} stroke={INKD} strokeWidth={3} />
            <Tx x={52 + i * 38} y={716} size={16} fill={INKD}>{m}</Tx>
          </g>
        ))}
      </g>
      <Stamp v={labels[1]} t={t} x={40} y={745} at={V} />
      <PikoM id="p-akgua" x={430} y={725} s={0.15} t={t} happyAt={V} />
      <Lantern x={420} y={790} s={0.5} t={t} />
    </M>
  );
};

const Tutup: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const tq = cu("Daerah mana", 3.2);
  const cues = [cu("tiga mitos", 1.0), cu("dua sebagian", 1.5), cu("satu fakta", 2.0)];
  const items: [string, number, string, string, number][] = [["MITOS", 3, BLOOD, "#FFFFFF", 110], ["SEBAGIAN", 2, YEL, INKD, 270], ["FAKTA", 1, TEAL, "#FFFFFF", 430]];
  return (
    <M>
      <Stars t={t} />
      <Title t={t} y={150} size={44} fill={BONE}>{(labels[0] ?? "SKOR AOKIGAHARA").toUpperCase()}</Title>
      {items.map(([l, n, c, tc, cx], i) => {
        const k = pop(t, cues[i]);
        return (
          <g key={l} opacity={clamp01(k * 1.5)} transform={`translate(${cx} 290) scale(${k})`}>
            <circle r={76} fill={BONE} filter="url(#ak-sh)" />
            <circle r={64} fill={c} />
            <Tx x={0} y={24} size={72} fill={tc}>{String(n)}</Tx>
            <Tx x={0} y={102} size={22} fill={BONE}>{l}</Tx>
          </g>
        );
      })}
      <g opacity={seg(t, tq, tq + 0.6)} transform={`translate(0 ${(1 - seg(t, tq, tq + 0.6)) * 30})`}>
        <rect x={50} y={470} width={440} height={80} rx={40} fill={BONE} />
        <Tx x={270} y={522} size={28} fill={INKD}>{labels[1] ?? "Daerah mana berikutnya?"}</Tx>
      </g>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Conifer key={i} x={20 + i * 62} y={800} s={1 + (i % 3) * 0.2} c={i % 2 ? "#1B4A31" : "#14392A"} sway={Math.sin(t * 1.4 + i) * 1.4} />)}
      <PikoM id="p-aktutup" x={200} y={590} s={0.3} t={t} happyAt={0} wave />
      <Lantern x={186} y={716} s={0.9} t={t} />
    </M>
  );
};

export const AOKIGAHARA_STAGES: Record<AokigaharaStageName, React.FC<Ctx>> = {
  akHook: Hook, akKompas: Kompas, akUmur: Umur, akSunyi: Sunyi, akAngker: Angker, akUbasute: Ubasute, akGua: Gua, akTutup: Tutup,
};
