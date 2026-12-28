// Podsumowanie po lochu: czas, śmierci i obrażenia każdego gracza. Panel nie zatrzymuje gry, a liczby zostają w postac.przebiegi.
// Liczniki trzyma wyprawa.stat, więc przechodzą na kolejne piętra i przetrwają przerwanie lochu.

const PRZEBIEGI = { ile: 15, widac: 25 }; // ile ostatnich lochów pamiętać i ile sekund stoi panel
const POLA_STATYSTYK = ["zadane", "otrzymane", "smierci", "podniesieni", "pokonani"];
let wynikiLochu = null; // { opis, gracze: Map(numer → liczby), t }

const statLochu = () => (wyprawa.stat ||= { czas: 0, zadane: 0, otrzymane: 0, smierci: 0, podniesieni: 0, pokonani: 0 });
function policz(co, ile = 1) { if (wyprawa) statLochu()[co] += ile; }

// Woła to ukonczLoch. Każdy gracz wysyła reszcie własne liczby.
function podsumujLoch() {
  const s = statLochu(), w = wyprawa, osob = w.wspolny ? Math.max(1, w.ilu || 1, 1 + wLochuZeMna().length) : 1;
  const wpis = { kiedy: dzisiaj(), klasa: postac.klasa, poziom: postac.poziom, loch: w.loch, rozmiar: w.rozmiar, koszmar: w.koszmar || 0, osob, sila: osob > 1 ? w.silaDruzyny ?? 1 : 1, porazki: w.porazki || 0, rajd: w.rajd ? 1 : 0, zycie: Math.round(maksZycie()), czas: Math.round(s.czas) };
  for (const k of POLA_STATYSTYK) wpis[k] = Math.round(s[k]);
  postac.przebiegi = [...(postac.przebiegi || []), wpis].slice(-PRZEBIEGI.ile);
  const wczesniej = wynikiLochu?.pietro === w.pietro && w.wspolny ? wynikiLochu.gracze : new Map();
  wynikiLochu = { wpis, pietro: w.pietro, gracze: wczesniej, t: PRZEBIEGI.widac };
  wynikiLochu.gracze.set(graWspolnie() ? wspolna.nr : 0, { ...wpis, imie: postac.imie, ja: true });
  if (graWspolnie()) rozeslij({ r: "bil", f: w.pietro, b: POLA_STATYSTYK.map((k) => wpis[k]) });
  rysujWynikLochu();
}
function sprawdzBilans(d) { return Number.isInteger(d.f) && Array.isArray(d.b) && d.b.length === POLA_STATYSTYK.length && d.b.every((x) => Number.isFinite(x) && x >= 0) ? { r: "bil", f: d.f, b: d.b.map((x) => Math.round(Math.min(x, 1e15))) } : null; }
function przyjmijBilans(nr, d) {
  const o = wspolna.osoby.get(nr);
  if (!o || !wyprawa?.wspolny || d.f !== wyprawa.pietro) return;
  // Liczby znajomego mogą przyjść, zanim portal otworzy się u mnie.
  if (wynikiLochu?.pietro !== d.f) wynikiLochu = { wpis: null, pietro: d.f, gracze: new Map(), t: PRZEBIEGI.widac };
  wynikiLochu.gracze.set(nr, { imie: o.imie, ...Object.fromEntries(POLA_STATYSTYK.map((k, i) => [k, d.b[i]])) });
  rysujWynikLochu();
}
const czasSlownie = (s) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
// Podpowiedź siły wrogów dla gospodarza. Sama niczego nie zmienia.
function radaSily({ wpis, gracze }) {
  if (!wpis || wpis.osob < 2 || goscLochu()) return "";
  const smierci = [...gracze.values()].reduce((a, g) => a + g.smierci, 0);
  if (wpis.sila > 0 && (wpis.porazki >= 2 || smierci >= wpis.osob * 3)) return `Ciężko poszło. Następnym razem możesz wybrać siłę wrogów „${SILY_DRUZYNY[wpis.sila - 1].nazwa}”.`;
  if (wpis.sila < 2 && !wpis.porazki && !smierci && wpis.otrzymane < wpis.zycie * 1.5) return `Poszło gładko. Spróbujcie siły „${SILY_DRUZYNY[wpis.sila + 1].nazwa}”: doświadczenia będzie więcej.`;
  return "";
}
function rysujWynikLochu() {
  const { wpis, gracze } = wynikiLochu, p = element("wynik-lochu"), wszyscy = [...gracze.values()], najwiecej = Math.max(1, ...wszyscy.map((g) => g.zadane));
  p.hidden = !wpis;
  if (!wpis) return;
  const zamknij = guzik("✕", () => { p.hidden = true; }); zamknij.setAttribute("aria-label", "Zamknij podsumowanie");
  const rada = radaSily(wynikiLochu), chwal = guzik("📣 Pochwal się", () => { p.hidden = true; pochwalSie({ tytul: LOCHY[wpis.loch].nazwa, opis: `${wpis.rajd ? "Rajd" : ROZMIARY[wpis.rozmiar].nazwa} ukończony w ${czasSlownie(wpis.czas)}${wszyscy.length > 1 ? `, ${wszyscy.length} osoby` : ""}` }); });
  p.replaceChildren(el("header", "", "", [el("strong", `${LOCHY[wpis.loch].nazwa} · ⏱ ${czasSlownie(wpis.czas)}${wpis.porazki ? ` · porażki: ${wpis.porazki}` : ""}`), zamknij]),
    ...wszyscy.sort((x, y) => y.zadane - x.zadane).map((g) => { const w = el("div", "", "gracz" + (g.ja ? " ja" : ""), [el("strong", g.imie), el("span", `⚔️ ${liczba(g.zadane)}`), el("span", `🛡️ ${liczba(g.otrzymane)}`), el("span", `💀 ${g.smierci}`), g.podniesieni ? el("span", `🤝 ${g.podniesieni}`) : null].filter(Boolean)); w.style.setProperty("--czesc", `${Math.round(g.zadane / najwiecej * 100)}%`); return w; }),
    ...(rada ? [el("p", rada)] : []), ...(odlozonaPostac ? [] : [chwal]));
}
function ruszWynikLochu(dt) {
  if (!wynikiLochu || element("wynik-lochu").hidden) return;
  if ((wynikiLochu.t -= dt) <= 0) element("wynik-lochu").hidden = true;
}

