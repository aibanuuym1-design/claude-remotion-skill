import React from "react";
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import "./theme";
import { WORDS } from "./words";

export const SAMPLE_LEN = Math.round(7.6 * 30);
const MATTE_FRAMES = 225;

// palette from her scrubs + the gold wall panel
export const PLUM = "#6B1D4A";
export const BLUSH = "#F6E3EA";
export const GOLD = "#C9A46A";
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { t: f / fps, f, fps }; };
export const ramp = (t: number, a: number, d = 0.4) => interpolate(t, [a, a + d], [0, 1], { ...cl, easing: ease });
export const fadeOut = (t: number, b: number, d = 0.25) => interpolate(t, [b - d, b], [1, 0], cl);

export const Footage: React.FC<{ behind?: React.ReactNode; matteUntil?: number }> = ({ behind, matteUntil = 0 }) => {
  const { f, t } = useT();
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile("media/v.mp4")} muted />
      {behind}
      {behind && t < matteUntil ? <Img src={staticFile(`matte/f${String(Math.min(f + 1, MATTE_FRAMES)).padStart(3, "0")}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} /> : null}
      <Audio src={staticFile("media/voice.wav")} />
    </AbsoluteFill>
  );
};
/** stock b-roll opening: slow push-in, soft blur-dissolve into the doctor at `until` */
export const BROLL_END = 3.25;
export const BRoll: React.FC<{ until?: number }> = ({ until = BROLL_END }) => {
  const { t } = useT();
  if (t > until + 0.35) return null;
  const k = interpolate(t, [until - 0.05, until + 0.35], [0, 1], { ...cl, easing: ease });
  const z = 1 + t * 0.018;
  return (
    <AbsoluteFill style={{ opacity: 1 - k, filter: `blur(${k * 14}px)` }}>
      <OffthreadVideo src={staticFile("media/broll.mp4")} muted style={{ transform: `scale(${z})` }} />
    </AbsoluteFill>
  );
};
export const Sfx: React.FC<{ at: number; src: string; v?: number }> = ({ at, src, v = 0.06 }) => (
  <Sequence from={Math.round(at * 30)} layout="none"><Audio src={staticFile(`sfx/${src}.wav`)} volume={v} /></Sequence>
);

// caption groups for the opening (word indices)
export const GROUPS = [[0, 1], [2, 3], [4], [5, 6], [7, 8], [9, 10], [11, 12, 13]];
export const groupAt = (t: number) => {
  for (let k = 0; k < GROUPS.length; k++) {
    const g = GROUPS[k];
    const s = WORDS[g[0]].start, nx = GROUPS[k + 1] ? WORDS[GROUPS[k + 1][0]].start : 99;
    const end = Math.min(nx, WORDS[g[g.length - 1]].end + 0.7);
    if (t >= s && t < end) return { g, s, end };
  }
  return null;
};

/** a single hair strand drawn as a flowing gold line */
const Strand: React.FC<{ at: number; y: number; dur?: number; out?: number }> = ({ at, y, dur = 1.4, out = 99 }) => {
  const { t } = useT();
  const d = interpolate(t, [at, at + dur], [1, 0], { ...cl, easing: Easing.bezier(0.45, 0, 0.2, 1) });
  return (
    <svg width={1080} height={200} style={{ position: "absolute", top: y - 100, left: 0, opacity: fadeOut(t, out) }}>
      <path d="M60 120 C 220 40, 330 170, 500 100 S 780 30, 900 110 S 1010 150, 1040 90" fill="none" stroke={GOLD} strokeWidth={3}
        strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={d} opacity={0.9} />
    </svg>
  );
};

// ═════════ A · EDITORIAL: Prata headline on the empty wall, gold hair strand, white captions on the scrubs ═════════
const Headline: React.FC<{ a: number; b: number; big: string; small: string; smallFirst?: boolean; smallAt?: number; top?: number }> = ({ a, b, big, small, smallFirst, smallAt, top }) => {
  const { t } = useT();
  if (t < a || t > b) return null;
  const o = fadeOut(t, b, 0.2);
  const sm = ramp(t, smallAt ?? a + 0.25, 0.5);
  const smallEl = (
    <div style={{ fontFamily: "Raleway", fontStyle: "italic", fontWeight: 500, fontSize: 54, color: PLUM, opacity: sm, letterSpacing: 1, transform: `translateY(${(1 - sm) * 10}px)` }}>{small}</div>
  );
  return (
    <div style={{ position: "absolute", top: top ?? (smallFirst ? 270 : 280), width: 1080, textAlign: "center", opacity: o }}>
      {smallFirst ? smallEl : null}
      <div style={{ fontFamily: "Prata", fontSize: big.length > 11 ? 92 : 108, color: PLUM, lineHeight: 1.1, letterSpacing: 2 }}>
        {big.split("").map((ch, i) => {
          const p = ramp(t, a + i * 0.035, 0.5);
          return <span key={i} style={{ display: "inline-block", opacity: p, filter: `blur(${(1 - p) * 10}px)`, transform: `translateY(${(1 - p) * 24}px)` }}>{ch === " " ? "\u00a0" : ch}</span>;
        })}
      </div>
      {smallFirst ? null : smallEl}
    </div>
  );
};
const Listen: React.FC = () => {
  const { t } = useT();
  const a = WORDS[4].start;
  if (t < a || t > 3.2) return null;
  const p = ramp(t, a, 0.5);
  return (
    <div style={{ position: "absolute", top: 1215, width: 1080, display: "flex", justifyContent: "center", opacity: fadeOut(t, 3.2) }}>
      <div style={{ fontFamily: "Raleway", fontWeight: 700, fontSize: 30, letterSpacing: 12 * p + 2, color: PLUM, padding: "8px 26px", borderTop: `1.5px solid ${GOLD}`, borderBottom: `1.5px solid ${GOLD}`, opacity: p }}>ТЫҢДАҢЫЗ</div>
    </div>
  );
};
const CapsSoft: React.FC = () => {
  const { t } = useT();
  const gr = t < BROLL_END ? null : groupAt(t);
  if (!gr) return null;
  const o = fadeOut(t, gr.end, 0.12);
  return (
    <div style={{ position: "absolute", top: 1250, width: 1080, display: "flex", justifyContent: "center", gap: 18, opacity: o }}>
      {gr.g.map((i) => {
        const w = WORDS[i]; const p = ramp(t, w.start, 0.2);
        return <span key={i} style={{ fontFamily: "Raleway", fontWeight: 700, fontSize: 58, color: "#fff", opacity: t < w.start ? 0 : p, filter: `blur(${(1 - p) * 8}px)`, transform: `translateY(${(1 - p) * 12}px)`, whiteSpace: "nowrap" }}>{w.text}</span>;
      })}
    </div>
  );
};
export const SampleEditorial: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage />
    <BRoll />
    <Strand at={0.1} y={1130} out={3.2} />
    <Headline a={0.08} b={3.1} big="ШАШЫ ТҮСІП" small="жүрген қыздар" smallAt={0.96} top={950} />
    <Listen />
    <Headline a={3.25} b={6.5} big="БІРГЕ ШЕШЕМІЗ" small="біздің клиникада" smallFirst smallAt={4.4} />
    <Strand at={5.24} y={455} out={6.5} dur={1.1} />
    <Headline a={6.56} b={7.6} big="АНАЛИЗДЕР" small="шашқа қатысты" smallAt={7.5} />
    <CapsSoft />
    <Sfx at={0.1} src="calm_air" v={0.08} /><Sfx at={1.6} src="calm_tap" v={0.05} /><Sfx at={3.25} src="calm_chime" v={0.04} /><Sfx at={6.56} src="calm_chime" v={0.04} />
  </AbsoluteFill>
);

// ═════════ B · BEHIND: giant champagne "ШАШ" behind her head, karaoke phrase captions ═════════
const Giant: React.FC = () => {
  const { t } = useT();
  if (t > 3.2) return null;
  const sweep = interpolate(t, [0.8, 2.2], [-30, 130], cl);
  return (
    <div style={{ position: "absolute", top: 905, width: 1080, textAlign: "center", opacity: fadeOut(t, 3.2) }}>
      {"ШАШ".split("").map((ch, i) => {
        const p = ramp(t, 0.08 + i * 0.12, 0.7);
        return <span key={i} style={{ display: "inline-block", fontFamily: "Prata", fontSize: 330, lineHeight: 1, letterSpacing: 6, opacity: p, transform: `translateY(${(1 - p) * 70}px)`, filter: `blur(${(1 - p) * 12}px)`,
          backgroundImage: `linear-gradient(100deg, transparent ${sweep - 12}%, rgba(255,255,255,0.9) ${sweep}%, transparent ${sweep + 12}%), linear-gradient(180deg, #E6CD9C 0%, ${GOLD} 45%, #8C3A66 100%)`,
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{ch}</span>;
      })}
    </div>
  );
};
const Tag: React.FC<{ a: number; b: number; text: string; top: number }> = ({ a, b, text, top }) => {
  const { t, f, fps } = useT();
  if (t < a || t > b) return null;
  const p = spring({ fps, frame: f - Math.round(a * fps), config: { damping: 16, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", top, width: 1080, display: "flex", justifyContent: "center", opacity: fadeOut(t, b, 0.2) }}>
      <div style={{ background: "rgba(255,255,255,0.78)", backdropFilter: "blur(14px)", border: `1.5px solid ${GOLD}`, borderRadius: 999, padding: "12px 34px", transform: `scale(${p})`,
        fontFamily: "Raleway", fontWeight: 700, fontSize: 34, letterSpacing: 6, color: PLUM }}>{text}</div>
    </div>
  );
};
const BigPair: React.FC<{ a: number; b: number; line1: string; line2: string; at2: number }> = ({ a, b, line1, line2, at2 }) => {
  const { t } = useT();
  if (t < a || t > b) return null;
  const p1 = ramp(t, a, 0.5), p2 = ramp(t, at2, 0.5);
  return (
    <div style={{ position: "absolute", top: 260, width: 1080, textAlign: "center", opacity: fadeOut(t, b, 0.2) }}>
      <div style={{ fontFamily: "Raleway", fontWeight: 800, fontSize: 110, letterSpacing: 4, color: "transparent", WebkitTextStroke: `2.5px ${PLUM}`, opacity: p1, transform: `translateY(${(1 - p1) * 20}px)` }}>{line1}</div>
      <div style={{ fontFamily: "Prata", fontSize: 104, color: PLUM, marginTop: -6, opacity: p2, filter: `blur(${(1 - p2) * 10}px)` }}>{line2}</div>
    </div>
  );
};
const Karaoke: React.FC = () => {
  const { t } = useT();
  const gr = t < BROLL_END ? null : groupAt(t);
  if (!gr) return null;
  const o = fadeOut(t, gr.end, 0.12) * ramp(t, gr.s, 0.2);
  return (
    <div style={{ position: "absolute", top: 1240, width: 1080, display: "flex", justifyContent: "center", gap: 16, opacity: o }}>
      {gr.g.map((i) => {
        const w = WORDS[i];
        const on = t >= w.start;
        const u = ramp(t, w.start, 0.3);
        return (
          <span key={i} style={{ position: "relative", fontFamily: "Montserrat", fontWeight: 800, fontSize: 58, color: on ? "#fff" : "rgba(255,255,255,0.4)", whiteSpace: "nowrap" }}>
            {w.text}
            <span style={{ position: "absolute", left: 0, bottom: -4, height: 4, width: `${u * 100}%`, background: BLUSH, borderRadius: 2, opacity: 0.9 }} />
          </span>
        );
      })}
    </div>
  );
};
export const SampleBehind: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage />
    <BRoll />
    <Giant />
    <Tag a={0.64} b={3.1} text="ТҮСІП ЖҮРГЕН ҚЫЗДАР" top={1235} />
    <BigPair a={3.25} b={6.5} line1="БІРГЕ" line2="шешеміз" at2={5.66} />
    <Tag a={4.8} b={6.5} text="БІЗДІҢ КЛИНИКАДА" top={506} />
    <BigPair a={6.56} b={7.6} line1="БАРЛЫҚ" line2="анализдер" at2={7.3} />
    <Karaoke />
    <Sfx at={0.1} src="calm_air" v={0.08} /><Sfx at={0.64} src="calm_tap" v={0.05} /><Sfx at={3.25} src="calm_chime" v={0.04} /><Sfx at={4.8} src="calm_tap" v={0.05} /><Sfx at={6.56} src="calm_chime" v={0.04} />
  </AbsoluteFill>
);
