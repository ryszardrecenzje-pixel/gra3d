// Warsztat poza kuciem: półprodukty, runy, podnoszenie jakości, eliksiry, bomby i części szkieletu.

const POLPRODUKTY = { // [koszt, poziom rzemiosła, wprawa]
  stal: [{ ruda: 3 }, 1, 1], garbowana: [{ skora: 3 }, 1, 1], klejnot: [{ krysztal: 3 }, 2, 1], esencja: [{ klejnot: 1, ziele: 3 }, 3, 2], serce: [{ esencja: 5, klejnot: 3 }, 10, 6], pyl: [{ esencja: 6, luska: 2 }, 18, 8],
};
const KOSZT_MIKSTURY = { ziele: 3 };

// Runa statystyki rośnie z rangą przedmiotu, runa efektu daje stałą premię.
const RUNY = {
  ...Object.fromEntries(Object.entries({ sila: ["siły", "luska"], zrecznosc: ["zręczności", "jedwab"], celnosc: ["celności", "jedwab"], obrona: ["obrony", "kosc"], wytrzymalosc: ["wytrzymałości", "kosc"], kondycja: ["kondycji", "zar"], charyzma: ["charyzmy", "perla"], inteligencja: ["magii", "perla"] })
    .map(([id, [nazwa, surowiec]]) => [id, { nazwa: "Runa " + nazwa, statystyka: id, surowiec, poziom: 5 }])),
  ...Object.fromEntries(Object.entries({ wampiryzm: "kosc", krytyk: "luska", unik: "jedwab", pancerz: "perla", zycieProc: "perla", obrazenia: "zar", kolce: "zar", zatrucie: "jedwab", zastraszenie: "kosc", zdobycz: "luska" })
    .map(([id, surowiec]) => ["e-" + id, { nazwa: "Runa " + EFEKTY[id].nazwa.toLowerCase(), efekt: id, surowiec, poziom: 9 }])),
};
const wartoscRuny = (r, stopien) => (1 + zWarsztatu("mocRun")) * (r.statystyka ? Math.round(2 + (stopien - 1) * 0.5) : EFEKTY[r.efekt].wartosc * 0.75);
const opisRuny = (id, stopien) => (RUNY[id].statystyka ? opisPremii({ [RUNY[id].statystyka]: Math.round(wartoscRuny(RUNY[id], stopien)) }) : opisRodzajow({ [RUNY[id].efekt]: wartoscRuny(RUNY[id]) }));
const gniazdaRzeczy = (p) => JAKOSCI[p.jakosc].gniazda + (p.gniazdo || 0);
const wolneGniazda = (p) => gniazdaRzeczy(p) - (p.runy?.length || 0);
const kosztRuny = (id) => ({ klejnot: 2, esencja: RUNY[id].efekt ? 3 : 1, [RUNY[id].surowiec]: 2 });
const ikonaRuny = (id) => ikona("runa-" + id, (o) => {
  const kolor = { kosc: "#efe6cf", jedwab: "#b9a5e8", perla: "#8fd9e8", zar: "#ff8a3c", luska: "#e0483c" }[RUNY[id].surowiec], n = Object.keys(RUNY).indexOf(id);
  wielokat(o, [[6, 4], [18, 3], [21, 12], [17, 21], [7, 21], [3, 12]], "#6d6880");
  kreska(o, 12, 6, 12, 18, 0.8, kolor); // znak zależy od numeru runy
  kreska(o, 12, 7 + n % 3 * 3, 7 + n % 2 * 10, 10 + n % 4 * 2, 0.8, kolor);
  kreska(o, 12, 16 - n % 4 * 2, 17 - (n >> 1) % 2 * 10, 13 + n % 3, 0.8, kolor);
});

