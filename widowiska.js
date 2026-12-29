// Widowiska: jak wygląda każda umiejętność. Tu jest tylko obraz i ruch postaci, a obrażenia liczy walka.js.
// Klocki efektów są niżej, a opis każdej umiejętności w widowiska-lista.js.

// ---------- Kształty ----------

const zBryly = (rysuj) => { const b2 = new Bryla(); rysuj(b2); return b2.siatka(); };
const zBroni = (nazwa) => () => zBryly((b2) => KSZTALT_BRONI[nazwa](b2, b2, "#ffffff")); // ostrzem w stronę +z
// Cały model w jednej bryle, żeby pokazać go jako widmo.
function zModelu(wyglad, idzie = 0) {
  const model = zbudujModel("widmo|" + JSON.stringify(wyglad), wyglad), p = [], n = [], v = new THREE.Vector3(), mn = new THREE.Matrix3();
  model.faza = 0; ruszModel(model, { t: 0.16, idzie, atak: -1, zamach: 0, pada: 0, przewrot: -1, ktory: 0 });
  model.grupa.updateMatrixWorld(true);
  for (const m of model.bryly) {
    const g = m.geometry.toNonIndexed(); mn.getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < g.attributes.position.count; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m.matrixWorld); p.push(v.x, v.y, v.z); v.fromBufferAttribute(g.attributes.normal, i).applyMatrix3(mn).normalize(); n.push(v.x, v.y, v.z); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  return g;
}
const plaski = (punkty) => new THREE.ShapeGeometry(new THREE.Shape(punkty.map(([x, y]) => new THREE.Vector2(x, y))));
const KSZTALTY = {
  kula: () => new THREE.IcosahedronGeometry(1, 2),
  kopula: () => new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2),
  krata: () => new THREE.IcosahedronGeometry(1, 1),
  pierscien: () => new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2),
  obrecz: () => new THREE.TorusGeometry(1, 0.05, 6, 40).rotateX(Math.PI / 2),
  dysk: () => new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2),
  walec: () => new THREE.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, 0.5, 0),
  lej: () => new THREE.LatheGeometry([[0.16, 0], [0.24, 0.25], [0.4, 0.55], [0.66, 0.82], [1, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 22, 0, Math.PI * 1.5),
  promien: () => new THREE.ConeGeometry(0.1, 1, 6).translate(0, 0.9, 0).rotateX(Math.PI / 2), // ostrzem na zewnątrz, ku +z
  szczelina: () => plaski([[0, -1.15], [0.8, -0.45], [0.55, 0.1], [1, 0.4], [0, 1.15], [-0.6, 0.5], [-1, -0.1], [-0.45, -0.5]]).rotateX(-Math.PI / 2),
  sierp: () => { const p = []; for (let i = 0; i <= 18; i++) { const a = -1.25 + i / 18 * 2.5; p.push([Math.sin(a), Math.cos(a)]); } for (let i = 18; i >= 0; i--) { const a = -1.25 + i / 18 * 2.5, r = 1 - 0.34 * Math.cos(a / 1.25 * Math.PI / 2); p.push([Math.sin(a) * r, Math.cos(a) * r]); } return plaski(p).rotateX(Math.PI / 2); },
  kragRun: () => zBryly((b2) => { for (const [r, g] of [[1, 0.022], [0.84, 0.012], [0.42, 0.014]]) b2.dodaj(new THREE.TorusGeometry(r, g, 4, 44), "#ffffff", [], LEZY); for (let i = 0; i < 6; i++) { const a = i * 1.047; b2.dodaj(new THREE.BoxGeometry(0.02, 0.02, 1.455), "#ffffff", [Math.sin(a) * 0.42, 0, Math.cos(a) * 0.42], [0, a + Math.PI / 2, 0]).dodaj(new THREE.BoxGeometry(0.1, 0.02, 0.05), "#ffffff", [Math.sin(a + 0.5) * 0.92, 0, Math.cos(a + 0.5) * 0.92], [0, a + 0.5, 0]).dodaj(new THREE.BoxGeometry(0.03, 0.02, 0.12), "#ffffff", [Math.sin(a + 0.35) * 0.92, 0, Math.cos(a + 0.35) * 0.92], [0, a, 0]); } }),
  miecz: zBroni("miecz"), sztylet: () => zBryly((b2) => b2.dodaj(new THREE.ConeGeometry(0.09, 0.8, 4), "#ffffff", [0, 0, 0.4], LEZY, [1, 1, 0.4]).dodaj(new THREE.BoxGeometry(0.3, 0.06, 0.06), "#ffffff").dodaj(new THREE.BoxGeometry(0.06, 0.06, 0.3), "#ffffff", [0, 0, -0.17])),
  topor: zBroni("topor"), mlot: zBroni("mlot"), kosa: zBroni("kosa"), glewia: zBroni("glewia"),
  strzala: () => zBryly((b2) => b2.dodaj(new THREE.CylinderGeometry(0.025, 0.025, 1, 5), "#ffffff", [], LEZY).dodaj(new THREE.ConeGeometry(0.08, 0.24, 4), "#ffffff", [0, 0, 0.58], LEZY).dodaj(new THREE.BoxGeometry(0.17, 0.02, 0.22), "#ffffff", [0, 0, -0.42]).dodaj(new THREE.BoxGeometry(0.02, 0.17, 0.22), "#ffffff", [0, 0, -0.42])),
  kolec: () => new THREE.ConeGeometry(0.22, 1, 5).translate(0, 0.5, 0),
  krysztal: () => new THREE.CylinderGeometry(0, 0.2, 0.75, 6).translate(0, 0.625, 0).clone(),
  glaz: () => glaz(1, 7, 2),
  zebro: () => new THREE.TorusGeometry(0.6, 0.075, 6, 12, Math.PI * 0.62).rotateZ(-0.25),
  kosc: () => zBryly((b2) => { b2.dodaj(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 6), "#ffffff", [], LEZY); for (const z of [-0.47, 0.47]) for (const x of [-0.08, 0.08]) b2.dodaj(new THREE.IcosahedronGeometry(0.11, 1), "#ffffff", [x, 0, z]); }),
  wlocznia: () => zBryly((b2) => b2.dodaj(new THREE.CylinderGeometry(0.05, 0.03, 1.5, 6), "#ffffff", [0, 0, -0.2], LEZY).dodaj(new THREE.ConeGeometry(0.15, 0.6, 5), "#ffffff", [0, 0, 0.8], LEZY).dodaj(new THREE.ConeGeometry(0.08, 0.35, 4), "#ffffff", [0.14, 0, 0.45], [Math.PI / 2, 0, -0.5]).dodaj(new THREE.ConeGeometry(0.08, 0.35, 4), "#ffffff", [-0.14, 0, 0.45], [Math.PI / 2, 0, 0.5])),
  // Topór i młot o krótkim trzonku, ostrzem w stronę +z, do uderzeń z nieba.
  wielkiTopor: () => zBryly((b2) => { b2.dodaj(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 8), "#7a5230", [0, 0, 0], LEZY); for (const k of [-1, 1]) { const o = new THREE.Shape(); o.moveTo(0.04, -0.1); o.lineTo(0.5, -0.42); o.quadraticCurveTo(0.78, 0, 0.5, 0.42); o.lineTo(0.04, 0.1); b2.dodaj(new THREE.ExtrudeGeometry(o, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 1 }), "#ffffff", [0, 0.035, 0.42], [Math.PI / 2, 0, k > 0 ? 0 : Math.PI]); } }),
  wielkiMlot: () => zBryly((b2) => b2.dodaj(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 8), "#a08048", [0, 0, 0], LEZY).dodaj(kostka(0.85, 0.4, 0.4), "#ffffff", [0, 0, 0.5]).dodaj(kostka(0.1, 0.48, 0.48), "#d8b050", [0.3, 0, 0.5]).dodaj(kostka(0.1, 0.48, 0.48), "#d8b050", [-0.3, 0, 0.5])),
  niedzwiedz: () => zBryly((b2) => { const k = (x, y, z, r, s) => b2.dodaj(new THREE.IcosahedronGeometry(r, 2), "#ffffff", [x, y, z], [], s || [1, 1, 1]); k(0, 0.95, -0.35, 0.52, [1, 1, 1.15]); k(0, 1.1, 0.25, 0.5, [1, 1.1, 1]); k(0, 1.18, 0.85, 0.34); k(0, 1.08, 1.15, 0.18, [1, 0.8, 1.2]); k(0, 1.13, 1.34, 0.07); for (const x of [-0.24, 0.24]) { k(x, 1.46, 0.78, 0.12, [1, 1, 0.6]); for (const z of [-0.65, 0.4]) { rura(b2, [x * 1.25, 0.85, z], [x * 1.3, 0.12, z + 0.05], 0.2, 0.16, "#ffffff", 8); k(x * 1.3, 0.1, z + 0.14, 0.18, [1, 0.6, 1.3]); for (const p of [-0.09, 0, 0.09]) b2.dodaj(new THREE.ConeGeometry(0.03, 0.16, 4), "#3a3a3a", [x * 1.3 + p, 0.07, z + 0.42], LEZY); } } }),
  tygrys: () => zBryly((b2) => { const k = (x, y, z, r, s, c1 = "#ffffff") => b2.dodaj(new THREE.IcosahedronGeometry(r, 2), c1, [x, y, z], [], s || [1, 1, 1]); k(0, 0.82, -0.05, 0.3, [0.95, 1, 2.5]); k(0, 0.9, 0.5, 0.31, [1, 1.1, 1]); k(0, 1.08, 0.92, 0.25); k(0, 1, 1.12, 0.13, [1.2, 0.8, 1]); for (let i = 0; i < 7; i++) b2.dodaj(new THREE.TorusGeometry(0.305 - Math.abs(i - 3) * 0.012, 0.03, 4, 14, Math.PI * 1.1), "#1c1210", [0, 0.83, -0.62 + i * 0.19], [0, 0, -0.16]); for (const x of [-0.16, 0.16]) { k(x, 1.32, 0.86, 0.08); rura(b2, [x, 0.75, 0.5], [x, 0.4, 0.85], 0.13, 0.09, "#ffffff", 7); rura(b2, [x, 0.4, 0.85], [x, 0.3, 1.2], 0.09, 0.08, "#ffffff", 7); rura(b2, [x, 0.75, -0.6], [x, 0.42, -0.95], 0.15, 0.09, "#ffffff", 7); rura(b2, [x, 0.42, -0.95], [x, 0.14, -1.2], 0.09, 0.07, "#ffffff", 7); } rura(b2, [0, 0.9, -0.75], [0, 1.1, -1.25], 0.06, 0.05, "#ffffff", 6); rura(b2, [0, 1.1, -1.25], [0, 1.45, -1.45], 0.05, 0.05, "#1c1210", 6); }),
  czaszka: () => zBryly((b2) => { b2.dodaj(new THREE.IcosahedronGeometry(0.62, 2), "#ffffff", [0, 0.25, 0], [], [0.9, 0.95, 1]).dodaj(new THREE.BoxGeometry(0.62, 0.3, 0.5), "#ffffff", [0, -0.28, 0.2]); for (const x of [-0.23, 0.23]) b2.dodaj(new THREE.IcosahedronGeometry(0.17, 1), "#1a0a1c", [x, 0.18, 0.52]); b2.dodaj(new THREE.ConeGeometry(0.08, 0.18, 4), "#1a0a1c", [0, -0.05, 0.6]); for (let i = -2; i <= 2; i++) b2.dodaj(new THREE.BoxGeometry(0.02, 0.2, 0.04), "#1a0a1c", [i * 0.11, -0.32, 0.46]); }),
  piesc: () => zBryly((b2) => { b2.dodaj(kostka(0.72, 0.62, 0.6), "#ffffff"); for (let i = 0; i < 4; i++) b2.dodaj(kostka(0.17, 0.42, 0.26), "#ffffff", [-0.27 + i * 0.18, 0.06, 0.36]); b2.dodaj(kostka(0.2, 0.2, 0.46), "#ffffff", [0.4, -0.12, 0.2]).dodaj(new THREE.CylinderGeometry(0.21, 0.24, 0.3, 10), "#ffffff", [0, 0, -0.4], LEZY).dodaj(new THREE.TorusGeometry(0.24, 0.06, 6, 14), "#ffffff", [0, 0, -0.52]); }),
  platek: () => new THREE.SphereGeometry(0.5, 10, 6).scale(0.42, 0.08, 1).translate(0, 0, 0.5),
  ogniwo: () => new THREE.TorusGeometry(0.16, 0.045, 5, 10).scale(1, 1.5, 1).rotateX(Math.PI / 2),
  gwiazda: () => { const p = []; for (let i = 0; i < 8; i++) { const a = i * 0.785, r = i % 2 ? 0.2 : 1; p.push([Math.sin(a) * r, Math.cos(a) * r]); } return plaski(p); },
  krzyz: () => plaski([[-0.13, -1], [0.13, -1], [0.13, 0.2], [0.55, 0.2], [0.55, 0.46], [0.13, 0.46], [0.13, 1], [-0.13, 1], [-0.13, 0.46], [-0.55, 0.46], [-0.55, 0.2], [-0.13, 0.2]]),
  tarcza: () => zBryly((b2) => { const k = new THREE.Shape(); k.moveTo(0, -0.8); k.quadraticCurveTo(0.62, -0.35, 0.6, 0.55); k.quadraticCurveTo(0.3, 0.6, 0, 0.75); k.quadraticCurveTo(-0.3, 0.6, -0.6, 0.55); k.quadraticCurveTo(-0.62, -0.35, 0, -0.8); b2.dodaj(new THREE.ExtrudeGeometry(k, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), "#ffffff").dodaj(new THREE.BoxGeometry(0.1, 1.05, 0.1), "#ffffff", [0, 0.02, 0.12]).dodaj(new THREE.BoxGeometry(0.85, 0.1, 0.1), "#ffffff", [0, 0.2, 0.12]); }),
  skrzydlo: () => { const p = [[0, 0]]; for (let i = 0; i < 7; i++) { const a = 1.25 - i * 0.3, r = 2.1 - i * 0.2; p.push([Math.cos(a - 0.1) * r * 0.72, Math.sin(a - 0.1) * r * 0.72], [Math.cos(a) * r, Math.sin(a) * r]); } p.push([0.35, -0.6]); return plaski(p); },
  skrzydloSmoka: () => plaski([[0, 0], [0.7, 1.3], [2.3, 1.1], [1.9, 0.45], [1.75, -0.25], [1.3, 0.05], [1.05, -0.55], [0.65, -0.1], [0.25, -0.6]]),
  nietoperz: () => plaski([[0, -0.62], [0.2, -0.3], [0.32, -0.02], [0.52, -0.2], [0.62, 0.08], [0.86, -0.08], [0.8, 0.26], [1.02, 0.5], [0.5, 0.5], [0.14, 0.22], [0.16, 0.5], [0, 0.32], [-0.16, 0.5], [-0.14, 0.22], [-0.5, 0.5], [-1.02, 0.5], [-0.8, 0.26], [-0.86, -0.08], [-0.62, 0.08], [-0.52, -0.2], [-0.32, -0.02], [-0.2, -0.3]]),
  siec: () => zBryly((b2) => { for (let i = -3; i <= 3; i++) for (const k of [0, 1]) b2.dodaj(new THREE.BoxGeometry(...(k ? [0.03, 0.03, 2] : [2, 0.03, 0.03])), "#ffffff", k ? [i / 3, 0, 0] : [0, 0, i / 3]); }),
  butelka: () => new THREE.LatheGeometry([[0, 0], [0.24, 0], [0.3, 0.15], [0.25, 0.4], [0.09, 0.52], [0.09, 0.7], [0.13, 0.73], [0, 0.74]].map(([x, y]) => new THREE.Vector2(x, y)), 12),
  beben: () => zBryly((b2) => b2.dodaj(new THREE.CylinderGeometry(0.5, 0.36, 0.7, 14), "#a05a38").dodaj(new THREE.CylinderGeometry(0.52, 0.52, 0.08, 14), "#ffffff", [0, 0.36, 0])),
  kielich: () => new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.07, 0.1], [0.07, 0.4], [0.35, 0.55], [0.42, 1], [0.36, 1], [0.3, 0.6], [0, 0.52]].map(([x, y]) => new THREE.Vector2(x, y)), 14),
  oko: () => zBryly((b2) => b2.dodaj(new THREE.IcosahedronGeometry(0.6, 2), "#ffffff", [], [], [1.5, 0.75, 0.4]).dodaj(new THREE.IcosahedronGeometry(0.26, 1), "#1a0a1c", [0, 0, 0.2])),
  szczeki: () => zBryly((b2) => { b2.dodaj(new THREE.TorusGeometry(1, 0.07, 6, 20, Math.PI), "#8a8690", [], LEZY); for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.34; b2.dodaj(new THREE.ConeGeometry(0.08, 0.34, 4), "#d8d4dc", [Math.cos(a), 0.2, Math.sin(a)]); } }),
  drzewo: () => zBryly((b2) => { const g = (p, k, dl, r, ile) => { const q = [p[0] + Math.sin(k[0]) * Math.cos(k[1]) * dl, p[1] + Math.cos(k[0]) * dl, p[2] + Math.sin(k[0]) * Math.sin(k[1]) * dl]; rura(b2, p, q, r, r * 0.6, "#ffffff", 4); if (ile) for (let i = 0; i < 3; i++) g(q, [k[0] + 0.45 + (i % 2) * 0.25, k[1] + i * 2.1 + ile], dl * 0.68, r * 0.6, ile - 1); }; g([0, 0, 0], [0.05, 0], 2.1, 0.13, 3); }),
  wilk: () => zModelu(WYGLADY.wilk, 1), szkielet: () => zModelu(WYGLADY.sluga, 1), duszek: () => zModelu(WYGLADY.duszek), smok: () => zModelu(WYGLADY.smok, 1), smokKosci: () => zModelu(["smok", { kolor: KOSC, kolor2: KOSC, brzuch: KOSC, kolce: KOSC, oczy: "#7dff9a", skrzydla: 1.2, rogi: 4 }], 1), krolSmokow: () => zModelu(WYGLADY.prasmok, 1),
  golem: () => zModelu(WYGLADY.golem), przodek: () => zModelu(WYGLADY.krolCiszy, 1), smierc: () => zModelu(["czlowiek", { ...WYGLADY.krolCiszy[1], bron: "kosa" }]),
};
KSZTALTY.krysztal = () => { const g = new THREE.CylinderGeometry(0.17, 0.21, 0.6, 6).translate(0, 0.3, 0).toNonIndexed(), h = new THREE.ConeGeometry(0.17, 0.4, 6).translate(0, 0.8, 0).toNonIndexed(), w = new THREE.BufferGeometry(); for (const n of ["position", "normal"]) w.setAttribute(n, new THREE.Float32BufferAttribute([...g.attributes[n].array, ...h.attributes[n].array], 3)); return w; };
const gotoweKsztalty = {};
const ksztalt = (nazwa) => (gotoweKsztalty[nazwa] ||= KSZTALTY[nazwa]());

