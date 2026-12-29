// Modele 3D postaci, wrogów i sprzętu, składane w kodzie z gładkich brył. Bez plików z modelami. Materiały są w tekstury.js.
// Wygląd bierzemy z wyglady.js. Postać ma około 1,8 metra i patrzy w stronę +z.

const barwa = (kolor, z = null, ile = 0) => { const k = new THREE.Color(kolor); return z ? k.lerp(new THREE.Color(z), ile) : k; };

// Prawdziwe tkaniny i sierść są mniej jaskrawe niż barwy zapisane w wyglądach.
const hsl = {}, stonowana = (k, ile = 1) => (ile === 1 ? k : (k.getHSL(hsl), k.setHSL(hsl.h, hsl.s * ile, hsl.l * 0.94)));
// Rodzaje powierzchni: [metaliczność, szorstkość, wzór]. Wzory rysuje materiał w tekstury.js.
const POWIERZCHNIE = { kamien: [0, 0.88, 0], tkanina: [0, 0.94, 1], skora: [0, 0.55, 2], garbowana: [0, 0.6, 3], metal: [0.92, 0.36, 4], wlosy: [0, 0.6, 5], futro: [0, 0.95, 5], luska: [0.08, 0.5, 6], drewno: [0, 0.8, 7], kosc: [0, 0.6, 2], chityna: [0.1, 0.38, 2] };
const STALE_POWIERZCHNIE = { [ZLOTO]: "metal", [STAL]: "metal", [DREWNO]: "drewno", [KOSC]: "kosc", "#5c4230": "drewno", "#6a4a32": "drewno", "#8a6242": "drewno", "#7a5438": "drewno", "#94704a": "drewno", "#8a6040": "drewno", "#5a3b26": "garbowana" };

