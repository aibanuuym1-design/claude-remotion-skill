import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Footage, Sfx, W, cl, ease, pop, useT, Icon, PalCtx, WINE } from "./kit";
import { WORDS } from "./words";
import { GlowWord, Small, Look, redWord } from "./Samples2";

export const SAMPLE4_LEN = 13 * 30;
const SL = "#34465A";
const SL2 = "#5E7186";
const look: Look = { pal: { ...WINE, wine: SL, text: SL }, word: redWord("Montserrat", 128, -4), small: { font: "Montserrat", weight: 900, size: 40, spacing: 4, color: SL, caps: true } };

const GROUPS = [[0, 1], [3], [4, 5], [6, 7], [8], [9], [10], [11, 12], [13], [14], [15], [16, 17], [18], [19], [20], [21], [22], [23]];
const useGroup = () => {
  const { t } = useT();
  for (let k = 0; k < GROUPS.length; k++) {
    const g = GROUPS[k];
    const s = WORDS[g[0]].start, nx = GROUPS[k + 1] ? WORDS[GROUPS[k + 1][0]].start : 99;
    const end = Math.min(nx, WORDS[g[g.length - 1]].end + 0.6);
    if (t >= s && t < end) return { words: g.map((i) => WORDS[i]) as W[], s, end, idx: g };
  }
  return null;
};
const FEAR = new Set([8, 9]);
const STEPS = [
  { at: 9.44, end: 14.98, n: "01", title: "Әңгіме", items: [{ at: 10.32, t: "Келіп отырасыз", icon: "chair" as const }, { at: 12.34, t: "Шағымыңызды айтасыз", icon: "chat" as const }] },
  { at: 14.98, end: 16.88, n: "02", title: "Анализ", items: [{ at: 14.98, t: "Анализдерді көрсетесіз", icon: "tube" as const }] },
  { at: 16.88, end: 22.48, n: "03", title: "Кресло", items: [{ at: 17.98, t: "Креслоға жатасыз", icon: "bed" as const }] },
];
const useStep = () => { const { t } = useT(); return STEPS.find((s) => t >= s.at && t < s.end); };

// ═════════ 1. EDITORIAL: huge outline number + left-aligned bold caps captions, no cards ═════════
const EdCaptions: React.FC = () => {
  const { t } = useT();
  const g = useGroup();
  if (!g) return null;
  const out = interpolate(t, [g.end - 0.1, g.end], [0, 1], cl);
  return (
    <div style={{ position: "absolute", left: 96, top: 1300, width: 900, display: "flex", flexWrap: "wrap", gap: "0 22px", opacity: 1 - out }}>
      {g.words.map((w, j) => {
        const p = interpolate(t, [w.start, w.start + 0.22], [0, 1], { ...cl, easing: ease });
        const fear = FEAR.has(WORDS.indexOf(w));
        const k = fear ? Math.max(0, 1 - (t - w.start) / 0.9) : 0;
        return (
          <div key={j} style={{ overflow: "hidden", paddingTop: 6 }}>
            <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 78, lineHeight: 1, letterSpacing: -2, textTransform: "uppercase", color: SL,
              transform: `translateY(${(1 - p) * 100}%) translateX(${k * 6 * Math.sin(t * 70)}px)`, opacity: t < w.start ? 0 : 1, whiteSpace: "nowrap" }}>{w.text}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, top: -22, height: 6, width: 90 * interpolate(t, [g.s, g.s + 0.3], [0, 1], { ...cl, easing: ease }), background: SL, borderRadius: 3 }} />
    </div>
  );
};
const EdStep: React.FC = () => {
  const { t, f, fps } = useT();
  const st = useStep();
  if (!st || t < 10.2 && st.n === "01" && t < 9.44) return null;
  const p = interpolate(t, [st.at, st.at + 0.4], [0, 1], { ...cl, easing: ease });
  return (
    <div style={{ position: "absolute", right: 100, top: 250, width: 560, textAlign: "right" }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 200, lineHeight: 0.9, letterSpacing: 2, paddingRight: 8, color: "transparent", WebkitTextStroke: `3px ${SL}`,
        opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>{st.n}</div>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, letterSpacing: -1, color: SL, textTransform: "uppercase", marginTop: 6,
        clipPath: `inset(0 0 0 ${(1 - p) * 100}%)` }}>{st.title}</div>
      {st.items.map((it, i) => {
        const q = interpolate(t, [it.at, it.at + 0.3], [0, 1], { ...cl, easing: ease });
        return <div key={i} style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: 36, color: SL2, marginTop: 10, opacity: t < it.at ? 0 : q, transform: `translateX(${(1 - q) * 30}px)` }}>{it.t}</div>;
      })}
    </div>
  );
};
export const StyleEditorial: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage behind={<GlowWord look={look} />} matteUntil={3.6} />
    <Small look={look} />
    <EdStep />
    <EdCaptions />
    <Sfx at={0.05} src="whoosh" v={0.12} /><Sfx at={9.44} src="whoosh" v={0.1} /><Sfx at={10.32} src="pop" v={0.1} /><Sfx at={12.34} src="pop" v={0.1} />
  </AbsoluteFill>
);

