// components.tsx — библиотека элементов стиля reels-glass-cards.
// Все времена — в кадрах ОТНОСИТЕЛЬНО начала <Sequence>, в котором лежит элемент.
// Каждый элемент: вход 2–3 свойствами (opacity + blur + translate/scale), выход быстрее входа.
import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "./theme";

const C = theme.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 вход и 1→0 выход одной функцией. exitAt — кадр начала выхода (опционально). */
export const useInOut = (inAt = 0, inDur = 12, exitAt?: number, outDur = 8) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [inAt, inAt + inDur], [0, 1], { ...clamp, easing: theme.ease.out });
  const b = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + outDur], [1, 0], { ...clamp, easing: theme.ease.in });
  return Math.min(a, b);
};

type SpringCfg = { damping: number; stiffness: number; mass: number };
const usePop = (at = 0, cfg: SpringCfg = theme.spring.pop) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - at, fps, config: cfg });
};

/* ------------------------------------------------------------------ */
/* 1. ФУТАЖ + ФОКУС-РЕЖИМ                                               */
/* ------------------------------------------------------------------ */
/** Окно фокус-режима: фон размыт/высветлен, пока на экране крупный UI. */
export type FocusWindow = { from: number; to: number; dark?: boolean };

export const Footage: React.FC<{ src: string; focus?: FocusWindow[] }> = ({ src, focus = [] }) => {
  const f = useCurrentFrame();
  const F = theme.focus;
  let k = 0;
  let dark = 0;
  for (const w of focus) {
    const v = Math.min(
      interpolate(f, [w.from, w.from + F.inFrames], [0, 1], { ...clamp, easing: theme.ease.out }),
      interpolate(f, [w.to - F.outFrames, w.to], [1, 0], { ...clamp, easing: theme.ease.in }),
    );
    if (v > k) {
      k = v;
      dark = w.dark ? v : 0;
    }
  }
  const bright = 1 + (F.brightness - 1) * k - 0.45 * dark; // dark=true → тёмный фон (под телефон)
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${1 + (F.scale - 1) * k})`,
          filter: `blur(${F.blur * k}px) brightness(${bright}) saturate(${1 - (1 - F.saturate) * k})`,
        }}
      />
      {/* мягкий светлый туман в фокус-режиме — НЕ тёмная виньетка */}
      <AbsoluteFill style={{ background: "rgba(246,241,236,0.18)", opacity: k * (1 - dark) }} />
    </AbsoluteFill>
  );
};

/** Вырезанный человек поверх графики (альфа-матт: webm VP9 с альфой или mov ProRes 4444).
 *  Ставь ПОСЛЕ элементов, которые должны уйти «за голову» (панель Cannes, орбита «Идея»). */
export const PersonCutout: React.FC<{ src: string }> = ({ src }) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(src)} transparent style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* 2. СУБТИТРЫ                                                          */
/* ------------------------------------------------------------------ */
export type SubStyle = "light" | "bold" | "serif" | "pink" | "slab" | "caps";
export type SubWord = { t: string; at: number }; // at — кадр, когда слово произнесено
export type SubLineDef = { style: SubStyle; words: SubWord[] };

const lineStyle = (s: SubStyle): React.CSSProperties => {
  switch (s) {
    case "light":
      return { fontFamily: theme.fonts.sans, fontWeight: 300, fontSize: theme.sub.light, color: C.whiteDim };
    case "caps":
      return { fontFamily: theme.fonts.sans, fontWeight: 300, fontSize: theme.sub.bold, color: C.white, textTransform: "uppercase", letterSpacing: 1, transform: "scaleY(1.15)" };
    case "bold":
    case "slab":
      return { fontFamily: theme.fonts.sans, fontWeight: 800, fontSize: theme.sub.bold, color: C.white };
    case "serif":
      return { fontFamily: theme.fonts.serif, fontStyle: "italic", fontWeight: 400, fontSize: theme.sub.serif, backgroundImage: C.gold, WebkitBackgroundClip: "text", color: "transparent" };
    case "pink":
      return { fontFamily: theme.fonts.sans, fontWeight: 800, fontSize: theme.sub.bold, backgroundImage: C.pinkText, WebkitBackgroundClip: "text", color: "transparent" };
  }
};

/** Одно слово: blur 12→0, opacity 0→1, y +14→0 за 7 кадров. */
const RevealWord: React.FC<{ w: SubWord; style: React.CSSProperties }> = ({ w, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [w.at, w.at + 7], [0, 1], { ...clamp, easing: theme.ease.out });
  return (
    <span style={{ ...style, display: "inline-block", opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `${style.transform ?? ""} translateY(${(1 - p) * 14}px)` }}>
      {w.t}
    </span>
  );
};

/** Бордовая плашка с «ручками выделения» по углам, раскрывается слева направо. */
export const Slab: React.FC<{ at: number; children: React.ReactNode; padX?: number }> = ({ at, children, padX = 22 }) => {
  const f = useCurrentFrame();
  const wipe = interpolate(f, [at - 2, at + 8], [0, 100], { ...clamp, easing: theme.ease.out });
  const dot = (pos: React.CSSProperties) => (
    <span style={{ position: "absolute", width: 12, height: 12, borderRadius: 6, background: C.roseHot, boxShadow: `0 0 10px ${C.wineGlow}`, opacity: wipe / 100, ...pos }} />
  );
  return (
    <span style={{ position: "relative", display: "inline-block", padding: `4px ${padX}px 10px` }}>
      <span
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(90deg, ${C.wine} 0%, ${C.wineDeep} 100%)`,
          boxShadow: `0 0 34px 6px ${C.wineGlow}`, // свечение, не тень
          clipPath: `inset(0 ${100 - wipe}% 0 0)`,
          borderRadius: 4,
        }}
      />
      {dot({ left: -6, top: -6 })}
      {dot({ right: -6, bottom: -6 })}
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

