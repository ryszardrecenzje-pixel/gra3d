// Odkrywanie krain: wieże widokowe, znajdźki, kapliczki prób, rozbity posąg, legendarna bestia, obozy do odbicia i ruiny na cztery klucze.
// Miejsca (polany) powstają razem z terenem i są u wszystkich graczy takie same. Leżą głównie na Rubieżach, czyli w pasie między SWIAT.srodek a SWIAT.granica.
// postac.odkrycia: { "kraina/klucz": 1 }, tam jest wszystko, co znaleziono. konto.posagi: { kraina: czas }, premia dla wszystkich postaci gracza.

const ODKRYWANIE = { znajdzki: 30, prog: 10, wieza: 110, blisko: 26, czesci: 5, klucze: 4, slady: 4, stada: 12, wagi: { znajdzki: 1, wieze: 4, kapliczki: 5, posag: 2, obozy: 5, bestia: 8, ruina: 8, sekrety: 3 } };
// Ile razy mocniejsi od zwykłych wrogów tego samego poziomu są przeciwnicy z polan. Na Południu mniej, bo tam gracz ma jeszcze słaby sprzęt.
const SILA_POLAN = { bestia: 1.6, proba: 1.5, oboz: 2, klucznik: 1.4, napad: 1.8 };
const silaPolany = (co, kraina = miejsce.kraina) => 1 + (SILA_POLAN[co] - 1) * (kraina !== "poludnie" ? 1 : co === "bestia" ? 0.1 : 0.4);
const ZNAJDZKI = {
  poludnie: { nazwa: "Złoty żołądź", wiele: "Złote żołędzie", ikona: "🌰", kolor: "#ffc83a", stroj: "zoledziowa" }, polnoc: { nazwa: "Lodowy dzwoneczek", wiele: "Lodowe dzwoneczki", ikona: "🔔", kolor: "#8fe4ff", stroj: "dzwonkowa" },
  zaswiaty: { nazwa: "Zgubiona świeczka", wiele: "Zgubione świeczki", ikona: "🕯️", kolor: "#ffb0f0", stroj: "swiecowa" }, gwiazdy: { nazwa: "Okruch komety", wiele: "Okruchy komet", ikona: "☄️", kolor: "#fff08a", stroj: "kometowa" },
  glebia: { nazwa: "Czarna perła", wiele: "Czarne perły", ikona: "🫧", kolor: "#b08aff", stroj: "perlowa" }, wyspy: { nazwa: "Tęczowe pióro", wiele: "Tęczowe pióra", ikona: "🪶", kolor: "#ff8ac0", stroj: "piorowa" },
};
Object.assign(STROJE, {
  zoledziowa: { dzial: "plaszcz", nazwa: "Złotego lasu", kolor: "#c8922a", znajdzki: "poludnie" }, dzwonkowa: { dzial: "plaszcz", nazwa: "Lodowych dzwonków", kolor: "#7fd0f0", znajdzki: "polnoc" }, swiecowa: { dzial: "plaszcz", nazwa: "Stu świeczek", kolor: "#d890d0", znajdzki: "zaswiaty" },
  kometowa: { dzial: "plaszcz", nazwa: "Ogona komety", kolor: "#e8d860", znajdzki: "gwiazdy" }, perlowa: { dzial: "plaszcz", nazwa: "Czarnych pereł", kolor: "#5a3a90", znajdzki: "glebia" }, piorowa: { dzial: "plaszcz", nazwa: "Tęczowych piór", kolor: "#e8609a", znajdzki: "wyspy" },
});
// Każdy złożony posąg daje inną premię wszystkim postaciom gracza.
const POSAGI = {
  poludnie: { nazwa: "Posąg Pierwszej Strażniczki", premie: { zycieProc: 0.015 }, opis: "życie +1,5%" }, polnoc: { nazwa: "Posąg Milczącego Drwala", premie: { obrazenia: 0.01 }, opis: "obrażenia +1%" },
  zaswiaty: { nazwa: "Posąg Przewoźniczki", premie: { zdobycz: 0.03 }, opis: "zdobycz +3%" }, gwiazdy: { nazwa: "Posąg Liczącego Gwiazdy", premie: { krytyk: 0.01 }, opis: "szansa na trafienie krytyczne +1%" },
  glebia: { nazwa: "Posąg Topielca z Latarnią", premie: { zycieProc: 0.015 }, opis: "życie +1,5%" }, wyspy: { nazwa: "Posąg Dziewczynki z Latawcem", premie: { obrazenia: 0.01 }, opis: "obrażenia +1%" },
};
const CZESCI_POSAGU = ["głowa", "lewe ramię", "prawe ramię", "tors", "tablica z imieniem"];
const NAZWY_OBOZOW = {
  poludnie: ["Wilczy Dół", "Rozstaje Powrozu", "Czarna Polana"], polnoc: ["Zamarznięty Kocioł", "Trzy Topory", "Biała Zasadzka"], zaswiaty: ["Wydarta Karta", "Cichy Ognik", "Obóz Bezimiennych"],
  gwiazdy: ["Zgasły Krąg", "Krater Złodziei", "Ostatni Błysk"], glebia: ["Rdzawa Kotwica", "Głuchy Dzwon", "Czarna Muszla"], wyspy: ["Zerwany Most", "Wietrzna Kryjówka", "Pióro i Nóż"],
};
const BESTIE = {
  poludnie: { id: "rudogrzyw", trofeum: "Ruda grzywa" }, polnoc: { id: "szronoskrzydly", trofeum: "Łuska wiecznego szronu" }, zaswiaty: { id: "siedmiocien", trofeum: "Siódmy cień" },
  gwiazdy: { id: "zadloKomety", trofeum: "Żądło komety" }, glebia: { id: "staryKoral", trofeum: "Serce z koralu" }, wyspy: { id: "pierwszyLot", trofeum: "Lotka pierwszego ptaka" },
};
{
  const bestia = (nazwa, sztuczka, rozmiar, zycie, slabosc, odpornosc, lupy, reszta) => ({ slabosc, odpornosc, boss: true, sztuczka, faza: "szal", nazwa, zycie, atak: [12, 17], doswiadczenie: 190, rozmiar, lupy, ...reszta });
  Object.assign(PRZECIWNICY, {
    rudogrzyw: bestia("Rudogrzyw", "ryk", 2.2, 190, ["lod", "ostrze"], ["ogien"], { skora: [8, 10], serce: [2, 2] }), szronoskrzydly: bestia("Szronoskrzydły", "mroz", 1.7, 210, ["ogien", "obuch"], ["lod"], { ruda: [8, 10], serce: [3, 3] }),
    siedmiocien: bestia("Siedmiocień", "ryk", 2.1, 205, ["swiatlo", "ogien"], ["mrok"], { krysztal: [8, 10], serce: [3, 3] }), zadloKomety: bestia("Żądło Komety", "burzaPiaskowa", 1.6, 215, ["mrok", "obuch"], ["swiatlo"], { krysztal: [8, 10], serce: [3, 3] }),
    staryKoral: bestia("Stary Koral", "wodnaOslona", 1.9, 225, ["obuch", "swiatlo"], ["lod", "trucizna"], { ruda: [8, 10], serce: [4, 4] }, { ciezki: true }), pierwszyLot: bestia("Pierwszy Lot", "deszczPior", 1.7, 210, ["ostrze", "lod"], ["swiatlo"], { skora: [8, 10], serce: [4, 4] }),
  });
  Object.assign(WYGLADY, {
    rudogrzyw: ["czworonog", { wilk: true, kolor: "#c8622a", brzuch: "#ffe0a8", pysk: "#e8b070", ogon: "#8a2f1a", oczy: "#ffe45a" }], szronoskrzydly: ["smok", { kolor: "#a8dcf0", kolor2: "#5a90c0", brzuch: "#ffffff", kolce: "#e8f8ff", oczy: "#2a6aff", skrzydla: 1.1, rogi: 2 }],
    siedmiocien: ["czworonog", { wilk: true, kolor: "#2a1a44", brzuch: "#5a3a8a", pysk: "#3f2a66", ogon: "#c08aff", oczy: "#ff7aff" }], zadloKomety: ["skorpion", { kolor: "#2f3a86", kolor2: "#171c4a", zadlo: "#fff08a", oczy: "#ffef9a", korona: true }],
    staryKoral: ["golem", { kolor: "#c86a78", kolor2: "#7a3a5a", blask: "#8affea", koral: "#ffb08a", bron: "mlot", metal: "#e8c0b0" }], pierwszyLot: ["ptak", { kolor: "#f4e8d0", kolor2: "#ffb0c8", brzuch: "#ffffff", dziob: "#ffb03a", oczy: "#5ac8ff", gruby: 1.3, czub: "#ff8ac0", blask: "#fff0b0", dlugiOgon: true }],
  });
  for (const { id } of Object.values(BESTIE)) SPIS_WROGOW.set(id, [id, null, true, false, "Legendarne bestie"]);
}
Object.assign(OSIAGNIECIA, {
  rubieze: { ikona: "🧭", nazwa: "Za horyzont", opis: "Odkryj całą krainę w 100%", warunek: (p) => Object.keys(p.odkrycia || {}).some((k) => k.endsWith("/p100")) },
  bestie: { ikona: "🐾", nazwa: "Szósty zmysł", opis: "Pokonaj wszystkie sześć legendarnych bestii", warunek: (p) => Object.keys(BESTIE).every((k) => p.odkrycia?.[k + "/bestia"]) },
});
Object.assign(WIERZCHOWCE, {
  rubiez: { nazwa: "Rubieżnik", ikona: "🐎", tempo: 2.05, siodlo: 1.42, skala: 1.1, wyglad: ["kon", { kolor: "#b8a07a", kolor2: "#3a2a20", czaprak: "#2f7a5f" }], skad: "Zbierz wszystkie znajdźki w jednej krainie", warunek: (p) => Object.keys(ZNAJDZKI).some((k) => ileZnajdziek(k, p) >= ODKRYWANIE.znajdzki) },
  swietlny: { nazwa: "Jeleń Siedmiu Światów", ikona: "🦌", tempo: 2.3, siodlo: 1.4, skala: 1.12, wyglad: ["kon", { kolor: "#f0e8d8", kolor2: "#8affd8", poroze: "#ffe07a", swieci: true, czaprak: "#3a5a9a" }], skad: "Zbierz wszystkie znajdźki w sześciu krainach", warunek: (p) => Object.keys(ZNAJDZKI).every((k) => ileZnajdziek(k, p) >= ODKRYWANIE.znajdzki) },
});
function ileZnajdziek(kraina, p = postac) { let n = 0; for (let i = 0; i < ODKRYWANIE.znajdzki; i++) if (p.odkrycia?.[`${kraina}/z${i}`]) n++; return n; }
ZRODLA_PREMII.push((dodaj) => {
  for (const k of Object.keys(konto.posagi || {})) if (POSAGI[k]) dodaj(POSAGI[k].premie);
  if (!postac.odkrycia) return;
  for (const k of Object.keys(ZNAJDZKI)) { const n = Math.floor(ileZnajdziek(k) / ODKRYWANIE.prog); if (n > 0) dodaj({ zycieProc: 0.005 }); if (n > 1) dodaj({ obrazenia: 0.005 }); if (n > 2) dodaj({ zdobycz: 0.02 }); if (postac.odkrycia[k + "/bestia"]) dodaj({ obrazenia: 0.01 }); }
});

