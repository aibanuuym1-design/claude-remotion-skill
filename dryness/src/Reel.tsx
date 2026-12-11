// Full reel — style 2: Onest + frosted-glass top panel, word-synced captions, hook, SFX from the user's pack.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme, s } from "./theme";
import { Draw, Words, Footage, Grade, Grain, prog, breathe } from "./kit";
import * as D from "./drawings";

const { c } = theme;
const FONT = "Onest";
const INK = c.wine;

/* ---------- edit: "например" removed (source 31.08 → 31.85) ---------- */
const CUT_IN = 31.08, CUT_OUT = 31.85, SRC_END = 34.2;
const GAP = CUT_OUT - CUT_IN;
/** source seconds → output frame */
const F = (src: number) => s(src < CUT_OUT ? Math.min(src, CUT_IN) : src - GAP);
const PART_A = s(CUT_IN);
export const REEL_LEN = F(SRC_END) + s(0.6);

/* ---------- transcript (corrected spelling), source seconds ---------- */
type W = [string, number];
const WORDS: W[] = [
  ["Көбісі", 0.0], ["қыздардың", 1.08], ["қоятын", 1.56], ["сұрағы:", 1.96], ["асты", 2.38], ["неден", 3.06], ["құрғайды?", 3.64],
  ["Қыздар,", 4.32], ["одан", 4.76], ["қорықпаймыз.", 5.16],
  ["Босанғаннан", 6.16], ["кейінгі", 7.04], ["емізулі", 7.52], ["аналарда", 8.04], ["болады.", 8.52],
  ["Менопауза", 8.98], ["уақытында,", 9.62], ["жыныстық", 10.26], ["қатынастан", 10.66], ["кейін,", 11.1],
  ["қабыну", 11.38], ["уақытында", 11.82], ["болуы", 12.38], ["мүмкін.", 12.76],
  ["Және", 13.26], ["де", 13.9], ["көбінесе", 14.12], ["микрофлораның", 14.92], ["бұзылуы", 15.84], ["себебінен,", 16.62],
  ["астын", 18.1], ["сабынмен", 18.96], ["көп", 20.06], ["жуа", 21.36], ["береді", 21.6], ["ғой,", 21.9],
  ["содан", 22.1], ["да", 22.64], ["болуы", 22.76], ["мүмкін.", 23.08],
  ["Қыздар,", 23.36], ["егер", 23.82], ["де", 24.58], ["құрғақтық", 24.72], ["байқалып", 25.4], ["жатса,", 25.98],
  ["одан", 26.28], ["қорықпаймыз.", 26.68],
  ["Келіп,", 27.46], ["приёмға", 28.1], ["келіп,", 28.58], ["тексеріліп,", 28.9], ["оның", 29.74], ["емі —", 30.78],
  ["плазмотерапия.", 31.85],
];

