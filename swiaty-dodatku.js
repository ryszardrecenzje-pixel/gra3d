// Krainy dodatku „Lód i ogień”: Jotunheim (zamiecie, pękający lód, śpiący olbrzym, po którym się chodzi) i Muspelheim (rzeki lawy, gejzery, żar). Dane lochów: dodatek.js.
// miejsce.dodatek: { rzeki, tafle, gejzery, ciekawostki, kamienie, chlod, zar, … }, istnieje tylko w tych dwóch krainach.

const LOD_I_OGIEN = {
  olbrzym: { x: 0, z: -176 }, tafle: [[-80, 137, 17], [154, -52, 17], [-150, -45, 15]],
  rzeki: [[-1.66, 62, 9], [3.11, 60, 12], [0.6, 58, 7]], szerokosc: 3.4, mostCo: 38, most: 3.4, // [kąt, początek, jak bardzo się wije]
  chlodCzas: 50, grzeje: 7, zarCzas: 14, zarRuch: 4.5, dno: 0.35, gejzery: 11, okres: 9,
};
dolozUkryte(KRAINY, { jotunheim: "🧊 Jotunheim", muspelheim: "🌋 Muspelheim" });
Object.assign(MIASTA, { jotunheim: "Cicha Zagroda", muspelheim: "Letniskowo" });
Object.assign(WIOSKI, { jotunheim: "Paluszkowo", muspelheim: "Przypalanka" });
Object.assign(POGODY, { jotunheim: { ladnie: 3, chmury: 2, zamiec: 4 }, muspelheim: { ladnie: 4, chmury: 2, mgla: 1 } });
Object.assign(NOCNE_NIEBO, { jotunheim: "#0c1838", muspelheim: "#200a10" });
Object.assign(BARWY_KWIATOW, { jotunheim: ["#ffffff", "#bfe8ff", "#8fb8ff"], muspelheim: ["#ff8a3a", "#ffd24a", "#ff5a3a"] });
Object.assign(BRZMIENIA, { jotunheim: { ton: 52, skala: "mol", mrok: "mol", prowadzi: "dzwonki", akord: "smyczki", tlo: "chor" }, muspelheim: { ton: 50, skala: "dor", mrok: "mol", prowadzi: "skrzypce", akord: "lutnia", tlo: "chor" } });
Object.assign(OSADY_KRAIN, { jotunheim: ["wieza", "ruina", "oboz", "tartak"], muspelheim: ["kopalnia", "ruina", "wieza", "oboz"] });
Object.assign(SPRZETY_LOCHOW, {
  kolebka: ["poslanie", "skrzynki", "stolek"], gardlo: ["gruz", "gruzowisko", "skrzynki"], kuchniaJotunow: ["beczka", "antalek", "stolZastawiony", "worek", "paki"], dolinaMamutow: ["gruz", "poslanie", "skrzynki"], senOlbrzyma: ["stolikZeSwiecami", "poslanie", "stolek", "swiece"],
  popielisko: ["beczka", "gruz", "stolRozbity", "worek"], rzekaZelaza: ["beczulki", "paki", "skrzynki"], kopalniaIskier: ["skrzynki", "gruzowisko", "beczulki", "stojakBroni"], ogrodOgni: ["antalek", "stolek", "gruz"], kuzniaKonca: ["stojakBroni", "beczka", "paki", "beczulki"],
});
Object.assign(KLIMATY, {
  jotunheim: { niebo: "#b4cfe6", mgla: [46, 140], trawa: ["#d4e4f0", "#f4faff"], swiatlo: ["#e0ecff", "#7488a8", 1.45], slonce: ["#e4efff", 2.3], drzewa: [["swierkSnieg", 1.8], ["sopel", 1.1], ["krzakSnieg", 1], ["martwe", 0.35], ["skala", 0.9], ["runa", 0.12]], barwa: "#dcebf8", woda: "#9fd8f0", dom: ["#7a6a5c", "#dfeaf4"], drobinki: ["#ffffff", 1.2, 1.8],
    skala: "#8fa4b8", piach: "#b8ccdc", droga: "#9aa4ae", bruk: "#a8b4c0", porost: 0.3, zielen: ["#e4eef6", "#8fa8b8"], drzewo: "swierkSnieg", krzak: "krzakSnieg", mapa: "#d4e6f4", sztandar: "#3f7ab8" },
  muspelheim: { niebo: "#5a2a26", mgla: [42, 135], trawa: ["#4a3a34", "#5f4438"], swiatlo: ["#ffc8a0", "#5a2a24", 1.55], slonce: ["#ffb880", 2.5], drzewa: [["drzewoZaru", 1.3], ["bazalt", 1.1], ["krzakZaru", 1.5], ["martwe", 0.7], ["skala", 1]], barwa: "#a88478", woda: "#d8683a", dom: ["#6a5550", "#2f2628"], drobinki: ["#ff9a4a", 0.5, -1.6],
    skala: "#2e2426", piach: "#6a4a3a", droga: "#6e5548", bruk: "#7a6a66", porost: 0.35, zielen: ["#8a3a24", "#4a3a34"], drzewo: "drzewoZaru", krzak: "krzakZaru", mapa: "#4a3230", sztandar: "#c8482a" },
});
Object.assign(BARWY_MAPY, { jotunheim: KLIMATY.jotunheim.mapa, muspelheim: KLIMATY.muspelheim.mapa });
Object.assign(MOTYWY, {
  kolebka: { posadzka: "deski", ozdoby: [["sopel", 12, "#ffffff"], ["klocek", 14, "#ffffff"], ["krysztal", 8, "#c8ecff"]], pochodnie: "#a8e4ff", naga: 0.5 }, gardlo: { posadzka: "lod", ozdoby: [["sopel", 24, "#ffffff"], ["skala", 12, "#b8cce0"]], pochodnie: "#c8f0ff", naga: 0.8 },
  kuchniaJotunow: { posadzka: "deski", ozdoby: [["garnek", 9, "#ffffff"], ["lyzka", 8, "#ffffff"], ["workiMaki", 12, "#ffffff"], ["grzyb", 10, "#e8d0b0"]], pochodnie: "#ffb35a", naga: 0.6 }, dolinaMamutow: { posadzka: "lod", ozdoby: [["kosci", 20, "#ffffff"], ["sopel", 10, "#ffffff"], ["skala", 12, "#c8d8e4"]], pochodnie: "#a8e4ff", naga: 0.75 },
  senOlbrzyma: { posadzka: "plyty", ozdoby: [["plotek", 16, "#ffffff"], ["krysztal", 10, "#c8b8ff"], ["samotneDrzwi", 6, "#ffffff"]], pochodnie: "#c8b0ff", naga: 0.55 },
  popielisko: { posadzka: "skala", ozdoby: [["komin", 14, "#ffffff"], ["martwe", 10, "#5a4a48"], ["skala", 10, "#5a4e4e"]], kaluze: "#ff6a1c", pochodnie: "#ff8a3c", naga: 0.9 }, rzekaZelaza: { posadzka: "blachy", ozdoby: [["bazalt", 16, "#ffffff"], ["kowadlo", 6, "#ffffff"], ["skala", 10, "#6a4a42"]], kaluze: "#ff7a1c", pochodnie: "#ff7a2c", naga: 0.95 },
  kopalniaIskier: { posadzka: "skala", ozdoby: [["krysztal", 20, "#ffd86a"], ["bazalt", 12, "#ffffff"], ["zebatka", 6, "#ffffff"]], pochodnie: "#ffd86a", naga: 0.9 }, ogrodOgni: { posadzka: "mech", ozdoby: [["kwiatOgnia", 26, "#ffffff"], ["krzakZaru", 14, "#ffffff"], ["drzewoZaru", 6, "#ffffff"]], pochodnie: "#ff9a4a", naga: 0.5 },
  kuzniaKonca: { posadzka: "blachy", ozdoby: [["kowadlo", 14, "#ffffff"], ["mieczWZiemi", 12, "#ffffff"], ["bazalt", 10, "#ffffff"], ["zebatka", 6, "#ffffff"]], kaluze: "#ff4a1c", pochodnie: "#ff6a2c", naga: 0.95 },
});

// ---------- Co stoi i rośnie ----------

