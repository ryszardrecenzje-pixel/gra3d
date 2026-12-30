// Zadania sołtys Bogny, wątki innych mieszkańców i zlecenia tropicielki. Cele, które stoją w świecie (ślady, wozy, obozy), obsługuje cele.js.

const KRAINY = { poludnie: "☀️ Południe", polnoc: "❄️ Północ", zaswiaty: "🌌 Zaświaty", gwiazdy: "🌠 Gwiazdy", glebia: "🌊 Głębia" };
const KLUCZ_KRAINY = { polnoc: "twierdza", zaswiaty: "tron", gwiazdy: "pustka", glebia: "korona" }; // loch, którego ukończenie otwiera krainę
const MIASTA = { poludnie: "Rozdroże", polnoc: "Ostatni Ogień", zaswiaty: "Przystań Dusz", gwiazdy: "Latarnia", glebia: "Podzwonie" };
const krainaLochu = (id) => LOCHY[id].kraina || "poludnie";
const krainaOtwarta = (kraina) => KRAINY_DODATKU.includes(kraina) ? dodatekOtwarty() : !KLUCZ_KRAINY[kraina] || przeszedl(KLUCZ_KRAINY[kraina]);
const strefyKrainy = (kraina) => wszystkieLochy().filter((id) => krainaLochu(id) === kraina);
// Zwykli mieszkańcy strefy, od najsłabszego.
const mieszkancy = (id) => [...new Set(LOCHY[id].pokoje.slice(0, -1).flat().filter((x) => x !== "skarb"))].sort((x, y) => PRZECIWNICY[x].doswiadczenie - PRZECIWNICY[y].doswiadczenie);
const bossLochu = (id) => LOCHY[id].pokoje.at(-1);

// Rodzaje celów: wrog, odlamek, dowolny, loch oraz te z cele.js: zbierz, slad, eskorta, obrona, elita (rzadki wróg).
const zbierz = (id, ile, nazwa, ikona) => ({ typ: "zbierz", co: id, ile, nazwa, ikona });
const slady = (id, nazwa, teksty) => ({ typ: "slad", co: id, ile: teksty.length, nazwa, teksty });
const eskorta = (id, kto, wyglad) => ({ typ: "eskorta", co: id, ile: 1, nazwa: `Odprowadź: ${kto}`, kto, wyglad });
const obrona = (id, co) => ({ typ: "obrona", co: id, ile: 1, nazwa: `Obroń: ${co}`, kto: co });
const wrog = (co, ile) => ({ typ: "wrog", co, ile });
const odlamek = (id, ile = 2) => ({ typ: "odlamek", co: id, ile });

