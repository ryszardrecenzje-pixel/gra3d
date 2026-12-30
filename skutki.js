// Odpowiedzialność za wybory: lista czynów, więzi z ludźmi, rachunki (stałe koszty złych decyzji), pościgi i zadośćuczynienie.
// Wszystko liczy się z postac.decyzje, więc działa też w dawnych zapisach. Okno rysuje kronika.js.

// ---------- Czyny ----------

// „co=jak”: [ikona, czyn, co z tego wynikło, czy zły]. Czyn zaczyna się od „Ktoś”, bo tak czyta go Nikt, zanim zapyta: „kto to zrobił?”.
const CZYNY = {
  "kupiecDobry": ["🍯", "Ktoś oddał miód choremu dziecku orka", "Jarema pakuje ci słoiki od serca, a stary ork nosi mu skrzynie."],
  "kupiecZly": ["🌼", "Ktoś wydał starego orka straży", "Nora jest pusta. Została stokrotka na progu.", true],
  "studniaMira": ["💧", "Ktoś stanął po stronie czystej wody", "Mira sprzedaje ci taniej mikstury."],
  "studniaDobromir": ["⚒️", "Ktoś uznał, że broń jest ważniejsza od wody", "Ulepszanie jest tańsze. Woda w studni dalej rdzawa.", true],
  "studniaRazem": ["🤝", "Ktoś pogodził Mirę z Dobromirem", "Zbudowali filtr i oboje dają ci zniżkę."],
  "mostMyto": ["🪙", "Ktoś kazał pobierać opłaty za most", "Biedniejsi chodzą naokoło, przez las.", true],
  "mostHela": ["🌉", "Ktoś nazwał most imieniem małej Heli", "Hela nigdy tego nie zapomniała."],
  "wilkZyje": ["🐺", "Ktoś ocalił białego wilka", "Sawa poluje teraz we dwoje."],
  "wilkMartwy": ["🏹", "Ktoś kazał Sawie strzelić", "Wilk nie żyje, a Sawa mało mówi.", true],
  "piskle=przygarniete": ["🐉", "Ktoś przygarnął smocze pisklę", "Rośnie przy tobie i cię broni."],
  "piskle=wolne": ["🐉", "Ktoś wypuścił smocze pisklę w góry", "Smoki pamiętają długo."],
  "piskle=zabite": ["🥚", "Ktoś zabił smocze pisklę", "Jego matka cię szuka.", true],
  "spiacy=obudzeni": ["❄️", "Ktoś obudził śpiących w lodzie", "Północ zna twoje kroki."],
  "spiacy=spia": ["❄️", "Ktoś obiecał śpiącym, że wróci", "Obietnica została dotrzymana."],
  "korona=rozbita": ["👑", "Ktoś rozbił koronę i oddał ludziom głosy", "Na Północy jest teraz bardzo głośno."],
  "korona=oddana": ["👑", "Ktoś oddał Królowi jego głos", "Bogumił mówi od rana do nocy."],
  "korona=zalozona": ["👑", "Ktoś założył koronę Króla Ciszy", "Daje siłę, a ludzie przy tobie szepczą.", true],
  "korona=zdjeta": ["👑", "Ktoś zdjął koronę z własnej woli", "Głosy wróciły do domów. Późno, ale wróciły."],
  "wojnaStron=rozejm": ["🏳️", "Ktoś pogodził trzy strony", "Na skrzyżowaniu stoi karczma zamiast chorągwi."],
  "wojnaStron=zwyciestwo": ["🚩", "Ktoś dokończył wojnę trzech stron siłą", "Została jedna chorągiew i dwie puste.", true],
  "slowo=jeszcze": ["💬", "Ktoś wybrał ostatnie słowo świata: „jeszcze”", "Świat trwa dalej, z bałaganem w kuchni."],
  "slowo=przepraszam": ["💬", "Ktoś wybrał ostatnie słowo świata: „przepraszam”", "Umarli zasnęli pogodzeni."],
  "slowo=dziekuje": ["💬", "Ktoś wybrał ostatnie słowo świata: „dziękuję”", "Psy mają się świetnie."],
  "iskra=niebo": ["✨", "Ktoś pozwolił Iskrze wrócić na niebo", "Mruga dwa razy, kiedy patrzysz."],
  "iskra=zostala": ["✨", "Ktoś poprosił Iskrę, żeby została", "Na niebie jest puste miejsce, a w domu pełne."],
  "iskra=imiona": ["⭐", "Ktoś zapalił na niebie siedemnaście imion", "Dzieci czytają je na głos."],
  "arksi=imie": ["🪞", "Ktoś dał odbiciu własne imię", "Zorza lubi kisiel i pisze długie listy."],
  "arksi=razem": ["🪞", "Ktoś połączył dwa światła w jedno", "Iskra pamięta teraz dwa dzieciństwa."],
  "arksi=siostry": ["🪞", "Ktoś posadził trzy siostry obok siebie", "Nadal się kłócą, która zaczęła."],
  "arksi=rozbita": ["🪞", "Ktoś rozbił taflę, a w niej Arksi", "W każdym lustrze coś się spóźnia.", true],
  "arksi=sklejona": ["🪞", "Ktoś pozbierał rozbite lustro", "Arksi ma rysy i mówi, że tak jest ciekawiej."],
  "dzwon=sam": ["🔔", "Ktoś stanął obok Olka, kiedy się przyznał", "Olek uczy się u dzwonnika."],
  "dzwon=doniesienie": ["🔔", "Ktoś powiedział za Olka, co zrobił", "Prawda wyszła, ale nie jego ustami."],
  "dzwon=nikt": ["🔔", "Ktoś pozwolił, żeby za Olka zapłacił dzwonnik", "Dzwon bije teraz bez opieki.", true],
  "dzwon=naprawiony": ["🔔", "Ktoś przyprowadził starego dzwonnika z powrotem", "Klucze znowu wiszą na swoim haczyku."],
  "drugie=wraca": ["🚪", "Ktoś zostawił drzwi do drugiego Rozdroża otwarte", "Słychać stamtąd kury."],
  "drugie=razem": ["👟", "Ktoś zabrał ze sobą tego, kto przespał tamtą noc", "Pyta o wszystko."],
  "drugie=zamkniete": ["🚪", "Ktoś zamknął drzwi do drugiego Rozdroża", "Czasem coś puka od spodu.", true],
  "wiatr=ladowanie": ["🌬️", "Ktoś pomógł Halnemu odstawić domy", "Halny wreszcie odpoczywa."],
  "wiatr=mlyny": ["🌬️", "Ktoś rozłożył ciężar Halnego na wszystkich", "W Kotwicy każdy ma swój łańcuch."],
  "wiatr=oddech": ["🌬️", "Ktoś zawołał wszystkich, których głosy niósł wiatr", "Wyspy trzymają się same."],
  "wiatr=sila": ["🌪️", "Ktoś zabrał Halnemu oddech", "Teraz to ty masz pełne ręce.", true],
  "wiatr=oddany": ["🌬️", "Ktoś oddał Halnemu oddech", "Domy, które odpłynęły, wracają po jednym."],
  "jajko=sam": ["🥚", "Ktoś dodał Tymkowi odwagi", "W czwartki Tymek wysiaduje burze."],
  "jajko=nikt": ["🥚", "Ktoś powiedział, że jajko stłukł nikt", "Od tamtej pory Nikt ma ręce.", true],
  "umowa=przyjeta": ["📄", "Ktoś podpisał umowę z Nikim", "Nikt cię nie ściga. Nikt cię też nie pamięta.", true],
  "umowa=zerwana": ["📄", "Ktoś zerwał umowę z Nikim", "Ludzie znowu cię pamiętają. Wszystko pamiętają."],
  "umowa=odrzucona": ["📄", "Ktoś odmówił Nikomu", "Twoje czyny zostały twoje."],
  "nikt=imie": ["🧒", "Ktoś dał Nikomu imię", "Ktoś podlewa teraz kwiaty w Kotwicy."],
  "nikt=wolny": ["🧒", "Ktoś pozwolił Nikomu odejść", "Szuka miejsca przy ogniu."],
  "nikt=koniec": ["🔥", "Ktoś spalił płaszcz Nikogo", "Od tej pory każda wina ma imię."],
};
const czynyPostaci = () => Object.entries(CZYNY).filter(([k]) => bylo(k)).map(([k, [ikona, czyn, skutek, zly]]) => ({ klucz: k.replace("=", "-"), ikona, czyn, skutek, zly: Boolean(zly) }));

