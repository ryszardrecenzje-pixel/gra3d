// Modele 3D postaci, wrogów i sprzętu, składane w kodzie z gładkich brył. Bez plików z modelami. Materiały są w tekstury.js.
// Wygląd bierzemy z wyglady.js. Postać ma około 1,8 metra i patrzy w stronę +z.

const barwa = (kolor, z = null, ile = 0) => { const k = new THREE.Color(kolor); return z ? k.lerp(new THREE.Color(z), ile) : k; };

// Zbiera wiele brył w jedną siatkę z kolorami, żeby karta graficzna rysowała je za jednym razem.
class Bryla {
  constructor() { this.punkty = []; this.normalne = []; this.kolory = []; }
  dodaj(ksztalt, kolor, [x = 0, y = 0, z = 0] = [], [rx = 0, ry = 0, rz = 0] = [], skala = 1) {
    const g = ksztalt.index ? ksztalt.toNonIndexed() : ksztalt, p = g.attributes.position, n = g.attributes.normal, k = barwa(kolor), v = new THREE.Vector3();
    const s = Array.isArray(skala) ? new THREE.Vector3(...skala) : new THREE.Vector3(skala, skala, skala);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), s);
    const mn = new THREE.Matrix3().getNormalMatrix(m);
    let dol = Infinity, gora = -Infinity;
    const od = this.punkty.length;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      this.punkty.push(v.x, v.y, v.z);
      dol = Math.min(dol, v.y); gora = Math.max(gora, v.y);
      v.fromBufferAttribute(n, i).applyMatrix3(mn).normalize();
      this.normalne.push(v.x, v.y, v.z);
    }
    // Dół każdej bryły jest trochę ciemniejszy, co daje wrażenie cienia.
    for (let i = od; i < this.punkty.length; i += 3) {
      const j = 0.82 + 0.24 * (gora > dol ? (this.punkty[i + 1] - dol) / (gora - dol) : 1);
      this.kolory.push(k.r * j, k.g * j, k.b * j);
    }
    return this;
  }
  siatka() {
    if (!this.punkty.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.punkty, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.kolory, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.normalne, 3));
    g.computeBoundingSphere();
    return g;
  }
}
// Kostka z zaokrąglonymi krawędziami. deska to zwykła, tania kostka do drobnych i licznych części.
const deska = (s, w, g = s) => new THREE.BoxGeometry(s, w, g);
function kostka(s, w, g = s) {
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
const kula = (r, d = 1) => new THREE.IcosahedronGeometry(r, d ? 2 : 1);
// Bryła toczona jak na kole garncarskim: gładka linia przez punkty [promień, wysokość]. faldy: głębokość fałd materiału u dołu.
function toczony(punkty, n = 12, faldy = 0) {
  const lista = [...punkty].sort((a, b2) => a[1] - b2[1]), linia = new THREE.SplineCurve(lista.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(lista.length + 3), g = new THREE.LatheGeometry(linia.map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), n);
  if (faldy) {
    const p = g.attributes.position, dol = lista[0][1], h = lista.at(-1)[1] - dol;
    for (let i = 0; i < p.count; i++) { const f = 1 + faldy * Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 8) * (1 - (p.getY(i) - dol) / h); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
    g.computeVertexNormals();
  }
  return g;
}
function walec(gora, dol, w, n = 10) {
  const r = Math.min(Math.max(gora, dol) * 0.3, w * 0.25), h = w / 2;
  if (r < 0.012) return new THREE.CylinderGeometry(gora, dol, w, Math.max(n, 7));
  const p = [[0, -h], [Math.max(0, dol - r), -h], [dol, -h + r], [gora, h - r], [Math.max(0, gora - r), h], [0, h]];
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), Math.max(n, 10));
}
const stozek = (r, w, n = 10) => new THREE.ConeGeometry(r, w, Math.max(n, 8), 1);
const polkula = (r) => new THREE.SphereGeometry(r, 18, 9, 0, Math.PI * 2, 0, Math.PI * 0.55);
const kolko = (r, g, luk = Math.PI * 2, n = 10) => new THREE.TorusGeometry(r, g, 6, Math.round(n * 1.6), luk);
// Zwisający kawałek materiału, widoczny z obu stron.
function tkanina(b2, gora, dol, dl, kolor) {
  for (const strona of [1, -1]) {
    const g = new THREE.PlaneGeometry(1, 1, 10, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, t = 0.5 - p.getY(i), szer = gora + (dol - gora) * t ** 0.8; p.setXYZ(i, x * szer * strona, -dl * t - 0.05 * t * Math.cos(x * 5), -0.02 * strona + 0.1 * x * x * (1 - t * 0.4) + Math.sin(x * 8) * 0.035 * t - 0.1 * Math.sin(t * 2.4)); }
    g.computeVertexNormals();
    b2.dodaj(g, kolor);
  }
}
const plyta = (punkty, grubosc = 0.03) => {
  const k = new THREE.Shape(punkty.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(k, { depth: grubosc, bevelEnabled: false }).translate(0, 0, -grubosc / 2);
};

// ---------- Broń ----------

// Broń leży wzdłuż osi +z, a dłoń jest w punkcie 0. b: zwykłe bryły, s: części, które świecą.
const LEZY = [Math.PI / 2, 0, 0];
const KSZTALT_BRONI = {
  miecz: (b2, s, m) => { b2.dodaj(kostka(0.09, 0.95, 0.03), m, [0, 0, 0.66], LEZY).dodaj(stozek(0.06, 0.16, 4), m, [0, 0, 1.2], LEZY).dodaj(kostka(0.3, 0.06, 0.07), ZLOTO, [0, 0, 0.16], LEZY).dodaj(walec(0.03, 0.03, 0.28), DREWNO, [0, 0, 0], LEZY).dodaj(kula(0.05, 0), ZLOTO, [0, 0, -0.16]); },
  topor: (b2, s, m) => { b2.dodaj(walec(0.035, 0.035, 1.2), DREWNO, [0, 0, 0.3], LEZY).dodaj(plyta([[0, -0.12], [0.34, -0.26], [0.4, 0], [0.34, 0.26], [0, 0.12]], 0.05), m, [0, 0, 0.75], [Math.PI / 2, 0, Math.PI / 2]); },
  dwureczny: (b2, s, m) => { b2.dodaj(walec(0.04, 0.04, 1.6), DREWNO, [0, 0, 0.35], LEZY); for (const k of [0, Math.PI]) b2.dodaj(plyta([[0, -0.14], [0.36, -0.3], [0.44, 0], [0.36, 0.3], [0, 0.14]], 0.06), m, [0, 0, 0.95], [Math.PI / 2, k, Math.PI / 2]); },
  mlot: (b2, s, m) => { b2.dodaj(walec(0.04, 0.04, 1.1), DREWNO, [0, 0, 0.3], LEZY).dodaj(kostka(0.26, 0.5, 0.26), m, [0, 0, 0.85]).dodaj(kostka(0.29, 0.08, 0.29), ZLOTO, [0, 0.18, 0.85]).dodaj(kostka(0.29, 0.08, 0.29), ZLOTO, [0, -0.18, 0.85]); },
  wlocznia: (b2, s, m) => { b2.dodaj(walec(0.03, 0.03, 2), DREWNO, [0, 0, 0.35], LEZY).dodaj(kostka(0.34, 0.05, 0.05), m, [0, 0, 1.3], LEZY); for (const x of [-0.15, 0, 0.15]) b2.dodaj(stozek(0.05, x ? 0.3 : 0.42, 4), m, [x, 0, x ? 1.46 : 1.52], LEZY); },
  glewia: (b2, s, m) => { b2.dodaj(walec(0.035, 0.035, 1.8), "#4a2a24", [0, 0, 0.2], LEZY).dodaj(plyta([[-0.05, 0], [0.12, 0.05], [0.2, 0.5], [0.02, 0.85], [-0.07, 0.4]], 0.04), m, [0, 0, 1.05], [Math.PI / 2, Math.PI / 2, 0]).dodaj(kula(0.07, 0), ZLOTO, [0, 0, 1.05]); },
  kij: (b2, s, m) => { b2.dodaj(walec(0.045, 0.045, 2), DREWNO, [0, 0, 0.15], LEZY); for (const z of [-0.8, 1.1]) b2.dodaj(walec(0.06, 0.06, 0.14), m, [0, 0, z], LEZY); },
  maczuga: (b2) => { b2.dodaj(walec(0.13, 0.04, 0.95), DREWNO, [0, 0, 0.45], LEZY); for (let i = 0; i < 6; i++) b2.dodaj(stozek(0.035, 0.12, 4), STAL, [Math.cos(i * 2.1) * 0.13, Math.sin(i * 2.1) * 0.13, 0.55 + i * 0.05], [0, 0, i * 2.1 - Math.PI / 2]); },
  tasak: (b2, s, m) => { b2.dodaj(walec(0.03, 0.03, 0.25), DREWNO, [0, 0, 0], LEZY).dodaj(kostka(0.2, 0.55, 0.03), m, [0.04, 0, 0.42], LEZY); },
  krotki: (b2, s, m) => { b2.dodaj(kostka(0.08, 0.6, 0.03), m, [0, 0, 0.44], LEZY).dodaj(stozek(0.055, 0.12, 4), m, [0, 0, 0.8], LEZY).dodaj(kostka(0.22, 0.05, 0.06), ZLOTO, [0, 0, 0.12], LEZY).dodaj(walec(0.03, 0.03, 0.22), DREWNO, [], LEZY); },
  szpon: (b2, s, m) => { b2.dodaj(kostka(0.2, 0.14, 0.16), DREWNO, [0, 0, 0.02]); for (const x of [-0.08, 0, 0.08]) b2.dodaj(stozek(0.035, 0.6, 4), m, [x, 0, 0.36], LEZY); },
  rapier: (b2, s, m) => { b2.dodaj(walec(0.012, 0.028, 1.2, 4), m, [0, 0, 0.7], LEZY).dodaj(kula(0.1, 0), ZLOTO, [0, 0, 0.1], [], [1, 1, 0.5]).dodaj(walec(0.025, 0.025, 0.25), DREWNO, [], LEZY); },
  sierp: (b2, s, m) => { b2.dodaj(walec(0.03, 0.03, 0.55), DREWNO, [0, 0, 0.12], LEZY).dodaj(kolko(0.32, 0.035, Math.PI, 9), m, [0.02, 0.1, 0.5], [0, Math.PI / 2, -0.6]); },
  kosa: (b2, s, m) => { b2.dodaj(walec(0.035, 0.035, 2), "#5b4a3a", [0, 0, 0.2], LEZY).dodaj(plyta([[0, 0], [0.25, 0.16], [0.6, 0.14], [0.95, -0.12], [0.55, 0], [0.22, 0], [0, -0.1]], 0.04), m, [0, 0, 1.15], [0, Math.PI / 2, -Math.PI / 2]); },
  kostur: (b2, s, m, z) => { b2.dodaj(walec(0.04, 0.035, 1.9), DREWNO, [0, 0, 0.2], LEZY); for (const k of [0, 2.1, 4.2]) b2.dodaj(stozek(0.04, 0.34, 4), DREWNO, [Math.cos(k) * 0.12, Math.sin(k) * 0.12, 1.24], LEZY); s.dodaj(kula(0.12), z, [0, 0, 1.3]); },
  rozga: (b2, s) => { b2.dodaj(walec(0.03, 0.04, 1.3), "#6e8a3c", [0, 0, 0.25], LEZY); for (const [x, z] of [[0.1, 0.6], [-0.1, 0.75], [0.08, 0.92]]) b2.dodaj(kula(0.09, 0), "#7fc45a", [x, 0.03, z], [], [1, 0.4, 1]); s.dodaj(kula(0.07), "#d8ff9a", [0, 0, 0.95]); },
  ostrzeRun: (b2, s, m, z) => { KSZTALT_BRONI.miecz(b2, s, m, z); for (const d of [0.4, 0.65, 0.9]) s.dodaj(kostka(0.04, 0.05, 0.09), z, [0, 0, d]); },
  laskaMroku: (b2, s, m, z) => { b2.dodaj(walec(0.035, 0.03, 1.8), KOSC, [0, 0, 0.2], LEZY).dodaj(kula(0.15), KOSC, [0, 0, 1.2]).dodaj(kostka(0.14, 0.08, 0.12), KOSC, [0, -0.13, 1.24]); for (const x of [-0.06, 0.06]) s.dodaj(kula(0.04, 0), z, [x, 0.02, 1.32]); },
  pastoral: (b2, s, m, z) => { b2.dodaj(walec(0.035, 0.035, 1.8), ZLOTO, [0, 0, 0.2], LEZY).dodaj(kolko(0.17, 0.035, Math.PI * 1.5), ZLOTO, [0, 0.12, 1.2], [0, Math.PI / 2, 0]); s.dodaj(kula(0.08), z, [0, 0.12, 1.2]); },
  luk: (b2, s, m) => { b2.dodaj(kolko(0.72, 0.035, Math.PI * 0.95, 12), m, [0, 0, -0.42], [0, -Math.PI / 2, Math.PI / 2 - Math.PI * 0.975 + Math.PI / 2]).dodaj(walec(0.05, 0.05, 0.22), "#5a3b26", [0, 0, 0.28]).dodaj(walec(0.008, 0.008, 1.4, 3), "#f4efe2", [0, 0, -0.36]); },
  kusza: (b2, s, m) => { b2.dodaj(kostka(0.1, 0.1, 0.9), DREWNO, [0, 0, 0.25]).dodaj(kolko(0.45, 0.035, Math.PI * 0.8, 8), m, [0, 0, 0.25], [Math.PI / 2, 0, 0.3]).dodaj(walec(0.02, 0.02, 0.7, 4), "#f4efe2", [0, 0.07, 0.35], LEZY); },
  piesci: (b2, s, m) => { b2.dodaj(kostka(0.22, 0.2, 0.22), m, [0, 0, 0.04]); for (const x of [-0.07, 0, 0.07]) b2.dodaj(stozek(0.03, 0.08, 4), ZLOTO, [x, 0, 0.18], LEZY); },
};
Object.assign(KSZTALT_BRONI, { krotkiMiecz: KSZTALT_BRONI.krotki, sztylety: KSZTALT_BRONI.krotki, noze: KSZTALT_BRONI.krotki, krotkiLuk: KSZTALT_BRONI.luk });

// Rzecz w lewej ręce. Tarcze stoją pionowo przed dłonią.
const KSZTALT_DRUGIEJ = {
  puklerz: (b2, s, m) => { b2.dodaj(walec(0.32, 0.32, 0.07, 10), m, [-0.06, 0, 0.14], LEZY).dodaj(kula(0.1), ZLOTO, [-0.06, 0, 0.19]); },
  pawez: (b2, s, m) => { b2.dodaj(plyta([[-0.3, 0.45], [0.3, 0.45], [0.32, -0.1], [0, -0.6], [-0.32, -0.1]], 0.08), m, [-0.06, 0.05, 0.16]).dodaj(kostka(0.08, 0.8, 0.04), ZLOTO, [-0.06, 0.05, 0.22]).dodaj(kostka(0.44, 0.08, 0.04), ZLOTO, [-0.06, 0.18, 0.22]); },
  smoczaTarcza: (b2, s, m) => { b2.dodaj(plyta([[-0.34, 0.3], [0, 0.55], [0.34, 0.3], [0.26, -0.25], [0, -0.6], [-0.26, -0.25]], 0.09), m, [-0.06, 0.05, 0.16]); s.dodaj(kula(0.1), "#ffe14a", [-0.06, 0.12, 0.22], [], [0.7, 1, 0.5]); },
  egida: (b2, s, m, z) => { s.dodaj(kolko(0.3, 0.03), z, [-0.06, 0, 0.16]).dodaj(kula(0.1), z, [-0.06, 0, 0.16]); },
  ksiega: (b2, s, m, z) => { b2.dodaj(kostka(0.3, 0.38, 0.1), "#8d3a4a", [0, 0.05, 0.14], [-0.5, 0, 0]).dodaj(kostka(0.27, 0.35, 0.07), "#f1ecdf", [0.02, 0.05, 0.14], [-0.5, 0, 0]); s.dodaj(kula(0.05, 0), z, [0, 0.09, 0.21]); },
  orb: (b2, s, m, z) => { s.dodaj(kula(0.15), z, [0, 0.12, 0.16]); b2.dodaj(kolko(0.16, 0.025), ZLOTO, [0, 0.04, 0.16], LEZY); },
  czaszka: (b2, s, m, z) => { b2.dodaj(kula(0.15), KOSC, [0, 0.08, 0.14]).dodaj(kostka(0.14, 0.08, 0.12), KOSC, [0, -0.05, 0.17]); for (const x of [-0.06, 0.06]) s.dodaj(kula(0.035, 0), z, [x, 0.09, 0.26]); },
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

const KSZTALT_GLOWY = {
  helm: (b2, s, m, z, r) => { b2.dodaj(polkula(r * 1.18), m, [0, 0.03, 0]).dodaj(kostka(r * 0.14, r * 0.9, r * 0.2), m, [0, 0, r * 1.05]).dodaj(kostka(0.05, r * 0.6, r * 1.8), "#a8323c", [0, r * 1.2, -r * 0.1]); },
  rogaty: (b2, s, m, z, r) => { b2.dodaj(polkula(r * 1.18), m, [0, 0.03, 0]); for (const k of [-1, 1]) b2.dodaj(stozek(r * 0.24, r * 1.1, 5), KOSC, [k * r * 1.35, r * 0.75, 0], [0, 0, -k * 0.7]); },
  korona: (b2, s, m, z, r) => { b2.dodaj(walec(r * 1.1, r, r * 0.4, 8), ZLOTO, [0, r * 0.75, 0]); for (let i = 0; i < 6; i++) b2.dodaj(stozek(r * 0.18, r * 0.55, 4), ZLOTO, [Math.sin(i * 1.047) * r, r * 1.15, Math.cos(i * 1.047) * r]); s.dodaj(kula(r * 0.18, 0), z, [0, r * 0.78, r * 1.05]); },
  kaptur: (b2, s, m, z, r) => { b2.dodaj(kula(r * 1.28), m, [0, r * 0.1, -r * 0.28]).dodaj(stozek(r * 0.7, r * 0.9, 6), m, [0, r * 0.75, -r * 0.8], [-1.1, 0, 0]); },
  maska: (b2, s, m, z, r) => { b2.dodaj(kostka(r * 1.5, r * 0.55, r * 0.3), KOSC, [0, r * 0.12, r * 0.85]); },
  opaska: (b2, s, m, z, r) => { b2.dodaj(walec(r * 1.06, r * 1.06, r * 0.32, 9), "#a8323c", [0, r * 0.45, 0]).dodaj(kula(r * 0.24, 0), "#17111d", [r * 0.38, r * 0.05, r * 0.9]); },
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
    const S = (w.szer || 5) / 5, G = (w.glowaR || 5.2) / 5.2 * 0.235, skora = w.kosci ? KOSC : w.skora || "#e8b88a", tunika = w.tunika || "#5a4f6a", spodnie = w.kosci ? KOSC : w.spodnie || barwa(tunika, "#17111d", 0.35).getStyle();
    const metal = w.metal || STAL, magia = w.magia || "#6cc9ff", rekaw = w.kosci ? KOSC : w.rekaw || tunika, buty = w.buty || "#4a3426", chudosc = w.kosci ? 0.5 : 1;
    const zbroja = w.pancerz || (w.zbroja && !["plaszczGwiazd"].includes(w.zbroja) ? metal : null), szeroko = 0.27 * S;
    const kosc = !!w.kosci, dlon = w.rekawice || (kosc ? KOSC : skora), mankiet = w.rekawice || (kosc ? KOSC : barwa(rekaw, "#17111d", 0.3).getStyle());
    const noga = (b2) => { if (kosc) b2.dodaj(walec(0.045, 0.035, 0.38), KOSC, [0, -0.18, 0]).dodaj(kula(0.055, 0), KOSC, [0, -0.37, 0]); else b2.dodaj(toczony([[0, 0.05], [0.09 * S, 0.03], [0.112 * S, -0.08], [0.092 * S, -0.26], [0.078 * S, -0.38], [0, -0.42]]), spodnie); };
    const lydka = (b2) => {
      if (kosc) return b2.dodaj(walec(0.035, 0.03, 0.34), KOSC, [0, -0.17, 0]).dodaj(kula(0.07, 0), KOSC, [0, -0.35, 0.05], [], [0.8, 0.5, 1.7]);
      b2.dodaj(toczony([[0, 0.02], [0.092 * S, 0], [0.1 * S, -0.03], [0.09 * S, -0.12], [0.07 * S, -0.28], [0.075 * S, -0.35], [0, -0.38]]), buty).dodaj(kula(0.09 * S), buty, [0, -0.345, 0.06], [], [0.92, 0.6, 1.65]).dodaj(walec(0.105 * S, 0.1 * S, 0.05), barwa(buty, "#ffffff", 0.18).getStyle(), [0, -0.02, 0]);
    };
    const reka = (strona) => (b2) => {
      if (kosc) b2.dodaj(walec(0.04, 0.032, 0.28), KOSC, [0, -0.13, 0]).dodaj(kula(0.05, 0), KOSC, [0, -0.27, 0]);
      else b2.dodaj(toczony([[0, 0.09], [0.07 * S, 0.06], [0.1 * S, -0.02], [0.085 * S, -0.14], [0.068 * S, -0.26], [0, -0.31]]), rekaw);
      const barki = w.naramienniki || (zbroja && w.zbroja !== "kurta" ? metal : null);
      if (barki) b2.dodaj(polkula(0.15 * S), barki, [strona * 0.02, 0.01, 0], [0, 0, -strona * 0.25], [1, 1, 1.05]).dodaj(polkula(0.125 * S), barki, [strona * 0.03, -0.07, 0], [0, 0, -strona * 0.3]);
    };
    const przedramie = (b2) => {
      if (kosc) return b2.dodaj(walec(0.032, 0.026, 0.26), KOSC, [0, -0.13, 0]).dodaj(kula(0.05, 0), KOSC, [0, -0.28, 0], [], [0.8, 1.2, 1]);
      b2.dodaj(toczony([[0, 0.05], [0.068 * S, 0.01], [0.072 * S, -0.06], [0.055 * S, -0.22], [0, -0.25]]), rekaw).dodaj(walec(0.062 * S, 0.056 * S, 0.1), mankiet, [0, -0.19, 0]);
      b2.dodaj(kula(0.062 * S), dlon, [0, -0.285, 0.005], [], [0.8, 1.15, 1]).dodaj(kula(0.026 * S, 0), dlon, [0, -0.26, 0.055 * S], [], [1, 1.5, 1]);
    };
    const czesci = [
      ["korpus", "", [0, 0.78 + (w.wzrost || 0) * 0.01, 0], (b2, s) => {
        if (w.kosci) {
          b2.dodaj(walec(0.05, 0.05, 0.6), KOSC, [0, 0.3, -0.03]).dodaj(kostka(0.3 * S, 0.1, 0.18), KOSC, [0, 0.02, 0]);
          for (const y of [0.24, 0.36, 0.48]) b2.dodaj(kolko(0.18 * S, 0.028, Math.PI * 2, 8), KOSC, [0, y, 0], LEZY, [1, 0.75, 1]);
        } else {
          b2.dodaj(toczony([[0, -0.06], [0.17 * S, -0.04], [0.225 * S, 0.04], [0.2 * S, 0.16], [0.235 * S, 0.34], [0.262 * S, 0.46], [0.2 * S, 0.57], [0.08 * S, 0.64], [0, 0.66]], 18), tunika, [], [], [1, 1, 0.7]).dodaj(walec(0.222 * S, 0.23 * S, 0.08, 18), "#3a2a20", [0, 0.07, 0], [], [1, 1, 0.75]).dodaj(kostka(0.09, 0.09, 0.04), ZLOTO, [0, 0.07, 0.172 * S]).dodaj(walec(0.065 * S, 0.075 * S, 0.16), skora, [0, 0.67, 0.01]).dodaj(kolko(0.09 * S, 0.028, Math.PI * 2, 9), w.obszycie || barwa(tunika, "#17111d", 0.25).getStyle(), [0, 0.61, 0], LEZY);
          if (w.brzuch) b2.dodaj(toczony([[0, -0.3], [0.2 * S, -0.28], [0.225 * S, 0], [0.215 * S, 0.2], [0.23 * S, 0.4], [0, 0.44]]), w.brzuch, [0, 0, 0.035], [], [0.72, 1, 0.68]);
        }
        if (zbroja) b2.dodaj(toczony([[0, 0.12], [0.215 * S, 0.13], [0.24 * S, 0.24], [0.275 * S, 0.42], [0.25 * S, 0.54], [0.12 * S, 0.62], [0, 0.63]], 18), zbroja, [], [], [1, 1, 0.76]).dodaj(kostka(0.04, 0.32, 0.03), ZLOTO, [0, 0.36, 0.2 * S], [-0.12, 0, 0]);
        if (w.szata) b2.dodaj(toczony([[0, -0.74], [0.38 * S, -0.735], [0.4 * S, -0.7], [0.33 * S, -0.4], [0.25 * S, -0.1], [0.215 * S, 0.06], [0, 0.1]], 32, 0.09), tunika, [], [], [1, 1, 0.88]).dodaj(kolko(0.385 * S, 0.028, Math.PI * 2, 16), w.obszycie || ZLOTO, [0, -0.7, 0], LEZY, [1, 0.88, 1]);
        else if (!w.kosci) b2.dodaj(toczony([[0, -0.24], [0.27 * S, -0.23], [0.28 * S, -0.2], [0.235 * S, -0.02], [0.215 * S, 0.06], [0, 0.08]], 24, 0.06), tunika, [], [], [1, 1, 0.8]);
        if (w.obszycie && !zbroja) b2.dodaj(kostka(0.06, 0.46, 0.03), w.obszycie, [0, 0.34, 0.172 * S], [-0.07, 0, 0]);
        if (w.symbol) s.dodaj(kula(0.05, 0), w.symbol, [0, 0.42, 0.23 * S]);
        if (w.druga === "kolczan") { b2.dodaj(walec(0.1, 0.08, 0.55), DREWNO, [0.08, 0.36, -0.26], [0, 0, -0.35]); for (const x of [-0.04, 0.02, 0.07]) b2.dodaj(kostka(0.02, 0.2, 0.05), "#f4efe2", [0.2 + x, 0.7, -0.26], [0, 0, -0.35]); }
        if (w.czteroreki) for (const k of [-1, 1]) b2.dodaj(walec(0.1, 0.08, 0.5), rekaw, [k * 0.36 * S, 0.18, 0.1], [0.6, 0, k * 0.7]).dodaj(kula(0.1, 0), skora, [k * 0.5 * S, -0.02, 0.25]);
      }],
      ["glowa", "korpus", [0, 0.66 + G * 0.75, 0.02], (b2, s) => {
        b2.dodaj(kula(G), skora, [0, G * 0.06, 0], [], [0.9, 0.98, 0.95]);
        if (!w.kosci) { b2.dodaj(kula(G * 0.66), skora, [0, -G * 0.45, G * 0.16], [], [0.92, 0.85, 0.95]); if (!w.nos) b2.dodaj(kula(G * 0.13), skora, [0, -G * 0.12, G * 0.95], [], [0.8, 1.2, 1.1]); if (!w.uszy) for (const k of [-1, 1]) b2.dodaj(kula(G * 0.2, 0), skora, [k * G * 0.9, -G * 0.05, 0], [], [0.5, 1.1, 0.8]); b2.dodaj(kostka(G * 0.34, G * 0.05, G * 0.05), barwa(skora, "#7a2a2a", 0.45).getStyle(), [0, -G * 0.52, G * 0.79]); }
        if (w.kosci) b2.dodaj(kostka(G, G * 0.5, G * 0.8), KOSC, [0, -G * 0.75, G * 0.25]);
        const oczy = w.oczy;
        for (const k of [-1, 1]) {
          if (oczy) s.dodaj(kula(G * 0.15, 0), oczy, [k * G * 0.35, G * 0.08, G * 0.86], [], [1, 1.25, 0.6]);
          else b2.dodaj(kula(G * 0.15), "#f6f2ea", [k * G * 0.34, G * 0.08, G * 0.82], [], [1.1, 0.85, 0.55]).dodaj(kula(G * 0.09, 0), "#2a1c18", [k * G * 0.33, G * 0.08, G * 0.89], [], [1, 1.1, 0.5]).dodaj(kostka(G * 0.3, G * 0.07, G * 0.08), barwa(w.wlosy || w.broda || "#3a2a20", "#17111d", 0.25).getStyle(), [k * G * 0.35, G * 0.3, G * 0.86], [0, k * 0.25, -k * 0.12]);
        }
        if (w.kosci) for (const k of [-1, 1]) b2.dodaj(kula(G * 0.25, 0), "#17111d", [k * G * 0.36, G * 0.06, G * 0.76]);
        if (w.wlosy && !w.lysy && !["helm", "rogaty", "kaptur"].includes(w.glowa)) {
          b2.dodaj(polkula(G * 1.06), w.wlosy, [0, G * 0.14, -G * 0.08], [-0.42, 0, 0]).dodaj(kula(G * 0.85), w.wlosy, [0, -G * 0.08, -G * 0.36], [], [1.02, 1.1, 0.85]);
          for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.32; b2.dodaj(kula(G * 0.27, 0), w.wlosy, [Math.sin(a) * G * 0.8, G * (0.82 - Math.abs(a) * 0.3), Math.cos(a) * G * 0.62], [0.5, a, 0], [1, 0.6, 1.3]); }
          if (w.szata || w.warkocz) b2.dodaj(toczony([[0, -0.4], [G * 0.35, -0.3], [G * 0.7, -0.05], [G * 0.6, 0.1], [0, 0.14]]), w.wlosy, [0, -G * 0.4, -G * 0.55], [0.12, 0, 0], [1.1, 0.85, 0.6]);
        }
        if (w.broda) b2.dodaj(toczony(w.dlugaBroda ? [[0, -0.58], [G * 0.22, -0.45], [G * 0.6, -0.12], [G * 0.66, 0.02], [0, 0.1]] : [[0, -0.2], [G * 0.42, -0.13], [G * 0.7, 0], [G * 0.6, 0.07], [0, 0.09]]), w.broda, [0, -G * 0.62, G * 0.42], [-0.12, 0, 0], [1, 1, 0.72]).dodaj(kostka(G * 0.62, G * 0.14, G * 0.14), w.broda, [0, -G * 0.36, G * 0.88]);
        if (w.uszy) for (const k of [-1, 1]) b2.dodaj(stozek(G * 0.3, G * 1.3, 4), skora, [k * G * 1.3, G * 0.15, 0], [0, 0, -k * 1.25]);
        if (w.nos) b2.dodaj(stozek(G * 0.22, G * 0.7, 4), skora, [0, -G * 0.1, G * 1.15], LEZY);
        if (w.kly) for (const k of [-1, 1]) b2.dodaj(stozek(G * 0.12, G * 0.45, 4), KOSC, [k * G * 0.35, -G * 0.4, G * 0.85]);
        if (w.chusta) b2.dodaj(walec(G * 0.98, G * 0.8, G * 0.75, 8), w.chusta, [0, -G * 0.45, G * 0.04]);
        if (w.glowa) KSZTALT_GLOWY[w.glowa]?.(b2, s, w.czapka || metal, magia, G);
      }],
      ["nogaL", "", [0.115 * S, 0.78, 0], noga], ["nogaP", "", [-0.115 * S, 0.78, 0], noga], ["lydkaL", "nogaL", [0, -0.38, 0], lydka], ["lydkaP", "nogaP", [0, -0.38, 0], lydka],
      ["rekaL", "korpus", [szeroko + 0.03, 0.52, 0], reka(1)], ["rekaP", "korpus", [-szeroko - 0.03, 0.52, 0], reka(-1)],
      ["przedramieL", "rekaL", [0, -0.27, 0], przedramie], ["przedramieP", "rekaP", [0, -0.27, 0], przedramie],
    ];
    const lukowa = ["luk", "krotkiLuk"].includes(w.bron);
    if (w.bron) czesci.push([lukowa ? "luk" : "bron", lukowa ? "przedramieL" : "przedramieP", [0, -0.29, 0.02], (b2, s) => KSZTALT_BRONI[w.bron](b2, s, w.metal || (lukowa ? "#a8703c" : STAL), magia)]);
    const dwieSztuki = ["piesci", "szpon"].includes(w.bron) ? w.bron : KSZTALT_BRONI[w.druga] ? w.druga : null;
    if (dwieSztuki) czesci.push(["druga", "przedramieL", [0, -0.29, 0.02], (b2, s) => KSZTALT_BRONI[dwieSztuki](b2, s, w.metalDrugiej || w.metal || STAL, magia)]);
    else if (w.druga && !NA_PLECACH[w.druga] && KSZTALT_DRUGIEJ[w.druga]) czesci.push(["druga", "przedramieL", [0, -0.23, 0.04], (b2, s) => KSZTALT_DRUGIEJ[w.druga](b2, s, w.metalDrugiej || metal, magia)]);
    if (w.plaszcz) czesci.push(["plaszcz", "korpus", [0, 0.6, -0.17 * S], (b2) => tkanina(b2, 0.25 * S, 0.4 * S, 1.12, w.plaszcz)]);
    if (w.skrzydla) czesci.push(...skrzydla(w.skrzydla, 0.9, [0, 0.48, -0.18]));
    return czesci;
  },
  czworonog(w) {
    const wilk = w.wilk, c1 = w.kolor, c2 = w.brzuch;
    const noga = (b2) => b2.dodaj(walec(0.07, 0.05, wilk ? 0.55 : 0.3), c1, [0, wilk ? -0.26 : -0.14, 0]).dodaj(kostka(0.11, 0.07, 0.17), c2, [0, wilk ? -0.52 : -0.28, 0.04]);
    const y = wilk ? 0.56 : 0.32;
    return [
      ["korpus", "", [0, y, 0], (b2, s) => { b2.dodaj(kula(0.32), c1, [0, 0.06, 0.18], [], [0.85, 0.85, 1.1]).dodaj(kula(0.3), c1, [0, 0.06, -0.28], [], [0.95, 0.9, 1.25]).dodaj(kula(0.25), c2, [0, -0.06, 0], [], [0.85, 0.7, 1.6]); if (w.plomien) for (let i = 0; i < 5; i++) s.dodaj(stozek(0.1, 0.34, 4), i % 2 ? "#ffd257" : "#ff7a2c", [0, 0.38, 0.3 - i * 0.18], [-0.4, 0, 0]); }],
      ["glowa", "korpus", [0, 0.16, 0.52], (b2, s) => { b2.dodaj(kula(0.21), c1, [0, 0.04, 0.04]).dodaj(stozek(0.14, 0.38, 6), w.pysk || c1, [0, -0.02, 0.28], LEZY).dodaj(kula(0.045, 0), "#17111d", [0, -0.01, 0.47]); for (const k of [-1, 1]) { b2.dodaj(wilk ? stozek(0.08, 0.2, 4) : kula(0.1, 0), c1, [k * 0.13, 0.22, -0.02], [], wilk ? 1 : [1, 1, 0.4]); s.dodaj(kula(0.04, 0), w.oczy, [k * 0.09, 0.08, 0.21]); } }],
      ["ogon", "korpus", [0, 0.1, -0.6], (b2, s) => (w.plomien ? s : b2).dodaj(wilk ? stozek(0.11, 0.6, 6) : walec(0.03, 0.012, 0.75, 4), w.ogon, [0, 0, -0.28], [-Math.PI / 2 - 0.2, 0, 0])],
      ["nogaL", "", [0.17, y, 0.3], noga], ["nogaP", "", [-0.17, y, 0.3], noga], ["nogaTP", "", [-0.18, y, -0.38], noga], ["nogaTL", "", [0.18, y, -0.38], noga],
    ];
  },
  pajak(w) {
    const g = (w.gruby || 7) / 7;
    const nogi = (parzyste) => (b2) => { for (let i = 0; i < 8; i++) if (i % 2 === parzyste) { const k = i < 4 ? 1 : -1, z = 0.27 - (i % 4) * 0.18; b2.dodaj(walec(0.035, 0.035, 0.62, 4), w.nogi, [k * 0.42, 0.2, z * 1.5], [z * 0.8 * k, 0, -k * 1.05]).dodaj(walec(0.03, 0.015, 0.72, 4), w.nogi, [k * 0.8, 0.02, z * 2], [0, 0, k * 0.32]); } };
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
    const skrzydlo = (k) => (b2, s) => { b2.dodaj(plyta([[0, 0.1], [0.45, 0.35], [0.95, 0.2], [0.8, -0.1], [0.55, -0.02], [0.35, -0.22], [0.12, -0.08]].map(([x, y]) => [x * k, y]), 0.025), w.skrzydla || c2, [], [-1.25, 0, 0]); if (w.plamy) b2.dodaj(kula(0.1, 0), w.plamy, [k * 0.55, 0.05, -0.14], [], [1, 0.4, 1]); };
    return [
      ["korpus", "", [0, 1.35, 0], (b2) => b2.dodaj(kula(0.24), c1, [], [], [0.9, 1.1, 0.9]).dodaj(kula(0.16), c2, [0, -0.08, 0.12])],
      ["glowa", "korpus", [0, 0.24, 0.12], (b2, s) => { b2.dodaj(kula(0.18), c1); for (const k of [-1, 1]) { b2.dodaj(stozek(0.08, 0.26, 4), c1, [k * 0.12, 0.2, 0]).dodaj(stozek(0.025, 0.09, 4), "#ffffff", [k * 0.05, -0.12, 0.15], [Math.PI, 0, 0]); s.dodaj(kula(0.045, 0), w.oczy || "#ff3d30", [k * 0.08, 0.03, 0.16]); } if (w.glowa) KSZTALT_GLOWY[w.glowa](b2, s, ZLOTO, w.oczy, 0.18); }],
      ["skrzydloL", "korpus", [0.16, 0.08, 0], skrzydlo(1)], ["skrzydloP", "korpus", [-0.16, 0.08, 0], skrzydlo(-1)],
    ];
  },
  duch(w) {
    const magia = w.oczy;
    const reka = (k) => (b2) => b2.dodaj(stozek(0.13, 0.62, 6), w.kolor, [k * 0.04, -0.24, 0.06], [0.2, 0, k * 0.12]).dodaj(kula(0.08, 0), w.twarz, [k * 0.06, -0.52, 0.1]);
    return [
      ["korpus", "", [0, 0.95, 0], (b2) => { b2.dodaj(walec(0.24, 0.4, 0.75, 8), w.kolor, [0, 0.12, 0], [], [1, 1, 0.8]); for (let i = 0; i < 6; i++) b2.dodaj(stozek(0.14, 0.5, 4), w.kolor, [Math.sin(i * 1.05) * 0.25, -0.42, Math.cos(i * 1.05) * 0.2], [Math.PI, 0, 0]); if (w.obszycie) b2.dodaj(walec(0.27, 0.3, 0.08, 8), w.obszycie, [0, 0.3, 0], [], [1, 1, 0.82]); }],
      ["glowa", "korpus", [0, 0.68, 0.02], (b2, s) => { b2.dodaj(kula(0.28), w.kolor, [0, 0.02, -0.05]).dodaj(kula(0.21), w.twarz, [0, 0, 0.1]); for (const k of [-1, 1]) (w.oczy < "#5" ? b2 : s).dodaj(kula(0.05, 0), w.oczy, [k * 0.08, 0.03, 0.29], [], [1, 1.4, 0.6]); if (w.glowa) KSZTALT_GLOWY[w.glowa](b2, s, w.czapka || ZLOTO, magia, 0.25); }],
      ["rekaL", "korpus", [0.29, 0.42, 0], reka(1)], ["rekaP", "korpus", [-0.29, 0.42, 0], reka(-1)],
      ...(w.bron ? [["bron", "rekaP", [-0.06, -0.52, 0.1], (b2, s) => KSZTALT_BRONI[w.bron](b2, s, STAL, magia)]] : []),
      ...(w.druga ? [["druga", "rekaL", [0.06, -0.5, 0.1], (b2, s) => KSZTALT_DRUGIEJ[w.druga](b2, s, STAL, magia)]] : []),
    ];
  },
  golem(w) {
    const c1 = w.kolor, c2 = w.kolor2;
    const reka = (k) => (b2, s) => { b2.dodaj(kostka(0.3, 0.42, 0.32), c2, [k * 0.06, -0.14, 0]).dodaj(kostka(0.38, 0.46, 0.4), c1, [k * 0.08, -0.6, 0.04]); if (w.ogien) s.dodaj(kostka(0.4, 0.06, 0.42), w.blask, [k * 0.08, -0.46, 0.04]); };
    const noga = (b2) => b2.dodaj(kostka(0.32, 0.5, 0.36), c2, [0, -0.25, 0]).dodaj(kostka(0.36, 0.16, 0.44), c1, [0, -0.48, 0.03]);
    return [
      ["korpus", "", [0, 0.58, 0], (b2, s) => {
        b2.dodaj(new THREE.DodecahedronGeometry(0.56), c1, [0, 0.55, 0], [0.3, 0.4, 0], [1.1, 0.95, 0.85]).dodaj(kostka(0.62, 0.34, 0.46), c2, [0, 0.12, 0]);
        s.dodaj(new THREE.OctahedronGeometry(0.15), w.blask, [0, 0.58, 0.47]);
        if (w.mech) for (const [x, z] of [[0.3, 0.1], [-0.25, -0.15], [0.05, -0.3]]) b2.dodaj(kula(0.17, 0), "#6f9a4a", [x, 1, z], [], [1.2, 0.45, 1]);
        if (w.koral) for (const [x, z, k] of [[0.35, 0, -0.5], [-0.35, 0, 0.5], [0.15, -0.3, -0.2], [-0.2, -0.25, 0.3]]) b2.dodaj(stozek(0.09, 0.6, 5), w.koral, [x, 1.15, z], [0, 0, k]);
        if (w.ogien) for (let i = 0; i < 5; i++) s.dodaj(stozek(0.13, 0.5 + (i % 2) * 0.2, 4), i % 2 ? "#ffd257" : "#ff7a2c", [-0.36 + i * 0.18, 1.12, -0.12]);
      }],
      ["glowa", "korpus", [0, 1.1, 0.18], (b2, s) => { b2.dodaj(kostka(0.4, 0.34, 0.36), c1, [0, 0.06, 0]).dodaj(kostka(0.44, 0.1, 0.4), c2, [0, 0.2, 0]); for (const k of [-1, 1]) s.dodaj(kostka(0.09, 0.06, 0.05), w.blask, [k * 0.1, 0.07, 0.19]); }],
      ["rekaL", "korpus", [0.66, 0.78, 0], reka(1)], ["rekaP", "korpus", [-0.66, 0.78, 0], reka(-1)],
      ["nogaL", "", [0.24, 0.58, 0], noga], ["nogaP", "", [-0.24, 0.58, 0], noga],
      ...(w.bron ? [["bron", "rekaP", [-0.08, -0.7, 0.1], (b2, s) => KSZTALT_BRONI[w.bron](b2, s, w.metal || STAL, w.blask)]] : []),
    ];
  },
  smok(w) {
    const c1 = w.kolor, c2 = w.kolor2, sz = w.skrzydla || 1;
    const noga = (b2) => { b2.dodaj(walec(0.17, 0.12, 0.55), c1, [0, -0.22, 0]).dodaj(kostka(0.26, 0.14, 0.38), c2, [0, -0.5, 0.06]); for (const x of [-0.08, 0, 0.08]) b2.dodaj(stozek(0.035, 0.14, 4), w.kolce, [x, -0.52, 0.28], LEZY); };
    const skrzydlo = (k) => (b2) => { b2.dodaj(plyta([[0, 0], [0.7, 0.75], [1.7, 0.6], [1.45, 0.15], [1.05, 0.2], [0.85, -0.2], [0.45, -0.05]].map(([x, y]) => [x * k * sz, y * sz]), 0.035), c2, [], [-1.05, 0, 0]).dodaj(walec(0.05, 0.03, 1.05 * sz, 5), c1, [k * 0.36 * sz, 0.2 * sz, -0.34 * sz], [-1.05, 0, -k * 0.75]); };
    return [
      ["korpus", "", [0, 0.82, 0], (b2, s) => { b2.dodaj(kula(0.55, 2), c1, [0, 0.1, 0], [], [0.85, 0.85, 1.3]).dodaj(kula(0.45), w.brzuch, [0, -0.05, 0.12], [], [0.8, 0.8, 1.3]); for (let i = 0; i < 5; i++) b2.dodaj(stozek(0.08, 0.26, 4), w.kolce, [0, 0.62 - Math.abs(i - 2) * 0.05, 0.4 - i * 0.22], [-0.3, 0, 0]); if (w.runy) for (const [x, z] of [[0.42, 0.2], [-0.42, 0.2], [0.42, -0.2], [-0.42, -0.2]]) s.dodaj(kula(0.07, 0), w.runy, [x, 0.25, z]); }],
      ["glowa", "korpus", [0, 0.4, 0.55], (b2, s) => {
        for (let i = 0; i < 4; i++) b2.dodaj(kula(0.24 - i * 0.02), c1, [0, i * 0.17, i * 0.14]).dodaj(kula(0.18 - i * 0.02), w.brzuch, [0, i * 0.17 - 0.04, i * 0.14 + 0.09]);
        b2.dodaj(kula(0.25), c1, [0, 0.72, 0.58]).dodaj(kostka(0.24, 0.16, 0.42), c1, [0, 0.68, 0.86]).dodaj(kostka(0.2, 0.07, 0.36), w.brzuch, [0, 0.56, 0.84]);
        for (const k of [-1, 1]) { s.dodaj(kula(0.055, 0), w.oczy, [k * 0.17, 0.8, 0.72]); b2.dodaj(stozek(0.03, 0.1, 4), "#ffffff", [k * 0.09, 0.58, 1.02], [Math.PI, 0, 0]); for (let i = 0; i < (w.rogi || 2) / 2; i++) b2.dodaj(stozek(0.07, 0.42, 5), w.kolce, [k * (0.14 + i * 0.07), 0.95 - i * 0.1, 0.4], [-0.9, 0, -k * 0.3]); }
      }],
      ["ogon", "korpus", [0, 0, -0.6], (b2) => { for (let i = 0; i < 6; i++) b2.dodaj(kula(0.28 - i * 0.04), c1, [0, -i * 0.06, -i * 0.24]); b2.dodaj(stozek(0.13, 0.34, 4), w.kolce, [0, -0.34, -1.5], [-Math.PI / 2, 0, 0]); }],
      ["nogaL", "", [0.34, 0.6, 0.35], noga], ["nogaP", "", [-0.34, 0.6, 0.35], noga], ["nogaTP", "", [-0.34, 0.6, -0.4], noga], ["nogaTL", "", [0.34, 0.6, -0.4], noga],
      ["skrzydloL", "korpus", [0.3, 0.42, 0], skrzydlo(1)], ["skrzydloP", "korpus", [-0.3, 0.42, 0], skrzydlo(-1)],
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
function skrzydla(kolor, s, miejsce) {
  return [1, -1].map((k) => [k > 0 ? "skrzydloL" : "skrzydloP", "korpus", [miejsce[0] + k * 0.06, miejsce[1], miejsce[2]], (b2) => b2.dodaj(plyta([[0, 0], [0.5, 0.55], [1, 0.62], [0.8, 0.2], [0.85, -0.1], [0.55, -0.15], [0.5, -0.45], [0.2, -0.3]].map(([x, y]) => [x * k * s, y * s]), 0.03), kolor)]);
}

// ---------- Składanie i ruch ----------

const gotoweSiatki = new Map();
function czesciModelu(klucz, [rodzaj, wyglad]) {
  if (!gotoweSiatki.has(klucz)) gotoweSiatki.set(klucz, BUDOWY[rodzaj](wyglad).map(([nazwa, nad, miejsce, rysuj]) => {
    const b2 = new Bryla(), s = new Bryla();
    rysuj(b2, s);
    return { nazwa, nad, miejsce, siatka: b2.siatka(), swiatlo: s.siatka() };
  }));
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
  return { grupa, srodek, czesci, bryly, rodzaj: wyglad[0], wyglad: wyglad[1], faza: Math.random() * 6 };
}
const blysnij = (model, biale) => { for (const m of model.bryly) m.material = biale ? MATERIAL_TRAFIENIA : MATERIAL_POSTACI; };

// ruch: { t: czas, idzie: 0..1, atak: 0..1 albo -1, rodzaj: "ciecie" | "strzal" | "czar", ktory, zamach: 0..1, ogluszony, pada: 0..1, przewrot: 0..1 albo -1 }
function ruszModel(model, r) {
  const c1 = model.czesci, t = r.t + model.faza, krok = Math.sin(t * 10) * 0.75 * r.idzie, lata = ["nietoperz", "duch", "zywaKsiega", "wielkieOko"].includes(model.rodzaj);
  const y = c1.korpus.userData.baza.y;
  c1.korpus.position.y = y + (lata ? Math.sin(t * 2.4) * 0.12 : Math.abs(Math.sin(t * 10)) * 0.05 * r.idzie + Math.sin(t * 2) * 0.012);
  c1.korpus.rotation.set((model.wyglad.garb || 0) * 0.12 + r.idzie * 0.1, 0, 0);
  if (c1.glowa) c1.glowa.rotation.set(r.ogluszony ? 0.4 : 0, r.ogluszony ? Math.sin(t * 5) * 0.5 : Math.sin(t * 0.9) * 0.12, r.ogluszony ? Math.sin(t * 4) * 0.3 : 0);
  if (c1.nogaL) {
    const pajak = ["pajak", "skorpion"].includes(model.rodzaj);
    c1.nogaL.rotation.set(pajak ? krok * 0.12 : krok, pajak ? krok * 0.3 : 0, 0);
    c1.nogaP.rotation.set(pajak ? -krok * 0.12 : -krok, pajak ? -krok * 0.3 : 0, 0);
    if (c1.nogaTL) { c1.nogaTL.rotation.x = -krok; c1.nogaTP.rotation.x = krok; }
  }
  if (c1.skrzydloL) {
    const m = lata ? Math.sin(t * (model.rodzaj === "zywaKsiega" ? 8 : 13)) * 0.6 : Math.sin(t * 2.2) * 0.16 + 0.1;
    c1.skrzydloL.rotation.z = m; c1.skrzydloP.rotation.z = -m;
  }
  if (c1.ogon) c1.ogon.rotation.set(0, Math.sin(t * 3.2) * 0.3, 0);
  if (c1.plaszcz) c1.plaszcz.rotation.x = 0.1 + r.idzie * 0.45 + Math.sin(t * 3) * 0.05;
  if (c1.rekaL) {
    c1.rekaL.rotation.set(-krok * 0.7 - 0.12, 0, 0.1);
    c1.rekaP.rotation.set(krok * 0.7 - 0.12, 0, -0.1);
  }
  if (c1.lydkaL) {
    const f = Math.cos(t * 10) * r.idzie;
    c1.lydkaL.rotation.x = 0.06 + Math.max(0, -f) * 1.15 + r.idzie * 0.12;
    c1.lydkaP.rotation.x = 0.06 + Math.max(0, f) * 1.15 + r.idzie * 0.12;
    c1.przedramieL.rotation.x = -0.28 - r.idzie * 0.65;
    c1.przedramieP.rotation.x = -0.28 - r.idzie * 0.5;
  }
  if (c1.bron) c1.bron.rotation.set(0.6 + r.idzie * 0.4, 0, 0);
  if (c1.luk) c1.luk.rotation.set(0.6, 0, 0);
  const a = r.atak;
  if (c1.przedramieP && (r.zamach > 0 || a >= 0)) { c1.przedramieP.rotation.x = r.rodzaj === "strzal" && a >= 0 ? -0.9 + a * 0.6 : -0.35 * (1 - Math.max(0, a)); c1.przedramieL.rotation.x = r.rodzaj === "strzal" && a >= 0 ? 0 : -0.35; if (c1.bron) c1.bron.rotation.x = 0.35; }
  if (r.zamach > 0) {
    // Wróg zbiera się do ciosu.
    c1.korpus.rotation.x -= r.zamach * 0.3;
    if (c1.rekaP) c1.rekaP.rotation.x = -2.6 * r.zamach;
    if (c1.rekaL && !c1.bron) c1.rekaL.rotation.x = -2.6 * r.zamach;
    if (!c1.rekaP) model.srodek.position.z = -0.25 * r.zamach;
  } else if (a >= 0) {
    const machniecie = a < 0.3 ? a / 0.3 : 1 - (a - 0.3) / 0.7, f = Math.sin(Math.min(1, a * 1.15) * Math.PI);
    if (r.rodzaj === "strzal") {
      if (c1.rekaL) c1.rekaL.rotation.set(-1.5, 0, 0.05);
      if (c1.rekaP) c1.rekaP.rotation.set(-1.45, a < 0.4 ? -0.3 - a : -0.3, 0);
      if (c1.luk) c1.luk.rotation.x = 1.5;
      c1.korpus.rotation.y = -0.35;
    } else if (r.rodzaj === "czar") {
      if (c1.rekaP) c1.rekaP.rotation.set(-1.2 - f * 1.1, 0, 0);
      if (c1.rekaL) c1.rekaL.rotation.set(-0.8 - f * 1.4, 0, 0.3);
      if (c1.bron) c1.bron.rotation.x = 0.9 - f * 0.6;
    } else if (r.rodzaj === "wir") {
      if (c1.rekaP) { c1.rekaP.rotation.set(-1.5, 0, -1.1); c1.rekaL.rotation.set(-1.5, 0, 1.1); }
    } else {
      const strona = r.ktory % 2 ? -1 : 1, reka = r.ktory % 2 && c1.druga && !c1.druga.userData.tarcza ? c1.rekaL : c1.rekaP;
      c1.korpus.rotation.y = strona * (machniecie * 0.9 - 0.4) * 0.9;
      c1.korpus.rotation.x += f * 0.2;
      if (reka) reka.rotation.set(a < 0.3 ? -2.5 * machniecie : -2.5 + (a - 0.3) * 3.1, 0, 0);
      if (!c1.rekaP) model.srodek.position.z = f * 0.45;
    }
  } else if (!c1.rekaP) model.srodek.position.z = 0;
  model.srodek.rotation.set(0, r.rodzaj === "wir" && a >= 0 ? a * Math.PI * 4 : 0, 0);
  model.srodek.position.y = 0;
  if (r.przewrot >= 0) {
    model.srodek.rotation.x = r.przewrot * Math.PI * 2;
    model.srodek.position.y = Math.sin(r.przewrot * Math.PI) * 0.5 + 0.55 * (1 - Math.cos(r.przewrot * Math.PI * 2)) / 2;
  }
  if (r.pada > 0) {
    model.srodek.rotation.x = -Math.min(1, r.pada * 2.2) * Math.PI / 2;
    model.srodek.position.y = 0.15 * Math.min(1, r.pada * 2.2) - Math.max(0, r.pada - 0.6) * 1.8;
  }
}

// Wygląd bohatera wynika z założonego sprzętu.
const kolorSprzetu = (p) => barwa(TKANINY[p.typ] || STAL, BARWY_JAKOSCI[p.jakosc] || STAL, BARWY_JAKOSCI[p.jakosc] ? 0.55 : 0).getStyle();
function wygladBohatera(p) {
  const [rodzaj, podstawa] = WYGLADY[p.klasa], w = { ...podstawa }, e = p.ekwipunek;
  if (e.bron) Object.assign(w, { bron: e.bron.typ, metal: ["luk", "krotkiLuk"].includes(e.bron.typ) ? barwa("#a8703c", BARWY_JAKOSCI[e.bron.jakosc] || "#a8703c", 0.5).getStyle() : kolorSprzetu(e.bron) });
  if (e.druga) Object.assign(w, { druga: e.druga.typ, metalDrugiej: kolorSprzetu(e.druga) });
  if (e.druga?.typ === "plaszcz") w.plaszcz = kolorSprzetu({ typ: "kaptur", jakosc: e.druga.jakosc });
  if (e.glowa) Object.assign(w, { glowa: e.glowa.typ, czapka: kolorSprzetu(e.glowa) });
  if (e.zbroja) Object.assign(w, { zbroja: e.zbroja.typ, pancerz: kolorSprzetu(e.zbroja) });
  if (e.rekawice) w.rekawice = kolorSprzetu(e.rekawice);
  if (e.buty) w.buty = barwa("#6e4a30", kolorSprzetu(e.buty), 0.5).getStyle();
  if (e.amulet) w.symbol = BARWY_JAKOSCI[e.amulet.jakosc] || ZLOTO;
  return [rodzaj, w];
}
function modelBohatera(p, skala = 1) {
  const wyglad = wygladBohatera(p), m = zbudujModel("bohater|" + JSON.stringify(wyglad), wyglad, skala);
  if (m.czesci.druga && !["piesci", "szpon"].includes(wyglad[1].bron) && KSZTALT_DRUGIEJ[wyglad[1].druga]) m.czesci.druga.userData.tarcza = true;
  return m;
}
