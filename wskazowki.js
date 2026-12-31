// Co teraz zrobić (jedna rada nad listą zadań), krótkie opisy przy pierwszym otwarciu okna i przy pierwszym spotkaniu czegoś nowego, oraz grupy okien w menu.

// ---------- Grupy okien ----------

// Przycisk w menu otwiera grupę, a jej okna są zakładkami. Nowe okno z OKNA musi trafić do jednej z grup.
const GRUPY_OKIEN = {
  postac: ["Postać", ["postac", "umiejetnosci", "rozwoj", "zestawy"]],
  rzeczy: ["Rzeczy", ["ekwipunek", "skrzynia", "wyglad", "pupil"]],
  swiat: ["Świat", ["mapa", "cele", "bestiariusz", "niebo"]],
  nagrody: ["Nagrody", ["sezon", "osiagniecia"]],
  gracze: ["Gracze", ["ranking"]],
  ustawienia: ["Ustawienia", ["ustawienia"]],
};
const ostatnieOkno = {}; // grupa → okno otwarte w niej ostatnio
const grupaOkna = (id) => Object.keys(GRUPY_OKIEN).find((g) => GRUPY_OKIEN[g][1].includes(id));
const oknaGrupy = (g) => GRUPY_OKIEN[g][1].filter((id) => id === okno || id === "ranking" || oknoOdkryte(id)); // wspólna gra jest otwarta od początku
const maKropke = (id) => { const k = document.getElementById("kropka-" + id); return Boolean(k) && !k.hidden; };
const przyciskGrupy = (id) => document.querySelector(`#menu [data-grupa="${grupaOkna(id)}"]`);
// Najpierw okno, w którym coś czeka, potem ostatnio używane.
function otworzGrupe(g) {
  if (okno && grupaOkna(okno) === g) return zamknijOkno();
  const okna = oknaGrupy(g), cel1 = okna.find(maKropke) || (okna.includes(ostatnieOkno[g]) ? ostatnieOkno[g] : okna[0]);
  if (!cel1) return;
  if (g === "gracze") widokRankingu.dzial = "wspolna";
  otworzOkno(cel1);
}
function rysujKarty() {
  const g = grupaOkna(okno), zmien = (id) => { okno = id; odswiezOkno(true); }, przycisk = (napis, zrob, wcisniety, kropka) => { const b2 = guzik(napis, zrob); b2.setAttribute("aria-pressed", wcisniety); b2.classList.toggle("z-kropka", kropka); return b2; };
  ostatnieOkno[g] = okno;
  const grupy = Object.keys(GRUPY_OKIEN).filter((x) => oknaGrupy(x).length).map((x) => przycisk(GRUPY_OKIEN[x][0], () => { const okna = oknaGrupy(x); zmien(okna.find(maKropke) || (okna.includes(ostatnieOkno[x]) ? ostatnieOkno[x] : okna[0])); }, x === g, x !== g && oknaGrupy(x).some(maKropke)));
  const okna = oknaGrupy(g).map((id) => przycisk(OKNA[id][0], () => zmien(id), id === okno, id !== okno && maKropke(id)));
  return [el("div", "", "wybor grupy", grupy), okna.length > 1 ? el("div", "", "wybor", okna) : null].filter(Boolean);
}
function odswiezMenu() { document.querySelectorAll("#menu [data-grupa]").forEach((b2) => { b2.hidden = !oknaGrupy(b2.dataset.grupa).length; }); }

// ---------- Co teraz ----------

