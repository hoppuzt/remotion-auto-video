import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BaikalStageName } from "./types";
import { clamp01, ease, seg, pop, Piko, Ctx } from "./IslandiaStages";

/**
 * Episode Danau Baikal, gaya "es dan kedalaman": latar tiap scene adalah klip 3D buatan sendiri
 * (Blender Cycles dan three.js, tanpa teks), overlay vektor (judul, chip, hitungan angka, stempel)
 * muncul mengikuti kata yang diucapkan. Klip tidak di-loop: diputar sekali, lalu ditahan di frame terakhir.
 * Sumber fakta: USGS (kedalaman), WorldAtlas dan Live Science (luas, 20% air tawar), Wikipedia Baikal seal,
 * Yale e360 dan Popular Science (kejernihan, pencemaran, retakan benua).
 */

export const BAIKAL_LT: Record<BaikalStageName, number[]> = {
  biHook: [0.8, 3.2],
  biDalam: [0.2, 8.6],
  biLuas: [0.2, 8.6],
  biAir: [0.2, 8.6],
  biNerpa: [0.2, 8.6],
  biJernih: [0.2, 8.6],
  biSamudra: [0.2, 8.6],
  biTutup: [0.8, 5.0],
};

export const BAIKAL_DESIGN: Record<BaikalStageName, number> = {
  biHook: 8, biDalam: 12, biLuas: 12, biAir: 12, biNerpa: 12, biJernih: 12, biSamudra: 13, biTutup: 8,
};

const ICE = "#E8F7FC";
const INK = "#0B2A3F";
const CYAN = "#35D0E8";
const ORG = "#FF8A3D";
const CORAL = "#E85D75";
const YEL = "#F5C04A";
const TEAL = "#12A6A0";
const DEEP = "#0F5F86";

/* ---------- latar klip (tanpa loop) ---------- */

type Back = { clip: string; dur: number; from?: number; tint?: string };

// dur = panjang klip (detik, sudah diperlambat ke panjang scene); setelah itu frame terakhir ditahan
const BACK: Record<BaikalStageName, Back> = {
  biHook: { clip: "hook", dur: 8 },
  biDalam: { clip: "dalam", dur: 12 },
  biLuas: { clip: "luas", dur: 11 },
  biAir: { clip: "air", dur: 12 },
  biNerpa: { clip: "nerpa", dur: 14 },
  biJernih: { clip: "jernih", dur: 11 },
  biSamudra: { clip: "samudra", dur: 11 },
  biTutup: { clip: "hook", dur: 8, from: 90, tint: "rgba(11,42,63,0.5)" },
};

const FPS = 30;

export const BaikalBackdrop: React.FC<{ stage: string; durationInFrames?: number }> = ({ stage, durationInFrames = 300 }) => {
  const b = BACK[stage as BaikalStageName];
  const f = useCurrentFrame();
  if (!b) return null;
  const from = b.from ?? 0;
  const play = Math.max(1, Math.floor(b.dur * FPS) - from - 8);
  const zoom = 1 + 0.06 * Math.min(1, f / Math.max(1, durationInFrames));
  const vid: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden", background: INK }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 55%" }}>
        <Sequence durationInFrames={play}>
          <OffthreadVideo src={staticFile(`bkclips/${b.clip}.mp4`)} startFrom={from} muted style={vid} />
        </Sequence>
        <Sequence from={play}>
          <Img src={staticFile(`bkclips/${b.clip}_last.jpg`)} style={vid} />
        </Sequence>
      </div>
      {b.tint ? <div style={{ position: "absolute", inset: 0, background: b.tint }} /> : null}
      <div style={{ position: "absolute", left: 76, top: 98, width: 420, height: 58, borderRadius: 29, background: "rgba(232,247,252,0.9)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 520, background: "linear-gradient(rgba(5,26,40,0.62), rgba(5,26,40,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 1520, width: 1080, height: 400, background: "linear-gradient(rgba(5,26,40,0), rgba(5,26,40,0.5))" }} />
    </div>
  );
};

/* ---------- transisi masuk tiap scene (di atas semuanya) ---------- */

const TRANS_FRAMES = 18;

