// Loch pamięta wizyty (postac.ukonczone[loch]): po kilku przejściach ma więcej sal, wracają weterani, a w salach leżą kartki z jego historii.
// postac.historie[loch]: ile kartek (0–3) już znaleziono. Kartka nr n czeka, gdy loch ukończono przynajmniej n razy.

const HISTORIE = {
  krypta: ["Kamieniarz zapisał: „Zbudowaliśmy ją dla trzydziestu. Zamówiono drzwi, które zamykają się od zewnątrz”.", "Orki trafiły tu przypadkiem, szukając schronienia przed deszczem. Usłyszały głos z dołu i już nie wyszły.", "Na ostatniej płycie ktoś wyrył: „Nie budźcie nas dla smoka. Obudźcie nas, gdy przegra”."],
  jaskinia: ["Pierwszy pająk był wielkości dłoni. Dzieci z Rozdroża nosiły mu okruchy i nazwały Prząśniczką.", "Gdy Prząśniczka urosła, dzieci przestały przychodzić. Czekała przy wejściu trzy zimy.", "W najstarszym kokonie nie ma nikogo. Jest w nim mały wełniany szalik, zrobiony z pajęczej nici."],
  swiatynia: ["Kapłani przyrzekli wodzie, że nigdy jej nie okłamią. Dotrzymali słowa przez sto lat.", "W roku suszy najstarszy kapłan powiedział rzece, że ludzie jej już nie potrzebują. Chciał ją pocieszyć.", "Rzeka uwierzyła i przyszła się pożegnać. Tak zatonęła świątynia."],
  kuznia: ["Mistrz Kuźni nie umiał zrobić miecza. Robił tylko dzwonki, garnki i podkowy na szczęście.", "Smok zapytał go, co by wykuł, gdyby nikt nie mógł mu przeszkodzić. Mistrz myślał nad odpowiedzią całą noc.", "Pod paleniskiem leży ostatni dzwonek. Wciąż dzwoni, gdy ktoś mówi prawdę."],
  twierdza: ["Twierdzę zbudowano, żeby bronić smoka przed ludźmi, a nie ludzi przed smokiem.", "Dowódca pisał do króla: „On tylko śpi. Proszę przestać przysyłać rycerzy”.", "Ostatni list wrócił nieotwarty. Dowódca zostawił bramę uchyloną i poszedł spać obok smoka."],
  lodowiec: ["Tu zamarzło pierwsze echo. Pasterz krzyknął imię żony, a góra nie oddała mu ani litery.", "Ludzie przychodzili kruszyć lód i słuchać. Czasem z bryłki wypadało cudze „dzień dobry”.", "Najgłębiej leży krzyk tak stary, że nikt nie zna tego języka. Brzmi jak czyjś śmiech."],
  las: ["Drzewa uczyły się mówić od wędrowców. Najpierw umiały tylko pytać o drogę.", "Pradąb słyszał każdą kłótnię pod swoimi gałęziami. Po czterystu latach poprosił o ciszę.", "Pod korzeniami ktoś zakopał fujarkę. Ziemia nad nią jest co rano świeżo wyrównana."],
  biblioteka: ["Regulamin, punkt pierwszy: książki wolno czytać na głos. Punkt pierwszy skreślono.", "Arcybibliotekarz znalazł w katalogu własne nazwisko, a przy nim datę zwrotu.", "Imię Króla jest zapisane na zakładce, nie w książce. Ktoś używał jej do kucharskiej."],
  tron: ["Król miał kiedyś najgłośniejszy śmiech w całym królestwie. Służba słyszała go w piwnicach.", "Po śmierci córki kazał uciszyć dzwony. Potem ptaki. Potem wszystkich.", "Za tronem stoi małe krzesło. Kurz omija je szerokim kołem."],
  wydmy: ["Piasek był kiedyś szkłem, a szkło oknami miasta, które chciało widzieć wszystko.", "Mieszkańcy zobaczyli w szybach swoich zmarłych i nie chcieli już patrzeć na nic innego.", "Ktoś w końcu rzucił kamieniem. Podobno był to najszczęśliwszy dzień w dziejach miasta."],
  ogrody: ["Ogrodniczka zaczęła od jednej cebulki. Posadziła ją dla brata.", "Wiosną wyrósł kwiat i powiedział „dziękuję”. Nie głosem brata, ale i tak płakała ze szczęścia.", "W rogu jest pusta grządka. Na tabliczce napisała własne imię i słowo „później”."],
  zegar: ["Zegarmistrz spóźnił się raz w życiu, o jedną minutę. Nie powiedział nikomu, na co.", "Zbudował zegar tak wielki, żeby tę minutę odkręcić. Zębatki kręcą się w dobrą stronę tylko nocą.", "Na odwrocie tarczy widać rysę paznokcia: „Zdążyłem. I tak nie poczekała”."],
  pustka: ["Zanim był świat, było pytanie. Nikt nie wie, kto je zadał.", "Pierwszy Głos odpowiedział, zanim zrozumiał, o co chodzi. Dlatego świat jest trochę krzywy.", "Pytanie wciąż tu jest. Brzmi: „Nie smutno ci samemu?”"],
  ksiezyc: ["Księżyc miał dwie strony i obie się lubiły. Wymieniały listy przez kratery.", "Kiedy pękł, listy zostały w połowie drogi. Krążą do dziś i czasem spadają jako kamienie.", "Na jednym z nich widać adres: „Do Ciebie, po drugiej stronie”. Koperta jest otwarta."],
  huta: ["Kowal Słońca był zwykłym latarnikiem. Pilnował, żeby nikt nie szedł po ciemku.", "Gdy gwiazdy zaczęły gasnąć, przetopił pierwszą, żeby uratować resztę. Potem drugą.", "Zapisał na ścianie liczbę gwiazd do uratowania. Codziennie ją poprawiał, zawsze na mniejszą."],
  komety: ["Ogon Świata łapie komety, żeby nie spadły na domy. Nikt mu za to nie podziękował.", "Śpi, bo we śnie nie czuje oparzeń. Pod łuskami ma ich tysiące.", "Raz przepuścił jedną, małą. Tam, gdzie spadła, stoi dziś Rozdroże."],
  korona: ["Astra bała się ciemności od urodzenia, a urodziła się pierwszą nocą świata.", "Inne gwiazdy świeciły jej po kolei, żeby mogła zasnąć. Żadna nie powiedziała, że też się boi.", "W koronie jest jedno puste miejsce. Zostawiła je dla kogoś, kto przyjdzie bez lampy."],
  rafa: ["Dzwony biły na alarm, gdy przyszła fala. Dzwonnik dzwonił jeszcze długo pod wodą.", "Pierwszy dzwon wyłowił z litości. Drugi, żeby pierwszy nie był sam.", "Pod największym dzwonem mieszka śpiewający krab. Dzwonnik udaje, że go nie słyszy."],
  wraki: ["Dziennik pokładowy: „Niebo zgasło. Załoga pyta o kurs. Powiedziałem, że go znam”.", "„Widzimy światła pod wodą. Nikt nie chciał powiedzieć tego pierwszy, więc powiedziałem ja”.", "Ostatnia strona: „Nie zawracamy, bo musiałbym przyznać, że skłamałem. Dobranoc, chłopcy”."],
  row: ["Kraken była opiekunką portu. Odprowadzała statki do latarni i machała im na pożegnanie.", "Latarnię zgaszono dla oszczędności. Kraken poszła szukać innego światła.", "Każda lampa na jej ramionach ma karteczkę z nazwiskiem. Chciała je kiedyś oddać."],
  tafla: ["Kiedy ktoś patrzy w wodę, woda też patrzy. Zwykle grzecznie odwraca wzrok.", "Arksi czekała, aż Iskra wróci się przejrzeć. Nauczyła się przez ten czas układać włosy.", "Na drugiej stronie tafli ktoś napisał palcem: „Tu też jest niebo. Tylko nikt nie patrzy w dół”."],
  gniazdaBurz: ["Gromopióra wysiadywała jajo sto lat. Ogrzewała je błyskawicami, bo nic innego nie miała.", "Zbieracze piór przyszli nocą. Mówili potem, że w gnieździe nie było nic cennego.", "Skorupka leży tu nadal, pęknięta od środka. Może jednak ktoś z niej wyleciał."],
  mlyny: ["Młynarz mełł wiatr na sen. Worek wystarczał całej wyspie na miesiąc.", "Oddał ostatni worek chorej sąsiadce. Dla siebie nie zostawił ani garści.", "Od tamtej pory goni młyny, żeby zdążyć przed nocą. Noc była już tysiące razy."],
  porzucone: ["Na każdym stole stoi talerz. Zupa wystygła, ale nikt nie śmiał jej wylać.", "Gospodyni zna wszystkie imiona. Powtarza je przy zapalaniu świec, od najmłodszego.", "Pod wycieraczką jest klucz i kartka: „Gdybyśmy się spóźnili, wejdź i rozgość się”."],
  okoCyklonu: ["Wyspy trzymały się kiedyś same. Przestały, gdy ludzie zaczęli się na nich kłócić, która jest wyżej.", "Ktoś podniósł ręce i powiedział: „Tylko na chwilę, zaraz mnie zmienicie”.", "Lista zmian wisi na słupie. Jest na niej jedno nazwisko, wpisane trzysta razy tą samą ręką."],
};
const PAMIEC = { sale: [3, 7], weterani: [2, 6], szansaWeterana: [0.35, 0.7], premia: { zycieProc: 0.004, zdobycz: 0.01 } };
OSIAGNIECIA.historie = { ikona: "📖", nazwa: "Mury mają uszy", opis: "Poznaj całą historię dziesięciu lochów", warunek: (p) => Object.values(p.historie || {}).filter((n) => n >= 3).length >= 10 };
ZRODLA_PREMII.push((dodaj) => { const n = Object.values(postac.historie || {}).filter((x) => x >= 3).length; if (n) dodaj(PAMIEC.premia, n); });

