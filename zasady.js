// Zasady gry bez obrazu: postać, statystyki, doświadczenie, sprzęt, warsztat i zapis.

let postac = null;

const WERSJA_ZAPISU = 1;
const nowaPostac = (klasa, plec = "m") => ({
  klasa, plec, poziom: 1, doswiadczenie: 0, punkty: 0, punktyUmiejetnosci: 1, zloto: 60, mikstury: 5, miksturyEnergii: 3,
  statystyki: { ...KLASY[klasa].statystyki }, umiejetnosci: {}, talenty: {}, mistrzostwo: {}, wzmocnione: {}, pasek: ["klasowy"],
  przygody: {}, nemezis: null, porachunki: [],
  ekwipunek: {}, plecak: [], filtr: null, materialy: {}, warsztat: { poziom: 1, wprawa: 0 },
  zadanie: 0, postep: {}, zlecenie: null, ukonczone: {}, rozmiary: {}, kraina: "poludnie",
  licznik: { zabici: 0, odlamki: 0, uniki: 0, hart: 0, ekstremalne: 0, tajni: 0, smierci: 0, zlecenia: 0 },
  specjalizacja: [], bieglosci: {}, runy: {}, szkielet: {}, eliksiry: {}, bomby: {}, bomba: null, wypite: [],
  druzyna: [], towarzysze: {}, oboz: {}, znamiona: [], obieg: 0, progObiegu: 0, dawnePunkty: 0, reputacja: klasa === "odmieniec" ? ODMIENIEC.reputacja : 0, decyzje: {}, rozdzialy: {}, poscigi: {}, frakcja: null,
  koszmar: 0, wybranyKoszmar: 0, koszmary: {}, tropy: 0, tytani: {}, relikwie: [], rekordOtchlani: 0,
  samouczek: 0, rywale: [], ostatniPojedynek: "", widziane: {}, kolejka: [], wspomnienia: [], watki: {},
  godzina: 9, zbieractwo: { poziom: 0, wprawa: 0 }, sekrety: {}, odwiedzone: {}, ryby: {}, rybyDzien: "", mapaSkarbu: null, mapyLochow: {}, bestiariusz: {}, pupil: null, bestie: [], bestia: -1, rozkaz: "towarzysz", sploty: {}, wieza: {}, potyczki: null, rywal: null, jednoZycie: false, oblezenie: "", paczki: [], wioski: {}, rajdy: {}, swieta: null, karczma: null, przebiegi: [], dom: { stopien: 0, grzadki: [], trofea: [], wypoczety: 0 }, wyglad: {}, bossSwiata: "", styleGry: [], odkryte: [], stajnia: [], wierzchowiec: null,
  imie: losowy(plec === "k" ? IMIONA_KOBIET : IMIONA), miejsceZapisu: 0, czasZapisu: 0, trwa: null,
});

// ---------- Drobne pomoce ----------

const losuj = (od, doIlu) => od + Math.floor(Math.random() * (doIlu - od + 1));
const losowy = (lista) => lista[Math.floor(Math.random() * lista.length)];
const procent = (x) => Math.round(x * 100) + "%";
const ogranicz = (x, a, b) => Math.max(a, Math.min(b, x));
const liczba = (x) => (x >= 1e6 ? (x / 1e6).toFixed(1).replace(".", ",") + " mln" : x >= 1e4 ? Math.round(x / 1e3) + " tys." : String(Math.round(x)));
// Wartość dla poziomu odczytana z tabeli [[poziom, wartość], …], po drodze liniowo.
function zTabeli(tabela, x) {
  const i = tabela.findIndex(([p]) => p >= x);
  if (i === 0) return tabela[0][1];
  const [a, b2] = i < 0 ? tabela.slice(-2) : [tabela[i - 1], tabela[i]];
  return a[1] + (b2[1] - a[1]) * (x - a[0]) / (b2[0] - a[0]);
}

// ---------- Premie ----------

const RODZAJE_PREMII = {
  obrazenia: "obrażenia", krytyk: "szansa na krytyk", mnoznikKrytyka: "siła krytyków", unik: "unik", celnosc: "celność", pancerz: "pancerz", zycieProc: "życie",
  energia: "energia", wampiryzm: "leczenie z obrażeń", kolce: "oddawane obrażenia", kontra: "szansa na ripostę po uniku", zatrucie: "trucizna przy trafieniu",
  mocTrucizny: "siła trucizny", oslabienie: "osłabienie zatrutych", zastraszenie: "szansa, że wróg się zawaha", zdobycz: "lepsze znaleziska", leczenieProc: "leczenie po zabójstwie",
  zMagii: "magia dodana do ataku", zSily: "siła dodana do ataku", mnoznikCiosu: "siła ciosu klasy", uderzenia: "uderzenia ciosu klasy", odepchniecie: "odepchnięcie ciosem klasy",
  odnowienie: "czas odnowienia ciosu klasy", drugaSzansa: "przeżywasz śmiertelny cios (raz na 3 minuty)", rzemioslo: "poziom rzemiosła", tansze: "tańsze rzemiosło", arcydzielo: "szansa na lepszą jakość",
  silaBestii: "siła oswojonej bestii",
  slugaAtak: "atak szkieletu", slugaZycie: "życie szkieletu", slugaPancerz: "pancerz szkieletu", slugaOslona: "ściąganie wrogów na szkielet",
  rozbrajanie: "mniejsza szansa na mimika", zwiad: "zasięg wzroku w lochach", cichyKrok: "wrogowie w lochach zauważają cię później o",
};
const LICZBOWE = ["energia", "uderzenia", "odepchniecie", "rzemioslo"];
const opisRodzajow = (premie) => Object.entries(premie).map(([id, ile]) => {
  if (id === "drugaSzansa") return RODZAJE_PREMII[id];
  const a = Math.abs(ile), wartosc = id === "odnowienie" ? sekundy(a) : LICZBOWE.includes(id) ? a : (a * 100).toFixed(1).replace(".0", "").replace(".", ",") + "%";
  return `${id === "energia" && wampir() ? "zapas krwi" : RODZAJE_PREMII[id]} ${ile > 0 ? "+" : "−"}${wartosc}`;
}).join(", ");
const sekundy = (tury) => (tury * TURA).toFixed(1).replace(".0", "").replace(".", ",") + " s";

