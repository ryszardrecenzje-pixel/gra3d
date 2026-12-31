// Wnętrze własnego domu: pokoje, meble i wystrój. miejsce.rodzaj === "dom", a wyprawa jest wtedy pusta.
// postac.dom.meble: [{ co, x, z, kat }], postac.dom.schowek: { co: ile }, postac.dom.wystroj: { sciany, podloga }. Pokoje przybywają z każdym stopniem domu.
// Nowy mebel to wpis w MEBLE: r to promień przeszkody (0: można po nim chodzić), sciana: wisi na ścianie, od: od którego stopnia domu.

// [nazwa, x1, z1, x2, z2, od którego stopnia]. Drzwi leżą na granicy dwóch pokoi.
const POKOJE = [["Salon", -5, -4, 5, 4, 1], ["Sypialnia", -12.4, -4, -5.4, 4, 2], ["Kuchnia", 5.4, -4, 12.4, 4, 3], ["Sala kominkowa", -5, -11.4, 5, -4.4, 4], ["Gabinet", -12.4, -11.4, -5.4, -4.4, 5], ["Komnata skarbów", 5.4, -11.4, 12.4, -4.4, 5]];
const DRZWI_DOMU = [[-5.2, 0, true, 2], [5.2, 0, true, 3], [0, -4.2, false, 4], [-5.2, -8, true, 5], [5.2, -8, true, 5]]; // [x, z, czy w ścianie bocznej, od stopnia]
const WEJSCIE_DOMU = { x: 0, z: 4 };
const MEBLI_W_DOMU = [0, 20, 30, 40, 55, 70];
const SCIANY = { kremowa: ["Kremowe", "#e6d8bc"], zielona: ["Zielone", "#8fa882"], niebieska: ["Niebieskie", "#8aa4b8"], bordowa: ["Bordowe", "#96525a"], drewno: ["Drewniane", "#9a7048"], kamien: ["Kamienne", "#9a958c"] };
const PODLOGI = { dab: ["Dąb", "#a87a4c"], orzech: ["Orzech", "#6e4a30"], popiel: ["Jasne deski", "#c4b294"], kafle: ["Kafle", "#b8a890"], marmur: ["Marmur", "#dcd8d0"] };
const CENA_WYSTROJU = 300;

