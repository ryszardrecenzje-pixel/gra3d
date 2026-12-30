// Materiały, miejsca na sprzęt, jakość i sam sprzęt.

// skad: podpowiedź po najechaniu myszą. Surowce i zestawy Głębi dopisuje glebia.js.
const MATERIALY = {
  skora: { nazwa: "Skóra", ikona: "🐾", skad: "Z bestii i z rozbierania sprzętu" },
  ruda: { nazwa: "Ruda", ikona: "🪨", skad: "Z uzbrojonych wrogów i z rozbierania sprzętu" },
  krysztal: { nazwa: "Kryształ", ikona: "🔷", skad: "Z magicznych wrogów i ze zleceń" },
  ziele: { nazwa: "Ziele", ikona: "🌿", skad: "Czasem po walce, w każdym lochu" },
  stal: { nazwa: "Sztabka stali", ikona: "🧱", skad: "Półprodukt z rudy" },
  garbowana: { nazwa: "Garbowana skóra", ikona: "🟫", skad: "Półprodukt ze skóry" },
  klejnot: { nazwa: "Klejnot", ikona: "💠", skad: "Półprodukt z kryształów" },
  esencja: { nazwa: "Esencja", ikona: "✨", skad: "Z elit, bossów i z rozbierania rzadkiego sprzętu" },
  serce: { nazwa: "Serce lochu", ikona: "💎", skad: "Z bossów" },
  kosc: { nazwa: "Stara kość", ikona: "🦴", skad: "Zapomniana krypta" },
  jedwab: { nazwa: "Pajęczy jedwab", ikona: "🕸️", skad: "Pajęcza jaskinia" },
  perla: { nazwa: "Perła głębin", ikona: "🫧", skad: "Zatopiona świątynia" },
  zar: { nazwa: "Wieczny żar", ikona: "🔥", skad: "Ognista kuźnia" },
  luska: { nazwa: "Smocza łuska", ikona: "🐉", skad: "Smocza twierdza" },
  lod: { nazwa: "Wieczny lód", ikona: "🧊", skad: "Płaczący lodowiec" },
  zywica: { nazwa: "Żywica pradrzewa", ikona: "🍯", skad: "Niemy las" },
  atrament: { nazwa: "Żywy atrament", ikona: "🖋️", skad: "Biblioteka głosów" },
  szept: { nazwa: "Uwięziony szept", ikona: "💨", skad: "Tron Ciszy" },
  szklo: { nazwa: "Śpiewające szkło", ikona: "🔸", skad: "Szklane wydmy" },
  platek: { nazwa: "Płatek duszy", ikona: "🌸", skad: "Wiszące ogrody" },
  trybik: { nazwa: "Trybik czasu", ikona: "⚙️", skad: "Zegar bez wskazówek" },
  okruch: { nazwa: "Okruch pustki", ikona: "🔮", skad: "Serce Pustki" },
  regolit: { nazwa: "Srebrny regolit", ikona: "🌙", skad: "Rozbity księżyc" },
  promien: { nazwa: "Zakuty promień", ikona: "🌞", skad: "Huta słońc" },
  warkocz: { nazwa: "Warkocz komety", ikona: "☄️", skad: "Cmentarz komet" },
  gwiazda: { nazwa: "Spadła gwiazda", ikona: "⭐", skad: "Korona Gwiazd" },
  pyl: { nazwa: "Pył Otchłani", ikona: "🌌", skad: "Otchłań i ukryci bossowie" },
};
const PRZETWORZONE = { ruda: "stal", skora: "garbowana", krysztal: "klejnot" };
const SUROWCE_LOCHOW = { krypta: "kosc", jaskinia: "jedwab", swiatynia: "perla", kuznia: "zar", twierdza: "luska",
  lodowiec: "lod", las: "zywica", biblioteka: "atrament", tron: "szept",
  wydmy: "szklo", ogrody: "platek", zegar: "trybik", pustka: "okruch",
  ksiezyc: "regolit", huta: "promien", komety: "warkocz", korona: "gwiazda" };

const MIEJSCA = {
  bron: "Broń", druga: "Druga ręka", glowa: "Głowa", zbroja: "Zbroja",
  rekawice: "Rękawice", buty: "Buty", pierscien: "Pierścień", amulet: "Amulet",
};

