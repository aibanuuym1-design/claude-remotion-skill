// theme.ts — стиль «бордо + стекло + золото» (reels-glass-cards).
// Единственный источник цветов, шрифтов, easing и пружин. Ничего не инлайнить в компонентах.
import { Easing } from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";

const montserrat = loadMontserrat("normal", {
  weights: ["300", "400", "600", "800", "900"],
  subsets: ["cyrillic", "latin"],
});
const playfair = loadPlayfair("italic", { weights: ["400", "600"], subsets: ["cyrillic", "latin"] });
const oswald = loadOswald("normal", { weights: ["700"], subsets: ["cyrillic", "latin"] });

export const theme = {
  size: { w: 1080, h: 1920, fps: 30 },
  colors: {
    wine: "#8C1D40", // главный акцент: плашки, кнопки, иконки
    wineDeep: "#5E0F2A",
    wineGlow: "rgba(214, 51, 108, 0.55)", // розовое свечение плашки (НЕ тёмная тень)
    rose: "#F2B8C6", // мягкий розовый: прыгающие буквы, градиент слов
    roseHot: "#E0457B",
    ivory: "#F6F1EC", // светлые окна, карточки
    ivoryLine: "rgba(255,255,255,0.85)",
    ink: "#2A2326", // текст на светлых окнах
    charcoal: "#1F1A1D", // тёмные окна (таймлайн, анимация)
    white: "#FFFFFF",
    whiteDim: "rgba(255,255,255,0.82)",
    gold: "linear-gradient(180deg,#FFF4D6 0%,#E9C98B 45%,#B98A4E 70%,#F3DDA8 100%)",
    goldSolid: "#E2BE7E",
    pinkText: "linear-gradient(90deg,#F7C9D6 0%,#E0457B 60%,#B8204F 100%)",
  },
  fonts: {
    sans: montserrat.fontFamily, // субтитры, UI
    serif: playfair.fontFamily, // золотой курсив: «Идея», «Cannes», «этой анимации»
    condensed: oswald.fontFamily, // огромное слово в коллаже («ЖИВУТ»)
  },
  sub: {
    y: 1150, // центр блока субтитров (≈60% высоты, на уровне груди)
    light: 46, // ведущая строка, Montserrat 300
    bold: 60, // ключевая строка, Montserrat 800
    serif: 64, // золотая строка, Playfair italic
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    pop: { damping: 12, stiffness: 180, mass: 0.6 }, // иконки, кнопки, буквы
    card: { damping: 18, stiffness: 110, mass: 0.9 }, // карточки, окна
    soft: { damping: 22, stiffness: 80, mass: 1 }, // фокус-режим, панели
  },
  focus: { blur: 28, brightness: 1.12, saturate: 0.75, scale: 1.06, inFrames: 10, outFrames: 8 },
} as const;

export type Theme = typeof theme;
