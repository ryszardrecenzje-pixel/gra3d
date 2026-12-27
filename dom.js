// Własny dom na Południu: działka przy trakcie, trzy stopnie rozbudowy, trofea po bossach, odpoczynek i ogród.
// postac.dom: { stopien: 0 (brak) do 3, grzadki: [null albo { co, od }], trofea: [id], wypoczety: sekundy gry }.

const DOM = { r: 9.5, nauka: 0.1, stopnie: [
  { nazwa: "Chata", poziom: 5, koszt: { zloto: 500 }, grzadki: 2, trofea: 3, wypoczynek: 600 },
  { nazwa: "Dom z przybudówką", poziom: 18, koszt: { zloto: 4000, stal: 15, garbowana: 15 }, grzadki: 4, trofea: 5, wypoczynek: 900 },
  { nazwa: "Dwór z wieżą", poziom: 35, koszt: { zloto: 20000, stal: 40, klejnot: 20, esencja: 25 }, grzadki: 6, trofea: 8, wypoczynek: 1200 },
] };
// Rośliny rosną w prawdziwym czasie, także gdy gra jest wyłączona. minut: ile rosną, plon: co i ile dają.
const ROSLINY = {
  ziele: { ikona: "🌿", nazwa: "Ziele", minut: 10, cena: 10, kolor: "#7ac050", plon: { ziele: 8 } },
  kwiatNocy: { ikona: "🌙", nazwa: "Kwiat nocy", minut: 30, cena: 30, kolor: "#a07aff", plon: { kwiatNocy: 4 } },
  krysztal: { ikona: "🔷", nazwa: "Kryształowy krzew", minut: 60, cena: 60, kolor: "#8ad8ff", plon: { krysztal: 12, esencja: 1 } },
  korzen: { ikona: "🌟", nazwa: "Złoty korzeń", minut: 240, cena: 150, kolor: "#ffd24a", plon: { esencja: 6, serce: 1 }, zloto: 60 },
};
const mamDom = () => postac.dom.stopien > 0;
const stopienDomu = () => DOM.stopnie[postac.dom.stopien - 1];
const dzialka = () => (miejsce.rodzaj === "kraina" ? miejsce.osady?.find((o) => o.co === "dom") : null);
const wDomu = (x, z, zapas = 0) => { const o = dzialka(); return Boolean(o) && Math.hypot(x - o.x, z - o.z) < DOM.r + zapas; };
const wzrostRosliny = (g) => ogranicz((Date.now() - g.od) / (ROSLINY[g.co].minut * 60000), 0, 1);
const bossowieDomu = () => [...SPIS_WROGOW.values()].filter(([id, , boss]) => boss && postac.bestiariusz[id]).map(([id]) => id);
// Trofea wybrane przez gracza, a wolne cokoły zajmują same ostatni z pokonanych.
function trofeaDomu() {
  const lista = bossowieDomu(), wybrane = postac.dom.trofea.filter((id) => lista.includes(id));
  return [...wybrane, ...lista.reverse().filter((id) => !wybrane.includes(id))].slice(0, stopienDomu().trofea);
}

// ---------- W świecie ----------

