// Three opening samples (0–6 s) for the disposal video — a new look, different from the ribbons reel.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { s, theme } from "./theme";
import { prog, breathe } from "./kit";

export const SAMPLE_LEN = s(6.2);
const NAVY = "#16314A";
const SKY = "#6FA8CF";
const SKY_D = "#3E7FAE";
const IVORY = "rgba(255,255,255,0.86)";

type W = [string, number];
const words = (ws: W[]) => ws;

const Base: React.FC<{ children: React.ReactNode; sfx?: [string, number, number][] }> = ({ children, sfx = [] }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("media/v.mp4")} muted />
    <Audio src={staticFile("media/voice.wav")} />
    {sfx.map(([file, at, vol], i) => (
      <Sequence key={i} from={Math.max(0, s(at) - 1)} durationInFrames={s(1.2)}><Audio src={staticFile(`sfx/${file}.wav`)} volume={vol} /></Sequence>
    ))}
    {children}
  </AbsoluteFill>
);

/** soft word reveal: rise + unblur, per word */
const Soft: React.FC<{ ws: W[]; size: number; color: string; font: string; weight?: number; italic?: boolean; caps?: boolean; tracking?: number; lh?: number; br?: number[] }> =
  ({ ws, size, color, font, weight = 400, italic, caps, tracking = 0, lh = 1.1, br = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontFamily: font, fontSize: size, color, fontWeight: weight, fontStyle: italic ? "italic" : "normal", letterSpacing: tracking, lineHeight: lh }}>
      {ws.map(([t, at], i) => {
        const p = prog(f, s(at), s(at) + 16);
        return (
          <React.Fragment key={i}>
            <span style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * size * 0.4}px)`, filter: `blur(${(1 - p) * 8}px)` }}>{caps ? t.toUpperCase() : t}</span>
            {br.includes(i) ? <br /> : i < ws.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ============ 1 — editorial: serif italic + spaced caps on a soft panel ============ */
export const StyleEditorial: React.FC = () => {
  const f = useCurrentFrame();
  const panel = prog(f, 0, 22);
  const line = prog(f, 6, 40, theme.ease.draw);
  const big = prog(f, s(3.4), s(3.4) + 22);
  const fl = breathe(f, 3, 0.04);
  return (
    <Base sfx={[["whoosh", 0, 0.08], ["whoosh", 3.4, 0.08], ["pop", 4.8, 0.07]]}>
      <div style={{ position: "absolute", left: 360, right: 50, top: 470 + fl, padding: "34px 40px 38px", borderRadius: 28, background: IVORY,
        backdropFilter: "blur(20px)", boxShadow: "0 16px 50px rgba(22,49,74,0.12)", opacity: panel, transform: `translateY(${(1 - panel) * -24}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
          <div style={{ height: 2, width: 60 * line, background: SKY_D }} />
          <Soft ws={words([["Қыздар,", 0.0]])} size={22} color={SKY_D} font="Onest" weight={600} caps tracking={6} />
        </div>
        <Soft ws={words([["әр", 1.28], ["пациенттен", 1.5], ["кейін", 1.8]])} size={54} color={NAVY} font="Lora" italic weight={500} lh={1.1} />
        <div style={{ marginTop: 10, opacity: big, transform: `translateX(${(1 - big) * 30}px)`, filter: `blur(${(1 - big) * 6}px)`,
          fontFamily: "Onest", fontWeight: 700, fontSize: 52, letterSpacing: 4 + (1 - big) * 10, color: NAVY }}>УТИЛИЗАЦИЯ</div>
        <div style={{ height: 2, marginTop: 18, width: `${line * 100}%`, background: `linear-gradient(90deg, ${SKY_D}, rgba(111,168,207,0))` }} />
        <div style={{ marginTop: 14 }}>
          <Soft ws={words([["бір", 4.8], ["реттік", 4.95], ["құралдар", 5.1]])} size={26} color={SKY_D} font="Onest" weight={500} tracking={1} />
        </div>
      </div>
    </Base>
  );
};

/* ============ 2 — clinic protocol card: numbered steps light up ============ */
const Step: React.FC<{ n: string; text: string; at: number; last?: boolean }> = ({ n, text, at, last }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - s(at), fps, config: { damping: 16, stiffness: 140 } });
  const lit = prog(f, s(at), s(at) + 10);
  const conn = prog(f, s(at) + 8, s(at) + 30, theme.ease.draw);
  return (
    <div style={{ display: "flex", gap: 22, alignItems: "flex-start", opacity: 0.35 + 0.65 * Math.min(1, p) }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: 58, height: 58, borderRadius: 29, display: "flex", alignItems: "center", justifyContent: "center",
          background: lit > 0 ? `rgba(62,127,174,${lit})` : "transparent", border: `2px solid ${SKY_D}`,
          fontFamily: "Onest", fontWeight: 700, fontSize: 22, color: lit > 0.5 ? "#fff" : SKY_D, transform: `scale(${0.85 + 0.15 * Math.min(1, p)})` }}>{n}</div>
        {!last && <div style={{ width: 2, height: 34, marginTop: 6, background: `linear-gradient(${SKY_D} ${conn * 100}%, rgba(62,127,174,0.2) ${conn * 100}%)` }} />}
      </div>
      <div style={{ paddingTop: 12, fontFamily: "Onest", fontWeight: 600, fontSize: 36, color: NAVY, transform: `translateX(${(1 - Math.min(1, p)) * 24}px)` }}>{text}</div>
    </div>
  );
};