/* ---------- captions ---------- */
type Chunk = { words: [string, number][]; start: number; end: number };
const chunks: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: [string, number][] = [];
  WORDS.forEach(([w, t], i) => {
    const fr = F(t);
    const next = WORDS[i + 1];
    cur.push([w, fr]);
    const len = cur.map((x) => x[0]).join(" ").length;
    const punct = /[,.:?—]$/.test(w);
    const gap = next ? next[1] - t > 0.9 : true;
    if (punct || cur.length >= 3 || len > 18 || gap) {
      out.push({ words: cur, start: cur[0][1], end: 0 });
      cur = [];
    }
  });
  out.forEach((ch, i) => (ch.end = i < out.length - 1 ? out[i + 1].start : REEL_LEN));
  return out;
})();

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const ch = chunks.find((x) => f >= x.start && f < x.end);
  if (!ch) return null;
  const p = prog(f, ch.start, ch.start + 6);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "16px 30px 18px", borderRadius: 18, background: "rgba(255,255,255,0.62)",
        backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)", border: "1px solid rgba(255,255,255,0.85)",
        opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.97 + 0.03 * p})`,
        fontFamily: FONT, fontSize: 50, fontWeight: 600, letterSpacing: 0.3, color: INK, whiteSpace: "nowrap" }}>
        {ch.words.map(([w, at], i) => {
          const on = f >= at;
          const lit = prog(f, at, at + 4);
          return (
            <span key={i} style={{ opacity: on ? 0.45 + 0.55 * lit : 0.45, marginRight: i < ch.words.length - 1 ? 14 : 0 }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- glass panel (top, below the IG header) ---------- */
const PANEL = { top: 260, h: 310, side: 60 };
const GlassPanel: React.FC<{ enterAt: number }> = ({ enterAt }) => {
  const f = useCurrentFrame();
  const p = prog(f, enterAt, enterAt + 20);
  const line = prog(f, enterAt + 6, enterAt + 34, theme.ease.draw);
  return (
    <div style={{ position: "absolute", left: PANEL.side, right: PANEL.side, top: PANEL.top, height: PANEL.h, opacity: p,
      transform: `translateY(${(1 - p) * -30}px)`, background: "rgba(255,255,255,0.45)", backdropFilter: "blur(22px) saturate(1.1)",
      WebkitBackdropFilter: "blur(22px)", borderTop: "1px solid rgba(255,255,255,0.9)" }}>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 2, width: `${line * 100}%`, background: INK }} />
    </div>
  );
};

/* ---------- panel sections ---------- */
const Label: React.FC<{ text: string; num?: string; out: number }> = ({ text, num, out }) => {
  const f = useCurrentFrame();
  const p = prog(f, 2, 22);
  const ex = prog(f, out, out + 8, theme.ease.in);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: p * (1 - ex), marginBottom: 18,
      fontFamily: FONT, fontWeight: 500, fontSize: 23, letterSpacing: 5 + (1 - p) * 8, color: c.gold, textTransform: "uppercase" }}>
      {num && <span style={{ color: INK }}>{num}</span>}
      <div style={{ height: 1.5, width: 40 * p, background: c.gold }} />
      <span>{text}</span>
    </div>
  );
};

type Sec = {
  from: number; to: number; label: string; num?: string;
  title: W[]; titleBr?: number[]; sub?: W[]; subBr?: number[]; size?: number;
  art?: (local: (src: number) => number) => React.ReactNode;
  sfx?: { file: string; peakAt: number; peak: number; vol?: number };
};

const Section: React.FC<{ sec: Sec; dur: number; last: boolean }> = ({ sec, dur, last }) => {
  const start = F(sec.from);
  const L = (src: number) => Math.max(1, F(src) - start);
  const out = last ? 99999 : dur - 9;
  const f = useCurrentFrame();
  const artEx = prog(f, out, out + 8, theme.ease.in);
  const up = (ws: W[]) => ws.map(([w, t]) => [w.toUpperCase(), L(t)] as [string, number]);
  return (
    <>
      <div style={{ position: "absolute", left: PANEL.side + 56, top: PANEL.top + 52, width: 650 }}>
        <Label text={sec.label} num={sec.num} out={out} />
        <Words words={up(sec.title)} size={sec.size ?? 60} font={FONT} weight={600} color={INK} lh={1.08} tracking={0.5} br={sec.titleBr} out={out} />
        {sec.sub && (
          <div style={{ marginTop: 10 }}>
            <Words words={sec.sub.map(([w, t]) => [w, L(t)] as [string, number])} size={40} font={FONT} weight={400} color={c.wineSoft} lh={1.15} br={sec.subBr} out={out} />
          </div>
        )}
      </div>
      {sec.art && (
        <div style={{ position: "absolute", left: 1080 - PANEL.side - 280, top: PANEL.top + 25, width: 250, height: 260,
          display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - artEx, transform: `scale(${1 - artEx * 0.1})` }}>
          {sec.art(L)}
        </div>
      )}
    </>
  );
};

/* ---------- drawings ---------- */
const Svg: React.FC<{ vb?: string; size?: number; children: React.ReactNode }> = ({ vb = "0 0 200 200", size = 230, children }) => {
  const f = useCurrentFrame();
  return <svg viewBox={vb} width={size} height={size} style={{ overflow: "visible", transform: `translateY(${breathe(f, 3)}px)` }}>{children}</svg>;
};
const Droplet: React.FC<{ at: number; crackAt: number; size?: number }> = ({ at, crackAt, size = 190 }) => (
  <Svg vb="0 0 100 120" size={size * 0.85}>
    <Draw d={D.DROP} at={at} dur={26} color={INK} w={2.4} />
    <Draw d={D.DROP_SHINE} at={at + 18} dur={12} color={INK} w={1.5} />
    {D.DROP_CRACKS.map((d, i) => <Draw key={i} d={d} at={crackAt + i * 3} dur={9} color={INK} w={1.8} />)}
  </Svg>
);
const Check: React.FC<{ at: number }> = ({ at }) => (
  <Svg vb="0 0 100 100" size={170}>
    <Draw d="M50 6 A44 44 0 1 1 49.9 6" at={at} dur={20} color={INK} w={1.8} />
    <Draw d={D.CHECK} at={at + 12} dur={12} color={INK} w={2.6} />
  </Svg>
);
const Mother: React.FC<{ at: number }> = ({ at }) => (
  <Svg>{D.MOTHER.map((d, i) => <Draw key={i} d={d} at={at + i * 6} dur={22} color={INK} w={2} />)}</Svg>
);
const Hourglass: React.FC<{ at: number; dur: number }> = ({ at, dur }) => {
  const f = useCurrentFrame();
  const sand = prog(f, at + 14, at + dur, theme.ease.inOut);
  const topY = 60 + sand * 30;
  return (
    <Svg>
      <path d={`M76 ${topY} L124 ${topY} L100 96 Z`} fill={c.gold} opacity={(1 - sand) * 0.8 * prog(f, at + 10, at + 20)} />
      <path d={`M${78 - sand * 4} 168 L${122 + sand * 4} 168 L100 ${168 - sand * 34} Z`} fill={c.gold} opacity={0.8 * prog(f, at + 10, at + 20)} />
      <line x1={100} y1={98} x2={100} y2={166} stroke={c.gold} strokeWidth={1.4} strokeDasharray="4 5" strokeDashoffset={-f * 1.5} opacity={sand < 1 ? 0.8 : 0} />
      {D.HOURGLASS.map((d, i) => <Draw key={i} d={d} at={at + i * 4} dur={18} color={INK} w={2} />)}
    </Svg>
  );
};
const Rings: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = prog(f, at + 18, at + 30);
  return (
    <Svg>
      <g transform={`translate(${(1 - t) * -14} 0)`}><Draw d={D.RINGS[0]} at={at} dur={20} color={INK} w={2.2} /></g>
      <g transform={`translate(${(1 - t) * 14} 0)`}><Draw d={D.RINGS[1]} at={at + 6} dur={20} color={c.gold} w={2.2} /></g>
    </Svg>
  );
};
const Inflam: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 12);
  return (
    <Svg>
      {[0, 1, 2].map((i) => {
        const k = ((f - at) / 36 + i / 3) % 1;
        return <circle key={i} cx={100} cy={100} r={24 + k * 70} fill="none" stroke={INK} strokeWidth={2} opacity={p * (1 - k)} />;
      })}
      <circle cx={100} cy={100} r={14 * p} fill={c.blood} opacity={0.85} />
    </Svg>
  );
};
const Lens: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <Draw d={D.LENS} at={at} dur={24} color={INK} w={2} />
      {D.LENS_TICKS.map((d, i) => <Draw key={i} d={d} at={at + 18 + i * 2} dur={8} color={INK} w={1.6} />)}
      <g transform={`rotate(${f * 0.15} 100 100)`}>
        {D.RODS.map((d, i) => <Draw key={i} d={d} at={at + 22 + i * 3} dur={10} color={INK} w={6} />)}
        {D.COCCI.map(([x, y], i) => {
          const q = prog(f, at + 36 + i * 3, at + 48 + i * 3);
          return <circle key={i} cx={x} cy={y} r={4.5 * q} fill="none" stroke={INK} strokeWidth={1.8} />;
        })}
      </g>
    </Svg>
  );
};
const Soap: React.FC<{ at: number; strikeAt: number }> = ({ at, strikeAt }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <Draw d={D.SOAP} at={at} dur={24} color={INK} w={2.2} />
      <Draw d={D.SOAP_LINE} at={at + 16} dur={12} color={INK} w={1.4} />
      {D.BUBBLES.map(([x, y, r], i) => {
        const q = prog(f, at + 20 + i * 5, at + 32 + i * 5);
        return <circle key={i} cx={x} cy={y - ((f * 0.4 + i * 9) % 14)} r={r * q} fill="none" stroke={c.gold} strokeWidth={1.6} />;
      })}
      <Draw d={D.STRIKE} at={strikeAt} dur={12} color={c.blood} w={2.6} />
    </Svg>
  );
};
const Tube: React.FC<{ at: number; fillAt: number }> = ({ at, fillAt }) => {
  const f = useCurrentFrame();
  const red = prog(f, fillAt, fillAt + 26, theme.ease.inOut);
  const gold = prog(f, fillAt + 18, fillAt + 46, theme.ease.inOut);
  const redTop = 276 - red * 120, goldTop = 156 - gold * 86, wob = breathe(f, 2, 0.12);
  return (
    <svg viewBox="0 0 120 300" width={100} height={250} style={{ overflow: "visible" }}>
      <defs><clipPath id="tubeR"><path d="M35 20 L35 250 A25 25 0 0 0 85 250 L85 20 Z" /></clipPath></defs>
      <g clipPath="url(#tubeR)">
        <path d={`M30 ${goldTop + wob} Q60 ${goldTop - 4 - wob} 90 ${goldTop + wob} L90 ${redTop} L30 ${redTop} Z`} fill={c.plasma} opacity={gold * 0.9} />
        <path d={`M30 ${redTop} Q60 ${redTop - 3} 90 ${redTop} L90 300 L30 300 Z`} fill={c.blood} opacity={red > 0 ? 0.9 : 0} />
      </g>
      <Draw d={D.TUBE} at={at} dur={26} color={INK} w={2.4} />
      <Draw d={D.TUBE_RIM} at={at + 16} dur={10} color={INK} w={2.4} />
      {D.TUBE_MARKS.map((d, i) => <Draw key={i} d={d} at={at + 22 + i * 3} dur={8} color={INK} w={1.5} />)}
    </svg>
  );
};

/* ---------- the script ---------- */
const pick = (a: number, b: number) => WORDS.filter(([, t]) => t >= a && t < b);
const SECTIONS: Sec[] = [
  { from: 0, to: 4.3, label: "Қыздардың жиі сұрағы", title: [["Асты", 2.38], ["неден", 3.06], ["құрғайды?", 3.64]], titleBr: [1], size: 66,
    art: (L) => <Droplet at={4} crackAt={L(3.64)} />, sfx: { file: "tr3", peakAt: 3.64, peak: 0.2 } },
  { from: 4.3, to: 6.1, label: "Қыздар", title: [["Одан", 4.76], ["қорықпаймыз", 5.16]], titleBr: [0],
    art: (L) => <Check at={L(5.16)} />, sfx: { file: "tr2", peakAt: 4.3, peak: 0.3 } },
  { from: 6.1, to: 8.95, label: "Себебі", num: "01", title: [["Босанғаннан", 6.16], ["кейін", 7.04]], titleBr: [0], sub: [["емізулі", 7.52], ["аналарда", 8.04]],
    art: (L) => <Mother at={L(6.2)} />, sfx: { file: "tr8", peakAt: 6.1, peak: 0.56 } },
  { from: 8.95, to: 10.2, label: "Себебі", num: "02", title: [["Менопауза", 8.98]], sub: [["уақытында", 9.62]],
    art: (L) => <Hourglass at={L(9.0)} dur={36} />, sfx: { file: "tr2", peakAt: 8.95, peak: 0.3 } },
  { from: 10.2, to: 11.33, label: "Себебі", num: "03", title: [["Жыныстық", 10.26], ["қатынастан", 10.66]], titleBr: [0], sub: [["кейін", 11.1]], size: 56,
    art: (L) => <Rings at={L(10.25)} />, sfx: { file: "tr8", peakAt: 10.2, peak: 0.56, vol: 0.25 } },
  { from: 11.33, to: 13.2, label: "Себебі", num: "04", title: [["Қабыну", 11.38]], sub: [["уақытында", 11.82]],
    art: (L) => <Inflam at={L(11.4)} />, sfx: { file: "tr2", peakAt: 11.33, peak: 0.3 } },
  { from: 13.2, to: 18.9, label: "Себебі", num: "05", title: [["Микрофлораның", 14.92], ["бұзылуы", 15.84]], titleBr: [0], size: 56,
    art: (L) => <Lens at={L(13.4)} />, sfx: { file: "tr1", peakAt: 13.2, peak: 0.46 } },
  { from: 18.9, to: 23.3, label: "Себебі", num: "06", title: [["Сабынмен", 18.96], ["жиі", 20.06], ["жуу", 21.36]], titleBr: [0],
    art: (L) => <Soap at={L(19.0)} strikeAt={L(21.36)} />, sfx: { file: "tr8", peakAt: 18.9, peak: 0.56 } },
  { from: 23.3, to: 27.4, label: "Қыздар", title: [["Құрғақтық", 24.72], ["байқалса —", 25.4]], titleBr: [0], sub: [["одан", 26.28], ["қорықпаймыз", 26.68]],
    art: (L) => <Check at={L(26.68)} />, sfx: { file: "tr5", peakAt: 23.3, peak: 0.38 } },
  { from: 27.4, to: CUT_OUT, label: "Қабылдауға келіңіз", title: [["Тексеріліп,", 28.9]], sub: [["оның", 29.74], ["емі —", 30.78]],
    art: (L) => <Tube at={L(27.6)} fillAt={L(CUT_OUT)} />, sfx: { file: "tr2", peakAt: 27.4, peak: 0.3 } },
  { from: CUT_OUT, to: SRC_END + 1, label: "Емі", title: [["Плазмотерапия", CUT_OUT + 0.03]], size: 60,
    art: () => <Tube at={-40} fillAt={2} />, sfx: { file: "tr7", peakAt: CUT_OUT, peak: 0.68, vol: 0.22 } },
];

// slam hook: the question is on screen from the very first frames
const SLAM_SECTIONS: Sec[] = [
  { ...SECTIONS[0], title: [["Асты", 0.05], ["неден", 0.2], ["құрғайды?", 0.35]], art: (L) => <Droplet at={2} crackAt={L(3.64)} /> },
  ...SECTIONS.slice(1),
];

const REVEAL_SECTIONS: Sec[] = [
  { ...SECTIONS[0], title: [["Асты", 1.4], ["неден", 1.55], ["құрғайды?", 1.7]] },
  ...SECTIONS.slice(1),
];

/* ---------- hook ---------- */
export type HookKind = "slam" | "reveal";
const HOOK_REVEAL = s(1.3);

const HookOverlay: React.FC<{ kind: HookKind }> = ({ kind }) => {
  const f = useCurrentFrame();
  if (kind === "slam") return null;
  if (kind === ("_old" as HookKind)) {
    // big question appears instantly over the face, then flies up into the panel at 2.3s
    const fly = prog(f, s(2.0), s(2.45), theme.ease.inOut);
    if (f > s(2.5)) return null;
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: interpolate(fly, [0, 1], [640, 330]), display: "flex", justifyContent: "center",
        opacity: 1 - fly, transform: `scale(${interpolate(fly, [0, 1], [1, 0.6])})` }}>
        <div style={{ textAlign: "center" }}>
          <Words words={[["АСТЫ", 0], ["НЕДЕН", 4], ["ҚҰРҒАЙДЫ?", 9]]} size={104} font={FONT} weight={700} color={c.ivory} lh={1.02} br={[1]} align="center" tracking={1} />
        </div>
      </div>
    );
  }
  // reveal: soft-focus opening, a large droplet draws and cracks, then the image sharpens
  if (f > HOOK_REVEAL + 12) return null;
  const ex = prog(f, HOOK_REVEAL - 4, HOOK_REVEAL + 10, theme.ease.in);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - ex }}>
      <div style={{ transform: `scale(${1 + ex * 0.4})` }}>
        <svg viewBox="0 0 100 120" width={360} height={432} style={{ overflow: "visible" }}>
          <Draw d={D.DROP} at={0} dur={16} color={c.ivory} w={3} />
          <Draw d={D.DROP_SHINE} at={10} dur={8} color={c.ivory} w={2} />
          {D.DROP_CRACKS.map((d, i) => <Draw key={i} d={d} at={22 + i * 2} dur={7} color={c.ivory} w={2.4} />)}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const FootageLayer: React.FC<{ hook: HookKind }> = ({ hook }) => {
  const f = useCurrentFrame();
  const blur = hook === "reveal" ? interpolate(f, [0, HOOK_REVEAL - 6, HOOK_REVEAL + 8], [16, 16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out }) : 0;
  const dim = hook === "reveal" ? interpolate(f, [0, HOOK_REVEAL + 8], [0.35, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
      <Sequence durationInFrames={PART_A}>
        <Footage muted from={0} punches={hook === "slam" ? [[0, 1.0]] : [[HOOK_REVEAL, 1.04]]} />
      </Sequence>
      <Sequence from={PART_A}>
        <Footage muted from={CUT_OUT} punches={[[0, 1.1]]} />
      </Sequence>
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(110,30,42,${dim})` }} />}
    </AbsoluteFill>
  );
};

