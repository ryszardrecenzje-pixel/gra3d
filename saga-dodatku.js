// Opowieść dodatku „Lód i ogień”: sceny, siedem rozdziałów (księgi 4 i 5), kartki z lochów, kamienie z ciekawostkami, rzeczy do dotknięcia i żarty w dawnym świecie.
// Rozdziały prowadzi silnik z kronika.js. Główna opowieść nic o tym nie wie i niczego stąd nie wymaga.

Object.assign(OSOBY_SCEN, {
  "Ylva, mała olbrzymka": () => WYGLADY.ylva, "Palik, czeladnik": () => WYGLADY.palik, "Wieszczka": () => WYGLADY.wieszczka, "Śpiący olbrzym": ["czlowiek", { szer: 7, wzrost: 2, skora: "#c8d8e6", oczy: "#5a6a7c", wlosy: "#f4faff", broda: "#f4faff", dlugaBroda: true, tunika: "#8a5c38" }],
  "Niania Skadwa": () => WYGLADY.skadwa, "Kucharka Griba": () => WYGLADY.griba, "Mamut Dziadunio": () => WYGLADY.dziadunio, "Chrap Wielki": () => WYGLADY.chrap, "Zły sen": () => WYGLADY.zlySen, "Stary Kominiarz": () => WYGLADY.kominiarz, "Przewoźniczka Milena": () => WYGLADY.milena, "Sztygar Dolny": () => WYGLADY.sztygar, "Ogrodniczka Salamandra": () => WYGLADY.salamandraRoz, "Surtek": () => WYGLADY.surtek,
});
Object.assign(KSIEGI, { 4: "Dodatek: Jotunheim", 5: "Dodatek: Muspelheim" });
Object.assign(OBRONY, { "garnek ze śniadaniem": "oboz", "namiot Wieszczki": "oboz" });
GOSCIE_KSIAG.ylva = { nazwa: "Ylva, mała olbrzymka", rola: "Siostra śpiącego", kraina: "jotunheim", kat: 5.9, wyglad: WYGLADY.ylva, otworz: () => rozmowaKsiegi("ylva"), slowa: {
  koniec: "„Wiesz, co jest najlepsze w byciu małą olbrzymką? Nikt mi nie wierzy, ani że mała, ani że olbrzymka.”", trwa: "„Idź, idź. Ja posłucham, czy oddycha. Oddycha głośno, więc to łatwa praca.”", czeka: "„Jeszcze nie teraz. Muszę najpierw wymyślić, jak to powiedzieć szeptem.”" } };
GOSCIE_KSIAG.palik = { nazwa: "Palik, czeladnik", rola: "Czeladnik z kuźni", kraina: "muspelheim", kat: 5.9, wyglad: WYGLADY.palik, otworz: () => rozmowaKsiegi("palik"), slowa: {
  koniec: "„Brwi odrastają! Czuję je. Lewa trochę szybciej.”", trwa: "„Ja bym poszedł, ale mam tu bardzo ważne stanie w miejscu.”", czeka: "„Mam pytanie, tylko się go boję. Wróć, jak zbierzesz trochę odwagi. Dla nas obu.”" } };

// ---------- Sceny ----------

