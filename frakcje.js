// Trzy zwaśnione strony. Do jednej można dołączyć, a pozostałe zamykają się aż do Nowej gry plus.
// postac.frakcja: null albo { id, punkty, pieczecie, nr, ile, sceny }. nr: które to zadanie z kolei, ile: postęp, sceny: które rozdziały już były.

const FRAKCJA = { odPoziomu: 10, progi: [0, 60, 160, 320, 560, 900], zaZadanie: 25, zaPatrol: 8, patrol: [110, 190], cenaRzadki: 3, cenaEpicki: 6, cenaLegendy: 15 }; // patrol: co ile sekund w dziczy
const FRAKCJE = {
  swit: { ikona: "☀️", nazwa: "Straż Świtu", kto: "Kapitan Roch", kolor: "#e8b84a", stopnie: ["Ochotnik", "Strażnik", "Chorąży", "Rycerz Świtu", "Prawa ręka Rocha", "Obrońca Świtu"], premia: { zycieProc: 0.018, pancerz: 0.006 }, opis: "życie +1,8% i pancerz +0,6%", reputacja: 8,
    haslo: "Każdy Odłamek trzeba rozbić.", wrogowie: ["cichaStopa", "korzennik"], zadania: ["patrol", "odlamek", "boss", "zlecenie"] },
  zmierzch: { ikona: "🌒", nazwa: "Bractwo Zmierzchu", kto: "Cicha Lila", kolor: "#8a6ad8", stopnie: ["Szept", "Cień", "Złodziej głosów", "Mistrz zasłony", "Lewa ręka Lili", "Pan Zmierzchu"], premia: { obrazenia: 0.014, krytyk: 0.006 }, opis: "obrażenia +1,4% i szansa na krytyk +0,6%", reputacja: -8,
    haslo: "Głos to wiedza, a wiedza ma cenę.", wrogowie: ["swietlisty", "korzennik"], zadania: ["patrol", "elita", "loch", "ryba"] },
  korzenie: { ikona: "🌿", nazwa: "Krąg Korzeni", kto: "Matka Jarzębina", kolor: "#6aa84a", stopnie: ["Nasiono", "Kiełek", "Gałąź", "Opiekun lasu", "Głos Jarzębiny", "Serce Kręgu"], premia: { wampiryzm: 0.004, energia: 5 }, opis: "leczenie z obrażeń +0,4% i energia +5", reputacja: 4,
    haslo: "Głosy trzeba oddać ziemi.", wrogowie: ["swietlisty", "cichaStopa"], zadania: ["patrol", "zbior", "odlamek", "loch"] },
};
// Zadania rosną ze stopniem. patrol to starcie z ludźmi innej strony, pozostałe to rodzaje z sezonowo().
const ZADANIA_FRAKCJI = {
  patrol: { opis: "Pokonaj ludzi innych stron", ile: 6 }, odlamek: { opis: "Rozbij Odłamki Głosu", ile: 2 }, boss: { opis: "Pokonaj bossów", ile: 1 }, zlecenie: { opis: "Oddaj zlecenia Tropicielki", ile: 1 },
  elita: { opis: "Pokonaj hersztów", ile: 2 }, loch: { opis: "Ukończ lochy", ile: 1 }, ryba: { opis: "Złów ryby", ile: 3 }, zbior: { opis: "Zbierz zioła, rudy lub plony", ile: 10 },
};
Object.assign(PRZECIWNICY, {
  swietlisty: { slabosc: ["mrok", "trucizna"], odpornosc: ["swiatlo"], nazwa: "Strażnik Świtu", zycie: 38, atak: [6, 9], doswiadczenie: 20, lupy: { ruda: [2, 3] } },
  cichaStopa: { slabosc: ["swiatlo", "ogien"], odpornosc: ["mrok"], nazwa: "Cień Bractwa", zycie: 36, atak: [6, 10], doswiadczenie: 20, lupy: { krysztal: [1, 2] } },
  korzennik: { slabosc: ["ogien", "ostrze"], odpornosc: ["trucizna"], zDystansu: true, nazwa: "Druid Kręgu", zycie: 36, atak: [6, 9], doswiadczenie: 20, lupy: { ziele: [2, 3], skora: [1, 2] } },
});
const STRONA_WROGA = { swietlisty: "swit", cichaStopa: "zmierzch", korzennik: "korzenie" };
Object.assign(ROLA_WROGA, { swietlisty: "tarczownik", korzennik: "szaman" });
Object.assign(WYGLADY, {
  swietlisty: ["czlowiek", { szer: 5.8, wlosy: "#c98a3c", tunika: "#e8dcc0", obszycie: ZLOTO, plaszcz: "#d8a032", zbroja: "pancerz", glowa: "helm", metal: "#e8e0d0", naramienniki: ZLOTO, bron: "miecz", druga: "pawez" }],
  cichaStopa: ["czlowiek", { szer: 4.4, wlosy: "#221c2b", tunika: "#2f2650", plaszcz: "#1f1838", chusta: "#6a4ab8", glowa: "kaptur", czapka: "#2a2148", bron: "sztylety", druga: "sztylety", metal: "#b8a8e8" }],
  korzennik: ["czlowiek", { szer: 4.8, szata: true, wlosy: "#7a4a24", broda: "#7a4a24", dlugaBroda: true, tunika: "#4a6a34", obszycie: "#a8d06a", plaszcz: "#33502a", bron: "kostur", magia: "#a8f05a" }],
});
for (const id of Object.keys(STRONA_WROGA)) SPIS_WROGOW.set(id, [id, null, false, false, "Zwaśnione strony"]);
const WODZOWIE = {
  swit: ["czlowiek", { szer: 6.2, wzrost: 2, wlosy: "#e8e2d8", broda: "#e8e2d8", tunika: "#f0e8d4", obszycie: ZLOTO, plaszcz: "#d8a032", zbroja: "uswiecona", metal: "#f4ead0", naramienniki: ZLOTO, bron: "miecz", druga: "pawez", magia: "#ffe08a" }],
  zmierzch: ["czlowiek", { kobieta: true, szer: 4.6, wlosy: "#17121f", tunika: "#3a2a68", obszycie: "#b8a0ff", plaszcz: "#1c1534", glowa: "kaptur", czapka: "#241a44", bron: "sztylety", druga: "orb", magia: "#b8a0ff", metal: "#c8b8f0" }],
  korzenie: ["czlowiek", { kobieta: true, szer: 5, szata: true, wlosy: "#c8502a", warkocz: true, tunika: "#5a7a3a", obszycie: "#e05a3a", plaszcz: "#3a5a2a", glowa: "diadem", bron: "kostur", magia: "#c8f07a", druga: "fiolki" }],
};
for (const id of Object.keys(FRAKCJE)) OSOBY_SCEN[FRAKCJE[id].kto] = WODZOWIE[id];
Object.assign(ZESTAWY, {
  swit: { nazwa: "Zestaw Straży Świtu", progi: { 2: { opis: "życie +10%", premie: { zycieProc: 0.1 } }, 4: { opis: "pancerz +7%", premie: { pancerz: 0.07 } }, 6: { opis: "oddawane obrażenia +50%, obrażenia +10%", premie: { kolce: 0.5, obrazenia: 0.1 } } } },
  zmierzch: { nazwa: "Zestaw Zmierzchu", progi: { 2: { opis: "krytyk +7%", premie: { krytyk: 0.07 } }, 4: { opis: "unik +6%", premie: { unik: 0.06 } }, 6: { opis: "krytyki o 100% mocniejsze", premie: { mnoznikKrytyka: 1 } } } },
  korzenie: { nazwa: "Zestaw Korzeni", progi: { 2: { opis: "energia +20", premie: { energia: 20 } }, 4: { opis: "wampiryzm +5%", premie: { wampiryzm: 0.05 } }, 6: { opis: "życie +15%, obrażenia +12%", premie: { zycieProc: 0.15, obrazenia: 0.12 } } } },
});
// Stroje: barwnik za 1. stopień, peleryna za 3., skórka broni za 5.
Object.assign(STROJE, {
  "frakcja-swit-1": { dzial: "barwa", nazwa: "Biel Świtu", kolor: "#f0e4c4", frakcja: "swit" }, "frakcja-swit-3": { dzial: "plaszcz", nazwa: "Straży Świtu", kolor: "#e0a030", frakcja: "swit" }, "frakcja-swit-5": { dzial: "bron", nazwa: "Pierwszy promień", kolor: "#ffe28a", frakcja: "swit" },
  "frakcja-zmierzch-1": { dzial: "barwa", nazwa: "Fiolet Bractwa", kolor: "#4a3488", frakcja: "zmierzch" }, "frakcja-zmierzch-3": { dzial: "plaszcz", nazwa: "Bractwa Zmierzchu", kolor: "#2a1f58", frakcja: "zmierzch" }, "frakcja-zmierzch-5": { dzial: "bron", nazwa: "Skradziony szept", kolor: "#a88aff", frakcja: "zmierzch" },
  "frakcja-korzenie-1": { dzial: "barwa", nazwa: "Mech Kręgu", kolor: "#5f8038", frakcja: "korzenie" }, "frakcja-korzenie-3": { dzial: "plaszcz", nazwa: "Kręgu Korzeni", kolor: "#4a7a34", frakcja: "korzenie" }, "frakcja-korzenie-5": { dzial: "bron", nazwa: "Żywy sok", kolor: "#b8f06a", frakcja: "korzenie" },
});
OSIAGNIECIA.frakcja = { ikona: "🚩", nazwa: "Na dobre i na złe", opis: "Zdobądź najwyższy stopień w jednej z trzech stron", warunek: (p) => stopienFrakcji(p) >= 5 };

