// Round 4: B2 ribbons; bladder picture moved off the face, uterus removed, 3D bacteria PNG at the text edge.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { s, theme } from "./theme";
import { prog, breathe } from "./kit";
import { Base, Pop, C, Q, A1, A2 } from "./Samples";
import { Ribbon, Check, Shield } from "./Samples2";

type W = [string, number];
export const SAMPLE4_LEN = s(11.8);
const ANS = s(3.05);
const WHITE = "rgba(255,255,255,0.95)";
const T = 44;
const B1: W[] = [["Зәр", 6.84], ["шығару", 7.32], ["ернеуіндегі", 7.72]];
const B2: W[] = [["бактериялардан,", 8.52]];
const B3: W[] = [["инфекциялардан", 9.48]];
const B4: W[] = [["сақтайды", 10.46]];

export const PicCircle: React.FC<{ at: number; out: number; d: number; left: number; top: number; src: string; pos?: string }> = ({ at, out, d, left, top, src, pos = "50% 35%" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 120, mass: 0.9 } });
  const ex = prog(f, out, out + 10, theme.ease.in);
  const ring = prog(f, at + 4, at + 26, theme.ease.draw);
  if (f < at - 1 || ex >= 1) return null;
  const R = d / 2 + 12;
  return (
    <div style={{ position: "absolute", left, top: top + breathe(f, 5, 0.045), width: d, height: d,
      opacity: Math.min(1, p * 1.6) * (1 - ex), filter: `blur(${(1 - Math.min(1, p * 1.3)) * 8 + ex * 6}px)`,
      transform: `scale(${0.6 + 0.4 * p - ex * 0.25}) rotate(${(1 - p) * 10 + Math.sin(f * 0.03) * 1.5}deg)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", border: "6px solid #fff",
        boxShadow: "0 18px 44px rgba(20,48,74,0.25)", background: "#fff" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos,
          transform: `scale(${interpolate(f, [at, out], [1.04, 1.14], { extrapolateRight: "clamp" })})` }} />
      </div>
      <svg width={d + 40} height={d + 40} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
        <circle cx={d / 2 + 20} cy={d / 2 + 20} r={R} fill="none" stroke={C.teal} strokeWidth={4} strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform={`rotate(-90 ${d / 2 + 20} ${d / 2 + 20})`} />
      </svg>
    </div>
  );
};

/** transparent 3D bacteria: float in, drift, then dissolve when protected */
export const Bacteria: React.FC<{ at: number; gone: number; left: number; top: number; size: number }> = ({ at, gone, left, top, size }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 100, mass: 1 } });
  const g = prog(f, gone, gone + 18, theme.ease.inOut);
  if (f < at - 1) return null;
  const wob = Math.sin(f * 0.07) * 4;
  return (
    <div style={{ position: "absolute", left, top: top + breathe(f, 7, 0.06), width: size, height: size,
      opacity: Math.min(1, p * 1.5) * (1 - g), filter: `blur(${(1 - Math.min(1, p * 1.2)) * 10 + g * 14}px) drop-shadow(0 12px 24px rgba(20,48,74,0.25))`,
      transform: `scale(${(0.4 + 0.6 * p) * (1 - g * 0.5)}) rotate(${(1 - p) * -40 + f * 0.25 + wob}deg)` }}>
      <Img src={staticFile("img/bacteria.png")} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

/** teal shield pulse that appears where the bacteria dissolve */
export const ShieldBurst: React.FC<{ at: number; cx: number; cy: number; out?: number }> = ({ at, cx, cy, out = 99999 }) => {
  const f = useCurrentFrame();
  const ex = prog(f, out, out + 10, theme.ease.in);
  if (f < at || ex >= 1) return null;
  const p = prog(f, at, at + 16) * (1 - ex);
  const ring = prog(f, at, at + 26);
  return (
    <>
      <div style={{ position: "absolute", left: cx - 120, top: cy - 120, width: 240, height: 240, borderRadius: "50%",
        border: `3px solid rgba(255,255,255,${0.9 * (1 - ring)})`, transform: `scale(${0.4 + ring * 0.9})` }} />
      <div style={{ position: "absolute", left: cx - 60, top: cy - 60, width: 120, height: 120, borderRadius: "50%", background: C.teal,
        display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 34px rgba(20,48,74,0.25)",
        opacity: p, transform: `scale(${0.5 + 0.5 * p}) translateY(${breathe(f, 4, 0.06)}px)` }}>
        <Shield at={at + 4} size={70} color="#fff" />
      </div>
    </>
  );
};

export const makeB2Pics2 = (layout: "shoulder" | "side") => {
  const Comp: React.FC = () => {
    const f = useCurrentFrame();
    const fl = breathe(f, 3, 0.05);
    const outQ = ANS - 6, outA = s(4.95), outC = s(6.6), outB = s(9.25);
    const side = layout === "side";
    // with "side" the ribbons move left to make room for pictures on the right
    const col = (top: number, shift = false): React.CSSProperties => ({ position: "absolute", left: shift && side ? 20 : 0, right: shift && side ? 290 : 0,
      top: top + fl, display: "flex", flexDirection: "column", gap: 12 });
    const Q1 = Q.slice(0, 2) as W[], Q2 = Q.slice(2, 5) as W[], Q3 = Q.slice(5) as W[];
    const RT = 1200;
    const pic = side ? { left: 790, top: 1170, d: 260 } : { left: 795, top: 690, d: 250 };
    const bac = side ? { left: 770, top: 1150, size: 290 } : { left: 790, top: 1270, size: 250 };
    const bladderOut = side ? s(8.35) : outB;
    return (
      <Base sfx={[["whoosh", 0, 0.1], ["whoosh", 1.25, 0.07], ["whoosh", 2.55, 0.07], ["whoosh", 3.0, 0.09], ["pop", 4.35, 0.1],
        ["whoosh", 5.05, 0.1], ["pop", 5.3, 0.08], ["whoosh", 6.75, 0.08], ["whoosh", 8.5, 0.09], ["whoosh", 9.3, 0.08], ["ding", 10.5, 0.08]]}>
        {f < outQ + 14 && (
          <div style={col(1170)}>
            <Ribbon at={-2} out={outQ} from={-1} rot={-2} bg={WHITE} x={-60}><Pop words={Q1} size={T} color={C.navy} weight={900} caps /></Ribbon>
            <Ribbon at={s(1.25)} out={outQ + 2} from={1} rot={1.5} bg={C.teal} x={70}><Pop words={Q2} size={T} color="#fff" weight={900} caps /></Ribbon>
            <Ribbon at={s(2.55)} out={outQ + 4} from={-1} rot={-1} bg={WHITE} x={-20}><Pop words={Q3} size={T} color={C.navy} weight={900} caps /></Ribbon>
          </div>
        )}
        {f >= ANS && f < outA + 14 && (
          <div style={col(1200)}>
            <Ribbon at={ANS + 2} out={outA} from={1} rot={-1.5} bg={C.teal} x={-30}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}><Check at={s(4.3)} size={48} /><Pop words={A1} size={46} color="#fff" weight={900} caps /></div>
            </Ribbon>
          </div>
        )}
        <PicCircle at={s(5.05)} out={bladderOut} d={pic.d} left={pic.left} top={pic.top} src="img/bladder.jpg" />
        {f >= s(5.1) && f < outC + 14 && (
          <div style={col(RT, true)}>
            <Ribbon at={s(5.2)} out={outC} from={-1} rot={-1.2} bg={WHITE} x={side ? 0 : 10}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Shield at={s(5.35)} size={38} /><Pop words={A2} size={40} color={C.navy} weight={900} caps /></div>
            </Ribbon>
          </div>
        )}
        {f >= s(6.7) && f < outB + 14 && (
          <div style={col(RT, true)}>
            <Ribbon at={s(6.8)} out={outB} from={1} rot={1.2} bg={WHITE} x={side ? 0 : -30}><Pop words={B1} size={side ? 36 : 40} color={C.navy} weight={900} caps /></Ribbon>
            <Ribbon at={s(8.5)} out={outB + 2} from={-1} rot={-1.4} bg={C.teal} x={side ? 20 : -40}><Pop words={B2} size={42} color="#fff" weight={900} caps /></Ribbon>
          </div>
        )}
        <Bacteria at={s(8.45)} gone={s(10.42)} left={bac.left} top={bac.top} size={bac.size} />
        <ShieldBurst at={s(10.46)} cx={bac.left + bac.size / 2} cy={bac.top + bac.size / 2} />
        {f >= s(9.3) && (
          <div style={col(RT, true)}>
            <Ribbon at={s(9.4)} from={-1} rot={-1.5} bg={C.teal} x={side ? 0 : -40}><Pop words={B3} size={42} color="#fff" weight={900} caps /></Ribbon>
            <Ribbon at={s(10.4)} from={1} rot={1.5} bg={WHITE} x={side ? 30 : 40}>
              <Pop words={B4} size={42} color={C.navy} weight={900} caps />
            </Ribbon>
          </div>
        )}
      </Base>
    );
  };
  return Comp;
};
