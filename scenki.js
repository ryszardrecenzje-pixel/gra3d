// Scenki w świecie: jak wyglądają nietypowe wydarzenia. Podróżni w opałach, miejsca do obrony, zaprzęg karawany, znaleziska i ślady.
// Scenka to c1.scenka: { c1, grupa, kat, osoby, konie, ogniska, blask, przeszkody, stan, zostan }. Wszystkie są w miejsce.scenki, a rusza je ruszScenki.
// To tylko obraz: przebiegiem wydarzeń rządzą cele.js i wioski.js. Wygląd zależy od miejsca i nazwy, więc znajomi we wspólnej grze widzą to samo.

const SCENKA = { zostan: 28, zniknij: 60, widac: 95, ruch: 55 }; // sekundy i metry po zakończeniu, zasięg rysowania i ruchu

// ---------- Klocki ----------

// Kopiuje gotową bryłę w inne miejsce, obróconą i przechyloną, więc drogie kształty liczą się raz.
function wstawBryle(dokad, skad, [x, y, z], [rx, ry, rz] = [0, 0, 0], skala = 1) {
  const e = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(skala, skala, skala)).elements, { punkty: p, normalne: n } = skad;
  dokad.dodajTrojkaty(dokad.punkty.length / 3, skad.indeks);
  for (let i = 0; i < p.length; i += 3) {
    const a = p[i], d = p[i + 1], f = p[i + 2], g = n[i] / skala, h = n[i + 1] / skala, l = n[i + 2] / skala;
    dokad.punkty.push(e[0] * a + e[4] * d + e[8] * f + e[12], e[1] * a + e[5] * d + e[9] * f + e[13], e[2] * a + e[6] * d + e[10] * f + e[14]);
    dokad.normalne.push(e[0] * g + e[4] * h + e[8] * l, e[1] * g + e[5] * h + e[9] * l, e[2] * g + e[6] * h + e[10] * l);
  }
  for (const k of skad.kolory) dokad.kolory.push(k);
  for (const k of skad.cechy) dokad.cechy.push(k);
}
const kloc = (r, w, n = 8) => new THREE.CylinderGeometry(r, r * 1.12, w, n);
// Każdy klocek: (b2: zwykłe bryły, s: świecące). Stoi na ziemi w punkcie 0, przodem do +z.
const KLOCKI = {
  // Belka z zaostrzonymi kołkami na krzyż.
  zasiek: (b2) => {
    b2.dodaj(kloc(0.09, 2.3), "#6a4a32", [0, 0.62, 0], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 7; i++) { const a = i % 2 ? 0.72 : -0.72, x = -0.96 + i * 0.32; b2.dodaj(kloc(0.05, 1.7, 6), i % 3 ? "#8a6242" : "#7a5438", [x, 0.62, 0], [a, 0, 0]).dodaj(new THREE.ConeGeometry(0.058, 0.26, 6), "#d8b888", [x, 0.62 + Math.cos(a) * 0.96, Math.sin(a) * 0.96], [a, 0, 0]); }
    for (const x of [-0.8, 0.16, 0.8]) b2.dodaj(kolko(0.1, 0.025, Math.PI * 2, 8), "#c8b080", [x, 0.62, 0], [0, Math.PI / 2, 0]);
  },
  kolo: (b2) => {
    b2.dodaj(kolko(0.45, 0.055, Math.PI * 2, 16), "#5c4230", [0, 0, 0]).dodaj(kolko(0.49, 0.022, Math.PI * 2, 16), "#4a4a52", [0, 0, 0]).dodaj(kloc(0.095, 0.2, 10), "#7a5438", [0, 0, 0], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 4; i++) b2.dodaj(deska(0.05, 0.84, 0.05), "#8a6242", [0, 0, 0], [0, 0, i * Math.PI / 4]);
  },
  // Kryty wóz bez kół. Środek na wysokości osi, żeby dało się go przechylić.
  nadwozie: (b2, s) => {
    for (let i = 0; i < 5; i++) b2.dodaj(deska(0.29, 0.1, 2.5), i % 2 ? "#8a6242" : "#94704a", [-0.6 + i * 0.3, 0.36, 0]);
    for (const k of [-1, 1]) { for (let i = 0; i < 2; i++) b2.dodaj(deska(0.06, 0.24, 2.5), i ? "#94704a" : "#7a5438", [k * 0.76, 0.53 + i * 0.26, 0]); for (const z of [-1.1, 0, 1.1]) b2.dodaj(deska(0.09, 0.62, 0.09), "#5c4230", [k * 0.8, 0.62, z]); }
    b2.dodaj(deska(1.5, 0.5, 0.06), "#7a5438", [0, 0.64, -1.24]).dodaj(deska(1.4, 0.07, 0.36), "#94704a", [0, 0.78, 1.28]).dodaj(deska(1.4, 0.3, 0.06), "#7a5438", [0, 0.6, 1.46]);
    for (const z of [-0.8, 0.8]) b2.dodaj(kloc(0.05, 1.8), "#5c4230", [0, 0, z], [0, 0, Math.PI / 2]).dodaj(deska(1, 0.22, 0.12), "#5c4230", [0, 0.2, z]);
    const plotno = "#e6dabd", wnetrzeWozu = "#3a2f28";
    b2.dodaj(new THREE.CylinderGeometry(0.82, 0.82, 2.1, 18, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), plotno, [0, 0.86, -0.18], [], [1, 1.12, 1]);
    b2.dodaj(new THREE.CircleGeometry(0.81, 18, 0, Math.PI), "#d8caa8", [0, 0.86, -1.22], [0, Math.PI, 0], [1, 1.12, 1]).dodaj(new THREE.CircleGeometry(0.79, 18, 0, Math.PI), wnetrzeWozu, [0, 0.86, 0.72], [], [1, 1.12, 1]);
    for (const z of [-1.2, -0.52, 0.16, 0.86]) b2.dodaj(kolko(0.83, 0.03, Math.PI, 18), "#b09a70", [0, 0.86, z], [], [1, 1.12, 1]);
    for (const [x, z, k] of [[-0.35, 0.8, 0], [0.32, 0.78, 1]]) b2.dodaj(kula(0.24), k ? "#a88a5a" : "#c0a878", [x, 0.58, z], [], [1, 1.15, 0.8]);
    b2.dodaj(deska(0.04, 0.04, 0.3), "#4a4a52", [0.8, 1.34, 1.02]).dodaj(kloc(0.06, 0.05), "#4a4a52", [0.8, 1.27, 1.15]); s.dodaj(kula(0.08, 0), "#ffd27a", [0.8, 1.17, 1.15]);
  },
  // Kociołek nad ogniem na trzech żerdziach.
  kociolek: (b2) => {
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; b2.dodaj(kloc(0.03, 1.75, 6), "#6a4a32", [Math.cos(a) * 0.38, 0.8, Math.sin(a) * 0.38], [-Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45]); }
    b2.dodaj(deska(0.02, 0.5, 0.02), "#4a4a52", [0, 1.28, 0]).dodaj(toczony([[0, 0.7], [0.2, 0.74], [0.27, 0.88], [0.24, 1.02]], 12), "#3a3a42", [0, 0, 0]).dodaj(new THREE.CircleGeometry(0.23, 12).rotateX(-Math.PI / 2), "#a86a3a", [0, 1, 0]);
  },
  tobolek: (b2) => b2.dodaj(kula(0.26), "#8a5a4a", [0, 0.2, 0], [], [1.1, 0.85, 0.9]).dodaj(kula(0.09, 0), "#c8a070", [0, 0.44, 0]).dodaj(kula(0.18), "#5a6a4a", [0.34, 0.14, 0.12], [], [1.2, 0.8, 0.9]),
  koc: (b2) => b2.dodaj(deska(0.85, 0.05, 1.7), "#7a3a3a", [0, 0.05, 0]).dodaj(deska(0.86, 0.055, 0.14), "#e0c890", [0, 0.052, 0.62]).dodaj(deska(0.86, 0.055, 0.14), "#e0c890", [0, 0.052, -0.62]).dodaj(kloc(0.13, 0.7), "#d8caa8", [0, 0.16, -0.72], [0, 0, Math.PI / 2]),
  pochodnia: (b2, s) => { b2.dodaj(kloc(0.045, 1.6, 6), "#5a3b26", [0, 0.8, 0]).dodaj(kloc(0.09, 0.22), "#3a2a20", [0, 1.62, 0]); s.dodaj(toczony([[0, 1.7], [0.11, 1.78], [0.12, 1.9], [0.05, 2.1], [0, 2.26]]), "#ffb04a", [0, 0, 0]); },
  // Kapliczka przydrożna z lampką.
  kapliczka: (b2, s) => {
    b2.dodaj(kostka(1.5, 0.22, 1.3), "#8d8a86", [0, 0.1, 0]).dodaj(kostka(1.05, 0.9, 0.85), "#a39e96", [0, 0.62, 0]).dodaj(kostka(1.2, 0.14, 1), "#8d8a86", [0, 1.12, 0]);
    for (const k of [-1, 1]) b2.dodaj(kostka(0.16, 1, 0.8), "#a39e96", [k * 0.42, 1.65, 0]);
    b2.dodaj(kostka(0.9, 1, 0.12), "#77726c", [0, 1.65, -0.34]).dodaj(toczony([[0, 1.2], [0.17, 1.22], [0.13, 1.5], [0.09, 1.72], [0, 1.74]], 10), "#d8d2c4", [0, 0, -0.05]).dodaj(kula(0.09), "#d8d2c4", [0, 1.82, -0.05]);
    for (const k of [-1, 1]) for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) b2.dodaj(deska(0.32, 0.05, 0.24), (i + r) % 2 ? "#8a4438" : "#9a5042", [-0.48 + i * 0.32, 2.62 - r * 0.13, k * (0.1 + r * 0.17)], [k * 0.62, 0, 0]);
    for (const x of [-0.26, 0.26]) { b2.dodaj(kloc(0.045, 0.2, 7), "#efe6d4", [x, 1.29, 0.22]); s.dodaj(kula(0.05, 0), "#ffd27a", [x, 1.45, 0.22], [], [0.8, 1.5, 0.8]); }
    for (let i = 0; i < 7; i++) b2.dodaj(kula(0.07, 0), ["#e07a8a", "#f0d070", "#ffffff"][i % 3], [-0.45 + i * 0.15, 0.26, 0.56]);
  },
  // Chata z dachem z desek.
  chata: (b2, s) => {
    b2.dodaj(kostka(3, 1.9, 2.5), "#d8c8a8", [0, 0.95, 0]);
    for (let i = 0; i < 12; i++) { const q = -1.5 + (i % 6) * 0.6, k = i < 6 ? 1 : -1; b2.dodaj(glaz(0.28, i, 2), i % 2 ? "#8d857a" : "#7a746c", [q, 0.1, k * 1.27], [0, i, 0], [1, 0.8, 0.7]); }
    for (const x of [-1.48, 0.45, 1.48]) for (const z of [-1.27, 1.27]) b2.dodaj(deska(0.15, 1.9, 0.1), "#5c4230", [x, 0.95, z]);
    b2.dodaj(deska(3.06, 0.14, 0.1), "#5c4230", [0, 1.84, 1.28]).dodaj(deska(3.06, 0.12, 0.1), "#5c4230", [0, 1.05, 1.275]);
    for (const k of [-1, 1]) b2.dodaj(plyta([[-1.25, 0], [1.25, 0], [0, 1.2]], 0.14), "#c8b898", [k * 1.42, 1.88, 0], [0, Math.PI / 2, 0]);
    for (const k of [-1, 1]) for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) b2.dodaj(deska(0.45, 0.06, 0.46), (i * 3 + r * 5) % 4 ? "#8a6242" : "#7a5438", [-1.6 + i * 0.455 + (r % 2) * 0.06, 3.1 - r * 0.29, k * (0.14 + r * 0.31)], [k * 0.76, 0, 0]);
    b2.dodaj(kloc(0.09, 3.7), "#5c4230", [0, 3.24, 0], [0, 0, Math.PI / 2]).dodaj(kostka(0.5, 1.5, 0.5), "#8d7f72", [0.85, 2.9, -0.5]);
    b2.dodaj(deska(0.85, 1.55, 0.08), "#5c4230", [-0.55, 0.8, 1.29]); for (let i = 0; i < 3; i++) b2.dodaj(deska(0.23, 1.42, 0.08), i % 2 ? "#8a6242" : "#7a5438", [-0.79 + i * 0.24, 0.76, 1.32]);
    // Okno zabite deskami, bo ktoś się tu broni.
    s.dodaj(deska(0.62, 0.62, 0.04), "#f4c878", [0.98, 1.22, 1.27]); for (const [y, k] of [[1.06, 0.12], [1.36, -0.16]]) b2.dodaj(deska(0.95, 0.15, 0.06), "#94704a", [0.98, y, 1.33], [0, 0, k]);
  },
  studnia: (b2, s) => {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const a = (i + r * 0.5) * 0.5236; b2.dodaj(kostka(0.5, 0.29, 0.28), (i + r) % 3 ? "#b0a088" : "#9a8a72", [Math.sin(a) * 0.95, 0.16 + r * 0.29, Math.cos(a) * 0.95], [0, a, 0]); }
    b2.dodaj(new THREE.CircleGeometry(0.85, 18).rotateX(-Math.PI / 2), "#2a5a72", [0, 0.6, 0]);
    for (const k of [-1, 1]) b2.dodaj(deska(0.14, 2.1, 0.14), "#7a5438", [k * 0.98, 1.6, 0]);
    b2.dodaj(kloc(0.09, 2), "#8a6242", [0, 1.75, 0], [0, 0, Math.PI / 2]).dodaj(deska(0.025, 0.7, 0.025), "#d8c090", [0.1, 1.4, 0]).dodaj(toczony([[0, 0.8], [0.14, 0.82], [0.18, 1.06]], 10), "#8a6242", [0.1, 0, 0]);
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) b2.dodaj(deska(0.42, 0.05, 0.9), i % 2 ? "#3a7a8a" : "#e8dcc0", [-1.05 + i * 0.42, 2.72, k * 0.36], [k * 0.6, 0, 0]);
    for (const [x, z, h] of [[1.55, 0.7, 0.5], [1.8, 0.2, 0.36], [-1.6, 0.6, 0.44]]) b2.dodaj(toczony([[0, 0], [h * 0.4, h * 0.12], [h * 0.46, h * 0.5], [h * 0.2, h * 0.84], [h * 0.26, h]], 10), "#b06a42", [x, 0, z]);
  },
  // Pomost z łodzią i lampionami dusz.
  przystan: (b2, s) => {
    for (let i = 0; i < 9; i++) b2.dodaj(deska(1.9, 0.08, 0.34), i % 2 ? "#6a5a72" : "#7a6a80", [0, 0.42, -1.6 + i * 0.4], [0, (i % 3 - 1) * 0.02, 0]);
    for (const x of [-0.95, 0.95]) for (const z of [-1.5, 0, 1.5]) { b2.dodaj(kloc(0.09, 1.5), "#4a3e52", [x, 0.6, z]).dodaj(kolko(0.12, 0.03, Math.PI * 2, 8), "#c8b8d8", [x, 1.1, z], [Math.PI / 2, 0, 0]); s.dodaj(kula(0.13), "#c0a0ff", [x, 1.52, z]); }
    b2.dodaj(obly([[0, 0.5, -1.5, 0.05], [0, 0.32, -0.9, 0.42], [0, 0.3, 0, 0.55], [0, 0.32, 0.9, 0.42], [0, 0.5, 1.5, 0.05]], 14, 0.6), "#5a4a66", [1.9, 0, 0]).dodaj(obly([[0, 0.6, -1.1, 0.05], [0, 0.55, 0, 0.42], [0, 0.6, 1.1, 0.05]], 12, 0.35), "#2a2234", [1.9, 0.07, 0]);
    b2.dodaj(kloc(0.03, 2.2, 6), "#8a7a92", [2.2, 0.75, 0.2], [0.35, 0, 0.5]);
  },
  latarnia: (b2, s) => {
    for (let r = 0; r < 7; r++) b2.dodaj(walec(1.02 - r * 0.075, 1.1 - r * 0.075, 0.56, 16), r % 2 ? "#c8d0e8" : "#5a68a8", [0, 0.3 + r * 0.55, 0]);
    b2.dodaj(walec(0.85, 0.7, 0.16, 16), "#4a4a62", [0, 4.1, 0]).dodaj(deska(0.6, 1.1, 0.1), "#5c4230", [0, 0.6, 1.08]);
    for (let i = 0; i < 8; i++) { const a = i * 0.785; b2.dodaj(deska(0.05, 0.85, 0.05), "#4a4a62", [Math.sin(a) * 0.52, 4.6, Math.cos(a) * 0.52]); }
    s.dodaj(kula(0.36), "#fff0b0", [0, 4.6, 0]); b2.dodaj(stozek(0.78, 0.7, 16), "#8a4a6a", [0, 5.35, 0]).dodaj(kula(0.09), ZLOTO, [0, 5.75, 0]);
  },
  dzwon: (b2, s) => {
    b2.dodaj(kostka(2.6, 0.24, 1.8), "#7a8a86", [0, 0.1, 0]);
    for (const k of [-1, 1]) b2.dodaj(obly([[k * 1.05, 0.1, 0, 0.2], [k * 1.12, 1.4, 0, 0.16], [k * 0.9, 2.5, 0, 0.15], [0, 2.95, 0, 0.17]], 10), "#d8747e").dodaj(obly([[k * 1.1, 1.4, 0, 0.09], [k * 1.5, 1.9, 0.1, 0.06], [k * 1.55, 2.3, 0.05, 0.01]], 8), "#e88a90");
    b2.dodaj(toczony([[0.62, 1.05], [0.56, 1.2], [0.42, 1.55], [0.36, 2], [0.2, 2.25], [0, 2.3]], 18), "#c9973a", [0, 0, 0]).dodaj(kolko(0.6, 0.05, Math.PI * 2, 18), "#e0b850", [0, 1.08, 0], [Math.PI / 2, 0, 0]).dodaj(kula(0.13), "#8a6a2a", [0, 0.98, 0]).dodaj(kolko(0.13, 0.04), "#8a6a2a", [0, 2.45, 0]);
    for (const [x, z] of [[-1.5, 0.8], [1.6, 0.6], [1.2, -1]]) s.dodaj(kula(0.12), "#9affe8", [x, 0.3, z]);
  },
  most: (b2) => {
    for (let i = 0; i < 11; i++) { const t = (i - 5) / 5, y = 0.35 + 0.75 * (1 - t * t); b2.dodaj(kostka(1.9, 0.26, 0.5), i % 2 ? "#8d8a90" : "#7e7a82", [0, y, t * 2.1], [t * 0.62, 0, 0]); for (const k of [-1, 1]) b2.dodaj(kostka(0.24, 0.6, 0.48), i % 2 ? "#77727a" : "#99959c", [k * 0.95, y + 0.38, t * 2.1], [t * 0.62, 0, 0]); }
    for (const k of [-1, 1]) for (const z of [-2.3, 2.3]) b2.dodaj(kostka(0.45, 1.3, 0.45), "#8d8a90", [k * 0.98, 0.6, z]).dodaj(stozek(0.32, 0.3, 4), "#6a666e", [k * 0.98, 1.4, z]);
    b2.dodaj(new THREE.CircleGeometry(1.5, 24).rotateX(-Math.PI / 2), "#3a7088", [0, 0.05, 0], [], [2.1, 1, 0.75]);
  },
};
const gotoweKlocki = {};
function klocek(nazwa) {
  return (gotoweKlocki[nazwa] ||= (() => { const b2 = new Bryla(), s = new Bryla(); KLOCKI[nazwa](b2, s); return [b2, s]; })());
}

