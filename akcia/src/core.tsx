import React from 'react';
import {
  AbsoluteFill, OffthreadVideo, Img, Audio, Sequence, continueRender, delayRender,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';

export const C = {
  blue: '#2F6FE4',
  navy: '#14306B',
  ice: '#DDEBFF',
  white: '#FFFFFF',
  yellow: '#FFD84D',
  coral: '#F2A7A0',
};

const fonts = [
  ['Mont', 'Montserrat.ttf'],
  ['Play', 'PlayfairDisplay-Italic.ttf'],
];
let fontsLoaded = false;
export const useFonts = () => {
  const [handle] = React.useState(() => (fontsLoaded ? null : delayRender('fonts')));
  React.useEffect(() => {
    if (!handle) return;
    Promise.all(
      fonts.map(([fam, file]) => {
        const f = new FontFace(fam, `url(${staticFile('fonts/' + file)})`, {weight: '100 900'});
        return f.load().then((l) => document.fonts.add(l));
      }),
    ).then(() => { fontsLoaded = true; continueRender(handle); });
  }, [handle]);
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** spring 0→1 starting at frame `at` */
export const useSpring = (at: number, cfg: object = {damping: 14, stiffness: 160, mass: 0.8}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: cfg});
};

/** Footage with optional punch-zooms [frame, amount] and shake windows */
export const Footage: React.FC<{punches?: [number, number][]; shakeAt?: number[]; extraScale?: number}> = ({
  punches = [], shakeAt = [], extraScale = 1,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  let s = 1;
  for (const [at, amt] of punches) {
    const p = spring({frame: f - at, fps, config: {damping: 18, stiffness: 120}});
    const back = interpolate(f, [at + 20, at + 70], [1, 0], clamp);
    s += amt * p * back;
  }
  let dx = 0, dy = 0;
  for (const at of shakeAt) {
    const k = interpolate(f, [at, at + 10], [1, 0], clamp);
    if (f >= at) { dx += Math.sin(f * 2.3) * 18 * k; dy += Math.cos(f * 3.1) * 14 * k; }
  }
  return (
    <AbsoluteFill style={{transform: `translate(${dx}px,${dy}px) scale(${s * extraScale})`}}>
      <OffthreadVideo src={staticFile('media/v01.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};

export const Sfx: React.FC<{at: number; src: string; vol?: number}> = ({at, src, vol = 0.14}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={40}>
    <Audio src={staticFile('sfx/' + src)} volume={vol} />
  </Sequence>
);

/** Glass/solid pill that pops in */
export const Pill: React.FC<{at: number; children: React.ReactNode; bg?: string; color?: string; size?: number; out?: number}> = ({
  at, children, bg = C.blue, color = C.white, size = 54, out,
}) => {
  const f = useCurrentFrame();
  const p = useSpring(at, {damping: 11, stiffness: 220, mass: 0.6});
  const o = out ? interpolate(f, [out, out + 8], [1, 0], clamp) : 1;
  if (f < at) return null;
  return (
    <span style={{
      display: 'inline-block', font: `800 ${size}px Mont`, color, background: bg,
      padding: `${size * 0.26}px ${size * 0.62}px`, borderRadius: 999, margin: 8,
      transform: `scale(${p}) translateY(${(1 - p) * 40}px)`, opacity: o * Math.min(1, p * 2),
      letterSpacing: 1,
    }}>{children}</span>
  );
};

/* ---------- Icons: three selectable styles ---------- */
export type IconStyle = '3d' | 'obj' | 'line';
export type IconKind = 'shock' | 'gift' | 'pin' | 'love';
const FILE3D: Record<IconKind, string> = {shock: 'shock', love: 'love', gift: 'gift', pin: 'pin'};
const FILEOBJ: Record<IconKind, string> = {shock: 'fire', love: 'sparkles', gift: 'gift', pin: 'pin'};

const LinePath: Record<IconKind, React.ReactNode> = {
  pin: <><path d="M12 21s-6-5.6-6-10.5A6 6 0 0 1 18 10.5C18 15.4 12 21 12 21z" /><circle cx="12" cy="10.5" r="2.2" /></>,
  gift: <><rect x="4" y="9" width="16" height="11" rx="1.5" /><path d="M3 9h18M12 9v11M12 9c-1.5-3-5-3.6-5-1.4C7 9 12 9 12 9zM12 9c1.5-3 5-3.6 5-1.4C17 9 12 9 12 9z" /></>,
  shock: <><path d="M12 3l2.2 5.6L20 9.3l-4.4 3.9 1.3 5.8L12 16l-4.9 3 1.3-5.8L4 9.3l5.8-.7z" /></>,
  love: <><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></>,
};

export const IconCtx = React.createContext<IconStyle>('3d');
export const Icon: React.FC<{kind: IconKind; style?: IconStyle; size: number}> = ({kind, style: st, size}) => {
  const ctx = React.useContext(IconCtx);
  const style = st ?? ctx;
  if (style === 'line') {
    return (
      <div style={{width: size, height: size, borderRadius: '50%', background: C.blue, display: 'inline-flex',
        alignItems: 'center', justifyContent: 'center', verticalAlign: 'middle'}}>
        <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none" stroke={C.white} strokeWidth={1.8}
          strokeLinecap="round" strokeLinejoin="round">{LinePath[kind]}</svg>
      </div>
    );
  }
  const file = (style === '3d' ? FILE3D : FILEOBJ)[kind];
  return <Img src={staticFile(`icons/${file}.png`)} style={{width: size, height: size, verticalAlign: 'middle'}} />;
};

/** Icon that pops in and floats gently */
export const PopIcon: React.FC<{at: number; x: number; y: number; kind: IconKind; style?: IconStyle; size?: number; rot?: number}> = ({
  at, x, y, kind, style, size = 130, rot = 0,
}) => {
  const f = useCurrentFrame();
  const p = useSpring(at, {damping: 9, stiffness: 200, mass: 0.6});
  if (f < at) return null;
  const bob = Math.sin((f - at) / 8) * 7;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + bob, transform: `scale(${p}) rotate(${rot * p}deg)`}}>
      <Icon kind={kind} style={style} size={size} />
    </div>
  );
};