export const StyleProtocol: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f + 2, fps, config: { damping: 18, stiffness: 110 } });
  const fl = breathe(f, 3, 0.04);
  return (
    <Base sfx={[["whoosh", 0, 0.08], ["pop", 1.28, 0.07], ["pop", 3.46, 0.07], ["pop", 4.8, 0.07]]}>
      <div style={{ position: "absolute", left: 400, right: 50, top: 450 + fl, padding: "30px 36px 34px", borderRadius: 30, background: "rgba(255,255,255,0.9)",
        backdropFilter: "blur(20px)", boxShadow: "0 16px 50px rgba(22,49,74,0.14)", opacity: Math.min(1, p * 1.4),
        transform: `translateX(${(1 - p) * 120}px) scale(${0.95 + 0.05 * p})` }}>
        <div style={{ fontFamily: "Onest", fontWeight: 700, fontSize: 20, letterSpacing: 5, color: SKY_D, marginBottom: 6 }}>БІЗДІҢ КЛИНИКАДА</div>
        <div style={{ fontFamily: "Onest", fontWeight: 800, fontSize: 40, color: NAVY, marginBottom: 24 }}>Қауіпсіздік стандарты</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <Step n="01" text="Әр пациенттен кейін" at={1.28} />
          <Step n="02" text="Утилизацияға" at={3.46} />
          <Step n="03" text="Бір реттік құрал" at={4.8} last />
        </div>
      </div>
    </Base>
  );
};

/* ============ 3 — big kinetic word on a light band + rotating round badge ============ */
const RoundBadge: React.FC<{ at: number; text: string; d: number }> = ({ at, text, d }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 120 } });
  const r = d / 2 - 22;
  const id = "c" + d;
  return (
    <div style={{ width: d, height: d, position: "relative", transform: `scale(${p}) rotate(${(1 - p) * -90}deg)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: SKY_D, boxShadow: "0 12px 30px rgba(22,49,74,0.25)" }} />
      <svg width={d} height={d} style={{ position: "absolute", inset: 0, transform: `rotate(${f * 1.2}deg)` }}>
        <defs><path id={id} d={`M ${d / 2} ${d / 2} m -${r} 0 a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 -${2 * r} 0`} /></defs>
        <text fill="#fff" style={{ fontFamily: "Onest", fontWeight: 700, fontSize: 19, letterSpacing: 4 }}>
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Lora", fontStyle: "italic",
        fontSize: d * 0.3, color: "#fff" }}>1×</div>
    </div>
  );
};

export const StyleKinetic: React.FC = () => {
  const f = useCurrentFrame();
  const band = prog(f, s(3.3), s(3.3) + 18);
  const fl = breathe(f, 3, 0.04);
  const WORD = "УТИЛИЗАЦИЯ";
  return (
    <Base sfx={[["whoosh", 0, 0.08], ["whoosh", 3.4, 0.1], ["pop", 4.8, 0.08]]}>
      {/* intro line */}
      <div style={{ position: "absolute", left: 330, right: 40, top: 470 + fl, textAlign: "center", opacity: 1 - prog(f, s(3.2), s(3.4)) }}>
        <div style={{ display: "inline-block", padding: "16px 30px 20px", borderRadius: 999, background: IVORY, backdropFilter: "blur(16px)", opacity: prog(f, 0, 12) }}>
          <Soft ws={words([["Қыздар,", 0.0], ["әр", 1.28], ["пациенттен", 1.5], ["кейін", 1.8], ["—", 2.0]])} size={42} color={NAVY} font="Lora" italic weight={500} />
        </div>
      </div>
      {/* big word */}
      {f >= s(3.3) && (
        <div style={{ position: "absolute", left: 330, right: 0, top: 450 + fl, height: 190, borderTopLeftRadius: 30, borderBottomLeftRadius: 30, display: "flex", alignItems: "center", justifyContent: "center",
          background: `rgba(255,255,255,${0.88 * band})`, backdropFilter: "blur(18px)", clipPath: `inset(0 ${(1 - band) * 50}% 0 ${(1 - band) * 50}%)` }}>
          <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 92, letterSpacing: 2, color: NAVY, display: "flex" }}>
            {WORD.split("").map((ch, i) => {
              const at = s(3.46) + i * 1.6;
              const p = prog(f, at, at + 12);
              return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.8 + 0.2 * p})`,
                filter: `blur(${(1 - p) * 6}px)`, color: i >= 7 ? SKY_D : NAVY }}>{ch}</span>;
            })}
          </div>
        </div>
      )}
      {f >= s(3.3) && (
        <div style={{ position: "absolute", left: 400, top: 660 + fl, fontFamily: "Lora", fontStyle: "italic", fontSize: 40, color: NAVY,
          padding: "8px 24px 12px", borderRadius: 999, background: IVORY, opacity: prog(f, s(4.6), s(4.9)) }}>
          <Soft ws={words([["бір", 4.8], ["реттік", 4.95]])} size={40} color={NAVY} font="Lora" italic weight={500} />
        </div>
      )}
      <div style={{ position: "absolute", left: 800, top: 610 + fl }}>
        {f >= s(4.7) && <RoundBadge at={s(4.75)} text="БІР РЕТТІК • ҚАУІПСІЗ • " d={190} />}
      </div>
    </Base>
  );
};