// Płaci, dodaje wprawę i wykonuje przepis tyle razy, na ile pozwalają materiały.
function zrob(koszt, poziom, wprawa, skutek, razy = 1) {
  let ile = 0;
  while (ile < razy && poziomRzemiosla() >= poziom && maMaterialy(koszt)) { zaplac(koszt); skutek(); zdobadzWprawe(wprawa); ile++; }
  if (ile) { zagrajDzwiek("mocny"); przeliczPostac(); zapiszGre(); }
  return ile;
}

// ---------- Ulepszanie przedmiotu ----------

const nastepnaJakosc = (p) => KOLEJNOSC_JAKOSCI[KOLEJNOSC_JAKOSCI.indexOf(p.jakosc) + 1];
const kosztPrzekucia = (p) => taniej({ esencja: Math.max(1, KOLEJNOSC_JAKOSCI.indexOf(p.jakosc)), zloto: 30 + p.stopien * 12 });
// Zostają ranga, zestaw, runy i dotychczasowe premie. Dochodzi to, co daje nowa jakość.
function podniesJakosc(p) {
  const nowa = nastepnaJakosc(p), stare = JAKOSCI[p.jakosc], nowe = JAKOSCI[nowa];
  for (const id of Object.keys(wzor(p).premie)) if (p.premie[id] > 0) p.premie[id] = Math.max(p.premie[id] + 1, Math.round(p.premie[id] * nowe.mnoznik / stare.mnoznik));
  dodajLosowe(p, nowe.dodatki - stare.dodatki, nowe.efekty - stare.efekty);
  p.jakosc = nowa;
  dajMoc(p);
}
function przekuj(p) {
  const { premie, efekty, moc } = stworzPrzedmiot(p.typ, p.stopien, p.jakosc);
  Object.assign(p, { premie, efekty, ...(moc ? { moc } : {}) });
  if (p.dodatkowe) dodajLosowe(p, p.dodatkowe.dodatki, p.dodatkowe.efekty);
  dodajKunszt(p, p.kunszt); // własnoręcznie wykuty przedmiot zachowuje kunszt
}
function wyjmijRuny(p) {
  for (const id of p.runy || []) postac.runy[id] = (postac.runy[id] || 0) + 1;
  delete p.runy;
}

// ---------- Szkielet nekromanty ----------

const CZESCI_SZKIELETU = {
  kosciec: { ikona: "🦴", nazwa: "Mocny kościec", premie: { slugaZycie: 0.06 }, koszt: { kosc: 2, garbowana: 1 } },
  ostrze: { ikona: "🗡️", nazwa: "Lepsze ostrze", premie: { slugaAtak: 0.05 }, koszt: { stal: 2, kosc: 1 } },
  zbroja: { ikona: "🛡️", nazwa: "Rycerska zbroja", premie: { slugaPancerz: 0.03 }, koszt: { stal: 2, garbowana: 1 } },
};
const kosztCzesci = (id) => { const n = postac.szkielet[id] || 0; return Object.fromEntries([...Object.entries(CZESCI_SZKIELETU[id].koszt).map(([m, ile]) => [m, ile * (n + 1)]), ...(n > 1 ? [["esencja", n - 1]] : [])]); };
ZRODLA_PREMII.push((dodaj) => { for (const [id, ile] of Object.entries(postac.szkielet)) dodaj(CZESCI_SZKIELETU[id].premie, ile); });

// ---------- Eliksiry i bomby ----------

