// Dalszy ciąg księgi drugiej (Głębia) i trzeciej (Podniebne Wyspy): osiem rozdziałów o tym, kto ponosi skutki. Silnik i okno „Kronika” są w kronika.js.
// Rozdział: { ksiega, kraina, po: loch, wczesniej: rozdział, kto: z kim zacząć, nazwa, pytanie, skrot, etapy: [{ scena, cele }] }. Etap bez celów kończy rozdział.
// W wyborach używaj postanow(), bo przerwana scena odtwarza się od początku i nie może liczyć reputacji dwa razy.

const TAMTEN = "Ty z tamtej strony";
Object.assign(OSOBY_SCEN, {
  [TAMTEN]: () => wygladBohatera(odlozonaPostac || postac), Nikt: () => WYGLADY.nikt,
  "Olek z Podzwonia": ["czlowiek", { szer: 4, glowaR: 6.6, wzrost: -4, wlosy: "#e0c070", tunika: "#3f6a8a", rekaw: "#d8e4ec" }],
});
Object.assign(OBRONY, { "skrzynkę pocztową Heli": "oboz", "drzwi po drugiej stronie": "dom", "ognisko wszystkich": "oboz" });

// Nikt: ten, na kogo wszyscy zrzucają winę.
WYGLADY.nikt = ["czlowiek", { szer: 6, wzrost: 5, garb: 1, szata: true, skora: "#05040a", oczy: "#ffffff", tunika: "#14101f", obszycie: "#5a5470", plaszcz: "#0a0812", glowa: "kaptur", czapka: "#0a0812", bron: "kostur", druga: "orb", magia: "#cfc8e8" }];
PRZECIWNICY.nikt = { slabosc: ["swiatlo"], odpornosc: ["mrok"], boss: true, sztuczka: "taflaLustra", faza: "szal", coIleZamach: 2, nazwa: "Nikt", zycie: 235, atak: [15, 21], doswiadczenie: 260, rozmiar: 1.6, lupy: { krysztal: [7, 8], serce: [6, 7] } };
SPIS_WROGOW.set("nikt", ["nikt", null, true, false, "Bossowie świata"]);
ROLA_WROGA.nikt = null;