// ---------- Zjawy: wszystko, co pojawia się na chwilę ----------

const ILE_ZJAW = 170, zjawy = [], wolneMaterialy = { blask: [], swiatlo: [], lita: [], mgla: [] };
// Materiały wracają do ponownego użycia, żeby karta graficzna nie składała ich od nowa przy każdym ciosie.
function materialZjawy(typ) {
  return wolneMaterialy[typ].pop() || (typ === "mgla" ? new THREE.SpriteMaterial({ map: okragla(), transparent: true, depthWrite: false, fog: false })
    : typ === "lita" ? new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.55, flatShading: true, side: THREE.DoubleSide })
    : new THREE.MeshBasicMaterial({ blending: typ === "swiatlo" ? THREE.AdditiveBlending : THREE.NormalBlending, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, fog: false }));
}
// o: x, y, z, kat, skala (liczba albo [x, y, z]), czas, od (opóźnienie), krycie, typ ("blask" w pełnym kolorze, "swiatlo" rozjaśnia tło, "lita" bryła w świetle, "mgla" obłok), zar (własne światło litej bryły),
//    zanik(u), ruch(m, u, t), przy (postać, za którą zjawa się przesuwa), barwne (zostaw barwy kształtu)
function zjawa(nazwa, kolor, o = {}) {
  if (zjawy.length >= ILE_ZJAW) return;
  const typ = o.typ || "blask", mat = materialZjawy(typ), m = typ === "mgla" ? new THREE.Sprite(mat) : new THREE.Mesh(ksztalt(nazwa), mat);
  mat.color.set(kolor);
  if (typ === "lita") { mat.emissive.set(o.zarzy || kolor).multiplyScalar((o.zar ?? 0.25) * (o.barwne ? 0.35 : 1)); if (mat.vertexColors !== !!o.barwne) { mat.vertexColors = !!o.barwne; mat.needsUpdate = true; } m.castShadow = o.cien ?? false; }
  if (typ === "mgla") mat.blending = o.ciemna ? THREE.NormalBlending : THREE.AdditiveBlending;
  const s = o.skala ?? 1;
  m.position.set(o.x || 0, o.y || 0, o.z || 0); m.rotation.set(0, o.kat || 0, 0, "YXZ"); if (Array.isArray(s)) m.scale.set(...s); else m.scale.setScalar(s);
  m.renderOrder = o.pod ? 2 : typ === "lita" ? 1 : 3; m.visible = false; m.frustumCulled = false;
  scena.add(m);
  zjawy.push({ m, mat, typ, t: -(o.od || 0), czas: o.czas || 0.6, ruch: o.ruch, krycie: o.krycie ?? 0.8, zanik: o.zanik || (typ === "lita" ? trzymaj : gasnie), przy: o.przy, px: o.przy?.x, py: o.przy?.y, pz: o.przy?.z });
}
const gasnie = (u) => 1 - u, trzymaj = (u) => Math.min(1, (1 - u) * 4), rozblysk = (u) => Math.min(1, u * 6) * Math.min(1, (1 - u) * 2);
function ruszWidowiska(dt) {
  for (let i = zjawy.length - 1; i >= 0; i--) {
    const e = zjawy[i];
    if ((e.t += dt) < 0) continue;
    const u = Math.min(1, e.t / e.czas);
    if (u >= 1) { scena.remove(e.m); wolneMaterialy[e.typ].push(e.mat); zjawy.splice(i, 1); continue; }
    e.m.visible = true;
    if (e.przy) { e.m.position.x += e.przy.x - e.px; e.m.position.y += e.przy.y - e.py; e.m.position.z += e.przy.z - e.pz; e.px = e.przy.x; e.py = e.przy.y; e.pz = e.przy.z; }
    e.ruch?.(e.m, u, e.t);
    if (e.typ === "mgla") e.m.position.y = Math.max(e.m.position.y, grunt(e.m.position.x, e.m.position.z) + e.m.scale.y * 0.34); // żeby ziemia nie ucinała obłoku
    e.mat.opacity = Math.max(0, e.krycie * e.zanik(u));
  }
}
const przepedzZjawy = () => { for (const e of zjawy) { scena.remove(e.m); wolneMaterialy[e.typ].push(e.mat); } zjawy.length = 0; };