// Zbiera wiele brył w jedną siatkę z kolorami, żeby karta graficzna rysowała je za jednym razem.
class Bryla {
  constructor() { this.punkty = []; this.normalne = []; this.kolory = []; this.cechy = []; this.indeks = []; this.powierzchnie = STALE_POWIERZCHNIE; }
  dodaj(ksztalt, kolor, [x = 0, y = 0, z = 0] = [], [rx = 0, ry = 0, rz = 0] = [], skala = 1) {
    const g = ksztalt, p = g.attributes.position, n = g.attributes.normal, k = stonowana(barwa(kolor), this.nasycenie);
    const s = Array.isArray(skala) ? new THREE.Vector3(...skala) : new THREE.Vector3(skala, skala, skala);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), s);
    const mn = new THREE.Matrix3().getNormalMatrix(m);
    const cecha = POWIERZCHNIE[this.powierzchnie[kolor] || this.powierzchnie["*"] || "kamien"];
    let dol = Infinity, gora = -Infinity;
    const od = this.punkty.length, { punkty, normalne, cechy } = this, a = p.array, b2 = n.array, e = m.elements, f = mn.elements, [c1, c2, c3] = cecha;
    // Liczone wprost na tablicach, bo przy wejściu do krainy przechodzi tędy milion wierzchołków.
    for (let i = 0, ile = p.count * 3; i < ile; i += 3) {
      const px = a[i], py = a[i + 1], pz = a[i + 2], nx = b2[i], ny = b2[i + 1], nz = b2[i + 2], wys = e[1] * px + e[5] * py + e[9] * pz + e[13];
      punkty.push(e[0] * px + e[4] * py + e[8] * pz + e[12], wys, e[2] * px + e[6] * py + e[10] * pz + e[14]);
      cechy.push(c1, c2, c3);
      if (wys < dol) dol = wys;
      if (wys > gora) gora = wys;
      const qx = f[0] * nx + f[3] * ny + f[6] * nz, qy = f[1] * nx + f[4] * ny + f[7] * nz, qz = f[2] * nx + f[5] * ny + f[8] * nz, dl = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1;
      normalne.push(qx / dl, qy / dl, qz / dl);
    }
    this.dodajTrojkaty(od / 3, g.index ? g.index.array : p.count);
    // Dół każdej bryły jest trochę ciemniejszy, co daje wrażenie cienia.
    for (let i = od; i < this.punkty.length; i += 3) {
      const j = this.nasycenie ? 0.92 + 0.1 * (gora > dol ? (this.punkty[i + 1] - dol) / (gora - dol) : 1) : 0.82 + 0.24 * (gora > dol ? (this.punkty[i + 1] - dol) / (gora - dol) : 1);
      this.kolory.push(k.r * j, k.g * j, k.b * j);
    }
    return this;
  }
  // Trójkąty wskazują wspólne wierzchołki, więc karta graficzna liczy każdy z nich raz, a nie kilka razy.
  dodajTrojkaty(od, numery) {
    const { indeks } = this;
    if (typeof numery === "number") for (let i = 0; i < numery; i++) indeks.push(od + i); else for (let i = 0; i < numery.length; i++) indeks.push(od + numery[i]);
  }
  siatka() {
    if (!this.punkty.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.punkty, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.kolory, 3));
    g.setAttribute("cecha", new THREE.Float32BufferAttribute(this.cechy, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.normalne, 3));
    g.setIndex(this.indeks);
    g.computeBoundingSphere();
    return g;
  }
}
// Oszczędna grafika buduje postacie z mniejszej liczby trójkątów (prosciej włącza tylko czesciModelu), bo w tłumie to one kosztują najwięcej.
let prosciej = false;
const boki = (n, najmniej = 5) => (prosciej ? Math.max(najmniej, Math.ceil(n * 0.5)) : n);
// Kostka z zaokrąglonymi krawędziami. deska to zwykła, tania kostka do drobnych i licznych części.
const deska = (s, w, g = s) => new THREE.BoxGeometry(s, w, g);
function kostka(s, w, g = s) {
  if (prosciej) return deska(s, w, g);
  const r = Math.min(s, w, g) * 0.22, k = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3), p = k.attributes.position, n = k.attributes.normal, v = new THREE.Vector3(), srodek = new THREE.Vector3(), pol = [s / 2, w / 2, g / 2];
  const miejsceNaOsi = (x, h) => Math.sign(x) * (Math.abs(x) > 0.4 ? h : h - r);
  for (let i = 0; i < p.count; i++) {
    v.set(miejsceNaOsi(p.getX(i), pol[0]), miejsceNaOsi(p.getY(i), pol[1]), miejsceNaOsi(p.getZ(i), pol[2]));
    srodek.set(ogranicz(v.x, r - pol[0], pol[0] - r), ogranicz(v.y, r - pol[1], pol[1] - r), ogranicz(v.z, r - pol[2], pol[2] - r));
    v.sub(srodek).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    p.setXYZ(i, srodek.x + v.x * r, srodek.y + v.y * r, srodek.z + v.z * r);
  }
  return k;
}
const kula = (r, d = 1) => kulista(r, d && !prosciej ? 2 : 1);
// Kula z trójkątów jest droga w obliczeniu, a kul są tysiące, więc liczymy ją raz i tylko zmieniamy rozmiar.
const wzoryKul = new Map();
function kulista(r, detal) {
  if (!wzoryKul.has(detal)) {
    // Silnik daje każdemu trójkątowi osobne rogi, a tu te same rogi stają się jednym wierzchołkiem.
    const z = new THREE.IcosahedronGeometry(1, detal), p = z.attributes.position.array, n = z.attributes.normal.array, byly = new Map(), indeks = [], np = [], nn = [];
    for (let i = 0; i < p.length; i += 3) {
      const klucz = [p[i], p[i + 1], p[i + 2], n[i], n[i + 1], n[i + 2]].map((x) => Math.round(x * 1e4)).join();
      if (!byly.has(klucz)) { byly.set(klucz, np.length / 3); np.push(p[i], p[i + 1], p[i + 2]); nn.push(n[i], n[i + 1], n[i + 2]); }
      indeks.push(byly.get(klucz));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(np, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(indeks);
    wzoryKul.set(detal, g);
  }
  const g = wzoryKul.get(detal).clone(), p = g.attributes.position.array;
  for (let i = 0; i < p.length; i++) p[i] *= r;
  return g;
}
// Bryła toczona jak na kole garncarskim: gładka linia przez punkty [promień, wysokość]. faldy: głębokość fałd materiału u dołu.
function toczony(punkty, n = 12, faldy = 0) {
  const lista = [...punkty].sort((a, b2) => a[1] - b2[1]), linia = new THREE.SplineCurve(lista.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(lista.length + (prosciej ? 0 : 3)), g = new THREE.LatheGeometry(linia.map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), faldy ? n : boki(n, 7));
  if (faldy) {
    const p = g.attributes.position, dol = lista[0][1], h = lista.at(-1)[1] - dol;
    for (let i = 0; i < p.count; i++) { const f = 1 + Math.abs(faldy) * Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 8) * (faldy < 0 ? 1 : 1 - (p.getY(i) - dol) / h); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
    g.computeVertexNormals();
  }
  return g;
}
function walec(gora, dol, w, n = 10) {
  const r = Math.min(Math.max(gora, dol) * 0.3, w * 0.25), h = w / 2;
  if (r < 0.012) return new THREE.CylinderGeometry(gora, dol, w, boki(Math.max(n, 7), 5));
  const p = [[0, -h], [Math.max(0, dol - r), -h], [dol, -h + r], [gora, h - r], [Math.max(0, gora - r), h], [0, h]];
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), boki(Math.max(n, 10)));
}
const stozek = (r, w, n = 10) => new THREE.ConeGeometry(r, w, boki(Math.max(n, 8), 5), 1);
const polkula = (r) => new THREE.SphereGeometry(r, boki(18), boki(9, 5), 0, Math.PI * 2, 0, Math.PI * 0.55);
const kolko = (r, g, luk = Math.PI * 2, n = 10) => new THREE.TorusGeometry(r, g, prosciej ? 4 : 6, boki(Math.round(n * 1.6)), luk);
// Obła rura o zmiennej grubości przez punkty [x, y, z, promień]: kończyny, szyje, ogony i rogi.
function obly(punkty, n = 10, splaszcz = 1) {
  n = boki(n);
  const linia = new THREE.CatmullRomCurve3(punkty.map(([x, y, z]) => new THREE.Vector3(x, y, z))), ile = (punkty.length - 1) * (prosciej ? 2 : 3), p = [], ind = [], t = new THREE.Vector3(), a = new THREE.Vector3(), b2 = new THREE.Vector3(), c1 = new THREE.Vector3();
  const calosc = new THREE.Vector3(...punkty.at(-1)).sub(new THREE.Vector3(...punkty[0])).normalize(), wzgl = Math.abs(calosc.x) > 0.75 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= ile; i++) {
    const u = i / ile, q = u * (punkty.length - 1), j = Math.min(punkty.length - 2, Math.floor(q)), f = q - j, g = f * f * (3 - 2 * f), r = punkty[j][3] * (1 - g) + punkty[j + 1][3] * g;
    linia.getPoint(u, c1); linia.getTangent(u, t);
    b2.crossVectors(t, wzgl).normalize(); a.crossVectors(b2, t).normalize();
    for (let k = 0; k < n; k++) { const w = k / n * Math.PI * 2, x = Math.cos(w) * r * splaszcz, y = Math.sin(w) * r; p.push(c1.x + a.x * x + b2.x * y, c1.y + a.y * x + b2.y * y, c1.z + a.z * x + b2.z * y); }
  }
  for (let i = 0; i < ile; i++) for (let k = 0; k < n; k++) { const q = i * n + k, r = i * n + (k + 1) % n; ind.push(q, r, q + n, r, r + n, q + n); }
  // Zaślepki na obu końcach.
  for (const [od, znak, pk] of [[0, 1, punkty[0]], [ile * n, -1, punkty.at(-1)]]) { const s = p.length / 3; p.push(pk[0], pk[1], pk[2]); for (let k = 0; k < n; k++) { const q = od + k, r = od + (k + 1) % n; ind.push(...(znak > 0 ? [s, r, q] : [s, q, r])); } }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ind); g.computeVertexNormals();
  return g;
}
const odbij = (punkty, k) => punkty.map(([x, y, z, r]) => [x * k, y, z, r]);
// Klinga o przekroju rombu, zwężona do sztychu.
function klinga(b2, kolor, od, dl, szer, grub = 0.022) {
  for (const [g, z] of [[new THREE.CylinderGeometry(szer * 0.42, szer * 0.5, dl * 0.86, 4), od + dl * 0.43], [new THREE.CylinderGeometry(0, szer * 0.42, dl * 0.14, 4), od + dl * 0.93]]) { const f = g.toNonIndexed(); f.scale(1, 1, grub / szer); f.computeVertexNormals(); b2.dodaj(f, kolor, [0, 0, z], LEZY); }
}
const wybrzusz = (x, y, z, sx, sy, sz, r) => Math.exp(-(((x - sx) ** 2 + (y - sy) ** 2 + (z - sz) ** 2) / (r * r)));
// Rzeźbiona głowa: kula z wyciągniętym nosem, oczodołami, kośćmi policzkowymi i żuchwą. dodatek pozwala nałożyć włosy i zarost.
function rzezbaGlowy(G, dodatek = null, n = 24) {
  n = boki(n, 12);
  const g = new THREE.SphereGeometry(1, n, n), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    // Siatka jest gęstsza z przodu, gdzie są nos, oczy i usta.
    const kat0 = Math.atan2(p.getX(i), p.getZ(i)), h0 = Math.hypot(p.getX(i), p.getZ(i)), kat = Math.sign(kat0) * Math.PI * Math.abs(kat0 / Math.PI) ** 1.7, x = Math.sin(kat) * h0, y = p.getY(i), z = Math.cos(kat) * h0, ax = Math.abs(x);
    let r = 1 - 0.09 * wybrzusz(ax, y, z, 0.34, 0.12, 0.92, 0.2) + 0.05 * wybrzusz(ax, y, z, 0.3, 0.34, 0.88, 0.2) + 0.05 * wybrzusz(ax, y, z, 0.58, -0.12, 0.78, 0.25) + 0.1 * wybrzusz(x, y, z, 0, -0.82, 0.55, 0.3) + 0.045 * wybrzusz(x, y, z, 0, -0.46, 0.88, 0.17);
    if (z > 0) r += (0.12 * Math.exp(-(((y - 0.02) / 0.2) ** 2)) + 0.2 * Math.exp(-(((y + 0.14) / 0.1) ** 2))) * Math.exp(-((x / 0.13) ** 2));
    const zuchwa = y < 0 ? 1 - 0.17 * (-y) ** 1.6 : 1;
    if (dodatek) r = dodatek(x, y, z, r);
    p.setXYZ(i, x * r * 0.8 * zuchwa * G, (y * 1.06 + (y < 0 ? y * 0.06 : 0)) * r * G, z * r * 0.94 * (y < -0.3 ? 0.97 : 1) * G);
  }
  g.computeVertexNormals();
  return g;
}
const pasmo = (a, b2, x) => { const t = ogranicz((x - a) / (b2 - a), 0, 1); return t * t * (3 - 2 * t); };
// Zwisający kawałek materiału, widoczny z obu stron.
function tkanina(b2, gora, dol, dl, kolor, spod = kolor) {
  for (const strona of [1, -1]) {
    const g = new THREE.PlaneGeometry(1, 1, 10, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, t = 0.5 - p.getY(i), szer = gora + (dol - gora) * t ** 0.8; p.setXYZ(i, x * szer * strona, -dl * t - 0.05 * t * Math.cos(x * 5), -0.02 * strona + 0.1 * x * x * (1 - t * 0.4) + Math.sin(x * 8) * 0.035 * t - 0.1 * Math.sin(t * 2.4)); }
    g.computeVertexNormals();
    b2.dodaj(g, strona === 1 ? spod : kolor);
  }
}
// Wysoki kołnierz stojący za głową, z podszewką innego koloru.
function kolnierz(b2, S, kolor, spod) {
  for (const wnetrze of [false, true]) {
    const g = new THREE.CylinderGeometry(1, 1, 1, 22, 5, true, Math.PI * 0.3, Math.PI * 1.4), p = g.attributes.position, r9 = wnetrze ? -0.006 : 0.006;
    for (let i = 0; i < p.count; i++) {
      const kat = Math.atan2(p.getX(i), p.getZ(i)), t = p.getY(i) + 0.5, przod = Math.max(0, 1 - Math.abs(kat) / Math.PI), r = 0.105 + 0.1 * t ** 1.4 + r9; // przod: 0 z tyłu, większy ku przodowi
      const wys = 0.23 - 0.05 * przod + 0.09 * Math.exp(-(((przod - 0.5) / 0.14) ** 2));
      p.setXYZ(i, Math.sin(kat) * r * S * (1.05 + t * 0.12), t * wys, Math.cos(kat) * r * S * (0.88 + t * 0.12));
    }
    if (wnetrze) for (let k = 0, a = g.index.array; k < a.length; k += 3) [a[k], a[k + 1]] = [a[k + 1], a[k]];
    g.computeVertexNormals();
    b2.dodaj(g, wnetrze ? spod : kolor, [0, 0.485, -0.012]);
  }
}
const plyta = (punkty, grubosc = 0.03) => {
  const k = new THREE.Shape(punkty.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(k, { depth: grubosc, bevelEnabled: false }).translate(0, 0, -grubosc / 2);
};

// ---------- Broń ----------

// Broń leży wzdłuż osi +z, a dłoń jest w punkcie 0. b: zwykłe bryły, s: części, które świecą.
const LEZY = [Math.PI / 2, 0, 0];
const szponyDloni = (b2, m, dl, gr) => { for (const [x, k] of [[-0.031, 0.86], [-0.011, 1], [0.011, 1], [0.031, 0.88]]) b2.dodaj(obly([[x, -0.02, 0.018, gr * 1.15], [x * 1.25, 0.012, 0.03 + dl * 0.4 * k, gr], [x * 1.5, -0.008, 0.02 + dl * 0.75 * k, gr * 0.66], [x * 1.6, -0.055, 0.02 + dl * k, 0.0008]], 7), m); };
const DWIE_DLONIE = ["piesci", "szpon", "pazury", "pazuryJadu", "pazurySkaly"]; // to nosi się od razu na obu rękach
const KSZTALT_BRONI = {
  miecz: (b2, s, m) => { klinga(b2, m, 0.1, 0.86, 0.062); b2.dodaj(walec(0.016, 0.016, 0.24), m, [0, 0, 0.09], [0, 0, Math.PI / 2]).dodaj(walec(0.017, 0.019, 0.17), "#5a3b26", [0, 0, 0], LEZY).dodaj(kula(0.028), m, [0, 0, -0.1]); },
  topor: (b2, s, m) => { b2.dodaj(obly([[0, 0, -0.35, 0.018], [0, 0.01, 0.1, 0.02], [0, 0, 0.72, 0.022]]), DREWNO).dodaj(plyta([[0.02, -0.035], [0.13, -0.05], [0.21, -0.15], [0.245, 0], [0.21, 0.13], [0.13, 0.05], [0.02, 0.04], [-0.06, 0.02], [-0.06, -0.02]], 0.028), m, [0, 0, 0.64], [Math.PI / 2, 0, Math.PI / 2]); },
  dwureczny: (b2, s, m) => { b2.dodaj(obly([[0, 0, -0.5, 0.02], [0, 0, 0.3, 0.022], [0, 0, 1.08, 0.022]]), DREWNO); for (const k of [0, Math.PI]) b2.dodaj(plyta([[0, -0.05], [0.15, -0.07], [0.25, -0.2], [0.3, 0], [0.25, 0.2], [0.15, 0.07], [0, 0.05]], 0.032), m, [0, 0, 0.92], [Math.PI / 2, k, Math.PI / 2]); klinga(b2, m, 1.05, 0.2, 0.05); },
  mlot: (b2, s, m) => { b2.dodaj(obly([[0, 0, -0.35, 0.02], [0, 0, 0.2, 0.021], [0, 0, 0.8, 0.023]]), DREWNO).dodaj(kostka(0.11, 0.26, 0.12), m, [0, 0, 0.74]).dodaj(kostka(0.14, 0.06, 0.15), m, [0, 0.13, 0.74]).dodaj(kostka(0.14, 0.06, 0.15), m, [0, -0.13, 0.74]); },
  wlocznia: (b2, s, m) => { b2.dodaj(walec(0.019, 0.019, 2.05), DREWNO, [0, 0, 0.3], LEZY).dodaj(walec(0.022, 0.028, 0.14), m, [0, 0, 1.3], LEZY); klinga(b2, m, 1.35, 0.32, 0.08, 0.026); },
  glewia: (b2, s, m) => { b2.dodaj(walec(0.021, 0.021, 1.8), "#4a2a24", [0, 0, 0.2], LEZY).dodaj(walec(0.026, 0.032, 0.14), m, [0, 0, 1.07], LEZY).dodaj(plyta([[-0.03, 0], [0.04, 0], [0.09, 0.3], [0.06, 0.52], [-0.02, 0.66], [-0.03, 0.4]], 0.018), m, [0, 0, 1.12], [Math.PI / 2, Math.PI / 2, 0]); },
  kij: (b2, s, m) => { b2.dodaj(obly([[0, 0, -0.85, 0.02], [0.01, 0.01, -0.2, 0.023], [-0.01, 0, 0.5, 0.022], [0, 0, 1.15, 0.019]]), DREWNO); for (const z of [-0.8, 1.1]) b2.dodaj(walec(0.027, 0.027, 0.09), STAL, [0, 0, z], LEZY); },
  maczuga: (b2) => { b2.dodaj(obly([[0, 0, -0.12, 0.022], [0, 0, 0.2, 0.03], [0, 0.01, 0.55, 0.06], [0, 0, 0.78, 0.07], [0, 0, 0.88, 0.03]]), DREWNO); for (let i = 0; i < 8; i++) b2.dodaj(stozek(0.012, 0.06), STAL, [Math.cos(i * 2.1) * 0.075, Math.sin(i * 2.1) * 0.075, 0.55 + i * 0.035], [0, 0, i * 2.1 - Math.PI / 2]); },
  tasak: (b2, s, m) => { b2.dodaj(walec(0.018, 0.02, 0.16), DREWNO, [0, 0, 0], LEZY).dodaj(plyta([[-0.03, 0], [0.04, 0], [0.075, 0.3], [0.03, 0.44], [-0.03, 0.4]], 0.014), m, [0, 0, 0.08], [Math.PI / 2, Math.PI / 2, 0]); },
  krotki: (b2, s, m) => { klinga(b2, m, 0.07, 0.42, 0.05); b2.dodaj(kostka(0.13, 0.022, 0.03), m, [0, 0, 0.07], LEZY).dodaj(walec(0.016, 0.018, 0.13), "#5a3b26", [], LEZY).dodaj(kula(0.022), m, [0, 0, -0.08]); },
  szpon: (b2, s, m) => { b2.dodaj(kostka(0.085, 0.09, 0.08), "#4a3426", [0, 0, 0]); for (const x of [-0.028, 0, 0.028]) b2.dodaj(obly([[x, 0, 0.02, 0.009], [x, 0.015, 0.16, 0.009], [x * 1.2, -0.01, 0.31, 0.001]], 6), m); },
  rapier: (b2, s, m) => { klinga(b2, m, 0.08, 1, 0.026, 0.016); b2.dodaj(polkula(0.06), m, [0, 0, 0.06], [-Math.PI / 2, 0, 0], [1, 0.6, 1]).dodaj(walec(0.015, 0.017, 0.16), "#5a3b26", [], LEZY).dodaj(kolko(0.07, 0.007, Math.PI), m, [0, -0.01, 0], [0, Math.PI / 2, Math.PI]); },
  sierp: (b2, s, m) => { b2.dodaj(walec(0.016, 0.018, 0.2), DREWNO, [0, 0, 0], LEZY).dodaj(plyta([[0, 0], [0.09, 0.1], [0.1, 0.24], [0.02, 0.36], [-0.12, 0.4], [0, 0.31], [0.055, 0.22], [0.05, 0.11]], 0.01), m, [0, 0, 0.1], [Math.PI / 2, Math.PI / 2, 0]); },
  kosa: (b2, s, m) => { b2.dodaj(obly([[0, 0, -0.75, 0.018], [0.02, 0, 0, 0.021], [-0.01, 0, 0.7, 0.02], [0, 0, 1.18, 0.018]]), "#5b4a3a").dodaj(plyta([[0, 0.03], [0.25, 0.12], [0.55, 0.08], [0.85, -0.14], [0.5, 0], [0.22, 0.03], [0, -0.05]], 0.012), m, [0, 0, 1.15], [0, Math.PI / 2, -Math.PI / 2]); },
  kostur: (b2, s, m, z) => { b2.dodaj(obly([[0, 0, -0.75, 0.02], [0.012, 0, -0.2, 0.023], [-0.012, 0.008, 0.5, 0.022], [0, 0, 1.08, 0.028]]), DREWNO); for (const k of [0, 2.1, 4.2]) b2.dodaj(obly([[0, 0, 1.05, 0.016], [Math.cos(k) * 0.065, Math.sin(k) * 0.065, 1.13, 0.014], [Math.cos(k) * 0.06, Math.sin(k) * 0.06, 1.22, 0.01], [Math.cos(k) * 0.02, Math.sin(k) * 0.02, 1.28, 0.002]], 6), DREWNO); s.dodaj(kula(0.045), z, [0, 0, 1.16]); },
  rozga: (b2, s) => { b2.dodaj(obly([[0, 0, -0.35, 0.013], [0.015, 0, 0.1, 0.016], [-0.01, 0, 0.55, 0.013], [0.02, 0, 0.88, 0.006]], 7), "#6e8a3c"); for (let i = 0; i < 9; i++) b2.dodaj(kula(0.035, 0), "#6fa050", [Math.cos(i * 2.4) * 0.045, Math.sin(i * 2.4) * 0.045, 0.45 + i * 0.05], [i, i, 0], [1, 0.3, 1.5]); s.dodaj(kula(0.022), "#d8ff9a", [0.02, 0, 0.9]); },
  ostrzeRun: (b2, s, m, z) => { KSZTALT_BRONI.miecz(b2, s, m, z); for (const d of [0.4, 0.65, 0.9]) s.dodaj(new THREE.BoxGeometry(0.012, 0.026, 0.05), z, [0, 0, d]); },
  laskaMroku: (b2, s, m, z) => { b2.dodaj(obly([[0, 0, -0.75, 0.02], [0.012, 0, -0.2, 0.023], [-0.012, 0.008, 0.5, 0.022], [0, 0, 1.08, 0.028]]), KOSC).dodaj(rzezbaGlowy(0.05).rotateX(-Math.PI / 2 + 0.5).rotateX(Math.PI / 2), KOSC, [0, 0.02, 1.16]); for (const x of [-0.022, 0.022]) s.dodaj(kula(0.012, 0), z, [x * 0.7, 0.045, 1.2]); },
  pastoral: (b2, s, m, z) => { b2.dodaj(obly([[0, 0, -0.75, 0.02], [0.012, 0, -0.2, 0.023], [-0.012, 0.008, 0.5, 0.022], [0, 0, 1.08, 0.028]]), ZLOTO).dodaj(kolko(0.085, 0.014, Math.PI * 1.6, 12), ZLOTO, [0, 0.05, 1.16], [0, Math.PI / 2, 0]); s.dodaj(kula(0.032), z, [0, 0.05, 1.16]); },
  luk: (b2, s, m) => { b2.dodaj(obly([[0, 0.76, -0.2, 0.006], [0, 0.69, -0.25, 0.01], [0, 0.42, -0.08, 0.016], [0, 0.12, 0.015, 0.02], [0, -0.12, 0.015, 0.02], [0, -0.42, -0.08, 0.016], [0, -0.69, -0.25, 0.01], [0, -0.76, -0.2, 0.006]], 8), m).dodaj(walec(0.024, 0.024, 0.15), "#5a3b26", [0, 0, 0.012]).dodaj(new THREE.CylinderGeometry(0.0035, 0.0035, 1.46, 4), "#e8e0cc", [0, 0, -0.225]); },
  kusza: (b2, s, m) => { b2.dodaj(obly([[0, -0.06, -0.3, 0.035], [0, -0.01, -0.05, 0.026], [0, 0, 0.3, 0.024], [0, 0, 0.62, 0.02]]), DREWNO).dodaj(obly([[-0.4, 0.02, 0.36, 0.008], [-0.2, 0.02, 0.52, 0.015], [0, 0.02, 0.57, 0.018], [0.2, 0.02, 0.52, 0.015], [0.4, 0.02, 0.36, 0.008]], 8), STAL).dodaj(new THREE.CylinderGeometry(0.004, 0.004, 0.8, 4), "#e8e0cc", [0, 0.03, 0.36], [0, 0, Math.PI / 2]).dodaj(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 5), DREWNO, [0, 0.04, 0.42], LEZY).dodaj(kolko(0.05, 0.007), STAL, [0, 0, 0.68], LEZY); },
  // Pazury odmieńca: gołe dłonie, z których wyrastają szpony, więc nie ma tu żadnej rękojeści.
  pazury: (b2, s, m) => szponyDloni(b2, m, 0.15, 0.0095), pazurySkaly: (b2, s, m) => szponyDloni(b2, m, 0.19, 0.015),
  pazuryJadu: (b2, s, m) => { szponyDloni(b2, m, 0.17, 0.0095); for (const x of [-0.03, -0.01, 0.01, 0.03]) s.dodaj(kula(0.0085, 0), "#b8ff4a", [x * 1.5, -0.035, 0.175]); },
  piesci: (b2, s, m) => { b2.dodaj(kostka(0.085, 0.09, 0.09), "#4a3426", [0, 0, 0]).dodaj(kostka(0.092, 0.03, 0.05), m, [0, -0.02, 0.035]); for (const x of [-0.03, -0.01, 0.01, 0.03]) b2.dodaj(stozek(0.009, 0.03), m, [x, -0.02, 0.07], LEZY); },
};
Object.assign(KSZTALT_BRONI, { krotkiMiecz: KSZTALT_BRONI.krotki, sztylety: KSZTALT_BRONI.krotki, noze: KSZTALT_BRONI.krotki, krotkiLuk: KSZTALT_BRONI.luk });