Object.assign(ROZDZIALY, {
  // ---------- Księga druga, ciąg dalszy ----------
  g1: { ksiega: 2, kraina: "glebia", po: "rafa", kto: "hela", nazwa: "List do ciebie", pytanie: "Kto pisze do ciebie twoim własnym pismem?", skrot: "Z morza przyszedł list napisany twoim pismem. Ktoś po drugiej stronie pytał, jak to jest, kiedy się wyjdzie z domu.", etapy: [
    { scena: () => [
      ["Hela z Rozdroża", "Dobrze, że jesteś. Mam list, którego nie umiem doręczyć. To znaczy umiem. Tylko się boję."],
      ["", "Na kopercie stoi twoje imię. Znasz to pismo. Tak samo stawiasz pierwszą literę i tak samo zapominasz o ostatniej kropce."],
      ["Ty", "To nie mój list."],
      ["", "„Jak tam jest, po tej stronie, na której ktoś wtedy wyszedł z domu?”"],
      ["Iskra", "Której nocy?"],
      ["Hela z Rozdroża", "Kartka pachnie dymem i spadającą gwiazdą. Pamiętam ten zapach. Cała wieś go pamięta. Tamtej nocy wszyscy pomyśleliśmy życzenie i poszliśmy spać."],
      ["Hela z Rozdroża", "Trzy inne listy rozmokły na rafie. Znajdź je, zanim kraby zrobią z nich konfetti. Ja postawię skrzynkę."]],
      cele: [slady("rafa", "Rozmokłe listy", ["„U nas też spadła. Od huku zleciał mi z półki kubek. Potem było życzenie i kołdra na głowę”. Dalej atrament się rozmył.", "„Rano był krater, a w kraterze nic. Pytam wszystkich, kto był tam pierwszy. Mówią, że nikt”.", "„Potem ludzie zaczęli znikać. Bogna zwołała wszystkich na plac i zapytała, kto pójdzie. Patrzyliśmy na buty. Mam bardzo czyste buty”."]), wrog("pustelnik", 8)] },
    { scena: () => [
      ["Iskra", "Tam nikt po mnie nie przyszedł. Leżałam w dziurze i wołałam, i nikt…"],
      ["Ty", "Tutaj ktoś przyszedł."],
      ["Iskra", "Wiem. Chcę tylko kiedyś jeszcze raz usłyszeć to od ciebie na głos. Niekoniecznie teraz."],
      ["Hela z Rozdroża", "Trzeba odpisać. Na listy się odpisuje, taka jest zasada. Co mam napisać?"],
      { wybor: [
        ["Prawdę, także tę niewygodną", () => { postanow("list2", "prawda", 3); }, [["Hela z Rozdroża", "„Bywa strasznie. Nie wszystko się udaje. Czasem trzeba potem przepraszać”. Dobrze? To najkrótszy list, jaki wysyłam, i chyba najlepszy."]]],
        ["Że jest pięknie i wszystko się udało", () => { postanow("list2", "bajka"); }, [["Hela z Rozdroża", "Ładne. Trochę za ładne. Ale kto wie, może właśnie tego tam potrzebują."]]],
        ["Nic. Niektórych listów lepiej nie otwierać", () => { postanow("list2", "cisza", -3); }, [["Hela z Rozdroża", "Położę go na wierzchu. Na wypadek, gdyby ci się odmieniło. Listy umieją czekać, to ludzie nie umieją."]]]] },
      ["", "Hela przybija skrzynkę do słupa. Woda wokół ciemnieje. Coś bardzo nie chce, żeby ta poczta działała."]],
      cele: [zbierz("rafa", 6, "Muszla na znaczki", "⚪"), obrona("rafa", "skrzynkę pocztową Heli")] },
    { scena: () => [
      ["", "Skrzynka stoi. O świcie coś w niej stuka: przyszła odpowiedź. Jedno zdanie, tym samym pismem."],
      ["", { prawda: "„Dziękuję, że bez upiększania. Teraz wiem, że to prawda”.", bajka: "„Zazdroszczę. U nas nic się nie udało”.", cisza: "„Rozumiem. U nas też się nie odpisuje”." }[postac.decyzje.list2] || "„Dziękuję”."],
      ["", "Pod spodem jest dopisek, drżącą ręką: „Pytasz, czy u nas ktoś wtedy wyszedł do gwiazdy. Tak. Wyszedł Nikt”."],
      ["Hela z Rozdroża", "Tu jest błąd. „Nikt” z wielkiej litery, w środku zdania."],
      ["Iskra", "A jeśli to nie błąd? Jeśli to imię?"]] },
  ] },
  g2: { ksiega: 2, kraina: "glebia", po: "wraki", wczesniej: "g1", kto: "hela", nazwa: "Rozdroże na dnie", pytanie: "Jak wygląda świat, w którym nie wychodzisz z domu?", skrot: "Za wrakami stoi drugie Rozdroże, odbite w wodzie. Mieszka w nim ktoś z twoją twarzą, kto tamtej nocy został w łóżku.", etapy: [
    { scena: () => [
      ["Hela z Rozdroża", "Kapitan Bezpowrotny znalazł w starym dzienniku kurs, którego nie rozumie. „Trzy mile za ostatnim wrakiem, a potem do domu”."],
      ["Hela z Rozdroża", "Przyszedł też ich listonosz. Nie mówi, tylko pokazuje. Jest zmęczony i mokry. Odprowadź go, a zobaczysz, gdzie on mieszka."]],
      cele: [eskorta("wraki", "listonosz z tamtej strony", "duch"), wrog("kotwicznik", 4)] },
    { scena: () => [
      ["", "Listonosz znika w połowie kroku. Przed tobą stoi drogowskaz. „ROZDROŻE” jest na nim napisane od prawej do lewej."],
      ["Iskra", "Ten sam plac. Ta sama studnia. Ale nikt nie krzyczy na kury."],
      ["Ty", "Tu nie ma kur."], ["Iskra", "No właśnie."]],
      cele: [slady("wraki", "Domy drugiego Rozdroża", [
        () => [["", "Dom sołtys Bogny. Na drzwiach kartka: „Poszłam sama. Ktoś musiał”. Data jest sprzed wielu lat."], ["Iskra", "Poszła sama. Z tym swoim kijem."]],
        () => [["", "Kuźnia Dobromira. Zimna. Przy palenisku stoją dwa krzesła. Na jednym leży nieskończony miecz i karteczka: „Dla tego, kto się zgłosi”."]],
        () => [["", "Twój dom. Łóżko jest zaścielone równo, jak pod linijkę. Na podłodze przy drzwiach ktoś wydeptał ścieżkę. Prowadzi do progu i z powrotem. Tysiące razy."], ["Iskra", "Nie jesteśmy tu sami."]]])] },
    { scena: () => [
      ["", "Na progu ktoś siedzi i wiąże buty. Rozwiązuje je. Wiąże od nowa. Podnosi głowę i patrzy na ciebie twoimi oczami."],
      [TAMTEN, "Wszystko masz zakurzone. Buty, płaszcz, ręce. Dobrze ci z tym?"],
      [TAMTEN, "Był huk i było późno. Pójdzie ktoś inny, ktoś odważniejszy. Tak to sobie tłumaczę. I wiesz co? Każdy tak pomyślał."],
      { wybor: [
        ["„To mogła być też moja noc”", () => { postanow("tamten", "blisko", 3); }, [[TAMTEN, "Mogła. O jedno wstanie z łóżka. To strasznie mało, prawda?"], ["", "Po raz pierwszy ktoś w tym Rozdrożu się uśmiecha. Krzywo, z braku wprawy."]]],
        ["„Przez ciebie zginęła Bogna”", () => { postanow("tamten", "surowo", -2); }, [[TAMTEN, "Wiem. Codziennie dochodzę do progu i to sobie mówię. A potem wracam. Miało być lżej, kiedy ktoś mi to powie na głos. Nie jest."]]],
        ["Usiądź obok i zawiąż te buty", () => { postanow("tamten", "buty", 5); }, [["", "Podwójny węzeł. Taki, jakiego uczy się dzieci. Nic nie mówicie i to zupełnie wystarcza."]]]] },
      ["Ty", "Kto w takim razie wyszedł do gwiazdy?"],
      [TAMTEN, "Nikt. Widać go było przez okno. Wysoki, w kapturze, bez twarzy. Podszedł do krateru, kiedy wszyscy odwrócili wzrok. Zawsze przychodzi, kiedy wszyscy odwracają wzrok."],
      [TAMTEN, "Zabrał ją. Zabrał światło. A potem rósł. Bo ludzie wciąż pytali: „kto za to odpowiada?”. I ktoś zawsze odpowiadał jego imieniem."],
      ["Iskra", "Chodźmy stąd. Proszę. Chcę zobaczyć jakąś kurę."]] },
  ] },
  g3: { ksiega: 2, kraina: "glebia", po: "row", wczesniej: "g2", kto: "hela", nazwa: "Lampa, która mówi „to nie ja”", pytanie: "Czym żywi się Nikt?", skrot: "W rowie leżała lampa pełna cudzych wymówek. Po naszej stronie też ktoś się wtedy nie przyznał, a w lampie zrobiło się ciemniej.", etapy: [
    { scena: () => [
      ["Hela z Rozdroża", "W Podzwoniu pękł dzwon. Ten największy, który daje nam powietrze. W nocy, sam z siebie. Pytałam wszystkich, kto był przy linie. „Nikt”. Od rana to słowo mnie swędzi."],
      ["Stara Krakena", "Miałam taką jedną lampę, kochanie. Nie świeciła. Mówiła. Zawsze to samo: „to nie ja”. Schowałam ją najgłębiej, bo gasły przy niej inne."],
      ["Iskra", "Zapalmy te zgaszone. A tamtą trzeba znaleźć."]],
      cele: [zbierz("row", 7, "Zgaszona lampka", "⚪"), odlamek("row", 1), wrog("wegorz", 4)] },
    { scena: () => [
      ["", "Czarna lampa leży w mule. Kiedy ją podnosisz, mówi dziesiątkami głosów: „to nie ja”, „ja tylko stałem obok”, „wszyscy tak robili”, „tak kazano”."],
      ["", "Ostatni głos jest dziecięcy i całkiem świeży: „to nie ja, dzwon pękł sam”."],
      ["Iskra", "Znam ten głos. To Olek z Podzwonia. Ten, co nosi Heli znaczki."],
      ["", "Z cienia za lampą coś wstaje. Nie ma twarzy, tylko miejsce na nią."]],
      cele: [{ typ: "elita", co: "row", ile: 1, wrog: "slepiec", nazwa: "Pokonaj: Cień Nikogo", imie: "Cień Nikogo" }] },
    { scena: () => [
      ["", "Olek siedzi pod pękniętym dzwonem. Ma ręce obtarte od liny."],
      ["Olek z Podzwonia", "Chciałem tylko zobaczyć, jak daleko się rozbuja. A potem trzasnęło. A potem wszyscy krzyczeli. A potem powiedziałem, że nikt. I to tak łatwo poszło."],
      ["Olek z Podzwonia", "Teraz szukają winnego. Stary dzwonnik mówi, że to pewnie on, bo jest już stary. A on nawet tam nie był."],
      { wybor: [
        ["„Powiedz im. Stanę obok ciebie”", () => { postanow("dzwon", "sam", 8); }, [["Olek z Podzwonia", "To ja. To ja rozbujałem dzwon!"], ["", "Przez chwilę jest bardzo cicho. Potem dzwonnik podaje mu młotek. „No to naprawiamy. Trzymaj z tej strony”."]]],
        ["Powiedz ludziom, że to Olek", () => { postanow("dzwon", "doniesienie", -4); }, [["", "Prawda wychodzi na jaw, tylko że nie jego ustami. Olek przez tydzień chodzi do domu naokoło."], ["Iskra", "Mieliśmy rację. Dlaczego nie czuję się, jakbyśmy mieli rację?"]]],
        ["„Niech zostanie, jak jest. Nikt się nie dowie”", () => { postanow("dzwon", "nikt", -8); }, [["", "Czarna lampa w twojej torbie robi się cięższa. Stary dzwonnik oddaje klucze i odchodzi z pracy, po czterdziestu latach."], ["Nikt", "Dziękuję. Zapamiętam."]]]] },
      ["", "Lampa milknie. Na szkle zostaje odcisk dłoni bez linii papilarnych."]] },
  ] },
  g4: { ksiega: 2, kraina: "glebia", po: "tafla", wczesniej: "g3", kto: "hela", wielki: true, nazwa: "Dom, w którym ktoś wstał", pytanie: "Czy można wyjść z domu o całe życie za późno?", skrot: "Ten, kto przespał tamtą noc, wreszcie przekroczył próg. Nikt odszedł w górę, tam, gdzie wiatr niesie cudze słowa.", etapy: [
    { scena: () => [
      ["Hela z Rozdroża", "Ostatni list. Bez „jak tam jest” i bez kropki. Tylko: „Chcę wyjść. W pojedynkę nie umiem. Przyjdź po mnie”."],
      ["Iskra", "Teraz już wiem, co chcę zrobić z tamtym Rozdrożem. Chcę, żeby ktoś wreszcie tam zawołał kury."],
      ...(wybrano("arksi", "rozbita") ? [["", "Okruchy rozbitej tafli leżą na drodze. W każdym widać ten sam próg, pod innym kątem. Trzeba iść bardzo ostrożnie."]] : [["", "Tafla jest spokojna. Ktoś po drugiej stronie już stoi w progu, z zawiązanymi butami."]])],
      cele: [eskorta("tafla", "ty z tamtej strony", "drugieTy"), wrog("odbity", 8)] },
    { scena: () => [
      [TAMTEN, "Tyle powietrza. I wszystko takie duże. Zawsze tak jest?"],
      ["Ty", "Tylko na początku. Potem też."],
      ["Nikt", "Dokąd to? Łóżko jeszcze ciepłe. Tak ładnie się w nim leżało."],
      ["", "Drzwi po drugiej stronie zaczynają się zamykać. Z domów wychodzą cienie, wszystkie odwracają wzrok i wszystkie idą prosto na was."]],
      cele: [obrona("tafla", "drzwi po drugiej stronie"), odlamek("tafla", 1)] },
    { scena: () => [
      ["Nikt", "Nie gniewam się. Ja się nigdy nie gniewam. Mam tylko jedno pytanie. Czy naprawdę chcesz, żeby każdy znał twoje uczynki? Wszystkie?"],
      ["", "Cienie opadają jak kurz. W drzwiach stoicie we dwoje: jedno w zakurzonych butach, drugie w nowych."],
      [TAMTEN, "I co teraz ze mną zrobimy?"],
      { wybor: [
        ["„Wróć do siebie. Tam wciąż jest kogo szukać”", () => { postanow("drugie", "wraca", 8); }, [[TAMTEN, "Bogna poszła na północ. Z kijem. Jest uparta, może jeszcze idzie."], ["", "Drzwi zostają otwarte. Wieczorem z drugiej strony słychać, jak ktoś bardzo niewprawnie woła kury."]]],
        ["„Chodź ze mną. Drogi wystarczy dla dwojga”", () => { postanow("drugie", "razem", 6); }, [[TAMTEN, "Będę pytać o wszystko. Uprzedzam."], ["Iskra", "Teraz mam was dwoje do pilnowania. Dwoje! I oboje gubicie klucze."]]],
        ["„Zamknij drzwi. Za późno”", () => { postanow("drugie", "zamkniete", -12); }, [["", "Drugi dom zamyka się bez trzasku. Przez szybę widać, jak ktoś siada na progu i rozwiązuje buty."], ["Nikt", "Widzisz? Jednak jesteśmy do siebie podobni."]]]] },
      ["Nikt", "Pójdę już. Na górze jest wiatr, a wiatr niesie wszystko, do czego nikt się nie przyznał. Tam mam dom. Przyjdź kiedyś. Przecież wiesz, że nikt na ciebie nie czeka."]] },
  ] },

  // ---------- Księga trzecia, ciąg dalszy ----------
  w1: { ksiega: 3, kraina: "wyspy", po: "gniazdaBurz", kto: "tymek", nazwa: "Nikt stłukł jajko", pytanie: "Dlaczego nikt nie widział, kto to zrobił?", skrot: "W gnieździe pękło jajko burzy. Wszyscy mówili, że to nikt, i pierwszy raz było widać jego ślady.", etapy: [
    { scena: () => [
      ["Tymek od latawca", "Mam sprawę. Taką bardzo małą. Z której zrobiła się duża. W gnieździe pękło jajko i teraz nad Kotwicą pada w kółko ten sam deszcz."],
      ["Ty", "Kto je stłukł?"], ["Tymek od latawca", "Nikt."],
      ["Iskra", "Mówisz to z małej czy z wielkiej litery?"],
      ["Tymek od latawca", "…A to jest różnica?"]],
      cele: [slady("gniazdaBurz", "Ślady przy gnieździe", ["Ślady wielkich butów. Zaczynają się na środku łąki. Nie prowadzą znikąd.", "Ktoś przysunął sobie kamień, usiadł i patrzył. Trawa jest wygnieciona, ale zimna. Obok wyryto patykiem: „TU BYŁ NIKT”.", "Kawałek czerwonego sznurka od latawca, zaplątany w skorupkę. Ktoś próbował go wyciągnąć i zakopać. Mały ktoś."]), zbierz("gniazdaBurz", 6, "Skorupka burzy", "🪶")] },
    { scena: () => [
      ["Gromopióra", "KTO. TO. ZROBIŁ."],
      ["", "Tymek chowa się za twoją nogą. W ręku ściska czerwony sznurek. Nad łąką, zupełnie bez wiatru, porusza się pusty płaszcz."],
      { wybor: [
        ["„Tymek, powiedz jej. Jestem tuż obok”", () => { postanow("jajko", "sam", 8); }, [["Tymek od latawca", "To ja, proszę pani. Latawiec mi się zaplątał i pociągnąłem. Mocno. Przepraszam."], ["Gromopióra", "HM. ODWAŻNE JAK NA COŚ TAK MAŁEGO. BĘDZIESZ MI JE WYSIADYWAŁ W CZWARTKI."]]],
        ["„To przeze mnie”", () => { postanow("jajko", "ja", 4); }, [["Gromopióra", "KŁAMIESZ ŁADNIE. ALE KŁAMIESZ."], ["Tymek od latawca", "Po co to było? Teraz jest mi jeszcze bardziej głupio."], ["Iskra", "Cudzej winy też nie da się wziąć na zapas. Sprawdziłam. Astra próbowała."]]],
        ["„Nikt tego nie zrobił”", () => { postanow("jajko", "nikt", -6); }, [["", "Płaszcz nad łąką kłania się nisko. Od tej chwili ma ręce."], ["Tymek od latawca", "Udało się! …Prawda? Udało się?"]]]] },
      ["", "Z gniazda wypada na wpół wykluty piorun i pędzi na miasto. Teraz to już nieważne, kto zaczął."]],
      cele: [{ typ: "elita", co: "gniazdaBurz", ile: 1, wrog: "rokh", nazwa: "Złap: Niedokończona Burza", imie: "Niedokończona Burza" }, wrog("harpia", 4)] },
    { scena: () => [
      ["Gromopióra", "TEN W PŁASZCZU SIEDZIAŁ TU OD ROKU. MYŚLAŁAM, ŻE TO WY GO PRZYSŁALIŚCIE. ZAWSZE MÓWILIŚCIE, ŻE NIKT DO MNIE NIE PRZYJDZIE."],
      ["Iskra", "Halny też tak mówił. „Nikt nie puścił”. Powtarzał to tyle lat."],
      ["Ty", "I Nikt słuchał."],
      ["Tymek od latawca", "Czyli za każdym razem, jak tak mówię, on robi się większy? A ja to mówię codziennie! O słoiku. O kocie. O dziurze w płocie."]] },
  ] },
  w2: { ksiega: 3, kraina: "wyspy", po: "mlyny", wczesniej: "w1", kto: "tymek", nazwa: "Umowa z Nikim", pytanie: "Ile warta jest czysta pamięć?", skrot: "Nikt zaproponował ci, że zabierze wszystko, czego żałujesz. Prosił tylko o podpis.", etapy: [
    { scena: () => [
      ["Tymek od latawca", "Młynarz wreszcie śpi! Tylko że zasnął na środku drogi. I chrapie. I ktoś chodzi dookoła niego i przestawia mu kreski na żarnie, żeby myślał, że to wszystko jego wina."],
      ["Iskra", "Zapakujmy go na wóz i zawieźmy do domu. Cicho. Na paluszkach. Nawet koń."]],
      cele: [eskorta("mlyny", "wóz ze śpiącym młynarzem", "woz"), wrog("zarnowiec", 4)] },
    { scena: () => [
      ["", "Przy ostatnim moście ktoś ustawił stolik i dwa krzesła. Na stoliku leży czysta kartka. Na jednym krześle siedzi płaszcz."],
      ["Nikt", "Usiądź. Nikt cię nie zmusza. Widzisz, jaki jestem uprzejmy?"],
      ...rachunekNikogo(),
      ["Nikt", "Podpisz, a wezmę to wszystko. Przestaną cię za to ścigać i przestaniesz za to płacić. Dziś. Od razu. Nikt nie będzie pamiętał."],
      ["Ty", "A to dobre?"],
      ["Nikt", "Pamięć jest jedna, nie ma w niej dwóch szuflad. O dobrym też zapomną. Ale czy robisz to dla podziękowań?"],
      { wybor: [
        ["Odsuń kartkę. „To moje. Wszystko”", () => { postanow("umowa", "odrzucona", 6); }, [["Nikt", "Szkoda. Jeszcze nikt mi nie odmówił. To znaczy… ktoś. Teraz już ktoś."]]],
        ["Podpisz", () => { postanow("umowa", "przyjeta", 0); }, [["", "Litery wsiąkają w papier i znikają. Robi ci się lekko. Bardzo lekko. Trochę jak komuś, kto zapomniał, po co wszedł do pokoju."], ["Iskra", "Co było na tej kartce? Dlaczego patrzysz na mnie, jakbyśmy się dopiero poznali?"]]]] },
      ["", "Stolik składa się sam. Spod mostu wychodzą ci, których Nikt już ma na liście."]],
      cele: [wrog("pacholek", 10), wrog("dmuchawiec", 4), odlamek("mlyny", 1)] },
    { scena: () => [
      ["Młynarz Bezsenny", "Spałem. Naprawdę spałem. Śniło mi się, że ktoś mi mówi: „to nie twoja wina, tylko nikogo”. I wiecie co? Obudziłem się zły. To MOJE młyny. MOJE dziewięć lat. Nikomu ich nie oddam!"],
      ["Iskra", "Nie. Powiedz: nie oddam ich NIKOMU."],
      ["Młynarz Bezsenny", "…Racja. Trzeba teraz strasznie uważać na słowa."],
      ...(wybrano("umowa", "przyjeta") ? [["Hela z Rozdroża", "Przepraszam, my się znamy? Mam dla pana… dla pani… mam tu list bez adresata."], ["", "Hela obraca kopertę w palcach. Było na niej twoje imię. Teraz jest tam pusta linijka."]] : [])] },
  ] },
  w3: { ksiega: 3, kraina: "wyspy", po: "porzucone", wczesniej: "w2", kto: "tymek", nazwa: "Siedemdziesiąty czwarty dom", pytanie: "Czego życzysz sobie tamtej nocy?", skrot: "Na końcu ulicy stał dom, którego Halny nie policzył. W środku czekała tamta noc i twoje życzenie.", etapy: [
    { scena: () => [
      ["Gospodyni Pustych Domów", "Siedemdziesiąt trzy. Liczę je co wieczór. A wczoraj wyszło mi siedemdziesiąt cztery. W tym ostatnim świeci się światło, a klucz pasuje tylko do cudzej kieszeni."],
      ["Tymek od latawca", "Pod drzwiami leżą listy. Same bez podpisu. Hela mówi, że takich nie wolno wyrzucać, bo ktoś kiedyś może się przyznać."]],
      cele: [zbierz("porzucone", 7, "List bez podpisu", "✉️"), wrog("lokator", 4)] },
    { scena: () => [
      ["", "Klucz jest w twojej kieszeni. Nie pamiętasz, skąd się tam wziął."],
      ["", "Za drzwiami jest twój pokój. Ten z tamtej nocy. Kubek jeszcze stoi na półce. Za oknem niebo, całe, ze wszystkimi gwiazdami."],
      ["Iskra", "Ta mała, z lewej, trochę krzywo świecąca. To ja. Jeszcze nie spadłam."]],
      cele: [slady("porzucone", "Pokoje tamtej nocy", [
        () => [["", "Pierwszy pokój. Na ścianie wiszą obrazy, których nikt nie malował. Poznajesz je."], ["", { przygarniete: "Małe smocze pisklę śpi w plecaku. Farba jest jeszcze ciepła.", wolne: "Pisklę ogląda się trzy razy, zanim odleci. Ktoś namalował to z bardzo daleka.", zabite: "Pusta skorupa. Obraz wisi krzywo, jakby ktoś próbował go odwrócić do ściany." }[postac.decyzje.piskle] || "Smok śpi. Na obrazie nikt go jeszcze nie obudził."]],
        () => [["", "Drugi pokój. Stoi w nim krzesło, a na krześle korona z papieru."], ["", { rozbita: "Jest podarta na drobne kawałki, a na każdym ktoś napisał inne słowo. Same głośne.", oddana: "Pod spodem leży karteczka: „Dziękuję. B.”. Pachnie bułkami.", zalozona: "Pasuje. Oczywiście, że pasuje. W środku ktoś szepcze twoje imię, coraz ciszej." }[postac.decyzje.korona] || "Nikt jej jeszcze nie nosił."]],
        () => [["", "Trzeci pokój jest mały i zupełnie pusty. Na podłodze leży tylko lina od dzwonu."], ["", { sam: "Zawiązano na niej supeł naprawiony dziecięcą ręką. Trzyma.", doniesienie: "Koniec jest ucięty. Z drugiej strony drzwi ktoś chodzi naokoło.", nikt: "Stary dzwonnik stoi tyłem i liczy klucze, których już nie ma." }[postac.decyzje.dzwon] || "Kołysze się, choć nikt jej nie dotyka."]]])] },
    { scena: () => [
      ["", "Zostało ostatnie okno. Gwiazda właśnie spada. Za chwilę będzie huk. Wszyscy w Rozdrożu zamykają oczy i myślą życzenie. Ty też."],
      ["Iskra", "Usłyszałam wtedy wszystkie życzenia naraz, tylko twojego nie. Twoje było za cicho."],
      { wybor: [
        ["„Żeby coś się wreszcie wydarzyło”", () => { postanow("zyczenie", "przygoda"); }, [["Iskra", "Ojej. To… bardzo przepraszam. I bardzo proszę."]]],
        ["„Żeby nikt nie musiał być sam”", () => { postanow("zyczenie", "razem"); }, [["", "Za oknem ktoś w płaszczu podnosi głowę. Pierwszy raz ktoś pomyślał o nim w życzeniu, choć niechcący."], ["Iskra", "Och. Uważaj, on to potraktuje dosłownie."]]],
        ["„Żeby kiedyś zrobić coś ważnego”", () => { postanow("zyczenie", "waznosc"); }, [["Iskra", "Udało się. Już wtedy, kiedy ktoś wszedł po mnie do tej dziury."]]]] },
      ["Nikt", "Piękne. A teraz powiedz: kto je spełnił? Kto za to wszystko zapłacił? No? Nikt?"],
      ["", "Dom drży. Siedemdziesiąt trzy pozostałe odpowiadają mu trzaskiem drzwi. W całej Kotwicy gasną światła."]] },
  ] },
  w4: { ksiega: 3, kraina: "wyspy", po: "okoCyklonu", wczesniej: "w3", kto: "tymek", wielki: true, poKoncu: () => { if (bylo("umowa=przyjeta") && !ileWyparto()) pamietaj("umowa", "zerwana"); }, // kto przyznał się do wszystkiego, odzyskuje pamięć ludzi i swoje rachunki
    nazwa: "Noc, w którą ktoś powiedział: „to ja”", pytanie: "Kto odpowiada za to wszystko?", skrot: "Nad Kotwicą przyszli wszyscy, których dotknęły twoje decyzje. Nikt zapytał, kto to zrobił.", etapy: [
    { scena: () => [
      ["Tymek od latawca", "On tu jest! Ten bez twarzy! Stoi na placu i pyta każdego po kolei: „kto to zrobił?”. I ludzie mówią, no wiesz co. I on rośnie. Jest już wyższy niż maszt!"],
      ["Halny", "Dałem mu tyle lat jedzenia. Trzymałem domy, a powtarzałem: „nikt nie puścił”. To ja puściłem. Ja. O. Od razu mniej bolą ręce."],
      ["Iskra", "Trzeba zapalić ognisko. Takie, żeby było je widać z każdego świata. Niech przyjdą wszyscy. Ci, którzy cię lubią, i ci, którzy nie."]],
      cele: [odlamek("okoCyklonu"), wrog("goniec", 4), obrona("okoCyklonu", "ognisko wszystkich")] },
    { scena: () => [
      ["", "Przychodzą. Łodzią Milana, na grzbiecie burzy, po drabinie z dna morza. Siadają wokół ognia i nikt nie wie, od czego zacząć."],
      ...ktoPrzyszedl(),
      ["Nikt", "Ja wiem, od czego zacząć. Zawsze zaczynam od tego samego."],
      ...sadNikogo(),
      { epilog: () => [["", ileWyparto() ? "Płaszcz trzeszczy w szwach. Nikt jest wielki jak dom, ale przy ogniu stoi ktoś, kto nie ucieka." : "Z każdym „to ja” płaszcz robi się krótszy. Nikt patrzy na swoje ręce, a one bledną."],
        ["Nikt", "Dosyć. Jeśli nie oddacie mi tego po dobroci, to wezmę wszystko naraz. Z wami."],
        ["Iskra", "Mamy siebie! Słyszysz? Popatrz, ilu nas tu jest!"]] }],
      cele: [{ typ: "elita", co: "okoCyklonu", ile: 1, wrog: "nikt", rodzaj: "boss", nazwa: "Stań naprzeciw: Nikt", imie: "Nikt", final: true }] },
    { scena: () => [
      ["", "Płaszcz opada na ziemię. W środku siedzi ktoś mały, może ośmioletni, i zasłania twarz rękami."],
      ["Nikt", "Kiedyś ktoś coś zbroił. Dawno. I powiedział: „to nikt”. I wtedy się urodziłem. Nikt mnie nie chciał, a potem wszyscy naraz."],
      ["Nikt", "Nie umiem robić nic innego. Umiem tylko brać na siebie."],
      { wybor: [
        ...(ileWyparto() === 0 ? [["⭐ „Od dziś masz na imię Ktoś”", () => { postanow("nikt", "imie", 20); }, [["Nikt", "Ktoś. Ktoś przyszedł. Ktoś pomógł. Ktoś posprzątał. …To brzmi zupełnie inaczej."], ["", "Zdejmuje ręce z twarzy. Ma zwykłe piegi i krzywy ząb. Tymek podaje mu koniec sznurka od latawca."]]]] : [["🔒 Gdyby ani razu nie padło „to nie ja”…", null]]),
        ["„Idź. Już nikt nie będzie cię wołał”", () => { postanow("nikt", "wolny", 8); }, [["", "Wstaje, otrzepuje kolana i idzie. Przy każdym ognisku ktoś przesuwa się o kawałek, żeby zrobić mu miejsce. Na razie nie siada. Na razie."]]],
        ["Spal płaszcz", () => { postanow("nikt", "koniec", -6); }, [["", "Płonie długo i bez dymu. Kiedy gaśnie, nie zostaje popiół. Po raz pierwszy naprawdę nikogo tam nie ma."], ["Iskra", "Kto go… Nie. Nie pytam. Wiem kto."]]]] },
      ...epilogKtosia()] },
  ] },
});