// Pierwsza pasująca rada: [czy, tekst, co otworzyć]. Znika, gdy gracz zrobi to, o co chodzi.
const RADY = [
  [() => zaWolno >= 4 && !ustawienia.oszczednie, () => "Gra zwalnia: włącz oszczędną grafikę", "ustawienia"],
  [() => postac.punkty > 0, () => `Rozdaj punkty statystyk (${postac.punkty})`, "postac"],
  [() => postac.punktyUmiejetnosci > 0 && postac.poziom < 40, () => { const p = polecanaUmiejetnosc(); return p ? `Naucz się: ${p.u.nazwa} (polecana)` : `Wybierz umiejętność (punkty: ${postac.punktyUmiejetnosci})`; }, "umiejetnosci"],
  [() => lepszeRzeczy(), () => "Załóż lepszy sprzęt z plecaka", "ekwipunek"],
  [() => postac.plecak.length >= miejscaWPlecaku() - 1, () => "Plecak jest prawie pełny: rozbierz rzeczy, sprzedaj je albo włącz filtr łupów", "ekwipunek"],
  [() => maKropke("rozwoj"), () => "Wybierz specjalizację albo talent", "rozwoj"],
  [() => postac.mikstury < 2, () => `Mało mikstur (${postac.mikstury}): kupisz je w mieście`, null],
  [() => Boolean(zaTrudno()), () => { const x = zaTrudno(); return `Cel jest na poziom ${x}. Zbierz doświadczenie w niższych strefach albo lochach`; }, "mapa"],
  [() => !obecneZadanie() && Boolean(nastepnyLoch()), () => `Przejdź loch: ${LOCHY[nastepnyLoch()].nazwa} (nagroda: rzadki sprzęt i dalsza opowieść)`, "mapa"],
  [() => !mamDom() && postac.zloto >= DOM.stopnie[0].koszt.zloto * 1.5 && postac.poziom >= DOM.stopnie[0].poziom + 1, () => "Kup działkę 🪧 na Południu (nagroda: własny dom, ogród i odpoczynek)", "mapa"],
  [() => upominekCzeka(), () => `${miejsce.swieto.ikona} ${miejsce.swieto.nazwa}: na placu czeka upominek`, null],
  [() => maKropke("sezon"), () => "Odbierz nagrody", "sezon"],
  // Dalej: gdy nie ma nic pilnego, zawsze jeden następny cel i to, co się za niego dostaje.
  [() => obecneZadanie() && zadanieGotowe(), () => "Zadanie gotowe: wróć po nagrodę (złoto, doświadczenie i sprzęt)", "mapa"],
  [() => obecneZadanie() && postac.poziom < 6, () => "Idź za gwiazdką na mapie (nagroda: doświadczenie i kolejne lochy)", "mapa"],
  [() => postac.poziom >= WEEKEND.odPoziomu && wMiescie("wrozbita") && chmura.gracz && poraWeekendu().trwa && probyWeekendu() > 0, () => "Boss weekendu u wróżbity (nagroda: wspólny wygląd za każdą odsłonę)", null],
  [() => postac.poziom >= TYDZIEN.odPoziomu && wMiescie("wrozbita") && !wynikTygodnia().ukonczony, () => "Loch tygodnia u wróżbity (nagroda: legendarny przedmiot i peleryna)", null],
  [() => Boolean(trudniejszyLoch()), () => { const id = trudniejszyLoch(), r = ukonczoneRozmiary(id); return `${LOCHY[id].nazwa}, ${ROZMIARY[r].nazwa.toLowerCase()} (nagroda: punkty umiejętności, ${PUNKTY_ZA_ROZMIAR[r]})`; }, "mapa"],
  [() => obecneZadanie(), () => "Idź za gwiazdką na mapie (nagroda: doświadczenie i dalsza opowieść)", "mapa"],
  [() => true, () => "Spróbuj Koszmaru albo Wieży Mistrzów (nagroda: lepszy sprzęt i wygląd)", "mapa"],
];
const trudniejszyLoch = () => Object.keys(LOCHY).find((id) => krainaOtwarta(krainaLochu(id)) && ukonczoneRozmiary(id) > 0 && ukonczoneRozmiary(id) < 3 && poziomLochu(id) + ROZMIARY[ukonczoneRozmiary(id)].poziom <= postac.poziom + 1);
const nastepnyLoch = () => Object.keys(LOCHY).find((id) => krainaOtwarta(krainaLochu(id)) && !postac.ukonczone[id] && poziomLochu(id) <= postac.poziom + 2);
function zaTrudno() { const z = obecneZadanie(); if (!z || !zadaniePrzyjete() || zadanieGotowe()) return 0; const p = poziomLochu(z.strefa); return p > postac.poziom + 3 ? p : 0; }
let ocenaPlecaka = { rzeczy: [], lepsze: false };
// Porównanie sprzętu jest kosztowne, więc liczy się tylko po zmianie rzeczy. Same przedmioty, a nie ich opis, bo dwa mogą być tego samego rodzaju.
function lepszeRzeczy() {
  const rzeczy = [postac.poziom, ...postac.plecak.flatMap((p) => [p, p.hart]), "założone", ...Object.values(postac.ekwipunek).flatMap((p) => [p, p?.hart])];
  if (rzeczy.length !== ocenaPlecaka.rzeczy.length || rzeczy.some((x, i) => x !== ocenaPlecaka.rzeczy[i])) ocenaPlecaka = { rzeczy, lepsze: postac.plecak.some((p) => ocenaZamiany(p) > 0.02) };
  return ocenaPlecaka.lepsze;
}
let radaTeraz = null;
function odswiezRade() {
  const chce = !ustawienia.bezRad && !odlozonaPostac && !wyprawa && bohater && !bohater.martwy, r = chce ? RADY.find(([czy]) => czy()) || null : null, pole = element("rada");
  radaTeraz = r;
  ustaw(pole, "ukryte", !r);
  if (r) ustaw(pole, "tekst", `👉 ${r[1]()}`);
}
function przygotujRady() {
  element("rada").onclick = () => { if (radaTeraz?.[2]) { if (okno) zamknijOkno(); otworzOkno(radaTeraz[2]); } };
  document.querySelectorAll("#menu [data-grupa]").forEach((b2) => { b2.onclick = () => otworzGrupe(b2.dataset.grupa); });
}

