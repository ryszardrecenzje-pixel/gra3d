// Odmieniec: klasa tylko do gry solo, celowo trudniejsza. Ludzie nim gardzą, więc wolniej się uczy, drożej płaci i nie ma towarzyszy.
// Od 30. poziomu (przebudzenie) kary słabną, a on dostaje duże wzmocnienia. Zamiast towarzyszy oswaja potwory.
// Statystyki są w klasy.js, drzewko i sprzęt w nowe-klasy.js, a wygląd ciosów w widowiska-lista.js.

const ODMIENIEC = {
  przebudzenie: 30, reputacja: -60, najlepsza: -20, wdziecznosc: 0.3, // przed przebudzeniem reputacja nie urośnie ponad „najlepsza”, a dobre uczynki liczą się w 30%
  punktyNaStart: 10, // dodatkowe punkty umiejętności w chwili przebudzenia, potem po jednym za poziom
  // moc: mnożnik ataku. nauka: mnożnik doświadczenia. cena: mnożnik cen. skup: ile płacą za sprzęt. ranga: o ile lepszy jest wykuty sprzęt. hart: najwyższe ulepszenie. premie: razem, a nie dodatkowo do poprzednich.
  stopnie: [
    { od: 1, nazwa: "Wyrzutek", moc: 0.86, nauka: 0.6, cena: 1.6, skup: 0.6, ranga: 0, hart: 9, miejsca: 2, premie: {} },
    { od: 30, nazwa: "Przebudzenie", moc: 1.15, nauka: 0.85, cena: 1.25, skup: 0.85, ranga: 1, hart: 12, miejsca: 3, premie: { obrazenia: 0.2, zycieProc: 0.2, mocTrucizny: 0.25, energia: 20, rzemioslo: 5, arcydzielo: 0.15 } },
    { od: 50, nazwa: "Druga natura", moc: 1.3, nauka: 1, cena: 1.1, skup: 1, ranga: 2, hart: 12, miejsca: 4, premie: { obrazenia: 0.35, zycieProc: 0.35, mocTrucizny: 0.4, energia: 30, rzemioslo: 8, arcydzielo: 0.2, silaBestii: 0.3 } },
    { od: 70, nazwa: "Pełnia mocy", moc: 1.45, nauka: 1.1, cena: 1, skup: 1.1, ranga: 3, hart: 12, miejsca: 5, premie: { obrazenia: 0.5, zycieProc: 0.5, mocTrucizny: 0.6, energia: 40, rzemioslo: 10, arcydzielo: 0.25, silaBestii: 0.6 } },
  ],
};
const TYLKO_SOLO = "Odmieniec to postać tylko do gry solo. Nikt nie chce iść razem z nim.";

const odmieniec = () => postac?.klasa === "odmieniec";
const nrStopniaOdmienca = (poziom = postac.poziom) => ODMIENIEC.stopnie.findLastIndex((s) => poziom >= s.od);
const stopienOdmienca = () => (odmieniec() ? ODMIENIEC.stopnie[nrStopniaOdmienca()] : null);
const przebudzony = () => odmieniec() && postac.poziom >= ODMIENIEC.przebudzenie;
const odtracony = () => odmieniec() && !przebudzony();
// W wyzwaniu dnia gra się innym bohaterem, ale prawdziwa postać czeka w odlozonaPostac.
const tylkoSolo = () => (odlozonaPostac || postac)?.klasa === "odmieniec";
const mnoznikNauki = () => stopienOdmienca()?.nauka || 1;
const drozyzna = () => (stopienOdmienca()?.cena || 1) * (odmieniec() && postac.decyzje.odmieniec === "dom" ? 0.8 : 1);
const punktyPrzebudzenia = (poziom = postac.poziom) => (odmieniec() && poziom >= ODMIENIEC.przebudzenie ? ODMIENIEC.punktyNaStart + poziom - ODMIENIEC.przebudzenie : 0);
// Po przebudzeniu umiejętności bierne z kilkoma poziomami można rozwinąć o dwa dalej.
const maksUmiejetnosci = (u) => u.maks + (przebudzony() && u.premie && u.maks > 1 ? 2 : 0);
ZRODLA_PREMII.push((dodaj) => { const s = stopienOdmienca(); if (s) dodaj(s.premie); });

// Zakończenie wybrane w scenie „odmieniec-koniec” (postac.decyzje.odmieniec). Każde daje inną moc na stałe.
const ZAKONCZENIA_ODMIENCA = {
  dom: { ikona: "🏡", nazwa: "Swój człowiek", opis: "Raz na 3 minuty śmiertelny cios nie zabija. Ceny niższe o 20%, a bram broni z tobą więcej straży.", premie: { drugaSzansa: 1, zycieProc: 0.15 } },
  zemsta: { ikona: "🔥", nazwa: "Potwór z opowieści", opis: "Zatruty wróg, ginąc, zaraża wszystkich obok. Ludzie już zawsze będą się bali.", premie: { obrazenia: 0.15, mocTrucizny: 0.4 } },
  droga: { ikona: "🌲", nazwa: "Pan bestii", opis: "Dwa dodatkowe miejsca w legowisku i dużo silniejsza bestia.", premie: { silaBestii: 0.6, zdobycz: 0.1 } },
};
const zakonczenieOdmienca = () => (odmieniec() && ZAKONCZENIA_ODMIENCA[postac.decyzje.odmieniec]) || null;
ZRODLA_PREMII.push((dodaj) => { const k = zakonczenieOdmienca(); if (k) dodaj(k.premie); });
function zarazPrzySmierci(w) {
  if (!(w.trucizna > 0) || zakonczenieOdmienca() !== ZAKONCZENIA_ODMIENCA.zemsta) return;
  pierscien(w.x, w.z, 4, "trucizna", 0.5);
  for (const x of wrogowWokol(w.x, w.z, 4)) if (x !== w) { x.truciznaIle = Math.max(x.trucizna > 0 ? x.truciznaIle : 0, w.truciznaIle); x.trucizna = 4.5; }
}
function wybierzZakonczenie(co) { pamietaj("odmieniec", co); przeliczPostac(); zapiszGre(); }

