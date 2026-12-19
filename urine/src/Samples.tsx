// Three style samples for the opening (question + answer), source 0–7.2 s.
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { s, theme } from "./theme";
import { Footage, prog, breathe } from "./kit";

export const SAMPLE_LEN = s(7.4);
const FONT = "Montserrat";
export const C = {
  navy: "#14304A",
  teal: "#2496AA",
  tealDeep: "#1B7586",
  mint: "#DDF1F3",
  white: "#FFFFFF",
  muted: "#5F7A8C",
};

type W = [string, number]; // word, source seconds
export const Q: W[] = [["Жыныстық", 0.0], ["қатынастан", 0.9], ["кейін", 1.28], ["зәр", 1.58], ["шығарған", 2.08], ["дұрыс", 2.6], ["па?", 2.82]];
export const A1: W[] = [["Иә,", 3.1], ["қыздар,", 3.58], ["ол", 4.02], ["дұрыс", 4.3]];
export const A2: W[] = [["циститтің", 5.28], ["алдын", 5.92], ["алады", 6.36]];

const useSpring = (at: number, cfg = { damping: 16, stiffness: 140, mass: 0.9 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: cfg });
};

/** bold words popping in one by one (scale + blur + rise) */
export const Pop: React.FC<{ words: W[]; size: number; color: string; weight?: number; caps?: boolean; br?: number[];
  hl?: number[]; hlBg?: string; hlColor?: string; align?: "left" | "center" | "right"; lh?: number; tracking?: number; marker?: boolean }> =
  ({ words, size, color, weight = 800, caps, br = [], hl = [], hlBg = C.teal, hlColor = C.white, align = "left", lh = 1.12, tracking = 0, marker }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ fontFamily: FONT, fontWeight: weight, fontSize: size, color, lineHeight: lh, textAlign: align, letterSpacing: tracking }}>
      {words.map(([t, at], i) => {
        const fr = s(at);
        const p = spring({ frame: f - fr, fps, config: { damping: 14, stiffness: 170, mass: 0.8 } });
        const o = prog(f, fr, fr + 6);
        const isHl = hl.includes(i);
        const bg = isHl ? prog(f, fr + 2, fr + 12, theme.ease.out) : 0;
        return (
          <React.Fragment key={i}>
            <span style={{ display: "inline-block", position: "relative", opacity: o,
              transform: `translateY(${(1 - p) * size * 0.35}px) scale(${0.82 + 0.18 * p})`, filter: `blur(${(1 - o) * 5}px)`,
              color: isHl ? hlColor : color, padding: isHl && !marker ? `0 ${size * 0.16}px` : 0, margin: isHl && !marker ? `0 ${-size * 0.04}px` : 0 }}>
              {isHl && <span style={{ position: "absolute", left: 0, top: marker ? size * 0.6 : size * 0.08, bottom: marker ? size * 0.12 : size * 0.02, width: `${bg * 100}%`,
                background: hlBg, borderRadius: size * 0.16, zIndex: -1 }} />}
              <span style={{ position: "relative" }}>{caps ? t.toUpperCase() : t}</span>
            </span>
            {br.includes(i) ? <br /> : i < words.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Base: footage, cleaned voice, light grade */
export const Base: React.FC<{ children: React.ReactNode; sfx?: [string, number, number][] }> = ({ children, sfx = [] }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Footage from={0} muted origin="50% 35%" />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 62%, rgba(10,30,45,0.14) 100%)" }} />
    <Audio src={staticFile("media/voice.wav")} />
    {sfx.map(([file, at, vol], i) => (
      <Sequence key={i} from={Math.max(0, s(at) - 1)} durationInFrames={s(1.2)}><Audio src={staticFile(`sfx/${file}.wav`)} volume={vol} /></Sequence>
    ))}
    {children}
  </AbsoluteFill>
);

/* ============ A — chat messages ============ */
const Bubble: React.FC<{ side: "in" | "out"; at: number; children: React.ReactNode; y: number; scale?: number; dim?: number }> =
  ({ side, at, children, y, scale = 1, dim = 0 }) => {
  const p = useSpring(s(at) - 2);
  const isIn = side === "in";
  return (
    <div style={{ position: "absolute", [isIn ? "left" : "right"]: 70, bottom: 1920 - y, maxWidth: 840,
      transformOrigin: isIn ? "0% 100%" : "100% 100%",
      transform: `scale(${(0.6 + 0.4 * p) * scale}) translateY(${(1 - p) * 40}px)`, opacity: Math.min(1, p * 1.4) * (1 - dim) }}>
      <div style={{ padding: "26px 36px 30px", borderRadius: 46,
        [isIn ? "borderBottomLeftRadius" : "borderBottomRightRadius"]: 12,
        background: isIn ? "rgba(255,255,255,0.93)" : `linear-gradient(160deg, ${C.teal}, ${C.tealDeep})`,
        backdropFilter: "blur(14px)", boxShadow: "0 14px 40px rgba(20,48,74,0.14)" }}>
        {children}
      </div>
    </div>
  );
};

const Ticks: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = prog(f, s(at), s(at) + 10, theme.ease.draw);
  return (
    <svg width="46" height="26" viewBox="0 0 46 26" style={{ marginLeft: 12, verticalAlign: "middle" }}>
      <path d="M3 13 L10 20 L24 5" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d="M19 18 L21 20 L35 5" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, s(at) + 5, s(at) + 15)} />
    </svg>
  );
};

export const SampleChat: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up1 = spring({ frame: f - s(3.05), fps, config: { damping: 18, stiffness: 120 } });
  const up2 = spring({ frame: f - s(5.2), fps, config: { damping: 18, stiffness: 120 } });
  const BOTTOM = 1530;
  const label = prog(f, 0, 10);
  return (
    <Base sfx={[["pop", 0, 0.12], ["ding", 3.1, 0.1], ["pop", 5.28, 0.1]]}>
      {/* question bubble scrolls up as replies arrive */}
      <Bubble side="in" at={0} y={BOTTOM - up1 * 175 - up2 * 150} scale={1 - 0.12 * up1 - 0.1 * up2} dim={up2 * 0.55}>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 24, letterSpacing: 4, color: C.teal, marginBottom: 10, opacity: label }}>СҰРАҚ</div>
        <Pop words={Q} size={60} color={C.navy} weight={800} br={[1, 4]} lh={1.14} />
      </Bubble>
      <Bubble side="out" at={3.1} y={BOTTOM - up2 * 175}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <Pop words={A1} size={60} color={C.white} weight={800} />
          <Ticks at={4.4} />
        </div>
      </Bubble>
      <Bubble side="out" at={5.28} y={BOTTOM}>
        <Pop words={A2} size={58} color={C.white} weight={800} caps />
      </Bubble>
    </Base>
  );
};