// ---------- Pierwszy raz w oknie ----------

const PIERWSZE_OKNO = {
  postac: "Tu rozdajesz punkty statystyk. Nie musisz się na nich znać: przycisk automatyczny rozda je tak, jak pasuje do twojej klasy.",
  ekwipunek: "Stuknij przedmiot, żeby go obejrzeć. „Załóż najlepsze” zrobi porządek za ciebie, a z rozebranych rzeczy dostaniesz materiały.",
  umiejetnosci: "Każdy poziom daje punkty na umiejętności. Zacznij od jednej drogi, a pomyłkę możesz cofnąć.",
  rozwoj: "Specjalizacja wzmacnia wybraną drogę umiejętności, a talenty zależą od statystyk.",
  zestawy: "Zapamiętaj sprzęt i umiejętności jako zestaw, a potem zmieniaj cały styl gry jednym przyciskiem.",
  mapa: "Kolorowe koła to strefy lochów z poziomem wrogów. Gwiazdka prowadzi do zadania, a do odwiedzonych stref trafisz szybką podróżą.",
  cele: "Lista tego, co opłaca się dokończyć. Najwyżej jest to, co najbliżej nagrody.",
  bestiariusz: "Za pokonanych wrogów dostajesz gwiazdki, a z nimi stałą premię do obrażeń.",
  sezon: "Codzienny prezent i zadania sezonu. Opuszczony dzień niczego nie zeruje.",
  niebo: "Każde znalezione wspomnienie zapala tu gwiazdę.",
  pupil: "Zwierzak zbiera łupy za ciebie i uczy się własnych sztuczek.",
  skrzynia: "Sprzęt i materiały, które tu zostawisz, odbierze każda twoja postać. Rzecz innej klasy przekuwa się na odpowiednik.",
  wyglad: "Barwniki, peleryny i skórki. Zmieniają tylko wygląd, nigdy siłę.",
  osiagniecia: "Osiągnięcia są wspólne dla wszystkich postaci. Niżej znajdziesz liczby z ostatnich lochów.",
  ranking: "Tu zagrasz ze znajomymi: jedna osoba tworzy grę i podaje kod. Obok są gildie i ranking.",
};
const DLA_NOWYCH = 30; // powyżej tego poziomu gracz zna już grę
function opisPierwszegoRazu(id) {
  if (!PIERWSZE_OKNO[id] || postac.widziane["okno-" + id] || postac.poziom > DLA_NOWYCH || postac.obieg || odlozonaPostac || ustawienia.bezRad) return null;
  const pole = el("div", "", "pierwszy-raz", [el("span", `💡 ${PIERWSZE_OKNO[id]}`), guzik("Rozumiem", () => { postac.widziane["okno-" + id] = 1; pole.remove(); })]);
  return pole;
}

// ---------- Pierwsze spotkanie ----------

