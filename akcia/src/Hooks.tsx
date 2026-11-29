import React from 'react';
import {AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {C, Footage, Pill, Sfx, clamp, useFonts, useSpring} from './core';

const Center: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top, children, style}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', ...style}}>{children}</div>
);

const Voice = () => <Audio src={staticFile('media/v01.mp4')} />;

/** Shared continuation after the hook: title + 3 procedure capsules, on the voice */
const Tail: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame();
  const p = useSpring(from, {damping: 15, stiffness: 140});
  if (f < from) return null;
  const blur = interpolate(p, [0, 1], [18, 0]);
  return (
    <>
      <Center top={1130}>
        <div style={{
          display: 'inline-block', background: C.white, borderRadius: 22, padding: '14px 34px',
          transform: `scale(${0.8 + 0.2 * p})`, opacity: p, filter: `blur(${blur}px)`,
        }}>
          <span style={{font: '900 88px Mont', color: C.navy, letterSpacing: -2}}>ҚАЗАҚСТАН </span>
          <span style={{font: '900 88px Mont', color: C.blue, letterSpacing: -2}}>ХИТІ</span>
        </div>
      </Center>
      <Center top={1290}>
        <Pill at={81}>CO₂</Pill>
        <Pill at={99}>сужение</Pill>
        <Pill at={116}>омоложение</Pill>
      </Center>
      <Sfx at={from} src="whoosh.wav" vol={0.12} />
      <Sfx at={81} src="pop.wav" /><Sfx at={99} src="pop.wav" /><Sfx at={116} src="pop.wav" />
    </>
  );
};

/* ---------- HOOK 1: SLAM — blue band wipes in, giant −50% slams with shake ---------- */
export const Hook1: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const band = useSpring(0, {damping: 20, stiffness: 260});
  const slam = useSpring(3, {damping: 9, stiffness: 180, mass: 0.7});
  const exit = interpolate(f, [58, 68], [0, 1], {...clamp});
  const flash = interpolate(f, [0, 9], [0.9, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Footage punches={[[3, 0.08], [81, 0.05]]} shakeAt={[8]} />
      <Voice />
      {f < 70 && (
        <div style={{transform: `translateX(${-1200 * Easing(exit)}px)`, filter: `blur(${exit * 14}px)`}}>
          {/* blue band */}
          <div style={{
            position: 'absolute', left: -60, width: 1200, top: 1075, height: 330, background: C.blue,
            transform: `skewY(-5deg) scaleX(${band})`, transformOrigin: 'left center',
          }} />
          {/* rings */}
          {[0, 6].map((d) => {
            const r = interpolate(f, [8 + d, 30 + d], [0, 1], clamp);
            return <div key={d} style={{
              position: 'absolute', left: 540 - 450 * r, top: 1240 - 450 * r, width: 900 * r, height: 900 * r,
              borderRadius: '50%', border: `${10 * (1 - r)}px solid ${C.white}`, opacity: 1 - r,
            }} />;
          })}
          <Center top={1060}>
            <div style={{
              font: '900 330px/1 Mont', color: C.white, letterSpacing: -16,
              transform: `scale(${3.2 - 2.2 * slam}) rotate(${-10 * (1 - slam)}deg)`,
              filter: `blur(${Math.max(0, 1 - slam) * 22}px)`, opacity: Math.min(1, slam * 3),
            }}>−50<span style={{color: C.yellow}}>%</span></div>
          </Center>
          <Center top={985}><Pill at={11} bg={C.yellow} color={C.navy} size={58}>АКЦИЯ</Pill></Center>
        </div>
      )}
      <AbsoluteFill style={{background: C.white, opacity: flash}} />
      <Sfx at={0} src="whoosh.wav" vol={0.12} />
      <Sfx at={7} src="impact.wav" vol={0.2} />
      <Sfx at={11} src="pop.wav" />
      <Sfx at={57} src="whoosh.wav" vol={0.1} />
      <Tail from={66} />
    </AbsoluteFill>
  );
};

/* ---------- HOOK 2: LASER — CO2 beam scans and "burns in" −50%, then slices it ---------- */
const Beam: React.FC<{y: number; o: number; x0?: number; x1?: number}> = ({y, o, x0 = -40, x1 = 1120}) => (
  <div style={{position: 'absolute', left: x0, width: x1 - x0, top: y - 3, height: 6, opacity: o,
    background: C.white, boxShadow: `0 0 12px 4px ${C.white}, 0 0 40px 14px ${C.blue}, 0 0 90px 30px rgba(47,111,228,.55)`,
    borderRadius: 6}} />
);