// Dwa zadania na strefę: [nazwa, tekst, cele, podziękowanie]. Trzecim jest zawsze loch.
const ZADANIA_STREF = {
  krypta: [["Ktoś chodzi nocą", "W trzy noce zniknęło pięć osób. Piekarka, dwóch braci, kowalczyk i mała Hela. Coś zostawia ślady przy starej krypcie. Zobacz, co to za stopy, i pozbądź się szczurów, bo nocą rozgryzają nam worki.", [slady("krypta", "Ślady przy krypcie", ["Odciski bosych stóp, wielkich jak chleb. Orki. Ale szły równo, w szeregu, jakby ktoś je prowadził.", "Dziecięcy bucik. W środku kamyk, żeby rodzice wiedzieli, którędy szła. Mądra ta Hela.", "Na kamieniu wydrapane jedno słowo: „smok”. Pod spodem mniejsze: „śpi”."]), wrog("szczur", 6)], "„Śpi? Skoro smok śpi, to kto wydaje rozkazy?” Bogna długo patrzy w ogień."],
    ["Kamień, który szepcze", "Z nieba spadł kamień i od tej pory szkielety nie chcą leżeć. Mówią na to Odłamek Głosu. Rozbij go, zanim obudzi cały cmentarz.", [odlamek("krypta", 1), wrog("szkielet", 5)]]],
  jaskinia: [["Wóz do Zielonej Doliny", "Kupiec Jarema wysyła jedzenie do ludzi za jaskinią, ale nikt nie chce jechać. Pajęczyny wiszą nad drogą jak pranie. Idź przy wozie i nie daj go ruszyć.", [eskorta("jaskinia", "wóz z chlebem", "woz")], "„Dojechali! Jarema mówi, że woźnica całą drogę śpiewał ze strachu. Podobno nawet ładnie.”"],
    ["Srebrna nić", "Zielarka mówi, że z pajęczego jedwabiu zrobi opatrunki dla rannych. A Odłamek w tej okolicy trzeba rozbić i tak.", [zbierz("jaskinia", 5, "Kłębek srebrnej nici", "🧵"), odlamek("jaskinia", 1)]]],
  swiatynia: [["Modlitwy spod wody", "Rybacy słyszą śpiew z zatopionej świątyni. Jeden z nich, stary Wacek, zapisał słowa. Znajdź trzy kamienne tablice i porównaj.", [slady("swiatynia", "Kamienne tablice", ["„Panie głębin, daj, by spał jeszcze sto lat”. O kogo oni się modlili?", "„Smok nie jest strażnikiem skarbu. Smok jest strażnikiem snu”. Ostatnie słowo podkreślone dwa razy.", "Tablica pęknięta na pół. Zostało tylko: „…a jeśli go zabijecie, niech wam wybaczą ci, którzy przyjdą po nas”."]), wrog("topielec", 6)], "„Nie podoba mi się to” mówi Bogna. „W każdej bajce, jaką znam, smok jest tym złym. A co, jeśli bajkę pisał ktoś, kto nie zapytał?”"],
    ["Czysta woda", "Odłamki wpadły do źródeł i woda smakuje jak sen, z którego nie można się obudzić. Rozbij je oba.", [odlamek("swiatynia")]]],
  kuznia: [["Kto kuje nocą", "Młoty w kuźni biją, choć wszyscy kowale dawno nie żyją. Dobromir prosi: przynieś mu próbki żużlu, a powie, dla kogo ta stal.", [zbierz("kuznia", 6, "Grudka żarowego żużlu", "🪨"), wrog("zarowy", 6)], "„Ta stal jest za miękka na wojnę” mówi Dobromir. „Takie zbroje robi się dla strachów na wróble. Żeby stały i wyglądały.”"],
    ["Ostatni dom przed kuźnią", "Rodzina Wita nie chce opuścić domu, bo Wit miał wrócić na kolację. Osiem lat temu. Nie namówię ich. Możesz ich tylko obronić.", [obrona("kuznia", "dom Wita")], "Matka Wita nakrywa do stołu dla jednej osoby więcej. Dla ciebie. „Zjedz, póki ciepłe.”"]],
  twierdza: [["Posłaniec z białą flagą", "Upadły rycerz stanął pod bramą i prosił, żeby go nie zabijać. Mówi, że wie, którędy wejść do twierdzy. Odprowadź go, a po drodze posłuchaj.", [eskorta("twierdza", "Rycerz Bez Herbu", "upadly")], "Rycerz oddaje ci hełm. „Służyłem mu z własnej woli” mówi. „Ktoś musiał pilnować, żeby nikt go nie obudził. Teraz to już wasza sprawa.”"],
    ["Popiół na wietrze", "Żeby podejść pod twierdzę, trzeba oślepić strażników. Rozbij Odłamki i przepędź czarnoksiężników, którzy z nich czytają.", [odlamek("twierdza"), wrog("czarnoksieznik", 4)]]],
  lodowiec: [["Chowany", "Tutejsze dzieci pokazały mi na migi, że ktoś zaprasza je do zabawy na lodowcu. Trójka poszła i nie wróciła. Szukaj śladów, zanim zasypie je śnieg.", [slady("lodowiec", "Ślady na śniegu", ["Trzy pary małych stóp i jedna para wielkich, bosych. Ktoś szedł za nimi i osłaniał je od wiatru.", "Rękawiczka na gałęzi, tak żeby było ją widać. Obok w śniegu narysowany uśmiech.", "Igloo. W środku troje dzieci śpi pod futrami. Nad nimi z lodu wyrzeźbione gwiazdki. Ktoś pilnuje ich snu."]), wrog("wilkLodowy", 6)], "„To nie potwór je zabrał” szepcze Bogna. „To ktoś, kto się o nie boi. Nie wiem, co gorsze.”"],
    ["Głosy w lodzie", "Kiedy przyłożysz ucho do lodu, słychać rozmowy. Tak brzmią Odłamki. Rozbij je, może wtedy ludzie odzyskają choć szept.", [odlamek("lodowiec")]]],
  las: [["Las, który przestał szumieć", "Leśniczy Bór zaginął, a jego chaty strzegą teraz drzewa. Zbierz szyszki nasłuchu, to takie, w których słychać las sprzed ciszy. Może coś powiedzą.", [zbierz("las", 6, "Szyszka nasłuchu", "🌰"), wrog("ciern", 6)], "Z szyszek słychać siekierę, śmiech i męski głos: „Dobrze, dobrze, tej nie zetnę”."],
    ["Droga do Ostatniego Ognia", "Do miasta idzie grupa uciekinierów, a za nimi upiory. Rozbili obóz przy lesie i dalej nie dadzą rady. Pomóż im przetrwać.", [obrona("las", "obóz uciekinierów")], "Najstarsza z uciekinierek nie ma głosu. Bierze twoją dłoń i pisze na niej palcem: „dziękuję”."]],
  biblioteka: [["Spis nieobecnych", "Bibliotekarz zabiera głosy i zapisuje je jak książki. Muszą być gdzieś karty katalogowe. Znajdź je, zanim Szeptacze je zjedzą.", [slady("biblioteka", "Karty katalogowe", ["„Śmiech, kobiecy, szczery. Rok 214. Półka: rzadkie”.", "„Kłótnia małżeńska, zakończona pocałunkiem. Wypożyczona 0 razy”.", "„Głos króla. Jedyny egzemplarz. NIE UDOSTĘPNIAĆ. Oddany dobrowolnie”."]), wrog("ksiazka", 6)], "„Dobrowolnie” powtarza Bogna. „Sto lat straszyliśmy nim dzieci, a on to zrobił dobrowolnie.”"],
    ["Atrament, który nie schnie", "Tekst znika bez specjalnego atramentu, a bez niego nie odczytamy imienia Króla. Atrament rośnie. Nie pytaj, zobaczysz.", [zbierz("biblioteka", 5, "Atramentowy grzyb", "🍄"), odlamek("biblioteka", 1)]]],
  tron: [["Orszak bez orkiestry", "Bezimienni rycerze stoją w szeregach i czekają na rozkaz, którego nikt już nie może wydać. Przejdź przez nich do starej królowej. Chce zobaczyć męża.", [eskorta("tron", "Cień królowej Dobrawy", "duch")], "Cień dotyka zamkniętych drzwi. „Nie wejdę” mówi. „Ale niech wie, że przyszłam. Jak co wieczór.”"],
    ["Ostatnia cisza", "To już końcówka. Dwa Odłamki leżą tuż pod Tronem i dlatego cisza jest tam taka gęsta. Rozbij je. Potem zostanie tylko on.", [odlamek("tron"), wrog("kat", 4)]]],
  wydmy: [["Miasto pod szkłem", "Umarli idą przez wydmy i pukają od środka w szkło. Znajdź trzy progi i przeczytaj, co na nich napisano.", [slady("wydmy", "Szklane progi", ["„Usłyszałem mamę. Idę”.", "„Zawołał mnie tak, jak wołał mnie Karim. Karim nie żyje od lat. Nic to. Idę”.", "„Nie idźcie. To nie oni. To ktoś, kto nauczył się ich głosów, bo nie ma swojego”."]), wrog("skarabeusz", 6)], "„Ktoś, kto nie ma swojego głosu” powtarza Bogna. „Biedny. I straszny. Zwykle to idzie w parze.”"],
    ["Studnia Yusufa", "Przy ostatniej studni zostało kilka dusz, które nie chcą iść za Głosem. Skorpiony już je czują. Daj im czas.", [obrona("wydmy", "studnię Yusufa")]]],
  ogrody: [["Róże, które pamiętają", "W ogrodach każdy kwiat to ktoś. Zbierz opadłe płatki, póki ciepłe. Milan umie przewieźć nawet tak małych pasażerów.", [zbierz("ogrody", 7, "Ciepły płatek", "🌸"), wrog("cma", 6)], "Milan układa płatki na dnie łodzi. „Siedem osób” mówi. „I żadna nie narzeka na kołysanie.”"],
    ["Korzeń snu", "Odłamki zakopano w grządkach jak nawóz. Dlatego tu nikt się nie budzi. Wykop je. To znaczy: rozbij.", [odlamek("ogrody")]]],
  zegar: [["Zegarmistrz, który widział jutro", "Ślepy zegarmistrz chce odejść ze służby. Mówi, że widział, jak kończy się ta historia, i woli patrzeć na nią z daleka. Odprowadź go.", [eskorta("zegar", "Ślepy zegarmistrz", "zegarmistrz")], "„Nie powiem ci, jak się kończy” mówi zegarmistrz. „Powiem tylko, że warto pozbierać imiona.”"],
    ["Zgubione minuty", "Zegar kradnie minuty i chowa je w Odłamkach. Oddaj ludziom ich czas.", [odlamek("zegar"), wrog("sprezynowiec", 6)]]],
  pustka: [["Miejsce, którego nie ma", "W Pustce nie ma nic, a jednak ktoś zostawił w niej ślady. Idź tam, gdzie coś jest.", [slady("pustka", "Ślady w Pustce", ["Kubek. Jeszcze ciepły. Obok drugi, pusty, dla kogoś, kto nie przyszedł.", "Pierwsza kartka świata. Napisano na niej „niech będzie” i skreślono trzy poprzednie próby.", "Rysunek psa. Podpis: „to wyszło mi najlepiej”."]), wrog("oczko", 5)], "Bogna milczy, a potem pyta: „Czy my naprawdę idziemy zabić kogoś, kto narysował psa?”"],
    ["Ostatni mur", "Zapomniani zbierają się wokół Przystani. Jeśli wejdą, nie zostanie nikt, kto pamięta drogę. Trzymajcie się.", [obrona("pustka", "Przystań Dusz")]]],
  ksiezyc: [["Dwie połowy", "Księżyc pękł i jego okruchy spadają na drogi. Latarnia potrzebuje ich, żeby świecić dalej niż na trzy kroki.", [zbierz("ksiezyc", 7, "Okruch księżyca", "🌙"), wrog("kraterek", 6)], "Latarnia zapala się nowym światłem, chłodnym i cichym. „Teraz ktoś nas znajdzie” mówi Bogna."],
    ["Lunatyk na krawędzi", "Jeden z lunatyków nie walczy, tylko śni, że wraca do domu. Idzie po samej krawędzi. Przeprowadź go i nie budź.", [eskorta("ksiezyc", "Śniący Lunatyk", "lunatyk")], "Lunatyk staje pod drzwiami, których nie ma, i mówi przez sen: „Już jestem, kochanie”."]],
  huta: [["Rachunek za świt", "Hutnicy zapisują, ile nocy trwa każde uderzenie młota. Znajdź ich notatki. Musimy wiedzieć, ile świtów jeszcze zostało.", [slady("huta", "Notatki hutników", ["„Dzień 1: zgasła Mała Lira. Królowa prosiła, żeby robić to delikatnie”.", "„Dzień 40: Królowa siedzi przy piecu i śpiewa gwiazdom przed przetopem. Kołysankę, zawsze tę samą”.", "„Dzień 88: został jeden pusty kołnierzyk. Pytałem, dla kogo. Powiedziała: dla najmniejszej”."]), wrog("iskierka", 6)], "Iskra długo krąży nad ostatnią kartką. Pierwszy raz, odkąd ją znasz, nic nie mówi."],
    ["Żar w żyłach", "Odłamki wpadły do pieców i teraz huta śni na głos. Rozbij je, zanim obudzi się coś większego.", [odlamek("huta")]]],
  komety: [["Poczta na ogonach", "Młode komety gubią listy, które ludzie pisali do gwiazd. Setki życzeń. Pozbieraj, ile się da.", [zbierz("komety", 7, "List do gwiazdy", "✉️"), wrog("kometnik", 5)], "Pierwszy z brzegu: „Droga gwiazdo, spadłaś dziś za naszą stodołą. Mam nadzieję, że nic ci nie jest. Hela z Rozdroża”."],
    ["Żałobnicy", "Żałobnicy gwiazd chcą zgasić Latarnię, bo myślą, że tak będzie uczciwie: wszystkim po równo ciemno. Nie pozwól im.", [obrona("komety", "Latarnię")]]],
  korona: [["Ostatni astronom", "Nadworny astronom uciekł od Królowej z mapą nieba, zanim zgasła. Doprowadź go do schodów. Tylko on wie, co gdzie wisiało.", [eskorta("korona", "Nadworny astronom", "astronom")], "„Wszystko tu zapisałem” mówi. „Każdą gwiazdę. Tylko tej jednej nikt nigdy nie nadał imienia. Zostawiłem puste miejsce.”"],
    ["Dwa mrugnięcia", "Nad pałacem ktoś zapala i gasi światło. Raz, dwa. Przerwa. Raz, dwa. Rozbij Odłamki, które nas dzielą, i chodźmy tam.", [odlamek("korona"), wrog("gwardzista", 4)]]],
  rafa: [["Listy z dopiskiem", "Hela mówi, że listy wracają z morza z dopiskiem „A ja?”. Pozbieraj te, które utknęły na rafie. I przegoń kraby, bo tną koperty na konfetti.", [zbierz("rafa", 7, "Zwrócony list", "✉️"), wrog("pustelnik", 6)], "Bogna rozkłada listy na stole. Na każdym to samo pismo, od prawej do lewej. „Ktoś tam na dole bardzo chce dostać odpowiedź.”"],
    ["Fałszywa nuta", "Odłamki Głosu wpadły do dzwonów i teraz całe Podzwonie dzwoni na alarm o trzeciej w nocy. Rozbij je, zanim wszyscy osiwiejemy.", [odlamek("rafa"), wrog("topielica", 4)]]],
  wraki: [["Dziennik pokładowy", "Trzy statki, trzy dzienniki, jeden kurs: prosto na dno. Znajdź je. Chcę wiedzieć, za czym oni płynęli.", [slady("wraki", "Dzienniki okrętowe", ["„Mewa”, wpis ostatni: „Gwiazda jest coraz bliżej. Dziwne, że musimy patrzeć w dół”.", "„Stara Panna”, wpis ostatni: „Bosman mówi, że światło macha. Odmachaliśmy, żeby nie było niegrzecznie”.", "„Bezpowrotny”, wpis ostatni: „Kto pierwszy raz w życiu jest komuś potrzebny, ten nie zawraca”."]), wrog("majtek", 6)], "Bogna zamyka ostatni dziennik. „Nikt ich nie zwabił” mówi. „Ktoś się tylko ucieszył, że płyną.”"],
    ["Ostatni pasażer", "Jeden z harpunników rzucił harpun i chce do domu. Mówi, że żona czeka z obiadem. Od trzydziestu lat. Odprowadź go.", [eskorta("wraki", "Zmęczony harpunnik", "harpunnik")], "W progu stoi siwa kobieta. „Zupa wystygła” mówi. Potem długo nikt nic nie mówi, i dobrze."]],
  row: [["Kamyki Oli", "Nurkowie znaczyli drogę białymi kamykami. Bez nich nikt nie wróci z rowu. Pozbieraj te, które zniosło, i uważaj na ryby z latarniami, bo świecą tylko po to, żeby lepiej widzieć obiad.", [zbierz("row", 7, "Biały kamyk", "⚪"), wrog("lampionnica", 6)]],
    ["Światło z dołu", "Coś wychodzi z rowu i idzie na Podzwonie. Jeśli zbiją dzwon nad miastem, będziemy się wszyscy uczyć oddychać od nowa. Trzymaj ich z daleka.", [obrona("row", "dzwon Podzwonia")]]],
  tafla: [["Kto zaczął machać", "W pałacu do góry nogami ktoś zostawił ślady na suficie. Czyli na podłodze. Zobacz, kto tam mieszka, zanim zrobimy coś głupiego.", [slady("tafla", "Ślady po drugiej stronie", ["Pokój dziecka. Dwa łóżka. Jedno nigdy nie było używane, ale ktoś je codziennie ściele.", "Ściana pełna kresek. Tak liczy się dni. Kreski kończą się w noc, kiedy spadła gwiazda, i zaczynają od nowa.", "Lustro w lustrze. Podnosisz rękę. Odbicie podnosi ją odrobinę wcześniej."]), wrog("odbity", 6)], "„To nie jest potwór” mówi Bogna. „To ktoś, komu nikt nie powiedział dzień dobry.”"],
    ["Zanim stłucze się niebo", "Odłamki tkwią w tafli jak drzazgi i lustro pęka. Jeśli pęknie całe, nie będzie już z kim rozmawiać. Wyjmij je i idź tam.", [odlamek("tafla"), wrog("zwierciadlany", 4)]]],
  gniazdaBurz: [["Pióra na dachach", "Od tygodnia spada na nas pierze, a od każdego pióra strzelają iskry. Piekarka już dwa razy miała chleb przypalony z zewnątrz. Pozbieraj te pióra i przegoń jerzyki.", [zbierz("gniazdaBurz", 7, "Iskrzące pióro", "🪶"), wrog("jerzyk", 6)], "Bogna przeczesuje pióra palcami i włosy stają jej dęba. „Te burze nie są złe” mówi. „One są niewyspane.”"],
    ["Grzmot, który się zaciął", "W skałach utknęły Odłamki i grzmią w kółko to samo jedno słowo. Dzieci mówią, że to „przepraszam”. Rozbij je, niech wybrzmi do końca.", [odlamek("gniazdaBurz"), wrog("harpia", 4)]]],
  mlyny: [["Mąka, której nie ma", "Kto buduje pięć młynów i nie miele ani kilograma? Obejrzyj ślady przy młynach. Coś mi mówi, że to nie o chleb chodzi.", [slady("mlyny", "Ślady przy młynach", ["Worek podpisany „pszenica”. W środku karteczki, setki karteczek: „Jeszcze jeden dzień. Dasz radę”.", "Na żarnie wydrapane kreski, po dziesięć w rzędzie. Obok rysunek: dwie gwiazdki i ktoś duży, wszyscy trzymają się za ręce.", "Kubek po kawie. Obok drugi, ogromny jak wanna, nietknięty. Ktoś codziennie robi dwie."]), wrog("pacholek", 6)], "„Robi kawę komuś, kto nigdy nie przychodzi” mówi Bogna. „To nie jest wróg. To dobry sąsiad.”"],
    ["Fela wraca do domu", "Wnuczka młynarki Feli chce zobaczyć młyn babci. Droga prowadzi przez mosty, a pachołki ze słomy zaczepiają każdego. Odprowadź ją.", [eskorta("mlyny", "Wnuczka młynarki", "wnuczka")], "Dziewczyna dosypuje do worka garść mąki z kieszeni. „Wiatr dorzucił” mówi i mruga."]],
  porzucone: [["Siedem kluczy", "Na wycieraczkach leżą klucze, a zamków od nich nikt nie pamięta. Pozbieraj je. Jeśli dom ma klucz, to ma też kogoś, kto może wrócić.", [zbierz("porzucone", 7, "Klucz bez zamka", "🗝️"), wrog("okiennica", 6)]],
    ["Łańcuch, który trzyma miasto", "Kotwica nie spada tylko dlatego, że trzyma ją jeden łańcuch na jednym kołowrocie. I właśnie ktoś go nam odkręca. Leć tam, proszę, i nie pytaj, jak wysoko jesteśmy.", [obrona("porzucone", "kołowrót Kotwicy")]]],
  okoCyklonu: [["Co krzyczy wiatr", "Im bliżej oka, tym wyraźniej słychać słowa. Znajdź miejsca, gdzie wiatr zostawił ślady, i spisz mi, co mówi.", [slady("okoCyklonu", "Słowa wydmuchane w piasku", ["„Trzymam. Trzymam. Trzymam”. I tak przez całą plażę.", "„Czy ktoś widział małą, żółtą, bardzo głośną? Odpowiada na imię”. Dalej piasek jest rozmazany, jakby przejechano po nim rękawem.", "„Jeśli to czytasz, uważaj na głowę. Ja już nie daję rady”."]), wrog("podmuch", 6)], "Bogna czyta notatki dwa razy i zdejmuje okulary, żeby je wytrzeć. Nie nosi okularów."],
    ["Odłamki w dłoniach", "Odłamki Głosu wbiły mu się w palce i boli go przy każdym ruchu. Dlatego tak trzęsie. Wyjmij je, zanim pójdziesz porozmawiać.", [odlamek("okoCyklonu"), wrog("strazOka", 4)]]],
};
const ZADANIA = Object.keys(LOCHY).flatMap((id) => {
  const l = LOCHY[id], boss = PRZECIWNICY[bossLochu(id)].nazwa;
  return [...ZADANIA_STREF[id].map(([nazwa, tekst, cele, koniec], i) => ({ id: `${id}-${i + 1}`, strefa: id, nazwa, tekst, cele, koniec })),
    { id: id + "-3", strefa: id, nazwa: `${boss}`, tekst: `${l.wstep} Zejdź do lochu „${l.nazwa}” i zakończ to.`, cele: [{ typ: "loch", co: id, ile: 1 }], koniec: l.final, rzadkie: true }];
});