// ---------- Czyny, o które pyta Nikt ----------

// Kartka, którą Nikt kładzie na stole: najcięższe uczynki tej postaci.
function rachunekNikogo() {
  const zle = czynyPostaci().filter((c1) => c1.zly).slice(0, 3);
  if (!zle.length) return [["Nikt", "Hm. Czysto. Prawie. A tamten kubek, który spadł z półki? A to, o czym teraz myślisz? No właśnie. Każdy coś ma."]];
  return [["Nikt", "Mam tu listę. Przeczytam, dobrze?"], ...zle.map((c1) => ["Nikt", c1.czyn])];
}
// Najwyżej cztery złe i dwa dobre czyny. Wyparcie się dobrego też karmi Nikogo.
const czynyNaSad = () => { const c = czynyPostaci(); return [...c.filter((x) => x.zly).slice(0, 4), ...c.filter((x) => !x.zly).slice(-2)]; };
const ileWyparto = () => Object.entries(postac.decyzje).filter(([k, w]) => k.startsWith("sad-") && w === "nikt").length;
function sadNikogo() {
  return czynyNaSad().flatMap((c1, i) => [["Nikt", c1.czyn], ["Nikt", ["Kto to zrobił?", "A to? Kto?", "Kto za to odpowiada?"][i % 3]], { wybor: [
    ["„To ja”", () => { pamietaj("sad-" + c1.klucz, "ja"); }, [["", c1.zly ? ["Ktoś przy ogniu spuszcza głowę. Ktoś inny kiwa nią powoli. Płaszcz kurczy się o łokieć.", "Nie robi się od tego lżej. Ale ziemia pod nogami robi się twardsza.", "Długa cisza. Potem ktoś dokłada do ognia. Dla ciebie."][i % 3] : "Ktoś przy ogniu wstaje i mówi: „Tak. Pamiętam”. I to wystarcza za całą mowę."]]],
    ["„To nie ja”", () => { pamietaj("sad-" + c1.klucz, "nikt"); }, [["Nikt", c1.zly ? "Oczywiście. Biorę." : "Skromność? Świetnie. Dobre uczynki też noszę. Grzeją."], ["", "Płaszcz rośnie. Ogień przygasa."]]]] }]);
}

