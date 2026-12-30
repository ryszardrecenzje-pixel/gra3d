// Klasy postaci i ogólne liczby gry.

// zasieg: z ilu metrów postać atakuje. tempo: ile sekund trwa jeden zwykły atak. pocisk: kolor pocisku klas strzelających.
// moc: jak rośnie siła klasy z poziomem. cios: podstawowy cios specjalny (pola opisane w umiejetnosci.js).
// premium: klasa zamknięta, dopóki gracz nie zdobędzie osiągnięcia o tej nazwie (OSIAGNIECIA w konto.js).
const KLASY = {
  wojownik: {
    nazwa: "Wojownik", opis: "Dużo życia, a Mocny cios rani też pozostałych wrogów.",
    statystyki: { sila: 5, zrecznosc: 3, celnosc: 4, obrona: 5, wytrzymalosc: 7, kondycja: 5, charyzma: 3, inteligencja: 1 },
    obrazeniaZ: { sila: 1 }, moc: { start: 0.96, naPoziom: 0, przelom: 10, poPrzelomie: 0.014, poKresie: 0.01 }, cechy: {},
    cios: { nazwa: "Mocny cios", ikona: "💥", mnoznik: 2, uderzenia: 1, rozprysk: 0.5, odepchniecie: 0, odnowienie: 3, energia: 16 },
  },
  zabojca: {
    nazwa: "Zabójca", opis: "Mało życia, ale najszybsze ostrza i częste krytyki.",
    statystyki: { sila: 5, zrecznosc: 9, celnosc: 6, obrona: 2, wytrzymalosc: 4, kondycja: 5, charyzma: 3, inteligencja: 1 },
    obrazeniaZ: { sila: 0.7, zrecznosc: 0.3 }, moc: { start: 1, naPoziom: 0, przelom: 5, poPrzelomie: 0.014, poKresie: 0.012 },
    cechy: { krytyk: 0.12, unik: 0.05, zycieProc: 0.18, pancerz: 0.06 },
    cios: { nazwa: "Podwójne cięcie", ikona: "🗡️", mnoznik: 1, uderzenia: 2, rozprysk: 0.5, odepchniecie: 0, odnowienie: 3, energia: 16 },
  },
  mag: {
    nazwa: "Mag", opis: "Trudny początek: słabe czary i mało życia. Po 15. poziomie moc rośnie najszybciej ze wszystkich.",
    statystyki: { sila: 1, zrecznosc: 3, celnosc: 5, obrona: 1, wytrzymalosc: 4, kondycja: 5, charyzma: 3, inteligencja: 5 },
    obrazeniaZ: { inteligencja: 1 }, moc: { start: 0.72, naPoziom: 0, przelom: 14, poPrzelomie: 0.032 }, cechy: {},
    cios: { nazwa: "Lodowa fala", ikona: "❄️", mnoznik: 1.2, uderzenia: 1, rozprysk: 1, odepchniecie: 1, odnowienie: 5, energia: 18 },
  },
  nekromanta: {
    nazwa: "Nekromanta", opis: "Premium. Przywołuje szkielet, który walczy i przyjmuje na siebie ciosy wrogów.",
    statystyki: { sila: 1, zrecznosc: 3, celnosc: 5, obrona: 2, wytrzymalosc: 5, kondycja: 5, charyzma: 4, inteligencja: 5 },
    obrazeniaZ: { inteligencja: 1 }, moc: { start: 0.72, naPoziom: 0, przelom: 14, poPrzelomie: 0.042, poKresie: 0.028 }, cechy: {},
    cios: { nazwa: "Przywołanie", ikona: "☠️", mnoznik: 0.8, uderzenia: 1, rozprysk: 0, odepchniecie: 0, przywolanie: true, odnowienie: 5, energia: 18 },
  },
  lowca: {
    nazwa: "Łowca", opis: "Strzela z łuku z największej odległości. Duża szybkość, ale mało życia.",
    statystyki: { sila: 3, zrecznosc: 7, celnosc: 8, obrona: 2, wytrzymalosc: 4, kondycja: 5, charyzma: 3, inteligencja: 1 },
    obrazeniaZ: { zrecznosc: 0.6, celnosc: 0.4 }, moc: { start: 0.9, naPoziom: 0, przelom: 8, poPrzelomie: 0.012, poKresie: 0.007 }, cechy: { krytyk: 0.05 },
    cios: { nazwa: "Przeszywająca strzała", ikona: "🏹", efekt: "strzala", forma: "linia", mnoznik: 2, uderzenia: 1, rozprysk: 1, odnowienie: 3, energia: 16 },
  },
  paladyn: {
    nazwa: "Paladyn", opis: "Siła i magia w jednym: miecz, tarcza i święte światło, które leczy.",
    statystyki: { sila: 5, zrecznosc: 2, celnosc: 4, obrona: 5, wytrzymalosc: 6, kondycja: 4, charyzma: 3, inteligencja: 5 },
    obrazeniaZ: { sila: 0.5, inteligencja: 0.5 }, moc: { start: 0.96, naPoziom: 0, przelom: 10, poPrzelomie: 0.015, poKresie: 0.026 }, cechy: { pancerz: 0.03 },
    cios: { nazwa: "Osąd", ikona: "⚜️", efekt: "swiatlo", forma: "luk", mnoznik: 1.8, uderzenia: 1, rozprysk: 0.6, leczenie: 0.06, odnowienie: 4, energia: 16 },
  },
  // Płaci życiem zamiast energii i odzyskuje je z zadanych ran: wampir.js.
  wampir: {
    nazwa: "Wampir", opis: "Zamiast energii płaci własną krwią, a życie odzyskuje z zadanych ran. Im bardziej głodny, tym mocniej bije. Nocą silniejszy.",
    statystyki: { sila: 1, zrecznosc: 4, celnosc: 4, obrona: 3, wytrzymalosc: 7, kondycja: 4, charyzma: 3, inteligencja: 4 },
    obrazeniaZ: { inteligencja: 0.7, wytrzymalosc: 0.3 }, moc: { start: 0.8, naPoziom: 0, przelom: 12, poPrzelomie: 0.023, poKresie: 0.0056 }, cechy: { wampiryzm: 0.1 },
    cios: { nazwa: "Przelanie krwi", ikona: "🩸", efekt: "krew", forma: "pocisk", mnoznik: 1.8, uderzenia: 1, rozprysk: 0.4, wyssanie: 2, odnowienie: 3, energia: 15 },
  },
  mnich: {
    nazwa: "Mnich", opis: "Premium. Walczy pięściami szybciej niż ktokolwiek i doskakuje do wrogów.", premium: "mistrzDrogi",
    statystyki: { sila: 5, zrecznosc: 7, celnosc: 5, obrona: 3, wytrzymalosc: 5, kondycja: 6, charyzma: 3, inteligencja: 1 },
    obrazeniaZ: { sila: 0.5, zrecznosc: 0.5 }, moc: { start: 1, naPoziom: 0, przelom: 8, poPrzelomie: 0.02, poKresie: 0.021 }, cechy: { unik: 0.05 },
    cios: { nazwa: "Kopnięcie z wyskoku", ikona: "🦶", efekt: "uderzenie", forma: "skok", mnoznik: 2, uderzenia: 1, rozprysk: 0.6, odnowienie: 3, energia: 14 },
  },
  szaman: {
    nazwa: "Szaman burzy", opis: "Premium. Błyskawice przeskakują z wroga na wroga.", premium: "lamaczOdlamkow",
    statystyki: { sila: 1, zrecznosc: 4, celnosc: 5, obrona: 2, wytrzymalosc: 5, kondycja: 5, charyzma: 3, inteligencja: 5 },
    obrazeniaZ: { inteligencja: 1 }, moc: { start: 0.8, naPoziom: 0, przelom: 12, poPrzelomie: 0.028, poKresie: 0.013 }, cechy: {},
    cios: { nazwa: "Łańcuch błyskawic", ikona: "⚡", efekt: "blyskawica", forma: "lancuch", mnoznik: 1.4, uderzenia: 1, rozprysk: 0.8, odnowienie: 4, energia: 18 },
  },
  smoczy: {
    nazwa: "Smoczy rycerz", opis: "Premium. Walczy glewią, zieje ogniem i nosi łuski smoka.", premium: "krolCiszy",
    statystyki: { sila: 7, zrecznosc: 3, celnosc: 4, obrona: 4, wytrzymalosc: 7, kondycja: 5, charyzma: 4, inteligencja: 1 },
    obrazeniaZ: { sila: 0.85, wytrzymalosc: 0.15 }, moc: { start: 1.12, naPoziom: 0, przelom: 10, poPrzelomie: 0.015, poKresie: 0.023 }, cechy: { zycieProc: 0.08 },
    cios: { nazwa: "Smoczy oddech", ikona: "🐲", efekt: "ogien", forma: "stozek", mnoznik: 1.8, uderzenia: 1, rozprysk: 1, trucizna: 0.3, odnowienie: 4, energia: 18 },
  },
  // Tylko do gry solo i celowo trudniejszy: kary, przebudzenie i rozmowy są w odmieniec.js.
  odmieniec: {
    nazwa: "Odmieniec", opis: "Wybierasz na własną odpowiedzialność. Wszyscy tą postacią gardzą, więc na początku jest trudniej. Walczy zatrutymi pazurami, oswaja potwory i gra tylko solo.", ostrzezenie: true,
    statystyki: { sila: 6, zrecznosc: 6, celnosc: 4, obrona: 3, wytrzymalosc: 5, kondycja: 5, charyzma: 2, inteligencja: 1 },
    obrazeniaZ: { sila: 0.5, zrecznosc: 0.5 }, moc: { start: 0.92, naPoziom: 0, przelom: 8, poPrzelomie: 0.018, poKresie: 0.021 }, cechy: { zatrucie: 0.25 },
    cios: { nazwa: "Rozszarpanie", ikona: "🐾", efekt: "trucizna", forma: "luk", mnoznik: 0.9, uderzenia: 2, rozprysk: 0.5, trucizna: 0.25, odnowienie: 3, energia: 14 },
  },
};

