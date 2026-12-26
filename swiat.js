// Świat 3D: cztery krainy z miastem w środku, strefy łowów wokół niego i komnaty lochów.

const SWIAT = { granica: 172, miasto: 30, strefa: 34 };
const smukle = (a, b2, x) => { const t = ogranicz((x - a) / (b2 - a), 0, 1); return t * t * (3 - 2 * t); };
// Losowość z ziarna: ta sama kraina wygląda zawsze tak samo.
function losowanie(ziarno) {
  let a = ziarno;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const KLIMATY = {
  poludnie: { niebo: "#a9d4ea", mgla: [48, 130], trawa: ["#6f9f4a", "#8fb75a"], swiatlo: ["#dcecff", "#7a6a48", 1.5], slonce: ["#fff0cc", 2.7], drzewa: [["drzewo", 1], ["swierk", 0.5], ["krzak", 0.8], ["skala", 0.4]], barwa: "#ffffff", dom: ["#e8d8b8", "#a8482c"], drobinki: ["#fff6c0", 0.2, -0.1] },
  polnoc: { niebo: "#c4d6e4", mgla: [40, 115], trawa: ["#dfe9f0", "#f6fafd"], swiatlo: ["#e6f0ff", "#8a94a8", 1.5], slonce: ["#eaf2ff", 2.2], drzewa: [["swierk", 1.4], ["martwe", 0.3], ["skala", 0.6]], barwa: "#dfeaf4", dom: ["#8a6a4a", "#e8f0f6"], drobinki: ["#ffffff", 1.1, 1.6] },
  zaswiaty: { niebo: "#5a4a86", mgla: [40, 120], trawa: ["#8a7a9c", "#a892ac"], swiatlo: ["#d0b8ff", "#6a4a6a", 1.5], slonce: ["#ffd8f0", 2.1], drzewa: [["martwe", 0.7], ["krysztal", 0.6], ["skala", 0.7], ["grzyb", 0.6]], barwa: "#c8a8e8", dom: ["#cbbcd8", "#4a3a7a"], drobinki: ["#e0b8ff", 0.3, -0.5] },
  gwiazdy: { niebo: "#141634", mgla: [46, 135], trawa: ["#3a3f74", "#4d5290"], swiatlo: ["#b8c4ff", "#3a3568", 1.7], slonce: ["#fff0c0", 2.2], drzewa: [["krysztal", 0.9], ["skala", 0.9]], barwa: "#aab8ff", dom: ["#d8d4f0", "#e0b040"], drobinki: ["#fff0b0", 0.15, -0.3], gwiazdy: true },
};
// Ozdoby każdej strefy: [rodzaj, ile, barwa]. kaluze: kolor wody albo lawy.
const MOTYWY = {
  krypta: { ozdoby: [["nagrobek", 26, "#b8b4c4"], ["martwe", 9, "#ffffff"], ["kolumna", 6, "#a8a4b4"]], pochodnie: "#ffb35a" },
  jaskinia: { ozdoby: [["grzyb", 22, "#c8b0e8"], ["skala", 14, "#8a907a"], ["kokon", 12, "#f0ecff"]], pochodnie: "#b8e08a" },
  swiatynia: { ozdoby: [["kolumna", 16, "#a8d0d8"], ["krysztal", 8, "#6fd8f0"], ["krzak", 8, "#6fc0a8"]], kaluze: "#3f9fc0", pochodnie: "#8fe0ff" },
  kuznia: { ozdoby: [["skala", 18, "#6a4a42"], ["kowadlo", 9, "#ffffff"], ["krysztal", 7, "#ff8a3c"]], kaluze: "#ff6a1c", pochodnie: "#ff7a2c" },
  twierdza: { ozdoby: [["kolumna", 14, "#7a5a64"], ["kosci", 14, "#ffffff"], ["martwe", 7, "#6a4a4a"]], kaluze: "#e0481c", pochodnie: "#ff8b5a" },
  lodowiec: { ozdoby: [["krysztal", 22, "#a8e0ff"], ["skala", 10, "#c8dcec"]], pochodnie: "#a8e4ff" },
  las: { ozdoby: [["martwe", 24, "#8a7a6a"], ["swierk", 12, "#6a8a6a"], ["grzyb", 12, "#d8e08a"]], pochodnie: "#d8ff9a" },
  biblioteka: { ozdoby: [["ksiegi", 20, "#ffffff"], ["kolumna", 10, "#c8a47a"]], pochodnie: "#ffd28a" },
  tron: { ozdoby: [["kolumna", 16, "#6a6290"], ["krysztal", 9, "#a890ff"], ["nagrobek", 10, "#7a7498"]], pochodnie: "#b8a8ff" },
  wydmy: { ozdoby: [["krysztal", 16, "#ffd08a"], ["skala", 12, "#d8b080"], ["kosci", 9, "#ffffff"]], pochodnie: "#ffe0a0" },
  ogrody: { ozdoby: [["kwiat", 26, "#ffffff"], ["drzewo", 11, "#ffa8d8"], ["krzak", 12, "#e8a0d0"]], pochodnie: "#ffd0f0" },
  zegar: { ozdoby: [["zebatka", 20, "#ffffff"], ["kolumna", 10, "#c9973a"]], pochodnie: "#ffd257" },
  pustka: { ozdoby: [["krysztal", 20, "#8a5aff"], ["skala", 14, "#4a3a78"]], kaluze: "#5a2fd0", pochodnie: "#b08aff" },
  ksiezyc: { ozdoby: [["skala", 22, "#c8c6d8"], ["krysztal", 9, "#c8d8ff"]], pochodnie: "#dfe6ff" },
  huta: { ozdoby: [["kowadlo", 14, "#ffffff"], ["krysztal", 12, "#ffd24a"], ["skala", 8, "#8a4a2a"]], kaluze: "#ffb01c", pochodnie: "#ffd24a" },
  komety: { ozdoby: [["krysztal", 24, "#7fd0ff"], ["skala", 12, "#6a8aa8"]], pochodnie: "#8fd0ff" },
  korona: { ozdoby: [["kolumna", 16, "#c8b8ff"], ["krysztal", 14, "#ffe08a"]], pochodnie: "#ffe08a" },
};

// Kształty ozdób. r: promień, na który nie da się wejść. swieci: bez cieniowania.
const OZDOBY = {
  drzewo: { r: 0.5, buduj: (b2) => b2.dodaj(walec(0.18, 0.3, 1.8), "#7a5236", [0, 0.9, 0]).dodaj(kula(1.25), "#5f9a3f", [0, 2.6, 0]).dodaj(kula(0.9), "#74b04c", [0.7, 3.2, 0.3]).dodaj(kula(0.85), "#538a38", [-0.7, 2.9, -0.35]) },
  swierk: { r: 0.45, buduj: (b2) => b2.dodaj(walec(0.14, 0.24, 1), "#6a4630", [0, 0.5, 0]).dodaj(stozek(1.35, 1.9, 7), "#3f7048", [0, 1.7, 0]).dodaj(stozek(1.05, 1.7, 7), "#4a7f52", [0, 2.7, 0]).dodaj(stozek(0.7, 1.4, 7), "#5a9060", [0, 3.7, 0]) },
  martwe: { r: 0.4, buduj: (b2) => { b2.dodaj(walec(0.1, 0.26, 2.4, 6), "#6a5648", [0, 1.2, 0], [0, 0, 0.06]); for (const [y, k, s] of [[1.5, 0.9, 1], [1.9, -0.8, 0.9], [2.3, 0.5, 0.7]]) b2.dodaj(walec(0.03, 0.09, 1.3 * s, 5), "#6a5648", [-Math.sin(k) * 0.55 * s, y + 0.35, k * 0.12], [k * 0.3, 0, k]); } },
  krzak: { r: 0, buduj: (b2) => b2.dodaj(kula(0.5, 0), "#6aa04a", [0, 0.35, 0]).dodaj(kula(0.38, 0), "#7ab456", [0.4, 0.28, 0.1]).dodaj(kula(0.34, 0), "#5a9040", [-0.36, 0.25, -0.1]) },
  skala: { r: 0.8, buduj: (b2) => b2.dodaj(new THREE.DodecahedronGeometry(0.9), "#a8a6ae", [0, 0.4, 0], [0.4, 0.3, 0.2], [1.15, 0.85, 1]).dodaj(new THREE.DodecahedronGeometry(0.45), "#95939c", [0.85, 0.2, 0.3]) },
  krysztal: { r: 0.5, swieci: true, buduj: (b2) => { for (const [x, z, h, k] of [[0, 0, 2, 0.08], [0.4, 0.15, 1.2, -0.35], [-0.38, 0.1, 1.35, 0.32], [0.05, -0.36, 1, 0.1]]) b2.dodaj(walec(0.02, 0.24, h, 5), "#e8e8ee", [x, h / 2, z], [k * 0.5, 0, k]); } },
  grzyb: { r: 0.3, buduj: (b2) => b2.dodaj(walec(0.12, 0.18, 0.9), "#f0e6d8", [0, 0.45, 0]).dodaj(polkula(0.6), "#d85a5a", [0, 0.8, 0], [], [1, 0.7, 1]).dodaj(walec(0.07, 0.09, 0.4), "#f0e6d8", [0.5, 0.2, 0.2]).dodaj(polkula(0.28), "#d85a5a", [0.5, 0.36, 0.2], [], [1, 0.7, 1]) },
  nagrobek: { r: 0.4, buduj: (b2) => b2.dodaj(kostka(0.7, 0.9, 0.2), "#a8a6b0", [0, 0.45, 0], [0.06, 0, 0.05]).dodaj(walec(0.35, 0.35, 0.2, 10), "#a8a6b0", [0, 0.9, 0], [Math.PI / 2, 0, 0]).dodaj(kostka(1, 0.12, 1.6), "#7a6a58", [0, 0.05, 0.75]) },
  kolumna: { r: 0.6, buduj: (b2) => b2.dodaj(kostka(1.1, 0.3, 1.1), "#d8d6dc", [0, 0.15, 0]).dodaj(walec(0.36, 0.42, 2.7, 9), "#e8e6ec", [0, 1.6, 0]).dodaj(kostka(1, 0.28, 1), "#d8d6dc", [0, 3, 0]) },
  kokon: { r: 0.4, buduj: (b2) => b2.dodaj(kula(0.5), "#e8e4f4", [0, 0.8, 0], [0, 0, 0.15], [0.8, 1.5, 0.8]).dodaj(walec(0.02, 0.5, 0.3, 6), "#d8d4e8", [0, 0.1, 0]) },
  kowadlo: { r: 0.7, buduj: (b2) => b2.dodaj(walec(0.5, 0.6, 0.6, 8), "#6a4a34", [0, 0.3, 0]).dodaj(kostka(1.1, 0.35, 0.45), "#5a5a68", [0, 0.85, 0]).dodaj(stozek(0.2, 0.55, 5), "#5a5a68", [0.75, 0.88, 0], [0, 0, -Math.PI / 2]) },
  kosci: { r: 0, buduj: (b2) => { b2.dodaj(kula(0.28), KOSC, [0.5, 0.2, 0.3]).dodaj(kostka(0.2, 0.12, 0.2), KOSC, [0.5, 0.06, 0.5]); for (let i = 0; i < 4; i++) b2.dodaj(kolko(0.45, 0.05, Math.PI, 7), KOSC, [-0.1, 0, -0.5 + i * 0.3]); } },
  ksiegi: { r: 0.5, buduj: (b2) => { const r = ["#8d2230", "#2f5a7d", "#3f6b3a", "#6b49b8", "#a8703c"]; for (let i = 0; i < 6; i++) b2.dodaj(kostka(0.8, 0.18, 0.6), r[i % 5], [(i % 3) * 0.06, 0.1 + i * 0.19, 0], [0, i * 0.7, 0]); b2.dodaj(kostka(0.7, 0.16, 0.5), r[1], [0.9, 0.08, 0.3], [0, 0.6, 0]); } },
  kwiat: { r: 0, buduj: (b2) => { b2.dodaj(walec(0.05, 0.07, 1.1, 5), "#5a9a4a", [0, 0.55, 0]); for (let i = 0; i < 6; i++) b2.dodaj(kula(0.25, 0), i % 2 ? "#ffa8d8" : "#ff88c0", [Math.cos(i * 1.047) * 0.3, 1.15, Math.sin(i * 1.047) * 0.3], [], [1, 0.4, 1]); b2.dodaj(kula(0.16, 0), "#fff0a8", [0, 1.2, 0]); } },
  zebatka: { r: 0.6, buduj: (b2) => { b2.dodaj(kolko(0.75, 0.17, Math.PI * 2, 12), "#c9973a", [0, 0.75, 0], [0, 0.4, 0]); for (let i = 0; i < 8; i++) b2.dodaj(kostka(0.24, 0.24, 0.2), "#e5b454", [Math.cos(i * 0.785) * 0.98 * Math.cos(0.4), 0.75 + Math.sin(i * 0.785) * 0.98, -Math.cos(i * 0.785) * 0.98 * Math.sin(0.4)], [0, 0.4, i * 0.785]); } },
  trawa: { r: 0, bezCienia: true, buduj: (b2) => { for (let i = 0; i < 5; i++) b2.dodaj(stozek(0.05, 0.5, 3), "#ffffff", [Math.cos(i * 1.3) * 0.16, 0.22, Math.sin(i * 1.3) * 0.16], [Math.sin(i) * 0.35, 0, Math.cos(i) * 0.35]); } },
  pochodnia: { r: 0.2, buduj: (b2) => b2.dodaj(walec(0.07, 0.09, 1.7, 5), "#5a3b26", [0, 0.85, 0]).dodaj(walec(0.2, 0.1, 0.25, 6), "#4a4458", [0, 1.75, 0]) },
  plomien: { r: 0, swieci: true, buduj: (b2) => b2.dodaj(stozek(0.17, 0.55, 5), "#ffffff", [0, 2.1, 0]) },
  plot: { r: 0.7, buduj: (b2) => { for (const x of [-0.8, 0, 0.8]) b2.dodaj(walec(0.1, 0.12, 1.5, 5), "#8a6242", [x, 0.7, 0]).dodaj(stozek(0.12, 0.25, 5), "#8a6242", [x, 1.55, 0]); for (const y of [0.5, 1.05]) b2.dodaj(kostka(2.3, 0.12, 0.08), "#7a5438", [0, y, 0.08]); } },
};
const siatkiOzdob = {};
const siatkaOzdoby = (rodzaj) => (siatkiOzdob[rodzaj] ||= (() => { const b2 = new Bryla(); OZDOBY[rodzaj].buduj(b2); return b2.siatka(); })());

let scena = null, slonce = null, niebo = null, lampaBohatera = null;
let miejsce = null; // obecny świat: { rodzaj: "kraina" | "loch", kraina, loch, grupa, strefy, przeszkody, wysokosc }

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
  const d = Math.hypot(o.x, o.z), granica = miejsce.granica - r;
  if (d > granica) { o.x *= granica / d; o.z *= granica / d; }
}
const wolneMiejsce = (x, z, r) => Math.hypot(x, z) < miejsce.granica - r && !(miejsce.przeszkody.get(kluczKratki(x, z)) || []).some(([a, b2, pr]) => Math.hypot(a - x, b2 - z) < pr + r);

