// Bestiariusz: ile razy gracz pokonał każdy rodzaj wroga (postac.bestiariusz) i gwiazdki za polowanie.

const GWIAZDKI = { zwykly: [10, 50, 200, 800], boss: [1, 3, 10, 25], wiedza: 0.04, naPunkt: 10 }; // wiedza: o tyle mocniej bijesz ten rodzaj za gwiazdkę; naPunkt: co ile gwiazdek punkt umiejętności
// Wszystkie rodzaje wrogów z lochów, ich bossowie i mimik. [id, loch, czy boss]
const SPIS_WROGOW = (() => {
  const lista = new Map();
  for (const loch of Object.keys(LOCHY)) { for (const id of mieszkancy(loch)) if (!lista.has(id)) lista.set(id, [id, loch, false]); lista.set(bossLochu(loch), [bossLochu(loch), loch, true]); if (LOCHY[loch].tajny) lista.set(LOCHY[loch].tajny.boss, [LOCHY[loch].tajny.boss, loch, true, true]); }
  lista.set("mimik", ["mimik", null, false]);
  return lista;
})();
const progiWroga = (id) => (id === "mimik" ? GWIAZDKI.boss : GWIAZDKI[SPIS_WROGOW.get(id)?.[2] ? "boss" : "zwykly"]);
const gwiazdkiWroga = (id) => { const ile = postac.bestiariusz[id] || 0; return ile ? progiWroga(id).filter((p) => ile >= p).length : 0; };
const gwiazdkiRazem = () => Object.keys(postac.bestiariusz).reduce((s, id) => s + gwiazdkiWroga(id), 0);
const punktyBestiariusza = () => Math.floor(gwiazdkiRazem() / GWIAZDKI.naPunkt);
const wiedzaOWrogu = (id) => 1 + gwiazdkiWroga(id) * GWIAZDKI.wiedza;

function zapiszWBestiariuszu(w) {
  if (!SPIS_WROGOW.has(w.id) || wyprawa?.wyzwanie || wyprawa?.pojedynek || wyprawa?.potyczka) return;
  const przed = gwiazdkiWroga(w.id), punkty = punktyBestiariusza(), nowy = !postac.bestiariusz[w.id];
  postac.bestiariusz[w.id] = (postac.bestiariusz[w.id] || 0) + 1;
  const ile = gwiazdkiWroga(w.id), { nazwa } = PRZECIWNICY[w.id];
  if (nowy) dziennik(`📖 Nowy wpis w bestiariuszu: ${nazwa}`, "#c8b8ff");
  if (ile === przed) return;
  const zloto = Math.round((20 + w.poziom * 6) * ile);
  postac.zloto += zloto;
  dziennik(`📖 ${nazwa} ${"⭐".repeat(ile)}: bijesz ten rodzaj o ${Math.round(ile * GWIAZDKI.wiedza * 100)}% mocniej, ${liczba(zloto)} zł`, "#ffd86a");
  zagrajDzwiek("moneta");
  if (punktyBestiariusza() > punkty) { postac.punktyUmiejetnosci++; oglos("📖 Znawca potworów", `${gwiazdkiRazem()} gwiazdek w bestiariuszu: punkt umiejętności!`); }
}

// ---------- Okno ----------

// Portrety powstają po jednym, gdy okno jest otwarte, żeby gra się nie zacięła.
let kolejkaPortretow = [];
function malujPortrety() {
  const obraz = kolejkaPortretow.shift();
  if (!obraz) return;
  if (obraz.isConnected) obraz.src = portret(obraz.dataset.kto);
  setTimeout(malujPortrety, 25);
}
function rysujBestiariusz() {
  const razem = gwiazdkiRazem(), wszystkie = SPIS_WROGOW.size * 4, poznane = [...SPIS_WROGOW.keys()].filter((id) => postac.bestiariusz[id]).length, grupy = new Map();
  for (const wpis of SPIS_WROGOW.values()) { const g = wpis[4] || (wpis[1] ? LOCHY[wpis[1]].nazwa : "Ukryte komnaty"); if (!grupy.has(g)) grupy.set(g, []); grupy.get(g).push(wpis); }
  kolejkaPortretow = [];
  const karta = ([id, , boss, tajny]) => {
    const ile = postac.bestiariusz[id] || 0, p = PRZECIWNICY[id], g = gwiazdkiWroga(id), nastepny = progiWroga(id)[g];
    if (!ile) return el("div", "", "kafel wrog zamkniety", [el("span", tajny ? "❔" : boss ? "👑" : "👣", "portret"), el("div", "", "", [el("strong", "Nieznany"), el("small", tajny ? "Podobno ktoś tu jeszcze jest…" : boss ? "Boss tego miejsca" : "Czeka na pierwsze spotkanie")])]);
    const obraz = portrety[p.nazwa] ? el("img", "", "portret") : el("img", "", "portret czeka"); obraz.alt = "";
    if (portrety[p.nazwa]) obraz.src = portrety[p.nazwa]; else { obraz.dataset.kto = p.nazwa; kolejkaPortretow.push(obraz); }
    const slabe = [].concat(p.slabosc || []), odporne = [].concat(p.odpornosc || []), nazwy = (l) => l.map((x) => ZYWIOLY[x] || x).join(", ");
    return el("div", "", "kafel wrog" + (g === 4 ? " mam" : ""), [obraz, el("div", "", "", [el("strong", p.nazwa), el("span", "⭐".repeat(g) + "☆".repeat(4 - g), "gwiazdki"), el("small", nastepny ? `Pokonani: ${ile} z ${nastepny}` : `Pokonani: ${ile}. Wiesz o nim wszystko.`), g && slabe.length ? el("small", `Słabość: ${nazwy(slabe)}`) : null, g > 1 && odporne.length ? el("small", `Odporność: ${nazwy(odporne)}`) : null].filter(Boolean))]);
  };
  const tresc = [...kafleNemezis(), el("p", `Poznane rodzaje: ${poznane} z ${SPIS_WROGOW.size}. Gwiazdki: ${razem} z ${wszystkie}. Do następnego punktu umiejętności: ${GWIAZDKI.naPunkt - razem % GWIAZDKI.naPunkt}.`), el("p", `Każda gwiazdka to złoto i o ${Math.round(GWIAZDKI.wiedza * 100)}% mocniejsze ciosy w ten rodzaj wroga. Pierwsza zdradza słabość, druga odporność.`, "ciche"),
    ...[...grupy].flatMap(([nazwa, lista]) => { const znane = lista.filter(([id]) => postac.bestiariusz[id]).length; const d = el("details", "", "", [el("summary", `${nazwa}: ${znane} z ${lista.length}`), el("div", "", "kafle wrogowie", lista.map(karta))]); d.open = znane > 0; return [d]; }), el("h3", "🎣 Spis ryb"), ...spisRyb()];
  setTimeout(malujPortrety, 60);
  return tresc;
}