function ostrzezPrzedOdmiencem() {
  const [s0, s1] = ODMIENIEC.stopnie;
  return zapytaj("⚠️ Wybierasz na własną odpowiedzialność", [
    `${odmien("Odmieniec", wybranaPlec())} to trudniejsza gra, nie dla każdego. Wszyscy tą postacią gardzą.`,
    el("ul", "", "cele", [`Tylko gra solo: bez wspólnej gry, pojedynków i towarzyszy.`, `Doświadczenie wolniejsze o ${procent(1 - s0.nauka)}, a ceny wyższe o ${procent(s0.cena - 1)}.`, "Mieszkańcy obrażają, odmawiają zadań pobocznych, a frakcje zamykają drzwi."].map((t) => el("li", t))),
    el("h3", "Co w zamian"),
    el("ul", "", "cele", ["Pazury z trucizną, która dokłada się z każdym ciosem.", "Oswajanie potworów, nawet bossów, jeśli wystarczy szczęścia.", `Przebudzenie na ${ODMIENIEC.przebudzenie}. poziomie: duża siła, więcej punktów umiejętności, dalej rozwijane umiejętności, lepsze wykuwanie i ulepszanie do +${s1.hart}.`].map((t) => el("li", t, "gotowe"))),
  ], [["Biorę to na siebie", true], ["Wracam do wyboru", false]]);
}

function rysujOdmienca() {
  if (!odmieniec()) return [];
  const teraz = nrStopniaOdmienca(), roznica = (x, tekst) => (x === 1 ? "" : `${tekst} ${x > 1 ? "+" : "−"}${procent(Math.abs(x - 1))}`);
  return [el("h3", "Przekleństwo i dar"), el("div", "", "kafle", ODMIENIEC.stopnie.map((s, i) => el("div", "", "kafel" + (i === teraz ? " mam" : ""), [
    el("strong", `${i > teraz ? "🔒 " : ""}${s.nazwa}${i ? `, od ${s.od}. poziomu` : ""}`),
    el("small", [roznica(s.moc, "atak"), roznica(s.nauka, "doświadczenie"), roznica(s.cena, "ceny"), roznica(s.skup, "zapłata za sprzęt")].filter(Boolean).join(", ") || "Bez kar"),
    Object.keys(s.premie).length ? el("small", opisRodzajow(s.premie)) : null,
    s.ranga ? el("small", `Wykuty sprzęt lepszy o ${s.ranga} ${s.ranga > 1 ? "rangi" : "rangę"}, ulepszanie do +${s.hart}, umiejętności bierne o 2 poziomy dalej, 3 punkty umiejętności za poziom`) : null,
    el("small", `Miejsca w legowisku: ${s.miejsca}`),
  ]))), ...(zakonczenieOdmienca() ? [el("div", "", "kafel mam", [el("strong", `${zakonczenieOdmienca().ikona} ${zakonczenieOdmienca().nazwa}`), el("small", zakonczenieOdmienca().opis), el("small", opisRodzajow(zakonczenieOdmienca().premie))])] : [])];
}

// ---------- Rozmowy ----------

