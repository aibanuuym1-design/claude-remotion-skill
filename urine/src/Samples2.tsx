// Round 2: style B refined — smaller text, three prettier treatments.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { s, theme } from "./theme";
import { prog, breathe } from "./kit";
import { Base, Pop, C, Q, A1, A2 } from "./Samples";

const FONT = "Montserrat";
const useSp = (at: number, cfg = { damping: 17, stiffness: 130, mass: 0.9 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: cfg });
};
const ANS = s(3.05);

/** thin hand-drawn check in a circle */
export const Check: React.FC<{ at: number; size?: number; color?: string }> = ({ at, size = 54, color = "#fff" }) => {
  const f = useCurrentFrame();
  const c = prog(f, at, at + 14, theme.ease.draw);
  const k = prog(f, at + 8, at + 20, theme.ease.draw);
  return (
    <svg width={size} height={size} viewBox="0 0 78 78" style={{ flex: "none" }}>
      <circle cx="39" cy="39" r="35" stroke={color} strokeWidth="4.5" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c} transform="rotate(-90 39 39)" />
      <path d="M23 40 L34 51 L56 28" stroke={color} strokeWidth="6.5" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
    </svg>
  );
};

/** small shield icon, drawn */
export const Shield: React.FC<{ at: number; size?: number; color?: string }> = ({ at, size = 40, color = C.teal }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 16, theme.ease.draw);
  const k = prog(f, at + 10, at + 22, theme.ease.draw);
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ flex: "none" }}>
      <path d="M20 3 L35 9 V19 C35 28 28 34 20 37 C12 34 5 28 5 19 V9 Z" stroke={color} strokeWidth="3" fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d="M13 20 L18 25 L27 15" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
    </svg>
  );
};

const Label: React.FC<{ text: string; color: string; at: number; dot?: string }> = ({ text, color, at, dot = C.teal }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 16);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, opacity: p, marginBottom: 14,
      fontFamily: FONT, fontWeight: 700, fontSize: 21, letterSpacing: 5 + (1 - p) * 6, color }}>
      <div style={{ width: 10, height: 10, borderRadius: 5, background: dot, transform: `scale(${p})` }} />{text}
    </div>
  );
};

