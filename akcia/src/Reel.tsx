import React from 'react';
import {AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {C, Footage, Pill, Sfx, clamp, useFonts, useSpring} from './core';
import {
  Card, Center, Emo, LaserReveal, PhaseClinic, PhaseHookA, PhaseHookB, PhaseOffer, PhaseProcedures, Shock, SideChip, useExit,
} from './Opening';

// part 2 word times (frames): жақсыларым 265 · 2027 297 · сочный 337 · мощный 361 · целочка 378 · боп 395
// онда 429 · СО2 437 · сужение 448 · омоложение 464 · 50 484 · жеңілдікпен 504 · алыңыз 542
// және 554 · плазма 568 · подарок 602 · беріледі 619 · end 654

const Location: React.FC = () => {
  const p = useSpring(4, {damping: 14, stiffness: 160});
  return (
    <Center top={235}>
      <span style={{display: 'inline-flex', alignItems: 'center', gap: 10, font: '800 56px Mont', color: C.navy,
        background: 'rgba(255,255,255,.92)', padding: '14px 40px 14px 28px', borderRadius: 999,
        transform: `translateY(${(1 - p) * -60}px)`, opacity: p}}>
        <span style={{fontFamily: 'Noto Color Emoji', fontSize: 52}}>📍</span>Астана
      </span>
    </Center>
  );
};

const Sparkle: React.FC<{at: number; cx: number; cy: number; n?: number; seed: string}> = ({at, cx, cy, n = 16, seed}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0 || t > 30) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = random(seed + i) * Math.PI * 2;
        const v = 14 + random(seed + 'v' + i) * 22;
        const s = 10 + random(seed + 's' + i) * 16;
        const k = 1 - t / 30;
        return <div key={i} style={{position: 'absolute', left: cx + Math.cos(a) * v * t, top: cy + Math.sin(a) * v * t + 0.35 * t * t,
          width: s, height: s, background: i % 2 ? C.yellow : C.white, opacity: k,
          clipPath: 'polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)',
          transform: `rotate(${t * 12}deg)`}} />;
      })}
    </>
  );
};

const Phase2027: React.FC = () => {
  const f = useCurrentFrame();
  const ex1 = useExit(291);
  const ex2 = useExit(331);
  const big = useSpring(297, {damping: 10, stiffness: 170, mass: 0.7});
  if (f < 262 || f > 340) return null;
  return (
    <>
      {!ex1.gone && <div style={ex1.style}><Center top={1150}><Card at={265} bg={C.white} color={C.navy} size={100}>ЖАҚСЫЛАРЫМ</Card></Center></div>}
      {f >= 297 && !ex2.gone && (
        <div style={ex2.style}>
          <Shock at={297} cy={1240} />
          <Center top={1080}>
            <div style={{font: '900 330px/1 Mont', color: C.navy, letterSpacing: -12,
              transform: `scale(${2.4 - 1.4 * big})`, filter: `blur(${Math.max(0, 1 - big) * 20}px)`, opacity: Math.min(1, big * 3)}}>
              20<span style={{color: C.blue}}>27</span>
            </div>
          </Center>
          <Sparkle at={300} cx={540} cy={1240} n={20} seed="y27" />
        </div>
      )}
      <Sfx at={265} src="pop.wav" />
      <Sfx at={295} src="whoosh.wav" vol={0.12} />
      <Sfx at={298} src="impact.wav" vol={0.2} />
    </>
  );
};

