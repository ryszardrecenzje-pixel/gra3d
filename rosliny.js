// Rośliny i skały: drzewa z listowiem, świerki, krzewy, paprocie, kwiaty, trzciny oraz trawa rosnąca wokół bohatera.

// Zbiera małe płatki z fakturą liści w jedną siatkę. Światło pada na nie tak, jakby korona była kulą.
class Listowie {
  constructor() { this.p = []; this.n = []; this.k = []; this.uv = []; }
  platek(x, y, z, s, [rx, ry, rz], kolor, [sx, sy, sz], jasnosc = 1, dol = 0.5) {
    const m = new THREE.Euler(rx, ry, rz, "YXZ"), k = barwa(kolor).multiplyScalar(jasnosc), rogi = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const w = new THREE.Vector3(u * s * 0.5, (v + 1 - dol * 2) * s * 0.5, 0).applyEuler(m); return [w.x + x, w.y + y, w.z + z, (u + 1) / 2, (v + 1) / 2]; });
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [a, b2, c1, u, v] = rogi[i], n = new THREE.Vector3(a - sx, (b2 - sy) * 0.9 + 0.35, c1 - sz).normalize();
      this.p.push(a, b2, c1); this.n.push(n.x, n.y, n.z); this.uv.push(u, v); this.k.push(k.r, k.g, k.b);
    }
  }
  // Kłąb liści wokół punktu.
  klab(los, x, y, z, r, ile, s, kolor, srodek) {
    for (let i = 0; i < ile; i++) {
      const a = los() * 6.3, h = los() * 2 - 1, q = Math.sqrt(1 - h * h), d = r * (0.55 + los() * 0.5);
      this.platek(x + Math.cos(a) * q * d, y + h * d * 0.8, z + Math.sin(a) * q * d, s * (0.75 + los() * 0.5), [los() * 6.3, los() * 6.3, los() * 6.3], kolor, srodek, 0.62 + 0.42 * (h * 0.5 + 0.5) + los() * 0.16);
    }
    return this;
  }
  siatka() {
    const g = new THREE.BufferGeometry();
    for (const [n, dane, ile] of [["position", this.p, 3], ["normal", this.n, 3], ["color", this.k, 3], ["uv", this.uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(dane, ile));
    g.computeBoundingSphere();
    return g;
  }
}
// Walec między dwoma punktami: pnie i gałęzie.
function rura(b2, p1, p2, r1, r2, kolor, n = 7) {
  const a = new THREE.Vector3(...p1), k = new THREE.Vector3(...p2).sub(a), dl = k.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), k.clone().normalize()));
  return b2.dodaj(new THREE.CylinderGeometry(r2, r1, dl, n, 1, true), kolor, [a.x + k.x / 2, a.y + k.y / 2, a.z + k.z / 2], [e.x, e.y, e.z]);
}
// Głaz: kula powyginana szumem, z lekko widocznymi krawędziami.
function glaz(r, ziarno = 1, detal = 2) {
  const g = kulista(r, detal).toNonIndexed(), p = g.attributes.position, v = new THREE.Vector3(), s = (a, b2, c1) => Math.sin(a * 1.9 + ziarno) * Math.cos(b2 * 2.3 + ziarno * 1.7) + 0.6 * Math.sin(c1 * 3.7 + a * 2.1 + ziarno * 2.9) + 0.3 * Math.sin(b2 * 7 + c1 * 5 + ziarno);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).divideScalar(r); const d = 1 + 0.17 * s(v.x, v.y, v.z); p.setXYZ(i, v.x * d * r, v.y * d * r, v.z * d * r); }
  const gladkie = g.attributes.normal.array.slice();
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let i = 0; i < n.array.length; i++) n.array[i] = n.array[i] * 0.6 + gladkie[i] * 0.4;
  return g;
}

