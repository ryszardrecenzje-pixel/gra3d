// Połączenia umiejętności: cios a zostawia na wrogu ślad, a cios b użyty zaraz po nim robi coś jeszcze. Każda klasa ma trzy własne.
// postac.sploty: { id: ile razy }. Nieodkryte połączenie pokazuje tylko pierwszy cios. Nazwy a i b to numery ciosów z umiejetnosci.js i nowe-klasy.js.

const SPLOT = { slad: 6, przerwa: 6 }; // ile sekund trzyma się ślad i co ile może zadziałać to samo połączenie
// Skutki: wybuch i rana (część ataku), lancuch (tyle samo dla czterech sąsiadów), chmura (część ataku przez cztery uderzenia), stop (sekundy), kruchosc, leczenie, tarcza (część życia), energia.
const SPLOTY = {
  mur: { klasa: "wojownik", a: "tarczownik", b: "klasowy", nazwa: "Młot na kowadło", ikona: "🔨", styl: "gwiazdy", rana: 1, kruchosc: 0.2 },
  lawina: { klasa: "wojownik", a: "trzesienie", b: "skok", nazwa: "Lawina", ikona: "🏔️", styl: "ziemia", wybuch: 1.4, stop: 1 },
  siecWir: { klasa: "wojownik", a: "siec", b: "wir", nazwa: "Wir w sieci", ikona: "🕸️", styl: "wir", wybuch: 1.1, energia: 14 },
  krwawySlad: { klasa: "zabojca", a: "klasowy", b: "egzekucja", nazwa: "Krwawy ślad", ikona: "🩸", styl: "egzekucja", rana: 1.2, leczenie: 0.05 },
  zlyWiatr: { klasa: "zabojca", a: "piasek", b: "chmura", nazwa: "Zły wiatr", ikona: "🌫️", styl: "trucizna", chmura: 1.6 },
  zPlecow: { klasa: "zabojca", a: "dym", b: "plecy", nazwa: "Nikt nie widział", ikona: "🗡️", styl: "mrok", rana: 1.8 },
  paraMaga: { klasa: "mag", a: "klasowy", b: "kula", nazwa: "Wybuch pary", ikona: "♨️", styl: "lod", wybuch: 1.2 },
  odlamkiLodu: { klasa: "mag", a: "zamrozenie", b: "grom", nazwa: "Lodowe odłamki", ikona: "🧊", styl: "lod", lancuch: 1.1 },
  zapadniecie: { klasa: "mag", a: "czarnaDziura", b: "meteor", nazwa: "Zapadnięte niebo", ikona: "🌌", styl: "mrok", wybuch: 1.8, stop: 1 },
  koscianyKrzyk: { klasa: "nekromanta", a: "krzyk", b: "wlocznia", nazwa: "Krzyk w kościach", ikona: "💀", styl: "mrok", rana: 1.2, stop: 1 },
  wybuchZarazy: { klasa: "nekromanta", a: "mor", b: "eksplozja", nazwa: "Pękająca zaraza", ikona: "🦠", styl: "trucizna", chmura: 1.8 },
  dlugKrwi: { klasa: "nekromanta", a: "gnicie", b: "krwawaOfiara", nazwa: "Dług krwi", ikona: "🫀", styl: "krew", rana: 1.2, leczenie: 0.1 },
  gwozdz: { klasa: "lowca", a: "klasowy", b: "lowca-0-2", nazwa: "Strzała w strzałę", ikona: "🏹", styl: "uderzenie", rana: 1.3 },
  plonaceSidla: { klasa: "lowca", a: "lowca-2-1", b: "lowca-1-5", nazwa: "Płonące sidła", ikona: "🔥", styl: "ogien", chmura: 1.7 },
  zWiatrem: { klasa: "lowca", a: "lowca-3-3", b: "lowca-1-3", nazwa: "Z wiatrem", ikona: "🍃", styl: "wir", lancuch: 1, energia: 12 },
  blask: { klasa: "paladyn", a: "klasowy", b: "paladyn-0-1", nazwa: "Podwójny blask", ikona: "☀️", styl: "swiatlo", wybuch: 1, leczenie: 0.05 },
  wyrokBram: { klasa: "paladyn", a: "paladyn-1-1", b: "paladyn-0-5", nazwa: "Taran", ikona: "🛡️", styl: "gwiazdy", rana: 1.3, tarcza: 0.12 },
  gromSkruchy: { klasa: "paladyn", a: "paladyn-3-3", b: "paladyn-3-1", nazwa: "Skute gromem", ikona: "⛓️", styl: "blyskawica", lancuch: 1.3 },
  szescCiosow: { klasa: "mnich", a: "klasowy", b: "mnich-0-1", nazwa: "Szósty cios", ikona: "👊", styl: "uderzenie", rana: 1.1, energia: 10 },
  zawirowanie: { klasa: "mnich", a: "mnich-1-1", b: "mnich-3-1", nazwa: "Pchnięty wiatr", ikona: "🌪️", styl: "wir", wybuch: 1.3 },
  piescSkaly: { klasa: "mnich", a: "mnich-0-3", b: "mnich-3-3", nazwa: "Pęknięty splot", ikona: "💮", styl: "gwiazdy", rana: 1, kruchosc: 0.25 },
  przeskok: { klasa: "szaman", a: "klasowy", b: "szaman-0-1", nazwa: "Echo gromu", ikona: "⚡", styl: "blyskawica", lancuch: 0.9 },
  mokryPiorun: { klasa: "szaman", a: "szaman-2-3", b: "szaman-0-3", nazwa: "Burza w kałuży", ikona: "🌧️", styl: "blyskawica", wybuch: 1.4, stop: 0.8 },
  szczelina: { klasa: "szaman", a: "szaman-1-1", b: "szaman-1-5", nazwa: "Szczelina", ikona: "🌋", styl: "ogien", chmura: 1.8 },
  rozniecony: { klasa: "smoczy", a: "klasowy", b: "smoczy-0-3", nazwa: "Rozniecony żar", ikona: "🌶️", styl: "ogien", wybuch: 1.2 },
  wachlarzOgnia: { klasa: "smoczy", a: "smoczy-0-1", b: "smoczy-2-1", nazwa: "Płonąca glewia", ikona: "🔥", styl: "ogien", chmura: 1.5, energia: 10 },
  ryki: { klasa: "smoczy", a: "smoczy-3-1", b: "smoczy-2-5", nazwa: "Nikt nie ucieknie", ikona: "🐲", styl: "wybuch", wybuch: 1.3, kruchosc: 0.2 },
  otwartaZyla: { klasa: "wampir", a: "klasowy", b: "wampir-0-1", nazwa: "Otwarta żyła", ikona: "🩸", styl: "krew", rana: 1.2, leczenie: 0.04 },
  toast: { klasa: "wampir", a: "wampir-3-1", b: "wampir-1-5", nazwa: "Toast za poległych", ikona: "🥂", styl: "krew", wybuch: 1.3, leczenie: 0.05 },
  zKaluzy: { klasa: "wampir", a: "wampir-2-1", b: "wampir-2-5", nazwa: "Z kałuży w skrzydła", ikona: "🦇", styl: "mrok", lancuch: 1.1 },
  jadWRane: { klasa: "odmieniec", a: "klasowy", b: "odmieniec-0-1", nazwa: "Jad w ranę", ikona: "🧪", styl: "trucizna", chmura: 1.4 },
  zimnyPot: { klasa: "odmieniec", a: "odmieniec-1-1", b: "odmieniec-2-1", nazwa: "Zimny pot", ikona: "🥶", styl: "ziemia", rana: 1.2, stop: 1 },
  posag: { klasa: "odmieniec", stan: (w, cios) => w.kamien && !cios.kamien && cios.mnoznik >= 1.5, jak: "Uderz mocną umiejętnością wroga zamienionego w kamień", nazwa: "Rozbity posąg", ikona: "🗿", styl: "ziemia", wybuch: 1.6 },
  oblok: { stan: (w, cios) => w.trucizna > 0 && zywiolCiosu(cios) === "ogien", jak: "Podpal zatrutego wroga", nazwa: "Toksyczny obłok", ikona: "☣️", styl: "trucizna", chmura: 1.2 },
  pekniecie: { stan: (w, cios) => w.ogluszony > 0 && !w.kamien && cios.mnoznik >= 1.5 && zywiolCiosu(cios) === "obuch", jak: "Uderz ogłuszonego wroga ciężkim ciosem", nazwa: "Pęknięty pancerz", ikona: "💢", styl: "gwiazdy", rana: 0.6, kruchosc: 0.2 },
};
const mojeSploty = () => Object.entries(SPLOTY).filter(([, s]) => !s.klasa || s.klasa === postac.klasa);
// Które połączenie da teraz ten cios na tym wrogu. Zwraca numer albo undefined.
const gotowySplot = (w, cios) => cios?.id && mojeSploty().find(([id, s]) => !((bohater.sploty?.[id] || 0) > czasGry) && (s.stan ? s.stan(w, cios) : s.b === cios.id && w.slady?.[s.a] > czasGry))?.[0];

