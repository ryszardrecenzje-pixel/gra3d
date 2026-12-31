// Żywioł lochu: podłoże, prąd, lawa albo czas, które zmieniają walkę inaczej w każdym lochu. Działa w zwykłych lochach i Koszmarze dla jednej osoby.
// miejsce.zywiol: { id, t, … }. Zagrożenia ranią też wrogów, więc można je w nie wciągać. Pojawiają się tylko w walce.

const RODZAJE_ZYWIOLU = {
  slisko: { ikona: "🧊", nazwa: "Śliska podłoga", opis: "Trudno się tu rozpędzić i zatrzymać. Skręcaj wcześniej." },
  lawa: { ikona: "🌋", nazwa: "Lawa pod posadzką", opis: "W walce spod podłogi tryska lawa. Parzy też wrogów." },
  prad: { ikona: "🌊", nazwa: "Podwodny prąd", opis: "Prąd znosi ciebie i wrogów. Co chwilę zmienia kierunek." },
  wiatr: { ikona: "💨", nazwa: "Porywy wiatru", opis: "Gdy powietrze zaczyna gwizdać, zaraz przyjdzie poryw." },
  grzyby: { ikona: "🍄", nazwa: "Wybuchowe grzyby", opis: "Podejdź do grzyba i odskocz: pyłek zatruje tych, którzy cię gonią." },
  ksiezyc: { ikona: "🪨", nazwa: "Lekkie kroki, ciężkie kamienie", opis: "Przewrót niesie dalej, a w walce z góry spadają odłamki, także na wrogów." },
  czas: { ikona: "⏳", nazwa: "Potknięcia czasu", opis: "W walce czas wrogów raz zwalnia, a raz przyspiesza." },
  kosci: { ikona: "🦴", nazwa: "Niespokojne kości", opis: "Pokonany wróg czasem wstaje jeszcze raz, słabszy." },
  slowo: { ikona: "📜", nazwa: "Słowa mocy", opis: "W walce na podłodze zapala się słowo. Stań na nim, zanim skorzystają wrogowie." },
};
const ZYWIOL_LOCHU = {
  krypta: "kosci", jaskinia: "grzyby", swiatynia: "prad", kuznia: "lawa", twierdza: "lawa", lodowiec: "slisko", las: "grzyby", biblioteka: "slowo", tron: "slowo",
  wydmy: "wiatr", ogrody: "grzyby", zegar: "czas", pustka: "slowo", ksiezyc: "ksiezyc", huta: "lawa", komety: "ksiezyc", korona: "slowo",
  rafa: "prad", wraki: "prad", row: "prad", tafla: "slisko", gniazdaBurz: "wiatr", mlyny: "wiatr", porzucone: "kosci", okoCyklonu: "wiatr",
};
const PORYWY = { cisza: 7, gwizd: 1.2, poryw: 2.6, sila: 4.2 };
const CZAS_LOCHU = { zwykly: 9, wolny: 4, szybki: 2.5 };
const zywiolJest = (id) => miejsce?.zywiol?.id === id;