Object.assign(OZDOBY, {
  sopel: { r: 0.6, krysztal: true, buduj: (b2) => { const los = losowanie(31); for (let i = 0; i < 5; i++) { const a = i * 1.26, h = 1 + los() * 1.7; b2.dodaj(stozek(0.24 + los() * 0.12, h, 6), i % 2 ? "#dff4ff" : "#b4def4", [Math.cos(a) * 0.45 * (i ? 1 : 0), h / 2 - 0.1, Math.sin(a) * 0.45 * (i ? 1 : 0)], [los() * 0.4 - 0.2, 0, los() * 0.4 - 0.2]); } } },
  runa: { r: 0.6, buduj: (b2) => { b2.dodaj(glaz(0.8, 4, 3), "#8a94a4", [0, 0.9, 0], [0, 0.3, 0.05], [0.8, 1.5, 0.45]); for (const [y, k] of [[1.4, 0.6], [1, -0.5], [0.6, 0.6]]) b2.dodaj(kostka(0.3, 0.05, 0.05), "#7ae0ff", [0, y, 0.36], [0, 0, k]); } },
  klocek: { r: 0.7, buduj: (b2) => b2.dodaj(kostka(1, 1, 1), "#c8584a", [0, 0.5, 0], [0, 0.3, 0]).dodaj(kostka(0.8, 0.8, 0.8), "#5a8ac8", [1, 0.4, 0.5], [0, 0.9, 0]).dodaj(kostka(0.7, 0.7, 0.7), "#e8c04a", [0.3, 1.35, 0.1], [0, 0.7, 0]) },
  garnek: { r: 1.4, buduj: (b2) => { b2.dodaj(toczony([[0, 0], [1, 0.05], [1.3, 0.7], [1.2, 1.5], [1.35, 1.6], [1.25, 1.68], [1.1, 1.5], [0, 1.45]], 20), "#4a4e5a"); for (const k of [-1, 1]) b2.dodaj(kolko(0.28, 0.07, Math.PI * 2, 10), "#6a7080", [k * 1.42, 1.2, 0], [0, Math.PI / 2, 0]); b2.dodaj(walec(1.12, 1.12, 0.06, 20), "#c88a3a", [0, 1.47, 0]); } },
  lyzka: { r: 0.7, buduj: (b2) => b2.dodaj(obly([[-1.9, 0.12, 0, 0.12], [0.6, 0.24, 0, 0.12], [1.1, 0.2, 0, 0.1]], 9), "#a87a4c").dodaj(kula(0.6), "#94683e", [1.6, 0.2, 0], [], [1.2, 0.35, 0.85]) },
  plotek: { r: 0.8, buduj: (b2) => { for (const x of [-0.8, 0.8]) b2.dodaj(walec(0.08, 0.1, 1.3, 7), "#f4f0e8", [x, 0.6, 0]); for (const y of [0.45, 0.95]) b2.dodaj(kostka(2, 0.13, 0.08), "#ffffff", [0, y, 0.05]); } },
  komin: { r: 0.7, buduj: (b2) => { const los = losowanie(8); for (let i = 0; i < 9; i++) b2.dodaj(kostka(0.95 - i * 0.03, 0.36, 0.95 - i * 0.03), barwa("#6a4a42").multiplyScalar(0.75 + los() * 0.5).getStyle(), [0, 0.18 + i * 0.35, 0], [0, los() * 0.12, 0]); b2.dodaj(kostka(1, 0.16, 1), "#3a2c2c", [0, 3.3, 0]); } },
  bazalt: { r: 0.8, buduj: (b2) => { const los = losowanie(17); for (let i = 0; i < 9; i++) { const a = i * 0.785, d = i ? 0.55 : 0, h = 0.7 + los() * 1.9; b2.dodaj(new THREE.CylinderGeometry(0.31, 0.33, h, 6), i % 2 ? "#4a4650" : "#37343e", [Math.cos(a) * d, h / 2 - 0.05, Math.sin(a) * d]); } } },
  drzewoZaru: { r: 0.45, ...drzewoLisciaste(131, 3.4, 0.22, "#2a1f20", ["#c8401c", "#e8702a", "#8a2a1c"], 1.4) }, krzakZaru: { r: 0, ...krzewiasty(41, 0.65, ["#a83a1c", "#d8682a", "#5a2a20"]) },
  kwiatOgnia: { r: 0, buduj: (b2) => { const los = losowanie(23); for (let i = 0; i < 4; i++) { const x = (los() - 0.5) * 0.9, z = (los() - 0.5) * 0.9, h = 0.5 + los() * 0.6; rura(b2, [x, 0, z], [x + 0.06, h, z], 0.03, 0.02, "#3a4a24", 5); for (let k = 0; k < 6; k++) b2.dodaj(kula(0.09, 0), k % 2 ? "#ffb03a" : "#ff5a2c", [x + 0.06 + Math.cos(k * 1.05) * 0.11, h, z + Math.sin(k * 1.05) * 0.11], [], [1, 1.5, 1]); } } },
  mieczWZiemi: { r: 0.4, buduj: (b2) => b2.dodaj(kostka(0.2, 1.5, 0.06), "#8a90a0", [0, 0.7, 0], [0.12, 0.4, 0.1]).dodaj(kostka(0.7, 0.1, 0.12), "#c9973a", [-0.13, 1.45, 0.07], [0.12, 0.4, 0.1]).dodaj(kostka(0.1, 0.4, 0.1), "#4a3024", [-0.16, 1.68, 0.1], [0.12, 0.4, 0.1]) },
});
// Mamut: kudłaty, z trąbą i kłami. Chodzi jak reszta czworonogów.
BUDOWY.mamut = (w) => {
  const c1 = w.kolor, c2 = w.kolor2, noga = (b2) => b2.dodaj(obly([[0, 0.16, 0, 0.2], [0, -0.3, 0, 0.17], [0, -0.66, 0, 0.15], [0, -0.74, 0.02, 0.17]], 10), c1).dodaj(kula(0.05, 0), "#d8c8a8", [0.07, -0.72, 0.15]).dodaj(kula(0.05, 0), "#d8c8a8", [-0.07, -0.72, 0.15]);
  return [
    ["korpus", "", [0, 1.02, 0], (b2) => {
      b2.dodaj(obly([[0, 0, -0.78, 0.1], [0, 0.04, -0.62, 0.36], [0, 0.12, -0.2, 0.46], [0, 0.24, 0.24, 0.47], [0, 0.22, 0.56, 0.3], [0, 0.2, 0.68, 0.1]], 16, 0.92), c1);
      for (let i = 0; i < 26; i++) { const k = i % 2 ? 1 : -1, z = -0.62 + i * 0.048; b2.dodaj(obly([[k * 0.38, 0.06, z, 0.09], [k * 0.44, -0.2, z, 0.07], [k * 0.4, -0.46 - (i % 3) * 0.05, z, 0.004]], 6), i % 3 ? c2 : c1); }
      if (w.lod) for (let i = 0; i < 5; i++) b2.dodaj(stozek(0.05, 0.3, 5), w.lod, [(i % 2 ? 1 : -1) * 0.34, -0.45, -0.4 + i * 0.2], [Math.PI, 0, 0]);
      if (w.siodlo) b2.dodaj(obly([[0, 0.5, -0.22, 0.12], [0, 0.6, 0.02, 0.2], [0, 0.6, 0.22, 0.1]], 10, 1.4), w.siodlo);
    }],
    ["glowa", "korpus", [0, 0.36, 0.62], (b2, s) => {
      b2.dodaj(kula(0.32), c1, [0, 0.06, 0.08], [], [0.95, 1.1, 1]).dodaj(kula(0.2), c2, [0, 0.36, 0.02], [], [0.9, 0.9, 1]);
      b2.dodaj(obly([[0, -0.02, 0.3, 0.15], [0, -0.26, 0.42, 0.11], [0, -0.6, 0.42, 0.08], [0, -0.82, 0.5, 0.06], [0, -0.84, 0.62, 0.045]], 10), c1);
      for (const k of [-1, 1]) { b2.dodaj(obly([[k * 0.16, -0.14, 0.26, 0.055], [k * 0.3, -0.42, 0.46, 0.05], [k * 0.28, -0.5, 0.78, 0.036], [k * 0.12, -0.34, 0.98, 0.006]], 9), w.kiel); b2.dodaj(kula(0.17), c2, [k * 0.32, 0.06, -0.06], [0, k * 0.5, 0], [0.3, 1.1, 0.9]); s.dodaj(kula(0.03, 0), w.oczy, [k * 0.2, 0.1, 0.33]); }
    }],
    ["ogon", "korpus", [0, 0.1, -0.74], (b2) => b2.dodaj(obly([[0, 0, 0, 0.05], [0, -0.24, -0.06, 0.03], [0, -0.42, -0.04, 0.05], [0, -0.5, -0.04, 0.004]], 7), c2)],
    ["nogaL", "", [0.24, 0.78, 0.4], noga], ["nogaP", "", [-0.24, 0.78, 0.4], noga], ["nogaTP", "", [-0.24, 0.78, -0.44], noga], ["nogaTL", "", [0.24, 0.78, -0.44], noga],
  ];
};
BUDOWY.owca = (w) => {
  const noga = (b2) => b2.dodaj(walec(0.045, 0.04, 0.42, 7), w.kolor2, [0, -0.2, 0]);
  return [
    ["korpus", "", [0, 0.62, 0], (b2) => { const los = losowanie(5); b2.dodaj(kula(0.3), w.kolor, [0, 0.02, 0], [], [0.95, 0.9, 1.35]); for (let i = 0; i < 30; i++) { const a = los() * 6.3, z = los() * 0.8 - 0.4, r = 0.28 * Math.sqrt(1 - z * z * 3.2); b2.dodaj(kula(0.1, 1), i % 4 ? w.kolor : barwa(w.kolor).multiplyScalar(0.9).getStyle(), [Math.cos(a) * r, 0.03 + Math.sin(a) * r, z]); } }],
    ["glowa", "korpus", [0, 0.18, 0.44], (b2, s) => { b2.dodaj(kula(0.13), w.kolor2, [0, 0, 0.05], [0.4, 0, 0], [0.8, 0.9, 1.35]).dodaj(kula(0.1, 1), w.kolor, [0, 0.12, -0.02]); for (const k of [-1, 1]) { b2.dodaj(kula(0.06), w.kolor2, [k * 0.14, 0.04, -0.02], [0, 0, k * -0.5], [1.4, 0.5, 0.7]); s.dodaj(kula(0.022, 0), w.oczy, [k * 0.075, 0.04, 0.15]); if (w.rogi) b2.dodaj(kolko(0.1, 0.035, Math.PI * 1.5, 12), w.rogi, [k * 0.17, 0.06, -0.03], [0, k * 1.3, 0]); } }],
    ["ogon", "korpus", [0, 0.05, -0.42], (b2) => b2.dodaj(kula(0.07), w.kolor)],
    ["nogaL", "", [0.12, 0.42, 0.24], noga], ["nogaP", "", [-0.12, 0.42, 0.24], noga], ["nogaTP", "", [-0.12, 0.42, -0.24], noga], ["nogaTL", "", [0.12, 0.42, -0.24], noga],
  ];
};

// ---------- Teren ----------