/** Блок субтитров из 1–3 строк. Новые слова проявляются по таймингу голоса. exitAt — выход всего блока. */
export const Subtitle: React.FC<{ lines: SubLineDef[]; exitAt?: number; y?: number }> = ({ lines, exitAt, y = theme.sub.y }) => {
  const f = useCurrentFrame();
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 6], [1, 0], { ...clamp, easing: theme.ease.in });
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: y, transform: "translateY(-50%)", width: 960, textAlign: "center", opacity: out, filter: `blur(${(1 - out) * 10}px)` }}>
        {lines.map((l, i) => {
          const st = lineStyle(l.style);
          const words = l.words.map((w, j) => (
            <React.Fragment key={j}>
              <RevealWord w={w} style={st} />
              {j < l.words.length - 1 ? <span style={{ ...st, display: "inline-block", width: "0.28em" }}> </span> : null}
            </React.Fragment>
          ));
          return (
            <div key={i} style={{ lineHeight: 1.02, marginTop: i === 0 ? 0 : 4 }}>
              {l.style === "slab" ? <Slab at={l.words[0].at}>{words}</Slab> : words}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3. ХУК-ЗАГОЛОВОК (верх слева)                                        */
/* ------------------------------------------------------------------ */
export const HookTitle: React.FC<{ light: string; accent: string; slab: string; at?: number; exitAt?: number }> = ({ light, accent, slab, at = 0, exitAt }) => {
  const a = useInOut(at, 12, exitAt);
  return (
    <div style={{ position: "absolute", left: 80, top: 150, opacity: a, filter: `blur(${(1 - a) * 14}px)`, transform: `translateY(${(1 - a) * 30}px)` }}>
      <div style={{ fontFamily: theme.fonts.sans, fontSize: 74, color: C.white }}>
        <span style={{ fontWeight: 300 }}>{light} </span>
        <span style={{ fontWeight: 800, backgroundImage: `linear-gradient(90deg,#fff 0%,${C.rose} 100%)`, WebkitBackgroundClip: "text", color: "transparent" }}>{accent}</span>
      </div>
      <div style={{ marginTop: 10, marginLeft: 30, fontFamily: theme.fonts.sans, fontWeight: 800, fontSize: 68, color: C.white }}>
        <Slab at={at + 8}>{slab}</Slab>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4. 3D-КАРТОЧКИ                                                       */
/* ------------------------------------------------------------------ */
/** Карточка-скрин 9:16 со скруглением, белым кантом и наклоном в 3D. */
export const Card3D: React.FC<{
  src: string;
  x: number; y: number; w?: number;
  rotY?: number; rotZ?: number; at?: number; exitAt?: number;
  label?: string; tint?: boolean;
}> = ({ src, x, y, w = 300, rotY = -18, rotZ = 0, at = 0, exitAt, label, tint }) => {
  const f = useCurrentFrame();
  const p = usePop(at, theme.spring.card);
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 8], [1, 0], { ...clamp, easing: theme.ease.in });
  const float = Math.sin((f + x) / 22) * 6; // «дыхание»
  const isVideo = src.endsWith(".mp4") || src.endsWith(".webm");
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 16 / 9, perspective: 1400, opacity: Math.min(p, out) }}>
      <div
        style={{
          width: "100%", height: "100%", borderRadius: 26, overflow: "hidden",
          border: `3px solid ${C.ivoryLine}`, background: C.charcoal,
          transform: `translateY(${(1 - p) * 260 + float - (1 - out) * 120}px) rotateY(${rotY * (2 - p)}deg) rotateZ(${rotZ}deg) scale(${0.7 + 0.3 * p})`,
          boxShadow: "0 30px 60px rgba(60,20,30,0.25)",
        }}
      >
        {isVideo ? (
          <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        {tint ? <AbsoluteFill style={{ background: C.roseHot, mixBlendMode: "multiply", opacity: 0.75 }} /> : null}
        {label ? (
          <div style={{ position: "absolute", top: 18, left: "50%", transform: "translateX(-50%)", padding: "6px 18px", borderRadius: 10, background: tint ? C.wine : "rgba(20,16,18,0.8)", color: C.white, fontFamily: theme.fonts.sans, fontWeight: 600, fontSize: 24, whiteSpace: "nowrap" }}>{label}</div>
        ) : null}
      </div>
    </div>
  );
};

/** Веер из N карточек (стопка): передняя крупная, остальные уходят вправо-назад. */
export const CardFan: React.FC<{ srcs: string[]; x?: number; y?: number; at?: number; exitAt?: number }> = ({ srcs, x = 300, y = 300, at = 0, exitAt }) => (
  <>
    {srcs.map((s, i) => srcs.length - 1 - i).map((i) => (
      <Card3D key={i} src={srcs[i]} x={x + i * 95} y={y + i * 25} w={360 - i * 30} rotY={-22 - i * 6} at={at + i * 3} exitAt={exitAt} />
    ))}
  </>
);

/* ------------------------------------------------------------------ */
/* 5. ОКНА ПРИЛОЖЕНИЙ, ПЕЧАТЬ, КУРСОР                                   */
/* ------------------------------------------------------------------ */
export const AppWindow: React.FC<{
  x: number; y: number; w: number; h: number; title: string;
  dark?: boolean; at?: number; exitAt?: number; rotX?: number; children?: React.ReactNode;
}> = ({ x, y, w, h, title, dark, at = 0, exitAt, rotX = 8, children }) => {
  const f = useCurrentFrame();
  const p = usePop(at, theme.spring.card);
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 8], [1, 0], { ...clamp, easing: theme.ease.in });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1600, opacity: Math.min(p, out) }}>
      <div
        style={{
          width: "100%", height: "100%", borderRadius: 28, overflow: "hidden",
          background: dark ? C.charcoal : `linear-gradient(180deg,#FFFFFF 0%,${C.ivory} 100%)`,
          border: `2px solid ${dark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.9)"}`,
          boxShadow: "0 40px 80px rgba(60,20,30,0.22)",
          transform: `translateY(${(1 - p) * 120}px) rotateX(${rotX * (1 - p) + 4}deg) scale(${0.85 + 0.15 * p * out})`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "18px 24px" }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <span key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
          ))}
          <span style={{ marginLeft: 12, fontFamily: theme.fonts.sans, fontWeight: 600, fontSize: 24, color: dark ? C.white : C.ink }}>{title}</span>
        </div>
        <div style={{ position: "relative", width: "100%", height: h - 60 }}>{children}</div>
      </div>
    </div>
  );
};

