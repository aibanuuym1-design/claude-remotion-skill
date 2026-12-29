import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "RA", url: staticFile("fonts/RA.ttf"), weight: "100 900" });

import LIGHTS from "./tree.json";

const FPS = 30;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const at = (f: number, a: number, d: number, e = OUT) =>
  interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

const WINE = "#6B1F2E", DARK = "#4A1722", ROSE = "#A5283F", GOLD = "#B08A57", IVORY = "#FAF5EE";
const BG = "linear-gradient(180deg, #F8F3EC 0%, #EFE5DA 100%)";
const PANEL = 54, XF = 8;

// ---------- timeline: pieces of the four sources, in order ----------
type Src = "v1" | "v2" | "v3" | "v4";
type Seg = { id: string; src?: Src; a: number; b: number; rate?: number; win?: number };
const RAW: Seg[] = [
  { id: "1a", src: "v1", a: 0.6, b: 8.75 },
  { id: "1b", src: "v1", a: 9.1, b: 17.35 },
  { id: "1c", src: "v1", a: 17.35, b: 21.55, rate: 2 },
  { id: "1d", src: "v1", a: 21.55, b: 25.25 },
  { id: "1e", src: "v1", a: 30.6, b: 35.4 },
  { id: "2a", src: "v2", a: 0.45, b: 6.85 },
  { id: "p1", a: 0, b: PANEL / FPS, win: 0 },
  { id: "2b", src: "v2", a: 18.95, b: 40.8 },
  { id: "3a", src: "v3", a: 0, b: 4.5 },
  { id: "p2", a: 0, b: PANEL / FPS, win: 1 },
  { id: "3b", src: "v3", a: 8.25, b: 19.95 },
  { id: "4a", src: "v4", a: 0, b: 3.85 },
  { id: "p3", a: 0, b: PANEL / FPS, win: 2 },
  { id: "4b", src: "v4", a: 3.87, b: 22.9 },
];
let acc = 0;
const SEG = RAW.map((s) => {
  const d = Math.round(((s.b - s.a) * FPS) / (s.rate ?? 1));
  const r = { ...s, from: acc, d };
  acc += d;
  return r;
});
export const REEL_FRAMES = acc;
const seg = (id: string) => SEG.find((s) => s.id === id)!;
/** source second -> reel frame */
const T = (src: Src, t: number) => {
  const s = SEG.find((q) => q.src === src && t >= q.a - 0.02 && t <= q.b + 0.02)!;
  return s.from + Math.round(((t - s.a) * FPS) / (s.rate ?? 1));
};
const V2 = seg("2a").from;

const WIN = [
  { n: "vypechki_zhez_sat", o: "Бірінші", img: "img/w1.png", prize: "СО2 сужение", ly: 878 },
  { n: "podolog.nails_satpaev", o: "Екінші", img: "img/w2.png", prize: "Sen Sulu румяна", ly: 1050 },
  { n: "aiman.jk", o: "Үшінші", img: "img/w3.png", prize: "Sen Sulu ерін қарындашы", ly: 1217 },
];

// ---------- New Year tree: grows from its base, warm lights breathe ----------
const Tree: React.FC<{ cx: number; base: number; h: number; from: number; to?: number; seed?: number; blur?: number }> = ({ cx, base, h, from, to, seed = 0, blur = 0 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = at(f, from, 40) * (to === undefined ? 1 : 1 - at(f, to, 16, INOUT));
  const w = (h * 900) / 1300;
  const sway = Math.sin(f / 38 + seed) * 0.5;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: base - h, width: w, height: h, transformOrigin: "50% 100%", transform: `translateY(${(1 - k) * h * 0.25}px) scale(${mix(0.72, 1, k)}) rotate(${sway}deg)`, opacity: Math.min(1, k * 1.5), filter: blur ? `blur(${blur}px)` : undefined }}>
      <Img src={staticFile("tree/fir.png")} style={{ width: w, height: h }} />
      {[[0.5, 0.058] as number[], ...LIGHTS].map(([x, y], i) => {
        const on = at(f, from + 16 + (1 - y) * 26, 16);
        const tw = i === 0 ? 0.55 : 0.5 + 0.5 * Math.sin(f / (13 + random(`p${i}`) * 12) + random(`q${i + seed}`) * 6.28);
        const d = w * (i === 0 ? 0.42 : 0.075);
        return <div key={i} style={{ position: "absolute", left: x * w - d / 2, top: y * h - d / 2, width: d, height: d, borderRadius: "50%", opacity: on * (0.3 + 0.7 * tw), background: i === 0 ? "radial-gradient(circle, rgba(255,226,160,0.65) 0%, rgba(255,210,130,0) 68%)" : "radial-gradient(circle, #FFF6DC 0%, #FFE2A0 16%, rgba(255,205,120,0.45) 34%, rgba(255,195,105,0) 70%)" }} />;
      })}
    </div>
  );
};