const znalezione = (klucz, kraina = miejsce.kraina) => Boolean(postac.odkrycia?.[`${kraina}/${klucz}`]);
function odkryj(klucz, ile = 1) { (postac.odkrycia ||= {})[`${miejsce.kraina}/${klucz}`] = ile; }

// ---------- Polany: miejsca na budowle, wybierane razem z terenem ----------

// [rodzaj, od, do]: odległość od miasta. nr liczy się osobno dla każdego rodzaju.
const POLANY = [["posag", 70, 205], ["widok", 90, 200], ["widok", 90, 200], ["widok", 226, 252], ["widok", 226, 252], ["obozWroga", 110, 205], ["obozWroga", 226, 250], ["obozWroga", 226, 250], ["probaWalki", 100, 205], ["probaZrecznosci", 226, 250], ["probaRozumu", 226, 252], ["ruinaKluczy", 226, 250], ["legowisko", 226, 250]];
function zaplanujPolany(kraina, strefy, stawy, osady, wysokosc, plan = null) {
  const los = losowanie(kraina.length * 641 + kraina.charCodeAt(1) * 7 + 5), wynik = [], licznik = {};
  for (const [co, od, doIlu] of POLANY) {
    const { r } = OSADY[co], wolne = (x, z, luz) => !wZajetym(plan, x, z, r + 6) && strefy.every((s) => Math.hypot(x - s.x, z - s.z) > SWIAT.strefa + r + 5 && odlegloscOdDrogi(x, z, s) > r + 5) && stawy.every((q) => Math.hypot(x - q.x, z - q.z) > q.r + r + 9) && [...osady, ...wynik].every((o) => Math.hypot(x - o.x, z - o.z) > r + o.r + luz);
    for (let i = 0; i < 2400; i++) {
      // Gdy w środku nie ma już miejsca, budowla staje na Rubieżach.
      const naZewnatrz = i > 900, a = los() * 6.3, d = naZewnatrz ? 224 + los() * 28 : od + los() * (doIlu - od), x = Math.sin(a) * d, z = Math.cos(a) * d;
      if (!wolne(x, z, i < 500 ? 60 : i < 1700 ? 26 : 8)) continue;
      const nr = licznik[co] = (licznik[co] ?? -1) + 1;
      wynik.push({ co, nr, x, z, r, polana: true, poziom: wysokosc(x, z), kat: Math.atan2(-x, -z) });
      break;
    }
  }
  return wynik;
}
const polany = (co) => (miejsce.osady || []).filter((o) => o.polana && (!co || o.co === co));
const naPolanie = (x, z) => (miejsce.osady || []).some((o) => o.polana && Math.hypot(x - o.x, z - o.z) < o.r + 3);
const kamienPolany = (i) => barwa("#8c8690").multiplyScalar(0.85 + (i * 37 % 10) / 32).getStyle();
Object.assign(OSADY, {
  widok: { nazwa: "Wieża widokowa", r: 7, postaw: (o) => {
    dom(o, "building_tower_A_red", 9, 3.4); drobiazg(o, "skrzynki", 4.6, 2.6); drobiazg(o, "beczka", -4.4, 2.8); drobiazg(o, "tarczaStrzelecka", -5, -2.8);
    o.swiatlo = swiatloPolany(o, 0, 0, 10.6, 0.6, "#ffd86a"); miejsce.blaski?.push([o.x, o.z, 6, "#ffd88a"]);
  } },
  obozWroga: { nazwa: "Obóz zbójców", r: 11, postaw: (o) => {
    OSADY.oboz.postaw(o);
    const b2 = new Bryla();
    for (let i = 0; i < 30; i++) { const a = i * Math.PI / 15; if (Math.abs(roznicaKatow(a, 0)) < 0.4) continue; const x = Math.sin(a) * 10, z = Math.cos(a) * 10; b2.dodaj(walec(0.2, 0.24, 2.3, 6), i % 2 ? "#6a4a30" : "#7a573a", [x, 1, z], [0, i, 0.05]).dodaj(stozek(0.2, 0.4, 6), "#8a6440", [x, 2.35, z]); }
    for (const k of [-1, 1]) b2.dodaj(walec(0.2, 0.26, 4.4, 7), "#5a3e28", [k * 3.9, 2.2, 9.4]);
    dodajBryle(b2, null, o.x, o.z, o.kat);
    for (let i = 0; i < 15; i++) { const a = i * Math.PI / 7.5; if (Math.abs(roznicaKatow(a, 0)) < 0.45) continue; dodajPrzeszkode(...wOsadzie(o, Math.sin(a) * 10, Math.cos(a) * 10), 1.1); }
    o.flagi = ["#b02a2a", "#3f9a4a"].map((kolor) => { const f = new Bryla(); for (const k of [-1, 1]) f.dodaj(kostka(1.3, 1.7, 0.07), kolor, [k * 3.9 + 0.75, 3.4, 9.4]); return dodajBryle(f, null, o.x, o.z, o.kat); });
  } },
  probaWalki: { nazwa: "Kapliczka Siły", r: 8, postaw: (o) => postawKapliczke(o, "#ff7a5a") },
  probaZrecznosci: { nazwa: "Kapliczka Zwinności", r: 8, postaw: (o) => postawKapliczke(o, "#7affb0") },
  probaRozumu: { nazwa: "Kapliczka Rozumu", r: 8, postaw: (o) => {
    postawKapliczke(o, "#8ab8ff");
    o.kamienie = ["#ff7a6a", "#7dc8ff", "#8affa8", "#ffe08a"].map((kolor, i) => {
      const [x, z] = wOsadzie(o, (i - 1.5) * 3, 4.6), b2 = new Bryla(); b2.dodaj(glaz(0.75, i, 3), "#6d6880", [0, 0.4, 0], [], [1, 1.1, 1]);
      dodajBryle(b2, null, x, z); dodajPrzeszkode(x, z, 0.7);
      return { x, z, kolor, znak: swiatloPolany({ x, z, kat: 0 }, 0, 0, 1.75, 0.34, kolor) };
    });
  } },
  posag: { nazwa: "Rozbity posąg", r: 7, postaw: (o) => {
    const b2 = new Bryla(); b2.dodaj(walec(2.5, 2.9, 0.6, 10), kamienPolany(1), [0, 0.3, 0]).dodaj(kostka(2.2, 1.6, 2.2), kamienPolany(3), [0, 1.3, 0]).dodaj(walec(0.62, 0.8, 2.2, 10), kamienPolany(5), [0, 3.1, 0]);
    for (const [x, z] of [[-4.5, 2], [4.3, 3], [3.6, -3.7], [-3.7, -4]]) b2.dodaj(glaz(0.6, Math.round(x), 3), kamienPolany(7), [x, 0.2, z]);
    dodajBryle(b2, null, o.x, o.z, o.kat); dodajPrzeszkode(o.x, o.z, 2.6);
    // Kolejność jak w CZESCI_POSAGU.
    const czesc = (buduj) => { const c1 = new Bryla(); buduj(c1); const g = dodajBryle(c1, null, o.x, o.z, o.kat); g.visible = false; return g; }, k = "#b8b0b8";
    o.czesci = [(c1) => c1.dodaj(kula(0.52), k, [0, 6.5, 0]).dodaj(walec(0.6, 0.42, 0.4, 10), "#c8a850", [0, 6.95, 0]), (c1) => c1.dodaj(walec(0.2, 0.26, 1.9, 8), k, [-0.95, 4.9, 0], [0, 0, -0.35]),
      (c1) => c1.dodaj(walec(0.2, 0.26, 1.9, 8), k, [1.05, 6, 0], [0, 0, -0.45]).dodaj(kula(0.36), "#ffe08a", [1.5, 7.1, 0]), (c1) => c1.dodaj(walec(0.8, 0.6, 1.9, 10), k, [0, 5.1, 0]), (c1) => c1.dodaj(kostka(1.6, 0.8, 0.12), "#c8a850", [0, 1.4, 1.15])].map(czesc);
  } },
  ruinaKluczy: { nazwa: "Ruiny na cztery klucze", r: 9, postaw: (o) => {
    const b2 = new Bryla();
    for (let i = 0; i < 14; i++) { const a = i * 0.45 + 0.23, h = 1.2 + (i * 53 % 10) / 3; if (Math.abs(roznicaKatow(a, 0)) < 0.3) continue; b2.dodaj(kostka(1.5, h, 1.2), kamienPolany(i), [Math.sin(a) * 7, h / 2, Math.cos(a) * 7], [0, a, 0]); }
    b2.dodaj(kostka(5, 0.7, 1.8), kamienPolany(2), [0, 5.2, -2]).dodaj(kostka(3, 4.6, 0.6), "#3a3444", [0, 2.4, -2]);
    for (const k of [-1, 1]) b2.dodaj(walec(0.6, 0.75, 5, 9), kamienPolany(4), [k * 2.1, 2.5, -2]);
    dodajBryle(b2, null, o.x, o.z, o.kat);
    for (let i = 0; i < 14; i++) { const a = i * 0.45 + 0.23; if (Math.abs(roznicaKatow(a, 0)) >= 0.3) dodajPrzeszkode(...wOsadzie(o, Math.sin(a) * 7, Math.cos(a) * 7), 0.9); }
    for (const x of [-1.6, 0, 1.6]) dodajPrzeszkode(...wOsadzie(o, x, -2), 1.1);
    o.zamki = [0, 1, 2, 3].map((i) => swiatloPolany(o, (i - 1.5) * 0.66, -1.6, 2.7, 0.2, "#ffd24a"));
  } },
  legowisko: { nazwa: "Legowisko", r: 11, postaw: (o) => {
    const b2 = new Bryla();
    for (let i = 0; i < 11; i++) { const a = i * 0.57 + 0.6; if (Math.abs(roznicaKatow(a, 0)) < 0.55) continue; b2.dodaj(glaz(1.5 + (i % 3) * 0.5, i, 3), kamienPolany(i), [Math.sin(a) * 9.6, 0.6, Math.cos(a) * 9.6], [0, i, 0], [1, 1.5, 1]); dodajPrzeszkode(...wOsadzie(o, Math.sin(a) * 9.6, Math.cos(a) * 9.6), 1.5); }
    for (let i = 0; i < 9; i++) b2.dodaj(walec(0.07, 0.1, 1.2, 6), "#e8dcc4", [Math.sin(i * 2.1) * (2 + i * 0.5), 0.1, Math.cos(i * 2.1) * (2 + i * 0.5)], [Math.PI / 2, i, 0]);
    dodajBryle(b2, null, o.x, o.z, o.kat);
  } },
});
function postawKapliczke(o, kolor) {
  const b2 = new Bryla();
  b2.dodaj(walec(2, 2.4, 0.4, 10), kamienPolany(1), [0, 0.2, 0]).dodaj(walec(0.55, 0.8, 1.7, 8), kamienPolany(4), [0, 1.2, 0]);
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.52, x = Math.sin(a) * 6.6, z = Math.cos(a) * 6.6; b2.dodaj(walec(0.36, 0.45, 2 + (i % 3) * 0.7, 8), kamienPolany(i), [x, 1 + (i % 3) * 0.35, z]); dodajPrzeszkode(...wOsadzie(o, x, z), 0.6); }
  dodajBryle(b2, null, o.x, o.z, o.kat); dodajPrzeszkode(o.x, o.z, 1.2);
  o.swiatlo = swiatloPolany(o, 0, 0, 2.6, 0.45, kolor); miejsce.blaski?.push([o.x, o.z, 4, kolor]);
}
// Świecąca bryłka, którą można pokazać, schować i powiększyć.
function swiatloPolany(o, x, z, y, r, kolor) {
  const s = new Bryla(); s.dodaj(new THREE.OctahedronGeometry(r), kolor, [0, 0, 0], [], [1, 1.35, 1]);
  const m = siatkaBryly(s, MATERIAL_SWIATLA), [a, b2] = wOsadzie(o, x, z);
  m.position.set(a, miejsce.wysokosc(o.x, o.z) + y, b2); miejsce.grupa.add(m); return m;
}

