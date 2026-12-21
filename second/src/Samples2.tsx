import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile } from "remotion";
import { BLUSH, BROLL_END, BRoll, Footage, PLUM, Sfx, cl, ease, fadeOut, groupAt, ramp, useT } from "./Samples";
import { WORDS } from "./words";

const W = (i: number) => WORDS[i];
const MS = "Montserrat";

// ═════════ 1 · KINETIC: big bold words stack one by one, exactly on the voice ═════════
const Stack: React.FC<{ a: number; b: number; lines: { text: string; at: number; box?: boolean; size?: number }[]; top: number }> = ({ a, b, lines, top }) => {
  const { t, f, fps } = useT();
  if (t < a || t > b) return null;
  return (
    <div style={{ position: "absolute", top, left: 90, width: 900, opacity: fadeOut(t, b, 0.15) }}>
      {lines.map((l, i) => {
        if (t < l.at) return <div key={i} style={{ height: (l.size ?? 132) * 1.02 }} />;
        const p = spring({ fps, frame: f - Math.round(l.at * fps), config: { damping: 18, stiffness: 170 } });
        return (
          <div key={i} style={{ height: (l.size ?? 132) * 1.02, display: "flex", alignItems: "center", overflow: "hidden" }}>
            <div style={{ fontFamily: MS, fontWeight: 900, fontSize: l.size ?? 132, lineHeight: 1, letterSpacing: -4, whiteSpace: "nowrap",
              color: l.box ? "#fff" : PLUM, background: l.box ? PLUM : "transparent", padding: l.box ? "4px 22px 10px" : 0, borderRadius: 18,
              transform: `translateY(${(1 - p) * 110}%)` }}>{l.text}</div>
          </div>
        );
      })}
    </div>
  );
};
const CapsWhite: React.FC<{ y?: number }> = ({ y = 1250 }) => {
  const { t } = useT();
  const gr = t < BROLL_END ? null : groupAt(t);
  if (!gr) return null;
  return (
    <div style={{ position: "absolute", top: y, width: 1080, display: "flex", justifyContent: "center", gap: 18, opacity: fadeOut(t, gr.end, 0.12) }}>
      {gr.g.map((i) => { const w = W(i); const p = ramp(t, w.start, 0.18);
        return <span key={i} style={{ fontFamily: MS, fontWeight: 800, fontSize: 58, color: "#fff", opacity: t < w.start ? 0 : p, transform: `scale(${0.9 + 0.1 * p})`, whiteSpace: "nowrap" }}>{w.text}</span>; })}
    </div>
  );
};
export const S1Kinetic: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage /><BRoll />
    <Stack a={0.08} b={1.58} top={330} lines={[{ text: "ШАШЫ", at: W(0).start }, { text: "ТҮСІП", at: W(1).start }, { text: "ЖҮРГЕН", at: W(2).start }, { text: "ҚЫЗДАР", at: W(3).start, box: true }]} />
    <Stack a={1.6} b={3.2} top={760} lines={[{ text: "ТЫҢДАҢЫЗ!", at: 1.6, box: true, size: 120 }]} />
    <Stack a={3.25} b={6.45} top={250} lines={[{ text: "ПРОБЛЕМАНЫ", at: W(6).start, size: 96 }, { text: "БІРГЕ", at: W(9).start, size: 96, box: true }, { text: "ШЕШЕМІЗ", at: W(10).start, size: 96 }]} />
    <Stack a={6.56} b={7.6} top={300} lines={[{ text: "БАРЛЫҚ", at: W(11).start, size: 110 }, { text: "АНАЛИЗДЕР", at: W(14).start, size: 110, box: true }]} />
    <CapsWhite />
    <Sfx at={0.08} src="calm_tap" /><Sfx at={1.24} src="calm_tap" /><Sfx at={1.6} src="calm_chime" v={0.04} /><Sfx at={5.24} src="calm_tap" /><Sfx at={6.56} src="calm_chime" v={0.04} />
  </AbsoluteFill>
);