// Raz na sekundę szykuje po cichu jedną rzecz, żeby pojawienie się podróżnych nie zatrzymało gry.
const NA_ZAPAS = ["zasiek", "kolo", "nadwozie", "kociolek", "tobolek", "koc", "pochodnia", "kapliczka", "ognisko"].map((nazwa) => () => klocek(nazwa)).concat(() => zbudujModel("scenka-straz", STRAZNIK), () => zbudujModel("scenka-woznica", WOZNICA), () => zbudujModel("kon-gniady", WIERZCHOWCE.gniady.wyglad), ...[0, 1, 2, 3, 4, 5, 7, 9, 11].map((nr) => () => zbudujModel("mieszkaniec-" + nr, wygladMieszkanca(nr))));

// ---------- Miejsca ----------

// m: postaw(klocek, x, z, kat, { y, rx, rz, skala }), model(nazwa z gotowe-dane.js, skala, x, z, kat, powierzchnia), osoba(nr, x, z, kat, poza, dziecko), kon, ogien, zapora.
const zasieki = (m, r, katy) => { for (const a of katy) m.postaw("zasiek", Math.sin(a) * r, Math.cos(a) * r, a); };
const MIEJSCA_SCENEK = {
  // Wóz bez koła, wyprzężony koń i rodzina schowana za beczkami.
  rozbityWoz: (m) => {
    m.postaw("nadwozie", 0, 0, 0.35, { y: 0.4, rz: 0.2, rx: 0.04 });
    for (const [x, z, k] of [[-0.95, -0.55, 0.05], [-0.62, 1.05, 0.05], [0.75, -1.05, 0.3]]) m.postaw("kolo", x, z, 0.35 + Math.PI / 2, { y: 0.45, rx: k });
    m.postaw("kolo", 1.75, 1.15, 0.6, { y: 0.09, rx: -Math.PI / 2 }); // to, które odpadło
    m.model("crates_stacked", 0.55, 1.6, -1.3, 0.4, "drewno"); m.model("barrel_large", 0.5, -1.75, 0.9, 0, "drewno"); m.model("sack", 5, 1.35, 0.2, 1, "tkanina"); m.postaw("tobolek", 0.7, 1.9, 0.8);
    m.ogien(-1.7, 2.3); zasieki(m, 3.5, [0.35, 1.25, -1.35, 2.5, -2.55]);
    m.kon(-2.5, -1.2, 0.5); m.zapora(0, 0, 1.45);
    m.osoba(0, 0.9, 2.5, 0.2, "wola"); m.osoba(3, -0.8, 1.9, 0, "stoi"); m.osoba(5, 1.9, -0.2, 0.9, "kuli", true); m.straz(1.9, 2.1, 0.6);
  },
  // Dwa namioty, ognisko z kociołkiem i posłania.
  oboz: (m) => {
    m.model("tent", 4.4, -1.9, -1.5, 0.75, "tkanina"); m.model("tent", 3.8, 1.9, -1.6, -0.75, "tkanina");
    m.ogien(0, 0.3); m.postaw("kociolek", 0, 0.3, 0); m.postaw("koc", 1.7, 0.9, 1.2); m.postaw("tobolek", -1.6, 0.6, 2); m.postaw("tobolek", 2.5, 0.2, 0.4);
    m.model("resource_lumber", 2.6, -2.7, 0.9, 0.4, "drewno"); m.model("bucket_arrows", 3.2, 0.5, -2, 0, "drewno");
    zasieki(m, 3.6, [0, 0.95, -0.95, 2.1, -2.1, Math.PI]); m.postaw("pochodnia", -1.5, 3.2, 0); m.postaw("pochodnia", 1.5, 3.2, 0);
    m.zapora(0, 0.3, 0.8); m.zapora(-1.9, -1.5, 0.9); m.zapora(1.9, -1.6, 0.9);
    m.osoba(2, -0.9, 2, 0, "wola"); m.osoba(7, -1.2, 0.5, 1.7, "siedzi"); m.osoba(1, 1.1, -0.4, -0.6, "siedzi", true); m.straz(1, 2.3, 0.2);
  },
  // Pielgrzymi pod kapliczką.
  pielgrzymi: (m) => {
    m.postaw("kapliczka", 0, -0.5, 0); m.ogien(1.7, 1.2); m.postaw("koc", -1.8, 0.7, 0.3); m.postaw("tobolek", -1.7, -0.6, 1); m.model("sack", 5, 1.6, -0.6, 0.4, "tkanina"); m.model("wheelbarrow", 3.6, 2.6, -1, 2.3, "drewno");
    zasieki(m, 3.4, [0.55, -0.55, 1.55, -1.55, 2.7, -2.7]); m.postaw("pochodnia", 0, 3.3, 0); m.zapora(0, -0.5, 1.1);
    m.osoba(4, 0.7, 1.9, 0.1, "wola"); m.osoba(9, -0.7, 1, Math.PI, "kleczy"); m.osoba(11, -1.9, 1.5, 0.8, "stoi"); m.straz(1.9, 2.3, 0.5);
  },
  dom: (m) => { m.postaw("chata", 0, -0.4, 0); m.model("barrel_large", 0.5, 1.95, 1.2, 0, "drewno"); m.model("resource_lumber", 2.6, -2.3, 0, 1.5, "drewno"); m.ogien(1.3, 2.3); zasieki(m, 3.7, [0.5, -0.5, 1.6, -1.6, 2.6, -2.6]); m.zapora(0, -0.4, 1.6); m.osoba(8, -0.6, 1.5, 0, "wola"); m.straz(0.5, 2.6, 0.2); },
  studnia: (m) => { m.postaw("studnia", 0, 0, 0); m.model("sack", 5, -1.9, -0.5, 0.4, "tkanina"); m.model("crates_stacked", 0.5, 2.1, -1.2, 0.3, "drewno"); zasieki(m, 3.4, [0.6, -0.6, 1.8, -1.8, Math.PI]); m.postaw("pochodnia", 0, 3.1, 0); m.zapora(0, 0, 1.25); m.osoba(6, -1.3, 1.7, -0.2, "wola"); m.straz(1.4, 2, 0.4); },
  przystan: (m) => { m.postaw("przystan", 0, 0, 0); zasieki(m, 3.6, [0.6, -0.6, -1.6, 2.6, -2.6]); m.zapora(0, 0, 1.2); m.osoba(13, 0, 2.6, 0, "wola"); m.osoba(10, -1.7, 0.4, -1, "kuli"); m.straz(1.4, 2.6, 0.3); },
  latarnia: (m) => { m.postaw("latarnia", 0, 0, 0); m.model("crates_stacked", 0.55, 1.9, -0.6, 0.3, "drewno"); m.postaw("tobolek", -1.6, 0.6, 0); zasieki(m, 3.4, [0.6, -0.6, 1.8, -1.8, Math.PI]); m.zapora(0, 0, 1.15); m.osoba(12, -0.8, 1.9, 0, "wola"); m.straz(1.2, 2, 0.4); },
  dzwon: (m) => { m.postaw("dzwon", 0, 0, 0); m.model("barrel_large", 0.5, -2, -0.6, 0, "drewno"); zasieki(m, 3.5, [0.6, -0.6, 1.8, -1.8, Math.PI]); m.zapora(0, 0, 1.3); m.osoba(15, -0.9, 1.9, 0, "wola"); m.straz(1.2, 2.1, 0.4); },
  most: (m) => { m.postaw("most", 0, 0, 0); zasieki(m, 3.8, [0, 1.3, -1.3, 2.5, -2.5]); m.postaw("pochodnia", -1.7, 2.6, 0); m.postaw("pochodnia", 1.7, 2.6, 0); m.zapora(0, 0, 1.3); m.osoba(14, -1.7, 1.6, 0, "wola"); m.straz(1.6, 1.8, 0.3); },
};
const PODROZNI = ["rozbityWoz", "oboz", "pielgrzymi"];
const OBRONY = { "dom Wita": "dom", "obóz uciekinierów": "oboz", "studnię Yusufa": "studnia", "Przystań Dusz": "przystan", "Latarnię": "latarnia", "dzwon Podzwonia": "dzwon", "most Gniewka": "most" };
const jakaScenka = (c2, x, z) => (Object.hasOwn(OBRONY, c2.kto) ? OBRONY[c2.kto] : PODROZNI[Math.abs(Math.round(x / 7) + Math.round(z / 7) * 3) % PODROZNI.length]);
const STRAZNIK = ["czlowiek", { szer: 5.6, wlosy: "#4a3424", broda: "#4a3424", tunika: "#5a6a4a", obszycie: "#c8b080", spodnie: "#4a3a30", brzuch: "#6a4a32", chusta: "#a83a32", bron: "kij" }];

