// Specjalizacje (na 10. i 20. poziomie) i biegłości rosnące od stylu walki.

const ROZWOJ = { poziomy: [10, 20], punkty: [4, 6], uzycia: 60 }; // punkty: tyle w drodze do specjalizacji i do arcymistrza. Biegłość n wymaga uzycia × n².

// Kolejność jak drogi w drzewku. premie: pierwszy stopień. mistrz: drugi stopień tej samej drogi. polaczenia "0-1": nazwa postaci łączącej drogi.
const SPECJALIZACJE = {
  wojownik: { drogi: [
    { nazwa: "Rzeźnik", premie: { obrazenia: 0.12, pancerz: -0.03 }, arcy: "Pan wojny", mistrz: { obrazenia: 0.12, mnoznikKrytyka: 0.4 } },
    { nazwa: "Strażnik", premie: { pancerz: 0.06, zycieProc: 0.08 }, arcy: "Żywy bastion", mistrz: { zycieProc: 0.15, kolce: 0.3 } },
    { nazwa: "Krzyżowiec", premie: { zMagii: 0.25, leczenieProc: 0.03 }, arcy: "Święty mściciel", mistrz: { zMagii: 0.4, wampiryzm: 0.05 } },
    { nazwa: "Czempion", premie: { zastraszenie: 0.06, energia: 15 }, arcy: "Legenda areny", mistrz: { zastraszenie: 0.05, obrazenia: 0.12, zdobycz: 0.2 } },
  ], polaczenia: { "0-1": "Stalowy barbarzyńca", "0-2": "Inkwizytor", "0-3": "Krwawy gladiator", "1-2": "Templariusz", "1-3": "Dowódca gwardii", "2-3": "Święty czempion" } },
  zabojca: { drogi: [
    { nazwa: "Egzekutor", premie: { krytyk: 0.07, zycieProc: -0.04 }, arcy: "Dłoń śmierci", mistrz: { krytyk: 0.06, mnoznikKrytyka: 0.5 } },
    { nazwa: "Widmo", premie: { unik: 0.06, kontra: 0.15 }, arcy: "Nieuchwytny", mistrz: { unik: 0.06, kontra: 0.3, obrazenia: 0.06 } },
    { nazwa: "Alchemik jadów", premie: { zatrucie: 0.1, oslabienie: 0.05 }, arcy: "Władca trucizn", mistrz: { zatrucie: 0.1, mocTrucizny: 0.5 } },
    { nazwa: "Szczęściarz", premie: { zdobycz: 0.2, wampiryzm: 0.04 }, arcy: "Król złodziei", mistrz: { zdobycz: 0.3, wampiryzm: 0.05, obrazenia: 0.08 } },
  ], polaczenia: { "0-1": "Nocny łowca", "0-2": "Żądło", "0-3": "Najemnik", "1-2": "Mglisty wąż", "1-3": "Iluzjonista", "2-3": "Truciciel z dworu" } },
  mag: { drogi: [
    { nazwa: "Piromanta", premie: { obrazenia: 0.12, zycieProc: -0.04 }, arcy: "Pan płomieni", mistrz: { obrazenia: 0.12, mnoznikKrytyka: 0.4 } },
    { nazwa: "Kriomanta", premie: { pancerz: 0.05, mnoznikCiosu: 0.2 }, arcy: "Serce zimy", mistrz: { zycieProc: 0.12, mnoznikCiosu: 0.4 } },
    { nazwa: "Czarnoksiężnik", premie: { wampiryzm: 0.04, zatrucie: 0.05 }, arcy: "Pożeracz dusz", mistrz: { wampiryzm: 0.05, mocTrucizny: 0.5, obrazenia: 0.05 } },
    { nazwa: "Runiczny rycerz", premie: { zSily: 0.25, kolce: 0.1 }, arcy: "Arcymag wojny", mistrz: { zSily: 0.4, pancerz: 0.05 } },
  ], polaczenia: { "0-1": "Mistrz żywiołów", "0-2": "Demonolog", "0-3": "Ognisty rycerz", "1-2": "Mroźny lisz", "1-3": "Lodowy strażnik", "2-3": "Mroczny templariusz" } },
  nekromanta: { drogi: [
    { nazwa: "Kościany pan", premie: { slugaAtak: 0.15, slugaZycie: 0.2 }, arcy: "Król umarłych", mistrz: { slugaAtak: 0.25, slugaZycie: 0.3 } },
    { nazwa: "Żniwiarz", premie: { leczenieProc: 0.04, zastraszenie: 0.04 }, arcy: "Pasterz dusz", mistrz: { wampiryzm: 0.05, zycieProc: 0.15 } },
    { nazwa: "Siewca zarazy", premie: { zatrucie: 0.08, oslabienie: 0.05 }, arcy: "Czwarty jeździec", mistrz: { zatrucie: 0.08, mocTrucizny: 0.5 } },
    { nazwa: "Krwawy mag", premie: { obrazenia: 0.13, zycieProc: -0.05 }, arcy: "Pan krwi", mistrz: { obrazenia: 0.12, krytyk: 0.06 } },
  ], polaczenia: { "0-1": "Strażnik krypty", "0-2": "Dżumowy grabarz", "0-3": "Rzeźbiarz ciał", "1-2": "Szeptacz śmierci", "1-3": "Wampir", "2-3": "Skażona krew" } },
  lowca: { drogi: [
    { nazwa: "Snajper", premie: { krytyk: 0.07, zycieProc: -0.04 }, arcy: "Oko śmierci", mistrz: { krytyk: 0.05, mnoznikKrytyka: 0.5 } },
    { nazwa: "Łucznik burzy", premie: { obrazenia: 0.08, energia: 15 }, arcy: "Władca ulewy", mistrz: { obrazenia: 0.12, mnoznikCiosu: 0.4 } },
    { nazwa: "Traper", premie: { zatrucie: 0.08, zdobycz: 0.12 }, arcy: "Król kniei", mistrz: { mocTrucizny: 0.5, oslabienie: 0.08 } },
    { nazwa: "Zwiadowca", premie: { unik: 0.06, kontra: 0.15 }, arcy: "Duch puszczy", mistrz: { unik: 0.05, obrazenia: 0.12 } },
  ], polaczenia: { "0-1": "Burzowy strzelec", "0-2": "Cichy myśliwy", "0-3": "Sokół", "1-2": "Jadowity deszcz", "1-3": "Jeździec wichru", "2-3": "Leśny upiór" } },
  paladyn: { drogi: [
    { nazwa: "Rycerz światła", premie: { obrazenia: 0.12 }, arcy: "Miecz niebios", mistrz: { obrazenia: 0.12, mnoznikKrytyka: 0.4 } },
    { nazwa: "Obrońca wiary", premie: { pancerz: 0.06, zycieProc: 0.08 }, arcy: "Tarcza świata", mistrz: { zycieProc: 0.15, kolce: 0.3 } },
    { nazwa: "Szafarz łaski", premie: { leczenieProc: 0.04, wampiryzm: 0.03 }, arcy: "Żywy święty", mistrz: { wampiryzm: 0.05, zycieProc: 0.12 } },
    { nazwa: "Sędzia", premie: { zMagii: 0.2, zastraszenie: 0.04 }, arcy: "Wielki inkwizytor", mistrz: { zMagii: 0.35, krytyk: 0.05 } },
  ], polaczenia: { "0-1": "Złoty rycerz", "0-2": "Krzyżowiec", "0-3": "Płomień prawdy", "1-2": "Opiekun", "1-3": "Strażnik prawa", "2-3": "Spowiednik" } },
  mnich: { drogi: [
    { nazwa: "Mistrz pięści", premie: { obrazenia: 0.12 }, arcy: "Tysiąc dłoni", mistrz: { obrazenia: 0.1, krytyk: 0.06 } },
    { nazwa: "Tancerz wiatru", premie: { unik: 0.06, kontra: 0.15 }, arcy: "Sam wiatr", mistrz: { unik: 0.05, kontra: 0.3, obrazenia: 0.06 } },
    { nazwa: "Pustelnik", premie: { zycieProc: 0.1, pancerz: 0.03 }, arcy: "Oświecony", mistrz: { zycieProc: 0.15, leczenieProc: 0.04 } },
    { nazwa: "Strażnik ducha", premie: { mnoznikCiosu: 0.3, energia: 10 }, arcy: "Smocza dusza", mistrz: { obrazenia: 0.12, wampiryzm: 0.04 } },
  ], polaczenia: { "0-1": "Pięść huraganu", "0-2": "Żelazny opat", "0-3": "Płonąca pięść", "1-2": "Wędrowny mędrzec", "1-3": "Duch wichru", "2-3": "Strażnik świątyni" } },
  szaman: { drogi: [
    { nazwa: "Gromowładny", premie: { obrazenia: 0.12, zycieProc: -0.03 }, arcy: "Serce burzy", mistrz: { obrazenia: 0.12, mnoznikKrytyka: 0.4 } },
    { nazwa: "Kamienny szaman", premie: { pancerz: 0.06, kolce: 0.1 }, arcy: "Głos gór", mistrz: { zycieProc: 0.15, pancerz: 0.04 } },
    { nazwa: "Szaman deszczu", premie: { leczenieProc: 0.03, wampiryzm: 0.03 }, arcy: "Pan przypływów", mistrz: { wampiryzm: 0.05, zycieProc: 0.12 } },
    { nazwa: "Zaklinacz duchów", premie: { mnoznikCiosu: 0.3, krytyk: 0.03 }, arcy: "Przyjaciel przodków", mistrz: { obrazenia: 0.1, krytyk: 0.06 } },
  ], polaczenia: { "0-1": "Burza kamieni", "0-2": "Władca pogody", "0-3": "Posłaniec gromu", "1-2": "Strażnik źródeł", "1-3": "Totem", "2-3": "Szept rzeki" } },
  smoczy: { drogi: [
    { nazwa: "Ognisty oddech", premie: { obrazenia: 0.1, zatrucie: 0.05 }, arcy: "Pożoga", mistrz: { obrazenia: 0.12, mocTrucizny: 0.4 } },
    { nazwa: "Pancerny smok", premie: { pancerz: 0.06, zycieProc: 0.08 }, arcy: "Prastara łuska", mistrz: { zycieProc: 0.15, kolce: 0.3 } },
    { nazwa: "Mistrz glewii", premie: { krytyk: 0.05, obrazenia: 0.05 }, arcy: "Smoczy kieł", mistrz: { mnoznikKrytyka: 0.5, obrazenia: 0.08 } },
    { nazwa: "Smoczy książę", premie: { zastraszenie: 0.05, zdobycz: 0.15 }, arcy: "Król smoków", mistrz: { obrazenia: 0.12, zastraszenie: 0.05, energia: 15 } },
  ], polaczenia: { "0-1": "Wulkan", "0-2": "Płonące ostrze", "0-3": "Podniebna trwoga", "1-2": "Smocza gwardia", "1-3": "Strażnik skarbu", "2-3": "Pogromca królów" } },
  wampir: { drogi: [
    { nazwa: "Hemomanta", premie: { obrazenia: 0.1, krytyk: 0.03 }, arcy: "Szkarłatny władca", mistrz: { obrazenia: 0.14, mnoznikKrytyka: 0.3 } },
    { nazwa: "Biesiadnik", premie: { wampiryzm: 0.03, zycieProc: 0.08 }, arcy: "Gospodarz wiecznej uczty", mistrz: { zycieProc: 0.16, wampiryzm: 0.03 } },
    { nazwa: "Nocny lotnik", premie: { unik: 0.05, krytyk: 0.03 }, arcy: "Pan nocy", mistrz: { unik: 0.04, obrazenia: 0.1 } },
    { nazwa: "Dworzanin", premie: { zastraszenie: 0.05, zdobycz: 0.1 }, arcy: "Książę krwi", mistrz: { obrazenia: 0.12, zastraszenie: 0.05, kolce: 0.2 } },
  ], polaczenia: { "0-1": "Winiarz krwi", "0-2": "Krwawa mgła", "0-3": "Pan włości", "1-2": "Głodny cień", "1-3": "Gospodarz balu", "2-3": "Cichy dziedzic" } },
  odmieniec: { drogi: [
    { nazwa: "Truciciel studni", premie: { zatrucie: 0.12, oslabienie: 0.05 }, arcy: "Władca zarazy", mistrz: { zatrucie: 0.12, mocTrucizny: 0.4 } },
    { nazwa: "Kamienny strażnik", premie: { pancerz: 0.06, zycieProc: 0.08 }, arcy: "Serce bazaltu", mistrz: { zycieProc: 0.18, kolce: 0.3 } },
    { nazwa: "Zaklinacz bestii", premie: { silaBestii: 0.35, zdobycz: 0.15 }, arcy: "Król legowiska", mistrz: { silaBestii: 0.5, zdobycz: 0.2, obrazenia: 0.08 } },
    { nazwa: "Wygnaniec", premie: { obrazenia: 0.08, unik: 0.04 }, arcy: "Zmora ze wsi", mistrz: { obrazenia: 0.12, wampiryzm: 0.05 } },
  ], polaczenia: { "0-1": "Zimnokrwisty", "0-2": "Szczurołap", "0-3": "Morowy oddech", "1-2": "Pasterz potworów", "1-3": "Samotnik", "2-3": "Wilcza dola" } },
};

