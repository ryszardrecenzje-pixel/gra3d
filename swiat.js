// Świat 3D: sześć krain z miastem w środku, strefy łowów wokół niego i komnaty lochów.

// srodek: dawna granica. Dalej leżą Rubieże, czyli pas bez dróg i lochów (odkrywanie.js).
const SWIAT = { granica: 270, srodek: 215, miasto: 30, strefa: 34 };
const smukle = (a, b2, x) => { const t = ogranicz((x - a) / (b2 - a), 0, 1); return t * t * (3 - 2 * t); };
// Losowość z ziarna: ta sama kraina wygląda zawsze tak samo.
function losowanie(ziarno) {
  let a = ziarno;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const KLIMATY = {
  poludnie: { niebo: "#a9d4ea", mgla: [48, 130], trawa: ["#4c6630", "#6f8240"], swiatlo: ["#c4d8ee", "#5e5238", 1.15], slonce: ["#ffe6b8", 3.3], drzewa: [["drzewo", 1.5], ["brzoza", 0.6], ["swierk", 0.8], ["krzak", 2.2], ["paproc", 1.8], ["krzakKwitnacy", 0.7], ["skala", 0.6], ["pniak", 0.3], ["grzyb", 0.2]], barwa: "#ffffff", woda: "#3f7f94", dom: ["#d8c8a8", "#8a4630"], drobinki: ["#fff6c0", 0.2, -0.1] },
  polnoc: { niebo: "#c4d6e4", mgla: [40, 115], trawa: ["#dfe9f0", "#f6fafd"], swiatlo: ["#e6f0ff", "#8a94a8", 1.5], slonce: ["#eaf2ff", 2.2], drzewa: [["swierkSnieg", 2.4], ["swierk", 0.6], ["martwe", 0.4], ["krzakSnieg", 1.2], ["skala", 0.9], ["pniak", 0.3]], barwa: "#dfeaf4", woda: "#8ab8d0", dom: ["#8a6a4a", "#e8f0f6"], drobinki: ["#ffffff", 1.1, 1.6] },
  zaswiaty: { niebo: "#5a4a86", mgla: [40, 120], trawa: ["#8a7a9c", "#a892ac"], swiatlo: ["#d0b8ff", "#6a4a6a", 1.5], slonce: ["#ffd8f0", 2.1], drzewa: [["drzewoDuchow", 1.5], ["martwe", 0.6], ["krzakDuchow", 1.8], ["paprocDuchow", 1.3], ["krysztal", 0.4], ["skala", 0.7], ["grzyb", 0.8]], barwa: "#c8a8e8", woda: "#5a4a9a", dom: ["#cbbcd8", "#4a3a7a"], drobinki: ["#e0b8ff", 0.3, -0.5] },
  gwiazdy: { niebo: "#141634", mgla: [46, 135], trawa: ["#3a3f74", "#4d5290"], swiatlo: ["#b8c4ff", "#3a3568", 1.7], slonce: ["#fff0c0", 2.2], drzewa: [["drzewoGwiezdne", 1.3], ["krzakGwiezdny", 1.6], ["paprocDuchow", 1.1], ["krysztal", 0.7], ["skala", 0.8]], barwa: "#aab8ff", woda: "#3a5ab0", dom: ["#d8d4f0", "#b08a3a"], drobinki: ["#fff0b0", 0.15, -0.3], gwiazdy: true },
  glebia: { niebo: "#1c6a80", mgla: [30, 105], trawa: ["#3f7a68", "#5f9a7a"], swiatlo: ["#a8ecf4", "#24505a", 1.75], slonce: ["#d8fff0", 2.5], drzewa: [["wodorost", 2.6], ["koral", 1], ["koralZloty", 0.7], ["koralSiny", 0.6], ["trawaMorska", 2.4], ["muszla", 0.35], ["skala", 0.7]], barwa: "#d8fff8", woda: "#7fd8e0", dom: ["#e4d8c4", "#2f7a86"], drobinki: ["#d8fbff", 0.25, -1.3] },
};
// Ozdoby każdej strefy: [rodzaj, ile, barwa]. kaluze: kolor wody albo lawy.
const MOTYWY = {
  krypta: { posadzka: "plyty", ozdoby: [["nagrobek", 26, "#b8b4c4"], ["martwe", 9, "#ffffff"], ["kolumna", 6, "#a8a4b4"]], pochodnie: "#ffb35a" },
  jaskinia: { posadzka: "skala", ozdoby: [["grzyb", 22, "#c8b0e8"], ["skala", 14, "#8a907a"], ["kokon", 12, "#f0ecff"]], pochodnie: "#b8e08a" },
  swiatynia: { posadzka: "plyty", ozdoby: [["kolumna", 16, "#a8d0d8"], ["krysztal", 8, "#6fd8f0"], ["trzcina", 26, "#ffffff"], ["krzak", 12, "#a8e0d0"]], kaluze: "#3f9fc0", pochodnie: "#8fe0ff" },
  kuznia: { ozdoby: [["skala", 18, "#6a4a42"], ["kowadlo", 9, "#ffffff"], ["krysztal", 7, "#ff8a3c"]], kaluze: "#ff6a1c", pochodnie: "#ff7a2c" },
  twierdza: { ozdoby: [["kolumna", 14, "#7a5a64"], ["kosci", 14, "#ffffff"], ["martwe", 7, "#6a4a4a"]], kaluze: "#e0481c", pochodnie: "#ff8b5a" },
  lodowiec: { posadzka: "lod", ozdoby: [["krysztal", 22, "#a8e0ff"], ["skala", 10, "#c8dcec"]], pochodnie: "#a8e4ff" },
  las: { posadzka: "mech", ozdoby: [["martwe", 24, "#8a7a6a"], ["swierk", 16, "#8aa08a"], ["paproc", 26, "#ffffff"], ["grzyb", 12, "#d8e08a"]], pochodnie: "#d8ff9a" },
  biblioteka: { posadzka: "deski", ozdoby: [["ksiegi", 20, "#ffffff"], ["kolumna", 10, "#c8a47a"]], pochodnie: "#ffd28a" },
  tron: { posadzka: "plyty", ozdoby: [["kolumna", 16, "#6a6290"], ["krysztal", 9, "#a890ff"], ["nagrobek", 10, "#7a7498"]], pochodnie: "#b8a8ff" },
  wydmy: { posadzka: "piasek", ozdoby: [["krysztal", 16, "#ffd08a"], ["skala", 12, "#d8b080"], ["kosci", 9, "#ffffff"]], pochodnie: "#ffe0a0" },
  ogrody: { posadzka: "mech", ozdoby: [["kwiat", 26, "#ffffff"], ["wisnia", 14, "#ffffff"], ["krzakKwitnacy", 16, "#ffffff"]], pochodnie: "#ffd0f0" },
  zegar: { posadzka: "blachy", ozdoby: [["zebatka", 20, "#ffffff"], ["kolumna", 10, "#c9973a"]], pochodnie: "#ffd257" },
  pustka: { posadzka: "skala", ozdoby: [["krysztal", 20, "#8a5aff"], ["skala", 14, "#4a3a78"]], kaluze: "#5a2fd0", pochodnie: "#b08aff" },
  ksiezyc: { posadzka: "skala", ozdoby: [["skala", 22, "#c8c6d8"], ["krysztal", 9, "#c8d8ff"]], pochodnie: "#dfe6ff" },
  huta: { posadzka: "blachy", ozdoby: [["kowadlo", 14, "#ffffff"], ["krysztal", 12, "#ffd24a"], ["skala", 8, "#8a4a2a"]], kaluze: "#ffb01c", pochodnie: "#ffd24a" },
  komety: { posadzka: "skala", ozdoby: [["krysztal", 24, "#7fd0ff"], ["skala", 12, "#6a8aa8"]], pochodnie: "#8fd0ff" },
  korona: { posadzka: "plyty", ozdoby: [["kolumna", 16, "#c8b8ff"], ["krysztal", 14, "#ffe08a"]], pochodnie: "#ffe08a" },
  rafa: { posadzka: "piasek", ozdoby: [["dzwon", 12, "#ffffff"], ["koral", 18, "#ffffff"], ["koralZloty", 12, "#ffffff"], ["muszla", 8, "#ffffff"]], pochodnie: "#8ff0e0" },
  wraki: { posadzka: "deski", ozdoby: [["zebro", 14, "#ffffff"], ["kosci", 8, "#ffffff"], ["skala", 8, "#7a8a80"], ["wodorost", 14, "#ffffff"]], pochodnie: "#ffd28a" },
  row: { posadzka: "skala", ozdoby: [["skala", 18, "#4a5a78"], ["krysztal", 14, "#5ad8ff"], ["koralSiny", 14, "#ffffff"]], pochodnie: "#5ad8ff" },
  tafla: { posadzka: "lod", ozdoby: [["tafelka", 16, "#c8ecff"], ["kolumna", 14, "#a8d8f0"], ["krysztal", 8, "#e8fbff"]], pochodnie: "#c8f4ff" },
};

// Kształty ozdób. r: promień, na który nie da się wejść. swieci: bez cieniowania.
const OZDOBY = {
  drzewo: { r: 0.5, ...drzewoLisciaste(11, 3.6, 0.24, "#6a4c36", ["#40622a", "#4e7030", "#385626"], 1.75) },
  buk: { r: 0.55, ...drzewoLisciaste(23, 4.3, 0.28, "#6e5a48", ["#4a6c2e", "#5a7a36", "#3e5e2a"], 1.9) },
  klon: { r: 0.5, ...drzewoLisciaste(37, 3.4, 0.22, "#5e4632", ["#64782e", "#76843a", "#546c2e"], 1.65) },
  brzoza: { r: 0.35, ...drzewoLisciaste(51, 4.6, 0.15, "#d8d4c8", ["#6c8638", "#7c9244", "#5c7632"], 1.3) },
  wisnia: { r: 0.5, ...drzewoLisciaste(67, 3.2, 0.22, "#5a3e38", ["#f4a8cc", "#ffc4de", "#e88cb8"], 1.75) },
  drzewoDuchow: { r: 0.5, ...drzewoLisciaste(83, 3.8, 0.25, "#4a3a4a", ["#7a5ab0", "#9470c4", "#5f4a94"], 1.7) },
  drzewoGwiezdne: { r: 0.5, ...drzewoLisciaste(97, 3.7, 0.22, "#4a4a72", ["#4a90b0", "#5fb0c4", "#5a70b8"], 1.65) },
  swierk: { r: 0.45, iglasta: true, ...swierkowy(5, 5.4, ["#3c6640", "#47744a", "#325a3a"]) },
  sosna: { r: 0.45, iglasta: true, ...swierkowy(15, 6.6, ["#446e3e", "#527c46", "#3a6038"]) },
  swierkSnieg: { r: 0.45, iglasta: true, ...swierkowy(25, 5.8, ["#dfe9ee", "#5f8272", "#f4f8fb", "#4a6e60"]) },
  martwe: { r: 0.4, buduj: (b2) => { const los = losowanie(31); for (const [x, y, z] of pienZGaleziami(b2, los, 3.2, 0.22, "#6e5c4e", 6)) for (let i = 0; i < 3; i++) rura(b2, [x, y - 0.05, z], [x * 1.25 + los() - 0.5, y + 0.3 + los() * 0.6, z * 1.25 + los() - 0.5], 0.045, 0.012, "#6e5c4e", 5); } },
  krzak: { r: 0, ...krzewiasty(3, 0.75, ["#3f5e2a", "#4e6e32", "#5a7a3a"]) },
  krzakKwitnacy: { r: 0, liscie: (l) => { krzewiasty(7, 0.8, ["#40602c", "#4e7034"]).liscie(l); const los = losowanie(8); for (let i = 0; i < 22; i++) { const a = los() * 6.3, d = 0.3 + los() * 0.55; l.platek(Math.cos(a) * d, 0.55 + los() * 0.6, Math.sin(a) * d, 0.3, [los() * 6, los() * 6, 0], losowyZ(los, ["#ff9ac4", "#ffd0e0", "#fff0f4"]), [0, 0, 0], 1.15); } } },
  krzakSnieg: { r: 0, ...krzewiasty(13, 0.7, ["#e8f0f4", "#7f9c90", "#ffffff"]) },
  krzakDuchow: { r: 0, ...krzewiasty(17, 0.75, ["#6a508c", "#8a6cb0", "#a884c4"]) },
  krzakGwiezdny: { r: 0, ...krzewiasty(19, 0.75, ["#3f7a98", "#5a9ab4", "#6a78c0"]) },
  paproc: { r: 0, iglasta: true, liscie: (l) => paproc(l, ["#486a2c", "#587a36"]) },
  paprocDuchow: { r: 0, iglasta: true, liscie: (l) => paproc(l, ["#7a78c4", "#5f9ab0"]) },
  trzcina: { r: 0, buduj: (b2) => { const los = losowanie(6); for (let i = 0; i < 9; i++) { const x = (los() - 0.5) * 0.9, z = (los() - 0.5) * 0.9, h = 1 + los() * 0.8, gx = (los() - 0.5) * 0.3; rura(b2, [x, -0.1, z], [x + gx, h, z], 0.022, 0.008, "#7f9a48", 4); if (i % 2) b2.dodaj(walec(0.045, 0.045, 0.24, 7), "#6a4426", [x + gx * 0.92, h * 0.92, z]); } } },
  pniak: { r: 0.4, buduj: (b2) => { for (let i = 0; i < 5; i++) { const a = i * 1.26; rura(b2, [Math.cos(a) * 0.6, -0.1, Math.sin(a) * 0.6], [Math.cos(a) * 0.15, 0.35, Math.sin(a) * 0.15], 0.08, 0.16, "#6a4e38", 6); } b2.dodaj(walec(0.33, 0.4, 0.6, 14), "#6a4e38", [0, 0.25, 0]).dodaj(walec(0.28, 0.28, 0.03, 14), "#c8a070", [0, 0.555, 0]); } },
  skala: { r: 0.8, buduj: (b2) => b2.dodaj(glaz(0.9, 1, 4), "#a29f9c", [0, 0.32, 0], [0.2, 0.3, 0.1], [1.2, 0.85, 1]).dodaj(glaz(0.42, 5, 3), "#8f8c8a", [0.95, 0.12, 0.35]).dodaj(glaz(0.24, 8, 2), "#99968f", [0.6, 0.05, 0.85]) },
  skala2: { r: 0.8, buduj: (b2) => b2.dodaj(glaz(0.75, 12, 4), "#9a9896", [0, 0.6, 0], [0, 0, 0.25], [0.85, 1.5, 0.8]).dodaj(glaz(0.6, 15, 3), "#8c8a88", [-0.65, 0.2, 0.2]) },
  krysztal: { r: 0.5, krysztal: true, buduj: (b2) => { for (const [x, z, h, k] of [[0, 0, 2.1, 0.08], [0.36, 0.15, 1.3, -0.35], [-0.34, 0.1, 1.45, 0.32], [0.05, -0.32, 1.1, 0.1], [0.26, 0.38, 0.7, -0.5], [-0.3, -0.3, 0.8, 0.45]]) b2.dodaj(new THREE.LatheGeometry([[0, 0], [0.13, 0], [0.19, 0.72], [0, 1]].map(([r, y]) => new THREE.Vector2(r * h ** 0.5, y * h - 0.12)), 6), "#e8e8ee", [x, 0, z], [k * 0.5, x * 9, k]); } },
  grzyb: { r: 0.3, buduj: (b2) => { for (const [x, z, k] of [[0, 0, 1], [0.5, 0.2, 0.5], [-0.35, 0.35, 0.35]]) { b2.dodaj(toczony([[0, -0.05], [0.2 * k, 0], [0.13 * k, 0.35 * k], [0.12 * k, 0.8 * k], [0, 0.85 * k]]), "#efe5d6", [x, 0, z]).dodaj(toczony([[0, 0.72 * k], [0.5 * k, 0.68 * k], [0.62 * k, 0.76 * k], [0.45 * k, 1.05 * k], [0, 1.2 * k]], 18), "#9c4a30", [x, 0, z]); for (let i = 0; i < 6; i++) b2.dodaj(kula(0.07 * k, 0), "#fff4e4", [x + Math.cos(i * 1.1) * 0.36 * k, (1.06 - (i % 2) * 0.04) * k, z + Math.sin(i * 1.1) * 0.36 * k], [], [1, 0.4, 1]); } } },
  nagrobek: { r: 0.4, buduj: (b2) => b2.dodaj(kostka(0.7, 0.9, 0.2), "#a8a6b0", [0, 0.45, 0], [0.06, 0, 0.05]).dodaj(walec(0.35, 0.35, 0.2, 10), "#a8a6b0", [0, 0.9, 0], [Math.PI / 2, 0, 0]).dodaj(glaz(0.55, 3, 3), "#6e5a48", [0, 0, 0.85], [], [0.95, 0.32, 1.5]).dodaj(glaz(0.2, 5, 2), "#8f8c8a", [0.45, 0.04, 0.15]).dodaj(glaz(0.15, 6, 2), "#99968f", [-0.45, 0.03, 0.2]) },
  kolumna: { r: 0.6, buduj: (b2) => b2.dodaj(kostka(1.1, 0.3, 1.1), "#d8d6dc", [0, 0.15, 0]).dodaj(walec(0.36, 0.42, 2.7, 9), "#e8e6ec", [0, 1.6, 0]).dodaj(kostka(1, 0.28, 1), "#d8d6dc", [0, 3, 0]) },
  kokon: { r: 0.4, buduj: (b2) => b2.dodaj(kula(0.5), "#e8e4f4", [0, 0.8, 0], [0, 0, 0.15], [0.8, 1.5, 0.8]).dodaj(walec(0.02, 0.5, 0.3, 6), "#d8d4e8", [0, 0.1, 0]) },
  kowadlo: { r: 0.7, buduj: (b2) => b2.dodaj(walec(0.5, 0.6, 0.6, 8), "#6a4a34", [0, 0.3, 0]).dodaj(kostka(1.1, 0.35, 0.45), "#5a5a68", [0, 0.85, 0]).dodaj(stozek(0.2, 0.55, 5), "#5a5a68", [0.75, 0.88, 0], [0, 0, -Math.PI / 2]) },
  kosci: { r: 0, buduj: (b2) => { b2.dodaj(kula(0.28), KOSC, [0.5, 0.2, 0.3]).dodaj(kostka(0.2, 0.12, 0.2), KOSC, [0.5, 0.06, 0.5]); for (let i = 0; i < 4; i++) b2.dodaj(kolko(0.45, 0.05, Math.PI, 7), KOSC, [-0.1, 0, -0.5 + i * 0.3]); } },
  ksiegi: { r: 0.5, buduj: (b2) => { const r = ["#8d2230", "#2f5a7d", "#3f6b3a", "#6b49b8", "#a8703c"]; for (let i = 0; i < 6; i++) b2.dodaj(kostka(0.8, 0.18, 0.6), r[i % 5], [(i % 3) * 0.06, 0.1 + i * 0.19, 0], [0, i * 0.7, 0]); b2.dodaj(kostka(0.7, 0.16, 0.5), r[1], [0.9, 0.08, 0.3], [0, 0.6, 0]); } },
  kwiat: { r: 0, buduj: (b2) => { const los = losowanie(12); for (let j = 0; j < 5; j++) { const x = (los() - 0.5) * 0.9, z = (los() - 0.5) * 0.9, h = 0.5 + los() * 0.6, k = losowyZ(los, ["#ff8ac0", "#ffc0dc", "#fff0f6", "#d88aff"]); rura(b2, [x, 0, z], [x * 1.1, h, z * 1.1], 0.025, 0.018, "#5a8a3a", 5); for (let i = 0; i < 6; i++) b2.dodaj(kula(0.1, 0), k, [x * 1.1 + Math.cos(i * 1.047) * 0.13, h, z * 1.1 + Math.sin(i * 1.047) * 0.13], [0, -i * 1.047, 0.35], [1.25, 0.35, 0.8]); b2.dodaj(kula(0.075, 0), "#ffd860", [x * 1.1, h + 0.02, z * 1.1]); } } },
  zebatka: { r: 0.6, buduj: (b2) => { b2.dodaj(kolko(0.75, 0.17, Math.PI * 2, 12), "#c9973a", [0, 0.75, 0], [0, 0.4, 0]); for (let i = 0; i < 8; i++) b2.dodaj(kostka(0.24, 0.24, 0.2), "#e5b454", [Math.cos(i * 0.785) * 0.98 * Math.cos(0.4), 0.75 + Math.sin(i * 0.785) * 0.98, -Math.cos(i * 0.785) * 0.98 * Math.sin(0.4)], [0, 0.4, i * 0.785]); } },
  pochodnia: { r: 0.2, buduj: (b2) => b2.dodaj(walec(0.07, 0.09, 1.7, 5), "#5a3b26", [0, 0.85, 0]).dodaj(walec(0.2, 0.1, 0.25, 6), "#4a4458", [0, 1.75, 0]) },
  plomien: { r: 0, swieci: true, buduj: (b2) => b2.dodaj(toczony([[0, 1.82], [0.13, 1.88], [0.15, 1.98], [0.07, 2.2], [0, 2.42]]), "#ffffff").dodaj(toczony([[0, 1.84], [0.08, 1.9], [0.08, 1.98], [0, 2.16]]), "#fff6d0", [0, 0, 0.06]) },
  plot: { r: 0.7, buduj: (b2) => { for (const x of [-0.8, 0, 0.8]) b2.dodaj(walec(0.1, 0.12, 1.5, 5), "#8a6242", [x, 0.7, 0]).dodaj(stozek(0.12, 0.25, 5), "#8a6242", [x, 1.55, 0]); for (const y of [0.5, 1.05]) b2.dodaj(kostka(2.3, 0.12, 0.08), "#7a5438", [0, y, 0.08]); } },
};
// Pod jedną nazwą kryje się kilka odmian, żeby las nie wyglądał jak powielony.
const ODMIANY = { drzewo: ["drzewo", "buk", "klon"], swierk: ["swierk", "sosna"], skala: ["skala", "skala2"] };
function paproc(l, barwy) { const los = losowanie(4); for (let i = 0; i < 11; i++) l.platek(0, 0.05, 0, 0.75 + los() * 0.4, [Math.PI / 2 - 0.35 - los() * 0.4, i * 0.571 * 2, 0], barwy[i % 2], [0, -0.6, 0], 0.7 + los() * 0.3, 0); }
const MATERIAL_KRYSZTALU = dopisz(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.15, transparent: true, opacity: 0.9 }), "krysztal", (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .45;"); });
const siatkiOzdob = {};
const siatkaOzdoby = (rodzaj) => (siatkiOzdob[rodzaj] ||= (() => {
  const o = OZDOBY[rodzaj], czesci = [];
  if (o.buduj) { const b2 = new Bryla(); o.buduj(b2); czesci.push([b2.siatka(), o.swieci ? MATERIAL_SWIATLA : o.krysztal ? MATERIAL_KRYSZTALU : MATERIAL]); }
  if (o.liscie) { const l = new Listowie(); o.liscie(l); czesci.push([l.siatka(), liscieZ(!!o.iglasta)]); }
  return czesci;
})());

let scena = null, slonce = null, niebo = null, lampaBohatera = null;
let miejsce = null; // obecny świat: { rodzaj: "kraina" | "loch" | "dom", kraina, loch, grupa, strefy, przeszkody, wysokosc }

function przygotujScene() {
  scena = new THREE.Scene();
  scena.fog = new THREE.Fog("#a9d4ea", 50, 130);
  scena.background = new THREE.Color("#a9d4ea");
  niebo = new THREE.HemisphereLight("#ffffff", "#7a6a48", 1.5);
  slonce = new THREE.DirectionalLight("#fff0cc", 2.6);
  slonce.castShadow = true;
  Object.assign(slonce.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 90 });
  slonce.shadow.mapSize.set(2048, 2048);
  slonce.shadow.bias = -0.0006;
  slonce.shadow.normalBias = 0.05;
  slonce.shadow.radius = 3;
  lampaBohatera = new THREE.PointLight("#ffd8a0", 0, 16, 1.4);
  scena.add(niebo, slonce, slonce.target, lampaBohatera);
}
function ustawKlimat(k, ciemno = false) {
  scena.background.set(k.niebo);
  scena.fog.color.set(k.niebo);
  [scena.fog.near, scena.fog.far] = k.mgla;
  niebo.color.set(k.swiatlo[0]); niebo.groundColor.set(k.swiatlo[1]); niebo.intensity = k.swiatlo[2];
  slonce.color.set(k.slonce[0]); slonce.intensity = k.slonce[1];
  lampaBohatera.intensity = ciemno ? 26 : 0;
  if (rysownik) ustawOdbicia(ciemno ? barwa(k.niebo, k.slonce[0], 0.25).getStyle() : k.niebo, k.swiatlo[1], k.slonce[0]);
}