// Równe miejsce bez drzew, żeby nic nie wisiało w powietrzu.
function miejsceNaScenke(x, z) {
  const y = miejsce.wysokosc(x, z);
  for (let i = 0; i < 8; i++) { const a = i * 0.785, x2 = x + Math.sin(a) * 3.2, z2 = z + Math.cos(a) * 3.2; if (!wolneMiejsce(x2, z2, 1) || Math.abs(miejsce.wysokosc(x2, z2) - y) > 0.9) return false; }
  return wolneMiejsce(x, z, 1.8);
}
// Przy drodze do strefy, w pierwszym równym miejscu.
function miejsceObrony(s) {
  const l = Math.hypot(s.x, s.z), punkt = (t, bok) => [s.x * t + s.z / l * bok, s.z * t - s.x / l * bok];
  for (const bok of [7, -7, 9, -9, 11, -11]) for (const t of [0.72, 0.68, 0.76, 0.64, 0.8, 0.6]) { const [x, z] = punkt(t, bok); if (miejsceNaScenke(x, z) && Math.hypot(x, z) > SWIAT.miasto + 12 && !wWiosce(x, z, 6) && !wDomu(x, z, 5)) return [x, z]; }
  return punkt(0.72, 6);
}
const nowaScenka = (c1, kat) => { const o = { c1, kat, osoby: [], konie: [], ogniska: [], przeszkody: [], stan: "czeka", zostan: 0, dymek: null, zegarDymka: 2 }; (miejsce.scenki ||= []).push(o); return (c1.scenka = o); };
function zbudujScenke(c1, b2, s) {
  // Przodem do miasta, bo stamtąd przychodzi pomoc.
  const { x, z, y, grupa } = c1, osada = c1.c2.kto === NAZWA_BRAMY && wWiosce(x, z, 12) && wioska(), o = nowaScenka(c1, osada ? Math.atan2(osada.x - x, osada.z - z) : Math.atan2(-x, -z)), sn = Math.sin(o.kat), cs = Math.cos(o.kat);
  const swiat = (lx, lz) => [x + lx * cs + lz * sn, z + lz * cs - lx * sn], h = (lx, lz) => miejsce.wysokosc(...swiat(lx, lz)) - y;
  const dostaw = (model, lx, lz, kat) => { model.grupa.position.set(lx, h(lx, lz), lz); model.grupa.rotation.y = kat; grupa.add(model.grupa); return model; };
  const m = {
    postaw: (nazwa, lx, lz, kat = 0, { y: wys = 0, rx = 0, rz = 0, skala = 1 } = {}) => { const [k1, k2] = klocek(nazwa), p = [lx, h(lx, lz) + wys, lz]; wstawBryle(b2, k1, p, [rx, kat, rz], skala); wstawBryle(s, k2, p, [rx, kat, rz], skala); },
    model: (nazwa, skala, lx, lz, kat, powierzchnia) => b2.gotowy(nazwa, skala, [lx, h(lx, lz), lz], kat, powierzchnia),
    osoba: (nr, lx, lz, kat, poza, dziecko = false) => o.osoby.push({ model: dostaw(zbudujModel("mieszkaniec-" + nr, wygladMieszkanca(nr), dziecko ? 0.66 : 1.02), lx, lz, kat), kat, poza, dziecko }),
    straz: (lx, lz, kat) => o.osoby.push({ model: dostaw(zbudujModel("scenka-straz", STRAZNIK, 1.06), lx, lz, kat), kat, poza: "straz" }),
    kon: (lx, lz, kat) => o.konie.push(dostaw(zbudujModel("kon-gniady", WIERZCHOWCE.gniady.wyglad, 1.02), lx, lz, kat)),
    ogien: (lx, lz) => { const [k1, k2] = klocek("ognisko"), p = [lx, h(lx, lz), lz]; wstawBryle(b2, k1, p); wstawBryle(s, k2, p); o.ogniska.push([...swiat(lx, lz), y + p[1]]); o.blask ||= blaskOgnia(grupa, lx, p[1], lz); },
    zapora: (lx, lz, r) => { const [a, d] = swiat(lx, lz); o.przeszkody.push([a, d, r]); dodajPrzeszkode(a, d, r); },
  };
  grupa.rotation.y = o.kat;
  MIEJSCA_SCENEK[jakaScenka(c1.c2, x, z)](m);
}
KLOCKI.ognisko = (b2, s) => bryleOgniska(b2, s);
// Nocny blask korzysta z materiału pochodni krainy, więc sam jaśnieje po zmroku i nie wymaga nowego programu karty graficznej.
function blaskOgnia(grupa, x, y, z) {
  const wzor = miejsce.poswiata;
  if (!wzor) return null;
  const o = new THREE.InstancedMesh(wzor.geometry, wzor.material, 1), p = new THREE.Object3D();
  p.position.set(x, y + 0.14, z); p.scale.set(9, 1, 9); p.updateMatrix(); o.setMatrixAt(0, p.matrix); o.setColorAt(0, barwa("#ffb05a").multiply(CIEPLO)); o.frustumCulled = false; grupa.add(o);
  return o;
}
// Przeszkody scenki znikają razem z nią.
function sprzatnijScenke(c1) {
  const o = c1.scenka;
  if (!o) return;
  c1.scenka = null; o.blask?.dispose();
  miejsce.scenki = (miejsce.scenki || []).filter((x) => x !== o);
  for (const q of o.przeszkody) for (const [k, lista] of miejsce.przeszkody) if (lista.some((x) => x[0] === q[0] && x[1] === q[1] && x[2] === q[2])) miejsce.przeszkody.set(k, lista.filter((x) => !(x[0] === q[0] && x[1] === q[1] && x[2] === q[2])));
}