function pienZGaleziami(b2, los, wysoko, r, kora, ileGalezi) {
  const kx = (los() - 0.5) * 0.5, kz = (los() - 0.5) * 0.5, szczyt = [kx, wysoko, kz], srodek = [kx * 0.3 + (los() - 0.5) * 0.2, wysoko * 0.5, kz * 0.3], konce = [szczyt];
  rura(b2, [0, -0.2, 0], srodek, r * 1.25, r * 0.8, kora, 9); rura(b2, srodek, szczyt, r * 0.8, r * 0.4, kora, 9);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + los(); rura(b2, [Math.cos(a) * r * 2.3, -0.1, Math.sin(a) * r * 2.3], [0, 0.5, 0], r * 0.3, r * 0.5, kora, 5); }
  for (let i = 0; i < ileGalezi; i++) {
    const a = i * 6.28 / ileGalezi + los() * 0.7, h = wysoko * (0.5 + los() * 0.35), dl = wysoko * (0.28 + los() * 0.16), k = [kx * h / wysoko + Math.cos(a) * dl, h + dl * (0.45 + los() * 0.4), kz * h / wysoko + Math.sin(a) * dl];
    rura(b2, [kx * h / wysoko, h, kz * h / wysoko], k, r * 0.42, r * 0.16, kora, 6);
    konce.push(k);
  }
  return konce;
}
const drzewoLisciaste = (ziarno, wysoko, r, kora, barwy, szer) => ({
  buduj: (b2) => { pienZGaleziami(b2, losowanie(ziarno), wysoko, r, kora, 6); },
  liscie: (l) => {
    const konce = pienZGaleziami(new Bryla(), losowanie(ziarno), wysoko, r, kora, 6), los = losowanie(ziarno + 99), srodek = [0, wysoko * 0.95, 0];
    konce.forEach(([x, y, z], i) => l.klab(los, x, y + (i ? 0.2 : 0.5), z, szer * (i ? 0.62 : 0.85), i ? 22 : 34, szer * 0.7, barwy[i % barwy.length], srodek));
  },
});
const swierkowy = (ziarno, wysoko, barwy) => ({
  buduj: (b2) => rura(b2, [0, -0.2, 0], [0, wysoko * 0.9, 0], 0.2, 0.05, "#5a4130", 8),
  liscie: (l) => {
    const los = losowanie(ziarno), pietra = 9;
    for (let i = 0; i < pietra; i++) {
      const t = i / (pietra - 1), y = 0.7 + t * (wysoko - 1.1), dl = 1.75 * (1 - t) ** 0.8 + 0.42, ile = Math.round(9 - t * 4);
      for (let j = 0; j < ile; j++) { const a = j * 6.28 / ile + i * 0.9 + los() * 0.3; l.platek(Math.sin(a) * 0.05, y + 0.12, Math.cos(a) * 0.05, dl * (0.9 + los() * 0.25), [Math.PI / 2 + 0.42 + los() * 0.15, 0, 0].map((x, q) => (q === 1 ? a : x)), barwy[j % barwy.length], [0, y - 0.8, 0], 0.55 + t * 0.35 + los() * 0.2, 0); }
    }
    l.platek(0, wysoko - 0.5, 0, 0.7, [Math.PI, 0.4, 0], barwy[0], [0, wysoko - 1, 0], 1, 1);
  },
});
const krzewiasty = (ziarno, r, barwy, ile = 26) => ({ liscie: (l) => { const los = losowanie(ziarno); for (const [x, z, q] of [[0, 0, 1], [0.55, 0.2, 0.75], [-0.5, -0.15, 0.8]]) l.klab(los, x * r, r * 0.62 * q, z * r, r * 0.7 * q, Math.round(ile / 1.8), r * 0.78, losowyZ(los, barwy), [0, 0, 0]); } });
const losowyZ = (los, lista) => lista[Math.floor(los() * lista.length)];

// ---------- Trawa wokół bohatera ----------