/** Печать по буквам с мигающей кареткой. cps — символов в секунду. */
export const TypeText: React.FC<{ text: string; at?: number; cps?: number; style?: React.CSSProperties }> = ({ text, at = 0, cps = 18, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.max(0, Math.floor(((f - at) / fps) * cps));
  const done = n >= text.length;
  const caret = !done || Math.floor(f / 15) % 2 === 0;
  return (
    <span style={style}>
      {text.slice(0, n)}
      <span style={{ display: "inline-block", width: 3, height: "1em", marginLeft: 2, verticalAlign: "-0.12em", background: C.wine, opacity: caret ? 1 : 0 }} />
    </span>
  );
};

/** Бордовый курсор-стрелка. path — точки {f,x,y}; между ними ease, на clickAt — «вдавливание». */
export const Cursor: React.FC<{ path: { f: number; x: number; y: number }[]; clickAt?: number[] }> = ({ path, clickAt = [] }) => {
  const f = useCurrentFrame();
  const fs = path.map((p) => p.f);
  const x = interpolate(f, fs, path.map((p) => p.x), { ...clamp, easing: theme.ease.inOut });
  const y = interpolate(f, fs, path.map((p) => p.y), { ...clamp, easing: theme.ease.inOut });
  const press = clickAt.reduce((m, c) => Math.max(m, interpolate(f, [c, c + 3, c + 7], [0, 1, 0], clamp)), 0);
  const a = interpolate(f, [fs[0] - 6, fs[0]], [0, 1], clamp);
  return (
    <svg width={54} height={54} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, opacity: a, transform: `scale(${1 - press * 0.18})`, transformOrigin: "0 0" }}>
      <path d="M3 2 L20 10 L12 12.5 L9 21 Z" fill={C.wine} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
    </svg>
  );
};

