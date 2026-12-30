// Rozwój osad: karawany, pomoc podróżnym i zadania osady dają punkty, a za nie przybywa domów, mieszkańców, kupców i zadań.
// postac.wioski.rozwoj: { kraina: punkty }, postac.wioski.zadania: { kraina: [{ co, ile, gotowe }] } (na jeden dzień).
// Nowe domy muszą mieścić się w promieniu osady (OSADY.wioska.r), bo położenie drzew i gniazd nie może zależeć od postaci.

const STOPNIE_OSADY = [
  { nazwa: "Osada", od: 0, opis: "kilka chat przy ognisku" },
  { nazwa: "Wieś", od: 5, domy: [2.5, -2.5], opis: "dwa nowe domy, zielarz z tanimi miksturami, 6 towarów u handlarki" },
  { nazwa: "Miasteczko", od: 15, domy: [1.42, -1.42], opis: "dwa nowe domy, płatnerka z codziennym przedmiotem, karawany płacą o 25% więcej" },
  { nazwa: "Gród", od: 35, domy: [0.52, -0.52], opis: "domy przy bramie i sztandary, codzienna skrzynia od starosty, karawany płacą o 50% więcej" },
];
const PUNKTY_OSADY = { karawana: 3, obrona: 1, zadanie: 1 };
const punktyOsady = (kraina = miejsce.kraina) => postac?.wioski?.rozwoj?.[kraina] || 0;
const stopienOsady = (kraina = miejsce.kraina) => STOPNIE_OSADY.reduce((n, s, i) => (punktyOsady(kraina) >= s.od ? i : n), 0);
const premiaKarawany = () => [1, 1, 1.25, 1.5][stopienOsady()];
function rozwinOsade(ile, kraina = miejsce.kraina) {
  if (odlozonaPostac || !WIOSKI[kraina]) return;
  const w = daneWiosek(), przed = stopienOsady(kraina);
  w.rozwoj = { ...w.rozwoj, [kraina]: punktyOsady(kraina) + ile };
  const s = stopienOsady(kraina), dalej = STOPNIE_OSADY[s + 1];
  if (s > przed) { miejsce.staraOsada = true; dziennik(`🏘️ ${WIOSKI[kraina]} to teraz ${STOPNIE_OSADY[s].nazwa.toLowerCase()}: ${STOPNIE_OSADY[s].opis}.`, "#ffd86a"); poCzasie(5, () => oglos(`🏘️ ${WIOSKI[kraina]} rośnie!`, `Nowy stopień: ${STOPNIE_OSADY[s].nazwa}.`)); }
  else if (dalej) dziennik(`🏘️ ${WIOSKI[kraina]}: +${ile} do rozwoju (${punktyOsady(kraina)} z ${dalej.od})`, "#c8e0a0");
}
// Nowe domy stają, gdy nic się nie dzieje, bo krainę trzeba wtedy zbudować od nowa.
function pilnujBudowy() {
  if (!miejsce.staraOsada || miejsce.rodzaj !== "kraina" || okno || trwaScena || lupy.length || podopieczny || lowienie || bohater.wWalce > 0 || bohater.martwy || miejsce.wolanie) return;
  const { x, z, kat } = bohater;
  wejdzDoKrainy(miejsce.kraina);
  postawBohatera(x, z, kat); Object.assign(widok, { x, z, y: bohater.y });
}

// ---------- Budynki i mieszkańcy ----------

