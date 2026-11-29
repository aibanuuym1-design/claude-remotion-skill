import React from 'react';
import {AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {C, Footage, Pill, PopIcon, Sfx, clamp, useFonts, useSpring} from './core';

// word times (frames @30): Қазақстанның 0 · гинекологиясын 25 · жарып 52 · жатқан 68 · СО2 81 · сужение 100
// омоложение 116 · процедурасы 134 · біздің 165 · клиникада 185 · 50 200 · жеңілдікпен 230

export const Center: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top, children, style}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', ...style}}>{children}</div>
);

/** exit helper: fly up + blur between [a, a+8] */
export const useExit = (a: number) => {
  const f = useCurrentFrame();
  const e = interpolate(f, [a, a + 8], [0, 1], clamp);
  return {style: {position: 'absolute' as const, inset: 0, opacity: 1 - e, transform: `translateY(${-90 * e}px)`, filter: `blur(${12 * e}px)`}, gone: f > a + 8};
};

/** Solid card with a blur-in pop */
export const Card: React.FC<{at: number; bg: string; color: string; size: number; children: React.ReactNode; accent?: string}> = ({
  at, bg, color, size, children,
}) => {
  const f = useCurrentFrame();
  const p = useSpring(at, {damping: 13, stiffness: 190, mass: 0.7});
  if (f < at) return null;
  return (
    <div style={{display: 'inline-block', background: bg, color, font: `900 ${size}px/1.05 Mont`, letterSpacing: -1,
      padding: `${size * 0.16}px ${size * 0.38}px`, borderRadius: size * 0.24,
      transform: `scale(${0.6 + 0.4 * p}) translateY(${(1 - p) * 50}px)`, opacity: Math.min(1, p * 2),
      filter: `blur(${(1 - Math.min(1, p)) * 14}px)`}}>{children}</div>
  );
};

/** Laser beam line */
export const Beam: React.FC<{y: number; o: number; x0?: number; x1?: number; vertical?: boolean}> = ({y, o, x0 = -40, x1 = 1120}) => (
  <div style={{position: 'absolute', left: x0, width: Math.max(0, x1 - x0), top: y - 3, height: 6, opacity: o,
    background: C.white, borderRadius: 6,
    boxShadow: `0 0 12px 4px ${C.white}, 0 0 40px 14px ${C.blue}, 0 0 90px 30px rgba(47,111,228,.55)`}} />
);

export const Sparks: React.FC<{at: number; dur: number; y0: number; y1: number; seed: string; n?: number}> = ({at, dur, y0, y1, seed, n = 22}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const born = at + Math.floor(random(seed + 'b' + i) * dur);
        const t = f - born;
        if (t < 0 || t > 16) return null;
        const x = 120 + random(seed + 'x' + i) * 840;
        const y = y0 + (y1 - y0) * ((born - at) / dur);
        const vx = (random(seed + 'vx' + i) - 0.5) * 18, vy = -6 - random(seed + 'vy' + i) * 10;
        return <div key={i} style={{position: 'absolute', left: x + vx * t, top: y + vy * t + 0.9 * t * t, width: 8, height: 8,
          borderRadius: 4, background: i % 3 ? C.white : C.yellow, opacity: 1 - t / 16, boxShadow: `0 0 10px ${C.blue}`}} />;
      })}
    </>
  );
};

/** Laser scans top→bottom and "burns in" its children */
export const LaserReveal: React.FC<{at: number; top: number; h: number; dur?: number; children: React.ReactNode; seed: string}> = ({
  at, top, h, dur = 12, children, seed,
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f, [at, at + dur], [0, 1], clamp);
  const y = top + h * s;
  const o = interpolate(f, [at, at + 2, at + dur, at + dur + 5], [0, 1, 1, 0], clamp);
  const glow = interpolate(f, [at + dur, at + dur + 10], [1, 0], clamp);
  return (
    <>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 ${1920 - y}px 0)`,
        filter: `drop-shadow(0 0 ${24 * glow}px rgba(120,180,255,${glow}))`}}>{children}</div>
      <Beam y={y} o={o} />
      <Sparks at={at} dur={dur} y0={top} y1={top + h} seed={seed} />
    </>
  );
};

/* ---------------- Opening A: "ЖАРЫП" explodes ---------------- */
const BlastWord: React.FC<{at: number; word: string; size: number}> = ({at, word, size}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{font: `900 ${size}px/1 Mont`, color: C.navy, letterSpacing: -6, whiteSpace: 'nowrap'}}>
      {word.split('').map((ch, i) => {
        const p = useSpringSafe(f - at - i * 1.2);
        const dx = (random('dx' + i) - 0.5) * 900, dy = (random('dy' + i) - 0.5) * 700, r = (random('r' + i) - 0.5) * 140;
        return <span key={i} style={{display: 'inline-block',
          transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p)}px) rotate(${r * (1 - p)}deg) scale(${2.2 - 1.2 * p})`,
          opacity: Math.min(1, p * 3)}}>{ch}</span>;
      })}
    </div>
  );
};
// local spring without hooks-in-loop issues
function useSpringSafe(t: number) {
  if (t <= 0) return 0;
  const k = 1 - Math.exp(-t / 2.6) * Math.cos(t / 2.2);
  return Math.min(1.08, k);
}