const CZAS_ELIKSIRU = 600, MAKS_ELIKSIROW = 2, MAKS_BOMB = 5; // sekundy, działające naraz, sztuk każdej bomby
const ELIKSIRY = {
  sily: { nazwa: "Eliksir siły", kolor: "#e0483c", poziom: 2, premie: { obrazenia: 0.1 }, koszt: { ziele: 4, skora: 2 } },
  kamienia: { nazwa: "Eliksir kamiennej skóry", kolor: "#9a95a8", poziom: 2, premie: { pancerz: 0.06 }, koszt: { ziele: 4, ruda: 2 } },
  wigoru: { nazwa: "Eliksir wigoru", kolor: "#f0d048", poziom: 3, premie: { energia: 25 }, koszt: { ziele: 5, krysztal: 1 } },
  sokola: { nazwa: "Eliksir sokoła", kolor: "#4f9ae0", poziom: 4, premie: { krytyk: 0.07, celnosc: 0.04 }, koszt: { ziele: 5, klejnot: 1 } },
  wiatru: { nazwa: "Eliksir wiatru", kolor: "#8fe0c8", poziom: 5, premie: { unik: 0.06 }, koszt: { ziele: 5, jedwab: 1 } },
  krwi: { nazwa: "Eliksir krwi", kolor: "#8a1f3c", poziom: 7, premie: { wampiryzm: 0.05 }, koszt: { ziele: 6, kosc: 2 } },
  fortuny: { nazwa: "Eliksir fortuny", kolor: "#ffce52", poziom: 9, premie: { zdobycz: 0.35 }, koszt: { ziele: 6, perla: 2 } },
};
const BOMBY = {
  ogniowa: { nazwa: "Bomba ogniowa", ikona: "💣", poziom: 3, opis: "Rani ogniem wszystkich w pobliżu celu", koszt: { ziele: 2, ruda: 3 }, cios: { efekt: "wybuch", mnoznik: 2.6 } },
  lodowa: { nazwa: "Lodowy granat", ikona: "🧊", poziom: 5, opis: "Lekko rani i zamraża na 1,5 s", koszt: { ziele: 2, krysztal: 3 }, cios: { efekt: "lod", mnoznik: 1, ogluszenie: 1 } },
  kwasowa: { nazwa: "Fiolka kwasu", ikona: "🧫", poziom: 6, opis: "Mocno zatruwa", koszt: { ziele: 5, jedwab: 1 }, cios: { efekt: "trucizna", mnoznik: 1.2, trucizna: 2.4 } },
  swietlna: { nazwa: "Słoneczna flara", ikona: "🌟", poziom: 8, opis: "Rani światłem i leczy 15% życia", koszt: { ziele: 4, klejnot: 1 }, cios: { efekt: "swiatlo", mnoznik: 3, leczenie: 0.15 } },
};
// postac.wypite: [{ id, zostalo }], także posiłek z karczmy.
const premieWypitego = (id) => (POSILKI[id] || ELIKSIRY[id]).premie;
ZRODLA_PREMII.push((dodaj) => postac.wypite.forEach(({ id }) => dodaj(premieWypitego(id), jestPosilkiem(id) ? 1 : 1 + zWarsztatu("mocEliksiru"))));
const maksEliksirow = () => MAKS_ELIKSIROW + zWarsztatu("trzeciEliksir"), czasEliksiru = () => Math.round(CZAS_ELIKSIRU * (1 + zWarsztatu("czasEliksiru")));
function wypijEliksir(id) {
  const dziala = postac.wypite.filter((w) => w.id !== id && !jestPosilkiem(w.id));
  if (!postac.eliksiry[id] || dziala.length >= maksEliksirow()) return false;
  postac.eliksiry[id]--;
  zacznijDzialac(id);
  zagrajDzwiek("leczenie");
  return true;
}
function zacznijDzialac(id) { postac.wypite = [...postac.wypite.filter((w) => w.id !== id), { id, zostalo: czasEliksiru() }]; przeliczPostac(); }
function ruszWypite(dt) {
  if (!postac.wypite.length) return;
  for (const w of postac.wypite) w.zostalo -= dt;
  if (postac.wypite.some((w) => w.zostalo <= 0)) { postac.wypite = postac.wypite.filter((w) => w.zostalo > 0); przeliczPostac(); dziennik("Eliksir przestaje działać."); }
}