// ---------- Historia w oknie „Osiągnięcia” ----------

const opisPrzebiegu = (p) => (p.rajd ? "Rajd: " : "") + `${LOCHY[p.loch]?.nazwa || p.loch}, ${ROZMIARY[p.rozmiar].nazwa.toLowerCase()}${p.koszmar ? `, koszmar ${p.koszmar}` : ""}`;
const tekstPrzebiegow = () => ["RPG Rozwój 3D, wersja " + WERSJA, ...(postac.przebiegi || []).map((p) => [p.kiedy, KLASY[p.klasa]?.nazwa || p.klasa, `poziom ${p.poziom}`, opisPrzebiegu(p), `osób ${p.osob}`, `siła ${SILY_DRUZYNY[p.sila].nazwa}`, `czas ${czasSlownie(p.czas)}`, `porażki ${p.porazki}`, `śmierci ${p.smierci}`, `zadane ${p.zadane}`, `otrzymane ${p.otrzymane}`, `życie ${p.zycie}`].join("; "))].join("\n");
function rysujPrzebiegi() {
  const lista = postac.przebiegi || [];
  if (!lista.length) return [];
  const kopiuj = guzik("📋 Skopiuj liczby", () => navigator.clipboard?.writeText(tekstPrzebiegow()).then(() => { kopiuj.textContent = "Skopiowano"; }, () => { kopiuj.textContent = "Przeglądarka nie pozwala kopiować"; }));
  return [el("h3", "Ostatnie lochy"), el("p", "Skopiowane liczby możesz wysłać autorowi gry, żeby lepiej dobrał siłę wrogów. Nie ma w nich imion.", "ciche"),
    el("ul", "", "cele", [...lista].reverse().map((p) => el("li", `${opisPrzebiegu(p)} · ${p.osob > 1 ? `${p.osob} osoby` : "solo"} · ⏱ ${czasSlownie(p.czas)} · 💀 ${p.smierci} · ⚔️ ${liczba(p.zadane)} · 🛡️ ${liczba(p.otrzymane)}`))), el("div", "", "rzad", [kopiuj])];
}