// Wołane przy trafieniu umiejętnością, zanim zmieni ona stan wroga.
function splotCiosu(w, cios) {
  if (!cios?.id) return;
  const id = gotowySplot(w, cios);
  if (mojeSploty().some(([, s]) => s.a === cios.id)) (w.slady ||= {})[cios.id] = czasGry + SPLOT.slad;
  if (id) wykonajSplot(id, w);
}
function wykonajSplot(id, w) {
  const s = SPLOTY[id], b2 = bohater, atak = silaAtaku(), [kolor] = KOLORY_EFEKTOW[s.styl] || KOLORY_EFEKTOW.uderzenie, { x, z } = w, y = miejsce.wysokosc(x, z), rana = (n, ile) => zran(n, atak * ile, kolor);
  (b2.sploty ||= {})[id] = czasGry + SPLOT.przerwa;
  if (s.a) delete w.slady[s.a];
  if (id === "posag") { w.kamien = false; w.ogluszony = Math.min(w.ogluszony, 0.5); }
  napisNad(b2, `${s.ikona} ${s.nazwa}!`, "#ffe9a0", 20);
  rozprysnij(x, y + 1, z, s.styl, 34, 8); pierscien(x, z, s.wybuch || s.chmura ? 4 : 2.4, s.styl, 0.5); wstrzasnij(0.25); zagrajDzwiek("krytyk");
  for (const n of wrogowWokol(x, z, 4)) if (zasadaWiezy("sploty")) pokazOdsloniecie(n);
  if (s.stop) for (const n of wrogowWokol(x, z, 3.5)) if (n.rodzaj !== "odlamek" && !(n.odporny > 0)) { n.ogluszony = s.stop * (n.rodzaj === "boss" ? 0.5 : 1); n.odporny = n.ogluszony + 5; przerwijZamach(n); }
  if (s.kruchosc) { w.kruchosc = Math.max(w.kruchosc, 5); w.kruchoscIle = Math.max(w.kruchoscIle || 0, s.kruchosc); }
  if (s.rana) rana(w, s.rana);
  if (s.wybuch) for (const n of wrogowWokol(x, z, 4)) rana(n, s.wybuch * (n === w ? 1 : 0.7));
  if (s.lancuch) for (const n of [w, ...wrogowWokol(x, z, 8).filter((q) => q !== w).sort((p, q) => odleglosc(p, w) - odleglosc(q, w)).slice(0, 4)]) { if (n !== w) promien(x, z, n.x, n.z, y + 1, kolor, 0.1); rana(n, s.lancuch * (n === w ? 1 : 0.7)); }
  if (s.chmura) for (let i = 1; i < 5; i++) poCzasie(i * 0.7, () => { pierscien(x, z, 3.6, s.styl, 0.6); rozprysnij(x, y + 0.4, z, s.styl, 12, 4); for (const n of wrogowWokol(x, z, 3.6)) rana(n, s.chmura / 4); });
  if (s.leczenie) ulecz(maksZycie() * s.leczenie);
  if (s.tarcza) b2.tarcza = Math.max(b2.tarcza, maksZycie() * s.tarcza);
  if (s.energia) b2.energia = Math.min(maksEnergia(), b2.energia + s.energia);
  const ile = postac.sploty[id] = (postac.sploty[id] || 0) + 1;
  if (ile === 1 && !odlozonaPostac) { oglos(`${s.ikona} Nowe połączenie: ${s.nazwa}`, opisSplotu(s)); sprawdzOsiagniecia(); }
}
const opisSplotu = (s) => [s.rana && `rani za ${procent(s.rana)} ataku`, s.wybuch && `wybuch wokół: ${procent(s.wybuch)} ataku`, s.lancuch && `przeskakuje na czterech sąsiadów: ${procent(s.lancuch)} ataku`, s.chmura && `obłok przez 3 sekundy: ${procent(s.chmura)} ataku`, s.stop && `zatrzymuje wrogów na ${String(s.stop).replace(".", ",")} s`, s.kruchosc && `cel dostaje +${procent(s.kruchosc)} obrażeń`, s.leczenie && `leczy ${procent(s.leczenie)} życia`, s.tarcza && `tarcza ${procent(s.tarcza)} życia`, s.energia && `energia +${s.energia}`].filter(Boolean).join(", ");
const wszystkieSploty = () => mojeSploty().every(([id]) => postac.sploty[id]);

