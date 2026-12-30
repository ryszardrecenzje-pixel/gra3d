// Zakład przed wejściem do lochu: gracz sam wybiera utrudnienia i stawia złoto. Za pokonanego bossa stawka wraca z nawiązką i przedmiotem.
// wybranyZaklad: to, co zaznaczono w rozmowie. wyprawa.zaklad: { ids, stawka, czas, przegrany }, jest w zapisie wyprawy.

const ZAKLADY = {
  sucho: { ikona: "🚱", nazwa: "Na sucho", opis: "Mikstury życia nie działają" },
  buty: { ikona: "🦶", nazwa: "Ciężkie buty", opis: "Bez przewrotów" },
  szklo: { ikona: "🔮", nazwa: "Kruche kości", opis: "Wrogowie zadają o 35% więcej obrażeń", atak: 1.35 },
  tlum: { ikona: "🐂", nazwa: "Twarde karki", opis: "Wrogowie mają o 40% więcej życia", zycie: 1.4 },
  zegar: { ikona: "⏱️", nazwa: "Na czas", opis: "Zdążysz w wyznaczonym czasie" },
};
const ZAKLAD = { ile: 3, naPietro: 100, zysk: [1, 2.2, 4], jakosc: ["rzadki", "epicki", "epicki"], nazwyJakosci: ["rzadka", "epicka", "epicka, a za pierwszą taką wygraną w każdym wariancie lochu legendarna"], nauka: 0.06 };
OSIAGNIECIA.zaklady = { ikona: "🤝", nazwa: "Dom zawsze przegrywa", opis: "Wygraj zakład z trzema utrudnieniami naraz", warunek: (p) => p.licznik.zakladyTrzy > 0 };
let wybranyZaklad = [];
const stawkaZakladu = (r) => Math.round((40 + postac.poziom * 22) * [1, 2, 4][r]);
const zakladJest = (id) => Boolean(wyprawa?.zaklad && !wyprawa.zaklad.przegrany && wyprawa.zaklad.ids.includes(id));
const mnoznikZakladu = (pole) => (wyprawa?.zaklad && !wyprawa.zaklad.przegrany ? wyprawa.zaklad.ids : []).reduce((s, id) => s * (ZAKLADY[id][pole] || 1), 1);
const czasZakladu = (r) => ROZMIARY[r].komnaty * ZAKLAD.naPietro;
const minuty = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function rozmowaZakladu(loch) {
  const n = wybranyZaklad.length;
  pokazRozmowe("🤝 Zakład", ["„Założę się, że nie dasz rady. A jak dasz, zapłacę.” Odźwierny lochu pobrzękuje sakiewką.",
    el("p", `Wybierz od 1 do ${ZAKLAD.ile} utrudnień. Im więcej, tym lepsza wygrana. Stawkę płacisz przy wejściu, a tracisz ją, gdy padniesz albo skończy się czas.`),
    el("div", "", "warianty", Object.entries(ZAKLADY).map(([id, z]) => {
      const jest = wybranyZaklad.includes(id), b2 = guzik(`${jest ? "✔ " : ""}${z.ikona} ${z.nazwa}`, () => { wybranyZaklad = jest ? wybranyZaklad.filter((x) => x !== id) : [...wybranyZaklad, id]; rozmowaZakladu(loch); }, !jest && n >= ZAKLAD.ile);
      b2.append(el("small", id === "zegar" ? `${z.opis}: ${ROZMIARY.map((r, i) => `${r.ikona} ${minuty(czasZakladu(i))}`).join(", ")}` : z.opis)); b2.setAttribute("aria-pressed", jest); return b2;
    })),
    n ? el("p", `Wygrana: ${ROZMIARY.map((r, i) => `${r.ikona} ${liczba(Math.round(stawkaZakladu(i) * ZAKLAD.zysk[n - 1]))} zł na czysto`).join(", ")} oraz przedmiot jakości co najmniej: ${ZAKLAD.nazwyJakosci[n - 1]}. Stawka: ${ROZMIARY.map((r, i) => `${r.ikona} ${liczba(stawkaZakladu(i))} zł`).join(", ")}.`, "nagroda") : el("p", "Nic nie wybrano, więc wejdziesz bez zakładu.", "ciche")],
  [[n ? "Stoi! Wybierz wariant lochu" : "Wróć do bramy", () => rozmowaBrama(loch)], ...(n ? [["Bez zakładu", () => { wybranyZaklad = []; rozmowaBrama(loch); }]] : [])]);
}
// Wspólny loch nie zna zakładów. Kto nie ma na stawkę, wchodzi bez niego.
function przyjmijZaklad(r) {
  const ids = wybranyZaklad, stawka = stawkaZakladu(r);
  wybranyZaklad = [];
  if (!ids.length || moznaWspolnie({ loch: "krypta", rozmiar: r })) return null;
  if (postac.zloto < stawka) { dziennik("Za mało złota na stawkę, więc wchodzisz bez zakładu.", "#ff9a8a"); return null; }
  postac.zloto -= stawka;
  dziennik(`🤝 Zakład stoi: ${ids.map((id) => ZAKLADY[id].nazwa.toLowerCase()).join(", ")}. Stawka: ${liczba(stawka)} zł.`, "#ffd86a");
  return { ids, stawka, czas: 0 };
}
function przegrajZaklad(powod) {
  const z = wyprawa?.zaklad;
  if (!z || z.przegrany || z.wygrany) return;
  z.przegrany = true;
  if (postac.trwa) postac.trwa.zaklad = { ...z };
  dziennik(`🤝 Zakład przegrany: ${powod}. Stawka ${liczba(z.stawka)} zł przepada.`, "#ff9a8a"); odswiezZadania();
}
function wygrajZaklad() {
  const z = wyprawa.zaklad;
  if (!z || z.przegrany || z.wygrany) return;
  z.wygrany = true;
  const n = z.ids.length, zysk = Math.round(z.stawka * ZAKLAD.zysk[n - 1]), [x, y] = miejsce.plan.wy;
  postac.zloto += z.stawka + zysk; dajDoswiadczenie(progPoziomu() * ZAKLAD.nauka * n);
  polozLup({ x, z: y + 3 }, { sprzet: losowyLup(poziomNagrody(poziomWyprawy()), wyprawa.loch, n === ZAKLAD.ile ? zaWyczyn("zaklad-" + wyprawa.rozmiar) : ZAKLAD.jakosc[n - 1], ROZMIARY[wyprawa.rozmiar].ranga) });
  postac.licznik.zaklady = (postac.licznik.zaklady || 0) + 1; if (n === ZAKLAD.ile) postac.licznik.zakladyTrzy = (postac.licznik.zakladyTrzy || 0) + 1;
  dziennik(`🤝 Zakład wygrany! Stawka wraca, a do tego ${liczba(zysk)} zł i przedmiot.`, "#ffd86a"); zagrajDzwiek("zwyciestwo"); odswiezZadania();
}
function ruszZaklad(dt) {
  const z = wyprawa.zaklad;
  if (!z || z.przegrany || z.wygrany || !z.ids.includes("zegar") || bohater.martwy) return;
  const przed = Math.floor(z.czas); z.czas += dt;
  if (z.czas >= czasZakladu(wyprawa.rozmiar)) return przegrajZaklad("skończył się czas");
  if (Math.floor(z.czas) !== przed) odswiezZadania();
}
const stanZakladu = () => { const z = wyprawa.zaklad; return z.przegrany ? "przegrany" : z.wygrany ? "wygrany!" : z.ids.map((id) => ZAKLADY[id].ikona + (id === "zegar" ? " " + minuty(czasZakladu(wyprawa.rozmiar) - z.czas) : "")).join("  "); };
// Wiersze na liście zadań: zakład i pochodnia.
const wierszeLochu = () => [...(miejsce?.osobliwosc ? [el("strong", `${OSOBLIWOSCI[miejsce.osobliwosc.rodzaj].ikona} ${OSOBLIWOSCI[miejsce.osobliwosc.rodzaj].nazwa}`), el("span", stanOsobliwosci())] : []), ...(wyprawa?.zaklad ? [el("strong", "🤝 Zakład"), el("span", stanZakladu(), wyprawa.zaklad.wygrany ? "gotowe" : "")] : []), ...(miejsce?.pochodnia ? [el("strong", "🔥 Pochodnia"), el("span", stanPochodni())] : [])];
