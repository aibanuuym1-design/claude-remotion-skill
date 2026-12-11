import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { theme, s } from "./theme";
import { Draw, Words, Footage, Grade, Grain, Label, prog, breathe } from "./kit";
import * as D from "./drawings";

const { c, f: F } = theme;
// sample segments: [sourceStartSec, lengthSec]
export const SEG = { hook: [0, 6.1], flora: [13.2, 4.9], cta: [27.4, 6.8] } as const;
export const SAMPLE_LEN = s(6.1) + s(4.9) + s(6.8);

/* ---------- shared drawings ---------- */
const Droplet: React.FC<{ at: number; crackAt: number; size: number; color?: string }> = ({ at, crackAt, size, color = c.wine }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 100 120" width={size} height={size * 1.2} style={{ overflow: "visible", transform: `translateY(${breathe(f, 3)}px)` }}>
      <Draw d={D.DROP} at={at} dur={30} color={color} w={2.2} />
      <Draw d={D.DROP_SHINE} at={at + 22} dur={14} color={color} w={1.4} />
      {D.DROP_CRACKS.map((d, i) => <Draw key={i} d={d} at={crackAt + i * 4} dur={10} color={color} w={1.6} />)}
    </svg>
  );
};

const Lens: React.FC<{ at: number; size: number; color?: string; disk?: string }> = ({ at, size, color = c.wine, disk }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: "visible" }}>
      {disk && <circle cx={100} cy={100} r={88} fill={disk} opacity={prog(f, at, at + 15)} />}
      <Draw d={D.LENS} at={at} dur={28} color={color} w={2} />
      {D.LENS_TICKS.map((d, i) => <Draw key={i} d={d} at={at + 20 + i * 2} dur={8} color={color} w={1.5} />)}
      <g transform={`rotate(${f * 0.15} 100 100)`}>
        {D.RODS.map((d, i) => <Draw key={i} d={d} at={at + 26 + i * 3} dur={10} color={color} w={6} />)}
        {D.COCCI.map(([x, y], i) => {
          const p = prog(f, at + 40 + i * 3, at + 52 + i * 3);
          return <circle key={i} cx={x} cy={y} r={4.5 * p} fill="none" stroke={color} strokeWidth={1.6} />;
        })}
      </g>
    </svg>
  );
};

const Tube: React.FC<{ at: number; fillAt: number; size: number; color?: string }> = ({ at, fillAt, size, color = c.wine }) => {
  const f = useCurrentFrame();
  const red = prog(f, fillAt, fillAt + 30, theme.ease.inOut);
  const gold = prog(f, fillAt + 22, fillAt + 52, theme.ease.inOut);
  const redTop = 276 - red * 120; // blood layer rises to y=156
  const goldTop = 156 - gold * 86; // plasma above to y=70
  const wob = breathe(f, 2, 0.12);
  return (
    <svg viewBox="0 0 120 300" width={size * 0.4} height={size} style={{ overflow: "visible" }}>
      <defs><clipPath id="tube"><path d="M35 20 L35 250 A25 25 0 0 0 85 250 L85 20 Z" /></clipPath></defs>
      <g clipPath="url(#tube)">
        <path d={`M30 ${goldTop + wob} Q60 ${goldTop - 4 - wob} 90 ${goldTop + wob} L90 ${redTop} L30 ${redTop} Z`} fill={c.plasma} opacity={gold * 0.85} />
        <path d={`M30 ${redTop} Q60 ${redTop - 3} 90 ${redTop} L90 300 L30 300 Z`} fill={c.blood} opacity={red > 0 ? 0.85 : 0} />
      </g>
      <Draw d={D.TUBE} at={at} dur={30} color={color} w={2.2} />
      <Draw d={D.TUBE_RIM} at={at + 18} dur={10} color={color} w={2.2} />
      {D.TUBE_MARKS.map((d, i) => <Draw key={i} d={d} at={at + 26 + i * 3} dur={8} color={color} w={1.4} />)}
    </svg>
  );
};

const Check: React.FC<{ at: number; size: number; color?: string }> = ({ at, size, color = c.wine }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ overflow: "visible" }}>
    <Draw d="M50 6 A44 44 0 1 1 49.9 6" at={at} dur={22} color={color} w={1.6} />
    <Draw d={D.CHECK} at={at + 14} dur={14} color={color} w={2.4} />
  </svg>
);