// ---------- Przeszkody ----------

const KRATKA = 6;
const kluczKratki = (x, z) => Math.floor(x / KRATKA) * 1000 + Math.floor(z / KRATKA);
function dodajPrzeszkode(x, z, r) {
  for (let i = Math.floor((x - r - 1) / KRATKA); i <= Math.floor((x + r + 1) / KRATKA); i++) for (let j = Math.floor((z - r - 1) / KRATKA); j <= Math.floor((z + r + 1) / KRATKA); j++) {
    const k = i * 1000 + j;
    if (!miejsce.przeszkody.has(k)) miejsce.przeszkody.set(k, []);
    miejsce.przeszkody.get(k).push([x, z, r]);
  }
}
// Wypycha ciało z przeszkód i pilnuje granicy świata.
function wypchnij(o, r) {
  for (const [x, z, pr] of miejsce.przeszkody.get(kluczKratki(o.x, o.z)) || []) {
    const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz) || 0.01, min = pr + r;
    if (d < min) { o.x = x + dx / d * min; o.z = z + dz / d * min; }
  }
  if (miejsce.pokoje) return pilnujPokoi(o, r);
  if (miejsce.wyspy) return pilnujBrzegu(o, r);
  if (miejsce.odcinki) return pilnujMurow(o, r);
  const d = Math.hypot(o.x, o.z), granica = miejsce.granica - r;
  if (d > granica) { o.x *= granica / d; o.z *= granica / d; }
}
const wolneMiejsce = (x, z, r) => (miejsce.pokoje ? wPokojach(x, z, r) : miejsce.odcinki ? wnetrze(x, z)[0] > r : miejsce.wyspy ? brzegWysp(x, z) > r : Math.hypot(x, z) < miejsce.granica - r) && !(miejsce.przeszkody.get(kluczKratki(x, z)) || []).some(([a, b2, pr]) => Math.hypot(a - x, b2 - z) < pr + r);

