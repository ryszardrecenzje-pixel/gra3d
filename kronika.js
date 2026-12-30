// Kronika: rozdziały opowieści (postac.rozdzialy), okno z wyborami i ich skutkami oraz rozmowy z Iskrą.
// Treść rozdziałów jest w dalszy-ciag.js, a dalsze skutki wyborów i więzi z ludźmi w skutki.js.

const ROZDZIALY = {}; // id → { nazwa, etapy: [{ scena, cele }], … }, opis pól w dalszy-ciag.js
const KSIEGI = { 2: "Księga druga: Głębia", 3: "Księga trzecia: Podniebne Wyspy" };
// „co=jak” albo samo „co”: czy taka decyzja zapadła.
const bylo = (wpis) => { const [co, jak] = wpis.split("="), d = postac.decyzje[co]; return jak ? d === jak : Boolean(d); };
// Decyzja z rozdziału. Reputacja zmienia się tylko za pierwszym razem, bo przerwana scena odtwarza się od nowa.
function postanow(co, jak, reputacja = 0) {
  const nowa = postac.decyzje[co] === undefined;
  pamietaj(co, jak);
  if (nowa && reputacja) zmienReputacje(reputacja);
}

// ---------- Rozdziały ----------

const stanRozdzialu = (id) => postac.rozdzialy?.[id];
const rozdzialSkonczony = (id) => Boolean(stanRozdzialu(id)?.koniec);
const rozdzialTrwa = (id) => Boolean(ROZDZIALY[id] && stanRozdzialu(id) && !stanRozdzialu(id).koniec);
// Liczy się loch ukończony w tym obiegu, żeby w Nowej grze plus opowieść szła po kolei.
const rozdzialOtwarty = (id) => { const r = ROZDZIALY[id]; return !stanRozdzialu(id) && !r.splata && !odtracony() && Boolean(postac.ukonczone[r.po]) && (!r.wczesniej || rozdzialSkonczony(r.wczesniej)) && (!r.warunek || r.warunek()); };
const trwajaceRozdzialy = () => (odlozonaPostac ? [] : Object.keys(postac.rozdzialy || {}).filter(rozdzialTrwa));
const celeRozdzialu = (id) => ROZDZIALY[id].etapy[stanRozdzialu(id).etap]?.cele || [];
const celeRozdzialuGotowe = (id) => celeRozdzialu(id).every((c2, i) => (stanRozdzialu(id).ile[i] || 0) >= c2.ile);

function zacznijRozdzial(id) {
  const r = ROZDZIALY[id];
  if (stanRozdzialu(id)) return;
  oglos(r.splata ? "Naprawiasz to" : `Rozdział: ${r.nazwa}`, r.pytanie);
  zagrajEtap(id, 0);
}
// Stan rusza dalej dopiero po scenie, więc wyjście z gry w połowie niczego nie gubi.
function zagrajEtap(id, nr) {
  const r = ROZDZIALY[id], e = r.etapy[nr];
  pokazScene(e.scena(), () => {
    (postac.rozdzialy ||= {})[id] = { etap: nr, ile: [], koniec: !e.cele };
    if (e.cele) oglos(r.nazwa, e.cele.map(nazwaCelu).join(", ")); else koniecRozdzialu(id);
    przeliczPostac(); zapiszGre(); odswiezZadania(); odswiezCele();
  });
}
function koniecRozdzialu(id) {
  const r = ROZDZIALY[id], g = nagrodaWatku(), x = r.wielki ? 4 : 2;
  zagrajDzwiek("zwyciestwo");
  r.poKoncu?.();
  if (r.splata) { pamietaj("splata-" + r.splata, true); oglos(r.nazwa, "Rachunek jest zamknięty."); return dajDoswiadczenie(g.doswiadczenie); }
  postac.zloto += g.zloto * x;
  polozLup(bohater, { sprzet: losowyLup(postac.poziom, null, r.wielki ? zaWyczyn("rozdzial-" + id) : "epicki") });
  dajDoswiadczenie(g.doswiadczenie * x);
  oglos(`Koniec rozdziału: ${r.nazwa}`, `Nagroda: ${liczba(g.zloto * x)} złota i wyjątkowy przedmiot.`);
  sprawdzOsiagniecia();
}
let rozdzialOd = 0;
function ruszRozdzialy(dt) {
  if (odlozonaPostac || trwaScena || okno || bohater.martwy || miejsce.rodzaj !== "kraina") return;
  ruszOdsiecz(dt); ruszSkutki(dt);
  const id = trwajaceRozdzialy().find(celeRozdzialuGotowe);
  rozdzialOd = id && !podopieczny && !postac.kolejka.length && !wrogowie.some((w) => !w.martwy && w.stan === "goni") ? rozdzialOd + dt : 0;
  if (rozdzialOd > 1.8) { rozdzialOd = 0; zagrajEtap(id, stanRozdzialu(id).etap + 1); }
}

