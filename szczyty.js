// Szczyty drzewka (od 40. poziomu postaci) i szlify ciosów. To zajęcie dla postaci, które mają już podstawy.
// Umiejętności z tym samym polem wybor wykluczają się nawzajem: bierzesz jedną z pary.

const SZCZYTY = {
  poziomy: [40, 40, 55, 70, 70], // od jakiego poziomu postaci dostępne są kolejne pozycje drogi
  maks: [3, 3, 5, 1, 1],
};

// Każda droga: dwie premie do wyboru, wspólna premia, a na końcu cios szczytowy albo kamień węgielny (duża premia z ceną).
// Zapisy pamiętają miejsce na liście (id powstaje niżej), więc nie zmieniaj kolejności.
// Zapis: [ikona, nazwa, premie za poziom] albo [ikona, nazwa, opis, cios].
const LISTA_SZCZYTOW = {
  wojownik: [[
    ["🪓", "Ciężka ręka", { obrazenia: 0.06 }], ["🫀", "Cios w serce", { krytyk: 0.03, mnoznikKrytyka: 0.12 }],
    ["🐂", "Zaprawiony w boju", { obrazenia: 0.03, zycieProc: 0.01 }],
    ["☄️", "Kataklizm", "Najcięższy cios wojownika, rani też pozostałych", { efekt: "uderzenie", mnoznik: 4.4, rozprysk: 0.5, odnowienie: 9, energia: 30 }],
    ["🩸", "Krwawa wściekłość", { obrazenia: 0.35, pancerz: -0.08 }],
  ], [
    ["🏰", "Mury twierdzy", { pancerz: 0.02, zycieProc: 0.02 }], ["🦔", "Najeżony", { kolce: 0.12, obrazenia: 0.03 }],
    ["🐢", "Stara skorupa", { zycieProc: 0.04 }],
    ["🛡️", "Bastion", "Nie zabiera tury. Przez 3 tury: pancerz +20%, oddajesz 60% ciosów", { efekt: "tarcza", mnoznik: 0, wzmocnienie: { premie: { pancerz: 0.2, kolce: 0.6 }, tury: 3 }, odnowienie: 9, energia: 24 }],
    ["⛰️", "Żywa góra", { zycieProc: 0.4, unik: -0.1 }],
  ], [
    ["📿", "Śluby", { zMagii: 0.15 }], ["🕊️", "Miłosierdzie", { leczenieProc: 0.02, wampiryzm: 0.01 }],
    ["🌅", "Światło poranka", { obrazenia: 0.02, zycieProc: 0.02 }],
    ["👼", "Zstąpienie", "Rani wszystkich światłem i leczy 30% życia", { efekt: "swiatlo", mnoznik: 2.8, rozprysk: 1, leczenie: 0.3, odnowienie: 9, energia: 32 }],
    ["⚜️", "Męczennik", { wampiryzm: 0.1, zMagii: 0.3, energia: -15 }],
  ], [
    ["🎺", "Fanfary", { zastraszenie: 0.02, energia: 6 }], ["🥊", "Brudna walka", { krytyk: 0.03, celnosc: 0.02 }],
    ["🎪", "Król widowiska", { obrazenia: 0.03, zdobycz: 0.02 }],
    ["🏟️", "Ostatni akt", "Sześć ciosów w jednego wroga", { efekt: "wir", mnoznik: 1, uderzenia: 6, odnowienie: 9, energia: 31 }],
    ["🎲", "Wszystko albo nic", { krytyk: 0.2, mnoznikKrytyka: 0.4, celnosc: -0.08 }],
  ]],
  zabojca: [[
    ["🗡️", "Długie ostrza", { obrazenia: 0.06 }], ["👁️", "Trzecie oko", { krytyk: 0.04, celnosc: 0.01 }],
    ["🧮", "Anatomia", { mnoznikKrytyka: 0.12, obrazenia: 0.01 }],
    ["⚰️", "Wyrok", "Potężny cios, podwójny, gdy wróg ma mało życia", { efekt: "egzekucja", mnoznik: 3.4, egzekucja: true, odnowienie: 9, energia: 29 }],
    ["🥷", "Bez litości", { mnoznikKrytyka: 1, zycieProc: -0.12 }],
  ], [
    ["🌫️", "Rozmyty", { unik: 0.03 }], ["🔃", "Szkoła riposty", { kontra: 0.15, obrazenia: 0.04 }],
    ["🌙", "Nocne życie", { obrazenia: 0.03, zycieProc: 0.01 }],
    ["👥", "Pięć cieni", "Pięć ciosów i unik wszystkiego w tej turze", { efekt: "dym", mnoznik: 0.9, uderzenia: 5, nietykalnosc: true, odnowienie: 9, energia: 32 }],
    ["🕳️", "Nieobecny", { unik: 0.15, obrazenia: 0.1, pancerz: -0.12 }],
  ], [
    ["🧫", "Hodowla", { mocTrucizny: 0.15 }], ["🌡️", "Gorączka", { oslabienie: 0.04, obrazenia: 0.03 }],
    ["🐍", "Żmijowa krew", { zatrucie: 0.03, zycieProc: 0.02 }],
    ["💀", "Czarna śmierć", "Rani wszystkich i zatruwa najmocniejszym jadem", { efekt: "trucizna", mnoznik: 1.7, rozprysk: 1, trucizna: 2, odnowienie: 9, energia: 32 }],
    ["☣️", "Chodząca zaraza", { mocTrucizny: 0.8, krytyk: -0.15 }],
  ], [
    ["🪙", "Szósty zmysł", { krytyk: 0.02, zdobycz: 0.05 }], ["🧛", "Pijawka", { wampiryzm: 0.015, obrazenia: 0.02 }],
    ["🎩", "Stary wyga", { obrazenia: 0.025, unik: 0.005 }],
    ["🎯", "Deszcz sztyletów", "Trzy fale noży ranią wszystkich", { efekt: "podwojne", mnoznik: 1.2, uderzenia: 3, rozprysk: 0.8, odnowienie: 9, energia: 31 }],
    ["♠️", "Hazardzista", { obrazenia: 0.4, celnosc: -0.12 }],
  ]],
  mag: [[
    ["🔥", "Biały płomień", { obrazenia: 0.06 }], ["🧨", "Zapalnik", { krytyk: 0.03, mnoznikKrytyka: 0.1 }],
    ["🌞", "Wewnętrzne słońce", { obrazenia: 0.025, energia: 3 }],
    ["💥", "Supernowa", "Ogromny wybuch rani wszystkich tak samo", { efekt: "wybuch", mnoznik: 3.4, rozprysk: 1, odnowienie: 9, energia: 36 }],
    ["🕯️", "Spalanie", { obrazenia: 0.35, zycieProc: -0.15 }],
  ], [
    ["🧊", "Wieczna zmarzlina", { pancerz: 0.02, zycieProc: 0.02 }], ["❄️", "Ostry mróz", { mnoznikCiosu: 0.2, obrazenia: 0.02 }],
    ["🐻‍❄️", "Gruba skóra", { zycieProc: 0.04 }],
    ["🌨️", "Zero absolutne", "Mrozi wszystkich: ogłusza, a cel przez 3 tury dostaje +40% obrażeń", { efekt: "lod", mnoznik: 2.4, rozprysk: 1, ogluszenie: 1, kruchosc: { ile: 0.4, tury: 3 }, odnowienie: 9, energia: 34 }],
    ["🗻", "Lodowe serce", { pancerz: 0.12, zycieProc: 0.15, krytyk: -0.1 }],
  ], [
    ["🌘", "Głębszy mrok", { obrazenia: 0.04, mocTrucizny: 0.08 }], ["🦇", "Pragnienie", { wampiryzm: 0.015, zycieProc: 0.02 }],
    ["📕", "Zakazane strony", { obrazenia: 0.02, zatrucie: 0.02 }],
    ["🌌", "Koniec światła", "Rani wszystkich, zatruwa i leczy 20% życia", { efekt: "mrok", mnoznik: 2.6, rozprysk: 1, trucizna: 0.6, leczenie: 0.2, odnowienie: 9, energia: 35 }],
    ["⛓️", "Cyrograf", { wampiryzm: 0.12, pancerz: -0.08 }],
  ], [
    ["🔷", "Runy na skórze", { pancerz: 0.02, kolce: 0.06 }], ["⚒️", "Runy na stali", { zSily: 0.12, obrazenia: 0.02 }],
    ["🔋", "Pojemnik mocy", { energia: 6, obrazenia: 0.02 }],
    ["🗿", "Runiczny tytan", "Nie zabiera tury. Przez 4 tury: obrażenia +45%, pancerz +15%", { efekt: "tarcza", mnoznik: 0, wzmocnienie: { premie: { obrazenia: 0.45, pancerz: 0.15 }, tury: 4 }, odnowienie: 10, energia: 30 }],
    ["🧲", "Przeciążenie", { energia: 60, obrazenia: 0.15, zycieProc: -0.1 }],
  ]],
  nekromanta: [[
    ["🦴", "Ostre żebra", { slugaAtak: 0.06 }], ["🪖", "Hełm olbrzyma", { slugaZycie: 0.08, slugaPancerz: 0.03 }],
    ["👑", "Władca kości", { slugaAtak: 0.03, slugaZycie: 0.03 }],
    ["🐉", "Kościany smok", "Rani wszystkich i odnawia szkielet", { efekt: "gwiazdy", mnoznik: 2.8, rozprysk: 1, przywolanie: true, odnowienie: 9, energia: 34 }],
    ["🎭", "Jedno ciało", { slugaAtak: 0.4, slugaZycie: 0.3, obrazenia: -0.1 }],
  ], [
    ["🕯️", "Czuwanie", { zycieProc: 0.03, leczenieProc: 0.01 }], ["😱", "Lodowaty szept", { zastraszenie: 0.02, obrazenia: 0.03 }],
    ["🪽", "Zebrane dusze", { obrazenia: 0.02, zycieProc: 0.02 }],
    ["🌊", "Ostatnia fala", "Rani wszystkich i leczy 30% życia", { efekt: "dusze", mnoznik: 2.5, rozprysk: 1, leczenie: 0.3, odnowienie: 9, energia: 33 }],
    ["🏺", "Pusty w środku", { wampiryzm: 0.1, zycieProc: -0.1, obrazenia: 0.1 }],
  ], [
    ["🧫", "Czarna pleśń", { mocTrucizny: 0.15 }], ["🥀", "Uwiąd", { oslabienie: 0.04, zycieProc: 0.02 }],
    ["🪰", "Rój much", { zatrucie: 0.025, obrazenia: 0.015 }],
    ["☠️", "Ostatnia plaga", "Rani wszystkich i zatruwa najmocniejszym jadem", { efekt: "trucizna", mnoznik: 1.8, rozprysk: 1, trucizna: 2, odnowienie: 9, energia: 33 }],
    ["🍄", "Żywiciel", { mocTrucizny: 0.7, zatrucie: 0.05, pancerz: -0.08 }],
  ], [
    ["🩸", "Wrząca krew", { obrazenia: 0.06 }], ["💉", "Puls", { krytyk: 0.03, mnoznikKrytyka: 0.1 }],
    ["🍷", "Stary rocznik", { obrazenia: 0.025, zycieProc: 0.01 }],
    ["🌹", "Szkarłatny finał", "Ogromny cios za 12% twojego życia", { efekt: "egzekucja", mnoznik: 5, ofiara: 0.12, odnowienie: 9, energia: 28 }],
    ["🫗", "Do ostatniej kropli", { obrazenia: 0.4, zycieProc: -0.2 }],
  ]],
};