const olbrzymWstal = () => postac?.decyzje?.olbrzym === "wstal";
// Części śpiącego olbrzyma: środek, półosie, wysokość. Leży na plecach, głową na zachód.
const CIALO_OLBRZYMA = [[-47, 0, 11, 11, 9.5], [-14, 0, 25, 15, 8.4], [8, 0, 18, 15, 10.5], [36, 7.5, 24, 6, 6], [36, -7.5, 24, 6, 6], [59, 8, 4.5, 5.5, 9.5], [59, -8, 4.5, 5.5, 9.5], [-10, 20, 24, 4.6, 4.2], [-10, -20, 24, 4.6, 4.2]];
function wysokoscOlbrzyma(x, z) {
  const { x: ox, z: oz } = LOD_I_OGIEN.olbrzym, u = x - ox, v = z - oz;
  if (Math.abs(u) > 68 || Math.abs(v) > 30) return 0;
  let h = 0;
  for (const [cx, cz, a, b2, w] of CIALO_OLBRZYMA) { const q = ((u - cx) / a) ** 2 + ((v - cz) / b2) ** 2; if (q < 1) h = Math.max(h, w * (1 - q) ** 0.6); }
  return olbrzymWstal() ? -Math.min(2.4, h * 0.4) : h; // po przebudzeniu zostaje dolina w jego kształcie
}
const naOlbrzymie = (x, z) => miejsce.kraina === "jotunheim" && !olbrzymWstal() && wysokoscOlbrzyma(x, z) > 1.5;
// Punkty rzeki co 3 metry; co kilkadziesiąt metrów jest kamienny próg, po którym da się przejść suchą stopą.
function punktyRzeki([kat, od, wije], nr) {
  const p = [];
  for (let d = od; d < SWIAT.granica + 4; d += 3) { const bok = Math.sin(d * 0.045 + nr * 2) * wije * Math.min(1, (d - od) / 40), k = (d - od) % LOD_I_OGIEN.mostCo; p.push({ x: Math.sin(kat) * d + Math.cos(kat) * bok, z: Math.cos(kat) * d - Math.sin(kat) * bok, prog: k > LOD_I_OGIEN.mostCo - LOD_I_OGIEN.most * 2 }); }
  return p;
}
// Woła to zbudujKraine, zanim wybierze miejsca na stawy i budowle. zajete: koła, w których nic nie może stanąć.
function planDodatku(kraina) {
  if (kraina === "jotunheim") return { tafle: LOD_I_OGIEN.tafle.map(([x, z, r]) => ({ x, z, r })), rzeki: [], zajete: [...LOD_I_OGIEN.tafle.map(([x, z, r]) => ({ x, z, r: r + 5 })), ...[[-45, 15], [-14, 25], [14, 25], [42, 20]].map(([x, r]) => ({ x: LOD_I_OGIEN.olbrzym.x + x, z: LOD_I_OGIEN.olbrzym.z, r }))] };
  if (kraina === "muspelheim") { const rzeki = LOD_I_OGIEN.rzeki.map(punktyRzeki); return { tafle: [], rzeki, zajete: rzeki.flatMap((r) => r.filter((_, i) => i % 3 === 0).map((p) => ({ x: p.x, z: p.z, r: LOD_I_OGIEN.szerokosc + 3 }))) }; }
  return null;
}
const wZajetym = (plan, x, z, luz = 0) => Boolean(plan) && plan.zajete.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + luz);
function odRzeki(plan, x, z) {
  let naj = null, d = Infinity;
  for (const r of plan.rzeki) for (const p of r) { const q = Math.abs(p.x - x) + Math.abs(p.z - z) < d * 1.5 ? Math.hypot(p.x - x, p.z - z) : Infinity; if (q < d) { d = q; naj = p; } }
  return [d, naj];
}
function terenDodatku(plan, x, z, h) {
  if (plan.rzeki.length) { const [d] = odRzeki(plan, x, z); return h - 0.7 * (1 - smukle(LOD_I_OGIEN.szerokosc * 0.5, LOD_I_OGIEN.szerokosc + 2.5, d)); }
  for (const q of plan.tafle) { const o = Math.hypot(x - q.x, z - q.z); if (o < q.r + 9) h += (q.poziom - h) * (1 - smukle(q.r + 1, q.r + 9, o)); }
  return h + wysokoscOlbrzyma(x, z);
}

const bezTrawy = (plan, x, z) => plan.tafle.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + 1) || (plan.rzeki.length > 0 && odRzeki(plan, x, z)[0] < LOD_I_OGIEN.szerokosc + 1);
// Barwi ziemię: osmalone brzegi lawy oraz sweter w paski, spodnie i skórę olbrzyma. Zwraca, ile tam gołej ziemi.
function barwaDodatku(plan, x, z, kolor) {
  if (plan.rzeki.length) { const w = 1 - smukle(LOD_I_OGIEN.szerokosc, LOD_I_OGIEN.szerokosc + 4, odRzeki(plan, x, z)[0]); if (w) kolor.lerp(K2.set("#1c1416"), w * 0.85); return w; }
  if (olbrzymWstal()) return 0;
  const h = wysokoscOlbrzyma(x, z); if (h < 0.4) return 0;
  const u = x - LOD_I_OGIEN.olbrzym.x, w = smukle(0.4, 1.8, h), pasek = Math.sin(u * 1.05) > 0.2;
  kolor.lerp(K2.set(u < -36 ? "#c4d6e6" : u < 24 ? (pasek ? "#b8505a" : "#ecdcc4") : u < 55 ? "#4f6f9c" : "#c4d6e6"), w * 0.85);
  return w * 0.7;
}

// ---------- Budowanie ----------