// ---------- Więzi ----------

// Suma śladów. Od progu „bliska” działa stała premia, a przy ujemnej więzi jej koszt.
const WIEZ = { bliska: 3, zerwana: -2, maks: 5 };
const WIEZI = {
  iskra: { nazwa: "Iskra", ikona: "✨", dobrze: { zycieProc: 0.04, obrazenia: 0.03 }, zle: { zycieProc: -0.03 }, slady: { "powitanie=cieplo": 1, "powitanie=zart": 1, "piskle=przygarniete": 1, "piskle=wolne": 1, "piskle=zabite": -2, "iskra1=cieplo": 1, "iskra1=pytanie": 1, "iskra2=cieplo": 1, "iskra2=pytanie": 1, "iskra2=chlod": -1, "iskra3=cieplo": 1, "iskra4=cieplo": 1, "iskra5=cieplo": 1, "iskra6=cieplo": 1, "arksi=rozbita": -3, "korona=zalozona": -1 } },
  bogna: { nazwa: "Sołtys Bogna", ikona: "🪵", dobrze: { zdobycz: 0.05 }, zle: { zdobycz: -0.04 }, slady: { "spiacy=obudzeni": 1, "korona=rozbita": 2, "korona=oddana": 2, "korona=zdjeta": 2, "korona=zalozona": -3, "wojnaStron=rozejm": 1, "wojnaStron=zwyciestwo": -1, "mostMyto": -1, "drugie=wraca": 1, "kupiecDobry": 1 } },
  mira: { nazwa: "Zielarka Mira", ikona: "🌿", dobrze: { leczenieProc: 0.01, zycieProc: 0.02 }, zle: { zycieProc: -0.02 }, slady: { "studniaMira": 3, "studniaRazem": 3, "studniaDobromir": -2, "kupiecDobry": 1 } },
  dobromir: { nazwa: "Kowal Dobromir", ikona: "⚒️", dobrze: { pancerz: 0.01, obrazenia: 0.02 }, zle: { pancerz: -0.01 }, slady: { "studniaDobromir": 2, "studniaRazem": 3, "studniaMira": 0, "mostGniewko": 1, "nikt=imie": 1 } },
  sawa: { nazwa: "Tropicielka Sawa", ikona: "🏹", dobrze: { krytyk: 0.02 }, zle: { celnosc: -0.02 }, slady: { "wilkZyje": 3, "wilkMartwy": -3, "piskle=wolne": 1, "piskle=zabite": -1 } },
  hela: { nazwa: "Hela z Rozdroża", ikona: "✉️", dobrze: { zdobycz: 0.05 }, zle: { zdobycz: -0.03 }, slady: { "mostHela": 1, "mostMyto": -1, "list2=prawda": 2, "list2=bajka": 1, "list2=cisza": -1, "dzwon=sam": 1, "dzwon=nikt": -1, "drugie=wraca": 1, "drugie=razem": 1, "drugie=zamkniete": -2, "arksi=rozbita": -1 } },
  tymek: { nazwa: "Tymek od latawca", ikona: "🪁", dobrze: { unik: 0.01, zycieProc: 0.02 }, zle: { zycieProc: -0.02 }, slady: { "jajko=sam": 2, "jajko=ja": 1, "jajko=nikt": -1, "wiatr=ladowanie": 1, "wiatr=mlyny": 1, "wiatr=oddech": 1, "wiatr=sila": -3, "wiatr=oddany": 1, "nikt=imie": 1, "umowa=odrzucona": 1 } },
};
// Po umowie z Nikim pamięta cię tylko Iskra i Tymek.
const zapomniany = (kto) => bylo("umowa=przyjeta") && !["iskra", "tymek"].includes(kto);
const wiez = (kto) => (zapomniany(kto) ? 0 : ogranicz(Object.entries(WIEZI[kto].slady).reduce((s, [k, n]) => s + (bylo(k) ? n : 0), 0), -WIEZ.maks, WIEZ.maks));
const stanWiezi = (n) => (n >= WIEZ.bliska ? "dobrze" : n <= WIEZ.zerwana ? "zle" : "");
function kafleWiezi() {
  return Object.entries(WIEZI).filter(([, w]) => Object.keys(w.slady).some(bylo)).map(([id, w]) => {
    const n = wiez(id), stan = stanWiezi(n);
    return el("div", "", "kafel" + (stan === "dobrze" ? " mam" : ""), [el("strong", `${w.ikona} ${w.nazwa}`), el("small", n > 0 ? "❤️".repeat(n) : n < 0 ? "💔".repeat(-n) : "🤍"),
      el("small", zapomniany(id) ? "Nie pamięta cię." : stan === "dobrze" ? "Ufa ci." : stan === "zle" ? "Trzyma się od ciebie z daleka." : n >= 0 ? "Jeszcze cię poznaje." : "Ma do ciebie żal."), stan ? el("small", opisRodzajow(w[stan]), stan === "dobrze" ? "nagroda" : "brak") : null]);
  });
}