const Layers: React.FC<{ from: number; punches?: [number, number][]; children: React.ReactNode }> = ({ from, punches, children }) => (
  <AbsoluteFill>
    <Footage from={from} punches={punches} />
    <Grade />
    {children}
    <Grain />
  </AbsoluteFill>
);

/* ======================= STYLE A — Ink sketchbook cards ======================= */
const Card: React.FC<{ out?: number; top?: number; height: number; children: React.ReactNode }> = ({ out, top = 190, height, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: theme.spring.smooth });
  const ex = out ? prog(f, out, out + 10, theme.ease.in) : 0;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, height, borderRadius: 30, background: c.ivory,
      boxShadow: "0 30px 60px rgba(110,30,42,0.10)", border: `1px solid ${c.rose}`,
      opacity: p * (1 - ex), transform: `translateY(${(1 - p) * 40 - ex * 20}px) scale(${0.96 + 0.04 * p})`, overflow: "hidden" }}>
      {children}
    </div>
  );
};

const AHook: React.FC = () => {
  const swap = s(4.3);
  return (
    <Layers from={0} punches={[[s(2.38), 1.06]]}>
      <Card height={380}>
        <div style={{ position: "absolute", left: 60, top: 54 }}><Label text="Қыздардың жиі сұрағы" at={6} out={swap - 6} /></div>
        <div style={{ position: "absolute", left: 56, top: 110 }}>
          <Words words={[["Асты", s(2.38)], ["неден", s(3.06)], ["құрғайды?", s(3.64)]]} size={104} br={[1]} out={swap - 8} />
        </div>
        <div style={{ position: "absolute", left: 56, top: 120 }}>
          <Words words={[["Қыздар,", s(4.32)], ["одан", s(4.76)], ["қорықпаймыз", s(5.16)]]} size={92} italic br={[1]} />
        </div>
        <div style={{ position: "absolute", right: 70, top: 70 }}>
          <Sequence durationInFrames={swap} layout="none"><Droplet at={4} crackAt={s(3.64)} size={190} /></Sequence>
          <Sequence from={swap} layout="none"><div style={{ marginTop: 40 }}><Check at={s(5.16) - swap} size={180} /></div></Sequence>
        </div>
      </Card>
    </Layers>
  );
};

const AFlora: React.FC = () => (
  <Layers from={SEG.flora[0]} punches={[[s(1.72), 1.07]]}>
    <Card height={380}>
      <div style={{ position: "absolute", left: 50, top: 60 }}><Lens at={4} size={260} /></div>
      <div style={{ position: "absolute", left: 360, top: 70 }}><Label text="Себебі" at={8} /></div>
      <div style={{ position: "absolute", left: 356, top: 124 }}>
        <Words words={[["Микрофлораның", s(1.72)], ["бұзылуы", s(2.64)]]} size={74} br={[0]} />
      </div>
    </Card>
  </Layers>
);

const ACta: React.FC = () => (
  <Layers from={SEG.cta[0]} punches={[[s(4.26), 1.06]]}>
    <Card height={420}>
      <div style={{ position: "absolute", left: 60, top: 60 }}><Label text="Қабылдауға келіңіз" at={s(0.7)} /></div>
      <div style={{ position: "absolute", left: 56, top: 118 }}>
        <Words words={[["Тексеріліп,", s(1.72)], ["ем", s(3.38)], ["аламыз", s(3.6)]]} size={66} italic color={c.wineSoft} br={[0]} />
      </div>
      <div style={{ position: "absolute", left: 56, top: 268 }}>
        <Words words={[["Плазмотерапия", s(4.26)]]} size={96} />
      </div>
      <div style={{ position: "absolute", right: 90, top: 36 }}><Tube at={6} fillAt={s(4.26)} size={340} /></div>
    </Card>
  </Layers>
);

export const StyleA: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={s(6.1)}><AHook /></Sequence>
    <Sequence from={s(6.1)} durationInFrames={s(4.9)}><AFlora /></Sequence>
    <Sequence from={s(11)} durationInFrames={s(6.8)}><ACta /></Sequence>
  </AbsoluteFill>
);

