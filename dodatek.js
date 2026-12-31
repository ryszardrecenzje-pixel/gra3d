// Darmowy dodatek „Lód i ogień”: dane dziesięciu lochów Jotunheimu i Muspelheimu, wrogowie, surowce i zestawy. Same krainy: swiaty-dodatku.js, opowieść: saga-dodatku.js, hasło: haslo.js.
// Lochy i krainy dodatku są w LOCHY, KRAINY itd. jako pola niewyliczalne: działają po nazwie, ale nie wchodzą do list „wszystkich lochów” (wieża, otchłań, wyzwania, osiągnięcia, główne zadania).

function dolozUkryte(cel, wpisy) { for (const [k, v] of Object.entries(wpisy)) Object.defineProperty(cel, k, { value: v, enumerable: false, writable: true, configurable: true }); }
const LOCHY_DODATKU = ["kolebka", "gardlo", "kuchniaJotunow", "dolinaMamutow", "senOlbrzyma", "popielisko", "rzekaZelaza", "kopalniaIskier", "ogrodOgni", "kuzniaKonca"];
const KRAINY_DODATKU = ["jotunheim", "muspelheim"];
const dodatekOtwarty = () => Boolean(konto?.dodatek);
const wszystkieLochy = () => [...Object.keys(LOCHY), ...LOCHY_DODATKU];
// Nazwy pól razem z dodatkiem, gdy gracz go odblokował. Do list, które mają go pokazać.
const zDodatkiem = (o) => [...Object.keys(o), ...(dodatekOtwarty() ? KRAINY_DODATKU.filter((k) => o[k]) : [])];

// Hart: wrogowie dodatku tracą pełne życie tylko do pewnego tempa, a z nadwyżki przechodzi mała część. Dzięki temu są trudni i na 30., i na 200. poziomie, bez względu na sprzęt.
const HART = { slaby: 3, sredni: 4.5, silny: 7, elita: 18, boss: 50, nadwyzka: 0.015, zapas: 0.07 }; // ile sekund najmniej trwa walka w pełnym tempie; zapas: ile życia można zabrać jednym ciosem
const wDodatku = () => Boolean(LOCHY[wyprawa?.loch]?.dodatek || !wyprawa && KRAINY_DODATKU.includes(miejsce?.kraina));
// W podstawie gry hart rośnie od 12. do 60. poziomu wroga, żeby grupy nie padały od jednego czaru. Tryby z własną skalą trudności go nie mają.
const HART_PODSTAWY = { slaby: 2, sredni: 3, silny: 5, elita: 13, boss: 34, od: 12, pelny: 60, atak: 0.3, atakGrupy: 0.05 };
const stopienHartu = (poziom) => ogranicz((poziom - HART_PODSTAWY.od) / (HART_PODSTAWY.pelny - HART_PODSTAWY.od), 0, 1);
const stopienDodatku = (poziom) => ogranicz((poziom - 30) / 50, 0, 1);
const bezHartu = (w = wyprawa) => Boolean(w && (w.wieza || w.rajd || w.weekend || w.wyzwanie || w.otchlan || w.potyczka || w.pojedynek || w.krater));
function hartWroga(rodzaj, poziom) {
  if (wDodatku()) return (HART[rodzaj] || 0) * (0.5 + 0.5 * stopienDodatku(poziom)); // młoda postać i tak bije wolno
  if (bezHartu()) return 0;
  return (HART_PODSTAWY[rodzaj] || 0) * stopienHartu(poziom);
}
// Zaprawa 0–1: zahartowany wróg krócej stoi ogłuszony, szybciej ponawia ciosy i częściej omija szkielet. Bossów nie dotyczy.
const zaprawaWroga = (w, poziom) => (w.hart && w.rodzaj !== "boss" ? (wDodatku() ? stopienDodatku(poziom) : 0.8 * stopienHartu(poziom)) : 0);
const naSluge = (w) => Math.random() < (ZASADY.slugaOslona + premia("slugaOslona")) * (1 - 0.45 * (w.zaprawa || 0));
// Wrogowie też mocniej biją: w podstawie od 25. poziomu, na 60. o HART_PODSTAWY.atak (grupy mniej, bo biją wszyscy naraz), w dodatku od 30., na 80. o połowę.
const atakZHartem = (poziom, rodzaj) => (wDodatku() ? 1 + 0.5 * stopienDodatku(poziom) : bezHartu() ? 1 : 1 + (rodzaj === "boss" ? HART_PODSTAWY.atak : HART_PODSTAWY.atakGrupy) * ogranicz((poziom - 25) / 35, 0, 1));
function zahartowany(w, d) {
  w.surowe = (w.surowe || 0) + d;
  const najwiecej = w.maks * Math.max(HART.zapas, 1 / w.hart / 2);
  w.zapasHartu = Math.min(najwiecej, (w.zapasHartu ?? najwiecej) + (czasGry - (w.hartOd ?? czasGry)) * w.maks / w.hart); w.hartOd = czasGry;
  const pelne = Math.min(d, w.zapasHartu); w.zapasHartu -= pelne;
  if (d > pelne * 2 && !odlozonaPostac && !postac.widziane.hart) { postac.widziane.hart = 1; dziennik("🛡️ Ten wróg jest zahartowany: im szybciej bijesz, tym słabiej działa nadwyżka. Silni wrogowie nie padają już od jednego ciosu.", "#ffd8a0"); }
  return pelne + (d - pelne) * HART.nadwyzka;
}