// ---------- Rachunki ----------

// kiedy: decyzja, po: loch, po którym przychodzi rachunek, cena: stały koszt, drozej: ceny w miastach, lowca: kto cię ściga, dar: jednorazowy prezent za dobry uczynek.
const SKUTKI_WYBOROW = {
  ork: { kiedy: "kupiecZly", po: "jaskinia", nazwa: "Stokrotka", ikona: "🌼", stan: "Mała orczyca czeka na dziadka. Ludzie schodzą ci z oczu.", cena: { zdobycz: -0.04 }, scena: () => [
    ["", "Na środku drogi stoi bardzo mała orczyca. Kaszle. W ręku trzyma pusty słoik."], ["Mała orczyca", "Dziadek poszedł z ludźmi w hełmach. Powiedział, że zaraz wróci. Ile to jest „zaraz”?"], wyborNaprawy("ork")] },
  studnia: { kiedy: "studniaDobromir", po: "twierdza", nazwa: "Rdzawa woda", ikona: "🪣", stan: "Dzieci w Rozdrożu znowu chorują od wody.", cena: { zycieProc: -0.02 }, scena: () => [
    ["Zielarka Mira", "Siedmioro dzieci od niedzieli. Gotuję wodę, ale nie nadążam. Nie przyszłam z pretensjami. Przyszłam powiedzieć, bo ktoś powinien to wiedzieć."], ["Kowal Dobromir", "Miecze mam gotowe. Świetne. Tylko nie mogę spać."], wyborNaprawy("studnia")] },
  smok: { kiedy: "piskle=zabite", po: "twierdza", nazwa: "Matka szuka", ikona: "🐲", stan: "Smoczyca krąży nad krainami i czasem cię znajduje.", cena: { zycieProc: -0.03 }, lowca: { wrog: "smok", imie: "Smoczyca, która szuka", krzyk: "Zapach skorupy wciąż jest na twoich rękach." }, scena: () => [
    ["", "Cień przesuwa się po ziemi, choć niebo jest czyste. Wraca. Znowu wraca."], ["Smoczyca", "Leciałam trzy lata, żeby zobaczyć, jak się wykluwa. Znalazłam skorupę. Skorupa pachnie tobą."], ["Iskra", "Nie wiem, co jej powiedzieć. Ty wiesz?"], wyborNaprawy("smok")] },
  korona: { kiedy: "korona=zalozona", po: "wydmy", nazwa: "Korona szepcze", ikona: "👑", stan: "Kupcy boją się targować i podnoszą ceny o 10%. W nocy korona mówi cudzymi głosami.", cena: { zycieProc: -0.04 }, drozej: 0.1, scena: () => [
    ["", "Budzisz się i słyszysz piosenkę. To ktoś śpiewa dziecku na dobranoc, tylko że ten ktoś jest w koronie i nie może przestać."], ["Sołtys Bogna", "Ludzie pytają, czy wolno im mówić. Pytają MNIE. Szeptem. Myślałam, że to już mamy za sobą."], wyborNaprawy("korona")] },
  lustro: { kiedy: "arksi=rozbita", po: "gniazdaBurz", nazwa: "Okruchy", ikona: "🪞", stan: "Z rozbitej tafli wyszło coś, co ma twoją twarz, i chodzi za tobą.", cena: { unik: -0.03 }, lowca: { wrog: "odbity", imie: "Twoje odbicie", krzyk: "Podnosisz rękę. Ono nie podnosi." }, scena: () => [
    ["", "Myjesz twarz w kałuży. Odbicie nie zmywa krwi. Patrzy i czeka, aż skończysz."], ["Twoje odbicie", "Rozbić jest łatwo. Każdy kawałek dalej wszystko widzi."], wyborNaprawy("lustro")] },
  dzwon: { kiedy: "dzwon=nikt", po: "tafla", nazwa: "Klucze dzwonnika", ikona: "🔔", stan: "Stary dzwonnik płaci za cudzą winę, a morze oddaje mniej skarbów.", cena: { zdobycz: -0.04 }, scena: () => [
    ["", "Pod ścianą dzwonnicy siedzi stary człowiek. Kiedy dzwon bije, porusza palcami, jakby ciągnął linę."], ["Dzwonnik z Podzwonia", "Czterdzieści lat i jedna noc, której nie pamiętam. Musiałem wtedy zasnąć. No bo kto inny?"], wyborNaprawy("dzwon")] },
  drugie: { kiedy: "drugie=zamkniete", po: "gniazdaBurz", nazwa: "Pukanie od spodu", ikona: "🚪", stan: "Nocą słyszysz kroki od łóżka do progu i z powrotem.", cena: { obrazenia: -0.03 }, scena: () => [
    ["", "Trzy stuknięcia pod podłogą. Cisza. Trzy stuknięcia. Ktoś tam nauczył się pukać i nie wie, że trzeba jeszcze poczekać na odpowiedź."], ["Iskra", "Wiesz, kto to. Ja też wiem."], wyborNaprawy("drugie")] },
  wiatr: { kiedy: "wiatr=sila", po: "okoCyklonu", nazwa: "Pełne ręce", ikona: "🌪️", stan: "Cudzy oddech ciąży. Ręce drżą, kiedy nikt nie patrzy.", cena: { zycieProc: -0.05, pancerz: -0.02 }, scena: () => [
    ["Tymek od latawca", "Wczoraj odpłynęła wyspa z huśtawką. Ta, na której zawsze… Nie wszystkie były puste, wiesz?"], ["", "Próbujesz ją przywołać. Wiatr słucha. Ale żeby trzymać jedną rzecz, trzeba puścić inną. I tak w kółko."], wyborNaprawy("wiatr")] },
  // Dobre uczynki też wracają.
  miod: { kiedy: "kupiecDobry", po: "jaskinia", dar: { mikstury: 4 }, scena: () => [["", "Na drodze stoi mała orczyca z ogromną skrzynią. Nie kaszle. Skrzynia jest od niej większa."], ["Mała orczyca", "Dziadek mówi, że mam to oddać i ładnie dygnąć. Dygnę, jak odłożę. To jest od pana Jaremy, od dziadka i jedna stokrotka jest ode mnie."]] },
  polnoc: { kiedy: "spiacy=obudzeni", po: "biblioteka", dar: { mikstury: 3, esencja: 4 }, scena: () => [["", "Zza zaspy wychodzą trzy osoby w za dużych futrach. Nie mają głosu, więc machają. Potem jedna z nich gwiżdże, bardzo nieczysto, i wszystkie się śmieją bez dźwięku."], ["Iskra", "To ci z lodu! Ten z lewej ćwiczył gwizdanie przez sen. Mają coś dla ciebie."]] },
  bogumil: { kiedy: ["korona=rozbita", "korona=oddana"], po: "wydmy", dar: { mikstury: 5 }, scena: () => [["", "Paczka przyszła z Północy i jest jeszcze ciepła. W środku: dwanaście bułek i list na czternaście stron."], ["Król Ciszy", "„Piekę! Nikt mi nie powiedział, że ciasto trzeba UGNIATAĆ. Sto lat złości i wreszcie jest gdzie ją położyć. Jedz, póki ciepłe. Bogumił”."]] },
};
const zapadlo = (kiedy) => [kiedy].flat().some(bylo);
const rachunekCzynny = (id) => { const s = SKUTKI_WYBOROW[id]; return Boolean(s.cena && zapadlo(s.kiedy) && postac.widziane["skutek-" + id] && !postac.decyzje["splata-" + id] && !bylo("umowa=przyjeta")); };
const czynneRachunki = () => Object.keys(SKUTKI_WYBOROW).filter(rachunekCzynny);
const drozejZaWybory = () => (postac && !odlozonaPostac ? 1 + czynneRachunki().reduce((s, id) => s + (SKUTKI_WYBOROW[id].drozej || 0), 0) : 1);
ZRODLA_PREMII.push((dodaj) => {
  if (odlozonaPostac) return;
  for (const id of czynneRachunki()) dodaj(SKUTKI_WYBOROW[id].cena);
  for (const [id, w] of Object.entries(WIEZI)) { const stan = stanWiezi(wiez(id)); if (stan) dodaj(w[stan]); }
  dodaj({ zdjeta: { zycieProc: 0.05 } }[postac.decyzje.korona] || {});
  dodaj({ sklejona: { zycieProc: 0.06 } }[postac.decyzje.arksi] || {});
  dodaj({ oddany: { zycieProc: 0.07 } }[postac.decyzje.wiatr] || {});
});
for (const [id, s] of Object.entries(SKUTKI_WYBOROW)) SCENY["skutek-" + id] = s.scena;