// Jak klasy walczą w czasie rzeczywistym.
const STYL_WALKI = {
  wojownik: { ikona: "⚔️", zasieg: 3, tempo: 0.62 }, zabojca: { ikona: "🗡️", zasieg: 2.6, tempo: 0.42 },
  mag: { ikona: "🔮", zasieg: 11, tempo: 0.75, pocisk: "#ff8b3b" }, nekromanta: { ikona: "💀", zasieg: 10.5, tempo: 0.8, pocisk: "#5dff8f" },
  lowca: { ikona: "🏹", zasieg: 13.5, tempo: 0.62, pocisk: "#ffe9b0", strzala: true }, paladyn: { ikona: "⚜️", zasieg: 3, tempo: 0.68 },
  mnich: { ikona: "🥋", zasieg: 2.6, tempo: 0.36 }, wampir: { ikona: "🧛", zasieg: 8, tempo: 0.66, pocisk: "#e0304a" }, szaman: { ikona: "⚡", zasieg: 10.5, tempo: 0.78, pocisk: "#8fd0ff" }, smoczy: { ikona: "🐲", zasieg: 3.6, tempo: 0.72 },
  odmieniec: { ikona: "🧟", zasieg: 2.7, tempo: 0.46 },
};
for (const id in KLASY) Object.assign(KLASY[id], STYL_WALKI[id]);
KLASY.nekromanta.premium = "pogromcaSmoka";
const TURA = 1.5; // dawna tura trwa tyle sekund: tak przeliczamy czas z umiejętności

