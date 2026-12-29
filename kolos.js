// Kolos: olbrzym wysoki na ponad 20 metrów, który obchodzi krainę dookoła. Drogę wyznacza zegar, więc wszyscy widzą go w tym samym miejscu.
// Walka: rozbij kryształy przy stopach, a runie na ziemię. Wtedy wbiegasz mu na plecy i niszczysz serce, zanim wstanie.
// postac.kolosy: { kraina: dzień ostatniego zwycięstwa }. Stan walki leży w miejsce.kolos i przepada razem z krainą.

const KOLOS = { promien: 236, tempo: 1.6, krok: 5.2, rozstaw: 3.1, biodra: 10.4, udo: 5.7, ramie: 4.9, wyzwanie: 30, ucieczka: 85, lezy: 24, odPoziomu: 15, garb: 5.6 };
const KOLOSY = {
  poludnie: { nazwa: "Dębowy Dziad", skala: "#8a8272", porost: "#5d8a3a", blask: "#ffc83a" }, polnoc: { nazwa: "Lodowa Baba", skala: "#a8bccb", porost: "#eef6ff", blask: "#7ae0ff" },
  zaswiaty: { nazwa: "Ten, Który Czeka", skala: "#5d5468", porost: "#7a4a8a", blask: "#ff9af0" }, gwiazdy: { nazwa: "Spadły Księżyc", skala: "#8c88a4", porost: "#d8c86a", blask: "#fff08a" },
  glebia: { nazwa: "Utopiony Strażnik", skala: "#4d7078", porost: "#d86a7a", blask: "#8affe0" },
};
const kolosPokonany = () => postac.kolosy?.[miejsce.kraina] === dzisiaj();
const kolosTu = () => (miejsce?.rodzaj === "kraina" && !odlozonaPostac ? miejsce.kolos || null : null);
const wGore = new THREE.Vector3(0, 1, 0), osCzlonu = new THREE.Vector3();