// ═════════ 2. SOFT BAND: captions inside a slate band at the bottom, step tab on its top edge ═════════
const BandCaptions: React.FC<{ band?: string; tab?: string }> = ({ band = "rgba(52,70,90,0.9)", tab = SL }) => {
  const { t, f, fps } = useT();
  const g = useGroup();
  const st = useStep();
  const bandIn = interpolate(t, [0.1, 0.5], [0, 1], { ...cl, easing: ease });
  return (
    <div style={{ position: "absolute", left: 70, width: 940, top: 1330, height: 130, borderRadius: 32, background: band, backdropFilter: "blur(14px)",
      transform: `scaleX(${bandIn})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, boxShadow: "0 18px 40px rgba(52,70,90,0.2)" }}>
      {st ? (() => { const p = pop(fps, f, st.at, 12); return (
        <div style={{ position: "absolute", top: -34, left: 34, background: "#fff", color: tab, borderRadius: 999, padding: "10px 26px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 28, letterSpacing: 2, transform: `scale(${p})`, transformOrigin: "left bottom", boxShadow: "0 6px 18px rgba(52,70,90,0.18)" }}>
          {st.n} · {st.title.toUpperCase()}
        </div>); })() : null}
      {g ? g.words.map((w, j) => {
        const p = interpolate(t, [w.start, w.start + 0.16], [0, 1], { ...cl, easing: ease });
        const out = interpolate(t, [g.end - 0.08, g.end], [0, 1], cl);
        const fear = FEAR.has(WORDS.indexOf(w));
        const k = fear ? Math.max(0, 1 - (t - w.start) / 0.9) : 0;
        return <span key={j} style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 62, letterSpacing: -1, color: "#fff", opacity: t < w.start ? 0 : p * (1 - out), transform: `translate(${k * 5 * Math.sin(t * 70)}px, ${(1 - p) * 14}px)`, filter: `blur(${(1 - p) * 8}px)`, whiteSpace: "nowrap" }}>{w.text}</span>;
      }) : null}
    </div>
  );
};
const Chips: React.FC<{ ink?: string }> = ({ ink = SL }) => {
  const { t, f, fps } = useT();
  const st = useStep();
  if (!st) return null;
  return (
    <div style={{ position: "absolute", right: 70, top: 300, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 18 }}>
      {st.items.filter((it) => t >= it.at).map((it, i) => {
        const p = pop(fps, f, it.at, 13);
        return (
          <div key={it.t} style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(255,255,255,0.86)", backdropFilter: "blur(14px)", borderRadius: 26, padding: "12px 26px 12px 16px", transform: `scale(${p})`, transformOrigin: "right center", boxShadow: "0 12px 30px rgba(52,70,90,0.15)" }}>
            <PalCtx.Provider value={{ ...WINE, wine: ink }}><Icon kind={it.icon} at={it.at} size={56} color={ink} /></PalCtx.Provider>
            <span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 36, color: ink, whiteSpace: "nowrap" }}>{it.t}</span>
          </div>
        );
      })}
    </div>
  );
};
export const StyleBand: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage behind={<GlowWord look={look} />} matteUntil={3.6} />
    <Small look={look} />
    <Chips />
    <BandCaptions />
    <Sfx at={0.05} src="whoosh" v={0.12} /><Sfx at={9.44} src="pop" v={0.1} /><Sfx at={10.32} src="pop" v={0.1} /><Sfx at={12.34} src="pop" v={0.1} />
  </AbsoluteFill>
);

// ═════════ 3. FRAME: thin slate camera frame, counter 01/03 in the corner, centred bold captions ═════════
const Frame: React.FC = () => {
  const { t } = useT();
  const st = useStep();
  const d = interpolate(t, [3.5, 4.3], [0, 1], { ...cl, easing: ease });
  const L = 60, T = 230, R = 1020, B = 1560, c = 70;
  const corner = (x: number, y: number, sx: number, sy: number) => (
    <path d={`M${x + sx * c * d} ${y} H${x} V${y + sy * c * d}`} fill="none" stroke={SL} strokeWidth={5} strokeLinecap="round" />
  );
  const p = st ? interpolate(t, [st.at, st.at + 0.35], [0, 1], { ...cl, easing: ease }) : 0;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {corner(L, T, 1, 1)}{corner(R, T, -1, 1)}{corner(L, B, 1, -1)}{corner(R, B, -1, -1)}
      </svg>
      {st ? (
        <div style={{ position: "absolute", left: L + 30, top: T + 26, opacity: p }}>
          <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 30, letterSpacing: 4, color: SL2 }}>ҚАДАМ {st.n} / 03</div>
          <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 72, letterSpacing: -2, color: SL, textTransform: "uppercase", lineHeight: 1.05, transform: `translateY(${(1 - p) * 20}px)` }}>{st.title}</div>
          {st.items.map((it, i) => {
            const q = interpolate(t, [it.at, it.at + 0.3], [0, 1], { ...cl, easing: ease });
            return <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8, opacity: t < it.at ? 0 : q }}>
              <div style={{ width: 10, height: 10, borderRadius: 5, background: SL }} />
              <span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 42, color: SL }}>{it.t}</span></div>;
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
const CenterCaptions: React.FC = () => {
  const { t } = useT();
  const g = useGroup();
  if (!g) return null;
  const out = interpolate(t, [g.end - 0.08, g.end], [0, 1], cl);
  return (
    <div style={{ position: "absolute", top: 1360, width: 1080, display: "flex", justifyContent: "center", gap: 20 }}>
      {g.words.map((w, j) => {
        const p = interpolate(t, [w.start, w.start + 0.18], [0, 1], { ...cl, easing: ease });
        const fear = FEAR.has(WORDS.indexOf(w));
        const k = fear ? Math.max(0, 1 - (t - w.start) / 0.9) : 0;
        return <span key={j} style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 70, letterSpacing: -1.5, color: SL, opacity: t < w.start ? 0 : p * (1 - out), transform: `translate(${k * 6 * Math.sin(t * 70)}px, 0) scale(${1.25 - 0.25 * p})`, filter: `blur(${(1 - p) * 6}px)`, whiteSpace: "nowrap" }}>{w.text}</span>;
      })}
    </div>
  );
};
export const StyleFrame: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage behind={<GlowWord look={look} />} matteUntil={3.6} />
    <Small look={look} />
    <Frame />
    <CenterCaptions />
    <Sfx at={0.05} src="whoosh" v={0.12} /><Sfx at={9.44} src="whoosh" v={0.1} /><Sfx at={10.32} src="pop" v={0.1} /><Sfx at={12.34} src="pop" v={0.1} />
  </AbsoluteFill>
);

// ═════════ 2b. BAND in the blue palette ═════════
const INK = "#2C3E50";
const blueLook = (c1: string, c2: string, c3: string, glow: string): Look => ({
  pal: { ...WINE, wine: INK, text: INK },
  word: { font: "Montserrat", weight: 900, size: 128, spacing: -4, top: 352, grad: `linear-gradient(180deg, ${c1} 0%, ${c2} 50%, ${c3} 100%)`,
    glow: `0 0 10px rgba(${glow},0.85), 0 0 34px rgba(${glow},0.6), 0 0 80px rgba(${glow},0.45)` },
  small: { font: "Montserrat", weight: 900, size: 40, spacing: 4, color: INK, caps: true },
});
const makeBand = (lk: Look): React.FC => () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage behind={<GlowWord look={lk} />} matteUntil={3.6} />
    <Small look={lk} />
    <Chips ink={INK} />
    <BandCaptions band="rgba(26,54,93,0.86)" tab="#1A365D" />
    <Sfx at={0.05} src="whoosh" v={0.12} /><Sfx at={9.44} src="pop" v={0.1} /><Sfx at={10.32} src="pop" v={0.1} /><Sfx at={12.34} src="pop" v={0.1} />
  </AbsoluteFill>
);
export const BandDeep = makeBand(blueLook("#3F78BD", "#1D4E89", "#143A68", "60,120,200"));
export const BandSky = makeBand(blueLook("#63A0DE", "#2B6CB0", "#1F568F", "70,140,220"));
