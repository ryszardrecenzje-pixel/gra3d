// Płynność na słabym sprzęcie: silnik nie traci czasu na to, czego i tak nie widać, a gra sama przechodzi na prostszą grafikę, gdy komputer nie nadąża.

// Silnik co klatkę przelicza położenie wszystkich obiektów, nawet ukrytych, a tych jest kilka tysięcy. Ukryte dostaną je w chwili, gdy znów się pokażą.
{ const przelicz = THREE.Object3D.prototype.updateMatrixWorld; THREE.Object3D.prototype.updateMatrixWorld = function (wymus) { if (this.visible) przelicz.call(this, wymus); }; }

// Sklejone postacie (sklejModel) są sztywne: każdy wierzchołek należy do jednej kości, a silnik czytałby cztery.
Object.assign(THREE.ShaderChunk, {
  skinbase_vertex: "#ifdef USE_SKINNING\nmat4 boneMatX = getBoneMatrix( skinIndex.x );\n#endif",
  skinnormal_vertex: "#ifdef USE_SKINNING\nobjectNormal = ( bindMatrixInverse * ( boneMatX * ( bindMatrix * vec4( objectNormal, 0.0 ) ) ) ).xyz;\n#endif",
  skinning_vertex: "#ifdef USE_SKINNING\ntransformed = ( bindMatrixInverse * ( boneMatX * ( bindMatrix * vec4( transformed, 1.0 ) ) ) ).xyz;\n#endif",
});

// Nieruchoma siatka (drzewa, domy, teren): silnik nie przelicza jej położenia, a przejrzyjScene chowa ją, gdy leży za kamerą albo cała ginie we mgle.
// Widocznością takiej siatki rządzi tylko ten plik. Nie dodawaj tu niczego, co się rusza albo ma materiał bez mgły.
function zamroz(m) { m.updateMatrix(); m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.matrixWorld.copy(m.matrix); }
function nieruchome(m) {
  const kula = m.isInstancedMesh ? m.boundingSphere : m.geometry.boundingSphere;
  zamroz(m); (miejsce.nieruchome ||= []).push({ m, x: kula.center.x, y: kula.center.y, z: kula.center.z, r: kula.radius });
}
const PRZEGLAD = { cien: 60, zapas: 4 }, kierunekKamery = new THREE.Vector3(), kadr = new THREE.Frustum(), kulaKadru = new THREE.Sphere(), macierzKadru = new THREE.Matrix4();
let jestKadr = false;
// Czy postać jest na ekranie albo tuż obok (zapas na cień). Tych poza kadrem nie rysujemy ani nie animujemy, ale dalej żyją i walczą.
const wKadrze = (o, zapas = 9) => { if (!jestKadr) return true; kulaKadru.center.set(o.x, (o.y || 0) + 1, o.z); kulaKadru.radius = zapas; return kadr.intersectsSphere(kulaKadru); };
function przejrzyjScene() {
  kamera.updateMatrixWorld(); kadr.setFromProjectionMatrix(macierzKadru.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse)); jestKadr = true;
  const { x: kx, y: ky, z: kz } = kamera.position, { x, y, z } = kamera.getWorldDirection(kierunekKamery), daleko = scena.fog.far + PRZEGLAD.zapas, bx = widok.x, bz = widok.z;
  for (const o of miejsce.nieruchome || []) {
    const glebokosc = (o.x - kx) * x + (o.y - ky) * y + (o.z - kz) * z, cien = PRZEGLAD.cien + o.r;
    // To, co stoi blisko, zostaje także za kamerą, bo może rzucać cień na widoczne miejsce.
    o.m.visible = glebokosc + o.r > 0 && glebokosc - o.r < daleko || (o.x - bx) ** 2 + (o.z - bz) ** 2 < cien * cien;
  }
}
// Dzieli siatkę terenu na kwadraty o wspólnych wierzchołkach, więc nie ma między nimi szpar. Rysują się tylko widoczne.
function podzielTeren(teren, oczka, naBok = 14) {
  const { position: p } = teren.attributes, wszystkie = teren.index.array, bok = oczka / naBok, lista = [], v = new THREE.Vector3();
  for (let a = 0; a < naBok; a++) for (let b2 = 0; b2 < naBok; b2++) {
    const indeks = new Uint32Array(bok * bok * 6), g = new THREE.BufferGeometry(), pudlo = new THREE.Box3();
    for (let i = 0; i < bok; i++) { const od = ((a * bok + i) * oczka + b2 * bok) * 6; indeks.set(wszystkie.subarray(od, od + bok * 6), i * bok * 6); }
    for (const [nazwa, dane] of Object.entries(teren.attributes)) g.setAttribute(nazwa, dane);
    g.setIndex(new THREE.BufferAttribute(indeks, 1));
    for (const i of indeks) pudlo.expandByPoint(v.fromBufferAttribute(p, i));
    g.boundingBox = pudlo; g.boundingSphere = pudlo.getBoundingSphere(new THREE.Sphere());
    lista.push(g);
  }
  return lista;
}

// Gracz, który sam wybrał grafikę w ustawieniach (grafikaWybrana), zawsze zostaje przy swoim wyborze.
function uproscGrafike() {
  if (ustawienia.grafikaWybrana || ustawienia.oszczednie || !wGrze || okno || trwaScena || bohater?.wWalce > 0) return;
  if (ustawienia.prosto) ustawienia.oszczednie = true; else ustawienia.prosto = true;
  zapiszKonto(); ustawJakosc();
  oglos("Prostsza grafika", "Gra zwalniała. Zmienisz to w ustawieniach.");
}