const drogaRozwoju = (i) => SPECJALIZACJE[postac.klasa].drogi[i];
const punktyNaSpecjalizacje = (i) => ROZWOJ.punkty[postac.specjalizacja.length && postac.specjalizacja[0] === i ? 1 : 0];
const wyborSpecjalizacji = () => postac.specjalizacja.length < 2 && postac.poziom >= ROZWOJ.poziomy[postac.specjalizacja.length];
const mozliwaSpecjalizacja = (i) => wyborSpecjalizacji() && punktyWDrodze(i) >= punktyNaSpecjalizacje(i);
function nazwaSpecjalizacji([i, j] = postac.specjalizacja) {
  if (i === undefined) return odmien(klasa().nazwa);
  if (j === undefined) return odmien(drogaRozwoju(i).nazwa);
  return odmien(i === j ? drogaRozwoju(i).arcy : SPECJALIZACJE[postac.klasa].polaczenia[[i, j].sort().join("-")]);
}
const premieSpecjalizacji = () => postac.specjalizacja.map((i, n) => drogaRozwoju(i)[n && i === postac.specjalizacja[0] ? "mistrz" : "premie"]);
function wybierzSpecjalizacje(i) {
  if (!mozliwaSpecjalizacja(i)) return false;
  postac.specjalizacja.push(i);
  przeliczPostac();
  oglos(`Od teraz: ${nazwaSpecjalizacji()}`, opisRodzajow(premieSpecjalizacji().at(-1)));
  zagrajDzwiek("awans");
  return true;
}
ZRODLA_PREMII.push((dodaj) => premieSpecjalizacji().forEach((p) => dodaj(p)));