// ---------- Rozstawianie ----------

// Punkt na lądzie, poza miastem, osadami i wodą.
function punktOdkrycia(los, od, doIlu, inne, luz) {
  for (let i = 0; i < 900; i++) {
    const a = los() * 6.3, d = od + los() * (doIlu - od), x = Math.sin(a) * d, z = Math.cos(a) * d;
    if (!wolneMiejsce(x, z, 1) || wZajetym(miejsce.dodatek, x, z, 1) || miejsce.wyspy && ladWysp(x, z) < 3.5 || wDomu(x, z, 4) || miejsce.osady.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + 1.5) || miejsce.stawy.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + 2.5) || [...miejsce.bramy, ...(miejsce.sekrety || [])].some((q) => Math.hypot(x - q.x, z - q.z) < 9) || inne.some((q) => Math.hypot(x - q.x, z - q.z) < (i < 500 ? luz : luz / 3))) continue;
    return { x, z };
  }
  return null;
}
const strefaNajblizsza = (p) => miejsce.strefy.reduce((q, s) => (odleglosc(s, p) < odleglosc(q, p) ? s : q));
// Woła się zaraz po rozstawGniazda, przed sekretami i domem: lista gniazd musi być identyczna u wszystkich graczy (wspolna-kraina.js).
function rozstawGniazdaOdkryc() {
  const { kraina } = miejsce, los = losowanie(kraina.length * 929 + kraina.charCodeAt(2) * 11 + 9), zewnatrz = SWIAT.granica - 8;
  if (!ZNAJDZKI[kraina]) return;
  // Klucznicy krążą po różnych strefach łowów, a obozy i oni mają gniazda, które budzą się dopiero w pobliżu gracza.
  for (let i = 0; i < ODKRYWANIE.klucze; i++) {
    const s = miejsce.strefy[i % miejsce.strefy.length], m = mieszkancy(s.id);
    for (let k = 0; k < 200; k++) { const a = los() * 6.3, d = SWIAT.strefa * (0.4 + los() * 0.5), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (!wolneMiejsce(x, z, 1.4) || k < 150 && gniazda.some((g) => Math.hypot(g.x - x, g.z - z) < 7)) continue;
      gniazda.push({ x, z, ids: [m[m.length - 1]], poziom: s.poziom + 2, strefa: s.id, rodzaj: "elita", odnowienie: 1e9, czas: 0, zywi: 0, leniwe: true, sila: silaPolany("klucznik"), klucznik: i, przystroj: (w) => { w.nazwa = "Klucznik"; w.klucznik = true; }, zamkniete: () => znalezione("k" + i), poWybiciu: () => wezKlucz(i) }); break; }
  }
  for (const p of polany("obozWroga")) {
    const s = strefaNajblizsza(p), m = mieszkancy(s.id), wspolne = { poziom: s.poziom + 2, strefa: s.id, odnowienie: 1e9, czas: 0, zywi: 0, leniwe: true, sila: silaPolany("oboz"), oboz: p, zamkniete: () => znalezione("o" + p.nr), poWybiciu: () => sprawdzOboz(p) };
    p.gniazda = [[-1.5, 3.5, [m[1], m[0], m[0], m[1], m[0], m[1]]], [2, -5.2, [m[2] || m[1]], "elita"]].map(([x, z, ids, rodzaj]) => { const [a, b2] = wOsadzie(p, x, z), g = { ...wspolne, x: a, z: b2, ids, ...(rodzaj ? { rodzaj, przystroj: (w) => { w.nazwa = `Herszt: ${NAZWY_OBOZOW[kraina][p.nr]}`; } } : {}) }; gniazda.push(g); return g; });
  }
  // Stada na Rubieżach: silniejsze niż w strefie obok i też budzą się dopiero w pobliżu.
  for (let i = 0, stada = []; i < ODKRYWANIE.stada; i++) {
    const q = punktOdkrycia(los, SWIAT.srodek + 3, zewnatrz, [...stada, ...polany()], 40); if (!q) continue;
    const s = strefaNajblizsza(q), m = mieszkancy(s.id); stada.push(q);
    gniazda.push({ ...q, ids: [m[1], m[0], ...(i % 2 ? [m[0]] : [])], poziom: s.poziom + 2, strefa: s.id, odnowienie: 90, czas: 0, zywi: 0, leniwe: true, stado: i, zamkniete: () => false, poWybiciu: () => wybiteStado(i) });
  }
}
function postawOdkrycia() {
  const kraina = miejsce.kraina, los = losowanie(kraina.length * 877 + kraina.charCodeAt(2) * 13 + 3), o = miejsce.odkrycia = { znajdzki: [], czesci: [], slady: [], proba: null };
  if (!ZNAJDZKI[kraina]) return void (miejsce.odkrycia = null);
  // Prawie połowa znajdziek leży na Rubieżach.
  const zewnatrz = SWIAT.granica - 8;
  for (let i = 0; i < ODKRYWANIE.znajdzki; i++) { const p = punktOdkrycia(los, i % 5 < 3 ? 52 : SWIAT.srodek, i % 5 < 3 ? SWIAT.srodek - 5 : zewnatrz, o.znajdzki, 27); if (p) o.znajdzki.push({ ...p, klucz: "z" + i }); }
  for (let i = 0; i < ODKRYWANIE.czesci; i++) { const p = punktOdkrycia(los, i < 2 ? 80 : 150, i < 2 ? 190 : zewnatrz, [...o.czesci, ...o.znajdzki], 14); if (p) o.czesci.push({ ...p, klucz: "c" + i, nr: i }); }
  for (let i = 0; i < ODKRYWANIE.slady; i++) { const p = punktOdkrycia(los, i ? 120 : 75, i ? zewnatrz : 180, [...o.slady, ...o.czesci], 14); if (p) o.slady.push({ ...p, nr: i }); }
  if (odlozonaPostac) return void (miejsce.odkrycia = null);
  postac.odkrycia ||= {};
  modeleOdkryc(o, kraina); odswiezPolany(); sprawdzStajnie();
}
function modeleOdkryc(o, kraina) {
  const z = ZNAJDZKI[kraina], b2 = new Bryla(), zapas = () => { const g = new Bryla(); return g; };
  b2.dodaj(new THREE.OctahedronGeometry(0.3), z.kolor, [0, 0, 0], [], [1, 1.4, 1]).dodaj(kolko(0.5, 0.045, Math.PI * 2, 14), "#ffffff", [0, 0, 0]);
  const ksztalt = b2.siatka(); miejsce.doZwolnienia.push(ksztalt);
  for (const q of o.znajdzki) { if (znalezione(q.klucz)) { q.mam = true; continue; } q.m = new THREE.Mesh(ksztalt, MATERIAL_SWIATLA); q.y = miejsce.wysokosc(q.x, q.z) + 1; q.m.position.set(q.x, q.y, q.z); miejsce.grupa.add(q.m); }
  for (const q of o.czesci) { if (znalezione(q.klucz)) { q.mam = true; continue; } const c1 = zapas(); c1.dodaj(glaz(0.55, q.nr, 4), "#b8b0b8", [0, 0.35, 0], [0.3, 0, 0.5], [1.4, 0.8, 0.8]).dodaj(kostka(0.5, 0.3, 0.4), "#c8a850", [0.4, 0.55, 0], [0, 0.4, 0.3]); const s = zapas(); s.dodaj(kolko(0.95, 0.05, Math.PI * 2, 16), "#fff0b0", [0, 0.12, 0], [Math.PI / 2, 0, 0]); q.m = dodajBryle(c1, s, q.x, q.z); }
  for (const q of o.slady) { const s = zapas(); for (const [x, y, r] of [[0, 0, 0.3], [-0.32, -0.38, 0.13], [-0.11, -0.52, 0.14], [0.11, -0.52, 0.14], [0.32, -0.38, 0.13]]) s.dodaj(walec(r, r, 0.05, 9), "#ffb45a", [x, 0.12, y]); q.m = dodajBryle(null, s, q.x, q.z); q.m.visible = false; }
}
// Wygląd miejsc zależny od postępu: flagi obozów, części posągu, zamki ruin i światła.
function odswiezPolany() {
  for (const p of polany()) {
    if (p.co === "obozWroga") { const wolny = znalezione("o" + p.nr); p.flagi[0].visible = !wolny; p.flagi[1].visible = wolny; if (wolny && !p.kupiec) postawKupcaObozu(p); }
    if (p.co === "widok") p.swiatlo.visible = !znalezione("w" + p.nr);
    if (PROBY[p.co]) p.swiatlo.visible = !znalezione(p.co);
    if (p.co === "posag") p.czesci.forEach((g, i) => { g.visible = znalezione("posag") || znalezione("c" + i) && znalezione("p-c" + i); });
    if (p.co === "ruinaKluczy") { const n = kluczeMam(); p.zamki.forEach((m, i) => { m.visible = !znalezione("ruina") && i < n; }); }
  }
  for (const q of miejsce.odkrycia?.slady || []) q.m.visible = q.nr === etapTropu();
}