const wybranaBomba = () => (postac.bomby[postac.bomba] > 0 ? postac.bomba : Object.keys(BOMBY).find((id) => postac.bomby[id] > 0));
function rzucBombe() {
  const id = wybranaBomba(), o = bohater.odnowienia;
  if (!id || bohater.martwy || o.bomba > 0) return false;
  const w = celAtaku(14);
  if (!w) { napisNad(bohater, "Brak celu w zasięgu", "#c8c4d8", 14); return false; }
  const cios = { uderzenia: 1, rozprysk: 1, energia: 0, id: "bomba", ...BOMBY[id].cios };
  postac.bomby[id]--; o.bomba = 8;
  bohater.kat = katDo(bohater, w);
  wystrzel({ cel: w, ile: silaAtaku() * cios.mnoznik, styl: cios.efekt, kolor: KOLORY_EFEKTOW[cios.efekt][0], cios, r: 0.26, wybuch: 4 });
  if (cios.leczenie) ulecz(maksZycie() * cios.leczenie);
  zagrajDzwiek("mocny");
  return true;
}

// ---------- Okna ----------

const brakPoziomu = (poziom) => (poziomRzemiosla() < poziom ? el("small", `Wymaga ${poziom}. poziomu rzemiosła`, "brak") : null);
function kafelPrzepisu(tytul, opis, koszt, poziom, przyciski, mam = false) {
  return el("div", "", "kafel" + (mam ? " mam" : ""), [typeof tytul === "string" ? el("strong", tytul) : tytul, ...[opis].flat().map((t) => el("small", t)), koszt ? el("div", "", "koszt drobny", opisKosztu(koszt)) : null, brakPoziomu(poziom), el("div", "", "rzad", przyciski)]);
}
const przyciskWytworu = (tekst, koszt, poziom, wprawa, skutek, po, razy = 1, pelno = false) => guzik(tekst, () => { zrob(koszt, poziom, wprawa, skutek, razy); po(); }, pelno || poziomRzemiosla() < poziom || !maMaterialy(koszt));

const kaflePolproduktow = () => [el("div", "", "kafle", Object.entries(POLPRODUKTY).map(([id, [koszt, poziom, wprawa]]) => kafelPrzepisu(`${MATERIALY[id].ikona} ${MATERIALY[id].nazwa}`, `Masz: ${ileMaterialu(id)}`, koszt, poziom,
  [1, 5, 25].map((n) => przyciskWytworu(n > 1 ? "×" + n : "Zrób", koszt, poziom, wprawa, () => dodajMaterial(id, szansaWarsztatu("drugiPolprodukt") || ["esencja", "serce", "pyl"].includes(id) && szansaWarsztatu("drugaEsencja") ? 2 : 1), () => rozmowaKowal(), n)))))];