/* ============ B — big bold caps on a frosted card ============ */
export const SampleCaps: React.FC = () => {
  const f = useCurrentFrame();
  const inP = useSpring(-2);
  const swap = prog(f, s(2.95), s(3.2), theme.ease.in);
  const ansP = useSpring(s(3.1));
  const check = prog(f, s(4.3), s(4.3) + 14, theme.ease.draw);
  const fl = breathe(f, 4, 0.05);
  return (
    <Base sfx={[["whoosh", 0, 0.12], ["whoosh", 3.0, 0.1], ["pop", 4.3, 0.12], ["pop", 5.28, 0.1]]}>
      {/* question */}
      {swap < 1 && (
        <div style={{ position: "absolute", left: 70, right: 70, top: 1100 + fl, padding: "40px 40px 46px", borderRadius: 40,
          background: "rgba(255,255,255,0.88)", backdropFilter: "blur(18px)", boxShadow: "0 18px 50px rgba(20,48,74,0.16)",
          opacity: Math.min(1, inP * 1.3) * (1 - swap), transform: `translateY(${(1 - inP) * 60 + swap * -30}px) scale(${0.94 + 0.06 * inP - swap * 0.04})` }}>
          <Pop words={Q} size={68} color={C.navy} weight={900} caps br={[1, 4]} hl={[3, 4]} align="center" lh={1.18} />
        </div>
      )}
      {/* answer */}
      {f >= s(3.0) && (
        <div style={{ position: "absolute", left: 70, right: 70, top: 1100 + fl, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "26px 44px 30px", borderRadius: 40,
            background: `linear-gradient(160deg, ${C.teal}, ${C.tealDeep})`, boxShadow: "0 18px 50px rgba(20,48,74,0.18)",
            opacity: Math.min(1, ansP * 1.4), transform: `scale(${0.7 + 0.3 * ansP}) translateY(${(1 - ansP) * 40}px)` }}>
            <svg width="78" height="78" viewBox="0 0 78 78">
              <circle cx="39" cy="39" r="35" stroke="#fff" strokeWidth="4" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />
              <path d="M23 40 L34 51 L56 28" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, s(4.4), s(4.4) + 12)} />
            </svg>
            <Pop words={A1} size={76} color={C.white} weight={900} caps />
          </div>
          {f >= s(5.15) && (
            <div style={{ padding: "22px 40px 26px", borderRadius: 34, background: "rgba(255,255,255,0.9)", backdropFilter: "blur(16px)",
              boxShadow: "0 14px 40px rgba(20,48,74,0.14)" }}>
              <Pop words={A2} size={58} color={C.navy} weight={900} caps hl={[0]} />
            </div>
          )}
        </div>
      )}
    </Base>
  );
};

