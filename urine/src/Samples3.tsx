// Round 3: chosen style B2 (ribbons) + picture inserts, source 0–11.6 s.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { s, theme } from "./theme";
import { prog, breathe } from "./kit";
import { Base, Pop, C, Q, A1, A2 } from "./Samples";
import { Ribbon, Check, Shield } from "./Samples2";

type W = [string, number];
export const SAMPLE3_LEN = s(11.8);
const ANS = s(3.05);
const WHITE = "rgba(255,255,255,0.95)";
const T = 44;

const B1: W[] = [["Зәр", 6.84], ["шығару", 7.32], ["ернеуіндегі", 7.72]];
const B2: W[] = [["бактериялардан,", 8.52]];
const B3: W[] = [["инфекциялардан", 9.48]];
const B4: W[] = [["сақтайды", 10.46]];

/** round picture card: pops in, floats, teal ring draws around it */
const PicCircle: React.FC<{ at: number; out?: number; d: number; top: number; children: React.ReactNode; ringAt?: number }> = ({ at, out, d, top, children, ringAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 15, stiffness: 110, mass: 1 } });
  const ex = out ? prog(f, out, out + 10, theme.ease.in) : 0;
  const ring = prog(f, ringAt ?? at + 4, (ringAt ?? at + 4) + 22, theme.ease.draw);
  if (f < at - 1 || ex >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 540 - d / 2, top: top + breathe(f, 5, 0.045), width: d, height: d,
      opacity: Math.min(1, p * 1.6) * (1 - ex), filter: `blur(${(1 - Math.min(1, p * 1.3)) * 8 + ex * 6}px)`,
      transform: `scale(${0.7 + 0.3 * p - ex * 0.1}) rotate(${(1 - p) * -6 + Math.sin(f * 0.03) * 1.2}deg)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", border: "7px solid #fff",
        boxShadow: "0 20px 50px rgba(20,48,74,0.25)", background: "#fff" }}>{children}</div>
      <svg width={d + 40} height={d + 40} viewBox={`0 0 ${d + 40} ${d + 40}`} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
        <circle cx={(d + 40) / 2} cy={(d + 40) / 2} r={d / 2 + 13} fill="none" stroke={C.teal} strokeWidth={4} strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform={`rotate(-90 ${(d + 40) / 2} ${(d + 40) / 2})`} />
      </svg>
    </div>
  );
};

/** callout pill with a thin leader line to a point */
const Callout: React.FC<{ at: number; out: number; text: string; px: number; py: number; x: number; y: number }> = ({ at, out, text, px, py, x, y }) => {
  const f = useCurrentFrame();
  const line = prog(f, at, at + 12, theme.ease.draw);
  const pill = prog(f, at + 6, at + 18);
  const ex = prog(f, out, out + 8, theme.ease.in);
  if (f < at || ex >= 1) return null;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - ex }}>
        <circle cx={px} cy={py} r={9 * line} fill="#fff" stroke={C.teal} strokeWidth={3} />
        <path d={`M${px} ${py} L${x} ${y}`} stroke="#fff" strokeWidth={3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} />
      </svg>
      <div style={{ position: "absolute", left: x - 10, top: y - 26, padding: "8px 20px 10px", borderRadius: 999, background: C.navy,
        fontFamily: "Montserrat", fontWeight: 800, fontSize: 26, letterSpacing: 1.5, color: "#fff",
        opacity: pill * (1 - ex), transform: `scale(${0.8 + 0.2 * pill})`, transformOrigin: "0% 50%" }}>{text}</div>
    </>
  );
};

export const B2Pics: React.FC = () => {
  const f = useCurrentFrame();
  const fl = breathe(f, 3, 0.05);
  const outQ = ANS - 6;
  const outA = s(4.95);
  const outC = s(6.6);
  const outB = s(9.25);
  const col = (top: number): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top: top + fl, display: "flex", flexDirection: "column", gap: 12 });
  const Q1 = Q.slice(0, 2) as W[], Q2 = Q.slice(2, 5) as W[], Q3 = Q.slice(5) as W[];
  const PIC_TOP = 975, PIC_D = 400, UNDER = PIC_TOP + PIC_D - 40;
  // "cleaning" sweep over the uterus picture when she says сақтайды
  const clean = prog(f, s(10.4), s(11.1), theme.ease.inOut);
  return (
    <Base sfx={[["whoosh", 0, 0.1], ["whoosh", 1.25, 0.07], ["whoosh", 2.55, 0.07], ["whoosh", 3.0, 0.09], ["pop", 4.35, 0.1],
      ["whoosh", 5.05, 0.1], ["pop", 5.3, 0.08], ["whoosh", 6.75, 0.08], ["pop", 8.55, 0.08], ["whoosh", 9.3, 0.1], ["ding", 10.5, 0.08]]}>
      {/* question */}
      {f < outQ + 14 && (
        <div style={col(1170)}>
          <Ribbon at={-2} out={outQ} from={-1} rot={-2} bg={WHITE} x={-60}><Pop words={Q1} size={T} color={C.navy} weight={900} caps /></Ribbon>
          <Ribbon at={s(1.25)} out={outQ + 2} from={1} rot={1.5} bg={C.teal} x={70}><Pop words={Q2} size={T} color="#fff" weight={900} caps /></Ribbon>
          <Ribbon at={s(2.55)} out={outQ + 4} from={-1} rot={-1} bg={WHITE} x={-20}><Pop words={Q3} size={T} color={C.navy} weight={900} caps /></Ribbon>
        </div>
      )}
      {/* yes */}
      {f >= ANS && f < outA + 14 && (
        <div style={col(1200)}>
          <Ribbon at={ANS + 2} out={outA} from={1} rot={-1.5} bg={C.teal} x={-30}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}><Check at={s(4.3)} size={48} /><Pop words={A1} size={46} color="#fff" weight={900} caps /></div>
          </Ribbon>
        </div>
      )}
      {/* bladder picture: 5.1 → 9.25 */}
      <PicCircle at={s(5.05)} out={outB} d={PIC_D} top={PIC_TOP}>
        <Img src={staticFile("img/bladder.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%",
          transform: `scale(${interpolate(f, [s(5), s(9.3)], [1.04, 1.12])})` }} />
      </PicCircle>
      {f >= s(5.1) && f < outC + 14 && (
        <div style={col(UNDER)}>
          <Ribbon at={s(5.2)} out={outC} from={-1} rot={-1.2} bg={WHITE} x={10}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Shield at={s(5.35)} size={38} /><Pop words={A2} size={40} color={C.navy} weight={900} caps /></div>
          </Ribbon>
        </div>
      )}
      {f >= s(6.7) && f < outB + 14 && (
        <div style={col(UNDER)}>
          <Ribbon at={s(6.8)} out={outB} from={1} rot={1.2} bg={WHITE} x={-30}><Pop words={B1} size={40} color={C.navy} weight={900} caps /></Ribbon>
          <Ribbon at={s(8.5)} out={outB + 2} from={-1} rot={-1.4} bg={C.teal} x={50}><Pop words={B2} size={42} color="#fff" weight={900} caps /></Ribbon>
        </div>
      )}
      <Callout at={s(8.55)} out={outB - 4} text="бактериялар" px={540 - PIC_D / 2 + 135} py={PIC_TOP + 120} x={745} y={1010} />
      {/* uterus picture: 9.3 → end */}
      <PicCircle at={s(9.3)} d={PIC_D} top={PIC_TOP} ringAt={s(10.4)}>
        <div style={{ position: "absolute", inset: 0, background: "#3a3a3a" }}>
          <Img src={staticFile("img/uterus_bacteria.png")} style={{ position: "absolute", width: "125%", left: "-12.5%", top: "-7%",
            filter: `saturate(${1 - clean * 0.35}) brightness(${1 + clean * 0.08})` }} />
          {/* soft teal wash sweeps across as she says "сақтайды" */}
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, rgba(36,150,170,0) ${clean * 120 - 40}%, rgba(170,225,232,0.55) ${clean * 120 - 15}%, rgba(36,150,170,0) ${clean * 120}%)` }} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(220,244,247,1)", opacity: clean * 0.18 }} />
        </div>
      </PicCircle>
      {f >= s(9.3) && (
        <div style={col(UNDER)}>
          <Ribbon at={s(9.4)} from={-1} rot={-1.5} bg={C.teal} x={-40}><Pop words={B3} size={42} color="#fff" weight={900} caps /></Ribbon>
          <Ribbon at={s(10.4)} from={1} rot={1.5} bg={WHITE} x={60}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}><Shield at={s(10.55)} size={38} /><Pop words={B4} size={42} color={C.navy} weight={900} caps /></div>
          </Ribbon>
        </div>
      )}
    </Base>
  );
};
