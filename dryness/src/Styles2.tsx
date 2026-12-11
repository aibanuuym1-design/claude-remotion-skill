// Round 2: no frames, text in the Instagram safe zone (over the shirt), three font systems.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { theme, s } from "./theme";
import { Draw, Words, Footage, Grade, Grain, prog, breathe } from "./kit";
import * as D from "./drawings";

const { c } = theme;

export type FontSys = {
  title: string; titleWeight: number; titleSize: number; caps?: boolean; tracking?: number;
  accent: string; accentWeight: number; accentItalic: boolean;
  label: string;
};
export const FONTS: Record<"L" | "O" | "Y", FontSys> = {
  // L — Lora, calm book serif + Onest labels
  L: { title: "Lora", titleWeight: 500, titleSize: 78, accent: "Lora", accentWeight: 500, accentItalic: true, label: "Onest" },
  // O — Onest, modern clinical sans: caps medium + light lines
  O: { title: "Onest", titleWeight: 600, titleSize: 64, caps: true, tracking: 1, accent: "Onest", accentWeight: 400, accentItalic: false, label: "Onest" },
  // Y — Ysabeau, soft humanist sans with a calligraphic italic
  Y: { title: "Ysabeau", titleWeight: 600, titleSize: 86, accent: "Ysabeau", accentWeight: 500, accentItalic: true, label: "Ysabeau" },
};

export type FrameKind = "line" | "glass" | "wine";
let TEXT: string = c.wine;
let LINE: string = c.wine;
let FRAME: FrameKind = "line";
// top panel, kept below the Instagram header (~220px)
const PANEL = { top: 260, h: 400, left: 60, right: 60 };
const TEXT_TOP = PANEL.top + 70;
// drawings sit inside the panel, right side
const ART = { left: 1080 - PANEL.right - 270, top: PANEL.top + 40 };

// panel without entrance (after a jump cut it must stay put)
const PanelStatic: React.FC = () => <Sequence from={-30} layout="none"><Panel /></Sequence>;

const Panel: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 22);
  const base: React.CSSProperties = { position: "absolute", left: PANEL.left, right: PANEL.right, top: PANEL.top, height: PANEL.h,
    opacity: p, transform: `translateY(${(1 - p) * 30}px)` };
  if (FRAME === "line") {
    const d = prog(f, 4, 34, theme.ease.draw);
    const W = 1080 - PANEL.left - PANEL.right, H = PANEL.h;
    return (
      <div style={{ ...base, background: "rgba(251,247,242,0.94)" }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <rect x={12} y={12} width={W - 24} height={H - 24} fill="none" stroke={c.gold} strokeWidth={1.5}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
          <rect x={20} y={20} width={W - 40} height={H - 40} fill="none" stroke={c.gold} strokeWidth={0.8} opacity={0.7}
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
          {[[12, 12], [W - 12, 12], [12, H - 12], [W - 12, H - 12]].map(([x, y], i) => (
            <rect key={i} x={x - 5} y={y - 5} width={10} height={10} fill={c.gold} transform={`rotate(45 ${x} ${y})`} opacity={d} />
          ))}
        </svg>
      </div>
    );
  }
  if (FRAME === "glass") {
    return <div style={{ ...base, borderRadius: 4, background: "rgba(255,255,255,0.45)", backdropFilter: "blur(22px) saturate(1.1)",
      WebkitBackdropFilter: "blur(22px)", borderTop: "1px solid rgba(255,255,255,0.9)", borderBottom: `2px solid ${c.wine}` }} />;
  }
  // wine: solid deep wine block, square, thin ivory inner rule
  return (
    <div style={{ ...base, background: c.wine }}>
      <div style={{ position: "absolute", inset: 14, border: "1px solid rgba(251,247,242,0.45)" }} />
    </div>
  );
};

const up = (fs: FontSys, w: string) => (fs.caps ? w.toUpperCase() : w);

const Label: React.FC<{ fs: FontSys; text: string; at: number; out?: number }> = ({ fs, text, at, out }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 20);
  const ex = out ? prog(f, out, out + 10, theme.ease.in) : 0;
  const rule = prog(f, at, at + 26, theme.ease.draw);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: p * (1 - ex), marginBottom: 16 }}>
      <div style={{ height: 1.5, width: 44 * rule, background: FRAME === "wine" ? c.plasma : c.gold }} />
      <div style={{ fontFamily: fs.label, fontWeight: 500, fontSize: 23, letterSpacing: 5 + (1 - p) * 8, color: FRAME === "wine" ? c.plasma : c.gold, textTransform: "uppercase" }}>{text}</div>
    </div>
  );
};

