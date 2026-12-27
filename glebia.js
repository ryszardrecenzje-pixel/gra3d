// Głębia: piąta kraina, dno morza pod Latarnią. Tu są jej lochy, wrogowie, surowce, zestawy i wygląd. Świat i opowieść: podmorze.js, zadania: zadania.js.

Object.assign(PRZECIWNICY, {
  pustelnik: { slabosc: ["obuch", "ogien"], odpornosc: ["ostrze"], nazwa: "Krab dzwonny", zycie: 23, atak: [5, 8], doswiadczenie: 10, lupy: { skora: [2, 3] } },
  topielica: { slabosc: ["ogien", "ostrze"], odpornosc: ["lod"], zDystansu: true, nazwa: "Śpiewająca topielica", zycie: 38, atak: [6, 10], doswiadczenie: 20, lupy: { krysztal: [1, 2], skora: [1, 1] } },
  koralowiec: { slabosc: ["obuch", "lod"], odpornosc: ["ostrze", "trucizna"], ciezki: true, nazwa: "Koralowy kolos", zycie: 62, atak: [7, 11], doswiadczenie: 30, lupy: { ruda: [3, 4] } },
  dzwonnik: { slabosc: ["obuch", "ogien"], odpornosc: ["lod", "ostrze"], ciezki: true, boss: true, sztuczka: "bicieDzwonu", faza: "szal", nazwa: "Dzwonnik Głębin", zycie: 144, atak: [12, 18], doswiadczenie: 135, rozmiar: 1.5, lupy: { ruda: [4, 5], krysztal: [2, 3], serce: [4, 4] } },

  majtek: { slabosc: ["swiatlo", "obuch"], odpornosc: ["mrok"], nazwa: "Majtek bez statku", zycie: 24, atak: [5, 8], doswiadczenie: 10, lupy: { ruda: [2, 3] } },
  harpunnik: { slabosc: ["swiatlo", "ogien"], odpornosc: ["lod"], zDystansu: true, nazwa: "Zatopiony harpunnik", zycie: 39, atak: [6, 10], doswiadczenie: 20, lupy: { ruda: [1, 2], skora: [1, 2] } },
  kotwicznik: { slabosc: ["swiatlo", "trucizna"], odpornosc: ["ostrze"], ciezki: true, nazwa: "Kotwicznik", zycie: 63, atak: [7, 12], doswiadczenie: 30, lupy: { ruda: [3, 4] } },
  kapitan: { slabosc: ["swiatlo", "ogien"], odpornosc: ["lod", "mrok"], boss: true, sztuczka: "wirMorski", faza: ["majtek", "majtek"], nazwa: "Kapitan Bezpowrotny", zycie: 146, atak: [12, 18], doswiadczenie: 140, rozmiar: 1.45, lupy: { ruda: [4, 5], skora: [2, 3], serce: [4, 4] } },

  lampionnica: { slabosc: ["ostrze", "mrok"], odpornosc: ["swiatlo"], nazwa: "Ryba z latarnią", zycie: 24, atak: [5, 9], doswiadczenie: 10, lupy: { skora: [1, 2], krysztal: [1, 1] } },
  wegorz: { slabosc: ["ostrze", "obuch"], odpornosc: ["swiatlo", "lod"], nazwa: "Węgorz burzowy", zycie: 40, atak: [6, 10], doswiadczenie: 20, lupy: { skora: [2, 3] } },
  slepiec: { slabosc: ["swiatlo", "ogien"], odpornosc: ["mrok", "trucizna"], nazwa: "Ślepiec z rowu", zycie: 64, atak: [7, 12], doswiadczenie: 30, lupy: { skora: [2, 3], krysztal: [1, 1] } },
  krakena: { slabosc: ["ogien", "ostrze"], odpornosc: ["mrok", "lod"], boss: true, sztuczka: "macki", faza: "regeneracja", nazwa: "Stara Krakena", zycie: 150, atak: [12, 19], doswiadczenie: 145, rozmiar: 1.9, lupy: { skora: [5, 6], krysztal: [2, 3], serce: [5, 5] } },

  odbity: { slabosc: ["obuch", "mrok"], odpornosc: ["swiatlo"], nazwa: "Odbity paź", zycie: 25, atak: [6, 9], doswiadczenie: 10, lupy: { krysztal: [1, 2] } },
  zyczenie: { slabosc: ["mrok", "ostrze"], odpornosc: ["swiatlo", "lod"], zDystansu: true, nazwa: "Niespełnione życzenie", zycie: 40, atak: [6, 11], doswiadczenie: 20, lupy: { krysztal: [2, 3] } },
  zwierciadlany: { slabosc: ["obuch"], odpornosc: ["ostrze", "swiatlo"], ciezki: true, nazwa: "Rycerz zwierciadła", zycie: 65, atak: [8, 12], doswiadczenie: 30, lupy: { ruda: [3, 4], krysztal: [1, 1] } },
  arksi: { slabosc: ["mrok", "obuch"], odpornosc: ["swiatlo", "lod"], boss: true, sztuczka: "taflaLustra", faza: ["odbity", "odbity"], coIleZamach: 2, nazwa: "Arksi, Odbicie", zycie: 154, atak: [13, 19], doswiadczenie: 160, rozmiar: 1.35, lupy: { krysztal: [6, 7], ruda: [2, 3], serce: [5, 5] } },

  // Ukryci bossowie Głębi.
  krabiCesarz: { slabosc: ["obuch", "lod"], odpornosc: ["ostrze", "ogien"], ciezki: true, boss: true, sztuczka: "bicieDzwonu", faza: ["pustelnik", "pustelnik"], coIleZamach: 2, nazwa: "Krabi Cesarz", zycie: 208, atak: [15, 21], doswiadczenie: 240, rozmiar: 1.7, lupy: { skora: [6, 7], ruda: [4, 5], serce: [5, 5] } },
  bialyWieloryb: { slabosc: ["ogien", "ostrze"], odpornosc: ["lod", "mrok"], boss: true, sztuczka: "wirMorski", faza: "szal", coIleZamach: 2, nazwa: "Ten, którego ścigał Kapitan", zycie: 212, atak: [15, 21], doswiadczenie: 250, rozmiar: 1.7, lupy: { skora: [8, 9], serce: [5, 5] } },
  dno: { slabosc: ["swiatlo"], odpornosc: ["mrok", "trucizna", "lod"], zDystansu: true, boss: true, sztuczka: "macki", faza: ["lampionnica", "lampionnica"], coIleZamach: 2, nazwa: "Dno, które patrzy", zycie: 216, atak: [15, 22], doswiadczenie: 260, rozmiar: 1.6, lupy: { krysztal: [7, 8], serce: [6, 6] } },
  pierwszeZyczenie: { slabosc: ["mrok", "ostrze"], odpornosc: ["swiatlo", "ogien"], zDystansu: true, boss: true, sztuczka: "taflaLustra", faza: "szal", coIleZamach: 2, nazwa: "Pierwsze życzenie", zycie: 220, atak: [16, 22], doswiadczenie: 280, rozmiar: 1.5, lupy: { krysztal: [8, 9], serce: [6, 6] } },
});