/* ======================= STYLE B — Anatomical atlas callouts ======================= */
// model on table ≈ (860, 1740); clear wall at top 120..420
const MODEL = { x: 860, y: 1735 };
const Callout: React.FC<{ at: number; from: [number, number]; via: [number, number]; tag: string; out?: number }> = ({ at, from, via, tag, out }) => {
  const f = useCurrentFrame();
  const ex = out ? prog(f, out, out + 10, theme.ease.in) : 0;
  const ring = `M${MODEL.x + 170} ${MODEL.y} A170 175 0 1 1 ${MODEL.x + 169.9} ${MODEL.y - 1}`;
  const line = `M${from[0]} ${from[1]} L${via[0]} ${via[1]} L${MODEL.x + 150} ${MODEL.y - 90}`;
  const tp = prog(f, at + 30, at + 48);
  return (
    <AbsoluteFill style={{ opacity: 1 - ex }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Draw d={line} at={at} dur={30} color={c.ivory} w={2} />
        <Draw d={ring} at={at + 22} dur={30} color={c.ivory} w={2} />
        <circle cx={from[0]} cy={from[1]} r={6 * prog(f, at, at + 8)} fill={c.ivory} />
      </svg>
      <div style={{ position: "absolute", left: via[0] - 250, top: via[1] - 56, width: 240, textAlign: "right",
        fontFamily: F.serif, fontStyle: "italic", fontSize: 44, color: c.ivory, opacity: tp, transform: `translateX(${(1 - tp) * 16}px)` }}>{tag}</div>
    </AbsoluteFill>
  );
};

const BTitle: React.FC<{ num: string; label: string; children: React.ReactNode; out?: number }> = ({ num, label, children, out }) => {
  const f = useCurrentFrame();
  const rule = prog(f, 4, 30, theme.ease.draw);
  const ex = out ? prog(f, out, out + 10, theme.ease.in) : 0;
  return (
    <div style={{ position: "absolute", left: 80, top: 110, right: 80, opacity: 1 - ex }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ fontFamily: F.serif, fontSize: 40, color: c.gold, fontStyle: "italic" }}>{num}</div>
        <div style={{ height: 1.5, width: 120 * rule, background: c.gold }} />
        <Label text={label} at={8} size={24} />
      </div>
      <div style={{ marginTop: 10 }}>{children}</div>
    </div>
  );
};

const BHook: React.FC = () => {
  const swap = s(4.3);
  return (
    <Layers from={0} punches={[[s(2.38), 1.05]]}>
      <Sequence durationInFrames={swap}>
        <BTitle num="01" label="Жиі сұрақ" out={swap - 10}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
            <Words words={[["Асты", s(2.38)], ["неден", s(3.06)], ["құрғайды?", s(3.64)]]} size={92} br={[1]} />
          </div>
        </BTitle>
        <div style={{ position: "absolute", right: 90, top: 470 }}><Droplet at={6} crackAt={s(3.64)} size={120} color={c.wine} /></div>
        <Callout at={s(3.1)} from={[1000, 700]} via={[1000, 1450]} tag="құрғақтық" out={swap - 10} />
      </Sequence>
      <Sequence from={swap}>
        <BTitle num="02" label="Қорықпаймыз">
          <Words words={[["Қыздар,", s(4.32) - swap], ["одан", s(4.76) - swap], ["қорықпаймыз", s(5.16) - swap]]} size={88} italic br={[1]} />
        </BTitle>
      </Sequence>
    </Layers>
  );
};

const BFlora: React.FC = () => {
  const f = useCurrentFrame();
  const lp = prog(f, 10, 40);
  return (
    <Layers from={SEG.flora[0]} punches={[[s(1.72), 1.06]]}>
      <BTitle num="03" label="Себебі">
        <Words words={[["Микрофлораның", s(1.72)], ["бұзылуы", s(2.64)]]} size={88} br={[0]} />
      </BTitle>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Draw d={`M890 760 C900 1100 1010 1300 ${MODEL.x + 120} ${MODEL.y - 120}`} at={30} dur={34} color={c.ivory} w={2} />
      </svg>
      <div style={{ position: "absolute", left: 720, top: 470, transform: `scale(${0.9 + 0.1 * lp})` }}>
        <Lens at={8} size={330} disk="rgba(251,247,242,0.9)" />
      </div>
    </Layers>
  );
};

const BCta: React.FC = () => (
  <Layers from={SEG.cta[0]} punches={[[s(4.26), 1.06]]}>
    <BTitle num="04" label="Емі">
      <Words words={[["Келіп,", 2], ["тексеріліп", s(1.72)]]} size={56} italic color={c.wineSoft} />
      <div style={{ marginTop: 4 }}><Words words={[["Плазмотерапия", s(4.26)]]} size={96} /></div>
    </BTitle>
    <div style={{ position: "absolute", left: 80, top: 1830, padding: "14px 26px", borderRadius: 40,
      background: "rgba(251,247,242,0.92)", opacity: prog(useCurrentFrame(), s(0.7), s(0.7) + 18) }}>
      <Label text="Қабылдауға жазылу" at={s(0.7)} color={c.wine} size={22} />
    </div>
    <div style={{ position: "absolute", right: 70, top: 440, padding: "30px 40px", borderRadius: 120, background: "rgba(251,247,242,0.9)" }}><Tube at={8} fillAt={s(4.26)} size={340} color={c.wine} /></div>
  </Layers>
);