function zbudujDodatek(plan) {
  const m = miejsce.dodatek = { ...plan, chlod: 0, zar: 0, stoi: null, pekniecia: [], gejzery: [], t: 0 };
  if (miejsce.kraina === "jotunheim") { zbudujTafle(m); if (!olbrzymWstal()) ubierzOlbrzyma(m); horyzontOlbrzymow(); } else { zbudujRzeki(m); zbudujWulkan(m); }
}
function zbudujTafle(m) {
  const material = new THREE.MeshLambertMaterial({ color: "#8fcfea", emissive: "#2f6a8c", emissiveIntensity: 0.25 });
  miejsce.doZwolnienia.push(material);
  for (const [nr, q] of m.tafle.entries()) {
    const g = new THREE.CircleGeometry(q.r, 44).rotateX(-Math.PI / 2), o = new THREE.Mesh(g, material), b2 = new Bryla(), los = losowanie(nr * 7 + 3);
    o.position.set(q.x, miejsce.wysokosc(q.x, q.z) + 0.04, q.z); o.receiveShadow = true; miejsce.grupa.add(o); miejsce.doZwolnienia.push(g);
    for (let i = 0; i < 20; i++) { const a = i * 0.314, r = q.r + 0.4 + los() * 1.2, h = 0.4 + los() * 1.3; b2.dodaj(glaz(h, i, 2), i % 3 ? "#e8f4fb" : "#b8dcee", [Math.cos(a) * r, h * 0.2, Math.sin(a) * r], [0, los() * 6, 0], [1, 0.7, 0.8]); }
    // Coś dużego wmarzło w sam środek: łódź, kieł albo but.
    if (nr === 0) { b2.dodaj(obly([[-3, 0.2, 0, 0.1], [-1.6, 0.35, 0, 0.8], [1.2, 0.35, 0, 0.8], [3.2, 0.9, 0, 0.08]], 12), "#6a4a34").dodaj(walec(0.1, 0.13, 4.4, 8), "#5a3e2a", [0.2, 2.2, 0], [0, 0, 0.35]); }
    if (nr === 1) for (const k of [-1, 1]) b2.dodaj(obly([[k * 0.8, -0.2, 0, 0.4], [k * 2, 1.4, 0.4, 0.32], [k * 1.9, 3, 1.4, 0.2], [k * 0.9, 3.7, 2.2, 0.03]], 10), "#f0e6cc");
    if (nr === 2) b2.dodaj(obly([[-1.4, 0.7, 0, 0.8], [0.4, 0.6, 0, 0.8], [1.9, 0.4, 0, 0.55]], 12), "#7a4a30").dodaj(walec(0.85, 0.8, 2.2, 14), "#8a5838", [-1.3, 1.7, 0]).dodaj(kolko(0.86, 0.14, Math.PI * 2, 16), "#f4ead8", [-1.3, 2.75, 0], LEZY);
    dodajBryle(b2, null, q.x, q.z);
    dodajPrzeszkode(q.x, q.z, 1.8);
  }
}
// Twarz, broda, palce i guziki. Resztą ciała jest sam teren.
function ubierzOlbrzyma(m) {
  const { x: ox, z: oz } = LOD_I_OGIEN.olbrzym, b2 = new Bryla(), y0 = miejsce.wysokosc(ox, oz), y = (u, v) => miejsce.wysokosc(ox + u, oz + v) - y0, SKORA = "#c8d8e6", usmiech = postac?.decyzje?.olbrzym === "sen";
  b2.dodaj(obly([[-52, y(-52, 0) - 0.6, 0, 1.2], [-47.5, y(-47.5, 0) + 1.6, 0, 1.7], [-45.5, y(-45.5, 0) + 0.4, 0, 1.9], [-44, y(-44, 0) - 0.8, 0, 1], [-43.4, y(-44, 0) - 1.2, 0, 0.05]], 18), SKORA);
  for (const k of [-1, 1]) {
    b2.dodaj(kula(1.5), SKORA, [-50, y(-50, k * 4) - 0.1, k * 4], [], [0.8, 0.5, 1.3]).dodaj(obly([[-49.3, y(-49.3, k * 2.4) + 0.4, k * 2.6, 0.12], [-48.8, y(-49, k * 4) + 0.55, k * 4, 0.16], [-49.3, y(-49.3, k * 5.4) + 0.2, k * 5.5, 0.08]], 7), "#5a6a7c");
    b2.dodaj(obly([[-52.6, y(-52.6, k * 2) + 0.2, k * 2, 0.35], [-52.2, y(-52, k * 4) + 0.9, k * 4, 0.7], [-52, y(-52, k * 6) + 0.1, k * 6, 0.3]], 8), "#f4faff");
    b2.dodaj(kula(1.9), SKORA, [-46, 2.6, k * 10.4], [], [1, 1.1, 0.5]).dodaj(kula(1), "#a8bccc", [-46, 2.6, k * 11.1], [], [1, 1.1, 0.4]);
    for (let i = 0; i < 5; i++) { const v = k * (15.5 + i * 2.3), dl = i ? 3.4 - Math.abs(i - 2) * 0.4 : 2.4; b2.dodaj(obly([[12.2, 0.7, v, 0.1], [13, 0.8, v, 1.05], [13 + dl * 0.6, 1.1, v, 0.95], [13 + dl, 0.5, v, 0.7], [13 + dl + 0.5, 0.35, v, 0.05]], 14), SKORA).dodaj(kula(0.6), "#eef6fc", [13 + dl, 1, v], [], [0.8, 0.5, 0.9]); }
    for (let i = 0; i < 5; i++) b2.dodaj(kula(1.25 - i * 0.13), SKORA, [61.5, 8.4 - Math.abs(i - 1) * 0.9, k * (4.6 + i * 1.75)], [], [1, 1.2, 0.85]);
  }
  b2.dodaj(obly([[-42, y(-42, -2.6) + 0.2, usmiech ? -3.4 : -2.4, 0.25], [usmiech ? -41 : -42.2, y(-42, 0) + 0.35, 0, 0.4], [-42, y(-42, 2.6) + 0.2, usmiech ? 3.4 : 2.4, 0.25]], 9), "#9a7a8a");
  const los = losowanie(99);
  for (let i = 0; i < 46; i++) { const v = (los() - 0.5) * 15, u = -40.5 + los() * 5, dl = 4 + los() * 7; b2.dodaj(obly([[u - 0.7, y(u, v) - 0.3, v, 0.05], [u, y(u, v) + 0.1, v, 0.75], [u + dl * 0.5, Math.max(y(u + dl * 0.5, v), y(u, v) * 0.6) + 0.5, v * 1.08, 0.6], [u + dl, y(u + dl, v * 1.12) + 0.25, v * 1.12, 0.05]], 7), i % 3 ? "#f4faff" : "#d0e2ee"); }
  for (const u of [-22, -8, 6]) b2.dodaj(walec(1.3, 1.3, 0.5, 18), "#8a5c38", [u, y(u, 0) + 0.15, 0]).dodaj(kula(0.18, 0), "#3a2a1c", [u - 0.35, y(u, 0) + 0.42, 0.3]).dodaj(kula(0.18, 0), "#3a2a1c", [u + 0.35, y(u, 0) + 0.42, -0.3]);
  const g = dodajBryle(b2, null, ox, oz);
  g.traverse((q) => { q.castShadow = false; });
  m.olbrzym = { x: ox, z: oz, nos: [ox - 44, oz], oddech: 0 };
  // Kilka małych sosen wyrosło mu na brzuchu. Tysiąc lat to długo.
  const l = paczkaOzdob();
  for (const [u, v, k] of [[-2, 6, 0.9], [12, -7, 1.1], [17, 4, 0.8], [-27, -6, 0.7]]) l.dodaj("olbrzym", "swierkSnieg", ox + u, oz + v, k, u, "#ffffff");
  l.gotowe(miejsce.grupa);
}
// Dalekie sylwetki nie znikają we mgle.
function sylwetka(rysuj) {
  const punkty = [], kolory = [], g = new THREE.BufferGeometry(), trojkat = (a, b2, c1, kolor) => { punkty.push(...a, ...b2, ...c1); const k = barwa(kolor); for (let i = 0; i < 3; i++) kolory.push(k.r, k.g, k.b); };
  rysuj(trojkat);
  g.setAttribute("position", new THREE.Float32BufferAttribute(punkty, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(kolory, 3));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide, toneMapped: false }), o = new THREE.Mesh(g, mat);
  o.frustumCulled = false; o.renderOrder = -1; miejsce.grupa.add(o); miejsce.doZwolnienia.push(g, mat); return mat;
}
// Wokół krainy siedzą olbrzymi, którzy nie śpią. Bardzo starają się nie kichnąć.
function horyzontOlbrzymow() {
  miejsce.dodatek.dal = sylwetka((t) => {
    const obrys = [[-26, 0], [-24, 26], [-15, 44], [-8, 48], [-9, 58], [-5, 66], [5, 66], [9, 58], [8, 48], [15, 44], [24, 26], [26, 0]];
    for (const [a, k] of [[0.5, 1], [1.25, 0.8], [2.4, 1.1], [3.6, 0.9], [4.4, 1.2], [5.6, 0.85]]) { const sx = Math.sin(a) * 372, sz = Math.cos(a) * 372, p = ([x, y]) => [sx + Math.cos(a) * x * k, y * k - 6, sz - Math.sin(a) * x * k]; for (let i = 1; i < obrys.length; i++) t(p([0, 20]), p(obrys[i - 1]), p(obrys[i]), "#ffffff"); }
  });
}
function zbudujWulkan(m) {
  const a = 2.55, r = 390, x = Math.sin(a) * r, z = Math.cos(a) * r;
  m.wulkan = { x, z };
  m.dal = sylwetka((t) => { for (let i = 0; i < 26; i++) { const k = (j, d) => { const q = j / 26 * 6.283, w = d * (1 + 0.12 * Math.sin(j * 2.7)); return [x + Math.cos(q) * w, 0, z + Math.sin(q) * w]; }, dol = (j) => { const p = k(j % 26, 130); return [p[0], -8, p[2]]; }, gora = (j) => { const p = k(j % 26, 24); return [p[0], 96 + 5 * Math.sin((j % 26) * 1.9), p[2]]; }; t(dol(i), dol(i + 1), gora(i), i % 2 ? "#ffffff" : "#d8d0d0"); t(gora(i), dol(i + 1), gora(i + 1), i % 2 ? "#e8e0e0" : "#ffffff"); } });
  sylwetka((t) => { for (let j = 0; j < 3; j++) { const b0 = a + 3.14 + (j - 1) * 0.55, px = (d, bok) => { const w = 25 + d * 95, q = b0 + Math.sin(d * 7 + j) * 0.06; return [x + Math.sin(q) * w + Math.cos(q) * bok, 95 - d * 97, z + Math.cos(q) * w - Math.sin(q) * bok]; }; for (let i = 0; i < 12; i++) { const d = i / 12, s = 3 + d * 3; t(px(d, -s), px(d, s), px(d + 1 / 12, -s), "#ff8a2c"); t(px(d + 1 / 12, -s), px(d, s), px(d + 1 / 12, s), "#ff5a1c"); } } });
}
function zbudujRzeki(m) {
  for (const r of m.rzeki) {
    const punkty = [], kolory = [], indeks = [], g = new THREE.BufferGeometry(), jasny = barwa("#ffb02a"), ciemny = barwa("#c8300c"), b2 = new Bryla();
    r.forEach((p, i) => {
      const q = r[Math.min(i + 1, r.length - 1)], w = r[Math.max(i - 1, 0)], dl = Math.hypot(q.x - w.x, q.z - w.z) || 1, nx = (q.z - w.z) / dl, nz = -(q.x - w.x) / dl, S = LOD_I_OGIEN.szerokosc * (0.85 + 0.2 * Math.sin(i * 0.9));
      for (let j = 0; j < 5; j++) { const t = (j - 2) / 2, x = p.x + nx * t * S, z = p.z + nz * t * S, k = ciemny.clone().lerp(jasny, (1 - Math.abs(t)) * (0.7 + 0.3 * Math.sin(i * 1.7 + j))); punkty.push(x, miejsce.wysokosc(x, z) + 0.16, z); kolory.push(k.r, k.g, k.b); if (i && j) { const n = i * 5 + j; indeks.push(n - 6, n - 5, n - 1, n - 1, n - 5, n); } }
      if (p.prog) for (const k of [-1, 0, 1]) b2.dodaj(glaz(1.35, i + k, 2), k ? "#4a4248" : "#5a5058", [p.x + nx * k * 2.1, miejsce.wysokosc(p.x + nx * k * 2.1, p.z + nz * k * 2.1) + 0.12, p.z + nz * k * 2.1], [0, i, 0], [1.15, 0.3, 1.15]);
      if (i % 3 === 1) miejsce.blaski?.push([p.x, p.z, 7, "#ff7a2c"]);
      if (i % 2) for (const k of [-1, 1]) b2.dodaj(glaz(0.5, i, 2), "#2c2426", [p.x + nx * k * (S + 0.4), miejsce.wysokosc(p.x + nx * k * (S + 0.4), p.z + nz * k * (S + 0.4)) + 0.05, p.z + nz * k * (S + 0.4)], [0, i * 2, 0], [1.3, 0.7, 1]);
    });
    g.setAttribute("position", new THREE.Float32BufferAttribute(punkty, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(kolory, 3)); g.setIndex(indeks); g.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }), o = new THREE.Mesh(g, mat);
    miejsce.grupa.add(o); miejsce.doZwolnienia.push(g, mat); (m.lawa ||= []).push(mat);
    dodajBryle(b2, null, 0, 0).position.y = 0;
  }
}
// Woła to wejdzDoKrainy, gdy stoją już budowle i gniazda.
function urzadzDodatek() {
  const m = miejsce.dodatek; if (!m) return;
  if (miejsce.kraina === "muspelheim") {
    const los = losowanie(4711);
    for (let i = 0; i < 60 && m.gejzery.length < LOD_I_OGIEN.gejzery; i++) {
      const p = dzikieMiejsce(los); if (!p || odRzeki(m, ...p)[0] < 9 || m.gejzery.some((q) => Math.hypot(q.x - p[0], q.z - p[1]) < 34)) continue;
      const b2 = new Bryla(), s = new Bryla(); for (let j = 0; j < 11; j++) { const a = j * 0.571; b2.dodaj(glaz(0.55, j, 2), j % 2 ? "#5a4a44" : "#7a5c4a", [Math.cos(a) * 1.7, 0.08, Math.sin(a) * 1.7], [0, a, 0], [1.1, 0.7, 0.9]); } s.dodaj(walec(1.35, 1.35, 0.05, 18), "#ff8a3a", [0, 0.1, 0]);
      dodajBryle(b2, s, p[0], p[1]); m.gejzery.push({ x: p[0], z: p[1], t: i * 1.7 % LOD_I_OGIEN.okres, syk: false });
    }
  }
  postawCiekawostki(m);
  if (!odlozonaPostac && !postac.widziane.hart) { postac.widziane.hart = 1; dziennik("🛡️ Tutejsi wrogowie są zahartowani: im szybciej bijesz, tym słabiej działa nadwyżka. Tu nikt nie pada od jednego ciosu.", "#ffd8a0"); }
}