// ---------- captions ----------
type Pos = "card" | "wall" | "pill";
type Ph = { src: Src; pos: Pos; w: [string, number][]; end: number; hi?: string };
const C = (src: Src, pos: Pos, end: number, w: [string, number][], hi?: string): Ph => ({ src, pos, end, w, hi });
const PH: Ph[] = [
  C("v1", "card", 1.55, [["Қыздар,", 0.76], ["қалайсыздар?", 1.0]]),
  C("v1", "card", 2.68, [["Қалдарыңыз", 1.6], ["қалай?", 2.24]]),
  C("v1", "card", 4.6, [["Біз", 2.7], ["программамен", 3.14], ["қазір", 4.08]]),
  C("v1", "card", 6.4, [["үш победительді", 4.62], ["белгілейміз", 5.58]], "үш победительді"),
  C("v1", "card", 8.7, [["Қарасаңыздар,", 6.44], ["белгіледік", 7.96]], "белгіледік"),
  C("v1", "card", 11.8, [["962", 9.2], ["комментарий", 10.26]], "962"),
  C("v1", "card", 13.3, [["Қазір", 11.86], ["автоматом", 12.75]]),
  C("v1", "card", 14.8, [["үш победительді", 13.37]], "үш победительді"),
  C("v1", "card", 16.2, [["шығарып", 14.82], ["беретін болады", 15.18]]),
  C("v1", "card", 17.3, [["Чуть-чуть", 16.72], ["күтіңіз", 16.98]]),
  C("v1", "card", 25.2, [["Қыздар,", 23.5], ["құтты болсын!", 24.08]], "құтты болсын!"),
  C("v1", "card", 32.6, [["Қазір", 30.9], ["біз", 31.75]]),
  C("v1", "card", 33.88, [["қыздардың", 32.62], ["аккаунттарын", 32.98]], "аккаунттарын"),
  C("v1", "card", 35.3, [["тексеріп", 33.9], ["шығатын боламыз", 34.44]]),
  C("v2", "wall", 2.75, [["Қыздар,", 0.85], ["үш", 1.12], ["қызды", 1.74]], "үш"),
  C("v2", "wall", 3.98, [["программа", 2.78], ["анықтады", 3.36]], "анықтады"),
  C("v2", "wall", 5.26, [["Енді", 4.0], ["әрқайсысының", 4.55]]),
  C("v2", "wall", 6.75, [["аккаунтын", 5.28], ["тексеріп", 5.95], ["шығайық", 6.38]], "аккаунтын"),
  C("v2", "pill", 24.4, [["Сәттілік", 22.75], ["сізге", 23.2]], "Сәттілік"),
  C("v2", "wall", 32.98, [["Сізді", 31.3], ["шын", 31.75], ["жүректен", 32.02], ["құттықтаймын", 32.45]], "құттықтаймын"),
  C("v2", "wall", 34.84, [["5-ші", 33.56], ["январьға", 34.04], ["дейін", 34.6]], "5-ші"),
  C("v2", "wall", 35.95, [["мен", 34.86], ["сізді", 35.06], ["күтемін", 35.45]]),
  C("v2", "wall", 38.2, [["СО2", 36.4], ["сужение", 36.8]], "СО2"),
  C("v2", "wall", 40.8, [["ұтып", 38.0], ["алған", 38.3], ["жеңімпазымыз", 39.45]], "жеңімпазымыз"),
  C("v3", "pill", 2.0, [["Қыздар,", 0.05], ["қазір", 0.3], ["екінші", 1.64]], "екінші"),
  C("v3", "pill", 4.45, [["ұтысқа", 2.05], ["ие болған", 3.1], ["қызды", 3.8]]),
  C("v3", "pill", 10.35, [["Подолог", 8.85], ["Nails", 9.2], ["Satpaev", 9.68]], "Подолог"),
  C("v3", "wall", 12.6, [["Мен", 10.64], ["шын", 11.4], ["жүрегіммен", 11.8]]),
  C("v3", "wall", 14.76, [["шын", 12.7], ["жүректен", 13.3]]),
  C("v3", "wall", 16.95, [["румяна", 14.8], ["ұтып алды", 16.44]], "румяна"),
  C("v3", "wall", 17.88, [["Sen Sulu-дан", 16.98]], "Sen Sulu-дан"),
  C("v3", "wall", 19.95, [["Шын", 17.92], ["жүректен", 18.4], ["құттықтаймын", 18.88]], "құттықтаймын"),
  C("v4", "pill", 1.72, [["Қыздар,", 0.3], ["енді", 0.74], ["үшінші", 1.18]], "үшінші"),
  C("v4", "pill", 3.6, [["қызды", 1.74], ["анықтайық", 2.0]]),
  C("v4", "pill", 6.15, [["Sen Sulu-дан", 4.5], ["карандаш", 5.2]], "карандаш"),
  C("v4", "pill", 8.0, [["хочу подарить", 6.2], ["для губ", 7.38]]),
  C("v4", "wall", 11.05, [["Аккаунт,", 9.3], ["как видите,", 9.42], ["закрытый", 10.4]]),
  C("v4", "wall", 12.45, [["Но всё равно", 11.12], ["хочу", 12.2]]),
  C("v4", "wall", 14.5, [["на Новый год", 12.48], ["сделать", 13.24], ["приятно", 13.42]], "на Новый год"),
  C("v4", "wall", 16.58, [["Сол үшін", 14.8], ["келіп", 15.26], ["алып кетсеңіз", 15.66], ["болады", 16.3]]),
  C("v4", "wall", 18.55, [["Қыздар,", 16.62], ["сіздердің", 16.92], ["барлықтарыңызды", 17.46]]),
  C("v4", "wall", 20.35, [["шын", 18.62], ["жүректен", 18.84], ["құттықтаймын!", 19.28]], "құттықтаймын!"),
  C("v4", "wall", 22.9, [["Жаңа", 20.9], ["жылдарыңыз", 21.18], ["құтты болсын!", 21.72]], "құтты болсын!"),
];

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const p = PH.find((q) => f >= T(q.src, q.w[0][1]) - 1 && f < T(q.src, q.end));
  if (!p) return null;
  const start = T(p.src, p.w[0][1]) - 1, end = T(p.src, p.end);
  const o = end >= REEL_FRAMES - 1 ? 1 : 1 - at(f, end - 4, 4);
  const enter = at(f, start, 10);
  const wall = p.pos === "wall";
  const words = p.w.map(([t, s], i) => {
    const k = at(f, T(p.src, s) - 1, 14);
    return (
      <span key={i} style={{ display: "inline-block", overflow: "hidden", padding: "0.06em 0.04em 0.16em", margin: "-0.06em -0.04em -0.16em", whiteSpace: "nowrap" }}>
        <span style={{ display: "inline-block", opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 85}%)`, color: t === p.hi ? ROSE : DARK }}>{t}</span>
      </span>
    );
  });
  const font: React.CSSProperties = { fontFamily: "RA", fontWeight: 800, fontFeatureSettings: '"lnum"' };
  if (wall)
    return <div style={{ position: "absolute", left: 90, width: 900, top: 238, height: 230, display: "flex", flexWrap: "wrap", gap: "6px 24px", justifyContent: "center", alignContent: "center", ...font, fontSize: 80, lineHeight: 1.12, letterSpacing: -1.5, opacity: o }}>{words}</div>;
  const pill = p.pos === "pill";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: pill ? 1440 : 1512, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ display: "flex", gap: 16, padding: pill ? "24px 44px" : 0, borderRadius: 30, background: pill ? "rgba(250,245,238,0.95)" : "none", transform: pill ? `translateY(${(1 - enter) * 24}px)` : "none", opacity: pill ? enter : 1, ...font, fontSize: 58, lineHeight: 1.2 }}>{words}</div>
    </div>
  );
};

// ---------- part 1: screen recording in a card, with a soft moving camera ----------
const CARD = { x: 180, y: 430, w: 720, h: 1050, r: 36 };
const S0 = CARD.w / 882;
const HALF = CARD.h / S0 / 2;
const KF: [number, number, number, number][] = [ // source second, cx, cy, zoom
  [0, 441, 975, 1], [4.3, 441, 975, 1], [5.2, 441, 990, 1.08], [7.2, 441, 990, 1.08], [8.1, 441, 930, 1.24], [15.3, 441, 930, 1.24],
  [16.3, 441, 1060, 1.24], [21.6, 441, 1060, 1.3], [22.7, 441, 1055, 1], [25.3, 441, 1055, 1], [30.6, 441, 1055, 1], [33, 441, 1050, 1.06], [36, 441, 1050, 1.06],
];
const cam = (t: number) => {
  const i = Math.max(0, KF.findIndex((k, j) => t >= k[0] && (j === KF.length - 1 || t < KF[j + 1][0])));
  const a = KF[i], b = KF[Math.min(i + 1, KF.length - 1)];
  const k = b[0] === a[0] ? 0 : INOUT(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  return { cx: mix(a[1], b[1], k), cy: mix(a[2], b[2], k), z: mix(a[3], b[3], k) };
};
const srcPos = (x: number, y: number, t: number) => {
  const c = cam(t);
  return { x: CARD.x + CARD.w / 2 + (x - c.cx) * S0 * c.z, y: CARD.y + CARD.h / 2 + (y - c.cy) * S0 * c.z, k: S0 * c.z };
};

const vol = (d: number, mute?: boolean) => (q: number) => (mute ? 0 : interpolate(q, [0, 3, d - 4, d], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

const ScreenClip: React.FC<{ s: (typeof SEG)[number] }> = ({ s }) => {
  const f = useCurrentFrame();
  const t = s.a + (f / FPS) * (s.rate ?? 1);
  const c = cam(t);
  const k = S0 * c.z;
  return (
    <OffthreadVideo src={staticFile("media/v1.mp4")} startFrom={Math.round(s.a * FPS)} playbackRate={s.rate ?? 1} volume={vol(s.d, !!s.rate)}
      style={{ position: "absolute", left: CARD.w / 2 - c.cx * k, top: CARD.h / 2 - c.cy * k, width: 882 * k, height: 1920 * k, maxWidth: "none", opacity: s.id === "1a" ? 1 : at(f, 0, XF, Easing.linear) }} />
  );
};

const TITLES: { a: number; b: number; l: string[] | "count" }[] = [
  { a: 2, b: T("v1", 8.65), l: ["Конкурс", "қорытындысы"] },
  { a: T("v1", 9.2), b: T("v1", 16.2), l: "count" },
  { a: T("v1", 16.65), b: T("v1", 22.4), l: ["Жеңімпаздар", "таңдалуда"] },
  { a: T("v1", 23.0), b: V2 - 20, l: ["Үш", "жеңімпаз"] },
];
const Titles: React.FC = () => {
  const f = useCurrentFrame();
  const big: React.CSSProperties = { fontFamily: "RA", fontWeight: 900, fontSize: 96, lineHeight: 1.06, letterSpacing: -3, color: WINE, fontFeatureSettings: '"lnum"' };
  return (
    <>
      {TITLES.map((t, i) => {
        if (f < t.a || f > t.b + 12) return null;
        const out = at(f, t.b, 12, INOUT);
        const row = (x: React.ReactNode, d: number) => (
          <div key={d} style={{ overflow: "hidden", padding: "0 6px 12px", marginBottom: -6 }}>
            <div style={{ ...big, transform: `translateY(${((1 - at(f, t.a + d, 24)) - out) * 115}%)` }}>{x}</div>
          </div>
        );
        const n = Math.round(962 * at(f, t.a, 34, INOUT));
        return (
          <div key={i} style={{ position: "absolute", left: 174, top: 186 }}>
            {t.l === "count" ? [row(<span style={{ color: ROSE }}>{n}</span>, 0), row("комментарий", 4)] : t.l.map((x, j) => row(x, j * 4))}
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 408, left: CARD.x, width: (CARD.w + 130) * at(f, 8, 30), height: 2, background: GOLD }} />
    </>
  );
};

const Part1: React.FC = () => {
  const f = useCurrentFrame();
  const k = at(f, 0, 30);
  const segs = SEG.filter((s) => s.src === "v1");
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Titles />
      <Tree cx={974} base={411} h={246} from={10} />
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: CARD.r, overflow: "hidden", opacity: k, transform: `translateY(${(1 - k) * 90}px)`, background: "#DCE8F3" }}>
        {segs.map((s) => (
          <Sequence key={s.id} from={s.from} durationInFrames={s.d + (s.id === "1e" ? 20 : XF)}><ScreenClip s={s} /></Sequence>
        ))}
        <div style={{ position: "absolute", inset: 0, borderRadius: CARD.r, border: `2px solid ${GOLD}`, boxSizing: "border-box" }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- parts 2-4: full-frame footage ----------
const FullClip: React.FC<{ s: (typeof SEG)[number]; pre: number; post: number }> = ({ s, pre, post }) => {
  const f = useCurrentFrame() - pre;
  const t = s.a + f / FPS;
  let z = mix(1, 1.035, Math.max(0, f) / s.d), rot = 0, ox = 430, oy = 800, dy = 0;
  if (s.id === "2b") {
    // the camera straightens and comes closer to the chat with the winner
    const k = at(t, 21.7, 1.3, INOUT) - at(t, 25.6, 1.5, INOUT);
    z = mix(1, 1.62, k); rot = -7 * k; ox = 690; oy = 640; dy = 150 * k;
    if (t > 28.5) { ox = 430; oy = 800; z = 1 + 0.03 * at(t, 29, 12, Easing.linear); }
  }
  if (s.id === "4b") dy = 200 * at(t, 8.4, 0.95, INOUT); // free wall space for the captions
  const v = (extra: React.CSSProperties, muted: boolean) => (
    <OffthreadVideo src={staticFile(`media/${s.src}.mp4`)} startFrom={Math.max(0, Math.round(s.a * FPS) - pre)} muted={muted}
      volume={muted ? 0 : (q) => vol(s.d)(q - pre)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, ...extra }} />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#DADCDC" }}>
      <AbsoluteFill style={{ transform: `translateY(${dy}px) scale(${z}) rotate(${rot}deg)`, transformOrigin: `${ox}px ${oy}px` }}>
        {s.id === "4b" && dy > 0 && v({ top: -1919, transform: "scaleY(-1)", filter: "blur(7px)" }, true)}
        {v({}, false)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// a wine-free soft wipe with a thin gold edge
const Wipe: React.FC<{ d: number; out?: number; children: React.ReactNode }> = ({ d, out, children }) => {
  const f = useCurrentFrame();
  const k = at(f, 0, d, INOUT);
  const o = out === undefined ? 0 : at(f, out, d, INOUT);
  const edge = o > 0 ? (1 - o) * 1080 : (1 - k) * 1080;
  return (
    <>
      <AbsoluteFill style={{ clipPath: `inset(0 ${o * 100}% 0 ${(1 - k) * 100}%)` }}>{children}</AbsoluteFill>
      {edge > 0 && edge < 1080 && <div style={{ position: "absolute", top: 0, bottom: 0, left: edge - 2, width: 4, background: GOLD }} />}
    </>
  );
};

const WPRE = 14; // frames of the next shot used during the wipe
const WinnerPanel: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const w = WIN[i];
  const pop = at(f, 8, 30), ring = at(f, 10, 36, INOUT), txt = (d: number) => at(f, d, 22);
  const R = 226;
  const line = (d: number, st: React.CSSProperties, x: string) => (
    <div style={{ overflow: "hidden", padding: "0 10px 14px" }}><div style={{ fontFamily: "RA", transform: `translateY(${(1 - txt(d)) * 110}%)`, ...st }}>{x}</div></div>
  );
  return (
    <AbsoluteFill style={{ background: BG, alignItems: "center" }}>
      <Tree cx={150} base={1935} h={560} from={2} seed={1} />
      <Tree cx={935} base={1945} h={640} from={5} seed={2} />
      <Tree cx={545} base={1950} h={430} from={8} seed={3} />
      <div style={{ position: "absolute", top: 330, right: 60 - f * 0.9, fontFamily: "RA", fontWeight: 900, fontSize: 1150, lineHeight: 1, color: "transparent", WebkitTextStroke: "3px rgba(176,138,87,0.7)", fontFeatureSettings: '"lnum"' }}>{i + 1}</div>
      <div style={{ position: "absolute", top: 610, left: 540 - 250, width: 500, height: 500 }}>
        <svg width={500} height={500} style={{ position: "absolute", transform: `rotate(${-90 + f * 0.8}deg)` }}>
          <circle cx={250} cy={250} r={R} fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - ring * 0.88)} />
        </svg>
        <Img src={staticFile(w.img)} style={{ position: "absolute", left: 50, top: 50, width: 400, height: 400, borderRadius: "50%", opacity: pop, transform: `scale(${mix(0.8, 1, pop)})` }} />
      </div>
      <div style={{ position: "absolute", top: 1165, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        {line(10, { fontWeight: 900, fontSize: 92, letterSpacing: -2.5, color: WINE, lineHeight: 1.1 }, `${w.o} жеңімпаз`)}
        {line(15, { fontWeight: 700, fontSize: 50, color: DARK, lineHeight: 1.2 }, `@${w.n}`)}
      </div>
    </AbsoluteFill>
  );
};

// photos fly from the recording into the list on the second video
const FlyingList: React.FC = () => {
  const f = useCurrentFrame();
  const end = seg("p1").from + 12;
  if (f < V2 - 26 || f > end) return null;
  const strip = at(f, V2 + 10, 22);
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 1392, width: 640, height: 330, borderRadius: 34, background: "rgba(250,245,238,0.95)", opacity: strip, transform: `translateY(${(1 - strip) * 40}px)` }} />
      {WIN.map((w, i) => {
        const k = at(f, V2 - 26 + i * 3, 24, INOUT);
        const p = srcPos(190, w.ly, 35);
        const a = { x: p.x, y: p.y, d: 100 * p.k }, b = { x: 142, y: 1457 + i * 100, d: 78 };
        const d = mix(a.d, b.d, k) * (1 + 0.5 * Math.sin(k * Math.PI));
        const x = mix(a.x, b.x, k) - Math.sin(k * Math.PI) * 50, y = mix(a.y, b.y, k);
        const n = at(f, V2 + 20 + i * 5, 20);
        return (
          <React.Fragment key={i}>
            <Img src={staticFile(w.img)} style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", border: `${3 * k}px solid ${GOLD}`, boxSizing: "border-box" }} />
            <div style={{ position: "absolute", left: 204, top: b.y - 22, fontFamily: "RA", fontWeight: 700, fontSize: 36, lineHeight: "44px", color: DARK, opacity: n, transform: `translateX(${(1 - n) * 20}px)` }}>{w.n}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};

// winner's card on the footage; the prize opens when it is named
const PrizeCard: React.FC<{ i: number; from: number; prize: number; to: number }> = ({ i, from, prize, to }) => {
  const f = useCurrentFrame();
  if (f < from || f > to + 14) return null;
  const k = at(f, from, 26) - at(f, to, 14, INOUT);
  const p = at(f, prize, 26, INOUT);
  const w = WIN[i];
  return (
    <div style={{ position: "absolute", left: 70, top: 1470 - 84 * p, width: 660, height: 150 + 104 * p, borderRadius: 34, background: "rgba(250,245,238,0.95)", overflow: "hidden", opacity: k, transform: `translateY(${(1 - k) * 50}px)`, fontFamily: "RA", color: DARK }}>
      <Img src={staticFile(w.img)} style={{ position: "absolute", left: 28, top: 26, width: 98, height: 98, borderRadius: "50%", border: `3px solid ${GOLD}`, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 152, top: 32, fontWeight: 600, fontSize: 29, color: "#8A6A3E" }}>{w.o} жеңімпаз</div>
      <div style={{ position: "absolute", left: 152, top: 70, fontWeight: 800, fontSize: 39, fontFeatureSettings: '"lnum"' }}>{w.n}</div>
      <div style={{ position: "absolute", left: 32, top: 150, height: 2, width: 596 * p, background: GOLD }} />
      <div style={{ position: "absolute", left: 32, top: 176, fontWeight: 900, fontSize: 43, letterSpacing: -0.5, color: ROSE, opacity: at(f, prize + 8, 18), transform: `translateY(${(1 - at(f, prize + 8, 22)) * 26}px)`, whiteSpace: "nowrap", fontFeatureSettings: '"lnum"' }}>{w.prize}</div>
    </div>
  );
};

const Recap: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = at(f, from, 28);
  return (
    <div style={{ position: "absolute", left: 70, top: 1310, width: 690, height: 400, borderRadius: 34, background: "rgba(250,245,238,0.95)", opacity: k, transform: `translateY(${(1 - k) * 50}px)`, fontFamily: "RA", color: DARK }}>
      {WIN.map((w, i) => {
        const n = at(f, from + 8 + i * 7, 24);
        return (
          <div key={i} style={{ position: "absolute", left: 28, top: 26 + i * 120, opacity: n, transform: `translateX(${(1 - n) * 26}px)` }}>
            <Img src={staticFile(w.img)} style={{ position: "absolute", width: 96, height: 96, borderRadius: "50%", border: `3px solid ${GOLD}`, boxSizing: "border-box" }} />
            <div style={{ position: "absolute", left: 122, top: 4, whiteSpace: "nowrap", fontWeight: 700, fontSize: 32 }}>{w.n}</div>
            <div style={{ position: "absolute", left: 122, top: 46, whiteSpace: "nowrap", fontWeight: 900, fontSize: 37, color: ROSE, fontFeatureSettings: '"lnum"' }}>{w.prize}</div>
          </div>
        );
      })}
    </div>
  );
};

// quiet golden dust for the New Year wish
const Dust: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame() - from;
  if (f < 0) return null;
  return (
    <AbsoluteFill style={{ opacity: at(f, 0, 30, Easing.linear) }}>
      {new Array(46).fill(0).map((_, i) => {
        const r = (k: string) => random(`${k}${i}`);
        const y = ((r("y") * 1500 + f * (1.6 + r("v") * 2.2)) % 1500) - 20;
        const d = 6 + r("d") * 10;
        return <div key={i} style={{ position: "absolute", left: r("x") * 1080 + Math.sin(f / 26 + i) * 16, top: y, width: d, height: d, borderRadius: "50%", background: "#C08F45", opacity: (0.5 + r("o") * 0.45) * (1 - Math.max(0, y) / 1500) }} />;
      })}
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const full = SEG.filter((s) => s.src !== "v1");
  return (
    <AbsoluteFill style={{ background: "#EFE5DA", isolation: "isolate" }}>
      <Sequence durationInFrames={V2 + 20}><Part1 /></Sequence>
      {full.map((s, i) => {
        const next = full[i + 1];
        if (s.win !== undefined)
          return <Sequence key={s.id} from={s.from} durationInFrames={s.d + 18}><Wipe d={18} out={s.d}><WinnerPanel i={s.win} /></Wipe></Sequence>;
        const afterPanel = i > 0 && full[i - 1].win !== undefined;
        const post = next ? 20 : 0;
        // after a panel the shot lies under the closing panel; elsewhere it wipes in itself
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.d + post} style={{ zIndex: afterPanel ? -1 : undefined }}>
            {afterPanel ? <FullClip s={s} pre={0} post={post} /> : <Wipe d={18}><FullClip s={s} pre={0} post={post} /></Wipe>}
          </Sequence>
        );
      })}
      <Tree cx={905} base={1950} h={900} from={T("v4", 17.0)} seed={4} />
      <Dust from={T("v4", 20.4)} />
      <PrizeCard i={0} from={T("v2", 29.3)} prize={T("v2", 36.4)} to={seg("3a").from - 10} />
      <PrizeCard i={1} from={T("v3", 10.4)} prize={T("v3", 14.8)} to={seg("4a").from - 10} />
      <PrizeCard i={2} from={T("v4", 9.0)} prize={T("v4", 9.6)} to={T("v4", 16.4)} />
      <Recap from={T("v4", 16.9)} />
      <FlyingList />
      <Captions />
      <Audio src={staticFile("sfx/calm_air.wav")} volume={0.07} />
      {[T("v1", 22.4), seg("p1").from + 8, seg("p2").from + 8, seg("p3").from + 8, T("v4", 21.72)].map((x) => (
        <Sequence key={x} from={x}><Audio src={staticFile("sfx/calm_chime.wav")} volume={0.08} /></Sequence>
      ))}
      {[V2, seg("3a").from, seg("4a").from].map((x) => (
        <Sequence key={x} from={x}><Audio src={staticFile("sfx/calm_air.wav")} volume={0.06} /></Sequence>
      ))}
      {[T("v2", 36.4), T("v3", 14.8), T("v4", 9.6)].map((x) => (
        <Sequence key={x} from={x}><Audio src={staticFile("sfx/calm_tap.wav")} volume={0.08} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
export const marks = SEG.map((s) => `${s.id}:${s.from}`).join(" ");