// Dla każdego trzy listy: pogarda, strach (od przebudzenia) i szacunek (od 50. poziomu). Zastępują zwykłe powitanie, a z polem przed stoją przed nim.
const SLOWA_DO_ODMIENCA = {
  "Sołtys Bogna": { przed: true, slowa: [
    ["„Mów szybko i stój z wiatrem. Biorę cię tylko dlatego, że nikt porządny nie chciał iść.”", "„Nie siadaj. Potem trzeba palić ławkę.”", "„Ludzie pytają, czemu cię tu wpuszczam. Też się nad tym zastanawiam.”"],
    ["„Wejdź… to znaczy, jeśli chcesz. Nikt cię nie wygania. Nikt by się nie odważył.”", "„Twoje oczy świecą mocniej niż wczoraj. Udajmy, że nie widzę.”"],
    ["„Siadaj. Ta ławka jest twoja, kazałam wyryć znak. Mam do ciebie prośbę, nie rozkaz.”", "„Kiedyś mówiłam o tobie rzeczy, których się wstydzę. Dobrze, że jesteś.”"]] },
  "Tropicielka Sawa": { przed: true, slowa: [
    ["„Czułam cię, zanim cię było widać. Zwierzyna też. Robota jest, płacę tyle co innym, ale nie przy ludziach.”", "„Nie idź moim szlakiem. Po tobie przez tydzień nic nie podchodzi do wodopoju.”"],
    ["„Wilki kładą uszy, kiedy o tobie mówię. Nie wiem, czy ci płacić, czy uciekać.”"],
    ["„Czytasz las lepiej ode mnie. Bierz zlecenie, a potem pokaż mi, jak to robisz.”"]] },
  "Starosta Wiesława": { przed: true, slowa: [
    ["„Myśmy tu mieli spokój. Załatw swoje i nie patrz dzieciom w oczy.”"], ["„Zamknęliśmy okiennice. Nie z niegrzeczności, ze strachu. Mów, czego trzeba.”"], ["„Osada otwiera ci bramę, nim zapukasz. Tak uchwaliliśmy, jednogłośnie.”"]] },
  "Kowal Dobromir": { przed: true, slowa: [
    ["„Te pazury przetną mi rękawice, więc młot bierz bez dotykania mnie. I płać z góry.”", "„Stal dla ciebie jest droższa. Pytaj, czemu, to jeszcze podrożeje.”"],
    ["„Kuję od czterdziestu lat i nie widziałem, żeby metal bał się czyichś rąk. Aż do dziś.”"],
    ["„Stawaj przy kowadle, ja podam. Takiej roboty jak twoja nie umiał nawet mój ojciec.”"]] },
  "Kupiec Jarema": { slowa: [
    ["„Połóż pieniądze na ziemi i odsuń się. Ceny? Dla ciebie takie. Nie podoba się, to jest jeszcze… a nie, nikogo więcej nie ma.”", "„Dotkniesz, kupujesz. Kichniesz, kupujesz cały stragan.”"],
    ["„Ach, to… to ty. Obniżyłem ceny. Trochę. Proszę nie robić tego z oczami.”"],
    ["„Najlepszy klient w całym Rozdrożu! Dla ciebie zawsze spod lady i bez targów.”"]] },
  "Zielarka Mira": { slowa: [
    ["„Na to, co masz pod skórą, nie rośnie żadne ziele. Weź swoje i idź, bo mleko skwaśnieje.”", "„Próbkę jadu zostaw w słoiku. Siebie zabierz.”"],
    ["„Ten jad… zmienił się. Jest silniejszy od wszystkiego, co mam na półkach. Czy to boli?”"],
    ["„Z twojego jadu zrobiłam lek na gorączkę. Trójka dzieci żyje. Pomyślałam, że warto, żeby ktoś ci to powiedział.”"]] },
  "Mistrz Ciszko": { slowa: [
    ["„Uczę ludzi. Dla ciebie zrobię wyjątek, za opłatą i po zmroku.”"], ["„Tego, co się w tobie obudziło, nie uczyłem. Mogę najwyżej pomóc to poukładać.”"], ["„Dziś to ja przyszedłem się uczyć. Ale statystyki i umiejętności nadal cofnę, jak zawsze.”"]] },
  "Przewoźnik Milan": { slowa: [
    ["„Siadaj z tyłu i nie dotykaj wody. Ryby mi pozdychają.”", "„Woziłem już umarłych. Oni przynajmniej nie śmierdzieli bagnem.”"], ["„Rzeka milknie, kiedy wsiadasz. Popłyniemy szybko, dobrze?”"], ["„Dla ciebie miejsce z przodu. Widać stamtąd gwiazdy w wodzie.”"]] },
  "Budowniczy Gniewko": { slowa: [
    ["„Zbuduję, zbuduję. Za płotem. Za drugim płotem też.”"], ["„Chłopaki nie chcą przychodzić po zmroku. Ja przyjdę, tylko nie warcz.”"], ["„Najlepsze deski odłożyłem dla ciebie. I powiem ci, że twój obóz to moja ulubiona robota.”"]] },
  "Wróżbita Ziemowit": { slowa: [
    ["„Kula zmętniała, gdy tu wchodzisz. Nie przepraszam, że się odsunę.”", "„Widzę twoją przyszłość. Ona też nie chce cię widzieć… Czekaj. To ciekawe. Dalej już nic nie widać, tylko światło.”"], ["„A więc to było to światło. Mówiłem? Nie mówiłem. Bałem się powiedzieć.”"], ["„Kula pokazuje tylko ciebie, o cokolwiek zapytam. Uznałem, że to dobry znak.”"]] },
  "Zielarz Ostoja": { slowa: [["„Zioła więdną, kiedy na nie patrzysz. Patrz na sakiewkę.”"], ["„Bierz, co trzeba. Reszty… reszty nie trzeba.”"], ["„Posadziłem miętę tam, gdzie spadła kropla twojego jadu. Rośnie jak szalona!”"]] },
  "Płatnerka Gromka": { slowa: [["„Zbroja nie zakryje tego, co jest pod nią. Ale sprzedam, mam dzieci.”"], ["„Mierzyć nie będę, wezmę na oko. Z daleka.”"], ["„Robiłam ją z myślą o tobie. Dosłownie, wygięłam pod te łokcie.”"]] },
  "Handlarka Dobrawa": { slowa: [["„Obcych nie obsługuję, a ty to już w ogóle. Dobra, pokaż pieniądze.”"], ["„Bez pośpiechu! Tylko… szybko, proszę.”"], ["„O, moja ulubiona zmora! Zobacz, co przywiozłam.”"]] },
  "Wędrowny kupiec": { slowa: [["„Tu na dole ceny są wyższe. Dla ciebie jeszcze wyższe, bo wyglądasz jak miejscowa zwierzyna.”"], ["„Nie jestem smaczny! A, ty na zakupy. To proszę, proszę.”"], ["„Potwory schodzą ci z drogi, więc rozłożyłem się właśnie tutaj. Najbezpieczniejsze miejsce w całym lochu.”"]] },
};
const ODMOWA_STRON = ["„Trzy chorągwie i żadna dla ciebie. Straż Świtu grozi stosem. Bractwo Zmierzchu się śmieje. Krąg Korzeni mówi, że las cię nie zna.”", "„Nie patrz tak na mnie. Ja tylko czytam z kartki.”"];
const SZEPTY_ODMIENCA = [
  { dorosli: ["Nie patrz na to!", "Znowu to coś.", "Zamknij kury!", "Wracaj do swojego bagna.", "Fuj, idź stąd.", "Przez takich mleko kwaśnieje.", "Kto to wpuścił za bramę?", "Nie dotykaj niczego!", "Moja babka by to spaliła."], dzieci: ["Mamo, potwór!", "Uciekajmy!", "Rzuć kamieniem, no rzuć!", "Czy to gryzie?"] },
  { dorosli: ["Cicho, bo usłyszy.", "Te oczy świecą… patrz w ziemię.", "Zejdźmy z drogi.", "Mówią, że zamienia ludzi w kamień.", "Ja nic nie mówiłem!"], dzieci: ["A pokaże pazury?", "Tata mówi, żeby nie mrugać.", "Wcale się nie boję!"] },
  { dorosli: ["Dobrze, że tu jesteś.", "Pod twoim okiem śpimy spokojnie.", "Pokój z tobą!", "To przez ciebie wilki się uspokoiły?", "Kiedyś było mi wstyd. Teraz jestem ci winien piwo."], dzieci: ["Też chcę takie pazury!", "Mogę pogłaskać bestię?", "Bawimy się w Odmieńca, ja jestem tobą!"] },
];
const nastawienieLudzi = () => (postac.decyzje.odmieniec === "zemsta" ? 1 : Math.min(2, nrStopniaOdmienca())); // po zemście ludzie boją się już zawsze
const szeptyOdmienca = (dziecko) => SZEPTY_ODMIENCA[nastawienieLudzi()][dziecko ? "dzieci" : "dorosli"];
let ostatnieSlowo = { kto: "", tekst: "" };
// Podmienia powitanie mieszkańca. Zakupy rysują to samo okno od nowa, więc wtedy zostają te same słowa.
function slowaDoOdmienca(kto, tresc, taSama) {
  const s = odmieniec() && SLOWA_DO_ODMIENCA[kto];
  if (!s) return tresc;
  if (!taSama || ostatnieSlowo.kto !== kto) ostatnieSlowo = { kto, tekst: losowy(s.slowa[nastawienieLudzi()]) };
  const i = tresc.findIndex((t) => typeof t === "string" && t.startsWith("„"));
  return s.przed || i < 0 ? [ostatnieSlowo.tekst, ...tresc] : tresc.map((t, n) => (n === i ? ostatnieSlowo.tekst : t));
}
const SLOWA_JAGNY = ["„Do środka nie. Goście by wyszli, a ja mam otwartą beczkę. Zupę podam przez okno, spać możesz w stajni, jak konie się zgodzą.”", "„Stolik w rogu jest wolny. Cała sala jest wolna, odkąd stoisz w drzwiach. Zupa na koszt… no, prawie na koszt karczmy.”", "„Siadaj przy ogniu! Kto powie choć słowo, ten śpi w stajni. Mówię to ja, a ja trzymam klucze.”"];
function karczmaOdmienca() {
  const cena = Math.round((15 + postac.poziom * 5) * mnoznikCen()), n = nastawienieLudzi(), spij = (godzina, tytul) => { zamknijOkno(); przespij(godzina); oglos(tytul, n ? "Siły wróciły." : "Siano kłuje, ale siły wróciły."); };
  pokazRozmowe("Karczmarka Jagna", [SLOWA_JAGNY[n], el("p", `${stopienReputacji().ikona} ${odmien(stopienReputacji().nazwa)}, reputacja ${zeZnakiem(postac.reputacja)}. Masz ${liczba(postac.zloto)} zł.`), el("p", "Nikt nie da się namówić na wspólną drogę, więc towarzyszy tu nie będzie. Za to potwory nie wybrzydzają: osłabionego wroga można oswoić.", "ciche")],
    [[`Ciepły posiłek (życie +15% na 10 minut) · ${cena} zł`, () => { postac.zloto -= cena; zjedz("posilek"); rozmowaKarczma(); }, postac.zloto < cena],
      [`Zupa rybna: to samo za 2 ryby (masz ${postac.materialy.ryba || 0})`, () => { postac.materialy.ryba -= 2; zjedz("posilek"); rozmowaKarczma(); }, (postac.materialy.ryba || 0) < 2],
      ["🎣 Ryby: zamówienie, dania i spis", rozmowaRyb], ["🐾 Moje bestie", () => { zamknijOkno(); otworzOkno("pupil"); }], n ? ["🎲 Gry w karczmie", rozmowaGier] : ["🎲 Nikt nie siądzie z tobą do gry", () => { /* wyłączone */ }, true],
      ["🛏️ Prześpij się do rana", () => spij(7, "Nowy dzień")], ["🌙 Zdrzemnij się do zmroku", () => spij(21.5, "Zapada noc")]]);
}

