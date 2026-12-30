// Głębia: świat pod wodą, ciosy jej bossów, boss świata, opowieść o Arksi i jej skutki. Dane lochów i wrogów: glebia.js.

// ---------- Co rośnie na dnie ----------

const wodorost = (ziarno, wysoko, barwy, r = 0) => ({ r, iglasta: true, liscie: (l) => {
  const los = losowanie(ziarno);
  for (let j = 0; j < 5; j++) { const x = (los() - 0.5) * 0.9, z = (los() - 0.5) * 0.9, h = wysoko * (0.6 + los() * 0.5), f = los() * 6; for (let i = 0; i < 9; i++) { const y = i / 9 * h; l.platek(x + Math.sin(y * 1.3 + f) * 0.22, y + 0.2, z + Math.cos(y * 1.1 + f) * 0.22, 0.55, [los() * 0.5 - 0.25, los() * 6.3, los() * 0.6 - 0.3], barwy[(i + j) % barwy.length], [x, y - 1, z], 0.65 + i * 0.05); } }
} });
const koralowy = (ziarno, barwy) => ({ r: 0.45, buduj: (b2) => {
  const los = losowanie(ziarno);
  const galaz = (x, y, z, a, dl, r, n) => { const k = [x + Math.cos(a) * dl * 0.5, y + dl, z + Math.sin(a) * dl * 0.5]; rura(b2, [x, y, z], k, r, r * 0.7, barwy[n % barwy.length], 7); b2.dodaj(kula(r * 0.85, 1), barwy[(n + 1) % barwy.length], k); if (n) for (let i = 0; i < 2; i++) galaz(...k, a + (i ? 1.3 : -1.1) + los() * 0.6, dl * 0.72, r * 0.68, n - 1); };
  for (let i = 0; i < 4; i++) galaz(Math.cos(i * 1.57) * 0.18, -0.1, Math.sin(i * 1.57) * 0.18, i * 1.57 + los(), 0.55 + los() * 0.25, 0.15, 2);
} });
Object.assign(OZDOBY, {
  wodorost: wodorost(3, 4.6, ["#2f6a4a", "#3f8258", "#4a9468"], 0.25), trawaMorska: wodorost(9, 1.5, ["#4a8a6a", "#6aa880", "#3a7a6a"]),
  koral: koralowy(4, ["#e0607a", "#f08a94", "#c8486a"]), koralZloty: koralowy(11, ["#e8a03c", "#f4c060", "#d88430"]), koralSiny: koralowy(17, ["#6a7ad8", "#8a9af0", "#5a5ab8"]),
  muszla: { r: 0.4, buduj: (b2) => { for (const k of [0, 1]) for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.32; b2.dodaj(stozek(0.17, 0.95, 6), i % 2 ? "#f4d8cc" : "#e0b0a8", [Math.sin(a) * 0.42, k ? 0.5 : 0.1, Math.cos(a) * 0.42], [k ? -1.0 : -1.5, 0, 0].map((v, j) => (j === 1 ? a : v)), [1, 1, 0.35]); } b2.dodaj(kula(0.17, 2), "#fbf6ff", [0, 0.24, 0.2]); } },
  dzwon: { r: 0.9, buduj: (b2) => b2.dodaj(toczony([[0.86, 0.05], [0.98, 0], [0.95, 0.15], [0.66, 0.8], [0.55, 1.45], [0.35, 1.7], [0, 1.75]], 22), "#b8863a", [0, 0.1, 0], [0.24, 0, 0.18]).dodaj(kolko(0.2, 0.06, Math.PI * 2, 10), "#8a6020", [0.28, 1.92, 0.35]).dodaj(kolko(0.72, 0.035, Math.PI * 2, 20), "#e0b860", [0.12, 0.75, 0.16], [Math.PI / 2 + 0.24, 0.18, 0]).dodaj(glaz(0.4, 6, 3), "#5a7a74", [0.8, 0, 0.4]) },
  zebro: { r: 0.5, buduj: (b2) => { b2.dodaj(kostka(0.3, 0.3, 4.6), "#5a4634", [0, 0.1, 0]); for (let i = 0; i < 5; i++) for (const k of [-1, 1]) { const z = -1.9 + i * 0.95, h = 2.4 - Math.abs(i - 2) * 0.35 - (i === 3 && k > 0 ? 1 : 0); rura(b2, [0, 0.1, z], [k * 1.05, 0.7, z], 0.13, 0.12, "#6a5440", 6); rura(b2, [k * 1.05, 0.7, z], [k * 1.35, h, z], 0.12, 0.07, "#6a5440", 6); } } },
  tafelka: { r: 0.5, krysztal: true, buduj: (b2) => b2.dodaj(kostka(1.3, 2.5, 0.12), "#e0f6ff", [0, 1.2, 0], [0.1, 0, 0.14]).dodaj(kostka(0.6, 1.1, 0.1), "#c8ecff", [0.85, 0.5, 0.3], [0.2, 0.6, -0.3]) },
});