const DREWNO_MEBLI = "#8a5c38", DREWNO_CIEMNE = "#5c3c26", nogiMebla = (b2, x, z, w, kolor = DREWNO_CIEMNE) => { for (const i of [-1, 1]) for (const j of [-1, 1]) b2.dodaj(kostka(0.1, w, 0.1), kolor, [i * x, w / 2, j * z]); };
const poslanieMebla = (b2, szer, koc, rama) => {
  b2.dodaj(kostka(szer, 0.3, 2.2), rama, [0, 0.27, 0]).dodaj(kostka(szer - 0.12, 0.24, 2.05), "#efe6d4", [0, 0.5, 0]).dodaj(kostka(szer - 0.04, 0.16, 1.35), koc, [0, 0.6, 0.36]).dodaj(kostka(szer - 0.02, 0.1, 0.22), "#f4ecdc", [0, 0.67, -0.32]);
  for (const x of szer > 1.3 ? [-szer / 4, szer / 4] : [0]) b2.dodaj(kostka(0.62, 0.2, 0.42), "#ffffff", [x, 0.7, -0.76]);
  b2.dodaj(kostka(szer + 0.1, 1.15, 0.14), rama, [0, 0.58, -1.13]).dodaj(kostka(szer + 0.1, 0.62, 0.12), rama, [0, 0.31, 1.12]);
};
const doniczka = (b2, r) => b2.dodaj(toczony([[0, 0], [r * 0.7, 0.02], [r, r * 1.5], [r * 1.12, r * 1.55], [r * 1.12, r * 1.75], [r * 0.9, r * 1.75], [0, r * 1.6]], 18), "#b0623c");
const plomyk = (s, x, y, z, k = 1) => s.dodaj(toczony([[0, 0], [0.05 * k, 0.06 * k], [0.035 * k, 0.15 * k], [0, 0.26 * k]], 8), "#ffc860", [x, y, z]);
const MEBLE = {
  lozko: { ikona: "🛏️", nazwa: "Łóżko", cena: 150, urok: 4, r: 0.95, od: 1, sen: true, buduj: (b2) => poslanieMebla(b2, 1.15, "#4f7a9a", DREWNO_MEBLI) },
  lozkoKrolewskie: { ikona: "👑", nazwa: "Królewskie łoże", cena: 6000, urok: 14, r: 1.25, od: 3, sen: true, buduj: (b2) => { poslanieMebla(b2, 1.9, "#8a2f48", DREWNO_CIEMNE); for (const x of [-1, 1]) for (const z of [-1.12, 1.12]) b2.dodaj(walec(0.06, 0.07, 2.2), DREWNO_CIEMNE, [x, 1.1, z]).dodaj(kula(0.1), ZLOTO, [x, 2.25, z]); b2.dodaj(kostka(2.2, 0.12, 2.45), "#8a2f48", [0, 2.16, 0]); for (const x of [-1.05, 1.05]) b2.dodaj(kostka(0.06, 1.5, 0.35), "#a84458", [x, 1.35, -0.95]); } },
  stolek: { ikona: "🪑", nazwa: "Stołek", cena: 30, urok: 1, r: 0.35, od: 1, buduj: (b2) => b2.gotowy("stool", 0.75, [0, 0, 0], 0, "drewno") },
  krzeslo: { ikona: "🪑", nazwa: "Krzesło", cena: 60, urok: 1, r: 0.35, od: 1, buduj: (b2) => { nogiMebla(b2, 0.22, 0.22, 0.48); b2.dodaj(kostka(0.56, 0.08, 0.56), DREWNO_MEBLI, [0, 0.5, 0]).dodaj(kostka(0.46, 0.05, 0.46), "#a84f4a", [0, 0.56, 0]); for (const x of [-0.23, 0.23]) b2.dodaj(kostka(0.08, 0.7, 0.08), DREWNO_CIEMNE, [x, 0.85, -0.24]); for (const y of [0.8, 1.08]) b2.dodaj(kostka(0.5, 0.14, 0.05), DREWNO_MEBLI, [0, y, -0.24]); } },
  fotel: { ikona: "🛋️", nazwa: "Fotel", cena: 400, urok: 4, r: 0.6, od: 2, buduj: (b2) => { b2.dodaj(kostka(1.05, 0.38, 0.95), "#8a3f3a", [0, 0.32, 0]).dodaj(kostka(0.76, 0.16, 0.76), "#a85a50", [0, 0.56, 0.06]).dodaj(kostka(1.05, 0.95, 0.24), "#8a3f3a", [0, 0.78, -0.4], [-0.12, 0, 0]); for (const x of [-0.46, 0.46]) b2.dodaj(kostka(0.2, 0.32, 0.9), "#7a3430", [x, 0.64, 0.02]); } },
  sofa: { ikona: "🛋️", nazwa: "Sofa", cena: 900, urok: 6, r: 0.95, od: 2, buduj: (b2) => { b2.dodaj(kostka(2.1, 0.38, 0.95), "#3f5f6a", [0, 0.32, 0]).dodaj(kostka(2.1, 0.85, 0.24), "#3f5f6a", [0, 0.75, -0.4], [-0.12, 0, 0]); for (const x of [-0.47, 0.47]) b2.dodaj(kostka(0.9, 0.16, 0.74), "#557a86", [x, 0.56, 0.06]); for (const x of [-1, 1]) b2.dodaj(kostka(0.2, 0.34, 0.92), "#34505a", [x, 0.62, 0.02]); b2.dodaj(kostka(0.4, 0.4, 0.14), "#d8a848", [0.65, 0.82, -0.18], [-0.3, 0.2, 0.2]); } },
  stol: { ikona: "🍽️", nazwa: "Zastawiony stół", cena: 250, urok: 4, r: 0.85, od: 1, buduj: (b2) => b2.gotowy("table_medium_decorated_A", 0.65, [0, 0, 0], 0, "drewno") },
  stolik: { ikona: "🕯️", nazwa: "Stolik ze świecami", cena: 120, urok: 3, r: 0.5, od: 1, buduj: (b2) => b2.gotowy("table_small_decorated_B", 0.7, [0, 0, 0], 0, "drewno") },
  biurko: { ikona: "📜", nazwa: "Biurko", cena: 500, urok: 4, r: 0.8, od: 2, buduj: (b2, s) => { nogiMebla(b2, 0.7, 0.32, 0.78); b2.dodaj(kostka(1.65, 0.09, 0.85), DREWNO_MEBLI, [0, 0.82, 0]).dodaj(kostka(0.5, 0.42, 0.7), DREWNO_CIEMNE, [0.52, 0.56, 0]).dodaj(kostka(0.5, 0.02, 0.36), "#f0e4c4", [-0.2, 0.88, 0.05], [0, 0.2, 0]).dodaj(kostka(0.34, 0.09, 0.26), "#7a3040", [-0.6, 0.91, -0.18], [0, 0.4, 0]).dodaj(walec(0.05, 0.06, 0.14), "#e8e0c8", [0.5, 0.94, -0.2]); plomyk(s, 0.5, 1.01, -0.2); } },
  szafa: { ikona: "🚪", nazwa: "Szafa", cena: 350, urok: 3, r: 0.65, od: 1, buduj: (b2) => { b2.dodaj(kostka(1.4, 1.95, 0.62), DREWNO_MEBLI, [0, 1.02, 0]).dodaj(kostka(1.52, 0.12, 0.72), DREWNO_CIEMNE, [0, 2.02, 0]).dodaj(kostka(1.46, 0.12, 0.68), DREWNO_CIEMNE, [0, 0.08, 0]); for (const x of [-0.34, 0.34]) b2.dodaj(kostka(0.6, 1.6, 0.05), "#9c6c44", [x, 1.05, 0.32]).dodaj(kula(0.04), ZLOTO, [x * 0.24, 1.05, 0.37]); } },
  komoda: { ikona: "🗄️", nazwa: "Komoda", cena: 220, urok: 2, r: 0.6, od: 1, buduj: (b2) => { b2.dodaj(kostka(1.2, 0.9, 0.56), DREWNO_MEBLI, [0, 0.48, 0]).dodaj(kostka(1.3, 0.08, 0.64), DREWNO_CIEMNE, [0, 0.95, 0]); for (const y of [0.24, 0.5, 0.76]) b2.dodaj(kostka(1.05, 0.21, 0.05), "#9c6c44", [0, y, 0.28]).dodaj(kula(0.035), ZLOTO, [-0.25, y, 0.32]).dodaj(kula(0.035), ZLOTO, [0.25, y, 0.32]); b2.dodaj(toczony([[0, 0], [0.1, 0.02], [0.14, 0.16], [0.06, 0.28], [0.09, 0.34]], 14), "#4f7f9a", [0.35, 0.99, 0]); } },
  regal: { ikona: "📚", nazwa: "Regał z książkami", cena: 450, urok: 5, r: 0.65, od: 2, buduj: (b2) => {
    b2.dodaj(kostka(1.5, 2.05, 0.06), DREWNO_CIEMNE, [0, 1.03, -0.2]); for (const x of [-0.75, 0.75]) b2.dodaj(kostka(0.08, 2.05, 0.46), DREWNO_MEBLI, [x, 1.03, 0]); for (const y of [0.06, 0.55, 1.04, 1.53, 2.04]) b2.dodaj(kostka(1.56, 0.07, 0.46), DREWNO_MEBLI, [0, y, 0]);
    const los = losowanie(31); for (const y of [0.1, 0.59, 1.08, 1.57]) for (let x = -0.68; x < 0.62;) { const g = 0.07 + los() * 0.07, w = 0.27 + los() * 0.13; if (los() < 0.9) b2.dodaj(deska(g, w, 0.28), losowyZ(los, ["#7a3040", "#2f5a6a", "#4a6a3a", "#b08a3a", "#5a4070", "#8a5a3a"]), [x + g / 2, y + w / 2, 0.02], [0, 0, los() < 0.1 ? 0.15 : 0]); x += g + 0.012; } } },
  kominek: { ikona: "🔥", nazwa: "Kominek", cena: 600, urok: 7, r: 0.8, od: 1, buduj: (b2, s) => {
    for (const x of [-0.68, 0.68]) for (let i = 0; i < 4; i++) b2.dodaj(kostka(0.36, 0.3, 0.72), i % 2 ? "#8a8278" : "#9c948a", [x, 0.16 + i * 0.29, 0]); b2.dodaj(kostka(1.05, 1.15, 0.12), "#3a322c", [0, 0.6, -0.3]).dodaj(kostka(1.9, 0.16, 0.86), DREWNO_CIEMNE, [0, 1.3, 0.02]); for (let i = 0; i < 3; i++) b2.dodaj(kostka(1.15 - i * 0.12, 0.34, 0.56), i % 2 ? "#9c948a" : "#8a8278", [0, 1.55 + i * 0.33, -0.08]);
    for (const x of [-0.18, 0.18]) b2.dodaj(walec(0.08, 0.08, 0.8, 8), "#5a3b26", [x * 0.4, 0.14 + Math.abs(x) * 0.4, x], [0, x, Math.PI / 2]); for (const [x, k] of [[0, 2.6], [-0.22, 1.8], [0.22, 2]]) plomyk(s, x, 0.2, 0, k); } },
  piec: { ikona: "🍲", nazwa: "Piec kuchenny", cena: 800, urok: 5, r: 0.8, od: 3, buduj: (b2, s) => { b2.dodaj(kostka(1.5, 0.95, 0.85), "#a89c8c", [0, 0.48, 0]).dodaj(kostka(1.6, 0.08, 0.95), "#4a4844", [0, 0.98, 0]).dodaj(kostka(0.55, 0.4, 0.06), "#3a3430", [-0.3, 0.42, 0.42]).dodaj(walec(0.13, 0.13, 1.1), "#5a5854", [0.55, 1.5, -0.25]).dodaj(toczony([[0, 0], [0.24, 0.02], [0.27, 0.26], [0.3, 0.28], [0, 0.24]], 18), "#7a4a34", [-0.3, 1.02, 0]); s.dodaj(kostka(0.4, 0.22, 0.03), "#ff9a40", [-0.3, 0.4, 0.45]); } },
  beczka: { ikona: "🛢️", nazwa: "Beczka", cena: 80, urok: 1, r: 0.5, od: 1, buduj: (b2) => b2.gotowy("barrel_large_decorated", 0.5, [0, 0, 0], 0, "drewno") },
  skrzynki: { ikona: "📦", nazwa: "Skrzynki", cena: 60, urok: 1, r: 0.65, od: 1, buduj: (b2) => b2.gotowy("crates_stacked", 0.55, [0, 0, 0], 0, "drewno") },
  antalek: { ikona: "🍺", nazwa: "Antałek", cena: 260, urok: 3, r: 0.7, od: 3, buduj: (b2) => b2.gotowy("keg_decorated", 0.5, [0, 0, 0], 0, "drewno") },
  stojak: { ikona: "⚔️", nazwa: "Stojak na broń", cena: 500, urok: 4, r: 0.55, od: 1, buduj: (b2) => b2.gotowy("weaponrack", 5, [0, 0, 0], 0, "drewno") },
  dywan: { ikona: "🟥", nazwa: "Czerwony dywan", cena: 200, urok: 3, r: 0, zajmuje: 1.3, od: 1, buduj: (b2) => { b2.dodaj(deska(2.6, 0.03, 1.8), "#8a2f34", [0, 0.045, 0]).dodaj(deska(2.3, 0.03, 1.5), "#c89a4a", [0, 0.052, 0]).dodaj(deska(2.16, 0.03, 1.36), "#9c3a3e", [0, 0.06, 0]).dodaj(deska(0.7, 0.03, 0.7), "#c89a4a", [0, 0.066, 0], [0, Math.PI / 4, 0]).dodaj(deska(0.5, 0.03, 0.5), "#8a2f34", [0, 0.072, 0], [0, Math.PI / 4, 0]); } },
  dywanOkragly: { ikona: "🔵", nazwa: "Okrągły dywan", cena: 260, urok: 3, r: 0, zajmuje: 1.3, od: 1, buduj: (b2) => [["#2f4f6a", 1.35], ["#d8c08a", 1.12], ["#3f6a86", 1], ["#d8c08a", 0.5], ["#2f4f6a", 0.4]].forEach(([k, r], i) => b2.dodaj(walec(r, r, 0.03, 36), k, [0, 0.045 + i * 0.007, 0])) },
  futro: { ikona: "🐻", nazwa: "Niedźwiedzia skóra", cena: 1500, urok: 6, r: 0, zajmuje: 1.1, od: 3, buduj: (b2) => { b2.dodaj(kula(0.8, 1), "#6a4a34", [0, 0.05, 0], [], [0.95, 0.06, 1.25]).dodaj(kula(0.28, 1), "#5a3c2a", [0, 0.16, 1.05], [], [1, 0.7, 1.05]); for (const x of [-1, 1]) for (const z of [-0.75, 0.6]) b2.dodaj(kula(0.32, 1), "#6a4a34", [x * 0.78, 0.05, z], [], [1.2, 0.12, 0.7]); for (const x of [-0.17, 0.17]) b2.dodaj(kula(0.08), "#5a3c2a", [x, 0.32, 0.95]); } },
  swiece: { ikona: "🕯️", nazwa: "Świece", cena: 50, urok: 2, r: 0.2, od: 1, buduj: (b2) => b2.gotowy("candle_triple", 0.9, [0, 0, 0], 0, "kosc") },
  lampa: { ikona: "🏮", nazwa: "Lampa stojąca", cena: 300, urok: 4, r: 0.3, od: 2, buduj: (b2, s) => { b2.dodaj(walec(0.2, 0.26, 0.08, 18), DREWNO_CIEMNE, [0, 0.05, 0]).dodaj(walec(0.035, 0.045, 1.5), DREWNO_CIEMNE, [0, 0.8, 0]).dodaj(walec(0.2, 0.2, 0.04, 14), ZLOTO, [0, 1.94, 0]); s.dodaj(walec(0.18, 0.3, 0.4, 18), "#ffdc98", [0, 1.7, 0]); } },
  donica: { ikona: "🪴", nazwa: "Kwiat w donicy", cena: 90, urok: 2, r: 0.35, od: 1, buduj: (b2) => { doniczka(b2, 0.24); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.12 + (i % 3) * 0.1; b2.dodaj(obly([[0, 0.38, 0, 0.02], [Math.sin(a) * d * 0.7, 0.62, Math.cos(a) * d * 0.7, 0.05], [Math.sin(a) * d * 1.6, 0.8 + (i % 4) * 0.07, Math.cos(a) * d * 1.6, 0.006]], 6), i % 2 ? "#5f9a4a" : "#4a8440"); } for (const a of [0.6, 2.6, 4.6]) b2.dodaj(kula(0.08), "#e88a9a", [Math.sin(a) * 0.17, 0.92, Math.cos(a) * 0.17]); } },
  drzewko: { ikona: "🌳", nazwa: "Drzewko w donicy", cena: 700, urok: 5, r: 0.5, od: 4, buduj: (b2) => { doniczka(b2, 0.36); b2.dodaj(obly([[0, 0.5, 0, 0.07], [0.06, 1, 0, 0.055], [0, 1.45, 0.03, 0.04]], 8), "#6a4a32"); for (const [x, y, z, r] of [[0, 1.8, 0, 0.42], [0.32, 1.58, 0.1, 0.3], [-0.3, 1.6, -0.08, 0.32], [0.02, 1.52, 0.32, 0.27], [0.05, 1.56, -0.32, 0.28]]) b2.dodaj(glaz(r, x * 10 + z * 7, 2), "#4f8a44", [x, y, z]); for (let i = 0; i < 7; i++) b2.dodaj(kula(0.06), "#f0a03a", [Math.sin(i * 2.3) * 0.48, 1.5 + (i % 4) * 0.13, Math.cos(i * 2.3) * 0.42]); } },
  zegar: { ikona: "🕰️", nazwa: "Zegar szafkowy", cena: 1200, urok: 6, r: 0.42, od: 3, buduj: (b2) => { b2.dodaj(kostka(0.62, 0.4, 0.44), DREWNO_CIEMNE, [0, 0.2, 0]).dodaj(kostka(0.46, 1.2, 0.34), DREWNO_MEBLI, [0, 0.95, 0]).dodaj(kostka(0.64, 0.62, 0.44), DREWNO_CIEMNE, [0, 1.8, 0]).dodaj(walec(0.22, 0.22, 0.03, 24), "#f4ead0", [0, 1.8, 0.23], [Math.PI / 2, 0, 0]).dodaj(deska(0.02, 0.17, 0.02), "#2a2420", [0, 1.87, 0.26]).dodaj(deska(0.12, 0.02, 0.02), "#2a2420", [0.05, 1.8, 0.26]).dodaj(deska(0.02, 0.6, 0.02), ZLOTO, [0, 1, 0.18]).dodaj(walec(0.1, 0.1, 0.03, 18), ZLOTO, [0, 0.72, 0.19], [Math.PI / 2, 0, 0]); } },
  akwarium: { ikona: "🐠", nazwa: "Akwarium", cena: 2500, urok: 9, r: 0.75, od: 4, buduj: (b2, s) => { b2.dodaj(kostka(1.4, 0.62, 0.6), DREWNO_CIEMNE, [0, 0.31, 0]).dodaj(kostka(1.4, 0.06, 0.6), ZLOTO, [0, 1.32, 0]); s.dodaj(deska(1.3, 0.64, 0.5), "#3f9ab8", [0, 0.96, 0]); for (const [x, y, k] of [[-0.35, 1.1, "#ffa040"], [0.2, 0.9, "#ffe070"], [0.45, 1.12, "#ff7a8a"], [-0.1, 0.82, "#ffa040"]]) s.dodaj(kula(0.07), k, [x, y, 0.27], [], [1.5, 0.9, 0.3]).dodaj(stozek(0.05, 0.09), k, [x - 0.13, y, 0.27], [0, 0, -Math.PI / 2]); for (const x of [-0.5, 0.05, 0.56]) b2.dodaj(obly([[x, 0.66, 0.27, 0.025], [x + 0.05, 0.85, 0.27, 0.03], [x - 0.02, 1.05, 0.27, 0.006]], 6), "#4a9a5a"); } },
  zbroja: { ikona: "🛡️", nazwa: "Zbroja na stojaku", cena: 3000, urok: 9, r: 0.5, od: 4, buduj: (b2) => { b2.dodaj(walec(0.42, 0.46, 0.12, 20), DREWNO_CIEMNE, [0, 0.06, 0]).dodaj(walec(0.05, 0.05, 1), DREWNO_CIEMNE, [0, 0.6, 0]).dodaj(toczony([[0, 0], [0.24, 0.02], [0.2, 0.25], [0.33, 0.6], [0.26, 0.74], [0, 0.78]], 20), "#aab4c0", [0, 0.85, 0]).dodaj(toczony([[0, 0], [0.17, 0.02], [0.18, 0.2], [0.1, 0.34], [0, 0.38]], 18), "#aab4c0", [0, 1.66, 0]).dodaj(deska(0.24, 0.04, 0.04), "#2a2420", [0, 1.84, 0.16]); for (const x of [-0.36, 0.36]) b2.dodaj(kula(0.17, 1), "#c4ccd4", [x, 1.48, 0], [], [1, 0.8, 1]).dodaj(obly([[x, 1.42, 0, 0.09], [x * 1.12, 1.15, 0, 0.08], [x * 1.05, 0.92, 0.04, 0.07]], 8), "#98a2ae"); b2.dodaj(kostka(0.12, 0.4, 0.04), "#a83a44", [0, 2.12, -0.03]); } },
  tron: { ikona: "🪑", nazwa: "Tron", cena: 12000, urok: 16, r: 0.8, od: 5, buduj: (b2) => { b2.dodaj(kostka(1.5, 0.16, 1.4), "#8a8278", [0, 0.08, 0]).dodaj(kostka(1.05, 0.45, 0.9), ZLOTO, [0, 0.38, 0]).dodaj(kostka(0.85, 0.12, 0.75), "#8a2f48", [0, 0.64, 0.04]).dodaj(kostka(1.1, 1.5, 0.2), ZLOTO, [0, 1.25, -0.42]).dodaj(kostka(0.8, 1.15, 0.08), "#8a2f48", [0, 1.22, -0.3]); for (const x of [-0.5, 0.5]) b2.dodaj(kostka(0.16, 0.36, 0.85), ZLOTO, [x, 0.8, 0]).dodaj(kula(0.12), "#c83a54", [x, 2.08, -0.42]); b2.dodaj(kula(0.16), "#5ac0e0", [0, 2.1, -0.42]); } },
  fontanna: { ikona: "⛲", nazwa: "Fontanna", cena: 9000, urok: 13, r: 1.05, od: 5, buduj: (b2, s) => { b2.dodaj(toczony([[0, 0], [1, 0], [1.02, 0.4], [0.88, 0.42], [0.85, 0.2], [0, 0.18]], 32), "#c8c0b4").dodaj(toczony([[0, 0.2], [0.14, 0.2], [0.1, 0.8], [0.45, 1], [0.48, 1.08], [0, 1]], 24), "#d8d0c4"); s.dodaj(walec(0.86, 0.86, 0.03, 32), "#4aa0c0", [0, 0.34, 0]).dodaj(walec(0.42, 0.42, 0.03, 24), "#6ac0dc", [0, 1.07, 0]).dodaj(toczony([[0, 1.05], [0.06, 1.05], [0.03, 1.4], [0, 1.5]], 10), "#a8e4f4"); } },
  monety: { ikona: "💰", nazwa: "Góra złota", cena: 20000, urok: 18, r: 0.7, od: 5, buduj: (b2) => { b2.dodaj(glaz(0.6, 4, 3), ZLOTO, [0, 0.1, 0], [], [1.15, 0.6, 1.1]); for (const [x, z] of [[0.55, 0.2], [-0.5, 0.3], [0.1, -0.55]]) b2.gotowy("coin_stack_large", 0.35, [x, 0, z], x * 3, "metal"); for (let i = 0; i < 5; i++) b2.dodaj(glaz(0.09, i, 0), ["#e0405a", "#4ab0e0", "#5ad07a"][i % 3], [Math.sin(i * 1.9) * 0.33, 0.42, Math.cos(i * 1.9) * 0.33]); } },
  obraz: { ikona: "🖼️", nazwa: "Pejzaż", cena: 180, urok: 3, r: 0.45, od: 1, sciana: true, buduj: (b2) => { b2.dodaj(kostka(1.1, 0.8, 0.07), ZLOTO, [0, 1.35, 0]).dodaj(deska(0.94, 0.64, 0.05), "#9ac4dc", [0, 1.35, 0.02]).dodaj(deska(0.94, 0.22, 0.05), "#5f8a42", [0, 1.14, 0.023]).dodaj(plyta([[-0.3, -0.1], [0.05, 0.2], [0.35, -0.1]], 0.05), "#8a94a4", [0.05, 1.33, 0.022]).dodaj(walec(0.07, 0.07, 0.05, 16), "#ffe08a", [-0.28, 1.53, 0.024], [Math.PI / 2, 0, 0]); } },
  portret: { ikona: "🖼️", nazwa: "Stary portret", cena: 900, urok: 6, r: 0.4, od: 2, sciana: true, buduj: (b2) => { b2.dodaj(kostka(0.85, 1.1, 0.08), DREWNO_CIEMNE, [0, 1.3, 0]).dodaj(deska(0.68, 0.92, 0.05), "#3a3440", [0, 1.3, 0.025]).dodaj(kula(0.13, 1), "#d8b090", [0, 1.42, 0.05], [], [0.9, 1.1, 0.2]).dodaj(kula(0.25, 1), "#7a3040", [0, 1.05, 0.045], [], [1, 0.8, 0.12]).dodaj(kula(0.15, 1), "#5a3c28", [0, 1.5, 0.045], [], [1, 0.7, 0.15]); } },
  poroze: { ikona: "🦌", nazwa: "Poroże", cena: 700, urok: 4, r: 0.4, od: 2, sciana: true, buduj: (b2) => { b2.dodaj(kula(0.24, 1), DREWNO_MEBLI, [0, 1.25, 0], [], [0.9, 1.2, 0.2]); for (const x of [-1, 1]) { b2.dodaj(obly([[x * 0.05, 1.3, 0.05, 0.04], [x * 0.28, 1.45, 0.2, 0.035], [x * 0.42, 1.8, 0.16, 0.008]], 7), "#d8c8a4"); for (const [q, y] of [[0.24, 1.42], [0.36, 1.62]]) b2.dodaj(obly([[x * q, y, 0.18, 0.028], [x * (q - 0.1), y + 0.24, 0.24, 0.006]], 6), "#d8c8a4"); } } },
  tarcza: { ikona: "🛡️", nazwa: "Herb na ścianę", cena: 1800, urok: 7, r: 0.4, od: 3, sciana: true, buduj: (b2) => { for (const k of [-1, 1]) b2.dodaj(kostka(0.06, 1.35, 0.04), "#b8c0c8", [0, 1.35, 0.01], [0, 0, k * 0.8]).dodaj(kostka(0.26, 0.06, 0.06), ZLOTO, [k * 0.36, 0.98, 0.02], [0, 0, k * 0.8]); b2.dodaj(plyta([[-0.34, 0.36], [0.34, 0.36], [0.32, -0.08], [0, -0.44], [-0.32, -0.08]], 0.08), ZLOTO, [0, 1.35, 0.06]).dodaj(plyta([[-0.28, 0.3], [0.28, 0.3], [0.26, -0.06], [0, -0.36], [-0.26, -0.06]], 0.1), "#2f5a8a", [0, 1.35, 0.07]).dodaj(kula(0.12, 1), ZLOTO, [0, 1.4, 0.12], [], [1, 1, 0.3]); } },
  kinkiet: { ikona: "🔥", nazwa: "Kinkiet", cena: 150, urok: 3, r: 0.25, od: 1, sciana: true, buduj: (b2, s) => { b2.dodaj(kostka(0.16, 0.3, 0.06), DREWNO_CIEMNE, [0, 1.3, 0]).dodaj(obly([[0, 1.28, 0.02, 0.03], [0, 1.24, 0.18, 0.03], [0, 1.36, 0.24, 0.025]], 7), ZLOTO).dodaj(walec(0.08, 0.04, 0.08), ZLOTO, [0, 1.4, 0.24]); plomyk(s, 0, 1.43, 0.24, 1.3); } },
};
const MEBLE_NA_START = [["lozko", -4, -2.6, 0], ["kominek", 3.2, -3.4, 0], ["stol", 2.6, 0.9, 0], ["stolek", 1.4, 0.9, Math.PI / 2], ["dywan", -0.6, 0.2, 0], ["donica", -4.4, 3.3, 0]];

