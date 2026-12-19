// Full reel — style 3 (big word on a light band + rotating round badge), plain fonts only.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { s, theme } from "./theme";
import { prog, breathe } from "./kit";

export const REEL_LEN = s(28.8);
const NAVY = "#16314A";
const SKY_D = "#3E7FAE";
const IVORY = "rgba(255,255,255,0.88)";
const SANS = "Onest";
type W = [string, number];

/** words rise + unblur one by one */
const Soft: React.FC<{ ws: W[]; size: number; color?: string; weight?: number; hl?: number[] }> = ({ ws, size, color = NAVY, weight = 500, hl = [] }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ fontFamily: SANS, fontSize: size, color, fontWeight: weight, lineHeight: 1.2 }}>
      {ws.map(([t, at], i) => {
        const p = prog(f, s(at), s(at) + 14);
        return (
          <React.Fragment key={i}>
            <span style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * size * 0.4}px)`, filter: `blur(${(1 - p) * 8}px)`,
              color: hl.includes(i) ? SKY_D : color, fontWeight: hl.includes(i) ? 700 : weight }}>{t}</span>
            {i < ws.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </span>
  );
};

/** soft ivory pill with words */
const Pill: React.FC<{ ws: W[]; at: number; out: number; top: number; size?: number; left?: number; hl?: number[] }> = ({ ws, at, out, top, size = 46, left = 330, hl }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 12);
  const ex = prog(f, out, out + 10, theme.ease.in);
  if (f < at || ex >= 1) return null;
  return (
    <div style={{ position: "absolute", left, right: 40, top: top + breathe(f, 3, 0.04), display: "flex", justifyContent: "center",
      opacity: p * (1 - ex), transform: `translateY(${(1 - p) * 16 - ex * 16}px)` }}>
      <div style={{ padding: "14px 30px 18px", borderRadius: 34, background: IVORY, backdropFilter: "blur(16px)", textAlign: "center",
        boxShadow: "0 12px 34px rgba(22,49,74,0.12)" }}>
        <Soft ws={ws} size={size} hl={hl} />
      </div>
    </div>
  );
};

/** light band that opens from the centre, big word lands letter by letter */
const Band: React.FC<{ word: string; at: number; out: number; top?: number; accentFrom?: number }> = ({ word, at, out, top = 450, accentFrom = 99 }) => {
  const f = useCurrentFrame();
  const band = prog(f, at - 4, at + 14);
  const ex = prog(f, out, out + 12, theme.ease.in);
  if (f < at - 4 || ex >= 1) return null;
  const size = Math.min(92, 640 / (word.length * 0.86));
  return (
    <div style={{ position: "absolute", left: 330, right: 0, top: top + breathe(f, 3, 0.04), height: 190, display: "flex", alignItems: "center", justifyContent: "center",
      borderTopLeftRadius: 30, borderBottomLeftRadius: 30, background: `rgba(255,255,255,${0.9 * band})`, backdropFilter: "blur(18px)",
      clipPath: `inset(0 ${(1 - band) * 50 + ex * 50}% 0 ${(1 - band) * 50 + ex * 50}% round 30px 0 0 30px)` }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: size, letterSpacing: 2, display: "flex", whiteSpace: "pre" }}>
        {word.split("").map((ch, i) => {
          const a = at + i * 1.6;
          const p = prog(f, a, a + 12);
          return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.8 + 0.2 * p})`,
            filter: `blur(${(1 - p) * 6}px)`, color: i >= accentFrom ? SKY_D : NAVY }}>{ch}</span>;
        })}
      </div>
    </div>
  );
};

/** small pill under the band */
const Sub: React.FC<{ ws: W[]; at: number; out: number; top?: number; left?: number }> = ({ ws, at, out, top = 660, left = 400 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 10);
  const ex = prog(f, out, out + 10, theme.ease.in);
  if (f < at || ex >= 1) return null;
  return (
    <div style={{ position: "absolute", left, top: top + breathe(f, 3, 0.04), padding: "8px 24px 12px", borderRadius: 999, background: IVORY,
      opacity: p * (1 - ex), transform: `translateY(${(1 - p) * 12}px)` }}>
      <Soft ws={ws} size={40} />
    </div>
  );
};

