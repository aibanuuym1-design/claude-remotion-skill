/**
 * RulesReel — "N правил" talking-head Reel template (Remotion 4, 1080×1920).
 *
 * Style: one static talking-head shot, dark moody grade; on top of it
 *   - hook: huge red condensed word behind/over the head + white-outlined red pill
 *   - word-by-word white subtitles at chest height (blur-in, grey blur-out)
 *   - step dots 1…N at the top, active dot red
 *   - frosted-glass rule card with a red label pill on its top edge,
 *     a "bad" state (✕) that morphs into a "good" state (✓)
 *   - big demo words (white / accent serif red / red neon)
 *   - red "safe zone" frame with a notch for the platform UI
 *   - comment-box CTA: typing a keyword, send, posted comment
 *
 * Everything is driven by one `ReelData` object (see timeline.example.json).
 * All times are in SECONDS of the source video; frames are derived from fps.
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadUi } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadDisplay } from "@remotion/google-fonts/Oswald";
import { loadFont as loadSerif } from "@remotion/google-fonts/PTSerif";

const SUBSETS = ["latin", "cyrillic", "cyrillic-ext"] as const;
loadUi("normal", { weights: ["500", "600", "700", "800"], subsets: [...SUBSETS] });
loadDisplay("normal", { weights: ["700"], subsets: [...SUBSETS] });
loadSerif("italic", { weights: ["700"], subsets: [...SUBSETS] });

// ───────────────────────────── theme ─────────────────────────────
export const THEME = {
  red: "#E3121B",
  redGlow: "rgba(227,18,27,0.65)",
  redTint: "rgba(150,0,8,0.62)",
  green: "#22C55E",
  white: "#FFFFFF",
  dimWord: "rgba(255,255,255,0.38)",
  glassFill: "rgba(255,255,255,0.07)",
  glassFillBottom: "rgba(255,255,255,0.03)",
  glassBorder: "rgba(255,255,255,0.24)",
  // reference looks like Gilroy ExtraBold (commercial). Montserrat 800 is the free stand-in;
  // if you have Gilroy, load it with @font-face + staticFile and put its name here.
  fontSub: "Montserrat",
  fontUi: "Montserrat",
  fontDisplay: "Oswald",            // tall condensed red hook / neon words
  fontSerif: "PT Serif",            // bold italic accent word ("арзан")
  ease: Easing.bezier(0.16, 1, 0.3, 1),
  easeIn: Easing.bezier(0.7, 0, 0.84, 0),
  // layout (1080×1920)
  dotsY: 216,
  cardTop: 284,
  cardW: 820,
  cardH: 248,
  subY: 1213,
} as const;

// ───────────────────────────── data types ─────────────────────────────
export type Word = { text: string; start: number; end: number };

export type Caption = {
  /** words shown together; each pops in at its own `start` */
  words: Word[];
  start: number;
  end: number;
  x?: number; // centre x, default 540
  y?: number; // centre y, default THEME.subY
  size?: number; // default 64
};

export type CardLine = {
  text: string;
  size?: number; // px, default 34
  weight?: number; // default 700
  tracking?: number; // letter-spacing px
  font?: "ui" | "sub" | "serif" | "script";
  /** absolute second this line appears (default: state.at + i*0.25) */
  at?: number;
  /** draws a red bar after the text (marks a bad line break / empty tail) */
  bar?: boolean;
};

export type CardState = {
  at: number;
  lines: CardLine[];
  lineGap?: number; // px between lines, default 8
  verdict?: { at: number; ok: boolean };
};

export type Rule = {
  label: string; // red pill text, e.g. "Негізгі шрифттар"
  /** which dot is active (1-based). Default: previous card's step + 1. Two cards can share a step. */
  step?: number;
  start: number;
  end: number;
  states: CardState[];
};

export type BigWord = {
  text: string;
  start: number;
  end: number;
  y: number;
  x?: number;
  size?: number;
  style: "white" | "serifRed" | "neonRed";
  /** optional move: [atSecond, newY] */
  moveTo?: [number, number];
};

