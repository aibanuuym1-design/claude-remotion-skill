import { continueRender, delayRender, staticFile } from "remotion";

// local OFL fonts with Kazakh Cyrillic (ә ғ қ ң ө ұ ү һ і)
const fonts: [string, string, string][] = [
  ["Montserrat", "fonts/MS.ttf", "normal"],
  ["Lora", "fonts/LO.ttf", "normal"],
  ["Lora", "fonts/LOi.ttf", "italic"],
  ["Onest", "fonts/ON.ttf", "normal"],
  ["Prata", "fonts/PR.ttf", "normal"],
  ["Forum", "fonts/FO.ttf", "normal"],
  ["Raleway", "fonts/RA.ttf", "normal"],
  ["Raleway", "fonts/RAi.ttf", "italic"],
  ["Montserrat", "fonts/MSi.ttf", "italic"],
];
if (typeof window !== "undefined") {
  const h = delayRender("fonts");
  Promise.all(fonts.map(([fam, file, style]) => {
    const ff = new FontFace(fam, `url(${staticFile(file)})`, { style, weight: "100 900" });
    return ff.load().then((x) => document.fonts.add(x));
  })).then(() => continueRender(h));
}
export {};
