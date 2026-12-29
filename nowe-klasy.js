// Drzewka i sprzęt klas, których nie było w grze 2D: łowca, paladyn oraz premium: mnich, szaman burzy i smoczy rycerz.
// Zapis umiejętności: [ikona, nazwa, premie za poziom, ile poziomów] albo [ikona, nazwa, cios]. Cios ma zawsze pole efekt.
// forma ciosu: luk (przed sobą), wokol, linia, stozek, pocisk, obszar (na cel z góry), skok (doskok), lancuch, siebie.
// Zapisy pamiętają miejsce na liście, więc nowe pozycje dopisuj na końcu.

const NOWE_DRZEWKA = {
  lowca: [
    ["Strzelec", "Celność i pojedynczy cel", [
      ["🎯", "Pewna ręka", { obrazenia: 0.08 }, 3], ["👁️", "Oko sokoła", { krytyk: 0.05 }, 3],
      ["🏹", "Strzała z przyłożenia", { efekt: "strzala", forma: "linia", mnoznik: 2.6, rozprysk: 0.7, odnowienie: 4, energia: 18 }], ["🪶", "Lekkie lotki", { celnosc: 0.04, obrazenia: 0.04 }, 3],
      ["💥", "Czuły punkt", { mnoznikKrytyka: 0.25 }, 3], ["🎖️", "Strzał w serce", { efekt: "egzekucja", forma: "pocisk", mnoznik: 3, egzekucja: true, odnowienie: 6, energia: 24 }],
      ["🧘", "Wstrzymany oddech", { krytyk: 0.03, energia: 8 }, 3], ["🌠", "Strzała przeznaczenia", { efekt: "strzala", forma: "linia", mnoznik: 4, rozprysk: 1, odnowienie: 8, energia: 30 }],
    ], [
      ["🏹", "Napięta cięciwa", { obrazenia: 0.06 }], ["🦅", "Lot orła", { krytyk: 0.04, celnosc: 0.01 }], ["🎯", "Tysiąc tarcz", { obrazenia: 0.03, krytyk: 0.004 }],
      ["☄️", "Gwiezdna strzała", { efekt: "swiatlo", forma: "linia", mnoznik: 5.5, rozprysk: 1, odnowienie: 9, energia: 34 }], ["🦉", "Samotny snajper", { mnoznikKrytyka: 0.9, zycieProc: -0.12 }]]],
    ["Ulewa", "Wiele strzał naraz", [
      ["🍃", "Szybkie palce", { obrazenia: 0.06 }, 3], ["🌧️", "Grad strzał", { efekt: "strzala", forma: "obszar", mnoznik: 1.5, rozprysk: 1, uderzenia: 2, odnowienie: 5, energia: 22 }],
      ["🎒", "Pełny kołczan", { energia: 15 }, 3], ["🪭", "Wachlarz strzał", { efekt: "strzala", forma: "stozek", mnoznik: 1.7, rozprysk: 1, odnowienie: 4, energia: 20 }],
      ["⚙️", "Wprawa", { mnoznikCiosu: 0.2, obrazenia: 0.02 }, 3], ["🔥", "Płonące strzały", { efekt: "ogien", forma: "obszar", mnoznik: 1.8, rozprysk: 1, trucizna: 0.8, odnowienie: 6, energia: 26 }],
      ["🏃", "W biegu", { unik: 0.02, energia: 6 }, 3], ["🌩️", "Niebo ciemne od strzał", { efekt: "strzala", forma: "obszar", mnoznik: 1.3, uderzenia: 4, rozprysk: 1, odnowienie: 9, energia: 34 }],
    ], [
      ["🌬️", "Wiatr w plecy", { energia: 6, obrazenia: 0.03 }], ["🧵", "Mocna cięciwa", { mnoznikCiosu: 0.2, obrazenia: 0.02 }], ["🌧️", "Ulewa", { obrazenia: 0.03, zycieProc: 0.01 }],
      ["🌋", "Deszcz ognia", { efekt: "ogien", forma: "obszar", mnoznik: 1.6, uderzenia: 4, rozprysk: 1, odnowienie: 10, energia: 36 }], ["🎪", "Bez wytchnienia", { energia: 60, obrazenia: 0.12, pancerz: -0.06 }]]],
    ["Tropiciel", "Pułapki i trucizny", [
      ["🐍", "Zatrute groty", { zatrucie: 0.08 }, 3], ["🪤", "Sidła", { efekt: "trucizna", forma: "obszar", mnoznik: 0.8, rozprysk: 1, ogluszenie: 1, trucizna: 0.4, odnowienie: 6, energia: 20 }],
      ["🥀", "Osłabiający jad", { oslabienie: 0.06 }, 3], ["🌿", "Zielarstwo", { leczenieProc: 0.02 }, 3],
      ["🧪", "Mocniejsza mikstura", { mocTrucizny: 0.2 }, 3], ["☁️", "Trująca mgła", { efekt: "trucizna", forma: "obszar", mnoznik: 1.2, rozprysk: 1, trucizna: 1.2, odnowienie: 7, energia: 25 }],
      ["🍀", "Nos tropiciela", { zdobycz: 0.1, krytyk: 0.01 }, 3], ["🕸️", "Wielkie sidła", { efekt: "trucizna", forma: "wokol", mnoznik: 2, rozprysk: 1, ogluszenie: 2, trucizna: 1, odnowienie: 9, energia: 32 }],
    ], [
      ["🧫", "Gęsty jad", { mocTrucizny: 0.15 }], ["🌡️", "Gorączka", { oslabienie: 0.04, obrazenia: 0.03 }], ["🐾", "Znam ten ślad", { obrazenia: 0.025, zdobycz: 0.02 }],
      ["💀", "Ostatni trop", { efekt: "trucizna", forma: "obszar", mnoznik: 2, rozprysk: 1, trucizna: 2.4, odnowienie: 9, energia: 32 }], ["☣️", "Żyje z jadu", { mocTrucizny: 0.8, krytyk: -0.12 }]]],
    ["Wiatr", "Uniki i ruch", [
      ["👣", "Lekki krok", { unik: 0.04 }, 3], ["💨", "Odskok", { efekt: "dym", forma: "wokol", mnoznik: 0.8, rozprysk: 1, nietykalnosc: true, odnowienie: 5, energia: 14 }],
      ["↩️", "Strzał z odwrotu", { kontra: 0.25 }, 2], ["🌪️", "Podmuch", { efekt: "fala", forma: "stozek", mnoznik: 1, rozprysk: 1, odepchniecie: 1, ogluszenie: 1, odnowienie: 6, energia: 18 }],
      ["🧥", "Płaszcz z liści", { unik: 0.02, pancerz: 0.02 }, 3], ["🐺", "Zew łowów", { efekt: "tarcza", mnoznik: 0, wzmocnienie: { premie: { obrazenia: 0.3, krytyk: 0.1 }, tury: 5 }, odnowienie: 9, energia: 20 }],
      ["❤️", "Dzikie serce", { zycieProc: 0.05 }, 3], ["🦅", "Duch wiatru", { efekt: "tarcza", mnoznik: 0, wzmocnienie: { premie: { unik: 0.35, obrazenia: 0.2 }, tury: 5 }, odnowienie: 11, energia: 26 }],
    ], [
      ["🌫️", "Jak mgła", { unik: 0.03 }], ["🍂", "Szelest", { kontra: 0.15, obrazenia: 0.03 }], ["🏞️", "Dzicz", { zycieProc: 0.03, obrazenia: 0.01 }],
      ["🌀", "Oko cyklonu", { efekt: "wir", forma: "wokol", mnoznik: 3, rozprysk: 1, nietykalnosc: true, odnowienie: 9, energia: 32 }], ["🕊️", "Nieuchwytny", { unik: 0.15, pancerz: -0.1, obrazenia: 0.1 }]]],
  ],
  paladyn: [
    ["Miecz światła", "Obrażenia od stali i magii", [
      ["⚔️", "Poświęcone ostrze", { obrazenia: 0.08 }, 3], ["✨", "Rozbłysk", { efekt: "swiatlo", forma: "luk", mnoznik: 2.2, rozprysk: 0.8, odnowienie: 4, energia: 18 }],
      ["🔆", "Gorliwość", { krytyk: 0.03, obrazenia: 0.03 }, 3], ["🌟", "Krąg światła", { efekt: "swiatlo", forma: "wokol", mnoznik: 1.6, rozprysk: 1, leczenie: 0.05, odnowienie: 5, energia: 22 }],
      ["📜", "Kazanie stali", { zMagii: 0.12 }, 3], ["🗡️", "Szarża wiary", { efekt: "swiatlo", forma: "skok", mnoznik: 2.4, rozprysk: 0.7, odnowienie: 5, energia: 22 }],
      ["☀️", "Płonąca wiara", { obrazenia: 0.05, energia: 5 }, 3], ["🌅", "Miecz z nieba", { efekt: "swiatlo", forma: "obszar", mnoznik: 3.6, rozprysk: 1, ogluszenie: 1, odnowienie: 8, energia: 32 }],
    ], [
      ["⚔️", "Święta stal", { obrazenia: 0.06 }], ["💫", "Olśnienie", { krytyk: 0.03, mnoznikKrytyka: 0.1 }], ["🏵️", "Droga miecza", { obrazenia: 0.03, zycieProc: 0.01 }],
      ["👼", "Skrzydła sądu", { efekt: "swiatlo", forma: "wokol", mnoznik: 4, rozprysk: 1, leczenie: 0.15, odnowienie: 9, energia: 34 }], ["🔥", "Fanatyk", { obrazenia: 0.35, pancerz: -0.08 }]]],
    ["Tarcza wiary", "Obrona siebie", [
      ["🛡️", "Twarda tarcza", { pancerz: 0.04 }, 3], ["💫", "Uderzenie tarczą", { efekt: "gwiazdy", forma: "luk", mnoznik: 1.2, rozprysk: 0.5, ogluszenie: 1, odnowienie: 4, energia: 15 }],
      ["❤️", "Powołanie", { zycieProc: 0.08 }, 3], ["🧿", "Święta osłona", { efekt: "tarcza", mnoznik: 0, tarcza: 0.3, odnowienie: 7, energia: 20 }],
      ["🌵", "Kara za zuchwałość", { kolce: 0.15 }, 3], ["🏛️", "Bastion", { efekt: "tarcza", mnoznik: 0, wzmocnienie: { premie: { pancerz: 0.25, kolce: 0.4 }, tury: 5 }, odnowienie: 10, energia: 24 }],
      ["🧱", "Nieugięty", { pancerz: 0.02, zycieProc: 0.03 }, 3], ["🌠", "Ostatnia tarcza", { efekt: "swiatlo", forma: "wokol", mnoznik: 1.8, rozprysk: 1, tarcza: 0.4, ogluszenie: 1, odnowienie: 9, energia: 30 }],
    ], [
      ["🏰", "Mury wiary", { pancerz: 0.02, zycieProc: 0.02 }], ["🦔", "Odpłata", { kolce: 0.12, obrazenia: 0.03 }], ["🗿", "Kamienne serce", { zycieProc: 0.04 }],
      ["⛰️", "Azyl", { efekt: "tarcza", mnoznik: 0, tarcza: 0.6, leczenie: 0.2, odnowienie: 12, energia: 32 }], ["🕍", "Żywa świątynia", { zycieProc: 0.4, unik: -0.1 }]]],
    ["Łaska", "Leczenie i przetrwanie", [
      ["🙏", "Modlitwa", { leczenieProc: 0.02 }, 3], ["💖", "Dotyk łaski", { efekt: "leczenie", mnoznik: 0, leczenie: 0.3, odnowienie: 6, energia: 20 }],
      ["🕊️", "Miłosierdzie", { wampiryzm: 0.02 }, 3], ["👼", "Anioł stróż", { drugaSzansa: 1 }, 1],
      ["📿", "Śluby", { zycieProc: 0.04, energia: 5 }, 3], ["⛲", "Źródło życia", { efekt: "leczenie", mnoznik: 0, leczenie: 0.2, wzmocnienie: { premie: { wampiryzm: 0.12 }, tury: 6 }, odnowienie: 9, energia: 26 }],
      ["🌿", "Uzdrowiciel", { leczenieProc: 0.015, wampiryzm: 0.01 }, 3], ["🌈", "Cud", { efekt: "leczenie", mnoznik: 0, leczenie: 0.7, tarcza: 0.2, odnowienie: 14, energia: 36 }],
    ], [
      ["🍷", "Święte wino", { zycieProc: 0.03, leczenieProc: 0.01 }], ["💧", "Czysta krew", { wampiryzm: 0.015, obrazenia: 0.02 }], ["🕯️", "Czuwanie", { zycieProc: 0.02, obrazenia: 0.02 }],
      ["🌄", "Poranek świata", { efekt: "swiatlo", forma: "wokol", mnoznik: 2.6, rozprysk: 1, leczenie: 0.5, odnowienie: 10, energia: 34 }], ["⚜️", "Męczennik", { wampiryzm: 0.12, energia: -15 }]]],
    ["Inkwizytor", "Światło, które osądza", [
      ["🧠", "Wiedza zakonna", { zMagii: 0.15 }, 3], ["⚡", "Grom prawdy", { efekt: "blyskawica", forma: "lancuch", mnoznik: 1.6, rozprysk: 0.8, odnowienie: 5, energia: 20 }],
      ["😠", "Surowy wzrok", { zastraszenie: 0.04 }, 3], ["⛓️", "Łańcuchy skruchy", { efekt: "swiatlo", forma: "stozek", mnoznik: 1.2, rozprysk: 1, ogluszenie: 1, odnowienie: 6, energia: 20 }],
      ["📖", "Księga win", { mnoznikCiosu: 0.25 }, 3], ["🎯", "Piętno", { efekt: "swiatlo", forma: "pocisk", mnoznik: 1.6, kruchosc: { ile: 0.35, tury: 4 }, odnowienie: 6, energia: 22 }],
      ["🔦", "Światło w ciemności", { obrazenia: 0.04, celnosc: 0.02 }, 3], ["🌩️", "Wyrok", { efekt: "blyskawica", forma: "obszar", mnoznik: 3.4, rozprysk: 1, kruchosc: { ile: 0.2, tury: 3 }, odnowienie: 9, energia: 32 }],
    ], [
      ["🕯️", "Wewnętrzny ogień", { zMagii: 0.08, obrazenia: 0.02 }], ["👁️", "Wszystko widzę", { celnosc: 0.02, krytyk: 0.03 }], ["⚖️", "Prawo", { obrazenia: 0.03, zastraszenie: 0.005 }],
      ["☄️", "Dzień sądu", { efekt: "swiatlo", forma: "obszar", mnoznik: 1.8, uderzenia: 3, rozprysk: 1, odnowienie: 10, energia: 36 }], ["🔨", "Bez przebaczenia", { mnoznikKrytyka: 0.9, leczenieProc: -0.04 }]]],
  ],
  mnich: [
    ["Pięść", "Szybkie ciosy", [
      ["👊", "Twarde kłykcie", { obrazenia: 0.08 }, 3], ["🥊", "Seria pięści", { efekt: "podwojne", forma: "luk", mnoznik: 0.7, uderzenia: 5, rozprysk: 0.4, odnowienie: 4, energia: 18 }],
      ["🎯", "Punkty nacisku", { krytyk: 0.04 }, 3], ["💢", "Cios splotu", { efekt: "gwiazdy", forma: "luk", mnoznik: 1.6, ogluszenie: 1, odnowienie: 5, energia: 16 }],
      ["💪", "Hart pięści", { mnoznikKrytyka: 0.2, obrazenia: 0.03 }, 3], ["☄️", "Pięść meteoru", { efekt: "wybuch", forma: "skok", mnoznik: 3, rozprysk: 0.8, odnowienie: 7, energia: 26 }],
      ["🔁", "Bez przerwy", { obrazenia: 0.05, energia: 5 }, 3], ["🐉", "Sto pięści", { efekt: "podwojne", forma: "luk", mnoznik: 0.6, uderzenia: 10, rozprysk: 0.5, odnowienie: 9, energia: 34 }],
    ], [
      ["🥇", "Żelazne kłykcie", { obrazenia: 0.06 }], ["🫵", "Czuły splot", { krytyk: 0.04, celnosc: 0.01 }], ["🔥", "Dziesięć tysięcy ciosów", { obrazenia: 0.03, krytyk: 0.004 }],
      ["🌠", "Pięść, która rusza gwiazdy", { efekt: "wybuch", forma: "skok", mnoznik: 5.4, rozprysk: 1, odnowienie: 9, energia: 34 }], ["🩹", "Bez gardy", { obrazenia: 0.3, pancerz: -0.08 }]]],
    ["Wiatr", "Ruch i uniki", [
      ["🍃", "Lekkie stopy", { unik: 0.05 }, 3], ["🌀", "Kopnięcie z obrotu", { efekt: "wir", forma: "wokol", mnoznik: 1.5, rozprysk: 1, odnowienie: 4, energia: 20 }],
      ["↩️", "Oddany cios", { kontra: 0.25 }, 3], ["💨", "Krok przez wiatr", { efekt: "dym", forma: "skok", mnoznik: 1.4, rozprysk: 0.6, nietykalnosc: true, odnowienie: 5, energia: 16 }],
      ["🦗", "Skoczek", { unik: 0.02, obrazenia: 0.03 }, 3], ["🌪️", "Trąba powietrzna", { efekt: "fala", forma: "wokol", mnoznik: 2, rozprysk: 1, odepchniecie: 1, odnowienie: 7, energia: 26 }],
      ["🪶", "Jak piórko", { unik: 0.02, energia: 6 }, 3], ["🌬️", "Taniec burzy", { efekt: "wir", forma: "wokol", mnoznik: 1.1, uderzenia: 4, rozprysk: 1, nietykalnosc: true, odnowienie: 9, energia: 34 }],
    ], [
      ["🎐", "Szelest", { unik: 0.03 }], ["🥋", "Ostry kontratak", { kontra: 0.2, obrazenia: 0.02 }], ["🍃", "Liść na wietrze", { unik: 0.003, obrazenia: 0.02 }],
      ["🌀", "Oko huraganu", { efekt: "wir", forma: "wokol", mnoznik: 1.5, uderzenia: 4, rozprysk: 1, nietykalnosc: true, odnowienie: 10, energia: 38 }], ["💨", "Nieuchwytny", { unik: 0.1, zycieProc: -0.12 }]]],
    ["Spokój", "Leczenie i wytrwałość", [
      ["🧘", "Medytacja", { zycieProc: 0.07 }, 3], ["💚", "Głęboki oddech", { efekt: "leczenie", mnoznik: 0, leczenie: 0.3, odnowienie: 6, energia: 18 }],
      ["🍵", "Zielona herbata", { energia: 15 }, 3], ["🗿", "Ciało ze skały", { efekt: "tarcza", mnoznik: 0, wzmocnienie: { premie: { pancerz: 0.3 }, tury: 5 }, odnowienie: 9, energia: 20 }],
      ["🌿", "Równowaga", { leczenieProc: 0.02, pancerz: 0.015 }, 3], ["☯️", "Harmonia", { efekt: "swiatlo", forma: "wokol", mnoznik: 1.6, rozprysk: 1, leczenie: 0.2, odnowienie: 7, energia: 24 }],
      ["⛩️", "Klasztorny rygor", { zycieProc: 0.04, obrazenia: 0.03 }, 3], ["🪷", "Oświecenie", { efekt: "tarcza", mnoznik: 0, leczenie: 0.4, wzmocnienie: { premie: { obrazenia: 0.35, unik: 0.15 }, tury: 6 }, odnowienie: 13, energia: 34 }],
    ], [
      ["🏯", "Mury klasztoru", { zycieProc: 0.06 }], ["🕯️", "Tysiąc dni ciszy", { pancerz: 0.025 }], ["📿", "Codzienna modlitwa", { zycieProc: 0.025, leczenieProc: 0.002 }],
      ["🌸", "Kwitnący lotos", { efekt: "swiatlo", forma: "wokol", mnoznik: 3, rozprysk: 1, leczenie: 0.35, odnowienie: 10, energia: 36 }], ["⛰️", "Nieruchomy jak góra", { zycieProc: 0.3, obrazenia: -0.1 }]]],
    ["Duch", "Energia, która razi z daleka", [
      ["🔵", "Wewnętrzna siła", { mnoznikCiosu: 0.25 }, 3], ["🌊", "Fala ducha", { efekt: "fala", forma: "linia", mnoznik: 1.8, rozprysk: 1, odnowienie: 4, energia: 20 }],
      ["🔥", "Płonący duch", { obrazenia: 0.05, zatrucie: 0.03 }, 3], ["🟠", "Kula ducha", { efekt: "wybuch", forma: "pocisk", mnoznik: 2.4, rozprysk: 0.8, odnowienie: 5, energia: 22 }],
      ["🩸", "Krew i duch", { wampiryzm: 0.025 }, 3], ["🐯", "Zew tygrysa", { efekt: "fala", forma: "stozek", mnoznik: 1.8, rozprysk: 1, ogluszenie: 1, odnowienie: 7, energia: 25 }],
      ["🌌", "Bezkres", { obrazenia: 0.05, zycieProc: 0.02 }, 3], ["🐲", "Duch smoka", { efekt: "ogien", forma: "linia", mnoznik: 4.4, rozprysk: 1, odnowienie: 9, energia: 34 }],
    ], [
      ["🔷", "Czysta energia", { obrazenia: 0.05, energia: 4 }], ["🫁", "Oddech ducha", { mnoznikCiosu: 0.2 }], ["♾️", "Strumień ducha", { obrazenia: 0.03, energia: 1 }],
      ["🐉", "Dwa smoki", { efekt: "ogien", forma: "linia", mnoznik: 3, uderzenia: 2, rozprysk: 1, odnowienie: 9, energia: 38 }], ["🌌", "Duch bez ciała", { obrazenia: 0.32, zycieProc: -0.12 }]]],
  ],
  szaman: [
    ["Burza", "Błyskawice", [
      ["⚡", "Naelektryzowany", { obrazenia: 0.08 }, 3], ["🌩️", "Piorun", { efekt: "blyskawica", forma: "obszar", mnoznik: 2.4, rozprysk: 0.6, odnowienie: 4, energia: 20 }],
      ["🔋", "Ładunek", { energia: 15 }, 3], ["🔗", "Długi łańcuch", { efekt: "blyskawica", forma: "lancuch", mnoznik: 1.8, rozprysk: 1, odnowienie: 5, energia: 24 }],
      ["💡", "Przepięcie", { krytyk: 0.04, mnoznikKrytyka: 0.1 }, 3], ["🌐", "Pole burzowe", { efekt: "blyskawica", forma: "wokol", mnoznik: 1.8, rozprysk: 1, ogluszenie: 1, odnowienie: 7, energia: 28 }],
      ["🌧️", "Czoło burzy", { obrazenia: 0.06 }, 3], ["⛈️", "Gniew nieba", { efekt: "blyskawica", forma: "obszar", mnoznik: 1.5, uderzenia: 4, rozprysk: 1, odnowienie: 9, energia: 36 }],
    ], [
      ["🌩️", "Wysokie napięcie", { obrazenia: 0.06 }], ["🎆", "Iskrzenie", { krytyk: 0.04 }], ["🌪️", "Wieczna burza", { obrazenia: 0.035 }],
      ["⚡", "Drzewo błyskawic", { efekt: "blyskawica", forma: "lancuch", mnoznik: 5, rozprysk: 1, odnowienie: 9, energia: 38 }], ["☢️", "Żywy piorun", { obrazenia: 0.34, zycieProc: -0.13 }]]],
    ["Ziemia", "Kamień i osłona", [
      ["🪨", "Kamienna skóra", { pancerz: 0.04 }, 3], ["⛰️", "Trzęsienie", { efekt: "fala", forma: "wokol", mnoznik: 1.4, rozprysk: 1, ogluszenie: 1, odnowienie: 6, energia: 22 }],
      ["🌳", "Korzenie", { zycieProc: 0.07 }, 3], ["🧱", "Tarcza ziemi", { efekt: "tarcza", mnoznik: 0, tarcza: 0.35, odnowienie: 8, energia: 20 }],
      ["🌵", "Ostre skały", { kolce: 0.15 }, 3], ["🌋", "Wyłom", { efekt: "ogien", forma: "linia", mnoznik: 2.8, rozprysk: 1, odnowienie: 7, energia: 26 }],
      ["🏔️", "Góra", { pancerz: 0.02, zycieProc: 0.03 }, 3], ["🗿", "Gniew ziemi", { efekt: "gwiazdy", forma: "obszar", mnoznik: 3.8, rozprysk: 1, ogluszenie: 1, odnowienie: 9, energia: 34 }],
    ], [
      ["🧱", "Skała macierzysta", { pancerz: 0.025 }], ["🌲", "Głębokie korzenie", { zycieProc: 0.06 }], ["🗻", "Wypiętrzanie", { zycieProc: 0.025, kolce: 0.01 }],
      ["🌍", "Rozstąpienie ziemi", { efekt: "gwiazdy", forma: "wokol", mnoznik: 4.6, rozprysk: 1, ogluszenie: 1, odnowienie: 10, energia: 38 }], ["🏔️", "Serce góry", { zycieProc: 0.25, pancerz: 0.04, obrazenia: -0.1 }]]],
    ["Woda", "Leczenie i mróz", [
      ["💧", "Krople życia", { leczenieProc: 0.02 }, 3], ["🌊", "Kojąca fala", { efekt: "leczenie", mnoznik: 0, leczenie: 0.3, odnowienie: 6, energia: 20 }],
      ["🧊", "Chłód", { oslabienie: 0.05, zatrucie: 0.03 }, 3], ["❄️", "Lodowy deszcz", { efekt: "lod", forma: "obszar", mnoznik: 1.6, rozprysk: 1, kruchosc: { ile: 0.2, tury: 3 }, odnowienie: 5, energia: 22 }],
      ["🐚", "Przypływ", { wampiryzm: 0.02, energia: 4 }, 3], ["🌀", "Wir głębin", { efekt: "lod", forma: "wokol", mnoznik: 2, rozprysk: 1, leczenie: 0.12, odnowienie: 7, energia: 28 }],
      ["🐋", "Pieśń wielorybów", { zycieProc: 0.05 }, 3], ["🌧️", "Wielka ulewa", { efekt: "lod", forma: "obszar", mnoznik: 1.4, uderzenia: 3, rozprysk: 1, ogluszenie: 1, odnowienie: 9, energia: 34 }],
    ], [
      ["💦", "Rosa życia", { leczenieProc: 0.01, zycieProc: 0.02 }], ["🧊", "Przenikliwy mróz", { oslabienie: 0.04, obrazenia: 0.03 }], ["🌊", "Wieczny przypływ", { zycieProc: 0.02, obrazenia: 0.012 }],
      ["🌀", "Wielki potop", { efekt: "lod", forma: "obszar", mnoznik: 2.2, uderzenia: 3, rozprysk: 1, leczenie: 0.2, odnowienie: 10, energia: 38 }], ["🩸", "Czerwona rzeka", { wampiryzm: 0.07, energia: -15 }]]],
    ["Duchy", "Przodkowie walczą z tobą", [
      ["🪶", "Szept przodków", { mnoznikCiosu: 0.25 }, 3], ["🐺", "Duch wilka", { efekt: "dusze", forma: "pocisk", mnoznik: 2.2, rozprysk: 0.5, odnowienie: 4, energia: 18 }],
      ["🪘", "Rytm bębna", { obrazenia: 0.04, energia: 5 }, 3], ["🥁", "Bęben wojny", { efekt: "tarcza", mnoznik: 0, wzmocnienie: { premie: { obrazenia: 0.35 }, tury: 5 }, odnowienie: 9, energia: 22 }],
      ["🦅", "Oko orła", { krytyk: 0.03, celnosc: 0.03 }, 3], ["🐻", "Duch niedźwiedzia", { efekt: "dusze", forma: "wokol", mnoznik: 2.2, rozprysk: 1, tarcza: 0.15, odnowienie: 7, energia: 28 }],
      ["🌙", "Nocne czuwanie", { zycieProc: 0.03, obrazenia: 0.03 }, 3], ["🦌", "Wielki łów", { efekt: "dusze", forma: "lancuch", mnoznik: 3.2, rozprysk: 1, odnowienie: 9, energia: 34 }],
    ], [
      ["🪵", "Rzeźbiony totem", { mnoznikCiosu: 0.2, obrazenia: 0.02 }], ["🦉", "Oczy sowy", { krytyk: 0.035, celnosc: 0.01 }], ["🕊️", "Chór przodków", { obrazenia: 0.03, zycieProc: 0.006 }],
      ["🐘", "Pochód przodków", { efekt: "dusze", forma: "linia", mnoznik: 2.8, uderzenia: 2, rozprysk: 1, odnowienie: 9, energia: 38 }], ["👻", "Pożyczone ciało", { obrazenia: 0.28, pancerz: -0.08 }]]],
  ],
  smoczy: [
    ["Ogień", "Smocze płomienie", [
      ["🔥", "Gorąca krew", { obrazenia: 0.08 }, 3], ["🐲", "Fala ognia", { efekt: "ogien", forma: "stozek", mnoznik: 2.2, rozprysk: 1, trucizna: 0.4, odnowienie: 5, energia: 22 }],
      ["🌶️", "Żar w żyłach", { zatrucie: 0.05, obrazenia: 0.02 }, 3], ["💥", "Wybuch żaru", { efekt: "wybuch", forma: "wokol", mnoznik: 1.8, rozprysk: 1, odnowienie: 5, energia: 24 }],
      ["🕯️", "Wieczny płomień", { mocTrucizny: 0.2, obrazenia: 0.03 }, 3], ["☄️", "Ognista kula", { efekt: "ogien", forma: "obszar", mnoznik: 3, rozprysk: 1, trucizna: 0.6, odnowienie: 7, energia: 28 }],
      ["🌋", "Serce wulkanu", { obrazenia: 0.06 }, 3], ["🐉", "Prawdziwy smok", { efekt: "ogien", forma: "stozek", mnoznik: 1.6, uderzenia: 3, rozprysk: 1, trucizna: 0.8, odnowienie: 9, energia: 36 }],
    ], [
      ["🧨", "Biały żar", { obrazenia: 0.06 }], ["🫠", "Topniejąca stal", { zatrucie: 0.05, mocTrucizny: 0.1 }], ["🌡️", "Bez dna", { obrazenia: 0.03, zatrucie: 0.006 }],
      ["🌞", "Drugie słońce", { efekt: "ogien", forma: "obszar", mnoznik: 5.4, rozprysk: 1, trucizna: 1.2, odnowienie: 10, energia: 38 }], ["🔥", "Płoną wszyscy", { obrazenia: 0.32, zycieProc: -0.12 }]]],
    ["Łuska", "Pancerz smoka", [
      ["🐢", "Pierwsza łuska", { pancerz: 0.04 }, 3], ["🧿", "Smocza osłona", { efekt: "tarcza", mnoznik: 0, tarcza: 0.35, odnowienie: 8, energia: 20 }],
      ["❤️", "Smocze serce", { zycieProc: 0.08 }, 3], ["🦔", "Ostre łuski", { kolce: 0.2 }, 3],
      ["🩸", "Smocza krew", { leczenieProc: 0.02, wampiryzm: 0.01 }, 3], ["🛡️", "Twarde jak łuska", { efekt: "tarcza", mnoznik: 0, wzmocnienie: { premie: { pancerz: 0.25, kolce: 0.5 }, tury: 6 }, odnowienie: 10, energia: 24 }],
      ["🏔️", "Stary smok", { zycieProc: 0.04, pancerz: 0.02 }, 3], ["🥚", "Odrodzenie", { drugaSzansa: 1, zycieProc: 0.08 }, 1],
    ], [
      ["🐚", "Podwójna łuska", { pancerz: 0.025 }], ["❤️‍🔥", "Drugie serce", { zycieProc: 0.06 }], ["🗿", "Wiek smoka", { zycieProc: 0.025, pancerz: 0.001 }],
      ["🐲", "Pancerz cesarza", { efekt: "tarcza", mnoznik: 0, tarcza: 0.5, wzmocnienie: { premie: { pancerz: 0.2, kolce: 0.8 }, tury: 6 }, odnowienie: 13, energia: 34 }], ["🏰", "Śpiący smok", { zycieProc: 0.3, obrazenia: -0.1 }]]],
    ["Glewia", "Szerokie cięcia", [
      ["🔱", "Długie drzewce", { obrazenia: 0.06, celnosc: 0.02 }, 3], ["🌪️", "Szeroki zamach", { efekt: "wir", forma: "wokol", mnoznik: 1.7, rozprysk: 1, odnowienie: 4, energia: 20 }],
      ["🎯", "Celne pchnięcie", { krytyk: 0.04 }, 3], ["🗡️", "Pchnięcie", { efekt: "uderzenie", forma: "linia", mnoznik: 2.6, rozprysk: 0.8, odnowienie: 5, energia: 20 }],
      ["💢", "Siła rozpędu", { mnoznikKrytyka: 0.25 }, 3], ["🦘", "Skok smoka", { efekt: "wybuch", forma: "skok", mnoznik: 2.8, rozprysk: 1, ogluszenie: 1, odnowienie: 7, energia: 26 }],
      ["⚔️", "Zaprawiony", { obrazenia: 0.05, zycieProc: 0.02 }, 3], ["🌀", "Smoczy młyn", { efekt: "wir", forma: "wokol", mnoznik: 1.2, uderzenia: 4, rozprysk: 1, odnowienie: 9, energia: 34 }],
    ], [
      ["🪓", "Ostrzona nocą", { obrazenia: 0.06 }], ["🎯", "Szczelina w zbroi", { krytyk: 0.035, mnoznikKrytyka: 0.1 }], ["⚔️", "Sto bitew", { obrazenia: 0.03, krytyk: 0.004 }],
      ["🌪️", "Taniec glewii", { efekt: "wir", forma: "wokol", mnoznik: 1.7, uderzenia: 4, rozprysk: 1, odnowienie: 9, energia: 38 }], ["💥", "Wszystko na jeden cios", { mnoznikKrytyka: 1, krytyk: -0.05 }]]],
    ["Majestat", "Strach i chwała", [
      ["👁️", "Smocze oczy", { zastraszenie: 0.04 }, 3], ["📣", "Ryk", { efekt: "fala", forma: "wokol", mnoznik: 0.8, rozprysk: 1, ogluszenie: 1, odnowienie: 6, energia: 20 }],
      ["🪙", "Skarbiec", { zdobycz: 0.12 }, 3], ["👑", "Królewska furia", { efekt: "tarcza", mnoznik: 0, wzmocnienie: { premie: { obrazenia: 0.35, zastraszenie: 0.1 }, tury: 5 }, odnowienie: 9, energia: 22 }],
      ["🔋", "Niewyczerpany", { energia: 15 }, 3], ["😱", "Zgroza", { efekt: "mrok", forma: "stozek", mnoznik: 2, rozprysk: 1, kruchosc: { ile: 0.3, tury: 4 }, odnowienie: 7, energia: 26 }],
      ["🏆", "Legenda", { obrazenia: 0.04, zdobycz: 0.05 }, 3], ["🌠", "Lot smoka", { efekt: "wybuch", forma: "skok", mnoznik: 4, rozprysk: 1, nietykalnosc: true, odnowienie: 10, energia: 36 }],
    ], [
      ["📯", "Fanfary", { zastraszenie: 0.03, obrazenia: 0.03 }], ["💰", "Dziesięcina", { zdobycz: 0.15 }], ["👑", "Panowanie", { obrazenia: 0.025, zdobycz: 0.02 }],
      ["🐉", "Zstąpienie króla", { efekt: "wybuch", forma: "skok", mnoznik: 5.6, rozprysk: 1, ogluszenie: 1, odnowienie: 11, energia: 40 }], ["⛓️", "Zimny tyran", { zastraszenie: 0.12, zycieProc: -0.1 }]]],
  ],
  wampir: [
    ["Magia krwi", "Duże obrażenia za własną krew", [
      ["🍷", "Stara krew", { obrazenia: 0.07 }, 3], ["📍", "Krwawy grot", { efekt: "krew", forma: "linia", mnoznik: 2.3, rozprysk: 1, odnowienie: 4, energia: 18 }],
      ["🔴", "Szkarłatne spojrzenie", { krytyk: 0.045 }, 3], ["💔", "Krwotok", { efekt: "krew", forma: "obszar", mnoznik: 2, rozprysk: 1, kruchosc: { ile: 0.2, tury: 3 }, odnowienie: 6, energia: 22 }],
      ["🧬", "Dziedzictwo krwi", { mnoznikKrytyka: 0.2, obrazenia: 0.02 }, 3], ["🔱", "Włócznia z krwi", { efekt: "krew", forma: "pocisk", mnoznik: 3.6, rozprysk: 0.4, odnowienie: 6, energia: 26 }],
      ["🫗", "Bez jednej kropli straty", { energia: 12, obrazenia: 0.03 }, 3], ["🌧️", "Szkarłatny deszcz", { efekt: "krew", forma: "obszar", mnoznik: 1.25, uderzenia: 4, rozprysk: 1, odnowienie: 9, energia: 34 }],
    ], [
      ["🫀", "Drugie serce", { obrazenia: 0.06 }], ["🔻", "Kropla za kroplą", { krytyk: 0.03, mnoznikKrytyka: 0.08 }], ["🏺", "Krew trzystu lat", { obrazenia: 0.03, krytyk: 0.004 }],
      ["🌊", "Morze krwi", { efekt: "krew", forma: "wokol", mnoznik: 5, rozprysk: 1, odnowienie: 10, energia: 36 }], ["🥀", "Upuścić wszystko", { obrazenia: 0.3, zycieProc: -0.12 }]]],
    ["Uczta", "Leczenie i przetrwanie", [
      ["🍽️", "Ostry apetyt", { wampiryzm: 0.02 }, 3], ["🦷", "Ukąszenie", { efekt: "krew", forma: "skok", mnoznik: 1.9, rozprysk: 0.3, wyssanie: 3, odnowienie: 5, energia: 16 }],
      ["🍖", "Syte życie", { zycieProc: 0.05 }, 3], ["🏆", "Kielich do dna", { efekt: "krew", mnoznik: 0, leczenie: 0.25, tarcza: 0.12, odnowienie: 9, energia: 14 }],
      ["🧊", "Zimne ciało", { pancerz: 0.025, zycieProc: 0.015 }, 3], ["🥂", "Bankiet", { efekt: "krew", forma: "wokol", mnoznik: 2.5, rozprysk: 1, wyssanie: 2, odnowienie: 7, energia: 26 }],
      ["👅", "Nienasycenie", { wampiryzm: 0.01, leczenieProc: 0.02 }, 3], ["💋", "Pocałunek nocy", { efekt: "krew", forma: "pocisk", mnoznik: 1, uderzenia: 5, wyssanie: 3, ogluszenie: 1, odnowienie: 9, energia: 30 }],
    ], [
      ["🍇", "Dobry rocznik", { zycieProc: 0.06 }], ["🧛", "Ostre kły", { wampiryzm: 0.012, obrazenia: 0.02 }], ["⚰️", "Łoże z ziemi", { zycieProc: 0.025, pancerz: 0.004 }],
      ["🎂", "Wieczna uczta", { efekt: "krew", forma: "wokol", mnoznik: 4.2, rozprysk: 1, leczenie: 0.15, wyssanie: 2, odnowienie: 11, energia: 38 }], ["🗿", "Nie do zabicia", { pancerz: 0.1, unik: -0.08 }]]],
    ["Postać nocy", "Ruch, uniki i skrzydła", [
      ["🪶", "Cichy lot", { unik: 0.03 }, 3], ["🌑", "Szkarłatna kałuża", { efekt: "krew", forma: "wokol", mnoznik: 1.4, rozprysk: 0.8, nietykalnosc: true, odnowienie: 6, energia: 20 }],
      ["🌫️", "Mgła zamiast ciała", { unik: 0.02, energia: 6 }, 3], ["🪽", "Skrzydlaty cień", { efekt: "mrok", forma: "skok", mnoznik: 2.3, rozprysk: 0.6, odnowienie: 5, energia: 20 }],
      ["🦉", "Nocny wzrok", { krytyk: 0.03, celnosc: 0.01 }, 3], ["🦇", "Rój nietoperzy", { efekt: "mrok", forma: "skok", mnoznik: 3, rozprysk: 1, nietykalnosc: true, wyssanie: 1.5, odnowienie: 8, energia: 26 }],
      ["🌙", "Zew księżyca", { obrazenia: 0.04, unik: 0.01 }, 3], ["🎭", "Bal maskowy", { efekt: "mrok", forma: "wokol", mnoznik: 3.4, rozprysk: 1, nietykalnosc: true, ogluszenie: 0.8, odnowienie: 9, energia: 32 }],
    ], [
      ["💨", "Rozwiana sylwetka", { unik: 0.025 }], ["🎻", "Skrzydła w rytmie", { krytyk: 0.035 }], ["🌒", "Dziecko zmroku", { obrazenia: 0.03, unik: 0.002 }],
      ["🌌", "Noc tysiąca skrzydeł", { efekt: "mrok", forma: "obszar", mnoznik: 1.5, uderzenia: 4, rozprysk: 1, wyssanie: 1.5, odnowienie: 11, energia: 38 }], ["🌘", "Zgasić światło", { unik: 0.12, pancerz: -0.06 }]]],
    ["Dwór", "Klątwy, strach i skrzydlata służba", [
      ["🎩", "Zimny ukłon", { zastraszenie: 0.03 }, 3], ["🔖", "Znak krwi", { efekt: "krew", forma: "pocisk", mnoznik: 1.5, znak: true, kruchosc: { ile: 0.15, tury: 4 }, odnowienie: 5, energia: 18 }],
      ["🕸️", "Etykieta strachu", { zastraszenie: 0.015, obrazenia: 0.03 }, 3], ["🛎️", "Nocna służba", { efekt: "mrok", forma: "lancuch", mnoznik: 1.8, rozprysk: 0.8, odnowienie: 5, energia: 20 }],
      ["💰", "Dziesięcina z krwi", { zdobycz: 0.08, wampiryzm: 0.005 }, 3], ["🧎", "Na kolana", { efekt: "mrok", forma: "stozek", mnoznik: 2, rozprysk: 1, ogluszenie: 1, odnowienie: 7, energia: 24 }],
      ["🏷️", "Stare nazwisko", { obrazenia: 0.04, zastraszenie: 0.01 }, 3], ["📜", "Klątwa rodu", { efekt: "krew", forma: "obszar", mnoznik: 3, rozprysk: 1, znak: true, kruchosc: { ile: 0.25, tury: 4 }, odnowienie: 9, energia: 32 }],
    ], [
      ["🌳", "Drzewo rodowe", { zastraszenie: 0.025, obrazenia: 0.02 }], ["💍", "Pierścień z pieczęcią", { zdobycz: 0.12 }], ["🏰", "Rozległe włości", { obrazenia: 0.025, zdobycz: 0.02 }],
      ["🌕", "Krwawy księżyc", { efekt: "krew", forma: "obszar", mnoznik: 5.2, rozprysk: 1, znak: true, ogluszenie: 1, odnowienie: 11, energia: 40 }], ["⛓️", "Dług honorowy", { kolce: 0.4, zycieProc: -0.06 }]]],
  ],
  odmieniec: [
    ["Jad", "Trucizna z pazurów", [
      ["🧪", "Gęstszy jad", { zatrucie: 0.06 }, 3], ["🐾", "Zatrute szramy", { efekt: "trucizna", forma: "luk", mnoznik: 0.8, uderzenia: 3, rozprysk: 0.5, trucizna: 0.4, odnowienie: 4, energia: 18 }],
      ["🦂", "Żądło pod paznokciem", { mocTrucizny: 0.15 }, 3], ["🤮", "Żrąca plwocina", { efekt: "trucizna", forma: "pocisk", mnoznik: 1.6, rozprysk: 0.6, trucizna: 1, odnowienie: 5, energia: 20 }],
      ["🥀", "Więdnięcie", { oslabienie: 0.05, zatrucie: 0.02 }, 3], ["☣️", "Chmura zarazy", { efekt: "trucizna", forma: "wokol", mnoznik: 1.6, rozprysk: 1, trucizna: 1.2, odnowienie: 7, energia: 26 }],
      ["🧫", "Zakażenie", { zatrucie: 0.04, obrazenia: 0.03 }, 3], ["🐍", "Czarna krew", { efekt: "trucizna", forma: "wokol", mnoznik: 2.4, rozprysk: 1, trucizna: 2, kruchosc: { ile: 0.25, tury: 3 }, odnowienie: 10, energia: 34 }],
    ], [
      ["💚", "Zielone żyły", { zatrucie: 0.06 }], ["🦠", "Szczep bez nazwy", { mocTrucizny: 0.12 }], ["⚗️", "Alchemia ciała", { zatrucie: 0.025, obrazenia: 0.015 }],
      ["🌫️", "Mór", { efekt: "trucizna", forma: "wokol", mnoznik: 4, rozprysk: 1, trucizna: 3.5, odnowienie: 11, energia: 40 }], ["🧬", "Sam jestem trucizną", { zatrucie: 0.3, zycieProc: -0.12 }]]],
    ["Kamień", "Twarda skóra i zastygłe spojrzenie", [
      ["🪨", "Szorstka skóra", { pancerz: 0.03, zycieProc: 0.02 }, 3], ["👀", "Zimne spojrzenie", { efekt: "ziemia", forma: "stozek", mnoznik: 1.2, rozprysk: 1, ogluszenie: 1, odnowienie: 6, energia: 20 }],
      ["🧱", "Zrogowacenie", { zycieProc: 0.06 }, 3], ["🛡️", "Kamienna skorupa", { efekt: "ziemia", mnoznik: 0, tarcza: 0.3, wzmocnienie: { premie: { pancerz: 0.2 }, tury: 4 }, odnowienie: 9, energia: 20 }],
      ["🔪", "Odłupane krawędzie", { kolce: 0.12, obrazenia: 0.03 }, 3], ["🏔️", "Kolce z ziemi", { efekt: "ziemia", forma: "linia", mnoznik: 2.6, rozprysk: 1, trucizna: 0.4, odnowienie: 7, energia: 26 }],
      ["🧊", "Zastygłe serce", { pancerz: 0.015, leczenieProc: 0.02 }, 3], ["🗿", "Posąg gniewu", { efekt: "ziemia", forma: "wokol", mnoznik: 3, rozprysk: 1, odepchniecie: 1, tarcza: 0.2, odnowienie: 10, energia: 34 }],
    ], [
      ["🌋", "Bazaltowe żebra", { zycieProc: 0.06 }], ["⛓️", "Ciężki krok", { pancerz: 0.025 }], ["🏛️", "Pomnik niechcianych", { zycieProc: 0.025, obrazenia: 0.015 }],
      ["😶", "Petryfikacja", { efekt: "ziemia", forma: "stozek", mnoznik: 3, rozprysk: 1, ogluszenie: 2, kamien: true, odnowienie: 10, energia: 38 }], ["🪦", "Skała nie płacze", { pancerz: 0.12, unik: -0.08 }]]],
    ["Bestia", "Oswojone potwory i dziki szał", [
      ["🦴", "Język warknięć", { silaBestii: 0.12 }, 3], ["🐺", "Dziki skok", { efekt: "uderzenie", forma: "skok", mnoznik: 1.8, rozprysk: 0.6, odnowienie: 4, energia: 18 }],
      ["🍖", "Smak zaufania", { zdobycz: 0.08 }, 3], ["📢", "Zew stada", { efekt: "uderzenie", mnoznik: 0, wzmocnienie: { premie: { obrazenia: 0.25, silaBestii: 0.5 }, tury: 5 }, odnowienie: 9, energia: 22 }],
      ["🌑", "Nocne polowanie", { krytyk: 0.03, obrazenia: 0.03 }, 3], ["🩸", "Krwawa uczta", { efekt: "egzekucja", forma: "luk", mnoznik: 2.6, egzekucja: true, leczenie: 0.12, odnowienie: 7, energia: 26 }],
      ["🐻", "Przywódca stada", { silaBestii: 0.1, zycieProc: 0.03 }, 3], ["🌕", "Szał bestii", { efekt: "egzekucja", forma: "luk", mnoznik: 0.8, uderzenia: 7, rozprysk: 0.6, trucizna: 0.3, odnowienie: 9, energia: 34 }],
    ], [
      ["🪺", "Wspólne legowisko", { silaBestii: 0.2 }], ["🍀", "Szczęście odrzuconych", { zdobycz: 0.12 }], ["🦣", "Krew pradawnych", { obrazenia: 0.03, silaBestii: 0.03 }],
      ["🐗", "Przebudzona bestia", { efekt: "egzekucja", forma: "skok", mnoznik: 5, rozprysk: 1, leczenie: 0.15, odnowienie: 10, energia: 38 }], ["🌲", "Dzicz woła", { silaBestii: 0.6, pancerz: -0.06 }]]],
    ["Wygnaniec", "Przetrwać bez niczyjej pomocy", [
      ["🧥", "Ulotna sylwetka", { unik: 0.04 }, 3], ["🕳️", "Zejść z oczu", { efekt: "dym", forma: "wokol", mnoznik: 1.4, rozprysk: 0.8, nietykalnosc: true, odnowienie: 5, energia: 16 }],
      ["🧛", "Głód", { wampiryzm: 0.025 }, 3], ["😱", "Krzyk potwora", { efekt: "mrok", forma: "wokol", mnoznik: 1.6, rozprysk: 1, ogluszenie: 0.8, odnowienie: 7, energia: 24 }],
      ["🪓", "Pamięć widłów", { kontra: 0.2, obrazenia: 0.03 }, 3], ["🫀", "Złość, która leczy", { efekt: "mrok", mnoznik: 0, leczenie: 0.35, wzmocnienie: { premie: { obrazenia: 0.2 }, tury: 4 }, odnowienie: 9, energia: 24 }],
      ["🚷", "Nikt nie czeka", { obrazenia: 0.05, energia: 5 }, 3], ["⚫", "Noc bez okien", { efekt: "mrok", forma: "obszar", mnoznik: 3.6, rozprysk: 1, trucizna: 0.6, odnowienie: 9, energia: 34 }],
    ], [
      ["🌚", "Druga skóra", { unik: 0.03 }], ["🫙", "Zachowana złość", { obrazenia: 0.06 }], ["🛤️", "Tysiąc mil", { obrazenia: 0.025, zycieProc: 0.012 }],
      ["👹", "Czego się baliście", { efekt: "mrok", forma: "wokol", mnoznik: 4.6, rozprysk: 1, ogluszenie: 1, leczenie: 0.2, odnowienie: 11, energia: 40 }], ["🖤", "Już mi nie zależy", { obrazenia: 0.3, zycieProc: -0.12 }]]],
  ],
};