// Woła to wejdzDoKomnaty, gdy piętro jest już zaludnione.
function ustawZywiol(u, rodzaj, poziom, sila) {
  const id = ZYWIOL_LOCHU[wyprawa.loch], przygoda = miejsce.przygoda?.rodzaj;
  // W pierwszym lochu nowa postać uczy się zwykłej walki.
  if (!id || !zwyklaDroga() && !wyprawa.tajny || wyprawa.wspolny || rodzaj === "kapliczka" || OSOBLIWOSCI[rodzaj] || ["spiacy", "ucieczka"].includes(przygoda) || !rozneLochy()) return;
  const los = losKomnaty(91);
  miejsce.zywiol = { id, t: 0, kat: los() * 6.3, rana: { nazwa: RODZAJE_ZYWIOLU[id].nazwa, sila: liczbyWroga(mieszkancy(wyprawa.loch)[1], poziom, "sredni", sila).atak, wsciekly: 1, martwy: 1, x: 0, z: 0 } };
  if (id === "grzyby") postawGrzyby(u, los);
  if (!wyprawa.zywiolZnany) { wyprawa.zywiolZnany = true; dziennik(`${RODZAJE_ZYWIOLU[id].ikona} ${RODZAJE_ZYWIOLU[id].nazwa}. ${RODZAJE_ZYWIOLU[id].opis}`, "#a8e4ff"); }
}
function postawGrzyby(u, los) {
  const z = miejsce.zywiol; z.grzyby = [];
  for (let i = 0; i < 500 && z.grzyby.length < (u.labirynt ? 14 : 6); i++) {
    const o = zListy(u.odc, los), t = los(), a = los() * 6.3, d = Math.sqrt(los()) * o[4], x = o[0] + (o[2] - o[0]) * t + Math.cos(a) * d, y = o[1] + (o[3] - o[1]) * t + Math.sin(a) * d;
    if (wnetrze(x, y)[0] < 1.6 || !wolneMiejsce(x, y, 0.8) || !dalekoOdSkrytki(u, x, y) || Math.hypot(x - u.we[0], y - u.we[1]) < 6 || Math.hypot(x - u.wy[0], y - u.wy[1]) < 4 || z.grzyby.some((g) => Math.hypot(g.x - x, g.z - y) < 5)) continue;
    const b2 = new Bryla(), s = new Bryla(), g = new THREE.Group();
    b2.dodaj(walec(0.16, 0.24, 0.7, 8), "#e8dcc0", [0, 0.35, 0]).dodaj(kula(0.6), "#9a3fb0", [0, 0.75, 0], [], [1, 0.6, 1]);
    for (let k = 0; k < 6; k++) s.dodaj(kula(0.09), "#d8ff7a", [Math.cos(k * 1.05) * 0.42, 0.95, Math.sin(k * 1.05) * 0.42]);
    g.add(siatkaBryly(b2), siatkaBryly(s, MATERIAL_SWIATLA)); g.position.set(x, 0, y); miejsce.grupa.add(g);
    z.grzyby.push({ x, z: y, model: g });
  }
}
// Wrogowie w zasięgu zagrożenia tracą część życia, a bossowie dużo mniej.
function ranaZywiolu(x, z, r, ile, styl) {
  for (const w of wrogowWokol(x, z, r)) if (!w.martwy && widac(w, { x, z })) { rozzlosc(w, bohater); zran(w, Math.max(1, w.maks * ile * ({ boss: 0.1, elita: 0.4 }[w.rodzaj] || 1)), KOLORY_EFEKTOW[styl][0], false, true); }
}
function zagrozenieZywiolu(x, z, r, czas, sila, styl, ile, potem) {
  const { rana } = miejsce.zywiol, tu = miejsce;
  Object.assign(rana, { x, z });
  kolo(rana, x, z, r, czas, sila, styl, () => { if (tu !== miejsce) return; ranaZywiolu(x, z, r, ile, styl); potem?.(); });
}
// Losowy punkt przy bohaterze, na podłodze i nie za murem.
function punktObok(od, doIlu) {
  for (let i = 0; i < 12; i++) { const a = Math.random() * 6.3, d = od + Math.random() * (doIlu - od), p = { x: bohater.x + Math.cos(a) * d, z: bohater.z + Math.sin(a) * d }; if (wnetrze(p.x, p.z)[0] > 1.2 && widac(bohater, p)) return p; }
  return null;
}
const wrogWPoblizu = () => wrogowie.filter((w) => !w.martwy && w.stan === "goni" && odleglosc(w, bohater) < 14).sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater))[0];