// ---------- Ciosy bossów ----------

// Wir ciągnie bohatera do środka, a z ujemną prędkością v odpycha. Unik i bieg pod prąd wystarczą, żeby się wyrwać.
function ciagnij(w, czas, v) {
  const krok = 0.05;
  kroki(w, krok, Array.from({ length: Math.round(czas / krok) }, () => () => {
    const d = odleglosc(w, bohater);
    if (bohater.martwy || bohater.nietykalny > 0 || d < 2.2 || d > 22) return;
    const a = katDo(bohater, w); bohater.x += Math.sin(a) * v * krok; bohater.z += Math.cos(a) * v * krok; wypchnij(bohater, 0.5);
    if (Math.random() < 0.7) { const q = Math.random() * 6.3; czastka(w.x + Math.cos(q) * 6, 0.4, w.z + Math.sin(q) * 6, (-Math.cos(q) * 5 - Math.sin(q) * 3) * Math.sign(v), 0.4, (-Math.sin(q) * 5 + Math.cos(q) * 3) * Math.sign(v), "#9ff0ff", 0.8, 0); }
  }));
}
Object.assign(WLASNE_CIOSY, {
  // Bije na zmianę w dwa rodzaje pasów: po każdym uderzeniu trzeba przejść do tego, który właśnie zamilkł.
  bicieDzwonu: { nazwa: "Bicie dzwonu", pole: "lod", zrob: (w, m) => { const n = m ? 5 : 3; kroki(w, 1.1, Array.from({ length: n }, (_, i) => () => { zagrajDzwiek("sztuczka"); for (const k of [0, 2]) ostrzez(w, { ksztalt: "pierscien", x: w.x, z: w.z, r1: (k + i % 2) * 4.2, r: (k + i % 2 + 1) * 4.2, czas: 1.05, sila: 2.3, styl: "swiatlo" }); })); return n * 1.1; } },
  wirMorski: { nazwa: "Wir", pole: "lod", zrob: (w, m) => { const czas = m ? 2.4 : 2; ciagnij(w, czas, m ? 4.2 : 3.4); kolo(w, w.x, w.z, 6, czas, 3, "lod", () => { if (zyje(w) && m) for (let i = 0; i < 5; i++) ostrzez(w, { ksztalt: "linia", x: w.x, z: w.z, kat: katDo(w, w.cel) + (i - 2) * 0.55, dl: 17, szer: 2, czas: 0.95, sila: 1.9, styl: "lod" }); }); return czas + (m ? 1 : 0.1); } },
  macki: { nazwa: "Macki z ciemności", pole: "cisza", zrob: (w, m) => { const { x, z } = w.cel, od = Math.random() * 6.3; for (let i = 0; i < (m ? 5 : 3); i++) { const a = od + i * 6.28 / (m ? 5 : 3), px = x + Math.sin(a) * 8, pz = z + Math.cos(a) * 8; ostrzez(w, { ksztalt: "linia", x: px, z: pz, kat: a + Math.PI + 0.25, dl: 15, szer: 2, czas: 1.25, sila: 2, styl: "mrok" }); } kroki(w, 0.4, Array.from({ length: m ? 6 : 4 }, () => () => { const [q, y] = obokCelu(w, 4); kolo(w, q, y, 2.3, 1.1, 1.6, "mrok", () => { if (zyje(w)) polozPole(w, "cisza", q, y, 2.3, 8); }); })); return m ? 2.8 : 2; } },
  // Odbicie bohatera po drugiej stronie bossa: krąg spada i na niego, i na ciebie.
  taflaLustra: { nazwa: "Po drugiej stronie", pole: "swiatlo", zrob: (w, m) => {
    if (m && w.ktory % 2) { wszedzie(w, { czas: 3, sila: 4.6, styl: "lod" }); return 3; }
    kroki(w, 0.6, Array.from({ length: m ? 6 : 4 }, () => () => { const x = w.cel.x, z = w.cel.z, dx = 2 * w.x - x, dz = 2 * w.z - z; kolo(w, x, z, 2.8, 0.9, 2, "swiatlo"); kolo(w, dx, dz, 2.8, 0.9, 2, "swiatlo"); rozprysnij(dx, 1, dz, "lod", 14); const kat = katDo({ x: dx, z: dz }, w.cel); if (m) for (const b2 of [-0.25, 0.25]) pociskWroga(w, kat + b2, 8, 0.9); }));
    return m ? 3.7 : 2.5; } },
});
Object.assign(ROLA_WROGA, { topielica: "szaman", koralowiec: "berserker", harpunnik: "lucznik", kotwicznik: "berserker", lampionnica: "wybuchowy", wegorz: "berserker", zyczenie: "przywolywacz", zwierciadlany: "tarczownik" });