function zbudujKolosa(o) {
  const g = new THREE.Group(), czesc = (rob) => {
    const b2 = new Bryla(), s = new Bryla(), c1 = new THREE.Group(); rob(b2, s);
    for (const [bryla, mat] of [[b2, MATERIAL], [s, MATERIAL_SWIATLA]]) { const siatka = bryla.siatka(); if (!siatka) continue; const m = new THREE.Mesh(siatka, mat); m.castShadow = m.receiveShadow = mat === MATERIAL; miejsce.doZwolnienia.push(siatka); c1.add(m); }
    g.add(c1); return c1;
  };
  const skala = (b2, r, nr, p, rozmiar, obrot = []) => b2.dodaj(glaz(r, nr, 3), nr % 3 ? o.skala : barwa(o.skala, "#2a2430", 0.22).getStyle(), p, obrot, rozmiar);
  // Człon ma początek w stawie i biegnie w dół osi y.
  const czlon = (dl, r, nr) => czesc((b2, s) => { skala(b2, r, nr, [0, -dl * 0.28, 0], [1, 1.7, 1]); skala(b2, r * 0.86, nr + 1, [0, -dl * 0.74, 0], [1, 1.6, 1]); b2.dodaj(kula(r * 0.8, 1), o.porost, [0, -0.2, r * 0.25], [], [1.05, 0.6, 1]); s.dodaj(kolko(r * 0.98, 0.09, Math.PI * 2, 14), o.blask, [0, -dl * 0.52, 0], [Math.PI / 2, 0, 0]); });
  const tors = czesc((b2, s) => {
    skala(b2, 2.7, 1, [0, 0.6, 0], [1.2, 0.8, 0.9]); skala(b2, 3.3, 2, [0, 4, 0], [1.15, 1, 0.8]); skala(b2, 3.5, 4, [0, 7, 0], [1.4, 0.75, 0.85]);
    for (const k of [-1, 1]) { skala(b2, 1.9, 5 + k, [k * 4.5, 7.7, 0], [1, 0.9, 1]); b2.dodaj(kula(1.6, 1), o.porost, [k * 4.4, 8.8, -0.1], [], [1.2, 0.45, 1.1]); }
    b2.dodaj(kula(2.2, 1), o.porost, [0, 8.9, -0.6], [], [1.6, 0.4, 1]);
    // Zapomniana wieżyczka i drzewka na barkach: ktoś tu kiedyś mieszkał.
    b2.dodaj(walec(0.75, 0.9, 2.6, 9), "#a89c8a", [4.5, 10.3, -0.2]).dodaj(stozek(1.05, 1.3, 9), "#8a4a3a", [4.5, 12.2, -0.2]); s.dodaj(kostka(0.3, 0.5, 0.1), "#ffd88a", [4.5, 10.6, 0.62]);
    for (const [x, z, h] of [[-4.6, 0.3, 1.5], [-3.6, -0.7, 1.1], [-5.3, -0.6, 0.9]]) b2.dodaj(walec(0.1, 0.16, h, 6), DREWNO_CIEMNE, [x, 9.1 + h / 2, z]).dodaj(kula(h * 0.55, 1), o.porost, [x, 9.3 + h, z]);
    s.dodaj(new THREE.OctahedronGeometry(0.9), o.blask, [0, 5.4, -2.9], [], [1, 1.5, 0.8]);
    for (const [x, y] of [[-1.5, 6.6], [1.5, 6.6], [-1.3, 3.8], [1.3, 3.8]]) s.dodaj(kostka(0.16, 1.7, 0.16), o.blask, [x, y, 2.75], [0, 0, x * y > 0 ? 0.6 : -0.6]);
  });
  const glowa = czesc((b2, s) => { skala(b2, 1.7, 7, [0, 1.2, 0.3], [1, 1.05, 1]); skala(b2, 1.1, 8, [0, 0.4, 1.1], [1.2, 0.6, 1]); b2.dodaj(kula(1.5, 1), o.porost, [0, 2.3, -0.1], [], [1.1, 0.5, 1.1]); for (const k of [-1, 1]) { s.dodaj(kula(0.26, 1), o.blask, [k * 0.62, 1.45, 1.78]); b2.dodaj(stozek(0.32, 1.9, 7), KOSC, [k * 1.25, 2.9, 0], [0, 0, -k * 0.45]); } });
  const stopa = (nr) => czesc((b2) => { skala(b2, 1.7, nr, [0, 0.65, 0.45], [1.05, 0.62, 1.35]); for (const k of [-1, 0, 1]) skala(b2, 0.55, nr + 2 + k, [k * 0.95, 0.35, 2.3], [1, 0.8, 1.1]); });
  return { g, tors, glowa, uda: [0, 1].map((i) => czlon(KOLOS.udo, 1.35, 10 + i)), golenie: [0, 1].map((i) => czlon(KOLOS.udo, 1.2, 14 + i)), stopy: [0, 1].map((i) => stopa(20 + i)), ramiona: [0, 1].map((i) => czlon(KOLOS.ramie, 1.05, 24 + i)), przedramiona: [0, 1].map((i) => czlon(KOLOS.ramie, 1.15, 28 + i)) };
}
// Dwa człony między stawem a a końcem b, zgięte w stronę (gx, gy, gz).
function zegnij(gora, dol, a, b2, dl, gx, gy, gz) {
  const d = new THREE.Vector3().subVectors(b2, a), l = Math.min(d.length(), dl * 1.99) || 0.01; d.normalize();
  const staw = new THREE.Vector3(gx, gy, gz), koniec = a.clone().addScaledVector(d, l);
  staw.addScaledVector(d, -staw.dot(d)); if (staw.lengthSq() < 1e-4) staw.set(1, 0, 0); staw.normalize().multiplyScalar(Math.sqrt(Math.max(0, dl * dl - l * l / 4))).addScaledVector(d, l / 2).add(a);
  for (const [m, p, q] of [[gora, a, staw], [dol, staw, koniec]]) { m.position.copy(p); m.quaternion.setFromUnitVectors(wGore, osCzlonu.subVectors(p, q).normalize()); }
}

// ---------- Wędrówka ----------