// ---------- Zagrożenia ----------

// Zimno i żar nie zabijają: zatrzymują się na jednej trzeciej życia, więc postój przy klawiaturze nikogo nie kosztuje postaci.
function podgryzaj(ile, kolor) {
  const b2 = bohater, dno = maksZycie() * LOD_I_OGIEN.dno;
  if (b2.zycie > dno) { b2.zycie = Math.max(dno, b2.zycie - maksZycie() * ile); b2.blysk = 0.05; napisNad(b2, "−" + liczba(maksZycie() * ile), kolor, 14); }
}
function wyrzucBohatera(x, z, czas, luk) {
  zsiadz(); koniecLowienia();
  Object.assign(bohater, { przewrot: -1, atak: -1, pokaz: null, kat: Math.atan2(x - bohater.x, z - bohater.z), lot: { x1: bohater.x, z1: bohater.z, x2: x, z2: z, u: 0, czas, luk } });
  zagrajDzwiek("unik");
}
const cieploObok = () => (miejsce.blaski || []).some(([x, z]) => Math.abs(x - bohater.x) < LOD_I_OGIEN.grzeje && Math.hypot(x - bohater.x, z - bohater.z) < LOD_I_OGIEN.grzeje);
// Ikony obok wzmocnień: jak bardzo zmarzła albo rozgrzała się postać.
const stanKrainy = () => { const m = miejsce?.dodatek; return !m ? [] : m.chlod > 0.15 ? [`🥶 ${Math.round(m.chlod * 100)}%`] : m.zar > 0.3 ? [`🥵 ${Math.round(m.zar * 100)}%`] : []; };
function ruszDodatek(dt) {
  const m = miejsce?.dodatek;
  if (!m || !bohater || bohater.martwy) return;
  m.t += dt; m.tyk = (m.tyk || 0) + dt;
  if (m.dal) m.dal.color.copy(scena.background).lerp(K2.set(miejsce.kraina === "jotunheim" ? "#5a7a9c" : "#140808"), 0.34);
  const tyk = m.tyk > 0.5; if (tyk) m.tyk = 0;
  if (miejsce.kraina === "jotunheim") { ruszZamiec(m, dt, tyk); ruszLod(m, dt); ruszOlbrzyma(m, dt); } else { ruszLawe(m, dt, tyk); ruszZar(m, dt, tyk); ruszGejzery(m, dt); }
}
function ruszZamiec(m, dt, tyk) {
  const wieje = pogoda.rodzaj === "zamiec" && !wBezpiecznym() && !odlozonaPostac;
  if (wieje && !m.wieje) dziennik("🌨️ Zamieć! Ogrzej się przy ogniu, zanim zmarzniesz. W mieście i przy pochodniach jest ciepło.", "#bfe8ff");
  m.wieje = wieje;
  if (tyk) m.grzeje = !wieje || cieploObok();
  m.chlod = ogranicz(m.chlod + dt * (m.grzeje ? -1 / 6 : 1 / LOD_I_OGIEN.chlodCzas), 0, 1);
  if (wieje && Math.random() < dt * 40) { const x = bohater.x + 14 - Math.random() * 28, z = bohater.z + 14 - Math.random() * 28; czastka(x, bohater.y + Math.random() * 4, z, 11, -1, 4, "#ffffff", 0.9, 0); }
  if (m.chlod > 0.5 && !m.uprzedzony) { m.uprzedzony = true; napisNad(bohater, "Marzniesz! Poszukaj ognia", "#bfe8ff", 17); } else if (m.chlod < 0.2) m.uprzedzony = false;
  if (m.chlod >= 1) { bohater.spowolniony = Math.max(bohater.spowolniony || 0, 0.3); if (tyk) podgryzaj(0.035, "#a8e4ff"); }
}
function ruszLod(m, dt) {
  for (const p of [...m.pekniecia]) if ((p.t -= dt) <= 0) { miejsce.grupa.remove(p.o); m.pekniecia = m.pekniecia.filter((q) => q !== p); }
  const q = m.tafle.find((t) => Math.hypot(t.x - bohater.x, t.z - bohater.z) < t.r - 0.5);
  if (!q || bohater.lot) return void (m.lod = null);
  const l = m.lod;
  if (!l || Math.hypot(l.x - bohater.x, l.z - bohater.z) > 2.6) return void (m.lod = { x: bohater.x, z: bohater.z, t: 0, rysy: 0 });
  l.t += dt;
  if (l.t > 1.4 + l.rysy * 0.9 && l.rysy < 3) {
    l.rysy++; zagrajDzwiek("lod"); if (l.rysy === 1) napisNad(bohater, "Lód trzeszczy!", "#e0f6ff", 17);
    peknijLod(m, l.x, l.z, l.rysy * 0.9, "#ffffff", 9);
  }
  if (l.t > 4.3) {
    zagrajDzwiek("plusk"); peknijLod(m, l.x, l.z, 2.2, "#1c4a68", 14, true); rozprysnij(l.x, bohater.y + 0.4, l.z, "lod", 30, 7); podgryzaj(0.1, "#a8e4ff");
    m.chlod = Math.min(1, m.chlod + 0.35); m.lod = null; postac.licznik.przereble = (postac.licznik.przereble || 0) + 1;
    const a = Math.atan2(bohater.x - q.x, bohater.z - q.z); wyrzucBohatera(q.x + Math.sin(a) * (q.r + 4), q.z + Math.cos(a) * (q.r + 4), 0.9, 4);
  }
}
function peknijLod(m, x, z, r, kolor, t, dziura = false) {
  let g;
  if (dziura) g = new THREE.CircleGeometry(r, 9); else { const p = []; for (let i = 0; i < 7; i++) { let a = i * 0.9 + Math.random() * 0.5, d = 0; for (let k = 0; k < 3; k++) { const a2 = a + (Math.random() - 0.5) * 0.7, d2 = d + r * 0.6, n = 0.05; p.push(Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a2) * d2, Math.sin(a2) * d2, 0, Math.cos(a2 + n) * d2, Math.sin(a2 + n) * d2, 0); a = a2; d = d2; } } g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); }
  g.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: kolor, side: THREE.DoubleSide }), o = new THREE.Mesh(g, mat);
  o.position.set(x, miejsce.wysokosc(x, z) + 0.07 + (dziura ? 0 : 0.02), z); miejsce.grupa.add(o); miejsce.doZwolnienia.push(g, mat); m.pekniecia.push({ o, t });
}
// Oddycha: para z nosa, a z bliska słychać chrapanie. Czasem się przeciąga i wtedy wszystko drży.
function ruszOlbrzyma(m, dt) {
  const o = m.olbrzym; if (!o) return;
  const d = Math.hypot(o.nos[0] - bohater.x, o.nos[1] - bohater.z), blisko = Math.hypot(o.x - bohater.x, o.z - bohater.z) < 90;
  if (!blisko) return;
  const faza = m.t % 7;
  if (faza > 3.6 && faza < 5.6 && Math.random() < dt * 55) for (const k of [-1, 1]) czastka(o.nos[0] + 1.6, miejsce.wysokosc(...o.nos) + 0.6, o.nos[1] + k * 0.8, 3.4, 3.6 + Math.random(), k * 0.7, "#f4fbff", 1.7, -0.3);
  if (faza < o.oddech && d < 60) { zagrajDzwiek("sztuczka"); napisNad({ x: o.nos[0], y: miejsce.wysokosc(...o.nos) + 4, z: o.nos[1], skala: 1 }, ["Chrrr…", "Chrrr… pięć minut…", "Fiuuu…", "Chrrr… owca… sto…"][Math.floor(Math.random() * 4)], "#e0f0ff", 20); }
  o.oddech = faza;
  if ((o.ruch = (o.ruch ?? 40) - dt) < 0) { o.ruch = 50 + Math.random() * 60; if (naOlbrzymie(bohater.x, bohater.z)) { wstrzasnij(0.7); zagrajDzwiek("grzmot"); napisNad(bohater, "Przewraca się na bok… nie, jednak nie", "#e0f0ff", 16); } }
}
function ruszLawe(m, dt, tyk) {
  if (m.lawa) { const j = 0.88 + 0.12 * Math.sin(m.t * 1.6); for (const x of m.lawa) x.color.setScalar(j); }
  const [d, p] = odRzeki(m, bohater.x, bohater.z);
  if (d < 26 && Math.random() < dt * 14) { const r = m.rzeki.flat()[Math.floor(Math.random() * 1e6) % m.rzeki.flat().length]; if (Math.hypot(r.x - bohater.x, r.z - bohater.z) < 40) czastka(r.x + Math.random() * 4 - 2, miejsce.wysokosc(r.x, r.z) + 0.3, r.z + Math.random() * 4 - 2, 0, 2.4 + Math.random() * 2, 0, "#ffb04a", 1.1, 3); }
  const wulkan = m.wulkan; if (Math.random() < dt * 6) czastka(wulkan.x + Math.random() * 20 - 10, 98, wulkan.z + Math.random() * 20 - 10, Math.random() * 8, 14 + Math.random() * 14, 0, "#ff8a3a", 2.6, 4);
  if (d > LOD_I_OGIEN.szerokosc - 0.4 || p.prog || bohater.lot || bohater.nietykalny > 0 || odlozonaPostac) return void (m.wLawie = 0);
  if (!m.wLawie) { m.wLawie = 0.45; zagrajDzwiek("ogien"); if (!postac.widziane.lawa) { postac.widziane.lawa = 1; dziennik("🌋 Lawa parzy! Przechodź po ciemnych kamieniach albo przeskakuj przewrotem.", "#ffb08a"); } }
  if ((m.wLawie += dt) > 0.5) { m.wLawie = 0.02; if (siedziNa) zsiadz(); podgryzaj(0.07, "#ff8a4a"); rozprysnij(bohater.x, bohater.y + 0.2, bohater.z, "ogien", 12, 4); }
}
function ruszZar(m, dt, tyk) {
  const s = m.stoi;
  if (wBezpiecznym() || lowienie || trwaScena || odlozonaPostac || !s || Math.hypot(s.x - bohater.x, s.z - bohater.z) > LOD_I_OGIEN.zarRuch) { m.stoi = { x: bohater.x, z: bohater.z }; m.zar = Math.max(0, m.zar - 0.25); return; }
  m.zar = Math.min(1, m.zar + dt / LOD_I_OGIEN.zarCzas);
  if (m.zar > 0.6 && Math.random() < dt * 20) czastka(bohater.x + Math.random() * 2 - 1, bohater.y + 0.1, bohater.z + Math.random() * 2 - 1, 0, 1.8, 0, "#ff9a4a", 0.8, 0);
  if (m.zar > 0.6 && !m.syczy) { m.syczy = true; napisNad(bohater, "Podeszwy zaczynają dymić! Rusz się", "#ffb08a", 17); } else if (m.zar < 0.3) m.syczy = false;
  if (m.zar >= 1 && tyk) podgryzaj(0.035, "#ff9a5a");
}
function ruszGejzery(m, dt) {
  for (const q of m.gejzery) {
    q.t += dt; const d = Math.hypot(q.x - bohater.x, q.z - bohater.z);
    if (d < 45 && q.t > LOD_I_OGIEN.okres - 1.8 && Math.random() < dt * 26) czastka(q.x + Math.random() * 2 - 1, miejsce.wysokosc(q.x, q.z) + 0.3, q.z + Math.random() * 2 - 1, 0, 1.6, 0, "#ffd0a0", 0.6, 0);
    if (q.t < LOD_I_OGIEN.okres) continue;
    q.t = 0; if (d > 45) continue;
    const y = miejsce.wysokosc(q.x, q.z); for (let i = 0; i < 46; i++) czastka(q.x + Math.random() - 0.5, y + 0.3, q.z + Math.random() - 0.5, Math.random() * 3 - 1.5, 9 + Math.random() * 10, Math.random() * 3 - 1.5, i % 3 ? "#ffb06a" : "#fff0d8", 1.3, 9);
    if (d < 22) zagrajDzwiek("plusk");
    if (d < 2.4 && !bohater.lot && !odlozonaPostac) {
      // Gejzer wynosi w górę i do przodu, tam, gdzie patrzy bohater.
      podgryzaj(0.03, "#ffb08a"); let dl = 26; const kat = bohater.kat; while (dl > 6 && !wolneMiejsce(q.x + Math.sin(kat) * dl, q.z + Math.cos(kat) * dl, 1)) dl -= 2;
      wyrzucBohatera(q.x + Math.sin(kat) * dl, q.z + Math.cos(kat) * dl, 1.9, 15); postac.licznik.gejzery = (postac.licznik.gejzery || 0) + 1; napisNad(bohater, "Juhuuu!", "#ffe0a0", 22); sprawdzOsiagniecia();
    }
  }
}
function rysujDodatekNaMapie(p, X, Z, skala, opisy) {
  const m = miejsce.dodatek; if (!m) return;
  for (const q of m.tafle) { p.fillStyle = "#a8dcf4"; p.beginPath(); p.arc(X(q.x), Z(q.z), q.r * skala, 0, 7); p.fill(); }
  if (m.olbrzym) { const { x, z } = m.olbrzym; p.fillStyle = "#b8ccdc"; for (const [cx, cz, a, b2] of CIALO_OLBRZYMA) { p.beginPath(); p.ellipse(X(x + cx), Z(z + cz), a * skala, b2 * skala, 0, 0, 7); p.fill(); } }
  p.strokeStyle = "#ff7a2c"; p.lineJoin = p.lineCap = "round"; p.lineWidth = Math.max(2, LOD_I_OGIEN.szerokosc * 2 * skala);
  for (const r of m.rzeki) { p.beginPath(); r.forEach((q, i) => (i ? p.lineTo(X(q.x), Z(q.z)) : p.moveTo(X(q.x), Z(q.z)))); p.stroke(); }
  p.fillStyle = "#2f2426"; for (const q of m.rzeki.flat()) if (q.prog) { p.beginPath(); p.arc(X(q.x), Z(q.z), Math.max(1.5, 2.4 * skala), 0, 7); p.fill(); }
  p.lineCap = "butt";
}
function znakiDodatkuNaMapie(p, X, Z, opisy) {
  const m = miejsce.dodatek; if (!m) return;
  if (m.olbrzym) podpis(p, "💤", X(m.olbrzym.x), Z(m.olbrzym.z) + 6, "#ffffff", opisy ? 22 : 14);
  for (const q of m.gejzery) if (opisy || odleglosc(q, bohater) < 70) podpis(p, "♨️", X(q.x), Z(q.z) + 5, "#ffffff", opisy ? 13 : 11);
  for (const q of m.ciekawostki || []) if (q.zauwazona || dotkniete(q.klucz)) podpis(p, q.ikona, X(q.x), Z(q.z) + 5, "#ffffff", opisy ? 17 : 12);
}

