// Wzmacnianie ciosów: każdy poznany cios można wzmacniać punktami umiejętności, także cios klasowy.
// Granica rośnie z poziomem postaci, więc ciosy stają się silniejsze przez całą grę. postac.wzmocnione: { idCiosu: poziom }.

const WZMACNIANIE = { coPoziom: 10, obrazenia: 0.04, wsparcie: 0.025, prog: 5, tempo: 0.05, maksTempo: 0.25 }; // co 5 wzmocnień cios wraca szybciej i kosztuje mniej

const maksWzmocnienia = () => Math.floor(postac.poziom / WZMACNIANIE.coPoziom);
const poziomCiosu = (id) => postac.wzmocnione?.[id] || 0;
const tempoCiosu = (n) => Math.min(WZMACNIANIE.maksTempo, Math.floor(n / WZMACNIANIE.prog) * WZMACNIANIE.tempo);

// Zwraca wzmocnioną kopię ciosu. Dane drzewka zostają bez zmian.
function wzmocnijCios(id, cios) {
  const n = poziomCiosu(id);
  if (!n) return cios;
  const k = { ...cios }, x = 1 + WZMACNIANIE.obrazenia * n, y = 1 + WZMACNIANIE.wsparcie * n, t = 1 - tempoCiosu(n);
  for (const pole of ["mnoznik", "trucizna"]) if (k[pole]) k[pole] *= x;
  for (const pole of ["leczenie", "tarcza"]) if (k[pole]) k[pole] *= y;
  if (k.wzmocnienie) k.wzmocnienie = { ...k.wzmocnienie, premie: Object.fromEntries(Object.entries(k.wzmocnienie.premie).map(([p, w]) => [p, w > 0 ? w * y : w])) };
  k.odnowienie = Math.max(1, k.odnowienie * t);
  if (k.energia) k.energia = Math.round(k.energia * t);
  return k;
}
function blokadaWzmocnienia(id) {
  if (poziomCiosu(id) >= maksWzmocnienia()) return `Następne wzmocnienie od ${(poziomCiosu(id) + 1) * WZMACNIANIE.coPoziom}. poziomu postaci`;
  return postac.punktyUmiejetnosci ? "" : "Brak punktów umiejętności";
}
const ileWzmocnien = (id) => Math.max(1, Math.min(ileNaraz(postac.punktyUmiejetnosci), maksWzmocnienia() - poziomCiosu(id)));
function kupWzmocnienie(id) {
  if (blokadaWzmocnienia(id)) return false;
  const ile = ileWzmocnien(id);
  (postac.wzmocnione ||= {})[id] = poziomCiosu(id) + ile;
  postac.punktyUmiejetnosci -= ile;
  zagrajDzwiek("moneta"); poZmianie();
  return true;
}
function guzikWzmocnienia(id) {
  const b2 = guzik(`Wzmocnij +${ileWzmocnien(id)}`, () => kupWzmocnienie(id), Boolean(blokadaWzmocnienia(id)), "glowny");
  b2.dataset.wzmocnij = id;
  return b2;
}

// Lista pod drzewem: najpierw ciosy z paska, w kolejności klawiszy.
function rysujWzmacnianie() {
  const miejsce9 = (c1) => { const i = postac.pasek.indexOf(c1.id); return i < 0 ? 99 : i; }, znane = listaCiosow().filter((c1) => c1.id === "klasowy" || mamUmiejetnosc(c1)).sort((x, y) => miejsce9(x) - miejsce9(y));
  const kafle = el("div", "", "kafle", znane.map((c1) => {
    const n = poziomCiosu(c1.id), blokada = blokadaWzmocnienia(c1.id);
    return el("div", "", "kafel" + (n ? " mam" : ""), [el("div", "", "z-ikona", [ikonaUmiejetnosci(c1), el("strong", `${c1.nazwa} ${n}/${maksWzmocnienia()}`)]), el("small", opisCiosu(c1)), blokada ? el("small", blokada, "brak") : null, el("div", "", "rzad", [guzikWzmocnienia(c1.id)])]);
  }));
  return [el("h3", "Wzmacnianie ciosów"), el("p", `Każdy punkt: obrażenia ciosu +${procent(WZMACNIANIE.obrazenia)}, leczenie, tarcza i premie +${String(WZMACNIANIE.wsparcie * 100).replace(".", ",")}%. Co ${WZMACNIANIE.prog} wzmocnień cios wraca o ${procent(WZMACNIANIE.tempo)} szybciej i tyle samo mniej kosztuje (najwyżej ${procent(WZMACNIANIE.maksTempo)}). Granica rośnie o 1 co ${WZMACNIANIE.coPoziom} poziomów postaci.`, "ciche"), kafle];
}