const NAZWY_WARSZTATU = { lowca: ["Łuczarstwo", "🏹"], paladyn: ["Zakonna kuźnia", "🔨"], mnich: ["Prace klasztorne", "🪵"], szaman: ["Rzeźbienie totemów", "🪓"], smoczy: ["Smocza kuźnia", "🔥"], wampir: ["Warsztat w krypcie", "🕯️"], odmieniec: ["Zakazane rzemiosło", "🪝"] };

for (const [id, drogi] of Object.entries(NOWE_DRZEWKA)) {
  const pozycja = (prefiks) => ([ikona, nazwa, co, maks = 1], i) => ({ id: `${prefiks}-${i}`, ikona, nazwa, wymaga: 1, ...(co.efekt ? { maks: 1, cios: { uderzenia: 1, ...co } } : { maks, premie: co }) });
  UMIEJETNOSCI[id] = drogi.map(([galaz, opis, lista, szczyty = []], d) => ({ galaz, opis, lista: [
    ...lista.map(pozycja(`${id}-${d}`)),
    ...szczyty.map((x, i) => ({ ...pozycja(`szczyt-${d}`)(x, i), maks: SZCZYTY.maks[i], poziom: SZCZYTY.poziomy[i], ...(i === 2 ? {} : { wybor: i < 2 ? "premia" : "szczyt" }) })),
  ] }));
  UMIEJETNOSCI[id].push(RZEMIOSLO(...NAZWY_WARSZTATU[id], "Uczeń", "Oszczędny majster", "Mistrz"));
}