for (const [idKlasy, drogi] of Object.entries(LISTA_SZCZYTOW)) drogi.forEach((lista, droga) => {
  UMIEJETNOSCI[idKlasy][droga].lista.push(...lista.map(([ikona, nazwa, trzecie, cios], i) => ({
    id: `szczyt-${droga}-${i}`, ikona, nazwa, maks: SZCZYTY.maks[i], wymaga: 1, poziom: SZCZYTY.poziomy[i],
    ...(i === 2 ? {} : { wybor: i < 2 ? "premia" : "szczyt" }),
    ...(cios ? { opis: trzecie, cios: { uderzenia: 1, ...cios } } : { premie: trzecie }),
  })));
});

// ---------- Kolejność w drodze ----------

const mamUmiejetnosc = (u) => postac.umiejetnosci[u.id] || 0;
// Umiejętność z tej samej pary, która zamyka dostęp do u.
const rywalka = (lista, u) => u.wybor && lista.find((x) => x !== u && x.wybor === u.wybor && mamUmiejetnosc(x));
// Droga dzieli się na działy, a każdy rozwija się osobno. Drogi wspólne mają własne działy (pole dzial).
const DZIALY = { ciosy: "⚔️ Ciosy", moc: "💪 Moc", szczyty: "🏔️ Szczyty" };
const dzialUmiejetnosci = (u) => u.dzial || DZIALY[u.poziom ? "szczyty" : u.cios ? "ciosy" : "moc"];