/* ============ C — Q&A sticker card that flips to the answer ============ */
const Typed: React.FC<{ text: string; from: number; to: number; size: number; color: string; weight?: number }> = ({ text, from, to, size, color, weight = 800 }) => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [s(from), s(to)], [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const caret = n < text.length && Math.floor(f / 8) % 2 === 0;
  return (
    <div style={{ fontFamily: FONT, fontWeight: weight, fontSize: size, color, lineHeight: 1.16, textAlign: "center" }}>
      <span>{text.slice(0, n)}</span>
      <span style={{ opacity: 0 }}>{text.slice(n)}</span>
      {caret && <span style={{ position: "absolute", width: 4, height: size, background: C.teal, marginLeft: -text.slice(n).length * 0 }} />}
    </div>
  );
};

export const SampleCard: React.FC = () => {
  const f = useCurrentFrame();
  const inP = useSpring(-2, { damping: 15, stiffness: 120, mass: 1 });
  const flip = interpolate(f, [s(2.98), s(3.4)], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const fl = breathe(f, 5, 0.05);
  const tilt = Math.sin(f * 0.04) * 1.2;
  const face = (back: boolean): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: 44, overflow: "hidden",
    backfaceVisibility: "hidden", transform: back ? "rotateY(180deg)" : undefined, boxShadow: "0 22px 60px rgba(20,48,74,0.2)" });
  return (
    <Base sfx={[["whoosh", 0, 0.12], ["whoosh", 3.0, 0.12], ["pop", 5.28, 0.1]]}>
      <div style={{ position: "absolute", left: 100, right: 100, top: 1060 + fl, height: 450, perspective: 1800,
        opacity: Math.min(1, inP * 1.4), transform: `translateY(${(1 - inP) * 120}px) scale(${0.85 + 0.15 * inP}) rotate(${tilt}deg)` }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${flip}deg)` }}>
          {/* front: question */}
          <div style={{ ...face(false), background: "#fff" }}>
            <div style={{ height: 110, background: `linear-gradient(120deg, ${C.teal}, #5BB8C6)`, display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: "#fff" }}>СІЗДІҢ СҰРАҒЫҢЫЗ</div>
            <div style={{ position: "relative", padding: "44px 46px" }}>
              <Typed text="Жыныстық қатынастан кейін зәр шығарған дұрыс па?" from={0} to={2.95} size={58} color={C.navy} />
            </div>
          </div>
          {/* back: answer */}
          <div style={{ ...face(true), background: `linear-gradient(160deg, ${C.teal}, ${C.tealDeep})`, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 26 }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, letterSpacing: 7, color: "rgba(255,255,255,0.75)" }}>ДӘРІГЕР ЖАУАБЫ</div>
            <Pop words={A1} size={84} color="#fff" weight={900} caps align="center" />
            <div style={{ padding: "12px 30px 16px", borderRadius: 999, background: "rgba(255,255,255,0.95)", opacity: prog(f, s(5.2), s(5.5)),
              transform: `scale(${0.8 + 0.2 * prog(f, s(5.2), s(5.6))})` }}>
              <Pop words={A2} size={46} color={C.navy} weight={800} />
            </div>
          </div>
        </div>
      </div>
    </Base>
  );
};