// ---------- Boss świata ----------

BOSSOWIE_SWIATA.glebia = { id: "wielorybica", od: 27, stroj: "morska" };
PRZECIWNICY.wielorybica = { slabosc: ["ogien", "ostrze"], odpornosc: ["lod"], boss: true, sztuczka: "wodnaOslona", faza: "regeneracja", nazwa: "Wielorybica Pieśniarka", zycie: 230, atak: [13, 19], doswiadczenie: 220, rozmiar: 2, lupy: { skora: [8, 10], krysztal: [4, 5], serce: [5, 5] } };
WYGLADY.wielorybica = ["smok", { kolor: "#3a5a7a", kolor2: "#24405c", brzuch: "#dcecf0", kolce: "#8ff0e0", oczy: "#ffe9a0", skrzydla: 0.55, szyja: 5, glowaR: 8.5, runy: "#8ff0e0" }];
Object.assign(STROJE, {
  morska: { dzial: "barwa", nazwa: "Toń", kolor: "#1f8a94", boss: "wielorybica" }, glebinowa: { dzial: "plaszcz", nazwa: "Z drugiej strony", kolor: "#5fc8e8", osiagniecie: "glebia" },
});
SPIS_WROGOW.set("wielorybica", ["wielorybica", null, true, false, "Bossowie świata"]);
OSIAGNIECIA.glebia = { ikona: "🪞", nazwa: "Dwa światła", opis: "Dojdź do końca Pałacu w tafli", warunek: (p) => p.ukonczone.tafla };

// ---------- Opowieść ----------

