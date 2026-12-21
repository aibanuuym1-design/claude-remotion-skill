import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile } from "remotion";
import { BLUSH, BRoll, BROLL_END, Footage, PLUM, Sfx, cl, ease, fadeOut, ramp, useT } from "./Samples";
import { WORDS } from "./words";

// Full reel — style 1 "kinetic": bold words stack one by one on the voice; plum + white; calm SFX; no music.
export const REEL_LEN = Math.round(17.6 * 30);
const SRC_END = 16.45; // the source clip ends here; its last frame is held for the address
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
const HIDE: [number, number][] = [[0, BROLL_END], [16.0, 99]];
const Captions: React.FC = () => {
  const { t } = useT();
  if (HIDE.some(([a, b]) => t >= a && t < b)) return null;
  for (let k = 0; k < GROUPS.length; k++) {
    const g = GROUPS[k];
    const s = W(g[0]).start, nx = GROUPS[k + 1] ? W(GROUPS[k + 1][0]).start : 99;
    const end = Math.min(nx, W(g[g.length - 1]).end + 0.6);
    if (t < s || t >= end) continue;
    return (
      <div style={{ position: "absolute", top: t >= INSERT[0] - 0.1 && t < INSERT[1] + 0.1 ? 1000 : 1250, width: 1080,
        ...(t >= INSERT[0] - 0.1 && t < INSERT[1] + 0.1 ? { left: 540, width: "auto", transform: "translateX(-50%)", background: "rgba(255,255,255,0.82)", backdropFilter: "blur(14px)", borderRadius: 999, padding: "10px 34px 14px" } : {}), display: "flex", justifyContent: "center", gap: 18, opacity: fadeOut(t, end, 0.12) }}>
        {g.map((i) => { const w = W(i); const p = ramp(t, w.start, 0.18);
          const onInsert = t >= INSERT[0] - 0.1 && t < INSERT[1] + 0.1;
          return <span key={i} style={{ fontFamily: MS, fontWeight: 800, fontSize: 58, color: onInsert ? PLUM : "#fff", opacity: t < w.start ? 0 : p, transform: `scale(${0.9 + 0.1 * p})`, whiteSpace: "nowrap" }}>{w.text}</span>; })}
      </div>
    );
  }
  return null;
};

/** hold the last frame after the clip ends (slow push-in) */
const Hold: React.FC = () => {
  const { t } = useT();
  if (t < SRC_END - 0.05) return null;
  return <AbsoluteFill><Img src={staticFile("media/last.png")} style={{ width: 1080, height: 1920, transform: `scale(${1 + (t - SRC_END) * 0.012})` }} /></AbsoluteFill>;
};

/** clinic address card with a drawn map pin */
const Address: React.FC = () => {
  const { t, f, fps } = useT();
  const a = W(15).start; // appears on "осы жерден" and stays to the end
  if (t < a) return null;
  const p = spring({ fps, frame: f - Math.round(a * fps), config: { damping: 18, stiffness: 150 } });
  const pin = interpolate(t, [a + 0.15, a + 0.9], [1, 0], { ...cl, easing: ease });
  const l1 = ramp(t, a + 0.25, 0.4), l2 = ramp(t, a + 0.5, 0.4);
  return (
    <div style={{ position: "absolute", top: 1365, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26, background: "rgba(255,255,255,0.86)", backdropFilter: "blur(18px)", borderRadius: 40, padding: "30px 46px 32px 34px",
        boxShadow: "0 20px 50px rgba(107,29,74,0.18)", transform: `translateY(${(1 - p) * 60}px) scale(${0.92 + 0.08 * p})`, opacity: Math.min(1, p * 1.4) * (1 - Math.min(interpolate(t, [INSERT[0] - 0.25, INSERT[0]], [0, 1], cl), interpolate(t, [INSERT[1], INSERT[1] + 0.3], [1, 0], cl))) }}>
        <div style={{ width: 92, height: 92, borderRadius: 46, background: PLUM, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width={54} height={54} viewBox="0 0 24 24">
            <path d="M12 22s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" fill="none" stroke="#fff" strokeWidth={2} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={pin} />
            <circle cx={12} cy={10} r={2.6} fill="none" stroke="#fff" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={pin} />
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: MS, fontWeight: 700, fontSize: 36, color: "rgba(107,29,74,0.75)", opacity: l1, transform: `translateX(${(1 - l1) * 16}px)` }}>Астана қаласы</div>
          <div style={{ fontFamily: MS, fontWeight: 900, fontSize: 58, letterSpacing: -1.5, color: PLUM, opacity: l2, transform: `translateX(${(1 - l2) * 16}px)`, whiteSpace: "nowrap" }}>Роза Бағланова 4</div>
        </div>
      </div>
    </div>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage />
    <Hold />
    <BRoll />
    <Insert />
    {/* only 4 titles: hook, the promise, the tests, the ending */}
    <Stack a={0.08} b={3.2} top={330} size={132} lines={[{ text: "ШАШЫ", at: W(0).start }, { text: "ТҮСІП", at: W(1).start }, { text: "ЖҮРГЕН", at: W(2).start }, { text: "ҚЫЗДАР", at: W(3).start, box: true }]} />
    <Stack a={5.24} b={6.45} top={300} size={100} lines={[{ text: "БІРГЕ", at: W(9).start, box: true }, { text: "ШЕШЕМІЗ", at: W(10).start }]} />
    <Stack a={8.28} b={10.85} top={300} size={100} lines={[{ text: "АНАЛИЗДЕР", at: W(14).start, box: true }, { text: "ОСЫ ЖЕРДЕ", at: W(15).start }]} />
    <Stack a={15.0} b={17.6} top={360} size={100} lines={[{ text: "МҮМКІНДІК БАР", at: W(24).start, box: true }]} />
    <Address />
    <Captions />
    {[0.08, 1.24, 5.24, 8.28].map((a) => <Sfx key={a} at={a} src="calm_tap" v={0.05} />)}
    {[15.0].map((a) => <Sfx key={a} at={a} src="calm_chime" v={0.035} />)}
    <Sfx at={9.06} src="calm_tap" v={0.05} />
    <Sfx at={10.7} src="calm_air" v={0.06} />
  </AbsoluteFill>
);
