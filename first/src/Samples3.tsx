import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Card, Footage, Pal, PalCtx, Route, Row, Sfx, W, cl, ease, useT } from "./kit";
import { WORDS } from "./words";
import { LookRedOnlyWord } from "./Samples2";

export const SAMPLE3_LEN = 13 * 30;
const RED = "#1F2C3A"; // accent words: deeper slate (red is kept only for ГИНЕКОЛОГ)
const KEY = new Set([4, 5, 8, 9, 13, 15, 21, 23, 28, 34, 38]); // words that turn red

type Mode = "glass" | "marker" | "karaoke";
type Grp = number[];
// short groups for glass/marker; longer phrases for karaoke
const SHORT: Grp[] = [[0, 1], [3], [4, 5], [6, 7], [8], [9], [10], [11, 12], [13], [14], [15], [16, 17], [18], [19], [20], [21], [22], [23]];
const LONG: Grp[] = [[0, 1, 2, 3], [4, 5], [6, 7, 8], [9, 10], [11, 12, 13, 14], [15], [16, 17, 18], [19, 20], [21, 22], [23, 24]];

const Subs: React.FC<{ mode: Mode; calm: string }> = ({ mode, calm }) => {
  const { t } = useT();
  const groups = mode === "karaoke" ? LONG : SHORT;
  const gi = groups.findIndex((g, k) => {
    const s = WORDS[g[0]].start, nx = groups[k + 1] ? WORDS[groups[k + 1][0]].start : 99;
    return t >= s && t < Math.min(nx, WORDS[g[g.length - 1]].end + 0.6);
  });
  if (gi < 0) return null;
  const g = groups[gi];
  const s0 = WORDS[g[0]].start;
  const nx = groups[gi + 1] ? WORDS[groups[gi + 1][0]].start : 99;
  const end = Math.min(nx, WORDS[g[g.length - 1]].end + 0.6);
  const pin = interpolate(t, [s0, s0 + 0.18], [0, 1], { ...cl, easing: ease });
  const pout = interpolate(t, [end - 0.1, end], [0, 1], cl);
  const words: W[] = g.map((i) => WORDS[i]);

  if (mode === "glass") {
    // frosted white pill, calm slate text, key word red
    return (
      <div style={{ position: "absolute", top: 1340, width: 1080, display: "flex", justifyContent: "center", opacity: pin * (1 - pout), transform: `translateY(${(1 - pin) * 14}px) scale(${0.96 + pin * 0.04})` }}>
        <div style={{ display: "flex", gap: 18, padding: "16px 34px", borderRadius: 999, background: "rgba(255,255,255,0.62)", backdropFilter: "blur(16px)", border: "1.5px solid rgba(255,255,255,0.9)", boxShadow: "0 10px 30px rgba(52,70,90,0.12)" }}>
          {words.map((w, j) => {
            const p = interpolate(t, [w.start, w.start + 0.14], [0, 1], { ...cl, easing: ease });
            const key = KEY.has(WORDS.indexOf(w));
            return <span key={j} style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 56, letterSpacing: -0.5, color: key ? RED : calm, opacity: t < w.start ? 0 : p, filter: `blur(${(1 - p) * 8}px)`, whiteSpace: "nowrap" }}>{w.text}</span>;
          })}
        </div>
      </div>
    );
  }
  if (mode === "marker") {
    // calm slate words; key word red with a thin red line drawn under it
    return (
      <div style={{ position: "absolute", top: 1345, width: 1080, display: "flex", justifyContent: "center", gap: 20, opacity: 1 - pout, filter: `blur(${pout * 8}px)` }}>
        {words.map((w, j) => {
          const p = interpolate(t, [w.start, w.start + 0.14], [0, 1], { ...cl, easing: ease });
          const key = KEY.has(WORDS.indexOf(w));
          const m = interpolate(t, [w.start + 0.08, w.start + 0.45], [0, 1], { ...cl, easing: ease });
          return (
            <span key={j} style={{ position: "relative", fontFamily: "Montserrat", fontWeight: 800, fontStyle: key ? "italic" : "normal", fontSize: key ? 68 : 62, letterSpacing: -0.5, color: key ? RED : calm, opacity: t < w.start ? 0 : p, transform: `translateY(${(1 - p) * 12}px)`, filter: `blur(${(1 - p) * 8}px)`, whiteSpace: "nowrap" }}>
              {w.text}
              {key ? <span style={{ position: "absolute", left: 0, bottom: -6, height: 5, width: `${m * 100}%`, background: RED, borderRadius: 3 }} /> : null}
            </span>
          );
        })}
      </div>
    );
  }
  // karaoke: whole phrase in calm light tone, spoken words fill to calm dark, current word red
  return (
    <div style={{ position: "absolute", top: 1330, left: 90, width: 900, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px", opacity: pin * (1 - pout), transform: `translateY(${(1 - pin) * 14}px)` }}>
      {words.map((w, j) => {
        const cur = t >= w.start && t < w.end;
        const done = t >= w.end;
        const s = cur ? 1 + 0.1 * Math.min(1, (t - w.start) / 0.1) : 1;
        return <span key={j} style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 58, letterSpacing: -0.5, color: cur ? RED : done ? calm : "rgba(52,70,90,0.35)", transform: `scale(${s})`, display: "inline-block", whiteSpace: "nowrap" }}>{w.text}</span>;
      })}
    </div>
  );
};

const pal: Pal = {
  blush: "", ivory: "#FFFFFF", wineSoft: "", rose: "", wine: "#34465A", dim: "rgba(52,70,90,0.3)", track: "rgba(52,70,90,0.18)", cardBg: "rgba(255,255,255,0.82)",
  cardBorder: "rgba(52,70,90,0.15)", shadow: "rgba(52,70,90,0.14)", halo: "rgba(255,60,80,0.2)", accentFont: "Montserrat", accentItalic: true, accentWeight: 900, numFont: "Montserrat",
};

/** reuse the red hook + route from LookRedM, swap the captions */
const make = (mode: Mode, calm: string): React.FC => () => (
  <AbsoluteFill>
    <LookRedOnlyWord noCaptions />
    <PalCtx.Provider value={pal}><Subs mode={mode} calm={calm} /></PalCtx.Provider>
  </AbsoluteFill>
);
export const SubGlass = make("glass", "#34465A");
export const SubMarker = make("marker", "#34465A");
export const SubKaraoke = make("karaoke", "#34465A");
