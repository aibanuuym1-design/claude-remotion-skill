import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

const F = { PR: "PR", MS: "MS", RA: "RA" };
Object.values(F).forEach((f) => loadFont({ family: f, url: staticFile(`fonts/${f}.ttf`), weight: f === "PR" ? "400" : "100 900" }));

const FPS = 30;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const at = (f: number, a: number, d: number, e = OUT) =>
  interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

// sample timeline (frames)
const S2 = 60, S3 = 186, END = 375;

type Look = "A" | "B";
const L = {
  A: { bg: "radial-gradient(120% 80% at 50% 18%, #24503D 0%, #163828 55%, #10291E 100%)", title: "#F4EBD8", accent: "#D9BE8A", text: "#F6F0E3", w: 720, x: 180, y: 470, r: 44 },
  B: { bg: "linear-gradient(180deg, #F8F3EC 0%, #EFE5DA 100%)", title: "#6B1F2E", accent: "#B08A57", text: "#4A1722", w: 800, x: 140, y: 440, r: 36 },
};
// part of the screen recording that is shown (browser bars are cropped off)
const SRC = { w: 882, h: 1920, top: 405, bottom: 1700 };
const WIN = [
  { n: "vypechki_zhez_sat", cx: 441, cy: 952, img: "img/w1.png" },
  { n: "podolog.nails_satpaev", cx: 261, cy: 1321, img: "img/w2.png" },
  { n: "aiman.jk", cx: 621, cy: 1321, img: "img/w3.png" },
];

type W = [string, number]; // word, absolute frame
type Ph = { from: number; to: number; w: W[]; hi?: string[] };
const v1a = (t: number) => Math.round((t - 0.7) * FPS);
const v1b = (t: number) => S2 + Math.round((t - 21) * FPS);
const v2 = (t: number) => S3 + Math.round((t - 0.45) * FPS);
const PH: Ph[] = [
  { from: v1a(0.76), to: S2 - 2, w: [["Қыздар,", v1a(0.76)], ["қалайсыздар?", v1a(1.0)]] },
  { from: v1b(23.44), to: S3 - 4, w: [["Қыздар,", v1b(23.5)], ["құтты болсын!", v1b(24.08)]], hi: ["құтты болсын!"] },
  { from: v2(0.85), to: v2(2.75), w: [["Қыздар,", v2(0.85)], ["үш", v2(1.12)], ["қызды", v2(1.74)]], hi: ["үш"] },
  { from: v2(2.78), to: v2(3.98), w: [["программа", v2(2.78)], ["анықтады", v2(3.36)]], hi: ["анықтады"] },
  { from: v2(4.0), to: v2(5.26), w: [["Енді", v2(4.0)], ["әрқайсысының", v2(4.55)]] },
  { from: v2(5.28), to: END, w: [["аккаунтын", v2(5.28)], ["тексеріп", v2(5.95)], ["шығайық", v2(6.38)]], hi: ["аккаунтын"] },
];

const Captions: React.FC<{ look: Look }> = ({ look }) => {
  const f = useCurrentFrame();
  const p = PH.find((q) => f >= q.from && f < q.to);
  if (!p) return null;
  const inV2 = f >= S3;
  const c = L[look];
  const onWall = look === "B" && inV2;
  const o = at(f, p.from, 6) * (p.to === END ? 1 : 1 - at(f, p.to - 4, 4));
  const words = p.w.map(([t, s]) => {
    const k = at(f, s, 12);
    const hi = p.hi?.includes(t);
    const color = look === "A" ? (hi ? c.accent : c.text) : hi ? "#A5283F" : c.text;
    return (
      <span key={t} style={{ display: "inline-block", opacity: k, transform: `translateY(${(1 - k) * 22}px)`, color, whiteSpace: "nowrap" }}>{t}</span>
    );
  });
  if (onWall)
    return (
      <div style={{ position: "absolute", left: 80, width: 920, top: 250, height: 260, display: "flex", flexWrap: "wrap", gap: "4px 24px", justifyContent: "center", alignContent: "center", fontFamily: F.RA, fontWeight: 800, fontSize: 92, lineHeight: 1.12, letterSpacing: -1.5, opacity: o }}>{words}</div>
    );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: inV2 ? 1585 : look === "A" ? 1552 : 1640, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ display: "flex", gap: 16, padding: inV2 ? "22px 42px" : 0, borderRadius: 26, background: inV2 ? "rgba(18,46,34,0.88)" : "none", fontFamily: look === "A" ? F.MS : F.RA, fontWeight: look === "A" ? 600 : 800, fontSize: look === "A" ? 50 : 62, lineHeight: 1.2 }}>{words}</div>
    </div>
  );
};

const Title: React.FC<{ look: Look }> = ({ look }) => {
  const f = useCurrentFrame();
  const c = L[look];
  const swap = at(f, S2 + 62, 16, INOUT); // changes when the winners appear
  const line = at(f, 8, 26);
  const row = (txt: string, d: number, st: React.CSSProperties) => (
    <div style={{ overflow: "hidden", padding: "0 6px 10px" }}>
      <div style={{ transform: `translateY(${(1 - at(f, d, 22)) * 110}%)`, ...st }}>{txt}</div>
    </div>
  );
  const A = look === "A";
  const big: React.CSSProperties = A ? { fontFamily: F.PR, fontSize: 104, lineHeight: 1.12, color: c.title } : { fontFamily: F.RA, fontWeight: 900, fontSize: 104, lineHeight: 1.06, letterSpacing: -3, color: c.title };
  const al = A ? "center" : "flex-start";
  const box: React.CSSProperties = { position: "absolute", left: A ? 0 : 134, right: 0, top: 176, display: "flex", flexDirection: "column", alignItems: al };
  return (
    <>
      <div style={{ ...box, opacity: 1 - swap, transform: `translateY(${-swap * 30}px)` }}>
        {row("Конкурс", 0, big)}
        {row("қорытындысы", 4, { ...big, color: A ? c.accent : c.title })}
      </div>
      <div style={{ ...box, opacity: swap * (1 - at(f, S3 - 22, 10)), transform: `translateY(${(1 - swap) * 30}px)` }}>
        <div style={{ ...big, padding: "0 6px 10px" }}>Үш</div>
        <div style={{ ...big, padding: "0 6px", color: A ? c.accent : c.title }}>жеңімпаз</div>
      </div>
      <div style={{ position: "absolute", top: A ? 437 : 418, left: A ? 540 - 60 * line : 140, width: A ? 120 * line : 800 * line, height: 2, background: c.accent }} />
    </>
  );
};