// Karta graficzna przygotowuje każdy rodzaj materiału przy pierwszym użyciu, a to zacina obraz. Dlatego przy wejściu do nowego miejsca pokazujemy po jednej niewidocznej drobince.
// Materiały ostrzeżeń powstają i znikają w trakcie walki. Te dwa zostają na zawsze, więc karta graficzna nie przygotowuje ich od nowa przy każdym ciosie.
const STALE_MATERIALY = [true, false].map((fog) => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.01, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, fog }));
let staleGotowe = false;
function rozgrzejWidowiska(x, y, z) {
  if (!staleGotowe) {
    staleGotowe = true;
    const siatka = new THREE.PlaneGeometry(0.001, 0.001), m = STALE_MATERIALY.map((material) => { const q = new THREE.Mesh(siatka, material); q.position.set(x, y, z); q.frustumCulled = false; scena.add(q); return q; });
    poCzasie(0.5, () => { m.forEach((q) => scena.remove(q)); siatka.dispose(); });
  }
  for (const typ of ["blask", "swiatlo", "lita", "mgla"]) for (const barwne of typ === "lita" ? [false, true] : [false]) zjawa(barwne ? "miecz" : "kula", "#ffffff", { typ, barwne, x, y, z, skala: 0.001, czas: 0.2, krycie: 0.01 });
}

// ---------- Klocki ----------

// m (miejsce ciosu): x, z, y (ziemia u celu), kat, bx, by, bz (bohater), za (za ile sekund cios trafi), nr (które uderzenie), b (bohater)
const los1 = (r) => (Math.random() - 0.5) * 2 * r, tyle = (ile) => (ustawienia.prosto || odciazenie ? Math.ceil(ile * (odciazenie > 1 ? 0.35 : 0.55)) : ile);
const przod = (m, d, bok = 0) => [m.bx + Math.sin(m.kat) * d + Math.cos(m.kat) * bok, m.bz + Math.cos(m.kat) * d - Math.sin(m.kat) * bok];
const srodek = (m, gdzie) => (gdzie === "ja" ? [m.bx, m.by, m.bz] : [m.x, m.y, m.z]);
const grunt = (x, z) => miejsce.wysokosc(x, z);
const wyjscie = (u) => 1 - (1 - u) ** 3;
const iskry = (m, kolory, ile, sila, gdzie, wys = 0.6) => poCzasie(m.za, () => { const [x, y, z] = srodek(m, gdzie); for (let i = 0; i < tyle(ile); i++) { const a = Math.random() * 6.3, s = sila * (0.35 + Math.random() * 0.65); czastka(x, y + wys, z, Math.cos(a) * s, Math.random() * sila * 0.8, Math.sin(a) * s, kolory[i % kolory.length], 0.4 + Math.random() * 0.45, 6); } });