// Rzecz w lewej ręce. Tarcze stoją pionowo przed dłonią.
const KSZTALT_DRUGIEJ = {
  puklerz: (b2, s, m) => { b2.dodaj(toczony([[0, 0], [0.15, 0.015], [0.27, 0.05], [0.29, 0.065], [0.26, 0.085], [0.14, 0.1], [0, 0.11]], 24), m, [-0.04, 0, 0.2], [-Math.PI / 2, 0, 0]).dodaj(polkula(0.07), m, [-0.04, 0, 0.18], [Math.PI / 2, 0, 0]); },
  pawez: (b2, s, m) => { b2.dodaj(plyta([[-0.3, 0.45], [0.3, 0.45], [0.32, -0.1], [0, -0.6], [-0.32, -0.1]], 0.08), m, [-0.06, 0.05, 0.16]).dodaj(kostka(0.08, 0.8, 0.04), ZLOTO, [-0.06, 0.05, 0.22]).dodaj(kostka(0.44, 0.08, 0.04), ZLOTO, [-0.06, 0.18, 0.22]); },
  smoczaTarcza: (b2, s, m) => { b2.dodaj(plyta([[-0.34, 0.3], [0, 0.55], [0.34, 0.3], [0.26, -0.25], [0, -0.6], [-0.26, -0.25]], 0.09), m, [-0.06, 0.05, 0.16]); s.dodaj(kula(0.1), "#ffe14a", [-0.06, 0.12, 0.22], [], [0.7, 1, 0.5]); },
  egida: (b2, s, m, z) => { s.dodaj(kolko(0.3, 0.03), z, [-0.06, 0, 0.16]).dodaj(kula(0.1), z, [-0.06, 0, 0.16]); },
  ksiega: (b2, s, m, z) => { b2.dodaj(kostka(0.2, 0.26, 0.06), "#6d2a3a", [0, 0.02, 0.1], [-0.5, 0, 0]).dodaj(kostka(0.185, 0.24, 0.045), "#e4dcc8", [0.012, 0.02, 0.1], [-0.5, 0, 0]); s.dodaj(kula(0.018, 0), z, [0, 0.05, 0.135]); },
  orb: (b2, s, m, z) => { s.dodaj(kula(0.07), z, [0, 0.06, 0.1]); b2.dodaj(kolko(0.074, 0.01), ZLOTO, [0, 0.03, 0.1], LEZY); },
  czaszka: (b2, s, m, z) => { b2.dodaj(rzezbaGlowy(0.09), KOSC, [0, 0.03, 0.1]); for (const x of [-0.026, 0.026]) s.dodaj(kula(0.014, 0), z, [x, 0.04, 0.175]); },
  lampion: (b2, s, m, z) => { b2.dodaj(kostka(0.2, 0.04, 0.2), STAL, [0, -0.06, 0.05]).dodaj(kostka(0.2, 0.04, 0.2), STAL, [0, -0.34, 0.05]); s.dodaj(kostka(0.14, 0.24, 0.14), z, [0, -0.2, 0.05]); },
  sztandar: (b2, s, m) => { b2.dodaj(walec(0.03, 0.03, 2.2), DREWNO, [0, 0.4, 0]).dodaj(plyta([[0, 0], [0.7, -0.05], [0.5, -0.3], [0.7, -0.55], [0, -0.6]], 0.03), m, [0, 1.45, 0], [0, Math.PI / 2, 0]); },
  beben: (b2, s, m) => { b2.dodaj(walec(0.28, 0.28, 0.16, 10), DREWNO, [-0.05, 0, 0.12], LEZY).dodaj(walec(0.25, 0.25, 0.18, 10), "#f1e2c4", [-0.05, 0, 0.12], LEZY).dodaj(kula(0.05, 0), m, [-0.05, 0, 0.22]); },
  koraliki: (b2) => { for (let i = 0; i < 9; i++) b2.dodaj(kula(0.045, 0), i ? "#a8703c" : ZLOTO, [Math.cos(i * 0.7) * 0.15, -0.12 + Math.sin(i * 0.7) * 0.15, 0.02]); },
  fiolki: (b2, s) => { for (const x of [-0.06, 0.07]) s.dodaj(kula(0.07), x < 0 ? "#7ddf64" : "#ff9a5a", [x, -0.05, 0.06]); },
  karty: (b2) => { for (const k of [-0.4, 0, 0.4]) b2.dodaj(kostka(0.12, 0.2, 0.01), KOSC, [k * 0.2, 0.08, 0.1], [0, 0, -k]); },
};
KSZTALT_DRUGIEJ.modlitewnik = KSZTALT_DRUGIEJ.ksiega;
const NA_PLECACH = { kolczan: true, plaszcz: true }; // te rzeczy nosi się na plecach, a nie w dłoni

// ---------- Głowa ----------

// Hełm z dzwonem, obręczą, nosalem i osłoną policzków oraz karku.
function helmStalowy(b2, m, r) {
  b2.dodaj(toczony([[r * 0.98, 0], [r * 1, r * 0.25], [r * 0.88, r * 0.7], [r * 0.5, r * 1.05], [r * 0.12, r * 1.2], [0, r * 1.26]], 20), m, [0, r * 0.12, -r * 0.04], [], [0.92, 1, 1.06]).dodaj(kolko(r * 0.98, r * 0.07, Math.PI * 2, 14), m, [0, r * 0.2, -r * 0.04], LEZY, [0.93, 1.07, 1]).dodaj(kostka(r * 0.13, r * 0.62, r * 0.07), m, [0, -r * 0.02, r * 1.08]).dodaj(kostka(r * 0.09, r * 0.09, r * 2.02), m, [0, r * 0.94, -r * 0.04], [], [1, 1, 0.55]);
  for (const k of [-1, 1]) b2.dodaj(plyta([[-0.4, 0.35], [0.5, 0.35], [0.38, -0.35], [0.1, -0.72], [-0.3, -0.4]].map(([x, y]) => [x * r, y * r]), 0.012), m, [k * r * 0.85, -r * 0.12, r * 0.22], [0, k * Math.PI / 2 - k * 0.12, 0], [k, 1, 1]);
  b2.dodaj(new THREE.CylinderGeometry(r * 0.92, r * 1.05, r * 0.75, 14, 1, true, Math.PI * 0.6, Math.PI * 0.8), m, [0, -r * 0.2, -r * 0.05]);
}
// Kaptur: skorupa z materiału z otworem na twarz.
function kapturGlowy(r) {
  return rzezbaGlowy(r, (x, y, z) => { const otwor = pasmo(0.52, 0.78, z) * pasmo(0.62, 0.35, y) * pasmo(0.75, 0.5, Math.abs(x)); return (1.24 + 0.1 * pasmo(0, -1, z) * pasmo(-0.2, 0.8, y) + 0.02 * Math.sin(x * 9 + y * 5)) * (1 - otwor) + 0.6 * otwor; }, 26);
}

const KSZTALT_GLOWY = {
  helm: (b2, s, m, z, r) => { helmStalowy(b2, m, r); },
  rogaty: (b2, s, m, z, r) => { helmStalowy(b2, m, r); for (const k of [-1, 1]) b2.dodaj(obly([[k * r * 0.8, r * 0.5, 0, r * 0.24], [k * r * 1.4, r * 0.65, 0, r * 0.19], [k * r * 1.75, r * 1.15, 0.01, r * 0.11], [k * r * 1.65, r * 1.7, 0.02, 0.003]], 8), KOSC); },
  korona: (b2, s, m, z, r) => { b2.dodaj(walec(r * 1.1, r, r * 0.4, 8), ZLOTO, [0, r * 0.75, 0]); for (let i = 0; i < 6; i++) b2.dodaj(stozek(r * 0.18, r * 0.55, 4), ZLOTO, [Math.sin(i * 1.047) * r, r * 1.15, Math.cos(i * 1.047) * r]); s.dodaj(kula(r * 0.18, 0), z, [0, r * 0.78, r * 1.05]); },
  kaptur: (b2, s, m, z, r) => { b2.dodaj(kapturGlowy(r), m).dodaj(toczony([[r * 1.78, -0.2], [r * 1.8, -0.17], [r * 1.62, -0.09], [r * 1, -0.02], [r * 0.7, 0.05]], 22, 0.05), m, [0, -r * 0.95, 0], [], [1, 1, 0.68]); },
  maska: (b2, s, m, z, r) => { b2.dodaj(rzezbaGlowy(r, (x, y, z, q) => q + (pasmo(-0.24, -0.16, y) * pasmo(0.42, 0.34, y) * pasmo(0.05, 0.3, z) * (1 - pasmo(0.17, 0.12, Math.hypot((Math.abs(x) - 0.33) * 0.8, y - 0.12))) ? 0.05 : -0.1), 34), "#2a2430"); },
  opaska: (b2, s, m, z, r) => { b2.dodaj(kolko(r * 0.98, r * 0.07, Math.PI * 2, 14), "#7a2a30", [0, r * 0.36, 0], [Math.PI / 2 - 0.12, 0.12, 0], [0.92, 1.02, 1.6]).dodaj(kula(r * 0.17), "#17111d", [r * 0.28, r * 0.12, r * 0.84], [], [1.2, 1, 0.4]); },
  kapelusz: (b2, s, m, z, r) => { b2.dodaj(walec(r * 1.9, r * 2, r * 0.14, 12), m, [0, r * 0.62, 0]).dodaj(stozek(r * 1.05, r * 2.1, 8), m, [0, r * 1.6, -r * 0.1], [-0.15, 0, 0]).dodaj(walec(r * 0.98, r * 1.04, r * 0.24, 8), ZLOTO, [0, r * 0.78, 0]); s.dodaj(kula(r * 0.17, 0), z, [0, r * 0.8, r * 1.02]); },
  diadem: (b2, s, m, z, r) => { b2.dodaj(walec(r * 1.04, r * 1.04, r * 0.16, 10), ZLOTO, [0, r * 0.5, 0]); s.dodaj(kula(r * 0.2, 0), z, [0, r * 0.6, r]); },
  turban: (b2, s, m, z, r) => { b2.dodaj(kula(r * 1.15), m, [0, r * 0.62, -r * 0.1], [], [1.05, 0.72, 1.05]); s.dodaj(kula(r * 0.17, 0), "#ff5a4a", [0, r * 0.75, r * 0.95]); },
  czaszkaHelm: (b2, s, m, z, r) => { KSZTALT_GLOWY.kaptur(b2, s, "#2a2a3a", z, r); b2.dodaj(polkula(r * 1.1), KOSC, [0, r * 0.12, r * 0.1]); for (const k of [-0.35, 0.35]) s.dodaj(kula(r * 0.14, 0), z, [k * r, r * 0.35, r * 1.08]); },
  mitra: (b2, s, m, z, r) => { b2.dodaj(walec(r * 0.35, r * 1.05, r * 1.9, 5), m, [0, r * 1.4, 0]).dodaj(kostka(r * 0.16, r * 1.2, r * 0.1), ZLOTO, [0, r * 1.3, r * 0.85], [-0.3, 0, 0]); },
};

// ---------- Budowa ciała ----------