// ---------- Procent odkrycia ----------

const kluczeMam = (kraina = miejsce.kraina) => [0, 1, 2, 3].filter((i) => znalezione("k" + i, kraina)).length;
// [nazwa, ile znaleziono, ile jest, waga]
function spisOdkryc() {
  const o = miejsce.odkrycia, w = ODKRYWANIE.wagi, k = ZNAJDZKI[miejsce.kraina], s = sekretyKrainy();
  return [[`${k.ikona} ${k.wiele}`, o.znajdzki.filter((q) => q.mam).length, o.znajdzki.length, w.znajdzki], ["🗼 Wieże widokowe", polany("widok").filter((p) => znalezione("w" + p.nr)).length, polany("widok").length, w.wieze],
    ["⛩️ Kapliczki prób", Object.keys(PROBY).filter((id) => znalezione(id)).length, polany().filter((p) => PROBY[p.co]).length, w.kapliczki], ["🗿 Części posągu", o.czesci.filter((q) => q.mam).length, o.czesci.length, w.posag],
    ["⛺ Odbite obozy", polany("obozWroga").filter((p) => znalezione("o" + p.nr)).length, polany("obozWroga").length, w.obozy], ["🐾 Legendarna bestia", znalezione("bestia") ? 1 : 0, 1, w.bestia],
    ["🗝️ Ruiny na cztery klucze", znalezione("ruina") ? 1 : 0, polany("ruinaKluczy").length, w.ruina], ["🎁 Sekrety", s.filter((q) => q.znaleziony).length, s.length, w.sekrety]].filter(([, , jest]) => jest);
}
const procentOdkrycia = () => { const s = spisOdkryc(), suma = (nr) => s.reduce((r, x) => r + x[nr] * x[3], 0); return Math.floor(100 * suma(1) / suma(2) + 1e-9); };
const PROGI_ODKRYCIA = { 25: "złoto i 3 mikstury życia", 50: "epicki przedmiot i punkt umiejętności", 75: "epicki przedmiot i 2 punkty statystyk", 100: "legendarny przedmiot, 2 punkty umiejętności i 3 punkty statystyk" };
function sprawdzProcent() {
  const n = procentOdkrycia(), poziom = Math.max(strefaNajblizsza(bohater).poziom, postac.poziom), lup = (jakosc) => polozLup(bohater, { sprzet: losowyLup(poziom, null, jakosc) });
  for (const p of [25, 50, 75, 100]) if (n >= p && !znalezione("p" + p)) {
    odkryj("p" + p);
    if (p === 25) { postac.zloto += 200 + poziom * 60; postac.mikstury += 3; }
    if (p === 50) { lup("epicki"); postac.punktyUmiejetnosci++; }
    if (p === 75) { lup("epicki"); postac.punkty += 2; }
    if (p === 100) { lup("legendarny"); postac.punktyUmiejetnosci += 2; postac.punkty += 3; }
    oglos(`🧭 Kraina odkryta w ${p}%`, `Nagroda: ${PROGI_ODKRYCIA[p]}.`); zagrajDzwiek("zwyciestwo");
  }
}
function poOdkryciu(p, styl = "swiatlo") {
  slup(p.x, p.z, styl, 1.2); rozprysnij(p.x, miejsce.wysokosc(p.x, p.z) + 1, p.z, styl, 26);
  odswiezPolany(); przeliczPostac(); sprawdzProcent(); sprawdzOsiagniecia(); sprawdzStajnie(); odswiezZadania(); zapiszGre();
}
const zlotoOdkrycia = (razy) => Math.round((8 + strefaNajblizsza(bohater).poziom * 3) * razy);