function rysujSploty() {
  const nazwa = (id) => (id === "klasowy" ? klasa().cios.nazwa : UMIEJETNOSCI[postac.klasa].flatMap((d) => d.lista).find((u) => u.id === id)?.nazwa || id), lista = mojeSploty();
  return [el("h3", `Połączenia ciosów (${lista.filter(([id]) => postac.sploty[id]).length} z ${lista.length})`), el("p", `Niektóre umiejętności użyte jedna po drugiej na tym samym wrogu, w ciągu ${SPLOT.slad} sekund, robią coś więcej. Gdy odkryte połączenie jest gotowe, właściwy przycisk na pasku świeci.`, "ciche"),
    el("div", "", "kafle", lista.map(([id, s]) => {
      const mam = postac.sploty[id];
      return el("div", "", "kafel" + (mam ? " mam" : ""), [el("strong", mam ? `${s.ikona} ${s.nazwa}` : "❔ Nieodkryte"), el("small", s.jak || `${nazwa(s.a)} → ${mam ? nazwa(s.b) : "???"}`), mam ? el("small", opisSplotu(s)) : null]);
    }))];
}
// Podświetla na pasku cios, który dokończy odkryte połączenie.
function podswietlSploty() {
  const w = cel && !cel.martwy ? cel : null;
  [...element("pasek").children].forEach((e, i) => { const c1 = pasekCiosow[i], id = w && c1 && !(bohater.odnowienia[c1.id] > 0) && gotowySplot(w, c1); e.classList.toggle("splot", Boolean(id && postac.sploty[id])); });
}
OSIAGNIECIA.splot = { ikona: "🪢", nazwa: "Jedno po drugim", opis: "Odkryj wszystkie połączenia ciosów jednej klasy", warunek: () => wszystkieSploty() };