let naprawiane = null; // rachunek przyjęty w trwającej scenie, zadanie rusza zaraz po niej
function wyborNaprawy(id) {
  return { wybor: [
    ["„To moja wina. Naprawię to”", () => { naprawiane = id; }, [["", "Tego nie da się cofnąć. Ale można przestać udawać, że to nic."]]],
    ["„Teraz nie mogę”", () => {}, [["", "Rachunek zostaje otwarty. Znajdziesz go w Kronice, kiedy przyjdzie pora."]]],
    ["„Nie żałuję”", () => {}, [["", "Może i tak. Świat i tak to zapisał."]]]] };
}
function kafleRachunkow() {
  return czynneRachunki().map((id) => {
    const s = SKUTKI_WYBOROW[id], r = ROZDZIALY["s-" + id], trwa = rozdzialTrwa("s-" + id), daleko = !krainaOtwarta(r.kraina);
    return el("div", "", "kafel", [el("strong", `${s.ikona} ${s.nazwa}`), el("small", s.stan), el("small", opisRodzajow(s.cena), "brak"), trwa ? listaCelowRozdzialu("s-" + id) : null, trwa || daleko ? null : el("div", "", "rzad", [guzik("Weź to na siebie", () => { zamknijOkno(); zacznijRozdzial("s-" + id); }, bohater.wWalce || miejsce.rodzaj !== "kraina", "glowny")])]);
  });
}