function postawKolosa() {
  const o = KOLOSY[miejsce.kraina]; if (!o) return;
  const m = zbudujKolosa(o); miejsce.grupa.add(m.g);
  miejsce.kolos = { o, m, stan: "idzie", x: 0, z: 0, kat: 0, stopy: [0, 1].map(() => ({ x: 0, y: 0, z: 0 })), lezy: 0, dudni: 0, t: 0 };
  drogaKolosa(miejsce.kolos);
}
// Miejsce, kierunek i obie stopy wynikają wprost z godziny.
function drogaKolosa(k) {
  const s = Date.now() / 1000 * KOLOS.tempo % (Math.PI * 2 * KOLOS.promien), punkt = (dl, bok) => { const a = dl / KOLOS.promien, r = KOLOS.promien + bok; return [Math.sin(a) * r, Math.cos(a) * r]; };
  [k.x, k.z] = punkt(s, 0); k.kat = s / KOLOS.promien + Math.PI / 2;
  const cykl = KOLOS.krok * 2;
  k.stopy.forEach((f, i) => {
    const u = s / cykl + i * 0.5, n = Math.floor(u), r = u - n, wLocie = smukle(0.5, 1, r), dl = (n + 0.25 + wLocie - i * 0.5) * cykl;
    [f.x, f.z] = punkt(dl, (i ? 1 : -1) * KOLOS.rozstaw / 1.4); f.y = miejsce.wysokosc(f.x, f.z) + Math.sin(wLocie * Math.PI) * 2.6;
    if (k.krokNr?.[i] !== undefined && n > k.krokNr[i]) tupniecie(f); (k.krokNr ||= [])[i] = n;
  });
}
function tupniecie(f, mocno = false) {
  const d = odleglosc(f, bohater); if (d > 95) return;
  if (d < 60) { pierscien(f.x, f.z, mocno ? 8 : 5, "ziemia", 0.8); rozprysnij(f.x, miejsce.wysokosc(f.x, f.z) + 0.4, f.z, "ziemia", mocno ? 34 : 16, 7); }
  wstrzasnij((mocno ? 0.6 : 0.42) * (1 - d / 100)); if (d < 55) zagrajDzwiek("mocny");
}

// ---------- Walka ----------

