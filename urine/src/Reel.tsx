// Full reel — style B2 (ribbons) with picture inserts. Two layouts: pictures at the shoulder, or beside the ribbons.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { s, theme } from "./theme";
import { Footage, prog, breathe } from "./kit";
import { Pop, C, Q, A1, A2 } from "./Samples";
import { Ribbon, Check, Shield } from "./Samples2";
import { PicCircle, Bacteria, ShieldBurst } from "./Samples4";

type W = [string, number];
export const REEL_LEN = s(24.1);
const ANS = s(3.05);
const WHITE = "rgba(255,255,255,0.95)";
const T = 44;

const B1: W[] = [["Зәр", 6.84], ["шығару", 7.32], ["ернеуіндегі", 7.72]];
const B2: W[] = [["бактериялардан,", 8.52]];
const B3: W[] = [["инфекциялардан", 9.48]];
const B4: W[] = [["сақтайды", 10.46]];
const M1: W[] = [["Жыныстық", 11.06], ["қатынастан", 11.8], ["кейін", 12.2]];
const M2: W[] = [["10–15", 13.76], ["минут", 14.54], ["күтудің", 14.84]];
const M3: W[] = [["қажеті", 15.34], ["жоқ", 15.64]];
const P1: W[] = [["Бұл", 16.4], ["әдет", 16.86]];
const P2: W[] = [["жүктіліктен", 17.18], ["сақтамайды", 17.8]];
const Z1: W[] = [["циститтің", 18.56], ["алдын", 19.68], ["алады", 20.0]];
const E1: W[] = [["Бұл", 20.48], ["рилсты", 21.06]];
const E2: W[] = [["өздеріңіздің", 21.68], ["жұптарыңызға", 22.22]];
const E3: W[] = [["жіберіңіз", 22.9]];

const SFX: [string, number, number][] = [
  ["whoosh", 0, 0.1], ["whoosh", 1.25, 0.07], ["whoosh", 2.55, 0.07], ["whoosh", 3.0, 0.09], ["pop", 4.35, 0.1],
  ["whoosh", 5.05, 0.1], ["pop", 5.3, 0.08], ["whoosh", 6.75, 0.08], ["whoosh", 8.5, 0.09], ["whoosh", 9.3, 0.08], ["ding", 10.5, 0.08],
  ["whoosh", 11.0, 0.08], ["whoosh", 13.7, 0.09], ["pop", 15.4, 0.1], ["whoosh", 16.35, 0.08], ["whoosh", 17.15, 0.09],
  ["whoosh", 18.5, 0.09], ["pop", 18.7, 0.08], ["whoosh", 20.45, 0.08], ["whoosh", 22.2, 0.08], ["whoosh", 22.9, 0.1], ["ding", 23.2, 0.08],
];

/** 10–15 min timer: arc runs, then gets crossed out on "қажеті жоқ" */
const Timer: React.FC<{ at: number; strike: number; out: number; left: number; top: number; d: number }> = ({ at, strike, out, left, top, d }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 120, mass: 0.9 } });
  const ex = prog(f, out, out + 10, theme.ease.in);
  if (f < at - 1 || ex >= 1) return null;
  const arc = interpolate(f, [at, strike], [0.05, 0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const st = prog(f, strike, strike + 10, theme.ease.draw);
  const st2 = prog(f, strike + 5, strike + 15, theme.ease.draw);
  const r = d / 2 - 22;
  return (
    <div style={{ position: "absolute", left, top: top + breathe(f, 5, 0.045), width: d, height: d, opacity: Math.min(1, p * 1.5) * (1 - ex),
      transform: `scale(${0.6 + 0.4 * p - ex * 0.2}) rotate(${(1 - p) * 10}deg)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgba(255,255,255,0.96)", boxShadow: "0 18px 44px rgba(20,48,74,0.22)" }} />
      <svg width={d} height={d} style={{ position: "absolute", inset: 0 }}>
        <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke={C.mint} strokeWidth={12} />
        <circle cx={d / 2} cy={d / 2} r={r} fill="none" stroke={C.teal} strokeWidth={12} strokeLinecap="round" pathLength={1}
          strokeDasharray={`${arc} 1`} transform={`rotate(-90 ${d / 2} ${d / 2})`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        fontFamily: "Montserrat", color: C.navy, opacity: 1 - st * 0.45 }}>
        <div style={{ fontWeight: 900, fontSize: d * 0.22, lineHeight: 1 }}>10–15</div>
        <div style={{ fontWeight: 700, fontSize: d * 0.1, letterSpacing: 3, color: C.muted, marginTop: 6 }}>МИНУТ</div>
      </div>
      <svg width={d} height={d} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M${d * 0.2} ${d * 0.2} L${d * 0.8} ${d * 0.8}`} stroke={C.navy} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - st} />
        <path d={`M${d * 0.8} ${d * 0.2} L${d * 0.2} ${d * 0.8}`} stroke={C.navy} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - st2} />
      </svg>
    </div>
  );
};