// Każda budowa zwraca części [nazwa, część nadrzędna, położenie, rysowanie]. Nazwy części zna animacja (ruszModel).
const BUDOWY = {
  czlowiek(w) {
    const S = 1 + ((w.szer || 5) / 5 - 1) * 0.6, G = (w.glowaR || 5.2) / 5.2 * 0.137, kosc = !!w.kosci, skora = kosc ? KOSC : w.skora || "#e8b88a", tunika = w.tunika || "#5a4f6a", ciemna = (k, ile = 0.3) => barwa(k, "#17111d", ile).getStyle();
    const spodnie = kosc ? KOSC : w.spodnie || ciemna(tunika, 0.35), metal = w.metal || STAL, magia = w.magia || "#6cc9ff", rekaw = kosc ? KOSC : w.rekaw || tunika, buty = w.buty || "#4a3426", pas = "#3a2a20", kobieta = w.kobieta || w.warkocz;
    const lukowa = ["luk", "krotkiLuk"].includes(w.bron), strzela = lukowa || w.bron === "kusza";
    const zbroja = w.pancerz || (w.zbroja && !["plaszczGwiazd"].includes(w.zbroja) ? (lukowa ? STAL : metal) : null), plyty = !!zbroja && w.zPlyt !== false && w.zbroja !== "kurta";
    const dlon = w.rekawice || skora, barki = w.naramienniki || (plyty ? zbroja : null), ramie = (kobieta ? 0.165 : 0.19) * S;
    const noga = (b2) => {
      if (kosc) return b2.dodaj(obly([[0, 0.02, 0, 0.035], [0, -0.06, 0, 0.022], [0, -0.32, 0, 0.018], [0, -0.42, 0, 0.034]]), KOSC);
      b2.dodaj(obly([[0, 0.06, 0, 0.05 * S], [0, -0.03, 0, 0.085 * S], [0, -0.16, 0.008, 0.08 * S], [0, -0.32, 0.006, 0.062 * S], [0, -0.42, 0.004, 0.055 * S], [0, -0.46, 0, 0.04 * S]], 12), spodnie);
      if (plyty) b2.dodaj(obly([[0, -0.06, 0.012, 0.075 * S], [0, -0.18, 0.018, 0.086 * S], [0, -0.33, 0.014, 0.068 * S]], 12), zbroja);
    };
    const lydka = (b2) => {
      if (kosc) return b2.dodaj(obly([[0, 0, 0, 0.032], [0, -0.08, 0, 0.018], [0, -0.36, 0, 0.015], [0, -0.42, 0, 0.026]]), KOSC).dodaj(obly([[0, -0.44, -0.05, 0.02], [0, -0.45, 0.04, 0.026], [0, -0.475, 0.16, 0.016]], 8, 1.4), KOSC);
      b2.dodaj(obly([[0, 0.03, 0, 0.045 * S], [0, -0.02, 0, 0.056 * S], [0, -0.13, -0.014, 0.062 * S], [0, -0.28, -0.006, 0.046 * S], [0, -0.4, 0, 0.043 * S], [0, -0.45, 0, 0.045 * S]], 12), buty);
      b2.dodaj(obly([[0, -0.44, -0.065, 0.02], [0, -0.448, -0.045, 0.043], [0, -0.44, 0.02, 0.05], [0, -0.458, 0.11, 0.041], [0, -0.472, 0.175, 0.026], [0, -0.478, 0.195, 0.008]], 10, 1.05), buty).dodaj(kostka(0.078, 0.02, 0.225), ciemna(buty, 0.5), [0, -0.492, 0.055]);
      b2.dodaj(walec(0.064 * S, 0.06 * S, 0.05), ciemna(buty, 0.25), [0, -0.035, 0]).dodaj(kolko(0.05 * S, 0.008), pas, [0, -0.34, 0], LEZY);
      if (plyty) b2.dodaj(obly([[0, -0.05, 0.016, 0.05 * S], [0, -0.14, 0.01, 0.064 * S], [0, -0.3, 0.012, 0.05 * S], [0, -0.38, 0.012, 0.047 * S]], 12), zbroja).dodaj(kula(0.052 * S), zbroja, [0, 0.01, 0.03], [], [1, 1.1, 0.8]);
    };
    const reka = (strona) => (b2) => {
      if (kosc) b2.dodaj(obly([[0, 0.02, 0, 0.03], [0, -0.05, 0, 0.018], [0, -0.24, 0, 0.015], [0, -0.3, 0, 0.026]]), KOSC);
      else b2.dodaj(obly([[-strona * 0.03, 0.03, 0, 0.03 * S], [0, 0.012, 0, 0.056 * S], [strona * 0.006, -0.05, 0, 0.061 * S], [0, -0.18, 0.004, 0.05 * S], [0, -0.28, 0, 0.043 * S], [0, -0.32, 0, 0.034 * S]], 12), rekaw);
      if (barki) for (let i = 0; i < 3; i++) b2.dodaj(polkula((0.088 - i * 0.006) * S), barki, [strona * (0.012 + i * 0.008), 0.012 - i * 0.038, 0], [0, 0, -strona * (0.35 + i * 0.12)], [1, 0.95, 1.08]);
      if (plyty) b2.dodaj(walec(0.056 * S, 0.053 * S, 0.12), zbroja, [0, -0.17, 0]);
    };
    const przedramie = (strona) => (b2) => {
      if (kosc) b2.dodaj(obly([[0.008, 0, 0, 0.024], [0.01, -0.12, 0, 0.012], [0.004, -0.25, 0, 0.018]]), KOSC);
      else b2.dodaj(obly([[0, 0.03, 0, 0.036 * S], [0, -0.01, 0, 0.044 * S], [0, -0.09, 0.002, 0.046 * S], [0, -0.2, 0, 0.034 * S], [0, -0.24, 0, 0.03 * S]], 12), rekaw).dodaj(obly([[0, -0.1, 0.002, 0.044 * S], [0, -0.12, 0.002, 0.05 * S], [0, -0.215, 0, 0.041 * S], [0, -0.23, 0, 0.034 * S]], 12), plyty ? zbroja : w.rekawice || "#4a3426");
      // Dłoń zaciśnięta w pięść, z palcami i kciukiem.
      b2.dodaj(obly([[0, -0.225, 0, 0.024], [0, -0.26, 0.004, 0.034 * S], [0, -0.3, 0.008, 0.034 * S], [0, -0.325, 0.01, 0.018]], 9, 0.72), dlon);
      for (let i = 0; i < 4; i++) b2.dodaj(obly([[-strona * 0.012, -0.318 + i * 0.002, -0.024 + i * 0.018, 0.0105], [-strona * 0.034, -0.312, -0.022 + i * 0.018, 0.0105], [-strona * 0.036, -0.285, -0.02 + i * 0.017, 0.009]], 6), dlon);
      b2.dodaj(obly([[0, -0.255, 0.03, 0.012], [-strona * 0.018, -0.275, 0.046, 0.0115], [-strona * 0.034, -0.295, 0.036, 0.009]], 6), dlon);
    };
    const czesci = [
      ["korpus", "", [0, 0.94 + (w.wzrost || 0) * 0.008, 0], (b2, s) => {
        if (kosc) {
          b2.dodaj(obly([[0, 0, -0.02, 0.028], [0, 0.2, -0.035, 0.024], [0, 0.42, -0.045, 0.024], [0, 0.62, 0, 0.02]]), KOSC).dodaj(obly([[-0.13, 0.03, 0, 0.03], [-0.07, -0.02, 0.02, 0.035], [0, 0, -0.02, 0.04], [0.07, -0.02, 0.02, 0.035], [0.13, 0.03, 0, 0.03]]), KOSC).dodaj(kostka(0.035, 0.24, 0.018), KOSC, [0, 0.36, 0.085]).dodaj(obly([[-0.18, 0.48, 0, 0.018], [0, 0.49, 0.07, 0.014], [0.18, 0.48, 0, 0.018]]), KOSC);
          for (let i = 0; i < 6; i++) b2.dodaj(kolko((0.1 + Math.sin((i + 1) * 0.5) * 0.045) * S, 0.0095, Math.PI * 2, 12), KOSC, [0, 0.19 + i * 0.05, 0.015], [Math.PI / 2 + 0.2, 0, 0], [1, 0.75, 1]);
        } else {
          b2.dodaj(toczony(kobieta ? [[0, -0.09], [0.13, -0.08], [0.17, 0], [0.122, 0.16], [0.14, 0.3], [0.165, 0.4], [0.145, 0.49], [0.06, 0.55], [0, 0.57]] : [[0, -0.09], [0.13, -0.08], [0.158, 0], [0.148, 0.13], [0.17, 0.28], [0.192, 0.4], [0.165, 0.49], [0.068, 0.555], [0, 0.57]], 20), tunika, [], [], [S, 1, 0.68 * S]);
          if (kobieta) b2.dodaj(kula(0.1 * S), tunika, [0, 0.355, 0.04 * S], [], [1.28, 0.8, 0.82]);
          b2.dodaj(obly([[-ramie, 0.475, 0, 0.055 * S], [-0.07, 0.522, -0.012, 0.062 * S], [0.07, 0.522, -0.012, 0.062 * S], [ramie, 0.475, 0, 0.055 * S]], 10), tunika);
          b2.dodaj(obly([[0, 0.5, -0.012, 0.08 * S], [0, 0.555, 0, 0.057 * S], [0, 0.65, 0.012, 0.054 * S]], 12), skora).dodaj(kolko(0.062 * S, 0.016, Math.PI * 2, 12), w.obszycie || ciemna(tunika, 0.25), [0, 0.535, 0], [Math.PI / 2 + 0.2, 0, 0]);
          b2.dodaj(walec(0.158 * S, 0.163 * S, 0.055, 22), pas, [0, 0.055, 0], [], [1, 1, 0.72]).dodaj(kolko(0.026, 0.006, Math.PI * 2, 8), STAL, [0, 0.055, 0.12 * S]);
          b2.dodaj(kostka(0.09, 0.1, 0.05), "#5a3b26", [0.125 * S, 0, 0.075 * S], [0, 0.7, 0]).dodaj(kostka(0.094, 0.04, 0.056), "#4a3426", [0.127 * S, 0.03, 0.077 * S], [0, 0.7, 0]);
          // Fartuch: na długiej sukni sięga niżej i układa się na niej.
          if (w.brzuch) b2.dodaj(toczony(w.szata ? [[0, -0.66], [0.27, -0.65], [0.25, -0.5], [0.2, -0.2], [0.172, 0], [0.13, 0.14], [0.13, 0.24], [0, 0.26]] : [[0, -0.42], [0.2, -0.41], [0.2, -0.2], [0.168, 0.02], [0.155, 0.14], [0.17, 0.3], [0, 0.4]], 20, 0.05), w.brzuch, [0, 0, 0.03], [], [0.7 * S, 1, (w.szata ? 0.84 : 0.7) * S]);
        }
        if (zbroja) {
          b2.dodaj(toczony(kobieta ? [[0, 0.1], [0.146, 0.11], [0.14, 0.19], [0.172, 0.33], [0.176, 0.41], [0.142, 0.5], [0.07, 0.54], [0, 0.55]] : [[0, 0.1], [0.152, 0.11], [0.168, 0.2], [0.196, 0.34], [0.194, 0.42], [0.15, 0.5], [0.075, 0.54], [0, 0.55]], 22), zbroja, [], [], [S, 1, 0.76 * S]);
          if (plyty) {
            b2.dodaj(kolko(0.075 * S, 0.018, Math.PI * 2, 14), zbroja, [0, 0.54, 0], LEZY).dodaj(kula((kobieta ? 0.112 : 0.13) * S), zbroja, [0, kobieta ? 0.35 : 0.33, (kobieta ? 0.062 : 0.055) * S], [], kobieta ? [1.3, 0.8, 0.95] : [0.9, 1.1, 0.72]);
            for (let i = 0; i < 3; i++) b2.dodaj(walec((0.162 + i * 0.008) * S, (0.176 + i * 0.012) * S, 0.075, 22), zbroja, [0, 0.03 - i * 0.055, 0], [], [1, 1, 0.78]);
          } else for (let i = 0; i < 5; i++) b2.dodaj(kula(0.009, 0), STAL, [0, 0.16 + i * 0.075, 0.127 * S + Math.sin((i + 1) * 0.5) * 0.02]);
        }
        if (w.szata) b2.dodaj(toczony([[0, -0.86], [0.27, -0.855], [0.285, -0.82], [0.235, -0.5], [0.19, -0.2], [0.168, 0], [0.15, 0.08], [0, 0.1]], 36, 0.12), tunika, [], [], [S, 1, 0.84 * S]).dodaj(toczony([[0.268, -0.864], [0.29, -0.855], [0.292, -0.825], [0.284, -0.79]], 36, -0.116), w.obszycie || ciemna(tunika, 0.3), [], [], [S, 1, 0.84 * S]);
        // Kule w barkach zakrywają łączenie rękawa z tunikiem.
        if (!kosc) for (const k of [-1, 1]) b2.dodaj(kula(0.066 * S), rekaw, [k * (ramie + 0.004), 0.468, 0], [], [1, 0.95, 0.95]);
        if (w.obszycie && !zbroja && !w.brzuch) b2.dodaj(obly([[0, 0.5, 0.075 * S, 0.006], [0, 0.4, 0.134 * S, 0.007], [0, 0.25, 0.12 * S, 0.007], [0, 0.1, 0.106 * S, 0.006]], 6, 3), w.obszycie);
        if (w.symbol) b2.dodaj(kolko(0.022, 0.005), ZLOTO, [0, 0.36, 0.152 * S]) && s.dodaj(kula(0.014, 0), w.symbol, [0, 0.36, 0.154 * S]);
        if (w.druga === "kolczan" || strzela) {
          // Kołczan na plecach z rzemieniem przez pierś.
          b2.dodaj(obly([[-0.05, 0.1, -0.15 * S, 0.045], [0, 0.3, -0.165 * S, 0.055], [0.06, 0.52, -0.17 * S, 0.062]], 12), "#5a3b26").dodaj(kolko(0.06, 0.009, Math.PI * 2, 10), pas, [0.057, 0.51, -0.17 * S], [Math.PI / 2, -0.27, 0]);
          for (let i = 0; i < 7; i++) { const x = 0.062 + Math.sin(i * 2.4) * 0.032, z = -0.17 * S + Math.cos(i * 2.4) * 0.032; b2.dodaj(new THREE.CylinderGeometry(0.005, 0.005, 0.2, 5), DREWNO, [x + 0.02, 0.58, z], [0, 0, -0.27]); for (const q of [0, 1.57]) b2.dodaj(new THREE.BoxGeometry(0.028, 0.075, 0.003), i % 3 ? "#d8d0bc" : "#a03a2c", [x + 0.035, 0.635, z], [0, q, -0.27]); }
          b2.dodaj(obly([[-0.12 * S, 0.12, 0.085 * S, 0.012], [-0.03, 0.3, 0.142 * S, 0.013], [0.07 * S, 0.44, 0.12 * S, 0.013], [0.12 * S, 0.52, 0.03, 0.012]], 6, 2), "#4a3426");
        }
        // Przy łuku i kuszy noże wiszą w pochwach u pasa, bo obie ręce są zajęte.
        if (strzela && KSZTALT_BRONI[w.druga]) for (const k of [-1, 1]) b2.dodaj(obly([[k * 0.168 * S, 0.02, -0.02, 0.021], [k * 0.18 * S, -0.13, -0.045, 0.018], [k * 0.183 * S, -0.24, -0.06, 0.006]], 8, 0.6), "#5a3b26").dodaj(walec(0.013, 0.014, 0.1), DREWNO, [k * 0.163 * S, 0.085, -0.008], [-0.18, 0, k * 0.08]).dodaj(kostka(0.02, 0.014, 0.06), w.metalDrugiej || STAL, [k * 0.166 * S, 0.034, -0.015]);
        if (w.czteroreki) for (const k of [-1, 1]) b2.dodaj(obly([[k * 0.15 * S, 0.3, 0, 0.05], [k * 0.3 * S, 0.18, 0.05, 0.045], [k * 0.36 * S, 0.05, 0.22, 0.035]]), rekaw).dodaj(kula(0.045), skora, [k * 0.37 * S, 0.03, 0.26]);
      }],
      ["glowa", "korpus", [0, 0.605 + G * 0.82, 0.02], (b2, s) => {
        b2.dodaj(rzezbaGlowy(G, kobieta && !kosc ? rysyKobiety : null), skora);
        if (kosc) {
          for (const k of [-1, 1]) b2.dodaj(kula(G * 0.2, 0), "#17111d", [k * G * 0.29, G * 0.1, G * 0.72], [], [1.1, 1, 0.6]);
          b2.dodaj(stozek(G * 0.1, G * 0.2), "#17111d", [0, -G * 0.18, G * 0.98]);
          for (let i = -3; i <= 3; i++) b2.dodaj(kostka(G * 0.075, G * 0.2, G * 0.06), "#fff8e4", [i * G * 0.085, -G * 0.5, G * 0.86 - Math.abs(i) * G * 0.035]);
        } else {
          for (const k of [-1, 1]) {
            if (!w.uszy) b2.dodaj(kula(G * 0.17, 0), skora, [k * G * 0.8, -G * 0.02, -G * 0.05], [0, k * 0.4, 0], [0.4, 1.3, 0.85]);
            if (!w.oczy) b2.dodaj(kula(G * 0.105, 0), "#ece6dc", [k * G * 0.275, G * 0.125, G * 0.795], [], [1.25, 0.72, 0.6]).dodaj(kula(G * 0.058, 0), "#33231a", [k * G * 0.27, G * 0.125, G * 0.85], [], [1, 1.05, 0.5]);
            b2.dodaj(obly([[k * G * 0.12, G * 0.27, G * 0.9, G * 0.028], [k * G * 0.27, G * (kobieta ? 0.35 : 0.33), G * 0.87, G * (kobieta ? 0.024 : 0.036)], [k * G * 0.45, G * 0.26, G * 0.74, G * 0.015]], 6), ciemna(w.wlosy || w.broda || "#3a2a20", 0.35));
          }
          b2.dodaj(obly([[-G * 0.2, -G * 0.475, G * 0.8, G * 0.015], [0, -G * 0.465, G * 0.885, G * (kobieta ? 0.05 : 0.035)], [G * 0.2, -G * 0.475, G * 0.8, G * 0.015]], 6), barwa(skora, kobieta ? "#b02a3a" : "#8a3a34", kobieta ? 0.62 : 0.42).getStyle());
          if (kobieta && !w.oczy) for (const k of [-1, 1]) b2.dodaj(obly([[k * G * 0.14, G * 0.17, G * 0.87, G * 0.012], [k * G * 0.28, G * 0.215, G * 0.86, G * 0.026], [k * G * 0.45, G * 0.17, G * 0.75, G * 0.008]], 6), "#221820");
        }
        if (w.oczy) for (const k of [-1, 1]) s.dodaj(kula(G * 0.09, 0), w.oczy, [k * G * 0.28, G * 0.11, G * 0.84], [], [1.2, 0.8, 0.6]);
        if (w.wlosy && !w.lysy && !["helm", "rogaty", "kaptur"].includes(w.glowa)) {
          // Włosy to druga skorupa głowy, uniesiona tam, gdzie rosną, i pokryta pasmami.
          b2.dodaj(rzezbaGlowy(G, (x, y, z) => { const linia = pasmo(-0.12, 0.16, y - (z > 0 ? z * 0.72 : z * (kobieta ? 0.95 : 0.62)) + Math.sin(x * 14) * 0.03 + (Math.abs(x) > 0.75 && z < 0.35 ? 0.2 : 0)), kosmyki = Math.sin(Math.atan2(x, z) * 17 + y * 6) * 0.022 + Math.sin(Math.atan2(x, z) * 31 - y * 9) * 0.012; return 0.86 + linia * (0.27 + kosmyki + 0.05 * pasmo(0.2, 1, y)); }, 30), w.wlosy);
          if (w.fryzura) (w.glowa ? pasemka : grzywka)(b2, G, w.wlosy); // grzywka przebijałaby kapelusz
          else if (w.zaczesane) { for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.19; b2.dodaj(obly([[Math.sin(a) * G * 0.72, G * (0.86 - Math.abs(a) * 0.32), G * 0.62, G * 0.03], [Math.sin(a) * G * 0.86, G * (1.2 - Math.abs(a) * 0.42), 0, G * 0.12], [Math.sin(a) * G * 0.84, G * 0.45, -G * 1.02, G * 0.13], [Math.sin(a) * G * 0.62, -G * 0.5, -G * 1.02, G * 0.1], [Math.sin(a) * G * 0.5, -G * (1.05 + (i % 2) * 0.12), -G * 0.86, G * 0.01]], 7), w.wlosy); } }
          else for (let i = 0; i < 6; i++) { const a = -0.75 + i * 0.3; b2.dodaj(obly([[Math.sin(a) * G * 0.35, G * 1.06, G * 0.3, G * 0.12], [Math.sin(a) * G * 0.62, G * 0.88, G * 0.72, G * 0.1], [Math.sin(a) * G * 0.78, G * (0.52 + (i % 2) * 0.1), G * 0.86 - Math.abs(a) * G * 0.25, G * 0.015]], 6), w.wlosy); }
          if (kobieta) FRYZURY[w.fryzura || "rozpuszczone"](b2, G, w.wlosy);
        } else if (w.fryzura && w.wlosy && !w.lysy && w.glowa === "kaptur") pasemka(b2, G, w.wlosy);
        else if (w.fryzura && w.wlosy && !w.lysy) {
          FRYZURY[{ kok: "warkocz", koki: "warkocze", kucyk: "rozpuszczone" }[w.fryzura] || w.fryzura](b2, G, w.wlosy); // spod hełmu wystają włosy, które się pod nim mieszczą
        }
        if (w.broda) {
          b2.dodaj(rzezbaGlowy(G, (x, y, z, r) => { const zarost = pasmo(-0.2, -0.42, y - Math.abs(x) * 0.42) * pasmo(-0.1, 0.25, z) * (1 - pasmo(0.12, 0.05, Math.abs(y + 0.47)) * pasmo(0.26, 0.12, Math.abs(x)) * 0.9); return r - 0.12 + zarost * (0.22 + Math.sin(x * 40 + y * 9) * 0.018); }, 28), w.broda);
          b2.dodaj(obly([[-G * 0.3, -G * 0.42, G * 0.78, G * 0.03], [0, -G * 0.33, G * 0.96, G * 0.065], [G * 0.3, -G * 0.42, G * 0.78, G * 0.03]], 7), w.broda);
          for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.32, dl = w.dlugaBroda ? 3.1 - Math.abs(i - 2) * 0.35 : 1.35 - Math.abs(i - 2) * 0.1; b2.dodaj(obly([[Math.sin(a) * G * 0.5, -G * 0.75, G * 0.55, G * 0.2], [Math.sin(a) * G * 0.5, -G * (0.75 + (dl - 0.75) * 0.5), G * 0.72, G * 0.19], [Math.sin(a) * G * 0.2, -G * dl, G * 0.72, 0.003]], 7), w.broda); }
        }
        if (w.uszy) for (const k of [-1, 1]) b2.dodaj(obly([[k * G * 0.7, 0, 0, G * 0.2], [k * G * 1.2, G * 0.18, -G * 0.1, G * 0.19], [k * G * 1.9, G * 0.42, -G * 0.3, 0.002]], 8, 0.4), skora);
        if (w.nos) b2.dodaj(obly([[0, G * 0.1, G * 0.85, G * 0.1], [0, -G * 0.08, G * 1.15, G * 0.15], [0, -G * 0.28, G * 1.3, G * 0.05]], 8), skora);
        if (w.kly) for (const k of [-1, 1]) b2.dodaj(obly([[k * G * 0.24, -G * 0.52, G * 0.78, G * 0.07], [k * G * 0.28, -G * 0.38, G * 0.92, G * 0.055], [k * G * 0.27, -G * 0.16, G * 0.93, 0.001]], 6), KOSC);
        if (w.kielki) for (const k of [-1, 1]) b2.dodaj(obly([[k * G * 0.12, -G * 0.46, G * 0.9, G * 0.034], [k * G * 0.12, -G * 0.56, G * 0.91, G * 0.022], [k * G * 0.115, -G * 0.66, G * 0.9, 0.0005]], 6), "#fffaf0");
        if (w.chusta) b2.dodaj(toczony([[G * 0.9, -0.05], [G * 1.02, -0.03], [G * 0.98, 0], [G * 0.86, 0.022], [G * 0.6, 0.03]], 20, 0.07), w.chusta, [0, -G * 1.02, -0.005], [0.12, 0, 0], [1, 1.2, 0.86]);
        if (w.glowa) KSZTALT_GLOWY[w.glowa]?.(b2, s, w.czapka || (lukowa ? STAL : metal), magia, G);
      }],
      // Dół tuniki to osobna część: rozszerza się z krokiem, więc nogi jej nie przebijają.
      ...(w.szata || kosc ? [] : [["spodnica", "korpus", [0, 0.05, 0], (b2) => b2.dodaj(toczony([[0.17, -0.315], [0.215, -0.31], [0.21, -0.25], [0.18, -0.1], [0.16, 0], [0, 0.02]], 30, 0.1), plyty ? ciemna(tunika, 0.15) : tunika, [], [], [S, 1, 0.76 * S])]]),
      ["nogaL", "", [0.088 * S, 0.93, 0], noga], ["nogaP", "", [-0.088 * S, 0.93, 0], noga], ["lydkaL", "nogaL", [0, -0.43, 0], lydka], ["lydkaP", "nogaP", [0, -0.43, 0], lydka],
      ["rekaL", "korpus", [ramie + 0.018 * S, 0.466, 0], reka(1)], ["rekaP", "korpus", [-ramie - 0.018 * S, 0.466, 0], reka(-1)],
      ["przedramieL", "rekaL", [0, -0.29, 0], przedramie(1)], ["przedramieP", "rekaP", [0, -0.29, 0], przedramie(-1)],
    ];
    const chwyt = [0, -0.285, 0.008];
    if (w.bron) czesci.push([lukowa ? "luk" : "bron", lukowa ? "przedramieL" : "przedramieP", chwyt, (b2, s) => KSZTALT_BRONI[w.bron](b2, s, w.metal || (lukowa ? "#7a4a28" : STAL), magia)]);
    const dwieSztuki = strzela ? null : DWIE_DLONIE.includes(w.bron) ? w.bron : KSZTALT_BRONI[w.druga] ? w.druga : null;
    if (dwieSztuki) czesci.push(["druga", "przedramieL", chwyt, (b2, s) => KSZTALT_BRONI[dwieSztuki](b2, s, w.metalDrugiej || w.metal || STAL, magia)]);
    else if (w.druga && !lukowa && !NA_PLECACH[w.druga] && KSZTALT_DRUGIEJ[w.druga]) czesci.push(["druga", "przedramieL", [0, -0.22, 0.03], (b2, s) => KSZTALT_DRUGIEJ[w.druga](b2, s, w.metalDrugiej || metal, magia)]);
    if (w.plaszcz) czesci.push(["plaszcz", "korpus", [0, 0.5, -0.1 * S], (b2) => { b2.dodaj(obly([[-0.17 * S, -0.03, 0.03, 0.03], [-0.08, 0.035, 0, 0.034], [0.08, 0.035, 0, 0.034], [0.17 * S, -0.03, 0.03, 0.03]], 8), w.plaszcz); tkanina(b2, 0.2 * S, 0.36 * S, 1.26, w.plaszcz, w.podszewka); }]);
    if (w.kolnierz) czesci.push(["kolnierz", "korpus", [0, 0, 0], (b2) => kolnierz(b2, S, w.plaszcz || "#17121a", w.podszewka || "#a81428")], ...[["zarL", 1], ["zarP", -1]].map(([nazwa, k]) => [nazwa, "glowa", [k * G * 0.28, G * 0.11, G * 0.85], (b2, s) => s.dodaj(kula(G * 0.1, 1), w.oczy, [], [], [1.25, 0.8, 0.5])]));
    if (w.skrzydla) czesci.push(...skrzydla(w.skrzydla, 0.9, [0, 0.42, -0.12]));
    return czesci;
  },
  czworonog(w) {
    const wilk = w.wilk, c1 = w.kolor, c2 = w.brzuch, y = wilk ? 0.64 : 0.3, d = wilk ? 1 : 0.42;
    const przod = (b2) => b2.dodaj(obly([[0, 0.08 * d, -0.01, 0.075], [0, -0.1 * d, -0.015, 0.06], [0, -0.28 * d, 0, 0.034], [0, -0.42 * d, 0.012, 0.027], [0, -0.57 * d, 0, 0.024], [0, -0.61 * d, 0.03, 0.034], [0, -0.63 * d, 0.075, 0.016]], 9), c1).dodaj(kula(0.036), c2, [0, -0.615 * d, 0.045], [], [0.95, 0.5, 1.3]);
    const tyl = (b2) => b2.dodaj(obly([[0, 0.08 * d, 0.02, 0.09], [0, -0.1 * d, 0.05, 0.085], [0, -0.26 * d, 0.06, 0.042], [0, -0.38 * d, -0.05, 0.028], [0, -0.55 * d, -0.005, 0.024], [0, -0.61 * d, 0.035, 0.034], [0, -0.63 * d, 0.08, 0.016]], 9), c1).dodaj(kula(0.036), c2, [0, -0.615 * d, 0.05], [], [0.95, 0.5, 1.3]);
    return [
      ["korpus", "", [0, y, 0], (b2, s) => {
        b2.dodaj(obly([[0, 0.05, -0.48, 0.03], [0, 0.06, -0.42, 0.12], [0, 0.05, -0.22, wilk ? 0.15 : 0.19], [0, 0.04, 0.02, wilk ? 0.155 : 0.2], [0, 0.03, 0.24, 0.185], [0, 0.07, 0.4, 0.15], [0, 0.12, 0.48, 0.06]], 16, 0.82), c1).dodaj(obly([[0, -0.03, -0.3, 0.07], [0, -0.055, 0, 0.11], [0, -0.06, 0.26, 0.135], [0, 0, 0.42, 0.08]], 12, 0.8), c2);
        // Grzbiet z dłuższą sierścią.
        if (wilk) for (let i = 0; i < 12; i++) b2.dodaj(obly([[Math.sin(i * 2) * 0.03, 0.17, 0.42 - i * 0.065, 0.035], [Math.sin(i * 2) * 0.035, 0.225, 0.36 - i * 0.065, 0.024], [Math.sin(i * 2) * 0.03, 0.23, 0.29 - i * 0.065, 0.002]], 6), barwa(c1, "#17111d", 0.2).getStyle());
        if (w.plomien) for (let i = 0; i < 7; i++) s.dodaj(obly([[0, 0.17, 0.4 - i * 0.12, 0.05], [0, 0.32, 0.34 - i * 0.12, 0.045], [0, 0.46 + (i % 2) * 0.08, 0.24 - i * 0.12, 0.002]], 6), i % 2 ? "#ffd257" : "#ff7a2c");
      }],
      ["glowa", "korpus", [0, 0.16, 0.42], (b2, s) => {
        const p = wilk ? 1 : 0.9;
        b2.dodaj(obly([[0, -0.1, -0.12, 0.13], [0, 0, -0.02, 0.125], [0, 0.09, 0.09, 0.1], [0, 0.1, 0.15, 0.06]], 14, 0.9), c1);
        b2.dodaj(obly([[0, 0.12, 0.03, 0.05], [0, 0.12, 0.09, 0.098], [0, 0.11, 0.17, 0.092], [0, 0.075, 0.25, 0.056], [0, 0.06, 0.34, 0.042], [0, 0.055, 0.385, 0.03], [0, 0.052, 0.4, 0.008]].map(([x, h, z, r]) => [x, h, z * p, r]), 14, 0.95), w.pysk || c1).dodaj(obly([[0, 0.05, 0.16, 0.05], [0, 0.028, 0.25, 0.034], [0, 0.026, 0.355, 0.018], [0, 0.03, 0.37, 0.004]], 10), c2).dodaj(kula(0.02), "#17111d", [0, 0.075, 0.395 * p], [], [1.1, 0.8, 0.8]);
        for (const k of [-1, 1]) {
          if (wilk) b2.dodaj(obly([[k * 0.06, 0.17, 0.08, 0.045], [k * 0.075, 0.245, 0.07, 0.03], [k * 0.08, 0.31, 0.06, 0.002]], 8, 0.8), c1).dodaj(obly([[k * 0.06, 0.18, 0.1, 0.028], [k * 0.074, 0.24, 0.088, 0.018], [k * 0.079, 0.29, 0.073, 0.001]], 6), barwa(c2, "#8a5a50", 0.4).getStyle());
          else b2.dodaj(kula(0.06), barwa(c1, "#c88a80", 0.35).getStyle(), [k * 0.085, 0.2, 0.06], [0, k * 0.5, 0], [1, 1.1, 0.25]);
          s.dodaj(kula(0.016, 0), w.oczy, [k * 0.052, 0.138, 0.215 * p]);
          b2.dodaj(obly([[k * 0.022, 0.03, 0.34, 0.007], [k * 0.023, 0.008, 0.345, 0.001]], 5), "#fff8e4");
        }
      }],
      ["ogon", "korpus", [0, 0.1, -0.46], (b2, s) => (w.plomien ? s : b2).dodaj(wilk ? obly([[0, 0, 0.03, 0.035], [0, -0.05, -0.12, 0.055], [0, -0.17, -0.28, 0.068], [0, -0.3, -0.4, 0.045], [0, -0.37, -0.45, 0.003]]) : obly([[0, -0.05, 0.03, 0.03], [0, -0.12, -0.16, 0.02], [0, -0.17, -0.38, 0.014], [0.05, -0.18, -0.62, 0.004]], 7), w.ogon)],
      ["nogaL", "", [0.1, y, 0.28], przod], ["nogaP", "", [-0.1, y, 0.28], przod], ["nogaTP", "", [-0.105, y, -0.34], tyl], ["nogaTL", "", [0.105, y, -0.34], tyl],
    ];
  },
  pajak(w) {
    const g = (w.gruby || 7) / 7;
    const nogi = (parzyste) => (b2) => { for (let i = 0; i < 8; i++) if (i % 2 === parzyste) { const k = i < 4 ? 1 : -1, z = 0.27 - (i % 4) * 0.18; b2.dodaj(obly([[k * 0.12, 0.06, z * 0.8, 0.032], [k * 0.4, 0.34, z * 1.5, 0.036], [k * 0.66, 0.34, z * 2, 0.026], [k * 0.82, -0.02, z * 2.5, 0.02], [k * 0.92, -0.35, z * 2.8, 0.006]], 7), w.nogi); } };
    return [
      ["korpus", "", [0, 0.42, 0], (b2, s) => { b2.dodaj(kula(0.42 * g, 2), w.kolor, [0, 0.12, -0.5 * g], [], [1, 0.85, 1.15]).dodaj(kula(0.25), w.kolor, [0, 0, 0.1]); if (w.znak) s.dodaj(kula(0.12, 0), w.znak, [0, 0.12 + 0.34 * g, -0.5 * g]); if (w.kobieta) b2.dodaj(walec(0.16, 0.12, 0.5), "#c9b3f5", [0, 0.35, 0.1]).dodaj(kula(0.19), "#d8c8f5", [0, 0.75, 0.12]).dodaj(polkula(0.21), "#2a1f4a", [0, 0.79, 0.08]); }],
      ["glowa", "korpus", [0, 0.03, 0.34], (b2, s) => { b2.dodaj(kula(0.2), w.kolor); for (const k of [-1, 1]) { b2.dodaj(stozek(0.05, 0.22, 4), "#f0e6c8", [k * 0.08, -0.14, 0.14], [Math.PI, 0, 0]); for (const y of [0.03, 0.12]) s.dodaj(kula(0.04, 0), w.oczy, [k * (0.05 + y * 0.4), y, 0.17]); } if (w.korona) KSZTALT_GLOWY.korona(b2, s, ZLOTO, w.oczy, 0.2); }],
      ["nogaL", "", [0, 0.36, 0], nogi(0)], ["nogaP", "", [0, 0.36, 0], nogi(1)],
    ];
  },
  skorpion(w) {
    return [...BUDOWY.pajak({ ...w, nogi: w.kolor2, gruby: 7 }),
      ["ogon", "korpus", [0, 0.2, -0.8], (b2, s) => { let y = 0, z = 0; for (let i = 0; i < 6; i++) { const k = i * 0.42; y += Math.cos(k * 0.9 - 0.4) * 0.24; z += -0.2 + i * 0.09; b2.dodaj(kula(0.17 - i * 0.012), i % 2 ? w.kolor2 : w.kolor, [0, y, z]); } s.dodaj(stozek(0.1, 0.4, 5), w.zadlo, [0, y, z + 0.28], [Math.PI / 2 + 0.4, 0, 0]); }],
      ...[1, -1].map((k) => [k > 0 ? "rekaL" : "rekaP", "korpus", [k * 0.25, 0, 0.35], (b2) => { b2.dodaj(walec(0.06, 0.06, 0.5, 5), w.kolor2, [k * 0.18, 0, 0.2], [1.2, 0, -k * 0.6]).dodaj(kula(0.17), w.kolor, [k * 0.34, 0, 0.5], [], [0.9, 0.7, 1.2]); for (const d of [-1, 1]) b2.dodaj(stozek(0.07, 0.36, 4), w.kolor, [k * 0.34 + d * 0.09, 0, 0.78], [Math.PI / 2, 0, d * 0.2]); }]),
    ];
  },
  nietoperz(w) {
    const c1 = w.kolor || "#5a4a6e", c2 = w.kolor2 || "#3d3150";
    const skrzydlo = (k) => (b2, s) => { blona(b2, k, 0.62, w.skrzydla || c2, c1); if (w.plamy) b2.dodaj(kula(0.1, 0), w.plamy, [k * 0.55, 0.05, -0.14], [], [1, 0.4, 1]); };
    return [
      ["korpus", "", [0, 1.35, 0], (b2) => b2.dodaj(kula(0.24), c1, [], [], [0.9, 1.1, 0.9]).dodaj(kula(0.16), c2, [0, -0.08, 0.12])],
      ["glowa", "korpus", [0, 0.24, 0.12], (b2, s) => { b2.dodaj(kula(0.18), c1); for (const k of [-1, 1]) { b2.dodaj(stozek(0.08, 0.26, 4), c1, [k * 0.12, 0.2, 0]).dodaj(stozek(0.025, 0.09, 4), "#ffffff", [k * 0.05, -0.12, 0.15], [Math.PI, 0, 0]); s.dodaj(kula(0.045, 0), w.oczy || "#ff3d30", [k * 0.08, 0.03, 0.16]); } if (w.glowa) KSZTALT_GLOWY[w.glowa](b2, s, ZLOTO, w.oczy, 0.18); }],
      ["skrzydloL", "korpus", [0.16, 0.08, 0], skrzydlo(1)], ["skrzydloP", "korpus", [-0.16, 0.08, 0], skrzydlo(-1)],
    ];
  },
  duch(w) {
    const magia = w.oczy;
    const reka = (k) => (b2) => b2.dodaj(obly([[0, 0.05, 0, 0.05], [k * 0.02, -0.15, 0.02, 0.07], [k * 0.05, -0.38, 0.08, 0.1], [k * 0.06, -0.5, 0.1, 0.12]]), w.kolor).dodaj(obly([[k * 0.05, -0.45, 0.1, 0.035], [k * 0.06, -0.58, 0.13, 0.04], [k * 0.05, -0.68, 0.17, 0.012]], 7), w.twarz);
    return [
      ["korpus", "", [0, 0.95, 0], (b2) => { b2.dodaj(toczony([[0.2, -0.75], [0.3, -0.6], [0.3, -0.3], [0.22, 0], [0.2, 0.25], [0.24, 0.42], [0.14, 0.56], [0, 0.62]], 32, 0.2), w.kolor, [], [], [1, 1, 0.75]); for (let i = 0; i < 9; i++) b2.dodaj(obly([[Math.sin(i * 0.7) * 0.22, -0.55, Math.cos(i * 0.7) * 0.17, 0.09], [Math.sin(i * 0.7) * 0.24, -0.75, Math.cos(i * 0.7) * 0.18, 0.05], [Math.sin(i * 0.7) * 0.2, -0.92 + (i % 3) * 0.06, Math.cos(i * 0.7) * 0.14 - 0.06, 0.005]], 6), w.kolor); if (w.obszycie) b2.dodaj(walec(0.27, 0.3, 0.08, 8), w.obszycie, [0, 0.3, 0], [], [1, 1, 0.82]); }],
      ["glowa", "korpus", [0, 0.68, 0.02], (b2, s) => { b2.dodaj(kapturGlowy(0.2), w.kolor, [0, 0, 0]).dodaj(rzezbaGlowy(0.16), w.twarz, [0, -0.01, 0.03]); for (const k of [-1, 1]) (w.oczy < "#5" ? b2 : s).dodaj(kula(0.05, 0), w.oczy, [k * 0.05, 0.01, 0.17], [], [0.6, 0.6, 0.5]); if (w.glowa) KSZTALT_GLOWY[w.glowa](b2, s, w.czapka || ZLOTO, magia, 0.25); }],
      ["rekaL", "korpus", [0.29, 0.42, 0], reka(1)], ["rekaP", "korpus", [-0.29, 0.42, 0], reka(-1)],
      ...(w.bron ? [["bron", "rekaP", [-0.06, -0.52, 0.1], (b2, s) => KSZTALT_BRONI[w.bron](b2, s, STAL, magia)]] : []),
      ...(w.druga ? [["druga", "rekaL", [0.06, -0.5, 0.1], (b2, s) => KSZTALT_DRUGIEJ[w.druga](b2, s, STAL, magia)]] : []),
    ];
  },
  golem(w) {
    const c1 = w.kolor, c2 = w.kolor2;
    const kamien = (a, h, g, z) => glaz(0.56, z, 3).scale(a, h, g);
    const reka = (k) => (b2, s) => { b2.dodaj(kamien(0.36, 0.52, 0.36, 2 + k), c2, [k * 0.06, -0.14, 0]).dodaj(kamien(0.44, 0.58, 0.46, 5 + k), c1, [k * 0.08, -0.58, 0.04]); for (let i = 0; i < 3; i++) b2.dodaj(kamien(0.14, 0.2, 0.16, i), c1, [k * 0.08 + (i - 1) * 0.12, -0.86, 0.1]); if (w.ogien) s.dodaj(kamien(0.36, 0.12, 0.38, 3), w.blask, [k * 0.08, -0.36, 0.04]); };
    const noga = (b2) => b2.dodaj(kamien(0.38, 0.6, 0.42, 7), c2, [0, -0.22, 0]).dodaj(kamien(0.42, 0.24, 0.54, 9), c1, [0, -0.47, 0.04]);
    return [
      ["korpus", "", [0, 0.58, 0], (b2, s) => {
        b2.dodaj(glaz(0.54, 3, 4), c1, [0, 0.55, 0], [0.3, 0.4, 0], [1.12, 0.95, 0.88]).dodaj(kamien(0.7, 0.42, 0.52, 4), c2, [0, 0.1, 0]).dodaj(kamien(0.4, 0.36, 0.4, 6), c2, [0.42, 0.85, 0]).dodaj(kamien(0.4, 0.36, 0.4, 8), c2, [-0.42, 0.85, 0]);
        s.dodaj(new THREE.OctahedronGeometry(0.15), w.blask, [0, 0.58, 0.47]);
        if (w.mech) for (const [x, z] of [[0.3, 0.1], [-0.25, -0.15], [0.05, -0.3]]) b2.dodaj(kula(0.17, 0), "#6f9a4a", [x, 1, z], [], [1.2, 0.45, 1]);
        if (w.koral) for (const [x, z, k] of [[0.35, 0, -0.5], [-0.35, 0, 0.5], [0.15, -0.3, -0.2], [-0.2, -0.25, 0.3]]) b2.dodaj(stozek(0.09, 0.6, 5), w.koral, [x, 1.15, z], [0, 0, k]);
        if (w.ogien) for (let i = 0; i < 5; i++) s.dodaj(stozek(0.13, 0.5 + (i % 2) * 0.2, 4), i % 2 ? "#ffd257" : "#ff7a2c", [-0.36 + i * 0.18, 1.12, -0.12]);
      }],
      ["glowa", "korpus", [0, 1.1, 0.18], (b2, s) => { b2.dodaj(kamien(0.44, 0.42, 0.42, 11), c1, [0, 0.06, 0]).dodaj(kamien(0.46, 0.16, 0.3, 12), c2, [0, 0.17, 0.08]); for (const k of [-1, 1]) s.dodaj(kostka(0.09, 0.06, 0.05), w.blask, [k * 0.1, 0.07, 0.19]); }],
      ["rekaL", "korpus", [0.66, 0.78, 0], reka(1)], ["rekaP", "korpus", [-0.66, 0.78, 0], reka(-1)],
      ["nogaL", "", [0.24, 0.58, 0], noga], ["nogaP", "", [-0.24, 0.58, 0], noga],
      ...(w.bron ? [["bron", "rekaP", [-0.08, -0.7, 0.1], (b2, s) => KSZTALT_BRONI[w.bron](b2, s, w.metal || STAL, w.blask)]] : []),
    ];
  },
  smok(w) {
    const c1 = w.kolor, c2 = w.kolor2, sz = w.skrzydla || 1, ciemny = barwa(c1, "#17111d", 0.35).getStyle();
    const noga = (tylna) => (b2) => {
      const q = tylna ? 1.25 : 1;
      b2.dodaj(obly([[0, 0.12, 0, 0.12 * q], [0, -0.05, 0.04 * q, 0.17 * q], [0, -0.22, 0.07 * q, 0.1], [0, -0.38, -0.05, 0.065], [0, -0.52, 0.0, 0.06], [0, -0.56, 0.05, 0.03]], 12), c1);
      for (const x of [-0.07, 0, 0.07]) b2.dodaj(obly([[x * 0.4, -0.54, 0, 0.045], [x, -0.535, 0.12, 0.036], [x * 1.2, -0.56, 0.2, 0.022]], 7), c1).dodaj(obly([[x * 1.2, -0.55, 0.19, 0.022], [x * 1.25, -0.555, 0.25, 0.015], [x * 1.25, -0.59, 0.3, 0.001]], 6), w.kolce);
    };
    return [
      ["korpus", "", [0, 0.82, 0], (b2, s) => {
        b2.dodaj(obly([[0, 0.02, -0.78, 0.12], [0, 0.06, -0.55, 0.28], [0, 0.1, -0.15, 0.4], [0, 0.12, 0.25, 0.42], [0, 0.22, 0.55, 0.28], [0, 0.34, 0.68, 0.16]], 18, 0.88), c1);
        for (let i = 0; i < 9; i++) b2.dodaj(kula(0.2), w.brzuch, [0, -0.17 + Math.max(0, i - 6) * 0.09 + Math.max(0, 3 - i) * 0.05, -0.45 + i * 0.125], [-0.35, 0, 0], [1.15 - Math.abs(i - 5) * 0.09, 0.62, 0.42]);
        for (let i = 0; i < 9; i++) { const z = 0.55 - i * 0.15, h = 0.5 - Math.abs(i - 3) * 0.028; b2.dodaj(obly([[0, h - 0.04, z, 0.05], [0, h + 0.08, z - 0.04, 0.032], [0, h + 0.18 - Math.abs(i - 3) * 0.012, z - 0.12, 0.002]], 7, 0.5), w.kolce); }
        if (w.runy) for (const [x, z] of [[0.36, 0.2], [-0.36, 0.2], [0.35, -0.15], [-0.35, -0.15]]) s.dodaj(kula(0.045, 0), w.runy, [x, 0.22, z], [], [0.4, 1.6, 0.8]);
      }],
      ["glowa", "korpus", [0, 0.36, 0.58], (b2, s) => {
        b2.dodaj(obly([[0, -0.08, -0.12, 0.23], [0, 0.08, 0.1, 0.2], [0, 0.32, 0.22, 0.155], [0, 0.56, 0.24, 0.13], [0, 0.72, 0.36, 0.12]], 14), c1);
        for (let i = 0; i < 6; i++) b2.dodaj(kula(0.1), w.brzuch, [0, -0.02 + i * 0.12, 0.24 + Math.sin(i * 0.7) * 0.09], [0.9 - i * 0.12, 0, 0], [1.1 - i * 0.07, 0.5, 0.75]);
        // Czaszka z pyskiem, łukami brwiowymi i nozdrzami.
        b2.dodaj(obly([[0, 0.76, 0.22, 0.07], [0, 0.78, 0.36, 0.155], [0, 0.77, 0.5, 0.15], [0, 0.725, 0.66, 0.1], [0, 0.71, 0.82, 0.085], [0, 0.69, 0.92, 0.055], [0, 0.68, 0.945, 0.01]], 14, 1.12), c1).dodaj(obly([[0, 0.66, 0.38, 0.09], [0, 0.6, 0.56, 0.075], [0, 0.575, 0.74, 0.06], [0, 0.585, 0.88, 0.035], [0, 0.6, 0.9, 0.005]], 12, 1.15), w.brzuch);
        for (const k of [-1, 1]) {
          b2.dodaj(obly([[k * 0.06, 0.86, 0.68, 0.03], [k * 0.13, 0.9, 0.53, 0.045], [k * 0.15, 0.88, 0.38, 0.02]], 8), ciemny).dodaj(kula(0.02, 0), "#17111d", [k * 0.045, 0.745, 0.91]);
          s.dodaj(kula(0.036, 0), w.oczy, [k * 0.128, 0.825, 0.565], [], [0.6, 0.8, 1.2]);
          for (let i = 0; i < 5; i++) b2.dodaj(obly([[k * (0.095 - i * 0.008), 0.65, 0.6 + i * 0.065, 0.014], [k * (0.097 - i * 0.008), 0.6 - (i % 2) * 0.015, 0.61 + i * 0.065, 0.001]], 5), "#fff8e4");
          for (let i = 0; i < (w.rogi || 2) / 2; i++) b2.dodaj(obly([[k * (0.09 + i * 0.05), 0.87 - i * 0.07, 0.34, 0.05 - i * 0.008], [k * (0.15 + i * 0.07), 0.98 - i * 0.07, 0.2, 0.042 - i * 0.008], [k * (0.19 + i * 0.09), 1.06 - i * 0.1, 0.02, 0.026], [k * (0.17 + i * 0.09), 1.16 - i * 0.12, -0.14, 0.002]], 8), w.kolce);
        }
      }],
      ["ogon", "korpus", [0, 0.02, -0.7], (b2) => {
        b2.dodaj(obly([[0, 0, 0.1, 0.17], [0, -0.05, -0.2, 0.15], [0, -0.2, -0.55, 0.11], [0, -0.38, -0.95, 0.075], [0.06, -0.48, -1.35, 0.045], [0.14, -0.47, -1.7, 0.02]], 12), c1).dodaj(plyta([[0, 0.18], [0.12, 0], [0, -0.16], [-0.12, 0]], 0.03), w.kolce, [0.15, -0.46, -1.76], [Math.PI / 2, 0, 0.2]);
        for (let i = 0; i < 6; i++) b2.dodaj(obly([[0, 0.1 - i * 0.082, -0.1 - i * 0.2, 0.034 - i * 0.003], [0, 0.22 - i * 0.092, -0.2 - i * 0.2, 0.001]], 6, 0.5), w.kolce);
      }],
      ["nogaL", "", [0.27, 0.6, 0.35], noga(false)], ["nogaP", "", [-0.27, 0.6, 0.35], noga(false)], ["nogaTP", "", [-0.29, 0.6, -0.4], noga(true)], ["nogaTL", "", [0.29, 0.6, -0.4], noga(true)],
      ["skrzydloL", "korpus", [0.24, 0.42, 0.1], (b2) => blona(b2, 1, 1.15 * sz, c2, c1)], ["skrzydloP", "korpus", [-0.24, 0.42, 0.1], (b2) => blona(b2, -1, 1.15 * sz, c2, c1)],
    ];
  },
  zywaKsiega(w) {
    const okladka = (k) => (b2) => b2.dodaj(kostka(0.56, 0.05, 0.75), w.kolor, [k * 0.28, 0, 0]).dodaj(kostka(0.5, 0.1, 0.68), "#f1ecdf", [k * 0.25, 0.07, 0]);
    return [
      ["korpus", "", [0, 1.15, 0], (b2, s) => { b2.dodaj(walec(0.07, 0.07, 0.78, 6), "#5a1a24", [], LEZY); for (const k of [-1, 1]) { s.dodaj(kula(0.07, 0), w.oczy, [k * 0.17, 0.2, 0.3]); for (let i = 0; i < 4; i++) b2.dodaj(stozek(0.04, 0.14, 4), "#ffffff", [k * (0.08 + i * 0.12), 0.04, 0.4], LEZY); } }],
      ["skrzydloL", "korpus", [0.03, 0, 0], okladka(1)], ["skrzydloP", "korpus", [-0.03, 0, 0], okladka(-1)],
    ];
  },
  wielkieOko(w) {
    const r = (w.r || 9) / 14;
    return [
      ["korpus", "", [0, 1.1 + r * 0.4, 0], (b2) => { b2.dodaj(kula(r, 2), w.kolor); for (let i = 0; i < 5; i++) b2.dodaj(stozek(0.08, 0.7, 5), w.kolor, [Math.sin(i * 1.26) * r * 0.5, -r - 0.2, Math.cos(i * 1.26) * r * 0.5 - 0.1], [Math.PI, 0, 0]); }],
      ["glowa", "korpus", [0, 0, 0], (b2, s) => { b2.dodaj(kula(r * 0.78, 2), "#f4f0ff", [0, 0, r * 0.38]).dodaj(kula(r * 0.24), "#0f0c18", [0, 0, r * 1.08], [], [0.7, 1.3, 0.5]); s.dodaj(kula(r * 0.4, 2), w.oczy, [0, 0, r * 0.82], [], [1, 1, 0.7]); if (w.szypulki) for (let i = 0; i < 6; i++) { const x = Math.sin((i - 2.5) * 0.45); b2.dodaj(walec(0.04, 0.06, 0.55, 5), w.kolor, [x * r, r * 0.95 + 0.1, -0.1], [0, 0, -x]); s.dodaj(kula(0.1), w.oczy, [x * (r + 0.28), r * 1.25 + 0.1, -0.1]); } }],
    ];
  },
  skrzynia() {
    return [
      ["korpus", "", [0, 0, 0], (b2) => { b2.dodaj(kostka(1.1, 0.5, 0.7), DREWNO, [0, 0.25, 0]); for (const x of [-0.45, 0.45]) b2.dodaj(kostka(0.1, 0.52, 0.74), ZLOTO, [x, 0.26, 0]); }],
      ["wieko", "korpus", [0, 0.5, -0.35], (b2, s) => { b2.dodaj(walec(0.36, 0.36, 1.1, 8), "#9a6a3e", [0, 0, 0.35], [0, 0, Math.PI / 2]); s.dodaj(kostka(0.14, 0.16, 0.06), "#ffe08a", [0, -0.04, 0.72]); }],
    ];
  },
};
// Skrzydło z ramieniem, palcami i napiętą błoną, jak u nietoperza. k: strona, s: wielkość.
function blona(b2, k, s, kolor, kosci) {
  const m = ([x, y, z]) => [x * k * s, y * s, z * s], bark = [0, 0, 0], lokiec = [0.42, 0.3, -0.16], nadgarstek = [0.85, 0.48, 0.12], konce = [[1.75, 0.34, 0.1], [1.62, 0.12, -0.5], [1.18, 0.02, -0.9], [0.62, -0.02, -0.95]], przyTulowiu = [0.02, -0.02, -0.72];
  const kosc = (p, r1, r2) => b2.dodaj(obly(p.map((q, i) => [...m(q), (r1 + (r2 - r1) * i / (p.length - 1)) * s]), 7), kosci), srodek = (a, c1, h) => a.map((x, i) => (x + c1[i]) / 2 + (i === 1 ? h : 0));
  kosc([bark, srodek(bark, lokiec, 0.02), lokiec], 0.062, 0.042); kosc([lokiec, srodek(lokiec, nadgarstek, 0.02), nadgarstek], 0.042, 0.032);
  for (const c1 of konce) kosc([nadgarstek, srodek(nadgarstek, c1, 0.09), c1], 0.024, 0.005);
  kosc([nadgarstek, [0.9, 0.56, 0.22], [0.92, 0.52, 0.3]], 0.026, 0.002);
  // Błona między sąsiednimi palcami, lekko obwisła i wcięta na brzegu.
  const plat = (o1, k1, o2, k2) => {
    const N = 6, sr1 = srodek(o1, k1, 0.09), sr2 = srodek(o2, k2, 0.09), krzywa = (a, h, c1, t) => a.map((x, i) => (1 - t) ** 2 * x + 2 * t * (1 - t) * (2 * h[i] - (x + c1[i]) / 2) + t * t * c1[i]), p = [], ind = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const u = i / N, v = j / N, t = u * (1 - 0.2 * Math.sin(v * Math.PI)), a = krzywa(o1, sr1, k1, t), c1 = krzywa(o2, sr2, k2, t); const q = a.map((x, n) => x * (1 - v) + c1[n] * v); q[1] -= Math.sin(v * Math.PI) * 0.09 * u; p.push(...m(q)); }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j; ind.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    for (const strona of [1, -1]) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p.map((x, i) => (i % 3 === 1 ? x + strona * 0.004 * k : x)), 3)); g.setIndex(strona > 0 ? ind : ind.flatMap((_, i) => (i % 3 ? [] : [ind[i], ind[i + 2], ind[i + 1]]))); g.computeVertexNormals(); b2.dodaj(g, kolor); }
  };
  for (let i = 0; i < 3; i++) plat(nadgarstek, konce[i], nadgarstek, konce[i + 1]);
  plat(nadgarstek, konce[3], lokiec, przyTulowiu); plat(lokiec, przyTulowiu, bark, [0, -0.03, -0.55]);
}
// Skrzydła z piór, w trzech zachodzących na siebie rzędach.
function skrzydla(kolor, s, miejsce) {
  return [1, -1].map((k) => [k > 0 ? "skrzydloL" : "skrzydloP", "korpus", [miejsce[0] + k * 0.06, miejsce[1], miejsce[2]], (b2) => {
    b2.dodaj(obly([[0, 0, 0, 0.05], [k * 0.3 * s, 0.32 * s, -0.04, 0.045], [k * 0.62 * s, 0.42 * s, -0.05, 0.03], [k * 0.8 * s, 0.36 * s, -0.05, 0.01]], 8), kolor);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
      const t = i / 8, x = k * s * (0.08 + t * 0.7), y = s * (0.06 + Math.sin(t * 1.9) * 0.38), dl = s * (0.75 - r * 0.2) * (0.55 + 0.45 * t), a = 0.15 + t * 0.75;
      b2.dodaj(obly([[x, y, -0.05 + r * 0.014, 0.022], [x + k * Math.sin(a) * dl * 0.5, y - Math.cos(a) * dl * 0.5, -0.06 + r * 0.014, 0.05 * s], [x + k * Math.sin(a) * dl, y - Math.cos(a) * dl, -0.05 + r * 0.014, 0.004]], 6, 1).scale(1, 1, 1), barwa(kolor).multiplyScalar(0.82 + r * 0.1).getStyle());
    }
  }]);
}