// Dawne zapisy nie mają mebli, więc dostają wyposażenie na start przy pierwszym wejściu.
function mebleDomu() { if (miejsce?.cudzy) return miejsce.cudzy.dom.meble; const d = postac.dom; d.schowek ||= {}; d.wystroj ||= { sciany: "kremowa", podloga: "dab" }; return (d.meble ||= MEBLE_NA_START.map(([co, x, z, kat]) => ({ co, x, z, kat }))); }
const wWnetrzu = () => miejsce?.rodzaj === "dom";
const stopienTu = () => (miejsce?.cudzy || postac).dom.stopien, pokojeDomu = () => POKOJE.filter((p) => p[5] <= stopienTu()), drzwiDomu = () => DRZWI_DOMU.filter((d) => d[3] <= stopienTu());
// Powtórzenia tego samego mebla dają coraz mniej uroku, więc opłaca się różnorodność.
function urokDomu() {
  const ile = {};
  for (const m of mebleDomu()) if (MEBLE[m.co]) ile[m.co] = (ile[m.co] || 0) + 1;
  return Math.round(Object.entries(ile).reduce((s, [co, n]) => s + MEBLE[co].urok * (1 + 0.25 * (Math.min(n, 5) - 1)), 0));
}
// Im przytulniej, tym dłużej działa wypoczynek: najwyżej dwa razy dłużej.
const czasWypoczynku = () => Math.round(stopienDomu().wypoczynek * (1 + Math.min(1, urokDomu() / 120) + (maCharakter("Sypialnia") ? 0.25 : 0)) / 60) * 60;