// ---------- Hela i Tymek ----------

// Stoją tylko w swoich miastach, więc nie ma ich w NPC (od tamtych zależą miejsca domów i ozdób).
const GOSCIE_KSIAG = {
  hela: { nazwa: "Hela z Rozdroża", rola: "Poczta i opowieść", kraina: "glebia", kat: 5.9, get wyglad() { return OSOBY_SCEN["Hela z Rozdroża"]; }, otworz: () => rozmowaKsiegi("hela") },
  tymek: { nazwa: "Tymek od latawca", rola: "Opowieść", kraina: "wyspy", kat: 5.9, get wyglad() { return OSOBY_SCEN["Tymek od latawca"]; }, otworz: () => rozmowaKsiegi("tymek") },
};
const goscieKrainy = (kraina) => Object.entries(GOSCIE_KSIAG).filter(([, n]) => n.kraina === kraina && !odlozonaPostac);
const rozdzialGoscia = (kto) => Object.keys(ROZDZIALY).find((id) => ROZDZIALY[id].kto === kto && rozdzialOtwarty(id));
const nastepnyRozdzial = (kto) => Object.keys(ROZDZIALY).find((id) => ROZDZIALY[id].kto === kto && !rozdzialSkonczony(id));
function rozmowaKsiegi(kto) {
  const n = GOSCIE_KSIAG[kto], otwarty = rozdzialGoscia(kto), id = nastepnyRozdzial(kto), hela = kto === "hela", { slowa } = n;
  if (otwarty) { zamknijOkno(); return zacznijRozdzial(otwarty); }
  if (!id) return pokazRozmowe(n.nazwa, [slowa ? slowa.koniec : hela ? "„Wszystkie listy doszły. Wiesz, jak to jest, kiedy torba jest pusta? Lekko. I trochę smutno. Ale głównie lekko.”" : "„Dziś trzy razy powiedziałem: to ja. Raz nawet wtedy, kiedy to był kot.”"], []);
  const r = ROZDZIALY[id];
  if (rozdzialTrwa(id)) return pokazRozmowe(n.nazwa, [el("h3", r.nazwa), slowa ? slowa.trwa : hela ? "„Idź, ja popilnuję torby. Jak coś się zmieni, zobaczysz to na miejscu, nie musisz tu wracać.”" : "„Jak skończysz, to się samo potoczy dalej. Tak mówi Iskra. Ja tu poczekam i będę się martwić.”", listaCelowRozdzialu(id)], []);
  pokazRozmowe(n.nazwa, [slowa ? slowa.czeka : hela ? "„Jeszcze nic nie przyszło. Listy przychodzą, kiedy morze jest spokojniejsze.”" : "„Na razie nic. To znaczy coś, ale jeszcze nie wiem co.”", el("p", `Następny rozdział otworzy się po ukończeniu lochu: ${LOCHY[r.po].nazwa}.`, "ciche")], []);
}
const listaCelowRozdzialu = (id) => el("ul", "", "cele", celeRozdzialu(id).map((c2, i) => el("li", `${nazwaCelu(c2)}: ${stanRozdzialu(id).ile[i] || 0} / ${c2.ile}`, (stanRozdzialu(id).ile[i] || 0) >= c2.ile ? "gotowe" : "")));
const znakGoscia = (id) => (GOSCIE_KSIAG[id] && rozdzialGoscia(id) ? "!" : "");
// Wiersze na liście śledzonych zadań.
function wierszeRozdzialow() {
  const r = [];
  for (const id of trwajaceRozdzialy()) {
    r.push(el("strong", `📜 ${ROZDZIALY[id].nazwa}`));
    celeRozdzialu(id).forEach((c2, i) => { const ma = stanRozdzialu(id).ile[i] || 0, k = ROZDZIALY[id].kraina; r.push(el("span", `${nazwaCelu(c2)}: ${ma} / ${c2.ile}${k !== postac.kraina ? ` (${MIASTA[k]})` : ""}`, ma >= c2.ile ? "gotowe" : "")); });
  }
  if (!r.length && !odlozonaPostac && !wyprawa) for (const kto of Object.keys(GOSCIE_KSIAG)) { const id = rozdzialGoscia(kto), n = GOSCIE_KSIAG[kto]; if (id) r.push(el("strong", `📜 ${ROZDZIALY[id].nazwa}`), el("span", `${n.nazwa} czeka: ${MIASTA[n.kraina]} (!)`)); }
  return r;
}