const mojaFrakcja = () => FRAKCJE[postac.frakcja?.id];
const stopienFrakcji = (p = postac) => (p.frakcja ? FRAKCJA.progi.filter((x) => p.frakcja.punkty >= x).length - 1 : -1);
const rodzajZadaniaFrakcji = () => { const l = mojaFrakcja().zadania; return l[postac.frakcja.nr % l.length]; };
const celFrakcji = () => { const z = ZADANIA_FRAKCJI[rodzajZadaniaFrakcji()]; return Math.ceil(z.ile * (1 + stopienFrakcji() * 0.3)); };
const zadanieFrakcjiGotowe = () => Boolean(postac.frakcja) && postac.frakcja.ile >= celFrakcji();
ZRODLA_PREMII.push((dodaj) => {
  if (postac.frakcja) dodaj(mojaFrakcja().premia, stopienFrakcji());
  dodaj({ rozejm: { zdobycz: 0.08 }, zwyciestwo: { obrazenia: 0.05 } }[postac.decyzje.wojnaStron] || {});
});

function punktyFrakcji(ile) {
  const f = postac.frakcja, przed = stopienFrakcji(), x = mojaFrakcja();
  f.punkty += ile;
  const teraz = stopienFrakcji();
  if (teraz === przed) return;
  oglos(`${x.ikona} ${odmien(x.stopnie[teraz])}`, `Nowy stopień: ${x.nazwa}.`); zagrajDzwiek("awans");
  for (const n of [1, 3, 5]) if (teraz >= n && przed < n) dajStroj(`frakcja-${f.id}-${n}`);
  przeliczPostac(); odswiezModel(); sprawdzOsiagniecia();
}
// Woła to sezonowo(), więc postęp liczy się wszędzie tam, gdzie zadania sezonu.
function frakcyjnie(rodzaj, ile = 1) {
  const f = postac.frakcja;
  if (!f || rodzaj !== rodzajZadaniaFrakcji() || zadanieFrakcjiGotowe()) return;
  f.ile = Math.min(celFrakcji(), f.ile + ile);
  if (zadanieFrakcjiGotowe()) dziennik(`${mojaFrakcja().ikona} Zadanie wykonane. Wróć: ${mojaFrakcja().kto}.`, mojaFrakcja().kolor);
  odswiezZadania();
}