// ---------- Własna opowieść ----------

Object.assign(OSOBY_SCEN, {
  Tolek: ["czlowiek", { szer: 4, wlosy: "#c8963c", tunika: "#6a7a4a", spodnie: "#5a4a38", glowaR: 6.6 }],
  "Starzec z widłami": ["czlowiek", { szer: 5, wlosy: "#b8b4ac", broda: "#c8c4bc", tunika: "#6a5038", spodnie: "#3a342c", bron: "wlocznia" }],
});
const prologZwykly = SCENY.prolog;
SCENY.prolog = () => (odmieniec() ? [
  ["", postac.widziane.poczatek ? "Wychodzisz na powierzchnię. Nikt nie czeka na górze. Na ciebie nigdy nikt nie czeka." : "Za ostatnim płotem Rozdroża, tam, gdzie wysypuje się popiół, stoi szopa bez okien. To twój dom, odkąd skóra ci zszarzała, a paznokcie zrobiły się za twarde na nożyczki."],
  ["", "Tej nocy z nieba spadła gwiazda. Ludzie pomyśleli życzenie. Połowa wsi życzyła sobie, żeby cię tu nie było."],
  ["Iskra", "Au. Au, au, au. Kto tu postawił tę ziemię?"],
  ["Ty", "Uciekaj. Wszyscy uciekają."],
  ["Iskra", "Właśnie spadłam z nieba. Jestem zmęczona uciekaniem. A czemu uciekają?"],
  ["Ty", "Popatrz na moje ręce."],
  ["Iskra", "Świecą na zielono. Ja świecę na żółto. Pasujemy do siebie jak dwie latarnie."],
  { wybor: [["„Będę mówić na ciebie Iskra”.", () => { pamietaj("powitanie", "cieplo"); }, [["Iskra", "Iskra. Iskra! Ładne. A na ciebie jak mówią?"], ["Ty", "Różnie. Żadne nie jest ładne."], ["Iskra", "To ja będę mówić po imieniu."]]], ["„Świecisz jak rozbita latarnia”.", () => { pamietaj("powitanie", "zart"); }, [["Iskra", "A ty wyglądasz jak ktoś, kto dawno się nie śmiał. Będziemy nad tym pracować. Mów mi Iskra."]]]] },
  ["Iskra", "Słuchaj. W tej ziemi tkwią głosy. Każdy powtarza swoje imię, jakby się bał, że je zapomni. Pomożesz mi je pozbierać?"],
  ["Ty", "Nikt ci nie podziękuje, jeśli zrobisz to ze mną."],
  ["Iskra", "Nie robię tego, żeby dziękowali."],
  ["", "Z miasta słychać krzyki. Znowu ktoś zniknął. I znowu wszyscy patrzą w stronę twojej szopy."],
] : prologZwykly());
Object.assign(SCENY, {
  "odmieniec-studnia": () => [["", "Przy studni robi się pusto, gdy tylko podchodzisz. Zostaje jedno przewrócone wiadro."], ["Sołtys Bogna", "Stój tam. Wodę nabiorę ja, a ty odejdź trzy kroki. Nie, pięć."], ["Ty", "To nie ja zabieram tych ludzi."], ["Sołtys Bogna", "Może nie. Ale tylko na ciebie mamy widły."], ["Iskra", "Ona się trzęsie. Oni się nie gniewają, oni się boją. To prawie to samo, tylko smutniejsze."]],
  "odmieniec-tolek": () => [["", "Za rogiem stoi mały chłopiec. Powinien uciec. Nie ucieka."], ["Tolek", "Mama mówi, że zjadasz koty. To prawda?"], ["Ty", "Karmię je."], ["Tolek", "To dobrze. Bo mój nazywa się Burek i też chodzi za płot. Masz, to dla ciebie. Trochę nadgryzłem."],
    { wybor: [
      ["Weź chleb", () => { pamietaj("tolek", "chleb"); bohater.zycie = maksZycie(); }, [["", "Chleb jest czerstwy, a ze środka wystaje mleczny ząb. To najlepsza rzecz, jaką ktokolwiek ci dał."], ["Iskra", "Zapamiętamy Tolka. Jeden to już nie nikt."]]],
      ["Odeślij go, zanim ktoś zobaczy", () => { pamietaj("tolek", "odeslany"); zmienReputacje(3); }, [["Tolek", "Jutro też przyjdę! Tylko cicho."], ["Iskra", "Dbasz o niego bardziej niż o siebie. Zauważyłam."]]]] }],
  "odmieniec-widly": () => [["", "Droga jest zastawiona. Dwanaście osób, dwanaście wideł i jedna pochodnia, której nikt nie chce trzymać."], ["Starzec z widłami", "Dalej nie pójdziesz. Krowa mi padła. Kto to zrobił, jak nie ty?"], ["Iskra", "Krowa miała trzydzieści lat!"],
    { wybor: [
      ["Pokaż pazury", () => { pamietaj("widly", "strach"); zmienReputacje(-10); postac.zloto += 60 + postac.poziom * 12; }, [["", "Dwanaście wideł spada na ziemię. Ktoś rzuca sakiewkę, byle był spokój."], ["Iskra", "Zadziałało. Nie podobało mi się, że zadziałało."]]],
      ["Odłóż gniew i przejdź bokiem", () => { pamietaj("widly", "spokoj"); zmienReputacje(12); }, [["", "Idziesz przez pokrzywy, powoli, z otwartymi dłońmi. Nikt nie rzuca kamieniem. Pierwszy raz."], ["Starzec z widłami", "…Miała trzydzieści jeden."]]]] }],
  "odmieniec-przebudzenie": () => [["", "Budzi cię cisza. Potem ból, jakby ktoś zdejmował ci skórę i zakładał ją z powrotem, tym razem właściwą stroną."], ["Iskra", "Świecisz! Cała twoja skóra świeci! Co to jest?"], ["Ty", "To, czego się bali."], ["Iskra", "Bali się, że będziesz potworem."], ["Ty", "A jestem?"], ["Iskra", "Jesteś kimś, na kogo długo krzyczano i kto ani razu nie odkrzyknął. Teraz możesz. Tylko ty zdecydujesz, co powiesz."], ["", "Trucizna w żyłach już nie pali. Słucha. Kamień pod stopami też."]],
  "odmieniec-przeprosiny": () => [["", "Na placu nikt nie ucieka. Stoją i milczą, a przed nimi sołtys Bogna mnie w dłoniach chustkę."], ["Sołtys Bogna", "Policzyłam. Czterdzieści siedem osób żyje, bo ktoś poszedł tam, gdzie my się baliśmy. Czterdzieści siedem. A my ci wodę podawaliśmy na kiju."], ["Tolek", "Ja nie! Ja dałem chleb!"], ["Sołtys Bogna", "Nie wiem, jak się przeprasza za tyle lat. Mogę tylko powiedzieć, że mi wstyd."],
    { wybor: [
      ["„Wystarczy, że nalejesz mi wody”.", () => { pamietaj("przeprosiny", "przyjete"); zmienReputacje(40); }, [["", "Bogna nalewa wodę do własnego kubka. Ręka jej drży, ale nie cofa jej, gdy wasze palce się stykają."], ["Iskra", "Słyszysz? To jeden z głosów. Twój."]]],
      ["„Pamiętam każde słowo”.", () => { pamietaj("przeprosiny", "odrzucone"); zmienReputacje(-10); postac.zloto += 5000; }, [["Sołtys Bogna", "Masz prawo. To dla ciebie, z całej wsi. I tak nie wystarczy."], ["Iskra", "Nie musisz wybaczać. Ale nie noś tego całej drogi. To cięższe od Odłamków."]]]] }],
  "odmieniec-pelnia": () => [["", "Stajesz nad kałużą i pierwszy raz od lat patrzysz w odbicie. Ono patrzy spokojnie."], ["Iskra", "Wiesz, że w Rozdrożu dzieci malują sobie ręce na zielono? Kłócą się, które będzie tobą."], ["Ty", "Powiedz im, żeby myły je przed jedzeniem."], ["Iskra", "Żart! To był żart! Zapiszę to na niebie."]],
});
// Od jakiego poziomu dana scena. Sceny z ludźmi czekają na powrót z lochu.
const SCENY_ODMIENCA = [[3, "odmieniec-studnia"], [12, "odmieniec-tolek"], [22, "odmieniec-widly"], [30, "odmieniec-przebudzenie", true], [50, "odmieniec-przeprosiny"], [70, "odmieniec-pelnia", true], [75, "odmieniec-koniec"]];
Object.assign(SCENY, {
  "odmieniec-oblezenie": () => (przebudzony() ? [["", "Ostatni napastnik znika w trawie. Przy zaporze ktoś zaczyna klaskać. Potem drugi. Potem wszyscy."], ["Sołtys Bogna", "Otworzyć bramę! I niech mi ktoś spróbuje powiedzieć, że nie ma miejsca przy stole."], ["Iskra", "Mówili o miejscu przy stole. O twoim miejscu."]]
    : [["", "Ostatni napastnik znika w trawie. Zapora stoi. Ludzie wychodzą, liczą kury i dziękują straży."], ["Starzec z widłami", "Dobrze, że nasi chłopcy się postawili. A to coś? Pewnie samo je tu sprowadziło."], ["Iskra", "Ale to ty… Oni nawet nie… Ja widziałam. Policzyłam. Wszystkie fale."], ["Ty", "Kury żyją. Wystarczy."]]),
  "odmieniec-koniec": () => {
    const d = postac.decyzje, twardo = d.widly === "strach" || d.przeprosiny === "odrzucone", lagodnie = d.widly === "spokoj" || d.przeprosiny === "przyjete" || d.tolek;
    return [["", "Na skraju Rozdroża stoi szopa bez okien. Ktoś zaczął ją rozbierać, a obok leżą nowe belki."], ["Tolek", "Budujemy ci dom! Z oknami. Wybrałem miejsce na kota."], ["Sołtys Bogna", "To nie jest zapłata. To pytanie. Zostaniesz z nami?"],
      ["", d.przeprosiny === "przyjete" ? "Myślisz o kubku wody, przy którym nikt nie cofnął ręki." : d.przeprosiny === "odrzucone" ? "Myślisz o każdym słowie. Pamiętasz je wszystkie, w kolejności." : "Myślisz o wszystkich drzwiach, które się zamykały."],
      ["", "Z lasu odzywa się znajome wycie. Tam też ktoś czeka."],
      { wybor: [
        lagodnie && ["„Zostanę. Ale okno ma być na wschód”.", () => wybierzZakonczenie("dom"), [["Tolek", "Mówiłem! Mówiłem, że na wschód!"], ["", "Wieczorem przy stole brakuje jednego krzesła. Bogna siada na wiadrze i twierdzi, że zawsze tak lubiła."], ["Iskra", "„Nikt ci nie podziękuje”, tak brzmiało to na początku. A jednak!"]]],
        twardo && ["„Baliście się potwora. To go macie”.", () => wybierzZakonczenie("zemsta"), [["", "Jedno uderzenie i belki leżą w błocie. Nikomu nic się nie dzieje. Nikt się nie odzywa."], ["Tolek", "…A kot?"], ["", "Zabierasz kota. Od tej nocy matki mówią dzieciom, żeby były grzeczne, i nie muszą kończyć zdania."], ["Iskra", "Zostanę z tobą. Ktoś musi pamiętać, że umiesz się śmiać."]]],
        ["„Dajcie ten dom komuś, komu zimno”.", () => wybierzZakonczenie("droga"), [["Sołtys Bogna", "A ty?"], ["Ty", "Mój dom ma cztery łapy i nie lubi dachu."], ["", "W lesie czekają oczy: żółte, zielone, czerwone. Rozsuwają się, robiąc miejsce pośrodku."], ["Iskra", "Oni nigdy nie pytali, jak wyglądasz. Tylko czy przyjdziesz."]]],
      ].filter(Boolean) }];
  },
});
function pilnujOdmienca() {
  for (const [od, id, wszedzie] of SCENY_ODMIENCA) if (postac.poziom >= od && (wszedzie || !wyprawa)) zaplanujScene(id);
  const n = nrStopniaOdmienca(), znany = postac.widziane.stopienOdmienca || 0;
  if (n <= znany) return;
  postac.widziane.stopienOdmienca = n;
  const s = ODMIENIEC.stopnie[n];
  oglos(`🧟 ${s.nazwa}`, `Atak +${procent(s.moc - 1)}, ${opisRodzajow(s.premie)}. Szczegóły są w oknie „Postać”.`);
  slup(bohater.x, bohater.z, "trucizna", 2); pierscien(bohater.x, bohater.z, 9, "trucizna", 1.1); unoszace(bohater.x, bohater.y, bohater.z, "trucizna", 60, 1.6); wstrzasnij(0.5); zagrajDzwiek("zwyciestwo");
  bohater.zycie = maksZycie(); zapiszGre();
}

