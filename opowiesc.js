// Opowieść: kwestie scen, ważne wybory, wspomnienia i epilog. Jak się je pokazuje, opisuje sceny.js.

// Kwestia to [kto, tekst]. Zamiast kwestii może stać { wybor: [[napis, skutek, dalsze kwestie]] }.
// Klucze: prolog, kraina-<id>, boss-<loch> (przed pierwszą walką), po-<loch> (po pierwszym ukończeniu).
const wybrano = (co, jak) => postac.decyzje[co] === jak;
const SCENY = {
  prolog: () => [
    ["", postac.widziane.poczatek ? "Wychodzisz na powierzchnię. Na dnie krateru, dwa kroki od dziury, w którą wpada się tak łatwo, leży coś małego i świeci." : "Tej nocy z nieba nad Rozdrożem spadła gwiazda. Wszyscy we wsi pomyśleli życzenie i poszli spać. Tylko ty wychodzisz sprawdzić, czy nic jej się nie stało."],
    ["Iskra", "Au. Au, au, au. Kto tu postawił tę ziemię?"],
    ["Ty", "Gwiazdy mówią?"],
    ["Iskra", "A ludzie słyszą? Wołałam całą drogę w dół. Pamiętam tylko, że ktoś mnie trzymał za rękę i że ktoś ją puścił. I że mam na imię… nie wiem."],
    { wybor: [["„Będę mówić na ciebie Iskra”.", () => { pamietaj("powitanie", "cieplo"); }, [["Iskra", "Iskra. Iskra! Ładne. Mogę je zatrzymać na zawsze?"]]], ["„Świecisz jak rozbita latarnia”.", () => { pamietaj("powitanie", "zart"); }, [["Iskra", "A ty wyglądasz jak ktoś, kto gubi klucze. Będziemy się lubić. Mów mi Iskra."]]]] },
    ["Iskra", "W tej ziemi tkwią głosy i każdy powtarza tylko swoje imię. Pomożesz mi je pozbierać? Może któryś z nich zna moje."],
    ["", "Z miasta słychać podniesione głosy. Sołtys Bogna zwołała ludzi na placu. Znowu ktoś zniknął."],
  ],
  "kraina-polnoc": () => [["", "Ostatni Ogień to jedyne miasto na Północy, w którym ludzie jeszcze mówią. Robią to szeptem."], ["Iskra", "Tu jest za cicho. Nawet mój blask nie brzęczy, a zawsze trochę brzęczy."], ["Sołtys Bogna", "Przyjechałam pierwszym wozem. Tutejsi stracili głosy w jedną noc, a dzieci bawią się w chowanego i nikt nie umie krzyknąć „mam cię”. Musimy to skończyć."]],
  "kraina-zaswiaty": () => [["", "Przewoźnik Milan nie patrzy na wodę. Na dnie palą się okna miast, których nie ma na żadnej mapie."], ["Iskra", "Ci ludzie nie są źli. Oni tylko… nie wiedzą, że już mogą przestać."], ["Przewoźnik Milan", "Woziłem ich całe życie. Zawsze w jedną stronę. Pierwszy raz widzę, żeby stali na brzegu i czekali na powrót."]],
  "kraina-gwiazdy": () => [["", "Latarnia stoi na krawędzi nieba. Nad nią jest już tylko czerń, a w czerni dziury po gwiazdach."], ["Iskra", "Znam to miejsce. Tu był dom. Tu, gdzie jest ta największa dziura."], ["Ty", "Twój?"], ["Iskra", "Nasz. Mój i… miałam siostrę. Mam siostrę! Ma na imię Astra. To ona trzymała mnie za rękę."]],

  "boss-krypta": () => [["Wódz orków", "Smok głodny. Smok śpi i je przez sen. Ty będziesz kolacja!"], ["Iskra", "Kiedy nabiera powietrza, zaraz ryknie. Nie stój przed jego nosem!"]],
  "po-krypta": () => [["Iskra", "Zobacz, co miał w kieszeni. List z pajęczyny: „Więcej jeńców do jaskini”. Kto pisze listy pajęczyną?"], ["Ty", "Ktoś, kto ma jej dużo."], ["Iskra", "Nie podoba mi się ta odpowiedź."], ["Iskra", "Czekaj, jedno z tych imion w murze ucichło. Nie ze strachu. Tak, jak cichnie ktoś, kto usłyszał: „znaleziono cię”."]],
  "boss-jaskinia": () => [["Królowa pająków", "Ciii. Moje dzieci właśnie zasypiają. A ludzie w kokonach śnią takie ładne sny."], ["Iskra", "Białe kręgi to spadająca sieć. Ucieknij, zanim się przyklei!"]],
  "po-jaskinia": () => [["", "Z kokonów wychodzą mieszkańcy Rozdroża. Mrużą oczy, trzymają się za ręce i liczą, czy są wszyscy."], ["Ocalona dziewczynka", "Ta pajęczyca śpiewała nam kołysanki. Mówiła, że musimy spać, żeby on też spał."], ["Ty", "Kto taki?"], ["Ocalona dziewczynka", "Ten, którego pilnuje smok."]],
  "boss-swiatynia": () => [["Strażnik głębin", "MODLITWA TRWA. NIKT NIE WYJDZIE PRZED AMEN."], ["Iskra", "Woda najpierw przybiera przy nim, a potem dalej. Raz bliżej, raz dalej, jak w tańcu!"]],
  "po-swiatynia": () => [["", "Na ołtarzu jest napis: „Łuskę przebije tylko stal z Ognistej kuźni”. Pod spodem ktoś dopisał drżącą ręką: „Ale nie róbcie tego. Proszę”."], ["Iskra", "Kto prosi, żeby nie zabijać smoka?"], ["Ty", "Ktoś, kto wiedział więcej od nas."], ["Iskra", "To zapytajmy smoka. Smoki chyba umieją rozmawiać, zanim zaczną ziać?"]],
  "boss-kuznia": () => [["Władca żaru", "Tysiąc zbroi dla smoka. Tysiąc! A on nawet nie podziękował. Dobrze. Zrobię jeszcze jedną. Z ciebie."], ["Iskra", "Ogień rozejdzie się na krzyż. Stań między ramionami!"]],
  "po-kuznia": () => [["", "Ostatnia sztaba żarowej stali jeszcze świeci. Kowal Dobromir waży ją w dłoni i długo nic nie mówi."], ["Kowal Dobromir", "Mój ojciec tu kuł. Mówił, że te młoty słychać było aż na Północy. A potem Północ przestała słuchać."], ["Iskra", "Te zbroje w magazynie są puste w środku. Smok nie zbierał armii na nas. On stawiał straże przed czymś, co miało przyjść z gór."]],
  "boss-twierdza": () => [["Czerwony smok", "Mała gwiazda i mały człowiek. Nareszcie ktoś przyszedł z latarnią, a nie z widłami."], ["Ty", "Dlaczego porywasz ludzi?"], ["Czerwony smok", "Bo ktoś musi śnić ZA NIEGO. Jeśli on się zbudzi, stracicie nie wioskę, lecz każdy głos na świecie. Nie zrozumiesz. Nikt nie zrozumiał."], ["Iskra", "On się boi. Uważaj, kiedy smok się boi, zieje na wszystko! Chowaj się za kolumnami!"]],
  "po-twierdza": () => [
    ["Czerwony smok", "Głupcze… To ja… nie pozwalałem mu się obudzić…"],
    ["", "Smok gaśnie powoli, jak ognisko. Za jego skrzydłem coś się rusza. Między skorupami siedzi pisklę i próbuje obudzić ojca nosem."],
    ["Iskra", "Ono nic nie zrobiło."],
    { wybor: [
      ["Weź pisklę ze sobą", () => { pamietaj("piskle", "przygarniete"); zmienReputacje(6); }, [["Iskra", "Kichnęło na mnie ogniem! To chyba znaczy „dzień dobry”."], ["", "Pisklę zasypia w twoim plecaku. Będzie rosło. Budowniczy Gniewko już mierzy deski na stajnię."]]],
      ["Wypuść je w góry", () => { pamietaj("piskle", "wolne"); zmienReputacje(3); }, [["", "Pisklę ogląda się trzy razy. Potem rozkłada skrzydła, za duże na siebie, i znika w chmurach."], ["Iskra", "Zapamiętało cię. Smoki pamiętają długo."]]],
      ["Skończ to, co zaczęte", () => { pamietaj("piskle", "zabite"); zmienReputacje(-15); }, [["", "Potem jest już tylko cicho."], ["Iskra", "…Chodźmy stąd. Proszę."]]]] },
    ["", "W Rozdrożu biją dzwony. Nikt jeszcze nie wie, że daleko na północy ktoś właśnie otworzył oczy."]],
  "boss-lodowiec": () => [["Matka zamieci", "Ciszej. Położyłam ich spać, zanim przyszedł po ich głosy. We śnie nie może ich zabrać."], ["Iskra", "Kiedy zbiera śnieg, trzymaj się blisko niej! A gdy zawyje, chowaj się za kolumną."]],
  "po-lodowiec": () => [
    ["", "W lodzie śpią setki ludzi. Na twarzach mają spokój, jakiego nie widać było na Północy od dawna."],
    ["Matka zamieci", "Obudzisz ich, to stracą głosy. Zostawisz, to prześpią życie. Ja nie umiałam wybrać. Teraz ty musisz."],
    { wybor: [
      ["Obudź śpiących", () => { pamietaj("spiacy", "obudzeni"); zmienReputacje(5); }, [["", "Lód pęka z dźwiękiem dzwoneczków. Matki szukają dzieci, ojcowie sprawdzają, czy umieją jeszcze gwizdać."], ["Matka zamieci", "Będą wściekli, że spali. I wdzięczni. Zwykle jedno i drugie naraz."]]],
      ["Pozwól im śnić, aż Król upadnie", () => { pamietaj("spiacy", "spia"); }, [["Matka zamieci", "Dobrze. Będę im poprawiać kołdry z lodu. Wróć, kiedy skończysz."], ["Iskra", "Obiecaliśmy im. Słyszysz? Teraz naprawdę musimy wygrać."]]]] },
    ["Iskra", "Ślad ich głosów prowadzi przez las. Ktoś je zapisuje. Jak piosenki."]],
  "boss-las": () => [["Pradąb", "Ty. Tupiesz."], ["Iskra", "Korzenie idą za tobą. Nie zatrzymuj się nawet na chwilę!"]],
  "po-las": () => [["Pradąb", "Obiecał mi spokój. Tysiąc lat słuchałem kłótni, siekier i zaręczyn pod moimi gałęziami. Chciałem jednego cichego popołudnia."], ["Ty", "I jak było?"], ["Pradąb", "Okropnie. Nie wiedziałem, że tak lubię te zaręczyny."], ["", "Drzewo oddaje klucz do biblioteki. Na trzonku ktoś wyrył: „Imię Króla brzmi głośniej niż miecz”."]],
  "boss-biblioteka": () => [["Arcybibliotekarz", "Proszę zachować ciszę. Głos oddajemy przy wejściu. Wydaję pokwitowania."], ["Iskra", "Jeśli trafi cię kulą, na chwilę stracisz głos i ciosy. Rób uniki!"]],
  "po-biblioteka": () => [["", "Księga Króla ma jedną stronę. Czytasz ją na głos, bo inaczej się nie da: litery znikają, gdy nikt ich nie wymawia."], ["Księga", "„Był królem, zanim był ciszą. Smok przyszedł po jego lud, a on zapytał, ile kosztuje życie. Smok powiedział: twój głos. Król zapłacił i nikt nigdy nie usłyszał, że to zrobił”."], ["Iskra", "Bo nie mógł im powiedzieć."], ["Ty", "Więc uznali, że milczy, bo się nimi brzydzi."], ["Iskra", "Sto lat. Sto lat siedzi tam sam i nikt nie zapytał. Znasz już jego imię. Zanieś mu je."]],
  "boss-tron": () => [
    ["", "Król nie wstaje. Patrzy na Iskrę, potem na ciebie. Porusza ustami i nic się nie dzieje."],
    ["Iskra", "Mówi: „nie podchodź. Ja już nie umiem przestać”."],
    ...(postac.watki.karczmarka?.koniec ? [["", "Nucisz kołysankę, którą odnalazła Jagna. Miecz w dłoni Króla opada na chwilę, tylko na jeden takt."]] : []),
    ["Iskra", "Fioletowa ziemia zabiera ciosy. Nie stawaj na niej!"]],
  "po-tron": () => [
    ["", `Wypowiadasz imię. Bogumił. Zwykłe imię, takie, jakie nosi piekarz albo czyjś dziadek. Król płacze pierwszy raz od stu lat.`],
    ["Król Ciszy", "Tak… mnie… wołała mama. Na obiad."],
    ...(wybrano("spiacy", "spia") ? [["", "Daleko na lodowcu śpiący otwierają oczy. Matka zamieci dotrzymała słowa. Ty też."]] : []),
    ["", "Korona leży między wami na posadzce. Jest w niej każdy głos, który kiedykolwiek zabrał."],
    { wybor: [
      ["Rozbij koronę i oddaj głosy ludziom", () => { pamietaj("korona", "rozbita"); zmienReputacje(12); }, [["", "Głosy wylatują przez okna jak jaskółki. Cała Północ zaczyna mówić naraz i nikomu to nie przeszkadza."], ["Król Ciszy", "Jaki piękny hałas."]]],
      ["Oddaj Królowi jego własny głos", () => { pamietaj("korona", "oddana"); zmienReputacje(8); }, [["Król Ciszy", "Mam tyle do powiedzenia, że nie wiem, od czego zacząć. Może od „przepraszam”."], ["Iskra", "To zwykle dobry początek."]]],
      ["Załóż koronę", () => { pamietaj("korona", "zalozona"); zmienReputacje(-20); }, [["", "Jest lekka. W środku szumi jak w muszli: tysiące głosów, i każdy zrobi to, co każesz."], ["Iskra", "Zdejmij ją. Dobrze? Nie teraz. Ale kiedyś ją zdejmij."]]]] },
    ["Król Ciszy", "Posłuchaj, bo to ważne. Moja cisza nie była karą. Była drzwiami. Trzymałem je zamknięte."],
    ["Ty", "Przed czym?"],
    ["Król Ciszy", "Przed tym, który mówił pierwszy."]],
  "boss-wydmy": () => [["Królowa skorpionów", "Piassssek pamięta wszystko. Ciebie też zapamięta. W całości."], ["Iskra", "Kiedy schodzi pod piach, patrz na kręgi. Ostatni jest największy!"]],
  "po-wydmy": () => [["", "Pod szkłem leżą całe miasta. Na każdym progu ktoś wydrapał: „Pierwszy Głos nas woła”."], ["Iskra", "Woła ich po imieniu. Dlatego wstają. Każdy by wstał, gdyby ktoś zawołał go tak, jak wołał go ktoś bliski."], ["Ty", "Potrafisz zagłuszyć ten głos?"], ["Iskra", "Ja jestem mała. Ale mamy już trochę imion. Może razem jesteśmy głośniejsi."]],
  "boss-ogrody": () => [["Ogrodniczka dusz", "Nikt nie musi odchodzić. Podlewam ich i rosną. Widzisz? Ta róża ma na imię Tadzio."], ["Iskra", "Nie wdychaj pyłków! Wybiegaj z różowych kręgów!"]],
  "po-ogrody": () => [["Ogrodniczka dusz", "Mój synek też tu rósł. Mówiłam mu codziennie „jeszcze nie”. Osiemdziesiąt wiosen."], ["Ty", "Może czekał, aż powiesz „już dobrze”."], ["Ogrodniczka dusz", "…Już dobrze, Tadziu."], ["", "Z najstarszej grządki wzlatuje jedno małe światło. Zatrzymuje się na chwilę przy jej policzku."]],
  "boss-zegar": () => [["Wielki Zegar", `TIK. JESTEŚ ${wgPlci("SPÓŹNIONY", "SPÓŹNIONA")}. TAK. JUŻ ${wgPlci("PRZEGRAŁEŚ", "PRZEGRAŁAŚ")}. TIK. TYLKO JESZCZE O TYM NIE WIESZ.`], ["Iskra", "Wskazówka idzie dookoła. Biegnij razem z nią albo zaraz za nią!"]],
  "po-zegar": () => [["", "Zegar staje. W ciszy słychać oddech, a potem głos. Nie z góry ani z dołu. Ze środka."], ["Pierwszy Głos", "Jeszcze jedno słowo i skończę. Tak długo mówię. Czy ktoś w ogóle słucha?"], ["Iskra", "Brzmi jak… ktoś bardzo zmęczony. Nie jak potwór."]],
  "boss-pustka": () => [["Pierwszy Głos", "Na początku nie było nic i było mi smutno. Więc powiedziałem: „niech będzie”. I było. Morza, psy, wojny. Bardzo dużo wojen."], ["Pierwszy Głos", "Teraz powiem: „dosyć”. To też dobre słowo. Krótsze."], ["Iskra", "Kiedy zacznie mówić, biegnij do jasnego kręgu! Tylko tam go nie słychać!"]],
  "po-pustka": () => [
    ["Pierwszy Głos", "Ach. Czyli nie. Dobrze. Zostało mi powietrza na jedno słowo. Wybierz je za mnie. Ja już nie umiem dobrze wybierać."],
    { wybor: [
      ["„Jeszcze”", () => { pamietaj("slowo", "jeszcze"); }, [["Pierwszy Głos", "Jeszcze."], ["", "I świat trwa dalej, niedokończony, z bałaganem w kuchni i praniem na sznurku."]]],
      ["„Przepraszam”", () => { pamietaj("slowo", "przepraszam"); }, [["Pierwszy Głos", "Przepraszam."], ["", "Umarli słyszą to pierwsi. Kłaniają się lekko, jak sąsiadowi, i kładą się spać."]]],
      ["„Dziękuję”", () => { pamietaj("slowo", "dziekuje"); }, [["Pierwszy Głos", "Dziękuję. Za psy. Psy wyszły mi najlepiej."], ["", "Głos milknie z uśmiechem, którego nikt nie widzi, ale wszyscy go słyszą."]]]] },
    ["", "Jest zupełnie cicho. I wtedy, daleko nad wami, gaśnie jedna gwiazda. A po niej druga."],
    ["Iskra", "To niemożliwe. Gwiazdy nie gasną. Chyba że ktoś je… zabiera."]],
  "boss-ksiezyc": () => [["Pani Pływów", "Nikt już nie woła mnie po imieniu. Morze przychodzi, bo musi. To nie to samo, co przyjść, bo się chce."], ["Iskra", "Fala idzie przez całą salę, ale ma lukę. Znajdź ją!"]],
  "po-ksiezyc": () => [["Pani Pływów", "Selena. Tak mnie nazywali. Powiedz to jeszcze raz."], ["Ty", "Selena."], ["Pani Pływów", "Królowa zbiera światło za hutą. Mówi, że to dla bezpieczeństwa. Płakała, kiedy to mówiła."], ["Iskra", "Astra nigdy nie płakała. To ja byłam od płakania."]],
  "boss-huta": () => [["Kowal Słońca", "Każde uderzenie to jedna noc bez świtu. Wiem. Ale ona zapłaciła mi tym, że nie muszę kuć w ciemności."], ["Iskra", "Zaraz błyśnie! Stań w cieniu kolumny!"]],
  "po-huta": () => [["Kowal Słońca", "Korona jest gotowa. Pusty został jeden kołnierzyk, najmniejszy, z samego przodu."], ["Kowal Słońca", "Mówiła: „To miejsce dla mojej siostry. Jak wróci, już nigdy nikt jej nie zgubi”."], ["Iskra", "Ona nie chce mnie zabrać. Ona mnie szuka."], ["Ty", "Żeby cię schować w koronie."], ["Iskra", "Żeby mnie nie puścić drugi raz."]],
  "boss-komety": () => [["Ogon Świata", "Mmmm. Pięć minut. Obudźcie mnie za pięć tysięcy lat."], ["Iskra", "Jest bardzo zły, gdy się go budzi. Schodź mu z drogi, a potem z jego śladu!"]],
  "po-komety": () => [
    ["Ogon Świata", "No dobrze. Idźcie. Schody są tam, gdzie zawsze. Mała, twoja siostra zapala i gasi światło na górze. Od wielu nocy. Jakby dawała komuś znak."],
    ["Iskra", "Tak się umówiłyśmy! Jak byłam mała i bałam się burzy. Dwa mrugnięcia: „jestem tu”."],
    ...(wybrano("piskle", "wolne") ? [["", "Nad schodami przelatuje cień. Młody smok, już wielki, rozpędza komety ogniem. Potem ogląda się na ciebie. Trzy razy."]] : wybrano("piskle", "przygarniete") ? [["", "Smok, którego nosiło się kiedyś w plecaku, kładzie się w poprzek schodów. Nikt nie przyjdzie za wami. On tego dopilnuje."]] : [])],
  "boss-korona": () => [
    ["Astra", "Znalazłaś się. Znalazłaś się, znalazłaś. Chodź tu. Nic ci już nie będzie. Nic nikomu już nie będzie, zabrałam całą ciemność… nie. Światło. Zabrałam całe światło, żeby ciemność nie miała po co przychodzić."],
    ["Iskra", "Astra, na dole ludzie nie widzą drogi do domu."],
    ["Astra", "Puściłam cię. Na jedną chwilę. I spadłaś. Już nigdy niczego nie puszczę."],
    ["Iskra", "Ona nas nie wysłucha, dopóki trzyma to wszystko. Musimy jej pomóc to odłożyć. Uważaj na kręgi światła!"]],
  "po-korona": () => {
    const wszystkie = !niedokonczoneWspomnienia();
    return [
      ["Astra", "Nie mam już siły trzymać. Zgasną. Wszystkie zgasną i znowu będzie ciemno, i to będzie moja wina."],
      ["Iskra", "Ciemno jest po to, żeby było nas widać."],
      ["", "Astra otwiera dłonie i gwiazdy wracają na swoje miejsca, jedna po drugiej. Na końcu zostaje największa dziura, ta, w której był dom."],
      ["Iskra", "Bez ostatniej gwiazdy niebo się nie domknie. Ja wiem, gdzie jest moje miejsce. Tylko nie wiem, gdzie chcę być. Pomóż mi."],
      { wybor: [
        ["Pozwól jej wrócić na niebo", () => { pamietaj("iskra", "niebo"); }, [["Iskra", "Będę mrugać. Dwa razy. Będziesz wiedzieć, że to ja."], ["", "Światło na twojej dłoni robi się lekkie, coraz lżejsze, a potem jest już tylko niebo. Całe."], ["Astra", "Trzymam ją. Ale tym razem luźno."]]],
        ["Poproś, żeby została", () => { pamietaj("iskra", "zostala"); }, [["Iskra", "Miałam nadzieję, że to powiesz. Bałam się, że to powiesz."], ["Astra", "Zostawię to miejsce puste. Nie z żalu. Na wypadek, gdybyś chciała wpaść w odwiedziny."], ["", "Na niebie zostaje jedna ciemna plamka. Żeglarze nazwą ją Domem i będą według niej płynąć."]]],
        ...(wszystkie ? [["⭐ Zapal na niebie siedemnaście imion", () => { pamietaj("iskra", "imiona"); zmienReputacje(20); }, [
          ["Ty", "Nie trzeba jednej gwiazdy. Mamy siedemnaście."],
          ["", "Mówisz je na głos, jedno po drugim. Piekarz. Siostra. Żołnierz, który nie strzelił. Każde imię wzlatuje i zapala się tam, gdzie była dziura."],
          ["Iskra", "Tyle czasu bały się, że nikt ich nie zapamięta. A teraz będą je pokazywać dzieciom palcem."],
          ["Astra", "Niebo jest pełne. I nikt nie musiał zostać sam. Dlaczego ja na to nie wpadłam?"],
          ["Iskra", "Bo liczyłaś gwiazdy, a trzeba było zapytać, jak mają na imię."]]]] : [["🔒 Jest jeszcze inny sposób…", null]])] },
      { epilog: true }];
  },
};
// Zakończenie na niebie zależy tylko od siedemnastu imion znad wody (IMIONA_NIEBA w podmorze.js).
const niedokonczoneWspomnienia = () => IMIONA_NIEBA.filter((id) => !postac.wspomnienia.includes(id)).length;