// ---------- Kraina ----------

const polozenieStrefy = (id) => ({ x: (LOCHY[id].x - 50) * 3.95, z: (LOCHY[id].y - 51) * 4.2 });
const odlegloscOdDrogi = (x, z, s) => { const t = ogranicz((x * s.x + z * s.z) / (s.x ** 2 + s.z ** 2), 0, 1); return Math.hypot(x - s.x * t, z - s.z * t); };

// Zbiera ozdoby w paczki, żeby setki drzew rysować jednym poleceniem.
function paczkaOzdob() {
  const listy = new Map();
  return {
    dodaj(kawalek, nazwa, x, z, skala, obrot, kolor) {
      if (miejsce.wyspy && !ozdobaNaWyspie(x, z, (OZDOBY[ODMIANY[nazwa]?.[0] || nazwa].r || 0) * skala)) return;
      const o = ODMIANY[nazwa], rodzaj = o ? o[Math.floor(Math.abs(x * 7.3 + z * 3.1)) % o.length] : nazwa;
      // Oszczędna grafika pomija połowę drobiazgów, ale nigdy tego, na co można wpaść.
      if (ustawienia.oszczednie && kawalek !== "miasto" && !OZDOBY[rodzaj].r && !OZDOBY[rodzaj].swieci && Math.floor(Math.abs(x * 5.1 + z * 7.7)) % 2) return;
      const k = kawalek + "|" + rodzaj;
      if (!listy.has(k)) listy.set(k, []);
      listy.get(k).push([x, miejsce.wysokosc(x, z), z, skala, obrot, kolor]);
      const { r } = OZDOBY[rodzaj];
      if (r) dodajPrzeszkode(x, z, r * skala);
    },
    gotowe(grupa) {
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), os = new THREE.Vector3(0, 1, 0), k = new THREE.Color();
      for (const [klucz, lista] of listy) {
        const rodzaj = klucz.split("|")[1], o = OZDOBY[rodzaj];
        for (const [siatka, material] of siatkaOzdoby(rodzaj)) {
          const s = new THREE.InstancedMesh(siatka, material, lista.length);
          lista.forEach(([x, y, z, skala, obrot, kolor], i) => {
            s.setMatrixAt(i, m.compose(new THREE.Vector3(x, y - 0.05, z), q.setFromAxisAngle(os, obrot), new THREE.Vector3(skala, skala * (0.9 + ((x * 13.7 + z * 5.3) % 1 + 1) % 1 * 0.25), skala)));
            s.setColorAt(i, k.set(kolor));
          });
          s.castShadow = !o.swieci && !o.bezCienia;
          s.receiveShadow = !o.swieci && !(o.liscie && material !== MATERIAL); // liście mają cieniowanie wpisane w barwy
          s.computeBoundingSphere();
          grupa.add(s); nieruchome(s);
        }
      }
    },
  };
}