{
  const wrog1 = (nazwa, slabosc, odpornosc, nr, lupy, reszta = {}) => ({ slabosc, odpornosc, nazwa, zycie: [25, 42, 68][nr], atak: [[6, 10], [7, 11], [8, 13]][nr], doswiadczenie: [10, 20, 30][nr], lupy, ...(nr === 1 ? { zDystansu: true } : {}), ...(nr === 2 ? { ciezki: true } : {}), ...reszta });
  const boss1 = (nazwa, slabosc, odpornosc, sztuczka, faza, rozmiar, lupy, reszta = {}) => ({ slabosc, odpornosc, boss: true, sztuczka, faza, nazwa, zycie: 172, atak: [14, 21], doswiadczenie: 195, rozmiar, lupy, ...reszta });
  const tajny1 = (nazwa, slabosc, odpornosc, sztuczka, faza, rozmiar, lupy, reszta = {}) => ({ ...boss1(nazwa, slabosc, odpornosc, sztuczka, faza, rozmiar, lupy), tajny: true, coIleZamach: 2, zycie: 238, atak: [17, 24], doswiadczenie: 330, ...reszta });
  const S = { skora: [2, 3] }, R = { ruda: [3, 4] }, K = { krysztal: [2, 3] }, B = { krysztal: [5, 6], skora: [4, 5], serce: [6, 6] }, BR = { ruda: [7, 8], krysztal: [3, 4], serce: [6, 6] };
  Object.assign(PRZECIWNICY, {
    // Jotunheim
    lodowik: wrog1("Lodowy chochlik", ["ogien", "obuch"], ["lod"], 0, K), snieznaNianka: wrog1("Śnieżna pomoc domowa", ["ogien", "swiatlo"], ["lod"], 1, K), balwan: wrog1("Bałwan na służbie", ["ogien", "obuch"], ["lod", "ostrze"], 2, R),
    skadwa: boss1("Niania Skadwa", ["ogien", "ostrze"], ["lod"], "kolysanka", ["lodowik", "lodowik"], 1.7, B), pluszak: tajny1("Pluszowy miś olbrzyma", ["ogien", "ostrze"], ["obuch", "trucizna"], "tupniecie", "szal", 1.9, B, { ciezki: true }),
    chrapniecie: wrog1("Chrapnięcie", ["obuch", "mrok"], ["ostrze"], 0, K), sowaSniezna: wrog1("Śnieżna sowa", ["ogien", "ostrze"], ["lod"], 1, S), katar: wrog1("Zamarznięty katar", ["ogien", "obuch"], ["lod", "trucizna"], 2, R),
    chrap: boss1("Chrap Wielki", ["obuch", "ogien"], ["ostrze", "lod"], "wdechWydech", "szal", 1.6, BR), kichniecie: tajny1("Zgubione kichnięcie", ["mrok", "ogien"], ["lod", "ostrze"], "wdechWydech", ["chrapniecie", "chrapniecie"], 1.5, B),
    szczurSpizarni: wrog1("Szczur wielkości krowy", ["ostrze", "ogien"], ["trucizna"], 0, S), kucharczyk: wrog1("Kuchcik jotunów", ["trucizna", "ostrze"], ["ogien"], 1, S), rondel: wrog1("Obrażony rondel", ["obuch", "lod"], ["ostrze", "ogien"], 2, R),
    griba: boss1("Kucharka Griba", ["trucizna", "ostrze"], ["ogien", "obuch"], "goracaZupa", "regeneracja", 1.85, BR, { ciezki: true }), zupa: tajny1("Zupa, która ma już dość", ["lod", "swiatlo"], ["ogien", "trucizna"], "goracaZupa", ["rondel"], 1.7, B),
    wilkSzronu: wrog1("Wilk szronu", ["ogien", "ostrze"], ["lod"], 0, S), lowczyni: wrog1("Łowczyni z kry", ["ogien", "ostrze"], ["lod"], 1, S), mamucik: wrog1("Rozpędzony mamut", ["ogien", "ostrze"], ["lod", "obuch"], 2, { skora: [4, 5] }),
    dziadunio: boss1("Mamut Dziadunio", ["ogien", "ostrze"], ["lod", "obuch"], "tupniecie", "szal", 1.6, { skora: [9, 10], serce: [6, 6] }, { ciezki: true }), yeti: tajny1("Yeti, którego nie ma", ["ogien", "swiatlo"], ["lod", "mrok"], "tupniecie", "regeneracja", 1.8, B, { ciezki: true }),
    policzonaOwca: wrog1("Policzona owca", ["ogien", "ostrze"], ["mrok"], 0, S), ziewak: wrog1("Ziewające oko", ["swiatlo", "ostrze"], ["mrok"], 1, K), cienOlbrzyma: wrog1("Cień, którego się boi", ["swiatlo", "ogien"], ["mrok", "ostrze"], 2, K),
    zlySen: boss1("Zły sen o końcu świata", ["swiatlo", "ogien"], ["mrok", "lod"], "kolysanka", ["cienOlbrzyma"], 1.75, B), owcaPierwsza: tajny1("Owca numer jeden", ["ostrze", "ogien"], ["mrok", "swiatlo"], "tupniecie", ["policzonaOwca", "policzonaOwca"], 2.2, B),
    // Muspelheim
    wegielek: wrog1("Zadziorny węgielek", ["lod", "obuch"], ["ogien"], 0, R), kopciuch: wrog1("Kopciuch", ["lod", "swiatlo"], ["ogien", "mrok"], 1, S), zuzlowiec: wrog1("Żużlowiec", ["lod", "obuch"], ["ogien", "ostrze"], 2, R),
    kominiarz: boss1("Stary Kominiarz", ["lod", "swiatlo"], ["ogien", "mrok"], "erupcja", ["wegielek", "wegielek"], 1.55, BR), popielnyKot: tajny1("Kot, który wyszedł z pieca", ["lod", "ostrze"], ["ogien", "mrok"], "erupcja", "szal", 2.4, B),
    zgorzelina: wrog1("Pajęczyca ze zgorzeliny", ["lod", "obuch"], ["ogien"], 0, R), flisak: wrog1("Flisak żużlu", ["lod", "ostrze"], ["ogien"], 1, S), klocZelaza: wrog1("Żelazny kloc", ["obuch", "lod"], ["ostrze", "ogien"], 2, R),
    milena: boss1("Przewoźniczka Milena", ["lod", "ostrze"], ["ogien"], "rzekaLawy", "szal", 1.45, BR), lodzTonaca: tajny1("Łódź, która tonie od stu lat", ["obuch", "lod"], ["ogien", "ostrze"], "rzekaLawy", "regeneracja", 1.7, BR, { ciezki: true }),
    gornik: wrog1("Górnik dolnej zmiany", ["lod", "ostrze"], ["ogien"], 0, R), swietlikOgnia: wrog1("Iskra na uwięzi", ["mrok", "lod"], ["ogien", "swiatlo"], 1, K), wiertlo: wrog1("Żywe wiertło", ["obuch", "lod"], ["ogien", "ostrze"], 2, R),
    sztygar: boss1("Sztygar Dolny", ["lod", "swiatlo"], ["ogien", "obuch"], "erupcja", ["gornik", "gornik"], 1.6, BR, { ciezki: true }), pierwszaIskra: tajny1("Iskra, która nie doleciała", ["mrok", "lod"], ["ogien", "swiatlo"], "rozblysk", "regeneracja", 1.9, B),
    ognistaRoza: wrog1("Róża z kolcami i pretensjami", ["lod", "ostrze"], ["ogien", "trucizna"], 0, K), cmaOgnia: wrog1("Ćma, która doleciała", ["lod", "swiatlo"], ["ogien"], 1, S), pienOgnia: wrog1("Pień, który się tli", ["lod", "ostrze"], ["ogien", "obuch"], 2, R),
    salamandraRoz: boss1("Ogrodniczka Salamandra", ["lod", "ostrze"], ["ogien", "trucizna"], "rzekaLawy", ["ognistaRoza", "ognistaRoza"], 1.5, B), platekSniegu: tajny1("Ostatni płatek śniegu", ["ogien", "obuch"], ["lod", "mrok"], "kolysanka", "szal", 1.7, B),
    mlotek: wrog1("Młotek, który kuje sam", ["lod", "obuch"], ["ogien", "ostrze"], 0, R), czeladnik: wrog1("Czeladnik bez brwi", ["lod", "ostrze"], ["ogien"], 1, S), kowadlak: wrog1("Chodzące kowadło", ["lod", "swiatlo"], ["ogien", "ostrze"], 2, R),
    surtek: boss1("Surtek, ostatni kowal", ["lod", "swiatlo"], ["ogien", "obuch"], "mlotKowala", "szal", 1.95, BR, { ciezki: true }), mieczKonca: tajny1("Miecz na koniec świata", ["lod", "obuch"], ["ogien", "ostrze"], "mlotKowala", ["mlotek", "mlotek"], 1.8, BR),
  });
  // [nazwa, opis, wstęp, finał, x, y, podłoga, sale, ukryty boss, jego warunek, plotka]
  const loch1 = (id, kraina, nr, ponad, x, y, podloga, ids, tajny, reszta) => dolozUkryte(LOCHY, { [id]: { kraina, dodatek: ponad, poziom: 400 + nr * 7, ranga: 190 + nr, trudnosc: 420, x, y, podloga, pokoje: [[ids[0], ids[0], ids[0]], [ids[1], ids[0], ids[0]], "skarb", [ids[2], ids[1]], ids[3]], tajny, ...reszta } });
  loch1("kolebka", "jotunheim", 1, 2, 12, 66, "#a8c4d8", ["lodowik", "snieznaNianka", "balwan", "skadwa"], { boss: "pluszak", warunek: "bezMikstur", plotka: "Miś olbrzyma nie lubi zapachu mikstur. Przejdź kołyskę bez nich." }, {
    nazwa: "Lodowa kołyska", opis: "Kołyska wielkości stodoły. Wciąż ktoś ją buja.",
    wstep: "Niania Skadwa kołysze olbrzyma od tysiąca lat i nikomu nie pozwala kaszlnąć. Każde głośniejsze słowo kończy się zamiecią.",
    final: "Niania siada na brzegu kołyski. „Bałam się, że jak się obudzi, to mnie już nie będzie potrzebował” mówi." });
  loch1("gardlo", "jotunheim", 2, 3, 30, 26, "#8fb0c8", ["chrapniecie", "sowaSniezna", "katar", "chrap"], { boss: "kichniecie", warunek: "dlugaDroga", plotka: "Gdzieś na długiej drodze błąka się kichnięcie, które nigdy nie wyszło." }, {
    nazwa: "Gardło wiatru", opis: "Jaskinia wciąga powietrze. Potem je oddaje, razem ze wszystkim.",
    wstep: "Stąd biorą się wszystkie zamiecie. W środku mieszka Chrap Wielki i z każdą nocą robi się głośniejszy.",
    final: "Chrap cichnie do mruczenia. Okazuje się, że ktoś po prostu leżał w złej pozycji." });
  loch1("kuchniaJotunow", "jotunheim", 3, 4, 50, 80, "#9a8a78", ["szczurSpizarni", "kucharczyk", "rondel", "griba"], { boss: "zupa", warunek: "samotnik", plotka: "Zupa wychodzi z garnka tylko do tych, którzy jedzą w samotności." }, {
    nazwa: "Kuchnia jotunów", opis: "Łyżka ma tu długość mostu. Sól leży w głazach.",
    wstep: "Griba gotuje śniadanie na dzień, w którym olbrzym się obudzi. Miesza od tysiąca lat i właśnie zabrakło jej mięsa.",
    final: "Griba daje ci spróbować. Zupa jest pyszna, tylko trochę przesolona łzami." });
  loch1("dolinaMamutow", "jotunheim", 4, 5, 70, 26, "#c8d4dc", ["wilkSzronu", "lowczyni", "mamucik", "dziadunio"], { boss: "yeti", warunek: "ekstremalny", plotka: "Nikt nie widział yeti. Ci, którzy przeszli ekstremalną drogę, też nie, ale opowiadają o nim ciszej." }, {
    nazwa: "Dolina mamutów", opis: "Ziemia drży tu równo, jak przy marszu.",
    wstep: "Mamuty chodzą w kółko i ubijają śnieg nad uchem olbrzyma, żeby nic nie słyszał. Prowadzi je Dziadunio, który pamięta poprzednią pobudkę.",
    final: "Dziadunio kładzie trąbę na śniegu. Kiedy olbrzym wstał ostatnim razem, zapytał tylko, czy ktoś się z nim pobawi. I wszyscy uciekli." });
  loch1("senOlbrzyma", "jotunheim", 5, 7, 88, 66, "#6a6a9a", ["policzonaOwca", "ziewak", "cienOlbrzyma", "zlySen"], { boss: "owcaPierwsza", warunek: "bezMikstur", plotka: "Owca numer jeden przeskoczyła płot tysiąc lat temu i wciąż czeka na brawa." }, {
    nazwa: "Sen olbrzyma", opis: "Wchodzi się przez ucho. W środku ktoś liczy owce i się myli.",
    wstep: "Olbrzym śni w kółko ten sam sen: wstaje, a świat pęka. Dopóki sen trwa, nikt go nie obudzi, nawet on sam.",
    final: "Zły sen rozsypuje się jak śnieg z gałęzi. Pod spodem jest mały chłopiec. Mały jak na olbrzyma." });
  loch1("popielisko", "muspelheim", 6, 2, 14, 76, "#5a4a48", ["wegielek", "kopciuch", "zuzlowiec", "kominiarz"], { boss: "popielnyKot", warunek: "samotnik", plotka: "Kot z pieca nie lubi tłumów. Przyjdź bez towarzyszy." }, {
    nazwa: "Popielisko", opis: "Miasteczko z samych kominów. Domy ktoś zamiótł.",
    wstep: "Stary Kominiarz wysyła dym na wszystkie strony, żeby nikt nie zobaczył, co się dzieje w kuźni za górą.",
    final: "Kominiarz przeciera okulary. „Dym miał zasłaniać miecz” przyznaje. „Ale od dymu wszyscy boją się bardziej niż od miecza”." });
  loch1("rzekaZelaza", "muspelheim", 7, 3, 28, 28, "#6a4438", ["zgorzelina", "flisak", "klocZelaza", "milena"], { boss: "lodzTonaca", warunek: "dlugaDroga", plotka: "Na długiej drodze coś wciąż tonie. Od stu lat, bez pośpiechu." }, {
    nazwa: "Rzeka żelaza", opis: "Płynie wolno i świeci. Kąpiel zdecydowanie odradzana.",
    wstep: "Żelazo do kuźni wozi Milena. Tak, siostra przewoźnika Milana. Nie, nie rozmawiają ze sobą.",
    final: "Milena wbija wiosło w brzeg. „Brat mówi, że nie wożę ludzi, bo ich nie lubię” prycha. „Nie wożę, bo się palą”." });
  loch1("kopalniaIskier", "muspelheim", 8, 4, 52, 82, "#4a3a44", ["gornik", "swietlikOgnia", "wiertlo", "sztygar"], { boss: "pierwszaIskra", warunek: "bezMikstur", plotka: "Na dnie kopalni świeci ktoś, kto spadał dłużej niż inni. Nie lubi zapachu mikstur." }, {
    nazwa: "Kopalnia iskier", opis: "Wydobywa się tu to, co spadło z nieba i poszło za głęboko.",
    wstep: "Sztygar Dolny wykuwa ze skały spadłe iskry i wrzuca je do pieca. Twoja Iskra od rana nie powiedziała ani słowa.",
    final: "Kłódki puszczają jedna po drugiej. Setki małych świateł leci w górę szybu, a jedno zatrzymuje się i kłania." });
  loch1("ogrodOgni", "muspelheim", 9, 5, 74, 30, "#7a4a3a", ["ognistaRoza", "cmaOgnia", "pienOgnia", "salamandraRoz"], { boss: "platekSniegu", warunek: "ekstremalny", plotka: "W najgorętszym kącie ogrodu ktoś ukrywa płatek śniegu. Dotrzesz tam tylko ekstremalną drogą." }, {
    nazwa: "Ogród ogników", opis: "Kwiaty podlewa się tu oliwą. Podobno lubią.",
    wstep: "Salamandra hoduje róże, od których w kuźni rozpala się piec. Nikt jej nie powiedział, na co idą jej kwiaty.",
    final: "Salamandra ścina jedną różę i wkłada ją do szklanki z wodą. Syczy, ale nie gaśnie. „Czyli można” mówi." });
  loch1("kuzniaKonca", "muspelheim", 10, 7, 88, 70, "#3a2a30", ["mlotek", "czeladnik", "kowadlak", "surtek"], { boss: "mieczKonca", warunek: "ekstremalny", plotka: "Miecz wisi na końcu ekstremalnej drogi. Mówią, że to on czeka na kowala, a nie odwrotnie." }, {
    nazwa: "Kuźnia bez zamówienia", opis: "Kuje się tu coś wielkiego. W księdze zamówień jest pusta strona.",
    wstep: "Surtek kuje miecz na koniec świata. Nikt go nie zamówił, nikt nie zapłacił i nikt nie śmie zapytać, kiedy będzie gotowy.",
    final: "Młot spada na podłogę. „W przepowiedni stoi, że to ja podpalę świat” mówi Surtek. „Co noc rozkuwam to, co skułem w dzień. Tylko nie mówcie nikomu”." });
}