// Epilog składa się z następstw wyborów.
function epilog() {
  const d = postac.decyzje, r = [["", "Minęła zima, potem druga."]];
  r.push(["", postac.reputacja >= 20 ? "W Rozdrożu nowe dzieci dostają twoje imię. Sołtys Bogna musiała wprowadzić numery." : postac.reputacja <= -20 ? "W Rozdrożu zamykają okiennice, kiedy przechodzisz. Potem jednak otwierają je z powrotem, bo wszyscy żyją. Dzięki tobie, niestety." : "W Rozdrożu niewielu wie, kto to wszystko zrobił. Kowal Dobromir wie. Zawsze ma dla ciebie krzesło bliżej ognia."]);
  r.push(["", { przygarniete: "Smok z twojego plecaka nie mieści się już w stajni. Dzieci zjeżdżają mu po ogonie, a on udaje, że śpi.", wolne: "Czasem nad górami widać dwa cienie zamiast jednego. Ktoś tam znalazł sobie towarzystwo.", zabite: "Smoków już nie ma. Raz w roku, w tę samą noc, śni ci się ktoś, kto próbuje obudzić ojca." }[d.piskle] || "Po smoku zostały tylko opowieści, każda inna."]);
  r.push(["", { rozbita: "Na Północy jest najgłośniejszy targ świata. Bogumił sprzedaje tam bułki i krzyczy najgłośniej ze wszystkich.", oddana: "Bogumił mówi od rana do nocy. Nikt mu nie przerywa. Wszyscy wiedzą, ile miał zaległości.", zalozona: "Korona leży w skrzyni, pod kocem. Sprawdzasz, czy tam jest. Tylko sprawdzasz." }[d.korona] || "Tron na Północy stoi pusty i nikomu go nie brakuje."]);
  r.push(["", { jeszcze: "Umarli śpią. A żywi, kiedy im ciężko, mówią do siebie jedno słowo: „jeszcze”.", przepraszam: "Umarli śpią. W Przystani Dusz wyrósł sad, a na każdym drzewie wisi kartka z czyimś „wybaczam”.", dziekuje: "Umarli śpią. Psy na całym świecie nie wiedzą, komu zawdzięczają swoje powodzenie, i wcale im to nie przeszkadza." }[d.slowo] || "Umarli śpią, a morze szumi tak, jak szumiało."]);
  if (Object.values(postac.watki).filter((w) => w.koniec).length >= 4) r.push(["", "Karczma Jagny pęka w szwach. Przy jednym stole siedzą wszyscy, którym udało się pomóc, i kłócą się, kto opowie to lepiej."]);
  r.push(...({ niebo: [["", "W bezchmurne noce wychodzisz za bramę i patrzysz w górę."], ["", "Raz. Dwa."], ["Ty", "Ja też tu jestem."]], zostala: [["Iskra", "Znowu nie śpisz? Opowiedz mi coś."], ["Ty", "Tej nocy z nieba nad Rozdrożem spadła gwiazda…"], ["Iskra", "To znam! To moje ulubione."]], imiona: [["", "W bezchmurne noce ludzie wychodzą przed domy i czytają niebo na głos. Siedemnaście imion. Dzieci znają je lepiej niż alfabet."], ["Iskra", "Zobacz, tam. Między piekarzem a żołnierzem. Zostawili wolne miejsce."], ["Ty", "Dla kogo?"], ["Iskra", "Dla ciebie, głuptasie. Ale nie śpiesz się."]] }[d.iskra] || []));
  if (odmieniec() && d.odmieniec) r.push(["", { dom: "Na skraju Rozdroża stoi dom z oknem na wschód. Kot śpi na parapecie, a drzwi nie mają zamka, bo nikomu nie przyszło do głowy, że mógłby być potrzebny.", zemsta: "Matki wciąż straszą dzieci potworem z bagien. Dzieci wciąż pytają, czy ktoś kiedyś zapytał go o imię.", droga: "W pełnię słychać z lasu wycie. Stare wilki przychodzą wtedy pod Rozdroże i nikogo nie ruszają. Ktoś im tak kazał." }[d.odmieniec]]);
  if (wampir() && d.wampir) r.push(["", { panowanie: "Co wieczór w chacie Miry pali się światło. Na stole stoją dwie filiżanki, a herbata nadal smakuje trawą.", glod: "Nad kryptą znów co roku przybywa kreska, a obok niej róża. Teraz ktoś zostawia tam też liścik. Zawsze ten sam: „Smacznego. Nie nas.”", lekarstwo: "O świcie ktoś siedzi na brzegu krateru z twarzą do słońca i czyta na głos bajki. Nigdy nie przerywa w najciekawszym miejscu." }[d.wampir]]);
  if (d.iskra === "imiona") r.push(["Ten, który opowiada", "I to by było na tyle. Zwykle w tym miejscu zamykam księgę. Tym razem zostawię ją otwartą. Zasługujesz na to, żeby samemu wymyślić, co dalej."]);
  else if (niedokonczoneWspomnienia() > 0) r.push(["", `Zostało ${niedokonczoneWspomnienia()} niezapalonych imion. Kto wie, jak skończyłaby się ta opowieść, gdyby ktoś odnalazł je wszystkie.`]);
  r.push(["", "Koniec księgi pierwszej. Dziękuję, że to była twoja opowieść. Przewoźnik Milan patrzy jednak w wodę i mówi, że na dnie też ktoś świeci. Droga stoi otworem: zostały ekstremalne lochy, Koszmar, tytani, Otchłań i Nowa gra plus, w której wszystko można wybrać inaczej."]);
  return r;
}