function czescKolosa(k, x, z, rodzaj, nazwa, naSmierc) {
  const poziom = Math.max(postac.poziom, Math.min(...miejsce.strefy.map((s) => s.poziom))), w = dodajWroga("odlamek", x, z, poziom, { rodzaj, sila: 1.3 });
  return Object.assign(w, { nazwa, czescKolosa: true, cechy: [], rola: null, fale: 0, faza: 1, sztuczki: [], stan: "goni", cel: bohater, naSmierc: () => { rozprysnij(w.x, w.y + 1, w.z, "swiatlo", 60, 9); zagrajDzwiek("krytyk"); usunWroga(w); naSmierc(); } });
}
function krysztalyKolosa(k, ile = 1) {
  k.kryszt = k.stopy.map((f, i) => { const w = czescKolosa(k, f.x, f.z, "elita", `Kryształ ${i ? "prawej" : "lewej"} stopy`, () => { k.kryszt[i] = null; wstrzasnij(0.6); if (k.kryszt.some(Boolean)) napisNad(bohater, "Kolos się chwieje!", "#ffe08a", 22); else powalKolosa(k); }); w.maks = Math.round(k.zycieSerca * 0.32); w.zycie = w.maks * ile; return w; });
}
function wyzwijKolosa() {
  const k = kolosTu(); if (!k || k.stan !== "idzie") return;
  const proba = czescKolosa(k, k.x, k.z, "boss", "", () => {}); k.zycieSerca = k.zostaloSerca = proba.maks; usunWroga(proba);
  k.stan = "walka"; k.t = 0; k.atakOd = czasGry + 3; k.krokTeraz = null; for (const f of k.stopy) f.y = miejsce.wysokosc(f.x, f.z);
  krysztalyKolosa(k); oglos(`🗿 ${k.o.nazwa}`, "Rozbij kryształy przy stopach. Uciekaj, gdy podnosi nogę!"); zagrajDzwiek("porazka"); wstrzasnij(0.7); odswiezZadania();
}
function koniecKolosa(k) {
  for (const w of wrogowie.filter((x) => x.czescKolosa)) usunWroga(w);
  if (k.garb) { miejsce.wysokosc = k.garb.stara; miejsce.grupa.remove(k.garb.m); k.garb = null; }
  Object.assign(k, { stan: "idzie", lezy: 0, kryszt: null, serce: null, krokTeraz: null, krokNr: null, pochyl: 0 }); odswiezZadania();
}
// Ziemia wypiętrzona wokół leżącego olbrzyma. Ta sama funkcja daje wzgórze i drogę bohatera, więc pod nogami nic nie wisi.
function garbKolosa(k, x, z) {
  const s = Math.sin(k.kat), c1 = Math.cos(k.kat), dx = x - k.bx, dz = z - k.bz, wzdluz = dx * s + dz * c1, bok = Math.abs(dx * c1 - dz * s);
  return KOLOS.garb * (1 - smukle(3.2, 8.5, bok)) * smukle(-8, 1, wzdluz) * (1 - smukle(9, 17, wzdluz));
}
function powalKolosa(k) {
  k.stan = "pada"; k.t = 0; k.krokTeraz = null;
  const f = k.stopy, s = Math.sin(k.kat), c1 = Math.cos(k.kat); k.bx = (f[0].x + f[1].x) / 2 + s * 6; k.bz = (f[0].z + f[1].z) / 2 + c1 * 6;
  const l = Math.hypot(k.bx + s * 9, k.bz + c1 * 9), gr = miejsce.granica - 10; if (l > gr) { k.bx *= gr / l; k.bz *= gr / l; }
  k.ziemia = Math.max(...[1, 5, 9].map((d) => miejsce.wysokosc(k.bx + s * d, k.bz + c1 * d)));
  ostrzez({ sila: k.moc, wsciekly: 1, nazwa: k.o.nazwa }, { ksztalt: "linia", x: k.bx - s * 5, z: k.bz - c1 * 5, kat: k.kat, dl: 20, szer: 10, czas: 1.7, sila: 2, styl: "ziemia" });
  oglos("🗿 Kolos pada!", "Odsuń się, a potem wbiegnij mu na plecy.");
}
function polozKolosa(k) {
  const stara = miejsce.wysokosc, n = 34, p = [], kolory = [], g = new THREE.PlaneGeometry(26, 34, n, n).rotateX(-Math.PI / 2), a = g.attributes.position, s = Math.sin(k.kat), c1 = Math.cos(k.kat), ziemia = barwa(k.o.porost, "#6a5638", 0.55);
  k.stan = "lezy"; k.t = 0;
  for (let i = 0; i < a.count; i++) { const bok = a.getX(i), wzdluz = a.getZ(i) + 4, x = k.bx + s * wzdluz + c1 * bok, z = k.bz + c1 * wzdluz - s * bok, h = garbKolosa(k, x, z), j = 0.82 + 0.3 * Math.abs(Math.sin(i * 12.99) * 43758.5 % 1); a.setXYZ(i, x, stara(x, z) + h - (h < 0.05 ? 0.6 : 0.04), z); kolory.push(ziemia.r * j, ziemia.g * j, ziemia.b * j); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(kolory, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, MATERIAL_TERENU); m.receiveShadow = true; miejsce.grupa.add(m); miejsce.doZwolnienia.push(g);
  k.garb = { stara, m, ile: 1 }; miejsce.wysokosc = (x, z) => stara(x, z) + garbKolosa(k, x, z) * k.garb.ile;
  k.serce = czescKolosa(k, k.bx + s * 6, k.bz + c1 * 6, "boss", `Serce: ${k.o.nazwa}`, () => zwyciestwoNadKolosem(k)); k.serce.maks = k.zycieSerca; k.serce.zycie = k.zostaloSerca; k.pulsOd = czasGry + 3;
  tupniecie({ x: k.bx, z: k.bz }, true); wstrzasnij(1); for (let i = 0; i < 6; i++) rozprysnij(k.bx + s * i * 3, stara(k.bx, k.bz) + 1, k.bz + c1 * i * 3, "ziemia", 20, 10);
  oglos("💎 Serce odsłonięte!", `Masz ${KOLOS.lezy} sekund, zanim wstanie.`);
}
function wstanKolosie(k) {
  k.zostaloSerca = k.serce.zycie; usunWroga(k.serce); k.serce = null; k.stan = "wstaje"; k.t = 0;
  if (garbKolosa(k, bohater.x, bohater.z) > 0.6 && !bohater.martwy) { const s = Math.cos(k.kat), c1 = -Math.sin(k.kat), strona = Math.sign((bohater.x - k.bx) * s + (bohater.z - k.bz) * c1) || 1; k.zrzut = { x: s * strona * 13, z: c1 * strona * 13 }; napisNad(bohater, "Zrzuca cię!", "#ff9a6a", 22); }
  wstrzasnij(0.8); zagrajDzwiek("porazka"); oglos("🗿 Kolos wstaje!", `Serce ma jeszcze ${Math.ceil(100 * k.zostaloSerca / k.zycieSerca)}% życia. Powal go znowu.`);
}
function zwyciestwoNadKolosem(k) {
  const pierwszy = !postac.kolosy?.[miejsce.kraina], p = { x: bohater.x, z: bohater.z }, poziom = postac.poziom; k.serce = null; k.stan = "umiera"; k.t = 0;
  (postac.kolosy ||= {})[miejsce.kraina] = dzisiaj(); postac.licznik.kolosy = (postac.licznik.kolosy || 0) + 1;
  polozLup(p, { zloto: zlotoOdkrycia(80) }); polozLup(p, { material: "esencja", ile: 6 }); if (pierwszy) polozLup(p, { material: "klejnot", ile: 3 });
  polozLup(p, { sprzet: losowyLup(poziom, null, pierwszy ? "legendarny" : "epicki") }); dajDoswiadczenie(progPoziomu() * 0.15); sezonowo("swiat");
  { const x = k.bx + Math.sin(k.kat) * 5, z = k.bz + Math.cos(k.kat) * 5; ostatniCios({ x, y: miejsce.wysokosc(x, z) - 2, z, skala: 6 }); }
  oglos(`🗿 ${k.o.nazwa} zasypia`, pierwszy ? "Legendarny przedmiot i 3 klejnoty. Jutro znów ruszy w drogę." : "Jutro znów ruszy w drogę."); zagrajDzwiek("zwyciestwo"); sprawdzOsiagniecia(); odswiezZadania(); zapiszGre();
}
OSIAGNIECIA.kolos = { ikona: "🗿", nazwa: "Na barkach olbrzyma", opis: "Pokonaj 5 kolosów", warunek: (p) => (p.licznik.kolosy || 0) >= 5 };

function atakKolosa(k) {
  const wrog = { sila: k.moc, wsciekly: 1, nazwa: k.o.nazwa }, d = Math.hypot(bohater.x - k.x, bohater.z - k.z);
  if (d > 15 || Math.random() < 0.28) { // głazy z nieba
    k.rece = czasGry + 1.6; for (let i = 0; i < 6; i++) poCzasie(0.5 + i * 0.22, () => { if (k.stan === "walka") ostrzez(wrog, { ksztalt: "kolo", x: bohater.x + (Math.random() - 0.5) * (i ? 11 : 0), z: bohater.z + (Math.random() - 0.5) * (i ? 11 : 0), r: 2.6, czas: 1.15, sila: 1.5, styl: "ziemia" }); });
    k.atakOd = czasGry + 3.6; return;
  }
  const i = odleglosc(k.stopy[0], bohater) < odleglosc(k.stopy[1], bohater) ? 0 : 1, druga = k.stopy[1 - i], f = k.stopy[i];
  let x = bohater.x, z = bohater.z; const dd = Math.hypot(x - druga.x, z - druga.z) || 1, l = ogranicz(dd, 4.6, 9); x = druga.x + (x - druga.x) / dd * l; z = druga.z + (z - druga.z) / dd * l;
  k.krokTeraz = { i, t: 0, czas: 1.45, od: { ...f }, x, z };
  ostrzez(wrog, { ksztalt: "kolo", x, z, r: 4.3, czas: 1.45, sila: 2.4, styl: "ziemia", potem: () => { tupniecie({ x, z }, true); if (k.stan === "walka") ostrzez(wrog, { ksztalt: "pierscien", x, z, r1: 5, r: 9.5, czas: 0.95, sila: 1.4, styl: "ziemia" }); } });
  k.atakOd = czasGry + 3.4;
}
function ruszWalkeKolosa(k, dt) {
  k.t += dt;
  if (bohater.martwy > 0.5 || Math.hypot(bohater.x - k.x, bohater.z - k.z) > KOLOS.ucieczka) { if (k.stan !== "umiera") return koniecKolosa(k); }
  if (k.stan === "walka") {
    const q = k.krokTeraz;
    if (q) { q.t += dt; const u = Math.min(1, q.t / q.czas), f = k.stopy[q.i], v = smukle(0.15, 0.85, u); f.x = q.od.x + (q.x - q.od.x) * v; f.z = q.od.z + (q.z - q.od.z) * v; f.y = miejsce.wysokosc(f.x, f.z) + (u < 0.8 ? Math.sin(Math.min(1, u / 0.6) * Math.PI / 2) * 4.4 : 4.4 * Math.max(0, 1 - (u - 0.8) * 5)); if (u >= 1) k.krokTeraz = null; }
    else if (czasGry > k.atakOd && !bohater.martwy) atakKolosa(k);
    const cx = (k.stopy[0].x + k.stopy[1].x) / 2, cz = (k.stopy[0].z + k.stopy[1].z) / 2, m = Math.min(1, dt * 2.2); k.x += (cx - k.x) * m; k.z += (cz - k.z) * m; k.kat += roznicaKatow(Math.atan2(bohater.x - k.x, bohater.z - k.z), k.kat) * Math.min(1, dt * 0.7);
    k.kryszt.forEach((w, i) => { if (!w) return; const f = k.stopy[i], wys = f.y - miejsce.wysokosc(f.x, f.z); w.x = f.x; w.z = f.z; w.y = f.y; w.model.grupa.position.set(f.x + Math.sin(k.kat) * 1.9, f.y + 0.3, f.z + Math.cos(k.kat) * 1.9); w.ukryty = 0; w.wGorze = wys > 1.5; });
  } else if (k.stan === "pada") { k.lezy = smukle(0.25, 1, k.t / 1.7) ** 2; if (k.t > 1.7) { k.lezy = 1; polozKolosa(k); } }
  else if (k.stan === "lezy") {
    if (czasGry > k.pulsOd) { k.pulsOd = czasGry + 3.4; ostrzez({ sila: k.moc, wsciekly: 1, nazwa: k.o.nazwa }, { ksztalt: "pierscien", x: k.serce.x, z: k.serce.z, r1: 2.6, r: 7, czas: 1.2, sila: 1.2, styl: "swiatlo" }); }
    if (k.t > KOLOS.lezy) wstanKolosie(k);
  } else if (k.stan === "wstaje") {
    const u = Math.min(1, k.t / 1.6); k.lezy = 1 - smukle(0, 1, u); k.garb.ile = 1 - u; k.garb.m.scale.y = 1; k.garb.m.position.y = -KOLOS.garb * u;
    if (k.zrzut && u < 0.7) { bohater.x += k.zrzut.x * dt; bohater.z += k.zrzut.z * dt; wypchnij(bohater, bohater.r); }
    if (u >= 1) { miejsce.wysokosc = k.garb.stara; miejsce.grupa.remove(k.garb.m); k.garb = null; k.zrzut = null; k.stan = "walka"; k.atakOd = czasGry + 1.5; k.x = (k.stopy[0].x + k.stopy[1].x) / 2; k.z = (k.stopy[0].z + k.stopy[1].z) / 2; krysztalyKolosa(k, 0.6); }
  } else if (k.stan === "umiera" && k.t > 1 && Math.hypot(bohater.x - k.bx, bohater.z - k.bz) > 120) { koniecKolosa(k); k.m.g.visible = false; k.stan = "spi"; }
}
function pozaKolosa(k) {
  const { m, lezy } = k, s = Math.sin(k.kat), c1 = Math.cos(k.kat), stoi = 1 - lezy, podStopami = Math.min(k.stopy[0].y, k.stopy[1].y, miejsce.wysokosc(k.x, k.z) + 1), dol = podStopami + ((k.ziemia ?? podStopami) - podStopami) * lezy, kolysz = Math.sin(czasGry * 1.1) * 0.12;
  const hx = k.x * stoi + (k.bx ?? k.x) * lezy, hz = k.z * stoi + (k.bz ?? k.z) * lezy, hy = dol + (KOLOS.biodra + kolysz) * stoi + 3.5 * lezy, receWGorze = k.rece > czasGry ? 1 : 0; k.gora = (k.gora || 0) + (receWGorze - (k.gora || 0)) * 0.08;
  const wSwiat = (bok, y, przod) => new THREE.Vector3(hx + c1 * bok + s * przod, hy + y, hz - s * bok + c1 * przod), nachyl = lezy * 1.5 + 0.06, sn = Math.sin(nachyl), cn = Math.cos(nachyl), zTorsu = (bok, y, przod) => wSwiat(bok, y * cn - przod * sn, y * sn + przod * cn);
  m.tors.position.copy(wSwiat(0, 0, 0)); m.tors.rotation.set(nachyl, k.kat, 0, "YXZ"); m.glowa.position.copy(zTorsu(0, 9.1, 0.3));
  const patrz = k.stan === "walka" ? 0.5 : 0; m.glowa.rotation.set(lezy * 1.1 + patrz * stoi + Math.sin(czasGry * 0.7) * 0.05, k.kat + Math.sin(czasGry * 0.4) * 0.25 * stoi, 0, "YXZ");
  [0, 1].forEach((i) => {
    const strona = i ? 1 : -1, f = k.stopy[i], kostka2 = new THREE.Vector3(f.x, f.y + 0.9, f.z);
    zegnij(m.uda[i], m.golenie[i], wSwiat(strona * 1.9, 0, 0), kostka2, KOLOS.udo, s, 0.2 * lezy, c1); m.stopy[i].position.set(f.x, f.y, f.z); m.stopy[i].rotation.y = k.kat;
    const przeciw = k.stopy[1 - i], wych = ((przeciw.x - hx) * s + (przeciw.z - hz) * c1) * 0.55, bark = zTorsu(strona * 5, 7.4, 0), wisi = wSwiat(strona * 6.1, -1.6 + 0.4 * Math.abs(wych) * 0.3, wych + 0.8), wGorze = wSwiat(strona * 3.4, 15.5, 1.5), ziemia = wSwiat(strona * 7, -1.6, 12.5);
    zegnij(m.ramiona[i], m.przedramiona[i], bark, wisi.lerp(wGorze, k.gora * stoi).lerp(ziemia, lezy), KOLOS.ramie, -s + c1 * strona * 0.4, 0, -c1 - s * strona * 0.4);
  });
}
function ruszKolosa(dt) {
  if (miejsce?.rodzaj !== "kraina" || odlozonaPostac || postac.poziom < KOLOS.odPoziomu) return;
  if (miejsce.kolos === undefined) { miejsce.kolos = null; if (!kolosPokonany()) postawKolosa(); }
  const k = miejsce.kolos; if (!k || k.stan === "spi") return;
  k.moc ||= (() => { const l = liczbyWroga("odlamek", postac.poziom, "boss", 1.2); return l.atak; })();
  if (k.stan === "idzie") drogaKolosa(k); else ruszWalkeKolosa(k, dt);
  const d = Math.hypot(k.x - bohater.x, k.z - bohater.z); k.m.g.visible = d < 170; if (k.m.g.visible) pozaKolosa(k);
  if (d < 85 && k.stan === "idzie" && !k.widziany) { k.widziany = true; oglos(`🗿 ${k.o.nazwa}`, "Ziemia drży. Coś ogromnego idzie Rubieżami."); }
}
const kolosObok = () => { const k = kolosTu(); return k?.stan === "idzie" && Math.hypot(k.x - bohater.x, k.z - bohater.z) < KOLOS.wyzwanie && !miejsce.napad && !miejsce.odkrycia?.proba ? { opis: `Wyzwij: ${k.o.nazwa}`, zrob: wyzwijKolosa } : null; };
// Gdy olbrzym jest blisko i przed kamerą, widok odsuwa się i unosi wzrok, żeby objąć go całego.
let wzrokKolosa = 0;
function podniesWzrok(dt) {
  const k = kolosTu(); let cel1 = 0;
  if (k && k.stan !== "spi") { const d = Math.hypot(k.x - bohater.x, k.z - bohater.z), przed = -((k.x - bohater.x) * Math.sin(widok.kat) + (k.z - bohater.z) * Math.cos(widok.kat)) / (d || 1); cel1 = (1 - smukle(45, 85, d)) * smukle(-0.1, 0.6, d < 6 ? 0.5 : przed) * (1 - k.lezy * 0.8) * (0.35 + 0.65 * smukle(9, 20, d)); }
  return (wzrokKolosa += (cel1 - wzrokKolosa) * Math.min(1, dt * 1.6));
}