// ---------- Zaprzęg ----------

BUDOWY.woz = () => [
  ["korpus", "", [0, 0.5, 0], (b2, s) => { const [k1, k2] = klocek("nadwozie"); wstawBryle(b2, k1, [0, 0, 0]); wstawBryle(s, k2, [0, 0, 0]); for (const k of [-1, 1]) b2.dodaj(kloc(0.035, 2.5, 6), "#6a4a32", [k * 0.42, 0.28, 2.3], [Math.PI / 2 - 0.06, 0, 0]); }],
  ...[["kolaT", -0.8], ["kolaP", 0.8]].map(([nazwa, z]) => [nazwa, "", [0, 0.5, z], (b2) => { for (const k of [-1, 1]) wstawBryle(b2, klocek("kolo")[0], [k * 0.9, 0, 0], [0, Math.PI / 2, 0], 1.02); }]),
];
const WOZNICA = ["czlowiek", { szer: 5.3, wlosy: "#6a5040", broda: "#6a5040", tunika: "#7a5a3a", obszycie: "#d8c090", spodnie: "#4a3a30", glowa: "kapelusz", czapka: "#8a6a42" }];
function zaprzegnij(c1) {
  const o = nowaScenka(c1, 0), dodaj = (model, x, y, z) => { model.grupa.position.set(x, y, z); c1.model.grupa.add(model.grupa); return model; };
  o.woz = true; o.konie.push(dodaj(zbudujModel("kon-gniady", WIERZCHOWCE.gniady.wyglad, 0.98), 0, 0, 2.75));
  o.osoby.push({ model: dodaj(zbudujModel("scenka-woznica", WOZNICA, 0.96), 0, 0.78, 1.2), kat: 0, poza: "powozi" });
  Object.assign(o, { x: c1.x, z: c1.z });
}