// Po jednym w każdej strefie. Zebrane zapalają gwiazdy w oknie „Niebo”.
const WSPOMNIENIA = {
  krypta: ["Zofia, piekarka", "Wstawała o trzeciej, żeby chleb był ciepły o szóstej. Nikt jej nigdy nie zapytał, czy jest zmęczona. Była. Ale lubiła, jak pachnie ulica."],
  jaskinia: ["Maciek, lat dziewięć", "Wszedł do jaskini po piłkę. Piłka była czerwona. Leży tu jeszcze."],
  swiatynia: ["Brat Celestyn", "Dopisał pod przepowiednią: „Ale nie róbcie tego. Proszę”. Śmiali się z niego, że żal mu smoka."],
  kuznia: ["Wit, czeladnik", "Przez całe życie wykuł jedną rzecz tylko dla siebie: spinkę do włosów. Nie zdążył jej podarować."],
  twierdza: ["Kapitan Olga", "Miała rozkaz strzelać do uciekających. Kazała otworzyć bramę i powiedziała, że zamek się zaciął."],
  lodowiec: ["Bracia Hen i Lars", "Zgubili się w zamieci dziesięć kroków od domu. Trzymali się za ręce, więc właściwie się nie zgubili."],
  las: ["Leśniczy Bór", "Rozmawiał z drzewami. Wszyscy uważali go za dziwaka. Drzewa uważały go za przyjaciela."],
  biblioteka: ["Hanna, przepisująca", "Przepisała ręcznie trzysta książek. W każdej, na stronie setnej, zostawiła maleńką narysowaną mysz."],
  tron: ["Dobrawa, żona Króla", "Wiedziała. Nie umiał jej powiedzieć, ale wiedziała. Siadała obok i milczała razem z nim."],
  wydmy: ["Yusuf, szklarz", "Zrobił okno, przez które widać było morze, choć morze było o tydzień drogi. Mówił, że to kwestia dobrego szkła."],
  ogrody: ["Tadzio", "Chciał zobaczyć, jak wygląda jutro. Mama mówiła: „jeszcze nie”."],
  zegar: ["Ślepa Agata", "Nakręcała zegar co wieczór i ani razu się nie spóźniła. Raz specjalnie nakręciła go odrobinę wolniej. To była dobra noc."],
  pustka: ["Ktoś", "Nie pamięta imienia. Pamięta, że ktoś się śmiał z jego żartów. To też się liczy."],
  ksiezyc: ["Selma, latarniczka", "Paliła światło dla statku, który już zatonął. Trzydzieści lat. Dzięki niej nie zatonęło sto innych."],
  huta: ["Żołnierz Ignacy", "Miał strzelić pierwszy. Nie strzelił. Wojna i tak wybuchła, tylko dzień później. Komuś ten dzień wystarczył."],
  komety: ["Iga, astronomka", "Odkryła kometę i nazwała ją imieniem swojego kota. Kometa wraca co osiemdziesiąt lat. Kot nie wrócił, ale ona zawsze zostawiała uchylone drzwi."],
  korona: ["Mama Astry i Iskry", "„Trzymajcie się za ręce. Ale jeśli kiedyś się puścicie, nie szkodzi. Jesteście gwiazdami. Znajdziecie się po świetle”."],
};