const ZIELEN = { kawalek: 13, gestosc: 3.4 };
let kepkaTrawy = null, kepkaKwiatow = null, lany = new Map();
function kepka(kwiat) {
  const p = [], n = [], k = [], los = losowanie(kwiat ? 3 : 8), punkt = (x, y, z, j, b2 = [j, j, j]) => { p.push(x, y, z); n.push(0, 1, 0); k.push(...b2); };
  for (let i = 0; i < (kwiat ? 3 : 6); i++) {
    const a = los() * 6.3, d = los() * 0.32, x = Math.cos(a) * d, z = Math.sin(a) * d, h = (kwiat ? 0.36 : 0.32) + los() * 0.3, q = los() * 6.3, sx = Math.cos(q) * (kwiat ? 0.012 : 0.036), sz = Math.sin(q) * (kwiat ? 0.012 : 0.036), gx = Math.cos(a) * h * 0.4 + (los() - 0.5) * 0.12, gz = Math.sin(a) * h * 0.4 + (los() - 0.5) * 0.12, zi = kwiat ? [0.12, 0.3, 0.06] : null, s = 0.62;
    punkt(x - sx, 0, z - sz, 0.5, zi || undefined); punkt(x + sx, 0, z + sz, 0.5, zi || undefined); punkt(x + gx * 0.35 + sx * s, h * 0.6, z + gz * 0.35 + sz * s, 0.95, zi || undefined);
    punkt(x - sx, 0, z - sz, 0.5, zi || undefined); punkt(x + gx * 0.35 + sx * s, h * 0.6, z + gz * 0.35 + sz * s, 0.95, zi || undefined); punkt(x + gx * 0.35 - sx * s, h * 0.6, z + gz * 0.35 - sz * s, 0.95, zi || undefined);
    punkt(x + gx * 0.35 - sx * s, h * 0.6, z + gz * 0.35 - sz * s, 0.95, zi || undefined); punkt(x + gx * 0.35 + sx * s, h * 0.6, z + gz * 0.35 + sz * s, 0.95, zi || undefined); punkt(x + gx, h, z + gz, 1.35, zi || undefined);
    if (kwiat) for (let j = 0; j < 5; j++) { const b2 = j * 1.257, c1 = b2 + 0.9, r = 0.075; punkt(x + gx, h + 0.01, z + gz, 0, [1.4, 1.1, 0.35]); punkt(x + gx + Math.cos(b2) * r, h + 0.03, z + gz + Math.sin(b2) * r, 1.3); punkt(x + gx + Math.cos(c1) * r, h + 0.03, z + gz + Math.sin(c1) * r, 1.3); }
  }
  const g = new THREE.BufferGeometry();
  for (const [nazwa, dane] of [["position", p], ["normal", n], ["color", k]]) g.setAttribute(nazwa, new THREE.Float32BufferAttribute(dane, 3));
  return g;
}
const BARWY_KWIATOW = { poludnie: ["#ffffff", "#ffd84a", "#ff7a8a", "#8a9aff", "#e08aff"], polnoc: ["#ffffff", "#a8c8ff"], zaswiaty: ["#e0a8ff", "#ff9ad8", "#a8fff0"], gwiazdy: ["#ffe9a0", "#8ff0ff"], glebia: ["#ff9ab0", "#ffd86a", "#8ff0ff"] };
// Trawa powstaje kawałkami tylko w pobliżu bohatera, a dalekie kawałki znikają.
function lan(i, j) {
  const los = losowanie(i * 7919 + j * 104729 + 17), B = ZIELEN.kawalek, trawa = [], kwiaty = [], kolor = new THREE.Color(), gestosc = ZIELEN.gestosc * (ustawienia.oszczednie ? 0.3 : ustawienia.prosto ? 0.5 : 1);
  for (let q = 0; q < B * B * gestosc; q++) {
    const x = (i + los()) * B, z = (j + los()) * B, l1 = los(), l2 = los(), l3 = los(), ile = miejsce.porost(x, z, kolor);
    if (l1 > ile || Math.hypot(x, z) > miejsce.granica + 12) continue;
    // Kwiaty rosną kępami.
    const kwiat = l2 < 0.22 * smukle(0.3, 0.75, Math.sin(x * 0.19 + 3) * Math.cos(z * 0.23) + 0.1);
    (kwiat ? kwiaty : trawa).push([x, miejsce.wysokosc(x, z) - 0.03, z, (0.8 + l3 * 0.75) * (0.7 + 0.3 * Math.min(1, ile)), los() * 6.3, kwiat ? losowyZ(los, BARWY_KWIATOW[miejsce.kraina]) : kolor.clone().multiplyScalar(0.95 + los() * 0.5)]);
  }
  const m = new THREE.Matrix4(), obrot = new THREE.Quaternion(), os = new THREE.Vector3(0, 1, 0);
  return [[kepkaTrawy ||= kepka(false), trawa], [kepkaKwiatow ||= kepka(true), kwiaty]].filter(([, l]) => l.length).map(([g, l]) => {
    const s = new THREE.InstancedMesh(g, MATERIAL_TRAWY, l.length);
    l.forEach(([x, y, z, skala, kat, k], n) => { s.setMatrixAt(n, m.compose(new THREE.Vector3(x, y, z), obrot.setFromAxisAngle(os, kat), new THREE.Vector3(skala, skala, skala))); s.setColorAt(n, kolor.set(k)); });
    s.receiveShadow = true; s.computeBoundingSphere(); zamroz(s);
    miejsce.grupa.add(s);
    return s;
  });
}
function ruszTrawe(x, z) {
  if (!miejsce?.porost) return;
  const B = ZIELEN.kawalek, R = WSPOLNE.zasiegTrawy.value, i0 = Math.floor(x / B), j0 = Math.floor(z / B), n = Math.ceil(R / B);
  let nowe = 0;
  for (const [k, l] of lany) if (Math.hypot((l.i + 0.5) * B - x, (l.j + 0.5) * B - z) > R + B * 2) { l.siatki.forEach((s) => { miejsce.grupa.remove(s); s.dispose(); }); lany.delete(k); }
  // Po kilka kawałków na klatkę, żeby gra się nie zacinała. Po wejściu do krainy od razu wszystkie.
  const naraz = lany.size ? 2 : 99;
  for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) {
    const k = i + "," + j;
    if (nowe >= naraz || lany.has(k) || Math.hypot((i + 0.5) * B - x, (j + 0.5) * B - z) > R + B * 0.75) continue;
    lany.set(k, { i, j, siatki: lan(i, j) }); nowe++;
  }
}
const zapomnijTrawe = () => { lany = new Map(); };
