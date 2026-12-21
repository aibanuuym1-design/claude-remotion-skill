import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { C, F, Captions, Card, Footage, Route, Row, Sfx, appear, cl, ease, mkCaps, pop, useT } from "./kit";
import { WORDS } from "./words";

export const SAMPLE_LEN = 13 * 30;

const caps = (shake: boolean) =>
  mkCaps(WORDS, [
    [0, 1], [3], { i: [4, 5], style: "serif" },
    [6, 7], { i: [8], style: shake ? "shake" : undefined }, { i: [9], style: shake ? "shake" : undefined }, [10],
    [11, 12], [13], [14], [15], [16, 17], [18], [19], [20], [21], [22], [23],
  ], 13);

const ROUTE = { start: 7.04, fillFrom: 7.44, fillTo: 9.3, stopsAt: 8.9, active: [{ at: 9.44, step: 1 }, { at: 14.98, step: 2 }], end: 99, labels: ["Әңгіме", "Анализ", "Кресло"] };

// ───────── A: wine serif word BEHIND the head ─────────
const HookA: React.FC = () => {
  const { t, f, fps } = useT();
  if (t > 3.6) return null;
  const a = appear(t, 0, 3.6, 0.2, 0.16);
  const word = "ГИНЕКОЛОГ";
  return (
    <div style={{ position: "absolute", top: 352, width: 1080, textAlign: "center", opacity: a.o, filter: `blur(${a.po * 12}px)` }}>
      {word.split("").map((ch, i) => {
        const p = interpolate(t, [0.05 + i * 0.045, 0.5 + i * 0.045], [0, 1], { ...cl, easing: ease });
        return (
          <span key={i} style={{
            display: "inline-block", fontFamily: F.serif, fontWeight: 600, fontSize: 138, letterSpacing: -3, color: C.wine,
            opacity: p, transform: `translateY(${(1 - p) * 60}px)`, filter: `blur(${(1 - p) * 10}px)`,
          }}>{ch}</span>
        );
      })}
    </div>
  );
};
const PillA: React.FC = () => {
  const { t, f, fps } = useT();
  if (t < 0.55 || t > 3.6) return null;
  const p = pop(fps, f, 0.55, 12);
  const a = appear(t, 0.55, 3.6, 0.2, 0.16);
  return (
    <div style={{ position: "absolute", top: 268, width: 1080, display: "flex", justifyContent: "center", opacity: a.o }}>
      <div style={{ transform: `scale(${p}) rotate(-3deg)`, background: C.blush, color: C.wine, borderRadius: 999, padding: "10px 34px",
        fontFamily: F.serif, fontStyle: "italic", fontWeight: 500, fontSize: 44, border: `2px solid ${C.wine}` }}>алғаш рет келгенде</div>
    </div>
  );
};

export const SampleA: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage behind={<HookA />} matteUntil={3.6} />
    <PillA />
    <Route {...ROUTE} />
    <Card start={10.3} end={99} label="1 · Әңгіме" top={430}>
      <Row at={10.32} icon="chair" text="Келіп отырасыз" sub="асықпай, тыныш" />
      <Row at={12.34} icon="chat" text="Шағымыңызды айтасыз" />
    </Card>
    <Captions caps={caps(true)} y={1400} />
    <Sfx at={0.05} src="whoosh" v={0.12} />
    <Sfx at={0.55} src="pop" v={0.12} />
    <Sfx at={8.9} src="pop" v={0.1} />
    <Sfx at={10.3} src="ding" v={0.1} />
    <Sfx at={12.34} src="pop" v={0.1} />
  </AbsoluteFill>
);

// ───────── B: clean caps on a wine glass band, wine card ─────────
const HookB: React.FC = () => {
  const { t, f, fps } = useT();
  if (t > 3.6) return null;
  const a = appear(t, 0, 3.6, 0.2, 0.16);
  const w = interpolate(t, [0, 0.45], [0, 1], { ...cl, easing: ease });
  const tp = interpolate(t, [0.2, 0.6], [0, 1], { ...cl, easing: ease });
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a.o, filter: `blur(${a.po * 12}px)` }}>
      <div style={{ position: "absolute", top: 236, left: 540 - 470 * w, width: 940 * w, height: 200, borderRadius: 36, overflow: "hidden",
        background: "rgba(110,30,42,0.86)", backdropFilter: "blur(20px)", boxShadow: "0 20px 50px rgba(110,30,42,0.2)" }} />
      <div style={{ position: "absolute", top: 256, width: 1080, textAlign: "center", fontFamily: F.serif, fontStyle: "italic", fontSize: 46, color: C.blush, opacity: tp }}>алғаш рет</div>
      <div style={{ position: "absolute", top: 312, width: 1080, textAlign: "center", fontFamily: F.ui, fontWeight: 800, fontSize: 96, letterSpacing: 2, color: C.ivory,
        opacity: tp, transform: `translateY(${(1 - tp) * 16}px)`, filter: `blur(${(1 - tp) * 8}px)` }}>ГИНЕКОЛОГҚА</div>
    </div>
  );
};

export const SampleB: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <Footage />
    <HookB />
    <Route {...ROUTE} />
    <Card start={10.3} end={99} label="1 · Әңгіме" top={430} tone="wine">
      <Row at={10.32} icon="chair" text="Келіп отырасыз" sub="асықпай, тыныш" color={C.ivory} />
      <Row at={12.34} icon="chat" text="Шағымыңызды айтасыз" color={C.ivory} />
    </Card>
    <Captions caps={caps(false)} y={1400} />
    <Sfx at={0.05} src="whoosh" v={0.12} />
    <Sfx at={8.9} src="pop" v={0.1} />
    <Sfx at={10.3} src="ding" v={0.1} />
    <Sfx at={12.34} src="pop" v={0.1} />
  </AbsoluteFill>
);