// ---------- Kraina ----------

const polozenieStrefy = (id) => ({ x: (LOCHY[id].x - 50) * 3.1, z: (LOCHY[id].y - 51) * 3.3 });
const odlegloscOdDrogi = (x, z, s) => { const t = ogranicz((x * s.x + z * s.z) / (s.x ** 2 + s.z ** 2), 0, 1); return Math.hypot(x - s.x * t, z - s.z * t); };

// Zbiera ozdoby w paczki, żeby setki drzew rysować jednym poleceniem.
function paczkaOzdob() {
  const listy = new Map();
  return {
    dodaj(kawalek, rodzaj, x, z, skala, obrot, kolor) {
      const k = kawalek + "|" + rodzaj;
      if (!listy.has(k)) listy.set(k, []);
      listy.get(k).push([x, miejsce.wysokosc(x, z), z, skala, obrot, kolor]);
      const { r } = OZDOBY[rodzaj];
      if (r) dodajPrzeszkode(x, z, r * skala);
    },
    gotowe(grupa) {
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), os = new THREE.Vector3(0, 1, 0), k = new THREE.Color();
      for (const [klucz, lista] of listy) {
        const rodzaj = klucz.split("|")[1], o = OZDOBY[rodzaj], s = new THREE.InstancedMesh(siatkaOzdoby(rodzaj), o.swieci ? MATERIAL_SWIATLA : MATERIAL, lista.length);
        lista.forEach(([x, y, z, skala, obrot, kolor], i) => {
          s.setMatrixAt(i, m.compose(new THREE.Vector3(x, y - 0.05, z), q.setFromAxisAngle(os, obrot), new THREE.Vector3(skala, skala, skala)));
          s.setColorAt(i, k.set(kolor));
        });
        s.castShadow = !o.swieci && !o.bezCienia;
        s.receiveShadow = !o.swieci;
        s.computeBoundingSphere();
        grupa.add(s);
      }
    },
  };
}

