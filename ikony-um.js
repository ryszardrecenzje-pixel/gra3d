// Ikony umiejętności rysowane w kodzie. Cios ma własny kwadratowy obrazek złożony z motywów (IKONY_CIOSOW), a umiejętność bierna okrągły medalion ze znaczkiem premii.
// Nowy cios wymaga wpisu w IKONY_CIOSOW, inaczej dostaje medalion ze swoją emotką.
//
// Zapis obrazka: "tło ozdoba motyw:x,y,skala,obrót,kolor …". Środek to 0,0, a krawędzie to -50 i 50. Kolejne motywy leżą na poprzednich.
// Przed motywem można podać układ: krag6/ (dookoła środka), deszcz5/ (ukośnie z góry), wachlarz5/ (z dołu).

const TLA_IKON = { // środek, brzeg, blask
  stal: ["#6f86a8", "#141a28", "#dcebff"], krew: ["#b8283a", "#1e0408", "#ff8a7a"], swiatlo: ["#e8ae3c", "#3c1a06", "#fff2b8"], ogien: ["#ee6a1e", "#2c0705", "#ffd26a"], lod: ["#46a6e0", "#071a3a", "#dff6ff"],
  mrok: ["#7e3ec4", "#0f051d", "#d8a0ff"], jad: ["#5fae2c", "#091c07", "#ccff7a"], cien: ["#565678", "#07070e", "#b8b8e8"], burza: ["#4470ea", "#0a0b30", "#bfe0ff"], ziemia: ["#a8753e", "#1c0f07", "#ffd8a0"],
  woda: ["#2c92c8", "#041a2e", "#b0f0ff"], wiatr: ["#5cc0ae", "#08262a", "#dcfff4"], duch: ["#35b0a2", "#051d26", "#a8ffe8"], zycie: ["#4cbc60", "#07220e", "#d0ffc0"], kosc: ["#85806c", "#15140f", "#f4ecd0"],
  magia: ["#4862ee", "#0d0932", "#b8c8ff"], roz: ["#e272a8", "#330f29", "#ffd8ec"], noc: ["#33418e", "#05060f", "#c8d4ff"], zmierzch: ["#d86a4a", "#1e0a2c", "#ffd8a8"],
};
const kolko2 = (x, y, r, ry = r) => `M${x - r} ${y}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0Z`;
const promienista = (n, r1, r2, od = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = od + i * Math.PI / n, r = i % 2 ? r2 : r1; return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join("") + "Z";
const kreski = (n, r1, r2, od = 0) => Array.from({ length: n }, (_, i) => { const a = od + i * Math.PI * 2 / n; return `M${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)}L${(Math.cos(a) * r2).toFixed(1)} ${(Math.sin(a) * r2).toFixed(1)}`; }).join("");
const spirala = (obroty, r, od = 0) => { let t = ""; for (let i = 0; i <= 40; i++) { const u = i / 40, a = od + u * obroty * Math.PI * 2; t += `${i ? "L" : "M"}${(Math.cos(a) * r * u).toFixed(1)} ${(Math.sin(a) * r * u).toFixed(1)}`; } return t; };

// Motyw: [kolor domyślny, ...części]. Część: [kolor, ścieżka] albo [kolor, ścieżka, grubość kreski]. "@" to kolor motywu, "+" jaśniejszy, "-" ciemniejszy.
const DREWNO_IKON = "#8a5a34", ZLOTO_IKON = "#f0bc48";
const MOTYWY_IKON = {
  miecz: ["#cfdcec", ["@", "M-6 16L-6 -34L0 -47L6 -34L6 16Z"], ["-", "M0 -44L6 -34L6 16L0 16Z"], [ZLOTO_IKON, "M-18 14Q0 20 18 14V21Q0 27 -18 21Z"], [DREWNO_IKON, "M-3.5 23H3.5V38H-3.5Z"], [ZLOTO_IKON, kolko2(0, 41, 5.5)]],
  sztylet: ["#d4dee8", ["@", "M-5 6L-7 -22L0 -44L7 -22L5 6Z"], ["-", "M0 -42L7 -22L5 6L0 6Z"], ["#4a3a5a", "M-14 5H14L10 12H-10Z"], ["#6a3a4a", "M-4 12H4L3 34H-3Z"], ["#4a3a5a", kolko2(0, 37, 5)]],
  topor: ["#c4ced8", [DREWNO_IKON, "M-3.5 -40H3.5V46H-3.5Z"], ["@", "M3 -34Q22 -46 36 -40Q44 -18 34 4Q20 -6 3 -6Z"], ["@", "M-3 -34Q-22 -46 -36 -40Q-44 -18 -34 4Q-20 -6 -3 -6Z"], ["+", "M36 -40Q44 -18 34 4Q36 -18 36 -40Z"], ["+", "M-36 -40Q-44 -18 -34 4Q-36 -18 -36 -40Z"]],
  mlot: ["#a8b4c4", [DREWNO_IKON, "M-4 -20H4V46H-4Z"], ["@", "M-30 -42H30L34 -34V-16L30 -10H-30L-34 -16V-34Z"], ["-", "M-30 -18H30V-10H-30Z"], [ZLOTO_IKON, "M-7 -42H7V-10H-7Z"]],
  tarcza: ["#5a84c4", ["#d8dee8", "M0 -46Q20 -34 38 -36Q40 16 0 46Q-40 16 -38 -36Q-20 -34 0 -46Z"], ["@", "M0 -36Q16 -28 30 -28Q30 10 0 34Q-30 10 -30 -28Q-16 -28 0 -36Z"], ["-", "M0 -36Q16 -28 30 -28Q30 10 0 34Z"]],
  strzala: ["#d8e2ec", [DREWNO_IKON, "M-2.5 -26H2.5V40H-2.5Z"], ["@", "M0 -48L11 -24L0 -29L-11 -24Z"], ["#e8e0d0", "M-2 24L-11 34V46L0 38L11 46V34L2 24Z"]],
  luk: ["#a86a34", ["#f4ecd8", "M-14 -42L-14 42", 2], ["@", "M-14 -44Q26 -30 26 0Q26 30 -14 44Q14 26 15 0Q14 -26 -14 -44Z"], [ZLOTO_IKON, "M14 -8H28V8H14Z"]],
  wlocznia: ["#d8d2ba", [DREWNO_IKON, "M-3 -14H3V48H-3Z"], ["@", "M0 -48L12 -22L5 -8H-5L-12 -22Z"], ["-", "M0 -48L12 -22L5 -8H0Z"]],
  glewia: ["#c8d4e2", ["#6a2a2a", "M-3 -6H3V48H-3Z"], ["@", "M-6 -4Q-10 -30 12 -48Q20 -26 6 -4Z"], [ZLOTO_IKON, "M-10 -6H12V1H-10Z"]],
  sierp: ["#d8dfe8", ["@", "M-34 20Q-44 -30 6 -40Q36 -42 44 -20Q20 -30 0 -20Q-22 -8 -34 20Z"]],
  ciecie: ["#ffffff", ["@", "M-44 30Q-10 20 14 -8Q30 -26 42 -44Q36 -12 14 12Q-12 36 -44 30Z"]],
  piesc: ["#e8b88a", ["#c8463a", "M-20 22H22V44H-20Z"], ["@", "M-28 -16Q-28 -28 -18 -28Q-12 -36 -4 -31Q4 -38 11 -31Q20 -34 26 -25Q32 -10 28 8Q26 24 16 26H-16Q-30 14 -28 -16Z"], ["-", "M-26 0Q-10 -6 6 2Q12 10 2 14Q-14 16 -26 8Z"], ["#7a4a2a", "M-15 -26V-10M-3 -29V-10M10 -28V-8", 2.5]],
  dlon: ["#f0c49a", ["@", "M-16 44V18L-34 0Q-36 -10 -26 -8L-17 0V-32Q-12 -40 -8 -32V-10L-5 -42Q0 -48 5 -42V-10L9 -36Q15 -42 18 -34V-6L23 -22Q30 -26 31 -18Q32 14 18 28V44Z"]],
  stopa: ["#e8b88a", ["#e8e0d0", "M-40 -34L-14 -44L6 -4L-10 10Z"], ["@", "M-10 10L6 -4L16 4Q30 16 42 14Q48 22 40 28L8 32Q-8 26 -10 10Z"], ["#c8463a", "M-18 -8L-2 -20L4 -8L-12 6Z"]],
  glowaSmoka: ["#4ab05a", ["#e8dcc0", "M-8 -26L-34 -46L-22 -16Z"], ["#e8dcc0", "M8 -30L-4 -50L18 -28Z"], ["@", "M-40 30Q-44 -8 -18 -24Q4 -36 20 -20L44 -6Q48 4 40 8L12 10L36 16Q34 28 16 28Q0 28 -8 22Q-6 38 4 46H-34Z"], ["-", "M-40 30Q-30 10 -8 22Q-6 38 4 46H-34Z"], ["#ffffff", "M18 9L22 18L26 9ZM30 8L33 15L37 7Z"], ["#ffe04a", "M2 -14L16 -10L6 -5Z"], ["#1a1020", kolko2(9, -10, 2)]],
  smok: ["#c0503a", ["-", "M-3 2L-12 -36Q-32 -46 -49 -26Q-40 -24 -39 -11Q-30 -15 -26 -1Q-16 -4 -4 16Z"], ["-", "M3 2L12 -36Q32 -46 49 -26Q40 -24 39 -11Q30 -15 26 -1Q16 -4 4 16Z"], ["@", "M-6 0L-12 -34L-38 -24M-12 -34L-24 -6M6 0L12 -34L38 -24M12 -34L24 -6", 3], ["@", "M0 14Q14 28 0 37Q-12 43 -20 35", 6], ["#f0e4c8", "M-5 -36L-13 -48M5 -36L13 -48", 4], ["@", "M0 -20L-7 -26L-9 -36L0 -42L9 -36L7 -26ZM-5 -26Q-12 -4 -9 10Q-4 24 0 24Q4 24 9 10Q12 -4 5 -26Z"], ["+", "M-3 -16H3L5 -6H-5ZM-5 -3H5L6 6H-6ZM-5 9H5L2 19H-2Z"], ["#ffe04a", kolko2(-4, -33, 1.8) + kolko2(4, -33, 1.8)]],
  wilk: ["#8a96a8", ["@", "M-34 -44L-16 -26H16L34 -44L36 -8L24 14L8 40H-8L-24 14L-36 -8Z"], ["+", "M-30 -4L-10 6L-7 30L-22 12ZM30 -4L10 6L7 30L22 12Z"], ["#1a1020", "M-8 26H8L0 36Z"], ["#ffd84a", "M-24 -10L-8 -4L-18 1ZM24 -10L8 -4L18 1Z"]],
  tygrys: ["#ee8a2a", ["@", kolko2(-26, -28, 12) + kolko2(26, -28, 12)], ["@", "M0 -38Q38 -38 38 -4Q38 34 0 42Q-38 34 -38 -4Q-38 -38 0 -38Z"], ["#fff0d8", kolko2(-10, 20, 12) + kolko2(10, 20, 12)], ["#2a1408", "M0 -36V-20M-10 -35L-7 -22M10 -35L7 -22M-37 -2L-24 2M37 -2L24 2M-35 12L-24 12M35 12L24 12", 4.5], ["#ffe85a", "M-24 -8L-8 -2L-20 3ZM24 -8L8 -2L20 3Z"], ["#4a1a18", "M-7 10H7L0 18Z"], ["#ffffff", "M-10 27L-7 38L-4 28ZM10 27L7 38L4 28Z"]],
  niedzwiedz: ["#8a5a34", ["@", kolko2(-26, -28, 13) + kolko2(26, -28, 13)], ["@", kolko2(0, 2, 39, 38)], ["#d8b088", kolko2(0, 18, 18, 15)], ["#1a1020", kolko2(0, 11, 8, 5) + kolko2(-15, -8, 4) + kolko2(15, -8, 4)], ["#1a1020", "M0 14V24M-8 26Q0 32 8 26", 3]],
  jelen: ["#b07a48", ["#e8d8b8", "M-8 -12Q-30 -16 -34 -46M-20 -22L-44 -26M-27 -32L-14 -44M8 -12Q30 -16 34 -46M20 -22L44 -26M27 -32L14 -44", 6], ["@", "M-26 -8L-10 -10H10L26 -8L14 4L9 38Q0 46 -9 38L-14 4Z"], ["#1a1020", kolko2(-8, 4, 3) + kolko2(8, 4, 3) + kolko2(0, 38, 6, 4)]],
  slon: ["#8e98aa", ["@", "M-14 -26Q-46 -40 -44 -4Q-42 22 -18 16Z"], ["@", "M14 -26Q46 -40 44 -4Q42 22 18 16Z"], ["+", "M-20 -20Q-38 -26 -36 -4Q-34 10 -21 8ZM20 -20Q38 -26 36 -4Q34 10 21 8Z"], ["@", "M-20 -20Q0 -44 20 -20Q24 4 11 14Q8 34 20 36Q18 46 6 46Q-10 40 -11 14Q-24 4 -20 -20Z"], ["#fff6e0", "M-14 14Q-22 30 -30 28Q-20 20 -18 10ZM14 14Q22 30 30 28Q20 20 18 10Z"], ["#1a1020", kolko2(-9, -6, 3) + kolko2(9, -6, 3)]],
  orzel: ["#a8703c", ["@", "M0 -14Q-16 -44 -48 -36Q-42 -20 -44 -8Q-34 -8 -32 2Q-22 0 -10 16ZM0 -14Q16 -44 48 -36Q42 -20 44 -8Q34 -8 32 2Q22 0 10 16Z"], ["@", "M-10 -8Q0 -20 10 -8L9 20L16 40H-16L-9 20Z"], ["#ffffff", "M-9 -12Q-8 -32 6 -30L18 -22L8 -18L8 -8Z"], [ZLOTO_IKON, "M6 -30L20 -21L7 -20Z"], ["#1a1020", kolko2(3, -25, 2)]],
  lapa: ["#e8e0d0", ["@", "M-20 22Q-22 4 0 0Q22 4 20 22Q14 34 0 28Q-14 34 -20 22Z"], ["@", kolko2(-27, -2, 8, 11) + kolko2(-10, -16, 8, 12) + kolko2(10, -16, 8, 12) + kolko2(27, -2, 8, 11)]],
  czaszka: ["#ece4cc", ["@", "M0 -42Q36 -42 36 -8Q36 10 22 16V34H-22V16Q-36 10 -36 -8Q-36 -42 0 -42Z"], ["#1c1218", kolko2(-15, -4, 10, 11) + kolko2(15, -4, 10, 11) + "M0 8L6 18H-6Z"], ["#1c1218", "M-10 24V34M0 24V34M10 24V34", 3]],
  kosc: ["#ece4cc", ["@", "M-5 -28Q-18 -30 -14 -40Q-6 -48 0 -38Q6 -48 14 -40Q18 -30 5 -28V28Q18 30 14 40Q6 48 0 38Q-6 48 -14 40Q-18 30 -5 28Z"]],
  zebra: ["#ece4cc", ["@", "M0 -40V40", 8], ["@", "M0 -28Q-36 -34 -34 -4M0 -28Q36 -34 34 -4M0 -10Q-34 -16 -30 14M0 -10Q34 -16 30 14M0 8Q-26 4 -22 28M0 8Q26 4 22 28", 7]],
  dlonKosci: ["#ece4cc", ["@", "M0 44V14M-3 14L-22 -4L-32 -24M-2 12L-14 -16L-16 -42M1 12L2 -18L4 -46M4 12L18 -14L24 -38M6 18L28 6L38 -10", 8]],
  duch: ["#c8fff0", ["@", "M0 -44Q32 -42 32 -4L34 40L20 28L10 42L0 30L-10 42L-20 28L-34 40L-32 -4Q-32 -42 0 -44Z"], ["#0c2a30", kolko2(-11, -10, 6, 9) + kolko2(11, -10, 6, 9) + kolko2(0, 12, 6, 10)]],
  twarzKrzyk: ["#d8b0f0", ["@", "M0 -44Q34 -42 32 -4Q30 30 12 44H-12Q-30 30 -32 -4Q-34 -42 0 -44Z"], ["#1a0828", "M-24 -14Q-14 -24 -6 -10Q-16 -4 -24 -14ZM24 -14Q14 -24 6 -10Q16 -4 24 -14Z" + kolko2(0, 20, 11, 17)]],
  plomien: ["#ff7a1e", ["@", "M2 -48Q8 -26 24 -14Q40 6 30 28Q20 46 0 46Q-24 46 -32 26Q-38 4 -20 -14Q-18 -4 -10 -2Q-14 -28 2 -48Z"], ["#ffc83a", "M2 -14Q6 0 16 10Q22 26 12 36Q0 44 -12 36Q-22 24 -10 10Q-6 14 -3 12Q-6 -2 2 -14Z"], ["#fff6c8", "M0 14Q10 24 6 34Q0 40 -6 34Q-10 24 0 14Z"]],
  kula: ["#ff8a2a", ["@", kolko2(0, 0, 28)], ["+", kolko2(-5, -5, 17)], ["#ffffff", kolko2(-9, -9, 7)]],
  meteor: ["#8a5a48", ["#ff7a1e", "M4 -4L46 -48L34 -16L48 -22L22 26Z"], ["#ffd24a", "M4 2L38 -36L26 -8L16 20Z"], ["@", "M-8 -14L12 -10L22 8L12 32L-12 38L-34 26L-36 2L-24 -12Z"], ["-", "M12 -10L22 8L12 32L-12 38L2 14Z"], ["#4a2a24", kolko2(-16, 8, 6) + kolko2(-4, 24, 4)]],
  wybuch: ["#ffb02a", ["#e84a1a", promienista(11, 47, 25)], ["@", promienista(9, 36, 19, 0.2)], ["#fff6c8", promienista(8, 22, 12)]],
  sniezynka: ["#e8f8ff", ["@", kreski(6, 0, 44, -Math.PI / 2), 6], ["@", Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3, q = (r, d) => `${(Math.cos(a + d) * r).toFixed(1)} ${(Math.sin(a + d) * r).toFixed(1)}`; return `M${q(36, 0.42)}L${q(24, 0)}L${q(36, -0.42)}`; }).join(""), 5]],
  sopel: ["#a8e4ff", ["@", "M0 -48L14 -14L9 44H-9L-14 -14Z"], ["+", "M0 -48L-14 -14L-9 44H-2L-3 -12Z"], ["-", "M0 -48L14 -14L9 44H5L6 -12Z"]],
  krysztal: ["#6ac8ff", ["@", "M0 -46L28 -18L18 40H-18L-28 -18Z"], ["+", "M0 -46L-28 -18L-8 -14Z"], ["-", "M8 -14L28 -18L18 40L2 40Z"], ["+", "M-8 -14L0 -46L8 -14L2 40H-6Z"]],
  diament: ["#7ae0ff", ["@", "M-26 -28H26L42 -8L0 40L-42 -8Z"], ["+", "M-26 -28L-14 -8H-42ZM-14 -8L0 -28L14 -8Z"], ["-", "M14 -8H42L0 40Z"]],
  gora: ["#8a90a4", ["@", "M-48 40L-18 -20L-6 -4L12 -44L48 40Z"], ["-", "M12 -44L48 40H6L18 6Z"], ["#ffffff", "M12 -44L25 -14L16 -20L10 -10L2 -21ZM-18 -20L-9 -2L-18 -8L-25 -6Z"]],
  skala: ["#a08468", ["@", "M-38 32L-34 -6L-14 -32L16 -30L36 -4L38 30L10 40H-18Z"], ["+", "M-34 -6L-14 -32L16 -30L0 -8Z"], ["-", "M0 -8L16 -30L36 -4L38 30L10 40Z"]],
  pekniecie: ["#ffd070", ["#1a0c06", "M-48 6L-22 -10L-10 8L8 -14L22 8L48 -6L30 24L12 16L0 36L-16 18L-32 26Z"], ["@", "M-36 6L-22 0L-10 16L8 -2L22 14L38 4L26 18L10 10L0 26L-14 12L-28 18Z"]],
  wulkan: ["#7a4a3a", ["#ff6a1e", "M-12 -14L-18 -46L-4 -28L2 -50L8 -28L20 -44L12 -14Z"], ["@", "M-46 42L-14 -18H14L46 42Z"], ["#ff8a2a", "M-14 -18H14L16 -6L9 10L5 -4L0 24L-5 0L-12 8Z"]],
  blyskawica: ["#ffe45a", ["@", "M8 -48L-26 6H-4L-14 48L28 -10H6L22 -48Z"], ["#ffffff", "M8 -40L-14 0H2L-6 30L16 -4H0L14 -40Z"]],
  chmura: ["#b8c4dc", ["@", "M-32 22Q-48 18 -42 2Q-36 -10 -24 -8Q-20 -30 2 -28Q20 -28 24 -10Q46 -10 44 8Q42 22 28 22Z"], ["+", "M-24 -8Q-20 -30 2 -28Q-8 -20 -10 -8Q-18 -4 -24 -8Z"]],
  kropla: ["#4ab8f0", ["@", "M0 -46Q30 -8 30 14Q30 44 0 44Q-30 44 -30 14Q-30 -8 0 -46Z"], ["#ffffff", "M-18 12Q-18 28 -6 32Q-14 20 -12 6Z"]],
  fala: ["#3a9ae0", ["@", "M-48 34Q-46 -34 4 -38Q36 -38 40 -10Q32 -22 18 -18Q2 -12 10 6Q20 24 48 22V40H-48Z"], ["#e8fbff", "M4 -38Q36 -38 40 -10Q32 -22 18 -18Q14 -30 -2 -30Q-24 -26 -34 -4Q-28 -34 4 -38Z"], ["-", "M-48 34Q-20 16 10 26Q30 32 48 28V40H-48Z"]],
  wir: ["#d8f4ff", ["@", spirala(2.2, 44), 8], ["@", spirala(2.2, 44, Math.PI), 5]],
  traba: ["#c8dce8", ["@", "M-44 -34Q0 -48 44 -34Q40 -24 0 -22Q-36 -24 -44 -34Z"], ["-", "M-34 -20Q0 -12 34 -20Q30 -8 4 -6Q-24 -8 -34 -20Z"], ["@", "M-22 -4Q4 4 26 -4Q24 8 6 10Q-14 8 -22 -4Z"], ["-", "M-8 12Q8 18 20 12Q18 24 8 24Q-4 22 -8 12Z"], ["@", "M2 27Q8 30 14 27L4 46Z"]],
  podmuch: ["#e8fff8", ["@", "M-46 -10H14Q30 -12 28 -26Q22 -38 10 -30M-46 6H32Q46 8 44 22Q36 32 26 24M-38 22H6Q18 24 14 36Q6 42 0 36", 7]],
  gwiazda: ["#ffe070", ["@", promienista(5, 46, 19)], ["+", "M0 -46L11 -15L0 0L-11 -15Z"]],
  iskra4: ["#fff4c0", ["@", promienista(4, 46, 10)]],
  slonce: ["#ffcc3a", ["#ff9a2a", promienista(12, 48, 30)], ["@", kolko2(0, 0, 26)], ["+", kolko2(-6, -7, 13)]],
  wschod: ["#ffd24a", ["#ff9a3a", promienista(16, 48, 32)], ["@", kolko2(0, 0, 28)], ["#5a3a6a", "M-50 6Q-20 -4 0 8Q24 18 50 4V50H-50Z"], ["#8a5a7a", "M-50 6Q-20 -4 0 8Q24 18 50 4V12Q24 26 0 16Q-20 4 -50 14Z"]],
  ksiezyc: ["#e8ecff", ["@", "M10 -44Q-34 -38 -34 2Q-32 40 12 44Q40 40 44 16Q20 28 4 10Q-12 -14 10 -44Z"]],
  zacmienie: ["#14060c", ["#ff5a3a", promienista(18, 47, 34)], ["#ffb07a", kolko2(0, 0, 33)], ["@", kolko2(3, 2, 30)]],
  dziura: ["#08030f", ["#b87aff", kolko2(0, 0, 44, 18)], ["#f0d0ff", kolko2(0, 0, 36, 12)], ["@", kolko2(0, -2, 22)], ["#ffd0a0", "M-40 4Q0 24 40 4Q0 16 -40 4Z"]],
  oko: ["#ffffff", ["@", "M-46 0Q0 -42 46 0Q0 42 -46 0Z"], ["#4a9a5a", kolko2(0, 0, 17)], ["#120a18", kolko2(0, 0, 8, 14)], ["#ffffff", kolko2(-5, -7, 4)]],
  serce: ["#e8344a", ["@", "M0 44Q-46 10 -42 -18Q-36 -42 -14 -38Q-4 -36 0 -24Q4 -36 14 -38Q36 -42 42 -18Q46 10 0 44Z"], ["+", "M-32 -20Q-28 -32 -16 -30Q-28 -22 -26 -6Q-34 -10 -32 -20Z"]],
  skrzydla: ["#f4f0e4", ["@", "M-4 24Q-10 -12 -24 -30Q-36 -44 -48 -42Q-48 -26 -42 -20L-46 -8L-36 -4L-38 8L-26 10L-26 20Z"], ["@", "M4 24Q10 -12 24 -30Q36 -44 48 -42Q48 -26 42 -20L46 -8L36 -4L38 8L26 10L26 20Z"], ["-", "M-8 10Q-20 -8 -42 -20M-10 16Q-22 2 -36 -4M8 10Q20 -8 42 -20M10 16Q22 2 36 -4", 2.5]],
  postac: ["#2a2438", ["@", kolko2(0, -32, 11)], ["@", "M-12 -18Q0 -24 12 -18L30 8L22 14L12 2L10 20L16 46H4L0 24L-4 46H-16L-10 20L-12 2L-22 14L-30 8Z"]],
  kaptur: ["#34304a", ["@", "M0 -46Q34 -34 34 6L44 46H-44L-34 6Q-34 -34 0 -46Z"], ["#07050c", "M0 -28Q22 -20 20 8Q14 26 0 28Q-14 26 -20 8Q-22 -20 0 -28Z"], ["#ff4a5a", "M-14 0L-3 5L-12 8ZM14 0L3 5L12 8Z"]],
  skok: ["#2a2438", ["@", kolko2(14, -32, 10)], ["@", "M6 -22L20 -16L42 -22L44 -14L20 -4L12 6L26 18L18 42L9 40L12 22L-8 10L-34 28L-40 20L-10 -4L-4 -12L-26 -18L-24 -26Z"]],
  medytacja: ["#f0d0a0", [ "#d8743a", "M-44 38Q-34 14 -14 20Q-18 -4 -12 -14H12Q18 -4 14 20Q34 14 44 38Q0 50 -44 38Z"], ["@", kolko2(0, -30, 13)], ["@", "M-14 -10L-34 22L-26 26L-10 4ZM14 -10L34 22L26 26L10 4Z"]],
  golem: ["#8a94a8", ["@", "M-14 -46H14V-24H-14Z"], ["@", "M-26 -22H26L20 14H-20Z"], ["@", "M-46 -20H-29L-28 16H-44ZM46 -20H29L28 16H44Z"], ["@", "M-20 17H-4V46H-22ZM20 17H4V46H22Z"], ["#6ae8ff", "M-10 -38H-3V-32H-10ZM10 -38H3V-32H10ZM0 -16L8 -4L0 8L-8 -4Z"]],
  totem: ["#a8683a", ["#d84a3a", "M-20 -20L-46 -34L-40 -8L-20 -4ZM20 -20L46 -34L40 -8L20 -4Z"], ["@", "M-20 -46H20V46H-20Z"], ["#e8c070", "M-14 -36H-4V-26H-14ZM14 -36H4V-26H14ZM-12 -14H12V-8H-12ZM-14 10H-4V18H-14ZM14 10H4V18H14Z"], ["#3a1a10", "M-20 -2H20M-14 32L-6 26L0 32L6 26L14 32", 4]],
  trumna: ["#6a4430", ["@", "M-14 -46H14L30 -20L16 46H-16L-30 -20Z"], ["-", "M-9 -38H9L22 -18L11 38H-11L-22 -18Z"], ["#e8d8a8", "M-3 -26H3V-14H12V-8H3V14H-3V-8H-12V-14H-3Z"]],
  nagrobek: ["#9aa0a8", ["@", "M-28 44V-14Q-28 -44 0 -44Q28 -44 28 -14V44Z"], ["-", "M-14 -12H14M0 -26V14", 6], ["#5a7a3a", "M-42 46Q-34 32 -24 40Q-10 32 0 42Q14 32 24 40Q34 32 42 46Z"]],
  waga: ["#f0bc48", ["@", "M-3 -40H3V36H-3ZM-20 36H20V44H-20Z"], ["@", "M-38 -28H38", 6], ["#f8e4b0", "M-36 -26L-46 4M-36 -26L-26 4M36 -26L46 4M36 -26L26 4", 2.5], ["@", "M-48 4H-24Q-28 18 -36 18Q-44 18 -48 4ZM48 4H24Q28 18 36 18Q44 18 48 4Z"]],
  siec: ["#e8e4d8", ["@", kreski(8, 0, 46), 3.5], ["@", promienista(4, 16, 16, 0) + promienista(4, 30, 30, 0) + promienista(4, 43, 43, 0), 3.5]],
  sidla: ["#a8b0bc", ["@", "M-44 14Q0 -30 44 14L38 26Q0 -10 -38 26Z"], ["@", "M-38 2L-36 -22L-24 -10L-18 -36L-7 -20L0 -44L7 -20L18 -36L24 -10L36 -22L38 2Q0 -26 -38 2Z"], ["#7a5a3a", "M-44 22H44V32H-44Z"], [ZLOTO_IKON, kolko2(0, 22, 9)]],
  fiolka: ["#7ae03a", ["#cfe8f0", "M-9 -44H9V-16L30 28Q32 44 18 44H-18Q-32 44 -30 28L-9 -16Z"], ["@", "M-17 6H17L27 28Q28 40 17 40H-17Q-28 40 -27 28Z"], ["+", kolko2(-8, 22, 5) + kolko2(9, 30, 4) + kolko2(6, 14, 3)], ["#8a5a34", "M-11 -48H11V-38H-11Z"]],
  mucha: ["#3a4a2a", ["#d8f0e0", "M-4 -10Q-36 -36 -46 -10Q-44 12 -6 6ZM4 -10Q36 -36 46 -10Q44 12 6 6Z"], ["@", kolko2(0, 14, 13, 24)], ["#c83a2a", kolko2(-8, -20, 8) + kolko2(8, -20, 8)], ["-", "M-12 8H12M-12 20H12", 4]],
  grzyb: ["#b85a8a", ["#e8dcc8", "M-10 0H10L14 42H-14Z"], ["@", "M-42 6Q-38 -38 0 -40Q38 -38 42 6Q0 18 -42 6Z"], ["#d8ff9a", kolko2(-18, -12, 7) + kolko2(8, -22, 8) + kolko2(24, -4, 5)]],
  roza: ["#e02a4a", ["#4a8a3a", "M-3 14H3V48H-3ZM3 34Q22 20 28 30Q18 42 3 40Z"], ["@", kolko2(0, -12, 30, 28)], ["-", "M-26 -8Q-14 16 14 10Q-6 -2 -26 -8ZM26 -16Q20 8 0 6Q14 -8 26 -16Z"], ["+", "M-16 -26Q0 -38 16 -24Q8 -8 -4 -10Q-16 -14 -16 -26Z"], ["-", spirala(1.3, 9).replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${(y - 20).toFixed(1)}`), 3]],
  lotos: ["#f4a0c8", ["-", "M0 26Q-46 22 -48 -8Q-24 -8 0 26ZM0 26Q46 22 48 -8Q24 -8 0 26Z"], ["@", "M0 28Q-36 8 -28 -26Q-6 -12 0 28ZM0 28Q36 8 28 -26Q6 -12 0 28Z"], ["+", "M0 30Q-18 -6 0 -42Q18 -6 0 30Z"], ["#4a9a5a", "M-40 34Q0 20 40 34Q0 46 -40 34Z"]],
  yinyang: ["#f8f4ea", ["@", kolko2(0, 0, 42)], ["#1c1824", "M0 -42A42 42 0 0 1 0 42A21 21 0 0 1 0 0A21 21 0 0 0 0 -42Z"], ["#1c1824", kolko2(0, -21, 6)], ["@", kolko2(0, 21, 6)]],
  korona: ["#f0bc48", ["@", "M-40 30L-46 -26L-22 -4L0 -42L22 -4L46 -26L40 30Z"], ["-", "M-40 30L-42 16H42L40 30Z"], ["#e0344a", kolko2(0, 6, 7)], ["#4ac8ff", kolko2(-24, 10, 5) + kolko2(24, 10, 5)]],
  beben: ["#c0563a", ["@", "M-36 -20V24Q0 46 36 24V-20Z"], ["#f0c870", "M-36 -16L-18 34L0 -8L18 34L36 -16", 4], ["#f4e6c8", kolko2(0, -22, 37, 14)]],
  rog: ["#e8d2a0", ["@", "M-44 -20Q-8 -34 20 -34L44 -46V6L20 -6Q-4 -2 -16 18Q-20 30 -30 24Q-32 -4 -44 -8Z"], [ZLOTO_IKON, "M12 -36L22 -36V-3L12 -6ZM-46 -22H-38V-6H-46Z"]],
  dzwiek: ["#fff0c0", ["@", "M-16 -22Q4 0 -16 22M0 -34Q30 0 0 34M16 -46Q56 0 16 46", 7]],
  lancuch: ["#c4ccd8", ["@", kolko2(-24, -24, 15, 11), 7], ["@", kolko2(0, 0, 11, 15), 7], ["@", kolko2(24, 24, 15, 11), 7]],
  drzewo: ["#ffe45a", ["@", "M0 48V8L-14 -6L-34 -10M-14 -6L-18 -34M0 8L14 -12L36 -18M14 -12L12 -44M-18 -20L-32 -32M24 -15L30 -36", 6]],
  runa: ["#8ae0ff", ["@", promienista(4, 46, 46, -Math.PI / 2), 5], ["@", "M0 -26V28M0 -18L16 -4L0 8M0 8L-14 22", 6]],
  choragiew: ["#2a2430", [DREWNO_IKON, "M-32 -46H-26V48H-32Z"], ["@", "M-26 -42Q0 -52 20 -40Q32 -34 44 -40V8Q30 16 16 8Q-2 -2 -26 8Z"], ["#d8f07a", kolko2(8, -20, 10, 9) + "M2 -14H14V-6H2Z"]],
  tecza: ["#ff5a5a", ["@", "M-42 30A42 42 0 0 1 42 30", 9], ["#ffd24a", "M-33 30A33 33 0 0 1 33 30", 8], ["#5ad87a", "M-24 30A24 24 0 0 1 24 30", 8], ["#5aa8ff", "M-15 30A15 15 0 0 1 15 30", 8]],
  fontanna: ["#c8ccd8", ["#8ae4ff", "M-3 14Q-4 -30 -26 -28Q-40 -22 -38 4M3 14Q4 -30 26 -28Q40 -22 38 4M0 14V-42", 6], ["@", "M-44 8H44Q38 26 12 28L16 44H-16L-12 28Q-38 26 -44 8Z"]],
  swiatynia: ["#ece6d8", ["@", "M0 -46L46 -18H-46Z"], ["@", "M-40 -16H40V-9H-40Z"], ["@", "M-34 -7H-22V30H-34ZM-8 -7H8V30H-8ZM34 -7H22V30H34Z"], ["-", "M-44 32H44V42H-44Z"]],
  globus: ["#3a8ad0", ["@", kolko2(0, 0, 42)], ["#5ab85a", "M-34 -18Q-14 -40 4 -32Q6 -16 -8 -12Q-10 2 -22 4Q-34 -4 -34 -18ZM8 -4Q28 -12 36 4Q30 28 14 32Q4 16 8 -4Z"], ["#ffb04a", "M-4 -44L6 -18L-8 2L8 20L-2 44", 6]],
  strzykawka: ["#d82a3a", ["@", "M0 -20Q20 4 20 18Q20 38 0 38Q-20 38 -20 18Q-20 4 0 -20Z"], ["#ffffff", "M-10 16H10M0 6V26", 6], ["#ffc0b0", "M-36 -8Q-34 -38 -4 -40M-12 -48L-2 -40L-10 -30M36 8Q36 -20 20 -32M30 -38L20 -32L24 -20", 5]],
  nietoperz: ["#2a1830", ["@", "M-6 -10L-9 -24L0 -15L9 -24L6 -10Q24 -32 48 -20Q39 -9 43 9Q32 0 27 14Q17 4 11 20L0 34L-11 20Q-17 4 -27 14Q-32 0 -43 9Q-39 -9 -48 -20Q-24 -32 -6 -10Z"], ["#ff4a5a", kolko2(-4, -7, 2.4) + kolko2(4, -7, 2.4)]],
  kielich: ["#f0bc48", ["#c81428", "M-24 -26H24Q22 -8 0 -2Q-22 -8 -24 -26Z"], ["@", "M-30 -40H-24Q-22 -10 0 -6Q22 -10 24 -40H30Q30 -2 6 4V28L24 38V44H-24V38L-6 28V4Q-30 -2 -30 -40Z"]],
  kly: ["#f8f0e8", ["#8a1020", "M-44 -14Q-20 -34 0 -22Q20 -34 44 -14Q30 26 0 28Q-30 26 -44 -14Z"], ["#1c0408", "M-34 -10Q0 -20 34 -10Q24 16 0 18Q-24 16 -34 -10Z"], ["@", "M-26 -13L-10 -16L-16 16ZM26 -13L10 -16L16 16ZM-8 -16H8V-7H-8Z"]],
  masce: ["#f0e4d0", ["@", "M-40 -34Q0 -20 40 -34Q44 20 0 44Q-44 20 -40 -34Z"], ["#1a1020", "M-28 -12Q-16 -22 -6 -8Q-18 -2 -28 -12ZM28 -12Q16 -22 6 -8Q18 -2 28 -12ZM-20 10Q0 36 20 10Q0 20 -20 10Z"]],
  arena: ["#d8b888", ["@", kolko2(0, 6, 46, 30)], ["-", kolko2(0, 2, 34, 18)], ["#f4e0b0", kolko2(0, 4, 26, 12)], ["#4a2a18", "M-38 20V28M-24 28V35M-8 31V38M8 31V38M24 28V35M38 20V28", 6]],
  karta: ["#f4ecd8", ["@", "M-26 -44H26V44H-26Z"], ["#a81a2a", "M-19 -37H19V37H-19Z", 3], ["#1c1218", "M0 -24Q16 -24 16 -6Q16 4 9 7V18H-9V7Q-16 4 -16 -6Q-16 -24 0 -24Z"], ["#f4ecd8", kolko2(-6, -5, 4) + kolko2(6, -5, 4)]],
  pistacel: ["#fff0b0", ["@", kolko2(0, 0, 34), 6], ["@", kolko2(0, 0, 18), 5], ["@", "M0 -48V-24M0 48V24M-48 0H-24M48 0H24", 6]],
  mur: ["#b07a5a", ["@", "M-42 -30H-16V-12H-42ZM-13 -30H13V-12H-13ZM16 -30H42V-12H16ZM-42 12H-16V30H-42ZM-13 12H13V30H-13ZM16 12H42V30H16Z"], ["-", "M-42 -9H-28V9H-42ZM-25 -9H-2V9H-25ZM1 -9H25V9H1ZM28 -9H42V9H28Z"]],
  luska: ["#4aa06a", ["@", "M0 40Q-24 24 -24 -6H24Q24 24 0 40Z"], ["-", "M0 40Q24 24 24 -6H0Z"], ["+", "M-18 -2H-4V20Q-16 14 -18 -2Z"]],
  lisc: ["#6ac85a", ["@", "M-34 36Q-44 -30 36 -42Q40 34 -26 28Z"], ["-", "M-38 42L18 -22M-10 10V-18M-10 10H16", 4]],
  krzyz: ["#fff4c8", ["@", "M-9 -42H9V-18H32V0H9V42H-9V0H-32V-18H-9Z"]],
  plus: ["#e8ffd8", ["@", "M-11 -38H11V-11H38V11H11V38H-11V11H-38V-11H-11Z"]],
  slady: ["#ffd8a0", ["@", "M0 -36Q24 -30 26 0Q26 30 0 36Q-26 30 -26 0Q-24 -30 0 -36Z", 6]],
  moneta: ["#f0bc48", ["@", kolko2(0, 0, 38)], ["-", kolko2(0, 0, 28), 4], ["+", "M-6 -18H6V18H-6Z"]],
  pazury: ["#e8f0c8", ["@", "M-36 -40Q-14 -14 -30 42Q-46 0 -36 -40Z"], ["@", "M-10 -46Q12 -16 -4 46Q-20 2 -10 -46Z"], ["@", "M18 -42Q42 -10 26 40Q10 0 18 -42Z"]],
  posag: ["#9aa29c", ["-", "M-30 34H30V46H-30Z"], ["@", "M-16 34L-20 -2Q-22 -14 -10 -16H10Q22 -14 20 -2L16 34Z"], ["@", kolko2(0, -29, 13)], ["#2a2e2c", kolko2(-5, -30, 2.4) + kolko2(5, -30, 2.4)], ["#2a2e2c", "M4 -16L-3 -4L6 6L-2 18", 2.5]],
  klucz: ["#f0bc48", ["@", kolko2(0, -26, 14), 9], ["@", "M-4 -12H4V44H-4ZM4 24H18V32H4ZM4 36H14V44H4Z"]],
  zamek: ["#b8c0cc", ["@", "M-18 -4V-20Q-18 -40 0 -40Q18 -40 18 -20V-4", 8], [ZLOTO_IKON, "M-30 -6H30V38H-30Z"], ["#2a1a10", kolko2(0, 12, 6) + "M-3 14H3V28H-3Z"]],
};
// Znaczek w rogu medalionu mówi, co daje umiejętność.
const ZNACZKI_PREMII = {
  obrazenia: "miecz", krytyk: "pistacel", mnoznikKrytyka: "wybuch", zycieProc: "serce", pancerz: "tarcza", energia: "blyskawica", leczenieProc: "plus", zastraszenie: "czaszka", wampiryzm: "kropla:#d82a3a", unik: "podmuch", zdobycz: "moneta", rzemioslo: "mlot", mnoznikCiosu: "piesc", arcydzielo: "gwiazda", kolce: "sopel:#9ab86a",
  silaBestii: "lapa", kontra: "ciecie", mocTrucizny: "fiolka", celnosc: "oko", zatrucie: "kropla:#7ae03a", zwiad: "ksiezyc", tansze: "moneta:#c8d0dc", oslabienie: "grzyb", rozbrajanie: "klucz", cichyKrok: "slady", zMagii: "iskra4", drugaSzansa: "skrzydla", slugaAtak: "kosc", zSily: "topor", slugaZycie: "kosc:#f08a8a", uderzenia: "sztylet", slugaPancerz: "tarcza:#d8cfae", slugaOslona: "tarcza:#d8cfae", odnowienie: "wir", odepchniecie: "fala",
  polowe: "mlot", kunszt: "mlot", kunsztBroni: "miecz", kunsztZbroi: "tarcza", kunsztBizuterii: "diament", arcBroni: "gwiazda", arcZbroi: "gwiazda", arcBizuterii: "gwiazda", hartowanie: "plomien", mocRun: "runa", darmowaRuna: "runa", drugaRuna: "runa", runaWKuciu: "runa", mocEliksiru: "fiolka", czasEliksiru: "fiolka", drugiEliksir: "fiolka", trzeciEliksir: "fiolka", rangaWyrobu: "korona",
};
const TLA_DROG = { // barwa każdej drogi
  wojownik: ["krew", "stal", "swiatlo", "zmierzch"], zabojca: ["krew", "cien", "jad", "swiatlo"], mag: ["ogien", "lod", "mrok", "magia"], nekromanta: ["kosc", "duch", "jad", "krew"], lowca: ["stal", "ogien", "zycie", "wiatr"],
  paladyn: ["swiatlo", "stal", "zycie", "burza"], mnich: ["zmierzch", "wiatr", "roz", "magia"], szaman: ["burza", "ziemia", "woda", "duch"], smoczy: ["ogien", "zycie", "stal", "mrok"], wampir: ["krew", "zmierzch", "noc", "mrok"], odmieniec: ["jad", "ziemia", "krew", "cien"],
};
const TLA_WSPOLNE = ["ziemia", "krew", "zycie", "noc"]; // rzemiosło, przetrwanie, wędrówka, sztuka walki

const IKONY_CIOSOW = {
  wampir: {
    klasowy: "krew krople kropla:-10,4,.9,-24,#ff4a5a kropla:22,-14,.5,-24,#ff8a96", "wampir-0-1": "krew smugi strzala:0,0,1,0,#e8283c kropla:26,26,.35", "wampir-0-3": "krew pekniecia serce:0,0,1,0,#c81428 pekniecie:0,4,.7", "wampir-0-5": "mrok promienie wlocznia:0,0,1.05,0,#ff3a4e kropla:-24,24,.4,0,#c81428", "wampir-0-7": "krew chmury chmura:0,-24,.95,0,#4a0a18 deszcz5/kropla:0,10,.32,0,#ff3a4e", "szczyt-0-3": "krew wir fala:0,8,1.05,0,#d81c34 kropla:0,-26,.5,0,#ff8a96",
    "wampir-1-1": "zmierzch luki kly:0,0,1.05", "wampir-1-3": "swiatlo promienie kielich:0,0,1,0,#e8e0f0", "wampir-1-5": "zmierzch gwiazdki kielich:-18,2,.72,-14 kielich:18,2,.72,14", "wampir-1-7": "roz promienie serce:0,2,1,0,#a81028 kly:0,4,.62", "szczyt-1-3": "krew wir krag6/kielich:0,0,.36,0 serce:0,0,.5,0,#ff5a6a",
    "wampir-2-1": "noc krople fala:0,20,.8,0,#a81028 dziura:0,-10,.7", "wampir-2-3": "cien smugi skrzydla:0,0,1.05,0,#3a2440", "wampir-2-5": "noc luki nietoperz:0,8,.8,0,#120a18 nietoperz:-24,-24,.4,-14,#120a18 nietoperz:26,-22,.36,12,#120a18", "wampir-2-7": "zmierzch gwiazdki masce:0,0,1,0,#e8e0f0", "szczyt-2-3": "noc promienie ksiezyc:0,-6,1.05,0,#ffe8d0 nietoperz:0,6,.85,0,#1a0c1c",
    "wampir-3-1": "krew promienie oko:0,-6,.9,0,#ffd8d8 kropla:0,28,.45,0,#ff3a4e", "wampir-3-3": "mrok gwiazdki rog:-8,8,.8,0,#f0bc48 nietoperz:20,-20,.5,10,#1a0c1c", "wampir-3-5": "mrok promienie korona:0,-10,.95 pekniecie:0,34,.7", "wampir-3-7": "mrok krople karta:0,0,1 kropla:0,-4,.45,0,#d81c34", "szczyt-3-3": "krew promienie zacmienie:0,0,1.05,0,#ff3a4e",
  },
  odmieniec: {
    klasowy: "jad smugi pazury:0,0,1.05,18", "odmieniec-0-1": "krew krople pazury:0,0,1,18,#a8f04a kropla:30,28,.35,0,#7ae03a", "odmieniec-0-3": "jad krople wybuch:6,-4,.8,0,#7ae03a kropla:-26,26,.4,40,#c8ff7a", "odmieniec-0-5": "jad chmury chmura:0,-20,.9,0,#8ac83a chmura:-8,16,.8,0,#5a8a2a czaszka:8,2,.5", "odmieniec-0-7": "mrok krople kropla:0,0,1,0,#1c2a16 krag6/kropla:0,0,.24,0,#8ae03a", "szczyt-0-3": "jad wir wir:0,0,1.05,0,#d8ff8a czaszka:0,0,.62",
    "odmieniec-1-1": "ziemia promienie oko:0,0,1,0,#d8d8c8", "odmieniec-1-3": "ziemia pekniecia tarcza:0,0,1,0,#8a908c", "odmieniec-1-5": "ziemia pekniecia sopel:-24,8,.7,-14,#a89880 sopel:0,-2,.95,0,#c0b098 sopel:24,8,.7,14,#a89880", "odmieniec-1-7": "krew pekniecia posag:0,0,1.02", "szczyt-1-3": "kosc promienie posag:-22,8,.62 posag:22,8,.62 oko:0,-26,.62,0,#e8ffc0",
    "odmieniec-2-1": "krew smugi wilk:0,0,.98,0,#6a7a5a", "odmieniec-2-3": "zmierzch luki lapa:-14,4,.8 dzwiek:26,-8,.62,0,#ffd8a0", "odmieniec-2-5": "krew krople serce:0,4,.9 pazury:0,0,.8,18,#ffe0d0", "odmieniec-2-7": "noc promienie ksiezyc:0,-6,1.02,0,#ffd8a8 pazury:4,8,.75,18,#ff6a4a", "szczyt-2-3": "krew promienie niedzwiedz:0,0,1.02,0,#6a7a4a pazury:26,24,.45,18",
    "odmieniec-3-1": "cien chmury kaptur:0,0,1,0,#3a4234", "odmieniec-3-3": "mrok luki twarzKrzyk:0,0,1,0,#a8c08a", "odmieniec-3-5": "mrok promienie serce:0,2,1,0,#5a8a4a plus:0,0,.42", "odmieniec-3-7": "noc gwiazdki swiatynia:0,8,.8,0,#2a2c44 dziura:0,-20,.6", "szczyt-3-3": "krew luki masce:0,0,1.05,0,#8f9c78",
  },
  wojownik: {
    klasowy: "stal promienie mlot:4,-2,.95,35 wybuch:-22,24,.5", wir: "stal wir krag4/miecz:0,0,.62,0", skok: "zmierzch promienie orzel:0,-12,.95 pekniecie:0,36,.8", szal: "krew promienie krag4/topor:0,0,.5,0 czaszka:0,0,.5,0,#ff9a8a", "szczyt-0-3": "ogien pekniecia topor:6,-8,1.05,-25 pekniecie:0,36,.95",
    tarczownik: "stal gwiazdki tarcza:-6,2,.9,-12 gwiazda:28,-24,.45 gwiazda:32,8,.28", zaslona: "stal promienie tarcza:-22,4,.62 tarcza:22,4,.62 tarcza:0,0,.85,0,#c84a3a", trzesienie: "ziemia pekniecia pekniecie:0,22,1.05 stopa:0,-14,.8,30", "szczyt-1-3": "stal promienie swiatynia:0,-6,.9 tarcza:0,16,.6,0,#d8a83a",
    swiatlo: "swiatlo promienie slonce:0,0,.62 plus:0,0,.42", osad: "swiatlo gwiazdki waga:0,2,.95", gniew: "burza chmury chmura:0,-24,.95,0,#ffe8b0 blyskawica:-14,18,.6 miecz:16,14,.6,180", "szczyt-2-3": "swiatlo promienie skrzydla:0,-4,1.05 miecz:0,6,.8,180",
    okrzyk: "zmierzch promienie rog:-10,4,.85 dzwiek:32,-10,.5", siec: "ziemia gwiazdki siec:0,0,.95", final: "zmierzch promienie krag5/sztylet:0,0,.5,0 gwiazda:0,0,.55", "szczyt-3-3": "krew promienie arena:0,16,.95 korona:0,-20,.6",
  },
  zabojca: {
    klasowy: "stal gwiazdki ciecie:-6,-6,.95,0,#dce8ff ciecie:8,8,.95,0,#8aa8e8", egzekucja: "krew promienie sierp:0,-12,1 czaszka:2,14,.6", plecy: "krew krople postac:4,4,.95,0,#1a1018 sztylet:-22,-6,.7,115", znak: "mrok gwiazdki karta:0,0,.95,-8", "szczyt-0-3": "krew promienie trumna:0,0,.95 sztylet:0,-4,.7,180",
    dym: "cien chmury chmura:0,16,1,0,#8a8aa0 chmura:-12,-12,.7,0,#b8b8cc sztylet:20,-16,.55,40", krokCienia: "cien smugi skok:14,0,.85,0,#0c0a16 skok:-16,0,.75,0,#6a6a9a", taniecCieni: "noc gwiazdki ksiezyc:0,-6,1.05 skok:6,12,.65,0,#120c20", "szczyt-1-3": "cien promienie wachlarz5/postac:0,0,.5,0,#0c0a16 kaptur:0,14,.72",
    chmura: "jad krople chmura:0,-4,1.05,0,#8ad84a czaszka:0,4,.42,0,#e8ffc8", kwas: "jad krople fiolka:0,-2,.95,20", plaga: "jad chmury mucha:0,0,.85 mucha:-32,-30,.32,-20 mucha:32,-28,.32,20", "szczyt-2-3": "jad promienie choragiew:2,0,.98 kropla:24,28,.3,0,#8aff4a",
    piasek: "ziemia smugi dlon:-8,8,.85,20 krag6/kula:0,-22,.1,0,#ffe0a0", grad: "stal smugi deszcz5/sztylet:0,0,.55,0", wielkiSkok: "noc gwiazdki diament:0,8,.75 dlon:0,-24,.55,180,#4a3a5a", "szczyt-3-3": "krew promienie pistacel:0,0,.95,0,#ffb0a0 deszcz3/sztylet:0,0,.62,0",
  },
  mag: {
    klasowy: "lod snieg fala:0,4,.95,0,#7ad0ff sniezynka:20,-26,.36", kula: "ogien promienie plomien:14,-12,1,45 kula:-10,12,.8", deszcz: "ogien smugi deszcz4/meteor:0,0,.45,0", meteor: "ogien promienie meteor:0,-2,1.05", "szczyt-0-3": "noc gwiazdki wybuch:0,0,1.05,0,#ffd84a iskra4:0,0,.75,0,#ffffff",
    zamrozenie: "lod snieg krysztal:0,2,.95 postac:0,6,.5,0,#0e3a6a", kolceLodu: "lod snieg sopel:-26,16,.65,-22 sopel:26,16,.65,22 sopel:0,2,.98", epoka: "lod snieg gora:0,6,1,0,#6ab0e8 sniezynka:-22,-26,.36", "szczyt-1-3": "lod promienie sniezynka:0,0,1.05",
    rytual: "mrok gwiazdki runa:0,0,1,0,#c87aff plomien:0,2,.42,0,#b04aff", dusze: "mrok smugi duch:12,-10,.72 dlon:-18,22,.62,40,#4a2a6a", czarnaDziura: "noc gwiazdki dziura:0,0,1.05,-20", "szczyt-2-3": "mrok promienie zacmienie:0,0,1.02,0,#05020c",
    bariera: "magia promienie krysztal:0,0,.95,0,#5a7aff runa:0,0,.42,0,#ffffff", grom: "magia luki runa:0,0,1.02,0,#7a9aff blyskawica:0,0,.8", zywiolak: "magia gwiazdki golem:0,2,.88,0,#5a7ad8 plomien:-32,-32,.3 sniezynka:32,-32,.26", "szczyt-3-3": "magia pekniecia golem:0,6,1.1,0,#7a6ad0 krag6/runa:0,0,.2,0,#8affff",
  },
  nekromanta: {
    klasowy: "duch promienie nagrobek:0,16,.8 dlonKosci:0,-16,.75", eksplozja: "kosc promienie wybuch:0,0,.98,0,#e8d88a krag5/kosc:0,0,.36,0", wlocznia: "kosc smugi wlocznia:0,0,1.05,45 kosc:-26,-22,.3,20", armia: "duch chmury czaszka:-29,-24,.38 czaszka:29,-24,.38 czaszka:0,-28,.38 dlonKosci:-26,26,.42 dlonKosci:26,26,.42 czaszka:0,14,.68", "szczyt-0-3": "kosc promienie smok:0,0,1.05,0,#ece4cc",
    krzyk: "mrok promienie twarzKrzyk:-8,0,.9 dzwiek:34,4,.5,0,#e0b0ff", tarczaDusz: "duch gwiazdki tarcza:0,0,.98,0,#2a8a8a duch:0,-2,.45", potop: "duch smugi fala:0,10,1,0,#4ad8c0 duch:14,-22,.38 duch:-24,-20,.3", "szczyt-1-3": "duch promienie krag6/duch:0,0,.33,0 czaszka:0,0,.5,0,#c8fff0",
    mor: "jad chmury chmura:0,-14,.95,0,#6a8a3a chmura:-6,16,.85,0,#8ab84a mucha:22,22,.3", gnicie: "jad krople grzyb:0,0,.98", wielkiMor: "cien chmury choragiew:0,0,1.02,0,#4a6a1a", "szczyt-2-3": "jad promienie czaszka:0,-4,.95,0,#c8f07a krople3/kropla:0,30,.2,0,#8aff4a",
    krwawaOfiara: "krew krople dlon:0,14,.85,0,#e8c0a8 sztylet:2,-14,.7,90 kropla:2,32,.25,0,#d8142a", transfuzja: "krew promienie strzykawka:0,2,1", zacmienie: "krew promienie zacmienie:0,0,1.02", "szczyt-3-3": "krew krople roza:0,2,1.02",
  },
  lowca: {
    klasowy: "stal smugi strzala:0,0,1.1,45", "lowca-0-2": "zmierzch promienie luk:-8,0,.95,0 strzala:4,0,.8,90", "lowca-0-5": "krew promienie serce:0,2,.9 strzala:0,0,.95,60", "lowca-0-7": "swiatlo promienie strzala:0,0,1.1,45,#fff2a0 gwiazda:26,-26,.45", "szczyt-0-3": "noc gwiazdki strzala:-6,6,.95,45,#a8c8ff iskra4:22,-22,.75",
    "lowca-1-1": "stal chmury deszcz4/strzala:0,0,.55,0", "lowca-1-3": "zycie promienie wachlarz5/strzala:0,0,.8,0", "lowca-1-5": "ogien promienie plomien:12,-16,.7,20 strzala:-4,6,1,35,#ffd24a", "lowca-1-7": "cien smugi deszcz7/strzala:0,0,.5,0,#e8d8c0 chmura:0,-34,.75,0,#2a2a3a", "szczyt-1-3": "ogien smugi deszcz4/strzala:0,0,.55,0,#ffcf4a plomien:0,32,.62",
    "lowca-2-1": "zycie gwiazdki sidla:0,6,1", "lowca-2-5": "jad chmury chmura:0,10,1,0,#7ac84a lisc:0,-18,.5", "lowca-2-7": "zycie promienie siec:0,0,1,0,#d8f0a0 sidla:0,8,.6", "szczyt-2-3": "jad pekniecia lapa:0,-8,.9,0,#e8ffc0 czaszka:0,24,.36",
    "lowca-3-1": "wiatr smugi skok:4,0,.95,0,#0e2a2c", "lowca-3-3": "wiatr smugi podmuch:0,0,1", "lowca-3-5": "noc gwiazdki ksiezyc:22,-22,.5 wilk:-4,8,.88", "lowca-3-7": "wiatr promienie orzel:0,-2,1.05,0,#d8fff0", "szczyt-3-3": "wiatr chmury wir:0,0,1.05 oko:0,0,.48",
  },
  paladyn: {
    klasowy: "swiatlo promienie mlot:-2,4,.92,-35,#f0d070 waga:26,-24,.36", "paladyn-0-1": "swiatlo gwiazdki iskra4:0,0,1.05 iskra4:0,0,.6,45", "paladyn-0-3": "swiatlo promienie krag8/iskra4:0,0,.3,0 krzyz:0,0,.55", "paladyn-0-5": "zmierzch smugi miecz:6,-6,1,45,#ffe89a", "paladyn-0-7": "swiatlo chmury miecz:0,8,.95,180 chmura:0,-32,.75,0,#fff4d8", "szczyt-0-3": "swiatlo promienie skrzydla:0,-10,1.05 waga:0,18,.6",
    "paladyn-1-1": "stal luki tarcza:-6,0,.95,15,#e0a83a wybuch:28,-22,.42", "paladyn-1-3": "swiatlo gwiazdki tarcza:0,0,.98,0,#f0e0b0 krzyz:0,-6,.45,0,#c83a3a", "paladyn-1-5": "stal promienie swiatynia:0,0,1.02", "paladyn-1-7": "burza promienie tarcza:0,4,.85,0,#4a6ad8 gwiazda:0,-2,.5", "szczyt-1-3": "stal gwiazdki gora:0,12,.95 krzyz:12,-28,.36",
    "paladyn-2-1": "roz promienie dlon:0,12,.8 serce:0,-18,.5,0,#ff7aa8", "paladyn-2-5": "woda gwiazdki fontanna:0,2,1", "paladyn-2-7": "zycie promienie tecza:0,0,1.05 iskra4:0,20,.5", "szczyt-2-3": "zmierzch promienie wschod:0,-2,1.02",
    "paladyn-3-1": "burza luki blyskawica:0,0,1.02 krzyz:-26,-26,.3", "paladyn-3-3": "stal smugi lancuch:0,0,1.05,0,#f0c860", "paladyn-3-5": "krew promienie pistacel:0,0,.98 krzyz:0,0,.36,0,#ff8a6a", "paladyn-3-7": "burza chmury blyskawica:12,8,.8 mlot:-14,0,.75,-30,#f0d070", "szczyt-3-3": "ogien promienie meteor:4,-6,.9,0,#f0d070 pekniecie:0,38,.8",
  },
  mnich: {
    klasowy: "zmierzch smugi stopa:0,0,1.05", "mnich-0-1": "zmierzch smugi piesc:-20,-18,.5 piesc:20,-10,.55 piesc:-4,18,.75", "mnich-0-3": "magia promienie wybuch:0,0,1,0,#8ab0ff dlon:0,2,.7", "mnich-0-5": "ogien promienie plomien:0,-18,.95 piesc:0,14,.8", "mnich-0-7": "krew promienie krag8/piesc:0,0,.3,0 piesc:0,0,.6", "szczyt-0-3": "noc gwiazdki piesc:0,8,.88,0,#a8b8ff krag5/gwiazda:0,-4,.26,0",
    "mnich-1-1": "wiatr wir stopa:0,0,.8,-30", "mnich-1-3": "wiatr smugi podmuch:-8,10,.85 skok:10,-8,.7,0,#0e2a2c", "mnich-1-5": "wiatr chmury traba:0,0,1.05", "mnich-1-7": "burza wir skok:0,4,.8,0,#e8fff8 blyskawica:-28,-18,.45", "szczyt-1-3": "cien chmury traba:0,2,1.02,0,#7a8aa8 oko:0,-28,.5",
    "mnich-2-1": "zycie gwiazdki medytacja:0,8,.8 podmuch:0,-34,.4", "mnich-2-3": "ziemia pekniecia skala:0,4,1.02 dlon:0,4,.5,0,#e8c8a0", "mnich-2-5": "zycie promienie yinyang:0,0,.98", "mnich-2-7": "roz promienie slonce:0,-10,.85 medytacja:0,10,.78", "szczyt-2-3": "roz gwiazdki lotos:0,2,1.05",
    "mnich-3-1": "magia smugi fala:0,4,.9,0,#8a7aff dlon:-24,16,.5,45", "mnich-3-3": "ogien luki kula:0,-14,.98 dlon:-22,28,.5,30 dlon:22,28,.5,-30", "mnich-3-5": "ogien promienie tygrys:0,0,1", "mnich-3-7": "zycie smugi glowaSmoka:0,0,1.02", "szczyt-3-3": "zmierzch gwiazdki glowaSmoka:-10,18,.7,0,#3a9ae0 glowaSmoka:10,-18,.7,180,#e0503a",
  },
  szaman: {
    klasowy: "burza luki blyskawica:-26,-8,.65,12 blyskawica:4,2,.7,-8 blyskawica:30,12,.6,10", "szaman-0-1": "burza chmury blyskawica:0,14,.88 chmura:0,-28,.85", "szaman-0-3": "burza luki lancuch:0,0,1,0,#8ac8ff blyskawica:0,0,.6", "szaman-0-5": "burza luki krag6/blyskawica:0,0,.4,0 kula:0,0,.5,0,#8ad0ff", "szaman-0-7": "cien chmury chmura:0,-24,1.02,0,#5a6a8a blyskawica:-22,18,.55 blyskawica:20,20,.62", "szczyt-0-3": "burza promienie drzewo:0,0,1.05",
    "szaman-1-1": "ziemia pekniecia gora:0,-6,.85,0,#a8805a pekniecie:0,32,.95", "szaman-1-3": "ziemia gwiazdki mur:0,0,1 lisc:26,-28,.36", "szaman-1-5": "ogien pekniecia wulkan:0,2,1", "szaman-1-7": "ziemia promienie golem:0,2,.98,0,#a8845a", "szczyt-1-3": "noc promienie globus:0,0,1.02",
    "szaman-2-1": "woda krople fala:0,6,.95 plus:20,-24,.36", "szaman-2-3": "lod smugi deszcz5/sopel:0,0,.42,0", "szaman-2-5": "woda wir wir:0,0,1,0,#6ad0ff kropla:0,0,.4", "szaman-2-7": "woda smugi chmura:0,-24,1,0,#6a8aa8 deszcz5/kropla:0,16,.24,0", "szczyt-2-3": "woda promienie fala:-6,10,1.08,0,#2a7ac8 fala:20,-20,.55,0,#6ac8f0",
    "szaman-3-1": "duch smugi wilk:0,0,1,0,#7ae8d8", "szaman-3-3": "zmierzch promienie beben:0,4,.98", "szaman-3-5": "duch promienie niedzwiedz:0,2,.98,0,#4aa89a", "szaman-3-7": "zycie smugi jelen:0,2,1.02,0,#8ae0b0", "szczyt-3-3": "ziemia promienie slon:-2,4,.98 totem:34,16,.45",
  },
  smoczy: {
    klasowy: "ogien promienie glowaSmoka:-12,-6,.85,0,#c84a3a plomien:32,16,.62,110", "smoczy-0-1": "ogien smugi wachlarz5/plomien:0,0,.62,0", "smoczy-0-3": "ogien promienie wybuch:0,0,1.05 plomien:0,0,.5", "smoczy-0-5": "ogien luki kula:0,0,1.1,0,#ff6a1a krag6/plomien:0,0,.26,0", "smoczy-0-7": "ogien promienie smok:0,0,1.08", "szczyt-0-3": "zmierzch promienie slonce:-12,-8,.85 slonce:24,24,.45,0,#ff6a3a",
    "smoczy-1-1": "zycie gwiazdki tarcza:0,0,.98,0,#3a8a5a oko:0,-4,.45,0,#ffe04a", "smoczy-1-5": "zycie promienie luska:-24,-18,.6 luska:24,-18,.6 luska:0,-24,.6 luska:-13,8,.6 luska:13,8,.6 luska:0,28,.55", "szczyt-1-3": "swiatlo promienie tarcza:0,6,.88,0,#a83a2a glowaSmoka:0,8,.45,0,#f0c860 korona:0,-36,.36",
    "smoczy-2-1": "stal smugi ciecie:8,8,1.05,0,#ffd8a0 glewia:-10,-4,.92,-40", "smoczy-2-3": "stal promienie glewia:0,0,1.08,90 wybuch:36,2,.3", "smoczy-2-5": "zmierzch smugi skok:0,-10,.88,0,#5a1a18 pekniecie:0,38,.75", "smoczy-2-7": "stal wir krag3/glewia:0,0,.6,0", "szczyt-2-3": "krew wir krag6/glewia:0,0,.48,0 iskra4:0,0,.4",
    "smoczy-3-1": "mrok promienie glowaSmoka:-12,2,.85 dzwiek:36,4,.5", "smoczy-3-3": "swiatlo promienie korona:0,-8,.88 plomien:0,26,.52", "smoczy-3-5": "mrok gwiazdki oko:0,-2,1.05,0,#ffb02a", "smoczy-3-7": "noc smugi smok:0,-4,1,35,#7a5ac8 iskra4:-30,-30,.3", "szczyt-3-3": "swiatlo pekniecia smok:0,-2,1,0,#e8b83a korona:0,-42,.3",
  },
};

// Umiejętności bierne z tą samą emotką w jednej klasie dostają inną, według nazwy.
const INNE_EMOTKI = {
  "Krew za krew": "🥩", "Zimna krew": "🥶", "Oko za oko": "🪞", "Groźne spojrzenie": "😡", "Skarby wędrowca": "🗝️", "Szczęśliwa ręka": "🤞", "Cichy krok": "🤫", "Odbijanie ciosów": "🪃", "Zapas sił": "🍯", "Cierpliwość": "🕰️", "Twardy kościec": "🏋️", "Spokój ducha": "😌", "Mistrz precyzji": "🔬",
  "Drugi wiatr": "🪁", "Stare blizny": "🤕", "Niezłomny": "🗽", "Bystre oko": "🧐", "Przełamanie": "⛏️", "Żywa legenda": "📚", "Opatrunek w biegu": "⛑️", "Kowal": "🛠️", "Uczeń": "🛠️", "Kościarz": "🛠️", "Oszczędny majster": "🐿️", "Przepięcie": "🔌", "Żmijowa krew": "🦎", "Biały płomień": "🤍", "Klątwa": "🪆",
  "Wieczna zmarzlina": "🦣", "Pojemnik mocy": "🛢️", "Ostre żebra": "🦷", "Pusty w środku": "🎃", "Uwiąd": "🍁", "Wrząca krew": "♨️", "Gęsta krew": "🥣", "Tysiąc tarcz": "🏅", "Święta stal": "🛐", "Wewnętrzny ogień": "🪔", "Płonący duch": "🎇", "Liść na wietrze": "🌾", "Duch bez ciała": "🌠", "Serce góry": "💎", "Przenikliwy mróz": "⛄",
  "Płoną wszyscy": "🎇", "Szczelina w zbroi": "🔓", "Sto bitew": "🎗️",
};
for (const drogi of Object.values(UMIEJETNOSCI)) for (const [nr, d] of drogi.entries()) for (const u of d.lista) if (!u.cios && INNE_EMOTKI[u.nazwa] && !(nr < 4 && u.nazwa === "Zimna krew")) u.ikona = INNE_EMOTKI[u.nazwa];

// ---------- Rysowanie ----------

const BOK_IKONY = 128, sciezkiIkon = new Map(), kolorIkony = (k) => `rgb(${k.map(Math.round)})`;
const sciezkaIkony = (t) => { if (!sciezkiIkon.has(t)) sciezkiIkon.set(t, new Path2D(t)); return sciezkiIkon.get(t); };
function rysujMotyw(p, nazwa, x, y, skala = 1, obrot = 0, kolor = null) {
  const [domyslny, ...czesci] = MOTYWY_IKON[nazwa], k = kolor || domyslny, barwaCzesci = (c1) => (c1 === "@" ? k : c1 === "+" ? kolorHex(zmieszaj(k, "#ffffff", 0.45)) : c1 === "-" ? kolorHex(zmieszaj(k, "#0a0618", 0.34)) : c1);
  p.save(); p.translate(x, y); p.rotate(obrot * Math.PI / 180); p.scale(skala, skala); p.lineJoin = p.lineCap = "round";
  // Najpierw wspólny ciemny obrys, żeby części tworzyły jedną całość i odcinały się od tła.
  p.strokeStyle = "#0e0914"; p.shadowColor = "rgba(0,0,0,.65)"; p.shadowBlur = 7;
  for (const [, t, gr] of czesci) { p.lineWidth = (gr || 0) + 5.5 / Math.max(0.45, skala); p.stroke(sciezkaIkony(t)); }
  p.shadowBlur = 0; p.shadowColor = "transparent";
  // Światło pada z góry z lewej, więc przejście kolorów liczymy przeciwnie do obrotu.
  const a = -obrot * Math.PI / 180 - 2, sx = Math.cos(a) * 44, sy = Math.sin(a) * 44;
  for (const [c1, t, gr] of czesci) {
    const b2 = barwaCzesci(c1), g = p.createLinearGradient(sx, sy, -sx, -sy);
    g.addColorStop(0, kolorIkony(zmieszaj(b2, "#ffffff", 0.38))); g.addColorStop(0.45, b2); g.addColorStop(1, kolorIkony(zmieszaj(b2, "#140a20", 0.42)));
    if (gr) { p.lineWidth = gr; p.strokeStyle = g; p.stroke(sciezkaIkony(t)); } else { p.fillStyle = g; p.fill(sciezkaIkony(t)); }
  }
  p.restore();
}
const kolorHex = (k) => "#" + k.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
const OZDOBY_TLA = {
  promienie: (p, los) => { const od = los(); for (let i = 0; i < 12; i++) { const a = od + i * Math.PI / 6; p.beginPath(); p.moveTo(0, 0); p.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); p.lineTo(Math.cos(a + 0.24) * 80, Math.sin(a + 0.24) * 80); p.fill(); } },
  gwiazdki: (p, los) => { for (let i = 0; i < 16; i++) { const r = 1 + los() * 2.4; p.beginPath(); p.arc(los() * 96 - 48, los() * 96 - 48, r, 0, 7); p.fill(); } },
  smugi: (p, los) => { for (let i = 0; i < 9; i++) { const x = los() * 130 - 65, y = los() * 90 - 55, l = 24 + los() * 40; p.lineWidth = 1.5 + los() * 3; p.beginPath(); p.moveTo(x, y); p.lineTo(x - l * 0.6, y + l); p.stroke(); } },
  wir: (p) => { p.lineWidth = 5; for (let i = 0; i < 3; i++) { p.save(); p.rotate(i * 2.1); p.scale(1.3, 1.3); p.stroke(sciezkaIkony(spirala(1.1, 50))); p.restore(); } },
  pekniecia: (p, los) => { p.lineWidth = 3; for (let i = 0; i < 8; i++) { let a = i * 0.785 + los() * 0.4, x = 0, y = 0; p.beginPath(); p.moveTo(0, 0); for (let j = 0; j < 4; j++) { a += los() - 0.5; x += Math.cos(a) * 19; y += Math.sin(a) * 19; p.lineTo(x, y); } p.stroke(); } },
  snieg: (p, los) => { for (let i = 0; i < 9; i++) { p.save(); p.translate(los() * 96 - 48, los() * 96 - 48); p.lineWidth = 1.6; const r = 3 + los() * 5; for (let j = 0; j < 3; j++) { p.rotate(Math.PI / 3); p.beginPath(); p.moveTo(-r, 0); p.lineTo(r, 0); p.stroke(); } p.restore(); } },
  luki: (p, los) => { p.lineWidth = 2; for (let i = 0; i < 6; i++) { let x = los() * 100 - 50, y = -50; p.beginPath(); p.moveTo(x, y); while (y < 50) { y += 10 + los() * 8; x += los() * 26 - 13; p.lineTo(x, y); } p.stroke(); } },
  krople: (p, los) => { for (let i = 0; i < 10; i++) { const x = los() * 96 - 48, y = los() * 96 - 48, r = 1.5 + los() * 3.5; p.beginPath(); p.arc(x, y, r, 0, Math.PI); p.lineTo(x, y - r * 2.4); p.fill(); } },
  chmury: (p, los) => { for (let i = 0; i < 9; i++) { p.beginPath(); p.arc(los() * 110 - 55, los() * 110 - 55, 10 + los() * 16, 0, 7); p.fill(); } },
};
const UKLADY_IKON = {
  krag: (n) => Array.from({ length: n }, (_, i) => { const a = i / n * 360; return [Math.sin(a * Math.PI / 180) * 31, -Math.cos(a * Math.PI / 180) * 31, a]; }),
  deszcz: (n) => Array.from({ length: n }, (_, i) => [-34 + i * 68 / Math.max(1, n - 1), [6, -18, 16, -8, 20, -22, 4][i % 7], 200]),
  krople: (n) => Array.from({ length: n }, (_, i) => [-20 + i * 40 / Math.max(1, n - 1), i % 2 ? 6 : 0, 0]),
  wachlarz: (n) => Array.from({ length: n }, (_, i) => { const a = -56 + i * 112 / Math.max(1, n - 1); return [Math.sin(a * Math.PI / 180) * 30, 32 - Math.cos(a * Math.PI / 180) * 44, a]; }),
};
function tloIkony(p, tlo, ozdoba, ziarno) {
  const [srodek, brzeg, blask] = TLA_IKON[tlo], g = p.createRadialGradient(0, -6, 4, 0, 0, 68);
  g.addColorStop(0, srodek); g.addColorStop(1, brzeg); p.fillStyle = g; p.fillRect(-50, -50, 100, 100);
  p.save(); p.globalAlpha = 0.2; p.fillStyle = p.strokeStyle = blask; OZDOBY_TLA[ozdoba]?.(p, losowanie(ziarno)); p.restore();
}
const plotnoIkony = () => { const o = document.createElement("canvas"), p = o.getContext("2d"); o.width = o.height = BOK_IKONY; p.translate(BOK_IKONY / 2, BOK_IKONY / 2); p.scale(BOK_IKONY / 100, BOK_IKONY / 100); return [o, p]; };
const ziarnoTekstu = (t) => [...t].reduce((n, z) => (n * 31 + z.charCodeAt(0)) % 99991, 7);
function rysujIkoneCiosu(p, zapis) {
  const [tlo, ozdoba, ...warstwy] = zapis.split(" ");
  tloIkony(p, tlo, ozdoba, ziarnoTekstu(zapis));
  for (const w of warstwy) {
    const [, uklad, ile, motyw, x, y, skala, obrot, kolor] = w.match(/^(?:([a-z]+)(\d)\/)?(\w+):([^,]+),([^,]+)(?:,([^,]+))?(?:,([^,]+))?(?:,(.+))?$/);
    for (const [ux, uy, ua] of uklad ? UKLADY_IKON[uklad](+ile) : [[0, 0, 0]]) rysujMotyw(p, motyw, +x + ux, +y + uy, +(skala || 1), +(obrot || 0) + ua, kolor);
  }
  const g = p.createLinearGradient(0, -50, 0, 50);
  g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(0.3, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.28)"); p.fillStyle = g; p.fillRect(-50, -50, 100, 100);
}
function rysujMedalion(p, klucz, tlo, u) {
  p.save(); p.beginPath(); p.arc(0, 0, 47, 0, 7); p.clip(); tloIkony(p, tlo, ["promienie", "gwiazdki", "smugi", "wir", "pekniecia", "krople", "chmury"][ziarnoTekstu(klucz) % 7], ziarnoTekstu(klucz)); p.restore();
  p.lineWidth = 5; p.strokeStyle = "#120c1a"; p.beginPath(); p.arc(0, 0, 46, 0, 7); p.stroke();
  p.lineWidth = 2.5; p.strokeStyle = TLA_IKON[tlo][2]; p.beginPath(); p.arc(0, 0, 44, 0, 7); p.stroke();
  p.font = "50px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; p.textAlign = "center"; p.textBaseline = "middle"; p.fillStyle = "#fff"; p.shadowColor = "rgba(0,0,0,.8)"; p.shadowBlur = 8; p.fillText(u.ikona, 0, -1); p.shadowBlur = 0; p.shadowColor = "transparent";
  const znaczek = ZNACZKI_PREMII[Object.keys(u.premie || {})[0]];
  if (znaczek) { const [m, k] = znaczek.split(":"); p.fillStyle = "#120c1a"; p.beginPath(); p.arc(32, 32, 18, 0, 7); p.fill(); p.lineWidth = 2; p.strokeStyle = TLA_IKON[tlo][2]; p.stroke(); rysujMotyw(p, m, 32, 32, 0.3, 0, k); }
}
// Gałązka ciosu: jego obrazek w kółku i znak ulepszenia.
function rysujGalazke(p, klasaId, droga, u) {
  p.save(); p.beginPath(); p.arc(0, 0, 46, 0, 7); p.clip(); p.drawImage(ikonaUmiejetnosci(u.ulepsza, klasaId, droga), -50, -50, 100, 100); p.fillStyle = "rgba(14,9,20,.42)"; p.fillRect(-50, -50, 100, 100); p.restore();
  p.lineWidth = 5; p.strokeStyle = "#120c1a"; p.beginPath(); p.arc(0, 0, 46, 0, 7); p.stroke();
  p.font = "52px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; p.textAlign = "center"; p.textBaseline = "middle"; p.fillStyle = "#fff"; p.shadowColor = "#000"; p.shadowBlur = 10; p.fillText(u.ikona, 0, 0);
}
const gotoweIkonyUm = new Map();
// u: umiejętność z drzewka albo cios z paska. klasaId: czyja, droga: numer drogi (dla biernych).
function ikonaUmiejetnosci(u, klasaId = postac.klasa, droga = 0) {
  const klucz = klasaId + "|" + u.id, zapis = IKONY_CIOSOW[klasaId]?.[u.id];
  if (!gotoweIkonyUm.has(klucz)) {
    const [o, p] = plotnoIkony();
    if (zapis) rysujIkoneCiosu(p, zapis); else if (u.ulepsza) rysujGalazke(p, klasaId, droga, u); else rysujMedalion(p, klucz, TLA_DROG[klasaId]?.[droga] || TLA_WSPOLNE[(droga - 4) % 4] || "stal", u);
    gotoweIkonyUm.set(klucz, o);
  }
  const o = document.createElement("canvas"); o.width = o.height = BOK_IKONY; o.className = "znak ikona-um" + (zapis ? "" : " medalion"); o.setAttribute("aria-hidden", "true");
  o.getContext("2d").drawImage(gotoweIkonyUm.get(klucz), 0, 0);
  return o;
}
