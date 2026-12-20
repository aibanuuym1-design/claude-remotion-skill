/**
 * Example Root.tsx — the layout of the reference reel ("Субтитр ережелері", 6 rules).
 * Copy next to RulesReel.tsx, replace words.json, timings and card texts with your own.
 * Times are seconds of the raw take; anchor every event to a word from words.json.
 */
import React from "react";
import { Composition } from "remotion";
import { RulesReel, ReelData, wordsToCaptions, Word } from "./RulesReel";
// words.json = output of scripts/transcribe.py, proof-read
import words from "./words.json";

const W = words as Word[];
const caps = wordsToCaptions(W, [4]); // "сенің видеоң" together
const byText = (txt: string, nth = 0) => caps.filter((c) => c.words[0].text === txt)[nth];
// hook line: "сенің видеоң" above the big accent word, "көрінеді" under it
const sv = byText("сенің"); sv.y = 1120; sv.end = 3.3;
const kor = byText("көрінеді"); kor.y = 1340; kor.end = 3.3;
const arzan = byText("арзан");
// "осылай" jumps around the frame (rule 4 demo)
Object.assign(byText("осылай", 0), { x: 330, y: 1010 });
Object.assign(byText("осылай", 1), { x: 290, y: 1290 });
Object.assign(byText("осылай", 2), { x: 770, y: 1440 });
const shrift = byText("«шрифт»");
// when a big word takes the caption line, captions drop below it
caps.filter((c) => c.start > shrift.start).forEach((c) => (c.y = 1320));
const captions = caps.filter((c) => c !== arzan && c !== shrift);

const data: ReelData = {
  video: "raw.mp4", // raw talking-head take in public/
  durationSec: 47.18,
  steps: 6,
  hook: { text: "СУБТИТР", pill: "ережелері", pillAt: 0.3, start: 0, end: 3.32 },
  dotsStart: 3.4,
  dotsEnd: 44.4,
  captions,
  hideCaptions: [[25.9, 27.95]],
  rules: [
    { label: "Негізгі шрифттар", start: 3.45, end: 9.5, states: [
      { at: 3.9, lines: [{ text: "Gotham", at: 4.1 }, { text: "Inter", at: 4.6 }, { text: "Helvetica", at: 5.1 }], lineGap: 2 } ] },
    { label: "Акцент шрифттар", step: 1, start: 9.5, end: 12.0, states: [
      { at: 9.8, lines: [
        { text: "Carolina", font: "serif", size: 30, at: 10.3 },
        { text: "Times New Roman Italic", font: "serif", size: 30, at: 10.7 },
        { text: "Andantino", font: "serif", size: 30, at: 11.1 } ], lineGap: 4 } ] },
    { label: "Заголовок өлшемі", start: 12.0, end: 16.0, states: [
      { at: 12.3, lines: [{ text: "заголовок", size: 30, font: "sub" }, { text: "негізгі субтитр", size: 24, weight: 500 }], lineGap: 2, verdict: { at: 13.0, ok: false } },
      { at: 14.4, lines: [{ text: "заголовок", size: 58, font: "sub" }, { text: "негізгі субтитр", size: 24, weight: 500, at: 14.4 }], lineGap: 2, verdict: { at: 15.5, ok: true } } ] },
    { label: "Жол аралығы", start: 16.0, end: 20.0, states: [
      { at: 16.3, lines: [{ text: "кілт сөзі", size: 38, font: "sub" }, { text: "үлкен жаз", size: 38, font: "sub" }], lineGap: 40, verdict: { at: 17.0, ok: false } },
      { at: 19.1, lines: [{ text: "кілт сөзі", size: 38, font: "sub", at: 19.1 }, { text: "үлкен жаз", size: 38, font: "sub", at: 19.1 }], lineGap: -4, verdict: { at: 19.5, ok: true } } ] },
    { label: "Әріп аралығы", step: 3, start: 20.0, end: 24.3, states: [
      { at: 20.3, lines: [{ text: "текст", size: 44, font: "sub", tracking: 22 }], verdict: { at: 20.7, ok: false } },
      { at: 21.7, lines: [{ text: "текст", size: 44, font: "sub", tracking: -1 }], verdict: { at: 22.0, ok: true } } ] },
    // rule 4 has no card ("dot only"): big words + safe zone demonstrate it in the frame
    { label: "Орналасу", start: 24.3, end: 36.2, states: [] },
    { label: "Тасымалдау", start: 36.2, end: 41.4, states: [
      { at: 36.6, lines: [{ text: "бұл тәсілмен видео әдемі", size: 30, font: "sub" }, { text: "көрінеді", size: 30, font: "sub", bar: true }], lineGap: 2, verdict: { at: 38.0, ok: false } },
      { at: 39.4, lines: [{ text: "бұл тәсілмен видео", size: 30, font: "sub" }, { text: "әдемі көрінеді", size: 30, font: "sub" }], lineGap: 2, verdict: { at: 40.0, ok: true } } ] },
    { label: "Субтитр ұзындығы", start: 41.4, end: 44.4, states: [
      { at: 41.7, lines: [{ text: "бұл субтитр тым ұзын болып кетті", size: 30, font: "sub" }], verdict: { at: 42.4, ok: false } },
      { at: 43.2, lines: [{ text: "үш сөз жетеді", size: 34, font: "sub" }], verdict: { at: 43.7, ok: true } } ] },
  ],
  bigWords: [
    { text: "арзан", style: "serifRed", start: arzan.start, end: 3.3, y: 1235, size: 180 },
    { text: "заголовок", style: "white", start: 25.9, end: 27.95, y: 420, moveTo: [26.9, 1205] },
    { text: "«ШРИФТ»", style: "neonRed", start: shrift.start, end: 47.18, y: 1195, size: 140 },
  ],
  safeZone: { start: 32.5, end: 36.0 },
  comment: { start: 44.45, end: 47.18, typeAt: 45.3, text: "шрифт", sendAt: 46.3 },
};

export const Root: React.FC = () => (
  <Composition id="RulesReel" component={RulesReel} durationInFrames={Math.round(data.durationSec * 30)}
    fps={30} width={1080} height={1920} defaultProps={{ data }} />
);
