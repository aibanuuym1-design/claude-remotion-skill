import React from "react";
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import "./theme";

export type Pal = { wine: string; wineSoft: string; rose: string; blush: string; ivory: string; dim: string; track: string; cardBg: string; cardBorder: string; shadow: string; halo: string; accentFont?: string; accentItalic?: boolean; accentWeight?: number; accentSize?: number; accentCaps?: boolean; labelFont?: string; numFont?: string; text?: string };
export const WINE: Pal = {
  wine: "#6E1E2A", wineSoft: "#8E3B47", rose: "#C98C93", blush: "#F3E1DF", ivory: "#FBF7F3",
  dim: "rgba(110,30,42,0.28)", track: "rgba(110,30,42,0.16)", cardBg: "rgba(251,247,243,0.74)",
  cardBorder: "rgba(110,30,42,0.14)", shadow: "rgba(110,30,42,0.14)", halo: "rgba(110,30,42,0.12)",
};
export const PalCtx = React.createContext<Pal>(WINE);
export const usePal = () => React.useContext(PalCtx);
export const C = WINE;
export const F = { serif: "Lora", sans: "Montserrat", ui: "Onest" };
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: f / fps, f, fps };
};

export const appear = (t: number, a: number, b: number, inD = 0.22, outD = 0.14) => {
  const pi = interpolate(t, [a, a + inD], [0, 1], { ...cl, easing: ease });
  const po = interpolate(t, [b - outD, b], [0, 1], { ...cl, easing: easeIn });
  return { o: pi * (1 - po), blur: (1 - pi) * 14 + po * 12, s: 0.93 + pi * 0.07 + po * 0.04, pi, po, on: t >= a && t <= b };
};

export const pop = (fps: number, f: number, at: number, damping = 13) =>
  spring({ fps, frame: f - Math.round(at * fps), config: { damping, stiffness: 200, mass: 0.6 } });

/** footage + optional foreground cut-out (for words behind the head) */
export const Footage: React.FC<{ behind?: React.ReactNode; matteUntil?: number; src?: string }> = ({ behind, matteUntil = 0, src = "media/v.mp4" }) => {
  const { f, t } = useT();
  const useMatte = behind && t < matteUntil;
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(src)} muted />
      {behind}
      {useMatte ? (
        <Img src={staticFile(`matte/f${String(Math.min(f + 1, 120)).padStart(3, "0")}.png`)}
          style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
      ) : null}
      <Audio src={staticFile("media/voice.wav")} />
    </AbsoluteFill>
  );
};

export const Sfx: React.FC<{ at: number; src: "pop" | "ding" | "whoosh"; v?: number }> = ({ at, src, v = 0.12 }) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.round(at * fps)} layout="none">
      <Audio src={staticFile(`sfx/${src}.wav`)} volume={v} />
    </Sequence>
  );
};

// ───────── captions: one word (or two) at a time, wine on the white coat ─────────
export type W = { text: string; start: number; end: number };
export type Cap = { words: W[]; start: number; end: number; style?: "sans" | "serif" | "shake"; y?: number; size?: number };