Object.assign(OSOBY_SCEN, { Arksi: () => WYGLADY.arksi, "Hela z Rozdroża": ["czlowiek", { kobieta: true, szer: 4.6, wlosy: "#a8703c", warkocz: true, tunika: "#3f7a8a", glowaR: 6.6, bron: "kij" }] });
const IMIONA_GLEBI = ["rafa", "wraki", "row", "tafla"], IMIONA_NIEBA = Object.keys(WSPOMNIENIA);
Object.assign(WSPOMNIENIA, {
  rafa: ["Benedykt, ludwisarz", "Odlał dzwon dla córki, żeby nigdy nie zgubiła drogi. Dzwon utonął. Córka i tak trafiła do domu, bo znała melodię."],
  wraki: ["Kucharz okrętowy Fio", "Gdy statek tonął, rozdał wszystkim ciepłą zupę. „Zimno będzie” powiedział. Nikt już nie pamięta sztormu. Zupę pamiętają wszyscy."],
  row: ["Nurek Ola", "Schodziła na dno po jednym oddechu. Zostawiała tam białe kamyki, żeby ci, którzy spadną, wiedzieli, że ktoś już tu był i wrócił."],
  tafla: ["Dziewczynka znad studni", "Codziennie machała do swojego odbicia. Pewnego dnia odbicie pomachało pierwsze. Nikomu nie powiedziała. Tylko ty wiesz."],
});
const nieboNaNowo = () => wybrano("iskra", "niebo");
Object.assign(SCENY, {
  "kraina-glebia": () => [
    ["", "Milan wiosłuje na sam środek morza i zatrzymuje łódź. Potem, zamiast płynąć dalej, zaczyna schodzić po drabinie w dół."],
    ["Przewoźnik Milan", "Pod dzwonem jest powietrze i całe miasteczko. Ludzie wiedzą o nim od lat. Tylko nikt nie pyta, kto tam mieszka."],
    ...(nieboNaNowo() ? [["", "Raz. Dwa. Coś małego spada z nieba, wpada do wody i podpływa do twojego ramienia."], ["Iskra", "Astra trzyma mi miejsce. Powiedziała: „Idź, ale wróć na kolację”. Pamiętaj, gwiazdy jedzą bardzo późno."], ["Ty", "Dlaczego tu jesteś?"]]
      : wybrano("iskra", "imiona") ? [["Iskra", "Siedemnaście imion świeci nad wodą. A pod wodą, widzisz? Osiemnaste światło. Tego nikt z nas nie zapalał."], ["Ty", "Co to jest?"]] : [["Iskra", "Zawsze myślałam, że na dole jest już tylko ziemia. A pod ziemią jest woda. A w wodzie… niebo?"], ["Ty", "To tylko odbicie."]]),
    ["Iskra", "Kiedy gwiazda świeci nad morzem, morze też dostaje gwiazdę. Kiedy spadłam, niebo mnie zgubiło. Ale woda dalej trzymała moje odbicie. Całkiem samo."],
    ["Iskra", "Ktoś tam na dole śpiewa kołysankę Astry. Od końca. Muszę wiedzieć, kto."],
    ["Hela z Rozdroża", "Jestem Hela. Ta od bucika z kamykiem! Urosłam. Prowadzę teraz tę pocztę: ludzie wrzucają listy do morza, a ja je odnoszę. Od miesiąca każdy list wraca z jednym dopiskiem: „A ja?”."]],

  "boss-rafa": () => [["Dzwonnik Głębin", "CISZEJ TAM. NIE. GŁOŚNIEJ. BIJCIE, DZWONY, BO JAK UCICHNIE, TO ONA ZACZNIE ŚPIEWAĆ, A JA ZACZNĘ PŁAKAĆ."], ["Iskra", "Fale idą pasami! Gdy jeden pas zadzwoni, wskocz w ten, który właśnie ucichł."]],
  "po-rafa": () => [
    ["Dzwonnik Głębin", "Słyszysz? Tak śpiewa ktoś, kto zna kołysankę tylko ze słyszenia. Przez wodę. Z drugiej strony."],
    ["Iskra", "Ja ją śpiewałam, kiedy się bałam. A ona słuchała i myślała, że śpiewam do niej."],
    ...(postac.decyzje.piesn ? [["", "Przypomina ci się wieczór w karczmie Jagny. Nucisz zwrotkę po kolei, tak jak trzeba. Głos w głębi milknie w pół nuty, a potem próbuje powtórzyć."]] : []),
    ["Iskra", "Jak ona ma na imię? Musi jakoś mieć na imię."]],
  "boss-wraki": () => [["Kapitan Bezpowrotny", "Kurs na światło! Choćby pod wodę! Załoga, do lin. Mamy gościa, który nie wierzy w mapy."], ["Iskra", "Woda kręci się wokół niego i wciąga. Biegnij od środka albo zrób unik!"]],
  "po-wraki": () => [
    ["Kapitan Bezpowrotny", "W dzienniku mam wszystko. Trzydzieści lat pogoni. I jeden wpis, którego nie pisałem."],
    ["", "Litery są lustrzane. Przykładasz do nich ostrze i czytasz odbicie: „Płyńcie za mną. Proszę. Nikt nigdy nie płynął za mną”."],
    ["", "Pod spodem jest podpis: ARKSI."],
    ["Iskra", "Arksi. Przeczytaj to od tyłu."], ["Ty", "Iskra."], ["Iskra", "Ona nawet nie ma własnego imienia. Ma moje, tylko odwrócone."],
    ...(wybrano("piskle", "przygarniete") || wybrano("piskle", "wolne") ? [["", "Nad wrakami przesuwa się wielki cień. Smok, którego życie było kiedyś w twoich rękach, nauczył się nurkować. Wydmuchuje bąbel wielkości stodoły i wygląda na bardzo zadowolonego."]] : [])],
  "boss-row": () => [["Stara Krakena", "Kolejne światełko przyszło, żeby je przytulić? Mam osiem ramion i wszystkie zajęte. Połóż się obok, kochanie, zmieścisz się."], ["Iskra", "Macki przychodzą z boków, a czerń odbiera ciosy. Nie stój w niej!"]],
  "po-row": () => [
    ["Stara Krakena", "Ja nie kradłam. Mała z lustra przynosiła mi lampy i mówiła: „te też nikt nie woła”. Ktoś musiał je trzymać."],
    ["Iskra", "Zbiera zgubione światła. Zupełnie jak Astra. Zupełnie jak… my."],
    ["", { rozbita: "Jedna z lamp mówi głosem, który znasz z Północy: „Dziękuję, że nas wypuszczono. To było głośne lato”.", oddana: "W jednej z lamp ktoś mruczy pod nosem przeprosiny. Król Ciszy pisał je do wszystkich, nawet do morza.", zalozona: "Jedna z lamp gaśnie, gdy podchodzisz. Korona w twoim bagażu szumi cicho. Tutejsi pamiętają, co to za dźwięk." }[postac.decyzje.korona] || "Lampy unoszą się w stronę powierzchni i mrugają na pożegnanie."],
    ["Stara Krakena", "Bądźcie dla niej mili. Albo chociaż szybcy. Ona nie wie, czym jest, a to boli bardziej niż harpun."]],
  "boss-tafla": () => [
    ["Arksi", "Stójcie. Wiem, jak to wygląda. Ona podnosi rękę, ja podnoszę rękę. Ona się śmieje, ja się śmieję. Ona spada…"],
    ["Arksi", "A ja nie spadłam. Zostałam. Miałam całe niebo dla siebie i ani jednej osoby, która by na nie patrzyła."],
    ["Iskra", "Nie wiedziałam, że tam jesteś."],
    ["Arksi", "Nikt nie wie! Jeśli rozbiję to, co jest nad wodą, to ja zostanę tą prawdziwą. Prawda? PRAWDA?"],
    ["Iskra", "Uważaj na drugą stronę! Światło spada na ciebie i na twoje odbicie."]],
  "po-tafla": () => [
    ["Arksi", "I co teraz? Kiedy odejdziecie, przestanę się ruszać. Tak działają odbicia."],
    ["Iskra", "Wcale nie. Podniosłaś rękę pierwsza. Widziałam."],
    ["", "Obie patrzą na ciebie. Dwie pary oczu, jedno pytanie."],
    { wybor: [
      ["„Potrzebujesz własnego imienia. Zorza”.", () => { pamietaj("arksi", "imie"); zmienReputacje(10); }, [["Arksi", "Zorza. Od tyłu to… „Azroz”. To nic nie znaczy!"], ["Iskra", "No właśnie. Czyli jest tylko twoje."], ["", "Zorza wychodzi z lustra. Najpierw jedna stopa, potem druga. Za nią, pierwszy raz, zostaje jej własne odbicie."]]],
      ["„Iskra, weź ją za rękę”.", () => { pamietaj("arksi", "razem"); zmienReputacje(6); }, [["Iskra", "Kiedyś ktoś puścił moją. Wiem, jak to jest."], ["", "Dwie dłonie dotykają tafli z obu stron. Lustro pęka bez dźwięku, a zamiast dwóch małych świateł jest jedno, większe i spokojniejsze."], ["Iskra", "Hej. Pamiętam teraz dwa dzieciństwa. W jednym z nich umiem pływać!"]]],
      ["Rozbij taflę", () => { pamietaj("arksi", "rozbita"); zmienReputacje(-18); }, [["", "Lustro sypie się jak lód wiosną. W każdym okruchu przez chwilę ktoś podnosi rękę. Potem już nie."], ["Iskra", "…Powiedziałaby „żegnaj”. Gdyby wiedziała, że może mówić pierwsza."]]],
      ...(IMIONA_GLEBI.every((id) => postac.wspomnienia.includes(id)) ? [["⭐ Zawołaj Astrę, żeby spojrzała w wodę", () => { pamietaj("arksi", "siostry"); zmienReputacje(20); }, [
        ["", "Krzyczysz w górę ze wszystkich sił. Woda niesie głos daleko. Długo nic. A potem na powierzchni, bardzo wysoko, pojawia się czyjaś twarz."],
        ["Astra", "Tyle nocy patrzyłam w morze i myślałam, że widzę Iskrę. Myślałam, że to żal tak świeci. A to byłaś ty."],
        ["Arksi", "Patrzyłaś? Na mnie?"], ["Astra", "Codziennie. Machałam."], ["Arksi", "…Myślałam, że to fale."],
        ["", "Trzy siostry siedzą na skraju tafli, dwie do góry głowami, jedna do góry nogami, i kłócą się, która zaczęła."]]]] : [["🔒 Gdyby ktoś zebrał cztery imiona z Głębi…", null]])] },
    { epilog: () => epilogGlebi() }],
});
function epilogGlebi() {
  const d = postac.decyzje, r = [["", "Tej wiosny morze oddaje, co trzymało."]];
  r.push(["", "Dzwony z rafy wiszą w Rozdrożu. Biją trochę fałszywie i zawsze trochę mokro. Sołtys Bogna mówi, że innych nie chce."]);
  r.push(["Hela z Rozdroża", { imie: "Wszystkie listy doszły! A Zorza dostała swój pierwszy. Ode mnie. Napisałam tylko: „Cześć, a ty co lubisz?”. Odpisała na dwunastu stronach.", razem: "Listy już nie wracają z dopiskiem. Tylko raz przyszedł jeden, dwoma charakterami pisma naraz. „Dziękujemy”. I obok: „Dziękujemy”.", rozbita: "Listy nie wracają. Żadne. Ludzie mówią, że to dobrze. Ja nadal wrzucam jeden na tydzień i podpisuję: „Do ciebie”.", siostry: "Musiałam zatrudnić dwie osoby! Trzy siostry piszą do siebie codziennie, chociaż mieszkają na wprost. Astra stawia za dużo wykrzykników." }[d.arksi] || "Listy już nie wracają."]);
  if (d.wojnaStron) r.push(epilogFrakcji(d.wojnaStron));
  if (nieboNaNowo()) r.push(d.arksi === "rozbita" ? ["Iskra", "Wracam do Astry. Muszę jej powiedzieć coś trudnego. Mrugnę, jak będzie po wszystkim."] : ["Iskra", "Spóźniłam się na kolację o jakieś trzysta kolacji. Zostanę jeszcze chwilę, dobrze? Astra i tak już wie."]);
  r.push(...(d.arksi === "rozbita" ? [["", "W bezwietrzne noce morze jest gładkie i czarne. Niebo nad nim świeci całe. A pod nim nie świeci nic."]] : [["", "W bezwietrzne noce nie widać, gdzie kończy się niebo, a zaczyna morze. Dzieci pytają, które gwiazdy są prawdziwe."], ["Ty", "Wszystkie."]]));
  r.push(["Hela z Rozdroża", "Zaczekaj! Przyszedł jeszcze jeden list. Do ciebie. Ktoś bardzo dziwny go napisał."]);
  return r;
}
ZRODLA_PREMII.push((dodaj) => dodaj({ imie: { zdobycz: 0.1 }, razem: { zycieProc: 0.08 }, rozbita: { obrazenia: 0.08 }, siostry: { obrazenia: 0.05, zycieProc: 0.05, energia: 10 } }[postac.decyzje.arksi] || {}));