// ---------- Rachunki przychodzą w świecie ----------

const POSCIG = { odstep: 200, szansa: 0.4, przerwa: 20 }; // sekundy między scenami, szansa pościgu przy wejściu do krainy, minuty przerwy po starciu
let skutekOd = 40;
function ruszSkutki(dt) {
  if (naprawiane) { const id = naprawiane; naprawiane = null; if (!stanRozdzialu("s-" + id)) return zacznijRozdzial("s-" + id); }
  if (bylo("umowa=przyjeta") || podopieczny) return;
  if ((skutekOd -= dt) <= 0 && !postac.kolejka.length) {
    skutekOd = POSCIG.odstep;
    const id = Object.keys(SKUTKI_WYBOROW).find((x) => { const s = SKUTKI_WYBOROW[x]; return !postac.widziane["skutek-" + x] && zapadlo(s.kiedy) && postac.ukonczone[s.po] && !postac.decyzje["splata-" + x]; });
    if (id) { zaplanujScene("skutek-" + id); const { dar } = SKUTKI_WYBOROW[id]; if (dar) dajDarWdziecznosci(dar); przeliczPostac(); }
  }
  ruszPoscig(dt);
}
function dajDarWdziecznosci({ mikstury = 0, esencja = 0 }) {
  postac.mikstury += mikstury; if (esencja) dodajMaterial("esencja", esencja);
  dziennik(`Prezent za dobry uczynek: mikstury +${mikstury}`, "#8fe08a");
}
// Raz na pobyt w krainie, tylko poza miastem i nie w trakcie walki.
function ruszPoscig(dt) {
  if (miejsce.poscig === undefined) {
    const kto = czynneRachunki().filter((id) => SKUTKI_WYBOROW[id].lowca && Date.now() - (postac.poscigi?.[id] || 0) > POSCIG.przerwa * 60000);
    miejsce.poscig = kto.length && Math.random() < POSCIG.szansa ? { id: losowy(kto), za: 30 + Math.random() * 60 } : null;
  }
  const p = miejsce.poscig;
  if (!p || wBezpiecznym() || bohater.wWalce || (p.za -= dt) > 0) return;
  const { lowca } = SKUTKI_WYBOROW[p.id], s = miejsce.strefy.slice().sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater))[0];
  for (let i = 0; i < 24; i++) {
    const a = Math.random() * 6.3, x = bohater.x + Math.sin(a) * 17, z = bohater.z + Math.cos(a) * 17;
    if (!wolneMiejsce(x, z, 2) || Math.hypot(x, z) < SWIAT.miasto + 6) continue;
    const w = dodajWroga(lowca.wrog, x, z, Math.max(5, Math.min(postac.poziom, s.poziom + 4)), { rodzaj: "elita", sila: 1.5 });
    w.nazwa = lowca.imie; w.poSmierci = () => { (postac.poscigi ||= {})[p.id] = Date.now(); zapiszGre(); };
    rozprysnij(x, w.y + 1, z, "mrok", 40); rozzlosc(w, bohater); zagrajDzwiek("sztuczka"); oglos(lowca.imie, lowca.krzyk);
    miejsce.poscig = null;
    return;
  }
  p.za = 5;
}