// ---------- Rozmowy z Iskrą ----------

// Jedna na krainę. Zaczyna się je z okna „Kronika”, kiedy gracz sam ma na to ochotę.
const ROZMOWY_ISKRY = {
  iskra1: { po: "twierdza", nazwa: "O spadaniu", scena: () => [["", "Siadacie na kamieniu. Iskra grzeje tylko z jednej strony, więc co chwilę się obraca."], ["Iskra", "Wiesz, co jest najgorsze w spadaniu? Nie uderzenie. To, że po drodze mija się tyle świateł i żadne się nie odwraca."], { wybor: [
    ["„Ja się wtedy odwracam”", () => { postanow("iskra1", "cieplo"); }, [["Iskra", "No tak. I to w piżamie."]]], ["„Boisz się, że znowu spadniesz?”", () => { postanow("iskra1", "pytanie"); }, [["Iskra", "Trochę. Ale teraz wiem, gdzie bym spadła. To dużo zmienia."]]], ["„Światła nie mają szyi”", () => { postanow("iskra1", "zart"); }, [["Iskra", "…To była smutna historia. I już po smutku. Dziękuję."]]]] }] },
  iskra2: { po: "tron", nazwa: "O ciszy", scena: () => [["Iskra", "Król milczał sto lat i nikt go nie zapytał dlaczego. A ja mówię bez przerwy i też nikt nie pyta."], { wybor: [
    ["„Dlaczego mówisz bez przerwy?”", () => { postanow("iskra2", "cieplo"); }, [["Iskra", "Żeby było wiadomo, że jestem. W ciemności nie widać gwiazdy, która zamilkła. Tylko dziurę."], ["", "Potem nic już nie mówi. I nie musi."]]], ["„Lubię, kiedy mówisz”", () => { postanow("iskra2", "pytanie"); }, [["Iskra", "Naprawdę? Bo mam przygotowane jeszcze sto czternaście tematów. Pierwszy: ziemniaki."]]], ["„Czasem przydałaby się przerwa”", () => { postanow("iskra2", "chlod"); }, [["Iskra", "Aha. Dobrze."], ["", "Przez całą drogę powrotną słychać tylko kroki."]]]] }] },
  iskra3: { po: "pustka", nazwa: "O ostatnim słowie", scena: () => [["Iskra", "Gdyby zostało ci powietrza na jedno słowo, tak jak jemu. Jakie by było?"], { wybor: [
    ["„Iskra”", () => { postanow("iskra3", "cieplo"); }, [["", "Robi się tak jasno, że trzeba zmrużyć oczy."], ["Iskra", "To nie fair. Teraz ja też muszę wymyślić coś ładnego."]]], ["„Uważaj”", () => { postanow("iskra3", "pytanie"); }, [["Iskra", "To w sumie to samo co „kocham”, tylko szybciej."]]], ["„Kanapka”", () => { postanow("iskra3", "zart"); }, [["Iskra", "I tak trzeba zginąć. Z godnością i serem."]]]] }] },
  iskra4: { po: "korona", nazwa: "O domu", scena: () => [["Iskra", "Astra pyta, jak się mieszka na dole. Nie wiem, co jej powiedzieć. Że jest dużo błota? Że ktoś codziennie rano robi herbatę i że to jest ważniejsze niż wszystkie konstelacje?"], { wybor: [
    ["„Powiedz jej o herbacie”", () => { postanow("iskra4", "cieplo"); }, [["Iskra", "Powiem. Dwa mrugnięcia, a potem: „mają tu kubki”."]]], ["„A gdzie jest twój dom?”", () => { postanow("iskra4", "pytanie"); }, [["Iskra", "Kiedyś myślałam, że tam, gdzie jest moje miejsce. A chyba tam, gdzie ktoś zauważy, że mnie nie ma."]]]] }] },
  iskra5: { po: "tafla", nazwa: "O odbiciach", scena: () => [["Iskra", "Ona cały czas robiła to samo co ja, tylko nikt na nią nie patrzył. Zastanawiam się, ile rzeczy ja robię tylko dlatego, że ktoś patrzy."], { wybor: [
    ["„Dobre rzeczy liczą się i tak”", () => { postanow("iskra5", "cieplo"); }, [["Iskra", "Nawet te po ciemku?"], ["Ty", "Zwłaszcza te."]]], ["„A ja co robię, bo ty patrzysz?”", () => { postanow("iskra5", "pytanie"); }, [["Iskra", "Czeszesz się. Czasem. I kłaniasz się szkieletom."]]]] }] },
  iskra6: { po: "okoCyklonu", nazwa: "O trzymaniu za rękę", scena: () => [["Iskra", "Całe życie myślałam, że ktoś mnie puścił. A teraz wiem, że nie, i nie mam już na kogo się złościć. To dziwne. Złość trzymała mnie w kupie."], { wybor: [
    ["Wyciągnij rękę", () => { postanow("iskra6", "cieplo"); }, [["", "Siada ci na dłoni. Waży tyle co nic i jest bardzo ciepła. Nikt nikogo nie ściska."], ["Iskra", "O. Tak też można."]]], ["„Teraz możesz być, kim chcesz”", () => { postanow("iskra6", "pytanie"); }, [["Iskra", "Chcę być Iskrą. Sprawdziłam inne możliwości i ta jest najlepsza."]]]] }] },
};
const rozmowaIskryCzeka = () => (iskraJest() ? Object.keys(ROZMOWY_ISKRY).find((id) => postac.ukonczone[ROZMOWY_ISKRY[id].po] && !postac.decyzje[id]) : null);