function usunMiejsce() {
  if (!miejsce) return;
  scena.remove(miejsce.grupa);
  // Kształty postaci i ozdób są wspólne, więc zwalniamy tylko to, co zrobiono dla tego miejsca.
  for (const g of miejsce.doZwolnienia) g.dispose();
  miejsce.grupa.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
  miejsce = null;
}

function zbudujKraine(kraina) {
  usunMiejsce();
  const k = KLIMATY[kraina], los = losowanie(kraina.length * 977 + 5), grupa = new THREE.Group();
  const strefy = strefyKrainy(kraina).map((id) => ({ id, ...polozenieStrefy(id), poziom: LOCHY[id].poziom, kolor: new THREE.Color(LOCHY[id].podloga) }));
  const wysokosc = (x, z) => {
    const d = Math.hypot(x, z);
    let h = (Math.sin(x * 0.045 + 1) * Math.cos(z * 0.05) + Math.sin(x * 0.021 - z * 0.03 + 2) * 1.3) * 1.5 * smukle(26, 52, d);
    for (const s of strefy) h *= 0.25 + 0.75 * smukle(SWIAT.strefa * 0.7, SWIAT.strefa * 1.3, Math.hypot(x - s.x, z - s.z));
    return h + smukle(SWIAT.granica + 1, SWIAT.granica + 26, d) * (15 + Math.sin(x * 0.13) * 5 + Math.cos(z * 0.17) * 5);
  };
  miejsce = { rodzaj: "kraina", kraina, grupa, strefy, przeszkody: new Map(), wysokosc, granica: SWIAT.granica, doZwolnienia: [], bramy: [], npc: [] };
  ustawKlimat(k);

  // Teren z kolorami: trawa, drogi, plac w mieście i barwa każdej strefy.
  const teren = new THREE.PlaneGeometry(430, 430, 160, 160).rotateX(-Math.PI / 2), p = teren.attributes.position, barwy = new Float32Array(p.count * 3);
  const [t1, t2] = k.trawa.map((x) => new THREE.Color(x)), droga = new THREE.Color(kraina === "gwiazdy" ? "#8a86b8" : kraina === "polnoc" ? "#b0a89c" : "#b89a6a"), bruk = new THREE.Color("#a8a29a"), skala = new THREE.Color(kraina === "gwiazdy" ? "#2a2c58" : "#8a8a90"), c1 = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + (los() - 0.5) * 1.3, z = p.getZ(i) + (los() - 0.5) * 1.3, d = Math.hypot(x, z), h = wysokosc(x, z);
    p.setXYZ(i, x, h, z);
    c1.copy(t1).lerp(t2, 0.5 + 0.35 * Math.sin(x * 0.11) * Math.cos(z * 0.09) + (los() - 0.5) * 0.4);
    let naDrodze = 0;
    for (const s of strefy) {
      c1.lerp(s.kolor, 0.85 * (1 - smukle(SWIAT.strefa * 0.75, SWIAT.strefa * 1.15, Math.hypot(x - s.x, z - s.z))));
      naDrodze = Math.max(naDrodze, 1 - smukle(1.8, 3.6, odlegloscOdDrogi(x, z, s)));
    }
    c1.lerp(droga, naDrodze * 0.75);
    c1.lerp(bruk, 1 - smukle(15, 19, d));
    c1.lerp(skala, smukle(SWIAT.granica, SWIAT.granica + 12, d));
    c1.multiplyScalar(0.92 + los() * 0.14);
    barwy.set([c1.r, c1.g, c1.b], i * 3);
  }
  teren.setAttribute("color", new THREE.BufferAttribute(barwy, 3));
  teren.computeVertexNormals();
  const ziemia = new THREE.Mesh(teren, MATERIAL);
  ziemia.receiveShadow = true;
  grupa.add(ziemia);
  miejsce.doZwolnienia.push(teren);

  const ozdoby = paczkaOzdob();
  zbudujMiasto(k, strefy, ozdoby, los);
  for (const s of strefy) zbudujStrefe(s, ozdoby, los);
  // Dzicz między strefami.
  for (const [rodzaj, gestosc] of k.drzewa) for (let i = 0; i < 230 * gestosc; i++) {
    const a = los() * Math.PI * 2, d = 36 + Math.sqrt(los()) * (SWIAT.granica + 14 - 36), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (strefy.some((s) => Math.hypot(x - s.x, z - s.z) < SWIAT.strefa + 3 || odlegloscOdDrogi(x, z, s) < 5)) continue;
    ozdoby.dodaj(`${x > 0}${z > 0}`, rodzaj, x, z, 0.8 + los() * 0.9, los() * 6.3, barwa(k.barwa).multiplyScalar(0.85 + los() * 0.25).getStyle());
  }
  for (let i = 0; i < 1500; i++) {
    const a = los() * Math.PI * 2, d = 20 + Math.sqrt(los()) * 145, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (strefy.some((s) => odlegloscOdDrogi(x, z, s) < 3 || Math.hypot(x - s.x, z - s.z) < SWIAT.strefa * 0.8)) continue;
    ozdoby.dodaj(`${x > 0}${z > 0}`, "trawa", x, z, 0.7 + los() * 0.8, los() * 6, barwa(k.trawa[1]).multiplyScalar(0.8 + los() * 0.35).getStyle());
  }
  ozdoby.gotowe(grupa);
  if (k.gwiazdy) grupa.add(niebieskieGwiazdy(los));
  scena.add(grupa);
}