// dodatki: ile losowych premii do statystyk. efekty: ile efektów specjalnych.
// gniazda: miejsca na runy. esencja: ile daje rozebranie.
// waga: jak często trafia się taka jakość. Zdobycz i charyzma zwiększają szansę na lepsze.
const JAKOSCI = {
  zwykly: { nazwa: "Zwykły", mnoznik: 1, dodatki: 0, efekty: 0, gniazda: 0, esencja: 0, waga: 55 },
  solidny: { nazwa: "Solidny", mnoznik: 1.15, dodatki: 1, efekty: 0, gniazda: 0, esencja: 0, waga: 28 },
  rzadki: { nazwa: "Rzadki", mnoznik: 1.3, dodatki: 2, efekty: 0, gniazda: 1, esencja: 1, waga: 12 },
  epicki: { nazwa: "Epicki", mnoznik: 1.45, dodatki: 2, efekty: 1, gniazda: 1, esencja: 2, waga: 4 },
  legendarny: { nazwa: "Legendarny", mnoznik: 1.6, dodatki: 3, efekty: 2, gniazda: 2, esencja: 5, waga: 0 }, // legendarny i mityczny nigdy nie wypada z losu: patrz wyjatkowe.js
  mityczny: { nazwa: "Mityczny", mnoznik: 1.8, dodatki: 4, efekty: 3, gniazda: 3, esencja: 12, waga: 0 },
};
const KOLEJNOSC_JAKOSCI = Object.keys(JAKOSCI);

// Efekty specjalne epickiego i legendarnego sprzętu (rodzaje premii opisane w umiejetnosci.js).
const EFEKTY = {
  wampiryzm: { nazwa: "Wampira", opis: "leczy częścią zadanych obrażeń", wartosc: 0.04 },
  krytyk: { nazwa: "Precyzji", opis: "szansa na krytyk", wartosc: 0.04 },
  unik: { nazwa: "Wiatru", opis: "szansa na unik", wartosc: 0.03 },
  pancerz: { nazwa: "Żółwia", opis: "mniej otrzymanych obrażeń", wartosc: 0.03 },
  zycieProc: { nazwa: "Niedźwiedzia", opis: "życie", wartosc: 0.06 },
  obrazenia: { nazwa: "Zniszczenia", opis: "obrażenia", wartosc: 0.05 },
  kolce: { nazwa: "Jeża", opis: "oddawanych obrażeń", wartosc: 0.1 },
  zatrucie: { nazwa: "Żmii", opis: "trucizna przy trafieniu", wartosc: 0.05 },
  zastraszenie: { nazwa: "Grozy", opis: "szansa, że wróg straci turę", wartosc: 0.03 },
  zdobycz: { nazwa: "Fortuny", opis: "lepsze znaleziska", wartosc: 0.1 },
};

// Koszt i najniższy poziom rzemiosła zależą od miejsca. Jakość dokłada swoje wymagania (warsztat.js).
const PRZEPISY = {
  glowa: { poziom: 1, koszt: { ruda: 2, skora: 2 } },
  rekawice: { poziom: 1, koszt: { skora: 3, ruda: 1 } },
  buty: { poziom: 1, koszt: { skora: 4 } },
  zbroja: { poziom: 2, koszt: { ruda: 4, skora: 3 } },
  druga: { poziom: 2, koszt: { ruda: 4, krysztal: 1 } },
  bron: { poziom: 2, koszt: { ruda: 4, krysztal: 2 } },
  pierscien: { poziom: 4, koszt: { krysztal: 4 } },
  amulet: { poziom: 4, koszt: { krysztal: 5 } },
};

const SKROTY = {
  S: "sila", Z: "zrecznosc", C: "celnosc", O: "obrona",
  W: "wytrzymalosc", K: "kondycja", H: "charyzma", M: "inteligencja",
};

// Zapis "S2 W1" oznacza: siła +2, wytrzymałość +1 (na randze 1, potem premie rosną).
function sprzet(...wiersze) {
  return Object.fromEntries(wiersze.map(([id, miejsce, nazwa, premie]) => [id, {
    nazwa, miejsce, ...PRZEPISY[miejsce],
    premie: Object.fromEntries(premie.split(" ").map((p) => [SKROTY[p[0]], Number(p.slice(1))])),
  }]));
}

