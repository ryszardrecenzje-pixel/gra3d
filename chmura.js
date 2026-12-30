// Logowanie przez Google i zapisy w chmurze (Firebase). Bez logowania gra działa jak dawniej i z nikim się nie łączy.
// Logowanie obsługuje biblioteka Firebase, wczytywana dopiero wtedy, gdy jest potrzebna, a zapisy idą zwykłym fetch do Firestore.
// Te dane są jawne z założenia. Zapisów pilnują reguły z pliku firestore.rules, wklejone w konsoli Firebase.

const FIREBASE = { apiKey: "AIzaSyDschMmG8nDiBWX74pS00lGW0jJV_PCzv4", authDomain: "rpg-game-ec1a7.firebaseapp.com", projectId: "rpg-game-ec1a7", appId: "1:864864644405:web:ad0f4611def6620552b07c" };
const BIBLIOTEKA_KONTA = [["app", "sha384-Znt+uHtXAdOhiGTGyIwmBNXlsc5TOAuAzcCG0eAE2dulpw9KiB0JhB34uEGwuHs8"], ["auth", "sha384-A6cYBBWGHa59uc1lMxnsMCEdmpRGH6sFBcvsp5iy586ULeLLZp7CTav7jH/SrDcr"]];
const ADRES_CHMURY = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/`;
const USUNIETY = "-", CO_ILE_WYSYLAC = 120000; // znak skasowanej postaci; najwyżej jedna wysyłka na 2 minuty gry

// Pamięć urządzenia: czyje to zapisy, co i w jakiej wersji jest w chmurze (znane) i co tu skasowano (usuniete).
const KLUCZ_CHMURY = "rozwoj3d-chmura"; // bez "rpg3d-", żeby nie trafił do kodu przenoszenia
let pamiecChmury = { uid: null, znane: {}, usuniete: [] };
try { pamiecChmury = { ...pamiecChmury, ...JSON.parse(localStorage.getItem(KLUCZ_CHMURY) || "{}") }; } catch { /* zaczynamy od nowa */ }
const zapiszPamiecChmury = () => { try { localStorage.setItem(KLUCZ_CHMURY, JSON.stringify(pamiecChmury)); } catch { /* brak miejsca */ } };

const chmura = { gotowa: false, wczytuje: null, gracz: null, trwa: false, czeka: false, blad: "", ostatnio: 0, wstrzymana: false };

// ---------- Rozmowa z serwerem ----------

const naBajty = async (dane, przez) => new Uint8Array(await new Response(new Blob([dane]).stream().pipeThrough(przez)).arrayBuffer());
async function spakuj(tekst) {
  if (typeof CompressionStream === "undefined") return "j:" + tekst;
  let znaki = "";
  for (const bajt of await naBajty(tekst, new CompressionStream("gzip"))) znaki += String.fromCharCode(bajt);
  return "g:" + btoa(znaki);
}
async function rozpakuj(stan) {
  if (stan === USUNIETY) return USUNIETY;
  if (stan.startsWith("j:")) return stan.slice(2);
  return new TextDecoder().decode(await naBajty(Uint8Array.from(atob(stan.slice(2)), (z) => z.charCodeAt(0)), new DecompressionStream("gzip")));
}
class BladChmury extends Error { constructor(rodzaj, tekst) { super(tekst); this.rodzaj = rodzaj; } }
const zapytajChmure = (sciezka, opcje) => zapytajBaze(`gracze/${chmura.gracz.uid}/zapisy${sciezka}`, opcje);
async function zapytajBaze(sciezka, opcje = {}) {
  let odp;
  try { const zeton = await chmura.gracz.getIdToken(); odp = await fetch(sciezka[0] === ":" ? ADRES_CHMURY.slice(0, -1) + sciezka : ADRES_CHMURY + sciezka, { signal: AbortSignal.timeout(15000), ...opcje, headers: { Authorization: "Bearer " + zeton, "Content-Type": "application/json" } }); } catch { throw new BladChmury("siec", "Brak połączenia z chmurą. Gra zapisuje się na tym urządzeniu i spróbuje później."); }
  if (odp.ok) return odp.json();
  const { status } = (await odp.json().catch(() => ({}))).error || {};
  if (["FAILED_PRECONDITION", "ALREADY_EXISTS", "NOT_FOUND", "ABORTED"].includes(status)) throw new BladChmury("spor", "W chmurze jest już nowszy zapis.");
  if (odp.status === 429) throw new BladChmury("limit", "Chmura ma dziś za dużo zapisów. Gra zapisuje się na tym urządzeniu i spróbuje później.");
  if (odp.status === 403) throw new BladChmury("reguly", "Chmura odmawia dostępu do zapisów. Gra zapisuje się tylko na tym urządzeniu.");
  throw new BladChmury("inny", `Chmura nie odpowiada poprawnie (${odp.status}). Gra zapisuje się na tym urządzeniu.`);
}
// Zwraca { klucz: { tekst, czas } }. tekst null: zapisu nie da się odczytać, więc go nie ruszamy.
async function pobierzZapisy() {
  const { documents = [] } = await zapytajChmure("?pageSize=100"), wynik = {};
  for (const d of documents) {
    const klucz = d.name.split("/").pop();
    let tekst = null;
    try { tekst = await rozpakuj(d.fields.stan.stringValue); if (tekst !== USUNIETY && !dobryZapis(klucz, tekst)) tekst = null; } catch { /* uszkodzony */ }
    wynik[klucz] = { tekst, czas: d.updateTime };
  }
  return wynik;
}
// czas: wersja, którą nadpisujemy (null: zapisu ma jeszcze nie być). Gdy ktoś był szybszy, serwer odmawia i mamy spór.
async function wyslijZapis(klucz, tekst, czas) {
  const warunek = czas ? "currentDocument.updateTime=" + encodeURIComponent(czas) : "currentDocument.exists=false";
  const body = JSON.stringify({ fields: { stan: { stringValue: tekst === USUNIETY ? USUNIETY : await spakuj(tekst) }, czas: { integerValue: String(Date.now()) } } });
  const d = await zapytajChmure(`/${klucz}?${warunek}`, { method: "PATCH", body, keepalive: body.length < 60000 });
  zapamietaj(klucz, tekst, d.updateTime);
  if (chmura.spis) chmura.spis[klucz] = { tekst, czas: d.updateTime };
}

// ---------- Porównywanie ----------

// Sam czas zapisu nie jest zmianą.
function skrotZapisu(tekst) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  const t = tekst.replace(/"czasZapisu":\d+/, "");
  for (let i = 0; i < t.length; i++) { const z = t.charCodeAt(i); h1 = Math.imul(h1 ^ z, 2654435761); h2 = Math.imul(h2 ^ z, 1597334677); }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36) + t.length.toString(36);
}
function zapamietaj(klucz, tekst, czas) { pamiecChmury.znane[klucz] = { czas, skrot: skrotZapisu(tekst) }; zapiszPamiecChmury(); }
function dobryZapis(klucz, tekst) {
  try {
    const dane = JSON.parse(tekst), id = dane.postac?.klasa;
    if (klucz === KLUCZ_KONTA) return Boolean(dane.osiagniecia);
    return Object.hasOwn(KLASY, id) && Array.from({ length: MIEJSCA_ZAPISU }, (_, m) => kluczZapisu(id, m)).includes(klucz);
  } catch { return false; }
}
const kluczePostaci = () => Object.keys(KLASY).flatMap((id) => Array.from({ length: MIEJSCA_ZAPISU }, (_, m) => kluczZapisu(id, m)));
const usunZUrzadzenia = (klucz) => { localStorage.removeItem(klucz); localStorage.removeItem(klucz + "-kopia"); };
// Woła to usunZapis, gdy gracz kasuje postać.
function skasowanoPostac(klucz) {
  if (!pamiecChmury.znane[klucz]) return;
  if (!pamiecChmury.usuniete.includes(klucz)) pamiecChmury.usuniete.push(klucz);
  zapiszPamiecChmury();
  if (chmura.gracz) synchronizuj();
}

// O udziale i imieniu decyduje późniejszy wybór gracza, a wyniki z tego samego tygodnia się łączą.
function polaczRanking(r1, r2) {
  const wybor = (r1.zmiana || 0) >= (r2.zmiana || 0) ? r1 : r2, [a, b2] = r1.tydzien >= r2.tydzien ? [r1, r2] : [r2, r1], ten = a.tydzien === b2.tydzien, wyslane = { ...a.wyslane };
  if (ten && wybor.imie === a.imie) for (const id in b2.wyslane) wyslane[id] = Math.max(wyslane[id] || 0, b2.wyslane[id]);
  return { bierze: wybor.bierze, imie: wybor.imie, zmiana: wybor.zmiana, tydzien: a.tydzien, otchlan: ten ? Math.max(a.otchlan, b2.otchlan) : a.otchlan, wyslane, slady: [...new Set([...r1.slady, ...r2.slady])] };
}
// O tym, w której gildii jest gracz, decyduje późniejszy wybór. Nagrody i punkty z tego samego tygodnia: lepsze z obu urządzeń.
function polaczGildie(g1, g2) {
  if (!g1 || !g2) return g1 || g2;
  const [a, b2] = (g1.zmiana || 0) >= (g2.zmiana || 0) ? [g1, g2] : [g2, g1], ta = a.kod && a.kod === b2.kod, odebrane = { ...a.odebrane };
  for (const t in b2.odebrane) odebrane[t] = Math.max(odebrane[t] || 0, b2.odebrane[t]);
  const nowszy = ta && b2.tydzien > a.tydzien ? b2 : a, razem = ta && a.tydzien === b2.tydzien;
  return { ...a, tydzien: nowszy.tydzien, punkty: razem ? Math.max(a.punkty, b2.punkty) : nowszy.punkty, wyslane: razem ? Math.max(a.wyslane, b2.wyslane) : nowszy.wyslane, odebrane, pelne: Math.max(a.pelne || 0, b2.pelne || 0) };
}
// Osiągnięcia i kalendarz się sumują, a ustawienia zostają takie, jakie są na tym urządzeniu.
// Grafika i licznik klatek należą do urządzenia: telefon nie może pogorszyć obrazu na komputerze.
const bezGrafiki = ({ prosto, oszczednie, grafikaWybrana, licznik, ...reszta } = {}) => reszta;
function polaczKonta(tu, tam) {
  const osiagniecia = { ...tu.osiagniecia, ...tam.osiagniecia }, historia = { ...tu.historia, ...tam.historia };
  for (const id in tu.osiagniecia) osiagniecia[id] = Math.min(osiagniecia[id], tu.osiagniecia[id]);
  for (const d in tu.historia) if (tu.historia[d].punkty > historia[d].punkty) historia[d] = tu.historia[d];
  const lepsze = [tu.wyzwanie, tam.wyzwanie].filter(Boolean).sort((x, y) => (x.dzien === y.dzien ? y.punkty - x.punkty : x.dzien < y.dzien ? 1 : -1))[0];
  const stroje = { ...tu.stroje, ...tam.stroje }, [p1, p2] = [tu.powroty, tam.powroty], [s1, s2] = [tu.sezon, tam.sezon], wieksze = (x = [], y = []) => x.map((n, i) => Math.max(n, y[i] || 0));
  const powroty = p1 && p2 ? { dzien: p1.dzien > p2.dzien ? p1.dzien : p2.dzien, ile: Math.max(p1.ile, p2.ile) } : p1 || p2;
  // Ten sam sezon: lepszy postęp z obu urządzeń. Różne: ten nowszy.
  const laczSezon = () => { const [a, d] = s1.tydzien >= s2.tydzien ? [s1, s2] : [s2, s1], e = s1.dzien >= s2.dzien ? [s1, s2] : [s2, s1]; return { id: a.id, punkty: Math.max(a.punkty, d.punkty), odebrane: Math.max(a.odebrane, d.odebrane), tydzien: a.tydzien, t: a.tydzien === d.tydzien ? wieksze(a.t, d.t) : a.t, dzien: e[0].dzien, d: s1.dzien === s2.dzien ? wieksze(s1.d, s2.d) : e[0].d }; };
  const sezonWspolny = s1 && s2 ? (s1.id === s2.id ? laczSezon() : s1.id > s2.id ? s1 : s2) : s1 || s2;
  const r1 = tu.ranking, r2 = tam.ranking, ranking = r1 && r2 ? polaczRanking(r1, r2) : r1 || r2;
  const gildia = polaczGildie(tu.gildia, tam.gildia), znajomi = polaczZnajomych(tu.znajomi, tam.znajomi), weekend = polaczWeekend(tu.weekend, tam.weekend);
  const lochTygodnia = [tu.tydzien, tam.tydzien].filter(Boolean).sort((x, y) => (x.id === y.id ? y.punkty - x.punkty : x.id < y.id ? 1 : -1)), tydzien = lochTygodnia[0] && { ...lochTygodnia[0], ukonczony: lochTygodnia.some((x) => x.id === lochTygodnia[0].id && x.ukonczony) };
  const skrzynia = polaczSkrzynie(tu.skrzynia, tam.skrzynia), polegli = polaczPoleglych(tu.polegli, tam.polegli);
  return { ...tam, ...tu, ...(skrzynia ? { skrzynia } : {}), ...(polegli.length ? { polegli } : {}), ...(tu.posagi || tam.posagi ? { posagi: { ...tu.posagi, ...tam.posagi } } : {}), ...(tydzien ? { tydzien } : {}), ...(gildia ? { gildia } : {}), ...(weekend ? { weekend } : {}), ...(tu.cegly || tam.cegly ? { cegly: [...new Set([...(tu.cegly || []), ...(tam.cegly || [])])] } : {}), ...(znajomi ? { znajomi } : {}), ...(ranking ? { ranking } : {}), ...(Object.keys(stroje).length ? { stroje } : {}), ...(powroty ? { powroty } : {}), ...(sezonWspolny ? { sezon: sezonWspolny } : {}), osiagniecia, ustawienia: { ...bezGrafiki(tam.ustawienia), ...tu.ustawienia }, ...(Object.keys(historia).length ? { historia } : {}), ...(lepsze ? { wyzwanie: lepsze } : {}) };
}
async function synchronizujKonto(tam) {
  if (tam && !tam.tekst) return;
  if (tam && tam.tekst !== USUNIETY) {
    const wspolne = polaczKonta(konto, JSON.parse(tam.tekst));
    Object.assign(ustawienia, wspolne.ustawienia); // reszta gry trzyma ten sam obiekt ustawień
    Object.assign(konto, wspolne, { ustawienia });
  }
  zapiszKonto();
  const tekst = JSON.stringify(konto);
  if (!tam || skrotZapisu(tam.tekst) !== skrotZapisu(tekst)) await wyslijZapis(KLUCZ_KONTA, tekst, tam?.czas); else zapamietaj(KLUCZ_KONTA, tekst, tam.czas);
}

// ---------- Uzgadnianie całości (ekran wyboru postaci) ----------

async function uzgodnij(klucz, tam) {
  const tu = localStorage.getItem(klucz), znane = pamiecChmury.znane[klucz], bezZmianTu = tu && znane?.skrot === skrotZapisu(tu), bezZmianTam = tam && znane?.czas === tam.czas;
  const doSkasowania = pamiecChmury.usuniete.includes(klucz);
  if (tam && tam.tekst === null) return;
  if (!tu) {
    if (tam && tam.tekst !== USUNIETY) { if (doSkasowania && bezZmianTam) await wyslijZapis(klucz, USUNIETY, tam.czas); else { localStorage.setItem(klucz, tam.tekst); zapamietaj(klucz, tam.tekst, tam.czas); } }
  } else if (!tam) await wyslijZapis(klucz, tu, null);
  else if (tam.tekst === USUNIETY) { if (bezZmianTu && !bezZmianTam) { usunZUrzadzenia(klucz); zapamietaj(klucz, USUNIETY, tam.czas); } else await wyslijZapis(klucz, tu, tam.czas); }
  else if (skrotZapisu(tu) === skrotZapisu(tam.tekst)) zapamietaj(klucz, tu, tam.czas);
  else if (bezZmianTam) await wyslijZapis(klucz, tu, tam.czas);
  else if (bezZmianTu) { localStorage.setItem(klucz, tam.tekst); zapamietaj(klucz, tam.tekst, tam.czas); }
  else await rozstrzygnij(klucz, tu, tam);
  pamiecChmury.usuniete = pamiecChmury.usuniete.filter((k) => k !== klucz); zapiszPamiecChmury();
}
const zapytaj = (tytul, tresc, wybory) => new Promise((gotowe) => {
  pokazRozmowe(tytul, tresc, wybory.map(([t, w]) => [t, () => gotowe(w)]));
  element("okno-akcje").lastChild.remove(); // tu trzeba wybrać, więc bez „Zamknij”
  element("okno-zamknij").hidden = true;
}).finally(() => { okno = null; element("zaslona").hidden = true; element("okno-zamknij").hidden = false; });
const opisZapisu = (tekst) => { const p = JSON.parse(tekst).postac; return `${p.imie || KLASY[p.klasa].nazwa}, poziom ${p.poziom}, złoto ${liczba(p.zloto)}, zapis: ${p.czasZapisu ? new Date(p.czasZapisu).toLocaleString(MOWA, { dateStyle: "short", timeStyle: "short" }) : "brak daty"}`; };
async function rozstrzygnij(klucz, tu, tam) {
  const { klasa: id } = JSON.parse(tu).postac;
  const wolny = Array.from({ length: MIEJSCA_ZAPISU }, (_, m) => kluczZapisu(id, m)).find((k) => !localStorage.getItem(k) && (!chmura.spis[k] || chmura.spis[k].tekst === USUNIETY));
  const co = await zapytaj(`${KLASY[id].nazwa}: dwa różne zapisy`, [`Na tym urządzeniu: ${opisZapisu(tu)}.`, `W chmurze: ${opisZapisu(tam.tekst)}.`, el("p", wolny ? "Możesz zachować obie postacie." : "Wybierz, który zapis zostaje. Drugi przepadnie.", "ciche")], [...(wolny ? [["Zachowaj obie", "obie"]] : []), ["Zostaw tę z chmury", "tam"], ["Zostaw tę z urządzenia", "tu"]]);
  if (co === "tu") return wyslijZapis(klucz, tu, tam.czas);
  if (co === "obie") { localStorage.setItem(wolny, tu); await wyslijZapis(wolny, tu, chmura.spis[wolny]?.czas); }
  localStorage.setItem(klucz, tam.tekst); zapamietaj(klucz, tam.tekst, tam.czas);
}

async function synchronizuj() {
  if (!chmura.gracz || wGrze) return;
  if (chmura.trwa) { chmura.jeszczeRaz = true; return; }
  chmura.trwa = true; chmura.blad = ""; rysujChmure();
  try {
    if (pamiecChmury.uid && pamiecChmury.uid !== chmura.gracz.uid && kluczePostaci().some((k) => localStorage.getItem(k))) {
      const co = await zapytaj("Inne konto", ["Postacie na tym urządzeniu należą do innego konta. Co zrobić?"], [["Dołącz je do tego konta", "dolacz"], ["Wyloguj mnie", "wyloguj"]]);
      if (co === "wyloguj") { await firebase.auth().signOut(); pamiecChmury.wylogowany = true; zapiszPamiecChmury(); return; }
    }
    if (pamiecChmury.uid !== chmura.gracz.uid) { pamiecChmury = { uid: chmura.gracz.uid, znane: {}, usuniete: [] }; zapiszPamiecChmury(); delete konto.ranking; delete konto.gildia; delete konto.cegly; delete konto.znajomi; zapiszKonto(); } // zgoda na ranking, gildia i znajomi dotyczą jednego konta
    chmura.spis = await pobierzZapisy();
    if (wGrze) return; // gracz nie czekał: zapis wyśle się w trakcie gry
    await synchronizujKonto(chmura.spis[KLUCZ_KONTA]);
    for (const klucz of kluczePostaci()) { if (wGrze) return; await uzgodnij(klucz, chmura.spis[klucz]); }
    chmura.ostatnio = Date.now();
  } catch (b2) { chmura.blad = b2 instanceof BladChmury ? b2.message : "Nie udało się połączyć zapisów z chmurą."; if (!(b2 instanceof BladChmury)) console.error(b2); } finally {
    chmura.trwa = false;
    if (!wGrze) rysujWybor();
    rysujChmure();
    if (chmura.jeszczeRaz) { chmura.jeszczeRaz = false; synchronizuj(); }
  }
}

// ---------- W trakcie gry ----------

async function wyslijGrana(zaraz = false) {
  const p = odlozonaPostac || postac;
  if (!chmura.gracz || !wGrze || !p || chmura.trwa || chmura.wstrzymana || pamiecChmury.uid !== chmura.gracz.uid || Date.now() - chmura.ostatnio < (zaraz ? 10000 : CO_ILE_WYSYLAC)) return;
  const klucz = kluczZapisu(p.klasa, p.miejsceZapisu), tu = localStorage.getItem(klucz), znane = pamiecChmury.znane[klucz], kontoTu = JSON.stringify(konto), znaneKonto = pamiecChmury.znane[KLUCZ_KONTA];
  chmura.trwa = true; chmura.ostatnio = Date.now();
  try {
    if (tu && znane?.skrot !== skrotZapisu(tu)) await wyslijZapis(klucz, tu, znane?.czas);
    // Spór o osiągnięcia nie wymaga pytania: połączą się przy następnym uruchomieniu gry.
    if (znaneKonto?.skrot !== skrotZapisu(kontoTu)) await wyslijZapis(KLUCZ_KONTA, kontoTu, znaneKonto?.czas).catch((b2) => { if (b2.rodzaj !== "spor") throw b2; });
    chmura.blad = "";
  } catch (b2) {
    chmura.blad = b2.message;
    if (b2.rodzaj === "spor") { chmura.wstrzymana = true; chmura.blad = "Ta postać zmieniła się też na innym urządzeniu. Kliknij „Zmień postać”, żeby wybrać, który zapis zostaje."; dziennik(chmura.blad, "#ffd8a0"); }
  } finally { chmura.trwa = false; rysujChmure(); }
}

// ---------- Logowanie ----------

const wczytajBiblioteke = (nazwa, odcisk) => new Promise((dobrze, zle) => { const s = el("script"); s.src = `https://www.gstatic.com/firebasejs/12.7.0/firebase-${nazwa}-compat.js`; s.integrity = odcisk; s.crossOrigin = "anonymous"; s.onload = dobrze; s.onerror = zle; document.head.append(s); });
function wczytajLogowanie() {
  return chmura.wczytuje ||= (async () => {
    for (const x of BIBLIOTEKA_KONTA) await wczytajBiblioteke(...x);
    firebase.initializeApp(FIREBASE);
    firebase.auth().languageCode = MOWA.slice(0, 2);
    firebase.auth().onAuthStateChanged((gracz) => { chmura.gracz = gracz; chmura.gotowa = true; chmura.czeka = false; if (gracz) { pamiecChmury.wylogowany = false; zapiszPamiecChmury(); } rysujChmure(); synchronizuj(); if (zalogujPotem && !gracz && swiezyKlik()) zaloguj(); zalogujPotem = false; });
  })().catch(() => { chmura.wczytuje = null; chmura.czeka = false; chmura.blad = "Nie udało się wczytać logowania. Sprawdź połączenie z internetem."; rysujChmure(); });
}
const BLEDY_LOGOWANIA = {
  "auth/popup-closed-by-user": "Okno logowania zostało zamknięte.", "auth/cancelled-popup-request": "Okno logowania zostało zamknięte.",
  "auth/popup-blocked": "Przeglądarka zablokowała okno logowania. Zezwól na nie i spróbuj jeszcze raz.",
  "auth/network-request-failed": "Brak połączenia z internetem.", "auth/unauthorized-domain": "Ta strona nie jest jeszcze dopuszczona do logowania w ustawieniach Firebase.",
  "auth/user-mismatch": "Wybrano inne konto Google.",
};
const bladLogowania = (b2) => { chmura.blad = BLEDY_LOGOWANIA[b2?.code] || `Logowanie się nie udało (${b2?.code || "nieznany błąd"}).`; rysujChmure(); };
// Okno Google musi się otworzyć od razu po kliknięciu, inaczej przeglądarka je zablokuje.
let zalogujPotem = false; // gracz kliknął, zanim wczytało się logowanie
const swiezyKlik = () => navigator.userActivation?.isActive !== false;
function zalogujGoogle() { if (chmura.gotowa) return zaloguj(); zalogujPotem = true; wczytajLogowanie(); rysujChmure(); }
function zaloguj() { chmura.blad = ""; firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(bladLogowania); }
async function wyloguj() { zakonczWspolna(); if (wGrze) { zapiszGre(); chmura.ostatnio = 0; await wyslijGrana(true); } await firebase.auth().signOut(); pamiecChmury.wylogowany = true; zapiszPamiecChmury(); chmura.blad = ""; rysujChmure(); }
async function usunKonto() {
  try {
    await chmura.gracz.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
    chmura.wstrzymana = true; zakonczWspolna();
    const { documents = [] } = await zapytajChmure("?pageSize=100");
    for (const d of documents) await zapytajChmure("/" + d.name.split("/").pop(), { method: "DELETE" });
    await usunWpisy(mojRanking().slady).catch((b2) => { if (b2.rodzaj !== "reguly") throw b2; });
    await usunRany().catch((b2) => { if (b2.rodzaj !== "reguly") throw b2; });
    await wyjdzZGildii().catch((b2) => { if (b2.rodzaj !== "reguly") throw b2; });
    await usunMojeCegly().catch((b2) => { if (b2.rodzaj !== "reguly") throw b2; });
    await wylaczZnajomych().catch((b2) => { if (b2.rodzaj !== "reguly") throw b2; });
    await usunZeSpisu().catch((b2) => { if (b2.rodzaj !== "reguly") throw b2; });
    delete konto.ranking; delete konto.gildia; delete konto.znajomi; zapiszKonto();
    await chmura.gracz.delete();
    pamiecChmury = { uid: null, znane: {}, usuniete: [] }; zapiszPamiecChmury();
    chmura.blad = "Konto i zapisy w chmurze są usunięte. Postacie na tym urządzeniu zostały.";
  } catch (b2) { if (b2 instanceof BladChmury) chmura.blad = b2.message; else bladLogowania(b2); } finally { chmura.wstrzymana = false; rysujChmure(); }
}