// ---------- Biegłości: rosną same, bez końca ----------

const BIEGLOSCI = {
  ...Object.fromEntries(Object.keys(ZYWIOLY).map((id) => [id, { nazwa: ZYWIOLY[id], jak: "trafiaj tym żywiołem", zywiol: 0.015 }])),
  garda: { nazwa: "💨 refleks", jak: "uciekaj przewrotem w ostatniej chwili", premie: { pancerz: 0.004 } },
  hart: { nazwa: "❤️ hart ciała", jak: "przyjmuj ciosy", premie: { zycieProc: 0.01 } },
  zwinnosc: { nazwa: "🍃 zwinność", jak: "unikaj ciosów", premie: { unik: 0.004 } },
};
const WAGA_CWICZENIA = { garda: 6, hart: 2, zwinnosc: 3 }; // zdarzają się rzadziej niż własne trafienia
const poziomBieglosci = (id) => Math.floor(Math.sqrt((postac.bieglosci[id] || 0) / ROZWOJ.uzycia));
const premiaBieglosci = (id) => (BIEGLOSCI[id] ? 1 + BIEGLOSCI[id].zywiol * poziomBieglosci(id) : 1);
function cwicz(id) {
  if (!BIEGLOSCI[id]) return;
  const przed = poziomBieglosci(id);
  postac.bieglosci[id] = (postac.bieglosci[id] || 0) + (WAGA_CWICZENIA[id] || 1);
  if (poziomBieglosci(id) === przed) return;
  przeliczPostac();
  dziennik(`Biegłość rośnie: ${BIEGLOSCI[id].nazwa}, poziom ${przed + 1}`, "#ffd86a");
}
ZRODLA_PREMII.push((dodaj) => Object.keys(WAGA_CWICZENIA).forEach((id) => dodaj(BIEGLOSCI[id].premie, poziomBieglosci(id))));

