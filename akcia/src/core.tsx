import React from 'react';
import {
  AbsoluteFill, OffthreadVideo, Audio, Sequence, continueRender, delayRender,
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
