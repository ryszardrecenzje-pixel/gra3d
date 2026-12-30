// Wróg osobisty (postac.nemezis): zwykły potwór, który pokonał gracza albo poprzysiągł mu zemstę. Ma imię, pamięta, wraca coraz silniejszy.
// { imie, id, stopien, wygrane, przegrane, loch, cechy }. Pojawia się tylko tam, gdzie są przygody pięter (zwyklaDroga).

const NEMEZIS = { szansa: 0.24, msciciel: 0.4, ucieczka: 0.55, maks: 8, zycie: 0.22, sila: 0.07 };
const IMIONA_NEMEZIS = [["Żarn", "Morwen", "Skowyt", "Grud", "Ozor", "Trzask", "Wierzba", "Kłak", "Sadza", "Mruk", "Zgrzyt", "Popielec"], ["Łamikość", "Bez Powieki", "Trzy Rany", "Zjadacz Lin", "Zła Pamięć", "Gwóźdź", "Dziewiąty Palec", "Krzywy Uśmiech", "Zimna Zupa", "Bez Snu"]];
const SLOWA_NEMEZIS = {
  pierwszy: ["„Ty mnie nie pamiętasz. Ja pamiętam wszystko.”", "„Szukam cię od wielu pięter.”", "„To za tych, których tam zostawiasz.”"],
  wygrana: ["„Znowu ty? Ostatnio tak ładnie się padało.”", "„Mam jeszcze ślad twojej krwi na butach.”", "„Miło, że wracasz. Lubię powtórki.”"],
  przegrana: ["„Myślisz, że to był mój koniec? To był początek.”", "„Ta blizna jest od ciebie. Teraz moja kolej.”", "„Tym razem nie skończę w dymie.”"],
};
OSIAGNIECIA.nemezis = { ikona: "🗡️", nazwa: "Sprawy osobiste", opis: "Pokonaj na dobre pięciu wrogów osobistych jedną postacią", warunek: (p) => (p.licznik.nemezis || 0) >= 5 };
STROJE.zemsta = { dzial: "plaszcz", nazwa: "Zamkniętych porachunków", kolor: "#7a1f3a", nemezis: true };