// ---------- Ściany i ruch ----------

// Pokoje to prostokąty, a drzwi to małe prostokąty, które je łączą.
function pilnujPokoi(o, r) {
  let naj = null, ile = Infinity;
  for (const [x1, z1, x2, z2] of miejsce.pokoje) { const x = ogranicz(o.x, x1 + r, x2 - r), z = ogranicz(o.z, z1 + r, z2 - r), d = Math.hypot(o.x - x, o.z - z); if (d < ile) { ile = d; naj = [x, z]; } }
  [o.x, o.z] = naj;
}
const wPokojach = (x, z, r) => miejsce.pokoje.some(([x1, z1, x2, z2]) => x > x1 + r && x < x2 - r && z > z1 + r && z < z2 - r);
const pokojW = (x, z) => pokojeDomu().find(([, x1, z1, x2, z2]) => x > x1 - 0.2 && x < x2 + 0.2 && z > z1 - 0.2 && z < z2 + 0.2) || POKOJE[0];

// ---------- Budowa ----------

// cudzy: { nr, imie, dom } przy odwiedzinach u znajomego (wspolna-kraina.js). Wtedy niczego nie można ruszać.
function wejdzDoDomu(gdzie = null, cudzy = null) {
  if (!cudzy && !mamDom() || wyprawa || odlozonaPostac || podopieczny) return;
  odlozPrzymiarke(); if (!cudzy) mebleDomu(); posprzatajWalke(); usunMiejsce();
  if (automat) { automat = false; autoAtak = true; }
  zbudujWnetrze(cudzy);
  { const z0 = [1.6, 0.8, 0, 2].find((z) => wolneMiejsce(0, z, 0.45)) ?? 2.6; postawBohatera(gdzie?.x ?? 0, gdzie?.z ?? z0, gdzie?.kat ?? Math.PI); }
  Object.assign(widok, { x: bohater.x, z: bohater.z, y: bohater.y });
  odswiezZadania(); zapiszGre();
}
function zbudujWnetrze(cudzy = null) {
  miejsce = { cudzy };
  const { sciany, podloga } = (cudzy || postac).dom.wystroj, grupa = new THREE.Group(), pok = pokojeDomu(), drzwi = drzwiDomu(), b2 = new Bryla(), s = new Bryla(), los = losowanie(19), kSciany = (SCIANY[sciany] || SCIANY.kremowa)[1], kPodlogi = (PODLOGI[podloga] || PODLOGI.dab)[1], odcien = (k, m = 0.16) => barwa(k).multiplyScalar(1 - m / 2 + los() * m).getStyle();
  miejsce = { rodzaj: "dom", cudzy, kraina: "poludnie", grupa, strefy: [], przeszkody: new Map(), kolumny: [], wysokosc: () => 0, granica: 17, doZwolnienia: [], bramy: [], npc: [],
    pokoje: [...pok.map((p) => p.slice(1, 5)), ...drzwi.map(([x, z, bok]) => (bok ? [x - 1.6, z - 1, x + 1.6, z + 1] : [x - 1, z - 1.6, x + 1, z + 1.6]))] };
  ustawKlimat({ niebo: "#1c1512", mgla: [34, 80], swiatlo: ["#ffeed4", "#6a5240", 1.9], slonce: ["#ffdcaa", 2.1] }, true);
  lampaBohatera.intensity = 14;
  // Ściany z każdej z czterech stron to osobne bryły, bo te od strony kamery znikają (schowajSciany).
  const strony = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([nx, nz]) => ({ nx, nz, b2: new Bryla(), s: new Bryla() }));
  const kafle = podloga === "kafle" || podloga === "marmur", W = 2.3;
  for (const [, x1, z1, x2, z2] of pok) {
    b2.dodaj(deska(x2 - x1 + 0.4, 0.2, z2 - z1 + 0.4), "#3a2c22", [(x1 + x2) / 2, -0.13, (z1 + z2) / 2]);
    if (kafle) for (let x = x1; x < x2 - 0.01; x++) for (let z = z1; z < z2 - 0.01; z++) b2.dodaj(deska(Math.min(1, x2 - x) - 0.03, 0.06, Math.min(1, z2 - z) - 0.03), (Math.round(x - x1) + Math.round(z - z1)) % 2 ? odcien(kPodlogi, 0.08) : barwa(kPodlogi).multiplyScalar(0.72).getStyle(), [x + Math.min(1, x2 - x) / 2, -0.01, z + Math.min(1, z2 - z) / 2]);
    else for (let z = z1, r = 0; z < z2 - 0.01; z += 0.5, r++) for (let x = x1 - (r % 3) * 0.8; x < x2; x += 2.5) { const a = Math.max(x, x1), c1 = Math.min(x + 2.48, x2); if (c1 > a) b2.dodaj(deska(c1 - a, 0.06, 0.48), odcien(kPodlogi, 0.24), [(a + c1) / 2, -0.01, z + 0.25]); }
    // Każda ściana ma przerwy tam, gdzie są drzwi.
    for (const [bok, stala, od, doIlu, na] of [[false, z1, x1, x2, -1], [false, z2, x1, x2, 1], [true, x1, z1, z2, -1], [true, x2, z1, z2, 1]]) {
      const przerwy = drzwi.filter(([x, z, b1]) => b1 === bok && Math.abs((bok ? x : z) - stala) < 0.5 && (bok ? z : x) > od && (bok ? z : x) < doIlu).map(([x, z]) => (bok ? z : x)).sort((a, q) => a - q), konce = [od - 0.2, ...przerwy.flatMap((p) => [p - 1.05, p + 1.05]), doIlu + 0.2];
      const sciana = strony.find((x) => (bok ? x.nx : x.nz) === na), kawal = (a, q, y, wys, gr, kolor, wsun = 0, gdzie = sciana.b2) => { const sr = (a + q) / 2, k = stala + na * (0.1 - wsun); gdzie.dodaj(deska(bok ? gr : q - a, wys, bok ? q - a : gr), kolor, bok ? [k, y, sr] : [sr, y, k]); };
      for (let i = 0; i < konce.length; i += 2) {
        const [a, q] = [konce[i], konce[i + 1]];
        if (sciany === "kamien" || sciany === "drewno") for (let y = 0.05; y < W - 0.05; y += 0.375) for (let t = a - (Math.round(y * 8) % 2) * 0.5; t < q; t += 1) { const p1 = Math.max(a, t), p2 = Math.min(q, t + 0.985); if (p2 > p1) kawal(p1, p2, y + 0.18, 0.36, 0.2, odcien(kSciany, 0.26)); }
        else { kawal(a, q, W / 2, W, 0.2, kSciany); kawal(a, q, 0.42, 0.84, 0.05, barwa(DREWNO_CIEMNE).multiplyScalar(1.25).getStyle(), 0.12); kawal(a, q, 0.87, 0.08, 0.09, DREWNO_CIEMNE, 0.12); }
        kawal(a, q, 0.08, 0.18, 0.26, DREWNO_CIEMNE, 0, b2); kawal(a, q, W + 0.05, 0.14, 0.3, DREWNO_CIEMNE);
      }
      for (const p of przerwy) for (const k of [-1.05, 1.05]) kawal(p + k - 0.09, p + k + 0.09, W / 2, W, 0.3, DREWNO_CIEMNE);
      // Okna na zewnętrznych ścianach z tyłu i z boków.
      const sasiad = pok.some(([, a, b1, c1, d]) => (bok ? (na < 0 ? Math.abs(c1 - stala) < 0.6 : Math.abs(a - stala) < 0.6) && b1 < doIlu && d > od : (na < 0 ? Math.abs(d - stala) < 0.6 : Math.abs(b1 - stala) < 0.6) && a < doIlu && c1 > od));
      if (!sasiad && !(na > 0 && !bok)) for (const t of [0.3, 0.7]) { const sr = od + (doIlu - od) * t, w = stala + na * -0.02; sciana.s.dodaj(deska(bok ? 0.04 : 1, 0.95, bok ? 1 : 0.04), "#bcd8ec", bok ? [w, 1.45, sr] : [sr, 1.45, w]); for (const [q, y, sz, wy] of [[-0.54, 1.45, 0.1, 1.1], [0.54, 1.45, 0.1, 1.1], [0, 1.98, 1.18, 0.1], [0, 0.95, 1.24, 0.12], [0, 1.45, 0.05, 0.95], [0, 1.45, 1, 0.05]]) sciana.b2.dodaj(deska(bok ? 0.12 : sz, wy, bok ? sz : 0.12), DREWNO_CIEMNE, bok ? [w, y, sr + q] : [sr + q, y, w]); }
    }
  }
  // Drzwi wyjściowe i wycieraczka.
  const front = strony[1].b2; front.dodaj(kostka(1.5, 2.1, 0.1), DREWNO_CIEMNE, [0, 1.05, 3.98]); for (let i = 0; i < 4; i++) front.dodaj(kostka(0.3, 1.9, 0.08), odcien("#8a5f3c"), [-0.47 + i * 0.31, 0.98, 3.93]);
  front.dodaj(kula(0.06), ZLOTO, [0.42, 1, 3.86]); b2.dodaj(deska(1.3, 0.03, 0.7), "#7a6a4a", [0, 0.04, 3.4]);
  dodajBryle(b2, s, 0, 0);
  miejsce.sciany = strony.map((x) => ({ nx: x.nx, nz: x.nz, g: dodajBryle(x.b2, x.s, 0, 0) }));
  scena.add(grupa);
  rysujMeble();
  if (!cudzy) { posadzGoscia(); odswiezLokatorow(); }
}