// Iskra mówi czasem coś od siebie. Klucz to miejsce albo sytuacja.
const GADANIE_ISKRY = {
  miasto: ["Lubię to miasto. Nikt tu nie próbuje nas zjeść.", "Jagna mówi, że nie mogę spać w piecu. Szkoda, pasuję tam.", "Czy to prawda, że ludzie jedzą trzy razy dziennie? Kiedy macie czas świecić?", "Ten pan z brodą szeptał, że przynoszę szczęście. Nie mówmy mu o tym lochu."],
  dzicz: ["Kiedyś patrzyłam na to wszystko z góry. Z bliska jest więcej błota.", "Słyszysz? Tu ktoś kiedyś gwizdał. Kamienie to pamiętają.", "Ścigamy się do tamtego drzewa? Ja nie mam nóg, więc liczy się podwójnie.", "Z góry wasze drogi wyglądają jak zmarszczki. Takie od śmiechu."],
  loch: ["Tu ciemno. Czyli jestem potrzebna.", "Trzymaj się blisko mnie. To znaczy: ja się trzymam blisko ciebie.", "Coś kapie. Zawsze coś kapie. Kto to sprząta?", "Jeśli zobaczysz czerwone pole, uciekaj. Jeśli zielone, biegnij do niego."],
  rany: ["Hej, hej! Mikstura! Klawisz… ta czerwona!", "Nie gaśnij mi tu. To moja rola.", "Oddychaj. I uciekaj. W tej kolejności albo odwrotnie."],
  zwyciestwo: ["Widział ktoś? Ktoś to widział? To było niesamowite!", "Będę o tym opowiadać całemu niebu.", "Pokłoń się. No, chociaż trochę."],
  noc: ["O tej porze zaczynałam pracę.", "Dziura w niebie, tam na lewo. Nie patrz długo, robi się od niej zimno.", "Nocą wrogowie są groźniejsi. Ale skarby też lepsze, serio."],
};