// ---------- Kto stanął po twojej stronie ----------

// [warunek, imię, okrzyk w walce]. Po umowie z Nikim nie pamięta cię nikt oprócz Iskry i Tymka.
const STOJA_PRZY_TOBIE = [
  [() => true, "Iskra", "Świecę, gdzie trzeba!"],
  [() => bylo("jajko=sam") || bylo("jajko=ja") || bylo("drugie=razem"), "Tymek od latawca", "To ja go przytrzymam!"],
  [() => wiez("bogna") >= 2, "Sołtys Bogna", "Kijem go! Po kostkach!"],
  [() => bylo("piskle=przygarniete") || bylo("piskle=wolne"), "Smok", "Ogień z nieba. Trzy razy."],
  [() => bylo("korona=rozbita") || bylo("korona=oddana") || bylo("korona=zdjeta"), "Bogumił", "Sto lat milczałem. TERAZ POSŁUCHASZ!"],
  [() => bylo("wilkZyje"), "Tropicielka Sawa", "Ja z lewej, wilk z prawej!"],
  [() => bylo("arksi=imie") || bylo("arksi=siostry") || bylo("arksi=razem") || bylo("arksi=sklejona"), "Siostra z lustra", "Popatrz na siebie!"],
  [() => bylo("wiatr=ladowanie") || bylo("wiatr=mlyny") || bylo("wiatr=oddech") || bylo("wiatr=oddany"), "Halny", "To ja puściłem. A teraz cię łapię!"],
  [() => bylo("dzwon=sam"), "Olek z Podzwonia", "Bim! Bam! To za dzwonnika!"],
  [() => bylo("drugie=wraca") || bylo("drugie=razem"), TAMTEN, "Tym razem wychodzę przed wszystkimi!"],
  [() => bylo("kupiecDobry") || bylo("splata-ork"), "Kupiec Jarema", "Rzucam słoikami! Pełnymi!"],
];
const ktoStoiObok = () => STOJA_PRZY_TOBIE.filter(([kiedy, kto]) => kto === "Iskra" || (!bylo("umowa=przyjeta") || kto === "Tymek od latawca") && kiedy());
function ktoPrzyszedl() {
  const s = ktoStoiObok().filter(([, kto]) => kto !== "Iskra"), r = [];
  if (bylo("umowa=przyjeta")) r.push(["", "Patrzą na ciebie uprzejmie i trochę bezradnie, jak na kogoś, kogo imię mają na końcu języka. Umowa działa."]);
  else r.push(["", s.length >= 7 ? "Jest ich tylu, że brakuje kamieni do siedzenia. Ktoś się śmieje. Ktoś przyniósł zupę." : s.length >= 4 ? "Krąg nie jest pełny, ale nie jest też pusty. Wolne miejsca widać z daleka i każde coś znaczy." : "Krąg jest bardzo mały. Większość kamieni wokół ognia zostaje pusta."]);
  if (bylo("piskle=zabite") && !bylo("splata-smok")) r.push(["", "Na skraju światła siada smoczyca. Nie przyszła pomóc. Przyszła posłuchać, co powiesz."]);
  if (bylo("wilkMartwy")) r.push(["", "Sawa stoi z boku, z opuszczonym łukiem. Nie podchodzi bliżej."]);
  if (bylo("drugie=zamkniete")) r.push(["", "Jeden kamień jest dokładnie twojego wzrostu. Nikt na nim nie siedzi. Ty wiesz, dla kogo był."]);
  return r;
}
// Każde wyparcie się i podpisana umowa wzmacniają Nikogo.
const silaNikogo = () => 0.8 + ileWyparto() * 0.2 + (bylo("umowa=przyjeta") ? 0.4 : 0);
// Finał ma być o wyborach, nie o poziomie: Nikt nie jest dużo silniejszy od gracza.
const poziomNikogo = (strefa) => Math.min(strefa + 3, postac.poziom + 8);
// Sojusznicy uderzają po kolei, póki trwa walka z Nikim.
let odsieczOd = 5, odsieczNr = 0;
function ruszOdsiecz(dt) {
  const c1 = (miejsce.cele || []).find((x) => x.c2.final), w = c1?.wrog;
  if (!w || w.martwy || w.stan === "stoi" || (odsieczOd -= dt) > 0) return;
  const s = ktoStoiObok(), [, kto, okrzyk] = s[odsieczNr++ % s.length];
  odsieczOd = Math.max(2.6, 8 - s.length * 0.5);
  napisNad(bohater, `${kto}: ${okrzyk}`, "#ffe9a0", 17);
  pierscien(w.x, w.z, 3, "swiatlo"); zran(w, w.maks * 0.015, "#ffe9a0", true);
}