const SPOTKANIA = {
  odlamek: [() => wrogowie.some((w) => w.rodzaj === "odlamek" && !w.martwy && odleglosc(w, bohater) < 22), "Fioletowy kryształ to Odłamek Głosu. Bij go, a co ćwierć życia obudzi obrońców. Daje dużo doświadczenia."],
  elita: [() => wrogowie.some((w) => w.rodzaj === "elita" && !w.martwy && !w.schowany && odleglosc(w, bohater) < 18), "To herszt: jest silniejszy od reszty, ale ma lepsze łupy. Uważaj na czerwone pola."],
  wydarzenie: [() => miejsce.rodzaj === "kraina" && (miejsce.wydarzenia || []).some((w) => odleglosc(w, bohater) < 15), "Niebieska kropka na mapie to spotkanie z wyborem. Decyzja zmienia twoją reputację."],
  zbior: [() => miejsce.rodzaj === "kraina" && !wBezpiecznym() && (miejsce.zbiory || []).some((z) => widacZbior(z) && odleglosc(z, bohater) < 9), "Zioła i rudy zbierzesz, gdy podejdziesz i użyjesz przycisku na dole. Przydadzą się u kowala i zielarki."],
  staw: [() => miejsce.rodzaj === "kraina" && Boolean(stawObok()) && !bohater.wWalce, "W stawie złowisz ryby. Każdy nowy gatunek wzmacnia postać na stałe, a karczmarka Jagna robi z ryb dania na walkę. Stawy widać na mapie jako niebieskie koła."],
  brama: [() => miejsce.rodzaj === "kraina" && miejsce.bramy.some((b2) => odleglosc(b2, bohater) < 14), "To wejście do lochu. Zacznij od wariantu łatwego: ma 5 pięter, a po przegranej możesz wrócić do ostatniego strażnika."],
  zamach: [() => !automat && wrogowie.some((w) => w.rodzaj !== "slaby" && w.zamachCzas > 0 && w.cel === bohater && odleglosc(w, bohater) < 8), "Przewrót tuż przed ciosem to idealny unik: czas na chwilę zwalnia, a następny atak jest dużo mocniejszy. Tak samo działa umiejętność z tarczą."],
  noc: [() => pora() === "noc" && !wBezpiecznym(), "Zapadła noc. Wrogowie są groźniejsi, ale zostawiają lepsze łupy. Do rana prześpisz się w karczmie."],
  osada: [() => wWiosce(bohater.x, bohater.z), "Osada jest bezpieczna jak miasto. Starosta zleca karawany, a handlarka codziennie ma inne towary."],
  portal: [() => miejsce.rodzaj === "loch" && !wyprawa.krater && Boolean(miejsce.portal), "Piętro czyste. Zanim wejdziesz w portal, zajrzyj do skrzyń."],
};
for (const [id, tekst] of Object.entries(PRZEDSTAWIENIA)) SPOTKANIA["npc-" + id] = [() => powoli() && miejsce.kraina === "poludnie" && miejsce.npc.some((n) => n.id === id && odleglosc(n, bohater) < (PRZYBYCIE[id] ? 24 : 7)), tekst]; // nowy gracz: kto jest kim w mieście
let spotkanie = null; // { id, t }
// Raz na sekundę. Opisy idą po jednym i czekają na koniec samouczka.
function pilnujSpotkan() {
  if (odlozonaPostac || wyprawa?.krater || okno || trwaScena || bohater.martwy || ustawienia.bezRad) return;
  if (spotkanie) { if ((spotkanie.t -= 1) <= 0) zamknijSpotkanie(); return; }
  if (postac.poziom > DLA_NOWYCH || postac.obieg || SAMOUCZEK[postac.samouczek]) return;
  const id = Object.keys(SPOTKANIA).find((x) => !postac.widziane["raz-" + x] && SPOTKANIA[x][0]());
  if (!id) return;
  postac.widziane["raz-" + id] = 1; spotkanie = { id, t: 12 };
  element("samouczek-krok").textContent = "💡"; element("samouczek-tekst").textContent = SPOTKANIA[id][1]; element("samouczek-pomin").textContent = "Rozumiem";
}
function zamknijSpotkanie() { spotkanie = null; stanSamouczka = null; element("samouczek-pomin").textContent = "Pomiń samouczek"; element("samouczek").hidden = true; }