const klasa = () => KLASY[postac.klasa];
let wzmocnieniaPostaci = []; // { premie, doKiedy } z umiejętności, czas z walka.js

// Premie z drzewka, sprzętu, zestawów, talentów i mistrzostwa liczymy raz i pamiętamy do najbliższej zmiany postaci.
const ZRODLA_PREMII = []; // inne pliki dopisują tu funkcje (dodaj) => …, np. specjalizacje, eliksiry i obóz
let pamiecPremii = null;
const przeliczPostac = () => { pamiecPremii = null; };
// Celność ze sprzętu to punkty statystyki (np. −15), a z umiejętności ułamek szansy trafienia (np. 0.04). Ułamki trafiają osobno do pola trafienie.
function stalePremie() {
  if (pamiecPremii) return pamiecPremii;
  const suma = {}, dodaj = (premie, razy = 1) => { for (const id in premie) { const pole = id === "celnosc" && Math.abs(premie[id]) < 1 ? "trafienie" : id; suma[pole] = (suma[pole] || 0) + premie[id] * razy; } };
  dodaj(klasa().cechy);
  for (const u of UMIEJETNOSCI[postac.klasa].flatMap((g) => g.lista)) if (u.premie && postac.umiejetnosci[u.id]) dodaj(u.premie, postac.umiejetnosci[u.id]);
  for (const [i, ile] of Object.entries(postac.mistrzostwo)) dodaj(premiaMistrzostwa(i), ile);
  for (const [id, ile] of Object.entries(postac.talenty)) dodaj(TALENTY[id].premie, ile);
  for (const p of Object.values(postac.ekwipunek)) { dodaj(premieRazem(p)); dodaj(p.efekty); for (const id of p.runy || []) dodaj({ [RUNY[id].statystyka || RUNY[id].efekt]: wartoscRuny(RUNY[id], p.stopien) }); }
  for (const { premie } of aktywneProgi()) dodaj(premie);
  for (const zrodlo of ZRODLA_PREMII) zrodlo(dodaj);
  return (pamiecPremii = suma);
}
const premia = (id) => (stalePremie()[id] || 0) + wzmocnieniaPostaci.reduce((s, w) => s + (w.premie[id] || 0), 0);

const statystyka = (id) => Math.max(0, postac.statystyki[id] + (stalePremie()[id] || 0));
const malejaco = (id) => ZASADY.przeliczniki[id].maks * statystyka(id) / (statystyka(id) + ZASADY.przeliczniki[id].polowa);
const zwyklaCelnosc = () => ogranicz(ZASADY.bazowaCelnosc + malejaco("celnosc") + premia("trafienie") + wzmocnieniaPostaci.reduce((s, w) => s + (w.premie.celnosc || 0), 0), 0.3, 1);
const szansaTrafienia = () => pewnaReka(zwyklaCelnosc());
// Szansa na krytyk rośnie zwyczajnie do progu, a dalej coraz wolniej i nigdy nie przekracza granicy. Zabójca żyje z krytyków, więc ma próg i granicę wyżej niż reszta.
// To, czego krzywa nie dolicza do szansy, przechodzi w siłę krytyków, dlatego żadna premia nie przepada.
const KRYTYK = { zwykle: { prog: 0.5, granica: 0.75 }, zabojca: { prog: 0.7, granica: 0.95 } };
const krzywaKrytyka = () => KRYTYK[postac.klasa] || KRYTYK.zwykle;
const punktyKrytyka = () => Math.max(0, statystyka("celnosc") * ZASADY.krytykZaCelnosc / (1 + statystyka("celnosc") / 60) + premia("krytyk"));
function szansaKrytyka(punkty = punktyKrytyka()) {
  const { prog, granica } = krzywaKrytyka();
  return punkty <= prog ? punkty : prog + (granica - prog) * (1 - Math.exp((prog - punkty) / (granica - prog)));
}
const nadwyzkaKrytyka = () => { const p = punktyKrytyka(); return p - szansaKrytyka(p); };
const silaKrytyka = () => ZASADY.mnoznikKrytyka + premia("mnoznikKrytyka") + nadwyzkaKrytyka();
const szansaUniku = () => ogranicz(malejaco("zrecznosc") + premia("unik"), 0, 0.6);
const pancerz = () => ogranicz(malejaco("obrona") + premia("pancerz"), -0.5, 0.75);
const zastraszenie = () => Math.min(0.4, malejaco("charyzma") + premia("zastraszenie"));
const szczescie = () => 1 + premia("zdobycz") * 2 + statystyka("charyzma") * ZASADY.szczescieZaCharyzme;
const maksEnergia = () => Math.max(40, ZASADY.energiaBazowa + statystyka("kondycja") * ZASADY.energiaZaKondycje + premia("energia"));
const przyrostEnergii = () => (ZASADY.przyrostEnergii + statystyka("kondycja") * ZASADY.przyrostZaKondycje) / TURA + maksEnergia() * 0.012; // na sekundę
const maksZycie = () => Math.round((ZASADY.zycieBazowe + statystyka("wytrzymalosc") * ZASADY.zycieZaWytrzymalosc) * Math.max(0.3, 1 + premia("zycieProc")));

