// Lochy na mapie i ich mieszkańcy.

// Liczby dotyczą rangi 1. Na wyższej randze gra sama je powiększa (wzmocnienieStopnia w dane.js).
// boss: true oznacza, że wróg szykuje potężne ciosy.
// slabosc i odpornosc: żywioły z zywioly.js.
// zDystansu: strzela, zamiast podchodzić. ciezki: nie da się go odepchnąć.
// sztuczka: własny ruch bossa z sztuczki.js.
// faza: co boss robi raz, gdy straci połowę życia. "szal" (mocniejsze ciosy), "regeneracja" albo lista pomocników.
// lupy: materiały po zabójstwie, od ilu do ilu sztuk.
// Wygląd każdego wroga jest w postacie.js (WYGLADY).
const PRZECIWNICY = {
  szczur: { slabosc: ["ogien"], nazwa: "Wielki szczur", zycie: 18, atak: [3, 5], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  goblin: { slabosc: ["lod"], nazwa: "Goblin", zycie: 30, atak: [4, 7], doswiadczenie: 20, lupy: { skora: [1, 1], ruda: [1, 2] } },
  szkielet: { slabosc: ["obuch", "swiatlo"], odpornosc: ["trucizna"], nazwa: "Szkielet", zycie: 50, atak: [6, 10], doswiadczenie: 30, lupy: { ruda: [1, 1], krysztal: [1, 2] } },
  ork: { slabosc: ["trucizna"], odpornosc: ["obuch"], boss: true, sztuczka: "ryk", faza: ["szczur"], nazwa: "Wódz orków", zycie: 105, atak: [9, 14], doswiadczenie: 60, rozmiar: 1.3, lupy: { ruda: [1, 2], krysztal: [1, 1], serce: [1, 1] } },

  nietoperz: { slabosc: ["ostrze", "ogien"], odpornosc: ["mrok"], nazwa: "Nietoperz", zycie: 16, atak: [4, 6], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  pajak: { slabosc: ["ogien", "obuch"], odpornosc: ["trucizna"], nazwa: "Pająk", zycie: 32, atak: [4, 7], doswiadczenie: 20, lupy: { skora: [2, 3] } },
  jadowity: { slabosc: ["ogien", "lod"], odpornosc: ["trucizna"], nazwa: "Jadowity pająk", zycie: 44, atak: [7, 11], doswiadczenie: 30, lupy: { skora: [1, 2], krysztal: [1, 1] } },
  krolowa: { slabosc: ["ogien", "obuch"], odpornosc: ["trucizna"], boss: true, sztuczka: "siec", faza: ["pajak", "nietoperz"], nazwa: "Królowa pająków", zycie: 100, atak: [9, 15], doswiadczenie: 60, rozmiar: 1.45, lupy: { skora: [2, 3], krysztal: [1, 1], serce: [1, 1] } },

  topielec: { slabosc: ["ostrze", "ogien"], odpornosc: ["lod"], nazwa: "Topielec", zycie: 22, atak: [3, 5], doswiadczenie: 10, lupy: { skora: [1, 1], krysztal: [0, 1] } },
  duch: { slabosc: ["swiatlo"], odpornosc: ["trucizna"], zDystansu: true, nazwa: "Duch kapłana", zycie: 28, atak: [5, 8], doswiadczenie: 20, lupy: { krysztal: [1, 2] } },
  utopiony: { slabosc: ["obuch", "swiatlo"], odpornosc: ["lod"], nazwa: "Utopiony rycerz", zycie: 54, atak: [6, 9], doswiadczenie: 30, lupy: { ruda: [2, 3] } },
  straznik: { slabosc: ["obuch", "mrok"], odpornosc: ["ogien"], ciezki: true, boss: true, sztuczka: "wodnaOslona", faza: "regeneracja", nazwa: "Strażnik głębin", zycie: 120, atak: [8, 13], doswiadczenie: 60, rozmiar: 1.4, lupy: { ruda: [1, 2], krysztal: [2, 2], serce: [1, 1] } },

  zarowy: { slabosc: ["lod", "ostrze"], odpornosc: ["ogien"], nazwa: "Żarowy szczur", zycie: 17, atak: [4, 6], doswiadczenie: 10, lupy: { skora: [1, 2] } },
  golem: { slabosc: ["obuch"], odpornosc: ["trucizna"], ciezki: true, nazwa: "Kamienny golem", zycie: 38, atak: [4, 6], doswiadczenie: 20, lupy: { ruda: [2, 3] } },
  kowal: { slabosc: ["lod", "trucizna"], odpornosc: ["ogien"], nazwa: "Ork kowal", zycie: 50, atak: [6, 10], doswiadczenie: 30, lupy: { ruda: [1, 2], krysztal: [1, 1] } },
  wladca: { slabosc: ["lod", "obuch"], odpornosc: ["ogien"], ciezki: true, boss: true, sztuczka: "podpalenie", faza: "szal", nazwa: "Władca żaru", zycie: 110, atak: [9, 14], doswiadczenie: 60, rozmiar: 1.4, lupy: { ruda: [2, 3], krysztal: [1, 1], serce: [1, 1] } },

  piskle: { slabosc: ["lod", "ostrze"], odpornosc: ["ogien"], nazwa: "Smocze pisklę", zycie: 20, atak: [4, 6], doswiadczenie: 10, rozmiar: 0.8, lupy: { skora: [2, 3] } },
  upadly: { slabosc: ["swiatlo", "obuch"], odpornosc: ["mrok"], nazwa: "Upadły rycerz", zycie: 34, atak: [5, 7], doswiadczenie: 20, lupy: { ruda: [2, 3] } },
  czarnoksieznik: { slabosc: ["ostrze", "swiatlo"], odpornosc: ["mrok"], zDystansu: true, nazwa: "Czarnoksiężnik", zycie: 44, atak: [7, 11], doswiadczenie: 30, lupy: { krysztal: [2, 3] } },
  smok: { slabosc: ["lod", "trucizna"], odpornosc: ["ogien"], boss: true, sztuczka: "smoczyOgien", faza: "szal", nazwa: "Czerwony smok", zycie: 125, atak: [10, 15], doswiadczenie: 70, rozmiar: 1.5, lupy: { skora: [2, 3], krysztal: [2, 2], serce: [1, 2] } },

  // ---------- Północ ----------
  wilkLodowy: { slabosc: ["ogien", "ostrze"], odpornosc: ["lod"], nazwa: "Lodowy wilk", zycie: 20, atak: [4, 6], doswiadczenie: 10, lupy: { skora: [2, 3] } },
  skrzat: { slabosc: ["ogien", "obuch"], odpornosc: ["lod"], nazwa: "Śnieżny skrzat", zycie: 30, atak: [4, 7], doswiadczenie: 20, lupy: { skora: [1, 1], ruda: [1, 2] } },
  zamarzniety: { slabosc: ["obuch", "ogien"], odpornosc: ["lod"], nazwa: "Zamarznięty wojownik", zycie: 52, atak: [6, 10], doswiadczenie: 30, lupy: { ruda: [2, 3] } },
  zamiec: { slabosc: ["ogien", "swiatlo"], odpornosc: ["lod"], zDystansu: true, boss: true, sztuczka: "mroz", faza: ["wilkLodowy"], nazwa: "Matka zamieci", zycie: 112, atak: [9, 14], doswiadczenie: 65, rozmiar: 1.4, lupy: { krysztal: [2, 3], serce: [1, 1] } },

  ciern: { slabosc: ["ogien", "ostrze"], odpornosc: ["trucizna"], nazwa: "Cierniowy pająk", zycie: 22, atak: [4, 6], doswiadczenie: 10, lupy: { skora: [2, 3] } },
  upior: { slabosc: ["swiatlo", "ogien"], odpornosc: ["mrok"], zDystansu: true, nazwa: "Leśny upiór", zycie: 30, atak: [5, 8], doswiadczenie: 20, lupy: { krysztal: [1, 2] } },
  drzewiec: { slabosc: ["ogien", "ostrze"], odpornosc: ["obuch"], ciezki: true, nazwa: "Martwy drzewiec", zycie: 56, atak: [6, 9], doswiadczenie: 30, lupy: { skora: [1, 2], ruda: [1, 2] } },
  pradab: { slabosc: ["ogien", "ostrze"], odpornosc: ["obuch", "trucizna"], ciezki: true, boss: true, sztuczka: "korzenie", faza: "regeneracja", nazwa: "Pradąb", zycie: 122, atak: [9, 13], doswiadczenie: 65, rozmiar: 1.5, lupy: { skora: [2, 3], krysztal: [1, 2], serce: [1, 1] } },

  ksiazka: { slabosc: ["ogien", "ostrze"], odpornosc: ["mrok"], nazwa: "Drapieżna księga", zycie: 20, atak: [4, 7], doswiadczenie: 10, lupy: { skora: [1, 2], krysztal: [0, 1] } },
  szeptacz: { slabosc: ["swiatlo", "ostrze"], odpornosc: ["mrok"], zDystansu: true, nazwa: "Szeptacz", zycie: 32, atak: [5, 8], doswiadczenie: 20, lupy: { krysztal: [1, 3] } },
  straznikWiedzy: { slabosc: ["obuch", "lod"], odpornosc: ["trucizna"], ciezki: true, nazwa: "Strażnik wiedzy", zycie: 54, atak: [7, 10], doswiadczenie: 30, lupy: { ruda: [2, 3], krysztal: [1, 1] } },
  bibliotekarz: { slabosc: ["ostrze", "ogien"], odpornosc: ["mrok", "swiatlo"], zDystansu: true, boss: true, sztuczka: "kradziezGlosu", faza: ["ksiazka", "ksiazka"], nazwa: "Arcybibliotekarz", zycie: 116, atak: [10, 15], doswiadczenie: 65, rozmiar: 1.35, lupy: { krysztal: [3, 4], serce: [1, 1] } },

  echo: { slabosc: ["swiatlo"], odpornosc: ["mrok", "trucizna"], zDystansu: true, nazwa: "Echo", zycie: 22, atak: [4, 7], doswiadczenie: 10, lupy: { krysztal: [1, 2] } },
  bezimienny: { slabosc: ["obuch", "swiatlo"], odpornosc: ["mrok"], nazwa: "Bezimienny rycerz", zycie: 36, atak: [6, 9], doswiadczenie: 20, lupy: { ruda: [2, 3] } },
  kat: { slabosc: ["lod", "swiatlo"], odpornosc: ["ostrze"], nazwa: "Kat Ciszy", zycie: 54, atak: [7, 11], doswiadczenie: 30, lupy: { ruda: [2, 3], krysztal: [1, 1] } },
  krolCiszy: { slabosc: ["swiatlo", "ogien"], odpornosc: ["mrok", "trucizna"], boss: true, sztuczka: "cisza", faza: "szal", nazwa: "Król Ciszy", zycie: 130, atak: [10, 16], doswiadczenie: 80, rozmiar: 1.5, lupy: { krysztal: [2, 3], ruda: [2, 3], serce: [2, 2] } },

  // ---------- Zaświaty ----------
  skarabeusz: { slabosc: ["obuch", "lod"], odpornosc: ["ostrze"], nazwa: "Szklany skarabeusz", zycie: 22, atak: [4, 7], doswiadczenie: 10, lupy: { krysztal: [1, 2] } },
  dzin: { slabosc: ["lod", "swiatlo"], odpornosc: ["ogien"], zDystansu: true, nazwa: "Piaskowy dżin", zycie: 34, atak: [5, 8], doswiadczenie: 20, lupy: { krysztal: [1, 3] } },
  szklany: { slabosc: ["obuch"], odpornosc: ["ogien", "ostrze"], ciezki: true, nazwa: "Szklany strażnik", zycie: 56, atak: [7, 10], doswiadczenie: 30, lupy: { ruda: [2, 3], krysztal: [1, 1] } },
  skorpionica: { slabosc: ["lod", "obuch"], odpornosc: ["trucizna", "ogien"], boss: true, sztuczka: "burzaPiaskowa", faza: ["skarabeusz", "skarabeusz"], nazwa: "Królowa skorpionów", zycie: 124, atak: [10, 15], doswiadczenie: 80, rozmiar: 1.45, lupy: { skora: [2, 3], krysztal: [2, 3], serce: [2, 2] } },

  cma: { slabosc: ["ogien", "swiatlo"], odpornosc: ["mrok"], nazwa: "Księżycowa ćma", zycie: 20, atak: [5, 7], doswiadczenie: 10, lupy: { skora: [2, 3] } },
  rusalka: { slabosc: ["ogien", "ostrze"], odpornosc: ["trucizna", "swiatlo"], zDystansu: true, nazwa: "Rusałka", zycie: 34, atak: [5, 8], doswiadczenie: 20, lupy: { krysztal: [1, 2], skora: [1, 1] } },
  zywoplot: { slabosc: ["ogien", "ostrze"], odpornosc: ["obuch"], ciezki: true, nazwa: "Żywopłot", zycie: 58, atak: [6, 10], doswiadczenie: 30, lupy: { skora: [2, 3], ruda: [1, 1] } },
  ogrodniczka: { slabosc: ["ogien", "mrok"], odpornosc: ["trucizna"], boss: true, sztuczka: "sennePylki", faza: "regeneracja", nazwa: "Ogrodniczka dusz", zycie: 122, atak: [11, 16], doswiadczenie: 85, rozmiar: 1.4, lupy: { skora: [3, 4], krysztal: [1, 2], serce: [2, 2] } },

  sprezynowiec: { slabosc: ["lod", "obuch"], odpornosc: ["trucizna"], nazwa: "Sprężynowy ogar", zycie: 23, atak: [5, 7], doswiadczenie: 10, lupy: { ruda: [2, 3] } },
  zegarmistrz: { slabosc: ["mrok", "ostrze"], odpornosc: ["lod"], zDystansu: true, nazwa: "Ślepy zegarmistrz", zycie: 34, atak: [6, 9], doswiadczenie: 20, lupy: { ruda: [1, 2], krysztal: [1, 1] } },
  mosiezny: { slabosc: ["lod"], odpornosc: ["trucizna", "ostrze"], ciezki: true, nazwa: "Mosiężny kolos", zycie: 60, atak: [7, 10], doswiadczenie: 30, lupy: { ruda: [3, 4] } },
  wielkiZegar: { slabosc: ["lod", "mrok"], odpornosc: ["trucizna", "ogien"], ciezki: true, boss: true, sztuczka: "cofnietyCzas", faza: "szal", nazwa: "Wielki Zegar", zycie: 126, atak: [11, 16], doswiadczenie: 90, rozmiar: 1.5, lupy: { ruda: [4, 5], krysztal: [1, 2], serce: [2, 2] } },

  oczko: { slabosc: ["ostrze", "swiatlo"], odpornosc: ["mrok"], zDystansu: true, nazwa: "Błądzące oko", zycie: 21, atak: [5, 7], doswiadczenie: 10, lupy: { krysztal: [1, 2] } },
  zapomniany: { slabosc: ["swiatlo", "ogien"], odpornosc: ["trucizna", "mrok"], nazwa: "Zapomniany", zycie: 38, atak: [6, 9], doswiadczenie: 20, lupy: { ruda: [1, 2], krysztal: [1, 2] } },
  pozeracz: { slabosc: ["swiatlo", "obuch"], odpornosc: ["lod"], nazwa: "Pożeracz gwiazd", zycie: 58, atak: [7, 11], doswiadczenie: 30, lupy: { skora: [2, 3], krysztal: [1, 1] } },
  pierwszyGlos: { slabosc: ["mrok", "obuch"], odpornosc: ["swiatlo", "trucizna"], boss: true, sztuczka: "pierwszeSlowo", faza: ["zapomniany"], nazwa: "Pierwszy Głos", zycie: 134, atak: [11, 17], doswiadczenie: 100, rozmiar: 1.5, lupy: { krysztal: [3, 4], ruda: [2, 3], serce: [3, 3] } },

  kraterek: { slabosc: ["obuch", "swiatlo"], odpornosc: ["mrok"], nazwa: "Kraterowy skoczek", zycie: 22, atak: [5, 7], doswiadczenie: 10, lupy: { skora: [2, 3] } },
  lunatyk: { slabosc: ["ostrze", "ogien"], odpornosc: ["lod"], nazwa: "Lunatyk", zycie: 37, atak: [6, 9], doswiadczenie: 20, lupy: { ruda: [1, 2], krysztal: [1, 1] } },
  ksiezycowyGolem: { slabosc: ["obuch"], odpornosc: ["ostrze", "trucizna"], ciezki: true, nazwa: "Księżycowy głaz", zycie: 60, atak: [7, 10], doswiadczenie: 30, lupy: { ruda: [2, 3], krysztal: [1, 1] } },
  paniPlywow: { slabosc: ["ogien", "mrok"], odpornosc: ["lod", "swiatlo"], boss: true, sztuczka: "przyplyw", faza: ["kraterek", "kraterek"], nazwa: "Pani Pływów", zycie: 130, atak: [11, 16], doswiadczenie: 105, rozmiar: 1.4, lupy: { krysztal: [3, 4], skora: [2, 3], serce: [3, 3] } },

  iskierka: { slabosc: ["lod"], odpornosc: ["ogien", "swiatlo"], nazwa: "Słoneczna iskra", zycie: 21, atak: [5, 8], doswiadczenie: 10, lupy: { krysztal: [1, 2] } },
  hutnik: { slabosc: ["lod", "trucizna"], odpornosc: ["ogien"], nazwa: "Hutnik słońc", zycie: 38, atak: [6, 9], doswiadczenie: 20, lupy: { ruda: [2, 3] } },
  protuberancja: { slabosc: ["lod", "mrok"], odpornosc: ["ogien", "ostrze"], ciezki: true, nazwa: "Płonący kolos", zycie: 60, atak: [7, 11], doswiadczenie: 30, lupy: { ruda: [3, 4] } },
  slonecznyMlot: { slabosc: ["lod"], odpornosc: ["ogien", "swiatlo"], ciezki: true, boss: true, sztuczka: "rozblysk", faza: "szal", nazwa: "Kowal Słońca", zycie: 134, atak: [11, 17], doswiadczenie: 110, rozmiar: 1.5, lupy: { ruda: [4, 5], krysztal: [1, 2], serce: [3, 3] } },

  odlamek: { slabosc: ["ogien", "obuch"], odpornosc: ["lod"], zDystansu: true, nazwa: "Odłamek komety", zycie: 21, atak: [5, 8], doswiadczenie: 10, lupy: { krysztal: [1, 2] } },
  zalobnik: { slabosc: ["swiatlo", "ogien"], odpornosc: ["mrok", "trucizna"], zDystansu: true, nazwa: "Żałobnik gwiazd", zycie: 36, atak: [6, 9], doswiadczenie: 20, lupy: { krysztal: [1, 2], skora: [1, 1] } },
  kometnik: { slabosc: ["ogien"], odpornosc: ["lod", "trucizna"], nazwa: "Młody kometnik", zycie: 59, atak: [7, 11], doswiadczenie: 30, lupy: { skora: [3, 4] } },
  ogonSwiata: { slabosc: ["ogien", "swiatlo"], odpornosc: ["lod", "mrok"], boss: true, sztuczka: "warkocz", faza: ["odlamek", "odlamek"], nazwa: "Ogon Świata", zycie: 136, atak: [12, 17], doswiadczenie: 115, rozmiar: 1.55, lupy: { skora: [4, 5], krysztal: [2, 3], serce: [3, 3] } },

  gwiezdnik: { slabosc: ["mrok", "obuch"], odpornosc: ["swiatlo"], nazwa: "Paź gwiazd", zycie: 23, atak: [5, 8], doswiadczenie: 10, lupy: { krysztal: [1, 2] } },
  astronom: { slabosc: ["ostrze", "mrok"], odpornosc: ["swiatlo", "ogien"], zDystansu: true, nazwa: "Nadworny astronom", zycie: 38, atak: [6, 10], doswiadczenie: 20, lupy: { krysztal: [2, 3] } },
  gwardzista: { slabosc: ["mrok", "trucizna"], odpornosc: ["ostrze", "swiatlo"], ciezki: true, nazwa: "Gwardzista Korony", zycie: 62, atak: [7, 11], doswiadczenie: 30, lupy: { ruda: [3, 4], krysztal: [1, 1] } },
  krolowaGwiazd: { slabosc: ["mrok"], odpornosc: ["swiatlo", "ogien", "lod"], boss: true, sztuczka: "supernowa", faza: ["gwiezdnik", "gwiezdnik"], coIleZamach: 2, nazwa: "Astra, Królowa Gwiazd", zycie: 142, atak: [12, 18], doswiadczenie: 130, rozmiar: 1.5, lupy: { krysztal: [5, 6], ruda: [2, 3], serce: [4, 4] } },

  // ---------- Tytani (tytani.js) ----------
  // cechy: zawsze te same, opisane w koszmar.js.
  tytanGor: { slabosc: ["obuch", "lod"], odpornosc: ["ostrze", "trucizna"], ciezki: true, boss: true, sztuczka: "wodnaOslona", faza: "szal", cechy: ["kamienny"], nazwa: "Tytan gór", zycie: 215, atak: [11, 16], doswiadczenie: 300, rozmiar: 1.75, lupy: { ruda: [8, 10], serce: [4, 4] } },
  matkaRojow: { slabosc: ["ogien", "lod"], odpornosc: ["trucizna"], boss: true, sztuczka: "siec", faza: ["jadowity", "jadowity"], cechy: ["krwiopijca"], nazwa: "Matka rojów", zycie: 215, atak: [11, 17], doswiadczenie: 300, rozmiar: 1.7, lupy: { skora: [8, 10], serce: [4, 4] } },
  lewiatan: { slabosc: ["ogien", "ostrze"], odpornosc: ["lod"], boss: true, sztuczka: "mroz", faza: "regeneracja", cechy: ["zywotny"], nazwa: "Lewiatan", zycie: 230, atak: [12, 17], doswiadczenie: 300, rozmiar: 1.7, lupy: { skora: [6, 8], krysztal: [4, 5], serce: [4, 4] } },
  olbrzymPopiolow: { slabosc: ["lod"], odpornosc: ["ogien", "obuch"], ciezki: true, boss: true, sztuczka: "smoczyOgien", faza: "szal", cechy: ["kolczasty"], nazwa: "Olbrzym popiołów", zycie: 250, atak: [12, 17], doswiadczenie: 300, rozmiar: 1.75, lupy: { ruda: [8, 10], serce: [4, 4] } },
  wszechwidzacy: { slabosc: ["ostrze", "mrok"], odpornosc: ["swiatlo"], zDystansu: true, boss: true, sztuczka: "odbicie", faza: ["oczko", "oczko"], cechy: ["kamienny", "krwiopijca"], nazwa: "Wszechwidzący", zycie: 225, atak: [12, 17], doswiadczenie: 300, rozmiar: 1.6, lupy: { krysztal: [8, 10], serce: [4, 4] } },
  jezdziecKonca: { slabosc: ["swiatlo", "ogien"], odpornosc: ["mrok", "trucizna"], boss: true, sztuczka: "cofnietyCzas", faza: "szal", cechy: ["wsciekly"], coIleZamach: 2, nazwa: "Jeździec końca", zycie: 220, atak: [12, 17], doswiadczenie: 300, rozmiar: 1.6, lupy: { ruda: [4, 5], krysztal: [4, 5], serce: [5, 5] } },

  // Ukryci bossowie: czekają za głównym bossem, gdy spełnisz warunek lochu (tajny niżej).
  krolKosci: { slabosc: ["obuch", "swiatlo"], odpornosc: ["trucizna", "mrok"], boss: true, sztuczka: "kosci", faza: ["szkielet"], coIleZamach: 2, nazwa: "Król kości", zycie: 161, atak: [12, 18], doswiadczenie: 100, rozmiar: 1.5, lupy: { krysztal: [3, 4], serce: [2, 2] } },
  tkaczka: { slabosc: ["ogien", "ostrze"], odpornosc: ["trucizna"], boss: true, sztuczka: "siec", faza: "szal", coIleZamach: 2, nazwa: "Tkaczka mroku", zycie: 168, atak: [12, 19], doswiadczenie: 100, rozmiar: 1.55, lupy: { skora: [4, 5], krysztal: [2, 3], serce: [2, 2] } },
  kaplan: { slabosc: ["swiatlo"], odpornosc: ["mrok", "trucizna"], zDystansu: true, boss: true, sztuczka: "kradziezGlosu", faza: "regeneracja", coIleZamach: 2, nazwa: "Kapłan otchłani", zycie: 173, atak: [12, 18], doswiadczenie: 100, rozmiar: 1.5, lupy: { krysztal: [4, 5], serce: [2, 2] } },
  praKowal: { slabosc: ["lod", "trucizna"], odpornosc: ["ogien"], ciezki: true, boss: true, sztuczka: "podpalenie", faza: "szal", coIleZamach: 2, nazwa: "Pradawny kowal", zycie: 185, atak: [12, 18], doswiadczenie: 100, rozmiar: 1.5, lupy: { ruda: [5, 6], krysztal: [2, 2], serce: [2, 2] } },
  pierwszyMroz: { slabosc: ["ogien"], odpornosc: ["lod", "trucizna"], boss: true, sztuczka: "mroz", faza: "regeneracja", coIleZamach: 2, nazwa: "Pierwszy mróz", zycie: 176, atak: [12, 18], doswiadczenie: 110, rozmiar: 1.5, lupy: { skora: [4, 5], krysztal: [3, 4], serce: [2, 2] } },
  dzikaPani: { slabosc: ["ostrze", "mrok"], odpornosc: ["trucizna", "swiatlo"], boss: true, sztuczka: "korzenie", faza: ["ciern", "ciern"], coIleZamach: 2, nazwa: "Dzika pani", zycie: 172, atak: [12, 18], doswiadczenie: 110, rozmiar: 1.4, lupy: { skora: [4, 5], krysztal: [3, 4], serce: [2, 2] } },
  wymazany: { slabosc: ["swiatlo"], odpornosc: ["mrok", "ostrze"], zDystansu: true, boss: true, sztuczka: "cisza", faza: "szal", coIleZamach: 2, nazwa: "Wymazany", zycie: 176, atak: [12, 18], doswiadczenie: 110, rozmiar: 1.5, lupy: { krysztal: [5, 6], serce: [2, 2] } },
  cien: { slabosc: ["swiatlo"], odpornosc: ["mrok"], boss: true, sztuczka: "odbicie", faza: "szal", coIleZamach: 2, nazwa: "Twój cień", zycie: 190, atak: [13, 19], doswiadczenie: 130, rozmiar: 1.3, lupy: { ruda: [4, 5], krysztal: [4, 5], serce: [3, 3] } },
  faraon: { slabosc: ["swiatlo", "obuch"], odpornosc: ["trucizna", "mrok"], boss: true, sztuczka: "burzaPiaskowa", faza: ["szkielet"], coIleZamach: 2, nazwa: "Faraon bez imienia", zycie: 184, atak: [13, 19], doswiadczenie: 140, rozmiar: 1.5, lupy: { ruda: [5, 6], krysztal: [3, 4], serce: [3, 3] } },
  krolCiem: { slabosc: ["ogien", "swiatlo"], odpornosc: ["mrok"], boss: true, sztuczka: "sennePylki", faza: ["cma", "cma"], coIleZamach: 2, nazwa: "Król ciem", zycie: 180, atak: [13, 19], doswiadczenie: 145, rozmiar: 1.6, lupy: { skora: [6, 7], krysztal: [3, 4], serce: [3, 3] } },
  jutro: { slabosc: ["mrok", "ostrze"], odpornosc: ["lod", "ogien"], zDystansu: true, boss: true, sztuczka: "cofnietyCzas", faza: "szal", coIleZamach: 2, nazwa: "To, co będzie jutro", zycie: 186, atak: [13, 19], doswiadczenie: 150, rozmiar: 1.5, lupy: { ruda: [4, 5], krysztal: [4, 5], serce: [3, 3] } },
  nic: { slabosc: ["swiatlo"], odpornosc: ["mrok", "trucizna", "lod"], zDystansu: true, boss: true, sztuczka: "pierwszeSlowo", faza: ["oczko", "oczko"], coIleZamach: 2, nazwa: "Nic", zycie: 198, atak: [14, 20], doswiadczenie: 170, rozmiar: 1.6, lupy: { krysztal: [6, 7], serce: [4, 4] } },
  drugaStrona: { slabosc: ["swiatlo", "obuch"], odpornosc: ["mrok", "lod"], boss: true, sztuczka: "przyplyw", faza: "regeneracja", coIleZamach: 2, nazwa: "Ciemna strona", zycie: 194, atak: [14, 20], doswiadczenie: 180, rozmiar: 1.5, lupy: { krysztal: [5, 6], skora: [3, 4], serce: [4, 4] } },
  zgasle: { slabosc: ["lod", "swiatlo"], odpornosc: ["ogien", "obuch"], ciezki: true, boss: true, sztuczka: "rozblysk", faza: ["iskierka", "iskierka"], coIleZamach: 2, nazwa: "Zgasłe słońce", zycie: 198, atak: [14, 20], doswiadczenie: 190, rozmiar: 1.55, lupy: { ruda: [6, 7], serce: [4, 4] } },
  gwiazdojad: { slabosc: ["ostrze", "ogien"], odpornosc: ["lod", "mrok"], boss: true, sztuczka: "warkocz", faza: "szal", coIleZamach: 2, nazwa: "Gwiazdojad", zycie: 200, atak: [14, 20], doswiadczenie: 200, rozmiar: 1.6, lupy: { skora: [6, 7], krysztal: [4, 5], serce: [4, 4] } },
  opowiadacz: { slabosc: ["mrok", "ostrze"], odpornosc: ["swiatlo", "trucizna"], zDystansu: true, boss: true, sztuczka: "supernowa", faza: "szal", coIleZamach: 2, nazwa: "Ten, który opowiada", zycie: 206, atak: [15, 21], doswiadczenie: 230, rozmiar: 1.5, lupy: { krysztal: [7, 8], serce: [5, 5] } },
  prasmok: { slabosc: ["swiatlo", "trucizna"], odpornosc: ["mrok", "lod"], boss: true, sztuczka: "smoczyOgien", faza: ["piskle", "piskle"], coIleZamach: 2, nazwa: "Prastary smok", zycie: 192, atak: [13, 19], doswiadczenie: 120, rozmiar: 1.55, lupy: { skora: [4, 5], krysztal: [3, 4], serce: [3, 3] } },
};

// poziom: sugerowany poziom postaci. ranga: siła wrogów i jakość łupów.
// Każde ukończenie lochu podnosi jego stopień, a z nim rangę o 1.
// pokoje: jeden wróg, grupa w nawiasie [ ] (najwyżej 3) albo "skarb". Ostatni jest boss.
// tajny: ukryty boss, warunek jego pojawienia się (WARUNKI w mapa.js) i podpowiedź na mapie.
// wstep i final: opowieść przed pierwszym wejściem i po pierwszym ukończeniu.
// kraina: "polnoc" otwiera się po pokonaniu smoka, "zaswiaty" po Królu Ciszy, "gwiazdy" po Pierwszym Głosie, a "glebia" po Astrze (KLUCZ_KRAINY w zadania.js; lochy Głębi są w glebia.js). Bez wpisu loch leży na południu.
// trudnosc: tyle razy silniejsi są wrogowie, bez zmiany nagród.
// x, y: miejsce na mapie w procentach. podloga: kolor posadzki.
const LOCHY = {
  krypta: {
    nazwa: "Zapomniana krypta", opis: "Stare grobowce zajęte przez orki.",
    wstep: "W wiosce Rozdroże giną ludzie. Nocą z krypty wychodzą orki i szepczą jedno słowo: „smok”.",
    final: "Przy wodzu znajdujesz list utkany z pajęczyny: „Więcej jeńców do jaskini”. Ktoś tym wszystkim kieruje.",
    poziom: 1, ranga: 1, x: 12, y: 74, podloga: "#6b6478",
    pokoje: ["szczur", ["goblin", "szczur"], "skarb", ["szkielet", "goblin"], "ork"],
    tajny: { boss: "krolKosci", warunek: "bezMikstur", plotka: "Król kości gardzi każdym, kto w krypcie ratuje się miksturą." },
  },
  jaskinia: {
    nazwa: "Pajęcza jaskinia", opis: "Lepkie sieci i setki oczu w mroku.",
    wstep: "Porwani mieszkańcy wiszą w kokonach, wciąż żywi. Królowa strzeże ich dla kogoś potężniejszego.",
    final: "Uwolnieni mówią o zatopionej świątyni. Jej kapłani wiedzieli, jak zranić smoka.",
    poziom: 5, ranga: 2, trudnosc: 1.1, x: 31, y: 30, podloga: "#5d6350",
    pokoje: [["nietoperz", "nietoperz"], ["pajak", "nietoperz"], "skarb", ["jadowity", "pajak", "pajak"], "krolowa"],
    tajny: { boss: "tkaczka", warunek: "zablokowanyZamach", plotka: "Tkaczka mroku ceni tych, którzy przyjmą potężny cios królowej na tarczę." },
  },
  swiatynia: {
    nazwa: "Zatopiona świątynia", opis: "Jej strażnik wciąż czuwa pod wodą.",
    wstep: "Spod wody wciąż słychać modły. Strażnik pilnuje ostatniej tajemnicy kapłanów.",
    final: "Na ołtarzu czytasz: „Łuskę przebije tylko stal z Ognistej kuźni”.",
    poziom: 10, ranga: 4, trudnosc: 1.35, x: 50, y: 74, podloga: "#48707d",
    pokoje: [["topielec", "topielec"], ["duch", "topielec", "topielec"], "skarb", ["utopiony", "duch"], "straznik"],
    tajny: { boss: "kaplan", warunek: "nietknietaSkrzynia", plotka: "Kapłan otchłani śpi, dopóki ktoś nie wzgardzi jego złotem." },
  },
  kuznia: {
    nazwa: "Ognista kuźnia", opis: "Żar, dym i uderzenia młotów.",
    wstep: "Ogień znów płonie, ale młoty kują teraz zbroje dla armii smoka.",
    final: "Zabierasz ostatnią sztabę żarowej stali. Droga do twierdzy stoi otworem.",
    poziom: 15, ranga: 6, trudnosc: 2, x: 69, y: 30, podloga: "#7a4f42",
    pokoje: [["zarowy", "zarowy", "zarowy"], ["golem", "zarowy"], "skarb", ["kowal", "kowal"], "wladca"],
    tajny: { boss: "praKowal", warunek: "pelnyStroj", plotka: "Pradawny kowal staje tylko przeciw komuś uzbrojonemu od stóp do głów." },
  },
  twierdza: {
    nazwa: "Smocza twierdza", opis: "Na szczycie śpi czerwony smok.",
    wstep: "Na szczycie śpi ten, którego imię szeptały orki. Rozdroże liczy na ciebie.",
    final: "Smok pada, a w Rozdrożu biją dzwony. Konając, szepcze: „Głupcze. To ja nie pozwalałem mu się obudzić”. Droga na Północ jest wolna.",
    poziom: 20, ranga: 10, trudnosc: 2.3, x: 88, y: 74, podloga: "#5c4450",
    pokoje: [["piskle", "piskle", "piskle"], ["upadly", "upadly"], "skarb", ["czarnoksieznik", "upadly", "upadly"], "smok"],
    tajny: { boss: "prasmok", warunek: "zdrowyZwyciezca", plotka: "Prastary smok wyjdzie do tego, kto pokona czerwonego i prawie nie krwawi." },
  },
  lodowiec: {
    nazwa: "Płaczący lodowiec", opis: "Pod lodem ktoś śpiewa kołysankę.", kraina: "polnoc",
    wstep: "Za górami nie słychać nawet wiatru. Uciekinierzy mówią o Królu Ciszy, który zabiera ludziom głosy.",
    final: "W lodzie tkwią setki śpiących. Ich głosy ktoś zapisał w księgach. Ślad prowadzi przez las.",
    poziom: 25, ranga: 13, trudnosc: 4.2, x: 14, y: 72, podloga: "#8fb0c6",
    pokoje: [["wilkLodowy", "wilkLodowy"], ["skrzat", "wilkLodowy", "wilkLodowy"], "skarb", ["zamarzniety", "skrzat"], "zamiec"],
    tajny: { boss: "pierwszyMroz", warunek: "elita", plotka: "Pierwszy mróz staje tylko do walki z kimś, kto pokonał w lodowcu elitę." },
  },
  las: {
    nazwa: "Niemy las", opis: "Drzewa pamiętają każdego, kto tu wszedł.", kraina: "polnoc",
    wstep: "Liście spadają tu bez szelestu. Pradąb służy Królowi, bo ten obiecał mu spokój.",
    final: "W korzeniach leży klucz do biblioteki, a na nim napis: „Imię Króla brzmi głośniej niż miecz”.",
    poziom: 30, ranga: 16, trudnosc: 6.5, x: 33, y: 28, podloga: "#4f5a48",
    pokoje: [["ciern", "ciern"], ["upior", "ciern", "ciern"], "skarb", ["drzewiec", "upior"], "pradab"],
    tajny: { boss: "dzikaPani", warunek: "ciekawski", plotka: "Dzika pani pokazuje się temu, kto zajrzał w lesie do dwóch nieznanych korytarzy." },
  },
  biblioteka: {
    nazwa: "Biblioteka głosów", opis: "Każda księga to czyjś skradziony głos.", kraina: "polnoc",
    wstep: "Gdzieś między regałami zapisano imię Króla. Arcybibliotekarz zrobi wszystko, żeby nikt go nie przeczytał.",
    final: "Znasz już imię Króla. Kiedyś bronił ludzi przed smokiem i zapłacił za to własnym głosem.",
    poziom: 35, ranga: 19, trudnosc: 9.5, x: 66, y: 28, podloga: "#6d4f3a",
    pokoje: [["ksiazka", "ksiazka", "ksiazka"], ["szeptacz", "ksiazka"], "skarb", ["straznikWiedzy", "szeptacz"], "bibliotekarz"],
    tajny: { boss: "wymazany", warunek: "bezObrony", plotka: "Wymazany szanuje tylko tych, którzy w całej bibliotece ani razu nie użyli Obrony." },
  },
  tron: {
    nazwa: "Tron Ciszy", opis: "Nawet twoje kroki nie wydają tu dźwięku.", kraina: "polnoc",
    wstep: "Król czeka na końcu długiej sali. Od tego, kim się stajesz, zależy, co mu powiesz.",
    zakonczenie: true, // tekst zależy od reputacji: zakonczenie() w reputacja.js
    poziom: 40, ranga: 23, trudnosc: 11, x: 86, y: 72, podloga: "#3b3550",
    pokoje: [["echo", "echo", "echo"], ["bezimienny", "bezimienny"], "skarb", ["kat", "echo", "bezimienny"], "krolCiszy"],
    tajny: { boss: "cien", warunek: "wyrazisty", plotka: "Twój cień wyjdzie z lustra, gdy świat wyrobi sobie o tobie zdanie: dobre albo złe (reputacja co najmniej 30 lub −30)." },
  },
  wydmy: {
    nazwa: "Szklane wydmy", opis: "Piasek stopił się tu w szkło i pamięta każdy krok.", kraina: "zaswiaty",
    wstep: "Cisza Króla była zamkiem w drzwiach. Bez niej otworzyło się przejście do Zaświatów i coś zaczęło wołać umarłych po imieniu.",
    final: "Pod szkłem leżą całe miasta. Na każdym progu ktoś wydrapał te same słowa: „Pierwszy Głos nas woła”.",
    poziom: 50, ranga: 28, trudnosc: 10, x: 14, y: 72, podloga: "#c9a878",
    pokoje: [["skarabeusz", "skarabeusz", "skarabeusz"], ["dzin", "skarabeusz"], "skarb", ["szklany", "dzin"], "skorpionica"],
    tajny: { boss: "faraon", warunek: "samotnik", plotka: "Faraon bez imienia przyjmuje tylko gości, którzy przyszli sami, bez towarzyszy." },
  },
  ogrody: {
    nazwa: "Wiszące ogrody", opis: "Kwiaty rosną korzeniami do góry i szeptem proszą o wodę.", kraina: "zaswiaty",
    wstep: "Ogrodniczka sadzi dusze jak cebulki. Mówi, że w ten sposób nikt nie musi odchodzić.",
    final: "Uwolnione dusze odlatują, ale nie w górę. Ciągnie je w stronę tykania zegara.",
    poziom: 60, ranga: 33, trudnosc: 14, x: 33, y: 28, podloga: "#5d7a6a",
    pokoje: [["cma", "cma", "cma"], ["rusalka", "cma", "cma"], "skarb", ["zywoplot", "rusalka"], "ogrodniczka"],
    tajny: { boss: "krolCiem", warunek: "najedzony", plotka: "Król ciem zlatuje się do zapachu ciepłego posiłku z karczmy." },
  },
  zegar: {
    nazwa: "Zegar bez wskazówek", opis: "Każda sekunda trwa tu tyle, ile sama chce.", kraina: "zaswiaty",
    wstep: "Wielki Zegar odlicza do chwili, w której Pierwszy Głos wypowie ostatnie słowo. Trzeba go zatrzymać.",
    final: "Zegar staje. W ciszy, która zapada, słyszysz oddech. Dochodzi z samego środka Pustki.",
    poziom: 70, ranga: 38, trudnosc: 19, x: 66, y: 28, podloga: "#7a6242",
    pokoje: [["sprezynowiec", "sprezynowiec"], ["zegarmistrz", "sprezynowiec", "sprezynowiec"], "skarb", ["mosiezny", "zegarmistrz"], "wielkiZegar"],
    tajny: { boss: "jutro", warunek: "bezElit", plotka: "To, co będzie jutro, przychodzi do tych, którzy nie szukali po drodze kłopotów z elitami." },
  },
  pustka: {
    nazwa: "Serce Pustki", opis: "Tu nie ma podłogi, ale jakoś po niej idziesz.", kraina: "zaswiaty",
    wstep: "Pierwszy Głos wypowiedział kiedyś słowo „niech będzie”. Teraz chce powiedzieć „dosyć”.",
    final: "Głos milknie w pół słowa. Umarli mogą spać, a żywi mają jeszcze trochę czasu. W Koszmarze wszystko, co pokonane, śni dalej.",
    poziom: 85, ranga: 45, trudnosc: 34, x: 86, y: 72, podloga: "#2f2747",
    pokoje: [["oczko", "oczko", "oczko"], ["zapomniany", "oczko", "oczko"], "skarb", ["pozeracz", "zapomniany"], "pierwszyGlos"],
    tajny: { boss: "nic", warunek: "sniacy", plotka: "Nic pokaże się temu, kto pokonał co najmniej Koszmar 5." },
  },
  ksiezyc: {
    nazwa: "Rozbity księżyc", opis: "Skaczesz wyżej, ale spadasz tak samo boleśnie.", kraina: "gwiazdy",
    wstep: "Gdy Głos zamilkł, usłyszały to gwiazdy. Jedna po drugiej zaczynają gasnąć, a księżyc pękł na pół.",
    final: "Pani Pływów płakała, bo nikt nie wołał jej po imieniu. „Królowa zbiera światło” mówi. „Szukaj jej za hutą”.",
    poziom: 100, ranga: 52, trudnosc: 50, x: 14, y: 72, podloga: "#a9a8bd",
    pokoje: [["kraterek", "kraterek", "kraterek"], ["lunatyk", "kraterek"], "skarb", ["ksiezycowyGolem", "lunatyk"], "paniPlywow"],
    tajny: { boss: "drugaStrona", warunek: "dlugaDroga", plotka: "Ciemna strona pokazuje się tylko na długiej drodze: w wariancie trudnym albo ekstremalnym." },
  },
  huta: {
    nazwa: "Huta słońc", opis: "Tu wytapia się poranki. Dziś piece stoją otworem.", kraina: "gwiazdy",
    wstep: "Kowal Słońca przetapia gwiazdy na koronę. Każde uderzenie młota to jedna noc bez świtu.",
    final: "Kowal opuszcza młot. „Korona jest już gotowa. Brakuje w niej tylko jednej gwiazdy. Twojej”.",
    poziom: 120, ranga: 60, trudnosc: 80, x: 33, y: 28, podloga: "#8a5a3a",
    pokoje: [["iskierka", "iskierka", "iskierka"], ["hutnik", "iskierka", "iskierka"], "skarb", ["protuberancja", "hutnik"], "slonecznyMlot"],
    tajny: { boss: "zgasle", warunek: "bezMikstur", plotka: "Zgasłe słońce gardzi tymi, którzy w hucie sięgają po miksturę." },
  },
  komety: {
    nazwa: "Cmentarz komet", opis: "Każda kometa kiedyś gdzieś dolatuje. To jest to miejsce.", kraina: "gwiazdy",
    wstep: "Ogon Świata owinął się wokół ostatniej drogi do Korony. Śpi od początku czasu i nie lubi pobudek.",
    final: "Smok rozwija ogon i odsłania schody z lodu. Na samej górze ktoś zapala i gasi światło, jakby się wahał.",
    poziom: 140, ranga: 68, trudnosc: 78, x: 66, y: 28, podloga: "#4a6a86",
    pokoje: [["odlamek", "odlamek", "odlamek"], ["zalobnik", "odlamek", "odlamek"], "skarb", ["kometnik", "zalobnik"], "ogonSwiata"],
    tajny: { boss: "gwiazdojad", warunek: "samotnik", plotka: "Gwiazdojad poluje na samotników. Zostaw towarzyszy w mieście." },
  },
  korona: {
    nazwa: "Korona Gwiazd", opis: "Najwyższy dwór na świecie. Wyżej jest już tylko cisza.", kraina: "gwiazdy",
    wstep: "Astra zbiera całe światło, żeby już nigdy nie bać się ciemności. Zostało jej do zabrania ostatnie: twoje.",
    final: "Astra oddaje gwiazdy, jedną po drugiej. Ostatnią kładzie ci na dłoni. „Świeć” mówi. „Ktoś na pewno patrzy w górę”.",
    poziom: 165, ranga: 78, trudnosc: 150, x: 86, y: 72, podloga: "#3d3a72",
    pokoje: [["gwiezdnik", "gwiezdnik", "gwiezdnik"], ["astronom", "gwiezdnik", "gwiezdnik"], "skarb", ["gwardzista", "astronom"], "krolowaGwiazd"],
    tajny: { boss: "opowiadacz", warunek: "ekstremalny", plotka: "Ten, który opowiada, czeka na końcu ekstremalnej drogi przez Koronę." },
  },
};