// Ściana między kamerą a pokojem znika razem z tym, co na niej wisi. Zostaje po niej niska listwa.
function schowajSciany() {
  const kx = Math.sin(widok.kat), kz = Math.cos(widok.kat), widoczna = (nx, nz) => nx * kx + nz * kz < 0.3;
  for (const x of miejsce.sciany) x.g.visible = widoczna(x.nx, x.nz);
  for (const g of miejsce.mebleGrupa.children) if (g.userData.sciana) g.visible = widoczna(-Math.sin(g.rotation.y), -Math.cos(g.rotation.y));
}

// ---------- Meble ----------

// Kształt mebla powstaje raz i zostaje do końca gry, więc nie zwalniamy go razem z miejscem.
const ksztaltyMebli = {};
function modelMebla(co) {
  const wersja = MEBLE[co].zKolekcji ? co + kolekcjaDomu() : co; // gablota wygląda inaczej z każdym nowym trofeum
  const k = (ksztaltyMebli[wersja] ||= (() => { const b2 = new Bryla(), s = new Bryla(); MEBLE[co].buduj(b2, s); return [[b2.siatka(), MATERIAL], [s.siatka(), MATERIAL_SWIATLA]].filter(([x]) => x); })()), g = new THREE.Group();
  for (const [siatka, mat] of k) { const m = new THREE.Mesh(siatka, mat); if (mat === MATERIAL) m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
function ustawModelMebla(g, m) { g.position.set(m.x, 0, m.z); g.rotation.y = m.kat; }
function rysujMeble() {
  if (miejsce.mebleGrupa) miejsce.grupa.remove(miejsce.mebleGrupa);
  miejsce.mebleGrupa = new THREE.Group(); miejsce.grupa.add(miejsce.mebleGrupa); miejsce.przeszkody.clear();
  for (const m of mebleDomu()) {
    if (!MEBLE[m.co]) continue;
    const g = modelMebla(m.co); ustawModelMebla(g, m); g.userData.sciana = Boolean(MEBLE[m.co].sciana); miejsce.mebleGrupa.add(g);
    if (MEBLE[m.co].r && !MEBLE[m.co].sciana) dodajPrzeszkode(m.x, m.z, MEBLE[m.co].r);
  }
}

// ---------- Ustawianie ----------

let przymiarka = null; // { co, obrot, dawny, g, x, z, kat, dobrze, punkt }: mebel, który gracz właśnie trzyma. dawny: skąd go podniósł, punkt: gdzie leży, gdy przesuwa go palec albo mysz.
const zajmuje = (co) => MEBLE[co].r || MEBLE[co].zajmuje;
// Warstwy nie przeszkadzają sobie nawzajem: dywan, meble na podłodze i rzeczy na ścianie.
const warstwa = (co) => (MEBLE[co].sciana ? 2 : MEBLE[co].r ? 1 : 0);
function mebelPasuje(p) {
  const { x, z, co } = p, r = zajmuje(co);
  if (mebleDomu().some((m) => MEBLE[m.co] && warstwa(m.co) === warstwa(co) && Math.hypot(m.x - x, m.z - z) < zajmuje(m.co) + r - (warstwa(co) ? 0.15 : 0.9))) return false;
  if (!warstwa(co)) return true;
  // Przejścia zostają wolne, także te, które powstaną po rozbudowie.
  if ([...DRZWI_DOMU, [WEJSCIE_DOMU.x, WEJSCIE_DOMU.z]].some(([a, q]) => Math.hypot(a - x, q - z) < r + (warstwa(co) === 2 ? 0.85 : 0.95))) return false;
  // Przeciągany mebel odsuwa bohatera sam.
  return warstwa(co) === 2 || Boolean(p.punkt) || odleglosc(bohater, p) > r + 0.35;
}
function zacznijPrzymiarke(co, dawny = null) {
  if (okno) zamknijOkno();
  odlozPrzymiarke();
  przymiarka = { co, dawny, obrot: 0, g: modelMebla(co) };
  if (dawny) { postac.dom.meble = mebleDomu().filter((m) => m !== dawny); rysujMeble(); }
  miejsce.grupa.add(przymiarka.g); ruszPrzymiarke();
}
// Mebel stoi przed bohaterem i jest zwrócony do niego przodem, więc ustawia się go, chodząc po pokoju.
function ruszPrzymiarke() {
  const p = przymiarka, b2 = p?.punkt ? { ...p.punkt, kat: p.katStart ??= bohater.kat } : bohater;
  if (!p) return;
  const { sciana } = MEBLE[p.co], r = zajmuje(p.co), [, x1, z1, x2, z2] = pokojW(b2.x, b2.z), d = p.punkt ? 0 : sciana ? 1.6 : r + 0.95, x = b2.x + Math.sin(b2.kat) * d, z = b2.z + Math.cos(b2.kat) * d;
  if (sciana) {
    const m = [[x - x1, x1 + 0.08, z, Math.PI / 2], [x2 - x, x2 - 0.08, z, -Math.PI / 2], [z - z1, x, z1 + 0.08, 0], [z2 - z, x, z2 - 0.08, Math.PI]].sort((a, q) => a[0] - q[0])[0];
    [, p.x, p.z, p.kat] = m;
    if (Math.abs(Math.sin(p.kat)) > 0.5) p.z = ogranicz(p.z, z1 + r + 0.15, z2 - r - 0.15); else p.x = ogranicz(p.x, x1 + r + 0.15, x2 - r - 0.15);
  } else {
    const brzeg = Math.min(r, 0.75) + 0.05;
    p.kat = p.dawny && p.punkt ? p.dawny.kat + p.obrot : Math.round((b2.kat + Math.PI) / (Math.PI / 2)) * (Math.PI / 2) + p.obrot;
    p.x = ogranicz(Math.round(x * 5) / 5, x1 + brzeg, x2 - brzeg); p.z = ogranicz(Math.round(z * 5) / 5, z1 + brzeg, z2 - brzeg);
  }
  p.dobrze = mebelPasuje(p);
  ustawModelMebla(p.g, p); p.g.position.y = warstwa(p.co) === 1 ? 0.06 + Math.sin(czasGry * 5) * 0.04 : 0.02;
}
function obrocMebel() { if (przymiarka) { przymiarka.obrot += Math.PI / 4; zagrajDzwiek("litera"); } }
function postawPrzymiarke() {
  const p = przymiarka, { schowek, meble } = postac.dom, { cena, nazwa } = MEBLE[p.co];
  if (!p.dobrze) return napisNad(bohater, "Tu się nie zmieści", "#ff9a8a", 15);
  if (!p.dawny) {
    if (meble.length >= MEBLI_W_DOMU[postac.dom.stopien]) return napisNad(bohater, "Dom jest pełny", "#ff9a8a", 15);
    if (schowek[p.co]) { if (!--schowek[p.co]) delete schowek[p.co]; } else { if (postac.zloto < cena) return napisNad(bohater, "Za mało złota", "#ff9a8a", 15); postac.zloto -= cena; }
  }
  meble.push({ co: p.co, x: Math.round(p.x * 100) / 100, z: Math.round(p.z * 100) / 100, kat: Math.round(p.kat * 1000) / 1000 });
  miejsce.grupa.remove(p.g); przymiarka = null;
  rysujMeble(); zapiszGre(); pokazZmianyGosciom(); zagrajDzwiek("moneta"); rozprysnij(p.x, 0.4, p.z, "dym", 8, 2);
  napisNad(bohater, `${nazwa} stoi`, "#a8ffb8", 14);
}
// ---------- Przeciąganie palcem albo myszą ----------

// Mebel leci za palcem. Podniesiony z podłogi staje tam, gdzie go puszczono, a nowy czeka na przycisk „Postaw”, bo dopiero wtedy się płaci.
let ciagnie = null; // { nr: palec, m: dotknięty mebel, x, y, dx, dz, ruszony }
const promienPodlogi = new THREE.Raycaster(), PLASZCZYZNA_PODLOGI = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function punktPodlogi(z) {
  const r = element("swiat").getBoundingClientRect(), v = new THREE.Vector3();
  promienPodlogi.setFromCamera(new THREE.Vector2((z.clientX - r.left) / r.width * 2 - 1, 1 - (z.clientY - r.top) / r.height * 2), kamera);
  return promienPodlogi.ray.intersectPlane(PLASZCZYZNA_PODLOGI, v) && { x: v.x, z: v.z };
}
function chwycMebel(z) {
  if (!wWnetrzu() || miejsce.cudzy || okno || trwaScena || ciagnie || z.button > 0) return false;
  const p = punktPodlogi(z);
  if (!p) return false;
  let m = null;
  if (przymiarka) { promienPodlogi.intersectObject(przymiarka.g, true).length || odleglosc(przymiarka, p) < zajmuje(przymiarka.co) + 0.6 ? m = przymiarka : 0; }
  else {
    // Palec trafia w bryłę mebla, a nie w podłogę pod nim, więc wysokie i wiszące rzeczy też da się złapać.
    const trafiony = promienPodlogi.intersectObjects(miejsce.mebleGrupa.children.filter((g) => g.visible), true)[0]?.object.parent;
    m = trafiony && mebleDomu().find((x) => MEBLE[x.co] && Math.abs(x.x - trafiony.position.x) + Math.abs(x.z - trafiony.position.z) < 0.01);
  }
  if (!m) return false;
  ciagnie = { nr: z.pointerId, m, x: z.clientX, y: z.clientY, dx: m.x - p.x, dz: m.z - p.z, ruszony: false };
  return true;
}
function ciagnijMebel(z) {
  const c1 = ciagnie;
  if (c1?.nr !== z.pointerId) return;
  if (!wWnetrzu()) return void (ciagnie = null);
  if (!c1.ruszony) { if (Math.hypot(z.clientX - c1.x, z.clientY - c1.y) < 9) return; c1.ruszony = true; if (c1.m !== przymiarka) zacznijPrzymiarke(c1.m.co, c1.m); }
  const p = punktPodlogi(z);
  if (!p || !przymiarka) return;
  // Punkt zawsze zostaje w którymś pokoju.
  const q = { x: p.x + c1.dx, z: p.z + c1.dz };
  if (wPokojach(q.x, q.z, 0)) przymiarka.punkt = q;
  ruszPrzymiarke();
}
// Po puszczeniu palca przeglądarka dosyła jeszcze kliknięcie. Bez tego trafiałoby w przycisk okna, które właśnie się otworzyło.
function pominKlik() {
  const pomin = (z) => { z.stopImmediatePropagation(); z.preventDefault(); };
  document.addEventListener("click", pomin, { capture: true, once: true });
  setTimeout(() => document.removeEventListener("click", pomin, true), 400);
}
function puscMebel(z) {
  const c1 = ciagnie;
  if (c1?.nr !== z.pointerId) return;
  ciagnie = null;
  if (!c1.ruszony) { if (c1.m !== przymiarka && mebleDomu().includes(c1.m)) { if (z.pointerType === "touch") pominKlik(); rozmowaMebla(c1.m); } return; }
  if (przymiarka?.dawny && przymiarka.dobrze) postawPrzymiarke();
}

// Rezygnacja: podniesiony mebel wraca na dawne miejsce.
function odlozPrzymiarke() {
  if (!przymiarka) return;
  const p = przymiarka; przymiarka = null;
  if (p.dawny) postac.dom.meble.push(p.dawny);
  if (wWnetrzu()) { miejsce.grupa.remove(p.g); rysujMeble(); }
}
function schowajMebel(m) {
  postac.dom.meble = mebleDomu().filter((x) => x !== m); postac.dom.schowek[m.co] = (postac.dom.schowek[m.co] || 0) + 1;
  rysujMeble(); zapiszGre(); pokazZmianyGosciom(); zagrajDzwiek("skrzynia");
}
function wyjdzZDomu() {
  odlozPrzymiarke();
  const skad = miejsce.cudzy?.skad;
  if (!skad) return wrocDoDomu(true);
  zamknijOkno(); wejdzDoKrainy(skad.kraina); postawBohatera(skad.x, skad.z, bohater.kat); Object.assign(widok, { x: skad.x, z: skad.z, y: bohater.y });
}

// Co gracz może zrobić we wnętrzu klawiszem E.
function wnetrzeObok() {
  if (przymiarka) return { opis: przymiarka.dobrze ? `Postaw: ${MEBLE[przymiarka.co].nazwa}` : "Tu się nie zmieści", zrob: postawPrzymiarke };
  if (odleglosc(bohater, WEJSCIE_DOMU) < 1.5) return { opis: "Wyjdź na dwór", zrob: wyjdzZDomu };
  if (wSiedzibie()) return siedzibaObok();
  if (miejsce.cudzy) return null;
  const m = mebleDomu().filter((x) => MEBLE[x.co] && odleglosc(x, bohater) < zajmuje(x.co) + (MEBLE[x.co].r ? 0.95 : -0.2)).sort((x, y) => (warstwa(y.co) > 0) - (warstwa(x.co) > 0) || odleglosc(x, bohater) - odleglosc(y, bohater))[0];
  // Gość ustępuje meblowi, przy którym gracz stoi bliżej.
  const n = miejsce.npc.slice().sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater))[0];
  if (n && odleglosc(n, bohater) < 2.4 && (!m || odleglosc(n, bohater) <= odleglosc(m, bohater))) return { opis: `Porozmawiaj: ${n.nazwa}`, zrob: () => { zagrajDzwiek("moneta"); n.otworz(); } };
  return m ? { opis: MEBLE[m.co].sen ? "Łóżko: odpocznij albo przestaw" : MEBLE[m.co].nazwa, zrob: () => rozmowaMebla(m) } : null;
}
function rozmowaMebla(m) {
  const o = MEBLE[m.co];
  pokazRozmowe(`${o.ikona} ${o.nazwa}`, [`Dodaje ${o.urok} do uroku domu.`, o.zKolekcji ? el("p", `Stoi tu: ${nazwyKolekcji(o.nr, kolekcjaDomu()[o.nr]).join(", ") || "na razie nic"}.`) : null, o.sen ? `Po odpoczynku przez ${czasWypoczynku() / 60} minut gry zdobywasz o ${Math.round(naukaDomu() * 100)}% więcej doświadczenia.` : null], [...(UZYCIE_MEBLA[m.co] ? [UZYCIE_MEBLA[m.co]] : []), ...(o.sen ? [["Odpocznij do rana", () => odpocznij(7)], ["Odpocznij do nocy", () => odpocznij(22)]] : []), ["Przestaw", () => zacznijPrzymiarke(m.co, m)], ["Schowaj", () => { schowajMebel(m); zamknijOkno(); }]]);
}

