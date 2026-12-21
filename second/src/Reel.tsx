import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile } from "remotion";
import { BLUSH, BRoll, BROLL_END, Footage, PLUM, Sfx, cl, ease, fadeOut, ramp, useT } from "./Samples";
import { WORDS } from "./words";

// Full reel — style 1 "kinetic": bold words stack one by one on the voice; plum + white; calm SFX; no music.
export const REEL_LEN = Math.round(16.5 * 30);
const W = (i: number) => WORDS[i];
const MS = "Montserrat";

type Line = { text: string; at: number; box?: boolean };
const Stack: React.FC<{ a: number; b: number; lines: Line[]; top: number; size?: number }> = ({ a, b, lines, top, size = 112 }) => {
  const { t, f, fps } = useT();
  if (t < a || t > b) return null;
  return (
    <div style={{ position: "absolute", top, left: 90, width: 900, opacity: fadeOut(t, b, 0.15) }}>
      {lines.map((l, i) => {
        if (t < l.at) return <div key={i} style={{ height: size * 1.04 }} />;
        const p = spring({ fps, frame: f - Math.round(l.at * fps), config: { damping: 18, stiffness: 170 } });
        return (
          <div key={i} style={{ height: size * 1.04, display: "flex", alignItems: "center", overflow: "hidden" }}>
            <div style={{ fontFamily: MS, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -4, whiteSpace: "nowrap",
              color: l.box ? "#fff" : PLUM, background: l.box ? PLUM : "transparent", padding: l.box ? "4px 22px 10px" : 0, borderRadius: 18,
              transform: `translateY(${(1 - p) * 110}%)` }}>{l.text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** second b-roll insert: brush close-up while she says "табылған проблемаңызды" */
const INSERT: [number, number] = [10.96, 12.26];
const Insert: React.FC = () => {
  const { t } = useT();
  const [a, b] = INSERT;
  if (t < a - 0.3 || t > b + 0.3) return null;
  const k = Math.min(interpolate(t, [a - 0.3, a], [0, 1], { ...cl, easing: ease }), interpolate(t, [b, b + 0.3], [1, 0], { ...cl, easing: ease }));
  return (
    <AbsoluteFill style={{ opacity: k, filter: `blur(${(1 - k) * 14}px)` }}>
      <OffthreadVideo src={staticFile("media/broll.mp4")} muted startFrom={Math.round(8.2 * 30)} style={{ transform: `scale(${1.12 + (t - a) * 0.03})`, transformOrigin: "40% 75%" }} />
    </AbsoluteFill>
  );
};

const GROUPS = [[0, 1], [2, 3], [4], [5, 6], [7, 8], [9, 10], [11, 12, 13], [14], [15, 16], [17], [18, 19], [20], [21], [22, 23], [24, 25]];
const HIDE: [number, number][] = [[0, BROLL_END], [INSERT[0] - 0.1, INSERT[1] + 0.1]];
const Captions: React.FC = () => {
  const { t } = useT();
  if (HIDE.some(([a, b]) => t >= a && t < b)) return null;
  for (let k = 0; k < GROUPS.length; k++) {
    const g = GROUPS[k];
    const s = W(g[0]).start, nx = GROUPS[k + 1] ? W(GROUPS[k + 1][0]).start : 99;
    const end = Math.min(nx, W(g[g.length - 1]).end + 0.6);
    if (t < s || t >= end) continue;
    return (
      <div style={{ position: "absolute", top: 1250, width: 1080, display: "flex", justifyContent: "center", gap: 18, opacity: fadeOut(t, end, 0.12) }}>
        {g.map((i) => { const w = W(i); const p = ramp(t, w.start, 0.18);
          return <span key={i} style={{ fontFamily: MS, fontWeight: 800, fontSize: 58, color: "#fff", opacity: t < w.start ? 0 : p, transform: `scale(${0.9 + 0.1 * p})`, whiteSpace: "nowrap" }}>{w.text}</span>; })}
      </div>
    );
  }
  return null;
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage />
    <BRoll />
    <Insert />
    {/* b-roll hook */}
    <Stack a={0.08} b={1.58} top={330} size={132} lines={[{ text: "ШАШЫ", at: W(0).start }, { text: "ТҮСІП", at: W(1).start }, { text: "ЖҮРГЕН", at: W(2).start }, { text: "ҚЫЗДАР", at: W(3).start, box: true }]} />
    <Stack a={1.6} b={3.2} top={760} size={120} lines={[{ text: "ТЫҢДАҢЫЗ!", at: 1.6, box: true }]} />
    {/* doctor: titles on the wall above her head (y 250–570) */}
    <Stack a={3.25} b={6.45} top={250} size={96} lines={[{ text: "ПРОБЛЕМАНЫ", at: W(6).start }, { text: "БІРГЕ", at: W(9).start, box: true }, { text: "ШЕШЕМІЗ", at: W(10).start }]} />
    <Stack a={6.56} b={10.85} top={250} size={96} lines={[{ text: "БАРЛЫҚ", at: W(11).start }, { text: "АНАЛИЗДЕР", at: W(14).start, box: true }, { text: "ОСЫ ЖЕРДЕ", at: W(15).start }]} />
    {/* brush insert */}
    <Stack a={10.96} b={12.26} top={880} size={110} lines={[{ text: "ТАБЫЛҒАН", at: W(18).start }, { text: "ПРОБЛЕМА", at: W(19).start, box: true }]} />
    <Stack a={12.3} b={14.1} top={300} size={100} lines={[{ text: "ШЕШЕМІЗ", at: W(20).start }, { text: "ЕМДЕЙМІЗ", at: W(21).start, box: true }]} />
    <Stack a={14.16} b={16.45} top={250} size={96} lines={[{ text: "ОСЫ ЖЕРДЕН", at: W(22).start }, { text: "МҮМКІНДІК", at: W(24).start, box: true }, { text: "БАР", at: W(25).start - 0.05 }]} />
    <Captions />
    {[0.08, 1.24, 5.24, 8.28, 11.48, 13.0, 15.0].map((a) => <Sfx key={a} at={a} src="calm_tap" v={0.05} />)}
    {[1.6, 6.56, 14.16].map((a) => <Sfx key={a} at={a} src="calm_chime" v={0.035} />)}
    <Sfx at={10.7} src="calm_air" v={0.06} />
  </AbsoluteFill>
);