// Pozycja przed umiejętnością w jej dziale: jedna umiejętność albo para do wyboru.
function poprzednie(cala, numer) {
  const u = cala[numer], lista = cala.filter((x) => dzialUmiejetnosci(x) === dzialUmiejetnosci(u)), { wybor } = u;
  let i = lista.indexOf(u) - 1;
  while (wybor && i >= 0 && lista[i].wybor === wybor) i--;
  if (i < 0) return [];
  return lista[i].wybor ? lista.filter((x) => x.wybor === lista[i].wybor) : [lista[i]];
}

// Tyle punktów trzeba już mieć w całej drodze. Dotyczy ciosów i szczytów, bo nie stoją za działem Moc.
const PROGI_CIOSOW = [3, 6, 9, 12], PROG_SZCZYTOW = 8;
function progPunktow(lista, u) {
  if (u.dzial) return 0;
  if (u.poziom) return PROG_SZCZYTOW;
  return u.cios ? PROGI_CIOSOW[lista.filter((x) => x.cios && !x.poziom).indexOf(u)] : 0;
}

// Drogi wspólne dla wszystkich klas. Nie liczą się do specjalizacji i mistrzostwa.
// Zapis: [id, ikona, nazwa, premie za poziom, ile poziomów].
const DROGI_WSPOLNE = [
  { galaz: "🫀 Przetrwanie", opis: "Dłuższe życie w długich lochach", dzialy: {
    "🐻 Ciało": [["kondycha", "🥖", "Dobra kondycja", { zycieProc: 0.02 }, 5], ["blizny", "🩹", "Stare blizny", { pancerz: 0.006 }, 5], ["kosciec", "🦴", "Twardy kościec", { zycieProc: 0.03 }, 5]],
    "🦊 Czujność": [["szostyZmysl", "👂", "Szósty zmysł", { unik: 0.008 }, 5], ["skupienieWalki", "🎯", "Zimna krew", { celnosc: 0.01 }, 5], ["odwetPrzetrwania", "🦔", "Oko za oko", { kolce: 0.03 }, 5]],
    "🌿 Uzdrawianie": [["opatrunek", "🧻", "Opatrunek w biegu", { leczenieProc: 0.008 }, 5], ["spokoj", "🧘", "Spokój ducha", { energia: 4 }, 5], ["krewZaKrew", "🩸", "Krew za krew", { wampiryzm: 0.006 }, 5]],
  } },
  { galaz: "🎒 Wędrówka", opis: "Bogatsze i spokojniejsze wyprawy", dzialy: {
    "🍀 Szczęście": [["nosDoLupow", "👃", "Nos do łupów", { zdobycz: 0.04 }, 5], ["szczesliwaReka", "🎲", "Szczęśliwa ręka", { krytyk: 0.006 }, 5], ["skarbiecWedrowca", "💰", "Skarby wędrowca", { zdobycz: 0.06 }, 5]],
    "🧰 Zwiad": [["rozbrajanie", "🪤", "Rozbrajanie pułapek", { rozbrajanie: 0.1 }, 5], ["bystreOko", "🔦", "Bystre oko", { zwiad: 0.06 }, 5], ["cichyKrok", "👣", "Cichy krok", { cichyKrok: 0.07 }, 5]],
    "🏃 Kondycja": [["dlugiMarsz", "🥾", "Długi marsz", { energia: 5 }, 5], ["drugiWiatr", "🌬️", "Drugi wiatr", { leczenieProc: 0.008 }, 5], ["zapasSil", "🔋", "Zapas sił", { energia: 8 }, 5]],
    "🗣️ Postawa": [["grozneSpojrzenie", "👁️", "Groźne spojrzenie", { zastraszenie: 0.006 }, 5], ["pewnosc", "🎖️", "Pewność siebie", { obrazenia: 0.01 }, 5], ["legenda", "📯", "Żywa legenda", { zastraszenie: 0.008, zdobycz: 0.02 }, 5]],
  } },
  { galaz: "🥊 Sztuka walki", opis: "Podstawy, które przydają się każdemu", dzialy: {
    "⚔️ Natarcie": [["silnaReka", "✊", "Silna ręka", { obrazenia: 0.015 }, 5], ["rozped", "🐎", "Rozpęd", { mnoznikCiosu: 0.05 }, 5], ["przelamanie", "🔨", "Przełamanie", { obrazenia: 0.02 }, 5]],
    "🎯 Precyzja": [["cierpliwosc", "⏳", "Cierpliwość", { krytyk: 0.008 }, 5], ["czulyPunkt", "📍", "Czuły punkt", { mnoznikKrytyka: 0.04 }, 5], ["mistrzPrecyzji", "🏹", "Mistrz precyzji", { krytyk: 0.01, mnoznikKrytyka: 0.02 }, 5]],
    "🛡️ Garda": [["postawaObronna", "🚧", "Postawa obronna", { pancerz: 0.006 }, 5], ["odbijanie", "↩️", "Odbijanie ciosów", { kontra: 0.02 }, 5], ["niezlomny", "🗿", "Niezłomny", { pancerz: 0.006, zycieProc: 0.01 }, 5]],
  } },
].map(({ galaz, opis, dzialy }) => ({ galaz, opis, lista: Object.entries(dzialy).flatMap(([dzial, lista]) =>
  lista.map(([id, ikona, nazwa, premie, maks]) => ({ id: "wspolna-" + id, ikona, nazwa, premie, maks, wymaga: 3, dzial }))) }));