// ---------- Ciosy bossów ----------

Object.assign(WLASNE_CIOSY, {
  // Kołysze: raz bije lewa połowa, raz prawa, coraz szybciej.
  kolysanka: { nazwa: "Kołysanka", pole: "lod", zrob: (w, m) => {
    const n = m ? 5 : 3, kat = katDo(w, w.cel) + Math.PI / 2, { x, z } = w;
    kroki(w, 1.05, Array.from({ length: n }, (_, i) => () => { zagrajDzwiek("wspomnienie"); ostrzez(w, { ksztalt: "stozek", x, z, kat: kat + (i % 2) * Math.PI, luk: 1.45, r: 14, czas: 1.05, sila: 2.4, styl: "lod" }); if (m) { const [q, y] = obokCelu(w, 5); kolo(w, q, y, 2.2, 1.3, 1.6, "lod"); } }));
    return n * 1.05 + 0.2; } },
  // Trzy fale rozchodzą się od stóp: przeskakuj z pierścienia na pierścień.
  tupniecie: { nazwa: "Tupnięcie", pole: "piasek", zrob: (w, m) => {
    const { x, z } = w, fale = m ? 5 : 4; wstrzasnij(0.35);
    kroki(w, 0.55, Array.from({ length: fale }, (_, i) => () => ostrzez(w, { ksztalt: "pierscien", x, z, r1: i * 3.4, r: (i + 1) * 3.4, czas: 1, sila: 2.3, styl: "ziemia", potem: () => wstrzasnij(0.3) })));
    if (m) poCzasie(fale * 0.55 + 0.4, () => { if (zyje(w)) kolo(w, w.cel.x, w.cel.z, 4, 1.1, 2.6, "ziemia"); });
    return fale * 0.55 + (m ? 1.4 : 0.6); } },
  // Najpierw wciąga powietrze, potem je wydmuchuje stożkiem.
  wdechWydech: { nazwa: "Wdech i wydech", pole: "lod", zrob: (w, m) => {
    const czas = m ? 2 : 1.7; ciagnij(w, czas, m ? 4 : 3.2); kolo(w, w.x, w.z, 4.6, czas, 2.8, "lod");
    poCzasie(czas, () => { if (!zyje(w)) return; ciagnij(w, 1.4, -4.2); const kat = katDo(w, w.cel); for (const b2 of m ? [-0.95, 0, 0.95] : [0]) ostrzez(w, { ksztalt: "stozek", x: w.x, z: w.z, kat: kat + b2, luk: 0.38, r: 16, czas: 1.1, sila: 2.4, styl: "lod" }); });
    return czas + 1.4; } },
  // Zupa się rozlewa: kałuże zostają na podłodze.
  goracaZupa: { nazwa: "Gorąca zupa", pole: "ogien", zrob: (w, m) => {
    kroki(w, 0.38, Array.from({ length: m ? 7 : 5 }, (_, i) => () => { const [x, z] = i ? obokCelu(w, 5) : [w.cel.x, w.cel.z]; kolo(w, x, z, 2.6, 1.15, 1.9, "ogien", () => { if (zyje(w)) polozPole(w, "ogien", x, z, 2.2, m ? 7 : 5); }); }));
    return (m ? 7 : 5) * 0.38 + 0.6; } },
  // Gejzery idą rzędami w stronę bohatera.
  erupcja: { nazwa: "Erupcja", pole: "ogien", zrob: (w, m) => {
    const kat = katDo(w, w.cel), linie = m ? [-0.6, -0.2, 0.2, 0.6] : [-0.4, 0, 0.4], { x, z } = w;
    kroki(w, 0.3, Array.from({ length: 5 }, (_, i) => () => { for (const b2 of linie) { const d = 3 + i * 3; kolo(w, x + Math.sin(kat + b2) * d, z + Math.cos(kat + b2) * d, 1.9, 0.95, 2, "ogien"); } }));
    if (m) poCzasie(1.8, () => { if (zyje(w)) ostrzez(w, { ksztalt: "pierscien", x: w.x, z: w.z, r1: 4, r: 11, czas: 1.1, sila: 2.2, styl: "ogien" }); });
    return m ? 3 : 2.2; } },
  // Lawa płynie korytami w poprzek areny, z jedną przerwą.
  rzekaLawy: { nazwa: "Rzeka lawy", pole: "ogien", zrob: (w, m) => {
    const n = m ? 3 : 2, { x, z } = w.cel, od = Math.random() * 3.1;
    kroki(w, 1.1, Array.from({ length: n }, (_, i) => () => { const a = od + i * 1.05, kx = Math.sin(a), kz = Math.cos(a); for (const bok of [-6.4, -3.2, 0, 3.2, 6.4]) if (bok !== (i % 2 ? 3.2 : -3.2)) ostrzez(w, { ksztalt: "linia", x: x + kz * bok - kx * 13, z: z - kx * bok - kz * 13, kat: a, dl: 26, szer: 2.8, czas: 1.15, sila: 2.2, styl: "ogien" }); }));
    return n * 1.1 + 0.2; } },
  // Uderza w kowadło: raz, dwa, i cała komnata płonie poza kręgami.
  mlotKowala: { nazwa: "Trzy uderzenia", pole: "ogien", zrob: (w, m) => {
    if (m && w.ktory % 3 === 0) { wszedzie(w, { czas: 3, sila: 4.4, styl: "ogien" }); return 3; }
    kroki(w, 0.75, Array.from({ length: m ? 4 : 3 }, (_, i) => () => { zagrajDzwiek("kuznia"); const { x, z } = w.cel; kolo(w, x, z, 3.2, 1, 2.4, "ogien", () => { if (!zyje(w)) return; wstrzasnij(0.3); for (let k = 0; k < 4; k++) ostrzez(w, { ksztalt: "linia", x, z, kat: k * Math.PI / 2 + i * 0.4, dl: 8, szer: 1.5, czas: 0.7, sila: 1.5, styl: "ogien" }); }); }));
    return m ? 3.4 : 2.6; } },
});
Object.assign(ROLA_WROGA, { snieznaNianka: "szaman", balwan: "berserker", sowaSniezna: "lucznik", katar: "wybuchowy", kucharczyk: "lucznik", rondel: "tarczownik", lowczyni: "lucznik", mamucik: "berserker", ziewak: "szaman", cienOlbrzyma: "berserker", kopciuch: "wybuchowy", zuzlowiec: "berserker", flisak: "lucznik", klocZelaza: "tarczownik", swietlikOgnia: "wybuchowy", wiertlo: "berserker", cmaOgnia: "lucznik", pienOgnia: "przywolywacz", czeladnik: "szaman", kowadlak: "berserker" });