// ---------- Oswajanie ----------

// postac.bestie: { id, rodzaj, poziom, dosw, imie }, postac.rozkaz: numer z ROZKAZY, a postac.bestia to numer tej, która idzie z bohaterem (−1: żadna).
// szczescie: ile szczęścia trzeba do pewniejszej próby. Przy mniej niż połowie nie ma szans. atak: część ataku bohatera przy ciosie.
const OSWAJANIE = {
  zycie: 0.7, zasieg: 3.6, maks: 0.9, przerwa: 8, maksPoziom: 30, prog: (n) => 12 + n * 9, wzrost: 0.02, tempo: 1.1,
  rodzaje: { slaby: { szczescie: 1, atak: 0.2, opis: "drobna" }, sredni: { szczescie: 1.3, atak: 0.29, opis: "zwykła" }, silny: { szczescie: 1.8, atak: 0.38, opis: "groźna" }, elita: { szczescie: 2.8, atak: 0.52, opis: "herszt" }, boss: { szczescie: 5, atak: 0.7, opis: "boss" } },
};
const DZICY_LUDZIE = ["goblin", "ork", "topielec", "skrzat", "utopiony", "szkielet", "zamarzniety", "rusalka", "topielica", "krolKosci"]; // wyglądają jak ludzie, ale to potwory
const CECHY_BESTII = { pajak: ["zatruwa", 0.25], skorpion: ["zatruwa", 0.25], golem: ["ogłusza", 0.12], smok: ["rani też sąsiadów", 0.5], wielkieOko: ["ogłusza", 0.12] }; // zależnie od budowy ciała
const SKALE_BESTII = { smok: 0.42, golem: 0.72, skorpion: 0.6, wielkieOko: 0.62, pajak: 0.75, zywaKsiega: 0.8 };
const daSieOswoic = (w) => !w.martwy && OSWAJANIE.rodzaje[w.rodzaj] && !w.swiatowy && !w.zlodziej && !w.obcy && WYGLADY[w.id] && !["skrzynia", "mimik", "kamien"].includes(WYGLADY[w.id][0]) && (WYGLADY[w.id][0] !== "czlowiek" || DZICY_LUDZIE.includes(w.id));
// Od tych poziomów bestia przybiera większą postać. Każda przemiana dodaje do ataku, a ostatnia także rani sąsiadów.
const PRZEMIANY = [{ od: 1, znak: "", atak: 1, skala: 1 }, { od: 12, znak: " II", atak: 1.25, skala: 1.2 }, { od: 24, znak: " III", atak: 1.6, skala: 1.42 }];
const przemiana = (b2) => PRZEMIANY.findLast((p) => b2.poziom >= p.od);
const ROZKAZY = {
  towarzysz: { ikona: "🐾", nazwa: "Idź ze mną", opis: "Bije tych, którzy już walczą." },
  atakuj: { ikona: "⚔️", nazwa: "Atakuj", opis: "Rzuca się na twój cel, nawet gdy jeszcze śpi. Bije o 15% mocniej." },
  bron: { ikona: "🛡️", nazwa: "Broń mnie", opis: "Nie odchodzi od ciebie i bierze na siebie 20% obrażeń." },
};
const rozkazBestii = () => (ROZKAZY[postac.rozkaz] ? postac.rozkaz : "towarzysz");
function wydajRozkaz(id) {
  if (!mojaBestia()) return void (odmieniec() && dziennik("Żadna bestia nie idzie teraz z tobą.", "#ffd8a0"));
  const lista = Object.keys(ROZKAZY); postac.rozkaz = id || lista[(lista.indexOf(rozkazBestii()) + 1) % lista.length];
  const r = ROZKAZY[postac.rozkaz]; napisNad(bestia || bohater, `${r.ikona} ${r.nazwa}!`, "#c8ff7a", 18); zagrajDzwiek("moneta");
}
// Kogo ma teraz bić bestia.
function celBestii(s) {
  const r = rozkazBestii();
  if (r === "atakuj" && cel && !cel.martwy && !cel.schowany && odleglosc(cel, bohater) < 15) return cel;
  return r === "bron" ? wrogowie.filter((w) => !w.martwy && w.stan === "goni" && odleglosc(w, bohater) < 5.5).sort((x, y) => odleglosc(x, s) - odleglosc(y, s))[0] || null : najblizszy(11, s);
}
const oslonaBestii = () => (bestia && rozkazBestii() === "bron" && odleglosc(bestia, bohater) < 7 ? 0.8 : 1);
const miejscaWLegowisku = () => (stopienOdmienca()?.miejsca || 0) + (odmieniec() && postac.decyzje.odmieniec === "droga" ? 2 : 0);
const potrzebneSzczescie = (w) => OSWAJANIE.rodzaje[w.rodzaj].szczescie * (1 + w.poziom / 250);
function szansaOswojenia(w) {
  const r = szczescie() / potrzebneSzczescie(w);
  return r < 0.5 ? 0 : Math.min(OSWAJANIE.maks, 0.5 * r ** 1.5 * (0.5 + 0.5 * (1 - w.zycie / w.maks)) * (w.ogluszony > 0 ? 1.4 : 1));
}
function oswojObok() {
  if (!odmieniec() || wyprawa?.krater || wyprawa?.tytan || wyprawa?.pojedynek || wyprawa?.weekend) return null;
  const w = wrogowie.filter((x) => x.zycie < x.maks * OSWAJANIE.zycie && !(x.nieufny > czasGry) && daSieOswoic(x) && odleglosc(x, bohater) < x.r + OSWAJANIE.zasieg).sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater))[0];
  if (!w) return null;
  const szansa = szansaOswojenia(w);
  if (postac.bestie.length >= miejscaWLegowisku()) return { opis: "🐾 Legowisko pełne", zrob: () => dziennik("Legowisko jest pełne. Wypuść jedną bestię w oknie „Pupil”.", "#ff9a8a") };
  return { opis: `🐾 Oswój: ${w.nazwa} (${szansa ? procent(szansa) : `szczęście ${procent(szczescie())} z ${procent(potrzebneSzczescie(w) / 2)}`})`, zrob: () => sprobujOswoic(w) };
}
function sprobujOswoic(w) {
  if (!daSieOswoic(w) || w.nieufny > czasGry || postac.bestie.length >= miejscaWLegowisku()) return;
  const szansa = szansaOswojenia(w);
  if (!szansa) return dziennik(`Za mało szczęścia na: ${w.nazwa}. Daje je charyzma i premia „lepsze znaleziska”.`, "#ff9a8a");
  bohater.kat = katDo(bohater, w);
  if (Math.random() >= szansa) {
    w.nieufny = czasGry + OSWAJANIE.przerwa * (w.rodzaj === "boss" ? 2 : 1); w.zycie = Math.min(w.maks, w.zycie + w.maks * 0.15);
    napisNad(w, "nie ufa ci!", "#ff9a5a", 18); zagrajDzwiek("unik"); rozzlosc(w, bohater);
    return;
  }
  const { id, rodzaj, nazwa, x, y, z } = w;
  // Oswojony wróg znika jak pokonany, więc zaliczają się zadania, komnaty i doświadczenie.
  zabij(w); usunWroga(w);
  postac.bestie.push({ id, rodzaj, poziom: 1, dosw: 0 }); postac.bestia = postac.bestie.length - 1;
  usunBestie(); ruszBestie(0); if (bestia) Object.assign(bestia, { x, z });
  unoszace(x, y, z, "trucizna", 40, 1.2); pierscien(x, z, 4, "trucizna", 0.8); zagrajDzwiek("zwyciestwo");
  oglos(`🐾 ${nazwa} idzie za tobą`, "Pierwszy, kto się nie bał. Bestie są w oknie „Pupil”.");
  przeliczPostac(); zapiszGre(); sprawdzOsiagniecia();
}
const mojaBestia = () => postac.bestie[postac.bestia] || null;
const silaBestii = (b2) => (OSWAJANIE.rodzaje[b2.rodzaj]?.atak || 0) * (1 + (b2.poziom - 1) * OSWAJANIE.wzrost) * przemiana(b2).atak * (1 + premia("silaBestii"));
const nazwaBestii = (b2) => b2.imie || gatunekBestii(b2);
const gatunekBestii = (b2) => (b2.rodzaj === "elita" ? "Herszt: " : "") + PRZECIWNICY[b2.id].nazwa + przemiana(b2).znak;
function naukaBestii(w) {
  const b2 = mojaBestia();
  if (!b2 || b2.poziom >= OSWAJANIE.maksPoziom) return;
  b2.dosw += { boss: 25, elita: 5 }[w.rodzaj] || 1;
  while (b2.poziom < OSWAJANIE.maksPoziom && b2.dosw >= OSWAJANIE.prog(b2.poziom)) { b2.dosw -= OSWAJANIE.prog(b2.poziom); b2.poziom++; dziennik(`🐾 ${nazwaBestii(b2)}: poziom ${b2.poziom}!`, "#c8ff7a"); if (przemiana(b2).od === b2.poziom) przemienBestie(b2); }
}

