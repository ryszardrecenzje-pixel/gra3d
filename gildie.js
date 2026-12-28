// Gildie: grupa znajomych zbiera punkty na wspólny cel tygodnia. Wejście tylko z kodem zaproszenia, nagrodą jest wyłącznie wygląd.
// konto.gildia: { kod, nazwa, imie, tydzien, punkty, wyslane, odebrane: { tydzień: próg }, pelne: ile tygodni z ostatnim progiem, zmiana }. kod "" oznacza, że gracz odszedł.
// Firestore: gildie/{kod} (nazwa, zalozyl) i gildie/{kod}/czlonkowie/{uid} (imie, klasa, tydzien, punkty, dawnyTydzien, dawne). Każdy zmienia tylko własny wpis, a sumę liczy gra.
// Pole dawne trzyma poprzedni tydzień, żeby nagroda za niedzielny wieczór nie przepadła w poniedziałek.

const GILDIA = { ile: 30, dzien: 600, coIle: 300000, najmniej: 50, tygodni: 4, progi: [800, 2000, 4500] }; // dzien: najwięcej punktów za każdy zaczęty dzień; najmniej: tyle trzeba dołożyć samemu, żeby dostać nagrodę
const PUNKTY_GILDII = { wrog: 1, elita: 8, boss: 15, loch: 30, odlamek: 10, zlecenie: 10, zbior: 1, ryba: 3, swiat: 40 };
const ZNAKI_KODU = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", DOBRY_KOD = /^[A-HJ-NP-Z2-9]{8}$/;
Object.assign(STROJE, {
  gildia1: { dzial: "barwa", nazwa: "Barwa gildii", kolor: "#2f8f8a", gildia: "pierwszy próg wspólnego celu" }, gildia2: { dzial: "plaszcz", nazwa: "Płaszcz towarzyszy", kolor: "#b8503a", gildia: "drugi próg wspólnego celu" },
  gildia3: { dzial: "bron", nazwa: "Wspólny ogień", kolor: "#ff9a4a", gildia: "ostatni próg wspólnego celu" }, gildia4: { dzial: "plaszcz", nazwa: "Sztandar gildii", kolor: "#f0d060", gildia: `ostatni próg w ${GILDIA.tygodni} tygodniach` },
});

let ostatniaGildia = 0, wgranaGildia = null; // wgranaGildia: { zalozyl, lista } z ostatniego pobrania
const nowaGildia = (kod, nazwa, imie) => ({ kod, nazwa, imie, tydzien: tydzienDaty(), punkty: 0, wyslane: 0, odebrane: konto.gildia?.odebrane || {}, pelne: konto.gildia?.pelne || 0, zmiana: Date.now() });
function mojaGildia() {
  const g = konto.gildia;
  if (!g?.kod) return null;
  if (g.tydzien !== tydzienDaty()) Object.assign(g, { tydzien: tydzienDaty(), punkty: 0, wyslane: 0 });
  return g;
}
const granicaGildii = () => GILDIA.dzien * (dniTygodnia(tydzienDaty()).indexOf(dzisiaj()) + 1);
// Woła to sezonowo(). Zapis konta robi pilnujSezonu.
function gildyjnie(rodzaj, ile = 1) {
  const g = mojaGildia();
  if (!g || !PUNKTY_GILDII[rodzaj]) return;
  g.punkty = Math.min(granicaGildii(), g.punkty + PUNKTY_GILDII[rodzaj] * ile); sezonDoZapisu = true;
}

// ---------- Rozmowa z serwerem ----------

const adresCzlonka = (kod, uid = chmura.gracz.uid) => `gildie/${kod}/czlonkowie/${uid}`;
const zPola = (p) => (p?.integerValue !== undefined ? Number(p.integerValue) : p?.stringValue);
const zPol = (d) => Object.fromEntries(Object.entries(d?.fields || {}).map(([k, p]) => [k, zPola(p)]));
const naPola = (x) => ({ fields: Object.fromEntries(Object.entries(x).map(([k, w]) => [k, typeof w === "number" ? { integerValue: String(w) } : { stringValue: w }])) });
const pobierzDokument = (adres) => zapytajBaze(adres).then(zPol).catch((b2) => { if (b2.rodzaj === "spor") return null; throw b2; }); // spór to tutaj „nie ma takiego dokumentu”
const zapiszDokument = (adres, x) => zapytajBaze(adres, { method: "PATCH", body: JSON.stringify(naPola(x)) });