// ---------- Okno urządzania ----------

function rozmowaMebli() {
  const { schowek, stopien, wystroj } = postac.dom, ile = mebleDomu().length, pelno = ile >= MEBLI_W_DOMU[stopien];
  const kafel = (co, ma) => { const o = MEBLE[co]; return el("div", "", "kafel" + (ma ? " mam" : ""), [el("strong", `${o.ikona} ${o.nazwa}${ma ? ` ×${ma}` : ""}`), el("small", `Urok +${o.urok}${o.sciana ? ", na ścianę" : ""}`), guzik(o.od > stopien ? `Od: ${DOM.stopnie[o.od - 1].nazwa}` : ma ? "Ustaw" : `Kup · ${liczba(o.cena)} zł`, () => zacznijPrzymiarke(co), o.od > stopien || pelno || !ma && postac.zloto < o.cena)]); };
  const wybor = (lista, pole) => el("div", "", "wybor", Object.entries(lista).map(([id, [nazwa, kolor]]) => { const b2 = guzik(nazwa, () => zmienWystroj(pole, id), wystroj[pole] === id || postac.zloto < CENA_WYSTROJU); b2.style.borderLeft = `14px solid ${kolor}`; return b2; }));
  const mam = Object.keys(schowek).filter((co) => MEBLE[co]), lista = Object.keys(MEBLE).filter((co) => !MEBLE[co].zBossa && !MEBLE[co].zKolekcji && !MEBLE[co].zDomu).sort((x, y) => MEBLE[x].od - MEBLE[y].od || MEBLE[x].cena - MEBLE[y].cena);
  pokazRozmowe("Urządzanie domu", [`Urok domu: ${urokDomu()}. Meble: ${ile} z ${MEBLI_W_DOMU[stopien]}. Masz ${liczba(postac.zloto)} zł.`, el("p", "Mebel przeciągniesz palcem albo myszą, a gdy go nie dotykasz, niesiesz go przed sobą. Stojące meble też można przeciągać. Za mebel płacisz dopiero wtedy. Różne meble dają więcej uroku niż kilka takich samych, a im więcej uroku, tym dłużej działa wypoczynek.", "ciche"),
    mam.length ? el("h3", "W schowku") : null, mam.length ? el("div", "", "kafle", mam.map((co) => kafel(co, schowek[co]))) : null,
    el("h3", "Sklep z meblami"), el("div", "", "kafle", lista.map((co) => kafel(co, 0))),
    el("h3", `Zdobycze: ${zdobycze().filter(mamMebel).length} z ${zdobycze().length}`), el("p", "Tych mebli nie da się kupić. Oddają je bossowie lochów, a czasem przynoszą je goście.", "ciche"), el("div", "", "kafle", zdobycze().map((co) => el("div", "", "kafel" + (mamMebel(co) ? " mam" : ""), [el("strong", `${MEBLE[co].ikona} ${MEBLE[co].nazwa}`), el("small", `Urok +${MEBLE[co].urok}`), el("small", mamMebel(co) ? "✔ Zdobyty" : `Boss: ${LOCHY[MEBLE[co].zBossa].nazwa}`)]))),
    el("h3", `Ściany (${CENA_WYSTROJU} zł)`), wybor(SCIANY, "sciany"), el("h3", `Podłoga (${CENA_WYSTROJU} zł)`), wybor(PODLOGI, "podloga")], []);
}
function zmienWystroj(pole, id) {
  if (postac.zloto < CENA_WYSTROJU) return;
  postac.zloto -= CENA_WYSTROJU; postac.dom.wystroj[pole] = id;
  const { x, z, kat } = bohater;
  zamknijOkno(); wejdzDoDomu({ x, z, kat }); pokazZmianyGosciom(); zagrajDzwiek("moneta");
}