// Gdy Iskra wróciła na niebo, słychać ją i tam.
const iskraSlychac = () => (iskraJest() ? [] : [["", "Wysoko nad wami coś mruga dwa razy. Iskra nie zeszła na dół, ale słychać ją zupełnie wyraźnie."]]);
Object.assign(SCENY, {
  "kraina-jotunheim": () => [
    ["", "Milan wiosłuje w górę. Po śniegu. Na pytanie, jak to możliwe, przykłada palec do ust."],
    ["Przewoźnik Milan", "Jotunheim. Tu się mówi cicho. Widzisz tamto pasmo gór na północy? To z brodą?"],
    ...iskraSlychac(),
    ["Iskra", "To nie są góry. Góry nie chrapią."],
    ["Ylva, mała olbrzymka", "To mój brat. Śpi od tysiąca lat, bo jak wstanie, to świat pęknie. Tak powiedziała Wieszczka i wszyscy się zgodzili, żeby spał. Jego nikt nie zapytał."],
    ["Ylva, mała olbrzymka", "Kiedy zacznie wiać, szukaj ognia. I nie stój w miejscu na lodzie. I najważniejsze: nie kichaj."]],
  "boss-kolebka": () => [["Niania Skadwa", "Ćśśś! Dopiero co zasnął. Tysiąc lat temu. Jeśli go obudzisz, przysięgam, że ciebie też ukołyszę."], ["Iskra", "Buja raz w lewo, raz w prawo. Idź tam, gdzie właśnie przestało wiać!"]],
  "po-kolebka": () => [["Niania Skadwa", "Jak był mały, zasypiał przy jednej piosence. Potem przy dwóch. Teraz śpiewam bez przerwy i sama już nie wiem, kto kogo usypia."], ["Iskra", "Znam kogoś, kto też śpiewał sam, po ciemku. Pomogło, kiedy ktoś odpowiedział."]],
  "boss-gardlo": () => [["Chrap Wielki", "CHRRRRR. Przepraszam. To nie do ciebie. CHRRRRR. To też nie."], ["Iskra", "Najpierw wciąga, potem wydmuchuje. Uciekaj od środka, a potem na bok!"]],
  "po-gardlo": () => [["Chrap Wielki", "Wiesz, że chrapanie to po prostu ktoś, kto bardzo głośno oddycha, bo nikt go nie przekręcił na bok?"], ["Iskra", "To była najsmutniejsza rzecz o nosie, jaką w życiu słyszałam."]],
  "boss-kuchniaJotunow": () => [["Kucharka Griba", "O, mięsko samo przyszło! I w puszce! Za moich czasów trzeba było za nim biegać."], ["Ty", "To jest zbroja."], ["Kucharka Griba", "Puszka, zbroja. Otwiera się tak samo."]],
  "po-kuchniaJotunow": () => [["Kucharka Griba", "Owsianka stygnie od tysiąca lat i co rano robię świeżą. Bo a nuż dziś wstanie. Bo jak to, ma wstać głodny?"], ["Iskra", "Ona jedna na niego czeka. Wszyscy inni się go boją, a ona gotuje mu owsiankę."]],
  "boss-dolinaMamutow": () => [["Mamut Dziadunio", "W szeregu! Lewa, prawa, lewa, druga lewa! A ty czemu masz tylko dwie?"], ["Iskra", "Kiedy tupnie, idą trzy fale. Przeskakuj na miejsce, które już zatrzęsło!"]],
  "po-dolinaMamutow": () => [["Mamut Dziadunio", "Mamuty nie zapominają. Pamiętam, jak wstał. Miał z dziesięć lat. Zapytał: „kto się ze mną pobawi?”. I pobiegliśmy. Wszyscy. Do dziś nie wiem, przed czym."]],
  "boss-senOlbrzyma": () => [["Zły sen", "Wstaje. Świat pęka. Wstaje. Świat pęka. Wstaje… Nie przerywaj. To jego ulubiony. Innego nie zna."], ["Iskra", "Ktoś mu to powiedział, kiedy był mały. I on to sobie śni tysiąc lat, w kółko."]],
  "po-senOlbrzyma": () => [["", "W środku snu siedzi chłopiec w za dużej koszuli. Trzyma się za kolana i liczy szeptem owce. Jest przy siedmiuset tysiącach."], ["Śpiący olbrzym", "Już mogę? Nikt nie krzyczy?"], ["Ty", "Nikt nie krzyczy."], ["Śpiący olbrzym", "Dobrze. To ja jeszcze chwilkę… poczekam, aż ktoś mi powie, że mogę."], ["Iskra", "Ylva czeka w mieście. To powinna być jej decyzja. I twoja. I jego."]],

  "kraina-muspelheim": () => [
    ["", "Łódź Milana ma tym razem żelazne dno. Milan ma wiadro z wodą, kapelusz i minę człowieka, który nie chce o tym rozmawiać."],
    ["Przewoźnik Milan", "Muspelheim. Dalej nie płynę. Dalej wozi… ktoś inny. Pozdrów ją. Albo nie. Albo powiedz, że zwrócę wiosło."],
    ...iskraSlychac(),
    ["Iskra", "Pachnie jak dzień, w którym spadłam."],
    ["Palik, czeladnik", "Dzień dobry! Uwaga na… o, już stoisz w tym. Nie szkodzi, każdy raz stanął. Nie stój długo w jednym miejscu, bo podeszwy puszczają."],
    ["Palik, czeladnik", "Ja tu jestem czeladnikiem. Mistrz kuje coś wielkiego. Zapytałem dla kogo, a on spojrzał na mnie tak, że straciłem brwi. No, może to był piec."]],
  "boss-popielisko": () => [["Stary Kominiarz", "Proszę się nie rozglądać! Tu nic nie ma! Dym jest całkowicie zwyczajny! PROSZĘ ZAKASZLEĆ I WYJŚĆ!"], ["Iskra", "Ogień idzie od niego rzędami. Stań pomiędzy!"]],
  "po-popielisko": () => [["Stary Kominiarz", "Mistrz prosił, żeby nikt nie patrzył. Wstydzi się, rozumiesz? Największy kowal świata i wstydzi się tego, co robi."], ["Iskra", "To po co to robi?"], ["Stary Kominiarz", "Bo tak jest napisane."]],
  "boss-rzekaZelaza": () => [["Przewoźniczka Milena", "Milan cię przysłał? Ma moje wiosło? NIE MA MOJEGO WIOSŁA?!"], ["Iskra", "Lawa płynie korytami, ale jedno zawsze zostawia suche. Szukaj przerwy!"]],
  "po-rzekaZelaza": () => [["Przewoźniczka Milena", "Pokłóciliśmy się o drogę. On mówił: w lewo. Ja mówiłam: w prawo. No to on pojechał w lewo, a ja w prawo. Sto lat temu. I wiesz co? Oboje dojechaliśmy."], ["Przewoźniczka Milena", "Żelazo wożę do kuźni, a w nocy odwożę je z powrotem. Tyle samo. Nikt mi nie powiedział dlaczego, a ja nie pytam, bo płacą za kurs."]],
  "boss-kopalniaIskier": () => [["Sztygar Dolny", "Spadło, znaczy niczyje. Niczyje, znaczy moje. A to małe na twoim ramieniu? Też spadło?"], ...(iskraJest() ? [["Iskra", "…"], ["Ty", "Iskra jest czyjaś."]] : [["Ty", "Nikt nie jest niczyj."]])],
  "po-kopalniaIskier": () => [["", "Setki świateł leci w górę szybu. Jedno zatrzymuje się przed tobą, kłania i mruga dwa razy."],
    ...(iskraJest() ? [["Iskra", "Gdybym spadła trochę dalej, byłabym tutaj. Na łańcuszku, w piecu, na czyimś mieczu."], ["Iskra", "Chodź już. I… możesz iść dzisiaj bliżej niż zwykle?"]] : [["", "Wysoko nad kraterem robi się jaśniej. Ktoś tam na górze właśnie dostał z powrotem całą rodzinę."]])],
  "boss-ogrodOgni": () => [["Ogrodniczka Salamandra", "Nie deptać! To jest rabatka! Tysiąc dwieście róż i każda ma imię! Ta, na której stoisz, to Zdzisława!"]],
  "po-ogrodOgni": () => [["Ogrodniczka Salamandra", "Mówisz, że moimi różami rozpala się piec? Pod MIECZEM? Mówili mi, że to do wazonu."], ["Ogrodniczka Salamandra", "Jutro nie dostaną ani jednej. Niech sobie rozpalają makulaturą."]],
  "boss-kuzniaKonca": () => [["Surtek", "Zamknięte. Godziny otwarcia: nigdy."], ["Ty", "Dla kogo jest ten miecz?"], ["Surtek", "Dla nikogo. Dla wszystkich. Na koniec. NIE PYTAJ KOWALA, JAK KUJE!"], ["Iskra", "Jak skoczysz mu z oczu, to młot trafi w podłogę. A wtedy pali na krzyż!"]],
  "po-kuzniaKonca": () => [["Surtek", "Miałem osiem lat, jak Wieszczka przyszła do mamy i powiedziała: „ten chłopak podpali świat”. Od tamtej pory nikt mi nie dał nawet zapałek."], ["Surtek", "Więc kuję. Bo napisane. A w nocy rozkuwam, bo nie chcę. I tak od tysiąca lat. Wiesz, jaki ja jestem zmęczony?"], ["Iskra", "Porozmawiaj z Palikiem. Myślę, że on od dawna wie, tylko boi się to powiedzieć."]],

  // Żarty w dawnym świecie. Każdy pada raz i niczego nie zmienia.
  "zart-buty": () => [["Kowal Dobromir", "Zaraz. Podnieś nogę. Drugą. Co ty robisz z tymi butami? Podeszwa jest, przepraszam za słowo, al dente."], ["Ty", "Długa historia. Dużo lawy."], ["Kowal Dobromir", "Mogę podbić blachą. Będzie dzwonić, ale przynajmniej nie będzie śmierdzieć."]],
  "zart-sopel": () => [["Karczmarka Jagna", "Skarbie, masz sopel na nosie. W lipcu."], ["Iskra", "Mówiłam. Mówiłam od trzech dni, ale nikt mnie nie słuchał."], ["Karczmarka Jagna", "Siadaj przy piecu. I nie topnij mi na podłogę."]],
  "zart-szept": () => [["Sołtys Bogna", "Czemu ty szepczesz?"], ["Ty", "…Przyzwyczajenie. Tam, skąd wracam, ktoś spał."], ["Sołtys Bogna", "Tysiąc lat? Mój Staszek tak samo. Jak przychodzi do rąbania drewna."]],
});
const ZARTY_DODATKU = [["zart-buty", "popielisko"], ["zart-sopel", "gardlo"], ["zart-szept", "senOlbrzyma"]];
// Raz na sekundę.
function pilnujDodatku() {
  if (odlozonaPostac || !dodatekOtwarty() || miejsce?.rodzaj !== "kraina" || miejsce.kraina !== "poludnie" || !wBezpiecznym()) return;
  const z = ZARTY_DODATKU.find(([id, po]) => postac.ukonczone[po] && !postac.widziane[id]);
  if (z && !postac.kolejka.length) zaplanujScene(z[0]);
}

// ---------- Rozdziały ----------