// ---------- Patrole w dziczy ----------

let patrolOd = 60;
function pilnujPatroli() {
  if (!postac.frakcja || odlozonaPostac || miejsce.rodzaj !== "kraina" || wBezpiecznym() || bohater.wWalce || bohater.martwy || podopieczny || lowienie || Math.hypot(bohater.x, bohater.z) < SWIAT.miasto + 16 || (patrolOd -= 1) > 0) return;
  patrolOd = losuj(...FRAKCJA.patrol);
  if (wrogowie.some((w) => w.frakcja && !w.martwy)) return;
  // Gdzie jest akurat najwięcej miejsca: patrol nadchodzi z przodu, z daleka, i widać go wcześniej.
  const s = miejsce.strefy.reduce((a, x) => (odleglosc(x, bohater) < odleglosc(a, bohater) ? x : a)), kto = losowy(mojaFrakcja().wrogowie), poziom = ogranicz(postac.poziom, 1, s.poziom + 3), od = bohater.kat + (Math.random() - 0.5) * 1.6;
  let ile = 0;
  for (let i = 0; i < 3; i++) {
    const a = od + (i - 1) * 0.16, x = bohater.x + Math.sin(a) * 21, z = bohater.z + Math.cos(a) * 21;
    if (Math.hypot(x, z) > SWIAT.granica - 4 || Math.hypot(x, z) < SWIAT.miasto + 6 || !wolneMiejsce(x, z, 1)) continue;
    const w = dodajWroga(kto, x, z, poziom, { rodzaj: i === 1 && stopienFrakcji() >= 2 ? "elita" : undefined });
    Object.assign(w, { frakcja: STRONA_WROGA[kto], domX: bohater.x, domZ: bohater.z, poSmierci: () => { punktyFrakcji(w.rodzaj === "elita" ? FRAKCJA.zaPatrol * 2 : FRAKCJA.zaPatrol / 4); frakcyjnie("patrol"); } });
    rozzlosc(w, bohater); ile++;
  }
  if (!ile) { patrolOd = 15; return; }
  const x = FRAKCJE[STRONA_WROGA[kto]];
  oglos(`${x.ikona} Patrol: ${x.nazwa}`, losowy(["„To jedno z nich! Brać!”", "„Zejdź nam z drogi albo zejdziesz pod nią”.", "„Pozdrów swoich. O ile dojdziesz”."]));
}

