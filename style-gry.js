// Zestawy: zapamiętany sprzęt, statystyki, umiejętności i pasek, przełączane jednym kliknięciem (np. osobno na bossa i na labirynt).
// postac.styleGry: lista wpisów albo null. Przedmiot dostaje własny numer (nr), po którym zestaw go potem znajduje.

const MIEJSCA_STYLOW = 5;
const kopiaProsta = (x) => JSON.parse(JSON.stringify(x));
const suma = (o) => Object.values(o).reduce((x, y) => x + y, 0);

function zapamietajStyl(i, nazwa) {
  const { statystyki, talenty, umiejetnosci, mistrzostwo, wzmocnione, specjalizacja, pasek, bomba } = postac, sprzet = {};
  for (const [m, p] of Object.entries(postac.ekwipunek)) { if (!p) continue; p.nr ||= postac.nrRzeczy = (postac.nrRzeczy || 0) + 1; p.blokada = true; sprzet[m] = p.nr; }
  postac.styleGry[i] = { nazwa, poziom: postac.poziom, sprzet, ...kopiaProsta({ statystyki, talenty, umiejetnosci, mistrzostwo, wzmocnione: wzmocnione || {}, specjalizacja, pasek, bomba }) };
}
// Zwraca, czego nie udało się przywrócić. Punkty zdobyte po zapisaniu zestawu zostają do rozdania.
function zalozStyl(i) {
  const s = kopiaProsta(postac.styleGry[i]), braki = [], bazowe = suma(klasa().statystyki);
  const wydane = suma(s.statystyki) - bazowe, dostepne = (postac.poziom - 1) * ZASADY.punktyZaPoziom;
  if (wydane >= 0 && wydane <= dostepne) { statystykiOdNowa(); Object.assign(postac, { statystyki: s.statystyki, talenty: s.talenty, punkty: dostepne - wydane }); } else braki.push("statystyki");
  const dawne = kopiaProsta({ umiejetnosci: postac.umiejetnosci, mistrzostwo: postac.mistrzostwo, wzmocnione: postac.wzmocnione || {}, specjalizacja: postac.specjalizacja, pasek: postac.pasek, punktyUmiejetnosci: postac.punktyUmiejetnosci });
  umiejetnosciOdNowa();
  const zostaje = postac.punktyUmiejetnosci - suma(s.umiejetnosci) - suma(s.mistrzostwo) - suma(s.wzmocnione || {});
  if (zostaje >= 0) Object.assign(postac, { umiejetnosci: s.umiejetnosci, mistrzostwo: s.mistrzostwo, wzmocnione: s.wzmocnione || {}, specjalizacja: s.specjalizacja, pasek: s.pasek, punktyUmiejetnosci: zostaje });
  else { Object.assign(postac, dawne); braki.push("umiejętności"); }
  for (const [m, nr] of Object.entries(s.sprzet)) {
    if (postac.ekwipunek[m]?.nr === nr) continue;
    const p = postac.plecak.find((x) => x.nr === nr);
    if (p) zaloz(p); else braki.push(MIEJSCA[m].toLowerCase());
  }
  if (s.bomba) postac.bomba = s.bomba;
  przeliczPostac();
  odswiezModel(); odswiezPasek();
  bohater.zycie = Math.min(bohater.zycie, maksZycie()); bohater.energia = Math.min(bohater.energia, maksEnergia());
  return braki;
}
// Czy postać wygląda teraz dokładnie tak jak zestaw.
const stylZalozony = (s) => Object.entries(s.sprzet).every(([m, nr]) => postac.ekwipunek[m]?.nr === nr) && ["statystyki", "umiejetnosci", "mistrzostwo", "wzmocnione", "pasek"].every((x) => JSON.stringify(Object.entries(s[x] || {}).sort()) === JSON.stringify(Object.entries(postac[x] || {}).sort()));

let pewnyStyl = "", wiescStylu = "";
function rysujStyle() {
  if (odlozonaPostac) return [el("p", "Zestawy zmienisz po zakończeniu wyzwania.")];
  const walka = bohater.wWalce, kafle = el("div", "", "kafle wrogowie");
  const potem = (tekst) => { pewnyStyl = ""; wiescStylu = tekst; poZmianie(); };
  // Zmiana, której nie da się cofnąć, wymaga drugiego kliknięcia.
  const zPytaniem = (klucz, tekst, zrob) => guzik(pewnyStyl === klucz ? "Na pewno?" : tekst, () => { if (pewnyStyl !== klucz) { pewnyStyl = klucz; return odswiezOkno(); } zrob(); });
  for (let i = 0; i < MIEJSCA_STYLOW; i++) {
    const s = postac.styleGry[i];
    if (!s) {
      const zapisz = guzik("Zapamiętaj obecny układ", () => { zapamietajStyl(i, `Zestaw ${i + 1}`); potem("Zapamiętane. Rzeczy z zestawu są teraz zablokowane, żeby nie sprzedać ich przez pomyłkę."); }, false, "glowny");
      kafle.append(el("div", "", "kafel", [el("strong", `Miejsce ${i + 1}`), el("small", "Wolne"), zapisz]));
      continue;
    }
    const imie = el("input"); imie.type = "text"; imie.maxLength = 18; imie.value = s.nazwa; imie.setAttribute("aria-label", "Nazwa zestawu"); imie.onchange = () => { s.nazwa = imie.value.trim() || `Zestaw ${i + 1}`; imie.value = s.nazwa; zapiszGre(); };
    const najwyzsze = Object.entries(s.statystyki).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([id, ile]) => `${OPISY_STATYSTYK[id].nazwa} ${ile}`).join(", "), ciosy = s.pasek.filter(Boolean).map((id) => (id === "klasowy" ? klasa().cios : UMIEJETNOSCI[postac.klasa].flatMap((d) => d.lista).find((u) => u.id === id))?.ikona || "").join(" "), teraz = stylZalozony(s);
    kafle.append(el("div", "", "kafel" + (teraz ? " mam" : ""), [imie, el("small", `Rzeczy: ${Object.keys(s.sprzet).length}. ${najwyzsze}`), el("small", ciosy), el("div", "", "rzad", [
      guzik(teraz ? "Założony" : "Załóż", () => { const braki = zalozStyl(i); zagrajDzwiek("tarcza"); potem(`Zakładasz: ${s.nazwa}.${braki.length ? ` Nie udało się przywrócić: ${braki.join(", ")}.` : ""}${postac.punkty || postac.punktyUmiejetnosci ? " Masz nowe punkty do rozdania. Po rozdaniu zapamiętaj zestaw jeszcze raz." : ""}`); }, teraz || walka, "glowny"),
      zPytaniem("z" + i, "Nadpisz", () => { zapamietajStyl(i, s.nazwa); potem("Zestaw zapamiętany od nowa."); }), zPytaniem("u" + i, "Usuń", () => { postac.styleGry[i] = null; potem("Zestaw usunięty. Rzeczy zostają u ciebie."); })])]));
  }
  const wiesc = wiescStylu; wiescStylu = "";
  return [el("p", "Zestaw pamięta sprzęt, statystyki, talenty, umiejętności i układ paska. Zrób osobny na bossa, na labirynt albo do wspólnej walki z towarzyszami. Zmiana nic nie kosztuje."), wiesc ? el("p", wiesc, "nagroda") : null, walka ? el("p", "Zestaw zmienisz po walce.", "ostrzezenie") : null, kafle];
}