function przemienBestie(b2) {
  const { x, z } = bestia || bohater, y = miejsce.wysokosc(x, z);
  usunBestie(); // nowy, większy model powstanie w następnej klatce
  slup(x, z, "trucizna", 1.6); unoszace(x, y, z, "trucizna", 50, 1.4); pierscien(x, z, 6, "trucizna", 0.9); wstrzasnij(0.4); zagrajDzwiek("zwyciestwo");
  oglos(`🐾 Przemiana: ${nazwaBestii(b2)}`, `Większa postać, cios ${procent(silaBestii(b2))} twojego ataku${b2.poziom >= PRZEMIANY[2].od ? ", a każde uderzenie rani też sąsiadów" : ""}.`);
}
let bestia = null, zegarOdmienca = 0; // model idący obok bohatera
function usunBestie() { if (bestia) scena.remove(bestia.model.grupa); bestia = null; }
function ruszBestie(dt) {
  if (!odmieniec()) return bestia ? usunBestie() : undefined;
  if ((zegarOdmienca -= dt) < 0) { zegarOdmienca = 1; if (!bohater.martwy) pilnujOdmienca(); }
  const b2 = mojaBestia();
  if (!b2 || !PRZECIWNICY[b2.id] || bohater.martwy || wWnetrzu()) return usunBestie();
  if (!bestia || bestia.ta !== b2 || bestia.miejsce !== miejsce) {
    usunBestie();
    const [budowa] = WYGLADY[b2.id], skala = Math.min(1.25, (PRZECIWNICY[b2.id].rozmiar || 1) * (b2.rodzaj === "elita" ? 1.2 : 1)) * (SKALE_BESTII[budowa] || 1) * przemiana(b2).skala;
    bestia = { ta: b2, miejsce, budowa, x: bohater.x - 1.4, z: bohater.z + 1.2, y: bohater.y, r: 0.45, kat: bohater.kat, atak: -1, ktory: 0, idzie: 0, przerwa: 0.5, blysk: 0, model: zbudujModel(b2.id, WYGLADY[b2.id], skala) };
    scena.add(bestia.model.grupa);
  }
  const dom = { x: bohater.x - Math.sin(bohater.kat + 0.8) * 2.1, z: bohater.z - Math.cos(bohater.kat + 0.8) * 2.1 }, [cecha, ile] = CECHY_BESTII[bestia.budowa] || [];
  const p = przemiana(b2);
  if (p.znak && Math.random() < dt * (p.od > 12 ? 9 : 4)) czastka(bestia.x + (Math.random() - 0.5) * 1.2, bestia.y + Math.random() * 1.4, bestia.z + (Math.random() - 0.5) * 1.2, 0, 0.9, 0, p.od > 12 ? "#e8ff8a" : "#8ad84a", 0.8, -0.3);
  ruszSojusznika(bestia, dt, dom, OSWAJANIE.tempo, (w) => {
    const d = silaAtaku() * silaBestii(b2) * (rozkazBestii() === "atakuj" ? 1.15 : 1);
    if (p.od > 12 && cecha !== "rani też sąsiadów") for (const x of wrogowWokol(w.x, w.z, 3)) if (x !== w) zran(x, d * 0.4, "#c8ff7a");
    if (cecha === "zatruwa") { w.trucizna = 4.5; w.truciznaIle = Math.max(w.truciznaIle || 0, d * ile); }
    else if (cecha === "ogłusza" && Math.random() < ile && !(w.odporny > 0) && !["odlamek", "boss"].includes(w.rodzaj)) { w.ogluszony = 1; w.odporny = 6; przerwijZamach(w); }
    else if (cecha === "rani też sąsiadów") for (const x of wrogowWokol(w.x, w.z, 3)) if (x !== w) zran(x, d * ile, "#c8ff7a");
    zran(w, d, "#c8ff7a");
  }, celBestii);
}