// ---------- Opowieść trzech stron ----------

const NAMOWY = {
  swit: () => [["Kapitan Roch", "Moja siostra poszła do lasu, bo zawołał ją głos ich matki. Matka nie żyła od sześciu lat. To był Odłamek."], ["Kapitan Roch", "Żadnych układów, żadnych badań. Rozbić, zakopać, iść dalej. Świt przychodzi tylko wtedy, gdy ktoś stoi na warcie."], ["Iskra", "On nie jest zły. On jest zmęczony i bardzo prosty."]],
  zmierzch: () => [["Cicha Lila", "W każdym Odłamku siedzi czyjeś życie. Przepisy, sekrety, adresy. Kapitan rozbija je młotkiem. Ja ich słucham."], ["Cicha Lila", "A potem sprzedaję to, co usłyszę? Czasem. Częściej oddaję rodzinom. Za darmo. Ale nie mów nikomu, bo mi reputacja spadnie."], ["Iskra", "Pachnie kłamstwem i miętą. Pół na pół."]],
  korzenie: () => [["Matka Jarzębina", "Głos nie jest ani wrogiem, ani towarem. To nasiono, które ktoś wyrwał z ziemi za wcześnie."], ["Matka Jarzębina", "Oddajemy je korzeniom. Drzewo rośnie, liście szepczą, nikt nie krzyczy. To trwa długo. My mamy czas, a oni mają siekiery."], ["Iskra", "Trawa się za nią kładzie, jakby chciała posłuchać."]],
};
const ROZDZIALY_FRAKCJI = {
  swit: {
    2: () => [["Kapitan Roch", "Dziś w nocy przyszła do mnie dziewczyna z Bractwa. Oddała mi słoik. W słoiku był głos mojej siostry."], ["Ty", "Co mówi?"], ["Kapitan Roch", "„Zamknij bramę, bo koza ucieknie”. Zwykłe zdanie. Najzwyklejsze. Nie rozbiłem go."]],
    4: () => [["Kapitan Roch", "Połowa moich ludzi mówi, że zmiękłem. Druga połowa nosi pod zbroją słoiki. Myślą, że nie widzę."], ["Kapitan Roch", "Jeśli rozkażę szturm na Bractwo i Krąg, pójdą. I to mnie przeraża najbardziej."]],
  },
  zmierzch: {
    2: () => [["Cicha Lila", "Kupiłam dziś Odłamek od strażnika Świtu. Płakał, jak go oddawał. To dziwny towar, od którego kupujący i sprzedający płaczą tak samo."], ["Ty", "Co w nim było?"], ["Cicha Lila", "Kołysanka i dwa kłamstwa dla dobra dziecka. Nie sprzedam. Odłożę na półkę „nie”. Ta półka robi się długa."]],
    4: () => [["Cicha Lila", "Ktoś z moich wydał Straży mapę obozów Kręgu. Za pieniądze. Uczyłam ich, że wszystko ma cenę, więc to chyba moja wina."], ["Cicha Lila", "Mogę tym wygrać całą wojnę. Jednej nocy. Nienawidzę tego, że umiem to policzyć."]],
  },
  korzenie: {
    2: () => [["Matka Jarzębina", "Zasadziliśmy głos starego żołnierza. Wyrósł z niego krzak agrestu. Kolczasty i obrażony, zupełnie jak on."], ["Ty", "A jego rodzina?"], ["Matka Jarzębina", "Przychodzą w niedziele i jedzą agrest. Krzywią się, śmieją i mówią: „cały dziadek”."]],
    4: () => [["Matka Jarzębina", "Straż spaliła wczoraj młody zagajnik. Dwanaście głosów. A nasi chcą, żebym obudziła korzenie pod ich koszarami."], ["Matka Jarzębina", "Umiem to zrobić. Od lat mówię ludziom, że mam czas. Dziś pierwszy raz mam ochotę się pospieszyć."]],
  },
};
const finalStron = () => {
  const { kto } = mojaFrakcja(), inni = Object.values(FRAKCJE).filter((x) => x.kto !== kto).map((x) => x.kto);
  return [["", "Stare skrzyżowanie w Rozdrożu, świt. Trzy chorągwie, trzy strony, setka ludzi, którzy znają się z targu."], [kto, "Wszyscy patrzą na ciebie. Znasz nasze sprawy lepiej niż ja. Powiedz, co robimy."], [inni[0], "Albo to skończymy dzisiaj, albo nasze dzieci będą stać dokładnie tutaj."], [inni[1], "I będą miały gorsze buty."],
    { wybor: [
      ["„Podzielcie się głosami. Każda strona robi to, co umie”.", () => { pamietaj("wojnaStron", "rozejm"); zmienReputacje(15); }, [["", "Ustalają to na odwrocie mapy. Straż pilnuje, Bractwo słucha, Krąg sadzi. Kłócą się o każde słowo i nikt nie sięga po broń."], ["Iskra", "Patrole i tak będą się zaczepiać, prawda?"], [kto, "Oczywiście. Ale teraz będą potem chodzić razem na zupę."]]],
      ["„Mamy przewagę. Kończmy to”.", () => { pamietaj("wojnaStron", "zwyciestwo"); zmienReputacje(-12); }, [["", "Trwa to krócej, niż ktokolwiek myślał. Wieczorem nad skrzyżowaniem powiewa jedna chorągiew. Dwie pozostałe ktoś składa w kostkę i chowa pod kurtkę."], [kto, "Wygraliśmy. Dlaczego nikt nie śpiewa?"]]]] }];
};
const epilogFrakcji = (jak) => ["", jak === "rozejm" ? "Na skrzyżowaniu trzech chorągwi stoi teraz karczma. Szyld przedstawia agrest, słoik i młotek. Bójki są tylko w czwartki." : "Nad skrzyżowaniem wisi jedna chorągiew. Każdej wiosny ktoś zostawia pod nią kwiaty w kolorach dwóch pozostałych."];