const PhaseWishes: React.FC = () => {
  const f = useCurrentFrame();
  const ex = useExit(422);
  if (f < 334 || ex.gone) return null;
  return (
    <div style={ex.style}>
      <SideChip at={337} top={1010} fromLeft bg={C.navy} color={C.white}>сочный</SideChip>
      <SideChip at={361} top={1135} fromLeft={false} bg={C.blue} color={C.white}>мощный</SideChip>
      <SideChip at={378} top={1260} fromLeft bg={C.white} color={C.navy}>целочка</SideChip>
      <Center top={1405}><Card at={395} bg={C.yellow} color={C.navy} size={50}>БОП КІРГІЛЕРІҢІЗ КЕЛСЕ</Card></Center>
      <Sfx at={336} src="whoosh.wav" vol={0.1} /><Sfx at={360} src="whoosh.wav" vol={0.1} />
      <Sfx at={377} src="whoosh.wav" vol={0.1} /><Sfx at={395} src="pop.wav" />
    </div>
  );
};

const PhaseOffer2: React.FC = () => {
  const f = useCurrentFrame();
  const ex = useExit(548);
  if (f < 426 || ex.gone) return null;
  return (
    <div style={ex.style}>
      <Center top={950}><Card at={429} bg={C.white} color={C.navy} size={58}>ОНДА</Card></Center>
      <Center top={1075}>
        <Pill at={437} bg={C.navy} size={52}>СО2</Pill>
        <Pill at={448} size={52}>сужение</Pill>
        <Pill at={464} bg={C.white} color={C.navy} size={52}>омоложение</Pill>
      </Center>
      <LaserReveal at={482} top={1180} h={270} dur={12} seed="o2">
        <Center top={1180}>
          <div style={{font: '900 280px/1 Mont', color: C.navy, letterSpacing: -12}}>50<span style={{color: C.blue}}>%</span></div>
        </Center>
      </LaserReveal>
      <Center top={1470}>
        <Pill at={504} bg={C.yellow} color={C.navy} size={52}>ЖЕҢІЛДІКПЕН</Pill>
        <Pill at={540} bg={C.blue} size={52}>АЛЫҢЫЗ</Pill>
      </Center>
      <Sfx at={437} src="pop.wav" /><Sfx at={448} src="pop.wav" /><Sfx at={464} src="pop.wav" />
      <Sfx at={481} src="zap.wav" vol={0.15} /><Sfx at={495} src="impact.wav" vol={0.15} />
      <Sfx at={504} src="pop.wav" /><Sfx at={540} src="pop.wav" />
    </div>
  );
};

const PhaseGift: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 551) return null;
  return (
    <>
      <Center top={1010}><Card at={554} bg={C.white} color={C.navy} size={58}>ЖӘНЕ ДЕ</Card></Center>
      <Center top={1110}><Card at={567} bg={C.blue} color={C.white} size={96}>ПЛАЗМОТЕРАПИЯ</Card></Center>
      <Center top={1265}><Pill at={601} bg={C.yellow} color={C.navy} size={64}>ПОДАРОК</Pill></Center>
      <Emo at={604} x={820} y={1345} rot={12} size={130}>🎁</Emo>
      <Sparkle at={603} cx={540} cy={1310} n={22} seed="gift" />
      <Center top={1400}><Card at={619} bg={C.navy} color={C.white} size={56}>БЕРІЛЕДІ</Card></Center>
      <Sfx at={554} src="pop.wav" /><Sfx at={566} src="whoosh.wav" vol={0.12} />
      <Sfx at={601} src="impact.wav" vol={0.16} /><Sfx at={619} src="pop.wav" />
    </>
  );
};

export const Reel: React.FC<{hook?: 'A' | 'B'}> = ({hook = 'B'}) => {
  useFonts();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Footage
        punches={[[51, 0.07], [116, 0.04], [213, 0.07], [298, 0.07], [378, 0.04], [495, 0.06], [601, 0.05]]}
        shakeAt={hook === 'A' ? [53, 214, 298] : [64, 214, 298]}
      />
      <Audio src={staticFile('media/v01.mp4')} />
      {hook === 'A' ? <PhaseHookA /> : <PhaseHookB />}
      <PhaseProcedures />
      <PhaseClinic />
      <PhaseOffer />
      <Phase2027 />
      <PhaseWishes />
      <PhaseOffer2 />
      <PhaseGift />
      <Location />
    </AbsoluteFill>
  );
};
