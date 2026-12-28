// Spis graczy: kto grał po zalogowaniu. Ogląda go tylko autor gry, w oknie „Gracze”.
// Firestore: spis/{uid} (imie, klasa, poziom, dni, od). Ostatnia gra to czas serwera (updateTime), a od to data założenia konta.
// Kto jest autorem, mówi dokument autorzy/{uid}, dodawany ręcznie w konsoli Firebase. Dostępu pilnują reguły, a nie ta strona.
// Nie zapisujemy tu adresu e-mail ani nazwy z konta Google. Zanim wyślemy pierwszy wpis, gracz widzi informację (konto.oSpisie).

const SPIS = { coIle: 600000, strona: 300, stron: 10, swiezy: 60000 };
let mojWpisSpisu = null, ostatniSpis = 0, autorGry = { uid: null, tak: false }, wgranySpis = null, porzadekSpisu = "ostatnio";
const tenSamDzien = (x, y) => new Date(x).toDateString() === new Date(y).toDateString();

async function powiadomOSpisie() {
  if (konto.oSpisie || wGrze) return;
  await zapytaj("Co widzi autor gry", ["Gdy grasz po zalogowaniu, autor gry widzi w spisie graczy: imię, klasę i poziom twojej postaci, datę założenia konta, ostatnią grę i liczbę dni z grą.", "Inni gracze tego spisu nie widzą. Twój wpis usuwa przycisk „Usuń konto”."], [["Rozumiem", "tak"]]);
  konto.oSpisie = true; zapiszKonto();
}
// Najwyżej raz na 10 minut gry.
async function wyslijSpis() {
  const p = odlozonaPostac || postac, uid = chmura.gracz?.uid;
  if (!uid || !wGrze || !p || !konto.oSpisie || chmura.wstrzymana || pamiecChmury.uid !== uid || Date.now() - ostatniSpis < SPIS.coIle) return;
  ostatniSpis = Date.now();
  const adres = "spis/" + uid;
  if (mojWpisSpisu?.uid !== uid) {
    const d = await zapytajBaze(adres).catch((b2) => { if (b2.rodzaj === "spor") return null; throw b2; });
    mojWpisSpisu = d ? { uid, dni: zPol(d).dni, od: zPol(d).od, kiedy: Date.parse(d.updateTime) } : { uid, dni: 0, od: Date.parse(chmura.gracz.metadata?.creationTime) || Date.now(), kiedy: 0 };
  }
  const w = mojWpisSpisu, dni = w.dni + (tenSamDzien(w.kiedy, Date.now()) ? 0 : 1);
  await zapiszDokument(adres, { imie: imieDlaZnajomych(), klasa: p.klasa, poziom: p.poziom, dni, od: w.od });
  Object.assign(w, { dni, kiedy: Date.now() });
}
const usunZeSpisu = () => { mojWpisSpisu = null; return zapytajBaze("spis/" + chmura.gracz.uid, { method: "DELETE" }); };

// ---------- Okno autora ----------

const jestAutorem = () => Boolean(chmura.gracz) && autorGry.tak && autorGry.uid === chmura.gracz.uid;
// Pyta serwer raz na zalogowanie. Zwykły gracz niczego nie zauważy.
function sprawdzAutora() {
  const { uid } = chmura.gracz;
  if (autorGry.uid === uid) return;
  autorGry = { uid, tak: false };
  pobierzDokument("autorzy/" + uid).then((d) => { if (d && autorGry.uid === uid) { autorGry.tak = true; if (okno === "ranking") odswiezOkno(); } }, (b2) => { if (b2.rodzaj !== "reguly" && autorGry.uid === uid) autorGry.uid = null; });
}
async function pobierzSpis() {
  const lista = [];
  let dalej = "";
  for (let i = 0; i < SPIS.stron; i++) {
    const { documents = [], nextPageToken } = await zapytajBaze(`spis?pageSize=${SPIS.strona}${dalej && "&pageToken=" + encodeURIComponent(dalej)}`);
    for (const d of documents) { const x = zPol(d); lista.push({ imie: czysteImie(x.imie), klasa: (Object.hasOwn(KLASY, x.klasa) && KLASY[x.klasa].nazwa) || "?", poziom: Number(x.poziom) || 1, dni: Number(x.dni) || 1, od: Number(x.od) || 0, ostatnio: Date.parse(d.updateTime) }); }
    if (!(dalej = nextPageToken)) break;
  }
  return wgranySpis = { lista, kiedy: Date.now(), pelny: !dalej };
}
function trescSpisu({ lista, pelny }) {
  if (!lista.length) return [el("p", "Spis jest jeszcze pusty. Gracze pojawią się w nim, gdy zagrają zalogowani w tej wersji gry.")];
  const teraz = Date.now(), tydzien = teraz - 7 * 86400000, ile = (f) => lista.filter(f).length;
  const dzien = (x) => new Date(x).toLocaleDateString("pl-PL"), godzina = (x) => new Date(x).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
  const kiedy = (x) => (tenSamDzien(x, teraz) ? `dziś, ${godzina(x)}` : tenSamDzien(x, teraz - 86400000) ? `wczoraj, ${godzina(x)}` : dzien(x));
  const kolejnosc = [...lista].sort((x, y) => y[porzadekSpisu] - x[porzadekSpisu] || y.ostatnio - x.ostatnio);
  return [
    el("p", `Wszyscy: ${lista.length}. Grali dziś: ${ile((x) => tenSamDzien(x.ostatnio, teraz))}. Grali w ostatnich 7 dniach: ${ile((x) => x.ostatnio > tydzien)}. Nowe konta z ostatnich 7 dni: ${ile((x) => x.od > tydzien)}.`),
    ...(pelny ? [] : [el("p", `Pokazuję pierwsze ${lista.length} osób, więc liczby są niepełne.`, "ostrzezenie")]),
    el("ol", "", "", kolejnosc.map((x) => el("li", "", "", [el("strong", x.imie), el("small", `${x.klasa}, poziom ${x.poziom}. Konto od: ${dzien(x.od)}. Dni z grą: ${x.dni}`), el("span", kiedy(x.ostatnio))]))),
  ];
}
function rysujSpis() {
  const tabela = el("div", "", "ranking", wgranySpis ? trescSpisu(wgranySpis) : [el("p", "Wczytuję spis…", "ciche")]);
  const pobierz = () => pobierzSpis().then((s) => { if (tabela.isConnected && jestAutorem()) tabela.replaceChildren(...trescSpisu(s)); }, (b2) => { tabela.replaceChildren(el("p", b2 instanceof BladChmury ? b2.message : "Nie udało się pobrać spisu.", "ostrzezenie")); });
  if (!wgranySpis || Date.now() - wgranySpis.kiedy > SPIS.swiezy) pobierz();
  const porzadek = el("div", "", "wybor", [["ostatnio", "Ostatnia gra"], ["poziom", "Poziom"], ["dni", "Dni z grą"], ["od", "Najnowsze konta"]].map(([id, t]) => { const b2 = guzik(t, () => { porzadekSpisu = id; odswiezOkno(); }); b2.setAttribute("aria-pressed", porzadekSpisu === id); return b2; }));
  return [el("h3", "📋 Gracze gry"), el("p", "Ten spis widzisz tylko ty.", "ciche"), porzadek, tabela, el("p", "W spisie są osoby, które grały po zalogowaniu od wersji 47. Imię, klasa i poziom dotyczą ostatnio granej postaci. Adresy e-mail wszystkich kont są w konsoli Firebase, w dziale Authentication.", "ciche")];
}