const Card: React.FC<{ look: Look }> = ({ look }) => {
  const f = useCurrentFrame();
  const c = L[look];
  const k = at(f, 2, 28);
  const s = c.w / SRC.w;
  const h = (SRC.bottom - SRC.top) * s;
  const vid = (start: number, end: number, top = SRC.top) => (
    <OffthreadVideo src={staticFile("media/v1.mp4")} startFrom={Math.round(start * FPS)} endAt={Math.round(end * FPS)}
      volume={(q) => interpolate(q, [0, 3, (end - start) * FPS - 4, (end - start) * FPS], [0, 1, 1, 0], { extrapolateRight: "clamp" })}
      style={{ position: "absolute", left: 0, top: -top * s, width: c.w, height: SRC.h * s }} />
  );
  return (
    <div style={{ position: "absolute", left: c.x, top: c.y, width: c.w, height: h, borderRadius: c.r, overflow: "hidden", opacity: k, transform: `translateY(${(1 - k) * 90}px)`, border: `2px solid ${c.accent}`, boxSizing: "border-box", background: "#DCE8F3" }}>
      <Sequence durationInFrames={S2}>{vid(0.7, 2.7, 330)}</Sequence>
      <Sequence from={S2} durationInFrames={S3 - S2 + 16}>{vid(21, 21 + (S3 - S2 + 16) / FPS)}</Sequence>
    </div>
  );
};

// Winners' photos leave the screen recording and settle in the second video.
const Winners: React.FC<{ look: Look }> = ({ look }) => {
  const f = useCurrentFrame();
  if (f < S3 - 24) return null;
  const c = L[look];
  const s = c.w / SRC.w;
  const A = look === "A";
  const strip = at(f, S3 + 14, 20);
  return (
    <>
      {!A && (
        <div style={{ position: "absolute", left: 70, top: 1392, width: 640, height: 330, borderRadius: 34, background: "rgba(250,245,238,0.94)", opacity: strip, transform: `translateY(${(1 - strip) * 40}px)` }} />
      )}
      {WIN.map((w, i) => {
        const k = at(f, S3 - 24 + i * 3, 22, INOUT);
        const from = { x: c.x + w.cx * s, y: c.y + (w.cy - SRC.top) * s, d: 126 * s };
        const to = A ? { x: 200 + i * 340, y: 330, d: 150 } : { x: 142, y: 1457 + i * 100, d: 78 };
        const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 60, d = from.d + (to.d - from.d) * k;
        const n = at(f, S3 + 24 + i * 5, 18);
        return (
          <React.Fragment key={w.n}>
            <Img src={staticFile(w.img)} style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", border: `${3 * k}px solid ${c.accent}`, boxSizing: "border-box" }} />
            {A ? (
              <div style={{ position: "absolute", left: to.x - 170, width: 340, top: 420, textAlign: "center", fontFamily: F.MS, fontWeight: 600, fontSize: 27, color: "#173B2A", opacity: n, transform: `translateY(${(1 - n) * 14}px)` }}>
                <div style={{ fontFamily: F.PR, fontSize: 44, color: "#94713A", lineHeight: 1.1, fontWeight: 400 }}>{i + 1}</div>{w.n}
              </div>
            ) : (
              <div style={{ position: "absolute", left: 204, top: to.y - 22, fontFamily: F.RA, fontWeight: 700, fontSize: 36, lineHeight: "44px", color: c.text, opacity: n, transform: `translateX(${(1 - n) * 20}px)` }}>{w.n}</div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

export const Sample: React.FC<{ look: Look }> = ({ look }) => {
  const f = useCurrentFrame();
  const wipe = at(f, S3 - 6, 22, INOUT);
  return (
    <AbsoluteFill style={{ background: L[look].bg }}>
      <Title look={look} />
      <Card look={look} />
      <Sequence from={S3 - 6}>
        <AbsoluteFill style={{ clipPath: look === "A" ? `inset(${(1 - wipe) * 100}% 0 0 0)` : `inset(0 0 0 ${(1 - wipe) * 100}%)` }}>
          <OffthreadVideo src={staticFile("media/v2.mp4")} startFrom={Math.round(0.45 * FPS) - 6} style={{ width: 1080, height: 1920 }} />
        </AbsoluteFill>
      </Sequence>
      <Winners look={look} />
      <Captions look={look} />
      <Audio src={staticFile("sfx/calm_air.wav")} volume={0.07} />
      <Sequence from={S2 + 62}><Audio src={staticFile("sfx/calm_chime.wav")} volume={0.09} /></Sequence>
      <Sequence from={S3 - 6}><Audio src={staticFile("sfx/calm_air.wav")} volume={0.07} /></Sequence>
    </AbsoluteFill>
  );
};