function usunMiejsce() {
  if (!miejsce) return;
  scena.remove(miejsce.grupa);
  // Kształty postaci i ozdób są wspólne, więc zwalniamy tylko to, co zrobiono dla tego miejsca.
  for (const g of miejsce.doZwolnienia) g.dispose();
  miejsce.poswiata?.material.dispose();
  miejsce.grupa.traverse((o) => { if (o.isInstancedMesh) o.dispose(); else if (o.isSkinnedMesh) o.skeleton.dispose(); });
  zapomnijTrawe();
  miejsce = null;
}

function zbudujKraine(kraina) {
  usunMiejsce();
  const k = KLIMATY[kraina], los = losowanie(kraina.length * 977 + 5), grupa = new THREE.Group();
  const strefy = strefyKrainy(kraina).map((id) => ({ id, ...polozenieStrefy(id), poziom: poziomLochu(id), kolor: new THREE.Color(LOCHY[id].podloga) }));
  const pagorki = (x, z) => (Math.sin(x * 0.045 + 1) * Math.cos(z * 0.05) + Math.sin(x * 0.021 - z * 0.03 + 2) * 1.3) * 1.5;
  // Stawy w dziczy, z dala od dróg i stref.
  const stawy = [], plan = planDodatku(kraina);
  for (let i = 0; i < 600 && stawy.length < 7; i++) {
    const a = los() * 6.3, d = 48 + los() * 130, x = Math.cos(a) * d, z = Math.sin(a) * d, r = 5 + los() * 4;
    if (strefy.some((s) => Math.hypot(x - s.x, z - s.z) < SWIAT.strefa + 16 || odlegloscOdDrogi(x, z, s) < 17) || wZajetym(plan, x, z, r + 14) || stawy.some((q) => Math.hypot(x - q.x, z - q.z) < 40)) continue;
    stawy.push({ x, z, r, poziom: pagorki(x, z) - 0.2 });
  }
  const osady = zaplanujOsady(kraina, strefy, plan ? [...stawy, ...plan.zajete] : stawy, (x, z) => pagorki(x, z) * smukle(26, 52, Math.hypot(x, z)));
  osady.push(...zaplanujPolany(kraina, strefy, stawy, osady, (x, z) => pagorki(x, z) * smukle(26, 52, Math.hypot(x, z)), plan));
  for (const q of plan?.tafle || []) q.poziom = pagorki(q.x, q.z);
  const wysokosc = (x, z) => {
    const d = Math.hypot(x, z);
    let h = pagorki(x, z) * smukle(26, 52, d);
    for (const o of osady) { const q = Math.hypot(x - o.x, z - o.z); if (q < o.r + 9) h += (o.poziom - h) * (1 - smukle(o.r, o.r + 9, q)); }
    for (const s of strefy) h *= 0.25 + 0.75 * smukle(SWIAT.strefa * 0.7, SWIAT.strefa * 1.3, Math.hypot(x - s.x, z - s.z));
    for (const q of stawy) { const o = Math.hypot(x - q.x, z - q.z); if (o < q.r + 11) h = h + (q.poziom + 0.25 - h) * (1 - smukle(q.r, q.r + 11, o)) - 0.95 * (1 - smukle(q.r * 0.5, q.r + 1, o)); }
    if (plan) h = terenDodatku(plan, x, z, h);
    return kraina === "wyspy" ? h : h + smukle(SWIAT.granica + 1, SWIAT.granica + 26, d) * (15 + Math.sin(x * 0.13) * 5 + Math.cos(z * 0.17) * 5);
  };
  miejsce = { rodzaj: "kraina", kraina, grupa, strefy, stawy, osady, przeszkody: new Map(), wysokosc, granica: SWIAT.granica, doZwolnienia: [], bramy: [], npc: [], blaski: [] };
  if (kraina === "wyspy") miejsce.wyspy = zaplanujWyspy(strefy, stawy, osady);
  ustawKlimat(k);

  // Teren z kolorami: trawa, drogi, plac w mieście i barwa każdej strefy.
  const oczka = ustawienia.oszczednie ? 280 : 336, teren = new THREE.PlaneGeometry(630, 630, oczka, oczka).rotateX(-Math.PI / 2), p = teren.attributes.position, barwy = new Float32Array(p.count * 3), wagi = new Float32Array(p.count);
  const [t1, t2] = k.trawa.map((x) => new THREE.Color(x)), skala = new THREE.Color(kraina === "gwiazdy" ? "#2a2c58" : kraina === "glebia" ? "#2f5a66" : kraina === "wyspy" ? "#94897a" : k.skala || "#7c7a76"), piach = new THREE.Color(kraina === "poludnie" ? "#a08a5c" : kraina === "glebia" ? "#c8bc94" : k.piach || "#8a86a0"), c1 = new THREE.Color();
  WSPOLNE.droga.value.set(kraina === "gwiazdy" ? "#8a86b8" : kraina === "polnoc" ? "#a89c8c" : kraina === "glebia" ? "#c0b48c" : k.droga || "#8e7450");
  WSPOLNE.bruk.value.set(kraina === "gwiazdy" ? "#a8a6c8" : k.bruk || "#a89e90");
  // Barwa trawy bez faktury oraz ile gdzie bruku, drogi i gołej ziemi.
  const nagaZiemia = { kuznia: 0.95, twierdza: 0.9, huta: 0.95, wydmy: 0.95, ksiezyc: 0.95, komety: 0.8, pustka: 0.85, lodowiec: 0.8, jaskinia: 0.4, krypta: 0.25, zegar: 0.45, korona: 0.5, tron: 0.55, rafa: 0.7, wraki: 0.75, row: 0.92, tafla: 0.6, gniazdaBurz: 0.45, mlyny: 0.3, porzucone: 0.35, okoCyklonu: 0.7 };
  const podloze = (x, z, kolor) => {
    kolor.copy(t1).lerp(t2, 0.5 + 0.3 * Math.sin(x * 0.11 + 1) * Math.cos(z * 0.09) + 0.2 * Math.sin(x * 0.31 - z * 0.27));
    let drogi = 0, naga = 0;
    for (const s of strefy) {
      const w = 1 - smukle(SWIAT.strefa * 0.7, SWIAT.strefa * 1.2, Math.hypot(x - s.x, z - s.z)), q = nagaZiemia[s.id] ?? MOTYWY[s.id]?.naga ?? 0.12;
      if (w) kolor.lerp(s.kolor, w * (0.35 + q * 0.5));
      naga = Math.max(naga, w * q);
      drogi = Math.max(drogi, 1 - smukle(0.9, 3.7, odlegloscOdDrogi(x, z, s) + Math.sin(x * 0.35) * Math.cos(z * 0.41) * 0.7));
    }
    for (const q of stawy) { const w = 1 - smukle(q.r - 1, q.r + 2.5, Math.hypot(x - q.x, z - q.z)); if (w) { kolor.lerp(piach, w); naga = Math.max(naga, w); } }
    const wies = osady.find((o) => o.co === "wioska");
    if (wies) { const w = Math.max(1 - smukle(1.4, 3.4, naSciezce(x, z) + Math.sin(x * 0.4) * 0.4), 0.85 * (1 - smukle(5, 9.5, Math.hypot(x - wies.x, z - wies.z)))); if (w) { kolor.lerp(piach, w * 0.9); naga = Math.max(naga, w); } }
    const d = Math.hypot(x, z);
    if (plan) naga = Math.max(naga, barwaDodatku(plan, x, z, kolor));
    return [1 - smukle(15.5, 21, d), drogi, naga, d];
  };
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), z = p.getZ(i), klif = 0;
    if (miejsce.wyspy) {
      // Wierzchołki tuż przy krawędzi przesuwają się dokładnie na nią, a dalsze spadają pod chmury. Dzięki temu brzeg jest gładki.
      const ile = ladWysp(x, z);
      if (Math.abs(ile) < 1.05) { const gx = ladWysp(x + 1, z) - ladWysp(x - 1, z), gz = ladWysp(x, z + 1) - ladWysp(x, z - 1), dg = Math.hypot(gx, gz) || 1; x -= gx / dg * ile; z -= gz / dg * ile; p.setX(i, x); p.setZ(i, z); klif = 0.35; } else if (ile < 0) klif = 1 + smukle(1, 4.5, -ile) * 11 + smukle(2.5, 13, -ile) * 24 + Math.sin(x * 0.9) * Math.cos(z * 0.8) * 1.1;
    }
    const [, , naga, d] = podloze(x, z, c1), gora = miejsce.wyspy ? Math.min(1, klif) : smukle(SWIAT.granica + 2, SWIAT.granica + 16, d);
    p.setY(i, wysokosc(x, z) - (klif > 1 ? klif : 0));
    c1.lerp(skala, gora * 0.85);
    if (klif > 1) c1.multiplyScalar(0.86 - Math.min(0.42, klif / 55) + 0.13 * Math.sin(klif * 1.7 + x * 0.06 + z * 0.05)); // warstwy skały, ciemniejsze ku dołowi
    barwy.set([c1.r, c1.g, c1.b], i * 3);
    wagi[i] = Math.max(naga, gora);
  }
  // Ile trawy rośnie w danym miejscu; przy okazji ustawia jej barwę.
  miejsce.porost = (x, z, kolor) => { if (plan && bezTrawy(plan, x, z)) return 0; if (miejsce.wyspy && ladWysp(x, z) < 0.5) return 0; const [bruk, drogi, naga, d] = podloze(x, z, kolor); return bruk > 0.12 || drogi > 0.3 ? 0 : (1 - naga) ** 1.5 * (0.75 + 0.35 * Math.sin(x * 0.17 + 2) * Math.cos(z * 0.21)) * (d < 27 ? 0.7 : 1) * (kraina === "polnoc" ? 0.4 : k.porost || 1) + (naga < 0.5 ? 0.12 : 0); };
  teren.setAttribute("color", new THREE.BufferAttribute(barwy, 3));
  teren.setAttribute("naga", new THREE.BufferAttribute(wagi, 1));
  WSPOLNE.konceDrog.value.forEach((v, i) => v.set(strefy[i]?.x || 0, strefy[i]?.z || 0));
  teren.computeVertexNormals();
  for (const g of podzielTeren(teren, oczka)) { const ziemia = new THREE.Mesh(g, MATERIAL_TERENU); ziemia.receiveShadow = true; grupa.add(ziemia); nieruchome(ziemia); miejsce.doZwolnienia.push(g); }

  const ozdoby = paczkaOzdob();
  zbudujMiasto(k, strefy, ozdoby, los);
  for (const s of strefy) zbudujStrefe(s, ozdoby, los);
  for (const q of stawy) {
    woda(q.x, q.z, q.r + 2.5, KLIMATY[kraina].woda, q.poziom - 0.12);
    dodajPrzeszkode(q.x, q.z, q.r * 0.62);
    for (let i = 0; i < 22; i++) { const a = los() * 6.3, d = q.r * (0.86 + los() * 0.3), x = q.x + Math.cos(a) * d, z = q.z + Math.sin(a) * d; ozdoby.dodaj("staw", i % 4 ? "trzcina" : "skala", x, z, i % 4 ? 0.8 + los() * 0.6 : 0.3 + los() * 0.35, los() * 6, "#ffffff"); }
  }
  for (const o of osady) { o.ozdoby = ozdoby; OSADY[o.co].postaw(o); }
  ozdobNaSwieto(strefy);
  postawPomnik(strefy);
  // Dzicz między strefami. Drzewa rosną gęściej w zagajnikach, a pod nimi krzewy i paprocie.
  const zagajnik = (x, z) => Math.sin(x * 0.061 + 1.3) * Math.cos(z * 0.057 - 0.4) + 0.5 * Math.sin(x * 0.13 - z * 0.11);
  for (const [rodzaj, gestosc] of k.drzewa) for (let i = 0; i < 700 * gestosc * (SWIAT.granica / SWIAT.srodek) ** 2; i++) {
    const a = los() * Math.PI * 2, d = 33 + Math.sqrt(los()) * (SWIAT.granica + 16 - 33), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (los() > 0.66 + zagajnik(x, z) * 0.6 || strefy.some((s) => Math.hypot(x - s.x, z - s.z) < SWIAT.strefa + 3 || odlegloscOdDrogi(x, z, s) < (OZDOBY[rodzaj]?.r ? 5 : 3.6)) || stawy.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + 2) || osady.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + 0.5) || wZajetym(plan, x, z) || naSciezce(x, z) < 4) continue;
    ozdoby.dodaj(`${Math.floor(x / 48)},${Math.floor(z / 48)}`, rodzaj, x, z, 0.8 + los() * 0.75, los() * 6.3, barwa(OZDOBY[rodzaj]?.liscie ? "#ffffff" : k.barwa).multiplyScalar(0.82 + los() * 0.3).getStyle());
  }
  // Pobocza dróg i zieleń w strefach.
  const niskie = k.drzewa.filter(([r]) => !OZDOBY[r]?.r && r !== "drzewo" && OZDOBY[r]?.liscie), wysokie = k.drzewa.filter(([r]) => OZDOBY[ODMIANY[r]?.[0] || r].liscie && OZDOBY[r].r), losuj = (lista) => losowyZ(los, lista)[0];
  for (const s of strefy) {
    const dl = Math.hypot(s.x, s.z), kx = s.x / dl, kz = s.z / dl;
    for (let d = 32; d < dl - SWIAT.strefa * 0.9; d += 1.7) {
      const bok = (los() < 0.5 ? -1 : 1) * (4 + los() ** 1.5 * 9), x = kx * d - kz * bok, z = kz * d + kx * bok, wysoki = Math.abs(bok) > 6.5 && los() < 0.45;
      if (strefy.some((q) => odlegloscOdDrogi(x, z, q) < 3.6) || wDomu(x, z, 1) || naSciezce(x, z) < 3.5 || !wolneMiejsce(x, z, 1)) continue;
      ozdoby.dodaj("droga" + s.id, losuj(wysoki ? wysokie : niskie), x, z, 0.75 + los() * 0.6, los() * 6.3, barwa("#ffffff").multiplyScalar(0.85 + los() * 0.25).getStyle());
    }
    const naga = nagaZiemia[s.id] ?? MOTYWY[s.id]?.naga ?? 0.12;
    for (let i = 0; i < 90 * (1 - naga); i++) { const a = los() * 6.3, d = Math.sqrt(los()) * SWIAT.strefa * 1.1, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (odlegloscOdDrogi(x, z, s) > 4 && naSciezce(x, z) > 3.5 && Math.hypot(x - s.x - kx * SWIAT.strefa * 0.72, z - s.z - kz * SWIAT.strefa * 0.72) > 5 && wolneMiejsce(x, z, 0.8)) ozdoby.dodaj(s.id, losuj(d > SWIAT.strefa * 0.75 && los() < 0.4 ? wysokie : niskie), x, z, 0.6 + los() * 0.6, los() * 6.3, "#ffffff"); }
  }
  ozdoby.gotowe(grupa);
  if (miejsce.wyspy) zbudujNiebo1();
  if (plan) zbudujDodatek(plan);
  if (k.gwiazdy) grupa.add(niebieskieGwiazdy(los));
  dodajPoswiate(los);
  scena.add(grupa);
}