Object.assign(ROZDZIALY, {
  j1: { ksiega: 4, kraina: "jotunheim", po: "kolebka", kto: "ylva", nazwa: "Kto powiedział, że ma spać?", pytanie: "Dlaczego nikt nie zapytał olbrzyma, czy jest śpiący?", skrot: "Olbrzym położył się spać, bo Wieszczka przepowiedziała, że od jego kroków pęknie świat. Miał wtedy dziesięć lat i bardzo nie chciał nikomu zrobić krzywdy.", etapy: [
    { scena: () => [
      ["Ylva, mała olbrzymka", "Niania ci powiedziała? Mnie też mówiła: „śpi, bo musi”. A kiedy pytałam, kto kazał, śpiewała głośniej."],
      ["Ylva, mała olbrzymka", "On pisał pamiętnik. Paluchem, na skałach. Trzy kawałki leżą gdzieś przy kołysce. Sama bym poszła, ale kiedy idę, to się trzęsie. I potem wszyscy patrzą na mnie tak samo jak na niego."]],
      cele: [slady("kolebka", "Pamiętnik na skałach", ["„DZIŚ PRZYSZŁA PANI Z KIJEM. MÓWI ŻE JAK BĘDĘ CHODZIŁ TO ŚWIAT PĘKNIE. ZAPYTAŁEM JAK BARDZO. POWIEDZIAŁA ŻE CAŁY”.", "„CHODZIŁEM NA PALCACH. PĘKŁA JEDNA GÓRKA. MAŁA. PRZEPROSIŁEM JĄ”.", "„POŁOŻĘ SIĘ. JAK BĘDĘ LEŻAŁ TO NIC NIE PĘKNIE. YLVA MOŻE WZIĄĆ MOJĄ PIŁKĘ”."]), wrog("lodowik", 8)] },
    { scena: () => [
      ["Ylva, mała olbrzymka", "Mam ją. Tę piłkę. Leży pod łóżkiem i nigdy się nią nie bawiłam."],
      ["", "Mówi to bardzo spokojnie i bardzo długo potem poprawia warkocz."],
      { wybor: [
        ["„To nie twoja wina”", () => { postanow("ylva", "cieplo", 2); }, [["Ylva, mała olbrzymka", "Wiem. Tylko fajnie, że ktoś to powiedział głośno. No, szeptem."]]],
        ["„Zagrajmy tą piłką”", () => { postanow("ylva", "pilka", 2); }, [["", "Piłka ma rozmiar karety. Gracie. Przegrywasz siedem do zera i lądujesz w zaspie z ogromnym uśmiechem."], ["Ylva, mała olbrzymka", "Nic nie pękło! Widziałaś, Iskra? NIC NIE PĘKŁO!"]]],
        ["„Skąd wiadomo, że Wieszczka miała rację?”", () => { postanow("ylva", "pytanie"); }, [["Ylva, mała olbrzymka", "…Nikt nigdy tak nie zapytał. Zapisz to sobie. Ja też sobie zapiszę."]]]] }] }] },
  j2: { ksiega: 4, kraina: "jotunheim", po: "kuchniaJotunow", wczesniej: "j1", kto: "ylva", nazwa: "Śniadanie na jutro", pytanie: "Co się je po tysiącu lat snu?", skrot: "Pomagasz Gribie ugotować śniadanie, którego nikt nie zamówił. Pierwszy raz od tysiąca lat w Jotunheimie ktoś rozmawia o jutrze.", etapy: [
    { scena: () => [
      ["Kucharka Griba", "Owsianka to nie wszystko. Olbrzym po takim spaniu musi zjeść coś porządnego. Mam przepis babci. Pierwszy składnik: sól, sześć taczek."],
      ["Ylva, mała olbrzymka", "A jak on nie wstanie?"],
      ["Kucharka Griba", "To zjemy same i zrobię jutro nową. Na kogoś trzeba czekać z obiadem, dziecko. Inaczej to jest tylko jedzenie."]],
      cele: [zbierz("kuchniaJotunow", 6, "Gruda soli", "🪨"), zbierz("dolinaMamutow", 4, "Zimowa jagoda", "🌰")] },
    { scena: () => [
      ["Kucharka Griba", "Pachnie, prawda? No właśnie. Zapach poszedł w dolinę i teraz idzie tu wszystko, co ma nos."]],
      cele: [obrona("kuchniaJotunow", "garnek ze śniadaniem")] },
    { scena: () => [
      ["", "Garnek stoi. Trochę wgnieciony, trochę dumny. Para idzie prosto w stronę gór z brodą."],
      ["", "I wtedy chrapanie na chwilę milknie. Słychać, jak ktoś bardzo, bardzo wielki pociąga nosem."],
      ["Śpiący olbrzym", "…owsianka?…"],
      ["Ylva, mała olbrzymka", "On mówi. ON MÓWI! Griba, ON…"], ["Kucharka Griba", "Słyszałam, dziecko. Coś mi wpadło do oka. Chyba cebula. Nie, nie dałam cebuli. Nieważne."]] }] },
  j3: { ksiega: 4, kraina: "jotunheim", po: "senOlbrzyma", wczesniej: "j2", kto: "ylva", wielki: true, nazwa: "Dzień dobry", pytanie: "Kto ma prawo go obudzić?", skrot: "Trzeba było zdecydować, co dalej z chłopcem, który przespał całe dzieciństwo, żeby nikomu nie stała się krzywda.", etapy: [
    { scena: () => [
      ["Ylva, mała olbrzymka", "Widziałaś go tam, Iskra? Jest dalej mały? Bo ja urosłam. Trochę się boję, że mnie nie pozna."],
      ["Iskra", "Ma za dużą koszulę i liczy owce. Pomylił się przy trzystu i zaczął od nowa, żeby było uczciwie."],
      ["Ylva, mała olbrzymka", "To on."],
      ["Ylva, mała olbrzymka", "Zanim cokolwiek zrobimy, trzeba przegonić resztki tamtego snu. Siedzą jeszcze dookoła ucha i szepczą. Ty mów im głośniej."]],
      cele: [wrog("cienOlbrzyma", 6), { typ: "elita", co: "senOlbrzyma", ile: 1, wrog: "zlySen", imie: "Szept „nie wstawaj”", nazwa: "Przepędź szept przy uchu olbrzyma", rodzaj: "elita" }] },
    { scena: () => [
      ["", "Stoicie przy uchu wielkim jak brama. Wiatr ucichł. Pierwszy raz słychać tu, jak pada śnieg."],
      ["Śpiący olbrzym", "Jest tam ktoś? Bo ja już długo leżę. Czy ja już mogę?"],
      ["Ylva, mała olbrzymka", "Powiedz mu coś. Ja się rozpłaczę i będzie powódź."],
      { wybor: [
        ["„Możesz. Wstawaj powoli, a my popatrzymy, czy coś pęka”", () => { postanow("olbrzym", "wstal", 6); }, [
          ["", "Najpierw palec. Potem dłoń. Z rękawa zsuwa się las. Olbrzym siada, bardzo powoli, z miną kogoś, kto niesie pełną szklankę."],
          ["", "Pęka. Jedna górka. Mała."], ["Śpiący olbrzym", "Przepraszam! …I to wszystko? Reszta stoi?"], ["Ylva, mała olbrzymka", "Reszta stoi, głuptasie. Mam twoją piłkę."]]],
        ["„Śpij, ile chcesz. Ale teraz dlatego, że chcesz”", () => { postanow("olbrzym", "spi", 3); }, [
          ["Śpiący olbrzym", "Czyli… nie muszę?"], ["Ty", "Nic nie musisz."], ["", "Cisza. A potem olbrzym robi coś, czego nie zrobił przez tysiąc lat: przewraca się na bok i podciąga koc. Chrapanie ustaje."], ["Ylva, mała olbrzymka", "Zawsze lubił pospać w niedzielę. Przyjdę jutro. I pojutrze. Aż się wyśpi."]]],
        ["Opowiedz mu dobry sen, żeby miał co śnić", () => { postanow("olbrzym", "sen", 4); }, [
          ["Ty", "Idziesz przez świat. Świat jest twardy i nic mu nie jest. Dzieci wołają z dołu: „wyżej! wyżej!”. Siedzą ci na ramionach."], ["", "Kąciki ust, każdy długości łodzi, jadą powoli do góry. Z brody zsypuje się lawina. Bardzo mała i bardzo zadowolona."], ["Ylva, mała olbrzymka", "Uśmiecha się. Zobacz. Tysiąc lat i się UŚMIECHA."]]]] },
      ["Iskra", "Czyli przepowiednia była…"], ["Ylva, mała olbrzymka", "No właśnie. Chyba ktoś powinien porozmawiać z tą panią z kijem."]] }],
    // Po pobudce kraina układa się od nowa: tam, gdzie leżał, jest dolina.
    poKoncu: () => { if (bylo("olbrzym") && miejsce.kraina === "jotunheim" && !wyprawa) wejdzDoKrainy("jotunheim"); } },

  m1: { ksiega: 5, kraina: "muspelheim", po: "popielisko", kto: "palik", nazwa: "Pusta strona", pytanie: "Kto zamówił miecz na koniec świata?", skrot: "W księdze zamówień kuźni jest tysiąc lat garnków, podków i jeden miecz. Przy mieczu nie ma nazwiska.", etapy: [
    { scena: () => [
      ["Palik, czeladnik", "Prowadzę księgę zamówień. Garnek, garnek, podkowa, garnek. I miecz. Przy garnku jest nazwisko. Przy mieczu nic. Pusto. Nawet kleksa."],
      ["Palik, czeladnik", "Stare strony wywiało na Popielisko. Gdyby je znaleźć… Mistrz mówi, żebym nie pytał. A ja, jak nie pytam, to dostaję wysypki."]],
      cele: [slady("popielisko", "Strony z księgi zamówień", ["„Rok pierwszy. Garnek dla wdowy. Zawiasy. Miecz, wielki. Zamawia: —. Zaliczka: —. Termin: koniec świata”.", "„Rok trzysta drugi. Miecz: skuty w dzień, rozkuty w nocy. Klient się nie zgłosił. Dzięki Bogu”.", "Na marginesie, drobnym pismem: „Mama prosiła o patelnię. Nie zdążyłem”."]), wrog("wegielek", 8)] },
    { scena: () => [
      ["Palik, czeladnik", "Rozkuwa go. W nocy. Czyli te stuki, od których nie śpię… To nie jest kucie. To jest odkuwanie."],
      { wybor: [
        ["„Powiedz mu, że wiesz”", () => { postanow("palik", "prawda", 2); }, [["Palik, czeladnik", "Powiem. Jutro. No dobrze, dzisiaj. Tylko najpierw założę hełm."]]],
        ["„Zrób patelnię dla jego mamy”", () => { postanow("palik", "patelnia", 3); }, [["Palik, czeladnik", "Tysiąc lat po terminie! …Dobra. Robię największą. Z dwoma uchwytami."]]],
        ["„Na razie nic nie mów”", () => { postanow("palik", "cisza"); }, [["Palik, czeladnik", "Nic nie mówię. Zupełnie nic. O czym? O niczym."]]]] }] }] },
  m2: { ksiega: 5, kraina: "muspelheim", po: "kopalniaIskier", wczesniej: "m1", kto: "palik", nazwa: "Wiosło i drzazga", pytanie: "Czy po stu latach można oddać wiosło?", skrot: "Rodzeństwo przewoźników pokłóciło się o drogę sto lat temu. Wiosło wróciło, a razem z nim ktoś, kto umie się przyznać.", etapy: [
    { scena: () => [
      ["Przewoźniczka Milena", "Ty wozisz się z moim bratem. Powiedz mu, że wiosło ma wrócić. Połamało się? Trudno, to niech wróci w kawałkach."],
      ["", "Okazuje się, że Milan wyrzucił je sto lat temu, pięć minut po kłótni, i od stu lat szuka go co niedzielę."]],
      cele: [zbierz("rzekaZelaza", 5, "Kawałek wiosła", "🪨"), wrog("flisak", 6)] },
    { scena: () => [
      ["", "Składacie wiosło drutem i przekleństwami. Na trzonku ktoś wyciął kiedyś dwa imiona, krzywo, dziecięcą ręką."],
      ["Przewoźniczka Milena", "Miałam mu za złe drogę. A on miał rację. W lewo było bliżej. Nie mów mu."],
      { wybor: [
        ["„Powiem mu, że tęsknisz”", () => { postanow("wioslo", "tesknie", 3); }, [["Przewoźniczka Milena", "Ani mi się waż. …Powiedz tak, żeby myślał, że to on pierwszy."]]],
        ["„Sama mu powiedz”", () => { postanow("wioslo", "sama", 3); }, [["Przewoźniczka Milena", "Sto lat ćwiczę, co powiem. Mam już „cześć”. To dobry początek, nie?"]]],
        ["„W prawo też dojechałaś”", () => { postanow("wioslo", "prawo", 2); }, [["", "Milena śmieje się tak, że na lawie robią się kółka."]]]] }] }] },
  m3: { ksiega: 5, kraina: "muspelheim", po: "kuzniaKonca", wczesniej: "m2", kto: "palik", wielki: true, nazwa: "Co zrobić z końcem świata", pytanie: "Czy trzeba skończyć coś tylko dlatego, że jest zapisane?", skrot: "Surtek przestał kuć, zanim skończył. Trzeba było zdecydować, czym będzie największy miecz świata.", etapy: [
    { scena: () => [
      ["Palik, czeladnik", "Mistrz siedzi na kowadle i patrzy w ścianę. Piec stygnie. Nigdy nie stygł. Boję się, bo jak on przestał, to miecz zaczął kuć się sam."],
      ["Surtek", "Tyle razy ktoś powiedział „koniec”, że miecz w to uwierzył. Weźcie mu opiłki. I uważajcie. Jest ostry nawet tam, gdzie go nie ma."]],
      cele: [zbierz("kuzniaKonca", 6, "Garść opiłków", "⚫"), { typ: "elita", co: "kuzniaKonca", ile: 1, wrog: "mieczKonca", imie: "Miecz, który uwierzył", nazwa: "Zatrzymaj miecz, który kuje się sam", rodzaj: "elita" }] },
    { scena: () => [
      ["", "Miecz leży na podłodze kuźni. Bez ognia wygląda jak bardzo duży kawałek żelaza, któremu ktoś nagadał głupot."],
      ["Surtek", "I co teraz? Umiem tylko to jedno. Tysiąc lat jednego miecza."],
      { wybor: [
        ["„Przekuj go na coś, czego ktoś potrzebuje”", () => { postanow("miecz", "przekuty", 6); }, [
          ["Palik, czeladnik", "Mogę? Mistrzu, mogę ja? Z tego wyjdzie dzwon, sześć pługów, huśtawka i PATELNIA."], ["Surtek", "Dla mamy."], ["", "Pierwszy raz od tysiąca lat młot brzmi jak robota, a nie jak wyrok."]]],
        ["„Zostaw go nieskończonym. Na zawsze”", () => { postanow("miecz", "niedokonczony", 4); }, [
          ["Surtek", "Nieskończony. Czyli koniec świata się… spóźni?"], ["Ty", "Bezterminowo."], ["", "Surtek wiesza miecz nad drzwiami, wpisuje w księdze „w realizacji” i pierwszy raz od tysiąca lat idzie na obiad."]]],
        ["„Skończ go i oddaj mnie. Ja go nie użyję”", () => { postanow("miecz", "skonczony", -2); }, [
          ["Surtek", "Wszyscy tak mówią. …Ale ty pierwsza osoba, której wierzę."], ["", "Ostatnie uderzenie. Świat się nie kończy. Trochę głupia cisza."], ["Iskra", "Czyli można mieć w domu koniec świata i dalej zmywać naczynia. Dobrze wiedzieć."]]]] },
      ["Surtek", "Został mi jeden rachunek. Chciałbym zapytać Wieszczkę, skąd wiedziała. Ylva z Jotunheimu szuka jej tak samo jak ja."]] }] },
  f1: { ksiega: 5, kraina: "muspelheim", po: "senOlbrzyma", wczesniej: "m3", warunek: () => rozdzialSkonczony("j3"), kto: "palik", wielki: true, nazwa: "Wieszczka, która się pomyliła", pytanie: "Skąd właściwie wiadomo, że świat się skończy?", skrot: "Obie przepowiednie wymyśliła jedna samotna osoba, która chciała, żeby ktoś do niej przyszedł.", etapy: [
    { scena: () => [
      ["Ylva, mała olbrzymka", "Przyszłam na piechotę! Przez pół świata! I wiecie co? NIC NIE PĘKŁO. No, jeden most. Ale był brzydki."],
      ["Palik, czeladnik", "Ona stoi w namiocie za Ogrodem ogników. Wieszczka. Z kijem. Zajrzałem, a ona powiedziała: „wiedziałam, że przyjdziesz”. I szybko schowała ciasto. Dla ośmiu osób."],
      ["Surtek", "Tylko że teraz idą tam wszyscy, których nastraszyła. Z widłami. A ja, choć mam powód większy niż oni, nie chcę, żeby ktoś się przez nią stał taki, jak o mnie mówili."]],
      cele: [obrona("ogrodOgni", "namiot Wieszczki"), wrog("kowadlak", 6)] },
    { scena: () => [
      ["Wieszczka", "Dziękuję. Czego chcecie? Przyszłości? Mam ładną, świeżą. Ktoś wysoki, podróż…"],
      ["Ylva, mała olbrzymka", "Mój brat przespał tysiąc lat."], ["Surtek", "A ja przez tysiąc lat nie zapaliłem sobie świeczki na torcie."],
      ["", "Wieszczka siada. Długo ogląda swój kij. To zwykły kij. Widać, że od miotły."],
      ["Wieszczka", "Kiedy mówiłam, że będzie dobrze, wszyscy szli do domu. Kiedy powiedziałam, że świat pęknie, ludzie wracali. Pytali. Siedzieli przy ogniu. Ktoś raz przyniósł ciasto."],
      ["Wieszczka", "Nie widzę przyszłości. Nigdy nie widziałam. Widziałam tylko, że siedzę tu sama."],
      ["Iskra", "Ja kiedyś spadłam z nieba i wołałam. I gdyby nikt nie przyszedł… nie wiem, co bym zaczęła wołać."],
      { wybor: [
        ["„Musisz im to powiedzieć. Wszystkim”", () => { postanow("wieszczka", "prawda", 5); }, [
          ["Wieszczka", "Przyjdą źli."], ["Ty", "Ale przyjdą."], ["", "Przychodzą. Krzyczą do wieczora. A potem ktoś pyta, czy zostało jeszcze tamto ciasto."]]],
        ["„Przepowiedz nam coś jeszcze raz. Od nowa”", () => { postanow("wieszczka", "nowa", 4); }, [
          ["Wieszczka", "Widzę… chłopca, który chodzi, a ziemia go trzyma. Widzę kowala, który zapala świeczkę. I nic. I nic się nie pali."], ["Surtek", "Skąd to wiesz?"], ["Wieszczka", "Nie wiem. Tym razem bardzo bym chciała, żeby tak było."]]],
        ["„Oddasz im tysiąc lat? Nie? To żyj z tym sama”", () => { postanow("wieszczka", "sama", -4); }, [
          ["Wieszczka", "…To jest jedyna przepowiednia, której się bałam."], ["Ylva, mała olbrzymka", "Ja i tak do niej zajrzę. Kiedyś. Jak przestanę być zła. Ktoś musi."]]]] },
      ["", { wstal: "Na horyzoncie ktoś ogromny idzie na palcach i macha. Ziemia tylko trochę podskakuje.", spi: "Daleko na północy ktoś przewraca się na drugi bok i mruczy przez sen coś miłego.", sen: "Daleko na północy ktoś śmieje się przez sen, a śnieg pada stamtąd bokiem." }[postac.decyzje.olbrzym] || "Daleko na północy ktoś głęboko oddycha."],
      ["Iskra", "Wiesz, co jest w tym najlepsze? Świat miał się skończyć dwa razy. I ani razu mu się nie chciało."]] }] },
});