function mocKlasy() {
  const { start, przelom, poPrzelomie, poKresie = 0 } = klasa().moc, poziom = Math.min(postac.poziom, ZASADY.kresMocy);
  return (start + poPrzelomie * Math.max(0, poziom - przelom) + poKresie * Math.max(0, Math.min(postac.poziom, ZASADY.szczytMocy) - ZASADY.kresMocy)) * (stopienOdmienca()?.moc || 1);
}
function silaAtaku() {
  const podstawa = Object.entries(klasa().obrazeniaZ).reduce((s, [id, czesc]) => s + statystyka(id) * czesc, 0);
  return (podstawa + 1 + statystyka("inteligencja") * premia("zMagii") + statystyka("sila") * premia("zSily")) * mocKlasy() * mocWampira() * Math.max(0.2, 1 + premia("obrazenia")) * wyrownanie("zycie");
}

function opisPochodnych() {
  return [["Atak", liczba(silaAtaku())], ["Życie", liczba(maksZycie())], wampir() ? ["Zapas krwi", `${Math.round(maksEnergia())} (umiejętności tańsze o ${procent(Math.max(0, 1 - taniejKrwi()))})`] : ["Energia", `${Math.round(maksEnergia())} (+${przyrostEnergii().toFixed(1).replace(".", ",")} na sekundę)`],
    ["Trafienie", procent(szansaTrafienia())], ["Krytyk", procent(szansaKrytyka())], ["Siła krytyka", `${procent(silaKrytyka())}${nadwyzkaKrytyka() >= 0.005 ? ` (z nadwyżki szansy ${procent(nadwyzkaKrytyka())})` : ""}`], ["Unik", procent(szansaUniku())],
    ["Pancerz", procent(pancerz())], ["Zastraszenie", procent(zastraszenie())], ["Szczęście do łupów", procent(szczescie())], ["Leczenie z obrażeń", procent(premia("wampiryzm"))]];
}

// ---------- Poziomy i punkty ----------

const doswiadczenieZa = (poziom) => 10 + poziom * 6;
const progPoziomu = (poziom = postac.poziom) => Math.round(doswiadczenieZa(poziom) * (6 + poziom * 1));
const MAKS_POZIOM = 500;

function dodajDoswiadczenie(ile) {
  if (postac.poziom >= MAKS_POZIOM) return 0;
  postac.doswiadczenie += Math.round(ile);
  let awanse = 0;
  while (postac.doswiadczenie >= progPoziomu() && postac.poziom < MAKS_POZIOM) {
    postac.doswiadczenie -= progPoziomu();
    postac.poziom++;
    postac.punkty += ZASADY.punktyZaPoziom;
    postac.punktyUmiejetnosci += ZASADY.punktyDrzewka + punktyPrzebudzenia() - punktyPrzebudzenia(postac.poziom - 1);
    awanse++;
  }
  if (awanse) przeliczPostac();
  return awanse;
}

// Ile obrażeń na sekundę zada postać (w wielokrotnościach ataku), licząc zwykłe ciosy i umiejętności z paska.
// Umiejętności liczą się tylko w takiej części, na jaką starczy energii w dłuższej walce.
function wydajnoscCiosow() {
  const lista = listaCiosow(), zPaska = (postac.pasek || []).map((id) => lista.find((c1) => c1.id === id)).filter(Boolean), ciosy = zPaska.length ? zPaska : lista.slice(0, 10);
  let zuzycie = 0, moc = 0, rzuty = 0;
  for (const c1 of ciosy) {
    const coIle = c1.odnowienie * TURA;
    zuzycie += c1.energia / coIle; rzuty += 1 / coIle;
    moc += (c1.mnoznik ? c1.mnoznik * c1.uderzenia * (1 + (c1.rozprysk || 0)) : 1.5) / coIle;
  }
  const zdazy = Math.min(1, 1.2 / rzuty), potrzeba = zuzycie * zdazy + 2; // 2 na sekundę zabierają uniki
  const pokrycie = wampir() ? 1 : Math.min(1, (przyrostEnergii() + maksEnergia() / 25) / potrzeba);
  // Czekanie na energię boli bardziej, niż wynika z samych obrażeń: przepadają też leczenie, tarcze i uniki.
  return (1 / klasa().tempo + moc * zdazy * pokrycie) * pokrycie ** 0.5;
}
const ocenaPostaci = () => {
  const cios = 1 + szansaKrytyka() * (silaKrytyka() - 1);
  return silaAtaku() * szansaTrafienia() * cios * (1 + premia("wampiryzm") * 2 + premia("zatrucie") * (odmieniec() ? 1 + premia("mocTrucizny") : 0.6))
    * (maksZycie() / (1 - pancerz()) / (1 - szansaUniku() * 0.8)) ** 0.8 * wydajnoscCiosow() * maksEnergia() ** 0.1 * (1 + aktywneMoce().length * 0.07);
};
// Rozdaje punkty według podziału klasy: każdy punkt idzie tam, gdzie najwięcej brakuje do wzoru.
// Dzięki temu wyrównuje też to, co wcześniej rozdano za bardzo w jedną stronę.
function rozdajAutomatycznie() {
  const s = postac.statystyki, { udzial } = ROZDANIE[postac.klasa], suma = Object.values(udzial).reduce((x, y) => x + y, 0), razem = postac.punkty + Object.keys(udzial).reduce((x, id) => x + s[id], 0);
  // Ciężka broń zabiera celność, a nietrafione ciosy nic nie dają.
  while (postac.punkty > 0 && zwyklaCelnosc() < 0.85) { s.celnosc++; postac.punkty--; }
  for (; postac.punkty > 0; postac.punkty--) s[Object.keys(udzial).reduce((x, y) => (udzial[y] / suma * razem - s[y] > udzial[x] / suma * razem - s[x] ? y : x))]++;
}
function statystykiOdNowa() {
  postac.statystyki = { ...klasa().statystyki };
  postac.punkty = (postac.poziom - 1) * ZASADY.punktyZaPoziom;
  postac.talenty = {};
  przeliczPostac();
}
function umiejetnosciOdNowa() {

  postac.umiejetnosci = {};
  postac.mistrzostwo = {};
  postac.wzmocnione = {};
  postac.specjalizacja = [];
  postac.pasek = ["klasowy"];
  postac.punktyUmiejetnosci = 1 + (postac.poziom - 1) * ZASADY.punktyDrzewka + postac.dawnePunkty + punktyZLochow() + punktyBestiariusza() + punktyPrzebudzenia();
  przeliczPostac();
}
const PUNKTY_ZA_ROZMIAR = [0, 1, 2];
const punktyZLochow = () => Object.values(postac.rozmiary).reduce((s, r) => s + PUNKTY_ZA_ROZMIAR.slice(0, r).reduce((x, y) => x + y, 0), 0);