/** free-floating PNG (no frame) */
const Floater: React.FC<{ src: string; at: number; out: number; left: number; top: number; w: number; rot?: number }> = ({ src, at, out, left, top, w, rot = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 110, mass: 1 } });
  const ex = prog(f, out, out + 10, theme.ease.in);
  if (f < at - 1 || ex >= 1) return null;
  return (
    <div style={{ position: "absolute", left, top: top + breathe(f, 7, 0.05), width: w,
      opacity: Math.min(1, p * 1.5) * (1 - ex), filter: `blur(${(1 - Math.min(1, p * 1.2)) * 10 + ex * 8}px) drop-shadow(0 14px 26px rgba(20,48,74,0.28))`,
      transform: `translateY(${(1 - p) * 60}px) scale(${0.6 + 0.4 * p - ex * 0.2}) rotate(${rot + (1 - p) * -25 + Math.sin(f * 0.05) * 3}deg)` }}>
      <Img src={staticFile(src)} style={{ width: "100%" }} />
    </div>
  );
};

/** small teal badge with a shield, pinned to a picture */
const Badge: React.FC<{ at: number; out: number; left: number; top: number }> = ({ at, out, left, top }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 160 } });
  const ex = prog(f, out, out + 8, theme.ease.in);
  if (f < at || ex >= 1) return null;
  return (
    <div style={{ position: "absolute", left, top, width: 96, height: 96, borderRadius: "50%", background: C.teal, border: "5px solid #fff",
      display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(20,48,74,0.25)",
      opacity: (1 - ex), transform: `scale(${p * (1 - ex * 0.4)})` }}>
      <Shield at={at + 4} size={54} color="#fff" />
    </div>
  );
};

/** "send" button: paper plane flies away, then a check */
const Send: React.FC<{ at: number; fly: number; left: number; top: number; d: number }> = ({ at, fly, left, top, d }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 13, stiffness: 120 } });
  if (f < at - 1) return null;
  const fl = prog(f, fly, fly + 16, theme.ease.in);
  const press = 1 - 0.08 * Math.sin(Math.PI * prog(f, fly - 6, fly + 4, theme.ease.inOut));
  const trail = prog(f, fly, fly + 14, theme.ease.draw);
  return (
    <div style={{ position: "absolute", left, top: top + breathe(f, 5, 0.045), width: d, height: d, opacity: Math.min(1, p * 1.5),
      transform: `scale(${(0.6 + 0.4 * p) * press})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(150deg, #34A9BC, ${C.tealDeep})`,
        border: "6px solid #fff", boxShadow: "0 18px 44px rgba(20,48,74,0.25)" }} />
      <svg width={d} height={d} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d="M30 70 Q 60 55 120 -10" stroke="rgba(255,255,255,0.8)" strokeWidth={2.5} strokeDasharray="4 5" fill="none" opacity={trail * (1 - prog(f, fly + 14, fly + 24))}
          pathLength={1} />
        <g transform={`translate(${fl * 70} ${fl * -70}) scale(${1 - fl * 0.4})`} opacity={1 - prog(f, fly + 10, fly + 16)}>
          <path d="M28 50 L74 30 L60 74 L50 56 Z" fill="#fff" />
          <path d="M50 56 L74 30" stroke={C.tealDeep} strokeWidth={3} />
        </g>
      </svg>
      {f >= fly + 12 && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><Check at={fly + 12} size={d * 0.5} /></div>}
    </div>
  );
};