// Przedmioty spadające z nieba.
function zNieba(m, co, { kolor, ile = 1, r = 0, skala = 1, wys = 11, lita = true, zar = 0.5, zostaje = 0.45, skos = 0, wiruje = 0, ogon = null, barwne, zarzy } = {}) {
  const wbite = { miecz: 0.75, sztylet: 0.7, strzala: 0.6, wlocznia: 1, wielkiTopor: 0.62, wielkiMlot: 0.7, kosa: 1, piesc: 0.35 }[co];
  for (let i = 0; i < tyle(ile); i++) {
    const a = i * 2.4, d = r * Math.sqrt((i + 0.5) / ile), x = m.x + (r ? Math.sin(a) * d : 0), z = m.z + (r ? Math.cos(a) * d : 0), y = grunt(x, z), op = ile > 1 ? Math.random() * 0.14 : 0, lot = Math.max(0.16, Math.min(0.42, m.za + 0.12)), czas = lot + zostaje, ost = !!wbite;
    zjawa(co, kolor, { x, z, y: y + wys, skala, czas, od: Math.max(0, m.za - lot) + op, typ: lita ? "lita" : "blask", zar, zarzy, barwne, kat: Math.random() * 6, krycie: 1, zanik: trzymaj, ruch: (o, u, t) => {
      const q = Math.min(1, t / lot), h = wys * (1 - q * q);
      o.position.set(x + skos * h * 0.4, y + h + (ost ? wbite * skala : co === "glaz" || co === "kula" || co === "krysztal" ? 0.25 * skala : 0), z);
      if (ost) o.rotation.set(Math.PI / 2 + skos * 0.35, ile > 1 ? 0 : 0.9, ile > 1 ? a : 0, "YXZ"); else if (wiruje && q < 1) o.rotation.x += 0.22 * wiruje;
      if (ogon && q < 1) for (let j = 0; j < 2; j++) czastka(o.position.x + los1(skala * 0.4), o.position.y + los1(skala * 0.3), z + los1(skala * 0.4), 0, 1.5, 0, ogon[j % ogon.length], 0.45, -1);
    } });
    if (i < 7) poCzasie(Math.max(0, m.za - lot) + op + lot, () => { for (let j = 0; j < 5; j++) czastka(x, y + 0.2, z, los1(3.5), 2 + Math.random() * 2, los1(3.5), kolor, 0.4, 8); });
  }
}
// Kolce, głazy i kości wyrastające z ziemi. uklad: "krag", "kupa", "linia", "promienie"
function zZiemi(m, co, { kolor, ile = 8, r = 2.4, skala = 1.2, uklad = "krag", lita = true, zar = 0.2, czas = 0.75, gdzie, pochyl = 0.45, barwne } = {}) {
  const [x0, , z0] = srodek(m, gdzie);
  for (let i = 0; i < tyle(ile); i++) {
    let x, z, op = 0, a = i / ile * 6.283 + (uklad === "kupa" ? i * 2 : 0), s = skala * (0.75 + Math.random() * 0.5);
    if (uklad === "linia") { const d = 1.5 + i / ile * r; [x, z] = przod(m, d, (i % 2 ? 1 : -1) * 0.35); op = i / ile * 0.3; a = m.kat + (i % 2 ? 1.2 : -1.2); }
    else if (uklad === "promienie") { const k = i % 5 * 1.257, d = 0.9 + Math.floor(i / 5) / Math.ceil(ile / 5) * r; x = x0 + Math.sin(k) * d; z = z0 + Math.cos(k) * d; op = d / r * 0.18; a = k; }
    else { const d = uklad === "kupa" ? r * Math.sqrt((i + 0.4) / ile) : r; x = x0 + Math.sin(a) * d; z = z0 + Math.cos(a) * d; if (uklad === "kupa") s *= 1.35 - 0.6 * i / ile; }
    zjawa(co, kolor, { x, z, y: grunt(x, z), kat: a, skala: 0.01, czas: czas + op, od: m.za + op - 0.06, typ: lita ? "lita" : "blask", zar, barwne, krycie: 1, cien: true, zanik: trzymaj, ruch: (o, u) => { const w = u < 0.18 ? wyjscie(u / 0.18) * 1.12 : u < 0.28 ? 1.12 - (u - 0.18) * 1.2 : u > 0.75 ? 1 - (u - 0.75) * 2.6 : 1; o.scale.set(s, s * Math.max(0.01, w), s); o.rotation.set(pochyl, a, 0, "YXZ"); } });
  }
  iskry(m, [kolor, "#8a7a68"], 14, 4, gdzie, 0.2);
}
// Przedmioty krążące wokół bohatera albo celu.
function krazy(m, co, { kolor, ile = 5, r = 1.3, wys = 1, skala = 0.5, czas = 1, obroty = 1, gdzie = "ja", lita = false, zar = 0.6, wznosi = 0, przodem = false, rosnie = 0, barwne } = {}) {
  const [x0, y0, z0] = srodek(m, gdzie), przy = gdzie === "ja" ? m.b : null, sx = przy ? () => [przy.x, przy.y, przy.z] : () => [x0, y0, z0];
  for (let i = 0; i < ile; i++) zjawa(co, kolor, { czas, skala: 0.01, typ: lita ? "lita" : "blask", zar, barwne, krycie: lita ? 1 : 0.8, zanik: rozblysk, ruch: (o, u) => { const [x, y, z] = sx(), a = i / ile * 6.283 + wyjscie(u) * obroty * 6.283, d = r + rosnie * u; o.position.set(x + Math.sin(a) * d, y + wys + wznosi * u, z + Math.cos(a) * d); o.rotation.set(0, przodem ? a + Math.PI / 2 : a, 0, "YXZ"); o.scale.setScalar(skala * Math.min(1, u * 6)); } });
}
function traba(m, { kolor = "#dcecf4", wys = 4.5, r = 1.9, czas = 0.9, gdzie, drugi = "#a8c4d4", iskier = ["#ffffff"] } = {}) {
  const [x, y, z] = srodek(m, gdzie), przy = gdzie === "ja" ? m.b : null;
  for (let i = 0; i < 4; i++) zjawa("lej", i % 2 ? drugi : kolor, { x, y, z, przy, kat: i * 1.57, skala: 0.1, czas, od: Math.max(0, m.za - 0.12), krycie: 0.34, zanik: rozblysk, ruch: (o, u, t) => { const s = wyjscie(Math.min(1, u * 3)); o.scale.set(r * (0.72 + i * 0.13) * s, wys * s * (1 - i * 0.05), r * (0.72 + i * 0.13) * s); o.rotation.y = i * 1.57 - t * (13 + i * 2); } });
  for (let i = 0; i < tyle(26); i++) poCzasie(m.za + i * czas * 0.025, () => { const a = Math.random() * 6.3, h = Math.random(), d = r * (0.25 + h * 0.8), c1 = przy || { x, y, z }; czastka(c1.x + Math.sin(a) * d, c1.y + h * wys, c1.z + Math.cos(a) * d, Math.cos(a) * 7, 2.2, -Math.sin(a) * 7, iskier[i % iskier.length], 0.4, -1); });
}
function krag(m, { kolor, r = 2.6, czas = 0.9, gdzie, obroty = 0.5, od = 0, wys = 0.12 } = {}) {
  const [x, y, z] = srodek(m, gdzie);
  zjawa("kragRun", kolor, { x, y: y + wys, z, przy: gdzie === "ja" ? m.b : null, skala: 0.1, czas, od, krycie: 0.95, zanik: rozblysk, ruch: (o, u) => { o.scale.setScalar(r * wyjscie(Math.min(1, u * 3))); o.rotation.y = u * obroty * 6.283; } });
}
// Cięcia: sierpy światła. nachylenia: przechył każdego z nich.
function ciecie(m, { kolor = "#ffffff", drugi = null, skala = 2.6, nachylenia = [0], gdzie = "ja", czas = 0.26, odstep = 0.07, wys = 1.05, wysunie = 0.6, obrot = 1.6 } = {}) {
  nachylenia.forEach((n, i) => {
    const [x, z] = gdzie === "ja" ? przod(m, 0.2) : [m.x, m.z], y = (gdzie === "ja" ? m.by : m.y) + wys, strona = i % 2 ? -1 : 1;
    for (const [k, s, kr] of [[kolor, 1, 0.9], [drugi || kolor, 0.86, 0.5]]) zjawa("sierp", k, { x, y, z, kat: m.kat, skala: skala * s, czas, od: Math.max(0, m.za - 0.05) + i * odstep, krycie: kr, zanik: rozblysk, ruch: (o, u) => { o.rotation.set(0, m.kat, n, "YXZ"); o.rotateY((0.5 - wyjscie(u)) * obrot * strona); o.position.set(x + Math.sin(m.kat) * wysunie * u, y, z + Math.cos(m.kat) * wysunie * u); } });
  });
}
// Przedmioty lecące przed siebie w wachlarzu.
function naprzod(m, co, { kolor, ile = 1, luk = 0, dl = 8, skala = 1, czas = 0.4, wys = 1, lita = false, zar = 0.6, odstep = 0, bok = 0, wiruje = 0, rosnie = 0, barwne, ogon, start = 0.8, krycie = 0.9 } = {}) {
  for (let i = 0; i < ile; i++) {
    const a = m.kat + (ile > 1 ? (i / (ile - 1) - 0.5) * luk : 0), b2 = bok * (i % 2 ? 1 : -1) * (0.5 + Math.random() * 0.5), x0 = m.bx + Math.cos(m.kat) * b2, z0 = m.bz - Math.sin(m.kat) * b2, h = wys + (bok ? los1(0.3) : 0);
    zjawa(co, kolor, { x: x0, y: m.by + h, z: z0, kat: a, skala, czas, od: Math.max(0, m.za - 0.04) + i * odstep, typ: lita ? "lita" : "blask", zar, barwne, krycie, zanik: trzymaj, ruch: (o, u) => { const d = start + (1 - (1 - u) ** 1.5) * (dl - start), x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d; o.position.set(x, m.by + h, z); if (wiruje) o.rotation.set(0, a + u * wiruje * 6.283, 0, "YXZ"); if (rosnie) o.scale.setScalar(skala * (1 + rosnie * u)); if (ogon) czastka(x, m.by + h, z, los1(0.6), 0.6, los1(0.6), ogon[Math.random() < 0.5 ? 0 : ogon.length - 1], 0.4, 0); } });
  }
}
function kopula(m, { kolor, r = 1.7, czas = 1.1, krata = false, gdzie = "ja", krycie = 0.3 } = {}) {
  const [x, y, z] = srodek(m, gdzie), przy = gdzie === "ja" ? m.b : null;
  zjawa("kopula", kolor, { x, y, z, przy, skala: 0.1, czas, krycie, zanik: rozblysk, ruch: (o, u) => { const s = r * wyjscie(Math.min(1, u * 4)); o.scale.set(s, s * 1.25, s); } });
  zjawa("obrecz", kolor, { x, y: y + 0.1, z, przy, skala: 0.1, czas, krycie: 0.9, zanik: rozblysk, ruch: (o, u) => { o.scale.setScalar(r * wyjscie(Math.min(1, u * 4))); o.position.y = (przy ? przy.y : y) + 0.1 + Math.sin(u * Math.PI) * r * 1.1; const q = Math.sqrt(Math.max(0.02, 1 - (Math.sin(u * Math.PI) * 0.88) ** 2)); o.scale.x *= q; o.scale.z *= q; } });
  if (krata) for (let i = 0; i < 6; i++) zjawa("tarcza", kolor, { czas, skala: 0.62, krycie: 0.7, zanik: rozblysk, ruch: (o, u) => { const a = i * 1.047 + u * 1.2, c1 = przy || { x, y, z }; o.position.set(c1.x + Math.sin(a) * r, c1.y + 0.95, c1.z + Math.cos(a) * r); o.rotation.y = a; } });
}
function fale(m, { kolor, ile = 2, r = 4.5, gdzie = "ja", czas = 0.55, odstep = 0.12, wys = 0.2 } = {}) {
  const [x, y, z] = srodek(m, gdzie);
  for (let i = 0; i < ile; i++) zjawa("obrecz", kolor, { x, y: y + wys, z, skala: 0.1, czas, od: m.za + i * odstep, krycie: 0.95, ruch: (o, u) => { const s = r * wyjscie(u); o.scale.set(s, 1 + (1 - u) * 5, s); } });
}
// Fala dźwięku albo wiatru: pionowe obręcze lecące przed siebie.
function podmuch(m, { kolor, ile = 4, dl = 7, r = 1.6, czas = 0.5, odstep = 0.07 } = {}) {
  for (let i = 0; i < ile; i++) zjawa("obrecz", kolor, { skala: 0.1, czas, od: Math.max(0, m.za - 0.05) + i * odstep, krycie: 0.75, ruch: (o, u) => { const [x, z] = przod(m, 0.8 + u * dl); o.position.set(x, m.by + 1.1, z); o.rotation.set(Math.PI / 2, m.kat, 0, "YXZ"); o.scale.set(r * (0.25 + u), r * 0.8, r * (0.25 + u) * 0.8); } });
}
function mgla(m, { kolor, ile = 9, r = 3, wys = 0.7, czas = 1.2, skala = 2.4, gdzie, ciemna = true, krycie = 0.42, wznosi = 0.6 } = {}) {
  const [x, y, z] = srodek(m, gdzie);
  for (let i = 0; i < tyle(ile); i++) { const a = i * 2.4, d = r * Math.sqrt(i / ile); zjawa("", kolor, { typ: "mgla", ciemna, x, y: y + wys, z, skala: 0.4, czas: czas * (0.8 + Math.random() * 0.4), od: Math.max(0, m.za - 0.08) + Math.random() * 0.12, krycie, zanik: rozblysk, ruch: (o, u) => { const q = wyjscie(Math.min(1, u * 2)); o.position.set(x + Math.sin(a + u) * d * q, y + wys * (0.6 + (i % 3) * 0.4) + u * wznosi, z + Math.cos(a + u) * d * q); o.scale.setScalar(skala * (0.4 + 0.8 * q)); } }); }
}
function wybuch(m, { kolor = "#ffb04a", jadro = "#fff4c8", r = 2.6, gdzie, odlamki = 0, dym = "#3a302c", kolorOdlamka = "#6a5a50" } = {}) {
  const [x, y, z] = srodek(m, gdzie);
  zjawa("", jadro, { typ: "mgla", x, y: y + 0.8, z, skala: 0.5, czas: 0.3, od: m.za, krycie: 0.75, ruch: (o, u) => o.scale.setScalar(r * (0.7 + 1.1 * wyjscie(u))) });
  for (let i = 0; i < tyle(7); i++) { const a = i * 0.9, h = Math.random(); zjawa("", kolor, { typ: "mgla", ciemna: i % 3 > 0, x, y, z, skala: 0.5, czas: 0.45 + Math.random() * 0.2, od: m.za, krycie: 0.9, ruch: (o, u) => { const d = r * 0.75 * wyjscie(u); o.position.set(x + Math.sin(a) * d, y + 0.5 + h * r * 0.8 * wyjscie(u), z + Math.cos(a) * d); o.scale.setScalar(r * (0.55 + 0.5 * u)); } }); }
  if (dym) for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; zjawa("", dym, { typ: "mgla", ciemna: true, x, y, z, skala: 0.5, czas: 0.95, od: m.za + 0.12, krycie: 0.4, zanik: rozblysk, ruch: (o, u) => { o.position.set(x + Math.sin(a) * r * 0.5, y + 0.7 + u * 2.2, z + Math.cos(a) * r * 0.5); o.scale.setScalar(r * (0.6 + 0.7 * u)); } }); }
  zjawa("pierscien", kolor, { x, y: y + 0.14, z, skala: 0.1, czas: 0.45, od: m.za, krycie: 0.95, ruch: (o, u) => o.scale.setScalar(r * 1.5 * wyjscie(u)) });
  for (let i = 0; i < tyle(odlamki); i++) { const a = Math.random() * 6.3, v = 3 + Math.random() * 4, vy = 4 + Math.random() * 4; zjawa("glaz", kolorOdlamka, { typ: "lita", x, y, z, skala: 0.1 + Math.random() * 0.2, czas: 0.8, od: m.za, krycie: 1, zar: 0.1, ruch: (o, u, t) => { o.position.set(x + Math.sin(a) * v * t, y + Math.max(0.1, 0.4 + vy * t - 9 * t * t), z + Math.cos(a) * v * t); o.rotation.x += 0.2; } }); }
  iskry(m, [jadro, kolor], 24, 7, gdzie);
}
// Widma zwierząt, smoków i przodków. jak: "szarza" (od bohatera do celu), "zgory", "wstaje", "krazy", "stoi"
function widmo(m, kto, { kolor, skala = 1.2, jak = "szarza", czas = 0.65, bok = 0, od = 0, krycie = 0.72, dl = 0, zar = 0.75, wys = 0, ogon, barwne } = {}) {
  const [x0, z0] = przod(m, 0.4, bok), cx = dl ? przod(m, dl, bok)[0] : m.x, cz = dl ? przod(m, dl, bok)[1] : m.z, s = skala;
  zjawa(kto, kolor, { typ: "lita", zar, barwne, x: x0, z: z0, y: m.by, kat: m.kat, skala, czas, od, krycie, zanik: rozblysk, ruch: (o, u, t) => {
    if (jak === "szarza") { const q = Math.min(1, u * 1.5); o.position.set(x0 + (cx - x0) * q, m.by + wys + Math.abs(Math.sin(q * Math.PI * 2)) * 0.35, z0 + (cz - z0) * q); o.rotation.x = -Math.cos(q * Math.PI * 2) * 0.18; }
    else if (jak === "zgory") { const q = Math.min(1, t / Math.max(0.2, m.za - od + 0.05)); o.position.set(m.x - Math.sin(m.kat) * 5 * (1 - q), m.y + wys + 9 * (1 - q * q), m.z - Math.cos(m.kat) * 5 * (1 - q)); o.rotation.x = 0.5 * (1 - q); }
    else if (jak === "wstaje") { o.position.set(cx, m.y - s * 1.6 * (1 - wyjscie(Math.min(1, u * 2.4))) + wys, cz); }
    else if (jak === "krazy") { const a = m.kat + u * 6.283; o.position.set(m.b.x + Math.sin(a) * 2.6, m.b.y + 0.4 + wys + u * 1.2, m.b.z + Math.cos(a) * 2.6); o.rotation.y = a + Math.PI / 2; }
    else o.position.set(m.b.x - Math.sin(m.kat) * 1.1, m.b.y + wys, m.b.z - Math.cos(m.kat) * 1.1);
    if (ogon) for (let i = 0; i < 2; i++) czastka(o.position.x + los1(0.4), o.position.y + 0.4 + Math.random() * s, o.position.z + los1(0.4), 0, 0.8, 0, ogon[i % ogon.length], 0.45, -1);
  } });
}
function skrzydlaWidma(m, { kolor, skala = 1, czas = 0.9, smocze = false } = {}) {
  for (const k of [-1, 1]) zjawa(smocze ? "skrzydloSmoka" : "skrzydlo", kolor, { czas, skala: 0.1, krycie: 0.75, zanik: rozblysk, ruch: (o, u) => { const s = skala * wyjscie(Math.min(1, u * 3.5)); o.position.set(m.b.x - Math.sin(m.b.kat) * 0.25, m.b.y + 1.25, m.b.z - Math.cos(m.b.kat) * 0.25); o.rotation.set(0, m.b.kat + k * (0.35 - Math.sin(u * 9) * 0.22), 0, "YXZ"); o.scale.set(k * s, s, s); } });
}
// Kule życia albo krwi płynące od celu do bohatera.
function doMnie(m, { kolor, ile = 10, skala = 0.14, czas = 0.65, co = "kula" } = {}) {
  for (let i = 0; i < tyle(ile); i++) { const a = Math.random() * 6.3, w = 0.8 + Math.random() * 1.6; zjawa(co, kolor, { x: m.x, y: m.y + 1, z: m.z, skala, czas, od: m.za + i * 0.035, krycie: 0.95, zanik: trzymaj, ruch: (o, u) => { const q = u * u, l = Math.sin(u * Math.PI); o.position.set(m.x + (m.b.x - m.x) * q + Math.sin(a) * l * w, m.y + 1 + (m.b.y - m.y) * q + l * w * 0.8, m.z + (m.b.z - m.z) * q + Math.cos(a) * l * w); } }); }
}
function lancuchy(m, { kolor, ile = 4, r = 2.6, czas = 0.9 } = {}) {
  for (let i = 0; i < ile; i++) { const a = i / ile * 6.283 + 0.4, x = m.x + Math.sin(a) * r, z = m.z + Math.cos(a) * r; for (let j = 0; j < 7; j++) { const q = j / 6; zjawa("ogniwo", kolor, { typ: "lita", zar: 0.6, x, y: m.y, z, kat: a, skala: 0.01, czas, od: m.za + q * 0.12 - 0.05, krycie: 1, ruch: (o, u) => { o.position.set(x + (m.x - x) * q, m.y + 0.1 + q * 1 + Math.sin(u * 30 + j) * 0.03, z + (m.z - z) * q); o.rotation.set(0.45, a, j % 2 * 1.57, "YXZ"); o.scale.setScalar(1.25 * Math.min(1, u * 8)); } }); } }
}
// Świecące pęknięcia ziemi. kat: gdy podany, jedna szczelina biegnie przed siebie.
function pekniecia(m, { kolor, ile = 6, dl = 4, gdzie = "ja", czas = 0.9, prosto = false, szer = 0.12 } = {}) {
  const [x0, , z0] = srodek(m, gdzie);
  for (let i = 0; i < ile; i++) { let a = prosto ? m.kat : i / ile * 6.283 + los1(0.2), x = x0, z = z0; const n = prosto ? 11 : 5; for (let j = 0; j < n; j++) { const k = a + (j % 2 ? 1 : -1) * (0.25 + Math.random() * 0.35), d = dl / n, x2 = x + Math.sin(k) * d, z2 = z + Math.cos(k) * d, s = szer * (1 - j / n * 0.7); zjawa("szczelina", kolor, { x: (x + x2) / 2, y: (grunt(x, z) + grunt(x2, z2)) / 2 + 0.13, z: (z + z2) / 2, kat: k, skala: [s, 1, d * 0.62], czas, od: m.za + j * 0.025, krycie: 1, zanik: trzymaj }); x = x2; z = z2; } }
}
// Płatki, liście, krzyże i nuty unoszące się nad bohaterem.
function wznosi(m, co, { kolor, ile = 10, r = 1.1, wys = 2.4, skala = 0.25, czas = 1.1, gdzie = "ja", wiruje = 1, pionowo = false } = {}) {
  const [x0, y0, z0] = srodek(m, gdzie), przy = gdzie === "ja" ? m.b : null;
  for (let i = 0; i < tyle(ile); i++) { const a = i * 2.4, d = r * (0.5 + Math.random() * 0.5), h = Math.random() * 0.5; zjawa(co, kolor, { skala, czas: czas * (0.7 + Math.random() * 0.4), od: i * 0.03, krycie: 0.95, zanik: rozblysk, ruch: (o, u) => { const c1 = przy || { x: x0, y: y0, z: z0 }, k = a + u * wiruje * 3; o.position.set(c1.x + Math.sin(k) * d, c1.y + h + u * wys, c1.z + Math.cos(k) * d); o.rotation.set(pionowo ? 0 : u * 3, pionowo ? widok.kat : k, 0, "YXZ"); } }); }
}
function slupSwiatla(m, { kolor, r = 1.4, czas = 0.8, gdzie, wys = 13, jadro = "#ffffff", od = null } = {}) {
  const [x, y, z] = srodek(m, gdzie), przy = gdzie === "ja" ? m.b : null;
  for (const [k, s, kr] of [[kolor, 1, 0.2], [kolor, 0.72, 0.16], [jadro, 0.4, 0.1]]) zjawa("walec", k, { typ: "swiatlo", x, y, z, przy, skala: [0.01, wys, 0.01], czas, od: od ?? Math.max(0, m.za - 0.08), krycie: kr, zanik: rozblysk, ruch: (o, u) => { const q = r * s * (u < 0.2 ? wyjscie(u / 0.2) : 1 - (u - 0.2) * 0.55); o.scale.set(q, wys, q); o.rotation.y = u * 4; } });
}
// Kula światła z promieniami: słońce, gwiazda, supernowa.
function slonceCiosu(m, { kolor, jadro = "#fff8d8", r = 1.2, wys = 3.4, czas = 0.9, ile = 12, gdzie } = {}) {
  const [x, y, z] = srodek(m, gdzie), od = Math.max(0, m.za - 0.4);
  zjawa("kula", jadro, { x, y: y + wys, z, skala: 0.01, czas, od, krycie: 1, zanik: trzymaj, ruch: (o, u) => o.scale.setScalar(r * wyjscie(Math.min(1, u * 2.2)) * (u > 0.7 ? 1 + (u - 0.7) * 3 : 1)) });
  zjawa("", kolor, { typ: "mgla", x, y: y + wys, z, skala: 0.1, czas, od, krycie: 0.95, zanik: rozblysk, ruch: (o, u) => o.scale.setScalar(r * 5.5 * wyjscie(Math.min(1, u * 1.6))) });
  for (let i = 0; i < ile; i++) zjawa("promien", kolor, { x, y: y + wys, z, skala: 0.01, czas, od, typ: "swiatlo", krycie: 0.8, zanik: rozblysk, ruch: (o, u) => { o.rotation.set(Math.asin(1 - 2 * (i + 0.5) / ile), i * 2.4 + u * 1.2, 0, "YXZ"); o.scale.set(r * 2.4, r * 2.4, r * (1.6 + 1.6 * u)); } });
}
// Cienie bohatera wokół celu.
function cienie(m, { kolor = "#6a5a9a", ile = 3, r = 1.7, czas = 0.5, odstep = 0.05, wPrzod = false } = {}) {
  const klucz = "bohater|" + JSON.stringify(wygladBohatera(postac));
  if (!KSZTALTY[klucz]) for (const k of Object.keys(KSZTALTY)) if (k.startsWith("bohater|")) { gotoweKsztalty[k]?.dispose(); delete gotoweKsztalty[k]; delete KSZTALTY[k]; }
  KSZTALTY[klucz] ||= () => zModelu(wygladBohatera(postac), 1);
  for (let i = 0; i < ile; i++) { const a = i / ile * 6.283 + m.kat; zjawa(klucz, kolor, { typ: "lita", zar: 0.6, czas, od: i * odstep, krycie: 0.55, zanik: rozblysk, kat: a + Math.PI, ruch: (o, u) => { if (wPrzod) { const q = i / ile, x = m.bx + (m.x - m.bx) * q, z = m.bz + (m.z - m.bz) * q; o.position.set(x, grunt(x, z), z); o.rotation.y = m.kat; } else { const d = r * (1.5 - wyjscie(u)); o.position.set(m.x + Math.sin(a) * d, m.y, m.z + Math.cos(a) * d); } } }); }
}
// Przedmiot rzucony łukiem do celu.
function rzutCiosu(m, co, { kolor, skala = 0.8, lita = true, zar = 0.4, wys = 2.2, barwne } = {}) {
  const czas = Math.max(0.18, m.za);
  zjawa(co, kolor, { typ: lita ? "lita" : "blask", zar, barwne, skala, czas, krycie: 1, zanik: trzymaj, ruch: (o, u) => { o.position.set(m.bx + (m.x - m.bx) * u, m.by + 1.2 + (m.y - m.by) * u + Math.sin(u * Math.PI) * wys - u * 0.9, m.bz + (m.z - m.bz) * u); o.rotation.x = u * 12; } });
}
// Znak nad celem, który opada na niego.
function znak(m, co, { kolor, skala = 1, czas = 0.8, wys = 2.9, lita = false, zar = 0.7, barwne, spada = true } = {}) {
  zjawa(co, kolor, { typ: lita ? "lita" : "blask", zar, barwne, x: m.x, y: m.y + wys, z: m.z, kat: m.kat + Math.PI, skala: 0.01, czas, krycie: 1, zanik: rozblysk, ruch: (o, u, t) => { const s = skala * (t < m.za ? 0.3 + wyjscie(t / m.za) : 1.3 - Math.min(0.3, (t - m.za) * 2)); o.scale.setScalar(s); o.position.set(m.w?.x ?? m.x, m.y + wys - (spada ? Math.min(1.1, Math.max(0, t - m.za + 0.1) * 6) : 0), m.w?.z ?? m.z); o.rotation.y = widok.kat; } });
}
function czarnaKula(m, { r = 1.3, kolor = "#9a5aff", czas = 1, wys = 1.5 } = {}) {
  const od = Math.max(0, m.za - 0.25);
  zjawa("", kolor, { typ: "mgla", x: m.x, y: m.y + wys, z: m.z, skala: 0.1, czas, od, pod: true, krycie: 0.7, zanik: rozblysk, ruch: (o, u) => o.scale.setScalar(r * 4 * Math.min(1, u * 3)) });
  zjawa("kula", "#07020f", { x: m.x, y: m.y + wys, z: m.z, skala: 0.01, czas, od, krycie: 1, ruch: (o, u) => o.scale.setScalar(r * (u < 0.75 ? wyjscie(Math.min(1, u * 2.5)) : (1 - u) * 4)) });
  for (let i = 0; i < 3; i++) zjawa("obrecz", i ? kolor : "#ffd8ff", { x: m.x, y: m.y + wys, z: m.z, skala: 0.01, czas, od, krycie: 0.95, zanik: rozblysk, ruch: (o, u, t) => { o.rotation.set(0.35 + i * 0.16, t * (4 - i), 0.2 * i, "YXZ"); o.scale.setScalar(r * (1.5 + i * 0.45) * (u < 0.75 ? 1 : (1 - u) * 4)); } });
  for (let i = 0; i < tyle(30); i++) poCzasie(od + i * 0.022, () => { const a = Math.random() * 6.3, d = 3.6; czastka(m.x + Math.sin(a) * d, m.y + 0.4 + Math.random() * 2.4, m.z + Math.cos(a) * d, -Math.sin(a) * d * 2.4 + Math.cos(a) * 3, 0.4, -Math.cos(a) * d * 2.4 - Math.sin(a) * 3, i % 2 ? kolor : "#ffffff", 0.4, 0); });
}
// Strumień ognia, mgły albo ducha w stożku przed bohaterem.
function strumien(m, { kolory = ["#ffc83a", "#ff9a2c", "#ff6a1c", "#d8341c"], luk = 1.3, dl = 7.5, ile = 26, czas = 0.55, skala = 1.9, ciemna = false, trwa = 0.24 } = {}) {
  ile = Math.round(ile * 1.7);
  for (let i = 0; i < tyle(ile); i++) { const a = m.kat + los1(luk / 2), v = dl * (0.65 + Math.random() * 0.45), h = 1.15 + los1(0.15), k = kolory[Math.floor(Math.random() * kolory.length)]; zjawa("", k, { typ: "mgla", ciemna: ciemna || i % 5 > 0, skala: 0.3, czas, od: Math.max(0, m.za - 0.08) + i / ile * trwa, krycie: ciemna ? 0.5 : 0.75, ruch: (o, u) => { const d = 0.6 + v * wyjscie(u); o.position.set(m.b.x + Math.sin(a) * d, m.b.y + h + u * 0.7, m.b.z + Math.cos(a) * d); o.scale.setScalar(skala * (0.25 + u * 1.25)); } }); }
}
function kwiat(m, { kolor, drugi = "#ffffff", r = 2.4, czas = 1.1, warstwy = 2, platkow = 8 } = {}) {
  for (let w = 0; w < warstwy; w++) for (let i = 0; i < platkow; i++) { const a = (i + w * 0.5) / platkow * 6.283; zjawa("platek", w ? drugi : kolor, { typ: "lita", zar: 0.65, x: m.bx, y: m.by + 0.15 + w * 0.12, z: m.bz, przy: m.b, skala: 0.01, czas, krycie: 0.92, ruch: (o, u) => { const q = wyjscie(Math.min(1, u * 2.6)), s = r * (1 - w * 0.3) * q; o.rotation.set(-1.25 + 1.05 * q - w * 0.25, a, 0, "YXZ"); o.scale.set(s * 1.5, s, s); } }); }
}
const gromy = (m, { ile = 3, r = 1.5, wys = 11, od = 0 } = {}) => { for (let i = 0; i < ile; i++) poCzasie(m.za + od + i * 0.05, () => { const x = m.x + los1(r), z = m.z + los1(r); blyskawica(x + los1(1.5), m.y + wys, z + los1(1.5), x, grunt(x, z), z); }); };