function niebieskieGwiazdy(los) {
  const n = 900, p = new Float32Array(n * 3), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) { const a = los() * 6.3, h = los() * 0.9 - 0.25; p.set([Math.cos(a) * 320, h * 270, Math.sin(a) * 320], i * 3); }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  miejsce.doZwolnienia.push(g);
  return new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6d8", size: 2.4, sizeAttenuation: false, fog: false }));
}

// Tafla o nierównym brzegu. Lawa i inne świecące ciecze nie potrzebują światła.
function woda(x, z, r, kolor, y, swieci = false) {
  const g = new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), p = g.attributes.position, k = barwa(kolor), kolory = [];
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)), brzeg = i ? 1 + 0.12 * Math.sin(a * 3 + x) + 0.07 * Math.sin(a * 5 + z) : 1, j = i ? 1 : 0.6;
    p.setX(i, p.getX(i) * brzeg); p.setZ(i, p.getZ(i) * brzeg);
    if (swieci) kolory.push(k.r * (i ? 0.55 : 1.25), k.g * (i ? 0.45 : 1.25), k.b * (i ? 0.45 : 1.1)); else kolory.push(k.r * j, k.g * j, k.b * j);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(kolory, 3));
  const m = new THREE.Mesh(g, swieci ? MATERIAL_SWIATLA : MATERIAL_WODY);
  m.position.set(x, y, z);
  m.receiveShadow = !swieci;
  miejsce.doZwolnienia.push(g);
  miejsce.grupa.add(m);
}
function kaluza(x, z, r, kolor) {
  const k = barwa(kolor), b2 = new Bryla(), los = losowanie(Math.floor(Math.abs(x * 31 + z * 17)));
  woda(x, z, r, kolor, miejsce.wysokosc(x, z) + 0.07, k.r > k.b);
  for (let i = 0; i < 12; i++) { const a = i * 0.524 + los() * 0.3, q = 0.16 + los() * 0.24; b2.dodaj(glaz(q, i + x, 2), k.r > k.b ? "#4a3a38" : "#8a8e90", [Math.cos(a) * r * 1.06, q * 0.2, Math.sin(a) * r * 1.06], [], [1.2, 0.8, 1]); }
  dodajBryle(b2, null, x, z);
}