// Słup światła prowadzi z daleka, a z bliska przygasa, żeby nie zasłaniał tego, do czego prowadził.
const slupZBliska = (c1) => ogranicz((odleglosc(c1, bohater) - 5) / 12, 0.12, 1);

// ---------- Ruch ----------

const zgiete = (c1, k) => { c1.nogaL.rotation.x = c1.nogaP.rotation.x = -1.45 * k; c1.lydkaL.rotation.x = c1.lydkaP.rotation.x = 1.4 * k; };
Object.assign(RUCHY, {
  wola: (c1, p, t) => { const q = Math.sin(t * 7); rece(c1, -2.7 + q * 0.16, 0.45 + q * 0.3, -2.7 - q * 0.16, -0.45 + q * 0.3, -0.25); c1.korpus.rotation.z = q * 0.05; c1.glowa.rotation.x = -0.12; return { y: Math.max(0, Math.sin(t * 7)) * 0.06 }; },
  kuli: (c1, p, t) => { zgiete(c1, 0.95); rece(c1, -2.3, -0.35, -2.3, 0.35, -1.7); c1.korpus.rotation.x = 0.5 + Math.sin(t * 31) * 0.012; c1.glowa.rotation.x = 0.45; return { y: -0.36 }; },
  siedzi: (c1, p, t) => { zgiete(c1, 1); c1.lydkaL.rotation.x = c1.lydkaP.rotation.x = 0.7; rece(c1, -0.75, 0.1, -0.75 + Math.sin(t * 1.3) * 0.06, -0.1, -0.7); c1.korpus.rotation.x = 0.16; return { y: -0.74 }; },
  powozi: (c1, p, t) => { zgiete(c1, 1); rece(c1, -0.95 + Math.sin(t * 5) * 0.04, -0.1, -0.95 + Math.sin(t * 5 + 1) * 0.04, 0.1, -0.5); return { y: -0.42 }; },
  kleczy: (c1, p, t) => { c1.nogaL.rotation.x = c1.nogaP.rotation.x = 0.15; c1.lydkaL.rotation.x = c1.lydkaP.rotation.x = 1.6; rece(c1, -1.15, -0.3, -1.15, 0.3, -1.3); c1.korpus.rotation.x = 0.16 + Math.sin(t * 0.9) * 0.05; c1.glowa.rotation.x = 0.3; return { y: -0.46 }; },
  straz: (c1, p, t) => { c1.nogaL.rotation.x = -0.42; c1.lydkaL.rotation.x = 0.5; c1.nogaP.rotation.x = 0.3; rece(c1, -1.1, -0.35, -0.95, 0.1, -0.6); c1.korpus.rotation.set(0.14, Math.sin(t * 1.1) * 0.35, 0); return {}; },
  wiwat: (c1, p, t) => { const q = Math.abs(Math.sin(t * 6)); rece(c1, -2.5 - q * 0.4, 0.3, -2.5 - q * 0.4, -0.3, -0.3); return { y: q * 0.16 }; },
});
const GADKI_SCENEK = {
  czeka: ["Pomocy! Tutaj!", "Słyszycie? Wracają!", "Długo tak nie wytrzymamy…", "Hej! Do nas!"], walka: ["Są wszędzie!", "Trzymajcie się blisko!", "Nie dajmy im przejść!", "Za nami!"],
  po: ["Dziękujemy! Już po wszystkim.", "Ale to było blisko!", "Zbierajmy się, póki spokojnie.", "Należy ci się obiad!"], wozPo: ["Dojechaliśmy! Dzięki za opiekę.", "Konia napoić, towar na targ!"],
};
function stanScenki(o) {
  if (o.zostan) return o.stan;
  const p = podopieczny?.c1 === o.c1 ? podopieczny : cudzySzlak?.c1 === o.c1 ? cudzySzlak : null;
  return p && (p === cudzySzlak ? wrogowie.some((w) => !w.martwy && w.cel === p) : napastnicy().length) ? "walka" : "czeka";
}
function pozaOsoby(o, q, blisko) {
  if (q.poza === "powozi") return "powozi";
  if (o.stan === "walka") return q.poza === "straz" ? "straz" : "kuli";
  if (o.stan === "po") return czasGry - o.od < 5 ? "wiwat" : null;
  return q.poza === "stoi" ? null : q.poza === "wola" ? (blisko ? "wola" : null) : q.poza;
}
function ruszScenki(dt) {
  for (const o of [...miejsce.scenki || []]) {
    const { c1 } = o, d = odleglosc(c1, bohater);
    if (o.zostan && ((o.zostan -= dt) <= 0 || d > SCENKA.zniknij)) { if (d < 40 && o.stan !== "rozbity") rozprysnij(c1.x, c1.y + 0.8, c1.z, "dym", 26); usunCel(c1); continue; }
    c1.grupa.visible = d < SCENKA.widac;
    c1.slupek.material.opacity = 0.2 * slupZBliska(c1);
    if (o.dymek && (o.dymek.t -= dt) <= 0) o.dymek = null;
    if (d > SCENKA.ruch) continue;
    o.stan = stanScenki(o);
    const idzie = o.woz ? Math.hypot(c1.x - o.x, c1.z - o.z) : 0, blisko = d > 3 && d < 45, spokoj = { t: czasGry, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 };
    if (o.woz) { o.v = zblizaj(o.v || 0, idzie / Math.max(dt, 0.001), dt, 8); for (const k of ["kolaP", "kolaT"]) c1.model.czesci[k].rotation.x += idzie / (0.5 * c1.model.grupa.scale.y); if (o.stan !== "rozbity") c1.model.srodek.rotation.z = Math.sin(czasGry * 9) * 0.008 * Math.min(1, o.v); Object.assign(o, { x: c1.x, z: c1.z }); }
    for (const k of o.konie) ruszModel(k, { ...spokoj, idzie: o.woz && o.v > 0.4 ? 3.2 : 0 });
    for (const q of o.osoby) {
      const g = q.model.grupa;
      if (o.stan === "ucieczka") { q.ucieczka ??= Math.atan2(g.position.x, g.position.z) + 0.3; g.rotation.y = q.ucieczka; g.position.x += Math.sin(q.ucieczka) * 4.4 * dt; g.position.z += Math.cos(q.ucieczka) * 4.4 * dt; g.position.y = miejsce.wysokosc(c1.x + g.position.x * Math.cos(o.kat) + g.position.z * Math.sin(o.kat), c1.z + g.position.z * Math.cos(o.kat) - g.position.x * Math.sin(o.kat)) - c1.y; ruszModel(q.model, { ...spokoj, idzie: 1 }); continue; }
      const poza = pozaOsoby(o, q, blisko), patrzy = !o.woz && d < 22 && ["wola", "wiwat", null].includes(poza);
      if (!o.woz) g.rotation.y += roznicaKatow(patrzy ? Math.atan2(bohater.x - c1.x, bohater.z - c1.z) - o.kat : q.kat, g.rotation.y) * (1 - Math.exp(-dt * 5));
      ruszModel(q.model, poza ? { ...spokoj, pokaz: { ruch: poza, u: 0.5, uderzenie: 0.5 } } : spokoj);
    }
    for (const [x, z, y] of o.ogniska) if (Math.random() < dt * 9 && d < 40) czastka(x + (Math.random() - 0.5) * 0.3, y + 0.7, z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.4, 1.2 + Math.random(), 0, Math.random() < 0.5 ? "#ffb04a" : "#ff6a2a", 0.9, -0.4);
    if (!o.dymek && d < 26 && (!o.woz || o.zostan) && (o.zegarDymka -= dt) <= 0) { const lista = GADKI_SCENEK[o.woz && o.stan === "po" ? "wozPo" : o.stan]; if (lista) o.dymek = { t: 3, tekst: losowy(lista) }; o.zegarDymka = 4 + Math.random() * 4; }
  }
}
// Po wydarzeniu nic nie znika na oczach gracza: ocaleni się cieszą, przegrani uciekają, a z karawany zostaje wrak.
function pozegnajScenke(c1, udalo) {
  const o = c1.scenka;
  if (!o) return usunCel(c1);
  miejsce.cele = miejsce.cele.filter((x) => x !== c1); c1.slupek.visible = false;
  Object.assign(o, { stan: udalo ? "po" : o.woz ? "rozbity" : "ucieczka", od: czasGry, zostan: udalo ? (o.woz ? 14 : SCENKA.zostan) : o.woz ? 20 : 6, dymek: null, zegarDymka: 0.4 });
  if (o.stan === "rozbity") { c1.model.srodek.rotation.z = 0.34; c1.model.srodek.position.y = 0.12; for (const q of [...o.konie, ...o.osoby.map((x) => x.model)]) q.grupa.visible = false; rozprysnij(c1.x, c1.y + 0.8, c1.z, "dym", 30); }
}