async function wyslijGildie(zaraz = false) {
  const g = mojaGildia(), p = odlozonaPostac || postac;
  if (!g || !chmura.gracz || !p || chmura.wstrzymana || pamiecChmury.uid !== chmura.gracz.uid || (!zaraz && (Date.now() - ostatniaGildia < GILDIA.coIle || g.punkty <= g.wyslane))) return;
  ostatniaGildia = Date.now();
  const tam = await pobierzDokument(adresCzlonka(g.kod));
  if (konto.gildia !== g) return;
  if (!tam) { opuscNaUrzadzeniu(); throw new BladChmury("poza", "Nie ma cię już w tej gildii."); }
  const ten = tam.tydzien === g.tydzien;
  if (ten) g.punkty = Math.max(g.punkty, tam.punkty);
  // Drugie urządzenie z zegarem w poprzednim tygodniu nie cofa wpisu.
  if (tam.tydzien > g.tydzien) return;
  if (!ten || g.punkty > tam.punkty || tam.klasa !== p.klasa) await zapiszDokument(adresCzlonka(g.kod), { imie: g.imie, klasa: p.klasa, tydzien: g.tydzien, punkty: g.punkty, dawnyTydzien: ten ? tam.dawnyTydzien : tam.tydzien, dawne: ten ? tam.dawne : tam.punkty });
  g.wyslane = g.punkty; zapiszKonto();
}
// Imiona pochodzą od obcych: pokazujemy je tylko jako zwykły tekst.
async function pobierzGildie() {
  const g = mojaGildia(), opis = await pobierzDokument("gildie/" + g.kod);
  if (!opis) { await zapytajBaze(adresCzlonka(g.kod), { method: "DELETE" }); opuscNaUrzadzeniu(); throw new BladChmury("poza", "Założyciel rozwiązał tę gildię."); }
  const body = JSON.stringify({ structuredQuery: { from: [{ collectionId: "czlonkowie" }], orderBy: [{ field: { fieldPath: "punkty" }, direction: "DESCENDING" }], limit: GILDIA.ile } });
  const odp = await zapytajBaze(`gildie/${g.kod}:runQuery`, { method: "POST", body });
  const lista = odp.filter((x) => x.document?.fields).map(({ document: d }) => { const x = zPol(d), uid = d.name.split("/").pop(); return { uid, ja: uid === chmura.gracz.uid, imie: String(x.imie || "?").slice(0, 18), idKlasy: x.klasa, klasa: KLASY[x.klasa]?.nazwa || "", tydzien: x.tydzien, punkty: Number(x.punkty) || 0, dawnyTydzien: x.dawnyTydzien, dawne: Number(x.dawne) || 0 }; });
  wgranaGildia = { kod: g.kod, zalozyl: opis.zalozyl === chmura.gracz.uid, lista };
  nagrodyGildii(lista);
  return wgranaGildia;
}
const wklad = (x, tydzien) => (x.tydzien === tydzien ? x.punkty : x.dawnyTydzien === tydzien ? x.dawne : 0);
const sumaGildii = (lista, tydzien) => lista.reduce((s, x) => s + wklad(x, tydzien), 0);
function nagrodyGildii(lista) {
  const g = mojaGildia(), ja = lista.find((x) => x.ja);
  if (!g || !ja) return;
  for (const tydzien of [poprzedniTydzien(), tydzienDaty()]) {
    const suma = sumaGildii(lista, tydzien), prog = wklad(ja, tydzien) < GILDIA.najmniej ? 0 : GILDIA.progi.filter((x) => suma >= x).length, dawniej = g.odebrane[tydzien] || 0;
    if (prog <= dawniej) continue;
    for (let i = dawniej + 1; i <= prog; i++) dajStroj("gildia" + i);
    if (prog === GILDIA.progi.length && ++g.pelne >= GILDIA.tygodni) dajStroj("gildia4");
    g.odebrane = Object.fromEntries([...Object.entries(g.odebrane).filter(([t]) => t >= poprzedniTydzien()), [tydzien, prog]]);
    oglos("🏰 Wspólny cel gildii", `Osiągnięty próg: ${prog} z ${GILDIA.progi.length}.`); zagrajDzwiek("zwyciestwo"); zapiszKonto();
  }
}
function opuscNaUrzadzeniu() { const g = konto.gildia; konto.gildia = { kod: "", odebrane: g?.odebrane || {}, pelne: g?.pelne || 0, zmiana: Date.now() }; wgranaGildia = null; zapiszKonto(); }
async function wejdzDoGildii(kod, imie, nazwa) {
  // Najpierw sam opis: bez niego serwer nie przyjmie wpisu.
  if (nazwa) await zapiszDokument("gildie/" + kod, { nazwa, zalozyl: chmura.gracz.uid });
  const opis = nazwa ? { nazwa } : await pobierzDokument("gildie/" + kod);
  if (!opis) throw new BladChmury("poza", "Nie ma gildii o takim kodzie.");
  const tam = nazwa ? null : await pobierzDokument(adresCzlonka(kod));
  if (!tam) await zapiszDokument(adresCzlonka(kod), { imie, klasa: (odlozonaPostac || postac).klasa, tydzien: tydzienDaty(), punkty: 0, dawnyTydzien: "", dawne: 0 });
  konto.gildia = nowaGildia(kod, String(opis.nazwa).slice(0, 24), tam?.imie || imie); zapiszKonto();
  const { lista } = await pobierzGildie();
  if (!lista.some((x) => x.ja) && lista.length >= GILDIA.ile) { await wyjdzZGildii(); throw new BladChmury("poza", `Ta gildia jest pełna (${GILDIA.ile} osób).`); }
}
// Założyciel, odchodząc, rozwiązuje gildię: najpierw znikają wpisy innych, potem opis.
async function wyjdzZGildii() {
  const g = mojaGildia();
  if (!g) return;
  const opis = await pobierzDokument("gildie/" + g.kod);
  if (opis?.zalozyl === chmura.gracz.uid) { const { lista } = await pobierzGildie(); for (const x of lista) if (!x.ja) await zapytajBaze(adresCzlonka(g.kod, x.uid), { method: "DELETE" }); await usunWplatyGildii(g.kod).catch((b2) => { if (b2.rodzaj !== "reguly") throw b2; }); await zapytajBaze("gildie/" + g.kod, { method: "DELETE" }); }
  await zapytajBaze(adresCzlonka(g.kod), { method: "DELETE" });
  opuscNaUrzadzeniu();
}
const losowyKod = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => ZNAKI_KODU[x % ZNAKI_KODU.length]).join("");
const bladGildii = (b2) => (b2.rodzaj === "reguly" ? "Gildie ruszą wkrótce: serwer jeszcze ich nie przyjmuje." : b2 instanceof BladChmury ? b2.message : "Nie udało się połączyć z gildią.");