/** Окно ChatGPT-подобного чата: заголовок «Чем могу помочь?», поле ввода, чип и печать промпта. */
export const ChatWindow: React.FC<{ x?: number; y?: number; at?: number; exitAt?: number; chip?: string; chipAt?: number; prompt: string; typeAt: number; brand?: string }> = ({
  x = 70, y = 330, at = 0, exitAt, chip, chipAt = 0, prompt, typeAt, brand = "ChatGPT",
}) => {
  const chipP = usePop(chipAt);
  return (
    <AppWindow x={x} y={y} w={940} h={520} title={brand} at={at} exitAt={exitAt}>
      <div style={{ textAlign: "center", marginTop: 40, fontFamily: theme.fonts.serif, fontWeight: 600, fontSize: 50, color: C.ink, fontStyle: "normal" }}>Чем могу помочь?</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 160, height: 220, borderRadius: 30, background: "#fff", boxShadow: "0 6px 24px rgba(0,0,0,0.06)", padding: "26px 30px" }}>
        {chip ? (
          <div style={{ display: "inline-block", padding: "6px 16px", borderRadius: 10, background: "#F1ECEA", fontFamily: theme.fonts.sans, fontWeight: 600, fontSize: 22, color: C.ink, transform: `scale(${chipP})`, transformOrigin: "left center" }}>▣ {chip}</div>
        ) : null}
        <div style={{ marginTop: 18, fontFamily: theme.fonts.sans, fontSize: 34, color: C.ink }}>
          <TypeText text={prompt} at={typeAt} />
        </div>
        <div style={{ position: "absolute", right: 26, bottom: 22, width: 56, height: 56, borderRadius: 28, background: C.ink, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>↑</div>
      </div>
    </AppWindow>
  );
};

/* ------------------------------------------------------------------ */
/* 6. ИКОНКИ-КНОПКИ И ЦЕПОЧКА                                           */
/* ------------------------------------------------------------------ */
const ICONS: Record<string, string> = {
  scissors: "M6 6a3 3 0 1 0 0 .01M6 18a3 3 0 1 0 0 .01M8.1 7.9 20 18M8.1 16.1 20 6",
  bezier: "M5 19 C5 9, 19 15, 19 5 M5 19 a1.6 1.6 0 1 0 0 .01 M19 5 a1.6 1.6 0 1 0 0 .01",
  code: "M9 7 4 12l5 5M15 7l5 5-5 5M13.5 5l-3 14",
  target: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2",
  film: "M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4",
  sparkle: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4",
};