Object.assign(LOCHY, {
  rafa: {
    nazwa: "Rafa zatopionych dzwonów", opis: "Każdy dzwon, który wpadł do morza, bije tu dalej.", kraina: "glebia",
    wstep: "Dzwonnik zbiera dzwony ze wszystkich zatopionych wież. Bije w nie dniem i nocą, żeby nie było słychać, co śpiewa głębia.",
    final: "Dzwony milkną. W ciszy słychać cudzy śpiew, cienki i znajomy. To kołysanka Astry, śpiewana od końca.",
    poziom: 180, ranga: 85, trudnosc: 170, x: 14, y: 72, podloga: "#4f8f8a",
    pokoje: [["pustelnik", "pustelnik", "pustelnik"], ["topielica", "pustelnik", "pustelnik"], "skarb", ["koralowiec", "topielica"], "dzwonnik"],
    tajny: { boss: "krabiCesarz", warunek: "bezMikstur", plotka: "Krabi Cesarz przyjmuje tylko na końcu ekstremalnej drogi przez rafę." },
  },
  wraki: {
    nazwa: "Cmentarz wraków", opis: "Statki, które płynęły według odbić, a nie według gwiazd.", kraina: "glebia",
    wstep: "Gdy zgasło niebo, żeglarze obrali kurs na światła w wodzie. Kapitan Bezpowrotny nadal każe trzymać kurs.",
    final: "Kapitan oddaje ster. „Trzydzieści lat goniłem gwiazdę” mówi. „A ona była pod kilem i też się bała”.",
    poziom: 200, ranga: 95, trudnosc: 190, x: 33, y: 28, podloga: "#6a5a48",
    pokoje: [["majtek", "majtek", "majtek"], ["harpunnik", "majtek", "majtek"], "skarb", ["kotwicznik", "harpunnik"], "kapitan"],
    tajny: { boss: "bialyWieloryb", warunek: "samotnik", plotka: "To, co ścigał Kapitan, ciągle krąży za ostatnim wrakiem ekstremalnej drogi." },
  },
  row: {
    nazwa: "Rów bez dna", opis: "Światło idzie tu na dno i nie wraca, żeby opowiedzieć, jak było.", kraina: "glebia",
    wstep: "W rowie śpi Stara Krakena. Na jej ramionach wiszą lampy, każda skradziona komuś, kto prosił o światło.",
    final: "Krakena puszcza lampy, a one unoszą się jak bańki. „Pilnowałam ich” mruczy. „Ta mała z lustra powiedziała, że na górze nikt ich nie chce”.",
    poziom: 220, ranga: 105, trudnosc: 215, x: 66, y: 28, podloga: "#3a5474",
    pokoje: [["lampionnica", "lampionnica", "lampionnica"], ["wegorz", "lampionnica", "lampionnica"], "skarb", ["slepiec", "wegorz"], "krakena"],
    tajny: { boss: "dno", warunek: "dlugaDroga", plotka: "Kto przejdzie rów drogą ekstremalną, temu dno spojrzy w oczy." },
  },
  tafla: {
    nazwa: "Pałac w tafli", opis: "Wszystko jest tu takie samo jak w Koronie Gwiazd, tylko na odwrót.", kraina: "glebia",
    wstep: "Na samym dnie wisi pałac do góry nogami. Mieszka w nim Arksi: odbicie Iskry, po które nikt nie wrócił.",
    final: "Tafla uspokaja się pierwszy raz od upadku gwiazdy. Odbija już nie jedno światło, tylko dwa.",
    poziom: 245, ranga: 117, trudnosc: 250, x: 86, y: 72, podloga: "#5f86b0",
    pokoje: [["odbity", "odbity", "odbity"], ["zyczenie", "odbity", "odbity"], "skarb", ["zwierciadlany", "zyczenie"], "arksi"],
    tajny: { boss: "pierwszeZyczenie", warunek: "ekstremalny", plotka: "Pierwsze życzenie świata czeka na końcu ekstremalnej drogi. Nadal nie wie, czy się spełniło." },
  },
});