export const Captions: React.FC<{ caps: Cap[]; y?: number; color?: string; hide?: [number, number][] }> = ({ caps, y = 1400, color: colorP, hide = [] }) => {
  const C = usePal();
  const color = colorP ?? C.wine;
  const { t } = useT();
  if (hide.some(([a, b]) => t >= a && t < b)) return null;
  return (
    <>
      {caps.filter((c) => t >= c.start && t < c.end).map((c, i) => {
        const out = interpolate(t, [c.end - 0.08, c.end], [0, 1], cl);
        const serif = c.style === "serif" || c.style === "shake";
        return (
          <div key={i} style={{ position: "absolute", left: 40, width: 1000, top: (c.y ?? y) - 60, height: 120, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
            {c.words.map((w, j) => {
              const p = interpolate(t, [w.start, w.start + 0.14], [0, 1], { ...cl, easing: ease });
              // "shake": a nervous tremor that settles (fear → calm)
              const k = c.style === "shake" ? Math.max(0, 1 - (t - w.start) / 0.9) : 0;
              const sx = k * 5 * Math.sin(t * 70), sr = k * 1.6 * Math.sin(t * 53);
              return (
                <span key={j} style={{
                  fontFamily: serif ? (C.accentFont ?? F.serif) : F.sans,
                  fontStyle: serif && (C.accentItalic ?? true) ? "italic" : "normal",
                  fontWeight: serif ? (C.accentWeight ?? 600) : 800,
                  fontSize: c.size ?? (serif ? (C.accentSize ?? 84) : 62),
                  textTransform: serif && C.accentCaps ? "uppercase" : "none",
                  letterSpacing: serif ? -1 : -0.5,
                  color: out > 0 ? C.dim : color,
                  opacity: t < w.start ? 0 : p * (1 - out),
                  filter: `blur(${(1 - p) * 10 + out * 8}px)`,
                  transform: `translate(${sx}px, ${(1 - p) * 12}px) rotate(${sr}deg) scale(${0.94 + p * 0.06})`,
                  whiteSpace: "nowrap",
                }}>{w.text}</span>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

export const mkCaps = (words: W[], groups: (number[] | { i: number[]; style?: Cap["style"]; y?: number; size?: number })[], until = 99): Cap[] =>
  groups.map((g, k) => {
    const o = Array.isArray(g) ? { i: g } : g;
    const ws = o.i.map((i) => words[i]);
    const next = groups[k + 1];
    const nextStart = next ? words[(Array.isArray(next) ? next : next.i)[0]].start : until;
    const end = Math.min(nextStart, ws[ws.length - 1].end + 0.6);
    return { words: ws, start: ws[0].start, end, style: o.style, y: o.y, size: o.size };
  });

// ───────── line icons (drawn with a stroke) ─────────
export const Icon: React.FC<{ kind: "chair" | "chat" | "tube" | "bed" | "heart"; at: number; size?: number; color?: string }> = ({ kind, at, size = 96, color: colorP }) => {
  const C = usePal();
  const color = colorP ?? C.wine;
  const { t } = useT();
  const d = interpolate(t, [at, at + 0.7], [1, 0], { ...cl, easing: Easing.bezier(0.45, 0, 0.2, 1) });
  const paths: Record<string, string[]> = {
    chair: ["M32 12 v42", "M32 54 h40 a6 6 0 0 1 6 6 v4", "M24 54 h8", "M36 64 l-6 24", "M70 64 l6 24", "M32 12 h8 a4 4 0 0 1 4 4 v28"],
    chat: ["M16 22 h56 a8 8 0 0 1 8 8 v26 a8 8 0 0 1 -8 8 h-30 l-14 12 v-12 h-12 a8 8 0 0 1 -8 -8 v-26 a8 8 0 0 1 8 -8 z", "M30 40 h36", "M30 50 h22"],
    tube: ["M38 14 v52 a12 12 0 0 0 24 0 v-52", "M32 14 h36", "M38 46 h24"],
    bed: ["M14 60 h72", "M20 60 v18", "M80 60 v18", "M24 60 v-14 q0 -8 8 -8 h18 l18 -14 h12", "M86 24 v36"],
    heart: ["M50 80 l-26 -26 a16 16 0 0 1 26 -22 a16 16 0 0 1 26 22 z"],
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
      {paths[kind].map((p, i) => (
        <path key={i} d={p} fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={Math.min(1, d + i * 0.08)} />
      ))}
    </svg>
  );
};

/** route of the visit: a thin line that fills like a progress bar, then shows 3 stops */
export const Route: React.FC<{ start: number; fillFrom: number; fillTo: number; stopsAt: number; active: { at: number; step: number }[]; end: number; labels: string[]; y?: number; tone?: "wine" | "glass" }> = ({ start, fillFrom, fillTo, stopsAt, active, end, labels, y = 300, tone = "wine" }) => {
  const C = usePal();
  const { t, f, fps } = useT();
  if (t < start || t > end) return null;
  const a = appear(t, start, end, 0.3, 0.2);
  const fill = interpolate(t, [fillFrom, fillTo], [0, 1], { ...cl, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const cur = [...active].reverse().find((s) => t >= s.at);
  const W = 760, x0 = 160;
  const xs = [0, 0.5, 1].map((k) => x0 + k * W);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a.o, filter: `blur(${a.blur * 0.5}px)` }}>
      <div style={{ position: "absolute", left: x0, top: y - 2, width: W, height: 4, borderRadius: 2, background: C.track }} />
      <div style={{ position: "absolute", left: x0, top: y - 2, width: W * fill, height: 4, borderRadius: 2, background: C.wine }} />
      {xs.map((x, i) => {
        const p = pop(fps, f, stopsAt + i * 0.08, 12);
        const on = cur && cur.step === i + 1;
        const done = cur && cur.step > i + 1;
        const ps = on ? pop(fps, f, cur!.at, 9) : 1;
        const r = 30 * p * (on ? 0.9 + 0.22 * ps : 1);
        return (
          <React.Fragment key={i}>
            <div style={{
              position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%",
              background: on || done ? C.wine : C.ivory, border: `3px solid ${C.wine}`, boxSizing: "border-box",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: on || done ? C.ivory : C.wine, fontFamily: C.numFont ?? F.serif, fontStyle: C.numFont ? "normal" : "italic", fontWeight: 600, fontSize: 30 * p,
              boxShadow: on ? `0 0 0 10px ${C.halo}` : "none",
            }}>{i + 1}</div>
            <div style={{
              position: "absolute", left: x - 140, width: 280, top: y + 40, textAlign: "center",
              fontFamily: F.ui, fontWeight: 700, fontSize: 27, letterSpacing: 3, color: C.text ?? C.wine,
              opacity: p * (on ? 1 : 0.5), textTransform: "uppercase",
            }}>{labels[i]}</div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** frosted ivory card with a wine label on its top edge */
export const Card: React.FC<{ start: number; end: number; label: string; top?: number; children: React.ReactNode; tone?: "ivory" | "wine" }> = ({ start, end, label, top = 420, children, tone = "ivory" }) => {
  const C = usePal();
  const { t, f, fps } = useT();
  if (t < start || t > end) return null;
  const a = appear(t, start, end, 0.24, 0.14);
  const lp = pop(fps, f, start + 0.1, 12);
  const wine = tone === "wine";
  return (
    <div style={{ position: "absolute", left: 130, width: 820, top, opacity: a.o, filter: `blur(${a.blur}px)`, transform: `scale(${a.s})` }}>
      <div style={{
        borderRadius: 34, padding: "46px 44px 34px",
        background: wine ? C.wine : C.cardBg,
        backdropFilter: "blur(22px)", WebkitBackdropFilter: "blur(22px)",
        border: wine ? "1.5px solid rgba(255,255,255,0.25)" : `1.5px solid ${C.cardBorder}`,
        boxShadow: `0 24px 60px ${C.shadow}`,
      }}>{children}</div>
      <div style={{
        position: "absolute", top: -24, left: "50%", transform: `translateX(-50%) scale(${lp})`,
        background: wine ? C.ivory : C.wine, color: wine ? C.wine : C.ivory, borderRadius: 999, padding: "10px 28px",
        fontFamily: F.ui, fontWeight: 700, fontSize: 24, letterSpacing: 3, whiteSpace: "nowrap", textTransform: "uppercase",
      }}>{label}</div>
    </div>
  );
};

/** one row inside a card: icon draws, text blurs in */
export const Row: React.FC<{ at: number; icon: React.ComponentProps<typeof Icon>["kind"]; text: string; sub?: string; color?: string }> = ({ at, icon, text, sub, color: colorP }) => {
  const C = usePal();
  const color = colorP ?? C.text ?? C.wine;
  const { t } = useT();
  const p = interpolate(t, [at, at + 0.25], [0, 1], { ...cl, easing: ease });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: t < at ? 0 : p, filter: `blur(${(1 - p) * 10}px)`, transform: `translateX(${(1 - p) * 20}px)`, margin: "6px 0" }}>
      <Icon kind={icon} at={at} size={92} color={color} />
      <div>
        <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 44, color, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{text}</div>
        {sub ? <div style={{ fontFamily: C.accentFont ?? F.serif, fontStyle: (C.accentItalic ?? true) ? "italic" : "normal", fontSize: 34, color, opacity: 0.75 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** fit text into a width by measuring char count (approx) */
export const fitSize = (text: string, maxW: number, ratio: number, maxSize: number) => Math.min(maxSize, maxW / (text.length * ratio));