// ---------- Okno Rozwój ----------

function rysujRozwoj() {
  const n = postac.specjalizacja.length, karty = el("div", "", "kafle"), bieg = el("div", "", "kafle"), talenty = el("div", "", "kafle"), wolne = wolneTalenty();
  if (n < 2) UMIEJETNOSCI[postac.klasa].slice(0, 4).forEach((d, i) => {
    const ta = n && postac.specjalizacja[0] === i, trzeba = punktyNaSpecjalizacje(i), mam = punktyWDrodze(i);
    karty.append(el("div", "", "kafel", [el("strong", `${ta ? "👑" : n ? "🔗" : "⭐"} ${nazwaSpecjalizacji([...postac.specjalizacja, i])}`), el("small", opisRodzajow(drogaRozwoju(i)[ta ? "mistrz" : "premie"])),
      el("small", `Punkty w drodze ${d.galaz}: ${mam} / ${trzeba}`, mam >= trzeba ? "stac" : "brak"), guzik("Wybierz", () => { if (wybierzSpecjalizacje(i)) poZmianie(); }, !mozliwaSpecjalizacja(i))]));
  });
  for (const [id, t] of Object.entries(TALENTY)) {
    const ma = postac.talenty[id] || 0, wym = wymaganiaTalentu(id);
    talenty.append(el("div", "", "kafel" + (ma ? " mam" : ""), [el("strong", `${t.ikona} ${t.nazwa}${ma ? " " + ma : ""}`), el("small", opisRodzajow(t.premie)), el("small", "Wymaga: " + wym.map(([s, ile]) => `${OPISY_STATYSTYK[s].nazwa} ${ile}`).join(", "), wym.every(([s, ile]) => postac.statystyki[s] >= ile) ? "stac" : "brak"), talentDostepny(id) ? guzik("Wybierz", () => { postac.talenty[id] = ma + 1; poZmianie(); }) : null]));
  }
  for (const [id, x] of Object.entries(BIEGLOSCI)) {
    const p = poziomBieglosci(id), od = ROZWOJ.uzycia * p * p, doIlu = ROZWOJ.uzycia * (p + 1) ** 2, m = el("div", "", "miernik nauka", [el("i")]);
    m.style.setProperty("--u", ((postac.bieglosci[id] || 0) - od) / (doIlu - od));
    bieg.append(el("div", "", "kafel" + (p ? " mam" : ""), [el("strong", `${x.nazwa}, poziom ${p}`), el("small", `Każdy poziom: ${opisRodzajow(x.zywiol ? { obrazenia: x.zywiol } : x.premie)}`), el("small", x.jak), m]));
  }
  return [el("h3", `Specjalizacja: ${nazwaSpecjalizacji()}`), n ? el("p", premieSpecjalizacji().map((p) => opisRodzajow(p)).join(", "), "nagroda") : null,
    n < 2 ? el("p", postac.poziom < ROZWOJ.poziomy[n] ? `Wybór na ${ROZWOJ.poziomy[n]}. poziomie.` : n ? "Ta sama droga prowadzi do arcymistrza, a inna łączy się z nią w nową postać." : "Wybierz drogę, w którą inwestujesz punkty umiejętności.", "ciche") : null, karty,
    el("h3", `Talenty (do wyboru: ${Math.max(0, wolne)}, jeden co 5 poziomów)`), talenty, el("h3", "Biegłości"), el("p", "Rosną same, zależnie od tego, jak walczysz.", "ciche"), bieg];
}