// ---------- Znajdźki, wieże, posąg, ruiny ----------

function wezZnajdzke(q) {
  const k = miejsce.kraina, z = ZNAJDZKI[k];
  q.mam = true; miejsce.grupa.remove(q.m); odkryj(q.klucz); postac.zloto += zlotoOdkrycia(1);
  const n = ileZnajdziek(k);
  dajDoswiadczenie(progPoziomu() * 0.004); zagrajDzwiek("wspomnienie"); rozprysnij(q.x, q.y, q.z, "gwiazdy", 22, 4);
  if (n % ODKRYWANIE.prog) dziennik(`${z.ikona} ${z.nazwa}: ${n} z ${ODKRYWANIE.znajdzki}`, z.kolor);
  else { oglos(`${z.ikona} ${z.wiele}: ${n} z ${ODKRYWANIE.znajdzki}`, `Na stałe: ${["życie +0,5%", "obrażenia +0,5%", "zdobycz +2% i nowa peleryna"][n / ODKRYWANIE.prog - 1]}.`); if (n >= ODKRYWANIE.znajdzki) dajStroj(z.stroj); }
  przeliczPostac(); sprawdzProcent(); sprawdzStajnie(); sprawdzOsiagniecia(); zapiszGre();
}
function wejdzNaWieze(p) {
  odkryj("w" + p.nr); miejsce.panorama = { t: 0, z: widok.odleglosc };
  const n = ukryteWokol(p).length;
  oglos("🗼 Widok z góry", n ? `Na mapie (${nazwaKlawisza("KeyM")}) przybyło miejsc do odwiedzenia: ${n}.` : "Wszystko w okolicy jest już zbadane.");
  dajDoswiadczenie(progPoziomu() * 0.03); zagrajDzwiek("awans"); poOdkryciu(p);
}
// Odsłonięte: znalezione, w zasięgu zdobytej wieży albo widziane z bliska.
const wZasieguWiezy = (o) => polany("widok").some((p) => znalezione("w" + p.nr) && odleglosc(p, o) < ODKRYWANIE.wieza);
const odsloniete = (o) => o.widziane || wZasieguWiezy(o);
const ukryteWokol = (p) => [...miejsce.odkrycia.znajdzki.filter((q) => !q.mam), ...miejsce.odkrycia.czesci.filter((q) => !q.mam), ...sekretyKrainy().filter((q) => !q.znaleziony), ...polany().filter((q) => q.co !== "widok")].filter((q) => odleglosc(p, q) < ODKRYWANIE.wieza && !q.widziane);

function wezCzesc(q) {
  q.mam = true; miejsce.grupa.remove(q.m); odkryj(q.klucz); postac.zloto += zlotoOdkrycia(8);
  const n = miejsce.odkrycia.czesci.filter((x) => x.mam).length;
  oglos(`🗿 Część posągu: ${CZESCI_POSAGU[q.nr]}`, n < miejsce.odkrycia.czesci.length ? `Masz ${n} z ${miejsce.odkrycia.czesci.length}. Zanieś je do rozbitego posągu.` : "To już wszystkie. Zanieś je do rozbitego posągu!");
  const p = polany("posag")[0]; if (p) p.widziane = true;
  zagrajDzwiek("skrzynia"); poOdkryciu(q, "ziemia");
}
function zlozPosag(p) {
  const k = miejsce.kraina, s = POSAGI[k], nowe = miejsce.odkrycia.czesci.filter((q) => q.mam && !znalezione("p-" + q.klucz));
  for (const q of nowe) odkryj("p-" + q.klucz);
  if (miejsce.odkrycia.czesci.every((q) => q.mam)) {
    odkryj("posag"); const pierwszy = !konto.posagi?.[k];
    if (pierwszy) { konto.posagi = { ...konto.posagi, [k]: Date.now() }; zapiszKonto(); }
    oglos(`🗿 ${s.nazwa}`, pierwszy ? `Na stałe dla wszystkich twoich postaci: ${s.opis}.` : "Premię za ten posąg mają już wszystkie twoje postacie. W podstawie był schowek.");
    polozLup(bohater, { zloto: zlotoOdkrycia(40) }); if (!pierwszy) polozLup(bohater, { sprzet: losowyLup(postac.poziom, null, "epicki") });
    zagrajDzwiek("zwyciestwo");
  } else { dziennik(`🗿 Dokładasz części: ${nowe.map((q) => CZESCI_POSAGU[q.nr]).join(", ")}.`, "#ffd8a0"); zagrajDzwiek("mocny"); }
  poOdkryciu(p);
}
function wezKlucz(i) {
  if (znalezione("k" + i)) return;
  odkryj("k" + i); const n = kluczeMam(), p = polany("ruinaKluczy")[0]; if (p) p.widziane = true;
  oglos(`🗝️ Klucz do ruin: ${n} z ${ODKRYWANIE.klucze}`, n < ODKRYWANIE.klucze ? "Pozostali Klucznicy krążą po strefach łowów tej krainy." : "Masz komplet! Ruiny na cztery klucze są na mapie."); zagrajDzwiek("skrzynia"); poOdkryciu(bohater);
}
function otworzRuiny(p) {
  const poziom = Math.max(strefaNajblizsza(p).poziom + 2, postac.poziom);
  odkryj("ruina"); const [x, z] = wOsadzie(p, 0, 1), l = { x, z };
  polozLup(l, { sprzet: losowyLup(poziom, null, "legendarny") }); polozLup(l, { sprzet: losowyLup(poziom, null, "epicki") }); polozLup(l, { material: "klejnot", ile: 4 }); for (let i = 0; i < 5; i++) polozLup(l, { zloto: zlotoOdkrycia(12) });
  postac.punktyUmiejetnosci++; oglos("🗝️ Skarbiec otwarty!", "Cztery zamki puszczają naraz. W środku czeka skarb i punkt umiejętności."); zagrajDzwiek("zwyciestwo"); wstrzasnij(0.5); poOdkryciu(p);
}