// ---------- Składanie i ruch ----------

const gotoweSiatki = new Map();
const TKANINOWE_GLOWY = ["kaptur", "kapelusz", "turban", "mitra", "opaska"];
// Po kolorze poznajemy, z czego jest dana część wyglądu.
function powierzchnieModelu(rodzaj, w) {
  const p = { ...STALE_POWIERZCHNIE, "*": { czlowiek: "tkanina", duch: "tkanina", czworonog: "futro", nietoperz: "futro", smok: "luska", pajak: "chityna", skorpion: "chityna", golem: "kamien", wielkieOko: "skora", zywaKsiega: "garbowana" }[rodzaj] || "kamien" };
  const daj = (kolor, co) => { if (kolor) p[kolor] = co; };
  daj(w.wlosy, "wlosy"); daj(w.broda, "wlosy"); daj(w.buty || "#4a3426", "garbowana"); daj("#3a2a20", "garbowana"); daj(w.rekawice, w.zeStali ? "metal" : "garbowana"); if (w.zeStali && w.buty) p[w.buty] = "metal";
  daj(w.czapka, TKANINOWE_GLOWY.includes(w.glowa) ? "tkanina" : "metal");
  if (w.pancerz) daj(w.pancerz, w.zPlyt === false ? "garbowana" : "metal");
  daj(w.metal, ["luk", "krotkiLuk"].includes(w.bron) ? "drewno" : "metal"); daj(w.metalDrugiej, "metal"); daj(w.naramienniki, "metal");
  if (rodzaj === "czlowiek") daj(w.skora || "#e8b88a", "skora");
  return p;
}
function czesciModelu(klucz, [rodzaj, wyglad]) {
  // Bohater jest jeden i blisko kamery, więc zawsze ma pełny kształt.
  const lekki = Boolean(ustawienia.oszczednie) && !klucz.startsWith("bohater|");
  if (lekki) klucz += "~lekki";
  if (gotoweSiatki.has(klucz)) return gotoweSiatki.get(klucz);
  prosciej = lekki;
  try { gotoweSiatki.set(klucz, BUDOWY[rodzaj](wyglad).map(([nazwa, nad, miejsce, rysuj]) => {
    const b2 = new Bryla(), s = new Bryla();
    b2.powierzchnie = powierzchnieModelu(rodzaj, wyglad);
    b2.nasycenie = 0.72;
    rysuj(b2, s);
    wyglad.dodatki?.[nazwa]?.(b2, s);
    return { nazwa, nad, miejsce, siatka: b2.siatka(), swiatlo: s.siatka() };
  })); } finally { prosciej = false; }
  return gotoweSiatki.get(klucz);
}