// ---------- Zadośćuczynienie ----------

const DZWONNIK = ["czlowiek", { szer: 5, wlosy: "#d8d4e4", broda: "#d8d4e4", tunika: "#4a5a6a", brzuch: "#8a7a5a", bron: "kij" }];
Object.assign(WYGLADY, { dzwonnikStary: DZWONNIK });
Object.assign(OSOBY_SCEN, { Smoczyca: () => WYGLADY.smok, "Mała orczyca": () => WYGLADY.ork, "Twoje odbicie": () => wygladBohatera(odlozonaPostac || postac), "Dzwonnik z Podzwonia": DZWONNIK });
const naprawa = (id, kraina, nazwa, pytanie, wstep, cele, koniec, poKoncu) => { ROZDZIALY["s-" + id] = { splata: id, kraina, nazwa, pytanie, skrot: "", poKoncu, etapy: [{ scena: () => wstep, cele }, { scena: () => koniec }] }; };
naprawa("ork", "poludnie", "Ile to jest „zaraz”", "Czy da się oddać komuś dziadka?",
  [["", "Straż trzyma starego orka przy krypcie i każe mu nosić kamienie. Nikt nie pamięta za co."]], [eskorta("krypta", "stary ork", "ork"), zbierz("jaskinia", 5, "Rumianek na kaszel", "🌿")],
  [["Mała orczyca", "Dziadku! „Zaraz” to jest strasznie długo!"], ["", "Stary ork patrzy na ciebie ponad jej głową. Nie dziękuje. Kiwa głową, jeden raz. To i tak więcej, niż się należy."]]);