const SPRZET = {
  wojownik: sprzet(
    ["miecz", "bron", "Miecz Starego Króla", "S2"],
    ["topor", "bron", "Topór rzeźnika", "S3 C-1"],
    ["mlot", "bron", "Młot sprawiedliwości", "S1 M2"],
    ["wlocznia", "bron", "Trójząb areny", "S1 C1 H1"],
    ["puklerz", "druga", "Żelazny puklerz", "O2"],
    ["pawez", "druga", "Ciężka pawęż", "O3 Z-1"],
    ["krotki", "druga", "Krótki miecz", "S1 C1"],
    ["sztandar", "druga", "Sztandar bojowy", "H2 K1"],
    ["helm", "glowa", "Żelazny hełm", "W1 O1"],
    ["rogaty", "glowa", "Rogaty hełm", "S1 H1"],
    ["korona", "glowa", "Korona gladiatora", "H2 C1"],
    ["pancerz", "zbroja", "Pancerz płytowy", "O2 W1"],
    ["kolczuga", "zbroja", "Lekka kolczuga", "W2 K1"],
    ["uswiecona", "zbroja", "Uświęcona zbroja", "O1 M2"],
    ["plytowe", "rekawice", "Płytowe rękawice", "S1 O1"],
    ["piesci", "rekawice", "Pięści zapaśnika", "S1 K1"],
    ["laski", "rekawice", "Dłonie łaski", "M1 W1"],
    ["buciory", "buty", "Okute buty", "W1 O1"],
    ["sandaly", "buty", "Sandały gladiatora", "K1 Z1"],
    ["marszowe", "buty", "Buty marszowe", "K2"],
    ["sygnet", "pierscien", "Sygnet siłacza", "S1 C1"],
    ["obraczka", "pierscien", "Pierścień trwania", "W2"],
    ["kiel", "amulet", "Kieł bestii", "S1 W1"],
    ["medalion", "amulet", "Medal areny", "H1 K1 C1"],
    ["symbol", "amulet", "Święty symbol", "M2 O1"],
  ),
  zabojca: sprzet(
    ["sztylety", "bron", "Bliźniacze sztylety", "S2"],
    ["szpon", "bron", "Szpon jastrzębia", "S1 Z2"],
    ["rapier", "bron", "Rapier pojedynkowy", "S1 C2"],
    ["sierp", "bron", "Sierp nocy", "S3 O-1"],
    ["noze", "druga", "Noże do rzucania", "C1 S1"],
    ["plaszcz", "druga", "Płaszcz mroku", "Z2"],
    ["fiolki", "druga", "Pas z fiolkami", "S1 K1"],
    ["karty", "druga", "Znaczone karty", "H2 C1"],
    ["kaptur", "glowa", "Kaptur cienia", "Z2"],
    ["maska", "glowa", "Maska szpiega", "H1 C1"],
    ["opaska", "glowa", "Opaska pirata", "S1 H1"],
    ["kurta", "zbroja", "Skórzana kurta", "W2 Z1"],
    ["utwardzana", "zbroja", "Utwardzana skóra", "O2 W1"],
    ["wezowa", "zbroja", "Wężowa zbroja", "Z1 S1"],
    ["zlodziejskie", "rekawice", "Rękawice złodzieja", "Z1 H1"],
    ["bezpalcowe", "rekawice", "Bezpalcowe rękawice", "C2"],
    ["pazury", "rekawice", "Stalowe pazury", "S1 C1"],
    ["cichobuty", "buty", "Ciche buty", "Z2"],
    ["akrobaty", "buty", "Buty akrobaty", "Z1 K1"],
    ["podkute", "buty", "Podkute buty", "W1 S1"],
    ["pierscienCienia", "pierscien", "Pierścień cienia", "S1 Z1"],
    ["oczko", "pierscien", "Pierścień z okiem", "C2"],
    ["krwawnik", "amulet", "Krwawnik", "S1 W1"],
    ["piorko", "amulet", "Krucze pióro", "Z2"],
    ["moneta", "amulet", "Szczęśliwa moneta", "H2 C1"],
  ),
  mag: sprzet(
    ["kostur", "bron", "Kostur Arcymaga", "M2"],
    ["rozga", "bron", "Różdżka gaju", "M1 K2"],
    ["ostrzeRun", "bron", "Runiczne ostrze", "M1 S2"],
    ["laskaMroku", "bron", "Kościana laska", "M3 W-1"],
    ["ksiega", "druga", "Księga zaklęć", "M1 C1"],
    ["orb", "druga", "Kryształowa kula", "M2"],
    ["egida", "druga", "Magiczna egida", "O2 W1"],
    ["czaszka", "druga", "Szepcząca czaszka", "M1 H1"],
    ["kapelusz", "glowa", "Kapelusz mędrca", "M1 W1"],
    ["diadem", "glowa", "Diadem umysłu", "M1 C1"],
    ["turban", "glowa", "Turban pustelnika", "W1 K1"],
    ["szata", "zbroja", "Tkana szata", "W2 K1"],
    ["plaszczGwiazd", "zbroja", "Płaszcz gwiazd", "M1 Z1"],
    ["runiczna", "zbroja", "Runiczny pancerz", "O2 S1"],
    ["jedwabne", "rekawice", "Jedwabne rękawiczki", "M1 C1"],
    ["zelazne", "rekawice", "Żelazna dłoń", "S1 O1"],
    ["bandaze", "rekawice", "Zaklęte bandaże", "W1 K1"],
    ["trzewiki", "buty", "Trzewiki wędrowca", "Z1 W1"],
    ["pantofle", "buty", "Lewitujące pantofle", "Z1 M1"],
    ["ciezkie", "buty", "Buty strażnika", "O1 W1"],
    ["pierscienMocy", "pierscien", "Pierścień mocy", "M1 W1"],
    ["pieczec", "pierscien", "Pieczęć żywiołów", "M1 C1"],
    ["amuletZycia", "amulet", "Amulet życia", "W2"],
    ["oko", "amulet", "Oko proroka", "M1 C1"],
    ["totem", "amulet", "Kamienny totem", "O1 S1 W1"],
  ),
  nekromanta: sprzet(
    ["kosa", "bron", "Kosa żniwiarza", "M2"],
    ["laskaMroku", "bron", "Laska z czaszką", "M3 W-1"],
    ["sierp", "bron", "Rytualny sierp", "M1 C2"],
    ["pastoral", "bron", "Skradziony pastorał", "M1 H2"],
    ["czaszka", "druga", "Szepcząca czaszka", "M1 H1"],
    ["lampion", "druga", "Lampion dusz", "M2"],
    ["ksiega", "druga", "Księga umarłych", "M1 C1"],
    ["egida", "druga", "Tarcza cieni", "O2 W1"],
    ["czaszkaHelm", "glowa", "Maska z czaszki", "M1 H1"],
    ["kaptur", "glowa", "Kaptur grabarza", "Z1 W1"],
    ["korona", "glowa", "Korona licza", "M2 Z-1"],
    ["calun", "zbroja", "Całun", "W2 K1"],
    ["kosciana", "zbroja", "Kościana zbroja", "O2 W1"],
    ["runiczna", "zbroja", "Pancerz potępionych", "O1 M1 W1"],
    ["szponiaste", "rekawice", "Szponiaste rękawice", "M1 C1"],
    ["grabarza", "rekawice", "Rękawice grabarza", "W1 K1"],
    ["lodowate", "rekawice", "Lodowate dłonie", "O1 M1"],
    ["cmentarne", "buty", "Cmentarne trzewiki", "W1 O1"],
    ["widmowe", "buty", "Widmowe kroki", "Z2"],
    ["pielgrzyma", "buty", "Buty pielgrzyma", "K2"],
    ["pierscienDusz", "pierscien", "Pierścień dusz", "M1 W1"],
    ["obraczkaKosci", "pierscien", "Kościana obrączka", "O1 C1"],
    ["filakterium", "amulet", "Filakterium", "W2"],
    ["zuchwa", "amulet", "Żuchwa wisielca", "M1 H1"],
    ["piorko", "amulet", "Krucze pióro", "Z1 C1"],
  ),
};