/** Глянцевая бордовая круглая кнопка с золотым ободком и белой линейной иконкой. */
export const IconNode: React.FC<{ icon: keyof typeof ICONS | string; x: number; y: number; size?: number; at?: number; exitAt?: number }> = ({ icon, x, y, size = 130, at = 0, exitAt }) => {
  const f = useCurrentFrame();
  const p = usePop(at);
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 6], [1, 0], { ...clamp, easing: theme.ease.in });
  const s = p * out;
  return (
    <div
      style={{
        position: "absolute", left: x - size / 2, top: y - size / 2 + Math.sin(f / 18 + x) * 4, width: size, height: size, borderRadius: size,
        background: `radial-gradient(circle at 35% 30%, #C2386A 0%, ${C.wine} 45%, ${C.wineDeep} 100%)`,
        border: `4px solid ${C.goldSolid}`,
        boxShadow: `inset 0 -8px 16px rgba(0,0,0,0.25), inset 0 6px 12px rgba(255,255,255,0.25), 0 0 30px ${C.wineGlow}`,
        transform: `scale(${s})`, opacity: Math.min(1, s * 1.5),
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      <svg width={size * 0.48} height={size * 0.48} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d={ICONS[icon] ?? icon} />
      </svg>
    </div>
  );
};

/** Тонкая белая (или волнистая) линия между двумя точками, «прорисовывается» за drawDur кадров. */
export const Connector: React.FC<{ x1: number; y1: number; x2: number; y2: number; at?: number; drawDur?: number; wave?: boolean; exitAt?: number }> = ({ x1, y1, x2, y2, at = 0, drawDur = 10, wave, exitAt }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + drawDur], [0, 1], { ...clamp, easing: theme.ease.out });
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 6], [1, 0], clamp);
  const mx = (x1 + x2) / 2;
  const amp = wave ? 40 * Math.sin(f / 6) : 30;
  const d = `M${x1},${y1} C${mx},${y1 + amp} ${mx},${y2 - amp} ${x2},${y2}`;
  return (
    <svg style={{ position: "absolute", inset: 0, opacity: out }} width={1080} height={1920}>
      <path d={d} fill="none" stroke={wave ? C.ivory : "rgba(255,255,255,0.9)"} strokeWidth={wave ? 6 : 3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* 7. ПОЛОСЫ СРАВНЕНИЯ («Амбиции / Возможности»)                        */
/* ------------------------------------------------------------------ */
export const CompareBars: React.FC<{ bars: { label: string; value: number; at: number; gold?: boolean }[]; x?: number; y?: number; w?: number; exitAt?: number }> = ({ bars, x = 90, y = 230, w = 820, exitAt }) => {
  const f = useCurrentFrame();
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 8], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: out }}>
      {bars.map((b, i) => {
        const a = interpolate(f, [b.at, b.at + 8], [0, 1], { ...clamp, easing: theme.ease.out });
        const grow = interpolate(f, [b.at + 4, b.at + 30], [0.04, b.value], { ...clamp, easing: theme.ease.out });
        return (
          <div key={i} style={{ marginTop: i ? 28 : 0, opacity: a }}>
            <div style={{ fontFamily: theme.fonts.sans, fontWeight: 600, fontSize: 32, color: C.white, marginBottom: 10 }}>{b.label}</div>
            <div style={{ height: 34, width: `${grow * 100}%`, borderRadius: 17, background: b.gold ? C.gold : `linear-gradient(180deg,#D9467A,${C.wine})`, boxShadow: "inset 0 4px 6px rgba(255,255,255,0.5)" }} />
            <div style={{ marginTop: 8, height: 14, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.7) 0 2px, transparent 2px 22px)", borderTop: "2px solid rgba(255,255,255,0.7)" }} />
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 8. ФОТО-ПАНЕЛЬ С ЗОЛОТЫМ ЗАГОЛОВКОМ («Cannes»)                       */
/* ------------------------------------------------------------------ */
export const PhotoPanel: React.FC<{ src: string; title: string; x?: number; y?: number; w?: number; h?: number; at?: number; exitAt?: number }> = ({ src, title, x = 50, y = 230, w = 980, h = 560, at = 0, exitAt }) => {
  const f = useCurrentFrame();
  const p = usePop(at, theme.spring.soft);
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 8], [1, 0], clamp);
  const kb = 1 + interpolate(f, [at, at + 120], [0, 0.08], clamp); // Ken Burns
  const t = interpolate(f, [at + 6, at + 20], [0, 1], { ...clamp, easing: theme.ease.out });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1400, opacity: Math.min(p, out) }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 34, overflow: "hidden", transform: `rotateX(${(1 - p) * 20}deg) scale(${0.9 + 0.1 * p})`, boxShadow: "0 30px 60px rgba(60,20,30,0.3)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` }} />
      </div>
      <div style={{ position: "absolute", top: 20, width: "100%", textAlign: "center", fontFamily: theme.fonts.serif, fontStyle: "italic", fontWeight: 600, fontSize: 150, backgroundImage: C.gold, WebkitBackgroundClip: "text", color: "transparent", opacity: t, filter: `blur(${(1 - t) * 10}px)`, letterSpacing: t * 2 }}>{title}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 9. ЗОЛОТОЕ СЛОВО + ОРБИТА СО ВСПЫШКОЙ («Идея»)                       */
/* ------------------------------------------------------------------ */
export const GoldOrbitWord: React.FC<{ text: string; cx?: number; cy?: number; at?: number; exitAt?: number }> = ({ text, cx = 540, cy = 300, at = 0, exitAt }) => {
  const f = useCurrentFrame();
  const a = useInOut(at, 14, exitAt);
  const draw = interpolate(f, [at, at + 22], [0, 1], { ...clamp, easing: theme.ease.out });
  const ang = ((f - at) / 50) * Math.PI * 2; // точка-вспышка бежит по эллипсу
  const rx = 420, ry = 120;
  const sx = cx + Math.cos(ang) * rx, sy = cy + 110 + Math.sin(ang) * ry;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="orb" x1="0" x2="1"><stop offset="0" stopColor={C.roseHot} /><stop offset="1" stopColor="#FFF3D6" /></linearGradient>
        </defs>
        <ellipse cx={cx} cy={cy + 110} rx={rx} ry={ry} fill="none" stroke="url(#orb)" strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-8 ${cx} ${cy + 110})`} />
      </svg>
      <div style={{ position: "absolute", left: sx - 40, top: sy - 40, width: 80, height: 80, borderRadius: 40, background: "radial-gradient(circle,#fff 0%,rgba(255,236,190,0.9) 25%,rgba(255,220,160,0) 70%)" }} />
      <div style={{ position: "absolute", top: cy - 110, width: "100%", textAlign: "center", fontFamily: theme.fonts.serif, fontStyle: "italic", fontWeight: 600, fontSize: 190, backgroundImage: C.gold, WebkitBackgroundClip: "text", color: "transparent", transform: `scale(${0.9 + 0.1 * a})`, filter: `blur(${(1 - a) * 12}px)` }}>{text}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 10. ТЕКСТ ПО ДУГЕ НАД ГОЛОВОЙ («Монтаж»)                             */
/* ------------------------------------------------------------------ */
export const ArcText: React.FC<{ text: string; cx?: number; cy?: number; r?: number; at?: number; exitAt?: number; size?: number }> = ({ text, cx = 540, cy = 560, r = 420, at = 0, exitAt, size = 96 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 6], [1, 0], clamp);
  const chars = [...text];
  const span = (chars.length * size * 0.66) / r; // радиан на всё слово (по ширине букв)
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      {chars.map((ch, i) => {
        const th = -Math.PI / 2 + (i - (chars.length - 1) / 2) * (span / Math.max(1, chars.length - 1));
        const p = spring({ frame: f - at - i * 2, fps, config: theme.spring.pop });
        return (
          <span key={i} style={{ position: "absolute", left: cx + Math.cos(th) * r, top: cy + Math.sin(th) * r, transform: `translate(-50%,-50%) rotate(${th + Math.PI / 2}rad) translateY(${(1 - p) * 40}px) scale(${p})`, fontFamily: theme.fonts.sans, fontWeight: 900, fontSize: size, color: C.ivory, opacity: p }}>{ch}</span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 11. ПРЫГАЮЩИЕ БУКВЫ («прыгают»)                                      */
/* ------------------------------------------------------------------ */
export const BounceLetters: React.FC<{ text: string; x?: number; y?: number; at?: number; exitAt?: number; size?: number }> = ({ text, x = 540, y = 330, at = 0, exitAt, size = 110 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 6], [1, 0], clamp);
  const palette = [C.rose, C.ivory, "#D9A3B4", C.ivory];
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap", opacity: out }}>
      {[...text].map((ch, i) => {
        const p = spring({ frame: f - at - i * 3, fps, config: theme.spring.pop });
        const hop = Math.abs(Math.sin((f - at) / 5 + i * 1.3)) * 18 * p;
        return (
          <span key={i} style={{ display: "inline-block", fontFamily: theme.fonts.sans, fontWeight: 900, fontSize: size * (i % 3 === 1 ? 1.15 : 1), color: palette[i % palette.length], transform: `translateY(${(1 - p) * -80 - hop}px) rotate(${(i % 2 ? 1 : -1) * 6 * p}deg)`, opacity: p }}>{ch}</span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 12. СТЕКЛЯННЫЕ ПАПКИ («Движение / Шрифты / Переходы»)                */
/* ------------------------------------------------------------------ */
export const GlassFolder: React.FC<{ label: string; thumbs: string[]; x: number; y: number; rot?: number; at?: number; exitAt?: number; w?: number }> = ({ label, thumbs, x, y, rot = -6, at = 0, exitAt, w = 360 }) => {
  const f = useCurrentFrame();
  const p = usePop(at, theme.spring.card);
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 10], [1, 0], { ...clamp, easing: theme.ease.in });
  const fly = (1 - out) * -300; // выход: улетает вверх-вправо
  const h = w * 0.62;
  return (
    <div style={{ position: "absolute", left: x, top: y + Math.sin(f / 20 + x) * 6, width: w, height: h, opacity: Math.min(p, out), transform: `translate(${-fly * 0.6}px, ${fly}px) rotate(${rot}deg) scale(${0.6 + 0.4 * p})` }}>
      {thumbs.slice(0, 2).map((t, i) => (
        <Img key={i} src={staticFile(t)} style={{ position: "absolute", left: 30 + i * 110, top: -60 + i * 10, width: 170, height: 150, objectFit: "cover", borderRadius: 14, border: "3px solid #fff", transform: `rotate(${(i ? 6 : -5)}deg)` }} />
      ))}
      <div style={{ position: "absolute", inset: 0, top: h * 0.18, borderRadius: 26, background: "linear-gradient(160deg, rgba(255,255,255,0.55) 0%, rgba(214,150,170,0.45) 45%, rgba(140,29,64,0.85) 100%)", backdropFilter: "blur(14px)", border: "2px solid rgba(255,255,255,0.7)", display: "flex", alignItems: "flex-end", padding: 26 }}>
        <span style={{ fontFamily: theme.fonts.sans, fontWeight: 700, fontSize: 40, color: "#fff" }}>{label}</span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 13. ТАЙМЛАЙН-ПАНЕЛЬ РЕДАКТОРА (CapCut-подобная)                      */
/* ------------------------------------------------------------------ */
export const TimelinePanel: React.FC<{ thumbs: string[]; x?: number; y?: number; w?: number; at?: number; exitAt?: number; title?: string }> = ({ thumbs, x = 70, y = 140, w = 940, at = 0, exitAt, title = "Монтаж" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = Math.max(0, Math.floor((f - at) / fps));
  const head = interpolate(f, [at, at + 4 * fps], [0.05, 0.95], clamp);
  return (
    <AppWindow x={x} y={y} w={w} h={250} title={title} dark at={at} exitAt={exitAt} rotX={0}>
      <div style={{ position: "absolute", right: 24, top: -46, fontFamily: theme.fonts.sans, fontSize: 22, color: C.whiteDim }}>00:00:0{sec % 10}</div>
      <div style={{ display: "flex", gap: 6, padding: "0 24px", height: 80 }}>
        {thumbs.map((t, i) => (
          <Img key={i} src={staticFile(t)} style={{ flex: 1, height: "100%", objectFit: "cover", borderRadius: 6, border: `2px solid ${i % 2 ? "#fff" : C.wine}` }} />
        ))}
      </div>
      <svg width={w - 48} height={60} style={{ marginLeft: 24, marginTop: 10 }}>
        {Array.from({ length: 90 }).map((_, i) => {
          const hh = 8 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.31)) * 40;
          return <rect key={i} x={i * ((w - 48) / 90)} y={30 - hh / 2} width={4} height={hh} rx={2} fill="#3FC1B0" />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 24 + head * (w - 48), top: 0, width: 3, height: 170, background: "#fff" }} />
    </AppWindow>
  );
};

/* ------------------------------------------------------------------ */
/* 14. CTA: ПОЛЕ КОММЕНТАРИЯ                                            */
/* ------------------------------------------------------------------ */
export const CommentField: React.FC<{ word: string; at?: number; typeAt?: number; exitAt?: number; x?: number; y?: number }> = ({ word, at = 0, typeAt = 12, exitAt, x = 100, y = 230 }) => {
  const f = useCurrentFrame();
  const p = usePop(at, theme.spring.card);
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 8], [1, 0], clamp);
  const typing = f >= typeAt;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 880, height: 110, borderRadius: 55, background: `linear-gradient(180deg,#fff,${C.ivory})`, boxShadow: "0 20px 40px rgba(60,20,30,0.2)", display: "flex", alignItems: "center", padding: "0 18px 0 40px", opacity: Math.min(p, out), transform: `translateY(${(1 - p) * 60}px) scale(${0.85 + 0.15 * p})` }}>
      <span style={{ fontSize: 44, color: C.ink, marginRight: 22 }}>+</span>
      <span style={{ flex: 1, fontFamily: theme.fonts.sans, fontSize: 44, color: typing ? C.ink : "#9C9396" }}>
        {typing ? <TypeText text={word} at={typeAt} cps={8} /> : "Комментарий"}
      </span>
      <span style={{ width: 78, height: 78, borderRadius: 39, background: C.wine, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, boxShadow: `0 0 20px ${C.wineGlow}` }}>↑</span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 15. ПЕРЕХОДЫ                                                         */
/* ------------------------------------------------------------------ */
/** Диагональная бордовая полоса с белой линией и motion blur, проносится за ~8 кадров. */
export const WineWipe: React.FC<{ at: number; dur?: number }> = ({ at, dur = 9 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: theme.ease.inOut });
  if (f < at || f > at + dur) return null;
  const x = -900 + p * 2600;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: -400, width: 520, height: 2800, transform: "rotate(18deg)", background: `linear-gradient(90deg, ${C.wineDeep}, ${C.wine} 60%, #B42A57)`, filter: "blur(10px)" }}>
        <div style={{ position: "absolute", right: 70, top: 0, width: 8, height: "100%", background: "#fff", filter: "blur(2px)" }} />
      </div>
    </AbsoluteFill>
  );
};