// ---------- Drzewko ----------

const punktyWDrodze = (i) => UMIEJETNOSCI[postac.klasa][i].lista.reduce((s, u) => s + mamUmiejetnosc(u), 0);
function blokadaUmiejetnosci(droga, numer) {
  const { lista } = UMIEJETNOSCI[postac.klasa][droga], u = lista[numer];
  if (mamUmiejetnosc(u) >= maksUmiejetnosci(u)) return "Rozwinięta w pełni";
  if (u.poziom && postac.poziom < u.poziom) return `Wymaga ${u.poziom}. poziomu postaci`;
  const inna = rywalka(lista, u);
  if (inna) return `Wybrano już: ${inna.nazwa}`;
  if (!drogaOtwarta(u)) return `Wymaga: ${u.rodzice.map((r) => r.nazwa).join(" albo ")}, poziom ${poziomOtwarcia(u, u.rodzice[0])}`;
  return postac.punktyUmiejetnosci ? "" : "Brak punktów umiejętności";
}
function rozwinUmiejetnosc(droga, numer, razy = 1) {
  const u = UMIEJETNOSCI[postac.klasa][droga].lista[numer];
  let ile = 0;
  while (ile < razy && !blokadaUmiejetnosci(droga, numer)) {
    postac.umiejetnosci[u.id] = mamUmiejetnosc(u) + 1;
    postac.punktyUmiejetnosci--;
    ile++;
  }
  // Nowy cios sam trafia na wolne miejsce paska.
  if (ile && u.cios && !postac.pasek.includes(u.id)) {
    const wolne = Array.from({ length: 10 }, (_, i) => i).find((i) => !postac.pasek[i]);
    if (wolne !== undefined) postac.pasek[wolne] = u.id;
  }
  przeliczPostac();
  return ile;
}
// Mistrzostwo nie ma końca: gdy 8 pierwszych umiejętności drogi jest pełnych, każdy punkt dodaje ćwierć pierwszej z nich.
const brakiDrogi = (i) => UMIEJETNOSCI[postac.klasa][i].lista.slice(0, 8).filter((u) => mamUmiejetnosc(u) < u.maks);
const drogaPelna = (i) => !brakiDrogi(i).length;
const premiaMistrzostwa = (i) => Object.fromEntries(Object.entries(UMIEJETNOSCI[postac.klasa][i].lista[0].premie).map(([id, x]) => [id, x / 4]));

function listaCiosow() {
  const { cios } = klasa();
  const podstawowy = { id: "klasowy", ...cios, efekt: cios.efekt || { wojownik: "uderzenie", zabojca: "podwojne", mag: "lod", nekromanta: "mrok" }[postac.klasa],
    mnoznik: cios.mnoznik + premia("mnoznikCiosu"), uderzenia: cios.uderzenia + premia("uderzenia"), odepchniecie: cios.odepchniecie + premia("odepchniecie") || 0,
    odnowienie: Math.max(1, cios.odnowienie + premia("odnowienie")) };
  return [wzmocnijCios("klasowy", podstawowy), ...UMIEJETNOSCI[postac.klasa].flatMap((g) => g.lista).filter((u) => u.cios && mamUmiejetnosc(u)).map((u) => ({ id: u.id, nazwa: u.nazwa, ikona: u.ikona, ...wzmocnijCios(u.id, ulepszonyCios(u)) })), ciosPokazowy()].filter(Boolean);
}
const ciosPoId = (id) => listaCiosow().find((x) => x.id === id);