// ---------- Żywioły lochów ----------

Object.assign(RODZAJE_ZYWIOLU, {
  sople: { ikona: "🧊", nazwa: "Sople u sufitu", opis: "W walce z góry spadają sople. Ranią też wrogów." },
  zar: { ikona: "♨️", nazwa: "Rozgrzane płyty", opis: "W walce rozpala się pas podłogi. Zejdź z niego, a wrogów zostaw." },
});
Object.assign(ZYWIOL_LOCHU, { kolebka: "sople", gardlo: "wiatr", kuchniaJotunow: "grzyby", dolinaMamutow: "slisko", senOlbrzyma: "czas", popielisko: "lawa", rzekaZelaza: "zar", kopalniaIskier: "slowo", ogrodOgni: "lawa", kuzniaKonca: "zar" });
RUCH_ZYWIOLU.sople = (z) => { if (z.t < 7 || !(bohater.wWalce > 0)) return; z.t = 0; for (let i = 0; i < 4; i++) { const p = punktObok(0, 6); if (p) poCzasie(i * 0.3, () => { if (miejsce.zywiol) zagrozenieZywiolu(p.x, p.z, 2, 1.3, 1.2, "lod", 0.2); }); } };
RUCH_ZYWIOLU.zar = (z) => {
  if (z.t < 7.5 || !(bohater.wWalce > 0)) return;
  z.t = 0; const { rana } = z, tu = miejsce, kat = Math.random() * 3.1, x = bohater.x - Math.sin(kat) * 9, y = bohater.z - Math.cos(kat) * 9; Object.assign(rana, { x, z: y });
  ostrzez(rana, { ksztalt: "linia", x, z: y, kat, dl: 18, szer: 3, czas: 1.5, sila: 1.2, styl: "ogien", potem: () => { if (tu === miejsce) for (let i = 1; i < 6; i++) ranaZywiolu(x + Math.sin(kat) * i * 3, y + Math.cos(kat) * i * 3, 1.7, 0.18, "ogien"); } });
};

// ---------- Boss świata, kolosy, stroje, wierzchowce, meble ----------