export type ReelData = {
  video: string; // file in public/ — raw talking-head footage (png/jpg also accepted for layout tests)
  /** separate voice track in public/ (only if `video` has no audio, e.g. a still plate) */
  audio?: string;
  durationSec: number;
  steps: number; // number of dots (rules)
  hook?: { text: string; pill?: string; pillAt?: number; start: number; end: number; y?: number };
  captions: Caption[];
  rules: Rule[]; // each card lights dot `step` (default: previous step + 1)
  dotsStart?: number;
  dotsEnd?: number;
  bigWords?: BigWord[];
  safeZone?: { start: number; end: number };
  comment?: {
    start: number;
    end: number;
    typeAt: number;
    text: string;
    sendAt: number;
    user?: string;
    placeholder?: string;
  };
  /** captions are hidden while any of these intervals is active */
  hideCaptions?: [number, number][];
};

// ───────────────────────────── helpers ─────────────────────────────
const useSec = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: f / fps, fps, f };
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** blur + fade + scale in at `start`, out at `end`. Out is faster than in. */
const appear = (t: number, start: number, end: number, inDur = 0.2, outDur = 0.12) => {
  const pin = interpolate(t, [start, start + inDur], [0, 1], { ...clamp, easing: THEME.ease });
  const pout = interpolate(t, [end - outDur, end], [0, 1], { ...clamp, easing: THEME.easeIn });
  const opacity = pin * (1 - pout);
  const blur = (1 - pin) * 14 + pout * 14;
  const scale = 0.92 + pin * 0.08 + pout * 0.05;
  return { opacity, blur, scale, visible: t >= start && t <= end };
};

const pop = (fps: number, frame: number, startSec: number, damping = 12) =>
  spring({ fps, frame: frame - Math.round(startSec * fps), config: { damping, stiffness: 220, mass: 0.6 } });

// ───────────────────────────── components ─────────────────────────────

export const Subtitles: React.FC<{ captions: Caption[]; hide?: [number, number][] }> = ({ captions, hide = [] }) => {
  const { t } = useSec();
  if (hide.some(([a, b]) => t >= a && t <= b)) return null;
  // several captions may be on screen at once (e.g. a line above + a line below a big accent word)
  const active = captions.filter((c) => t >= c.start && t <= c.end);
  return (
    <>
      {active.map((cap, ci) => (
        <CaptionLine key={`${cap.start}-${ci}`} cap={cap} t={t} />
      ))}
    </>
  );
};