// ---------- Kapliczki prób ----------

const PROBY = { probaWalki: { opis: "Pokonaj dwie fale strażników. Nie oddalaj się od kapliczki." }, probaZrecznosci: { opis: "Zbierz wszystkie światła, zanim zgasną." }, probaRozumu: { opis: "Kamienie zaświecą po kolei. Powtórz kolejność, trzy razy, za każdym razem dłuższą." } };
function zacznijProbe(p) {
  const x = miejsce.odkrycia.proba = { co: p.co, p, t: 0, fala: 0, straz: [], swiatla: [], ciag: [], krok: 0, runda: 0 };
  oglos(`⛩️ ${OSADY[p.co].nazwa}`, PROBY[p.co].opis); zagrajDzwiek("sztuczka");
  if (p.co === "probaZrecznosci") {
    for (let i = 0; i < 40 && x.swiatla.length < 8; i++) { const a = i * 2.4, d = 9 + (i * 7 % 13), q = { x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d }; if (wolneMiejsce(q.x, q.z, 0.9) && x.swiatla.every((s) => odleglosc(s, q) > 5)) x.swiatla.push({ ...q, m: swiatloPolany({ ...q, kat: 0 }, 0, 0, 1.1, 0.4, "#7affb0") }); }
    // Czas zależy od drogi, więc w każdym terenie próba jest tak samo trudna.
    const zostaly = [...x.swiatla]; let gdzie = bohater, droga = 0;
    while (zostaly.length) { zostaly.sort((q, s) => odleglosc(q, gdzie) - odleglosc(s, gdzie)); const s = zostaly.shift(); droga += odleglosc(s, gdzie); gdzie = s; }
    x.czas = 5 + droga / RUCH.predkosc * 1.25;
  }
  if (p.co === "probaRozumu") nowyCiag(x);
}
function nowyCiag(x) { x.runda++; x.krok = 0; x.pokaz = 0; x.ciag = Array.from({ length: x.runda + 2 }, () => losuj(0, 3)); }
function koniecProby(udana, powod = "") {
  const x = miejsce.odkrycia.proba; if (!x) return;
  miejsce.odkrycia.proba = null;
  for (const s of x.swiatla) miejsce.grupa.remove(s.m);
  for (const w of x.straz) if (!w.martwy && wrogowie.includes(w)) usunWroga(w);
  for (const k of x.p.kamienie || []) k.znak.scale.setScalar(1);
  if (!udana) { zagrajDzwiek("porazka"); return oglos("Próba nieudana", powod || "Możesz spróbować jeszcze raz."); }
  odkryj(x.co); postac.punkty++; dajDoswiadczenie(progPoziomu() * 0.06);
  oglos(`⛩️ ${OSADY[x.co].nazwa}`, "Próba zaliczona. Na stałe: +1 punkt statystyk do rozdania."); zagrajDzwiek("zwyciestwo"); poOdkryciu(x.p);
}
function ruszProbe(dt) {
  const x = miejsce.odkrycia.proba; if (!x) return;
  x.t += dt;
  if (bohater.martwy) return koniecProby(false);
  if (odleglosc(x.p, bohater) > 36) return koniecProby(false, "Kapliczka została za daleko.");
  if (x.co === "probaWalki") {
    if (x.straz.some((w) => !w.martwy)) return;
    if (x.fala >= 2) return koniecProby(true);
    if (x.t < 1.4) return;
    const s = strefaNajblizsza(x.p), m = mieszkancy(s.id); x.fala++; x.t = 0;
    x.straz = (x.fala === 1 ? [m[0], m[0], m[1], m[1]] : [m[2] || m[1], m[1], m[1], m[0], m[0]]).map((id, i) => { const a = i * 2.1 + x.fala, w = dodajWroga(id, x.p.x + Math.sin(a) * 5, x.p.z + Math.cos(a) * 5, s.poziom + 1, { strefa: s.id, sila: silaPolany("proba"), ...(x.fala === 2 && !i ? { rodzaj: "elita" } : {}) }); wypchnij(w, 0.7); rozprysnij(w.x, w.y + 0.8, w.z, "swiatlo", 16); rozzlosc(w, bohater); return w; });
  }
  if (x.co === "probaZrecznosci") {
    for (const s of [...x.swiatla]) { s.m.rotation.y += dt * 3; if (odleglosc(s, bohater) < 1.5) { x.swiatla.splice(x.swiatla.indexOf(s), 1); miejsce.grupa.remove(s.m); rozprysnij(s.x, bohater.y + 1, s.z, "leczenie", 16); zagrajDzwiek("moneta"); napisNad(bohater, x.swiatla.length ? `zostało: ${x.swiatla.length}` : "Komplet!", "#7affb0", 17); } }
    if (!x.swiatla.length) return koniecProby(true);
    const zostalo = Math.ceil(x.czas - x.t); if (zostalo !== x.sekunda) { x.sekunda = zostalo; if (zostalo <= 5) napisNad(bohater, String(zostalo), "#ff9a8a", 20); odswiezZadania(); }
    if (x.t > x.czas) return koniecProby(false, "Światła zgasły. Możesz spróbować jeszcze raz.");
  }
  if (x.co === "probaRozumu") {
    x.pokaz += dt;
    const nr = Math.floor((x.pokaz - 0.8) / 0.75), swieci = nr >= 0 && nr < x.ciag.length && (x.pokaz - 0.8) % 0.75 < 0.55 ? x.ciag[nr] : -1;
    x.gotowe = x.pokaz > 0.8 + x.ciag.length * 0.75;
    x.p.kamienie.forEach((k, i) => k.znak.scale.setScalar(i === swieci || k.dotyk > czasGry ? 2.1 : 0.75));
    if (swieci >= 0 && nr !== x.dzwiek) { x.dzwiek = nr; zagrajDzwiek("moneta"); }
    if (nr < 0) x.dzwiek = -1;
  }
}
function dotknijProby(k) {
  const x = miejsce.odkrycia.proba, i = x.p.kamienie.indexOf(k);
  if (!x.gotowe) return;
  k.dotyk = czasGry + 0.35; rozprysnij(k.x, miejsce.wysokosc(k.x, k.z) + 1.7, k.z, "gwiazdy", 10, 2);
  if (x.ciag[x.krok] !== i) return koniecProby(false, "To nie ten kamień. Możesz spróbować jeszcze raz.");
  zagrajDzwiek("moneta");
  if (++x.krok < x.ciag.length) return;
  if (x.runda >= 3) return koniecProby(true);
  napisNad(bohater, "Dobrze! Teraz dłużej.", "#8ab8ff", 17); nowyCiag(x);
}

// ---------- Legendarna bestia ----------