export const makeReel = (layout: "shoulder" | "side") => {
  const Comp: React.FC = () => {
    const f = useCurrentFrame();
    const fl = breathe(f, 3, 0.05);
    const side = layout === "side";
    const col = (top: number, shift = false): React.CSSProperties => ({ position: "absolute", left: shift && side ? 20 : 0, right: shift && side ? 290 : 0,
      top: top + fl, display: "flex", flexDirection: "column", gap: 12 });
    const RT = 1200;
    const pic = side ? { left: 790, top: 1170, d: 260 } : { left: 795, top: 690, d: 250 };
    const bac = side ? { left: 770, top: 1150, size: 290 } : { left: 790, top: 1270, size: 250 };
    const outQ = ANS - 6, outA = s(4.95), outC = s(6.6), outB = s(9.25), outI = s(10.95), outM = s(16.2), outP = s(18.4), outZ = s(20.35);
    const Q1 = Q.slice(0, 2) as W[], Q2 = Q.slice(2, 5) as W[], Q3 = Q.slice(5) as W[];
    const testPos = side ? { left: 860, top: 1090, w: 200 } : { left: 830, top: 720, w: 200 };
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <Footage from={0} muted origin="50% 35%" punches={[[ANS, 1.025], [s(11.06), 1.02], [s(16.4), 1.02], [s(20.48), 1.02]]} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 62%, rgba(10,30,45,0.14) 100%)" }} />
        <Audio src={staticFile("media/voice.wav")} />
        {SFX.map(([file, at, vol], i) => (
          <Sequence key={i} from={Math.max(0, s(at) - 1)} durationInFrames={s(1.2)}><Audio src={staticFile(`sfx/${file}.wav`)} volume={vol} /></Sequence>
        ))}

        {/* 0–3 question */}
        {f < outQ + 14 && (
          <div style={col(1170)}>
            <Ribbon at={-2} out={outQ} from={-1} rot={-2} bg={WHITE} x={-60}><Pop words={Q1} size={T} color={C.navy} weight={900} caps /></Ribbon>
            <Ribbon at={s(1.25)} out={outQ + 2} from={1} rot={1.5} bg={C.teal} x={70}><Pop words={Q2} size={T} color="#fff" weight={900} caps /></Ribbon>
            <Ribbon at={s(2.55)} out={outQ + 4} from={-1} rot={-1} bg={WHITE} x={-20}><Pop words={Q3} size={T} color={C.navy} weight={900} caps /></Ribbon>
          </div>
        )}
        {/* 3–5 yes */}
        {f >= ANS && f < outA + 14 && (
          <div style={col(1200)}>
            <Ribbon at={ANS + 2} out={outA} from={1} rot={-1.5} bg={C.teal} x={-30}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}><Check at={s(4.3)} size={48} /><Pop words={A1} size={46} color="#fff" weight={900} caps /></div>
            </Ribbon>
          </div>
        )}
        {/* 5–11 cystitis, bacteria */}
        <PicCircle at={s(5.05)} out={side ? s(8.35) : outB} d={pic.d} left={pic.left} top={pic.top} src="img/bladder.jpg" />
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
        <ShieldBurst at={s(10.46)} out={outI} cx={bac.left + bac.size / 2} cy={bac.top + bac.size / 2} />
        {f >= s(9.3) && f < outI + 14 && (
          <div style={col(RT, true)}>
            <Ribbon at={s(9.4)} out={outI} from={-1} rot={-1.5} bg={C.teal} x={side ? 0 : -40}><Pop words={B3} size={42} color="#fff" weight={900} caps /></Ribbon>
            <Ribbon at={s(10.4)} out={outI + 2} from={1} rot={1.5} bg={WHITE} x={side ? 30 : 40}><Pop words={B4} size={42} color={C.navy} weight={900} caps /></Ribbon>
          </div>
        )}
        {/* 11–16 no need to wait 10–15 min */}
        {f >= s(11.0) && f < outM + 14 && (
          <div style={col(1170, true)}>
            <Ribbon at={s(11.06)} out={outM} from={-1} rot={-1.5} bg={WHITE} x={side ? 0 : -40}><Pop words={M1} size={side ? 34 : 40} color={C.navy} weight={900} caps /></Ribbon>
            <Ribbon at={s(13.7)} out={outM + 2} from={1} rot={1.2} bg={C.teal} x={side ? 20 : 50}><Pop words={M2} size={42} color="#fff" weight={900} caps /></Ribbon>
            <Ribbon at={s(15.3)} out={outM + 4} from={-1} rot={-1.8} bg={C.navy} x={side ? 0 : -20}><Pop words={M3} size={44} color="#fff" weight={900} caps /></Ribbon>
          </div>
        )}
        <Timer at={s(13.7)} strike={s(15.4)} out={outM} left={pic.left} top={side ? pic.top : pic.top} d={pic.d} />
        {/* 16–18 does not protect from pregnancy */}
        {f >= s(16.3) && f < outP + 14 && (
          <div style={col(RT, true)}>
            <Ribbon at={s(16.4)} out={outP} from={1} rot={1.5} bg={WHITE} x={side ? 0 : -50}><Pop words={P1} size={42} color={C.navy} weight={900} caps /></Ribbon>
            <Ribbon at={s(17.15)} out={outP + 2} from={-1} rot={-1.2} bg={C.teal} x={side ? 10 : 30}><Pop words={P2} size={side ? 38 : 42} color="#fff" weight={900} caps /></Ribbon>
          </div>
        )}
        <Floater src="img/ptest.png" at={s(17.1)} out={outP} left={testPos.left} top={testPos.top} w={testPos.w} rot={8} />
        {/* 18.5–20.4 prevents cystitis */}
        <PicCircle at={s(18.5)} out={outZ} d={pic.d} left={pic.left} top={pic.top} src="img/bladder.jpg" />
        <Badge at={s(18.75)} out={outZ} left={pic.left + pic.d - 80} top={pic.top + pic.d - 90} />
        {f >= s(18.45) && f < outZ + 14 && (
          <div style={col(RT, true)}>
            <Ribbon at={s(18.5)} out={outZ} from={-1} rot={-1.5} bg={C.teal} x={side ? 0 : -20}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}><Check at={s(18.7)} size={44} /><Pop words={Z1} size={side ? 32 : 40} color="#fff" weight={900} caps /></div>
            </Ribbon>
          </div>
        )}
        {/* 20.5–end share */}
        {f >= s(20.4) && (
          <div style={col(1170, true)}>
            <Ribbon at={s(20.48)} from={1} rot={1.5} bg={WHITE} x={side ? 0 : -60}><Pop words={E1} size={42} color={C.navy} weight={900} caps /></Ribbon>
            <Ribbon at={s(21.65)} from={-1} rot={-1.2} bg={C.teal} x={side ? 10 : 40}><Pop words={E2} size={side ? 31 : 40} color="#fff" weight={900} caps /></Ribbon>
            <Ribbon at={s(22.85)} from={1} rot={-1.8} bg={C.navy} x={side ? -60 : -10}><Pop words={E3} size={44} color="#fff" weight={900} caps /></Ribbon>
          </div>
        )}
        <Send at={s(20.5)} fly={s(23.0)} left={pic.left} top={pic.top} d={pic.d} />
      </AbsoluteFill>
    );
  };
  return Comp;
};
