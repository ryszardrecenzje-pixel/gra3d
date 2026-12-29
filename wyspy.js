// Podniebne Wyspy: szósta kraina, ponad chmurami. Tu są jej lochy, wrogowie, surowce, zestawy i wygląd. Świat i opowieść: podniebie.js, zadania: zadania.js.

Object.assign(PRZECIWNICY, {
  jerzyk: { slabosc: ["lod", "ostrze"], odpornosc: ["swiatlo"], nazwa: "Jerzyk burzowy", zycie: 24, atak: [6, 9], doswiadczenie: 10, lupy: { skora: [2, 3] } },
  harpia: { slabosc: ["ostrze", "lod"], odpornosc: ["mrok"], zDystansu: true, nazwa: "Wichrowa harpia", zycie: 40, atak: [6, 11], doswiadczenie: 20, lupy: { skora: [2, 3] } },
  rokh: { slabosc: ["obuch", "lod"], odpornosc: ["swiatlo", "trucizna"], ciezki: true, nazwa: "Młody rok", zycie: 65, atak: [8, 12], doswiadczenie: 30, lupy: { skora: [3, 4] } },
  gromopiora: { slabosc: ["lod", "obuch"], odpornosc: ["swiatlo", "ogien"], boss: true, sztuczka: "deszczPior", faza: ["jerzyk", "jerzyk"], nazwa: "Stara Gromopióra", zycie: 156, atak: [13, 19], doswiadczenie: 165, rozmiar: 1.75, lupy: { skora: [6, 7], krysztal: [2, 3], serce: [5, 5] } },

  pacholek: { slabosc: ["ogien", "ostrze"], odpornosc: ["trucizna"], nazwa: "Słomiany pachołek", zycie: 25, atak: [6, 9], doswiadczenie: 10, lupy: { skora: [1, 2], ruda: [1, 1] } },
  dmuchawiec: { slabosc: ["ogien", "ostrze"], odpornosc: ["obuch"], zDystansu: true, nazwa: "Zły dmuchawiec", zycie: 41, atak: [7, 11], doswiadczenie: 20, lupy: { krysztal: [1, 2], skora: [1, 1] } },
  zarnowiec: { slabosc: ["obuch", "lod"], odpornosc: ["ostrze", "ogien"], ciezki: true, nazwa: "Żarnowy golem", zycie: 67, atak: [8, 12], doswiadczenie: 30, lupy: { ruda: [3, 4] } },
  mlynarz: { slabosc: ["trucizna", "mrok"], odpornosc: ["obuch"], ciezki: true, boss: true, sztuczka: "skrzydlaMlyna", faza: "szal", nazwa: "Młynarz Bezsenny", zycie: 160, atak: [13, 20], doswiadczenie: 170, rozmiar: 1.5, lupy: { ruda: [5, 6], skora: [2, 3], serce: [5, 5] } },

  okiennica: { slabosc: ["ogien", "obuch"], odpornosc: ["mrok"], nazwa: "Trzaskająca okiennica", zycie: 26, atak: [6, 10], doswiadczenie: 10, lupy: { ruda: [2, 3] } },
  lokator: { slabosc: ["swiatlo"], odpornosc: ["mrok", "trucizna"], zDystansu: true, nazwa: "Lokator, który został", zycie: 42, atak: [7, 11], doswiadczenie: 20, lupy: { krysztal: [2, 3] } },
  piecowy: { slabosc: ["lod", "obuch"], odpornosc: ["ogien", "ostrze"], ciezki: true, nazwa: "Stary kaflowy piec", zycie: 68, atak: [8, 13], doswiadczenie: 30, lupy: { ruda: [3, 4], krysztal: [1, 1] } },
  gospodyni: { slabosc: ["ogien", "swiatlo"], odpornosc: ["mrok", "trucizna"], boss: true, sztuczka: "trzaskDrzwi", faza: "regeneracja", nazwa: "Gospodyni Pustych Domów", zycie: 164, atak: [13, 20], doswiadczenie: 175, rozmiar: 1.4, lupy: { krysztal: [4, 5], ruda: [3, 4], serce: [6, 6] } },

  podmuch: { slabosc: ["obuch", "mrok"], odpornosc: ["ostrze", "swiatlo"], nazwa: "Zgubiony podmuch", zycie: 27, atak: [6, 10], doswiadczenie: 10, lupy: { krysztal: [1, 2] } },
  goniec: { slabosc: ["lod", "trucizna"], odpornosc: ["swiatlo"], zDystansu: true, nazwa: "Goniec wichru", zycie: 43, atak: [7, 12], doswiadczenie: 20, lupy: { skora: [2, 3], krysztal: [1, 1] } },
  strazOka: { slabosc: ["mrok", "obuch"], odpornosc: ["ostrze", "lod"], ciezki: true, nazwa: "Strażnik oka", zycie: 70, atak: [8, 13], doswiadczenie: 30, lupy: { ruda: [3, 4], krysztal: [1, 1] } },
  halny: { slabosc: ["mrok", "lod"], odpornosc: ["swiatlo", "ostrze"], boss: true, sztuczka: "okoWiru", faza: ["podmuch", "podmuch"], coIleZamach: 2, nazwa: "Halny, który trzyma", zycie: 170, atak: [14, 21], doswiadczenie: 190, rozmiar: 1.6, lupy: { krysztal: [6, 7], skora: [3, 4], serce: [6, 6] } },

  // Ukryci bossowie Podniebnych Wysp.
  sowaDrogi: { slabosc: ["lod", "ogien"], odpornosc: ["mrok", "swiatlo"], boss: true, sztuczka: "deszczPior", faza: "szal", coIleZamach: 2, nazwa: "Sowa, która widziała upadek", zycie: 226, atak: [16, 23], doswiadczenie: 290, rozmiar: 1.8, lupy: { skora: [8, 9], serce: [6, 6] } },
  wiatrakowy: { slabosc: ["ogien", "obuch"], odpornosc: ["ostrze", "trucizna"], ciezki: true, boss: true, sztuczka: "skrzydlaMlyna", faza: ["pacholek", "pacholek"], coIleZamach: 2, nazwa: "Olbrzym, a jednak nie wiatrak", zycie: 230, atak: [16, 23], doswiadczenie: 300, rozmiar: 1.75, lupy: { ruda: [8, 9], serce: [6, 6] } },
  pierwszyDom: { slabosc: ["ogien", "obuch"], odpornosc: ["mrok", "ostrze"], ciezki: true, boss: true, sztuczka: "trzaskDrzwi", faza: "regeneracja", coIleZamach: 2, nazwa: "Pierwszy opuszczony dom", zycie: 234, atak: [17, 23], doswiadczenie: 310, rozmiar: 1.75, lupy: { ruda: [7, 8], krysztal: [2, 3], serce: [6, 6] } },
  ciszaBurzy: { slabosc: ["mrok", "ostrze"], odpornosc: ["swiatlo", "lod"], zDystansu: true, boss: true, sztuczka: "okoWiru", faza: ["podmuch", "podmuch"], coIleZamach: 2, nazwa: "Cisza przed burzą", zycie: 240, atak: [17, 24], doswiadczenie: 330, rozmiar: 1.6, lupy: { krysztal: [9, 10], serce: [6, 6] } },
});