export const Shock: React.FC<{at: number; cy: number}> = ({at, cy}) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 4, 9].map((d) => {
        const r = interpolate(f, [at + d, at + d + 22], [0, 1], clamp);
        if (f < at + d || r >= 1) return null;
        const R = 1300 * r;
        return <div key={d} style={{position: 'absolute', left: 540 - R / 2, top: cy - R / 2, width: R, height: R,
          borderRadius: '50%', border: `${14 * (1 - r)}px solid ${d === 4 ? C.yellow : C.white}`, opacity: 1 - r}} />;
      })}
      {Array.from({length: 18}, (_, i) => {
        const t = f - at;
        if (t < 0 || t > 20) return null;
        const a = (i / 18) * Math.PI * 2 + random('a' + i) * 0.3;
        const v = 30 + random('v' + i) * 30;
        return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * v * t, top: cy + Math.sin(a) * v * t * 0.8,
          width: 26, height: 6, borderRadius: 3, background: i % 2 ? C.white : C.yellow,
          transform: `rotate(${a}rad)`, opacity: 1 - t / 20}} />;
      })}
    </>
  );
};

export const PhaseHookA: React.FC = () => {
  const f = useCurrentFrame();
  const ex = useExit(76);
  const flash = interpolate(f, [52, 54, 62], [0, 0.55, 0], clamp);
  if (ex.gone) return null;
  return (
    <>
      <div style={ex.style}>
        <Center top={960}><Card at={0} bg={C.white} color={C.navy} size={84}>ҚАЗАҚСТАННЫҢ</Card></Center>
        <Center top={1075}><Card at={24} bg={C.blue} color={C.white} size={84}>ГИНЕКОЛОГИЯСЫН</Card></Center>
        <Shock at={52} cy={1290} />
        <Center top={1190}><BlastWord at={52} word="ЖАРЫП" size={210} /></Center>
        <Center top={1420}><Pill at={68} bg={C.yellow} color={C.navy} size={58}>ЖАТҚАН</Pill></Center>
      </div>
      <AbsoluteFill style={{background: C.white, opacity: flash}} />
      <Sfx at={0} src="whoosh.wav" vol={0.1} />
      <Sfx at={24} src="pop.wav" />
      <Sfx at={51} src="impact.wav" vol={0.22} />
      <Sfx at={68} src="pop.wav" />
    </>
  );
};

/* ---------------- Opening B: laser writes each word ---------------- */
export const PhaseHookB: React.FC = () => {
  const ex = useExit(76);
  if (ex.gone) return null;
  const line = (txt: string, color: string, size: number) => (
    <div style={{font: `900 ${size}px/1 Mont`, color, letterSpacing: -3, whiteSpace: 'nowrap'}}>{txt}</div>
  );
  return (
    <div style={ex.style}>
      <LaserReveal at={0} top={980} h={100} dur={10} seed="l1"><Center top={980}>{line('ҚАЗАҚСТАННЫҢ', C.navy, 104)}</Center></LaserReveal>
      <LaserReveal at={24} top={1095} h={100} dur={10} seed="l2"><Center top={1095}>{line('ГИНЕКОЛОГИЯСЫН', C.blue, 96)}</Center></LaserReveal>
      <LaserReveal at={51} top={1210} h={200} dur={12} seed="l3"><Center top={1210}>{line('ЖАРЫП', C.navy, 210)}</Center></LaserReveal>
      <Center top={1430}><Pill at={68} bg={C.yellow} color={C.navy} size={58}>ЖАТҚАН</Pill></Center>
      <Sfx at={0} src="zap.wav" vol={0.13} />
      <Sfx at={24} src="zap.wav" vol={0.13} />
      <Sfx at={51} src="zap.wav" vol={0.16} />
      <Sfx at={63} src="impact.wav" vol={0.16} />
      <Sfx at={68} src="pop.wav" />
    </div>
  );
};

/* ---------------- shared: procedures → clinic → −50% reveal ---------------- */
export const SideChip: React.FC<{at: number; top: number; fromLeft: boolean; children: React.ReactNode; bg: string; color: string}> = ({
  at, top, fromLeft, children, bg, color,
}) => {
  const f = useCurrentFrame();
  const p = useSpring(at, {damping: 14, stiffness: 170});
  if (f < at) return null;
  return (
    <Center top={top}>
      <span style={{display: 'inline-block', font: '800 78px Mont', color, background: bg, padding: '16px 52px', borderRadius: 999,
        transform: `translateX(${(fromLeft ? -1 : 1) * 900 * (1 - p)}px) rotate(${(fromLeft ? -1 : 1) * 3 * (1 - p)}deg)`}}>{children}</span>
    </Center>
  );
};

