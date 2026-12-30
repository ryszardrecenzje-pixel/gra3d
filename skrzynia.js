// Wspólna skrzynia: sprzęt i materiały przekazywane między swoimi postaciami. konto.skrzynia: { rzeczy: [{ p, klasa, od }], materialy, zmiana }.
// Sprzęt innej klasy przekuwa się na odpowiednik (odkujDar), dlatego kosztuje to złoto. Postacie z jednym życiem nie korzystają ze skrzyni.

const SKRZYNIA = { miejsc: 24, cena: 25 }; // cena przekucia: razy poziom postaci
const daneSkrzyni = () => (konto.skrzynia ||= { rzeczy: [], materialy: {}, zmiana: 0 });
const powodSkrzyni = () => (odlozonaPostac ? "Bohater dnia nie ma dostępu do skrzyni." : postac.jednoZycie ? "Postać z jednym życiem radzi sobie sama: skrzynia jest dla niej zamknięta." : wyprawa || !wBezpiecznym() ? "Skrzynia otwiera się w mieście, w osadzie i we własnym domu." : "");
function poziomRangi(ranga) { let p = 1; while (p < 9999 && rangaPoziomu(p) + 1 < ranga) p++; return p; } // od jakiego poziomu można wyjąć rzecz tej rangi
const poziomRzeczy = (p) => poziomRangi(p.stopien - (p.nadranga || 0)); // ranga dołożona przez kuźnię nie podnosi wymagań
// Zapisuje obie strony naraz, żeby rzecz nie zginęła ani się nie podwoiła.
function poSkrzyni() { daneSkrzyni().zmiana = Date.now(); zapiszKonto(); zagrajDzwiek("skrzynia"); poZmianie(); }
function wlozDoSkrzyni(p) {
  const s = daneSkrzyni();
  if (powodSkrzyni() || p.blokada || !postac.plecak.includes(p) || s.rzeczy.length >= SKRZYNIA.miejsc) return false;
  postac.plecak = postac.plecak.filter((x) => x !== p);
  const { nr, podarowany, ...czyste } = p;
  s.rzeczy.push({ p: czyste, klasa: postac.klasa, od: postac.imie });
  poSkrzyni();
  return true;
}
const kosztWyjecia = (r) => (r.klasa === postac.klasa ? 0 : SKRZYNIA.cena * postac.poziom);
function wyjmijZeSkrzyni(r) {
  const s = daneSkrzyni(), koszt = kosztWyjecia(r);
  if (powodSkrzyni() || plecakPelny() || !s.rzeczy.includes(r) || postac.zloto < koszt || postac.poziom < poziomRzeczy(r.p)) return false;
  const p = koszt ? odkujDar([r.p.typ, SPRZET[r.klasa]?.[r.p.typ]?.miejsce, r.p.stopien, r.p.jakosc, r.p.zestaw, r.p.hart, r.p.moc]) : r.p;
  if (!p) return false;
  delete p.podarowany;
  s.rzeczy = s.rzeczy.filter((x) => x !== r); postac.zloto -= koszt; postac.plecak.push(p);
  dziennik(`📦 Ze skrzyni: ${tytulPrzedmiotu(p)}`, BARWY_JAKOSCI[p.jakosc]);
  poSkrzyni();
  return true;
}
function przeniesMaterial(id, ile, doSkrzyni) {
  const m = daneSkrzyni().materialy, skad = doSkrzyni ? postac.materialy : m, dokad = doSkrzyni ? m : postac.materialy, n = Math.min(ile, skad[id] || 0);
  if (powodSkrzyni() || !(n > 0)) return;
  skad[id] -= n; dokad[id] = (dokad[id] || 0) + n;
  if (doSkrzyni === false && !skad[id]) delete skad[id];
  poSkrzyni();
}
function rysujSkrzynie() {
  const powod = powodSkrzyni(), s = daneSkrzyni();
  if (powod) return [el("p", powod, "ostrzezenie"), el("p", `W skrzyni: ${s.rzeczy.length} z ${SKRZYNIA.miejsc} rzeczy.`, "ciche")];
  const wKlasie = (r, zrob) => { const w = SPRZET[r.klasa]?.[r.p.typ]; if (!w) return null; const od = poziomRzeczy(r.p), koszt = kosztWyjecia(r), zaSilna = postac.poziom < od; return el("div", "", "kafel j-" + r.p.jakosc, [
    el("div", "", "rzad", [ikonaSprzetu(r.p.typ, w.miejsce, r.p.jakosc), el("strong", `${w.nazwa}${r.p.hart ? ` +${r.p.hart}` : ""}`)]), el("small", `${JAKOSCI[r.p.jakosc].nazwa}, ranga ${r.p.stopien}, ${KLASY[r.klasa].nazwa.toLowerCase()}, zostawia: ${r.od}`),
    guzik(zaSilna ? `Od ${od}. poziomu` : koszt ? `Przekuj dla siebie · ${liczba(koszt)} zł` : "Wyjmij", zrob, zaSilna || plecakPelny() || postac.zloto < koszt)]); };
  const moje = postac.plecak.filter((p) => !p.blokada), pelna = s.rzeczy.length >= SKRZYNIA.miejsc, ids = Object.keys(MATERIALY).filter((id) => postac.materialy[id] || s.materialy[id]);
  return [el("p", "Wszystkie twoje postacie korzystają z tej samej skrzyni. Rzecz innej klasy przekuwa się na jej odpowiednik: ta sama jakość, ranga i ulepszenie do +9, ale nowe premie i bez run."),
    el("h3", `W skrzyni: ${s.rzeczy.length} z ${SKRZYNIA.miejsc}`), s.rzeczy.length ? el("div", "", "kafle", s.rzeczy.map((r) => wKlasie(r, () => wyjmijZeSkrzyni(r)))) : el("p", "Pusto.", "ciche"),
    el("h3", "Twój plecak (kliknij, żeby włożyć)"), pelna ? el("p", "Skrzynia jest pełna.", "ostrzezenie") : null, moje.length ? el("div", "", "plecak", moje.map((p) => kafelek(p, "Włóż do skrzyni", () => wlozDoSkrzyni(p)))) : el("p", "Nic, co można włożyć. Zablokowane rzeczy zostają w plecaku.", "ciche"),
    el("h3", "Materiały"), el("div", "", "kafle", ids.map((id) => el("div", "", "kafel", [el("strong", `${MATERIALY[id].ikona} ${MATERIALY[id].nazwa}`), el("small", `U ciebie: ${postac.materialy[id] || 0}, w skrzyni: ${s.materialy[id] || 0}`),
      el("div", "", "rzad", [guzik("Włóż 10", () => przeniesMaterial(id, 10, true), !postac.materialy[id]), guzik("Włóż wszystko", () => przeniesMaterial(id, 1e9, true), !postac.materialy[id]), guzik("Weź 10", () => przeniesMaterial(id, 10, false), !s.materialy[id]), guzik("Weź wszystko", () => przeniesMaterial(id, 1e9, false), !s.materialy[id])])])))];
}
// Dwa urządzenia: zostaje skrzynia zmieniona później, w całości. Sumowanie podwajałoby rzeczy.
const polaczSkrzynie = (s1, s2) => (!s1 || !s2 ? s1 || s2 : s1.zmiana >= s2.zmiana ? s1 : s2);