function niebieskieGwiazdy(los) {
  const n = 900, p = new Float32Array(n * 3), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) { const a = los() * 6.3, h = los() * 0.9 - 0.25; p.set([Math.cos(a) * 260, h * 220, Math.sin(a) * 260], i * 3); }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  miejsce.doZwolnienia.push(g);
  return new THREE.Points(g, new THREE.PointsMaterial({ color: "#fff6d8", size: 2.4, sizeAttenuation: false, fog: false }));
}

function kaluza(x, z, r, kolor) {
  const g = new THREE.CircleGeometry(r, 14).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: kolor, transparent: true, opacity: 0.82 }));
  m.position.set(x, miejsce.wysokosc(x, z) + 0.07, z);
  miejsce.doZwolnienia.push(g, m.material);
  miejsce.grupa.add(m);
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
    if (wolne(x, z, 1.4)) ozdoby.dodaj(s.id, rodzaj, x, z, 0.8 + los() * 0.7, los() * 6.3, kolor);
  }
  if (m.kaluze) for (let i = 0; i < 7; i++) { const a = los() * 6.3, d = 8 + los() * 22, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (wolne(x, z, 2)) kaluza(x, z, 1.5 + los() * 2.4, m.kaluze); }
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4, x = s.x + Math.cos(a) * SWIAT.strefa * 0.8, z = s.z + Math.sin(a) * SWIAT.strefa * 0.8; if (wolne(x, z, 0.4)) pochodnia(ozdoby, s.id, x, z, m.pochodnie); }
}
function pochodnia(ozdoby, kawalek, x, z, kolor) {
  ozdoby.dodaj(kawalek, "pochodnia", x, z, 1, 0, "#ffffff");
  ozdoby.dodaj(kawalek, "plomien", x, z, 1, 0, kolor);
}