// ---------- Widok w oknie „Gracze” ----------

function rysujGildie() {
  const g = mojaGildia(), uwaga = el("p", "", "ostrzezenie");
  const proba = async (b2, zrob) => { b2.disabled = true; uwaga.textContent = ""; try { await zrob(); if (okno === "ranking") odswiezOkno(); } catch (e) { uwaga.textContent = bladGildii(e); b2.disabled = false; } };
  const pole = (opis, dlugosc) => { const p = el("input"); p.type = "text"; p.maxLength = dlugosc; p.placeholder = opis; p.setAttribute("aria-label", opis); return p; };
  const progi = (suma) => el("div", "", "kafle", GILDIA.progi.map((x, i) => el("div", "", "kafel" + (suma >= x ? " mam" : ""), [el("strong", `${suma >= x ? "✔ " : ""}${liczba(x)} pkt`), el("small", `${DZIALY_STROJU[STROJE["gildia" + (i + 1)].dzial]}: „${STROJE["gildia" + (i + 1)].nazwa}”`)])));
  if (!g) {
    const imie = pole("Twoje wymyślone imię", 18), kod = pole("Kod zaproszenia", 8), nazwa = pole("Nazwa nowej gildii", 24);
    imie.value = konto.ranking?.imie || "";
    const dobre = () => { const x = imie.value.trim().replace(/\s+/g, " "); if (DOBRE_IMIE.test(x)) return x; uwaga.textContent = "Imię musi mieć od 2 do 18 znaków: litery, cyfry, spacje, „-” lub „_”."; return null; };
    const dolaczB = guzik("Dołącz", () => { const x = dobre(), k = kod.value.trim().toUpperCase(); if (!x) return; if (!DOBRY_KOD.test(k)) { uwaga.textContent = "Kod ma 8 znaków. Dostaniesz go od kogoś z gildii."; return; } proba(dolaczB, () => wejdzDoGildii(k, x)); }, false, "glowny");
    const zalozB = guzik("Załóż gildię", () => { const x = dobre(), n = nazwa.value.trim().replace(/\s+/g, " "); if (!x) return; if (!/^[\p{L}0-9][\p{L}0-9 _-]{2,23}$/u.test(n)) { uwaga.textContent = "Nazwa musi mieć od 3 do 24 znaków: litery, cyfry, spacje, „-” lub „_”."; return; } proba(zalozB, () => wejdzDoGildii(losowyKod(), x, n)); });
    return [el("p", `Gildia to do ${GILDIA.ile} osób i jeden wspólny cel na tydzień. Punkty lecą same za wrogów, bossów, lochy, zioła i ryby. Nagrodą jest tylko wygląd, więc nikt nie zostaje w tyle.`), progi(0),
      el("div", "", "rzad", [imie]), el("h3", "Masz kod?"), el("div", "", "rzad", [kod, dolaczB]), el("h3", "Albo zacznij własną"), el("div", "", "rzad", [nazwa, zalozB]), uwaga,
      el("p", "Osoby z twojej gildii zobaczą tylko wymyślone imię, klasę postaci i punkty. Nie podawaj prawdziwego imienia ani nazwiska.", "ciche")];
  }
  const tabela = el("div", "", "ranking", [el("p", "Wczytuję gildię…", "ciche")]), cel1 = el("div"), pasek = (suma) => { const m = el("div", "", "miernik nauka", [el("i")]); m.style.setProperty("--u", Math.min(1, suma / GILDIA.progi.at(-1))); return m; };
  let pewny = false;
  const odejdz = guzik("Opuść gildię", () => { if (!pewny) { pewny = true; odejdz.textContent = wgranaGildia?.zalozyl ? "Na pewno? Gildia zniknie dla wszystkich" : "Na pewno?"; return; } proba(odejdz, wyjdzZGildii); }, false, "usun");
  const pokazListe = ({ zalozyl, lista }) => {
    const suma = sumaGildii(lista, g.tydzien);
    cel1.replaceChildren(pasek(suma), el("p", `Razem w tym tygodniu: ${liczba(suma)} z ${liczba(GILDIA.progi.at(-1))} pkt`, "nagroda"), progi(suma));
    tabela.replaceChildren(el("ol", "", "", lista.map((x) => { const w = el("li", "", x.ja ? "ja" : "", [el("strong", x.imie), el("small", x.klasa), el("span", `${wklad(x, g.tydzien)} pkt`)]); if (zalozyl && !x.ja) { let tak = false; const b2 = guzik("Usuń", () => { if (!tak) { tak = true; b2.textContent = "Na pewno?"; return; } proba(b2, () => zapytajBaze(adresCzlonka(g.kod, x.uid), { method: "DELETE" })); }); w.append(b2); } return w; })));
  };
  const wczytaj = async () => { try { await wyslijGildie(true); pokazListe(await pobierzGildie()); } catch (b2) { if (b2.rodzaj === "poza") { dziennik(b2.message, "#ffd8a0"); if (okno === "ranking") return odswiezOkno(); } tabela.replaceChildren(el("p", bladGildii(b2), "ostrzezenie")); } };
  if (wgranaGildia?.kod === g.kod) pokazListe(wgranaGildia); else cel1.append(progi(0));
  wczytaj();
  const kopiuj = guzik(`Kopiuj kod: ${g.kod}`, () => navigator.clipboard?.writeText(g.kod).then(() => { kopiuj.textContent = "Skopiowano"; }, () => {}));
  return [el("h3", `🏰 ${g.nazwa}`), cel1, el("p", `Twój wkład: ${g.punkty} pkt (najwyżej ${GILDIA.dzien} za każdy dzień tygodnia). Nagrodę dostaje każdy, kto dołożył co najmniej ${GILDIA.najmniej}. Tygodnie z ostatnim progiem: ${g.pelne} z ${GILDIA.tygodni}.`), ...panelSiedziby(proba), el("h3", "Członkowie"), tabela,
    el("h3", "Zaproś znajomych"), el("p", "Wyślij im ten kod. Kto go zna, może dołączyć.", "ciche"), el("div", "", "rzad", [kopiuj, odejdz]), uwaga];
}