const FORMY = { luk: "wrogów przed tobą", wokol: "wszystkich dookoła", linia: "wszystkich w linii", stozek: "wszystkich w szerokim łuku przed tobą", pocisk: "cel z daleka", obszar: "wszystkich w miejscu celu", skok: "cel po doskoku", lancuch: "cel i kolejnych wrogów obok" };
function formaCiosu(cios) {
  if (cios.forma) return cios.forma;
  if (!cios.mnoznik) return "siebie";
  const daleko = klasa().zasieg > 5;
  if (cios.nietykalnosc) return daleko ? "wokol" : "skok";
  return daleko ? (cios.rozprysk >= 1 ? "obszar" : "pocisk") : cios.rozprysk >= 1 ? "wokol" : "luk";
}
function opisCiosu(cios) {
  const o = [];
  if (cios.mnoznik) o.push(`Rani ${FORMY[formaCiosu(cios)]}: ${cios.uderzenia > 1 ? cios.uderzenia + " × " : ""}${procent(cios.mnoznik)} ataku`);
  if (cios.egzekucja) o.push("podwójnie, gdy wróg ma mniej niż 35% życia");
  if (cios.ogluszenie) o.push(`ogłusza na ${sekundy(cios.ogluszenie)}`);
  if (cios.kamien) o.push("zamienia w kamień");
  if (cios.trucizna) o.push(`zatruwa na ${procent(cios.trucizna)} ataku`);
  if (cios.wyssanie) o.push(`leczy z ran ${String(cios.wyssanie).replace(".", ",")} razy mocniej`);
  if (cios.znak) o.push(`naznacza krwią: jeśli wróg zginie w ciągu ${WAMPIR.znak.czas} s, wybucha i leczy ${procent(WAMPIR.znak.leczenie)} życia`);
  if (cios.kruchosc) o.push(`cel przez ${sekundy(cios.kruchosc.tury)} dostaje +${procent(cios.kruchosc.ile)} obrażeń`);
  if (cios.odepchniecie) o.push("odpycha");
  if (cios.leczenie) o.push(`leczy ${procent(cios.leczenie)} życia`);
  if (cios.tarcza) o.push(`daje tarczę na ${procent(cios.tarcza)} życia`);
  if (cios.nietykalnosc) o.push("przez chwilę nic cię nie trafi");
  if (cios.przywolanie) o.push("przywołuje szkielet albo go leczy");
  if (cios.wzmocnienie) o.push(`przez ${sekundy(cios.wzmocnienie.tury * 2)}: ${opisRodzajow(cios.wzmocnienie.premie)}`);
  if (cios.ofiara) o.push(`kosztuje ${procent(cios.ofiara)} twojego życia`);
  const tekst = o.join(", ");
  return `${tekst[0].toUpperCase()}${tekst.slice(1)}. Odnowienie ${sekundy(cios.odnowienie)}, ${wampir() && cios.energia ? `krew: ${procent(cenaKrwi(cios))} obecnego życia` : `energia ${cios.energia}`}.`;
}

// ---------- Talenty ----------

// wymaga: tyle własnych punktów statystyki (bez sprzętu). Talent można brać wiele razy, za każdym razem wymaga więcej.
const TALENTY = {
  krzepa: { ikona: "🐻", nazwa: "Niedźwiedzia krzepa", wymaga: { sila: 12 }, premie: { obrazenia: 0.06 } },
  lamacz: { ikona: "🦴", nazwa: "Łamacz kości", wymaga: { sila: 25 }, premie: { mnoznikKrytyka: 0.3 } },
  refleks: { ikona: "🐈", nazwa: "Koci refleks", wymaga: { zrecznosc: 12 }, premie: { unik: 0.04 } },
  odwet: { ikona: "🪶", nazwa: "Błyskawiczny odwet", wymaga: { zrecznosc: 25 }, premie: { kontra: 0.2, unik: 0.02 } },
  sokol: { ikona: "🦅", nazwa: "Sokole oko", wymaga: { celnosc: 12 }, premie: { krytyk: 0.05 } },
  punktZyciowy: { ikona: "🎯", nazwa: "Punkt życiowy", wymaga: { celnosc: 25 }, premie: { krytyk: 0.03, mnoznikKrytyka: 0.2 } },
  mur: { ikona: "🧱", nazwa: "Żywy mur", wymaga: { obrona: 12 }, premie: { pancerz: 0.04 } },
  zwierciadlo: { ikona: "🪞", nazwa: "Zwierciadło bólu", wymaga: { obrona: 25 }, premie: { kolce: 0.25 } },
  zdrowie: { ikona: "🐎", nazwa: "Końskie zdrowie", wymaga: { wytrzymalosc: 12 }, premie: { zycieProc: 0.08 } },
  oddech: { ikona: "🌬️", nazwa: "Drugi oddech", wymaga: { wytrzymalosc: 25 }, premie: { leczenieProc: 0.04, zycieProc: 0.04 } },
  biegacz: { ikona: "🏃", nazwa: "Długodystansowiec", wymaga: { kondycja: 12 }, premie: { energia: 25 } },
  niezmordowany: { ikona: "⚙️", nazwa: "Niezmordowany", wymaga: { kondycja: 25 }, premie: { energia: 15, obrazenia: 0.05 } },
  postrach: { ikona: "👹", nazwa: "Postrach", wymaga: { charyzma: 12 }, premie: { zastraszenie: 0.05 } },
  fart: { ikona: "🍀", nazwa: "Dziecko szczęścia", wymaga: { charyzma: 25 }, premie: { zdobycz: 0.25, obrazenia: 0.03 } },
  umysl: { ikona: "🧠", nazwa: "Bystry umysł", wymaga: { inteligencja: 12 }, premie: { mnoznikCiosu: 0.25 } },
  tajemna: { ikona: "📖", nazwa: "Wiedza tajemna", wymaga: { inteligencja: 25 }, premie: { obrazenia: 0.08 } },

  runicznaPiesc: { ikona: "👊", nazwa: "Runiczna pięść", wymaga: { sila: 14, inteligencja: 14 }, premie: { zMagii: 0.1, zSily: 0.1 } },
  taniecStali: { ikona: "💃", nazwa: "Taniec stali", wymaga: { sila: 14, zrecznosc: 14 }, premie: { obrazenia: 0.05, unik: 0.03 } },
  zywaTwierdza: { ikona: "🏰", nazwa: "Żywa twierdza", wymaga: { sila: 14, obrona: 14 }, premie: { pancerz: 0.03, obrazenia: 0.05 } },
  tytan: { ikona: "🗿", nazwa: "Tytan", wymaga: { sila: 14, wytrzymalosc: 14 }, premie: { zycieProc: 0.07, kolce: 0.1 } },
  fechmistrz: { ikona: "🤺", nazwa: "Fechmistrz", wymaga: { zrecznosc: 14, celnosc: 14 }, premie: { krytyk: 0.04, kontra: 0.15 } },
  lotr: { ikona: "🎭", nazwa: "Łotr o złotym sercu", wymaga: { zrecznosc: 14, charyzma: 14 }, premie: { zdobycz: 0.15, unik: 0.03 } },
  kalkulacja: { ikona: "♟️", nazwa: "Zimna kalkulacja", wymaga: { celnosc: 14, inteligencja: 14 }, premie: { krytyk: 0.04, celnosc: 0.04 } },
  krwawaMagia: { ikona: "🩸", nazwa: "Krwawa magia", wymaga: { inteligencja: 14, wytrzymalosc: 14 }, premie: { wampiryzm: 0.05 } },
  zrodlo: { ikona: "⛲", nazwa: "Źródło mocy", wymaga: { inteligencja: 14, kondycja: 14 }, premie: { energia: 15, mnoznikCiosu: 0.2 } },
  niezlomny: { ikona: "⛰️", nazwa: "Niezłomny", wymaga: { obrona: 14, wytrzymalosc: 14 }, premie: { zycieProc: 0.06, pancerz: 0.03 } },
  wodz: { ikona: "🚩", nazwa: "Wódz", wymaga: { charyzma: 14, kondycja: 14 }, premie: { zastraszenie: 0.04, energia: 15 } },
  klatwy: { ikona: "🕯️", nazwa: "Tkacz klątw", wymaga: { charyzma: 14, inteligencja: 14 }, premie: { zatrucie: 0.08, oslabienie: 0.06 } },
};
const wolneTalenty = () => Math.floor(postac.poziom / 5) - Object.values(postac.talenty).reduce((s, x) => s + x, 0);
const wymaganiaTalentu = (id) => Object.entries(TALENTY[id].wymaga).map(([s, ile]) => [s, ile + (postac.talenty[id] || 0) * 8]);
const talentDostepny = (id) => wolneTalenty() > 0 && wymaganiaTalentu(id).every(([s, ile]) => postac.statystyki[s] >= ile);