// Czyny zaczynają się od „Ktoś”, tak jak reszta w skutki.js.
Object.assign(CZYNY, {
  "olbrzym=wstal": ["🧊", "Ktoś pozwolił olbrzymowi wstać", "Pękła jedna górka. Mała. W Jotunheimie została dolina w kształcie chłopca."], "olbrzym=spi": ["🧊", "Ktoś pozwolił olbrzymowi spać, bo chce", "Śpi na boku. Już nie chrapie tak głośno."], "olbrzym=sen": ["🧊", "Ktoś opowiedział olbrzymowi dobry sen", "Uśmiecha się przez sen."],
  "miecz=przekuty": ["🍳", "Ktoś przekuł koniec świata na patelnię", "I na dzwon, sześć pługów i huśtawkę."], "miecz=niedokonczony": ["📒", "Ktoś odłożył koniec świata bezterminowo", "W księdze stoi: „w realizacji”."], "miecz=skonczony": ["🗡️", "Ktoś trzyma w domu koniec świata", "I dalej zmywa naczynia."],
  "wieszczka=prawda": ["🎂", "Ktoś kazał Wieszczce powiedzieć prawdę", "Przyszli źli, zostali na ciasto."], "wieszczka=nowa": ["🔮", "Ktoś poprosił o nową przepowiednię", "Ta jest o świeczce, od której nic się nie zapali."], "wieszczka=sama": ["🕯️", "Ktoś zostawił Wieszczkę samą", "Ylva mówi, że kiedyś do niej zajrzy.", true],
});
// Trzy zakończenia mają premie o podobnej wartości, więc wybór jest sprawą serca, nie rachunku.
ZRODLA_PREMII.push((dodaj) => {
  if (odlozonaPostac) return;
  dodaj({ wstal: { zycieProc: 0.02 }, spi: { pancerz: 0.01 }, sen: { zdobycz: 0.03 } }[postac.decyzje.olbrzym] || {});
  dodaj({ przekuty: { zdobycz: 0.03 }, niedokonczony: { zycieProc: 0.02 }, skonczony: { obrazenia: 0.015 } }[postac.decyzje.miecz] || {});
});

