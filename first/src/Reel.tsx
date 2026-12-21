import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import { Footage, Icon, PalCtx, Sfx, W, WINE, cl, ease, pop, useT } from "./kit";
import { WORDS } from "./words";
import { GlowWord, Look, Small } from "./Samples2";

// Full reel — style 2 "band", palette: ink #2C3E50, accent #2B6CB0, band #1A365D @ 86%, Portra 400 @ 60% grade.
export const REEL_LEN = Math.round(29.3 * 30);

const INK = "#2C3E50";
const BAND = "rgba(26,54,93,0.86)";
const NAVY = "#1A365D";
const look: Look = {
  pal: { ...WINE, wine: INK, text: INK },
  word: { font: "Montserrat", weight: 900, size: 128, spacing: -4, top: 352, grad: "linear-gradient(180deg, #63A0DE 0%, #2B6CB0 50%, #1F568F 100%)",
    glow: "0 0 10px rgba(70,140,220,0.85), 0 0 34px rgba(70,140,220,0.6), 0 0 80px rgba(70,140,220,0.45)" },
  small: { font: "Montserrat", weight: 900, size: 40, spacing: 4, color: INK, caps: true },
};

// caption groups (indices into WORDS)
const GROUPS = [
  [0, 1], [3], [4, 5], [6, 7], [8], [9], [10], [11, 12], [13], [14],
  [15], [16, 17], [18], [19], [20], [21], [22], [23], [24],
  [25, 26], [27, 28], [29], [30, 31], [32],
  [33], [34], [35], [36], [37], [38], [39, 40],
];
const SHAKE = new Set([8, 9]); // ұялып, қорқып — tremble, then settle

const STEPS = [
  { at: 9.44, end: 14.98, n: "01", title: "ӘҢГІМЕ", items: [{ at: 10.32, t: "Осы жерге отырасыз", icon: "chair" as const }, { at: 12.34, t: "Шағымыңызды айтасыз", icon: "chat" as const }] },
  { at: 14.98, end: 16.88, n: "02", title: "АНАЛИЗ", items: [{ at: 15.05, t: "Анализдерді көрсетесіз", icon: "tube" as const }] },
  { at: 16.88, end: 22.48, n: "03", title: "ҚАРАУ", items: [{ at: 18.66, t: "Креслоға жатасыз", icon: "bed" as const }, { at: 21.24, t: "Ақырын қараймыз", icon: "heart" as const }] },
];

const useGroup = () => {
  const { t } = useT();
  for (let k = 0; k < GROUPS.length; k++) {
    const g = GROUPS[k];
    const s = WORDS[g[0]].start, nx = GROUPS[k + 1] ? WORDS[GROUPS[k + 1][0]].start : 99;
    const end = Math.min(nx, WORDS[g[g.length - 1]].end + 0.6);
    if (t >= s && t < end) return { words: g.map((i) => WORDS[i]) as W[], s, end };
  }
  return null;
};

const Band: React.FC = () => {
  const { t, f, fps } = useT();
  const g = useGroup();
  const st = STEPS.find((s) => t >= s.at && t < s.end);
  const bin = interpolate(t, [0.1, 0.5], [0, 1], { ...cl, easing: ease });
  const bout = interpolate(t, [28.9, 29.25], [0, 1], cl);
  // progress: thin light line inside the band, fills on "соңына дейін көріңіздер" and then follows the steps
  const prog = interpolate(t, [7.44, 9.3, 9.44, 22.48], [0, 0.25, 0.25, 1], cl);
  return (
    <div style={{ position: "absolute", left: 70, width: 940, top: 1330, height: 130, borderRadius: 32, background: BAND, backdropFilter: "blur(14px)",
      transform: `scaleX(${bin})`, opacity: 1 - bout, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, boxShadow: "0 18px 40px rgba(26,54,93,0.22)", overflow: "visible" }}>
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 14, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.14)", opacity: t > 7.3 ? 1 : 0 }}>
        <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 2, background: "rgba(255,255,255,0.75)" }} />
      </div>
      {st ? (() => { const p = pop(fps, f, st.at, 12); return (
        <div style={{ position: "absolute", top: -34, left: 34, background: "#fff", color: NAVY, borderRadius: 999, padding: "10px 26px", fontFamily: "Montserrat", fontWeight: 900, fontSize: 28, letterSpacing: 2, transform: `scale(${p})`, transformOrigin: "left bottom", boxShadow: "0 6px 18px rgba(26,54,93,0.18)" }}>
          {st.n} · {st.title}
        </div>); })() : null}
      {g ? g.words.map((w, j) => {
        const p = interpolate(t, [w.start, w.start + 0.16], [0, 1], { ...cl, easing: ease });
        const out = interpolate(t, [g.end - 0.08, g.end], [0, 1], cl);
        const k = SHAKE.has(WORDS.indexOf(w)) ? Math.max(0, 1 - (t - w.start) / 0.9) : 0;
        return <span key={j} style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 62, letterSpacing: -1, color: "#fff", opacity: t < w.start ? 0 : p * (1 - out),
          transform: `translate(${k * 5 * Math.sin(t * 70)}px, ${(1 - p) * 14}px) rotate(${k * 1.4 * Math.sin(t * 53)}deg)`, filter: `blur(${(1 - p) * 8}px)`, whiteSpace: "nowrap" }}>{w.text}</span>;
      }) : null}
    </div>
  );
};