// ---------- Wątki innych mieszkańców ----------

// od: potrzebny poziom, po: loch, który trzeba ukończyć. wybor: [napis, decyzja, reputacja, odpowiedź].
const WATKI = {
  kupiec: { nazwa: "Złodziej miodu", od: 3, etapy: [
    { tekst: "Ktoś kradnie mi miód. Tylko miód! Złoto leży obok, nietknięte. To mnie obraża jako kupca. Zbadaj, kto to.", cele: [slady("krypta", "Klejące ślady", ["Kropla miodu na kamieniu. Obok odcisk wielkiej łapy i… stokrotka położona na przeprosiny.", "Pusty słoik, umyty. Ktoś odstawił go równo, etykietą do przodu.", "Nora. W niej stary ork parzy herbatę chorej wnuczce. Na kaszel daje jej miód."])] },
    { tekst: "I co? Kto to był? Mów śmiało, mam już przygotowane bardzo groźne przemówienie.", wybor: [["To chore dziecko. Daj im miodu.", "kupiecDobry", 8, "Kupiec długo mruczy, a potem pakuje sześć słoików. „Dla dziecka. A ork niech mi za to nosi skrzynie. Uczciwie płacę!”"], ["Nikogo tam nie było.", "kupiecSekret", 2, "„Hmm. A dlaczego pachniesz herbatą?” Mruga do ciebie. „Niech będzie. Ja też nic nie wiem.”"], ["To ork. Zrób z tym, co chcesz.", "kupiecZly", -8, "Straż wraca po godzinie. Nora jest pusta. Na progu leży tylko stokrotka."]] },
  ] },
  zielarka: { nazwa: "Chora studnia", od: 6, etapy: [
    { tekst: "Ludzie chorują od wody. Potrzebuję mięty wodnej na lekarstwo, a potem dowiem się, kto to zrobił. Niech lepiej ucieka.", cele: [zbierz("swiatynia", 6, "Mięta wodna", "🌿")] },
    { tekst: "Lekarstwo działa. Teraz idź w górę strumienia i zobacz, co tam cieknie.", cele: [slady("kuznia", "Brzeg strumienia", ["Woda jest rdzawa. Na brzegu leżą wiórki, świeże.", "Rynna z desek prowadzi wodę z kuźni prosto do strumienia. Dobra robota, równe gwoździe. Robota Dobromira."])] },
    { tekst: "To Dobromir?! Mówi, że bez wody z rynny nie wykuje broni na czas. Ja mówię, że bez czystej wody nie będzie komu jej nosić. Rozsądź nas.", wybor: [["Rynnę trzeba rozebrać.", "studniaMira", 5, "Mira ściska cię tak mocno, że trzeszczą ci żebra. Dobromir wzrusza ramionami: „Dobrze. Będę nosił wiadrami”. Mikstury będą tańsze."], ["Broń jest teraz ważniejsza.", "studniaDobromir", -3, "Dobromir kiwa głową, ale nie patrzy ci w oczy. Mira gotuje wodę dla całego miasta. Ulepszanie będzie tańsze."], ["Zbudujmy filtr z piasku i węgla.", "studniaRazem", 10, "Oboje patrzą na ciebie, potem na siebie. „Dlaczego sama na to nie wpadłam?” mówi Mira. „Bo krzyczałaś” mówi Dobromir."]] },
  ] },
  karczmarka: { nazwa: "Kołysanka bez końca", od: 12, etapy: [
    { tekst: "Moja babka śpiewała kołysankę o królu, który oddał głos. Pamiętam tylko pierwszą zwrotkę. Reszta jest gdzieś w ruinach, bo babka była stamtąd. Posłuchasz dla mnie kamieni?", cele: [slady("twierdza", "Śpiewające kamienie", ["Kamień nuci: „Śpij, bo smok czuwa, śpij, bo śpi król…”", "Kamień nuci: „…oddał swój głos, żeby zabrać ci ból…”", "Kamień nuci: „…a gdy ktoś imię wypowie mu znów, wróci do domu ostatnie ze słów”."])] },
    { tekst: "To nie jest kołysanka dla dzieci. To kołysanka dla NIEGO. Zaśpiewam ją dziś wieczorem całej karczmie. Naucz się jej. Może ci się przydać tam, na końcu.", wybor: [["Zaśpiewajmy razem.", "piesn", 5, "Śpiewacie. Najpierw dwoje, potem cała sala. Ktoś płacze w kufel. Kołysanka zostaje z tobą i kiedyś, na Tronie Ciszy, zrobi różnicę."]] },
  ] },
  budowniczy: { nazwa: "Most dla wszystkich", od: 16, etapy: [
    { tekst: "Stawiam most na skróty do kuźni. Z drewna, ale z sercem. Kłopot w tym, że coś mi nocą zjada belki. Popilnujesz?", cele: [obrona("kuznia", "most Gniewka")] },
    { tekst: "Stoi! Teraz trzeba mu nadać imię. Mosty z imieniem się nie walą, to udowodnione.", wybor: [["Most Heli, za kamyk w buciku.", "mostHela", 6, "Hela sama przecina wstążkę. Potem trzy razy przebiega przez most i ogłasza, że działa."], ["Most Gniewka.", "mostGniewko", 3, "Budowniczy robi się czerwony jak cegła. „E tam. No dobrze. Skoro nalegasz.”"], ["Most Pobierania Opłat.", "mostMyto", -6, "„To chyba nie jest imię” mówi Gniewko, ale stawia budkę. Co jakiś czas wpada ci trochę złota."]] },
  ] },
  tropicielka: { nazwa: "Biały wilk", od: 24, po: "twierdza", etapy: [
    { tekst: "Od dziesięciu lat tropię białego wilka. Zabił mi brata. Tak mi powiedziano. Dziś pierwszy raz znam miejsce. Idź przodem, ja zajdę go od tyłu.", cele: [{ typ: "elita", co: "lodowiec", ile: 1, wrog: "wilkLodowy", nazwa: "Osłab Białego Wilka", oszczedz: true }] },
    { tekst: "Leży i patrzy na mnie. Ma na szyi chustę mojego brata. Zawiązaną. Wilki nie wiążą chust. Mój brat ją zawiązał, bo… on go oswoił?", wybor: [["Opuść łuk. Wilk pilnował jego grobu.", "wilkZyje", 10, "Sawa siada w śniegu. Wilk kładzie jej łeb na kolanach. Siedzą tak do rana. Od dziś poluje się im we dwoje."], ["To nadal zabójca. Strzelaj.", "wilkMartwy", -8, "Strzała trafia. Potem Sawa znajduje jaskinię, a w niej ciepłe legowisko dla człowieka. Nie mówi już nic."]] },
  ] },
  przewoznik: { nazwa: "Pasażerka bez biletu", od: 42, po: "tron", etapy: [
    { tekst: "Jest taka mała dusza, która nie wsiądzie do łodzi, dopóki nie zobaczy róż. Tyle lat wożę, a pierwszy raz ktoś mnie o coś prosi. Zaprowadź ją do ogrodów.", cele: [eskorta("ogrody", "mała Basia", "dziecko")] },
    { tekst: "I co powiedziała na róże?", wybor: [["Że pachną jak babcia.", "basia", 5, "Milan odwraca się do rzeki i długo coś poprawia przy wiośle. „Kurz” mówi. „Nad wodą zawsze jest kurz.” Potem oddaje ci swoją latarnię na szczęście."]] },
  ] },
  wrozbita: { nazwa: "Sen o zamkniętej księdze", od: 90, po: "pustka", etapy: [
    { tekst: "Śni mi się ktoś, kto pisze. Kiedy on stawia kropkę, ja się budzę. Znajdź mi trzy kropki, zanim postawi ostatnią. Tak, wiem, jak to brzmi.", cele: [zbierz("ksiezyc", 3, "Kropka", "⚫")] },
    { tekst: "Trzy kropki obok siebie… Wiesz, co to znaczy? To nie jest koniec zdania. To znaczy, że ciąg dalszy nastąpi.", wybor: [["…", "kropki", 5, "Wróżbita śmieje się pierwszy raz, odkąd go znasz. Gdzieś, w miejscu, którego nie ma, ktoś odkłada pióro i też się uśmiecha."]] },
  ] },
};
const watekOtwarty = (id) => { const w = WATKI[id]; return w && !odtracony() && (!w.towarzysz || postac.towarzysze[id]?.poziom >= w.towarzysz) && !postac.watki[id]?.koniec && postac.poziom >= w.od && (!w.po || przeszedl(w.po)); };
const etapWatku = (id) => WATKI[id].etapy[postac.watki[id]?.etap || 0];
const watekPrzyjety = (id) => Boolean(postac.watki[id]) && !postac.watki[id].koniec;
const watekGotowy = (id) => watekPrzyjety(id) && (!etapWatku(id).cele || etapWatku(id).cele.every((c2, i) => (postac.watki[id].ile[i] || 0) >= c2.ile));
const nagrodaWatku = () => ({ doswiadczenie: Math.round(progPoziomu(postac.poziom) * 0.45), zloto: 80 + postac.poziom * 22 });