// Ślady prowadzą jeden do drugiego, a ostatni do legowiska. Po pokonaniu bestii nowy trop pojawia się następnego dnia.
const bestiaDzis = (kraina = miejsce.kraina) => postac.odkrycia?.[`${kraina}/dzien`] === dzisiaj();
const etapTropu = () => (bestiaDzis() ? -1 : Number(postac.odkrycia?.[`${miejsce.kraina}/trop`] || 0));
function zbadajSlad(q) {
  odkryj("trop", q.nr + 1);
  const { slady } = miejsce.odkrycia, dalej = slady.find((s) => s.nr === q.nr + 1) || polany("legowisko")[0], strona = ["północ", "północny zachód", "zachód", "południowy zachód", "południe", "południowy wschód", "wschód", "północny wschód"][Math.round(((Math.atan2(-(dalej.x - q.x), -(dalej.z - q.z)) + 6.2832) % 6.2832) / 0.7854) % 8];
  oglos(`🐾 Trop bestii: ${q.nr + 1} z ${slady.length}`, `${q.nr + 1 < slady.length ? "Świeży ślad prowadzi dalej" : "Legowisko jest blisko"}: ${strona}. Zaznaczono na mapie.`);
  dajDoswiadczenie(progPoziomu() * 0.01); zagrajDzwiek("sztuczka"); odswiezPolany(); odswiezZadania(); zapiszGre();
}
function pilnujBestii() {
  const p = polany("legowisko")[0], o = miejsce.odkrycia;
  if (!p) return;
  if (o.bestia && !o.bestia.martwy) { if (odleglosc(p, bohater) > 90) { usunWroga(o.bestia); o.bestia = null; } return; }
  if (etapTropu() < o.slady.length || odleglosc(p, bohater) > 24 || odleglosc(p, bohater) < 5) return;
  const { id, trofeum } = BESTIE[miejsce.kraina], poziom = Math.max(strefaNajblizsza(p).poziom + 3, postac.poziom), kraina = miejsce.kraina, w = o.bestia = dodajWroga(id, p.x, p.z, poziom, { rodzaj: "boss", sila: silaPolany("bestia") });
  w.poSmierci = () => {
    const pierwszy = !znalezione("bestia", kraina); odkryj("bestia"); odkryj("trop", 0); odkryj("dzien", dzisiaj());
    polozLup(w, { sprzet: losowyLup(poziom, null, pierwszy ? "legendarny" : "epicki") }); polozLup(w, { material: "esencja", ile: 5 }); if (pierwszy) polozLup(w, { material: "klejnot", ile: 2 });
    oglos(`🐾 ${PRZECIWNICY[id].nazwa} leży`, pierwszy ? `Trofeum: ${trofeum}. Na stałe: obrażenia +1%.` : "Nowy trop pojawi się jutro."); poOdkryciu(p);
  };
  oglos(`🐾 ${PRZECIWNICY[id].nazwa}`, "Legendarna bestia wraca do legowiska."); zagrajDzwiek("sztuczka"); wstrzasnij(0.3);
}

// ---------- Obozy ----------

// Woła to ruszGniazda. Zwraca true, gdy śpiące gniazdo ma prawo wypuścić wrogów.
function leniweGniazdo(g) {
  const d = Math.hypot(g.x - bohater.x, g.z - bohater.z);
  if (g.zywi > 0) g.byly = true; else if (g.byly) { g.byly = false; g.pokonane = true; g.poWybiciu(); }
  if (d > 115) {
    if (g.zywi > 0) for (const w of [...wrogowie]) if (w.gniazdo === g && !w.martwy) usunWroga(w);
    Object.assign(g, { zywi: 0, czas: 0, byly: false, pokonane: false });
    return false;
  }
  return d < 75 && !g.pokonane && !g.zamkniete();
}
function sprawdzOboz(p) {
  if (znalezione("o" + p.nr) || !p.gniazda.every((g) => g.pokonane)) return;
  odkryj("o" + p.nr); polozLup(p, { zloto: zlotoOdkrycia(25) }); polozLup(p, { sprzet: losowyLup(strefaNajblizsza(p).poziom + 2, strefaNajblizsza(p).id, "rzadki") });
  oglos(`⛺ Obóz odbity: ${NAZWY_OBOZOW[miejsce.kraina][p.nr]}`, "Rozłożył się tu kupiec, a na mapie masz nowy punkt szybkiej podróży."); zagrajDzwiek("zwyciestwo"); poOdkryciu(p);
}
function postawKupcaObozu(p) {
  const [x, z] = wOsadzie(p, 0, 4.6), m = p.kupiec = zbudujModel("npc-kupiec", NPC.kupiec.wyglad, 1.05);
  m.grupa.position.set(x, miejsce.wysokosc(x, z), z); m.grupa.rotation.y = p.kat; miejsce.grupa.add(m.grupa); p.kupiecGdzie = { x, z };
}
function rozmowaObozu(p) {
  const s = strefaNajblizsza(p), poziom = Math.max(s.poziom, Math.min(postac.poziom, s.poziom + 6)), cena = (x) => Math.round(x * (1 + poziom * 0.3) * mnoznikCen()), po = () => { zagrajDzwiek("moneta"); zapiszGre(); rozmowaObozu(p); };
  if (napadTu() === p) return pokazRozmowe(`⛺ ${NAZWY_OBOZOW[miejsce.kraina][p.nr]}`, ["„Ciszej! Wrócili. Porozmawiamy, jak już będzie z kim.”"], []);
  p.towar ||= towaryObozu(p).map((j) => losowyLup(poziom, s.id, j));
  const kup = (tekst, ile, zrob) => [`${tekst} · ${liczba(ile)} zł`, () => { if (postac.zloto < ile) return; postac.zloto -= ile; zrob(); po(); }, postac.zloto < ile];
  const rzeczy = p.towar.map((r) => { const ile = cena(cenaTowaru[r.jakosc] || 260); return el("div", "", "kafel", [kartaRzeczy(r), porownanie(r), guzik(`Kup · ${liczba(ile)} zł`, () => { if (postac.zloto < ile) return; if (plecakPelny()) return dziennik("Plecak jest pełny.", "#ff9a8a"); postac.zloto -= ile; postac.plecak.push(r); p.towar = p.towar.filter((x) => x !== r); po(); }, postac.zloto < ile)]); });
  pokazRozmowe(`⛺ ${NAZWY_OBOZOW[miejsce.kraina][p.nr]}`, ["„Odkąd tamtych nie ma, da się tu nawet spać. Herbaty?”", el("p", `Masz ${liczba(postac.zloto)} zł.`), rzeczy.length ? el("div", "", "kafle wrogowie", rzeczy) : null],
    [kup("3 mikstury życia", cena(14), () => { postac.mikstury += 3; }), kup("2 mikstury energii", cena(14), () => { postac.miksturyEnergii += 2; })]);
}
function podrozujDoObozu(p) {
  const [x, z] = wOsadzie(p, 0, 7.5);
  zamknijOkno(); zsiadz(); koniecLowienia();
  postawBohatera(x, z, p.kat + Math.PI); Object.assign(widok, { x, z, y: bohater.y });
  rozprysnij(x, bohater.y + 0.8, z, "swiatlo", 26); zagrajDzwiek("unik");
}

// ---------- Klatka, klawisz E, mapa ----------