// ---------- Sprzęt ----------


const wzor = (p) => SPRZET[postac.klasa][p.typ];
// Ranga sprzętu zależy od poziomu wroga tak samo jak w lochach.
const TABELA_RANG = Object.values(LOCHY).map((l) => [l.poziom, l.ranga]);
const rangaPoziomu = (poziom) => Math.max(1, Math.round(zTabeli(TABELA_RANG, poziom)));

// Hart to ulepszenia od +1 do +9, każde wzmacnia premie o 7%.
const premieRazem = (p) => Object.fromEntries(Object.entries(p.premie).map(([id, x]) => [id, x > 0 ? Math.round(x * (1 + (p.hart || 0) * 0.07)) : x]));
function czesciZestawu() {
  const ile = {};
  for (const p of Object.values(postac.ekwipunek)) if (p.zestaw) ile[p.zestaw] = (ile[p.zestaw] || 0) + 1;
  return ile;
}
const aktywneProgi = () => Object.entries(czesciZestawu()).flatMap(([id, ile]) => Object.entries(ZESTAWY[id].progi).filter(([prog]) => ile >= prog).map(([, p]) => p));

// wybrana: statystyka pierwszej premii, gdy kowal sam ją wybrał.
function dodajLosowe({ stopien, premie, efekty }, dodatki, ileEfektow, wybrana = null) {
  for (let i = 0; i < dodatki; i++) {
    const id = !i && OPISY_STATYSTYK[wybrana] ? wybrana : losowy(Object.keys(OPISY_STATYSTYK));
    premie[id] = (premie[id] || 0) + Math.max(1, Math.round((1 + (stopien - 1) * ZASADY.przyrostPremii) * ZASADY.silaDodatku));
  }
  for (let i = 0; i < ileEfektow; i++) {
    const id = losowy(Object.keys(EFEKTY).filter((e) => !(e in efekty)));
    efekty[id] = EFEKTY[id].wartosc;
  }
  for (const id of Object.keys(premie)) if (!premie[id]) delete premie[id];
}
function stworzPrzedmiot(typ, stopien, jakosc, zestaw, wybrana = null) {
  const { mnoznik, dodatki, efekty: ileEfektow } = JAKOSCI[jakosc], wzrost = 1 + (stopien - 1) * ZASADY.przyrostPremii, premie = {}, efekty = {};
  for (const [id, ile] of Object.entries(SPRZET[postac.klasa][typ].premie)) premie[id] = ile < 0 ? Math.round(ile * wzrost) : Math.max(1, Math.round(ile * wzrost * mnoznik));
  const p = { typ, stopien, jakosc, premie, efekty };
  dodajLosowe(p, dodatki, ileEfektow, wybrana);
  dajMoc(p);
  if (zestaw && !["zwykly", "solidny"].includes(jakosc)) p.zestaw = zestaw;
  return p;
}
function losujJakosc(najmniej = "zwykly") {
  const mozliwe = KOLEJNOSC_JAKOSCI.slice(KOLEJNOSC_JAKOSCI.indexOf(najmniej)), wagi = mozliwe.map((j, i) => JAKOSCI[j].waga * (i ? szczescie() : 1));
  let los = Math.random() * wagi.reduce((x, y) => x + y, 0);
  return mozliwe[Math.max(0, wagi.findIndex((w) => (los -= w) < 0))];
}
const losowyLup = (poziom, loch, najmniej, dodatkowaRanga = 0) => stworzPrzedmiot(losowy(Object.keys(SPRZET[postac.klasa])), rangaPoziomu(poziom) + dodatkowaRanga, losujJakosc(najmniej), loch);