// Podział punktów statystyk każdej klasy (w procentach). Korzysta z niego „Rozdaj automatycznie”, a statystyki z listy zalecane mają taki podpis w oknie postaci.
const ROZDANIE = {
  wojownik: { zalecane: ["sila", "wytrzymalosc", "obrona"], udzial: { sila: 39, wytrzymalosc: 22, obrona: 16, kondycja: 13, celnosc: 10 } },
  zabojca: { zalecane: ["sila", "zrecznosc", "celnosc"], udzial: { sila: 30, zrecznosc: 22, celnosc: 16, kondycja: 13, wytrzymalosc: 19 } },
  mag: { zalecane: ["inteligencja", "kondycja", "wytrzymalosc"], udzial: { inteligencja: 48, kondycja: 20, wytrzymalosc: 16, celnosc: 11, obrona: 5 } },
  nekromanta: { zalecane: ["inteligencja", "kondycja", "wytrzymalosc"], udzial: { inteligencja: 48, kondycja: 20, wytrzymalosc: 16, celnosc: 11, obrona: 5 } },
  lowca: { zalecane: ["zrecznosc", "celnosc", "kondycja"], udzial: { zrecznosc: 34, celnosc: 26, kondycja: 18, wytrzymalosc: 16, obrona: 6 } },
  paladyn: { zalecane: ["sila", "inteligencja", "obrona", "wytrzymalosc"], udzial: { sila: 24, inteligencja: 24, obrona: 15, wytrzymalosc: 17, kondycja: 12, celnosc: 8 } },
  mnich: { zalecane: ["sila", "zrecznosc", "kondycja"], udzial: { sila: 28, zrecznosc: 28, kondycja: 17, wytrzymalosc: 16, celnosc: 11 } },
  wampir: { zalecane: ["inteligencja", "wytrzymalosc", "kondycja"], udzial: { inteligencja: 40, wytrzymalosc: 28, kondycja: 12, celnosc: 12, obrona: 8 } },
  szaman: { zalecane: ["inteligencja", "kondycja", "celnosc"], udzial: { inteligencja: 40, kondycja: 22, celnosc: 14, wytrzymalosc: 16, obrona: 8 } },
  smoczy: { zalecane: ["sila", "wytrzymalosc", "obrona"], udzial: { sila: 35, wytrzymalosc: 26, obrona: 15, kondycja: 14, celnosc: 10 } },
  odmieniec: { zalecane: ["sila", "zrecznosc", "wytrzymalosc"], udzial: { sila: 28, zrecznosc: 27, wytrzymalosc: 19, kondycja: 14, celnosc: 12 } },
};