// ---------- Opowieści krain i kartki z lochów ----------

dolozUkryte(OPOWIESCI, {
  jotunheim: { tytul: "Trzydzieści skarpetek", czesci: [
    "Mama olbrzyma robiła na drutach. Druty miała z dwóch masztów, a kłębek toczyło czterech ludzi.", "Każdej zimy robiła jedną skarpetkę. Zawsze jedną. „Druga będzie na przyszły rok” mówiła. „Musi mieć na co czekać”.",
    "Kiedy poszedł spać, nie przestała. Robiła większe, bo przecież rośnie.", "Wiatr kradł je z progu, jedną po drugiej, i roznosił po całej krainie. Udawała, że nie widzi.",
    "Dziś sama jest już trochę górą. Siedzi na skraju świata z drutami w ręku i liczy oczka.", "Trzydzieści skarpetek. Piętnaście par. Żadna nie pasuje do drugiej i każda jest ciepła."],
    final: [["", "Układasz trzydzieści skarpetek na śniegu. Na horyzoncie coś wielkiego powoli odwraca głowę."], ["", "Długo patrzy. Potem słychać cichy stukot dwóch masztów. Zaczęła trzydziestą pierwszą."], ["Iskra", "Myślisz, że robi czapki? Dla bardzo małych głów?"]] },
  muspelheim: { tytul: "O dmuchaczu szkła", czesci: [
    "W Letniskowie mieszkał dmuchacz szkła, który płakał przy pracy. Mówił, że to od dymu.", "Łzy spadały na gorące szkło i zastygały w środku. Dzieci zbierały je jak kamyki.",
    "Ktoś zauważył, że każda łza świeci inaczej. Jedna jak wesele, inna jak zamknięte drzwi.", "Zapytali go wreszcie, o czym myśli. „O wszystkich, którzy wyjechali tam, gdzie jest chłodniej” odpowiedział.",
    "Kiedy umarł, piec sam zgasł. Rano wszystkie jego łzy zapaliły się w kieszeniach, na półkach i w szufladach.", "Ci, którzy wyjechali, przyjechali je zobaczyć. Niektórzy zostali."],
    final: [["", "Trzydzieści szklanych łez świeci w twoich dłoniach. Kiedy przyłożysz je do ucha, słychać rozmowy przy stole."], ["Iskra", "On nie płakał z żalu. On ich po prostu zbierał, żeby nikt się nie zgubił."]] },
});
Object.assign(HISTORIE, {
  kolebka: ["Z zeszytu niani: „Noc pierwsza. Usnął przy trzeciej zwrotce. Jaki on spokojny”.", "„Noc sto tysięczna. Zapomniałam słów, więc nucę. Misiowi też się nudzi”.", "„Dzisiaj przez sen złapał mnie za palec. Całą. Siedziałam tak do rana”."],
  gardlo: ["Tabliczka: „Uwaga, wdech co siedem uderzeń serca. Jego serca. Twojego: czterdzieści”.", "Notatka badacza: „Dzień czwarty. Wciągnęło mi namiot. Dzień piąty. Oddało namiot i trzy owce, nie moje”.", "Na samym końcu gardła ktoś napisał węglem: „Powiedz AAA”."],
  kuchniaJotunow: ["Przepis: „Wziąć jezioro. Posolić”.", "Dopisek: „Wczorajszy bohater był żylasty. Zwrócić mu buty”.", "Na odwrocie: „Ulubione danie małego: skórka od chleba. Zawsze zostawiam mu skórkę”."],
  dolinaMamutow: ["Rysunek na skale: mnóstwo mamutów biegnie w jedną stronę. Za nimi mały, smutny patyczak.", "Drugi rysunek, dużo młodszy: mamuty chodzą w kółko. Patyczak leży.", "Trzeci jest niedokończony. Ktoś narysował mamuta i wyciągniętą trąbę. Obok zostawił puste miejsce."],
  senOlbrzyma: ["Kartka jest z waty i pisze się sama: „owca, owca, owca, wujek Bjorn, owca”.", "„Śniło mi się, że spałem. Obudziłem się i dalej spałem. Bardzo dziwny dzień”.", "„Gdyby ktoś to czytał: jestem tu. Nie jestem straszny. Tylko duży”."],
  popielisko: ["Ogłoszenie: „Sprzedam dom. Stan: komin”.", "Z dziennika kominiarza: „Wyczyściłem niebo do połowy. Druga połowa jutro”.", "„Mistrz pytał, czy dym jest wystarczająco gęsty. Płakał. Powiedziałem, że to od dymu”."],
  rzekaZelaza: ["Rozkład kursów: „Tam: żelazo. Z powrotem: to samo żelazo”.", "List, nigdy niewysłany: „Milan. Miałeś rację z tym lewo. Nie, skreśl”.", "Ten sam list, inny charakter pisma, przyszedł z drugiej strony: „Milena. W prawo też było ładnie”."],
  kopalniaIskier: ["Norma dzienna: „Iskier: czterdzieści. Pytań: zero”.", "Wydrapane na ścianie: „Ta mała śpiewała. Udawałem, że nie słyszę. Oddaję kilof”.", "Na dnie szybu ktoś ustawił rząd kamyków. Strzałkę. W górę."],
  ogrodOgni: ["Metryczka: „Zdzisława. Róża pnąca. Lubi oliwę i plotki”.", "„Dziś posadziłam coś zimnego i białego. Nie wiem, co to. Przykryłam dłońmi”.", "„To płatek śniegu. Ma na imię Zdzisława Druga. Nikomu nie mówię”."],
  kuzniaKonca: ["Reklamacja: „Miecz za duży”. Podpis nieczytelny. Data: jutro.", "Rysunek dziecka: chłopiec z zapałką, a obok dużo ludzi z wiadrami. Chłopiec zapala tort.", "Na odwrocie, dorosłą ręką: „Nigdy nie chciałem nic podpalić. Chciałem, żeby było jasno”."],
});