export const BaikalFront: React.FC<{ stage: string }> = ({ stage }) => {
  const f = useCurrentFrame();
  if (f >= TRANS_FRAMES) return null;
  const u = ease(f / TRANS_FRAMES);
  const box: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" };
  switch (stage as BaikalStageName) {
    case "biHook":
      return <div style={{ ...box, background: INK, opacity: 1 - ease(f / 12) }} />;
    case "biDalam":
      // tirai air turun dari atas, menyingkap ke bawah
      return <div style={{ ...box, background: "#1D7FA8", clipPath: `polygon(0 ${u * 100}%, 100% ${u * 100}%, 100% 100%, 0 100%)` }} />;
    case "biLuas": {
      const r = u * 1400;
      return <div style={{ ...box, background: `radial-gradient(circle at 50% 55%, transparent ${r}px, ${ICE} ${r + 3}px)` }} />;
    }
    case "biAir":
      // riak air: pita biru bergeser ke kanan satu per satu
      return (
        <div style={box}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const w = 1 - clamp01((f - i * 1.6) / (TRANS_FRAMES - 8));
            return <div key={i} style={{ position: "absolute", left: 1080 * (1 - ease(w)), top: i * 320, width: 1080, height: 320, background: i % 2 ? "#2A9FC8" : "#35D0E8" }} />;
          })}
        </div>
      );
    case "biNerpa":
      // es membeku dari kanan, tepi miring
      return <div style={{ ...box, background: ICE, clipPath: `polygon(${100 - u * 220 + 60}% 0, 100% 0, 100% 100%, ${100 - u * 220}% 100%)` }} />;
    case "biJernih": {
      // gelembung naik menutup lalu hilang
      return (
        <div style={{ ...box, background: `rgba(53,208,232,${0.9 * (1 - u)})` }}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} style={{ position: "absolute", left: 80 + i * 130, top: 1920 - u * (2300 + i * 40) + (i % 3) * 120, width: 70 + (i % 4) * 30, height: 70 + (i % 4) * 30, borderRadius: "50%", border: "6px solid rgba(255,255,255,0.85)", background: "rgba(255,255,255,0.22)" }} />
          ))}
        </div>
      );
    }
    case "biSamudra": {
      // retakan: dua panel terbelah dari tengah ke kiri dan kanan
      return (
        <div style={box}>
          <div style={{ position: "absolute", left: -540 * u, top: 0, width: 540, height: 1920, background: INK }} />
          <div style={{ position: "absolute", left: 540 + 540 * u, top: 0, width: 540, height: 1920, background: INK }} />
          <div style={{ position: "absolute", left: 540 - 8 - 520 * u, top: 0, width: 16 + 1040 * u, height: 1920, background: ORG, opacity: 1 - u }} />
        </div>
      );
    }
    case "biTutup": {
      const r = u * 1400;
      return <div style={{ ...box, background: `radial-gradient(circle at 50% 50%, transparent ${r}px, ${INK} ${r + 3}px)` }} />;
    }
    default:
      return null;
  }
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
      <filter id="bk-sh" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#041826" floodOpacity="0.45" />
      </filter>
    </defs>
    {children}
  </g>
);

const Head: React.FC<{ t: number; at?: number; y?: number; a: string; b: string; cb?: string; ca?: string; sb?: number }> = ({
  t, at = 0.2, y = 114, a, b, cb = YEL, ca = ICE, sb = 50,
}) => {
  const k = pop(t, at);
  return (
    <g opacity={clamp01(k * 1.5)} transform={`translate(270 ${y}) scale(${k}) translate(-270 ${-y})`}>
      <Tx x={270} y={y} size={34} fill={ca} stroke={INK} sw={9}>{a}</Tx>
      <Tx x={270} y={y + 58} size={sb} fill={cb} stroke={INK} sw={11}>{b}</Tx>
    </g>
  );
};

const Big: React.FC<{ t: number; at: number; y: number; size: number; fill?: string; rot?: number; sw?: number; children: React.ReactNode }> = ({ t, at, y, size, fill = ICE, rot = 0, sw = 11, children }) => {
  const k = pop(t, at);
  return (
    <g opacity={clamp01(k * 1.5)} transform={`translate(270 ${y}) scale(${k}) translate(-270 ${-y})`}>
      <Tx x={270} y={y} size={size} fill={fill} stroke={INK} sw={sw} rot={rot}>{children}</Tx>
    </g>
  );
};

const VERDICT: Record<string, { c: string; t: string; w: number; size: number }> = {
  MITOS: { c: CORAL, t: "#FFFFFF", w: 200, size: 30 },
  FAKTA: { c: TEAL, t: "#FFFFFF", w: 200, size: 30 },
  "SEBAGIAN BENAR": { c: YEL, t: INK, w: 250, size: 23 },
};