// ---------- Ruchy postaci ----------

// Wartość między klatkami [[chwila, wartość], …]. Chwila 0.5 to uderzenie.
function miedzy(p, k) {
  if (p <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (p <= k[i][0]) { const u = (p - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * u * u * (3 - 2 * u); }
  return k.at(-1)[1];
}
const wykrok = (c1, p, ile = 1) => { const q = miedzy(p, [[0, 0], [0.45, 1], [0.75, 1], [1, 0]]) * ile; c1.nogaL.rotation.x = -0.75 * q; c1.nogaP.rotation.x = 0.6 * q; c1.lydkaL && (c1.lydkaL.rotation.x = 0.6 * q); };
const rece = (c1, lx, lz, px, pz, zgiecie = -0.2) => { c1.rekaL.rotation.set(lx, 0, lz); c1.rekaP.rotation.set(px, 0, pz); if (c1.przedramieL) { c1.przedramieL.rotation.x = zgiecie; c1.przedramieP.rotation.x = zgiecie; } };
// Każdy ruch dostaje części modelu, chwilę p (0–1) i czas t. Może zwrócić przesunięcie całej postaci: y, z, rx, ry.
const RUCHY = {
  zgory: (c1, p) => { const r = miedzy(p, [[0, -0.2], [0.34, -3], [0.5, -0.7], [0.7, -0.6], [1, -0.15]]); rece(c1, r, 0.12, r, -0.12, -0.15); c1.korpus.rotation.x = miedzy(p, [[0, 0], [0.34, -0.3], [0.52, 0.6], [0.75, 0.5], [1, 0]]); wykrok(c1, p, 0.8); if (c1.bron) c1.bron.rotation.x = miedzy(p, [[0, 0.4], [0.34, -0.4], [0.5, 0.9], [1, 0.5]]); return { y: miedzy(p, [[0, 0], [0.3, 0.75], [0.5, 0], [1, 0]]) }; },
  pchniecie: (c1, p) => { c1.korpus.rotation.y = -miedzy(p, [[0, 0], [0.3, 0.8], [0.5, -0.5], [0.75, -0.45], [1, 0]]); rece(c1, 0.5, 0.35, miedzy(p, [[0, -0.2], [0.3, 0.55], [0.5, -1.55], [0.75, -1.5], [1, -0.2]]), 0); if (c1.bron) c1.bron.rotation.x = miedzy(p, [[0, 0.5], [0.3, 1.2], [0.5, 1.5], [0.8, 1.4], [1, 0.6]]); wykrok(c1, p); return { z: miedzy(p, [[0, 0], [0.3, -0.15], [0.5, 0.5], [1, 0]]) }; },
  tarcza: (c1, p) => { c1.korpus.rotation.y = -miedzy(p, [[0, 0], [0.3, -0.75], [0.5, 0.55], [0.75, 0.45], [1, 0]]); rece(c1, miedzy(p, [[0, -0.3], [0.3, -0.5], [0.5, -1.55], [0.75, -1.45], [1, -0.2]]), 0, 0.5, -0.3, -0.5); wykrok(c1, p); return { z: miedzy(p, [[0, 0], [0.3, -0.2], [0.5, 0.55], [1, 0]]) }; },
  okrzyk: (c1, p, t) => { const q = miedzy(p, [[0, 0], [0.4, 1], [0.8, 1], [1, 0]]), d = Math.sin(t * 60) * 0.03 * q; rece(c1, -0.5 * q + d, 1.25 * q, -0.5 * q + d, -1.25 * q, -0.7); c1.korpus.rotation.x = miedzy(p, [[0, 0], [0.25, 0.35], [0.5, -0.32], [0.8, -0.28], [1, 0]]); c1.glowa.rotation.x = -0.5 * q; c1.nogaL.rotation.z = 0.22 * q; c1.nogaP.rotation.z = -0.22 * q; },
  tupniecie: (c1, p) => { c1.nogaP.rotation.x = miedzy(p, [[0, 0], [0.32, -1.5], [0.5, -0.15], [1, 0]]); if (c1.lydkaP) c1.lydkaP.rotation.x = miedzy(p, [[0, 0], [0.32, 1.5], [0.5, 0.1], [1, 0]]); const r = miedzy(p, [[0, 0], [0.32, -2.2], [0.5, -0.3], [1, 0]]); rece(c1, r, 0.5, r, -0.5, -0.4); c1.korpus.rotation.x = miedzy(p, [[0, 0], [0.32, -0.2], [0.5, 0.45], [1, 0]]); return { y: miedzy(p, [[0, 0], [0.32, 0.2], [0.5, -0.1], [1, 0]]) }; },
  rzut: (c1, p) => { c1.korpus.rotation.y = -miedzy(p, [[0, 0], [0.28, 0.75], [0.5, -0.55], [1, 0]]); rece(c1, miedzy(p, [[0, 0], [0.28, -1.3], [0.5, 0.3], [1, 0]]), 0.2, miedzy(p, [[0, 0], [0.28, -2.9], [0.5, -0.9], [0.7, -0.4], [1, 0]]), -0.15, -0.35); wykrok(c1, p, 0.7); },
  piesci: (c1, p, t) => { const f = Math.sin(t * 30), q = miedzy(p, [[0, 0], [0.12, 1], [0.88, 1], [1, 0]]); rece(c1, (-0.8 - Math.max(0, f) * 0.85) * q, 0.05, (-0.8 - Math.max(0, -f) * 0.85) * q, -0.05); if (c1.przedramieL) { c1.przedramieL.rotation.x = -1.7 + Math.max(0, f) * 1.6; c1.przedramieP.rotation.x = -1.7 + Math.max(0, -f) * 1.6; } c1.korpus.rotation.set(0.2 * q, -f * 0.45 * q, 0); wykrok(c1, p, 0.5); },
  kopniecie: (c1, p) => { c1.nogaP.rotation.x = miedzy(p, [[0, 0.3], [0.25, 0.5], [0.5, -1.75], [0.72, -1.5], [1, 0]]); if (c1.lydkaP) c1.lydkaP.rotation.x = miedzy(p, [[0, 0.3], [0.25, 1.6], [0.5, 0], [1, 0.1]]); if (c1.lydkaL) c1.lydkaL.rotation.x = miedzy(p, [[0, 0], [0.4, 1.1], [0.8, 0.9], [1, 0]]); rece(c1, 0.4, 0.7, -0.6, -0.7, -0.9); c1.korpus.rotation.x = miedzy(p, [[0, 0.2], [0.5, -0.5], [1, 0]]); return { y: miedzy(p, [[0, 0], [0.4, 0.8], [0.6, 0.7], [1, 0]]) }; },
  obrotowe: (c1, p) => { const q = miedzy(p, [[0, 0], [0.25, 1], [0.8, 1], [1, 0]]); c1.nogaP.rotation.set(-0.3 * q, 0, 1.35 * q); rece(c1, -0.7, 1 * q, -0.7, -0.5 * q, -0.8); c1.korpus.rotation.z = -0.35 * q; return { y: 0.35 * q, ry: miedzy(p, [[0, 0], [1, 1]]) * Math.PI * 4 }; },
  salto: (c1, p) => { const q = Math.sin(Math.PI * Math.min(1, p / 0.55)); rece(c1, -2.6 + q, 0.2, -2.6 + q, -0.2, -0.4); c1.nogaL.rotation.x = -1.4 * q; c1.nogaP.rotation.x = -1.4 * q; if (c1.lydkaL) c1.lydkaL.rotation.x = c1.lydkaP.rotation.x = 1.8 * q; return { y: Math.max(0, p < 0.55 ? q * 1.7 : 0), rx: p < 0.52 ? p / 0.52 * Math.PI * 2 : 0 }; },
  modlitwa: (c1, p) => { const q = miedzy(p, [[0, 0], [0.28, 1], [0.8, 1], [1, 0]]); rece(c1, -1.15 * q, -0.32 * q, -1.15 * q, 0.32 * q, -1.35 * q); c1.nogaL.rotation.x = -1.35 * q; c1.nogaP.rotation.x = 0.15 * q; if (c1.lydkaL) { c1.lydkaL.rotation.x = 1.4 * q; c1.lydkaP.rotation.x = 1.45 * q; } c1.glowa.rotation.x = 0.45 * q; c1.korpus.rotation.x = 0.12 * q; return { y: -0.4 * q }; },
  uniesienie: (c1, p, t) => { const q = miedzy(p, [[0, 0], [0.4, 1], [0.75, 1], [1, 0]]); rece(c1, -2.5 * q, 0.5 * q, -2.5 * q, -0.5 * q, -0.25); c1.nogaL.rotation.x = 0.25 * q; c1.nogaP.rotation.x = 0.05 * q; if (c1.lydkaL) { c1.lydkaL.rotation.x = 0.5 * q; c1.lydkaP.rotation.x = 0.25 * q; } c1.glowa.rotation.x = -0.35 * q; c1.korpus.rotation.x = -0.15 * q; return { y: 0.7 * q + Math.sin(t * 6) * 0.04 * q }; },
  dlonie: (c1, p) => { const r = miedzy(p, [[0, 0], [0.3, 0.55], [0.5, -1.55], [0.78, -1.5], [1, 0]]); rece(c1, r, -0.12, r, 0.12, miedzy(p, [[0, -0.3], [0.3, -1.8], [0.5, -0.05], [1, -0.3]])); c1.korpus.rotation.x = miedzy(p, [[0, 0], [0.3, -0.18], [0.5, 0.28], [1, 0]]); wykrok(c1, p); return { z: miedzy(p, [[0, 0], [0.3, -0.12], [0.5, 0.25], [1, 0]]) }; },
  wGore: (c1, p) => { const q = miedzy(p, [[0, 0], [0.25, 1], [0.8, 1], [1, 0]]); c1.rekaL.rotation.set(-2.55 * q, 0, 0.05); c1.rekaP.rotation.set(-2.4 * q, p < 0.5 ? -0.3 - p : -0.2, 0); if (c1.przedramieL) { c1.przedramieL.rotation.x = 0; c1.przedramieP.rotation.x = p < 0.5 ? -1.5 : -0.5; } if (c1.luk) c1.luk.rotation.x = 1.5; c1.korpus.rotation.set(-0.35 * q, -0.3 * q, 0); c1.glowa.rotation.x = -0.45 * q; wykrok(c1, p, 0.5); },
  zLuku: (c1, p) => { c1.rekaL.rotation.set(-1.5, 0, 0.05); c1.rekaP.rotation.set(-1.45, p < 0.5 ? -0.3 - p * 1.2 : -0.25, 0); if (c1.przedramieL) { c1.przedramieL.rotation.x = 0; c1.przedramieP.rotation.x = p < 0.5 ? -0.6 - p * 1.8 : -0.4; } if (c1.luk) c1.luk.rotation.x = 1.5; else if (c1.bron) zKuszy(c1, miedzy(p, [[0.48, 0], [0.55, 1], [1, 0]])); c1.korpus.rotation.set(0, -0.4, 0); wykrok(c1, p, 0.6); return { y: -0.06, z: miedzy(p, [[0, 0], [0.5, 0.05], [0.58, -0.22], [1, 0]]) }; },
  mlynek: (c1, p) => { rece(c1, -1.45, 1.15, -1.45, -1.15, -0.1); if (c1.bron) c1.bron.rotation.x = 1.4; c1.nogaL.rotation.x = -0.3; c1.nogaP.rotation.x = 0.3; return { ry: p * Math.PI * 8, y: Math.sin(p * Math.PI) * 0.25 }; },
  szybkieCiecia: (c1, p, t) => { const f = Math.sin(t * 24), q = miedzy(p, [[0, 0], [0.12, 1], [0.88, 1], [1, 0]]); c1.korpus.rotation.set(0.15 * q, f * 0.7 * q, 0); rece(c1, (-1.3 + f * 0.9) * q, 0.35, (-1.3 - f * 0.9) * q, -0.35, -0.25); if (c1.bron) c1.bron.rotation.x = 0.9 + f * 0.5; wykrok(c1, p, 0.6); },
  przywolanie: (c1, p, t) => { const q = miedzy(p, [[0, 0], [0.5, 1], [0.8, 1], [1, 0]]); rece(c1, 0.25 * q, 0.55 * q, -0.4 - 1.9 * q + Math.sin(t * 40) * 0.03 * q, -0.35 * q, -0.55 * q); c1.korpus.rotation.set(-0.12 * q, 0.25 * q, 0); c1.glowa.rotation.x = -0.2 * q; },
  klatwa: (c1, p, t) => { const q = miedzy(p, [[0, 0], [0.45, 1], [0.8, 1], [1, 0]]); rece(c1, 0.6 * q, 0.45 * q, -1.55 * q, 0.1 * q + Math.sin(t * 34) * 0.04, -0.08); c1.korpus.rotation.set(0.22 * q, -0.45 * q, 0); c1.glowa.rotation.x = 0.25 * q; },
  bebnienie: (c1, p, t) => { const f = Math.sin(t * 22), q = miedzy(p, [[0, 0], [0.15, 1], [0.85, 1], [1, 0]]); rece(c1, (-1 - Math.max(0, f) * 0.9) * q, -0.1, (-1 - Math.max(0, -f) * 0.9) * q, 0.1, -0.8); c1.korpus.rotation.x = 0.25 * q; c1.glowa.rotation.x = Math.sin(t * 22) * 0.12; return { y: -0.12 * q }; },
  rytual: (c1, p) => { const a = p * Math.PI * 2; rece(c1, -1.6 + Math.sin(a) * 1.1, 0.4 + Math.cos(a) * 0.5, -1.6 + Math.sin(a + 0.6) * 1.1, -0.4 - Math.cos(a + 0.6) * 0.5, -0.4); c1.korpus.rotation.y = Math.sin(a) * 0.35; c1.glowa.rotation.x = 0.15; },
  wyskok: (c1, p) => { const h = Math.sin(Math.PI * Math.min(1, p / 0.5)); const r = miedzy(p, [[0, 0.3], [0.3, -2.7], [0.5, -0.8], [1, 0]]); rece(c1, r, 0.3, r, -0.3, -0.2); c1.nogaL.rotation.x = -1.1 * h; c1.nogaP.rotation.x = 0.7 * h; if (c1.lydkaL) { c1.lydkaL.rotation.x = 1.2 * h; c1.lydkaP.rotation.x = 1.1 * h; } c1.korpus.rotation.x = miedzy(p, [[0, 0.2], [0.3, -0.25], [0.52, 0.6], [1, 0]]); return { y: p < 0.5 ? h * 1.5 : miedzy(p, [[0.5, -0.22], [1, 0]]) }; },
  oslona: (c1, p) => { const z = miedzy(p, [[0, 0], [0.3, 1], [0.55, 0], [1, 0]]), o = miedzy(p, [[0.3, 0], [0.55, 1], [0.8, 1], [1, 0]]); rece(c1, -1.3 * z - 0.7 * o, -0.6 * z + 0.95 * o, -1.3 * z - 0.7 * o, 0.6 * z - 0.95 * o, -1.4 * z - 0.4 * o); c1.korpus.rotation.x = 0.25 * z - 0.15 * o; c1.glowa.rotation.x = 0.3 * z - 0.15 * o; return { y: -0.18 * z }; },
  zNozem: (c1, p) => { c1.korpus.rotation.y = -miedzy(p, [[0, 0], [0.3, 0.6], [0.5, -0.8], [1, 0]]); rece(c1, miedzy(p, [[0, 0], [0.4, -1.4], [0.8, -1.2], [1, 0]]), -0.15, miedzy(p, [[0, 0], [0.3, 0.3], [0.5, -1.9], [0.7, -1.5], [1, 0]]), -0.25, -0.6); wykrok(c1, p); return { y: -0.14, z: miedzy(p, [[0, 0], [0.5, 0.4], [1, 0]]) }; },
};
// Wywołuje to ruszModel. uderzenie: jaka część ruchu mija do trafienia.
function wykonajRuch({ ruch, u, uderzenie: gdy }, model, r) {
  const c1 = model.czesci, p = u < gdy ? u / gdy * 0.5 : 0.5 + (u - gdy) / (1 - gdy) * 0.5, nogi = [c1.nogaL, c1.nogaP, c1.lydkaL, c1.lydkaP].filter(Boolean), krok = r.idzie > 0.3 && nogi.map((n) => n.rotation.x);
  const przes = RUCHY[ruch](c1, p, r.t) || {};
  // W biegu nogi biegną dalej, a ruch wykonuje tylko góra ciała.
  if (krok && !(przes.y > 0.2) && !przes.ry) { nogi.forEach((n, i) => n.rotation.set(krok[i], 0, 0)); przes.z = 0; }
  return przes;
}

// ---------- Połączenie z walką ----------

// Opis z widowiska-lista.js: [ruch, za ile sekund trafia, pokaz(m), dodatki]. Dodatki: pocisk: [kształt, kolor, skala, wiruje], zNieba (cios spada na cel zamiast lecieć), traf(m) (gdy pocisk doleci).
const WIDOWISKA = {};
const widowiskoCiosu = (cios) => WIDOWISKA[postac.klasa + "|" + cios.id];
const miejsceWidowiska = (b2, w, x, z, za, nr) => ({ x, z, y: grunt(x, z), kat: b2.kat, bx: b2.x, by: b2.y, bz: b2.z, za, nr, b: b2, w });
function modelPociskuWidowiska([nazwa, kolor, skala]) {
  const g = new THREE.Group(), m = new THREE.Mesh(ksztalt(nazwa).clone(), MATERIALY_POCISKOW[kolor] ||= new THREE.MeshStandardMaterial({ transparent: true, color: kolor, emissive: kolor, emissiveIntensity: 0.7, roughness: 0.5, flatShading: true, side: THREE.DoubleSide }));
  m.scale.setScalar(skala); g.add(m);
  return g;
}
const MATERIALY_POCISKOW = {};