// Zwraca { grupa, czesci }, gdzie czesci to węzły do poruszania.
function zbudujModel(klucz, wyglad, skala = 1) {
  const grupa = new THREE.Group(), czesci = {}, bryly = [];
  const srodek = new THREE.Group(); // obraca się przy przewrotach i upadku
  grupa.add(srodek);
  for (const { nazwa, nad, miejsce, siatka, swiatlo } of czesciModelu(klucz, wyglad)) {
    const w = new THREE.Group();
    w.position.set(...miejsce);
    w.userData.baza = w.position.clone();
    if (siatka) { const m = new THREE.Mesh(siatka, MATERIAL_POSTACI); m.castShadow = true; m.receiveShadow = true; w.add(m); bryly.push(m); }
    if (swiatlo) w.add(new THREE.Mesh(swiatlo, MATERIAL_SWIATLA));
    (czesci[nad] || srodek).add(w);
    czesci[nazwa] = w;
  }
  grupa.scale.setScalar(skala * (1 + (wyglad[1].wzrost || 0) * 0.045));
  if (czesci.druga && !DWIE_DLONIE.includes(wyglad[1].bron) && KSZTALT_DRUGIEJ[wyglad[1].druga]) czesci.druga.userData.tarcza = true;
  return { grupa, srodek, czesci, bryly, rodzaj: wyglad[0], wyglad: wyglad[1], faza: Math.random() * 6 };
}
const blysnij = (model, biale, kamien) => { for (const m of model.bryly) { const x = biale ? MATERIAL_TRAFIENIA : kamien ? MATERIAL_KAMIENIA : MATERIAL_POSTACI; m.material = m.isSkinnedMesh ? MATERIALY_SKLEJONE.get(x) : x; } };