// ---------- Panel ----------

const ZNAK_GOOGLE = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.8-6.8C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.900 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600c-.5-1.500-.8-3-.8-4.600s.3-3.100.8-4.600l-8-6.200C.9 16.500 0 20.100 0 24s.9 7.500 2.600 10.800l7.900-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z"/></svg>');
const zachetaLogowania = () => [el("p", "🤝 Gra wieloosobowa wymaga zalogowania", "wymaga"), el("p", "Po zalogowaniu zagrasz ze znajomymi we wspólnych lochach i rajdach, dołączysz do gildii, rankingu i walki z bossem weekendu, a swoje postacie znajdziesz na każdym urządzeniu.")];
function trescChmury() {
  if (location.protocol === "file:") return [...zachetaLogowania(), el("p", "Logowanie działa tylko w grze otwartej ze strony internetowej, a nie z pliku na dysku.", "ostrzezenie")];
  const uwaga = chmura.blad ? [el("p", chmura.blad, "ostrzezenie")] : [];
  if (!chmura.gracz) {
    const wczytuje = Boolean(chmura.wczytuje) && !chmura.gotowa, b2 = guzik("", zalogujGoogle, wczytuje, "google"), znak = el("img"), wiecej2 = el("details", "", "", [el("summary", "Co zapisujemy i kto to widzi"), el("p", "Co zapisujemy: twój adres e-mail, nazwę i zdjęcie z konta Google (przechowuje je usługa logowania Firebase od Google) oraz postacie, osiągnięcia i ustawienia gry. Służą do logowania i zapisu gry. Autor gry widzi też spis zalogowanych graczy: imię, klasę i poziom ostatnio granej postaci, datę założenia konta, ostatnią grę i liczbę dni z grą, a w konsoli Firebase dane konta Google. Do rankingu trafia, jeśli sam gracz dołączy, wymyślone imię, klasa i wynik, a do gildii to samo i liczba cegieł danych na siedzibę (ta liczba, bez imienia, zostaje w gildii także po odejściu z niej). Kto walczy z bossem weekendu, zostawia na serwerze samą liczbę zadanych ran, bez imienia; w czasie trwania weekendu nie da się jej skasować. Kto włączy listę znajomych, udostępnia osobom z jego kodem imię i klasę ostatniej postaci oraz to, czy teraz gra. Przy wspólnej grze na chwilę łączenia zapisujemy adresy sieciowe potrzebne do połączenia, a potem je kasujemy. Gdy sieć nie pozwala połączyć graczy bezpośrednio, ich ruchy przechodzą przez nasz serwer i znikają po zakończeniu gry. Wszystko możesz w każdej chwili usunąć przyciskiem „Usuń konto”.", "ciche")]);
    znak.src = ZNAK_GOOGLE; znak.alt = ""; b2.append(znak, el("span", wczytuje ? "Wczytuję logowanie…" : "Zaloguj przez Google"));
    return [...zachetaLogowania(), b2, ...uwaga, el("p", "Bez logowania zagrasz sam, a gra zapisze się tylko w tej przeglądarce.", "ciche"), wiecej2];
  }
  let pewny = false;
  const usun = guzik("Usuń konto", () => { if (!pewny) { pewny = true; usun.textContent = "Na pewno? Zapisy z chmury znikną na zawsze"; return; } usunKonto(); }, chmura.trwa, "usun");
  const stan = wGrze && pamiecChmury.uid !== chmura.gracz.uid ? "Kliknij „Zmień postać”, żeby połączyć zapisy z chmurą." : chmura.trwa ? "Łączę zapisy z chmurą…" : chmura.blad ? "" : chmura.ostatnio ? "Zapisy w chmurze są aktualne." : "";
  return [el("p", `Zalogowano: ${chmura.gracz.email || chmura.gracz.displayName || "konto Google"}`), ...(stan ? [el("p", stan, "ciche")] : []), ...uwaga,
    el("div", "", "rzad", [...(chmura.blad && !wGrze ? [guzik("Spróbuj ponownie", synchronizuj)] : []), guzik("Wyloguj", wyloguj, chmura.trwa), usun])];
}
const panelChmury = () => el("div", "", "chmura", trescChmury());
// Dopóki zapisy się łączą, nie można wybrać postaci, żeby nie grać starszą wersją.
const NAGLOWEK_CHMURY = "👥 Zaloguj się i graj ze znajomymi";
function rysujChmure() {
  element("klasy").inert = chmura.trwa || chmura.czeka;
  for (const p of document.querySelectorAll(".chmura")) p.replaceChildren(...trescChmury());
  const naglowek = document.querySelector("#konto-chmury h2");
  if (naglowek) { naglowek.textContent = chmura.gracz ? "✅ Zalogowano: możesz grać ze znajomymi" : NAGLOWEK_CHMURY; element("konto-chmury").classList.toggle("zalogowany", Boolean(chmura.gracz)); }
}
// Z serwerami Google łączymy się dopiero po kliknięciu logowania albo gdy ktoś był tu już zalogowany.
function przygotujChmure() {
  const panel = el("section", "", "", [el("h2", NAGLOWEK_CHMURY), panelChmury()]);
  panel.id = "konto-chmury";
  const wczytaj = () => { if (location.protocol !== "file:") { wczytajLogowanie(); rysujChmure(); } };
  element("plec").before(panel);
  if (pamiecChmury.uid && !pamiecChmury.wylogowany) { chmura.czeka = true; setTimeout(() => { if (chmura.czeka) { chmura.czeka = false; rysujChmure(); } }, 10000); wczytaj(); }
  setInterval(wyslijGrana, 15000);
  setInterval(() => { if (wGrze) { wyslijRanking().catch(() => { /* spróbuje za chwilę albo po otwarciu okna */ }); wyslijGildie().catch(() => { /* tak samo */ }); wyslijSpis().catch(() => { /* tak samo */ }); } }, 20000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) wyslijGrana(true); });
}