const tytulPrzedmiotu = (p) => ({ legendarny: "★ ", mityczny: "✹ " }[p.jakosc] || "") + wzor(p).nazwa + (p.hart ? ` +${p.hart}` : "");
const opisPremii = (premie) => Object.entries(premie).map(([id, ile]) => `${OPISY_STATYSTYK[id].nazwa} ${ile > 0 ? "+" : "−"}${Math.abs(ile)}`).join(", ");
const opisEfektow = (p) => Object.entries(p.efekty).map(([id, ile]) => `✦ ${EFEKTY[id].nazwa}: ${id === "zastraszenie" ? "szansa, że wróg się zawaha" : EFEKTY[id].opis} +${procent(ile)}`).join(", ");

const plecakPelny = () => postac.plecak.length >= miejscaWPlecaku();
function zaloz(p) {
  const { miejsce } = wzor(p), stary = postac.ekwipunek[miejsce];
  postac.plecak = postac.plecak.filter((x) => x !== p);
  if (stary) postac.plecak.push(stary);
  postac.ekwipunek[miejsce] = p;
  przeliczPostac();
}
function zdejmij(miejsce) {
  if (plecakPelny() || !postac.ekwipunek[miejsce]) return;
  postac.plecak.push(postac.ekwipunek[miejsce]);
  delete postac.ekwipunek[miejsce];
  przeliczPostac();
}
// O ile silniejsza będzie postać w tym przedmiocie (0.1 = o 10%).
function ocenaZamiany(p) {
  const { miejsce } = wzor(p), stary = postac.ekwipunek[miejsce], teraz = ocenaPostaci();
  postac.ekwipunek[miejsce] = p;
  przeliczPostac();
  const potem = ocenaPostaci();
  if (stary) postac.ekwipunek[miejsce] = stary; else delete postac.ekwipunek[miejsce];
  przeliczPostac();
  return potem / teraz - 1;
}
function zalozNajlepsze() {
  let ile = 0;
  for (const miejsce of Object.keys(MIEJSCA)) {
    const najlepszy = postac.plecak.filter((p) => wzor(p).miejsce === miejsce).map((p) => [ocenaZamiany(p), p]).sort((x, y) => y[0] - x[0])[0];
    if (najlepszy?.[0] > 0.004) { zaloz(najlepszy[1]); ile++; }
  }
  return ile;
}
const cenaRzeczy = (p) => Math.round((6 + p.stopien * 5) * JAKOSCI[p.jakosc].mnoznik ** 3 * (1 + (p.hart || 0) * 0.3));
const dodajMaterial = (id, ile) => { if (ile > 0) postac.materialy[id] = (postac.materialy[id] || 0) + ile; };
// Przy kuciu w domu liczy się też wspólna skrzynia, ale najpierw idą materiały postaci.
const ileMaterialu = (id) => (id === "zloto" ? postac.zloto : (postac.materialy[id] || 0) + (kujeWDomu() ? daneSkrzyni().materialy[id] || 0 : 0));
const maMaterialy = (koszt) => Object.entries(koszt).every(([id, ile]) => ileMaterialu(id) >= ile);
function zaplac(koszt) {
  let zeSkrzyni = false;
  for (const [id, ile] of Object.entries(koszt)) {
    if (id === "zloto") { postac.zloto -= ile; continue; }
    const swoje = Math.min(ile, postac.materialy[id] || 0), brak = ile - swoje;
    if (swoje) postac.materialy[id] -= swoje;
    if (brak > 0) { const m = daneSkrzyni().materialy; m[id] -= brak; if (!m[id]) delete m[id]; zeSkrzyni = true; }
  }
  if (zeSkrzyni) poRuchuSkrzyni();
}
function rozbierz(p) {
  if (p.blokada) return;
  postac.plecak = postac.plecak.filter((x) => x !== p);
  for (const [id, ile] of Object.entries(odzyskZ(p))) dodajMaterial(id, ile);
  wyjmijRuny(p);
  zdobadzWprawe(1);
}

// ---------- Warsztat kowala ----------