const miejsceGrzadki = (i) => [5.4 + (i % 2) * 1.75, -3.4 + Math.floor(i / 2) * 2.5];
const miejsceTrofeum = (i, ile) => { const a = -1.15 + (ile > 1 ? i / (ile - 1) : 0.5) * 1.55; return [Math.sin(a) * 7.4 - 0.4, Math.cos(a) * 7.4]; };
OSADY.dom = { nazwa: "Twoja działka", r: DOM.r, postaw: (o) => {
  const p = odlozonaPostac || postac, { stopien } = p?.dom || { stopien: 0 }, b2 = new Bryla(), s = new Bryla(), los = losowanie(77), [sciany, dach] = ["#e8dcc4", "#8a3f34"];
  // Płot z przerwą na furtkę od strony drogi.
  for (let i = 0; i < 26; i++) { const a = i * Math.PI * 2 / 26; if (Math.cos(a) > 0.955) continue; const [x, z] = wOsadzie(o, Math.sin(a) * DOM.r, Math.cos(a) * DOM.r); o.ozdoby.dodaj("osada", "plot", x, z, 1, a + o.kat, "#ffffff"); }
  if (!stopien) {
    // Tablica: działka na sprzedaż.
    b2.dodaj(walec(0.07, 0.08, 1.9), "#6a4a32", [0, 0.95, 6]).dodaj(kostka(1.7, 0.8, 0.1), "#b08a58", [0, 1.75, 6.06]).dodaj(kostka(1.3, 0.09, 0.03), "#4a3424", [0, 1.92, 6.13]).dodaj(kostka(0.9, 0.09, 0.03), "#4a3424", [0, 1.7, 6.13]);
    for (const [x, z] of [[-2.5, -1.8], [2.5, -1.8], [-2.5, 2.2], [2.5, 2.2]]) b2.dodaj(walec(0.05, 0.05, 0.7), "#8a6a48", [x, 0.35, z]);
    drobiazg(o, "klody", -4.6, -3.2); drobiazg(o, "kamienie", 4.4, -3.4); drobiazg(o, "taczka", 3.4, 3.4);
    dodajBryle(b2, s, o.x, o.z, o.kat);
    return;
  }
  const dodajDom = (x, z, obrot) => { const [a, c1] = wOsadzie(o, x, z); zbudujDom(a, c1, o.kat + obrot, sciany, dach, los); dodajPrzeszkode(a, c1, 2.9); };
  dodajDom(-1, -3.6, 0);
  if (stopien > 1) dodajDom(-5.3, -1.6, Math.PI / 2);
  if (stopien > 2) { const [x, z] = wOsadzie(o, 3, -5.2); dodajBryle(new Bryla().gotowy("building_tower_A_red", 4.2), null, x, z, o.kat); dodajPrzeszkode(x, z, 2.1); }
  // Ścieżka do drzwi, skrzynka na listy i drobiazgi.
  for (let i = 0; i < 9; i++) b2.dodaj(glaz(0.5, i, 2), "#a89e90", [-1 + Math.sin(i * 2.1) * 0.25 + i * 0.12, 0.02, -0.8 + i * 1.05], [0, i, 0], [1, 0.16, 0.85]);
  drobiazg(o, "beczka", 1.9, -2.2);
  dodajBryle(b2, s, o.x, o.z, o.kat);
  const [lx, lz] = wOsadzie(o, 1.4, 8.3); pochodnia(o.ozdoby, "osada", lx, lz, "#ffcf7a");
} };
OSADY_KRAIN.poludnie.push("dom");