// ---------- Epilog ----------

function epilogKtosia() {
  return [{ epilog: () => {
    const d = postac.decyzje, r = [["", "Rano ognisko jeszcze dymi. Ludzie składają koce i liczą kubki. Jednego brakuje. „To ja go stłukłam” mówi ktoś, i nikt nie robi z tego afery."]];
    r.push(["", { imie: "W Kotwicy mieszka teraz chłopiec, który nazywa się Ktoś. Kiedy trzeba przynieść wodę albo podlać kwiaty, wszyscy mówią: „Ktoś to zrobi”. I robi.", wolny: "Czasem ktoś widzi na drodze małego chłopca w za dużym płaszczu. Pyta o godzinę i o to, czy wolno mu usiąść. Coraz częściej wolno.", koniec: "Ludzie uczą się żyć bez Nikogo. Jest trudniej. Każda stłuczona szyba ma teraz czyjeś imię." }[d.nikt] || "Płaszcz znika przed świtem."]);
    r.push([bylo("drugie=zamkniete") ? "" : TAMTEN, { wraca: "Jest! Znalazła się! Bogna siedziała w górskiej chacie i uczyła niedźwiedzia grać w karty. Powiedziała: „No nareszcie”.", razem: "Mam dziurawe buty. Obydwa! Zobacz! Najlepsze dziury na świecie.", zamkniete: "W Podzwoniu mówią, że nocą pod dnem ktoś chodzi od łóżka do progu. I z powrotem. I z powrotem." }[d.drugie] || "Dziękuję, że ktoś po mnie przyszedł."]);
    r.push(["", { sam: "Nowy dzwon Podzwonia ma na brzegu dwa podpisy: dzwonnika i ucznia. Ten drugi jest krzywy i bardzo dumny.", doniesienie: "Olek dorasta. Kiedyś przejmie dzwon. Na razie przechodzi na drugą stronę ulicy, kiedy cię widzi.", nikt: "W Podzwoniu nikt nie pilnuje dzwonu. Bije, kiedy chce. Stary dzwonnik słucha go zza okna i liczy uderzenia." }[d.dzwon] || "Dzwon w Podzwoniu znowu bije."]);
    if (ileWyparto()) r.push(["", "Kilka spraw zostało bez podpisu. Nie ścigają cię. Tylko czasem, zanim zaśniesz, ktoś pyta: „kto to zrobił?”. I czeka."]);
    else r.push(["", "Pod każdą twoją decyzją jest teraz twój podpis. Niektóre wolisz pokazywać, innych nie. Wszystkie są twoje."]);
    r.push(["Iskra", { przygoda: "Pamiętasz? „Żeby coś się wreszcie wydarzyło”. Możemy teraz przez tydzień nic nie robić? Tylko jeden tydzień. Potem znowu.", razem: "Pamiętasz? „Żeby nikt nie musiał być sam”. No i proszę. Spełniło się co do słowa.", waznosc: "Pamiętasz? „Żeby kiedyś zrobić coś ważnego”. Najważniejsze było najmniejsze. Ktoś przyszedł sprawdzić, czy nic mi się nie stało." }[d.zyczenie] || "Dwa mrugnięcia. Jestem tu."]);
    r.push(["", "Tej nocy nad Rozdrożem znowu coś spada z nieba. W całej wsi zapalają się światła. Tym razem na próg wychodzą wszyscy."]);
    r.push(["", "Koniec opowieści o tym, kto wtedy wyszedł. Dziękuję, że to był właśnie ktoś taki jak ty."]);
    return r;
  } }];
}
ZRODLA_PREMII.push((dodaj) => {
  const d = postac.decyzje;
  dodaj({ wraca: { zycieProc: 0.06 }, razem: { obrazenia: 0.06 }, zamkniete: { pancerz: 0.02 } }[d.drugie] || {});
  dodaj({ przygoda: { zdobycz: 0.1 }, razem: { zycieProc: 0.05 }, waznosc: { obrazenia: 0.05 } }[d.zyczenie] || {});
  dodaj({ imie: { obrazenia: 0.06, zycieProc: 0.06, zdobycz: 0.06 }, wolny: { zycieProc: 0.07 }, koniec: { obrazenia: 0.07 } }[d.nikt] || {});
});