const wizyty = (loch) => postac.ukonczone[loch] || 0;
const progPamieci = (progi) => (zwyklaDroga() ? progi.filter((p) => wizyty(wyprawa.loch) >= p).length : 0);
const dodatkoweSale = () => progPamieci(PAMIEC.sale);
const znaneKartki = (loch) => postac.historie?.[loch] || 0;

// Woła to wejdzDoKomnaty na piętrach z labiryntem, po zaludnieniu.
function przygotujPamiec(u, poziom, sila) {
  if (!zwyklaDroga()) return;
  const los = losKomnaty(83), stopien = progPamieci(PAMIEC.weterani), sale = u.sale.filter((s) => s !== u.start && s !== u.koniec && !zaKrata(s));
  if (stopien && sale.length && !["spiacy", "ucieczka"].includes(miejsce.przygoda?.rodzaj) && los() < PAMIEC.szansaWeterana[stopien - 1]) {
    const s = zListy(sale, los), m = mieszkancy(wyprawa.loch), w = dodajWroga(m[2] || m[1], s.x, s.z, poziom, { rodzaj: "elita", sila: sila * (stopien > 1 ? 1.15 : 1) });
    wypchnij(w, 0.9); Object.assign(w, { nazwa: `Weteran: ${PRZECIWNICY[w.id].nazwa}`, tlo: true, weteran: true, gromada: "sala" + s.nr, domX: w.x, domZ: w.z });
  }
  const nr = znaneKartki(wyprawa.loch) + 1;
  if (nr > 3 || wizyty(wyprawa.loch) < nr || wyprawa.kartka || !HISTORIE[wyprawa.loch]) return;
  for (const s of sale.map((x) => [los(), x]).sort((x, y) => x[0] - y[0]).map(([, x]) => x)) {
    const q = punktyWSali(u, s, 1, los, 0)?.[0]; if (!q) continue;
    const b2 = new Bryla(), sw = new Bryla();
    b2.dodaj(walec(0.5, 0.7, 1, 8), "#6d6880", [0, 0.5, 0]); sw.dodaj(kostka(0.7, 0.06, 0.9), "#fff0c0", [0, 1.12, 0], [0.3, 0.3, 0]);
    const g = dodajTlo(b2, sw); g.position.set(q.x, 0, q.z); miejsce.kartka = { x: q.x, z: q.z, nr, g };
    break;
  }
}
function kartkaObok() {
  const k = miejsce.kartka;
  return k && !k.wzieta && odleglosc(k, bohater) < 2.6 ? { opis: "Przeczytaj kartkę", zrob: () => wezKartke(k) } : null;
}
function wezKartke(k) {
  if (k.wzieta) return;
  const { loch } = wyprawa;
  k.wzieta = true; k.g.children[1].visible = false; wyprawa.kartka = true; if (postac.trwa) postac.trwa.kartka = true;
  (postac.historie ||= {})[loch] = k.nr; dajDoswiadczenie(progPoziomu() * 0.03);
  zagrajDzwiek("wspomnienie"); rozprysnij(k.x, 1.2, k.z, "swiatlo", 22, 3);
  const cala = k.nr >= 3; if (cala) przeliczPostac();
  sprawdzOsiagniecia(); zapiszGre();
  pokazRozmowe(`📖 ${LOCHY[loch].nazwa}: kartka ${k.nr} z 3`, [HISTORIE[loch][k.nr - 1], cala ? el("p", "Znasz już całą historię tego miejsca. Na stałe: życie +0,4% i zdobycz +1%.", "nagroda") : el("p", "Następna kartka znajdzie się po kolejnym ukończeniu tego lochu.", "ciche")], []);
}
function pokazHistorie(loch) {
  pokazRozmowe(`📖 Historia: ${LOCHY[loch].nazwa}`, HISTORIE[loch].slice(0, znaneKartki(loch)), [["Wróć do bramy", () => rozmowaBrama(loch)]]);
}
// Zdanie w rozmowie przy bramie.
function opisPamieci(loch) {
  const n = wizyty(loch), k = znaneKartki(loch);
  if (!n) return null;
  const zmiany = [n >= PAMIEC.sale[0] && "piętra urosły", n >= PAMIEC.weterani[0] && "czekają weterani", k < 3 && n > k && "leży tu nieznana kartka z historii"].filter(Boolean);
  return el("p", `🧠 Ten loch cię pamięta. Ukończenia: ${n}, kartki historii: ${k} z 3.${zmiany.length ? ` Co nowego: ${zmiany.join(", ")}.` : ""}`, "ciche");
}