// To, co zmienia się w trakcie gry: grządki i trofea.
function urzadzDom() {
  const o = dzialka();
  if (!o) return;
  if (o.zmienne) { miejsce.grupa.remove(o.zmienne); o.siatki.forEach((x) => x.dispose()); }
  o.zmienne = new THREE.Group(); o.siatki = []; miejsce.grupa.add(o.zmienne); o.widok = widokDomu();
  if (odlozonaPostac || !mamDom()) return;
  const b2 = new Bryla(), s = new Bryla(), y0 = miejsce.wysokosc(o.x, o.z), y = (x, z) => { const [a, c1] = wOsadzie(o, x, z); return miejsce.wysokosc(a, c1) - y0; };
  for (let i = 0; i < stopienDomu().grzadki; i++) {
    const [x, z] = miejsceGrzadki(i), h = y(x, z), g = postac.dom.grzadki[i];
    b2.dodaj(kostka(1.35, 0.2, 1.9), "#4a3324", [x, h + 0.08, z]);
    for (const k of [-1, 1]) b2.dodaj(kostka(0.08, 0.3, 2), "#8a6242", [x + k * 0.7, h + 0.1, z]).dodaj(kostka(1.45, 0.3, 0.08), "#8a6242", [x, h + 0.1, z + k * 0.98]);
    if (!g) continue;
    const t = 0.25 + 0.75 * wzrostRosliny(g), { kolor } = ROSLINY[g.co], dojrzala = wzrostRosliny(g) >= 1;
    for (let j = 0; j < 6; j++) {
      const px = x + (j % 2 ? 0.32 : -0.32), pz = z - 0.6 + Math.floor(j / 2) * 0.6, a = j * 1.3;
      b2.dodaj(obly([[px, h + 0.15, pz, 0.025], [px + Math.sin(a) * 0.05, h + 0.15 + 0.28 * t, pz, 0.018], [px, h + 0.15 + 0.5 * t, pz + Math.cos(a) * 0.05, 0.006]], 5), "#5a8f3c");
      for (const k of [0, 2.1, 4.2]) b2.dodaj(kula(0.11 * t, 1), "#6aa848", [px + Math.sin(a + k) * 0.13 * t, h + 0.15 + 0.26 * t, pz + Math.cos(a + k) * 0.13 * t], [], [1, 0.45, 1]);
      (dojrzala ? s : b2).dodaj(kula(0.1 * t, 1), kolor, [px, h + 0.2 + 0.5 * t, pz]);
    }
  }
  const lista = trofeaDomu();
  lista.forEach((id, i) => {
    const [x, z] = miejsceTrofeum(i, lista.length), h = y(x, z), [a, c1] = wOsadzie(o, x, z);
    b2.dodaj(walec(0.5, 0.6, 0.6, 10), "#b0a89c", [x, h + 0.3, z]).dodaj(walec(0.58, 0.5, 0.12, 10), "#d8ccb4", [x, h + 0.64, z]).dodaj(kostka(0.5, 0.16, 0.04), "#d8a032", [x, h + 0.34, z + 0.57]);
    const m = zbudujModel("trofeum-" + id, WYGLADY[id], 1), pudlo = new THREE.Box3().setFromObject(m.grupa).getSize(new THREE.Vector3());
    m.grupa.scale.multiplyScalar(1.25 / Math.max(pudlo.y, pudlo.x * 0.8, pudlo.z * 0.8));
    ruszModel(m, { t: 1, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
    m.grupa.position.set(a, y0 + h + 0.7, c1); m.grupa.rotation.y = o.kat;
    for (const q of m.bryly) q.castShadow = false;
    o.zmienne.add(m.grupa);
  });
  const g = new THREE.Group();
  for (const [bryla, mat] of [[b2, MATERIAL], [s, MATERIAL_SWIATLA]]) { const siatka = bryla.siatka(); if (siatka) { const q = new THREE.Mesh(siatka, mat); q.receiveShadow = true; o.siatki.push(siatka); g.add(q); } }
  g.position.set(o.x, y0, o.z); g.rotation.y = o.kat; o.zmienne.add(g);
}
// Krótki opis tego, co stoi na działce. Gdy się zmieni, działkę trzeba urządzić od nowa.
const widokDomu = () => (odlozonaPostac || !mamDom() ? "" : [postac.dom.stopien, ...trofeaDomu(), ...postac.dom.grzadki.map((g) => (g ? g.co + Math.floor(wzrostRosliny(g) * 4) : "-"))].join());
// Raz na sekundę.
function pilnujDomu() {
  if (postac.dom.wypoczety > 0) postac.dom.wypoczety--;
  const o = dzialka();
  if (!o) return;
  const blisko = Math.hypot(o.x - bohater.x, o.z - bohater.z) < 70;
  if (blisko && o.widok !== widokDomu()) urzadzDom();
  if (o.zmienne) o.zmienne.visible = blisko;
}
function domObok() {
  const o = dzialka();
  if (!o || odlozonaPostac || !wDomu(bohater.x, bohater.z, 2)) return null;
  const blisko = ([x, z], r) => { const [a, c1] = wOsadzie(o, x, z); return Math.hypot(a - bohater.x, c1 - bohater.z) < r; };
  if (!mamDom()) return blisko([0, 6], 3.2) ? { opis: "Obejrzyj działkę", zrob: rozmowaDom } : null;
  for (let i = 0; i < stopienDomu().grzadki; i++) {
    if (!blisko(miejsceGrzadki(i), 1.5)) continue;
    const g = postac.dom.grzadki[i];
    if (!g) return { opis: "Zasadź roślinę", zrob: () => rozmowaSadzenia(i) };
    return wzrostRosliny(g) >= 1 ? { opis: `Zbierz: ${ROSLINY[g.co].nazwa}`, zrob: () => zbierzGrzadke(i) } : { opis: `${ROSLINY[g.co].nazwa}: dojrzeje za ${opisCzasu(g)}`, zrob: () => {} };
  }
  return blisko([-1, -0.6], 3) ? { opis: "Wejdź do domu", zrob: rozmowaDom } : null;
}
const opisCzasu = (g) => { const m = Math.ceil(ROSLINY[g.co].minut * (1 - wzrostRosliny(g))); return m > 60 ? `${Math.floor(m / 60)} godz. ${m % 60} min` : `${m} min`; };

// ---------- Ogród ----------

function zasadz(i, co) {
  if (postac.zloto < ROSLINY[co].cena || postac.dom.grzadki[i]) return;
  postac.zloto -= ROSLINY[co].cena; postac.dom.grzadki[i] = { co, od: Date.now() };
  zapiszGre(); urzadzDom(); zagrajDzwiek("moneta");
}
function zbierzGrzadke(i) {
  const g = postac.dom.grzadki[i];
  if (!g || wzrostRosliny(g) < 1) return;
  const r = ROSLINY[g.co];
  for (const [id, ile] of Object.entries(r.plon)) { dodajMaterial(id, ile); dziennik(`${MATERIALY[id].ikona} ${MATERIALY[id].nazwa} +${ile}`); }
  if (r.zloto) { const z = r.zloto * postac.poziom; postac.zloto += z; napisNad(bohater, `+${liczba(z)} złota`, "#ffd86a", 15); }
  postac.dom.grzadki[i] = null;
  wprawaZbieracza(2); sezonowo("zbior"); rozprysnij(bohater.x, bohater.y + 0.6, bohater.z, "swiatlo", 16);
  zapiszGre(); urzadzDom(); zagrajDzwiek("skrzynia");
}
function rozmowaSadzenia(i) {
  pokazRozmowe("Ogród", ["Rośliny rosną także wtedy, gdy gra jest wyłączona."], Object.entries(ROSLINY).map(([co, r]) => [`${r.ikona} ${r.nazwa}: ${r.minut < 60 ? r.minut + " min" : r.minut / 60 + " godz."}, daje ${[...Object.entries(r.plon).map(([id, ile]) => `${MATERIALY[id].nazwa.toLowerCase()} ×${ile}`), ...(r.zloto ? [`${liczba(r.zloto * postac.poziom)} zł`] : [])].join(", ")} · ${r.cena} zł`, () => { zasadz(i, co); zamknijOkno(); }, postac.zloto < r.cena]));
}

// ---------- Okno domu ----------

function odpocznij(godzina) {
  Object.assign(postac, { godzina }); postac.dom.wypoczety = stopienDomu().wypoczynek;
  bohater.zycie = maksZycie(); bohater.energia = maksEnergia();
  zamknijOkno(); zapiszGre(); zagrajDzwiek("awans");
  oglos("Wypoczęty", `Przez ${stopienDomu().wypoczynek / 60} minut gry zdobywasz o ${DOM.nauka * 100}% więcej doświadczenia.`);
}
function przebuduj() {
  const s = DOM.stopnie[postac.dom.stopien];
  if (!s || postac.poziom < s.poziom || !maMaterialy(s.koszt)) return;
  zaplac(s.koszt); postac.dom.stopien++;
  while (postac.dom.grzadki.length < s.grzadki) postac.dom.grzadki.push(null);
  wrocDoDomu(true); zagrajDzwiek("zwyciestwo");
  oglos(`🏡 ${s.nazwa} gotowa!`.replace("Dom z przybudówką gotowa", "Dom z przybudówką gotowy").replace("Dwór z wieżą gotowa", "Dwór z wieżą gotowy"), `Grządki: ${s.grzadki}, miejsca na trofea: ${s.trofea}.`);
}
// odNowa: buduje krainę jeszcze raz, żeby pokazać rozbudowany dom.
function wrocDoDomu(odNowa = false) {
  zamknijOkno(); zsiadz(); koniecLowienia();
  if (odNowa || miejsce.kraina !== "poludnie" || wyprawa) wejdzDoKrainy("poludnie");
  const o = dzialka(), [x, z] = wOsadzie(o, 0.3, 4.2);
  postawBohatera(x, z, o.kat + Math.PI); Object.assign(widok, { x, z, y: bohater.y }); pilnujDomu();
}
function rozmowaDom() {
  const nast = DOM.stopnie[postac.dom.stopien], po = () => { zapiszGre(); urzadzDom(); rozmowaDom(); };
  const rozbudowa = nast ? [el("h3", mamDom() ? "Rozbudowa" : "Działka na sprzedaż"), el("div", "", "kafle", [kafelPrzepisu(`🏡 ${nast.nazwa}`, [`Grządki: ${nast.grzadki}, trofea: ${nast.trofea}`, `Odpoczynek na ${nast.wypoczynek / 60} minut`, postac.poziom < nast.poziom ? `Od ${nast.poziom}. poziomu postaci` : ""].filter(Boolean), nast.koszt, 1, [guzik(mamDom() ? "Rozbuduj" : "Kup i zbuduj", przebuduj, postac.poziom < nast.poziom || !maMaterialy(nast.koszt))])])] : [];
  if (!mamDom()) return pokazRozmowe("Twoja działka", ["Spokojne miejsce przy trakcie. W domu odpoczniesz, założysz ogród i ustawisz trofea po pokonanych bossach.", ...rozbudowa], []);
  const lista = bossowieDomu(), stoja = trofeaDomu(), wybrane = postac.dom.trofea;
  pokazRozmowe("Twój dom", [`${stopienDomu().nazwa}. ${postac.dom.wypoczety > 0 ? `Wypoczynek działa jeszcze ${Math.ceil(postac.dom.wypoczety / 60)} min.` : "Ogień trzaska w kominku."}`, ...rozbudowa,
    el("h3", `Trofea: ${stoja.length} z ${stopienDomu().trofea}`), lista.length ? el("p", "Wybierz, co ma stać na cokołach. Wolne miejsca zapełniają się same.") : el("p", "Pokonaj pierwszego bossa, a jego figurka stanie przed domem."),
    el("div", "", "kafle", lista.map((id) => el("div", "", "kafel" + (stoja.includes(id) ? " mam" : ""), [el("strong", PRZECIWNICY[id].nazwa), guzik(wybrane.includes(id) ? "Zdejmij z listy" : "Wybierz", () => { postac.dom.trofea = wybrane.includes(id) ? wybrane.filter((x) => x !== id) : [...wybrane, id].slice(-stopienDomu().trofea); po(); })])))],
    [["Odpocznij do rana", () => odpocznij(7)], ["Odpocznij do nocy", () => odpocznij(22)]]);
}