// ---------- Okno „Kronika” ----------

// Najkrótsze streszczenie głównej opowieści: [loch, który kończy tom, tekst].
const TOMY = [
  ["twierdza", "☀️ Południe", "Z nieba spadła gwiazda bez imienia, a w Rozdrożu zaczęli znikać ludzie. Smok porywał ich, żeby śnili za kogoś, kto nie mógł się obudzić."],
  ["tron", "❄️ Północ", "Król Ciszy oddał kiedyś głos za życie swoich ludzi. Usłyszał wreszcie własne imię: Bogumił."],
  ["pustka", "🌌 Zaświaty", "Umarli wstawali, bo wołał ich Pierwszy Głos. Zostało mu powietrza na jedno słowo i to ty je wybierasz."],
  ["korona", "🌠 Gwiazdy", "Astra zbierała gwiazdy, żeby już żadnej nie zgubić. Szukała siostry, która cały czas siedziała ci na ramieniu."],
  ["tafla", "🌊 Głębia", "W morzu czekało odbicie Iskry, o którym nikt nie pamiętał."],
  ["okoCyklonu", "🪁 Podniebne Wyspy", "Halny trzymał w rękach cały opuszczony świat, bo raz wyślizgnęła mu się jedna gwiazda."],
];
function kafelRozdzialu(id) {
  const r = ROZDZIALY[id], s = stanRozdzialu(id), koniec = rozdzialSkonczony(id), otwarty = !s && rozdzialOtwarty(id);
  const k = el("div", "", "kafel" + (koniec ? " mam" : ""), [el("strong", `${koniec ? "✔" : s ? "📜" : otwarty ? "❗" : "🔒"} ${koniec || s || otwarty ? r.nazwa : "???"}`)]);
  if (koniec) k.append(el("small", r.skrot));
  else if (s) k.append(el("small", r.pytanie, "nagroda"), listaCelowRozdzialu(id));
  else if (otwarty) k.append(el("small", r.pytanie, "nagroda"), el("small", `Zacznij: ${GOSCIE_KSIAG[r.kto].nazwa}, ${MIASTA[r.kraina]}`));
  else k.append(el("small", `Ukończ: ${LOCHY[r.po].nazwa}${r.wczesniej && !rozdzialSkonczony(r.wczesniej) ? " i poprzedni rozdział" : ""}`, "ciche"));
  return k;
}
function rysujKronike() {
  if (odlozonaPostac) return [el("p", "Kronika wróci po zakończeniu wyzwania.")];
  const r = [], z = obecneZadanie(), rozmowa = rozmowaIskryCzeka(), trwa = trwajaceRozdzialy()[0], otwarty = Object.keys(ROZDZIALY).find(rozdzialOtwarty);
  r.push(el("h3", "Co teraz"));
  const teraz = trwa || otwarty;
  if (teraz) r.push(el("p", ROZDZIALY[teraz].pytanie, "nagroda"));
  r.push(el("p", z ? `Główne zadanie: ${z.nazwa}, ${MIASTA[krainaLochu(z.strefa)]}` : "Główne zadania są skończone."));
  if (rozmowa) r.push(el("div", "", "kafel", [el("strong", `✨ ${ROZMOWY_ISKRY[rozmowa].nazwa}`), el("small", "Iskra chce ci coś powiedzieć. Bez pośpiechu."), guzik("Usiądź z Iskrą", () => { zamknijOkno(); pokazScene(ROZMOWY_ISKRY[rozmowa].scena(), () => { przeliczPostac(); zapiszGre(); }); }, bohater.wWalce, "glowny")]));
  const rachunki = kafleRachunkow();
  if (rachunki.length) r.push(el("h3", "Otwarte rachunki"), el("p", "Tyle kosztują cię teraz dawne wybory. Możesz to naprawić, ale nie musisz.", "ciche"), el("div", "", "kafle", rachunki));
  const czyny = czynyPostaci();
  r.push(el("h3", `Twoje wybory: ${czyny.length}`), czyny.length ? el("div", "", "kafle", czyny.map((c1) => el("div", "", "kafel" + (c1.zly ? "" : " mam"), [el("strong", `${c1.ikona} ${c1.czyn}`), el("small", c1.skutek)]))) : el("p", "Jeszcze żaden wybór nie zostawił śladu.", "ciche"));
  r.push(el("h3", "Ludzie, którzy cię pamiętają"), el("div", "", "kafle", kafleWiezi()));
  for (const nr of [5, 4, 3, 2]) { const ids = Object.keys(ROZDZIALY).filter((id) => ROZDZIALY[id].ksiega === +nr); if (ids.some((id) => stanRozdzialu(id) || postac.ukonczone[ROZDZIALY[id].po])) r.push(el("h3", `${KSIEGI[nr]}`), el("div", "", "kafle", ids.map(kafelRozdzialu))); }
  const tomy = TOMY.filter(([loch]) => postac.ukonczone[loch]);
  if (tomy.length) r.push(el("h3", "Dotychczas w opowieści"), ...tomy.map(([, nazwa, tekst]) => el("details", "", "kafel", [el("summary", nazwa), el("p", tekst)])));
  return r;
}
OKNA.kronika = ["Kronika", "", rysujKronike];
GRUPY_OKIEN.swiat[1].splice(1, 0, "kronika");
ODKRYWANE.kronika = (p) => p.poziom >= 3 && Object.keys(p.decyzje).length > 0;
OSIAGNIECIA.ksiegaDruga = { ikona: "📖", nazwa: "Ktoś wstał", opis: "Dokończ księgę drugą z Helą", warunek: (p) => Boolean(p.rozdzialy?.g4?.koniec) };
OSIAGNIECIA.ksiegaTrzecia = { ikona: "✋", nazwa: "To ja", opis: "Dokończ księgę trzecią z Tymkiem", warunek: (p) => Boolean(p.rozdzialy?.w4?.koniec) };