// slam: start pushed-in and ease out to normal framing
const SlamZoom: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, s(1.2)], [1.14, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  return <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

/* ---------- audio ---------- */
const Sfx: React.FC = () => (
  <>
    {SECTIONS.map((sec, i) => {
      if (!sec.sfx) return null;
      const at = F(sec.sfx.peakAt) - s(sec.sfx.peak);
      return (
        <Sequence key={i} from={Math.max(0, at)} durationInFrames={s(2.5)}>
          <Audio src={staticFile(`audio/${sec.sfx.file}.wav`)} volume={sec.sfx.vol ?? 0.3} />
        </Sequence>
      );
    })}
  </>
);

// cleaned + loudness-normalised voice (−15 LUFS), with the same cut as the picture
const Voice: React.FC = () => (
  <>
    <Sequence durationInFrames={PART_A}>
      <Audio src={staticFile("media/voice.wav")} volume={(f) => interpolate(f, [PART_A - 3, PART_A], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </Sequence>
    <Sequence from={PART_A}>
      <Audio src={staticFile("media/voice.wav")} startFrom={s(CUT_OUT)} volume={(f) => interpolate(f, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </Sequence>
  </>
);

const Bed: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <Audio src={staticFile("audio/amb10.wav")} volume={(f) =>
      interpolate(f, [0, 20, durationInFrames - 30, durationInFrames], [0, 0.38, 0.38, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
  );
};

/* ---------- composition ---------- */
export const Reel: React.FC<{ hook: HookKind }> = ({ hook }) => {
  const panelAt = hook === "reveal" ? HOOK_REVEAL : 0;
  const Wrap = hook === "slam" ? SlamZoom : React.Fragment;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Wrap><FootageLayer hook={hook} /></Wrap>
      <Grade />
      <GlassPanel enterAt={panelAt} />
      {(hook === "slam" ? SLAM_SECTIONS : REVEAL_SECTIONS).map((sec, i, arr) => {
        const from = Math.max(F(sec.from), i === 0 ? panelAt : 0);
        const to = Math.min(F(sec.to), REEL_LEN);
        return (
          <Sequence key={i} from={F(sec.from)} durationInFrames={to - F(sec.from)} layout="none">
            {i === 0 && from > 0 ? <Sequence from={from} layout="none"><Section sec={{ ...sec, from: sec.from + (from - F(sec.from)) / 30 }} dur={to - from} last={false} /></Sequence>
              : <Section sec={sec} dur={to - F(sec.from)} last={i === arr.length - 1} />}
          </Sequence>
        );
      })}
      <HookOverlay kind={hook} />
      <Captions />
      <Grain />
      {hook !== "slam" && <Sequence from={0} durationInFrames={s(2)}><Audio src={staticFile("audio/tr6.wav")} volume={0.35} /></Sequence>}
      {hook === "slam" && <Sequence from={0} durationInFrames={s(2)}><Audio src={staticFile("audio/tr4.wav")} volume={0.3} /></Sequence>}
      <Voice />
      <Sfx />
      <Bed />
    </AbsoluteFill>
  );
};