// ---------- Kamienie z ciekawostkami i rzeczy do dotknięcia ----------

// Prawdziwe ciekawostki. Mity są z „Eddy” i pieśni staronordyckich, reszta z przyrody i historii.
const CIEKAWE_KAMIENIE = {
  jotunheim: [
    "W staronordyckich opowieściach Thor przenocował kiedyś w dziwnej jaskini z pięcioma korytarzami. Rano okazało się, że to rękawica olbrzyma Skrymira.",
    "Olbrzym Thrym ukradł Thorowi młot i zażądał za niego ręki bogini Frei. Na ślub pojechał sam Thor, w sukni i welonie. Zdradził go apetyt: zjadł wołu i osiem łososi.",
    "Hati to wilk, który goni po niebie księżyc. Słońce goni inny wilk, Skoll. Tak dawni ludzie Północy tłumaczyli, dlaczego jedno i drugie tak się spieszy.",
    "Według mitów świat powstał z ciała praolbrzyma Ymira: z krwi morza, z kości góry, a z czaszki niebo. Chodzenie po olbrzymie to więc stara tradycja.",
    "Lodowce są niebieskie naprawdę, a nie od odbicia nieba. Gruby lód pochłania czerwoną część światła i zostawia niebieską.",
    "Kiedy piramidy w Gizie już stały, na Wyspie Wrangla żyły jeszcze ostatnie mamuty. Wymarły około cztery tysiące lat temu.",
    "Świeży śnieg naprawdę wycisza świat. Między płatkami jest pełno powietrza, które pochłania dźwięk.",
    "Pod lodem Antarktydy, prawie cztery kilometry w dół, leży jezioro Wostok. Woda w nim jest płynna, choć nad nim zmierzono jedną z najniższych temperatur na Ziemi: minus 89 stopni.",
    "Płatki śniegu mają sześć ramion, bo tak układają się cząsteczki wody, kiedy zamarzają. Płatek z pięcioma ramionami to zawsze pomyłka rysownika.",
    "Lód pływa, bo jest lżejszy od wody. Gdyby tonął, jeziora zamarzałyby od dna i ryby nie miałyby gdzie przezimować."],
  muspelheim: [
    "W mitach Północy Surtr strzeże Muspelheimu z płonącym mieczem i czeka na koniec świata. Kto go tam postawił, tego mity nie mówią.",
    "W 1963 roku koło Islandii z morza wyrosła nowa wyspa. Nazwano ją Surtsey, wyspa Surtra. Naukowcy patrzą na niej, jak życie zaczyna się od zera.",
    "Słowo „gejzer” pochodzi od jednego konkretnego gejzeru na Islandii. Nazywa się Geysir, czyli mniej więcej „ten, który tryska”.",
    "Piorun nagrzewa powietrze do około trzydziestu tysięcy stopni. To pięć razy więcej, niż ma powierzchnia Słońca.",
    "Popiół wulkaniczny nie jest popiołem. To drobinki skał i szkła. Dlatego nie rozpuszcza się w wodzie i potrafi porysować szybę.",
    "Pumeks to skała, która pływa. Jest w nim tyle pęcherzyków, że po wybuchach podmorskich wulkanów po oceanie dryfują całe pumeksowe wyspy.",
    "Wybuch wulkanu Krakatau w 1883 roku słyszano na wyspie Rodrigues, prawie pięć tysięcy kilometrów dalej. Myślano, że to strzały z armat.",
    "Bazaltowe słupy pękają w sześciokąty same z siebie, kiedy lawa powoli stygnie. W Polsce można je zobaczyć na Pogórzu Kaczawskim, w rezerwacie Małe Organy Myśliborskie.",
    "Prawie dwa tysiące lat temu w Górach Świętokrzyskich wytapiano żelazo w glinianych piecach zwanych dymarkami. Były ich tam setki tysięcy.",
    "W stanie nieważkości płomień świeczki nie ma czubka. Jest okrągły i niebieski, bo ciepłe powietrze nie wie, gdzie jest góra."],
};
const kluczKamienia = (nr) => "kamien" + nr;
const ileKamieni = (kraina, p = postac) => CIEKAWE_KAMIENIE[kraina].filter((_, nr) => p.odkrycia?.[`${kraina}/${kluczKamienia(nr)}`]).length;
const dotkniete = (id) => Boolean(postac.odkrycia?.["ciekawe/" + id]);
// gdzie: [x, z] względem olbrzyma albo nic, wtedy miejsce się losuje. Po przebudzeniu olbrzyma rzeczy na nim zamieniają się w ślady.
const poPobudce = (tekst) => () => (olbrzymWstal() ? [["", "Olbrzym wstał i poszedł. Zostało wgłębienie wypełnione wiosenną wodą i czyjś mały, bardzo duży liścik: „WRÓCĘ NA KOLACJĘ”."]] : tekst());
const CIEKAWOSTKI = {
  jotunheim: [
    { id: "ucho", ikona: "👂", gdzie: [-46, 14], opis: "Szepnij olbrzymowi do ucha", scena: poPobudce(() => [["Ty", "Halo?"], ["Śpiący olbrzym", "…trzysta czterdzieści osiem… trzysta… no i masz. Od początku."], ["Iskra", "Ojej. Chodźmy. Szybko. Cicho."]]) },
    { id: "nos", ikona: "🤧", gdzie: [-41, 0], opis: "Połaskocz olbrzyma w nos", scena: poPobudce(() => [["Iskra", "Nie."], ["Iskra", "Nie rób tego."], ["Iskra", "Widzę twoją minę i mówię: NIE."], ["Śpiący olbrzym", "Aaa… aaaaa…"]]), potem: () => { if (olbrzymWstal()) return; const kat = Math.atan2(bohater.x - LOD_I_OGIEN.olbrzym.x, 176) * 0.4; zagrajDzwiek("grzmot"); wstrzasnij(1); wyrzucBohatera(bohater.x + Math.sin(kat) * 88, bohater.z + Math.cos(kat) * 88, 3.2, 34); napisNad(bohater, "PSIK!", "#e0f6ff", 34); } },
    { id: "serce", ikona: "💗", gdzie: [-6, 0], opis: "Połóż dłoń na sercu olbrzyma", scena: poPobudce(() => [["", "Kładziesz dłoń na wełnianym swetrze, przez który przerosła trawa. Czekasz. Długo."], ["", "Bum."], ["", "…"], ["", "Bum."], ["Iskra", "Bije powoli, bo jest ogromne. Zmieściłoby się w nim całe miasto. Szkoda, że nikt nie próbował."]]) },
    { id: "kieszen", ikona: "🧵", gdzie: [16, 11], opis: "Zajrzyj olbrzymowi do kieszeni", scena: poPobudce(() => [["", "W kieszeni jest: kamyk wielkości stodoły, sznurek gruby jak drzewo, zaschnięty rogalik oraz statek."], ["", "Na burcie statku ktoś napisał: „Mój. Nie zabierać do kąpieli bez zgody mamy”."]]), zloto: 3 },
    { id: "balwanek", ikona: "⛄", rysuj: (b2) => { b2.dodaj(kula(0.55), "#ffffff", [0, 0.45, 0]).dodaj(kula(0.38), "#ffffff", [0, 1.2, 0]).dodaj(kula(0.26), "#ffffff", [0, 1.75, 0]).dodaj(stozek(0.05, 0.28), "#e8782a", [0, 1.75, 0.34], LEZY).dodaj(walec(0.22, 0.24, 0.3, 12), "#2a2430", [0, 2.06, 0]).dodaj(walec(0.34, 0.34, 0.04, 12), "#2a2430", [0, 1.94, 0]); for (const k of [-1, 1]) b2.dodaj(kula(0.035, 0), "#1a1420", [k * 0.1, 1.82, 0.24]); }, opis: "Przywitaj się z bałwanem", scena: () => [["Ty", "Dzień dobry."], ["", "Bałwan milczy."], ["Iskra", "Tu wszystko się rusza i gada. Mamuty gadają. Zupa gada. A bałwan nie?"], ["", "Odchodzicie. Za plecami ktoś mówi bardzo cicho: „uff”."]] },
  ],
  muspelheim: [
    { id: "reklamacje", ikona: "📮", rysuj: (b2) => b2.dodaj(walec(0.07, 0.09, 1.3, 8), "#4a3428", [0, 0.65, 0]).dodaj(kostka(0.6, 0.45, 0.4), "#b8342c", [0, 1.4, 0]).dodaj(kostka(0.4, 0.05, 0.05), "#1a1014", [0, 1.48, 0.2]), opis: "Zajrzyj do skrzynki na reklamacje", scena: () => [["", "W środku są trzy kartki. „Za gorąco”. „Za gorąco”. „Zupa była za zimna”."], ["Iskra", "Ktoś odpisał pod spodem: „Rozpatrzono pozytywnie. Dorzucono do pieca”."]] },
    { id: "lezak", ikona: "🏖️", rysuj: (b2) => { b2.dodaj(kostka(0.8, 0.1, 1.4), "#e8c04a", [0, 0.5, 0.2]).dodaj(kostka(0.8, 0.1, 1), "#e8c04a", [0, 0.85, -0.75], [0.9, 0, 0]); for (const x of [-0.35, 0.35]) for (const z of [-0.3, 0.7]) b2.dodaj(walec(0.04, 0.04, 0.5, 6), "#6a4a34", [x, 0.25, z]); b2.dodaj(walec(0.04, 0.04, 2.4, 6), "#6a4a34", [0.9, 1.2, -0.4]).dodaj(stozek(1.3, 0.5, 10), "#d8443a", [0.9, 2.5, -0.4]); }, opis: "Połóż się na leżaku", scena: () => [["", "Ktoś postawił leżak z widokiem na rzekę lawy. Obok parasol. Parasol płonie."], ["Ty", "Pięć minut."], ["Iskra", "Pięć minut i będzie nas pół."]] },
    { id: "guzik", ikona: "🔴", rysuj: (b2, s) => { b2.dodaj(walec(0.4, 0.5, 0.9, 12), "#5a5460", [0, 0.45, 0]); s.dodaj(walec(0.24, 0.26, 0.16, 14), "#ff3a2a", [0, 0.96, 0]); }, opis: "Naciśnij guzik „NIE NACISKAĆ”", scena: () => [["", "Klik."], ["", "Nic się nie dzieje."], ["", "Daleko za horyzontem wybucha wulkan. Pewnie przypadek."], ["Iskra", "Naciśnij jeszcze raz. Nie, żartowałam. NIE NACISKAJ."]], potem: () => { wstrzasnij(0.9); zagrajDzwiek("grzmot"); for (const g of miejsce.dodatek?.gejzery || []) g.t = LOD_I_OGIEN.okres - 0.5; } },
    { id: "jajecznica", ikona: "🍳", rysuj: (b2) => b2.dodaj(glaz(1, 7, 3), "#3a3034", [0, 0.2, 0], [], [1.3, 0.5, 1.1]).dodaj(walec(0.5, 0.42, 0.1, 18), "#2a2a30", [0, 0.72, 0]).dodaj(obly([[0.45, 0.75, 0, 0.05], [1.2, 0.85, 0, 0.05]], 7), "#5a3a28").dodaj(kula(0.36), "#fff8ec", [0, 0.76, 0], [], [1, 0.12, 0.9]).dodaj(kula(0.13), "#ffb02a", [0.05, 0.8, 0], [], [1, 0.5, 1]), opis: "Spróbuj jajka z kamienia", scena: () => [["", "Kamień jest tak gorący, że jajko usmażyło się samo. Komu? Obok leży widelec i kartka: „Dla mamy, jakby wpadła”."], ["", "Zostawiasz jajko. Dokładasz szczyptę soli."]] },
    { id: "termometr", ikona: "🌡️", rysuj: (b2, s) => { b2.dodaj(kostka(0.5, 2.6, 0.12), "#e8dcc8", [0, 1.4, 0]); s.dodaj(walec(0.05, 0.05, 2.3, 8), "#ff3a2a", [0, 1.45, 0.08]).dodaj(kula(0.14), "#ff3a2a", [0, 0.3, 0.08]); }, opis: "Sprawdź temperaturę", scena: () => [["", "Skala ma cztery kreski: „ciepło”, „ciepło”, „bardzo ciepło” i „koszula”."], ["Ty", "Co znaczy „koszula”?"], ["Iskra", "Płonie ci."]] },
  ],
};
function postawCiekawostki(m) {
  m.ciekawostki = []; if (odlozonaPostac) return;
  const los = losowanie(miejsce.kraina.length * 311 + 7), o = LOD_I_OGIEN.olbrzym, wolne = (luz) => { for (let i = 0; i < 60; i++) { const p = dzikieMiejsce(los, 6); if (p && !wZajetym(m, ...p, 2) && m.ciekawostki.every((q) => Math.hypot(q.x - p[0], q.z - p[1]) > luz)) return p; } return null; };
  const dodaj = (q, x, z) => {
    if (q.rysuj) { const b2 = new Bryla(), s = new Bryla(); q.rysuj(b2, s); dodajBryle(b2, s, x, z, Math.atan2(-x, -z)); dodajPrzeszkode(x, z, 0.5); }
    m.ciekawostki.push({ ...q, x, z });
  };
  for (const c1 of CIEKAWOSTKI[miejsce.kraina]) { const p = c1.gdzie ? [o.x + c1.gdzie[0], o.z + c1.gdzie[1]] : wolne(45); if (p) dodaj({ ...c1, klucz: c1.id }, ...p); }
  CIEKAWE_KAMIENIE[miejsce.kraina].forEach((tekst, nr) => { const p = wolne(34); if (p) dodaj({ klucz: "kamien-" + nr, kamien: nr, tekst, ikona: "🪨", rysuj: (b2, s) => { b2.dodaj(glaz(1, nr + 3, 3), miejsce.kraina === "jotunheim" ? "#8a98a8" : "#4a3e42", [0, 1.1, 0], [0, 0, 0.04], [0.85, 1.6, 0.45]); for (let i = 0; i < 5; i++) s.dodaj(kostka(0.3 - (i % 2) * 0.1, 0.05, 0.05), miejsce.kraina === "jotunheim" ? "#8fe4ff" : "#ffb04a", [0, 0.5 + i * 0.33, 0.47 - Math.abs(i - 2) * 0.03], [0, 0, i % 2 ? 0.7 : -0.6]); } }, ...p); });
}
function dodatekObok() {
  const m = miejsce.dodatek; if (!m?.ciekawostki || odlozonaPostac) return null;
  for (const q of m.ciekawostki) {
    const d = odleglosc(q, bohater); if (d < 26) q.zauwazona = true; if (d > (q.gdzie ? 5 : 2.8)) continue;
    if (q.kamien !== undefined) return { opis: "Przeczytaj kamień", zrob: () => czytajKamien(q) };
    return { opis: q.opis, zrob: () => pokazScene(q.scena(), () => { if (!dotkniete(q.id)) { (postac.odkrycia ||= {})["ciekawe/" + q.id] = 1; const zl = postac.poziom * 12 * (q.zloto || 1); postac.zloto += zl; dziennik(`👆 Za ciekawość: ${liczba(zl)} zł`, "#ffe0a8"); sprawdzOsiagniecia(); zapiszGre(); } q.potem?.(); }) };
  }
  return null;
}
function czytajKamien(q) {
  const k = miejsce.kraina, nowy = !znalezione(kluczKamienia(q.kamien));
  if (nowy) { odkryj(kluczKamienia(q.kamien)); dajDoswiadczenie(Math.round(progPoziomu(postac.poziom) * 0.02)); zagrajDzwiek("wspomnienie"); }
  const n = ileKamieni(k), z = CIEKAWE_KAMIENIE[k].length;
  if (nowy && n === z) { postac.punkty++; oglos("🪨 Komplet kamieni", "Znasz wszystkie ciekawostki tej krainy: punkt statystyk!"); }
  if (nowy) { sprawdzOsiagniecia(); zapiszGre(); }
  pokazRozmowe("🪨 Czy wiesz, że…", [q.tekst, el("p", `Kamienie w tej krainie: ${n} z ${z}.`, "ciche")], []);
}