// ═════════ 2 · NOTE: frosted "note" card with typed text, captions with a soft pill on the spoken word ═════════
const typed = (t: number, a: number, text: string, cps = 22) => text.slice(0, Math.max(0, Math.floor((t - a) * cps)));
const Note: React.FC<{ a: number; b: number; title: string; titleAt?: number; lines: { at: number; text: string }[]; top?: number }> = ({ a, b, title, titleAt, lines, top = 250 }) => {
  const { t, f, fps } = useT();
  if (t < a || t > b) return null;
  const p = spring({ fps, frame: f - Math.round(a * fps), config: { damping: 18, stiffness: 150 } });
  const caret = Math.floor(t * 2.5) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 80, top, width: 760, opacity: fadeOut(t, b, 0.15), transform: `translateY(${(1 - p) * 40}px) scale(${0.94 + 0.06 * p})`, transformOrigin: "left top" }}>
      <div style={{ background: "rgba(255,255,255,0.8)", backdropFilter: "blur(22px)", borderRadius: 36, padding: "30px 38px 34px", boxShadow: "0 22px 60px rgba(107,29,74,0.16)", border: "1.5px solid rgba(255,255,255,0.9)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: PLUM }} />
          <div style={{ fontFamily: MS, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: "rgba(107,29,74,0.6)" }}>ДӘРІГЕР КЕҢЕСІ</div>
        </div>
        <div style={{ fontFamily: MS, fontWeight: 900, fontSize: 62, letterSpacing: -2, color: PLUM, lineHeight: 1.05 }}>{typed(t, titleAt ?? a + 0.15, title, 26)}</div>
        {lines.map((l, i) => t >= l.at ? (
          <div key={i} style={{ fontFamily: MS, fontWeight: 600, fontSize: 38, color: "#3A2A33", marginTop: 12, display: "flex", gap: 14, alignItems: "center" }}>
            <span style={{ width: 22, height: 3, background: PLUM, borderRadius: 2, display: "inline-block" }} />
            {typed(t, l.at, l.text)}{caret && i === lines.filter((x) => t >= x.at).length - 1 ? <span style={{ color: PLUM }}>|</span> : null}
          </div>) : null)}
      </div>
    </div>
  );
};
const CapsPill: React.FC = () => {
  const { t } = useT();
  const gr = t < BROLL_END ? null : groupAt(t);
  if (!gr) return null;
  return (
    <div style={{ position: "absolute", top: 1240, width: 1080, display: "flex", justifyContent: "center", gap: 8, opacity: fadeOut(t, gr.end, 0.12) }}>
      {gr.g.map((i) => { const w = W(i); const cur = t >= w.start && t < w.end + 0.1; const p = ramp(t, w.start, 0.15);
        return <span key={i} style={{ fontFamily: MS, fontWeight: 800, fontSize: 56, padding: "6px 18px 10px", borderRadius: 18, whiteSpace: "nowrap",
          color: cur ? PLUM : "#fff", background: cur ? BLUSH : "transparent", opacity: t < w.start ? 0 : p }}>{w.text}</span>; })}
    </div>
  );
};
export const S2Note: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage /><BRoll />
    <Note a={0.08} b={3.2} top={880} title="Шашы түсіп жүрген қыздар" lines={[{ at: 1.6, text: "тыңдаңыз" }]} />
    <Note a={3.3} b={7.6} title="Шешімі бар" titleAt={3.4} lines={[{ at: 4.8, text: "біздің клиникада" }, { at: 5.24, text: "бірге шешеміз" }, { at: 6.56, text: "барлық анализдер" }]} />
    <CapsPill />
    <Sfx at={0.08} src="calm_tap" /><Sfx at={3.3} src="calm_tap" /><Sfx at={4.8} src="calm_tap" v={0.04} /><Sfx at={6.56} src="calm_tap" v={0.04} />
  </AbsoluteFill>
);