/** Тёплая световая засветка (light leak) — выход из фокус-режима и смена блока. */
export const LightLeak: React.FC<{ at: number; dur?: number }> = ({ at, dur = 12 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + dur) return null;
  const p = (f - at) / dur;
  const o = Math.sin(p * Math.PI);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div style={{ position: "absolute", left: -600 + p * 1500, top: -300, width: 700, height: 2600, transform: "rotate(14deg)", background: "linear-gradient(90deg, rgba(255,240,215,0) 0%, rgba(255,244,225,0.95) 45%, rgba(255,230,200,0) 100%)", filter: "blur(30px)", opacity: o }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 16. КОЛЛАЖ «ОГРОМНОЕ СЛОВО + ВЫРЕЗКИ ЛИЦА»                           */
/* ------------------------------------------------------------------ */
/** Огромное узкое бордовое слово за наклейками-вырезками (глаза/губы — PNG с белым кантом). */
export const FacePartsCollage: React.FC<{ word: string; parts: { src: string; x: number; y: number; w: number; rot?: number }[]; note?: string; at?: number; exitAt?: number }> = ({ word, parts, note, at = 0, exitAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = useInOut(at, 8, exitAt, 6);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      <div style={{ position: "absolute", top: 560, width: "100%", textAlign: "center", fontFamily: theme.fonts.condensed, fontWeight: 700, fontSize: 330, color: C.wine, letterSpacing: -6, transform: `scaleY(${1.2 + (1 - a) * 0.3})` }}>{word}</div>
      {note ? <div style={{ position: "absolute", top: 860, right: 120, fontFamily: theme.fonts.serif, fontStyle: "italic", fontSize: 34, color: C.whiteDim, transform: "rotate(-6deg)" }}>{note}</div> : null}
      {parts.map((pt, i) => {
        const p = spring({ frame: f - at - 2 - i * 3, fps, config: theme.spring.pop });
        return <Img key={i} src={staticFile(pt.src)} style={{ position: "absolute", left: pt.x, top: pt.y, width: pt.w, transform: `scale(${p}) rotate(${(pt.rot ?? 0) + Math.sin(f / 14 + i) * 2}deg)`, filter: "drop-shadow(0 0 0 #fff)" }} />;
      })}
    </AbsoluteFill>
  );
};

/** Иконка приложения-«сквиркл» над головой (ChatGPT и т.п.). */
export const AppIcon: React.FC<{ src?: string; x?: number; y?: number; size?: number; at?: number; exitAt?: number; children?: React.ReactNode }> = ({ src, x = 540, y = 170, size = 150, at = 0, exitAt, children }) => {
  const f = useCurrentFrame();
  const p = usePop(at);
  const out = exitAt === undefined ? 1 : interpolate(f, [exitAt, exitAt + 6], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + Math.sin(f / 16) * 5, width: size, height: size, borderRadius: size * 0.26, background: `linear-gradient(160deg,#fff,${C.ivory} 60%,#E8D9D3)`, boxShadow: `0 16px 40px rgba(60,20,30,0.25), inset 0 2px 0 #fff`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p * out}) rotate(${(1 - p) * -20}deg)`, opacity: out }}>
      {src ? <Img src={staticFile(src)} style={{ width: "62%", height: "62%", objectFit: "contain" }} /> : children}
    </div>
  );
};