function rysujBestie() {
  if (!odmieniec()) return [];
  const kafle = postac.bestie.map((b2, i) => {
    const idzie = postac.bestia === i, [cecha] = CECHY_BESTII[WYGLADY[b2.id]?.[0]] || [];
    let pewny = false;
    const wypusc = guzik("Wypuść", () => { if (!pewny) { pewny = true; wypusc.textContent = "Na pewno?"; return; } const teraz = mojaBestia(); postac.bestie.splice(i, 1); postac.bestia = postac.bestie.indexOf(teraz); if (idzie) postac.bestia = -1; poZmianie(); }, false, "usun");
    const imie = el("input"), dalej = PRZEMIANY.find((p) => p.od > b2.poziom); imie.type = "text"; imie.maxLength = 18; imie.placeholder = "Nadaj imię"; imie.value = b2.imie || ""; imie.setAttribute("aria-label", `Imię bestii: ${gatunekBestii(b2)}`);
    imie.onchange = () => { b2.imie = imie.value.trim(); poZmianie(); };
    return el("div", "", "kafel" + (idzie ? " mam" : ""), [el("strong", `🐾 ${nazwaBestii(b2)}, poziom ${b2.poziom}`), b2.imie ? el("small", gatunekBestii(b2)) : null, imie, el("small", dalej ? `Przemiana na ${dalej.od}. poziomie` : "Najwyższa postać"), el("small", `Potęga: ${OSWAJANIE.rodzaje[b2.rodzaj].opis}. Cios: ${procent(silaBestii(b2))} twojego ataku${cecha ? `, ${cecha}` : ""}`),
      el("small", b2.poziom < OSWAJANIE.maksPoziom ? `Do awansu: ${OSWAJANIE.prog(b2.poziom) - b2.dosw} (wróg 1, herszt 5, boss 25)` : "Najwyższy poziom"),
      el("div", "", "rzad", [guzik(idzie ? "Zostań w legowisku" : "Chodź ze mną", () => { postac.bestia = idzie ? -1 : i; poZmianie(); }), wypusc])]);
  });
  return [el("h3", `Oswojone bestie (${postac.bestie.length} z ${miejscaWLegowisku()})`),
    el("p", `Osłab potwora poniżej ${procent(OSWAJANIE.zycie)} życia, podejdź i naciśnij ${nazwaKlawisza("KeyE")}. Im mniej ma życia, tym łatwiej, a ogłuszony ufa szybciej. Ludzi, Odłamków i bossów świata oswoić się nie da.`),
    el("p", `Twoje szczęście: ${procent(szczescie())}. Dają je charyzma i „lepsze znaleziska”. Potrzeba co najmniej: ${Object.values(OSWAJANIE.rodzaje).map((r) => `${r.opis} ${procent(r.szczescie / 2)}`).join(", ")}, a z poziomem potwora trochę więcej.`, "ciche"),
    ...(mojaBestia() ? [el("h3", `Rozkaz (${nazwaKlawisza("KeyU")})`), el("div", "", "wybor", Object.entries(ROZKAZY).map(([id, r]) => { const b2 = guzik(`${r.ikona} ${r.nazwa}`, () => { wydajRozkaz(id); poZmianie(); }); b2.setAttribute("aria-pressed", rozkazBestii() === id); return b2; })), el("p", ROZKAZY[rozkazBestii()].opis, "ciche")] : []),
    kafle.length ? el("div", "", "kafle", kafle) : el("p", "Legowisko jest puste.", "ciche"), el("h3", "Pupil")];
}