const nemezisMozliwy = () => Boolean(postac) && !odlozonaPostac && przygodyOtwarte();
function nowyNemezis(id, wygrane) {
  const cechy = Object.keys(CECHY).sort(() => Math.random() - 0.5).slice(0, 3);
  postac.nemezis = { imie: `${losowy(IMIONA_NEMEZIS[0])} ${losowy(IMIONA_NEMEZIS[1])}`, id, stopien: 1, wygrane, przegrane: 0, loch: wyprawa?.loch || null, cechy };
}
// Woła to zranBohatera po porażce. Zwraca zdanie do okna porażki albo "".
function zapamietajPogromce(w) {
  if (!w || !nemezisMozliwy() || !zwyklaDroga() || !wrogowie.includes(w)) return "";
  const n = postac.nemezis;
  if (w.nemezis && n) { n.stopien = Math.min(NEMEZIS.maks, n.stopien + 1); n.wygrane++; return `${n.imie} zapamięta tę wygraną i wróci z większą siłą.`; }
  if (n) return "";
  // Gdy pokonuje boss, chwali się tym jego przyboczny.
  nowyNemezis(w.rodzaj === "boss" ? mieszkancy(wyprawa.loch).at(-1) : w.id, 1);
  return `Ktoś już się tym chwali. Masz wroga osobistego: ${postac.nemezis.imie}.`;
}
// Po ukończonym lochu ktoś może poprzysiąc zemstę, więc historia rusza także u tych, którzy nie przegrywają.
function moznaZemsta() {
  if (!nemezisMozliwy() || !zwyklaDroga() || postac.nemezis || Math.random() > NEMEZIS.msciciel) return;
  nowyNemezis(mieszkancy(wyprawa.loch).at(-1), 0);
  dziennik(`🗡️ ${postac.nemezis.imie} widzi śmierć władcy lochu i poprzysięga ci zemstę.`, "#ff9ab0");
}
function postawNemezis(u, poziom, sila) {
  const n = postac.nemezis, los = losKomnaty(97);
  if (!n || !PRZECIWNICY[n.id] || !nemezisMozliwy() || !zwyklaDroga() || !wyprawa.komnata || ["spiacy", "ucieczka"].includes(miejsce.przygoda?.rodzaj) || wyprawa.nemezisByl || los() > NEMEZIS.szansa) return;
  const sale = u.sale.filter((s) => s !== u.start && s !== u.koniec && !zaKrata(s)), s = zListy(sale.length ? sale : [u.koniec], los), w = dodajWroga(n.id, s.x, s.z, poziom, { rodzaj: "elita", sila: sila * (1 + NEMEZIS.sila * n.stopien) });
  w.maks = w.zycie = Math.round(w.maks * (1.3 + NEMEZIS.zycie * n.stopien));
  Object.assign(w, { nazwa: `🗡️ ${n.imie}`, nemezis: true, tlo: true, cechy: n.cechy.slice(0, Math.min(3, Math.ceil(n.stopien / 2))), domX: w.x, domZ: w.z, poSmierci: () => pokonanyNemezis(w) });
  wypchnij(w, 0.8); miejsce.nemezis = w;
}
function ruszNemezis() {
  const w = miejsce.nemezis, n = postac.nemezis;
  if (!w || !n || w.przywital || w.martwy || w.schowany || odleglosc(w, bohater) > 13) return;
  w.przywital = true; rozzlosc(w, bohater); zagrajDzwiek("sztuczka"); wstrzasnij(0.25);
  oglos(`🗡️ ${n.imie}`, losowy(SLOWA_NEMEZIS[n.przegrane ? "przegrana" : n.wygrane ? "wygrana" : "pierwszy"]));
}
function pokonanyNemezis(w) {
  const n = postac.nemezis, ranga = ROZMIARY[wyprawa.rozmiar].ranga;
  wyprawa.nemezisByl = true; if (postac.trwa) postac.trwa.nemezisByl = true;
  if (!n) return;
  // Młody wróg może się wymknąć. Dopiero trzeci stopień walczy do końca.
  if (n.stopien < 3 && Math.random() < NEMEZIS.ucieczka) {
    n.stopien++; n.przegrane++;
    polozLup(w, { sprzet: losowyLup(w.poziom, wyprawa.loch, "rzadki", ranga) });
    rozprysnij(w.x, 1, w.z, "dym", 50, 7); w.model.grupa.visible = false;
    oglos(`${n.imie} znika w dymie`, "To jeszcze nie koniec tej historii.");
  } else {
    polozLup(w, { sprzet: losowyLup(w.poziom, wyprawa.loch, n.stopien > 2 ? zaWyczyn("nemezis-" + n.stopien) : "epicki", ranga + 1) });
    polozLup(w, { material: "esencja", ile: 2 + n.stopien });
    postac.licznik.nemezis = (postac.licznik.nemezis || 0) + 1;
    postac.porachunki = [...(postac.porachunki || []), { imie: n.imie, stopien: n.stopien, wygrane: n.wygrane }].slice(-12);
    postac.nemezis = null; slup(w.x, w.z, "swiatlo", 1.4); dajStroj("zemsta");
    oglos("🗡️ Porachunki zamknięte", `${n.imie} już nie wróci.`);
  }
  sprawdzOsiagniecia(); zapiszGre();
}
// Wpis w bestiariuszu.
function kafleNemezis() {
  const n = postac.nemezis, dawni = postac.porachunki || [];
  if (!n && !dawni.length) return [];
  return [el("h3", "🗡️ Wróg osobisty"), n ? el("div", "", "kafel", [el("strong", `${n.imie} · siła ${"★".repeat(n.stopien)}`), el("small", `${PRZECIWNICY[n.id].nazwa}. Wygrane z tobą: ${n.wygrane}. Ucieczki: ${n.przegrane}. Może czekać na każdym piętrze lochu.`)]) : el("p", "Na razie nikt cię nie szuka.", "ciche"),
    dawni.length ? el("p", `Zamknięte porachunki: ${dawni.map((x) => x.imie).join(", ")}.`, "ciche") : null].filter(Boolean);
}