Object.assign(MATERIALY, {
  spiz: { nazwa: "Dzwonny spiż", ikona: "🔔", skad: "Rafa zatopionych dzwonów" }, zagiel: { nazwa: "Płótno z żagla", ikona: "⛵", skad: "Cmentarz wraków" },
  atramentGlebi: { nazwa: "Czerń z rowu", ikona: "🦑", skad: "Rów bez dna" }, lustro: { nazwa: "Okruch tafli", ikona: "🪞", skad: "Pałac w tafli" },
});
Object.assign(SUROWCE_LOCHOW, { rafa: "spiz", wraki: "zagiel", row: "atramentGlebi", tafla: "lustro" });
Object.assign(MATERIALY_IKONY, {
  spiz: (o) => { wielokat(o, [[9, 5], [15, 5], [17, 14], [20, 18], [4, 18], [7, 14]], "#c9973a"); elipsa(o, 12, 19.5, 2.2, 2, "#8a6020"); punkt(o, 9, 8, "#ffe9a0", 2, 5); },
  zagiel: (o) => { kreska(o, 7, 2, 7, 22, 0.9, "#7a5438"); wielokat(o, [[8, 3], [20, 13], [8, 18]], "#e8dcc4"); kreska(o, 9, 13, 16, 13, 0.6, "#b0a084"); },
  atramentGlebi: (o) => { elipsa(o, 12, 14, 7, 7, "#241a3a"); wielokat(o, [[8, 9], [12, 2], [16, 9]], "#241a3a"); punkt(o, 9, 12, "#7a6ab0", 3, 3); },
  lustro: (o) => { wielokat(o, [[6, 4], [17, 2], [20, 14], [12, 22], [4, 15]], "#9fdcf0"); wielokat(o, [[8, 6], [14, 5], [8, 14]], "#f0fcff"); },
});
Object.assign(ZESTAWY, {
  rafa: { nazwa: "Zestaw Dzwonów", progi: { 2: { opis: "pancerz +8%", premie: { pancerz: 0.08 } }, 4: { opis: "życie +15%", premie: { zycieProc: 0.15 } }, 6: { opis: "oddawane obrażenia +60%, obrażenia +15%", premie: { kolce: 0.6, obrazenia: 0.15 } } } },
  wraki: { nazwa: "Zestaw Rozbitka", progi: { 2: { opis: "wampiryzm +5%", premie: { wampiryzm: 0.05 } }, 4: { opis: "unik +8%", premie: { unik: 0.08 } }, 6: { opis: "obrażenia +30%", premie: { obrazenia: 0.3 } } } },
  row: { nazwa: "Zestaw Rowu", progi: { 2: { opis: "krytyk +9%", premie: { krytyk: 0.09 } }, 4: { opis: "obrażenia +15%", premie: { obrazenia: 0.15 } }, 6: { opis: "krytyki o 130% mocniejsze", premie: { mnoznikKrytyka: 1.3 } } } },
  tafla: { nazwa: "Zestaw Tafli", progi: { 2: { opis: "obrażenia +13%", premie: { obrazenia: 0.13 } }, 4: { opis: "energia +35", premie: { energia: 35 } }, 6: { opis: "życie +22%, obrażenia +27%", premie: { zycieProc: 0.22, obrazenia: 0.27 } } } },
});