const Stamp: React.FC<{ v?: string; t: number; at: number }> = ({ v, t, at }) => {
  const st = v ? VERDICT[v] : undefined;
  if (!st || t < at) return null;
  const u = clamp01((t - at) / 0.35);
  const sc = 1 + (1 - ease(u)) * 0.8 + Math.sin(u * Math.PI) * 0.06;
  const x = 50, y = 725, cx = x + st.w / 2;
  return (
    <g opacity={clamp01(u * 2)} transform={`translate(${cx} ${y + 28}) rotate(-5) scale(${sc}) translate(${-cx} ${-(y + 28)})`}>
      <rect x={x} y={y} width={st.w} height={56} rx={28} fill={st.c} stroke="#FFFFFF" strokeWidth={5} filter="url(#bk-sh)" />
      <Tx x={cx} y={y + 39} size={st.size} fill={st.t}>{v}</Tx>
    </g>
  );
};

const PikoM: React.FC<{ id: string; x: number; y: number; s: number; t: number; at?: number; happyAt?: number; wave?: boolean }> = ({ id, x, y, s, t, at = 0, happyAt = 99, wave }) => {
  const k = ease((t - at) / 0.6);
  if (k <= 0) return null;
  const happy = t >= happyAt;
  return (
    <g opacity={k} transform={`translate(0 ${(1 - k) * -90})`}>
      <ellipse cx={x + 220 * s} cy={y + 520 * s} rx={150 * s} ry={20 * s} fill={INK} opacity={0.3} />
      <Piko id={id} x={x} y={y} s={s} expr={happy ? "happy" : "curious"} t={t} arm={happy ? -14 : -26 * seg(t, 0.6, 1.4)} wave={wave ? Math.sin(t * 7) * 14 : 0} />
    </g>
  );
};