const kafleRun = () => [el("p", "Runy wkłada się w gniazda rzadkiego i lepszego sprzętu (dział Ulepszanie). Zawsze można je wyjąć.", "ciche"), el("div", "", "kafle", Object.keys(RUNY).map((id) => {
  const koszt = kosztRuny(id), n = postac.runy[id] || 0;
  return kafelPrzepisu(el("strong", "", "z-ikona", [ikonaRuny(id), RUNY[id].nazwa]), [opisRuny(id, rangaPoziomu(postac.poziom)), `Masz: ${n}`], koszt, RUNY[id].poziom, [przyciskWytworu("Wykuj", koszt, RUNY[id].poziom, 8, () => { postac.runy[id] = n + (szansaWarsztatu("drugaRuna") ? 2 : 1); if (szansaWarsztatu("darmowaRuna")) for (const [m, ile] of Object.entries(koszt)) dodajMaterial(m, ile); }, () => rozmowaKowal())], n > 0);
}))];
function opisStopniaSlugi() {
  const n = stopienSlugi(), dalej = STOPNIE_SLUGI[n + 1];
  return el("p", `Wygląd: ${STOPNIE_SLUGI[n].nazwa} (stopień ${n + 1} z ${STOPNIE_SLUGI.length}). ${dalej ? `Do stopnia „${dalej.nazwa}”: ${Math.floor((silaSlugi() - STOPNIE_SLUGI[n].od) / (dalej.od - STOPNIE_SLUGI[n].od) * 100)}%. Liczą się ulepszenia stąd, umiejętności i specjalizacja.` : "To najwyższy stopień."} Tarcza zatrzymuje ${Math.round(SLUGA.blok * 100)}% ciosów.`);
}
const kafleSzkieletu = () => [opisStopniaSlugi(), el("p", "Trwałe wzmocnienia szkieletu, bez limitu.", "ciche"), el("div", "", "kafle", Object.entries(CZESCI_SZKIELETU).map(([id, x]) => {
  const n = postac.szkielet[id] || 0, koszt = kosztCzesci(id), poziom = 1 + n * 2;
  return kafelPrzepisu(`${x.ikona} ${x.nazwa}, poziom ${n}`, `Każdy poziom: ${opisRodzajow(x.premie)}`, koszt, poziom, [przyciskWytworu("Ulepsz", koszt, poziom, 3 + n * 2, () => { postac.szkielet[id] = n + 1; }, () => rozmowaKowal())], n > 0);
}))];
// Dodatkowe ulepszenia wybranego przedmiotu u kowala.
function ulepszeniaPrzedmiotu(p) {
  const nowa = nastepnaJakosc(p), po = () => { przeliczPostac(); odswiezModel(); sprawdzOsiagniecia(); zapiszGre(); rozmowaKowal(); }, lista = [];
  if (nowa && jakoscTu(nowa)) {
    const koszt = kosztWyrobu(wzor(p).miejsce, nowa), poziom = JAKOSCI_WYROBU[nowa];
    lista.push(kafelPrzepisu(`Podnieś jakość: ${JAKOSCI[nowa].nazwa.toLowerCase()}`, "Zostają premie, runy i ulepszenie", koszt, poziom, [przyciskWytworu("Podnieś", koszt, poziom, 6, () => podniesJakosc(p), po)]));
  } else if (nowa) lista.push(opisWymogowKucia());
  if (JAKOSCI[p.jakosc].dodatki) lista.push(kafelPrzepisu("Przekuj premie", "Losuje od nowa dodatkowe premie i efekty", kosztPrzekucia(p), 3, [przyciskWytworu("Przekuj", kosztPrzekucia(p), 3, 2, () => przekuj(p), po)]));
  if (gniazdaRzeczy(p) && (miejsceKucia !== "pole" || zWarsztatu("polowe") >= 3)) {
    const wybor = el("select"), moje = Object.keys(RUNY).filter((id) => postac.runy[id] > 0);
    wybor.append(...moje.map((id) => new Option(`${RUNY[id].nazwa} ×${postac.runy[id]}`, id))); wybor.setAttribute("aria-label", "Runa");
    lista.push(el("div", "", "kafel", [el("strong", `Gniazda na runy: wolne ${wolneGniazda(p)} z ${gniazdaRzeczy(p)}`), ...(p.runy || []).map((id) => el("small", `◆ ${RUNY[id].nazwa}: ${opisRuny(id, p.stopien)}`)),
      moje.length ? wybor : el("small", "Nie masz run. Wykujesz je w dziale Runy."), el("div", "", "rzad", [guzik("Włóż", () => { postac.runy[wybor.value]--; p.runy = [...(p.runy || []), wybor.value]; zagrajDzwiek("tarcza"); po(); }, !moje.length || wolneGniazda(p) < 1), p.runy?.length ? guzik("Wyjmij wszystkie", () => { wyjmijRuny(p); po(); }) : null])]));
  }
  return lista.length ? el("div", "", "kafle", lista) : null;
}