// ---------- Zadanie sołtysa ----------

const NAZWY_CELOW = { wrog: (c2) => PRZECIWNICY[c2.co].nazwa, odlamek: () => "Odłamki Głosu", dowolny: (c2) => "Wrogowie: " + LOCHY[c2.co].nazwa, loch: (c2) => `Ukończ loch: ${LOCHY[c2.co].nazwa}` };
const nazwaCelu = (c2) => c2.nazwa || NAZWY_CELOW[c2.typ](c2);
const obecneZadanie = () => ZADANIA[postac.zadanie];
// Zapis sprzed zmiany zadań zaczyna obecne zadanie od nowa.
const zadaniePrzyjete = () => { const { id, ile, wersja } = postac.postep; if (id && (wersja !== 2 || ile.length !== obecneZadanie()?.cele.length)) { if (obecneZadanie()) przyjmijZadanie(); else postac.postep = {}; } return Boolean(postac.postep.id); };
const zadanieGotowe = () => zadaniePrzyjete() && obecneZadanie().cele.every((c2, i) => postac.postep.ile[i] >= c2.ile);
const przyjmijZadanie = () => { const z = obecneZadanie(); postac.postep = { id: z.id, wersja: 2, ile: z.cele.map((c2) => (c2.typ === "loch" && postac.ukonczone[c2.co] ? 1 : 0)) }; };