const Chip: React.FC<{ x: number; y: number; w: number; h?: number; k: number; fill?: string; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, h = 44, k, fill = ICE, color = INK, size = 20, children }) => (
  <g opacity={clamp01(k * 1.5)} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${k}) translate(${-(x + w / 2)} ${-(y + h / 2)})`}>
    <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} stroke={INK} strokeWidth={4} />
    <Tx x={x + w / 2} y={y + h / 2 + size * 0.35} size={size} fill={color}>{children}</Tx>
  </g>
);

const dot = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

type Cu = (phrase: string, fallback: number) => number;
const cueOf = (ctx: Ctx): Cu => ctx.cue ?? ((_p, fb) => fb);

/* ---------- adegan ---------- */

const Hook: React.FC<Ctx> = (ctx) => {
  const { t } = ctx;
  const cu = cueOf(ctx);
  return (
    <M>
      <Big t={t} at={cu("Mitos, atau", 5.4)} y={200} size={52} rot={-4}>MITOS</Big>
      <Big t={t} at={cu("atau sebagian", 6)} y={256} size={32} fill={YEL} sw={8}>atau</Big>
      <Big t={t} at={cu("atau fakta", 5.7)} y={352} size={98} fill={YEL} rot={3} sw={14}>FAKTA?</Big>
      <Chip x={50} y={384} w={440} h={78} k={pop(t, cu("Danau Baikal", 0.3))} fill={CYAN} color={INK} size={36}>DANAU BAIKAL</Chip>
      <PikoM id="p-bhook" x={214} y={688} s={0.26} t={t} at={cu("Aku Piko", 3.2)} happyAt={99} wave />
    </M>
  );
};

const Dalam: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 11);
  const tN = cu("seribu enam ratus", 4.6), tK = cu("satu setengah", 7.6);
  const n = 1600 * ease(seg(t, tN - 0.2, tN + 1.6));
  return (
    <M>
      <Head t={t} a="Danau terdalam" b="DI DUNIA?" cb={CYAN} />
      <g opacity={clamp01(seg(t, tN - 0.3, tN + 0.2) * 1.5)} transform={`translate(270 590) scale(${0.8 + 0.2 * seg(t, tN - 0.3, tN + 0.4)}) translate(-270 -590)`}>
        <rect x={90} y={520} width={360} height={110} rx={28} fill={INK} opacity={0.9} />
        <Tx x={270} y={590} size={64} fill={CYAN}>{`${dot(n)} m`}</Tx>
        <Tx x={270} y={618} size={20} fill={ICE} weight={800}>dari permukaan ke dasar</Tx>
      </g>
      <Chip x={60} y={654} w={420} h={46} k={pop(t, tK)} size={20}>lebih dari satu setengah kilometer</Chip>
      <Stamp v={labels[1]} t={t} at={V} />
      <PikoM id="p-bdalam" x={400} y={700} s={0.22} t={t} at={V} happyAt={V} />
    </M>
  );
};

const Luas: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 11);
  const tL = cu("tiga puluh satu ribu", 4.0), tR = cu("ketujuh", 6.4), tK = cu("Kaspia", 7.4);
  const a = ease(seg(t, tR - 0.2, tR + 0.8));
  return (
    <M>
      <Head t={t} a="Danau terluas" b="DI DUNIA?" cb={CYAN} />
      <Chip x={60} y={236} w={420} h={44} k={pop(t, tL)} size={19}>31.722 kilometer persegi</Chip>
      <g opacity={clamp01(a * 1.5)} transform={`translate(270 660) scale(${0.5 + 0.5 * a}) translate(-270 -660)`}>
        <rect x={150} y={612} width={240} height={96} rx={30} fill={YEL} stroke={INK} strokeWidth={5} filter="url(#bk-sh)" />
        <Tx x={270} y={668} size={56} fill={INK}>#7</Tx>
        <Tx x={270} y={694} size={17} fill={INK} weight={800}>urutan luas danau</Tx>
      </g>
      <Chip x={40} y={290} w={460} h={44} k={pop(t, tK)} size={19} fill={CORAL} color="#FFFFFF">Kaspia dan Superior jauh lebih luas</Chip>
      <Stamp v={labels[1]} t={t} at={V} />
      <PikoM id="p-bluas" x={400} y={700} s={0.22} t={t} at={V} happyAt={V} />
    </M>
  );
};

const Air: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 11.5);
  const tP = cu("dua puluh persen", 7.4), tC = cu("masih cair", 9.0);
  const p = ease(seg(t, tP - 0.2, tP + 1.4));
  const a = p * 0.2 * 2 * Math.PI, px = 150 + 80 * Math.sin(a), py = 600 - 80 * Math.cos(a);
  return (
    <M>
      <Head t={t} a="Baikal simpan" b="20% AIR TAWAR DUNIA?" cb={CYAN} sb={36} />
      <g opacity={clamp01(seg(t, tP - 0.4, tP) * 1.5)}>
        <circle cx={150} cy={600} r={80} fill={ICE} stroke={INK} strokeWidth={5} />
        {p > 0.002 ? <path d={`M150 600 L150 520 A80 80 0 0 1 ${px} ${py} Z`} fill={CYAN} stroke={INK} strokeWidth={4} /> : null}
        <Tx x={150} y={716} size={44} fill={CYAN} stroke={INK} sw={9}>{`${Math.round(20 * p)}%`}</Tx>
      </g>
      <Chip x={236} y={586} w={284} h={52} k={pop(t, tC)} size={17}>air tawar yang masih cair</Chip>
      <Stamp v={labels[1]} t={t} at={V} />
      <PikoM id="p-bair" x={400} y={700} s={0.22} t={t} at={V} happyAt={V} />
    </M>
  );
};

const Nerpa: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 11);
  const tN = cu("nerpa", 4.2), tJ = cu("delapan puluh ribu", 6.6), tT = cu("dua juta tahun", 9.0);
  return (
    <M>
      <Head t={t} a="Anjing laut cuma" b="HIDUP DI LAUT?" cb={CYAN} />
      <Chip x={60} y={236} w={420} h={46} k={pop(t, tN)} fill={YEL} size={21}>nerpa, anjing laut air tawar</Chip>
      <Chip x={50} y={600} w={440} h={50} k={pop(t, tJ)} size={22}>80.000 sampai 100.000 ekor</Chip>
      <Chip x={90} y={660} w={360} h={46} k={pop(t, tT)} size={21} fill={CYAN}>2 juta tahun di Baikal</Chip>
      <Stamp v={labels[1]} t={t} at={V} />
      <PikoM id="p-bnerpa" x={400} y={700} s={0.22} t={t} at={V} happyAt={V} />
    </M>
  );
};

const Jernih: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 11);
  const tM = cu("empat puluh meter", 4.6), tB = cu("Tapi ada", 8.2);
  const n = 40 * ease(seg(t, tM - 0.2, tM + 1.6));
  const k = pop(t, tB);
  return (
    <M>
      <Head t={t} a="Air jernih dan langsung" b="BISA DIMINUM?" cb={CYAN} />
      <g opacity={clamp01(seg(t, tM - 0.3, tM + 0.2) * 1.5)}>
        <rect x={150} y={540} width={240} height={96} rx={26} fill={INK} opacity={0.9} />
        <Tx x={270} y={604} size={58} fill={CYAN}>{`${Math.round(n)} m`}</Tx>
        <Tx x={270} y={626} size={17} fill={ICE} weight={800}>pandangan tembus</Tx>
      </g>
      <g opacity={clamp01(k * 1.5)} transform={`translate(270 678) scale(${k}) translate(-270 -678)`}>
        <rect x={50} y={654} width={440} height={48} rx={24} fill={CORAL} stroke={INK} strokeWidth={4} />
        <Tx x={270} y={686} size={20} fill="#FFFFFF">tapi ada daerah tercemar</Tx>
      </g>
      <Stamp v={labels[1]} t={t} at={V} />
      <PikoM id="p-bjernih" x={400} y={700} s={0.22} t={t} at={V} happyAt={V} />
    </M>
  );
};

const Samudra: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const V = cu("Vonisnya", 12);
  const tC = cu("satu sampai dua senti", 4.6), tK = cu("belum ada", 9.0);
  const g = ease(seg(t, tC - 0.4, tC + 1.2));
  return (
    <M>
      <Head t={t} a="Baikal bakal jadi" b="SAMUDRA BARU?" cb={ORG} />
      <g opacity={clamp01(g * 1.5)}>
        <path d={`M${270 - 30 - 70 * g} 580 H${270 - 40}`} stroke={ORG} strokeWidth={10} strokeLinecap="round" />
        <path d={`M${270 - 40 - 6} 560 l-26 20 l26 20`} fill="none" stroke={ORG} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${-70 * g} 0)`} />
        <path d={`M${270 + 30 + 70 * g} 580 H${270 + 40}`} stroke={ORG} strokeWidth={10} strokeLinecap="round" />
        <path d={`M${270 + 40 + 6} 560 l26 20 l-26 20`} fill="none" stroke={ORG} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${70 * g} 0)`} />
      </g>
      <Chip x={30} y={612} w={480} h={46} k={pop(t, tC)} size={20} fill={YEL}>tepi menjauh 1 sampai 2 cm per tahun</Chip>
      <Chip x={90} y={666} w={360} h={42} k={pop(t, tK)} size={19} fill={ICE}>belum ada kepastian kapan</Chip>
      <Stamp v={labels[1]} t={t} at={V} />
      <PikoM id="p-bsamudra" x={400} y={715} s={0.2} t={t} at={V} happyAt={V} />
    </M>
  );
};

const Tutup: React.FC<Ctx> = (ctx) => {
  const { t, labels } = ctx;
  const cu = cueOf(ctx);
  const tq = cu("Daerah mana", 4.4);
  const cues = [cu("dua mitos", 1.0), cu("dua sebagian", 2.0), cu("dua fakta", 3.0)];
  const items: [string, string, string, number][] = [["MITOS", CORAL, "#FFFFFF", 105], ["SEBAGIAN", YEL, INK, 270], ["FAKTA", CYAN, INK, 435]];
  return (
    <M>
      <Big t={t} at={0.2} y={130} size={34}>{(labels[0] ?? "SKOR AKHIR").toUpperCase()}</Big>
      {items.map(([l, c, tc, cx], i) => {
        const k = pop(t, cues[i]);
        return (
          <g key={l} opacity={clamp01(k * 1.5)} transform={`translate(${cx} 330) scale(${k})`}>
            <circle r={80} fill={ICE} filter="url(#bk-sh)" />
            <circle r={68} fill={c} />
            <Tx x={0} y={26} size={76} fill={tc}>2</Tx>
            <Tx x={0} y={116} size={24} fill={ICE} stroke={INK} sw={7}>{l}</Tx>
          </g>
        );
      })}
      <g opacity={seg(t, tq, tq + 0.6)} transform={`translate(0 ${(1 - seg(t, tq, tq + 0.6)) * 30})`}>
        <rect x={40} y={520} width={460} height={84} rx={42} fill={INK} />
        <Tx x={270} y={574} size={30} fill={ICE}>{labels[1] ?? "Daerah mana berikutnya?"}</Tx>
      </g>
      <PikoM id="p-btutup" x={214} y={640} s={0.28} t={t} at={0.4} happyAt={0} wave />
    </M>
  );
};

export const BAIKAL_STAGES: Record<BaikalStageName, React.FC<Ctx>> = {
  biHook: Hook, biDalam: Dalam, biLuas: Luas, biAir: Air, biNerpa: Nerpa, biJernih: Jernih, biSamudra: Samudra, biTutup: Tutup,
};
