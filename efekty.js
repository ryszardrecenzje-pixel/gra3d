// Efekty walki: cząstki, pierścienie na ziemi, cięcia, błyskawice, pociski i wstrząsy.

const KOLORY_EFEKTOW = {
  uderzenie: ["#fff0d0", "#ffb35a"], wir: ["#ffffff", "#c8d8f0"], fala: ["#ffe8b0", "#e0a860"], gwiazdy: ["#fff6a8", "#ffd24a"], tarcza: ["#a8d8ff", "#5fa8f0"], swiatlo: ["#fffbe0", "#ffe07a"],
  piasek: ["#f0d8a0", "#c9a060"], egzekucja: ["#ff6a5a", "#c2202c"], dym: ["#d8d4e4", "#8a84a0"], trucizna: ["#c8ff7a", "#6fc23a"], podwojne: ["#ffffff", "#ffc8a0"], wybuch: ["#fff0a8", "#ff6a1c"],
  ogien: ["#ffe07a", "#ff5a1c"], lod: ["#ffffff", "#7fd0ff"], mrok: ["#d0a0ff", "#6a2fd0"], dusze: ["#b8ffd0", "#3fd08a"], strzala: ["#fff6d8", "#d8b070"], blyskawica: ["#ffffff", "#7ab8ff"], leczenie: ["#d8ffd8", "#5fe08a"], ziemia: ["#d8dccc", "#7c847c"], krew: ["#ff7a6a", "#a81c2c"],
};
const DZWIEK_STYLU = { ziemia: "mocny", uderzenie: "mocny", wir: "mocny", fala: "mocny", egzekucja: "mocny", gwiazdy: "mocny", podwojne: "cios", ogien: "ogien", wybuch: "ogien", lod: "lod", mrok: "mrok", dusze: "mrok", trucizna: "trucizna", swiatlo: "leczenie", leczenie: "leczenie", tarcza: "tarcza", dym: "strzal", strzala: "strzal", blyskawica: "piorun" };

const ILE_CZASTEK = 1400;
let czastki = null, wstrzas = 0;
const znikajace = []; // { m, t, czas, krok(ulamek) }