const Chip: React.FC<{ at: number; text: string; icon: "chair" | "chat" | "tube" | "bed" | "heart"; out: number; origin?: string }> = ({ at, text, icon, out, origin = "right center" }) => {
  const { t, f, fps } = useT();
  if (t < at || t > out) return null;
  const p = pop(fps, f, at, 13);
  const o = interpolate(t, [out - 0.15, out], [1, 0], cl);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(255,255,255,0.88)", backdropFilter: "blur(14px)", borderRadius: 26, padding: "12px 26px 12px 16px",
      transform: `scale(${p})`, transformOrigin: origin, opacity: o, boxShadow: "0 12px 30px rgba(26,54,93,0.15)" }}>
      <PalCtx.Provider value={{ ...WINE, wine: INK }}><Icon kind={icon} at={at} size={56} color={INK} /></PalCtx.Provider>
      <span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 36, color: INK, whiteSpace: "nowrap" }}>{text}</span>
    </div>
  );
};

const StepChips: React.FC = () => {
  const { t } = useT();
  const st = STEPS.find((s) => t >= s.at && t < s.end);
  if (!st) return null;
  return (
    <div style={{ position: "absolute", right: 70, top: 300, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 18 }}>
      {st.items.map((it) => <Chip key={it.t} at={it.at} text={it.t} icon={it.icon} out={st.end} />)}
    </div>
  );
};

/** finale: the scared word from the start comes back calm and glowing */
const Calm: React.FC = () => {
  const { t } = useT();
  const a = 23.18, b = 29.1;
  if (t < a || t > b) return null;
  const word = "ҚОРЫҚПАҢЫЗДАР";
  const o = interpolate(t, [b - 0.3, b], [1, 0], cl);
  const sweep = interpolate(t, [23.6, 25.2], [-40, 140], cl);
  const breathe = 0.85 + 0.15 * Math.sin(t * 3.2);
  return (
    <div style={{ position: "absolute", top: 300, width: 1080, textAlign: "center", opacity: o }}>
      {word.split("").map((ch, i) => {
        const p = interpolate(t, [a + i * 0.035, a + 0.45 + i * 0.035], [0, 1], { ...cl, easing: ease });
        const st: React.CSSProperties = { fontFamily: "Montserrat", fontWeight: 900, fontSize: 78, letterSpacing: -2 };
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 10}px)` }}>
            <span style={{ ...st, position: "absolute", inset: 0, color: "transparent", textShadow: look.word.glow, opacity: breathe }}>{ch}</span>
            <span style={{ ...st, position: "relative", backgroundImage: `linear-gradient(105deg, transparent ${sweep - 14 - i * 5}%, rgba(255,255,255,0.95) ${sweep - i * 5}%, transparent ${sweep + 14 - i * 5}%), ${look.word.grad}`,
              WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{ch}</span>
          </span>
        );
      })}
    </div>
  );
};

const FinaleChips: React.FC = () => (
  <div style={{ position: "absolute", top: 1190, width: 1080, display: "flex", justifyContent: "center", gap: 14 }}>
    <Chip at={24.28} text="Нежно" icon="heart" out={29.1} origin="center" />
    <Chip at={25.22} text="Аккуратно" icon="heart" out={29.1} origin="center" />
    <Chip at={27.26} text="Ауыртпай" icon="heart" out={29.1} origin="center" />
  </div>
);

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage src="media/vg.mp4" behind={<GlowWord look={look} />} matteUntil={3.6} />
    <Small look={look} />
    <StepChips />
    <Calm />
    <FinaleChips />
    <Band />
    <Audio src={staticFile("music/bed_n.wav")} volume={0.22} />
    <Sfx at={0.05} src="whoosh" v={0.12} />
    {[9.44, 14.98, 16.88].map((a) => <Sfx key={a} at={a} src="whoosh" v={0.09} />)}
    {[10.32, 12.34, 15.05, 18.66, 21.24, 24.28, 25.22, 27.26].map((a) => <Sfx key={a} at={a} src="pop" v={0.09} />)}
    <Sfx at={23.18} src="ding" v={0.08} />
  </AbsoluteFill>
);