// ---------- Znaleziska i ślady ----------

const obracane = (b2, n, r, rysuj) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; rysuj(Math.sin(a) * r, Math.cos(a) * r, a, i); } return b2; };
// Według ikony z zadania. Nieznana ikona dostaje świecący kryształ.
const ZNALEZISKA = {
  "🧵": (b2, s) => { b2.dodaj(kloc(0.09, 0.5), "#8a6242", [0, 0.42, 0], [0, 0, 1.2]).dodaj(kula(0.2), "#dfe4f0", [0, 0.42, 0]); for (let i = 0; i < 4; i++) s.dodaj(kolko(0.205, 0.012, Math.PI * 2, 14), "#e8f0ff", [0, 0.42, 0], [i * 0.7, i * 1.1, 0]); },
  "🪨": (b2, s) => { b2.dodaj(glaz(0.3, 5, 2), "#3a2f2e", [0, 0.32, 0]).dodaj(glaz(0.16, 8, 2), "#4a3a36", [0.3, 0.18, 0.12]); for (const [x, y, z] of [[0.12, 0.42, 0.2], [-0.16, 0.34, 0.18], [0.02, 0.56, 0.04], [0.32, 0.26, 0.22]]) s.dodaj(kula(0.055, 0), "#ff7a2a", [x, y, z], [], [1.4, 0.7, 1]); },
  "🌰": (b2) => { for (let r = 0; r < 6; r++) obracane(b2, 7, 0.17 * Math.sin((r + 1) / 7 * Math.PI) + 0.03, (x, z, a) => b2.dodaj(kula(0.075, 0), r % 2 ? "#7a5030" : "#94683e", [x, 0.22 + r * 0.085, z], [0.5, a, 0], [1, 0.45, 1.2])); b2.dodaj(kloc(0.025, 0.14, 6), "#5a3b26", [0, 0.76, 0]); },
  "🍄": (b2, s) => { for (const [x, z, k] of [[0, 0, 1], [0.26, 0.14, 0.6], [-0.22, 0.18, 0.5]]) { b2.dodaj(toczony([[0.05 * k, 0], [0.06 * k, 0.24 * k], [0.05 * k, 0.4 * k]], 9), "#c8c0d8", [x, 0.12, z]).dodaj(toczony([[0.24 * k, 0.34 * k], [0.21 * k, 0.46 * k], [0.1 * k, 0.56 * k], [0, 0.58 * k]], 12), "#2a2448", [x, 0.12, z]); for (let i = 0; i < 4; i++) s.dodaj(kula(0.022, 0), "#8a7aff", [x + Math.sin(i * 1.57) * 0.17 * k, 0.12 + 0.47 * k, z + Math.cos(i * 1.57) * 0.17 * k]); } },
  "🌸": (b2, s) => { b2.dodaj(kloc(0.02, 0.42, 6), "#5a8a3a", [0, 0.28, 0]); obracane(b2, 5, 0.13, (x, z, a) => b2.dodaj(kula(0.11, 0), "#f49ac0", [x, 0.52, z], [0.5, a, 0], [0.8, 0.3, 1.2])); s.dodaj(kula(0.06, 0), "#ffe08a", [0, 0.55, 0]); for (const k of [-1, 1]) b2.dodaj(kula(0.1, 0), "#6a9a42", [k * 0.11, 0.24, 0], [0, 0, k * 0.6], [1.3, 0.25, 0.6]); },
  "🌙": (b2, s) => s.dodaj(kolko(0.19, 0.065, Math.PI * 1.25, 14), "#e8ecff", [0, 0.6, 0], [0, 0.4, 2]).dodaj(new THREE.OctahedronGeometry(0.06), "#ffffff", [0.24, 0.84, 0]),
  "✉️": (b2, s) => { b2.dodaj(deska(0.52, 0.34, 0.03), "#f0e4cc", [0, 0.5, 0], [-0.35, 0.3, 0.08]).dodaj(deska(0.36, 0.02, 0.035), "#c8b48e", [-0.09, 0.56, 0.03], [-0.35, 0.3, -0.5]).dodaj(deska(0.36, 0.02, 0.035), "#c8b48e", [0.1, 0.56, -0.02], [-0.35, 0.3, 0.68]); s.dodaj(kula(0.05, 0), "#e0483c", [0.01, 0.48, 0.04], [], [1, 1, 0.5]); },
  "⚪": (b2, s) => { for (const [x, z, k] of [[0, 0, 1], [0.24, 0.1, 0.6], [-0.18, 0.16, 0.5]]) b2.dodaj(glaz(0.17 * k, 3, 3), "#f0f0ec", [x, 0.16 * k + 0.12, z], [], [1.2, 0.8, 1]); s.dodaj(kula(0.05, 0), "#ffffff", [0, 0.38, 0]); },
  "🌿": (b2) => { for (let i = 0; i < 6; i++) { const a = i * 1.05; b2.dodaj(kloc(0.014, 0.5, 5), "#4a7a3a", [Math.sin(a) * 0.09, 0.32, Math.cos(a) * 0.09], [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25]); for (let j = 0; j < 4; j++) b2.dodaj(kula(0.075, 0), j % 2 ? "#6ab86a" : "#4f9a58", [Math.sin(a + j) * (0.1 + j * 0.02), 0.22 + j * 0.12, Math.cos(a + j) * (0.1 + j * 0.02)], [0.5, a + j, 0], [0.8, 0.25, 1.3]); } },
  "⚫": (b2, s) => { b2.dodaj(kula(0.2), "#14121c", [0, 0.5, 0]); s.dodaj(kolko(0.29, 0.014, Math.PI * 2, 20), "#a894f0", [0, 0.5, 0], [1.2, 0.3, 0]); },
};
WYGLAD_CELU.zbierz = (b2, s, { c2 }) => {
  const duze = new Bryla(), swiecace = new Bryla();
  (ZNALEZISKA[c2.ikona] || ((b3, s3) => s3.dodaj(new THREE.OctahedronGeometry(0.2), "#ffe08a", [0, 0.6, 0], [], [0.8, 1.2, 0.8])))(duze, swiecace);
  wstawBryle(b2, duze, [0, 0, 0], [0, 0, 0], 1.55); wstawBryle(s, swiecace, [0, 0, 0], [0, 0, 0], 1.55);
  // Płaski kamień z mchem i krąg światła, żeby dało się to wypatrzyć w trawie.
  b2.dodaj(glaz(0.42, 2, 3), "#7d766e", [0, 0.02, 0], [], [1.2, 0.34, 1.1]).dodaj(glaz(0.2, 4, 2), "#6d6860", [0.48, 0.05, -0.2]).dodaj(kula(0.18, 0), "#5a7a3a", [-0.32, 0.12, 0.2], [], [1.3, 0.35, 1]);
  s.dodaj(kolko(0.62, 0.018, Math.PI * 2, 24), "#ffe08a", [0, 0.14, 0], [Math.PI / 2, 0, 0]);
};
// Ścieżka odcisków butów, złamana gałąź i strzęp materiału.
WYGLAD_CELU.slad = (b2, s) => {
  for (let i = 0; i < 7; i++) { const k = i % 2 ? 1 : -1, z = -1.5 + i * 0.5, x = Math.sin(z * 0.8) * 0.35 + k * 0.16; b2.dodaj(kula(0.13, 0), "#2e241c", [x, 0.07, z], [0, 0.25, 0], [0.75, 0.16, 1.25]).dodaj(kula(0.08, 0), "#2e241c", [x - 0.02, 0.07, z - 0.21], [], [0.85, 0.18, 0.9]); }
  b2.dodaj(kloc(0.035, 0.7, 6), "#6a4a32", [0.75, 0.12, 0.3], [0, 0.5, 1.45]).dodaj(kloc(0.025, 0.45, 6), "#8a6242", [0.95, 0.26, 0.55], [0.8, 0, 0.7]).dodaj(deska(0.32, 0.015, 0.2), "#a83a32", [0.62, 0.24, 0.22], [0.25, 0.7, 0.35]);
  s.dodaj(kolko(0.85, 0.02, Math.PI * 2, 24), "#8fe0ff", [0, 0.13, 0], [Math.PI / 2, 0, 0], [0.75, 1.9, 1]);
};
WYGLAD_CELU.obrona = (b2, s, c1) => zbudujScenke(c1, b2, s);