// ---------- Rozmowa ----------

const wygladPosla = () => (postac?.frakcja ? WODZOWIE[postac.frakcja.id] : ["czlowiek", { szer: 5, wlosy: "#8a5a34", tunika: "#b8443a", obszycie: ZLOTO, brzuch: "#f0e4cc", glowa: "kapelusz", czapka: "#3f5a8a", bron: "kij" }]);
NPC.posel = {
  rola: "Trzy strony", kat: 4.95, otworz: () => rozmowaStrony(),
  get nazwa() { return mojaFrakcjaBezpiecznie()?.kto || "Herold Wit"; }, get wyglad() { return wygladPosla(); }, get klucz() { return "npc-posel-" + (postac?.frakcja?.id || "herold"); },
};
function mojaFrakcjaBezpiecznie() { return postac && !odlozonaPostac ? mojaFrakcja() : null; }
OSOBY_SCEN["Herold Wit"] = ["czlowiek", { szer: 5, wlosy: "#8a5a34", tunika: "#b8443a", obszycie: ZLOTO, glowa: "kapelusz", czapka: "#3f5a8a" }];

function dolacz(id) {
  const x = FRAKCJE[id];
  postac.frakcja = { id, punkty: 0, pieczecie: 0, nr: 0, ile: 0, sceny: [] };
  zmienReputacje(x.reputacja); przeliczPostac(); patrolOd = 45;
  const n = miejsce.npc.find((q) => q.id === "posel");
  if (n) { miejsce.grupa.remove(n.model.grupa); const g = n.model.grupa; n.model = sklejModel(zbudujModel(NPC.posel.klucz, NPC.posel.wyglad, 1.1), true); n.model.grupa.position.copy(g.position); n.model.grupa.rotation.copy(g.rotation); miejsce.grupa.add(n.model.grupa); n.nazwa = x.kto; rozprysnij(n.x, n.y + 1, n.z, "swiatlo", 30); }
  zapiszGre(); odswiezZadania(); zagrajDzwiek("zwyciestwo"); oglos(`${x.ikona} ${x.nazwa}`, `${odmien(x.stopnie[0])}. Uważaj w dziczy: pozostałe strony już wiedzą.`);
}
function rozmowaStrony() {
  if (odlozonaPostac) return pokazRozmowe("Herold Wit", ["„Bohaterowie dnia nie wybierają stron. Mają na to za mało czasu.”"], []);
  if (postac.poziom < FRAKCJA.odPoziomu) return pokazRozmowe("Herold Wit", ["„Trzy chorągwie, jeden plac i ja pośrodku. Straż Świtu, Bractwo Zmierzchu, Krąg Korzeni. Każda strona chce Głosów i każda po co innego.”", el("p", `Będzie można wybrać stronę od ${FRAKCJA.odPoziomu}. poziomu.`, "ostrzezenie")], []);
  if (odtracony()) return pokazRozmowe("Herold Wit", [...ODMOWA_STRON, el("p", `Strony zmienią zdanie dopiero po przebudzeniu na ${ODMIENIEC.przebudzenie}. poziomie.`, "ostrzezenie")], []);
  if (!postac.frakcja) postac.widziane.strony = 1;
  if (!postac.frakcja) return pokazRozmowe("Herold Wit", ["„Wszyscy trzej pytają, po czyjej jesteś stronie. Możesz też nie wybierać wcale, wtedy nikt cię nie zaczepi. Ale jak wybierzesz, to na dobre: pozostałe dwie drogi się zamkną.”",
    ...Object.values(FRAKCJE).map((x) => el("div", "", "kafel", [el("strong", `${x.ikona} ${x.nazwa}`), el("small", `${x.kto}. „${x.haslo}”`), el("small", `Każdy stopień: ${x.opis}. Własny zestaw sprzętu i trzy stroje.`)])),
    el("p", "Wybór można zmienić dopiero w Nowej grze plus.", "ciche")], Object.entries(FRAKCJE).map(([id, x]) => [`Wysłuchaj: ${x.kto}`, () => { zamknijOkno(); pokazScene(NAMOWY[id](), () => pytanieStrony(id)); }]));
  const f = postac.frakcja, x = mojaFrakcja(), st = stopienFrakcji(), nast = FRAKCJA.progi[st + 1], pasek = el("div", "", "miernik nauka", [el("i")]), z = ZADANIA_FRAKCJI[rodzajZadaniaFrakcji()], gotowe = zadanieFrakcjiGotowe();
  // Rozdziały opowieści czekają na odpowiedni stopień.
  for (const n of [2, 4, 5]) if (st >= n && !f.sceny.includes(n)) { f.sceny.push(n); zamknijOkno(); return pokazScene(n === 5 ? finalStron() : ROZDZIALY_FRAKCJI[f.id][n](), () => { przeliczPostac(); zapiszGre(); rozmowaStrony(); }); }
  pasek.style.setProperty("--u", nast ? (f.punkty - FRAKCJA.progi[st]) / (nast - FRAKCJA.progi[st]) : 1);
  const kup = (jakosc, cena, tekst, od) => [st < od ? `🔒 ${tekst}: ${odmien(x.stopnie[od])}` : `${tekst}: ${cena} 🔖`, () => { if (plecakPelny()) return dziennik("Najpierw zrób miejsce w plecaku.", "#ff9a8a"); f.pieczecie -= cena; if (jakosc === "legendarny") zaWyczyn("strona-1"); const p = losowyLup(postac.poziom, null, jakosc); p.zestaw = f.id; postac.plecak.push(p); dziennik(`Otrzymujesz: ${tytulPrzedmiotu(p)}`, BARWY_JAKOSCI[p.jakosc]); zagrajDzwiek("moneta"); zapiszGre(); rozmowaStrony(); }, st < od || f.pieczecie < cena];
  pokazRozmowe(x.kto, [el("h3", `${x.ikona} ${x.nazwa}: ${odmien(x.stopnie[st])}`), `„${x.haslo}”`, pasek, el("p", nast ? `Zasługi: ${Math.floor(f.punkty)} z ${nast}. Następny stopień: ${odmien(x.stopnie[st + 1])}.` : "Najwyższy stopień. Dalej możesz zbierać pieczęcie."), el("p", `Teraz masz z tego: ${Object.entries(x.premia).map(([r, ile]) => `${RODZAJE_PREMII[r]} +${ile < 1 ? (ile * st * 100).toFixed(1).replace(".", ",") + "%" : ile * st}`).join(", ")}.`),
    el("h3", "Zadanie"), el("ul", "", "cele", [el("li", `${z.opis}: ${f.ile} / ${celFrakcji()}`, gotowe ? "gotowe" : "")]), el("p", `Nagroda: ${FRAKCJA.zaZadanie} zasług, 1 🔖 pieczęć i złoto. Patrole innych stron spotkasz w dziczy.`, "nagroda"),
    el("h3", `Zbrojownia: masz ${f.pieczecie} 🔖`), el("p", `Każda rzecz stąd należy do: ${ZESTAWY[f.id].nazwa}. ${Object.entries(ZESTAWY[f.id].progi).map(([n, p]) => `${n} części: ${p.opis}`).join(". ")}.`, "ciche")],
    [...(gotowe ? [["Odbierz nagrodę", odbierzFrakcje]] : []), kup("rzadki", FRAKCJA.cenaRzadki, "Rzadki przedmiot", 1), kup("epicki", FRAKCJA.cenaEpicki, "Epicki przedmiot", 3), postac.wyczyny?.["strona-1"] ? ["✔ Legendarny przedmiot już u ciebie", () => {}, true] : kup("legendarny", FRAKCJA.cenaLegendy, "Legendarny przedmiot", 5)]);
}
function pytanieStrony(id) {
  const x = FRAKCJE[id];
  pokazRozmowe(x.kto, [el("h3", `${x.ikona} ${x.nazwa}`), `„To jak będzie?”`, el("p", `Każdy stopień: ${x.opis}. Reputacja ${zeZnakiem(x.reputacja)}.`), el("p", "Pozostałe dwie strony zamkną się aż do Nowej gry plus, a ich patrole będą cię zaczepiać w dziczy.", "ostrzezenie")], [[`Dołączam: ${x.nazwa}`, () => { zamknijOkno(); dolacz(id); }], ["Jeszcze się zastanowię", rozmowaStrony]]);
}
function odbierzFrakcje() {
  const f = postac.frakcja, zloto = 40 + postac.poziom * 16;
  if (!zadanieFrakcjiGotowe()) return;
  f.nr++; f.ile = 0; f.pieczecie++; postac.zloto += zloto;
  dziennik(`+${FRAKCJA.zaZadanie} zasług, +1 pieczęć, +${liczba(zloto)} złota`, mojaFrakcja().kolor); zagrajDzwiek("zwyciestwo");
  punktyFrakcji(FRAKCJA.zaZadanie); dajDoswiadczenie(Math.round(progPoziomu(postac.poziom) * 0.18));
  zapiszGre(); odswiezZadania(); rozmowaStrony();
}