function nagrodaZadania(z) {
  const p = poziomLochu(z.strefa);
  return { doswiadczenie: Math.round(progPoziomu(p) * (z.rzadkie ? 1.2 : 0.75)), zloto: Math.round(40 + p * 14) * (z.rzadkie ? 2 : 1) };
}
function oddajZadanie() {
  const z = obecneZadanie(), n = nagrodaZadania(z);
  postac.zloto += n.zloto;
  postac.mikstury += 2;
  const p = losowyLup(poziomLochu(z.strefa), z.strefa, z.rzadkie ? "rzadki" : "solidny");
  postac.plecak.push(p);
  postac.zadanie++;
  postac.postep = {};
  return { ...n, przedmiot: p };
}

// ---------- Zlecenia tropicielki ----------

// Można je robić bez końca. Cztery rodzaje na zmianę, nigdy dwa razy ten sam z rzędu.
const RODZAJE_ZLECEN = {
  dowolny: { opis: "Zawsze jest na kogo polować. Płacę od sztuki.", cel: (id) => ({ typ: "dowolny", co: id, ile: 18 }), nagroda: 1 },
  elita: { opis: "Pojawił się rzadki okaz. Większy, mądrzejszy i zły. Nikt inny nie chce iść.", cel: (id) => ({ typ: "elita", co: id, ile: 1, wrog: mieszkancy(id).at(-1), nazwa: `Rzadki okaz: ${PRZECIWNICY[mieszkancy(id).at(-1)].nazwa}` }), nagroda: 1.3 },
  zbierz: { opis: "Znajdź mi trochę tropów. Tylko patrz pod nogi.", cel: (id) => zbierz(id, 6, "Trop zwierzyny", "🐾"), nagroda: 0.9 },
  czas: { opis: "Zakład? Dwunastu wrogów, zanim przesypie się klepsydra. Czas liczy się od pierwszego.", cel: (id) => ({ typ: "dowolny", co: id, ile: 12, czas: 100, nazwa: `Na czas: ${LOCHY[id].nazwa}` }), nagroda: 1.5 },
};
function noweZlecenie() {
  const mozliwe = Object.keys(LOCHY).filter((id) => krainaOtwarta(krainaLochu(id)) && poziomLochu(id) <= postac.poziom + 3);
  if (!mozliwe.length) mozliwe.push("krypta");
  const id = mozliwe.slice(-2)[losuj(0, Math.min(1, mozliwe.length - 1))], rodzaj = losowy(Object.keys(RODZAJE_ZLECEN).filter((r) => r !== postac.zlecenie?.rodzaj && (r !== "elita" || postac.poziom >= 4)));
  postac.zlecenie = { rodzaj, cel: RODZAJE_ZLECEN[rodzaj].cel(id), ile: 0 };
  odswiezCele();
}
const nagrodaZlecenia = () => { const r = RODZAJE_ZLECEN[postac.zlecenie.rodzaj]?.nagroda || 1; return { doswiadczenie: Math.round(progPoziomu(Math.max(poziomLochu(postac.zlecenie.cel.co), postac.poziom - 6)) * 0.35 * r), zloto: Math.round((60 + postac.poziom * 16) * r) }; };
function ruszZlecenie(dt) {
  const z = postac.zlecenie;
  if (!z?.zostalo || z.ile >= z.cel.ile) return;
  z.zostalo -= dt;
  if (z.zostalo <= 0) { z.zostalo = 0; z.ile = 0; oglos("Czas minął", "Klepsydra odwraca się, gdy pokonasz następnego wroga."); odswiezZadania(); }
}