const katStrefy = (s) => Math.atan2(s.x, s.z);
function zbudujStrefe(s, ozdoby, los) {
  const m = MOTYWY[s.id], dl = Math.hypot(s.x, s.z), kx = s.x / dl, kz = s.z / dl;
  // Brama lochu stoi w głębi strefy, tyłem do gór.
  const brama = { x: s.x + kx * SWIAT.strefa * 0.72, z: s.z + kz * SWIAT.strefa * 0.72, loch: s.id };
  zbudujBrame(brama, m.pochodnie, Math.atan2(-kx, -kz));
  miejsce.bramy.push(brama);
  const wolne = (x, z, r) => Math.hypot(x - brama.x, z - brama.z) > 7 && odlegloscOdDrogi(x, z, s) > 4 && wolneMiejsce(x, z, r);
  for (const [rodzaj, ile, kolor] of m.ozdoby) for (let i = 0; i < ile; i++) {
    const a = los() * 6.3, d = Math.sqrt(los()) * SWIAT.strefa, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d;
    if (wolne(x, z, 1.4)) ozdoby.dodaj(s.id, rodzaj, x, z, (rodzaj === "grzyb" ? 0.4 : 0.8) + los() * 0.6, los() * 6.3, kolor);
  }
  if (m.kaluze) for (let i = 0; i < 7; i++) { const a = los() * 6.3, d = 8 + los() * 22, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (wolne(x, z, 2)) kaluza(x, z, 1.5 + los() * 2.4, m.kaluze); }
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4, x = s.x + Math.cos(a) * SWIAT.strefa * 0.8, z = s.z + Math.sin(a) * SWIAT.strefa * 0.8; if (wolne(x, z, 0.4)) pochodnia(ozdoby, s.id, x, z, m.pochodnie); }
}
function pochodnia(ozdoby, kawalek, x, z, kolor) {
  if (miejsce.osady && naSciezce(x, z) < 2) return;
  ozdoby.dodaj(kawalek, "pochodnia", x, z, 1, 0, "#ffffff");
  ozdoby.dodaj(kawalek, "plomien", x, z, 1, 0, kolor);
  miejsce.blaski?.push([x, z, 4.2, kolor]);
}

function dodajBryle(b2, s, x, z, obrot = 0, l = null) {
  const g = new THREE.Group();
  for (const [bryla, mat] of [[b2, MATERIAL], [s, MATERIAL_SWIATLA], [l, l && liscieZ(false)]]) {
    const siatka = bryla?.siatka();
    if (!siatka) continue;
    const m = new THREE.Mesh(siatka, mat);
    if (mat !== MATERIAL_SWIATLA) m.castShadow = m.receiveShadow = true;
    miejsce.doZwolnienia.push(siatka);
    g.add(m);
  }
  g.position.set(x, miejsce.wysokosc(x, z), z);
  g.rotation.y = obrot;
  miejsce.grupa.add(g);
  return g;
}
function zbudujBrame({ x, z }, kolor, obrot) {
  const b2 = new Bryla(), s = new Bryla();
  const los = losowanie(Math.floor(Math.abs(x * 13 + z * 7))), l = new Listowie(), kamien = () => barwa("#807c84").multiplyScalar(0.8 + los() * 0.35).getStyle();
  for (const k of [-1, 1]) {
    for (let i = 0; i < 7; i++) b2.dodaj(kostka(1.35 + los() * 0.25, 0.68, 1.35 + los() * 0.25), kamien(), [k * 2.4 + (los() - 0.5) * 0.12, 0.33 + i * 0.66, 0], [0, (los() - 0.5) * 0.25, 0]);
    b2.dodaj(glaz(0.8, k + 3, 3), kamien(), [k * 3.3, 0.2, 0.5]).dodaj(glaz(0.5, k + 6, 3), kamien(), [k * 3, 0.1, 1.3]);
    for (let i = 0; i < 3; i++) l.klab(los, k * (2.6 + los() * 0.5), 1 + i * 1.6, 0.6, 0.5, 9, 0.6, "#4a6a38", [k * 2.4, 2, 0]);
  }
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.36; b2.dodaj(kostka(1.05, 1.1, 1.4), kamien(), [Math.sin(a) * 2.75, 3.1 + Math.cos(a) * 2.35, 0], [0, 0, -a]); }
  for (let i = 0; i < 3; i++) b2.dodaj(kostka(5.6 - i * 0.7, 0.2, 1.4), kamien(), [0, 0.06 + i * 0.12, 1.9 - i * 0.55]);
  s.dodaj(new THREE.CircleGeometry(2.05, 28), kolor, [0, 2.35, 0], [], [0.95, 1.25, 1]).dodaj(kula(0.3, 0), kolor, [0, 5.95, 0.65]);
  dodajBryle(b2, s, x, z, obrot, l);
  for (const k of [-1, 1]) dodajPrzeszkode(x + Math.cos(obrot) * 2.4 * k, z - Math.sin(obrot) * 2.4 * k, 1);
}

function zbudujMiasto(k, strefy, ozdoby, los) {
  const [sciany, dach] = k.dom, katy = strefy.map(katStrefy);
  const przyDrodze = (a, ile) => katy.some((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))) < ile);
  miejsce.domy = [];
  // Domy dookoła placu, z przerwami na drogi.
  let postawione = 0;
  for (let i = 0; i < 26 && postawione < 11; i++) {
    const a = i * 0.483 + 0.2;
    if (przyDrodze(a, 0.24) || miejsce.npc.some((d) => Math.abs(d - a) < 0.38)) continue;
    miejsce.npc.push(a);
    const x = Math.sin(a) * 23, z = Math.cos(a) * 23;
    zbudujDom(x, z, a + Math.PI, sciany, dach, los);
    miejsce.domy.push({ x: Math.sin(a) * 19.6, z: Math.cos(a) * 19.6, dymi: los() < 0.6 && [x, z] });
    dodajPrzeszkode(x, z, 3);
    postawione++;
  }
  miejsce.npc = [];
  for (let i = 0; i < 74; i++) { const a = i * 0.0849; if (!przyDrodze(a, 0.17)) ozdoby.dodaj("miasto", "plot", Math.sin(a) * 29, Math.cos(a) * 29, 1, a, "#ffffff"); }
  urzadzPlac(k, ozdoby, los, przyDrodze);
  ozdobPlac(przyDrodze);
}