const CaptionLine: React.FC<{ cap: Caption; t: number }> = ({ cap, t }) => {
  // the outgoing word greys + blurs out in the last 0.07 s — it never overlaps the next word
  const out = interpolate(t, [cap.end - 0.07, cap.end], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: (cap.x ?? 540) - 500,
        width: 1000,
        top: (cap.y ?? THEME.subY) - 50,
        height: 100,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 22,
      }}
    >
      {cap.words.map((w, i) => {
        const p = interpolate(t, [w.start, w.start + 0.13], [0, 1], { ...clamp, easing: THEME.ease });
        // not-yet-spoken words keep their slot (invisible) so the line never re-centres
        return (
          <span
            key={i}
            style={{
              fontFamily: THEME.fontSub,
              fontWeight: 800,
              fontSize: cap.size ?? 64,
              letterSpacing: -1,
              color: out > 0 ? THEME.dimWord : THEME.white,
              opacity: t < w.start ? 0 : p * (1 - out),
              filter: `blur(${(1 - p) * 10 + out * 8}px)`,
              transform: `translateY(${(1 - p) * 10}px) scale(${0.94 + p * 0.06})`,
              whiteSpace: "nowrap",
              // soft separation only — no hard dark shadow
              textShadow: "0 2px 18px rgba(0,0,0,0.35)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

export const HookTitle: React.FC<NonNullable<ReelData["hook"]> & { foreground?: React.ReactNode }> = ({
  text,
  pill,
  pillAt,
  start,
  end,
  y = 472,
  foreground,
}) => {
  const { t, fps, f } = useSec();
  if (t < start || t > end) return null;
  const a = appear(t, start, end, 0.18, 0.1);
  const ps = pillAt != null ? pop(fps, f, pillAt) : 0;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: y - 150,
          width: "100%",
          textAlign: "center",
          fontFamily: THEME.fontDisplay,
          fontWeight: 700,
          fontSize: 250,
          lineHeight: 1,
          letterSpacing: -4,
          color: THEME.red,
          textShadow: `0 0 28px ${THEME.redGlow}, 0 0 70px rgba(227,18,27,0.35)`,
          transform: `scale(${a.scale}) scaleY(1.12)`,
          opacity: a.opacity,
          filter: `blur(${a.blur}px)`,
        }}
      >
        {text}
      </div>
      {/* optional person cut-out (alpha webm) so the head sits IN FRONT of the title */}
      {foreground}
      {pill && ps > 0.01 ? (
        <div
          style={{
            position: "absolute",
            top: y - 32,
            left: 540,
            transform: `translateX(-50%) scale(${ps})`,
            opacity: a.opacity,
            background: THEME.red,
            border: "4px solid #fff",
            borderRadius: 999,
            padding: "6px 26px 9px",
            fontFamily: THEME.fontUi,
            fontWeight: 700,
            fontSize: 36,
            color: "#fff",
            boxShadow: `0 0 26px ${THEME.redGlow}`,
            whiteSpace: "nowrap",
          }}
        >
          {pill}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const StepDots: React.FC<{ count: number; active: number; start: number; end: number; activeSince: number }> = ({
  count,
  active,
  start,
  end,
  activeSince,
}) => {
  const { t, fps, f } = useSec();
  if (t < start || t > end) return null;
  const D = 44;
  const GAP = 16;
  const total = count * D + (count - 1) * GAP;
  const out = interpolate(t, [end - 0.12, end], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: THEME.dotsY - D / 2, left: 540 - total / 2, display: "flex", gap: GAP }}>
      {Array.from({ length: count }, (_, i) => {
        const p = interpolate(t, [start + i * 0.04, start + i * 0.04 + 0.2], [0, 1], { ...clamp, easing: THEME.ease });
        const isActive = i + 1 === active;
        const s = isActive ? 0.85 + 0.15 * pop(fps, f, activeSince, 9) : 1;
        return (
          <div
            key={i}
            style={{
              width: D,
              height: D,
              borderRadius: 999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: THEME.fontUi,
              fontWeight: 600,
              fontSize: 20,
              color: "#fff",
              background: isActive ? THEME.red : "rgba(0,0,0,0.35)",
              border: isActive ? "2px solid rgba(255,255,255,0.55)" : "2px solid rgba(255,255,255,0.32)",
              boxShadow: isActive ? `0 0 22px ${THEME.redGlow}` : "none",
              opacity: p * (1 - out),
              filter: `blur(${(1 - p) * 6 + out * 6}px)`,
              transform: `scale(${(0.7 + p * 0.3) * s})`,
            }}
          >
            {i + 1}
          </div>
        );
      })}
    </div>
  );
};

const lineFont = (l: CardLine) =>
  l.font === "serif"
    ? `italic 700 ${l.size ?? 34}px "${THEME.fontSerif}"`
    : l.font === "sub"
      ? `800 ${l.size ?? 34}px "${THEME.fontSub}"`
      : `${l.weight ?? 700} ${l.size ?? 34}px "${THEME.fontUi}"`;

const Verdict: React.FC<{ ok: boolean; at: number; until: number }> = ({ ok, at, until }) => {
  const { t, fps, f } = useSec();
  if (t < at || t > until) return null;
  const s = pop(fps, f, at, 10);
  const out = interpolate(t, [until - 0.08, until], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: -22,
        width: 44,
        height: 44,
        marginLeft: -22,
        borderRadius: 999,
        background: ok ? THEME.green : THEME.red,
        border: "3px solid rgba(255,255,255,0.85)",
        boxShadow: `0 0 18px ${ok ? "rgba(34,197,94,0.6)" : THEME.redGlow}`,
        transform: `scale(${s * out})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        {ok ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
      </svg>
    </div>
  );
};

export const RuleCard: React.FC<{ rule: Rule }> = ({ rule }) => {
  const { t, fps, f } = useSec();
  // a rule with no states is "dot only": it lights its step, the demo happens in the frame
  if (t < rule.start || t > rule.end || rule.states.length === 0) return null;
  const a = appear(t, rule.start, rule.end, 0.25, 0.15);
  const labelS = pop(fps, f, rule.start + 0.12, 11);
  const idx = rule.states.reduce((acc, s, i) => (t >= s.at ? i : acc), -1);
  const state = idx >= 0 ? rule.states[idx] : null;
  const nextAt = rule.states[idx + 1]?.at ?? rule.end;
  return (
    <div
      style={{
        position: "absolute",
        top: THEME.cardTop,
        left: 540 - THEME.cardW / 2,
        width: THEME.cardW,
        height: THEME.cardH,
        opacity: a.opacity,
        transform: `scale(${a.scale})`,
        filter: `blur(${a.blur}px)`,
      }}
    >
      {/* glass */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 30,
          background: `linear-gradient(180deg, ${THEME.glassFill}, ${THEME.glassFillBottom})`,
          border: `2px solid ${THEME.glassBorder}`,
          backdropFilter: "blur(22px) saturate(1.2)",
          WebkitBackdropFilter: "blur(22px) saturate(1.2)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25), 0 20px 60px rgba(0,0,0,0.35)",
        }}
      />
      {/* content of the current state, cross-faded with blur */}
      {state ? (
        <div
          key={idx}
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: state.lineGap ?? 8,
            padding: "0 60px",
          }}
        >
          {state.lines.map((l, i) => {
            const at = l.at ?? state.at + i * 0.25;
            const p = interpolate(t, [at, at + 0.22], [0, 1], { ...clamp, easing: THEME.ease });
            const out = interpolate(t, [nextAt - 0.1, nextAt], [0, 1], clamp);
            return (
              <div
                key={i}
                style={{
                  font: lineFont(l),
                  letterSpacing: l.tracking ?? 0,
                  color: "#fff",
                  lineHeight: 1.05,
                  opacity: p * (1 - out),
                  filter: `blur(${(1 - p) * 10 + out * 10}px)`,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  whiteSpace: "pre",
                }}
              >
                {l.text}
                {l.bar ? (
                  <span
                    style={{
                      display: "inline-block",
                      height: 10,
                      width: 200 * interpolate(t, [at + 0.2, at + 0.5], [0, 1], { ...clamp, easing: THEME.ease }),
                      background: THEME.red,
                      borderRadius: 4,
                      boxShadow: `0 0 12px ${THEME.redGlow}`,
                    }}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
      {state?.verdict ? <Verdict ok={state.verdict.ok} at={state.verdict.at} until={nextAt} /> : null}
      {/* label pill on the top edge */}
      <div
        style={{
          position: "absolute",
          top: -2,
          left: "50%",
          transform: `translate(-50%, -50%) scale(${labelS})`,
          background: THEME.red,
          borderRadius: 999,
          padding: "5px 18px 7px",
          fontFamily: THEME.fontUi,
          fontWeight: 700,
          fontSize: 22,
          color: "#fff",
          whiteSpace: "nowrap",
          boxShadow: `0 0 16px ${THEME.redGlow}`,
        }}
      >
        {rule.label}
      </div>
    </div>
  );
};

export const BigWordLayer: React.FC<{ w: BigWord }> = ({ w }) => {
  const { t } = useSec();
  if (t < w.start || t > w.end) return null;
  const a = appear(t, w.start, w.end, 0.2, 0.12);
  const y = w.moveTo
    ? interpolate(t, [w.moveTo[0], w.moveTo[0] + 0.3], [w.y, w.moveTo[1]], { ...clamp, easing: THEME.ease })
    : w.y;
  const base: React.CSSProperties =
    w.style === "white"
      ? { fontFamily: THEME.fontSub, fontWeight: 800, fontSize: w.size ?? 150, color: "#fff", letterSpacing: -3 }
      : w.style === "serifRed"
        ? {
            fontFamily: THEME.fontSerif,
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: w.size ?? 170,
            color: THEME.red,
            letterSpacing: -4,
            textShadow: `0 0 26px ${THEME.redGlow}`,
          }
        : {
            fontFamily: THEME.fontDisplay,
            fontWeight: 700,
            fontSize: w.size ?? 150,
            color: THEME.red,
            letterSpacing: -2,
            textShadow: `0 0 24px ${THEME.redGlow}, 0 0 60px rgba(227,18,27,0.4)`,
          };
  return (
    <div
      style={{
        position: "absolute",
        left: (w.x ?? 540) - 540,
        width: 1080,
        top: y,
        transform: `translateY(-50%) scale(${a.scale})${w.style === "neonRed" ? " scaleY(1.1)" : ""}`,
        textAlign: "center",
        lineHeight: 1,
        whiteSpace: "nowrap",
        opacity: a.opacity,
        filter: `blur(${a.blur}px)`,
        ...base,
      }}
    >
      {w.text}
    </div>
  );
};

/** Red tint everywhere EXCEPT the safe area; notch bottom-right = platform buttons. */
export const SafeZone: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const { t } = useSec();
  if (t < start || t > end) return null;
  const p = interpolate(t, [start, start + 0.1], [0, 1], clamp);
  const out = interpolate(t, [end - 0.1, end], [0, 1], clamp);
  const s = 1.04 - 0.04 * interpolate(t, [start, start + 0.3], [0, 1], { ...clamp, easing: THEME.ease });
  // safe area: x 80…1000, y 220…1545, notch: right edge steps in to x=890 below y=1190
  const r = 34;
  const safe = `M ${80 + r} 220 H ${1000 - r} Q 1000 220 1000 ${220 + r} V ${1190 - r} Q 1000 1190 ${1000 - r} 1190
    H ${890 + r} Q 890 1190 890 ${1190 + r} V ${1545 - r} Q 890 1545 ${890 - r} 1545
    H ${80 + r} Q 80 1545 80 ${1545 - r} V ${220 + r} Q 80 220 ${80 + r} 220 Z`;
  return (
    <AbsoluteFill style={{ opacity: p * (1 - out), transform: `scale(${s})` }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d={`M0 0 H1080 V1920 H0 Z ${safe}`} fill={THEME.redTint} fillRule="evenodd" />
        <path d={safe} fill="none" stroke="#ff2a33" strokeWidth={4} filter="url(#glow)" />
      </svg>
    </AbsoluteFill>
  );
};

const EMOJI = ["❤️", "🙌", "🔥", "👏", "😢", "😍", "😮", "😂"];

export const CommentBox: React.FC<NonNullable<ReelData["comment"]>> = ({
  start,
  end,
  typeAt,
  text,
  sendAt,
  user = "user",
  placeholder = "Комментарий жазу...",
}) => {
  const { t, fps, f } = useSec();
  if (t < start || t > end) return null;
  const a = appear(t, start, end, 0.25, 0.15);
  const typed = t < sendAt ? Math.max(0, Math.min(text.length, Math.floor((t - typeAt) / 0.07) + 1)) : 0;
  const shown = t >= typeAt && t < sendAt ? text.slice(0, typed) : "";
  const sent = t >= sendAt;
  const postS = sent ? pop(fps, f, sendAt + 0.05, 13) : 0;
  const caret = Math.floor(t * 2.5) % 2 === 0;
  const glass: React.CSSProperties = {
    background: "rgba(40,40,44,0.55)",
    border: `2px solid ${THEME.glassBorder}`,
    borderRadius: 30,
    backdropFilter: "blur(22px)",
    WebkitBackdropFilter: "blur(22px)",
  };
  return (
    <div
      style={{
        position: "absolute",
        top: 250,
        left: 540 - 345,
        width: 690,
        opacity: a.opacity,
        filter: `blur(${a.blur}px)`,
        transform: `scale(${a.scale})`,
        fontFamily: THEME.fontUi,
      }}
    >
      <div style={{ ...glass, padding: "22px 26px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, padding: "0 6px 18px" }}>
          {EMOJI.map((e) => (
            <span key={e}>{e}</span>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 62, height: 62, borderRadius: 999, background: "#d9d9de", flexShrink: 0, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", width: 26, height: 26, borderRadius: 99, background: "#fff", left: 18, top: 10 }} />
            <div style={{ position: "absolute", width: 48, height: 40, borderRadius: 99, background: "#fff", left: 7, top: 40 }} />
          </div>
          <div
            style={{
              flex: 1,
              height: 60,
              borderRadius: 999,
              background: "rgba(255,255,255,0.08)",
              border: "1.5px solid rgba(255,255,255,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 8px 0 24px",
              fontSize: 26,
              fontWeight: 500,
            }}
          >
            <span style={{ color: shown ? "#fff" : "rgba(255,255,255,0.5)" }}>
              {shown || placeholder}
              {shown && caret ? <span style={{ color: THEME.red }}>|</span> : null}
            </span>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 999,
                background: shown ? THEME.red : "rgba(255,255,255,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round">
                <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      {sent ? (
        <div
          style={{
            ...glass,
            marginTop: 16,
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            gap: 16,
            opacity: Math.min(1, postS * 1.4),
            transform: `translateY(${(1 - postS) * -30}px) scale(${0.9 + 0.1 * postS})`,
          }}
        >
          <div style={{ width: 52, height: 52, borderRadius: 999, background: "#d9d9de" }} />
          <div>
            <div style={{ fontSize: 22, color: "#fff", fontWeight: 700 }}>
              {user} <span style={{ fontWeight: 500, color: "rgba(255,255,255,0.55)" }}>қазір</span>
            </div>
            <div style={{ fontSize: 28, color: "#fff", fontWeight: 600 }}>{text}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

// ───────────────────────────── composition ─────────────────────────────

export const RulesReel: React.FC<{ data: ReelData; foregroundMatte?: string }> = ({ data, foregroundMatte }) => {
  const { t } = useSec();
  const ruleIdx = data.rules.reduce((acc, r, i) => (t >= r.start ? i : acc), -1);
  const steps = resolveSteps(data.rules);
  const activeStep = ruleIdx < 0 ? 0 : steps[ruleIdx];
  // the dot pops when the STEP changes, not when a card inside the same step changes
  const stepSince = data.rules[steps.indexOf(activeStep)]?.start ?? 0;
  const dotsStart = data.dotsStart ?? data.rules[0]?.start ?? 0;
  const dotsEnd = data.dotsEnd ?? data.rules[data.rules.length - 1]?.end ?? 0;
  const matte = foregroundMatte ? (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(foregroundMatte)} transparent muted />
    </AbsoluteFill>
  ) : undefined;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/\.(png|jpe?g|webp)$/i.test(data.video) ? (
        <Img src={staticFile(data.video)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <OffthreadVideo src={staticFile(data.video)} />
      )}
      {data.audio ? <Audio src={staticFile(data.audio)} /> : null}
      {data.hook ? <HookTitle {...data.hook} foreground={matte} /> : null}
      {data.safeZone ? <SafeZone {...data.safeZone} /> : null}
      <StepDots
        count={data.steps}
        active={activeStep}
        start={dotsStart}
        end={dotsEnd}
        activeSince={stepSince}
      />
      {data.rules.map((r, i) => (
        <RuleCard key={i} rule={r} />
      ))}
      {data.bigWords?.map((w, i) => <BigWordLayer key={i} w={w} />)}
      {data.comment ? <CommentBox {...data.comment} /> : null}
      <Subtitles captions={data.captions} hide={data.hideCaptions} />
    </AbsoluteFill>
  );
};

export const resolveSteps = (rules: Rule[]) => {
  const out: number[] = [];
  rules.forEach((r, i) => out.push(r.step ?? (i === 0 ? 1 : out[i - 1] + 1)));
  return out;
};

/** words.json → one caption per word (the reference shows 1 word at a time).
 *  `pairs`: indices of words that should share a caption with the NEXT word. */
export const wordsToCaptions = (words: Word[], pairs: number[] = [], maxHold = 0.6): Caption[] => {
  const caps: Caption[] = [];
  for (let i = 0; i < words.length; i++) {
    const group = [words[i]];
    while (pairs.includes(i) && i + 1 < words.length) group.push(words[++i]);
    const next = words[i + 1];
    const end = next ? Math.min(next.start, group[group.length - 1].end + maxHold) : group[group.length - 1].end + maxHold;
    caps.push({ words: group, start: group[0].start, end: Math.max(end - 0.02, group[0].start + 0.08) });
  }
  return caps;
};