// ---------- Postęp ----------

// Wszystko, co teraz trwa: [cele, tablica postępu, tytuł, do kogo wrócić].
function trwajaceCele() {
  const r = [];
  if (odlozonaPostac) return r;
  if (obecneZadanie() && zadaniePrzyjete()) r.push([obecneZadanie().cele, postac.postep.ile, obecneZadanie().nazwa, "sołtys Bogny"]);
  for (const id of Object.keys(postac.watki)) if (watekPrzyjety(id) && etapWatku(id).cele) r.push([etapWatku(id).cele, postac.watki[id].ile, WATKI[id].nazwa, dajacyWatek(id).nazwa]);
  for (const id of trwajaceRozdzialy()) r.push([celeRozdzialu(id), stanRozdzialu(id).ile, ROZDZIALY[id].nazwa, ""]);
  return r;
}
// Wywoływane po zabiciu wroga, rozbiciu odłamka, ukończeniu lochu i spełnieniu celu w świecie.
function odnotuj(typ, co, strefa) {
  let zmiana = false;
  for (const [cele, ile, nazwa, kto] of trwajaceCele()) {
    const przed = cele.every((c2, i) => (ile[i] || 0) >= c2.ile);
    cele.forEach((c2, i) => { if (c2.typ === typ && c2.co === co && (ile[i] || 0) < c2.ile) { ile[i] = (ile[i] || 0) + 1; zmiana = true; } });
    if (!przed && cele.every((c2, i) => (ile[i] || 0) >= c2.ile)) oglos("Zadanie wykonane", kto ? `${nazwa}. Wróć po nagrodę: ${kto}.` : nazwa);
  }
  const z = postac.zlecenie;
  if (z && !odlozonaPostac && z.ile < z.cel.ile && (z.cel.typ === "dowolny" ? typ === "wrog" && z.cel.co === strefa : z.cel.typ === typ && z.cel.co === co)) {
    if (z.cel.czas && !z.zostalo) z.zostalo = z.cel.czas;
    z.ile++; zmiana = true;
    if (z.ile >= z.cel.ile) oglos("Zlecenie wykonane", "Tropicielka Sawa czeka z zapłatą.");
  }
  if (zmiana) { odswiezZadania(); odswiezCele(); }
}