function dodajBryle(b2, s, x, z, obrot = 0) {
  const g = new THREE.Group();
  for (const [bryla, mat] of [[b2, MATERIAL], [s, MATERIAL_SWIATLA]]) {
    const siatka = bryla?.siatka();
    if (!siatka) continue;
    const m = new THREE.Mesh(siatka, mat);
    if (mat === MATERIAL) m.castShadow = m.receiveShadow = true;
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
  for (const k of [-1, 1]) b2.dodaj(kostka(1.3, 4.6, 1.3), "#7a7688", [k * 2.4, 2.3, 0]).dodaj(kostka(1.6, 0.5, 1.6), "#94909f", [k * 2.4, 4.7, 0]).dodaj(stozek(0.7, 1.2, 4), "#6a6678", [k * 2.4, 5.5, 0]);
  b2.dodaj(kostka(6.2, 0.9, 1.2), "#86829a", [0, 4.9, 0]).dodaj(kostka(5.4, 0.2, 3), "#6a6678", [0, 0.1, 0.4]);
  s.dodaj(new THREE.PlaneGeometry(3.6, 4.2), kolor, [0, 2.4, 0]).dodaj(kula(0.32, 0), kolor, [0, 5.6, 0]);
  dodajBryle(b2, s, x, z, obrot);
  for (const k of [-1, 1]) dodajPrzeszkode(x + Math.cos(obrot) * 2.4 * k, z - Math.sin(obrot) * 2.4 * k, 1);
}

function zbudujMiasto(k, strefy, ozdoby, los) {
  const [sciany, dach] = k.dom, katy = strefy.map(katStrefy);
  const przyDrodze = (a, ile) => katy.some((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))) < ile);
  // Domy dookoła placu, z przerwami na drogi.
  let postawione = 0;
  for (let i = 0; i < 26 && postawione < 11; i++) {
    const a = i * 0.483 + 0.2;
    if (przyDrodze(a, 0.24) || miejsce.npc.some((d) => Math.abs(d - a) < 0.38)) continue;
    miejsce.npc.push(a);
    const x = Math.sin(a) * 23, z = Math.cos(a) * 23, b2 = new Bryla(), s = new Bryla(), w = 2.8 + los() * 1.2;
    b2.dodaj(kostka(5, w, 4.2), sciany, [0, w / 2, 0]).dodaj(kostka(5.3, 0.4, 4.5), "#8a8078", [0, 0.2, 0]);
    b2.dodaj(new THREE.CylinderGeometry(0.01, 3.9, 2.3, 4).rotateY(Math.PI / 4), dach, [0, w + 1.1, 0], [], [1.12, 1, 0.98]);
    for (const q of [-2.4, 0.9, 2.4]) b2.dodaj(kostka(0.24, w, 0.2), "#6a4a34", [q, w / 2, 2.12]);
    b2.dodaj(kostka(1.2, 2, 0.15), "#5a3a26", [-0.8, 1, 2.14]).dodaj(kostka(0.6, 1.5, 0.6), "#8a8078", [1.6, w + 1.5, -0.6]);
    for (const q of [1.65]) s.dodaj(kostka(0.8, 0.8, 0.1), "#ffd88a", [q, w * 0.55, 2.14]);
    dodajBryle(b2, s, x, z, a + Math.PI);
    dodajPrzeszkode(x, z, 3);
    postawione++;
  }
  miejsce.npc = [];
  for (let i = 0; i < 74; i++) { const a = i * 0.0849; if (!przyDrodze(a, 0.17)) ozdoby.dodaj("miasto", "plot", Math.sin(a) * 29, Math.cos(a) * 29, 1, a, "#ffffff"); }
  // Fontanna i lampy na placu.
  const b2 = new Bryla(), s = new Bryla();
  b2.dodaj(walec(2.4, 2.6, 0.7, 12), "#a8a4ac", [0, 0.35, 0]).dodaj(walec(0.4, 0.6, 2.2, 8), "#b8b4bc", [0, 1.4, 0]).dodaj(walec(1.1, 0.5, 0.35, 10), "#a8a4ac", [0, 2.4, 0]);
  s.dodaj(walec(2.1, 2.1, 0.05, 12), "#5fb8e0", [0, 0.71, 0]).dodaj(new THREE.OctahedronGeometry(0.5), "#ffe08a", [0, 3.3, 0], [], [0.8, 1.4, 0.8]);
  dodajBryle(b2, s, 0, 0);
  dodajPrzeszkode(0, 0, 2.6);
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.52; pochodnia(ozdoby, "miasto", Math.sin(a) * 14.5, Math.cos(a) * 14.5, "#ffcf7a"); }
}

