import { Easing } from "remotion";
import { continueRender, delayRender, staticFile } from "remotion";

// local OFL fonts (both cover Kazakh Cyrillic): Cormorant Garamond + Montserrat
const fonts: [string, string, string][] = [
  ["Cormorant", "fonts/CG.ttf", "normal"],
  ["Cormorant", "fonts/CGi.ttf", "italic"],
  ["Montserrat", "fonts/MS.ttf", "normal"],
  ["Lora", "fonts/LO.ttf", "normal"],
  ["Lora", "fonts/LOi.ttf", "italic"],
  ["Onest", "fonts/ON.ttf", "normal"],
  ["Ysabeau", "fonts/YS.ttf", "normal"],
  ["Ysabeau", "fonts/YSi.ttf", "italic"],
];
if (typeof window !== "undefined") {
  const h = delayRender("fonts");
  Promise.all(fonts.map(([fam, file, style]) => {
    const ff = new FontFace(fam, `url(${staticFile(file)})`, { style, weight: "100 900" });
    return ff.load().then((x) => document.fonts.add(x));
  })).then(() => continueRender(h));
}
const serif = { fontFamily: "Cormorant" };
const sans = { fontFamily: "Montserrat" };

export const theme = {
  c: {
    wine: "#6E1E2A",
    wineSoft: "#8E3B47",
    rose: "#D9B3AE",
    blush: "#F3E4E0",
    ivory: "#FBF7F2",
    gold: "#B88A5A",
    plasma: "#E2B865",
    blood: "#9E2634",
    ink: "#2B1A1C",
  },
  f: { serif: serif.fontFamily, sans: sans.fontFamily },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
    draw: Easing.bezier(0.45, 0, 0.2, 1),
  },
  spring: { smooth: { damping: 20, stiffness: 90, mass: 1 } },
} as const;

// seconds -> frames (30fps project)
export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);