naprawa("studnia", "poludnie", "Filtr z piasku i węgla", "Ile wiader ma jeden błąd?",
  [["Zielarka Mira", "Węgiel, piasek i dużo rąk. Mogliśmy to zrobić od razu, wiesz?"], ["Kowal Dobromir", "Wiem. Kopię."]], [zbierz("kuznia", 7, "Kawałek węgla drzewnego", "🪨"), zbierz("swiatynia", 5, "Garść czystego piasku", "⚪")],
  [["", "Pierwsze wiadro jest mętne. Drugie też. Trzecie wypijasz na oczach wszystkich."], ["Zielarka Mira", "Teraz dobrze. Teraz naprawdę dobrze."]], () => { zapomnij("studniaDobromir"); pamietaj("studniaRazem", true); });
naprawa("smok", "poludnie", "Skorupa", "Co można oddać komuś, komu zabrano wszystko?",
  [["Smoczyca", "Nie zwrócisz mi go. Ale skorupa leży rozrzucona po twierdzy i depczą po niej szczury. Pozbieraj ją. Na kolanach."]], [zbierz("twierdza", 9, "Kawałek smoczej skorupy", "🌰"), odlamek("twierdza", 1)],
  [["", "Składasz skorupę kawałek po kawałku. Brakuje jednego. Zawsze będzie brakować jednego."], ["Smoczyca", "Nie wybaczam. Zapamiętaj to dobrze. Ale przestaję szukać."], ["Iskra", "Niektórych rzeczy nie da się naprawić. A jednak dobrze, że tu przyszliśmy."]]);