const poziomRzemiosla = () => postac.warsztat.poziom + premia("rzemioslo");
function zdobadzWprawe(ile) {
  const zNauka = ile * (1 + zWarsztatu("wprawa"));
  postac.warsztat.wprawa += Math.floor(zNauka + Math.random()); // ułamek wprawy to szansa na cały punkt
  while (postac.warsztat.wprawa >= postac.warsztat.poziom * 6) {
    postac.warsztat.wprawa -= postac.warsztat.poziom * 6;
    postac.warsztat.poziom++;
  }
}
const taniej = (koszt) => Object.fromEntries(Object.entries(koszt).map(([id, ile]) => [id, Math.max(1, Math.round(ile * (1 - Math.min(0.6, premia("tansze"))) * (id === "zloto" ? drozyzna() : 1)))]));
const maksHart = () => (stopienOdmienca()?.hart || 9) + zWarsztatu("szczytHartu");
const rangaWyrobu = () => rangaPoziomu(postac.poziom) + (stopienOdmienca()?.ranga || 0) + nadrangaWyrobu();
const kosztHartu = (p) => {
  const n = (p.hart || 0) + 1;
  return taniej({ zloto: Math.round((20 + p.stopien * 9) * n), ruda: n * 2, krysztal: Math.ceil(n * 1.5), ...(n > 3 ? { esencja: n - 3 } : {}), ...(n > 6 ? { serce: n - 6 } : {}) });
};
// Do +3 udaje się zawsze. Dalej szansa maleje, ale przedmiot nigdy nie ginie: nieudana próba kosztuje tylko materiały.
const szansaHartu = (p) => ogranicz(1 - Math.max(0, (p.hart || 0) - 2) * 0.12 + poziomRzemiosla() * 0.01 + zWarsztatu("hartowanie"), 0.2, 1);
function hartuj(p) {
  const koszt = kosztHartu(p);
  if ((p.hart || 0) >= maksHart() || !maMaterialy(koszt)) return null;
  zaplac(koszt);
  zdobadzWprawe(2);
  const udane = Math.random() < szansaHartu(p);
  if (udane) p.hart = Math.min(maksHart(), (p.hart || 0) + (szansaWarsztatu("podwojnyHart") ? 2 : 1));
  else for (const [id, ile] of Object.entries(koszt)) if (id !== "zloto") dodajMaterial(id, Math.floor(ile * zWarsztatu("zwrotProby") + Math.random() * 0.99));
  postac.licznik.hart = Math.max(postac.licznik.hart, p.hart || 0);
  przeliczPostac();
  return udane;
}
const JAKOSCI_WYROBU = { zwykly: 1, solidny: 2, rzadki: 4, epicki: 9, legendarny: 25, mityczny: 40 }; // potrzebny poziom rzemiosła
function kosztWyrobu(miejsce, jakosc) {
  const n = KOLEJNOSC_JAKOSCI.indexOf(jakosc), razy = (1 + n * 0.8) * (1 + postac.poziom / 40);
  return taniej({ zloto: Math.round((15 + postac.poziom * 6) * (1 + n)), ...Object.fromEntries(Object.entries(PRZEPISY[miejsce].koszt).map(([id, ile]) => [id, Math.ceil(ile * razy)])),
    ...(n > 1 ? { esencja: (n - 1) * 3 } : {}), ...(n > 3 ? { serce: n > 4 ? 12 : 5 } : {}) });
}
// wybor: { wzor, dodatek, moc, wtop }, czyli to, co kowal sam ustalił (kuznia.js).
function wykuj(miejsce, jakosc, loch, wybor = {}) {
  const koszt = kosztWyrobu(miejsce, jakosc);
  if (plecakPelny() || !jakoscTu(jakosc) || poziomRzemiosla() < JAKOSCI_WYROBU[jakosc] || !maMaterialy(koszt)) return null;
  zaplac(koszt);
  const i = KOLEJNOSC_JAKOSCI.indexOf(jakosc), lepszy = Math.random() < szansaArcydziela(miejsce), typy = Object.keys(SPRZET[postac.klasa]).filter((t) => SPRZET[postac.klasa][t].miejsce === miejsce);
  const p = wykonczWyrob(stworzPrzedmiot(zWarsztatu("wyborWzoru") && typy.includes(wybor.wzor) ? wybor.wzor : losowy(typy), rangaWyrobu(), lepszy ? jakoscArcydziela(jakosc) : jakosc, loch, zWarsztatu("wyborDodatku") ? wybor.dodatek : null), miejsce, wybor);
  postac.plecak.push(p);
  zdobadzWprawe(3 + i * 2);
  return p;
}


// ---------- Siła wrogów ----------

// Zmierzona siła przeciętnej postaci: [poziom, obrażenia na sekundę] i [poziom, życie razem z pancerzem]. Wrogowie są liczeni od tego.
const ODNIESIENIE_ATAKU = [[1,8.88],[5,30],[10,51.6],[15,82.3],[20,133],[30,278],[40,556],[50,934],[60,1370],[70,2100],[85,3020],[100,4020],[120,5400],[140,6240],[165,7350],[200,9010]];
const ODNIESIENIE_ZYCIA = [[1,64],[5,134],[10,210],[15,373],[20,576],[30,1140],[40,1800],[50,2470],[60,4000],[70,5640],[85,7320],[100,8700],[120,11000],[140,13400],[165,15100],[200,18900]];
const RODZAJE_WROGOW = { // czas: ile sekund zwykłej walki wytrzyma wróg. cios: jaką część życia gracza zabiera
  slaby: { czas: 1.8, cios: 0.045, nauka: 0.8 }, sredni: { czas: 2.6, cios: 0.055, nauka: 1 }, silny: { czas: 4, cios: 0.075, nauka: 1.5 },
  elita: { czas: 14, cios: 0.1, nauka: 5 }, boss: { czas: 60, cios: 0.12, nauka: 22 }, odlamek: { czas: 14, cios: 0, nauka: 7 },
};
const rodzajWroga = (id) => (PRZECIWNICY[id].boss ? "boss" : PRZECIWNICY[id].doswiadczenie <= 10 ? "slaby" : PRZECIWNICY[id].doswiadczenie <= 20 ? "sredni" : "silny");
function liczbyWroga(id, poziom, rodzaj = rodzajWroga(id), sila = 1) {
  const r = RODZAJE_WROGOW[rodzaj];
  const opor = 1 + Math.max(0, (poziom - 40) * 0.01); // po 40. poziomie postać rośnie szybciej niż tabela
  return { zycie: Math.round(zTabeli(ODNIESIENIE_ATAKU, poziom) * r.czas * sila * opor), atak: opor * zTabeli(ODNIESIENIE_ZYCIA, poziom) * r.cios * Math.min(1.35, 0.65 + poziom * 0.1) * Math.sqrt(sila), doswiadczenie: doswiadczenieZa(poziom) * r.nauka * Math.sqrt(sila) };
}
