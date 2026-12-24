// Where things stand: one lattice of plots, with wider streets between districts.
export const P = 7, GAP = 4, FH = 0.36, CURB = 3.45, ROAD = 5.6, MARGIN = 7;
export const X = (c) => c * P + (c > 3 ? GAP : 0) - 23;
export const Z = (r) => r * P + (r > 3 ? GAP : 0) + (r > 5 ? GAP : 0) - 32;