// Prąd i wiatr: w którą stronę i jak mocno teraz pcha.
function pchnij(kat, sila, dt) {
  const dx = Math.sin(kat) * sila * dt, dz = Math.cos(kat) * sila * dt;
  if (!(bohater.przewrot >= 0) && !bohater.lot) { bohater.x += dx; bohater.z += dz; wypchnij(bohater, bohater.r); }
  for (const w of wrogowie) if (!w.martwy && w.stan === "goni" && w.rodzaj !== "boss" && !PRZECIWNICY[w.id].ciezki && !w.schowany) { w.x += dx * 0.7; w.z += dz * 0.7; }
}
function smugi(kat, dt, gestosc, kolor, szybko) {
  if (Math.random() > dt * gestosc) return;
  const p = { x: bohater.x + (Math.random() - 0.5) * 16, z: bohater.z + (Math.random() - 0.5) * 16 };
  if (wnetrze(p.x, p.z)[0] > 0.3) czastka(p.x, 0.3 + Math.random() * 1.6, p.z, Math.sin(kat) * szybko, 0, Math.cos(kat) * szybko, kolor, 0.9, 0);
}
const RUCH_ZYWIOLU = {
  prad: (z, dt) => { if (z.t > 10) { z.t = 0; z.dokad = z.kat + 1.4 + Math.random() * 3.4; } if (z.dokad !== undefined) z.kat += roznicaKatow(z.dokad, z.kat) * Math.min(1, dt * 1.5); pchnij(z.kat, 1.5, dt); smugi(z.kat, dt, 38, "#a8f0ff", 5); },
  wiatr: (z, dt) => {
    if (z.t > PORYWY.cisza + PORYWY.gwizd + PORYWY.poryw) { z.t = 0; z.kat = Math.random() * 6.3; z.gwizdal = false; }
    if (z.t < PORYWY.cisza) return;
    if (!z.gwizdal) { z.gwizdal = true; if (bohater.wWalce > 0) { napisNad(bohater, "💨 poryw!", "#e8f0ff", 16); zagrajDzwiek("unik"); } }
    const wieje = z.t > PORYWY.cisza + PORYWY.gwizd;
    smugi(z.kat, dt, wieje ? 60 : 22, "#f0f4ff", wieje ? 13 : 5);
    if (wieje) pchnij(z.kat, PORYWY.sila, dt);
  },
  lawa: (z) => {
    if (z.t < 6.5 || !(bohater.wWalce > 0)) return;
    z.t = 0;
    const w = wrogWPoblizu(), miejsca = [punktObok(0, 3.5), w && { x: w.x, z: w.z }].filter(Boolean);
    for (const p of miejsca) zagrozenieZywiolu(p.x, p.z, 2.5, 1.5, 1.2, "ogien", 0.2, () => polozPole(miejsce.zywiol.rana, "ogien", p.x, p.z, 2, 4));
  },
  ksiezyc: (z) => {
    if (z.t < 7 || !(bohater.wWalce > 0)) return;
    z.t = 0;
    for (let i = 0; i < 3; i++) { const p = punktObok(0, 7); if (p) poCzasie(i * 0.35, () => { if (miejsce.zywiol) zagrozenieZywiolu(p.x, p.z, 2.8, 1.4, 1.3, "ziemia", 0.22); }); }
  },
  grzyby: (z) => {
    for (const g of z.grzyby) if (!g.pekl && (Math.hypot(g.x - bohater.x, g.z - bohater.z) < 1.7 || wrogowie.some((w) => !w.martwy && w.stan === "goni" && Math.hypot(g.x - w.x, g.z - w.z) < 1.2))) {
      g.pekl = true; zagrajDzwiek("trucizna");
      zagrozenieZywiolu(g.x, g.z, 3.2, 1, 1, "trucizna", 0.25, () => { g.model.visible = false; });
    }
  },
  czas: (z) => {
    const { zwykly, wolny, szybki } = CZAS_LOCHU, stan = z.t < zwykly ? "" : z.t < zwykly + wolny ? "wolny" : "szybki";
    if (!stan && !(bohater.wWalce > 0)) z.t = Math.min(z.t, zwykly - 1.5);
    if (stan && stan !== z.stan) { napisNad(bohater, stan === "wolny" ? "⏳ czas zwalnia" : "⏩ czas goni!", stan === "wolny" ? "#a8ffd8" : "#ffb08a", 18); zagrajDzwiek("sztuczka"); pierscien(bohater.x, bohater.z, 7, stan === "wolny" ? "dusze" : "ogien", 0.6); }
    z.stan = stan;
    if (z.t > zwykly + wolny + szybki) z.t = 0;
  },
  slowo: (z, dt) => {
    const s = z.slowo;
    if (!s) {
      if (z.t < 9 || !(bohater.wWalce > 0)) return;
      const p = punktObok(4, 7); if (!p) return;
      const m = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.25, 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffe07a", transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }));
      m.position.set(p.x, 0.15, p.z); miejsce.grupa.add(m); miejsce.doZwolnienia.push(m.geometry, m.material);
      z.slowo = { ...p, m, zostalo: 7 }; zagrajDzwiek("wspomnienie"); return;
    }
    s.zostalo -= dt; s.m.rotation.y += dt; s.m.material.opacity = Math.min(0.8, s.zostalo * 0.3);
    if (Math.random() < dt * 12) czastka(s.x + Math.random() - 0.5, 0.3, s.z + Math.random() - 0.5, 0, 1.8, 0, "#ffe07a", 0.8, 0);
    const mam = odleglosc(s, bohater) < 1.4;
    if (!mam && s.zostalo > 0) return;
    miejsce.grupa.remove(s.m); z.slowo = null; z.t = 0;
    if (mam) { wzmocnieniaPostaci.push({ premie: { obrazenia: 0.25 }, zostalo: 8, ikona: "📜" }); bohater.energia = Math.min(maksEnergia(), bohater.energia + maksEnergia() * 0.3); napisNad(bohater, "Słowo mocy: obrażenia +25%", "#ffe07a", 17); unoszace(bohater.x, bohater.y, bohater.z, "swiatlo", 26); zagrajDzwiek("awans"); }
    else for (const w of wrogowWokol(bohater.x, bohater.z, 12)) if (!w.martwy && w.rodzaj !== "boss") { w.zycie = Math.min(w.maks, w.zycie + w.maks * 0.15); napisNad(w, "+", "#7dff9a", 16); }
  },
};
function ruszZywiol(dt) {
  const z = miejsce.zywiol;
  if (!z || bohater.martwy) return;
  z.t += dt; RUCH_ZYWIOLU[z.id]?.(z, dt);
}
// Na lodzie bohater rozpędza się i zatrzymuje powoli. Automat dostaje lżejszy poślizg, żeby nie krążył wokół celu.
function poslizg(dt, sx, sz) {
  const z = miejsce.zywiol;
  if (z?.id !== "slisko") return [sx, sz];
  const m = 1 - Math.exp(-dt * (automat ? 8 : 2.6));
  z.vx = (z.vx || 0) + (sx - (z.vx || 0)) * m; z.vz = (z.vz || 0) + (sz - (z.vz || 0)) * m;
  return Math.hypot(z.vx, z.vz) < 0.06 ? [0, 0] : [z.vx, z.vz];
}
const tempoWroga = (w) => { const s = miejsce.zywiol?.stan; return s === "wolny" ? (w.rodzaj === "boss" ? 0.65 : 0.35) : s === "szybki" ? 1.35 : 1; };
const lekkiPrzewrot = () => (zywiolJest("ksiezyc") ? 1.45 : 1);
// Krypta: część pokonanych wstaje po chwili. Druga śmierć jest ostateczna i nic już nie daje.
function wstajaKosci(w) {
  if (!zywiolJest("kosci") || w.wstal || w.zlodziej || w.nemezis || w.id === "mimik" || ["elita", "boss", "odlamek"].includes(w.rodzaj) || Math.random() > 0.22) return;
  const tu = miejsce, { id, x, z, poziom, gromada } = w;
  for (let i = 1; i < 5; i++) poCzasie(i * 0.5, () => { if (tu === miejsce) rozprysnij(x, 0.3, z, "dusze", 7, 2); });
  poCzasie(2.4, () => {
    if (tu !== miejsce || bohater.martwy || !wyprawa) return;
    const n = dodajWroga(id, x, z, poziom, { sila: miejsce.silaKomnaty * 0.8 });
    n.zycie = n.maks = Math.max(1, Math.round(n.maks * 0.4)); Object.assign(n, { wstal: true, tlo: true, bezLupow: true, doswiadczenie: 0, gromada, domX: x, domZ: z });
    napisNad(n, "🦴 wstaje!", "#b8ffd0", 17); zagrajDzwiek("mrok"); rozzlosc(n, bohater);
  });
}
const opisZywiolu = (loch) => { const z = RODZAJE_ZYWIOLU[ZYWIOL_LOCHU[loch]]; return z ? `${z.ikona} ${z.nazwa}: ${z.opis}` : ""; };