// Miękka, okrągła plamka zamiast kwadracika.
let plamka = null;
function okragla() {
  if (plamka) return plamka;
  const N = 32, dane = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x - 15.5, y - 15.5) / 15.5; dane.set([255, 255, 255, 255 * smukle(1, 0.35, d)], (y * N + x) * 4); }
  return (plamka = gotowaFaktura(dane, N, false));
}
function przygotujEfekty() {
  const g = new THREE.BufferGeometry();
  czastki = { g, i: 0, p: new Float32Array(ILE_CZASTEK * 3).fill(-999), v: new Float32Array(ILE_CZASTEK * 3), k: new Float32Array(ILE_CZASTEK * 3), k0: new Float32Array(ILE_CZASTEK * 3), t: new Float32Array(ILE_CZASTEK), czas: new Float32Array(ILE_CZASTEK).fill(1), waga: new Float32Array(ILE_CZASTEK) };
  g.setAttribute("position", new THREE.BufferAttribute(czastki.p, 3));
  g.setAttribute("color", new THREE.BufferAttribute(czastki.k, 3));
  const o = new THREE.Points(g, new THREE.PointsMaterial({ map: okragla(),  size: 0.34, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  o.frustumCulled = false;
  scena.add(o);
}
const roboczyKolor = new THREE.Color();
function czastka(x, y, z, vx, vy, vz, kolor, czas = 0.6, waga = 6) {
  const c1 = czastki, i = c1.i = (c1.i + 1) % ILE_CZASTEK;
  c1.p.set([x, y, z], i * 3); c1.v.set([vx, vy, vz], i * 3);
  roboczyKolor.set(kolor);
  c1.k0.set([roboczyKolor.r, roboczyKolor.g, roboczyKolor.b], i * 3);
  c1.t[i] = c1.czas[i] = czas; c1.waga[i] = waga;
}
function rozprysnij(x, y, z, styl, ile = 14, sila = 5) {
  const kolory = KOLORY_EFEKTOW[styl] || KOLORY_EFEKTOW.uderzenie;
  for (let i = 0; i < ile; i++) { const a = Math.random() * 6.3, s = sila * (0.3 + Math.random() * 0.7); czastka(x, y, z, Math.cos(a) * s, Math.random() * sila * 0.9, Math.sin(a) * s, kolory[i % 2], 0.35 + Math.random() * 0.4); }
}
function unoszace(x, y, z, styl, ile = 16, r = 0.9) {
  const kolory = KOLORY_EFEKTOW[styl];
  for (let i = 0; i < ile; i++) { const a = Math.random() * 6.3; czastka(x + Math.cos(a) * r, y + Math.random() * 0.6, z + Math.sin(a) * r, 0, 1.4 + Math.random() * 1.8, 0, kolory[i % 2], 0.7 + Math.random() * 0.5, -0.5); }
}

function pokazNaChwile(siatka, kolor, czas, krok, krycie = 0.8) {
  const m = new THREE.Mesh(siatka, new THREE.MeshBasicMaterial({ color: kolor, transparent: true, opacity: krycie, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  m.renderOrder = 2;
  scena.add(m);
  znikajace.push({ m, t: 0, czas, krok, krycie });
  return m;
}
// Fala rozchodząca się po ziemi.
function pierscien(x, z, r, styl, czas = 0.45) {
  const m = pokazNaChwile(new THREE.RingGeometry(0.72, 1, 36).rotateX(-Math.PI / 2), KOLORY_EFEKTOW[styl]?.[1] || styl, czas, (u) => m.scale.setScalar(r * (0.25 + 0.75 * Math.sqrt(u))));
  m.position.set(x, miejsce.wysokosc(x, z) + 0.18, z);
}
// Smuga cięcia przed postacią. kat: kierunek, luk: szerokość w radianach.
function smuga(x, y, z, kat, r, luk, kolor, odwrotnie) {
  const m = pokazNaChwile(new THREE.RingGeometry(r * 0.55, r, 18, 1, Math.PI / 2 - luk / 2, luk).rotateX(-Math.PI / 2).scale(1, 1, -1), kolor, 0.2, (u) => { m.rotation.y = kat + (odwrotnie ? 1 : -1) * (0.5 - u) * 0.9; }, 0.6);
  m.position.set(x, y, z);
  m.rotation.y = kat;
}
function promien(x1, z1, x2, z2, y, kolor, grubosc = 0.12, czas = 0.25) {
  const d = Math.hypot(x2 - x1, z2 - z1), m = pokazNaChwile(new THREE.CylinderGeometry(grubosc, grubosc, d, 5).rotateX(Math.PI / 2), kolor, czas, (u) => m.scale.set(1 - u, 1 - u, 1), 0.95);
  m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  m.rotation.y = Math.atan2(x2 - x1, z2 - z1);
}
function blyskawica(x1, y1, z1, x2, y2, z2) {
  let a = new THREE.Vector3(x1, y1, z1);
  const koniec = new THREE.Vector3(x2, y2, z2), n = 6, poczatek = a.clone();
  for (let i = 1; i <= n; i++) {
    const b2 = poczatek.clone().lerp(koniec, i / n);
    if (i < n) b2.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.9));
    const d = a.distanceTo(b2), m = pokazNaChwile(new THREE.CylinderGeometry(0.06, 0.06, d, 4).rotateX(Math.PI / 2), i % 2 ? "#ffffff" : "#9ad0ff", 0.22, () => {}, 1);
    m.position.copy(a).lerp(b2, 0.5);
    m.lookAt(b2);
    a = b2;
  }
}
// Słup spadający z nieba na wybrane miejsce.
function slup(x, z, styl, r = 1) {
  const y = miejsce.wysokosc(x, z), m = pokazNaChwile(new THREE.CylinderGeometry(r * 0.6, r, 12, 12, 1, true), KOLORY_EFEKTOW[styl][1], 0.4, (u) => m.scale.set(1 - u * 0.8, 1, 1 - u * 0.8), 0.55);
  m.position.set(x, y + 6, z);
}

// Wysokość tego, co widać: na stawie lustro wody, a nie dno.
function wysokoscWidoczna(x, z) {
  let h = miejsce.wysokosc(x, z);
  for (const q of miejsce.stawy || []) if (Math.hypot(x - q.x, z - q.z) < q.r + 2.5) h = Math.max(h, q.poziom - 0.12);
  return h;
}
// Siatka pola na ziemi, ułożona na nierównościach terenu. Wiersze idą od środka na zewnątrz, a w linii od wroga w dal.
// Metoda wypelnij(u) skraca wiersze do ułamka u, a wysokości bierze z policzonych na początku.
function siatkaPola({ ksztalt, x, z, r, r1 = 0, kat = 0, luk, szer, dl }) {
  const linia = ksztalt === "linia", stozek = ksztalt === "stozek", od = ksztalt === "pierscien" ? Math.max(0.01, r1) : 0, dlugosc = linia ? dl : r - od, plasko = miejsce.rodzaj !== "kraina";
  const wierszy = plasko ? 1 : Math.max(2, Math.ceil(dlugosc / 0.9)), kolumn = linia ? (plasko ? 1 : Math.max(2, Math.ceil(szer / 0.9))) : stozek ? 24 : 40, n = kolumn + 1;
  const dane = new Float32Array(n * (wierszy + 1) * 3), indeks = [], y0 = wysokoscWidoczna(x, z), sk = Math.sin(kat), ck = Math.cos(kat);
  for (let w = 0, i = 0; w <= wierszy; w++) for (let k = 0; k < n; k++, i += 3) {
    const d = od + dlugosc * w / wierszy, a = stozek ? -luk + 2 * luk * k / kolumn : k / kolumn * Math.PI * 2, px = linia ? (k / kolumn - 0.5) * szer : Math.sin(a) * d, pz = linia ? d : Math.cos(a) * d;
    dane[i] = px; dane[i + 1] = plasko ? 0 : wysokoscWidoczna(x + px * ck + pz * sk, z - px * sk + pz * ck) - y0; dane[i + 2] = pz;
    if (w < wierszy && k < kolumn) { const q = w * n + k; indeks.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); }
  }
  const g = new THREE.BufferGeometry(), miejsca = new THREE.BufferAttribute(dane.slice(), 3);
  g.setAttribute("position", miejsca); g.setIndex(indeks); g.computeBoundingSphere();
  g.wypelnij = (u) => {
    for (let w = 0, i = 0; w <= wierszy; w++) {
      const q = w * u, nizej = Math.min(wierszy - 1, Math.floor(q)), t = q - nizej;
      for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++, i++) { const p = (nizej * n + k) * 3 + j; miejsca.array[i] = dane[p] + (dane[p + n * 3] - dane[p]) * t; }
    }
    miejsca.needsUpdate = true;
  };
  // Zamknięta linia po brzegu pola.
  g.obrys = () => {
    const brzeg = [], dodaj = (w, k) => { const p = (w * n + k) * 3; brzeg.push(dane[p], dane[p + 1], dane[p + 2]); };
    for (let k = 0; k <= kolumn; k++) dodaj(wierszy, k);
    if (linia || stozek) { for (let w = wierszy - 1; w >= 0; w--) dodaj(w, kolumn); for (let k = kolumn - 1; k >= 0; k--) dodaj(0, k); for (let w = 1; w < wierszy; w++) dodaj(w, 0); }
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(brzeg, 3));
  };
  return g;
}

// Czerwone pole ostrzega przed ciosem wroga. Wypełnia się, a gdy się zapełni, cios spada.
function rysujOstrzezenie(o) {
  const g = new THREE.Group(), mat = (krycie) => new THREE.MeshBasicMaterial({ color: "#ff2a1c", transparent: true, opacity: krycie, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
  const tlo = new THREE.Mesh(siatkaPola(o), mat(0.22)), srodek = new THREE.Mesh(siatkaPola(o), mat(0.4));
  srodek.position.y = 0.02;
  g.add(tlo, srodek);
  // Obrys widać także przez pagórki, skały i kolumny, żeby teren nigdy nie zasłonił ciosu.
  if (o.ksztalt !== "wszedzie") { const m = new THREE.LineLoop(tlo.geometry.obrys(), new THREE.LineBasicMaterial({ color: "#ff5a48", transparent: true, opacity: 0.75, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); m.position.y = 0.04; g.add(m); }
  // Miejsca bezpieczne świecą na zielono.
  const zielony = () => new THREE.MeshBasicMaterial({ color: "#4dff9a", transparent: true, opacity: 0.55, depthWrite: false, depthTest: true, side: THREE.DoubleSide, toneMapped: false, fog: false });
  for (const s of o.schrony || []) { const m = new THREE.Mesh(siatkaPola({ ksztalt: "kolo", x: s.x, z: s.z, r: s.r }), zielony()); m.position.set(s.x - o.x, wysokoscWidoczna(s.x, s.z) - wysokoscWidoczna(o.x, o.z) + 0.06, s.z - o.z); g.add(m); }
  for (const k of o.zaslony || []) { const L = DLUGOSC_CIENIA, m = new THREE.Mesh(new THREE.BufferGeometry(), zielony()), p = k.r + 0.25, q = p + L * 0.12; m.geometry.setAttribute("position", new THREE.Float32BufferAttribute([-p, 0, 0, p, 0, 0, q, 0, L, -p, 0, 0, q, 0, L, -q, 0, L], 3)); m.position.set(k.x - o.x, 0.06, k.z - o.z); m.rotation.y = katDo(o, k); g.add(m); }
  if (o.ksztalt === "kolo") g.add(new THREE.Mesh(siatkaPola({ ...o, ksztalt: "pierscien", r1: o.r * 0.95 }), mat(0.8)));
  g.position.set(o.x, wysokoscWidoczna(o.x, o.z) + 0.16, o.z);
  g.rotation.y = o.kat || 0;
  scena.add(g);
  if (o.ksztalt === "pierscien") o.wypelnij = (u) => { srodek.material.opacity = 0.1 + u * 0.45; };
  else o.wypelnij = (u) => srodek.geometry.wypelnij(Math.max(0.01, u));
  o.usun = () => { scena.remove(g); g.traverse((x) => { x.geometry?.dispose(); x.material?.dispose(); }); };
}

function modelPocisku(kolor, strzala, r) {
  const g = new THREE.Group(), b2 = new Bryla();
  if (strzala) b2.dodaj(walec(0.025, 0.025, 0.9, 4), "#e8c890", [], LEZY).dodaj(stozek(0.07, 0.2, 4), "#ffffff", [0, 0, 0.5], LEZY).dodaj(kostka(0.14, 0.02, 0.2), "#ff7a5a", [0, 0, -0.38]);
  else b2.dodaj(kula(r), kolor).dodaj(kula(r * 0.6), "#ffffff");
  g.add(new THREE.Mesh(b2.siatka(), MATERIAL_SWIATLA));
  return g;
}

let drobinkiNieba = null;
function ustawDrobinki([kolor, wiatr, opadanie] = []) {
  if (drobinkiNieba) { scena.remove(drobinkiNieba.o); drobinkiNieba.o.geometry.dispose(); drobinkiNieba.o.material.dispose(); drobinkiNieba = null; }
  if (!kolor) return;
  const n = 260, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) p.set([(Math.random() - 0.5) * 50, Math.random() * 14, (Math.random() - 0.5) * 50], i * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const o = new THREE.Points(g, new THREE.PointsMaterial({ map: okragla(),  color: kolor, size: 0.13, transparent: true, opacity: 0.75, depthWrite: false }));
  o.frustumCulled = false;
  scena.add(o);
  drobinkiNieba = { o, p, wiatr, opadanie };
}

function ruszEfekty(dt, bx, bz) {
  ruszOsady(dt); ruszWyspy(dt); ruszWidowiska(dt);
  const c1 = czastki;
  for (let i = 0; i < ILE_CZASTEK; i++) {
    if (c1.t[i] <= 0) continue;
    c1.t[i] -= dt;
    const j = i * 3, u = Math.max(0, c1.t[i] / c1.czas[i]);
    c1.v[j + 1] -= c1.waga[i] * dt;
    for (let q = 0; q < 3; q++) { c1.p[j + q] += c1.v[j + q] * dt; c1.k[j + q] = c1.k0[j + q] * u; }
    if (c1.t[i] <= 0) c1.p[j + 1] = -999;
  }
  c1.g.attributes.position.needsUpdate = c1.g.attributes.color.needsUpdate = true;
  for (let i = znikajace.length - 1; i >= 0; i--) {
    const e = znikajace[i], u = Math.min(1, (e.t += dt) / e.czas);
    e.krok(u);
    e.m.material.opacity = e.krycie * (1 - u);
    if (u >= 1) { scena.remove(e.m); e.m.geometry.dispose(); e.m.material.dispose(); znikajace.splice(i, 1); }
  }
  if (drobinkiNieba) {
    const { o, p, wiatr, opadanie } = drobinkiNieba;
    for (let i = 0; i < p.length; i += 3) {
      p[i] += wiatr * dt; p[i + 1] -= opadanie * dt;
      if (p[i + 1] < 0) p[i + 1] += 14; else if (p[i + 1] > 14) p[i + 1] -= 14;
      if (p[i] > bx + 25) p[i] -= 50; else if (p[i] < bx - 25) p[i] += 50;
      if (p[i + 2] > bz + 25) p[i + 2] -= 50; else if (p[i + 2] < bz - 25) p[i + 2] += 50;
    }
    o.geometry.attributes.position.needsUpdate = true;
  }
  wstrzas = Math.max(0, wstrzas - dt * 2.2);
}
const wstrzasnij = (ile) => { if (!ustawienia.spokojnie) wstrzas = Math.min(0.7, Math.max(wstrzas, ile)); };