// ---------- Co klatkę i przyciski ----------

function ruszWnetrze(krok) {
  if (!wWnetrzu()) { if (przymiarka) odlozPrzymiarke(); return; }
  ruszPrzymiarke(); ruszGoscia(krok); ruszLokatorow(krok);
}
function odswiezPrzyciskiDomu() {
  const w = wWnetrzu() && !okno, p = Boolean(przymiarka), u = Boolean(miejsce.cudzy);
  ustaw(element("dom-przyciski"), "ukryte", !w);
  if (!w) return;
  for (const [id, widac1] of [["dom-urzadz", !p && !u], ["dom-zarzadzaj", !p && !u], ["dom-ksiega", !p && !wSiedzibie()], ["dom-wyjdz", !p], ["dom-obroc", p && !MEBLE[przymiarka.co].sciana], ["dom-odloz", p]]) ustaw(element(id), "ukryte", !widac1);
}
function rysujPlanDomu(p, X, Z, skala, opisy) {
  for (const [x1, z1, x2, z2] of miejsce.pokoje) { p.fillStyle = "#a88a62"; p.fillRect(X(x1), Z(z1), (x2 - x1) * skala, (z2 - z1) * skala); }
  for (const m of mebleDomu()) if (MEBLE[m.co]) { const { r, sciana } = MEBLE[m.co]; p.fillStyle = sciana ? "#d8a848" : r ? "#5c3c26" : "#8a4a44"; p.beginPath(); p.arc(X(m.x), Z(m.z), (sciana ? 0.2 : zajmuje(m.co) * 0.8) * skala, 0, 7); p.fill(); }
  podpis(p, "🚪", X(0), Z(4) + 4, "#ffffff", opisy ? 18 : 13);
  if (opisy) for (const [nazwa, x1, z1, x2, z2] of pokojeDomu()) podpis(p, nazwaPokoju(nazwa), X((x1 + x2) / 2), Z((z1 + z2) / 2), "#ffffff", 14);
}