export const StyleB: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={s(6.1)}><BHook /></Sequence>
    <Sequence from={s(6.1)} durationInFrames={s(4.9)}><BFlora /></Sequence>
    <Sequence from={s(11)} durationInFrames={s(6.8)}><BCta /></Sequence>
  </AbsoluteFill>
);

/* ======================= STYLE C — Editorial magazine header ======================= */
const Header: React.FC<{ h: number; num: string; children: React.ReactNode; icon?: React.ReactNode }> = ({ h, num, children, icon }) => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 22, theme.ease.inOut);
  const rule = prog(f, 10, 40, theme.ease.draw);
  const np = prog(f, 4, 30);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * p, background: c.blush }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: h * p - 30, height: 1.5, background: c.wine, transform: `scaleX(${rule})`, transformOrigin: "left" }} />
      <div style={{ position: "absolute", right: 60, top: 90, fontFamily: F.serif, fontWeight: 400, fontSize: 300, lineHeight: 1,
        color: "transparent", WebkitTextStroke: `1.5px ${c.rose}`, opacity: np, transform: `translateY(${(1 - np) * 40}px)` }}>{num}</div>
      {icon && <div style={{ position: "absolute", right: 80, top: h - 260 }}>{icon}</div>}
      <div style={{ position: "absolute", left: 70, top: 130, right: 70 }}>{children}</div>
    </>
  );
};

const CHook: React.FC = () => {
  const swap = s(4.3);
  return (
    <Layers from={0} punches={[[s(2.38), 1.05], [swap, 1.05]]}>
      <Header h={720} num="?" icon={<Sequence durationInFrames={swap} layout="none"><Droplet at={10} crackAt={s(3.64)} size={150} /></Sequence>}>
        <Label text="Қыздардың жиі сұрағы" at={8} color={c.wineSoft} out={swap - 8} />
        <div style={{ marginTop: 30 }}>
          <Words words={[["Асты", s(2.38)], ["неден", s(3.06)], ["құрғайды?", s(3.64)]]} size={132} weight={400} lh={0.95} br={[1]} out={swap - 8} />
        </div>
        <div style={{ position: "absolute", top: 70 }}>
          <Words words={[["Қыздар,", s(4.32)], ["одан", s(4.76)], ["қорықпаймыз", s(5.16)]]} size={112} italic weight={400} lh={0.95} br={[0, 1]} />
        </div>
      </Header>
    </Layers>
  );
};

const CFlora: React.FC = () => (
  <Layers from={SEG.flora[0]} punches={[[s(1.72), 1.06]]}>
    <Header h={720} num="01" icon={<Lens at={14} size={230} />}>
      <Label text="Себебі" at={8} color={c.wineSoft} />
      <div style={{ marginTop: 30 }}>
        <Words words={[["Микро-", s(1.72)], ["флораның", s(2.1)], ["бұзылуы", s(2.64)]]} size={126} weight={400} lh={0.95} br={[0, 1]} />
      </div>
    </Header>
  </Layers>
);

const CCta: React.FC = () => (
  <Layers from={SEG.cta[0]} punches={[[s(4.26), 1.06]]}>
    <Header h={760} num="" icon={<Tube at={10} fillAt={s(4.26)} size={330} />}>
      <Label text="Қабылдауға келіңіз" at={s(0.7)} color={c.wineSoft} />
      <div style={{ marginTop: 30 }}>
        <Words words={[["Тексеріліп,", s(1.72)], ["емі —", s(3.38)]]} size={70} italic weight={400} br={[0]} color={c.wineSoft} />
      </div>
      <div style={{ marginTop: 10 }}>
        <Words words={[["Плазмо-", s(4.26)], ["терапия", s(4.6)]]} size={120} weight={400} lh={0.95} br={[0]} />
      </div>
    </Header>
  </Layers>
);

export const StyleC: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={s(6.1)}><CHook /></Sequence>
    <Sequence from={s(6.1)} durationInFrames={s(4.9)}><CFlora /></Sequence>
    <Sequence from={s(11)} durationInFrames={s(6.8)}><CCta /></Sequence>
  </AbsoluteFill>
);