Object.assign(WYGLADY, {
  pustelnik: ["skorpion", { kolor: "#d8683c", kolor2: "#a8432a", zadlo: "#f0d8b0", oczy: "#17111d" }],
  topielica: ["czlowiek", { kobieta: true, szer: 4.4, szata: true, skora: "#8fd0c4", oczy: "#fff8c0", wlosy: "#2f7a6a", tunika: "#2a5f7a", obszycie: "#9ff0e0", druga: "orb", magia: "#8ff0e0", bron: "rozga" }],
  koralowiec: ["golem", { kolor: "#d86a78", kolor2: "#a03f5a", blask: "#ffe0a0", koral: "#ffb0a0", mech: true }],
  dzwonnik: ["golem", { kolor: "#b8863a", kolor2: "#7a5424", blask: "#8ff0e0", koral: "#e0b860", bron: "mlot", metal: "#e0b860" }],
  majtek: ["czlowiek", { kosci: true, szer: 4.8, oczy: "#8ff0e0", chusta: "#8a3038", tunika: "#3a5a6a", bron: "tasak", metal: "#8fa8a0" }],
  harpunnik: ["czlowiek", { szer: 5.2, skora: "#8fb8b0", oczy: "#e0fff0", broda: "#4a6a5a", tunika: "#4a5a48", rekaw: "#8fb8b0", glowa: "kapelusz", czapka: "#33402f", bron: "wlocznia", metal: "#a8b8b0" }],
  kotwicznik: ["czlowiek", { szer: 7.2, glowaR: 5.6, reka: 2.8, wzrost: 2, skora: "#7a9a94", oczy: "#ffe14a", tunika: "#2f3f4a", rekaw: "#7a9a94", zbroja: "pancerz", glowa: "helm", bron: "mlot", metal: "#6a7a78" }],
  kapitan: ["czlowiek", { kosci: true, szer: 6.2, wzrost: 3, oczy: "#8ff0e0", broda: "#4a8a74", dlugaBroda: true, tunika: "#26324a", obszycie: ZLOTO, plaszcz: "#5a1f2c", naramienniki: ZLOTO, glowa: "kapelusz", czapka: "#1c2436", bron: "rapier", metal: "#d8e8e0", druga: "lampion", magia: "#8ff0e0" }],
  lampionnica: ["nietoperz", { kolor: "#2f3f5a", kolor2: "#1c2a40", skrzydla: "#4a6a9a", plamy: "#8ff0ff", oczy: "#ffe9a0" }],
  wegorz: ["smok", { kolor: "#2a5a6a", kolor2: "#173a48", brzuch: "#c8f0a0", kolce: "#8ff0ff", oczy: "#fff8a0", skrzydla: 0.35, szyja: 12, glowaR: 5.2, runy: "#8ff0ff" }],
  slepiec: ["pajak", { kolor: "#b8b0c0", nogi: "#8a8298", oczy: "#e8e4f0", gruby: 9 }],
  krakena: ["pajak", { kolor: "#5a2a58", nogi: "#7a3a70", oczy: "#ffd86a", gruby: 11, znak: "#ff9ac0", korona: true }],
  odbity: ["czlowiek", { szer: 4.2, glowaR: 5.8, wzrost: -3, skora: "#bfe8ff", oczy: "#0f3a5a", wlosy: "#e8fbff", tunika: "#3f86b0", obszycie: "#e8fbff", skrzydla: "#a8e0f5", bron: "krotkiMiecz", metal: "#e8fbff" }],
  zyczenie: ["duch", { kolor: "#8fb8f0", twarz: "#1c3a6a", oczy: "#fff3b8", obszycie: "#fff3b8", druga: "lampion" }],
  zwierciadlany: ["czlowiek", { szer: 6.8, wzrost: 2, skora: "#cfeefa", oczy: "#ffffff", tunika: "#2f6a94", plaszcz: "#8fd0f0", zbroja: "pancerz", glowa: "helm", metal: "#dff6ff", naramienniki: "#a8dcf0", bron: "miecz", druga: "pawez" }],
  arksi: ["czlowiek", { kobieta: true, szer: 5, wzrost: 2, szata: true, skora: "#bfe8ff", oczy: "#fff3b8", wlosy: "#e8fbff", tunika: "#123f66", obszycie: "#9fe8ff", plaszcz: "#1f6a94", skrzydla: "#9fe8ff", glowa: "diadem", magia: "#9fe8ff", bron: "pastoral", druga: "orb", metal: "#dff6ff" }],
  krabiCesarz: ["skorpion", { kolor: "#c22f3a", kolor2: "#7a1c2a", zadlo: ZLOTO, oczy: "#fff3b8", korona: true }],
  bialyWieloryb: ["smok", { kolor: "#dfe8ec", kolor2: "#a8b8c4", brzuch: "#ffffff", kolce: "#c8d8e0", oczy: "#c22f3a", skrzydla: 0.5, szyja: 5, glowaR: 9 }],
  dno: ["wielkieOko", { kolor: "#1c2a30", oczy: "#8ff0ff", r: 11, szypulki: true }],
  pierwszeZyczenie: ["duch", { kolor: "#fff0b8", twarz: "#5a3a1c", oczy: "#ffffff", obszycie: ZLOTO, glowa: "korona", bron: "pastoral", druga: "lampion" }],
});