Object.assign(LOCHY, {
  gniazdaBurz: {
    nazwa: "Gniazda burz", opis: "Każda burza wykluwa się z jajka. Ktoś musi na nich siedzieć.", kraina: "wyspy",
    wstep: "Gromopióra nie wpuszcza nikogo między gniazda. Pioruny biją tam w tych, którzy próbują zajrzeć do środka.",
    final: "Gromopióra składa skrzydła. „To nie ja robię burze” mówi. „On nie śpi, a mnie pękają jajka. Od tamtej nocy, kiedy upuścił gwiazdę”.",
    poziom: 270, ranga: 129, trudnosc: 285, x: 25, y: 30, podloga: "#7f8a6a",
    pokoje: [["jerzyk", "jerzyk", "jerzyk"], ["harpia", "jerzyk", "jerzyk"], "skarb", ["rokh", "harpia"], "gromopiora"],
    tajny: { boss: "sowaDrogi", warunek: "bezMikstur", plotka: "Sowa widziała, kto puścił gwiazdę. Mówi tylko z tymi, którzy przeszli gniazda bez mikstury." },
  },
  mlyny: {
    nazwa: "Młyny na wietrze", opis: "Kręcą się dzień i noc, a w workach nie ma ani garści mąki.", kraina: "wyspy",
    wstep: "Młynarz Bezsenny goni młyny coraz szybciej, aż wyspy trzeszczą na łańcuchach. Ktoś musi go zatrzymać, zanim któryś pęknie.",
    final: "Skrzydła zwalniają. „One nie mielą ziarna” mówi młynarz. „One mielą czas. Żeby jemu się nie dłużyło, kiedy trzyma”.",
    poziom: 295, ranga: 141, trudnosc: 320, x: 36, y: 80, podloga: "#c8a868",
    pokoje: [["pacholek", "pacholek", "pacholek"], ["dmuchawiec", "pacholek", "pacholek"], "skarb", ["zarnowiec", "dmuchawiec"], "mlynarz"],
    tajny: { boss: "wiatrakowy", warunek: "dlugaDroga", plotka: "Mówią, że to wiatrak. Kto przeszedł młyny długą drogą, ten wie, że to jednak olbrzym." },
  },
  porzucone: {
    nazwa: "Ulica pustych domów", opis: "W każdym domu nakryto do stołu. Nikt nie przychodzi.", kraina: "wyspy",
    wstep: "Domy, z których ktoś wyjechał na chwilę i nie wrócił, wiszą teraz tutaj. Gospodyni zamyka za gośćmi drzwi, żeby tym razem ktoś został.",
    final: "Gospodyni oddaje klucze. „On podnosi wszystko, co ktoś zostawił” mówi. „Żeby już nic więcej nie spadło. Zajrzyjcie do ostatniego domu. Stoi tam kołyska”.",
    poziom: 320, ranga: 153, trudnosc: 355, x: 66, y: 80, podloga: "#a08a80",
    pokoje: [["okiennica", "okiennica", "okiennica"], ["lokator", "okiennica", "okiennica"], "skarb", ["piecowy", "lokator"], "gospodyni"],
    tajny: { boss: "pierwszyDom", warunek: "samotnik", plotka: "Pierwszy dom otwiera tylko samotnym. Zostaw towarzyszy w mieście." },
  },
  okoCyklonu: {
    nazwa: "Oko cyklonu", opis: "Dookoła ryczy cały świat. W środku jest cicho jak w dziecięcym pokoju.", kraina: "wyspy",
    wstep: "W oku cyklonu ktoś stoi z rękami nad głową i od lat ich nie opuszcza. Trzyma wszystkie wyspy naraz.",
    final: "Pierwszy raz od bardzo dawna nad chmurami nie wieje. Wyspy kołyszą się lekko, jak łódki przy pomoście.",
    poziom: 350, ranga: 167, trudnosc: 400, x: 76, y: 28, podloga: "#8fb4cc",
    pokoje: [["podmuch", "podmuch", "podmuch"], ["goniec", "podmuch", "podmuch"], "skarb", ["strazOka", "goniec"], "halny"],
    tajny: { boss: "ciszaBurzy", warunek: "ekstremalny", plotka: "Najgorsza jest cisza przed burzą. Czeka na końcu ekstremalnej drogi." },
  },
});