// Wróg albo mieszkaniec: wszystkie części w jednej siatce, a dawne części służą za kości. Zamiast dziewięciu poleceń rysowania na wroga jest jedno lub dwa.
const gotoweSklejone = new Map(); // siatka pierwszej części -> [bryła, światło]
// Scala rogi leżące w tej samej kratce, na tej samej części i o podobnym kolorze, a trójkąty, które się przez to zapadły, wyrzuca.
// Wróg na oszczędnej grafice ma kilkadziesiąt pikseli, więc szczegółów mniejszych niż kratka i tak nie widać.
function scalRogi(g, kratka) {
  const { position: { array: p }, normal: { array: n }, color: { array: k }, cecha: { array: c1 }, skinIndex: { array: kosc } } = g.attributes, ile = p.length / 3, rozmiar = 2 ** Math.ceil(Math.log2(ile * 2)), tablica = new Int32Array(rozmiar).fill(-1), klucze = new Int32Array(ile * 8), numer = new Uint32Array(ile), pierwszy = [], razem = [];
  let nowych = 0;
  for (let i = 0; i < ile; i++) {
    const o = nowych * 8;
    for (let j = 0; j < 3; j++) { klucze[o + j] = Math.round(p[i * 3 + j] / kratka); klucze[o + 3 + j] = Math.round(k[i * 3 + j] * 5); }
    klucze[o + 6] = kosc[i * 4]; klucze[o + 7] = Math.round(c1[i * 3 + 2]);
    let h = 7;
    for (let j = 0; j < 8; j++) h = Math.imul(h ^ klucze[o + j], 16777619) ^ (h >>> 13);
    let m = h & (rozmiar - 1);
    const inny = (nr) => { for (let j = 0; j < 8; j++) if (klucze[nr * 8 + j] !== klucze[o + j]) return true; return false; };
    while (tablica[m] >= 0 && inny(tablica[m])) m = (m + 1) & (rozmiar - 1);
    if (tablica[m] < 0) { tablica[m] = nowych++; pierwszy.push(i); razem.push(0); }
    numer[i] = tablica[m]; razem[numer[i]]++;
  }
  const srednia = (a, normuj) => {
    const w = new Float32Array(nowych * 3);
    for (let i = 0; i < ile; i++) for (let j = 0; j < 3; j++) w[numer[i] * 3 + j] += a[i * 3 + j];
    for (let i = 0; i < nowych; i++) {
      let d = normuj ? Math.hypot(w[i * 3], w[i * 3 + 1], w[i * 3 + 2]) : razem[i];
      if (d < 0.05) { for (let j = 0; j < 3; j++) w[i * 3 + j] = a[pierwszy[i] * 3 + j]; d = 1; } // cienka blaszka: strony znoszą się nawzajem
      for (let j = 0; j < 3; j++) w[i * 3 + j] /= d;
    }
    return new THREE.BufferAttribute(w, 3);
  };
  const indeks = [], byly = new Set();
  for (let i = 0; i < ile; i += 3) {
    const [x, y, z] = [numer[i], numer[i + 1], numer[i + 2]];
    if (x === y || y === z || x === z) continue;
    const od = x < y && x < z ? [x, y, z] : y < z ? [y, z, x] : [z, x, y], klucz = (od[0] * nowych + od[1]) * nowych + od[2];
    if (!byly.has(klucz)) { byly.add(klucz); indeks.push(...od); }
  }
  const wynik = new THREE.BufferGeometry(), kosci = new Uint16Array(nowych * 4), waga = new Float32Array(nowych * 4);
  pierwszy.forEach((i, nr) => { kosci[nr * 4] = kosc[i * 4]; waga[nr * 4] = 1; });
  for (const [nazwa, a] of [["position", srednia(p)], ["normal", srednia(n, true)], ["color", srednia(k)], ["cecha", srednia(c1)], ["skinIndex", new THREE.BufferAttribute(kosci, 4)], ["skinWeight", new THREE.BufferAttribute(waga, 4)]]) wynik.setAttribute(nazwa, a);
  wynik.setIndex(indeks);
  return wynik;
}
// Bez kratki siatka zostaje dokładnie taka, jaka była w częściach.
function sklejGeometrie(czesci, kratka) {
  if (!czesci.some(([, g]) => g)) return null;
  const wynik = new THREE.BufferGeometry(), ile = czesci.reduce((s, [, g]) => s + (g ? g.attributes.position.count : 0), 0), kosc = new Uint16Array(ile * 4), waga = new Float32Array(ile * 4);
  for (const nazwa of ["position", "color", "cecha", "normal"]) {
    const dane = new Float32Array(ile * 3); let od = 0;
    for (const [, g] of czesci) if (g) { dane.set(g.attributes[nazwa].array, od); od += g.attributes[nazwa].array.length; }
    wynik.setAttribute(nazwa, new THREE.BufferAttribute(dane, 3));
  }
  let i = 0;
  for (const [nr, g] of czesci) if (g) for (let k = 0; k < g.attributes.position.count; k++, i++) { kosc[i * 4] = nr; waga[i * 4] = 1; }
  wynik.setAttribute("skinIndex", new THREE.BufferAttribute(kosc, 4)); wynik.setAttribute("skinWeight", new THREE.BufferAttribute(waga, 4));
  const indeks = []; let od1 = 0;
  for (const [, g] of czesci) if (g) { for (const nr of g.index.array) indeks.push(od1 + nr); od1 += g.attributes.position.count; }
  wynik.setIndex(indeks);
  return kratka ? scalRogi(wynik.toNonIndexed(), kratka) : wynik;
}
// dokladnie: bez scalania rogów także na oszczędnej grafice, bo mieszkańcom gracz patrzy w twarz.
function sklejModel(model, dokladnie = false) {
  const scalaj = Boolean(ustawienia.oszczednie) && !dokladnie;
  const kosci = Object.values(model.czesci), siatki = kosci.map((w) => [MATERIAL_POSTACI, MATERIAL_SWIATLA].map((x) => w.children.find((q) => q.isMesh && q.material === x))), klucz = siatki.flat().find(Boolean)?.geometry;
  if (!klucz) return model;
  if (!gotoweSklejone.has(klucz)) gotoweSklejone.set(klucz, [0, 1].map((k) => sklejGeometrie(siatki.map((s, nr) => [nr, s[k]?.geometry]), scalaj && (k ? 0.015 : 0.065))));
  siatki.forEach((s, nr) => { for (const q of s) if (q) kosci[nr].remove(q); });
  // Kula, w której mieści się cały wróg w każdej pozie: bez niej silnik liczyłby ją z każdego wierzchołka.
  const zasieg = Math.max(...siatki.flatMap((s, nr) => s.filter(Boolean).map((q) => { let l = q.geometry.boundingSphere.center.length() + q.geometry.boundingSphere.radius; for (let w = kosci[nr]; w && w !== model.srodek; w = w.parent) l += w.position.length(); return l; })));
  const szkielet = new THREE.Skeleton(kosci, kosci.map(() => new THREE.Matrix4())), nowe = gotoweSklejone.get(klucz).map((g, k) => {
    if (!g) return null;
    const m = new THREE.SkinnedMesh(g, MATERIALY_SKLEJONE.get(k ? MATERIAL_SWIATLA : MATERIAL_POSTACI));
    m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), zasieg * 1.1);
    m.bind(szkielet, new THREE.Matrix4()); model.grupa.add(m);
    return m;
  });
  if (nowe[0]) { nowe[0].castShadow = nowe[0].receiveShadow = true; model.bryly = [nowe[0]]; } else model.bryly = [];
  model.grupa.addEventListener("removed", () => szkielet.dispose());
  return model;
}