/** rotating round badge */
const RoundBadge: React.FC<{ at: number; out: number; text: string; d: number; left: number; top: number; center?: string }> = ({ at, out, text, d, left, top, center = "1×" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 120 } });
  const ex = prog(f, out, out + 10, theme.ease.in);
  if (f < at || ex >= 1) return null;
  const r = d / 2 - 22;
  const id = `b${at}`;
  return (
    <div style={{ position: "absolute", left, top: top + breathe(f, 4, 0.05), width: d, height: d, opacity: 1 - ex,
      transform: `scale(${p * (1 - ex * 0.3)}) rotate(${(1 - p) * -90}deg)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: SKY_D, boxShadow: "0 12px 30px rgba(22,49,74,0.25)" }} />
      <svg width={d} height={d} style={{ position: "absolute", inset: 0, transform: `rotate(${f * 1.2}deg)` }}>
        <defs><path id={id} d={`M ${d / 2} ${d / 2} m -${r} 0 a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 -${2 * r} 0`} /></defs>
        <text fill="#fff" style={{ fontFamily: SANS, fontWeight: 700, fontSize: d * 0.1, letterSpacing: 4 }}><textPath href={`#${id}`}>{text}</textPath></text>
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700,
        fontSize: d * 0.26, color: "#fff" }}>{center}</div>
    </div>
  );
};

const SFX: [string, number, number][] = [
  ["whoosh", 0, 0.08], ["whoosh", 3.4, 0.1], ["pop", 4.8, 0.08], ["whoosh", 6.2, 0.07], ["whoosh", 8.55, 0.1], ["pop", 8.9, 0.07],
  ["whoosh", 10.7, 0.07], ["whoosh", 14.3, 0.1], ["whoosh", 15.8, 0.07], ["whoosh", 20.0, 0.07], ["whoosh", 23.2, 0.1], ["whoosh", 24.6, 0.1], ["pop", 25.2, 0.08],
];

export const Reel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("media/v.mp4")} muted />
    <Audio src={staticFile("media/voice.wav")} />
    {SFX.map(([file, at, vol], i) => (
      <Sequence key={i} from={Math.max(0, s(at) - 1)} durationInFrames={s(1.2)}><Audio src={staticFile(`sfx/${file}.wav`)} volume={vol} /></Sequence>
    ))}

    {/* 0–6: intro → УТИЛИЗАЦИЯ, одноразовый */}
    <Pill ws={[["Қыздар,", 0.0], ["бізде", 0.96], ["шыққан", 1.8], ["қара", 2.12], ["қыздар", 2.4]]} hl={[3, 4]} at={0} out={s(3.25)} top={470} />
    <Band word="УТИЛИЗАЦИЯ" at={s(3.46)} out={s(5.9)} accentFrom={7} />
    <Sub ws={[["одноразовый", 4.8]]} at={s(4.75)} out={s(5.9)} />
    <RoundBadge at={s(4.75)} out={s(5.9)} text="БІР РЕТТІК • ҚАУІПСІЗ • " d={180} left={840} top={680} />

    {/* 6–10: осындай нән болып шыққан → ОСЫЛАЙ */}
    <Pill ws={[["Осындай", 6.26], ["нән", 7.16], ["болып", 7.46], ["шыққан", 7.64], ["қара", 7.98], ["қыздарды", 8.2]]} hl={[1, 2]} at={s(6.2)} out={s(8.45)} top={470} size={44} />
    <Band word="ОСЫЛАЙ" at={s(8.62)} out={s(10.4)} />
    <Sub ws={[["утилизация", 8.84], ["жасаймыз", 9.42]]} at={s(8.8)} out={s(10.4)} />

    {/* 10.7–15.5: question → СПИРТТАЙМЫЗ */}
    <Pill ws={[["Көп", 10.76], ["сұрап", 11.66], ["жатады:", 12.04], ["утилизацияны", 12.48], ["қалай", 13.1], ["жасайсыздар?", 13.38]]} hl={[4, 5]} at={s(10.7)} out={s(14.2)} top={460} size={44} />
    <Band word="СПИРТТАЙМЫЗ" at={s(14.34)} out={s(15.7)} accentFrom={6} />

    {/* 15.8–18.3: бұл өледі осылай міні */}
    <Pill ws={[["Бұл", 15.86], ["өледі", 16.16], ["осылай,", 16.56], ["міні", 17.1]]} at={s(15.8)} out={s(18.3)} top={480} size={44} />

    {/* 20–24: екінші пациентке мүлдем → ҚОЛДАНБАЙДЫ */}
    <Pill ws={[["Екінші", 20.04], ["адамға,", 20.94], ["екінші", 21.5], ["пациентке", 22.22], ["мүлдем", 22.8]]} hl={[4]} at={s(20.0)} out={s(23.15)} top={470} size={44} />
    <Band word="ҚОЛДАНБАЙДЫ" at={s(23.26)} out={s(24.5)} />

    {/* 24.6–end: closing */}
    <Band word="БІР РЕТТІК" at={s(24.7)} out={s(99)} accentFrom={4} />
    <RoundBadge at={s(25.2)} out={s(99)} text="БІР ПАЦИЕНТ • БІР РЕТ • " d={200} left={830} top={680} />
  </AbsoluteFill>
);