function rozbudujOsade(o, dom1) {
  const s = stopienOsady();
  for (const st of STOPNIE_OSADY.slice(1, s + 1)) for (const a of st.domy) dom1(a, 14, 0.92);
  if (s >= 1) { drobiazg(o, "stolek", 2.2, 0.8); drobiazg(o, "klody", 7.4, -3); drobiazg(o, "worek", -4.6, -3.4); }
  if (s >= 2) { drobiazg(o, "beczka", 4.7, -3.6); drobiazg(o, "stojakBroni", 5.4, -2.6, -0.8); for (const k of [-1, 1]) { const [x, z] = wOsadzie(o, 5.2 * k, 7.6); pochodnia(o.ozdoby, "osada", x, z, "#ffcf7a"); } }
  if (s < 3) return;
  const b2 = new Bryla(), barwa1 = { poludnie: "#a8323a", polnoc: "#3a6fb8", zaswiaty: "#6a3aa0", gwiazdy: "#c9973a", glebia: "#2f9a8a", wyspy: "#4a7fae" }[miejsce.kraina] || KLIMATY[miejsce.kraina].sztandar;
  for (const k of [-1, 1]) {
    const x = 2.7 * k;
    b2.dodaj(walec(0.09, 0.12, 5.2, 8), "#5c4230", [x, 2.6, 12.6]).dodaj(kostka(1.1, 2.2, 0.06), barwa1, [x, 3.8, 12.72]).dodaj(kostka(1.1, 0.12, 0.1), "#f0c04a", [x, 4.95, 12.72]).dodaj(kula(0.16), "#f0c04a", [x, 5.3, 12.6]);
    const [px, pz] = wOsadzie(o, x, 12.6); dodajPrzeszkode(px, pz, 0.3);
  }
  dodajBryle(b2, null, o.x, o.z, o.kat);
}
Object.assign(NPC_WIOSKI, {
  zielarzOsady: { od: 1, nazwa: "Zielarz Ostoja", rola: "Tanie mikstury", lx: -3.6, lz: -2.9, wyglad: ["czlowiek", { szer: 5, szata: true, wlosy: "#c8c4c0", broda: "#c8c4c0", tunika: "#4f7f4a", obszycie: "#d8c090" }], otworz: () => rozmowaZielarza() },
  platnerka: { od: 2, nazwa: "Płatnerka Gromka", rola: "Przedmiot dnia", lx: 3.6, lz: -2.9, wyglad: ["czlowiek", { kobieta: true, szer: 6, wlosy: "#a8401c", tunika: "#5a4a40", brzuch: "#3a2a20", rekaw: "#e0a878", bron: "mlot" }], otworz: () => rozmowaPlatnerki() },
});
const dodatkowiMieszkancy = () => 3 + stopienOsady() * 2;

function rozmowaZielarza() {
  const p = postac, cena = Math.round((12 + p.poziom * 3) * mnoznikCen() * rabatMikstur() * 0.75), energia = Math.round((9 + p.poziom * 2) * mnoznikCen() * 0.75);
  const kup = (napis, ile, zrob) => [`${napis} · ${liczba(ile)} zł`, () => { if (p.zloto < ile) return; p.zloto -= ile; zrob(); zagrajDzwiek("moneta"); zapiszGre(); rozmowaZielarza(); }, p.zloto < ile];
  pokazRozmowe("Zielarz Ostoja", ["„Zbieram o świcie, sprzedaję do zmroku. Taniej niż w mieście, bo nie płacę za stragan.”", el("p", `Masz ${liczba(p.zloto)} zł, mikstury życia: ${p.mikstury}, mikstury energii: ${p.miksturyEnergii}.`)],
    [kup("Mikstura życia", cena, () => p.mikstury++), kup("5 mikstur życia", cena * 5, () => { p.mikstury += 5; }), kup("Mikstura energii", energia, () => p.miksturyEnergii++)]);
}
// Ten sam przedmiot przez cały dzień, ale inny dla każdej klasy i krainy.
const przedmiotDnia = () => zZiarnem(`platnerka ${miejsce.kraina} ${dzisiaj()} ${postac.klasa}`, () => { const l = Object.keys(SPRZET[postac.klasa]), r = Math.random(); return stworzPrzedmiot(l[Math.floor(Math.random() * l.length)], rangaPoziomu(postac.poziom) + 1, r < 0.5 ? "epicki" : "rzadki"); });
function rozmowaPlatnerki() {
  const w = daneWiosek(), nr = `${miejsce.kraina}-platnerka`, p = przedmiotDnia(), cena = Math.round(cenaRzeczy(p) * 6 * mnoznikCen()), wziete = w.kupione.includes(nr), zmiana = ocenaZamiany(p);
  pokazRozmowe("Płatnerka Gromka", ["„Robię jedną rzecz dziennie, ale za to porządnie.”", el("div", "", "kafel", [el("strong", tytulPrzedmiotu(p)), el("small", `${JAKOSCI[p.jakosc].nazwa}, ${MIEJSCA[wzor(p).miejsce]}`), el("small", zmiana > 0.004 ? `Lepsze od założonego o ${procent(zmiana)}` : "Nie lepsze od założonego", zmiana > 0.004 ? "stac" : "ciche")]), el("p", `Masz ${liczba(postac.zloto)} zł.`, "ciche")],
    [[wziete ? "Sprzedane, wróć jutro" : `Kup · ${liczba(cena)} zł`, () => { if (postac.zloto < cena || plecakPelny()) return; postac.zloto -= cena; postac.plecak.push(p); w.kupione.push(nr); zagrajDzwiek("moneta"); zapiszGre(); rozmowaPlatnerki(); }, wziete || postac.zloto < cena || plecakPelny()]]);
}

// ---------- Zadania osady ----------