// ═════════ 3 · WINDOW: b-roll inside a rounded window on blush, which opens up into the doctor; TV lower third ═════════
const Window: React.FC = () => {
  const { t } = useT();
  if (t > BROLL_END + 0.6) return null;
  const open = interpolate(t, [BROLL_END - 0.1, BROLL_END + 0.5], [0, 1], { ...cl, easing: ease });
  const m = 80 * (1 - open), top = 700 * (1 - open), r = 44 * (1 - open);
  const titleO = 1 - open;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: BLUSH, opacity: 1 - open }} />
      <div style={{ position: "absolute", left: m, right: m, top, bottom: 300 * (1 - open), borderRadius: r, overflow: "hidden", opacity: 1 - open * 0.999 }}>
        <OffthreadVideo src={staticFile("media/broll.mp4")} muted style={{ width: 1080, height: 1920, objectFit: "cover", transform: `translateY(${-300 * (1 - open)}px) scale(${1 + t * 0.02})` }} />
      </div>
      <div style={{ position: "absolute", top: 270, left: 80, width: 920, opacity: titleO }}>
        {[["ШАШЫ ТҮСІП", 0], ["ЖҮРГЕН ҚЫЗДАР", 2]].map(([txt, wi], k) => { const p = ramp(t, W(wi as number).start, 0.4);
          return <div key={k} style={{ fontFamily: MS, fontWeight: 900, fontSize: 96, letterSpacing: -3, color: PLUM, lineHeight: 1.05, opacity: p, transform: `translateX(${(1 - p) * -30}px)` }}>{txt}</div>; })}
        <div style={{ marginTop: 18, display: "inline-block", fontFamily: MS, fontWeight: 800, fontSize: 32, letterSpacing: 6, color: "#fff", background: PLUM, borderRadius: 999, padding: "10px 28px", opacity: ramp(t, 1.6, 0.3) }}>ТЫҢДАҢЫЗ</div>
      </div>
    </AbsoluteFill>
  );
};
const Lower: React.FC<{ a: number; b: number; title: string; sub: string; subAt: number }> = ({ a, b, title, sub, subAt }) => {
  const { t } = useT();
  if (t < a || t > b) return null;
  const w = ramp(t, a, 0.45), s = ramp(t, subAt, 0.35);
  return (
    <div style={{ position: "absolute", left: 70, top: 1080, opacity: fadeOut(t, b, 0.15) }}>
      <div style={{ background: PLUM, borderRadius: 22, padding: "16px 32px 18px", clipPath: `inset(0 ${(1 - w) * 100}% 0 0 round 22px)` }}>
        <div style={{ fontFamily: MS, fontWeight: 900, fontSize: 64, letterSpacing: -2, color: "#fff", whiteSpace: "nowrap" }}>{title}</div>
      </div>
      <div style={{ display: "inline-block", marginTop: 8, background: BLUSH, borderRadius: 14, padding: "8px 22px", fontFamily: MS, fontWeight: 700, fontSize: 32, color: PLUM, opacity: s, transform: `translateY(${(1 - s) * -10}px)` }}>{sub}</div>
    </div>
  );
};
export const S3Window: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage />
    <Window />
    <Lower a={3.3} b={6.45} title="БІРГЕ ШЕШЕМІЗ" sub="біздің клиникада" subAt={4.8} />
    <Lower a={6.56} b={7.6} title="АНАЛИЗДЕР" sub="шашқа қатысты" subAt={7.5} />
    <CapsWhite y={1330} />
    <Sfx at={0.08} src="calm_air" v={0.07} /><Sfx at={3.2} src="calm_chime" v={0.04} /><Sfx at={3.3} src="calm_tap" /><Sfx at={6.56} src="calm_tap" />
  </AbsoluteFill>
);