dolozUkryte(BOSSOWIE_SWIATA, { jotunheim: { id: "hati", od: 11, stroj: "hatiego" }, muspelheim: { id: "pramatka", od: 26, stroj: "pramatki" } });
Object.assign(PRZECIWNICY, {
  hati: { slabosc: ["ogien", "ostrze"], odpornosc: ["lod"], boss: true, sztuczka: "tupniecie", faza: ["wilkSzronu", "wilkSzronu"], nazwa: "Hati, który dogonił księżyc", zycie: 240, atak: [14, 20], doswiadczenie: 250, rozmiar: 2.6, lupy: { skora: [9, 11], serce: [6, 6] } },
  pramatka: { slabosc: ["lod", "obuch"], odpornosc: ["ogien"], boss: true, sztuczka: "erupcja", faza: "regeneracja", nazwa: "Pramatka Salamander", zycie: 240, atak: [14, 20], doswiadczenie: 250, rozmiar: 2, lupy: { ruda: [8, 10], serce: [6, 6] } },
  sniegodziad: { slabosc: ["ogien", "ostrze"], odpornosc: ["lod"], boss: true, sztuczka: "tupniecie", faza: "szal", nazwa: "Śniegołap", zycie: 215, atak: [12, 17], doswiadczenie: 200, rozmiar: 1.7, lupy: { skora: [9, 11], serce: [5, 5] } },
  popielec: { slabosc: ["lod", "swiatlo"], odpornosc: ["ogien"], boss: true, sztuczka: "erupcja", faza: "szal", nazwa: "Popielec, ptak z komina", zycie: 215, atak: [12, 17], doswiadczenie: 200, rozmiar: 1.8, lupy: { krysztal: [9, 11], serce: [5, 5] } },
});
Object.assign(WYGLADY, {
  hati: ["czworonog", { wilk: true, kolor: "#24304a", brzuch: "#bfe0ff", pysk: "#5a78a0", ogon: "#e8f4ff", oczy: "#ffffff" }], pramatka: ["smok", { kolor: "#ff8a3a", kolor2: "#5a1c14", brzuch: "#ffe0a0", kolce: "#2a1a1c", oczy: "#ffffff", skrzydla: 0.4, rogi: 3, runy: "#fff0a0" }],
  sniegodziad: ["mamut", { kolor: "#eef4f8", kolor2: "#c4d4e0", kiel: "#8fd8ff", oczy: "#3a8ad0", lod: "#a8e4ff" }], popielec: ["ptak", { kolor: "#3a2a2c", kolor2: "#ff8a3a", brzuch: "#ffce6a", dziob: "#ffb03a", oczy: "#ffffff", gruby: 1.25, czub: "#ff5a2c", blask: "#ffd06a", dlugiOgon: true }],
});
dolozUkryte(BESTIE, { jotunheim: { id: "sniegodziad", trofeum: "Kłąb wiecznego śniegu" }, muspelheim: { id: "popielec", trofeum: "Pióro z popiołu" } });
dolozUkryte(KOLOSY, { jotunheim: { nazwa: "Mama olbrzyma", skala: "#9fb4c8", porost: "#f4faff", blask: "#8fe4ff" }, muspelheim: { nazwa: "Chodzący Wulkan", skala: "#4a3a3c", porost: "#8a3a24", blask: "#ff9a3a" } });
Object.assign(STROJE, {
  hatiego: { dodatek: true, dzial: "plaszcz", nazwa: "Futro łowcy księżyca", kolor: "#3a5078", boss: "hati" }, pramatki: { dodatek: true, dzial: "bron", nazwa: "Żywy ogień", kolor: "#ff8a2c", boss: "pramatka" },
  kocowa: { dodatek: true, dzial: "plaszcz", nazwa: "Kocyk olbrzyma", kolor: "#8fb4e0", znajdzki: "jotunheim" }, popielna: { dodatek: true, dzial: "plaszcz", nazwa: "Tysiąca iskier", kolor: "#c8481c", znajdzki: "muspelheim" },
  jotunska: { dodatek: true, dzial: "barwa", nazwa: "Lodowiec", kolor: "#a8d8f0", osiagniecie: "jotunheim" }, muspelska: { dodatek: true, dzial: "barwa", nazwa: "Rozżarzone węgle", kolor: "#8a2a1c", osiagniecie: "muspelheim" },
  runiczna: { dodatek: true, dzial: "bron", nazwa: "Runy obu światów", kolor: "#a8f0d8", osiagniecie: "runy" },
});
dolozUkryte(ZNAJDZKI, {
  jotunheim: { nazwa: "Zagubiona skarpetka olbrzyma", wiele: "Zagubione skarpetki", ikona: "🧦", kolor: "#8fc8ff", stroj: "kocowa" }, muspelheim: { nazwa: "Szklana łza", wiele: "Szklane łzy", ikona: "🔥", kolor: "#ffb04a", stroj: "popielna" },
});
dolozUkryte(POSAGI, { jotunheim: { nazwa: "Posąg Tego, Który Nie Kichnął", premie: { zycieProc: 0.015 }, opis: "życie +1,5%" }, muspelheim: { nazwa: "Posąg Ostatniego Klienta", premie: { obrazenia: 0.01 }, opis: "obrażenia +1%" } });
Object.assign(NAZWY_OBOZOW, { jotunheim: ["Zimna Stopa", "Pod Kichnięciem", "Obóz Szeptaczy"], muspelheim: ["Osmalone Brwi", "Ostatni Kubek Wody", "Pod Dymem"] });
dolozUkryte(GATUNKI, { jotunheim: ["Mrożonka pospolita", "Śledź pod pierzynką", "Miętus szeptacz", "Król Przerębli"], muspelheim: ["Karaś wędzony na żywo", "Węgorz żarowy", "Sandacz al dente", "Król Wrzątku"] });
dolozUkryte(GOSPODARZE, {
  jotunheim: [["Gospodyni Szeptana", true, "#e8d8b0", "#6a8ab0", "„Tylko cicho z tym młotkiem. On śpi. No, wszyscy tu śpimy, jak się da.”"]],
  muspelheim: [["Gospodarz Opalony", false, "#3a2420", "#b8562c", "„Ogrzewanie mam za darmo. Dach wymieniam co tydzień.”"]],
});
Object.assign(WIERZCHOWCE, {
  mamut: { nazwa: "Mamucik Tupcio", ikona: "🦣", tempo: 2.2, siodlo: 1.72, skala: 1.02, wyglad: ["mamut", { kolor: "#8a5f44", kolor2: "#6a4632", kiel: "#fff4dc", oczy: "#2a1c14", siodlo: "#a8323a" }], skad: "Dodatek: ukończ wszystkie lochy Jotunheimu", warunek: (p) => LOCHY_DODATKU.slice(0, 5).every((id) => p.ukonczone[id]) },
  zarnik: { nazwa: "Żarogrzywy", ikona: "🔥", tempo: 2.3, siodlo: 1.42, skala: 1.12, wyglad: ["kon", { kolor: "#2a1c20", kolor2: "#ff8a2c", swieci: true, czaprak: "#7a1c14", oczy: "#ffe07a" }], skad: "Dodatek: ukończ wszystkie lochy Muspelheimu", warunek: (p) => LOCHY_DODATKU.slice(5).every((id) => p.ukonczone[id]) },
});
Object.assign(OSIAGNIECIA, {
  dodatek: { ikona: "🔥", nazwa: "Zapraszamy do piekła", opis: "Powiedz pewne imię tam, gdzie wybiera się postać", warunek: () => dodatekOtwarty() },
});
// Resztę osiągnięć dodatku widać dopiero po jego odblokowaniu.
const OSIAGNIECIA_DODATKU = {
  jotunheim: { ikona: "🧊", nazwa: "Tylko nie kichaj", opis: "Dodatek: dojdź do końca Snu olbrzyma", warunek: (p) => p.ukonczone.senOlbrzyma }, muspelheim: { ikona: "🌋", nazwa: "Bez zamówienia", opis: "Dodatek: dojdź do końca Kuźni bez zamówienia", warunek: (p) => p.ukonczone.kuzniaKonca },
  runy: { ikona: "🪨", nazwa: "Czy wiesz, że…", opis: "Dodatek: przeczytaj wszystkie kamienie z ciekawostkami", warunek: (p) => KRAINY_DODATKU.every((k) => ileKamieni(k, p) >= CIEKAWE_KAMIENIE[k].length) }, dotykacz: { ikona: "👆", nazwa: "Nie dotykać", opis: "Dodatek: dotknij wszystkiego, czego nie wolno, w obu krainach", warunek: (p) => Object.values(CIEKAWOSTKI).flat().every((c1) => p.odkrycia?.["ciekawe/" + c1.id]) },
  gejzer: { ikona: "🚀", nazwa: "Transport publiczny", opis: "Dodatek: poleć z gejzerem 5 razy", warunek: (p) => (p.licznik.gejzery || 0) >= 5 },
};
{
  const lodowy = (b2, s) => { b2.dodaj(kostka(1.5, 0.12, 0.8), "#8fb0c8", [0, 0.12, 0]); for (const x of [-0.7, 0.7]) b2.dodaj(kolko(0.46, 0.06, Math.PI, 18), "#a8c8dc", [x, 0.5, 0], [Math.PI, Math.PI / 2, 0]); b2.dodaj(kula(0.34), "#f4faff", [0, 0.4, 0], [], [1.9, 0.5, 0.95]).dodaj(kula(0.2), "#b8865a", [-0.35, 0.62, 0]).dodaj(kula(0.07), "#b8865a", [-0.45, 0.8, 0.09]).dodaj(kula(0.07), "#b8865a", [-0.45, 0.8, -0.09]); s.dodaj(kula(0.025, 0), "#2a1a14", [-0.42, 0.66, 0.18]); };
  Object.assign(MEBLE, {
    misNaPoslaniu: zdobyczny("🧸", "Łóżeczko misia", "kolebka", 17, 0.75, lodowy),
    lyzkaGriby: zdobyczny("🥄", "Łyżka Griby", "kuchniaJotunow", 17, 0.5, (b2) => b2.dodaj(kostka(0.7, 0.14, 0.5), DREWNO_CIEMNE, [0, 0.07, 0]).dodaj(obly([[0, 0.1, 0, 0.06], [0, 1.3, 0, 0.05]], 8), "#a87a4c").dodaj(kula(0.24), "#94683e", [0, 1.5, 0], [], [0.85, 1.25, 0.35])),
    lampaIskier: zdobyczny("🏮", "Lampa bez kłódki", "kopalniaIskier", 18, 0.4, (b2, s) => { b2.dodaj(walec(0.24, 0.3, 0.1, 12), "#3a343c", [0, 0.05, 0]).dodaj(walec(0.04, 0.05, 1.2, 8), "#3a343c", [0, 0.65, 0]).dodaj(stozek(0.28, 0.22, 10), "#c9973a", [0, 1.75, 0]); s.dodaj(kula(0.2), "#ffd86a", [0, 1.45, 0]); for (let i = 0; i < 6; i++) b2.dodaj(kostka(0.025, 0.42, 0.025), "#c9973a", [Math.cos(i * 1.047) * 0.24, 1.45, Math.sin(i * 1.047) * 0.24]); }),
    kowadloKonca: zdobyczny("⚒️", "Kowadło bez zamówień", "kuzniaKonca", 20, 0.65, (b2, s) => { b2.dodaj(walec(0.36, 0.42, 0.5, 14), "#4a3428", [0, 0.25, 0]).dodaj(kostka(0.42, 0.22, 0.34), "#3a3e4a", [0, 0.6, 0]).dodaj(kostka(1, 0.2, 0.4), "#4a4f5c", [0, 0.8, 0]).dodaj(stozek(0.18, 0.4, 10), "#4a4f5c", [0.66, 0.8, 0], [0, 0, -Math.PI / 2]); s.dodaj(kostka(0.5, 0.05, 0.1), "#ff8a3a", [-0.1, 0.93, 0]); }),
  });
}
// Znajdźki, bestie i ryby dodatku dają te same stałe premie co w innych krainach.
ZRODLA_PREMII.push((dodaj) => {
  if (!postac.odkrycia) return;
  for (const k of KRAINY_DODATKU) { const n = Math.floor(ileZnajdziek(k) / ODKRYWANIE.prog), r = poznaneRyby(k); if (n > 0) dodaj({ zycieProc: 0.005 }); if (n > 1) dodaj({ obrazenia: 0.005 }); if (n > 2) dodaj({ zdobycz: 0.02 }); if (postac.odkrycia[k + "/bestia"]) dodaj({ obrazenia: 0.01 }); if (r) dodaj(WEDKARSTWO.premiaGatunku, r); if (r === 4) dodaj(WEDKARSTWO.premiaKrainy); }
});
function wpiszDodatekDoSpisow() {
  if (!dodatekOtwarty()) return;
  for (const loch of LOCHY_DODATKU) { for (const id of mieszkancy(loch)) if (!SPIS_WROGOW.has(id)) SPIS_WROGOW.set(id, [id, loch, false]); const b2 = bossLochu(loch), t = LOCHY[loch].tajny.boss; SPIS_WROGOW.set(b2, [b2, loch, true]); SPIS_WROGOW.set(t, [t, loch, true, true]); }
  for (const k of KRAINY_DODATKU) { SPIS_WROGOW.set(BOSSOWIE_SWIATA[k].id, [BOSSOWIE_SWIATA[k].id, null, true, false, "Bossowie świata"]); SPIS_WROGOW.set(BESTIE[k].id, [BESTIE[k].id, null, true, false, "Legendarne bestie"]); }
}
if (dodatekOtwarty()) Object.assign(OSIAGNIECIA, OSIAGNIECIA_DODATKU);
wpiszDodatekDoSpisow();