const Title: React.FC<{ fs: FontSys; words: [string, number][]; br?: number[]; out?: number; accent?: boolean; scale?: number }> = ({ fs, words, br, out, accent, scale = 1 }) => (
  <Words
    words={words.map(([w, t]) => [up(fs, w), t] as [string, number])}
    size={(accent ? fs.titleSize * 0.92 : fs.titleSize) * scale}
    font={accent ? fs.accent : fs.title}
    weight={accent ? fs.accentWeight : fs.titleWeight}
    italic={accent ? fs.accentItalic : false}
    color={TEXT} align="left" lh={1.05} br={br} out={out}
    tracking={accent ? 0 : fs.tracking ?? 0}
  />
);

const Block: React.FC<{ top?: number; children: React.ReactNode }> = ({ top = TEXT_TOP, children }) => (
  <div style={{ position: "absolute", left: PANEL.left + 60, width: 660, top, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>{children}</div>
);

/* drawings (wine ink on the wall) */
const Droplet: React.FC<{ at: number; crackAt: number }> = ({ at, crackAt }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 100 120" width={170} height={204} style={{ overflow: "visible", transform: `translateY(${breathe(f, 3)}px)` }}>
      <Draw d={D.DROP} at={at} dur={30} color={LINE} w={2.4} />
      <Draw d={D.DROP_SHINE} at={at + 22} dur={14} color={LINE} w={1.5} />
      {D.DROP_CRACKS.map((d, i) => <Draw key={i} d={d} at={crackAt + i * 4} dur={10} color={LINE} w={1.7} />)}
    </svg>
  );
};
const Check: React.FC<{ at: number }> = ({ at }) => (
  <svg viewBox="0 0 100 100" width={170} height={170} style={{ overflow: "visible" }}>
    <Draw d="M50 6 A44 44 0 1 1 49.9 6" at={at} dur={22} color={LINE} w={1.8} />
    <Draw d={D.CHECK} at={at + 14} dur={14} color={LINE} w={2.6} />
  </svg>
);
const Lens: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 200 200" width={250} height={250} style={{ overflow: "visible" }}>
      <Draw d={D.LENS} at={at} dur={28} color={LINE} w={2} />
      {D.LENS_TICKS.map((d, i) => <Draw key={i} d={d} at={at + 20 + i * 2} dur={8} color={LINE} w={1.6} />)}
      <g transform={`rotate(${f * 0.15} 100 100)`}>
        {D.RODS.map((d, i) => <Draw key={i} d={d} at={at + 26 + i * 3} dur={10} color={LINE} w={6} />)}
        {D.COCCI.map(([x, y], i) => {
          const p = prog(f, at + 40 + i * 3, at + 52 + i * 3);
          return <circle key={i} cx={x} cy={y} r={4.5 * p} fill="none" stroke={LINE} strokeWidth={1.8} />;
        })}
      </g>
    </svg>
  );
};
const Tube: React.FC<{ at: number; fillAt: number }> = ({ at, fillAt }) => {
  const f = useCurrentFrame();
  const red = prog(f, fillAt, fillAt + 30, theme.ease.inOut);
  const gold = prog(f, fillAt + 22, fillAt + 52, theme.ease.inOut);
  const redTop = 276 - red * 120;
  const goldTop = 156 - gold * 86;
  const wob = breathe(f, 2, 0.12);
  return (
    <svg viewBox="0 0 120 300" width={124} height={310} style={{ overflow: "visible" }}>
      <defs><clipPath id="tube2"><path d="M35 20 L35 250 A25 25 0 0 0 85 250 L85 20 Z" /></clipPath></defs>
      <g clipPath="url(#tube2)">
        <path d={`M30 ${goldTop + wob} Q60 ${goldTop - 4 - wob} 90 ${goldTop + wob} L90 ${redTop} L30 ${redTop} Z`} fill={c.plasma} opacity={gold * 0.9} />
        <path d={`M30 ${redTop} Q60 ${redTop - 3} 90 ${redTop} L90 300 L30 300 Z`} fill={c.blood} opacity={red > 0 ? 0.9 : 0} />
      </g>
      <Draw d={D.TUBE} at={at} dur={30} color={LINE} w={2.4} />
      <Draw d={D.TUBE_RIM} at={at + 18} dur={10} color={LINE} w={2.4} />
      {D.TUBE_MARKS.map((d, i) => <Draw key={i} d={d} at={at + 26 + i * 3} dur={8} color={LINE} w={1.5} />)}
    </svg>
  );
};