const ZADANIA_OSADY = [
  { rodzaj: "wrog", ile: 25, tekst: "Oczyść okolicę z potworów" }, { rodzaj: "elita", ile: 2, tekst: "Pokonaj hersztów, którzy nękają drogę" }, { rodzaj: "zbior", ile: 5, tekst: "Nazbieraj ziół, rud albo plonów" }, { rodzaj: "odlamek", ile: 1, tekst: "Rozbij Odłamek Głosu w okolicy" },
  { material: "ziele", ile: 8, tekst: "Przynieś zioła dla chorych" }, { material: "skora", ile: 8, tekst: "Przynieś skóry na dachy" }, { material: "ruda", ile: 8, tekst: "Przynieś rudę na gwoździe" }, { material: "ryba", ile: 3, tekst: "Przynieś ryby na wspólny obiad" },
];
// Od razu działają w odwiedzonej osadzie. Z rozwojem jest ich więcej: od 1 do 4 dziennie.
function zadaniaOsady(kraina = miejsce.kraina) {
  const w = daneWiosek(), ile = 1 + stopienOsady(kraina), l = ((w.zadania ||= {})[kraina] ||= []);
  if (l.length < ile) { const los = zZiarnem(`zadania osady ${kraina} ${dzisiaj()}`, () => ZADANIA_OSADY.map((_, i) => [Math.random(), i]).sort((x, y) => x[0] - y[0]).map((x) => x[1])); while (l.length < ile) l.push({ co: los[l.length], ile: 0, gotowe: false }); }
  return l;
}
function osadowo(rodzaj, ile) {
  const k = postac?.kraina;
  if (!k || !postac.wioski?.byl?.[k]) return;
  for (const z of zadaniaOsady(k)) { const o = ZADANIA_OSADY[z.co]; if (o.rodzaj !== rodzaj || z.gotowe || z.ile >= o.ile) continue; if ((z.ile = Math.min(o.ile, z.ile + ile)) >= o.ile) dziennik(`🏘️ Zadanie osady gotowe: ${o.tekst.toLowerCase()}. Starosta czeka.`, "#ffd86a"); }
}
const nagrodaOsady = () => ({ zloto: Math.round(60 + postac.poziom * 14), doswiadczenie: Math.round(progPoziomu(postac.poziom) * 0.08) });
function oddajZadanieOsady(z) {
  const o = ZADANIA_OSADY[z.co], n = nagrodaOsady();
  if (z.gotowe || (o.material ? (postac.materialy[o.material] || 0) < o.ile : z.ile < o.ile)) return;
  if (o.material) postac.materialy[o.material] -= o.ile;
  z.gotowe = true; postac.zloto += n.zloto; dajDoswiadczenie(n.doswiadczenie); zagrajDzwiek("moneta");
  rozwinOsade(PUNKTY_OSADY.zadanie); zapiszGre(); rozmowaStarosta();
}
function panelOsady() {
  const s = stopienOsady(), p = punktyOsady(), dalej = STOPNIE_OSADY[s + 1], w = daneWiosek(), nr = `${miejsce.kraina}-skrzynia`;
  return [el("h3", `🏘️ ${STOPNIE_OSADY[s].nazwa}${dalej ? `, rozwój ${p} z ${dalej.od}` : ""}`), dalej ? el("p", `${dalej.nazwa}: ${dalej.opis}. Karawana daje 3 punkty, pomoc podróżnym i zadanie po 1.`, "ciche") : el("p", "Osada urosła, jak tylko mogła. Dziękujemy!", "nagroda"),
    s >= 3 ? el("div", "", "rzad", [guzik(w.kupione.includes(nr) ? "Skrzynia odebrana, wróć jutro" : "🎁 Odbierz dzisiejszą skrzynię", () => { if (w.kupione.includes(nr)) return; w.kupione.push(nr); dodajMaterial("esencja", 3); dodajMaterial("klejnot", 2); postac.zloto += nagrodaOsady().zloto; zagrajDzwiek("skrzynia"); dziennik("Skrzynia od starosty: 3 esencje, 2 klejnoty i złoto.", "#ffd86a"); zapiszGre(); rozmowaStarosta(); }, w.kupione.includes(nr), "glowny")]) : null,
    el("h3", "Zadania osady na dziś"), el("div", "", "kafle", zadaniaOsady().map((z) => { const o = ZADANIA_OSADY[z.co], mam = o.material ? Math.min(o.ile, postac.materialy[o.material] || 0) : z.ile; return el("div", "", "kafel", [el("strong", o.tekst), el("small", z.gotowe ? "Zrobione" : `${o.material ? `${MATERIALY[o.material].ikona} ${MATERIALY[o.material].nazwa}: ` : ""}${mam} z ${o.ile} · ${opisNagrody(nagrodaOsady())}`), z.gotowe ? null : guzik("Oddaj", () => oddajZadanieOsady(z), mam < o.ile)]); }))];
}