// Zestawy: rzadki lub lepszy sprzęt z lochu należy do zestawu tego lochu.
// Premie za kolejne progi sumują się. Rodzaje premii są opisane w umiejetnosci.js.
const ZESTAWY = {
  krypta: { nazwa: "Zestaw Króla", progi: { 2: { opis: "życie +5%", premie: { zycieProc: 0.05 } }, 4: { opis: "pancerz +5%", premie: { pancerz: 0.05 } }, 6: { opis: "życie +15%", premie: { zycieProc: 0.15 } } } },
  jaskinia: { nazwa: "Zestaw Pająka", progi: { 2: { opis: "trucizna przy trafieniu +8%", premie: { zatrucie: 0.08 } }, 4: { opis: "unik +4%", premie: { unik: 0.04 } }, 6: { opis: "siła trucizny +60%", premie: { mocTrucizny: 0.6 } } } },
  swiatynia: { nazwa: "Zestaw Głębin", progi: { 2: { opis: "życie +5%", premie: { zycieProc: 0.05 } }, 4: { opis: "leczenie po zabójstwie +4%", premie: { leczenieProc: 0.04 } }, 6: { opis: "wampiryzm +6%", premie: { wampiryzm: 0.06 } } } },
  kuznia: { nazwa: "Zestaw Żaru", progi: { 2: { opis: "obrażenia +5%", premie: { obrazenia: 0.05 } }, 4: { opis: "oddawane obrażenia +20%", premie: { kolce: 0.2 } }, 6: { opis: "obrażenia +12%", premie: { obrazenia: 0.12 } } } },
  twierdza: { nazwa: "Zestaw Smoka", progi: { 2: { opis: "krytyk +5%", premie: { krytyk: 0.05 } }, 4: { opis: "obrażenia +8%", premie: { obrazenia: 0.08 } }, 6: { opis: "krytyki o 50% mocniejsze", premie: { mnoznikKrytyka: 0.5 } } } },
  lodowiec: { nazwa: "Zestaw Zimy", progi: { 2: { opis: "pancerz +4%", premie: { pancerz: 0.04 } }, 4: { opis: "życie +10%", premie: { zycieProc: 0.1 } }, 6: { opis: "oddawane obrażenia +30%", premie: { kolce: 0.3 } } } },
  las: { nazwa: "Zestaw Puszczy", progi: { 2: { opis: "leczenie po zabójstwie +3%", premie: { leczenieProc: 0.03 } }, 4: { opis: "trucizna przy trafieniu +12%", premie: { zatrucie: 0.12 } }, 6: { opis: "wampiryzm +7%", premie: { wampiryzm: 0.07 } } } },
  biblioteka: { nazwa: "Zestaw Mędrca", progi: { 2: { opis: "energia +10", premie: { energia: 10 } }, 4: { opis: "krytyk +7%", premie: { krytyk: 0.07 } }, 6: { opis: "obrażenia +15%", premie: { obrazenia: 0.15 } } } },
  wydmy: { nazwa: "Zestaw Pustyni", progi: { 2: { opis: "obrażenia +8%", premie: { obrazenia: 0.08 } }, 4: { opis: "trucizna przy trafieniu +12%", premie: { zatrucie: 0.12 } }, 6: { opis: "siła trucizny +100%", premie: { mocTrucizny: 1 } } } },
  ogrody: { nazwa: "Zestaw Ogrodu", progi: { 2: { opis: "życie +10%", premie: { zycieProc: 0.1 } }, 4: { opis: "wampiryzm +5%", premie: { wampiryzm: 0.05 } }, 6: { opis: "życie +25%", premie: { zycieProc: 0.25 } } } },
  zegar: { nazwa: "Zestaw Czasu", progi: { 2: { opis: "energia +15", premie: { energia: 15 } }, 4: { opis: "obrażenia +12%", premie: { obrazenia: 0.12 } }, 6: { opis: "krytyk +15%", premie: { krytyk: 0.15 } } } },
  pustka: { nazwa: "Zestaw Pustki", progi: { 2: { opis: "krytyk +7%", premie: { krytyk: 0.07 } }, 4: { opis: "pancerz +7%", premie: { pancerz: 0.07 } }, 6: { opis: "obrażenia +25%", premie: { obrazenia: 0.25 } } } },
  ksiezyc: { nazwa: "Zestaw Pływów", progi: { 2: { opis: "życie +12%", premie: { zycieProc: 0.12 } }, 4: { opis: "unik +7%", premie: { unik: 0.07 } }, 6: { opis: "wampiryzm +10%", premie: { wampiryzm: 0.1 } } } },
  huta: { nazwa: "Zestaw Słońca", progi: { 2: { opis: "obrażenia +12%", premie: { obrazenia: 0.12 } }, 4: { opis: "oddawane obrażenia +50%", premie: { kolce: 0.5 } }, 6: { opis: "obrażenia +30%", premie: { obrazenia: 0.3 } } } },
  komety: { nazwa: "Zestaw Komety", progi: { 2: { opis: "krytyk +9%", premie: { krytyk: 0.09 } }, 4: { opis: "energia +30", premie: { energia: 30 } }, 6: { opis: "krytyki o 120% mocniejsze", premie: { mnoznikKrytyka: 1.2 } } } },
  korona: { nazwa: "Zestaw Gwiazd", progi: { 2: { opis: "obrażenia +12%", premie: { obrazenia: 0.12 } }, 4: { opis: "pancerz +8%", premie: { pancerz: 0.08 } }, 6: { opis: "życie +20%, obrażenia +25%", premie: { zycieProc: 0.2, obrazenia: 0.25 } } } },
  tron: { nazwa: "Zestaw Ciszy", progi: { 2: { opis: "obrażenia +7%", premie: { obrazenia: 0.07 } }, 4: { opis: "unik +5%", premie: { unik: 0.05 } }, 6: { opis: "krytyki o 70% mocniejsze", premie: { mnoznikKrytyka: 0.7 } } } },
};