const Layers: React.FC<{ from: number; punches?: [number, number][]; origin?: string; staticPanel?: boolean; children?: React.ReactNode }> = ({ from, punches, origin, staticPanel, children }) => (
  <AbsoluteFill>
    <Footage from={from} punches={punches} origin={origin} />
    <Grade />
    {staticPanel ? <PanelStatic /> : <Panel />}
    {children}
    <Grain />
  </AbsoluteFill>
);

/* ---------- scenes ---------- */
const Hook: React.FC<{ fs: FontSys }> = ({ fs }) => {
  const swap = s(4.3);
  return (
    <Layers from={0} punches={[[s(2.38), 1.05], [swap, 1.04]]}>
      <Sequence durationInFrames={swap} layout="none">
        <Block>
          <Label fs={fs} text="Қыздардың жиі сұрағы" at={6} out={swap - 8} />
          <Title fs={fs} words={[["Асты", s(2.38)], ["неден", s(3.06)], ["құрғайды?", s(3.64)]]} br={[1]} out={swap - 8} />
        </Block>
        <div style={{ position: "absolute", left: ART.left + 50, top: ART.top + 60 }}><Droplet at={4} crackAt={s(3.64)} /></div>
      </Sequence>
      <Sequence from={swap} layout="none">
        <Block>
          <Title fs={fs} accent words={[["Қыздар,", s(4.32) - swap], ["одан", s(4.76) - swap], ["қорықпаймыз", s(5.16) - swap]]} br={[1]} />
        </Block>
        <div style={{ position: "absolute", left: ART.left + 50, top: ART.top + 80 }}><Check at={s(5.16) - swap} /></div>
      </Sequence>
    </Layers>
  );
};

const Flora: React.FC<{ fs: FontSys }> = ({ fs }) => (
  <Layers from={13.2} punches={[[s(1.72), 1.06]]}>
    <Block>
      <Label fs={fs} text="Себебі" at={6} />
      <Title fs={fs} words={[["Микрофлораның", s(1.72)], ["бұзылуы", s(2.64)]]} br={[0]} scale={fs.caps ? 0.86 : 0.86} />
    </Block>
    <div style={{ position: "absolute", left: ART.left + 10, top: ART.top + 40 }}><Lens at={6} /></div>
  </Layers>
);

// CTA: "например" removed — source 27.4→31.08, then 31.85→34.2
const CUT_A = [27.4, 31.08] as const;
const CUT_B = 31.85;
const CTA_A = s(CUT_A[1] - CUT_A[0]);
const Cta: React.FC<{ fs: FontSys }> = ({ fs }) => (
  <AbsoluteFill>
    <Sequence durationInFrames={CTA_A}><Layers from={CUT_A[0]} punches={[[s(2.34), 1.05]]} /></Sequence>
    <Sequence from={CTA_A}><Layers from={CUT_B} punches={[[0, 1.1]]} staticPanel /></Sequence>
    <Block>
      <Label fs={fs} text="Қабылдауға келіңіз" at={s(0.7)} out={CTA_A - 10} />
      <Title fs={fs} accent words={[["Тексеріліп,", s(1.72)], ["оның", s(2.34)], ["емі —", s(3.38)]]} br={[0]} scale={0.8} out={CTA_A - 8} />
    </Block>
    <Sequence from={CTA_A} layout="none">
      <Block top={TEXT_TOP + 40}>
        <Label fs={fs} text="Емі" at={0} />
        <Title fs={fs} words={[["Плазмотерапия", 2]]} scale={fs.caps ? 0.82 : 0.86} />
      </Block>
    </Sequence>
    <div style={{ position: "absolute", left: ART.left + 100, top: ART.top + 10 }}><Tube at={8} fillAt={CTA_A} /></div>
    <Grain />
  </AbsoluteFill>
);

export const SAMPLE2_LEN = s(6.1) + s(4.9) + CTA_A + s(34.2 - CUT_B);

export const makeStyle = (k: keyof typeof FONTS, fr: FrameKind): React.FC => () => {
  const fs = FONTS[k];
  FRAME = fr;
  TEXT = fr === "wine" ? c.ivory : c.wine;
  LINE = fr === "wine" ? c.ivory : c.wine;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={s(6.1)}><Hook fs={fs} /></Sequence>
      <Sequence from={s(6.1)} durationInFrames={s(4.9)}><Flora fs={fs} /></Sequence>
      <Sequence from={s(11)}><Cta fs={fs} /></Sequence>
    </AbsoluteFill>
  );
};