// Wygląd bohatera wynika z założonego sprzętu.
const kolorSprzetu = (p) => barwa(TKANINY[p.typ] || STAL, BARWY_JAKOSCI[p.jakosc] || STAL, BARWY_JAKOSCI[p.jakosc] ? 0.2 : 0).getStyle();
function wygladBohatera(p) {
  const [rodzaj, podstawa] = WYGLADY[p.klasa], w = { ...podstawa, ...(p.plec === "k" ? { kobieta: true, ...WYGLADY_KOBIET[p.klasa] } : null) }, e = p.ekwipunek;
  if (e.bron) Object.assign(w, { bron: e.bron.typ, metal: ["luk", "krotkiLuk"].includes(e.bron.typ) ? barwa("#7a4a28", BARWY_JAKOSCI[e.bron.jakosc] || "#7a4a28", 0.18).getStyle() : kolorSprzetu(e.bron) });
  if (e.druga) Object.assign(w, { druga: e.druga.typ, metalDrugiej: kolorSprzetu(e.druga) });
  if (e.druga?.typ === "plaszcz") w.plaszcz = kolorSprzetu({ typ: "kaptur", jakosc: e.druga.jakosc });
  const kolor = (x) => (w.sukno && TKANINY[x.typ] ? barwa(w.sukno, BARWY_JAKOSCI[x.jakosc] || w.sukno, 0.18).getStyle() : kolorSprzetu(x)); // sukno: klasa ma własny kolor tkanin
  if (e.glowa) Object.assign(w, { glowa: e.glowa.typ, czapka: kolor(e.glowa) });
  if (e.zbroja) Object.assign(w, { zbroja: e.zbroja.typ, pancerz: kolor(e.zbroja), zPlyt: !TKANINY[e.zbroja.typ] });
  // Ciężkozbrojni noszą stalowe rękawice i buty, a reszta skórzane.
  w.zeStali = ["wojownik", "paladyn", "smoczy"].includes(p.klasa);
  const skorzane = (x, k) => (w.zeStali ? kolorSprzetu(x) : barwa(k, BARWY_JAKOSCI[x.jakosc] || k, 0.15).getStyle());
  if (e.rekawice) w.rekawice = skorzane(e.rekawice, "#5a3c28");
  if (e.buty) w.buty = skorzane(e.buty, "#4e3424");
  if (e.amulet) w.symbol = BARWY_JAKOSCI[e.amulet.jakosc] || ZLOTO;
  ubierzStroj(w, p);
  return [rodzaj, w];
}
function modelBohatera(p, skala = 1) {
  const wyglad = wygladBohatera(p), m = zbudujModel("bohater|" + JSON.stringify(wyglad), wyglad, skala);
  return m;
}