export const PhaseProcedures: React.FC = () => {
  const ex = useExit(158);
  const f = useCurrentFrame();
  if (f < 80 || ex.gone) return null;
  return (
    <div style={ex.style}>
      <SideChip at={81} top={1000} fromLeft bg={C.navy} color={C.white}>СО2</SideChip>
      <SideChip at={100} top={1125} fromLeft={false} bg={C.blue} color={C.white}>сужение</SideChip>
      <SideChip at={116} top={1250} fromLeft bg={C.white} color={C.navy}>омоложение</SideChip>
      <Center top={1395}><Card at={134} bg={C.yellow} color={C.navy} size={56}>ПРОЦЕДУРАСЫ</Card></Center>
      <Sfx at={80} src="whoosh.wav" vol={0.1} /><Sfx at={99} src="whoosh.wav" vol={0.1} />
      <Sfx at={115} src="whoosh.wav" vol={0.1} /><Sfx at={134} src="pop.wav" />
    </div>
  );
};

export const PhaseClinic: React.FC = () => {
  const ex = useExit(196);
  const f = useCurrentFrame();
  if (f < 163 || ex.gone) return null;
  return (
    <div style={ex.style}>
      <Center top={1120}><Card at={165} bg={C.white} color={C.navy} size={92}>БІЗДІҢ</Card></Center>
      <Center top={1250}><Card at={184} bg={C.blue} color={C.white} size={92}>КЛИНИКАДА</Card></Center>
      <Sfx at={165} src="pop.wav" /><Sfx at={184} src="pop.wav" />
    </div>
  );
};

export const Emo: React.FC<{at: number; x: number; y: number; rot?: number; size?: number; children: React.ReactNode}> = ({at, x, y, rot = 0, size = 150, children}) => {
  const f = useCurrentFrame();
  const p = useSpring(at, {damping: 9, stiffness: 200, mass: 0.6});
  if (f < at) return null;
  const bob = Math.sin((f - at) / 7) * 8;
  return <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + bob, fontSize: size, lineHeight: 1,
    fontFamily: 'Noto Color Emoji', transform: `scale(${p}) rotate(${rot * p}deg)`}}>{children}</div>;
};

export const PriceCard: React.FC<{at: number; scale?: number}> = ({at, scale = 1}) => {
  const f = useCurrentFrame();
  const p = useSpring(at, {damping: 12, stiffness: 190, mass: 0.7});
  if (f < at) return null;
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 22 * scale, background: C.white, borderRadius: 30 * scale,
      padding: `${12 * scale}px ${26 * scale}px ${12 * scale}px ${40 * scale}px`,
      transform: `scale(${(0.5 + 0.5 * p) * scale}) rotate(${-4 * (1 - p)}deg)`, opacity: Math.min(1, p * 2), transformOrigin: 'center'}}>
      <span style={{font: '700 52px Mont', color: C.blue}}>небәрі</span>
      <span style={{font: '900 92px/1.05 Mont', color: C.navy, letterSpacing: -2}}>35.000 тг</span>
      <span style={{position: 'relative', width: 100, height: 100, display: 'inline-block'}}><PopIcon at={at + 5} x={50} y={50} kind="shock" size={100} rot={8} /></span>
    </div>
  );
};

export const PhaseOffer: React.FC = () => {
  const f = useCurrentFrame();
  const ex = useExit(254);
  if (f < 199 || ex.gone) return null;
  return (
    <div style={ex.style}>
      <LaserReveal at={200} top={1040} h={300} dur={14} seed="offer">
        <Center top={1040}>
          <div style={{font: '900 300px/1 Mont', color: C.navy, letterSpacing: -14}}>−50<span style={{color: C.blue}}>%</span></div>
        </Center>
      </LaserReveal>
      <Center top={960}><Pill at={212} bg={C.blue} size={54}>АКЦИЯ</Pill></Center>
      <Center top={1335}><Pill at={228} bg={C.yellow} color={C.navy} size={58}>ЖЕҢІЛДІКПЕН</Pill></Center>
      <Center top={1440}><PriceCard at={234} /></Center>
      <Sfx at={199} src="zap.wav" vol={0.16} />
      <Sfx at={213} src="impact.wav" vol={0.18} />
      <Sfx at={228} src="pop.wav" />
      <Sfx at={234} src="impact.wav" vol={0.12} />
    </div>
  );
};

const Shell: React.FC<{hook: React.ReactNode; punches: [number, number][]; shake: number[]}> = ({hook, punches, shake}) => {
  useFonts();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Footage punches={punches} shakeAt={shake} />
      <Audio src={staticFile('media/v01.mp4')} />
      {hook}
      <PhaseProcedures />
      <PhaseClinic />
      <PhaseOffer />
    </AbsoluteFill>
  );
};

export const OpeningA: React.FC = () => <Shell hook={<PhaseHookA />} punches={[[52, 0.09], [116, 0.04], [213, 0.07]]} shake={[53, 214]} />;
export const OpeningB: React.FC = () => <Shell hook={<PhaseHookB />} punches={[[51, 0.07], [116, 0.04], [213, 0.07]]} shake={[64, 214]} />;