// Każda klasa ma jeszcze trzy drogi wspólne i dział warsztatu.
for (const drogi of Object.values(UMIEJETNOSCI)) {
  for (const u of drogi[4].lista) u.dzial = "🔨 Warsztat";
  drogi.push(...DROGI_WSPOLNE);
}

// ---------- Sprzęt nowych klas: wspólne części bierzemy od podobnej klasy ----------

const bezMiejsc = (lista, ...miejsca) => Object.fromEntries(Object.entries(lista).filter(([, p]) => !miejsca.includes(p.miejsce)));
const zamien = (lista, z, na) => Object.fromEntries(Object.entries(lista).map(([id, p]) => {
  const premie = { ...p.premie };
  if (premie[z]) { premie[na] = (premie[na] || 0) + premie[z]; delete premie[z]; }
  return [id, { ...p, premie }];
}));
Object.assign(SPRZET, {
  lowca: { ...zamien(bezMiejsc(SPRZET.zabojca, "bron", "druga"), "sila", "zrecznosc"), ...sprzet(
    ["luk", "bron", "Cisowy łuk", "Z2"], ["kusza", "bron", "Ciężka kusza", "C3 Z1 K-1"], ["krotkiLuk", "bron", "Krótki łuk", "Z1 C1 K1"],
    ["kolczan", "druga", "Kołczan tropiciela", "C2"], ["plaszcz", "druga", "Leśny płaszcz", "Z2"], ["noze", "druga", "Noże myśliwskie", "C1 Z1"]) },
  paladyn: { ...bezMiejsc(SPRZET.wojownik, "bron", "druga"), ...sprzet(
    ["miecz", "bron", "Miecz zakonu", "S1 M1"], ["mlot", "bron", "Młot sprawiedliwości", "S1 M2 Z-1"], ["ostrzeRun", "bron", "Ostrze modlitw", "S2 M1 H-1"],
    ["pawez", "druga", "Pawęż zakonna", "O2 M1"], ["modlitewnik", "druga", "Modlitewnik", "M2"], ["puklerz", "druga", "Poświęcony puklerz", "O1 S1"]) },
  mnich: { ...bezMiejsc(SPRZET.zabojca, "bron", "druga"), ...sprzet(
    ["piesci", "bron", "Okute kastety", "S1 Z1"], ["kij", "bron", "Kij pielgrzyma", "S2 K1"], ["szpon", "bron", "Pazury tygrysa", "Z2 C1"],
    ["koraliki", "druga", "Drewniane korale", "K1 Z1"], ["fiolki", "druga", "Ziołowe napary", "W1 S1"], ["plaszcz", "druga", "Szarfa mistrza", "Z1 S1"]) },
  szaman: { ...bezMiejsc(SPRZET.mag, "druga"), ...sprzet(
    ["beben", "druga", "Bęben burzy", "M2"], ["orb", "druga", "Kula z piorunem", "M1 C1"], ["czaszka", "druga", "Czaszka przodka", "M1 W1"]) },
  smoczy: { ...bezMiejsc(SPRZET.wojownik, "bron", "druga"), ...sprzet(
    ["glewia", "bron", "Smocza glewia", "S2 W1"], ["wlocznia", "bron", "Włócznia jeźdźca", "S2 C1"], ["topor", "bron", "Topór z kła", "S3 O-1"],
    ["smoczaTarcza", "druga", "Tarcza z łuski", "O2 W1"], ["sztandar", "druga", "Sztandar smoka", "S1 H1"], ["pawez", "druga", "Ciężka pawęż", "O3 Z-1"]) },
  wampir: { ...bezMiejsc(SPRZET.mag, "bron", "druga", "glowa", "zbroja"), ...sprzet(
    ["rapier", "bron", "Rapier hrabiego", "M1 W1"], ["laskaMroku", "bron", "Berło z krypty", "M2"], ["pazury", "bron", "Szpony nocy", "M1 Z1"],
    ["orb", "druga", "Kula zastygłej krwi", "M1 C1"], ["ksiega", "druga", "Kronika rodu", "M2"], ["fiolki", "druga", "Flakony z piwnicy", "W2"],
    ["diadem", "glowa", "Diadem starego rodu", "M1 C1"], ["maska", "glowa", "Maska balowa", "Z1 M1"], ["kaptur", "glowa", "Aksamitny kaptur", "W1 M1"],
    ["szata", "zbroja", "Wieczorowy surdut", "W1 M1"], ["calun", "zbroja", "Całun z krypty", "W2 K1"], ["runiczna", "zbroja", "Kirys przodków", "O2 S1"]) },
  // Odmieniec walczy gołymi łapami, więc „broń” to tylko to, co zrobiono z pazurami.
  odmieniec: { ...bezMiejsc(SPRZET.zabojca, "bron", "druga"), ...sprzet(
    ["pazury", "bron", "Ostrzone pazury", "S1 Z1"], ["pazuryJadu", "bron", "Pazury moczone w jadzie", "Z1 C1"], ["pazurySkaly", "bron", "Skamieniałe pazury", "S2 W1 Z-1"],
    ["koraliki", "druga", "Sznur cudzych kłów", "S1 H1"], ["fiolki", "druga", "Fiolki z własnym jadem", "Z1 C1"], ["czaszka", "druga", "Czaszka z legowiska", "W1 H1"]) },
});
BRONIE.krotkiLuk = BRONIE.luk;