function rozmowaZielarka() {
  const kafle = [kafelPrzepisu("❤️ Mikstura życia", `Masz: ${postac.mikstury}`, KOSZT_MIKSTURY, 1, [1, 5].map((n) => przyciskWytworu(n > 1 ? "×" + n : "Uwarz", KOSZT_MIKSTURY, 1, 2, () => { postac.mikstury++; }, rozmowaZielarka, n)))];
  for (const [id, e] of Object.entries(ELIKSIRY)) { const n = postac.eliksiry[id] || 0; kafle.push(kafelPrzepisu(`🧪 ${e.nazwa}`, [`${opisRodzajow(Object.fromEntries(Object.entries(e.premie).map(([p, x]) => [p, p === "energia" ? Math.round(x * (1 + zWarsztatu("mocEliksiru"))) : x * (1 + zWarsztatu("mocEliksiru"))])))} na ${Math.round(czasEliksiru() / 60)} min`, `Masz: ${n}`], e.koszt, e.poziom, [przyciskWytworu("Uwarz", e.koszt, e.poziom, 4, () => { postac.eliksiry[id] = n + (szansaWarsztatu("drugiEliksir") ? 2 : 1); }, rozmowaZielarka)], n > 0)); }
  const bomby = Object.entries(BOMBY).map(([id, x]) => { const n = postac.bomby[id] || 0; return kafelPrzepisu(`${x.ikona} ${x.nazwa}`, [x.opis, `Masz: ${n} / ${MAKS_BOMB}`], x.koszt, x.poziom, [przyciskWytworu("Zrób", x.koszt, x.poziom, 3, () => { postac.bomby[id] = Math.min(MAKS_BOMB, n + (szansaWarsztatu("drugiEliksir") ? 2 : 1)); }, rozmowaZielarka, 1, n >= MAKS_BOMB)], n > 0); });
  pokazRozmowe("Zielarka Mira", [`„Przynieś zioła, a ja znajdę na nie garnek.” Poziom rzemiosła: ${poziomRzemiosla()}.`, el("h3", "Mikstury i eliksiry"), el("p", `Eliksir wypijesz w oknie Ekwipunek. Naraz działają najwyżej ${maksEliksirow()}.`, "ciche"), el("div", "", "kafle", kafle), el("h3", "Bomby (klawisz F)"), el("div", "", "kafle", bomby)],
    [["Opatrz mnie za darmo", () => { ulecz(maksZycie()); bohater.energia = maksEnergia(); zagrajDzwiek("leczenie"); }]]);
}
// Eliksiry, bomby i runy w oknie Ekwipunek.
function rysujTorbe() {
  const eliksiry = Object.entries(postac.eliksiry).filter(([, n]) => n > 0), bomby = Object.entries(postac.bomby).filter(([, n]) => n > 0), runy = Object.entries(postac.runy).filter(([, n]) => n > 0);
  return [el("h3", "Eliksiry i bomby"), postac.wypite.length ? el("p", "Działa: " + postac.wypite.map((w) => `${(POSILKI[w.id] || ELIKSIRY[w.id]).nazwa.toLowerCase()} (${Math.ceil(w.zostalo / 60)} min)`).join(", "), "nagroda") : null,
    eliksiry.length || bomby.length ? el("div", "", "wybor", [...eliksiry.map(([id, n]) => guzik(`🧪 Wypij: ${ELIKSIRY[id].nazwa} ×${n}`, () => { if (!wypijEliksir(id)) dziennik(`Więcej eliksirów naraz nie zadziała (najwyżej ${maksEliksirow()}).`, "#ff9a8a"); poZmianie(); })),
      ...bomby.map(([id, n]) => { const b2 = guzik(`${BOMBY[id].ikona} ${BOMBY[id].nazwa} ×${n}`, () => { postac.bomba = id; poZmianie(); }); b2.setAttribute("aria-pressed", wybranaBomba() === id); return b2; })]) : el("p", "Uwarzysz je u zielarki Miry.", "ciche"),
    runy.length ? el("p", "Runy: " + runy.map(([id, n]) => `${RUNY[id].nazwa} ×${n}`).join(", ")) : null];
}
