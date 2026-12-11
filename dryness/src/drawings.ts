// Hand-authored line drawings (viewBox noted per drawing)
// Droplet, viewBox 0 0 100 120
export const DROP = "M50 6 C50 6 14 52 14 76 A36 36 0 0 0 86 76 C86 52 50 6 50 6 Z";
export const DROP_CRACKS = [
  "M50 52 L44 66 L53 76 L46 92 L50 104",
  "M44 66 L31 72",
  "M53 76 L67 82 L72 94",
  "M46 92 L36 98",
];
export const DROP_SHINE = "M30 78 C30 66 36 56 42 48";

// Microscope view, viewBox 0 0 200 200
export const LENS = "M100 12 A88 88 0 1 1 99.9 12 Z";
export const LENS_TICKS = [
  "M100 2 L100 14", "M100 186 L100 198", "M2 100 L14 100", "M186 100 L198 100",
];
// rods (lactobacilli) & cocci
export const RODS = [
  "M58 70 L82 62", "M120 54 L140 70", "M64 120 L70 144", "M110 100 L134 96",
  "M86 150 L108 158", "M144 128 L152 150", "M44 96 L50 76", "M90 86 L96 108",
];
export const COCCI: [number, number][] = [[128, 120], [136, 116], [132, 126], [70, 98], [76, 104], [100, 130], [150, 92]];

// Test tube with separated plasma (PRP), viewBox 0 0 120 300
export const TUBE = "M34 20 L34 250 A26 26 0 0 0 86 250 L86 20";
export const TUBE_RIM = "M26 20 L94 20";
export const TUBE_MARKS = ["M86 90 L74 90", "M86 130 L78 130", "M86 170 L74 170", "M86 210 L78 210"];

// Elegant stylised uterus, viewBox 0 0 240 180
export const UTERUS = [
  "M120 150 L120 172",
  "M84 46 C84 100 104 126 112 140 L112 150 L128 150 L128 140 C136 126 156 100 156 46 C156 30 84 30 84 46 Z",
  "M86 52 C66 30 48 28 36 44 C30 52 24 56 14 54",
  "M154 52 C174 30 192 28 204 44 C210 52 216 56 226 54",
];
export const OVARIES: [number, number][] = [[42, 74], [198, 74]];

// Sparkle/check for reassurance, viewBox 0 0 100 100
export const CHECK = "M18 54 L40 74 L84 26";