Object.assign(MATERIALY, {
  pioroBurzy: { nazwa: "Pióro burzy", ikona: "🪶", skad: "Gniazda burz" }, plotnoMlyna: { nazwa: "Płótno ze skrzydła młyna", ikona: "🌾", skad: "Młyny na wietrze" },
  kluczDomu: { nazwa: "Klucz do pustego domu", ikona: "🗝️", skad: "Ulica pustych domów" }, uwiezionyOddech: { nazwa: "Wstrzymany oddech", ikona: "🌬️", skad: "Oko cyklonu" },
});
Object.assign(SUROWCE_LOCHOW, { gniazdaBurz: "pioroBurzy", mlyny: "plotnoMlyna", porzucone: "kluczDomu", okoCyklonu: "uwiezionyOddech" });
Object.assign(MATERIALY_IKONY, {
  pioroBurzy: (o) => { wielokat(o, [[6, 20], [8, 10], [18, 2], [19, 9], [11, 18]], "#5a78b8"); kreska(o, 4, 22, 17, 5, 0.8, "#e8f0ff"); punkt(o, 13, 7, "#ffe14a", 2, 3); },
  plotnoMlyna: (o) => { kreska(o, 5, 22, 19, 3, 1, "#7a5438"); wielokat(o, [[7, 20], [3, 15], [15, 1], [18, 5]], "#ecdcb4"); kreska(o, 6, 17, 10, 20, 0.6, "#a88a5c"); kreska(o, 10, 11, 14, 14, 0.6, "#a88a5c"); },
  kluczDomu: (o) => { elipsa(o, 8, 7, 5, 5, "#c9973a"); elipsa(o, 8, 7, 2.2, 2.2, "#3a2a14"); kreska(o, 11, 10, 20, 20, 1.2, "#c9973a"); kreska(o, 17, 17, 20, 14, 0.9, "#c9973a"); kreska(o, 14, 14, 17, 11, 0.9, "#c9973a"); },
  uwiezionyOddech: (o) => { elipsa(o, 12, 13, 8, 8, "#a8d8f0"); elipsa(o, 12, 13, 5.5, 5.5, "#e8f8ff"); kreska(o, 8, 13, 15, 11, 0.9, "#6fb0d8"); kreska(o, 9, 16, 14, 15, 0.8, "#6fb0d8"); wielokat(o, [[10, 2], [14, 2], [13, 6], [11, 6]], "#8a6242"); },
});
Object.assign(ZESTAWY, {
  gniazdaBurz: { nazwa: "Zestaw Burzy", progi: { 2: { opis: "krytyk +10%", premie: { krytyk: 0.1 } }, 4: { opis: "unik +8%", premie: { unik: 0.08 } }, 6: { opis: "krytyki o 150% mocniejsze", premie: { mnoznikKrytyka: 1.5 } } } },
  mlyny: { nazwa: "Zestaw Młynarza", progi: { 2: { opis: "życie +10%", premie: { zycieProc: 0.1 } }, 4: { opis: "pancerz +10%", premie: { pancerz: 0.1 } }, 6: { opis: "życie +25%, obrażenia +22%", premie: { zycieProc: 0.25, obrazenia: 0.22 } } } },
  porzucone: { nazwa: "Zestaw Domownika", progi: { 2: { opis: "leczenie po zabójstwie +6%", premie: { leczenieProc: 0.06 } }, 4: { opis: "wampiryzm +6%", premie: { wampiryzm: 0.06 } }, 6: { opis: "obrażenia +34%", premie: { obrazenia: 0.34 } } } },
  okoCyklonu: { nazwa: "Zestaw Wiatru", progi: { 2: { opis: "obrażenia +14%", premie: { obrazenia: 0.14 } }, 4: { opis: "energia +40", premie: { energia: 40 } }, 6: { opis: "unik +8%, obrażenia +32%", premie: { unik: 0.08, obrazenia: 0.32 } } } },
});