/* ============ B1 — clean card, marker highlight, swap left/right ============ */
export const B1Marker: React.FC = () => {
  const f = useCurrentFrame();
  const qIn = useSp(-3);
  const qOut = prog(f, ANS - 4, ANS + 8, theme.ease.in);
  const aIn = useSp(ANS + 2);
  const pill = useSp(s(5.2));
  const fl = breathe(f, 3, 0.05);
  return (
    <Base sfx={[["whoosh", 0, 0.1], ["whoosh", 3.0, 0.09], ["pop", 4.35, 0.1], ["pop", 5.25, 0.09]]}>
      {qOut < 1 && (
        <div style={{ position: "absolute", left: 150, right: 150, top: 1180 + fl, padding: "28px 36px 32px", borderRadius: 30,
          background: "rgba(255,255,255,0.94)", boxShadow: "0 16px 44px rgba(20,48,74,0.16)",
          opacity: Math.min(1, qIn * 1.4) * (1 - qOut),
          transform: `translateX(${qOut * -140}px) translateY(${(1 - qIn) * 50}px) scale(${0.92 + 0.08 * qIn}) rotate(${qOut * -3}deg)` }}>
          <Label text="СҰРАҚ" color={C.teal} at={0} />
          <Pop words={Q} size={44} color={C.navy} weight={900} caps br={[1, 4]} hl={[3, 4]} marker hlBg="#9ED8E0" hlColor={C.navy} lh={1.22} />
        </div>
      )}
      {f >= ANS && (
        <div style={{ position: "absolute", left: 150, right: 150, top: 1200 + fl, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16,
          opacity: Math.min(1, aIn * 1.4), transform: `translateX(${(1 - aIn) * 160}px) rotate(${(1 - aIn) * 3}deg)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 32px 22px 22px", borderRadius: 30,
            background: `linear-gradient(135deg, ${C.teal}, ${C.tealDeep})`, boxShadow: "0 16px 44px rgba(20,48,74,0.2)" }}>
            <Check at={s(4.3)} size={56} />
            <Pop words={A1} size={46} color="#fff" weight={900} caps />
          </div>
          {f >= s(5.1) && (
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 28px 16px 20px", borderRadius: 999, background: "rgba(255,255,255,0.95)",
              boxShadow: "0 12px 34px rgba(20,48,74,0.14)", opacity: Math.min(1, pill * 1.4), transform: `translateY(${(1 - pill) * 24}px) scale(${0.85 + 0.15 * pill})`, transformOrigin: "0% 50%" }}>
              <Shield at={s(5.3)} />
              <Pop words={A2} size={36} color={C.navy} weight={800} caps />
            </div>
          )}
        </div>
      )}
    </Base>
  );
};

/* ============ B2 — stacked ribbons from alternating sides ============ */
export const Ribbon: React.FC<{ at: number; out?: number; from: 1 | -1; rot: number; bg: string; children: React.ReactNode; x?: number }> = ({ at, out, from, rot, bg, children, x = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 15, stiffness: 120, mass: 0.9 } });
  const ex = out ? prog(f, out, out + 10, theme.ease.in) : 0;
  return (
    <div style={{ alignSelf: "center", marginLeft: x, padding: "10px 26px 12px", borderRadius: 16, background: bg,
      boxShadow: "0 10px 28px rgba(20,48,74,0.14)", opacity: Math.min(1, p * 2) * (1 - ex),
      transform: `translateX(${(1 - p) * from * 700 + ex * -from * 500}px) rotate(${rot * p + (1 - p) * from * 8}deg)` }}>
      {children}
    </div>
  );
};

export const B2Ribbons: React.FC = () => {
  const f = useCurrentFrame();
  const fl = breathe(f, 3, 0.05);
  const W = (i: number, j?: number) => (j === undefined ? [Q[i]] : Q.slice(i, j)) as [string, number][];
  const out = ANS - 6;
  const col: React.CSSProperties = { position: "absolute", left: 0, right: 0, top: 1170 + fl, display: "flex", flexDirection: "column", gap: 12 };
  return (
    <Base sfx={[["whoosh", 0, 0.1], ["whoosh", 1.55, 0.07], ["whoosh", 2.6, 0.07], ["whoosh", 3.0, 0.09], ["pop", 4.35, 0.1], ["whoosh", 5.25, 0.08]]}>
      {f < out + 12 && (
        <div style={col}>
          <Ribbon at={-2} out={out} from={-1} rot={-2} bg="rgba(255,255,255,0.95)" x={-60}><Pop words={W(0, 2)} size={44} color={C.navy} weight={900} caps /></Ribbon>
          <Ribbon at={s(1.25)} out={out + 2} from={1} rot={1.5} bg={C.teal} x={70}><Pop words={W(2, 5)} size={44} color="#fff" weight={900} caps /></Ribbon>
          <Ribbon at={s(2.55)} out={out + 4} from={-1} rot={-1} bg="rgba(255,255,255,0.95)" x={-20}><Pop words={W(5, 7)} size={44} color={C.navy} weight={900} caps /></Ribbon>
        </div>
      )}
      {f >= ANS && (
        <div style={col}>
          <Ribbon at={ANS + 2} from={1} rot={-1.5} bg={C.teal} x={-30}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}><Check at={s(4.3)} size={48} /><Pop words={A1} size={46} color="#fff" weight={900} caps /></div>
          </Ribbon>
          <Ribbon at={s(5.2)} from={-1} rot={1.5} bg="rgba(255,255,255,0.95)" x={60}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Shield at={s(5.35)} size={38} /><Pop words={A2} size={40} color={C.navy} weight={900} caps /></div>
          </Ribbon>
        </div>
      )}
    </Base>
  );
};

/* ============ B3 — frosted glass, light sweep, flips to the answer ============ */
const Sparks: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 9 }).map((_, i) => {
        const seed = (i * 97) % 13;
        const x = 70 + ((i * 113) % 640);
        const y = 300 - ((f * (0.5 + seed * 0.05) + i * 40) % 340);
        const o = Math.sin(((f + i * 20) % 120) / 120 * Math.PI) * 0.7;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 6 + (seed % 3) * 3, height: 6 + (seed % 3) * 3, borderRadius: 99,
          background: "#fff", opacity: o, boxShadow: "0 0 10px rgba(255,255,255,0.9)" }} />;
      })}
    </>
  );
};

export const B3Glass: React.FC = () => {
  const f = useCurrentFrame();
  const inP = useSp(-3, { damping: 16, stiffness: 110, mass: 1 });
  const flip = interpolate(f, [ANS - 3, ANS + 10], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const sweep = (at: number) => interpolate(f, [at, at + 22], [-40, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const fl = breathe(f, 4, 0.05);
  const face = (back: boolean): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: 34, overflow: "hidden", backfaceVisibility: "hidden",
    transform: back ? "rotateX(180deg)" : undefined, boxShadow: "0 18px 50px rgba(20,48,74,0.2)", display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center" });
  const Sheen = ({ at }: { at: number }) => (
    <div style={{ position: "absolute", top: -50, bottom: -50, left: `${sweep(at)}%`, width: 120, transform: "rotate(18deg)",
      background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)" }} />
  );
  return (
    <Base sfx={[["whoosh", 0, 0.1], ["whoosh", 2.95, 0.1], ["pop", 4.35, 0.1], ["pop", 5.25, 0.09]]}>
      <div style={{ position: "absolute", left: 140, right: 140, top: 1150 + fl, height: 300, perspective: 1600,
        opacity: Math.min(1, inP * 1.4), transform: `translateY(${(1 - inP) * 80}px) scale(${0.9 + 0.1 * inP})` }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(${flip}deg)` }}>
          <div style={{ ...face(false), background: "linear-gradient(160deg, rgba(255,255,255,0.93), rgba(232,246,248,0.9))", border: "2px solid rgba(255,255,255,0.95)" }}>
            <div style={{ position: "absolute", right: 18, top: -30, fontFamily: FONT, fontWeight: 900, fontSize: 230, color: "transparent",
              WebkitTextStroke: `2px rgba(36,150,170,0.22)`, lineHeight: 1 }}>?</div>
            <Label text="СҰРАҚ" color={C.teal} at={0} />
            <Pop words={Q} size={44} color={C.navy} weight={900} caps br={[1, 4]} hl={[3, 4]} align="center" lh={1.22} hlBg={C.teal} />
            <Sheen at={4} />
          </div>
          <div style={{ ...face(true), background: `linear-gradient(150deg, #34A9BC, ${C.tealDeep})`, gap: 18 }}>
            <Sparks />
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Check at={s(4.3)} size={58} />
              <Pop words={A1} size={48} color="#fff" weight={900} caps />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 26px 14px 18px", borderRadius: 999, background: "rgba(255,255,255,0.96)",
              opacity: prog(f, s(5.15), s(5.4)), transform: `scale(${0.85 + 0.15 * prog(f, s(5.15), s(5.5))})` }}>
              <Shield at={s(5.35)} size={36} />
              <Pop words={A2} size={34} color={C.navy} weight={800} caps />
            </div>
            <Sheen at={ANS + 12} />
          </div>
        </div>
      </div>
    </Base>
  );
};