function ruszOdkrycia(dt) {
  const o = miejsce.rodzaj === "kraina" && miejsce.odkrycia;
  if (!o || !bohater) return;
  for (const q of o.znajdzki) if (!q.mam) {
    const dx = q.x - bohater.x, dz = q.z - bohater.z, d2 = dx * dx + dz * dz;
    q.m.visible = d2 < 5000;
    if (d2 > 1600) continue;
    q.widziane ||= d2 < ODKRYWANIE.blisko ** 2; q.m.rotation.y += dt * 1.6; q.m.position.y = q.y + Math.sin(czasGry * 2 + q.x) * 0.16;
    if (Math.random() < dt * 3) czastka(q.x + Math.random() - 0.5, q.y - 0.5, q.z + Math.random() - 0.5, 0, 1.1, 0, ZNAJDZKI[miejsce.kraina].kolor, 1, -0.1);
    if (d2 < 2.9 && !bohater.martwy) wezZnajdzke(q);
  }
  for (const p of polany()) {
    const d = odleglosc(p, bohater); if (d > 45) continue;
    if (d < ODKRYWANIE.blisko + p.r && !p.widziane) { p.widziane = true; if (!znalezione("byl-" + p.co)) { odkryj("byl-" + p.co); dziennik(`🧭 ${OSADY[p.co].nazwa}`, "#a8ffd8"); } }
    if (p.swiatlo) p.swiatlo.rotation.y += dt;
    if (p.kupiec) ruszModel(p.kupiec, { t: czasGry, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
  }
  for (const q of o.czesci) if (!q.mam && !q.widziane && odleglosc(q, bohater) < ODKRYWANIE.blisko) q.widziane = true;
  const v = miejsce.panorama;
  if (v) { v.t += dt; widok.odleglosc = v.z + Math.sin(Math.min(1, v.t / 3.4) * Math.PI) * 17; if (v.t >= 3.4) { widok.odleglosc = v.z; miejsce.panorama = null; } }
  pilnujBestii(); ruszProbe(dt); ruszNapad();
}
function odkrycieObok() {
  const o = miejsce.rodzaj === "kraina" && miejsce.odkrycia;
  if (!o) return null;
  const { proba } = o, blisko = (q, d) => odleglosc(q, bohater) < d;
  if (proba) { const k = proba.co === "probaRozumu" && proba.gotowe && proba.p.kamienie.filter((q) => blisko(q, 2.1)).sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater))[0]; return k ? { opis: "Dotknij kamienia", zrob: () => dotknijProby(k) } : null; }
  const c1 = o.czesci.find((q) => !q.mam && blisko(q, 2.6)); if (c1) return { opis: "Podnieś część posągu", zrob: () => wezCzesc(c1) };
  const s = o.slady.find((q) => q.nr === etapTropu() && blisko(q, 2.8)); if (s) return { opis: "Zbadaj ślad", zrob: () => zbadajSlad(s) };
  const p = polany().find((q) => blisko(q, q.r)); if (!p) return null;
  if (p.kupiecGdzie && blisko(p.kupiecGdzie, 3)) return { opis: "Porozmawiaj: Kupiec z obozu", zrob: () => rozmowaObozu(p) };
  if (bohater.wWalce > 0) return null;
  if (p.co === "widok" && blisko(p, 5.6) && !znalezione("w" + p.nr)) return { opis: "Wejdź na wieżę", zrob: () => wejdzNaWieze(p) };
  if (PROBY[p.co] && blisko(p, 3.8) && !znalezione(p.co)) return { opis: `Zacznij próbę: ${OSADY[p.co].nazwa}`, zrob: () => zacznijProbe(p) };
  if (p.co === "posag" && blisko(p, 5) && !znalezione("posag")) { const nowe = o.czesci.some((q) => q.mam && !znalezione("p-" + q.klucz)); return nowe ? { opis: "Dołóż części posągu", zrob: () => zlozPosag(p) } : { opis: "Obejrzyj rozbity posąg", zrob: () => pokazRozmowe("🗿 Rozbity posąg", [`Brakuje: ${o.czesci.filter((q) => !q.mam).map((q) => CZESCI_POSAGU[q.nr]).join(", ")}.`, `Części leżą w całej krainie. Gdy posąg stanie, wszystkie twoje postacie dostaną na stałe: ${POSAGI[miejsce.kraina].opis}.`], []) }; }
  if (p.co === "ruinaKluczy" && blisko(p, 5) && !znalezione("ruina")) return kluczeMam() >= ODKRYWANIE.klucze ? { opis: "Otwórz skarbiec", zrob: () => otworzRuiny(p) } : { opis: "Obejrzyj cztery zamki", zrob: () => pokazRozmowe("🗝️ Ruiny na cztery klucze", [`Masz klucze: ${kluczeMam()} z ${ODKRYWANIE.klucze}.`, "Klucze noszą Klucznicy. Każdy krąży po strefie łowów tej krainy. Za kratą błyszczy legendarny przedmiot."], []) };
  return null;
}
const IKONY_POLAN = { widok: "🗼", obozWroga: "⛺", probaWalki: "⛩️", probaZrecznosci: "⛩️", probaRozumu: "⛩️", posag: "🗿", ruinaKluczy: "🗝️", legowisko: "🐾" };
function rysujOdkryciaNaMapie(p, X, Z, opisy) {
  const o = miejsce.odkrycia; if (!o) return;
  const zblizenie = opisy && (X(1) - X(0)) * miejsce.granica * 2.1 / (p.canvas.width / 2) > 2.2;
  if (naMapie("miejsca")) for (const q of polany()) {
    if (q.co !== "widok" && !odsloniete(q)) continue; // wieże widać zawsze, bo od nich zaczyna się zwiedzanie
    if (q.co === "legowisko" && etapTropu() < o.slady.length) continue;
    const zrobione = znalezione({ widok: "w" + q.nr, obozWroga: "o" + q.nr, posag: "posag", ruinaKluczy: "ruina", legowisko: "bestia" }[q.co] || q.co);
    podpis(p, IKONY_POLAN[q.co], X(q.x), Z(q.z) + 6, "#ffffff", opisy ? 19 : 14);
    if (zblizenie) etykieta(X(q.x), Z(q.z) + 21, [[q.co === "obozWroga" ? NAZWY_OBOZOW[miejsce.kraina][q.nr] : OSADY[q.co].nazwa, "#d8f8e8", 12]], 2);
    if (zrobione) podpis(p, "✔", X(q.x) + 9, Z(q.z) + 9, "#8fe08a", opisy ? 13 : 10);
  }
  if (!naMapie("znajdzki")) return;
  const punkt = (q, kolor, r) => { p.fillStyle = "#17131f"; p.beginPath(); p.arc(X(q.x), Z(q.z), r + 1.4, 0, 7); p.fill(); p.fillStyle = kolor; p.beginPath(); p.arc(X(q.x), Z(q.z), r, 0, 7); p.fill(); };
  for (const q of o.znajdzki) if (!q.mam && odsloniete(q)) punkt(q, ZNAJDZKI[miejsce.kraina].kolor, opisy ? 3.6 : 3);
  for (const q of o.czesci) if (!q.mam && odsloniete(q)) punkt(q, "#d8d0d8", opisy ? 4.4 : 3.6);
  for (const q of sekretyKrainy()) if (!q.znaleziony && wZasieguWiezy(q)) podpis(p, "?", X(q.x), Z(q.z) + 6, "#ffd24a", opisy ? 17 : 14, 800);
  const s = o.slady.find((q) => q.nr === etapTropu()); if (s && (s.nr || odsloniete(s) || odleglosc(s, bohater) < 40)) podpis(p, "🐾", X(s.x), Z(s.z) + 6, "#ffffff", opisy ? 18 : 14);
}
// Część okna mapy: postęp krainy i nagrody.
function panelOdkryc() {
  if (miejsce.rodzaj !== "kraina" || !miejsce.odkrycia) return [];
  const n = procentOdkrycia(), dalej = [25, 50, 75, 100].find((p) => !znalezione("p" + p));
  return [...rysujSpisRuin(), el("h3", `🧭 Odkrycie krainy: ${n}%`), el("p", dalej ? `Nagroda za ${dalej}%: ${PROGI_ODKRYCIA[dalej]}.` : "Ta kraina nie ma już przed tobą tajemnic.", "nagroda"), el("ul", "", "cele", spisOdkryc().map(([nazwa, mam, jest]) => el("li", `${mam >= jest ? "✔ " : ""}${nazwa}: ${mam} z ${jest}`))),
    el("p", "Wejdź na wieżę 🗼, a na mapie pojawią się znajdźki, sekrety i inne miejsca z okolicy.", "ciche")];
}
const guzikiObozow = (wolno) => (miejsce.odkrycia ? polany("obozWroga").filter((p) => znalezione("o" + p.nr)).map((p) => guzik(`⛺ ${NAZWY_OBOZOW[miejsce.kraina][p.nr]}`, () => podrozujDoObozu(p), !wolno)) : []);
// Wiersze na liście zadań podczas próby i tropienia.
function wierszeOdkryc() {
  const o = miejsce?.rodzaj === "kraina" && miejsce.odkrycia; if (!o) return [];
  const x = o.proba, t = etapTropu();
  return [...(x ? [el("strong", `⛩️ ${OSADY[x.co].nazwa}`), el("span", x.co === "probaZrecznosci" ? `Światła: ${x.swiatla.length}, czas: ${Math.max(0, Math.ceil(x.czas - x.t))} s` : PROBY[x.co].opis)] : []), ...(t > 0 ? [el("strong", "🐾 Trop bestii"), el("span", t < o.slady.length ? `Ślad ${t} z ${o.slady.length}, następny jest na mapie` : "Idź do legowiska")] : [])];
}