Object.assign(WYGLADY, {
  jerzyk: ["ptak", { kolor: "#3a4668", kolor2: "#8fa8d8", brzuch: "#e8ecf4", dziob: "#ffce5a", oczy: "#ffe14a" }],
  harpia: ["czlowiek", { kobieta: true, szer: 4.4, skora: "#d8c0a8", oczy: "#ffe14a", wlosy: "#5a78b8", tunika: "#4a5a7a", obszycie: "#d8e4f4", skrzydla: "#6a88c0", bron: "szpon", druga: "orb", magia: "#ffe88a", metal: "#e8e0c8" }],
  rokh: ["ptak", { kolor: "#8a5a34", kolor2: "#d8a860", brzuch: "#f0dcb4", dziob: "#4a3a34", oczy: "#ff8a3a", gruby: 1.35, czub: "#f0dcb4" }],
  gromopiora: ["ptak", { kolor: "#2c3a66", kolor2: "#6f94e0", brzuch: "#c8d8f8", dziob: "#ffd24a", oczy: "#ffe14a", gruby: 1.2, czub: "#ffe14a", blask: "#ffe88a", dlugiOgon: true }],
  pacholek: ["czlowiek", { szer: 4.6, wzrost: -2, skora: "#e0c078", oczy: "#3a2a14", tunika: "#a8703c", rekaw: "#d8b860", spodnie: "#6a7a4a", glowa: "kapelusz", czapka: "#d8b04a", bron: "sierp", metal: "#c8ccd0" }],
  dmuchawiec: ["duch", { kolor: "#f4f8f0", twarz: "#6a8a4a", oczy: "#fff8c0", obszycie: "#8fb85a" }],
  zarnowiec: ["golem", { kolor: "#b0a898", kolor2: "#7a7064", blask: "#ffd88a", mech: true }],
  mlynarz: ["czlowiek", { szer: 7.4, glowaR: 5.8, reka: 3, wzrost: 3, skora: "#f0dccc", oczy: "#ff9a5a", broda: "#f4f0e8", tunika: "#f0ece0", rekaw: "#f0ece0", brzuch: "#d8c8a8", obszycie: "#b8443a", glowa: "kaptur", czapka: "#f0ece0", bron: "mlot", metal: "#a89c8c" }],
  wnuczka: ["czlowiek", { kobieta: true, szer: 4.5, wlosy: "#c89050", warkocz: true, tunika: "#c0584a", obszycie: "#f4ecd8", brzuch: "#f4ecd8" }],
  okiennica: ["zywaKsiega", { kolor: "#4f7f8a", oczy: "#ffd24a" }],
  lokator: ["duch", { kolor: "#a8a0b8", twarz: "#3a3448", oczy: "#ffe8a0", obszycie: "#d8c8e0", druga: "lampion" }],
  piecowy: ["golem", { kolor: "#e4e0d4", kolor2: "#4f86a8", blask: "#ff8a3a" }],
  gospodyni: ["czlowiek", { kobieta: true, szer: 5.8, wzrost: 2, szata: true, skora: "#d8ccd4", oczy: "#ffd86a", wlosy: "#b8b0b8", tunika: "#6a4a5a", obszycie: "#f0e4d8", brzuch: "#f0e4d8", plaszcz: "#4a3444", bron: "kij", druga: "lampion", magia: "#ffd86a", metal: "#c9973a" }],
  podmuch: ["duch", { kolor: "#cfe8f4", twarz: "#4a7a98", oczy: "#ffffff", obszycie: "#9fd0e8" }],
  goniec: ["czlowiek", { szer: 4.5, skora: "#d8e8f0", oczy: "#5ad0ff", wlosy: "#ffffff", tunika: "#5f9ac0", obszycie: "#ffffff", plaszcz: "#a8d4ea", skrzydla: "#e8f6ff", bron: "luk", metal: "#d8ecf8" }],
  strazOka: ["czlowiek", { szer: 7, wzrost: 2, skora: "#c8dce8", oczy: "#5ad0ff", tunika: "#3a5f80", plaszcz: "#6fa8c8", zbroja: "pancerz", glowa: "helm", metal: "#c8dce8", naramienniki: "#8fc0dc", bron: "wlocznia", druga: "pawez" }],
  halny: ["czlowiek", { szer: 6.4, wzrost: 4, szata: true, skora: "#d8e4ec", oczy: "#8fe0ff", wlosy: "#f4faff", broda: "#f4faff", dlugaBroda: true, tunika: "#5a7f9c", obszycie: "#e8f6ff", plaszcz: "#8fb8d0", skrzydla: "#dceefa", bron: "pastoral", magia: "#a8ecff", metal: "#d8ecf8" }],
  sowaDrogi: ["ptak", { kolor: "#e8e0d0", kolor2: "#a89880", brzuch: "#fffaf0", dziob: "#5a4a3a", oczy: "#ffb01c", gruby: 1.5, uszy: true, blask: "#fff0b0" }],
  wiatrakowy: ["golem", { kolor: "#a87850", kolor2: "#6a4a34", blask: "#ffe08a", bron: "mlot", metal: "#8a7a6a" }],
  pierwszyDom: ["golem", { kolor: "#c8b090", kolor2: "#8a4630", blask: "#ffc85a", mech: true }],
  ciszaBurzy: ["wielkieOko", { kolor: "#4a5a74", oczy: "#e8f8ff", r: 11 }],
});