// ---------- Komnata lochu ----------

function zbudujKomnate(id, numer) {
  usunMiejsce();
  const m = MOTYWY[id], los = losowanie(numer * 71 + LOCHY[id].poziom * 13 + 3), grupa = new THREE.Group(), podloga = new THREE.Color(LOCHY[id].podloga), R = 23;
  miejsce = { rodzaj: "loch", loch: id, kraina: krainaLochu(id), grupa, strefy: [], przeszkody: new Map(), wysokosc: () => 0, granica: R - 0.6, doZwolnienia: [], bramy: [], npc: [] };
  const ciemne = podloga.clone().multiplyScalar(0.16).getStyle();
  ustawKlimat({ niebo: ciemne, mgla: [26, 62], swiatlo: [barwa(LOCHY[id].podloga, "#ffffff", 0.55).getStyle(), "#3a3044", 1.15], slonce: [barwa(m.pochodnie, "#ffffff", 0.55).getStyle(), 1.7] }, true);
  const b2 = new Bryla(), kamien = barwa(podloga, "#2a2634", 0.35);
  // Posadzka z płyt i mur dookoła.
  for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) if (Math.hypot(x, z) * 2 < R + 2) b2.dodaj(kostka(1.96, 0.3, 1.96), podloga.clone().multiplyScalar(0.8 + los() * 0.3).getStyle(), [x * 2, -0.17 + los() * 0.03, z * 2]);
  for (let i = 0; i < 44; i++) { const a = i * Math.PI / 22, h = 2.6 + los() * 1.6 + (i % 4 === 0 ? 1.4 : 0); b2.dodaj(kostka(3.5, h, 1.6), kamien.clone().multiplyScalar(0.85 + los() * 0.3).getStyle(), [Math.sin(a) * (R + 0.9), h / 2 - 0.2, Math.cos(a) * (R + 0.9)], [0, a, 0]); }
  dodajBryle(b2, null, 0, 0);
  const ozdoby = paczkaOzdob();
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39; pochodnia(ozdoby, "k", Math.sin(a) * (R - 2.2), Math.cos(a) * (R - 2.2), m.pochodnie); }
  for (const [rodzaj, ile, kolor] of m.ozdoby) for (let i = 0; i < Math.ceil(ile / 4); i++) {
    const a = los() * 6.3, d = 9 + los() * 11, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.abs(x) > 4 && wolneMiejsce(x, z, 1.6)) ozdoby.dodaj("k", rodzaj, x, z, 0.7 + los() * 0.5, los() * 6.3, kolor);
  }
  if (m.kaluze) for (let i = 0; i < 3; i++) { const a = los() * 6.3, d = 8 + los() * 9; kaluza(Math.cos(a) * d, Math.sin(a) * d, 1 + los() * 1.4, m.kaluze); }
  ozdoby.gotowe(grupa);
  scena.add(grupa);
}