// ---------- Otoczenie sekretów ----------

// Co leży przy ukrytej skrzyni: ktoś tu kiedyś obozował.
function otoczenieSkrzyni(x, z, kat) {
  const b2 = new Bryla(), s = new Bryla(), h = (lx, lz) => miejsce.wysokosc(x + lx * Math.cos(kat) + lz * Math.sin(kat), z + lz * Math.cos(kat) - lx * Math.sin(kat)) - miejsce.wysokosc(x, z), nr = Math.abs(Math.round(x + z)) % 3;
  const model = (nazwa, skala, lx, lz, k, p) => b2.gotowy(nazwa, skala, [lx, h(lx, lz), lz], k, p);
  if (nr === 0) { model("tent", 4, -1.7, -0.9, 0.7, "tkanina"); wstawBryle(b2, klocek("koc")[0], [1.3, h(1.3, -0.2), -0.2], [0, 0.5, 0]); } else if (nr === 1) { model("rubble_half", 0.4, 1.4, -0.7, 0.3, "kamien"); model("pillar_decorated", 0.55, -1.4, -0.8, 0.2, "kamien"); } else { model("barrel_small_stack", 0.5, -1.4, -0.4, 0.3, "drewno"); model("crate_open", 2.8, 1.35, -0.4, 0.5, "drewno"); }
  model("sack", 4.4, 1.15, 0.85, 0.8, "tkanina");
  for (const [lx, lz, r, i] of [[-0.9, -1.3, 0.55, 3], [0.6, -1.4, 0.7, 5], [1.9, -1.4, 0.4, 8], [-2.2, 0.5, 0.3, 6]]) b2.dodaj(glaz(r, i, 3), i % 2 ? "#8a8680" : "#77736e", [lx, h(lx, lz) + r * 0.25, lz], [0, i, 0], [1.1, 0.85, 1]).dodaj(kula(r * 0.55, 0), "#5a7a3a", [lx, h(lx, lz) + r * 0.95, lz], [], [1.2, 0.25, 1]);
  dodajBryle(b2, s, x, z, kat);
}
// Cztery menhiry z runami od środka, bruk między nimi i ołtarz z tablicą. h: wysokość ziemi względem środka.
function wygladKregu(b2, s, o, h) {
  for (const k of o.kamienie) {
    const lx = k.x - o.x, lz = k.z - o.z, y = h(lx, lz), a = Math.atan2(-lx, -lz), wstecz = (d) => [lx + Math.sin(a) * d, lz + Math.cos(a) * d];
    b2.dodaj(glaz(0.62, 3, 3), "#77727e", [lx, y + 0.8, lz], [0, a, 0], [0.8, 2.05, 0.55]).dodaj(glaz(0.4, 6, 2), "#5e5a66", [lx + 0.5, y + 0.08, lz - 0.2], [], [1.1, 0.6, 1]).dodaj(kula(0.3, 0), "#5a7a3a", [lx, y + 1.95, lz], [0, a, 0], [1.1, 0.4, 0.8]).dodaj(kula(0.26, 0), "#4c6a34", [lx - 0.35, y + 0.14, lz + 0.2], [], [1.3, 0.4, 1]);
    // Runa: pionowa kreska i trzy ukośne.
    const [rx, rz] = wstecz(0.37);
    s.dodaj(deska(0.05, 0.75, 0.03), "#a894f0", [rx, y + 1.05, rz], [0, a, 0]);
    for (const [d, q] of [[0.24, 0.7], [0, -0.7], [-0.2, 0.7]]) s.dodaj(deska(0.045, 0.32, 0.03), "#c8b8ff", [rx + Math.cos(a) * 0.09 * Math.sign(q), y + 1.05 + d, rz - Math.sin(a) * 0.09 * Math.sign(q)], [0, a, q]);
  }
  for (const [r, n] of [[1.5, 9], [2.35, 14], [3.2, 19]]) obracane(b2, n, r, (lx, lz, a, i) => { if ((i * 7 + n) % 5) b2.dodaj(kostka(0.78, 0.14, 0.6), ["#8a858f", "#7a7580", "#96919b"][(i + n) % 3], [lx, h(lx, lz) + 0.03, lz], [0, a + (i % 3 - 1) * 0.08, 0]); });
  b2.dodaj(walec(0.85, 1, 0.22, 10), "#6a6672", [0, 0.1, 0]).dodaj(walec(0.42, 0.55, 0.62, 10), "#7a7680", [0, 0.5, 0]).dodaj(kostka(1.05, 0.12, 0.75), "#a8a2b0", [0, 0.88, 0.02], [0.32, 0, 0]);
  for (let i = 0; i < 4; i++) b2.dodaj(deska(0.72 - (i % 2) * 0.2, 0.015, 0.05), "#4a4654", [0, 0.99 - i * 0.045, -0.12 + i * 0.13], [0.32, 0, 0]);
  for (const k of [-1, 1]) { b2.dodaj(kloc(0.05, 0.2, 7), "#efe6d4", [k * 0.7, 0.3, 0.35]); s.dodaj(kula(0.05, 0), "#ffd27a", [k * 0.7, 0.46, 0.35], [], [0.8, 1.6, 0.8]); }
}
// Skalne wejście podparte belkami, z latarnią i ścieżką z płaskich kamieni.
function wygladJaskini(b2, s) {
  const skaly = ["#6a645e", "#5c5752", "#77706a"];
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; b2.dodaj(glaz(0.75 + (i % 3) * 0.2, i, 3), skaly[i % 3], [Math.cos(a) * 1.95, 0.25 + Math.sin(a) * 2.15, -0.25 - (i % 2) * 0.3], [i, i * 2, 0], [1.1, 0.85, 1.15]); }
  for (let i = 0; i < 7; i++) b2.dodaj(glaz(1.25 + (i % 2) * 0.25, i + 20, 3), skaly[(i + 1) % 3], [(i - 3) * 0.85, 0.6 + (i % 2) * 1 + (i === 3 ? 0.7 : 0), -1.75], [0, i, 0], [1.15, 0.9, 1]);
  for (const [x, y, z, r] of [[-1.5, 2.15, -0.5, 0.6], [0.4, 2.95, -0.8, 0.75], [1.7, 1.75, -0.6, 0.5], [-2.4, 0.9, -0.7, 0.45]]) b2.dodaj(kula(r), "#54733a", [x, y, z], [], [1.3, 0.35, 1]);
  b2.dodaj(new THREE.CircleGeometry(1.45, 20), "#050308", [0, 0.95, -0.35]);
  // Stemple i belka.
  for (const k of [-1, 1]) b2.dodaj(kloc(0.13, 2.1), "#6a4a32", [k * 1.08, 1, 0.42], [0, 0, k * 0.07]).dodaj(glaz(0.36, k + 4, 2), "#77706a", [k * 1.55, 0.1, 0.75]);
  b2.dodaj(kloc(0.14, 2.8), "#7a5438", [0, 2.08, 0.42], [0, 0, Math.PI / 2 + 0.04]);
  b2.dodaj(deska(0.02, 0.3, 0.02), "#4a4a52", [0.55, 1.85, 0.5]).dodaj(kloc(0.1, 0.05), "#4a4a52", [0.55, 1.7, 0.5]); s.dodaj(kula(0.1, 0), "#ffd27a", [0.55, 1.58, 0.5]);
  for (let i = 0; i < 5; i++) b2.dodaj(kloc(0.022, 0.55 + (i % 3) * 0.25, 5), "#4a5a30", [-0.95 + i * 0.42, 1.95 - (i % 3) * 0.12, 0.3], [0.05, 0, (i % 2 ? 1 : -1) * 0.12]);
  for (const [x, z, r] of [[0.1, 0.95, 0.42], [-0.2, 1.7, 0.36], [0.25, 2.4, 0.33], [-0.1, 3.05, 0.27]]) b2.dodaj(glaz(r, 3, 2), "#8a8478", [x, 0.02, z], [0, z * 3, 0], [1.2, 0.24, 0.95]);
  for (const [x, z, k] of [[-0.9, 1.1, 1], [-1.15, 0.95, 0.65], [1.3, 1.25, 0.8]]) { b2.dodaj(kloc(0.04 * k, 0.22 * k, 6), "#d8e8d8", [x, 0.12 * k, z]); s.dodaj(kula(0.12 * k), "#6affc0", [x, 0.25 * k, z], [], [1, 0.5, 1]); }
}
// Świeżo usypany kopiec, wbita łopata i krzyż z pomalowanych desek.
function wygladKopczyka(b2, s) {
  b2.dodaj(glaz(1.1, 7, 3), "#6e4c30", [0, 0.02, 0], [], [1.3, 0.42, 1.2]);
  for (let i = 0; i < 11; i++) b2.dodaj(glaz(0.12 + (i % 3) * 0.05, i, 1), i % 3 ? "#7e5a3a" : "#8a8680", [Math.sin(i * 2.4) * (1.1 + (i % 3) * 0.2), 0.06, Math.cos(i * 2.4) * (1.05 + (i % 2) * 0.25)]);
  for (const k of [0.785, -0.785]) { b2.dodaj(deska(1.75, 0.08, 0.27), "#8a6242", [0, 0.5 + k * 0.02, 0], [0, k, 0.03]); s.dodaj(deska(1.6, 0.02, 0.15), "#d8452e", [0, 0.55 + k * 0.02, 0], [0, k, 0.03]); }
  b2.dodaj(kloc(0.035, 1.3, 7), "#8a6242", [1.05, 0.85, -0.55], [0.12, 0, -0.22]).dodaj(deska(0.3, 0.05, 0.05), "#6a4a32", [1.19, 1.49, -0.48], [0, 0, -0.22]).dodaj(deska(0.27, 0.4, 0.035), "#8a8e98", [0.9, 0.16, -0.62], [0.12, 0, -0.22]);
}
// Stragan wędrownego kupca: lada z towarem, pasiasty daszek, dywan i skrzynie.
function wygladStraganu(b2, s) {
  b2.dodaj(deska(2.6, 0.03, 1.9), "#7a2f3a", [0.9, 0.02, 0.35]).dodaj(deska(2.3, 0.035, 1.6), "#a8483a", [0.9, 0.022, 0.35]);
  for (const x of [0.95, 1.6, 2.25]) b2.dodaj(kostka(0.62, 0.72, 0.6), x === 1.6 ? "#8a6242" : "#7a5438", [x, 0.36, 0]);
  b2.dodaj(kostka(2.1, 0.08, 0.82), "#94704a", [1.6, 0.76, 0]);
  for (const x of [0.65, 2.55]) for (const [z, w] of [[-0.42, 2.25], [0.42, 1.95]]) b2.dodaj(kloc(0.045, w, 7), "#6a4a32", [x, w / 2, z]);
  for (let i = 0; i < 8; i++) b2.dodaj(deska(0.27, 0.04, 1.15), i % 2 ? "#e8dcc0" : "#b0463a", [0.66 + i * 0.27, 2.12, 0], [0.33, 0, 0]).dodaj(deska(0.27, 0.2, 0.03), i % 2 ? "#e8dcc0" : "#b0463a", [0.66 + i * 0.27, 1.86, 0.55]);
  for (const [x, k] of [[0.95, "#c03a4a"], [1.15, "#3a7ac0"], [1.35, "#4aa85a"]]) b2.dodaj(toczony([[0, 0.8], [0.08, 0.82], [0.08, 0.93], [0.03, 1], [0.035, 1.08]], 9), k, [x, 0, 0.12]);
  s.dodaj(new THREE.OctahedronGeometry(0.12), "#8ad8ff", [1.72, 0.96, 0.05]).dodaj(kula(0.09), "#ff6a7a", [2.05, 0.9, 0.12]).dodaj(kula(0.11), "#ffd27a", [2.42, 1.62, 0.42]);
  b2.dodaj(deska(0.03, 0.2, 0.03), "#4a4a52", [2.42, 1.8, 0.42]).gotowy("crates_stacked", 0.5, [2.95, 0, -0.35], 0.4, "drewno").gotowy("sack", 5, [0.35, 0, -0.7], 0.8, "tkanina");
}
// Ołtarz krwi: stopnie, misa, cztery świece i rowki, którymi spływa krew.
function wygladOltarza(b2, s) {
  b2.dodaj(walec(1.55, 1.65, 0.16, 8), "#352a34", [0, 0.08, 0]).dodaj(walec(1.1, 1.25, 0.2, 8), "#4a3a44", [0, 0.24, 0]).dodaj(walec(0.5, 0.75, 0.75, 8), "#5e4a54", [0, 0.7, 0]).dodaj(walec(0.75, 0.48, 0.22, 12), "#4a3a44", [0, 1.17, 0]);
  s.dodaj(new THREE.CircleGeometry(0.6, 18).rotateX(-Math.PI / 2), "#d01838", [0, 1.29, 0]);
  obracane(b2, 4, 1.28, (x, z, a, i) => { b2.dodaj(kloc(0.075, 0.3 + (i % 2) * 0.12, 8), "#d8ccc0", [x, 0.3, z]).dodaj(kloc(0.12, 0.05, 8), "#2a2028", [x, 0.17, z]); s.dodaj(kula(0.055, 0), "#ff8a5a", [x, 0.55 + (i % 2) * 0.08, z], [], [0.8, 1.7, 0.8]); });
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; s.dodaj(deska(0.05, 0.02, 0.62), "#b01430", [Math.sin(a) * 0.95, 0.35, Math.cos(a) * 0.95], [0, a, 0]); b2.dodaj(stozek(0.09, 0.42, 6), KOSC, [Math.sin(a) * 0.62, 1.4, Math.cos(a) * 0.62], [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3]); }
  b2.dodaj(kula(0.15), KOSC, [0.5, 0.42, 0.85]).dodaj(deska(0.13, 0.09, 0.12), KOSC, [0.5, 0.34, 0.95]);
}