// Dom z dachem krytym rzędami dachówek, belkami, oknami i zielenią przy ścianach.
function zbudujDom(x, z, obrot, sciany, dach, los, skala = 1) {
  const b2 = new Bryla(), s = new Bryla(), l = new Listowie(), w = 2.7 + los() * 0.9, belka = "#5c4230", barwaSciany = barwa(sciany).multiplyScalar(0.9 + los() * 0.16).getStyle();
  b2.dodaj(kostka(5, w, 4.2), barwaSciany, [0, w / 2, 0]);
  for (let i = 0; i < 20; i++) { const t = i / 20 * 18.4, [q, r] = t < 5 ? [t - 2.5, 2.12] : t < 9.2 ? [2.52, 2.1 - (t - 5)] : t < 14.2 ? [2.5 - (t - 9.2), -2.12] : [-2.52, -2.1 + (t - 14.2)]; b2.dodaj(glaz(0.42 + los() * 0.12, i, 2), barwa("#8d857a").multiplyScalar(0.8 + los() * 0.35).getStyle(), [q, 0.16, r], [0, los() * 6, 0], [1, 0.8, 0.8]); }
  for (const q of [-2.45, 0.3, 2.45]) b2.dodaj(kostka(0.2, w, 0.16), belka, [q, w / 2, 2.12]).dodaj(kostka(0.2, w, 0.16), belka, [q, w / 2, -2.12]);
  for (const y of [w * 0.52, w - 0.1]) b2.dodaj(kostka(5.1, 0.17, 0.14), belka, [0, y, 2.13]);
  for (const k of [-1, 1]) b2.dodaj(kostka(0.14, 0.17, 4.3), belka, [k * 2.52, w - 0.1, 0]).dodaj(kostka(0.14, 0.16, w * 0.62), belka, [k * 1.35 + 0.3, w * 0.26, 2.12], [0, 0, 0]);
  // Szczyty i dach: kalenica biegnie wzdłuż domu.
  const wys = 2, okap = 2.65, kat = Math.atan2(wys, okap), dl = Math.hypot(wys, okap);
  for (const k of [-1, 1]) b2.dodaj(plyta([[-2.1, 0], [2.1, 0], [0, wys * 0.86]], 0.16), barwaSciany, [k * 2.4, w - 0.02, 0], [0, Math.PI / 2, 0]).dodaj(kostka(0.12, wys * 0.8, 0.16), belka, [k * 2.5, w + wys * 0.38, 0]);
  for (const k of [-1, 1]) for (let r = 0; r < 7; r++) for (let i = 0; i < 12; i++) {
    const t = (r + 0.5) / 7, kolor = barwa(dach).multiplyScalar(0.78 + los() * 0.4).getStyle();
    b2.dodaj(deska(0.5, 0.07, dl / 7 + 0.12), kolor, [-2.86 + i * 0.52 + (r % 2) * 0.12, w + wys - t * wys + 0.03 + los() * 0.025, k * t * okap], [k * (kat - 0.1), 0, (los() - 0.5) * 0.05]);
  }
  b2.dodaj(walec(0.13, 0.13, 6.1), barwa(dach).multiplyScalar(0.75).getStyle(), [0, w + wys + 0.06, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 5; i++) b2.dodaj(kostka(0.62, 0.36, 0.62), barwa("#8d7f72").multiplyScalar(0.85 + los() * 0.3).getStyle(), [1.6, w + 0.9 + i * 0.34, -0.8], [0, (los() - 0.5) * 0.2, 0]);
  // Drzwi, okna i skrzynki z kwiatami.
  b2.dodaj(kostka(1.2, 2.05, 0.14), belka, [-0.95, 1.02, 2.12]);
  for (let i = 0; i < 4; i++) b2.dodaj(kostka(0.24, 1.85, 0.1), barwa("#7a5436").multiplyScalar(0.85 + los() * 0.3).getStyle(), [-1.31 + i * 0.24, 0.98, 2.18]);
  b2.dodaj(kula(0.05, 0), ZLOTO, [-0.6, 1, 2.26]).dodaj(kostka(1.5, 0.18, 0.7), "#8d857a", [-0.95, 0.06, 2.5]);
  for (const [q, y, z2, o] of [[1.4, w * 0.56 + 0.1, 2.12, 0], [-1.2, w * 0.55, -2.12, Math.PI], [2.52, w * 0.55, 0, Math.PI / 2], [-2.52, w * 0.55, 0, -Math.PI / 2]]) {
    const nx = Math.sin(o), nz = Math.cos(o), obok = (a, h, g) => [q + nz * a + nx * g, y + h, z2 - nx * a + nz * g];
    s.dodaj(deska(0.8, 0.85, 0.04), "#f4c878", obok(0, 0, 0.03), [0, o, 0]);
    for (const [a, h, sz, wy] of [[-0.44, 0, 0.1, 1], [0.44, 0, 0.1, 1], [0, 0.46, 0.98, 0.1], [0, -0.46, 1.05, 0.1], [0, 0, 0.05, 0.85], [0, 0, 0.8, 0.05]]) b2.dodaj(deska(sz, wy, 0.12), belka, obok(a, h, 0.05), [0, o, 0]);
    for (const a of [-0.72, 0.72]) b2.dodaj(deska(0.42, 0.95, 0.05), barwa(dach, "#3a5a4a", 0.6).getStyle(), obok(a, 0, 0.06), [0, o, 0]);
    b2.dodaj(deska(1, 0.2, 0.26), belka, obok(0, -0.62, 0.18), [0, o, 0]);
    for (let i = 0; i < 9; i++) { const m = obok((i - 4) * 0.11, -0.48 + los() * 0.1, 0.2); l.platek(...m, 0.26, [los() * 6, los() * 6, 0], i % 2 ? losowyZ(los, ["#ff8a9a", "#ffd86a", "#ffffff", "#d89aff"]) : "#5a8a3a", [m[0], m[1] - 0.4, m[2]], 1.05); }
  }
  // Bluszcz i krzewy pod ścianą.
  const zielen = miejsce.kraina === "polnoc" ? ["#dfe9ee", "#6f8f7c"] : miejsce.kraina === "zaswiaty" ? ["#6a508c", "#8a6cb0"] : miejsce.kraina === "gwiazdy" ? ["#3f7a98", "#5a9ab4"] : miejsce.kraina === "glebia" ? ["#e0708a", "#4a9478"] : KLIMATY[miejsce.kraina].zielen || ["#4c7a30", "#5f8e3a"];
  if (los() < 0.65) { const k = los() < 0.5 ? -1 : 1; for (let i = 0; i < 6; i++) l.klab(los, k * (2.3 + los() * 0.25), 0.3 + i * w * 0.17, 2.1 - los() * 0.5, 0.45 - i * 0.03, 9, 0.5, zielen[i % 2], [0, w * 0.4, 0]); }
  for (const q of [2.2, -2.3]) l.klab(los, q, 0.4, 2.5, 0.5, 14, 0.62, zielen[0], [q, -0.3, 2.3]);
  dodajBryle(b2, s, x, z, obrot, l).scale.setScalar(skala);
  for (const [q, o] of [[3.6, 0], [3.4, Math.PI / 2], [3.4, -Math.PI / 2]]) miejsce.blaski?.push([x + Math.sin(obrot + o) * q * skala, z + Math.cos(obrot + o) * q * skala, 2.7, "#ffb858"]);
}

const beczka = (b2, x, z) => b2.dodaj(toczony([[0, 0], [0.27, 0.01], [0.36, 0.42], [0.27, 0.84], [0, 0.85]]), "#8a6040", [x, 0, z]).dodaj(kolko(0.325, 0.025, Math.PI * 2, 9), "#4a4448", [x, 0.2, z], LEZY).dodaj(kolko(0.325, 0.025, Math.PI * 2, 9), "#4a4448", [x, 0.64, z], LEZY);
// Stragany, ławki, klomby, drzewa, studnia, beczki, wóz i fontanna.
function urzadzPlac(k, ozdoby, los, przyDrodze) {
  const ustaw = (a, d, rysuj, r = 0) => { const b2 = new Bryla(), s = new Bryla(), l = new Listowie(); rysuj(b2, s, l); const x = Math.sin(a) * d, z = Math.cos(a) * d; dodajBryle(b2, s, x, z, a + Math.PI, l.p.length ? l : null); if (r) dodajPrzeszkode(x, z, r); };
  // Szuka przy obwodzie placu wolnego miejsca z dala od dróg.
  const zajete = [], wolnyKat = (a, ile) => { for (let i = 0; i < 80; i++, a += 0.08) if (!przyDrodze(a, 0.13 + ile) && !zajete.some(([q, w]) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))) < w + ile)) { zajete.push([a, ile]); return a; } return null; };
  const drzewo = { poludnie: "drzewo", polnoc: "swierkSnieg", zaswiaty: "drzewoDuchow", gwiazdy: "drzewoGwiezdne", glebia: "wodorost", wyspy: "wisnia" }[miejsce.kraina] || k.drzewo, krzak = { poludnie: "krzakKwitnacy", polnoc: "krzakSnieg", zaswiaty: "krzakDuchow", gwiazdy: "krzakGwiezdny", glebia: "trawaMorska", wyspy: "krzakWrzosu" }[miejsce.kraina] || k.krzak;
  miejsce.postoje = [];
  [["#b8443a", "#f0e4cc"], ["#3f7a5a", "#f0e4cc"], ["#c9973a", "#f4ead8"], ["#4a5f9a", "#e8e4f0"]].forEach(([c1, c2], nr) => {
    const a = wolnyKat(nr * 1.55 + 0.5, 0.15);
    if (a === null) return;
    ustaw(a, 16.4, (b2) => {
      for (const x of [-1.35, 1.35]) for (const z of [-0.7, 0.8]) b2.dodaj(walec(0.06, 0.07, z > 0 ? 2.2 : 2.6), "#6a4a32", [x, z > 0 ? 1.1 : 1.3, z]);
      for (let i = 0; i < 8; i++) { const x = -1.4 + i * 0.4; b2.dodaj(deska(0.4, 0.05, 2), i % 2 ? c1 : c2, [x, 2.42, 0.1], [0.24, 0, 0]).dodaj(kula(0.2, 0), i % 2 ? c1 : c2, [x, 2.16, 1.08], [], [1, 0.8, 0.25]); }
      b2.dodaj(kostka(2.8, 0.12, 0.95), "#8a6242", [0, 0.92, 0.35]).dodaj(kostka(2.6, 0.8, 0.12), "#7a5438", [0, 0.45, 0.72]);
      for (let q = 0; q < 4; q++) { const x = -1.05 + q * 0.7, kolor = [["#c8483c", "#d8a03c", "#6f9a3c", "#a8562c"], ["#8a5a9a", "#d8d0c0", "#c87a3c", "#5a8a4a"], ["#e0b050", "#a8683c", "#e8d8b0", "#b8443a"], ["#5a7ab0", "#b0505a", "#d8c050", "#7aa8a0"]][nr][q]; b2.dodaj(kostka(0.58, 0.16, 0.7), "#a07850", [x, 1.04, 0.35]); for (let i = 0; i < 9; i++) b2.dodaj(kula(0.1, 0), barwa(kolor).multiplyScalar(0.85 + los() * 0.3).getStyle(), [x + ((i % 3) - 1) * 0.17, 1.17 + los() * 0.05, 0.35 + (Math.floor(i / 3) - 1) * 0.2]); }
      beczka(b2, 1.95, 0.2); b2.dodaj(kostka(0.7, 0.55, 0.6), "#94704a", [-1.95, 0.28, 0.1], [0, 0.3, 0]).dodaj(kostka(0.5, 0.4, 0.45), "#a07c54", [-1.95, 0.75, 0.1], [0, 0.7, 0]);
    }, 1.5);
    miejsce.postoje.push({ x: Math.sin(a) * 14.1, z: Math.cos(a) * 14.1, kat: a }, { x: Math.sin(a + 0.09) * 14.3, z: Math.cos(a + 0.09) * 14.3, kat: a }, { x: Math.sin(a) * 17.3, z: Math.cos(a) * 17.3, kat: a + Math.PI, sprzedawca: true });
  });
  // Studnia i wóz z sianem.
  const as = wolnyKat(2.4, 0.13), aw = wolnyKat(5, 0.16);
  if (as !== null) ustaw(as, 16.2, (b2, s) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const q = i * 0.698 + r * 0.35; b2.dodaj(kostka(0.66, 0.3, 0.32), barwa("#948c84").multiplyScalar(0.8 + los() * 0.35).getStyle(), [Math.sin(q) * 0.85, 0.15 + r * 0.29, Math.cos(q) * 0.85], [0, q, 0]); } s.dodaj(walec(0.72, 0.72, 0.03, 16), "#2a5a74", [0, 0.6, 0]); for (const x of [-0.95, 0.95]) b2.dodaj(walec(0.07, 0.08, 2.3), "#6a4a32", [x, 1.15, 0]); b2.dodaj(walec(0.09, 0.09, 2), "#7a5438", [0, 1.75, 0], [0, 0, Math.PI / 2]).dodaj(walec(0.18, 0.14, 0.3), "#8a6242", [0.1, 1.2, 0]); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) b2.dodaj(deska(0.42, 0.06, 0.95), barwa(k.dom[1]).multiplyScalar(0.8 + los() * 0.4).getStyle(), [-1.05 + i * 0.42, 2.5, q * 0.38], [q * 0.7, 0, 0]); }, 1.3);
  if (aw !== null) ustaw(aw, 16.6, (b2) => { b2.dodaj(kostka(2.6, 0.14, 1.4), "#7a5438", [0, 0.72, 0]); for (const z of [-0.68, 0.68]) { b2.dodaj(kostka(2.6, 0.4, 0.08), "#8a6242", [0, 0.96, z]); for (const x of [-0.8, 0.8]) { b2.dodaj(kolko(0.48, 0.06, Math.PI * 2, 12), "#5c4230", [x, 0.5, z * 1.2]); for (let i = 0; i < 4; i++) b2.dodaj(deska(0.06, 0.92, 0.06), "#6a4a32", [x, 0.5, z * 1.2], [0, 0, i * 0.785]); } } b2.dodaj(glaz(0.85, 4, 4), "#d8b45a", [0, 1.15, 0], [], [1.4, 0.65, 0.75]).dodaj(walec(0.05, 0.05, 1.7), "#6a4a32", [2, 0.6, 0], [0, 0, 1.3]); }, 1.5);
  // Ławki, klomby i drzewa przed domami.
  for (let i = 0; i < 5; i++) { const a = wolnyKat(i * 1.25 + 0.1, 0.07); if (a === null) continue; ustaw(a, 15.6, (b2) => { for (const z of [-0.12, 0.08, 0.28]) b2.dodaj(kostka(1.8, 0.07, 0.17), "#94704a", [0, 0.48, z]); b2.dodaj(kostka(1.8, 0.28, 0.07), "#94704a", [0, 0.85, -0.28], [-0.2, 0, 0]); for (const x of [-0.75, 0.75]) b2.dodaj(kostka(0.12, 0.48, 0.5), "#5a5458", [x, 0.24, 0.05]); }, 0.6); miejsce.postoje.push({ x: Math.sin(a) * 15.45, z: Math.cos(a) * 15.45, kat: a + Math.PI, lawka: true }); }
  for (let i = 0; i < 26; i++) { const a = i * 0.2417 + 0.1; if (przyDrodze(a, 0.2)) continue; const x = Math.sin(a) * (26.6 + los()), z = Math.cos(a) * (26.6 + los()); ozdoby.dodaj("miasto", i % 3 ? krzak : drzewo, x, z, 0.75 + los() * 0.35, los() * 6, "#ffffff"); }
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78; if (przyDrodze(a, 0.05)) continue; ustaw(a, 7.4, (b2) => { for (let j = 0; j < 13; j++) { const q = j * 0.483; b2.dodaj(glaz(0.27, j, 2), "#968e86", [Math.sin(q) * 1.1, 0.08, Math.cos(q) * 1.1], [], [1.1, 0.8, 0.9]); } b2.dodaj(walec(1, 1.05, 0.14, 18), "#5a4230", [0, 0.06, 0]); }, 1.3); const x = Math.sin(a) * 7.4, z = Math.cos(a) * 7.4; ozdoby.dodaj("miasto", krzak, x, z, 0.8, i, "#ffffff"); for (let j = 0; j < 4; j++) ozdoby.dodaj("miasto", "kwiat", x + Math.sin(j * 1.57) * 0.75, z + Math.cos(j * 1.57) * 0.75, 0.6, j, "#ffffff"); }
  // Fontanna: misy z kamienia, woda i kryształ.
  const b2 = new Bryla(), s = new Bryla();
  for (let i = 0; i < 18; i++) { const a = i * 0.349; b2.dodaj(kostka(0.92, 0.72, 0.42), barwa("#b0aaa8").multiplyScalar(0.85 + los() * 0.25).getStyle(), [Math.sin(a) * 2.4, 0.36, Math.cos(a) * 2.4], [0, a, 0]); }
  b2.dodaj(kolko(2.4, 0.16, Math.PI * 2, 20), "#c4bebc", [0, 0.74, 0], LEZY).dodaj(toczony([[0, 0], [0.6, 0], [0.42, 0.25], [0.28, 0.9], [0.32, 1.7], [0.5, 1.95], [1.15, 2.25], [1.2, 2.36], [0.95, 2.34], [0, 2.2]], 24), "#beb8b6");
  b2.dodaj(toczony([[0, 2.2], [0.2, 2.25], [0.12, 2.45], [0.22, 2.7], [0.1, 2.95], [0, 3.05]], 16), "#beb8b6");
  for (let i = 0; i < 9; i++) { const a = i * 0.698; s.dodaj(rurkaWody(), "#c8ecf8", [Math.sin(a) * 1.15, 2.3, Math.cos(a) * 1.15], [0, a, 0]); }
  dodajBryle(b2, s, 0, 0);
  woda(0, 0, 2.05, "#4f9ab4", 0.58); woda(0, 0, 0.92, "#6fb8d0", 2.3);
  dodajPrzeszkode(0, 0, 2.6);
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.52; pochodnia(ozdoby, "miasto", Math.sin(a) * 13.2, Math.cos(a) * 13.2, "#ffcf7a"); }
}
// Strużka wody spadająca z górnej misy.
const rurkaWody = () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.05, 0.4), new THREE.Vector3(0, -1.7, 0.6)), 8, 0.025, 5);