Object.assign(MATERIALY, {
  welnaKoca: { nazwa: "Wełna z koca olbrzyma", ikona: "🧶", skad: "Lodowa kołyska" }, zamarznietyOddech: { nazwa: "Zamarznięty oddech", ikona: "🌬️", skad: "Gardło wiatru" }, solJotunow: { nazwa: "Gruda soli jotunów", ikona: "🧂", skad: "Kuchnia jotunów" },
  kielMamuta: { nazwa: "Odłamek kła mamuta", ikona: "🦣", skad: "Dolina mamutów" }, skrawekSnu: { nazwa: "Skrawek dobrego snu", ikona: "💤", skad: "Sen olbrzyma" },
  popiolWieczny: { nazwa: "Wieczny popiół", ikona: "🌫️", skad: "Popielisko" }, plynneZelazo: { nazwa: "Kropla płynnego żelaza", ikona: "🩸", skad: "Rzeka żelaza" }, uwolnionaIskra: { nazwa: "Wdzięczna iskierka", ikona: "🎇", skad: "Kopalnia iskier" },
  platekRozy: { nazwa: "Płatek ognistej róży", ikona: "🌹", skad: "Ogród ogników" }, opilkiKonca: { nazwa: "Opiłki z końca świata", ikona: "⚙️", skad: "Kuźnia bez zamówienia" },
});
Object.assign(SUROWCE_LOCHOW, { kolebka: "welnaKoca", gardlo: "zamarznietyOddech", kuchniaJotunow: "solJotunow", dolinaMamutow: "kielMamuta", senOlbrzyma: "skrawekSnu", popielisko: "popiolWieczny", rzekaZelaza: "plynneZelazo", kopalniaIskier: "uwolnionaIskra", ogrodOgni: "platekRozy", kuzniaKonca: "opilkiKonca" });
Object.assign(MATERIALY_IKONY, {
  welnaKoca: (o) => { elipsa(o, 12, 13, 8, 8, "#a8c8e8"); for (const k of [-4, 0, 4]) kreska(o, 6, 13 + k, 18, 11 + k, 0.9, "#6f94c0"); kreska(o, 18, 18, 22, 21, 0.9, "#a8c8e8"); },
  zamarznietyOddech: (o) => { wielokat(o, [[12, 2], [19, 9], [16, 21], [8, 21], [5, 9]], "#bfe8fb"); wielokat(o, [[12, 5], [15, 10], [12, 18], [9, 10]], "#ffffff"); },
  solJotunow: (o) => { wielokat(o, [[4, 12], [10, 5], [19, 8], [21, 17], [12, 21], [5, 19]], "#f4f0ea"); wielokat(o, [[10, 5], [13, 12], [5, 19], [4, 12]], "#d0ccd4"); punkt(o, 16, 13, "#ffffff", 2, 2); },
  kielMamuta: (o) => { kreska(o, 4, 20, 12, 17, 2.6, "#f0e4c8"); kreska(o, 12, 17, 18, 10, 2, "#f0e4c8"); kreska(o, 18, 10, 19, 4, 1.2, "#fffaf0"); },
  skrawekSnu: (o) => { elipsa(o, 11, 14, 8, 5, "#c8c0f0"); elipsa(o, 9, 11, 4.5, 4, "#dcd6fa"); elipsa(o, 15, 12, 4, 3.5, "#dcd6fa"); punkt(o, 18, 4, "#fff0a8", 3, 3); },
  popiolWieczny: (o) => { wielokat(o, [[3, 20], [12, 8], [21, 20]], "#8a8088"); wielokat(o, [[8, 20], [12, 13], [16, 20]], "#5f565e"); punkt(o, 12, 15, "#ff8a3a", 2, 2); },
  plynneZelazo: (o) => { wielokat(o, [[12, 2], [18, 13], [17, 19], [12, 22], [7, 19], [6, 13]], "#ff7a2c"); wielokat(o, [[12, 8], [15, 15], [12, 19], [9, 15]], "#ffe07a"); },
  uwolnionaIskra: (o) => { for (const [x, y] of [[12, 2], [22, 12], [12, 22], [2, 12]]) kreska(o, 12, 12, x, y, 1.4, "#ffd24a"); elipsa(o, 12, 12, 4, 4, "#fffbe0"); },
  platekRozy: (o) => { wielokat(o, [[12, 21], [4, 12], [7, 4], [12, 7], [17, 4], [20, 12]], "#e0402c"); wielokat(o, [[12, 18], [8, 11], [12, 8], [16, 11]], "#ffb04a"); },
  opilkiKonca: (o) => { for (const [x, y, k] of [[6, 16, 1], [11, 9, -1], [16, 15, 1], [13, 19, -1], [18, 7, 1]]) kreska(o, x - 2, y - k, x + 2, y + k, 1.1, "#8a90a0"); punkt(o, 11, 14, "#ff5a2a", 2, 2); },
});
Object.assign(ZESTAWY, {
  kolebka: { nazwa: "Zestaw Niani", progi: { 2: { opis: "życie +14%", premie: { zycieProc: 0.14 } }, 4: { opis: "pancerz +8%", premie: { pancerz: 0.08 } }, 6: { opis: "życie +22%, obrażenia +22%", premie: { zycieProc: 0.22, obrazenia: 0.22 } } } },
  gardlo: { nazwa: "Zestaw Zamieci", progi: { 2: { opis: "unik +7%", premie: { unik: 0.07 } }, 4: { opis: "energia +45", premie: { energia: 45 } }, 6: { opis: "obrażenia +36%", premie: { obrazenia: 0.36 } } } },
  kuchniaJotunow: { nazwa: "Zestaw Kucharki", progi: { 2: { opis: "leczenie po zabójstwie +7%", premie: { leczenieProc: 0.07 } }, 4: { opis: "życie +16%", premie: { zycieProc: 0.16 } }, 6: { opis: "życie +20%, obrażenia +25%", premie: { zycieProc: 0.2, obrazenia: 0.25 } } } },
  dolinaMamutow: { nazwa: "Zestaw Mamuta", progi: { 2: { opis: "pancerz +7%", premie: { pancerz: 0.07 } }, 4: { opis: "obrażenia +15%", premie: { obrazenia: 0.15 } }, 6: { opis: "życie +30%, obrażenia +18%", premie: { zycieProc: 0.3, obrazenia: 0.18 } } } },
  senOlbrzyma: { nazwa: "Zestaw Dobrego Snu", progi: { 2: { opis: "krytyk +10%", premie: { krytyk: 0.1 } }, 4: { opis: "wampiryzm +6%", premie: { wampiryzm: 0.06 } }, 6: { opis: "krytyki o 160% mocniejsze", premie: { mnoznikKrytyka: 1.6 } } } },
  popielisko: { nazwa: "Zestaw Kominiarza", progi: { 2: { opis: "zdobycz +15%", premie: { zdobycz: 0.15 } }, 4: { opis: "obrażenia +15%", premie: { obrazenia: 0.15 } }, 6: { opis: "zdobycz +25%, obrażenia +26%", premie: { zdobycz: 0.25, obrazenia: 0.26 } } } },
  rzekaZelaza: { nazwa: "Zestaw Przewoźniczki", progi: { 2: { opis: "obrażenia +14%", premie: { obrazenia: 0.14 } }, 4: { opis: "pancerz +8%", premie: { pancerz: 0.08 } }, 6: { opis: "obrażenia +34%", premie: { obrazenia: 0.34 } } } },
  kopalniaIskier: { nazwa: "Zestaw Iskier", progi: { 2: { opis: "energia +40", premie: { energia: 40 } }, 4: { opis: "krytyk +10%", premie: { krytyk: 0.1 } }, 6: { opis: "obrażenia +22%, krytyki o 70% mocniejsze", premie: { obrazenia: 0.22, mnoznikKrytyka: 0.7 } } } },
  ogrodOgni: { nazwa: "Zestaw Ognistej Róży", progi: { 2: { opis: "wampiryzm +5%", premie: { wampiryzm: 0.05 } }, 4: { opis: "leczenie po zabójstwie +7%", premie: { leczenieProc: 0.07 } }, 6: { opis: "wampiryzm +5%, obrażenia +30%", premie: { wampiryzm: 0.05, obrazenia: 0.3 } } } },
  kuzniaKonca: { nazwa: "Zestaw Końca Świata", progi: { 2: { opis: "obrażenia +15%", premie: { obrazenia: 0.15 } }, 4: { opis: "krytyki o 60% mocniejsze", premie: { mnoznikKrytyka: 0.6 } }, 6: { opis: "obrażenia +38%", premie: { obrazenia: 0.38 } } } },
});
{
  const cz = (r) => ["czlowiek", r], L = "#d8ecf8", O = "#ff7a2c";
  Object.assign(WYGLADY, {
    lodowik: ["duch", { kolor: "#d8f2ff", twarz: "#3a7aa8", oczy: "#ffffff", obszycie: "#8fd0f0" }], snieznaNianka: cz({ kobieta: true, szer: 4.8, szata: true, skora: "#dfe9f2", oczy: "#5ac8ff", wlosy: "#ffffff", tunika: "#7fa8c8", obszycie: "#ffffff", brzuch: "#f4faff", bron: "kij", druga: "orb", magia: "#bfeaff" }),
    balwan: ["golem", { kolor: "#f8fcff", kolor2: "#e4eef6", blask: "#ff8a3a" }], skadwa: cz({ kobieta: true, szer: 7.2, wzrost: 3, szata: true, skora: "#cfe0ee", oczy: "#8fe0ff", wlosy: "#ffffff", tunika: "#4a6f9a", obszycie: "#e8f6ff", brzuch: "#f4faff", plaszcz: "#6f94b8", bron: "pastoral", magia: "#bfeaff", metal: L }),
    pluszak: ["golem", { kolor: "#b8865a", kolor2: "#e0c090", blask: "#2a1a14", mech: true }], chrapniecie: ["duch", { kolor: "#e8f0f8", twarz: "#7a90b0", oczy: "#a8c8ff", obszycie: "#c0d4ea" }], sowaSniezna: ["ptak", { kolor: "#f8fafc", kolor2: "#c8d4e0", brzuch: "#ffffff", dziob: "#3a3a44", oczy: "#ffd24a", gruby: 1.2, uszy: true }],
    katar: ["golem", { kolor: "#a8e0c8", kolor2: "#78b8a8", blask: "#eafff4", koral: "#d8fff0" }], chrap: cz({ szer: 6.8, wzrost: 3, szata: true, skora: "#c8dcf0", oczy: "#ffffff", wlosy: "#f4faff", broda: "#f4faff", dlugaBroda: true, tunika: "#6f8fb8", obszycie: "#e8f4ff", glowa: "kaptur", czapka: "#8fb0d8", bron: "kostur", magia: "#e0f4ff" }),
    kichniecie: ["wielkieOko", { kolor: "#a8d0c0", oczy: "#ff9a9a", r: 11 }], szczurSpizarni: ["czworonog", { kolor: "#8a7a70", brzuch: "#e8d8c8", oczy: "#ffb01c", ogon: "#d8a898" }], kucharczyk: cz({ szer: 6.4, wzrost: 1, skora: "#a8bcd0", oczy: "#ffe08a", tunika: "#f4f0e8", brzuch: "#e0d4c4", glowa: "turban", czapka: "#ffffff", bron: "maczuga", druga: "orb", magia: "#ffb05a" }),
    rondel: ["golem", { kolor: "#8a90a0", kolor2: "#5a606e", blask: "#ffb04a", ogien: true }], griba: cz({ kobieta: true, szer: 8.4, wzrost: 3, reka: 3, skora: "#9fb8d0", oczy: "#ffe08a", wlosy: "#b8443a", tunika: "#5a7a5a", brzuch: "#f4f0e8", obszycie: "#ffffff", glowa: "turban", czapka: "#ffffff", bron: "maczuga", metal: "#8a6242" }),
    zupa: ["duch", { kolor: "#d89a3a", twarz: "#6a3a14", oczy: "#fff0b0", obszycie: "#7aa04a" }], wilkSzronu: ["czworonog", { wilk: true, kolor: "#a8c4dc", brzuch: "#ffffff", pysk: "#dcecf8", ogon: "#c8dcec", oczy: "#5ad0ff" }], lowczyni: cz({ kobieta: true, szer: 5, skora: "#d8c8b8", oczy: "#5ac8ff", wlosy: "#e8d8a8", tunika: "#4a5f78", obszycie: "#ffffff", plaszcz: "#dfe8ee", glowa: "kaptur", czapka: "#dfe8ee", bron: "luk" }),
    mamucik: ["mamut", { kolor: "#6a4a38", kolor2: "#4a3228", kiel: "#f4ead0", oczy: "#ffb04a" }], dziadunio: ["mamut", { kolor: "#b8b0ac", kolor2: "#8f8884", kiel: "#fffaf0", oczy: "#8fe0ff", lod: "#bfeaff" }], yeti: ["golem", { kolor: "#f4f8fb", kolor2: "#c8d8e4", blask: "#5ad0ff", mech: false }],
    policzonaOwca: ["owca", { kolor: "#ffffff", kolor2: "#2a2430", oczy: "#ffe08a" }], ziewak: ["wielkieOko", { kolor: "#8a86c0", oczy: "#fff0d0", r: 8 }], cienOlbrzyma: cz({ szer: 7, wzrost: 4, skora: "#1c1a30", oczy: "#c8c0ff", tunika: "#25223f", obszycie: "#5a548a", bron: "maczuga", metal: "#3a3658" }),
    zlySen: cz({ szer: 7.6, wzrost: 6, szata: true, skora: "#100e20", oczy: "#ff5a6a", tunika: "#1c1834", obszycie: "#7a6ac0", plaszcz: "#0c0a18", skrzydla: "#2a2450", glowa: "kaptur", czapka: "#0c0a18", bron: "kosa", magia: "#8a7aff" }), owcaPierwsza: ["owca", { kolor: "#fff4c8", kolor2: "#3a2a20", oczy: "#ff5a3a", rogi: "#d8a83a" }],
    wegielek: ["golem", { kolor: "#3a2a2a", kolor2: "#5a2a1c", blask: "#ffce4a", ogien: true }], kopciuch: cz({ szer: 4.8, skora: "#4a4044", oczy: "#ffb04a", tunika: "#2a2428", obszycie: "#8a5a3a", glowa: "kaptur", czapka: "#1c181c", bron: "kij", druga: "orb", magia: O }), zuzlowiec: ["golem", { kolor: "#5a4a48", kolor2: "#3a2c2c", blask: O, ogien: true }],
    kominiarz: cz({ szer: 5.8, wzrost: 3, skora: "#6a5a58", oczy: "#ffd86a", broda: "#4a4448", tunika: "#1c1a20", rekaw: "#1c1a20", brzuch: "#3a343c", obszycie: "#c9973a", glowa: "kapelusz", czapka: "#14121a", bron: "wlocznia", druga: "orb", magia: O }), popielnyKot: ["czworonog", { wilk: true, plomien: true, kolor: "#2a2428", brzuch: "#ff8a3a", pysk: "#4a3a3c", ogon: "#ff7a2c", oczy: "#ffe45a" }],
    zgorzelina: ["pajak", { kolor: "#5a3428", nogi: "#2a1a18", oczy: "#ffce4a", znak: O }], flisak: cz({ szer: 5.4, skora: "#b87850", oczy: "#ffe08a", tunika: "#6a3a2a", obszycie: "#c9973a", glowa: "kapelusz", czapka: "#3a2620", bron: "luk" }), klocZelaza: ["golem", { kolor: "#7a7f8a", kolor2: "#4a4e58", blask: O }],
    milena: cz({ kobieta: true, szer: 5.4, wzrost: 1, skora: "#c88a60", oczy: "#ffd24a", wlosy: "#b83a1c", warkocz: true, tunika: "#3a2a34", obszycie: "#ff8a3a", plaszcz: "#6a2a20", glowa: "kapelusz", czapka: "#2a1a1c", bron: "wlocznia", metal: "#ffb04a" }), lodzTonaca: ["golem", { kolor: "#5a4030", kolor2: "#3a2a22", blask: "#ff9a4a", mech: true }],
    gornik: cz({ szer: 5.6, wzrost: -2, skora: "#8a6a58", oczy: "#fff0b0", broda: "#5a3a28", tunika: "#4a4a58", glowa: "helm", czapka: "#c9973a", bron: "mlot", metal: "#8a8f9a" }), swietlikOgnia: ["duch", { kolor: "#ffd86a", twarz: "#b8501c", oczy: "#ffffff", obszycie: "#fff4b0" }], wiertlo: ["skorpion", { kolor: "#6a707e", kolor2: "#3a3f4a", zadlo: "#ffb04a", oczy: "#ff5a2a" }],
    sztygar: cz({ szer: 8, wzrost: 1, reka: 3, skora: "#6a4a44", oczy: "#ffb04a", broda: "#1c1618", tunika: "#3a3440", zbroja: "pancerz", glowa: "helm", metal: "#c9973a", naramienniki: "#8a6a2a", bron: "mlot", druga: "lampion", magia: "#ffe08a" }), pierwszaIskra: ["wielkieOko", { kolor: "#ffce5a", oczy: "#fffbe0", r: 10 }],
    ognistaRoza: ["pajak", { kolor: "#d8302c", nogi: "#3a5a2a", oczy: "#ffe07a", znak: "#ffb04a" }], cmaOgnia: ["nietoperz", { kolor: "#8a5a3a", brzuch: "#e0b078", oczy: "#ffe07a", skrzydla: "#c88a4a" }], pienOgnia: ["golem", { kolor: "#4a342a", kolor2: "#2c201c", blask: O, koral: "#ff8a3a" }],
    salamandraRoz: ["smok", { kolor: "#e0502c", kolor2: "#2a2024", brzuch: "#ffd08a", kolce: "#ffb04a", oczy: "#fff0a0", skrzydla: 0.35, runy: "#ffce5a" }], platekSniegu: ["wielkieOko", { kolor: "#e8f8ff", oczy: "#8fd8ff", r: 10 }],
    mlotek: ["golem", { kolor: "#6a4a3a", kolor2: "#8a90a0", blask: "#ffb04a", bron: "mlot", metal: "#a8aeb8" }], czeladnik: cz({ szer: 4.8, lysy: true, skora: "#d89a78", oczy: "#ffe08a", tunika: "#5a3a2a", brzuch: "#8a6242", bron: "mlot", druga: "orb", magia: O }), kowadlak: ["golem", { kolor: "#4a4e5a", kolor2: "#2c2f38", blask: "#ff5a2a", ogien: true }],
    surtek: cz({ szer: 9, wzrost: 5, reka: 4, skora: "#3a2224", oczy: "#ffb01c", broda: "#ff7a2c", dlugaBroda: true, tunika: "#2a1a1c", brzuch: "#6a3a24", obszycie: "#ff9a3a", naramienniki: "#5a5e6a", bron: "mlot", metal: "#ff8a3a" }), mieczKonca: cz({ szer: 6.4, wzrost: 7, skora: "#1a1014", oczy: "#ffffff", tunika: "#1a1014", zbroja: "pancerz", glowa: "helm", metal: "#ff5a2a", plaszcz: "#ff7a2c", bron: "dwureczny" }),
    ylva: cz({ kobieta: true, szer: 6, glowaR: 7, wzrost: 2, skora: "#b8d0e4", oczy: "#3a8ad0", wlosy: "#f4d88a", warkocz: true, tunika: "#c0506a", obszycie: "#ffffff", brzuch: "#f4ead8" }),
    palik: cz({ szer: 4.2, glowaR: 6.4, wzrost: -3, lysy: true, skora: "#e0a078", oczy: "#3a2a20", tunika: "#8a4a2a", brzuch: "#5a3a24", rekaw: "#e8d8c0", bron: "mlot", metal: "#a8aeb8" }),
    wieszczka: cz({ kobieta: true, szer: 4.6, szata: true, skora: "#c8b8b0", oczy: "#a8f0d8", wlosy: "#e8e4f0", tunika: "#4a3a5a", obszycie: "#c9a04a", plaszcz: "#2f2640", glowa: "kaptur", czapka: "#2f2640", bron: "kostur", magia: "#a8f0d8" }),
  });
}
