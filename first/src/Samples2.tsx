import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Captions, Card, Footage, Pal, PalCtx, Route, Row, Sfx, appear, cl, ease, mkCaps, pop, useT } from "./kit";
import { WORDS } from "./words";

export const SAMPLE2_LEN = 13 * 30;

export type Look = {
  pal: Pal;
  word: { font: string; weight: number; size: number; spacing: number; grad: string; glow: string; top: number };
  small: { font: string; weight: number; italic?: boolean; size: number; spacing: number; color: string; caps?: boolean };
};

const caps = mkCaps(WORDS, [
  [0, 1], [3], { i: [4, 5], style: "serif" },
  [6, 7], { i: [8], style: "shake" }, { i: [9], style: "shake" }, [10],
  [11, 12], [13], [14], [15], [16, 17], [18], [19], [20], [21], [22], [23],
], 13);

const ROUTE = { start: 7.04, fillFrom: 7.44, fillTo: 9.3, stopsAt: 8.9, active: [{ at: 9.44, step: 1 }], end: 99, labels: ["Әңгіме", "Анализ", "Кресло"] };

/** the glowing word behind the head: gradient fill, colour halo, light sweep, slow breathing */
export const GlowWord: React.FC<{ look: Look }> = ({ look }) => {
  const { t } = useT();
  if (t > 3.6) return null;
  const w = look.word;
  const a = appear(t, 0, 3.6, 0.2, 0.16);
  const word = "ГИНЕКОЛОГ";
  const sweep = interpolate(t, [0.7, 2.1], [-40, 140], cl); // light passes across the letters
  const breathe = 0.85 + 0.15 * Math.sin(t * 3.2);
  return (
    <div style={{ position: "absolute", top: w.top, width: 1080, textAlign: "center", opacity: a.o, filter: `blur(${a.po * 12}px)` }}>
      {word.split("").map((ch, i) => {
        const p = interpolate(t, [0.05 + i * 0.045, 0.55 + i * 0.045], [0, 1], { ...cl, easing: ease });
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 50}px)`, filter: `blur(${(1 - p) * 10}px)` }}>
            {/* glow layer */}
            <span style={{ position: "absolute", inset: 0, fontFamily: w.font, fontWeight: w.weight, fontSize: w.size, letterSpacing: w.spacing,
              color: "transparent", textShadow: w.glow, opacity: breathe }}>{ch}</span>
            {/* fill layer with moving shine */}
            <span style={{ position: "relative", fontFamily: w.font, fontWeight: w.weight, fontSize: w.size, letterSpacing: w.spacing,
              backgroundImage: `linear-gradient(105deg, transparent ${sweep - 14 - i * 6}%, rgba(255,255,255,0.95) ${sweep - i * 6}%, transparent ${sweep + 14 - i * 6}%), ${w.grad}`,
              WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{ch}</span>
          </span>
        );
      })}
    </div>
  );
};

export const Small: React.FC<{ look: Look }> = ({ look }) => {
  const { t } = useT();
  if (t < 0.5 || t > 3.6) return null;
  const sm = look.small;
  const a = appear(t, 0.5, 3.6, 0.35, 0.16);
  const line = interpolate(t, [0.5, 1.0], [0, 1], { ...cl, easing: ease });
  return (
    <div style={{ position: "absolute", top: look.word.top - 62, width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: a.o, filter: `blur(${(1 - a.pi) * 8}px)` }}>
      <div style={{ width: 90 * line, height: 2, background: sm.color, opacity: 0.6 }} />
      <div style={{ fontFamily: sm.font, fontWeight: sm.weight, fontStyle: sm.italic ? "italic" : "normal", fontSize: sm.size, letterSpacing: sm.spacing * (0.6 + 0.4 * a.pi), color: sm.color, textTransform: sm.caps ? "uppercase" : "none" }}>алғаш рет келгенде</div>
      <div style={{ width: 90 * line, height: 2, background: sm.color, opacity: 0.6 }} />
    </div>
  );
};

const make = (look: Look): React.FC<{ noCaptions?: boolean }> => ({ noCaptions }) => (
  <PalCtx.Provider value={look.pal}>
    <AbsoluteFill style={{ background: "#fff" }}>
      <Footage behind={<GlowWord look={look} />} matteUntil={3.6} />
      <Small look={look} />
      <Route {...ROUTE} />
      <Card start={10.3} end={99} label="1 · Әңгіме" top={430}>
        <Row at={10.32} icon="chair" text="Келіп отырасыз" sub="асықпай, тыныш" />
        <Row at={12.34} icon="chat" text="Шағымыңызды айтасыз" />
      </Card>
      {noCaptions ? null : <Captions caps={caps} y={1400} />}
      <Sfx at={0.05} src="whoosh" v={0.12} />
      <Sfx at={0.7} src="ding" v={0.08} />
      <Sfx at={8.9} src="pop" v={0.1} />
      <Sfx at={10.3} src="ding" v={0.1} />
      <Sfx at={12.34} src="pop" v={0.1} />
    </AbsoluteFill>
  </PalCtx.Provider>
);

const base = { blush: "", ivory: "#FFFFFF", wineSoft: "", rose: "" };

// 1 — rose light: Prata (classic didone) + Raleway
export const LookRose = make({
  pal: { ...base, wine: "#9A3C5C", dim: "rgba(154,60,92,0.28)", track: "rgba(154,60,92,0.16)", cardBg: "rgba(255,246,248,0.78)", cardBorder: "rgba(214,110,145,0.35)",
    shadow: "rgba(214,110,145,0.22)", halo: "rgba(232,130,165,0.25)", accentFont: "Raleway", accentItalic: true, accentWeight: 600, accentSize: 72, numFont: "Prata" },
  word: { font: "Prata", weight: 400, size: 132, spacing: 0, top: 360, grad: "linear-gradient(180deg, #F7A3BC 0%, #D9587F 55%, #B03C63 100%)",
    glow: "0 0 10px rgba(255,140,175,0.9), 0 0 34px rgba(255,120,160,0.7), 0 0 80px rgba(255,150,185,0.55)" },
  small: { font: "Raleway", weight: 500, size: 34, spacing: 10, color: "#9A3C5C", caps: true },
});

// 2 — champagne gold: Forum (roman capitals)
export const LookGold = make({
  pal: { ...base, wine: "#7A5A2E", dim: "rgba(122,90,46,0.28)", track: "rgba(184,140,80,0.22)", cardBg: "rgba(255,251,242,0.8)", cardBorder: "rgba(196,154,85,0.4)",
    shadow: "rgba(196,154,85,0.22)", halo: "rgba(230,190,110,0.3)", accentFont: "Forum", accentItalic: false, accentWeight: 400, accentSize: 84, accentCaps: true, numFont: "Forum" },
  word: { font: "Forum", weight: 400, size: 158, spacing: 4, top: 352, grad: "linear-gradient(180deg, #F6DC9E 0%, #D2A251 50%, #A2702E 100%)",
    glow: "0 0 14px rgba(255,205,120,0.95), 0 0 40px rgba(250,190,90,0.7), 0 0 90px rgba(255,215,140,0.6)" },
  small: { font: "Forum", weight: 400, size: 40, spacing: 12, color: "#7A5A2E", caps: true },
});

// 3 — soft sky / lavender: Raleway light + bold
export const LookSky = make({
  pal: { ...base, wine: "#3E4A8C", dim: "rgba(62,74,140,0.28)", track: "rgba(62,74,140,0.15)", cardBg: "rgba(246,248,255,0.8)", cardBorder: "rgba(130,150,230,0.35)",
    shadow: "rgba(110,130,220,0.2)", halo: "rgba(130,150,240,0.25)", accentFont: "Raleway", accentItalic: false, accentWeight: 500, accentSize: 80, numFont: "Raleway" },
  word: { font: "Raleway", weight: 700, size: 150, spacing: 2, top: 352, grad: "linear-gradient(180deg, #B3C2FF 0%, #6E80DC 55%, #47539F 100%)",
    glow: "0 0 10px rgba(140,165,255,0.9), 0 0 34px rgba(130,150,255,0.65), 0 0 80px rgba(170,185,255,0.55)" },
  small: { font: "Raleway", weight: 300, italic: true, size: 42, spacing: 4, color: "#3E4A8C" },
});

// ───────── RED + very bold (user's pick of direction) ─────────
const redPal = (font: string): Pal => ({
  ...base, wine: "#E0142A", dim: "rgba(224,20,42,0.3)", track: "rgba(224,20,42,0.16)", cardBg: "rgba(255,255,255,0.82)", cardBorder: "rgba(224,20,42,0.25)",
  shadow: "rgba(224,20,42,0.18)", halo: "rgba(255,60,80,0.22)", accentFont: font, accentItalic: true, accentWeight: 900, accentSize: 80, numFont: font, text: "#34465A",
});
export const redWord = (font: string, size: number, spacing: number) => ({
  font, weight: 900, size, spacing, top: 352,
  grad: "linear-gradient(180deg, #FF5A66 0%, #F01E30 50%, #C80F20 100%)",
  glow: "0 0 10px rgba(255,40,60,0.9), 0 0 34px rgba(255,30,50,0.7), 0 0 80px rgba(255,70,90,0.55)",
});
export const LookRedM = make({ pal: redPal("Montserrat"), word: redWord("Montserrat", 128, -4), small: { font: "Montserrat", weight: 900, size: 40, spacing: 4, color: "#E0142A", caps: true } });
export const LookRedR = make({ pal: redPal("Raleway"), word: redWord("Raleway", 140, -3), small: { font: "Raleway", weight: 900, size: 42, spacing: 4, color: "#E0142A", caps: true } });

// only ГИНЕКОЛОГ is red; everything else calm slate
const SLATE = "#34465A";
export const LookRedOnlyWord = make({
  pal: { ...base, wine: SLATE, dim: "rgba(52,70,90,0.3)", track: "rgba(52,70,90,0.16)", cardBg: "rgba(255,255,255,0.82)", cardBorder: "rgba(52,70,90,0.15)",
    shadow: "rgba(52,70,90,0.14)", halo: "rgba(52,70,90,0.14)", accentFont: "Montserrat", accentItalic: true, accentWeight: 900, accentSize: 80, numFont: "Montserrat", text: SLATE },
  word: redWord("Montserrat", 128, -4),
  small: { font: "Montserrat", weight: 900, size: 40, spacing: 4, color: SLATE, caps: true },
});