naprawa("korona", "polnoc", "Zdejmij ją kiedyś", "Czy oddasz coś, co daje ci siłę?",
  [["Iskra", "Prosiłam cię wtedy: kiedyś ją zdejmij. To jest to „kiedyś”?"], ["", "Korona robi się ciężka, jeszcze zanim jej dotkniesz."]], [slady("tron", "Schody do tronu", ["Pierwszy stopień. Głos z korony: „Zostaw mnie. Przydam ci się”.", "Drugi stopień. Głos z korony: „Bez nas będziesz nikim”.", "Trzeci stopień. Bardzo cichy głos, dziecięcy: „Ja bym już chciała do domu”."]), wrog("kat", 4)],
  [["", "Zdejmujesz koronę. Boli jak zdejmowanie bandaża. Głosy wychodzą powoli, nieufnie, a każdy dotyka po drodze twojego policzka."], ["Król Ciszy", "Mnie to zajęło sto lat. Tobie poszło szybciej. Bułkę?"]], () => pamietaj("korona", "zdjeta"));
naprawa("lustro", "glebia", "Kawałek po kawałku", "Czy ktoś rozbity może być jeszcze cały?",
  [["Iskra", "Jeśli każdy kawałek dalej wszystko widzi, to znaczy, że ona gdzieś tam jest. W kawałkach. Ale jest. Pozbieramy ją?"]], [zbierz("tafla", 10, "Okruch lustra", "🌙"), odlamek("tafla", 1), wrog("odbity", 6)],
  [["Arksi", "Au. Au, au, au. …Kto tak posklejał? Mam nos z boku."], ["Iskra", "Przepraszamy. Za nos i za wszystko."], ["Arksi", "Mam teraz rysy. W każdej widać co innego. Wiecie co? Pierwszy raz nie jestem podobna do nikogo."], ["", "Podnosi rękę. Pierwsza. Długo na ciebie patrzy, zanim nią pomacha."]], () => pamietaj("arksi", "sklejona"));
naprawa("dzwon", "glebia", "Czterdzieści lat i jedna noc", "Kto odda dzwonnikowi klucze?",
  [["Olek z Podzwonia", "Ja mu powiem. Tylko niech ktoś go przyprowadzi, bo jak będę szedł sam, to nie dojdę."]], [eskorta("rafa", "stary dzwonnik", "dzwonnikStary"), odlamek("rafa", 1)],
  [["Olek z Podzwonia", "To ja. Nie pan. Nigdy pan nie zasnął."], ["Dzwonnik z Podzwonia", "Nie zasnąłem…"], ["", "Powtarza to kilka razy. Potem prostuje plecy, jeden kręg po drugim, i bierze klucze."]], () => pamietaj("dzwon", "naprawiony"));
naprawa("drugie", "glebia", "Zapukaj z tej strony", "Czy można otworzyć drzwi, które się samemu zamknęło?",
  [["", "Drzwi na dnie zarosły muszlami. Klucz leży gdzieś w kawałkach, a od środka dalej słychać pukanie."]], [zbierz("tafla", 6, "Kawałek klucza", "🗝️"), wrog("zwierciadlany", 4)],
  [[TAMTEN, "Ktoś otworzył. To chyba nie przesłyszenie. Czekaj, tylko zawiążę buty."], ["Ty", "Poczekam."]], () => pamietaj("drugie", "wraca"));
naprawa("wiatr", "wyspy", "Oddaj oddech", "Jak długo można trzymać cudzy oddech?",
  [["Iskra", "Mówiłam, że będę ci przypominać o odpoczynku. No to przypominam. Oddajmy to."], ["Halny", "Nie umiem już złapać powietrza. Ale mogę poczekać. W czekaniu jestem dobry."]], [odlamek("okoCyklonu"), wrog("podmuch", 10)],
  [["", "Robisz wydech. Długi, najdłuższy w życiu. Chmury rozchodzą się na boki."], ["Halny", "…O. Jest. Pachnie sianem. Dziękuję, że oddajesz."], ["Tymek od latawca", "Wraca! Wyspa z huśtawką! Machają z niej!"]], () => pamietaj("wiatr", "oddany"));
