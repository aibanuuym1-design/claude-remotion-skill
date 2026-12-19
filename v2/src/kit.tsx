import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { theme, s } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** progress 0..1 between two frames with easing */
export const prog = (f: number, a: number, b: number, e = theme.ease.out) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

/** Self-drawing stroke path */
export const Draw: React.FC<{
  d: string; at: number; dur?: number; color?: string; w?: number; fill?: string; fillAt?: number;
}> = ({ d, at, dur = 24, color = theme.c.wine, w = 2, fill, fillAt }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + dur, theme.ease.draw);
  const fp = fill ? prog(f, fillAt ?? at + dur, (fillAt ?? at + dur) + 15) : 0;
  return (
    <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p}
      stroke={color} strokeWidth={w} fill={fill ?? "none"} fillOpacity={fp}
      strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
  );
};

/** Word-by-word masked rise. words: [text, startFrame][] */
export const Words: React.FC<{
  words: [string, number][]; size: number; color?: string; italic?: boolean;
  weight?: number; font?: string; out?: number; lh?: number; align?: "left" | "center" | "right";
  tracking?: number; br?: number[];
}> = ({ words, size, color = theme.c.wine, italic, weight = 500, font = theme.f.serif, out, lh = 1.0, align = "left", tracking = 0, br = [] }) => {
  const f = useCurrentFrame();
  const ex = out ? prog(f, out, out + 10, theme.ease.in) : 0;
  return (
    <div style={{ fontFamily: font, fontSize: size, color, fontStyle: italic ? "italic" : "normal", fontWeight: weight,
      lineHeight: lh, textAlign: align, letterSpacing: tracking, opacity: 1 - ex, transform: `translateY(${-24 * ex}px)` }}>
      {words.map(([t, at], i) => {
        const p = prog(f, at, at + 18);
        return (
          <React.Fragment key={i}>
            <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: size * 0.12, paddingRight: 2 }}>
              <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 105}%) rotate(${(1 - p) * 4}deg)`,
                opacity: p, filter: `blur(${(1 - p) * 6}px)` }}>{t}</span>
            </span>
            {br.includes(i) ? <br /> : i < words.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Source footage with slow push-in and optional punch-ins [frame, scale][] */
export const Footage: React.FC<{ from: number; punches?: [number, number][]; origin?: string; muted?: boolean; push?: number }> = ({ from, punches = [], origin = "50% 45%", muted, push = 0.0003 }) => {
  const f = useCurrentFrame();
  let scale = 1 + f * push;
  for (const [at, sc] of punches) scale *= interpolate(f, [at, at + 8], [1, sc], { ...clamp, easing: theme.ease.out });
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: origin }}>
      <OffthreadVideo src={staticFile("media/v.mp4")} startFrom={s(from)} muted={muted} />
    </AbsoluteFill>
  );
};

export const Grade: React.FC<{ warm?: number }> = ({ warm = 0.06 }) => (
  <>
    <AbsoluteFill style={{ background: `rgba(243,214,200,${warm})`, mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(60,20,25,0.16) 100%)" }} />
  </>
);

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return <AbsoluteFill style={{ backgroundImage: noise, backgroundSize: "220px",
    backgroundPosition: `${(f * 7) % 220}px ${(f * 13) % 220}px`, opacity: 0.05, mixBlendMode: "multiply" }} />;
};

/** small tracked label */
export const Label: React.FC<{ text: string; at: number; color?: string; out?: number; size?: number }> = ({ text, at, color = theme.c.gold, out, size = 26 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 20);
  const ex = out ? prog(f, out, out + 10, theme.ease.in) : 0;
  return (
    <div style={{ fontFamily: theme.f.sans, fontWeight: 400, fontSize: size, letterSpacing: 6 + (1 - p) * 10,
      color, opacity: p * (1 - ex), transform: `translateY(${(1 - p) * 12}px)`, textTransform: "uppercase" }}>{text}</div>
  );
};

/** breathing helper */
export const breathe = (f: number, amp = 4, speed = 0.06) => Math.sin(f * speed) * amp;