const OPISY_STATYSTYK = {
  sila: { nazwa: "Siła", opis: "obrażenia wręcz" },
  zrecznosc: { nazwa: "Zręczność", opis: "uniki" },
  celnosc: { nazwa: "Celność", opis: "trafienia i krytyki" },
  obrona: { nazwa: "Obrona", opis: "mniej otrzymanych obrażeń" },
  wytrzymalosc: { nazwa: "Wytrzymałość", opis: "więcej życia" },
  kondycja: { nazwa: "Kondycja", opis: "więcej energii na ciosy" },
  charyzma: { nazwa: "Charyzma", opis: "zastraszanie, znaleziska, ceny" },
  inteligencja: { nazwa: "Magia", opis: "siła czarów" },
};

const ZASADY = {
  kresMocy: 45,                // od tego poziomu moc klasy już nie rośnie, żeby mag nie uciekł innym w Nowej grze plus
  szczytMocy: 120,             // tylko klasy z polem poKresie (walczące wręcz) rosną jeszcze do tego poziomu
  zycieBazowe: 30,
  zycieZaWytrzymalosc: 4,
  rozrzutObrazen: 3,           // do głównej statystyki dodajemy losowo od 0 do tylu
  bazowaCelnosc: 0.8,          // szansa trafienia bez punktów celności
  krytykZaCelnosc: 0.012,      // 5 celności = około 6% szansy na krytyk
  przeliczniki: {              // przy tylu punktach (polowa) wynik to połowa maksimum
    celnosc: { maks: 0.2, polowa: 10 },
    zrecznosc: { maks: 0.45, polowa: 50 },
    obrona: { maks: 0.6, polowa: 50 },
    charyzma: { maks: 0.25, polowa: 50 },
  },
  energiaBazowa: 50,
  energiaZaKondycje: 4,
  przyrostEnergii: 5,          // tyle energii wraca co turę, do tego część kondycji
  przyrostZaKondycje: 0.25,
  energiaAtaku: 8,             // koszt zwykłego ataku
  energiaObrony: 22,           // tyle dodatkowo oddaje Obrona, a mikstura tak samo
  turyTrucizny: 3,
  progEgzekucji: 0.35,
  turyOdpornosci: 3,           // tyle tur po ogłuszeniu wroga nie da się ogłuszyć znowu
  mnoznikKrytyka: 2,
  miksturyNaWyprawe: 2,
  leczenieMikstury: 25,
  leczenieMiksturyProcent: 0.35, // mikstura leczy tyle życia, jeśli to więcej niż wyżej
  redukcjaObrony: 0.7,         // Obrona zmniejsza obrażenia w tej turze o 70%
  coIleZamach: 3,              // boss co trzecią turę szykuje potężny cios
  mnoznikZamachu: 3,           // tyle razy mocniejszy jest potężny cios
  slugaAtak: 0.3,              // szkielet nekromanty zadaje taką część jego ataku
  slugaZycie: 0.35,            // i ma taką część jego życia
  slugaOslona: 0.65,           // szansa, że wróg zaatakuje szkielet, a nie nekromantę
  premiaSlabosci: 1.3,         // tyle razy mocniej rani żywioł, na który wróg jest słaby
  karaOdpornosci: 0.75,
  silaSzalu: 1.25,             // tyle razy mocniej bije boss w szale (faza w lochy.js)
  regeneracjaBossa: 0.2,
  wrogWGrupie: [               // siła jednego wroga, gdy jest ich 1, 2 lub 3
    { zycie: 1, atak: 1 },
    { zycie: 0.75, atak: 0.75 },
    { zycie: 0.6, atak: 0.6 },
  ],
  doswiadczenieNaPoziom: 20,   // próg = ta liczba razy obecny poziom
  punktyZaPoziom: 3,
  punktyDrzewka: 2,            // punkty umiejętności za poziom
  wagaTrwalosci: 0.8,          // jak ważne przy automatycznym rozdawaniu są życie i obrona (obrażenia = 1)
  wagaEnergii: 0.3,
  doswiadczenieZaSkarb: 15,
  wzmocnienieStopnia: 1.2,     // każdy stopień lochu i każda ranga to wrogowie silniejsi o 120% podstawy
  wzrostNauki: 0.9,            // a doświadczenie i złoto większe o 90% podstawy
  miejscaWPlecaku: 24,
  silaDodatku: 0.8,            // wielkość losowej premii (na randze 1 zawsze co najmniej 1)
  zlotoNaStart: 20,
  szansaElity: 0.4,            // jak często druga droga prowadzi do elity, a nie do wydarzenia
  elita: { zycie: 2.4, atak: 1.5 },
  szansaZnaleziska: 0.18,      // szansa, że zwykły wróg zostawi przedmiot (boss zostawia zawsze)
  szczescieZaCharyzme: 0.03,   // każdy punkt charyzmy zwiększa szansę na lepszą jakość
  przyrostPremii: 0.35,        // z każdą rangą premie rosną o 35% podstawowej
  wzrostKosztu: 0.3,           // z każdą rangą rzemiosło jest droższe o 30%, a wrogowie dają o tyle więcej materiałów
  szansaZiela: 0.45,           // szansa na ziele po zabójstwie
  szansaSurowca: 0.35,         // szansa na surowiec lochu, boss daje zawsze 2
};