// ---------- Wygląd ----------

Object.assign(WYGLADY, {
  lowca: ["czlowiek", { szer: 4.6, wlosy: "#a8562c", tunika: "#3f6b3a", spodnie: "#4a3a2a", plaszcz: "#2c4a2a", bron: "luk", druga: "kolczan" }],
  paladyn: ["czlowiek", { szer: 5.4, wlosy: "#e5c878", tunika: "#e8eef8", spodnie: "#5a6078", obszycie: "#f0c04a", zbroja: "uswiecona", metal: "#d8e4f4", naramienniki: "#f0c04a", plaszcz: "#2f5a9c", bron: "miecz", druga: "pawez" }],
  mnich: ["czlowiek", { szer: 5, lysy: true, tunika: "#d9782c", spodnie: "#8a3f1c", rekaw: "#e0a878", obszycie: "#f0c04a", bron: "piesci", druga: "koraliki" }],
  szaman: ["czlowiek", { szer: 4.8, szata: true, skora: "#b87a50", wlosy: "#2a2330", tunika: "#2f6f86", obszycie: "#ffe08a", glowa: "rogaty", magia: "#8fd0ff", bron: "kostur", druga: "beben" }],
  wampir: ["czlowiek", { szer: 4.7, sukno: "#4a1626", skora: "#e2d6d8", wlosy: "#eeeaf0", zaczesane: true, kielki: true, oczy: "#ff2a3a", tunika: "#241a26", spodnie: "#1a141e", obszycie: "#b81c30", buty: "#1c1618", plaszcz: "#17121a", podszewka: "#a81428", kolnierz: true, magia: "#ff3a4e", bron: "rapier", druga: "orb" }],
  odmieniec: ["czlowiek", { szer: 5.3, skora: "#8f9c78", rekaw: "#8f9c78", wlosy: "#23261f", uszy: true, kly: true, oczy: "#c8ff5a", tunika: "#4b4538", spodnie: "#38342c", obszycie: "#6b7a45", buty: "#8f9c78", bron: "pazury" }],
  smoczy: ["czlowiek", { szer: 5.8, wlosy: "#1d1826", tunika: "#7a1f2c", spodnie: "#2c2638", zbroja: "pancerz", metal: "#a8323c", naramienniki: "#ffb03b", plaszcz: "#3a1420", glowa: "rogaty", bron: "glewia", druga: "smoczaTarcza" }],
});