export const Hook2: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const top = 1060, h = 330;
  const scan = interpolate(f, [2, 22], [0, 1], {...clamp});
  const beamY = top + h * scan;
  const beamO = interpolate(f, [0, 3, 22, 28], [0, 1, 1, 0], clamp);
  // slice at frame 58
  const cut = interpolate(f, [58, 61], [0, 1], clamp);
  const split = interpolate(f, [61, 72], [0, 1], {...clamp});
  const sliceY = top + h * 0.52;
  const glow = interpolate(f, [20, 30], [1, 0], clamp);
  const text = (
    <div style={{font: '900 330px/1 Mont', color: C.navy, letterSpacing: -16,
      textShadow: `0 0 ${30 * glow}px rgba(120,180,255,${glow})`}}>
      −50<span style={{color: C.blue}}>%</span>
    </div>
  );
  const sparks = Array.from({length: 26}, (_, i) => {
    const born = 3 + Math.floor(random('b' + i) * 18);
    const t = f - born;
    if (t < 0 || t > 16) return null;
    const x = 100 + random('x' + i) * 880;
    const y0 = top + h * interpolate(born, [2, 22], [0, 1], clamp);
    const vx = (random('vx' + i) - 0.5) * 18, vy = -6 - random('vy' + i) * 10;
    return <div key={i} style={{position: 'absolute', left: x + vx * t, top: y0 + vy * t + 0.9 * t * t,
      width: 8, height: 8, borderRadius: 4, background: i % 3 ? C.white : C.yellow, opacity: 1 - t / 16,
      boxShadow: `0 0 10px ${C.blue}`}} />;
  });
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Footage punches={[[2, 0.06], [58, 0.06], [81, 0.04]]} shakeAt={[59]} />
      <Voice />
      {f < 74 && (
        <>
          {/* top half */}
          <div style={{position: 'absolute', inset: 0,
            clipPath: `inset(0 0 ${1920 - Math.min(beamY, f >= 58 ? sliceY : 9999)}px 0)`,
            transform: `translate(${-500 * split}px, ${-30 * split}px) rotate(${-4 * split}deg)`, opacity: 1 - split}}>
            <Center top={top}>{text}</Center>
          </div>
          {/* bottom half (only after slice) */}
          {f >= 58 && (
            <div style={{position: 'absolute', inset: 0, clipPath: `inset(${sliceY}px 0 0 0)`,
              transform: `translate(${500 * split}px, ${30 * split}px) rotate(${3 * split}deg)`, opacity: 1 - split}}>
              <Center top={top}>{text}</Center>
            </div>
          )}
          <Center top={985} style={{opacity: 1 - split}}><Pill at={24} bg={C.yellow} color={C.navy} size={58}>АКЦИЯ</Pill></Center>
          <Beam y={beamY} o={beamO} />
          <Beam y={sliceY} o={interpolate(f, [57, 59, 63, 68], [0, 1, 1, 0], clamp)}
            x0={-40 + 1160 * (1 - cut)} />
        </>
      )}
      {sparks}
      <Sfx at={1} src="zap.wav" vol={0.16} />
      <Sfx at={24} src="pop.wav" />
      <Sfx at={57} src="zap.wav" vol={0.16} />
      <Sfx at={60} src="impact.wav" vol={0.14} />
      <Tail from={66} />
    </AbsoluteFill>
  );
};

/* ---------- HOOK 3: ZOOM-THROUGH — blue poster "АКЦИЯ", camera flies through it, counter 0→50 ---------- */
export const Hook3: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const z = interpolate(f, [7, 20], [0, 1], {...clamp});
  const zE = z * z * z;
  const panelO = interpolate(f, [13, 20], [1, 0], clamp);
  const card = useSpring(18, {damping: 12, stiffness: 170});
  const n = Math.round(interpolate(f, [20, 42], [0, 50], {...clamp}));
  const landed = useSpring(42, {damping: 8, stiffness: 260, mass: 0.5});
  const exit = interpolate(f, [58, 66], [0, 1], clamp);
  const ticks = [];
  for (let t = 21; t <= 41; t += 3) ticks.push(<Sfx key={t} at={t} src="tick.wav" vol={0.1} />);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Footage extraScale={1 + 0.25 * (1 - z)} punches={[[42, 0.07], [81, 0.04]]} shakeAt={[42]} />
      <Voice />
      {panelO > 0 && (
        <AbsoluteFill style={{background: C.blue, opacity: panelO, alignItems: 'center', justifyContent: 'center',
          transform: `scale(${1 + 14 * zE})`, transformOrigin: '50% 47%'}}>
          <div style={{font: '900 250px/0.88 Mont', color: C.white, letterSpacing: -10, textAlign: 'center',
            transform: `scale(${interpolate(f, [0, 7], [1.08, 1], clamp)})`}}>
            АК<br />ЦИЯ
          </div>
          <div style={{font: 'italic 600 96px Play', color: C.yellow, marginTop: 10}}>жеңілдік</div>
        </AbsoluteFill>
      )}
      {f >= 18 && f < 68 && (
        <Center top={1040} style={{opacity: 1 - exit, transform: `translateY(${exit * 80}px) scale(${1 - 0.2 * exit})`}}>
          <div style={{display: 'inline-block', background: C.white, borderRadius: 40, padding: '18px 56px 6px',
            transform: `scale(${card * (1 + 0.08 * Math.sin(Math.min(1, landed) * Math.PI))})`}}>
            <div style={{font: '800 44px Mont', color: C.blue, letterSpacing: 6}}>ЖЕҢІЛДІК</div>
            <div style={{font: '900 270px/1 Mont', color: C.navy, letterSpacing: -14, fontVariantNumeric: 'tabular-nums'}}>
              −{n}<span style={{color: C.blue}}>%</span>
            </div>
          </div>
        </Center>
      )}
      <Sfx at={6} src="whoosh.wav" vol={0.14} />
      {ticks}
      <Sfx at={42} src="impact.wav" vol={0.2} />
      <Tail from={66} />
    </AbsoluteFill>
  );
};

function Easing(x: number) { return x * x; }
