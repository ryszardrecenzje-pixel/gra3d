// Wspólna gra ze znajomymi. Jedna osoba tworzy grę i dostaje kod, a pozostałe (razem do czterech) wpisują go u siebie.
// Przeglądarki łączą się bezpośrednio (WebRTC), a gdy sieć na to nie pozwala, przez serwer (przekaznik.js). Wszystko przechodzi przez gospodarza, czyli osobę, która stworzyła grę.
// Firestore służy tylko do zapoznania. Oferta zaczynająca się od „zapas:” prosi o drogę przez serwer: pokoje/{kod} (zalozyl, wygasa) i pokoje/{kod}/goscie/{uid} (oferta, odpowiedz). Po połączeniu gość kasuje swój wpis.
// Walka w krainach, odwiedziny i podarunki: wspolna-kraina.js. Lochy: wspolny-loch.js.
// Dane przychodzą z cudzego komputera, więc każda wiadomość przechodzi przez sprawdzRuch lub odczytajBohatera.

const WSPOLNA = { osob: 4, wersja: 13, coIle: 80, opoznienie: 140, cisza: 20000, czekaj: 60000, bezposrednio: 9000, godzin: 12, powrot: 90000, kolory: ["#ffd24a", "#5fd0ff", "#8fe08a", "#ff9ad0"] };
const ZNAKI_GRACZA = { hej: "👋 Hej!", chodz: "🏃 Chodź za mną", pomoc: "🆘 Pomocy!", dobrze: "👍 Dobra", nie: "✋ Czekaj", smiech: "😂", brawo: "👏 Brawo!", loch: "🚪 Do lochu?" };
const SERWERY_ADRESOW = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }];
const KLUCZ_POKOJU = "rozwoj3d-pokoj";

// { kod, gospodarz, nr: mój numer (gospodarz ma 0), stan: "laczy" | "gra" | "wraca" (gość odzyskuje zerwane połączenie), lacza: Map(uid → łącze), osoby: Map(nr → osoba), usunieci: Set(uid), od }
// łącze: { uid, nr, pc, pewny, szybki, slychac: kiedy ostatnio, ile, sekunda }. pewny: karty, znaki i lista. szybki: położenie, które może zginąć po drodze.
const KLUCZ_OSTATNIEJ = "rozwoj3d-ostatnia-gra"; // { kod, od }: gdzie gość był ostatnio, żeby po odświeżeniu strony nie szukał kodu
let wspolna = null, kodZaproszenia = "", bladWspolnej = "", mojaKarta = "";
try { const k = /[#&]gra=([A-Za-z0-9]{8})\b/.exec(location.hash)?.[1]?.toUpperCase(); if (k && DOBRY_KOD.test(k)) kodZaproszenia = k; } catch { /* zwykłe wejście */ }

// ---------- Osoby ----------

function nowaOsoba(nr, r) {
  const stara = wspolna.osoby.get(nr), o = stara || { nr, osoba: true, r: 0.45, slady: [], idzie: 0, atak: -1, przewrot: -1, martwy: 0, t: 0, dm: null, gdzie: null, kon: null, znak: null };
  Object.assign(o, { imie: r.imie, klasa: r.klasa, plec: r.plec, poziom: r.poziom });
  if (o.model) scena.remove(o.model.grupa);
  o.model = modelBohatera(r); o.model.grupa.visible = false; scena.add(o.model.grupa);
  wspolna.osoby.set(nr, o);
  if (!stara) { dziennik(`🤝 ${o.imie} dołącza do wspólnej gry`, WSPOLNA.kolory[nr]); zagrajDzwiek("awans"); }
  return o;
}
function usunOsobe(nr, zerwane = false) {
  const o = wspolna?.osoby.get(nr);
  if (!o) return;
  scena.remove(o.model.grupa); if (o.kon) scena.remove(o.kon.model.grupa);
  wspolna.osoby.delete(nr);
  if (miejsce?.cudzy?.nr === nr && !zerwane) wyjdzZDomu();
  dziennik(zerwane ? `⏳ ${o.imie} traci połączenie. Miejsce czeka, gra łączy na nowo.` : `🤝 ${o.imie} wychodzi ze wspólnej gry`, "#c8c4d8");
}
const widzeOsobe = (o) => miejsce?.rodzaj === "loch" ? Boolean(wyprawa?.wspolny && o.f === wyprawa.pietro && o.slady.length) : miejsce?.rodzaj === "dom" ? o.dm === (miejsce.cudzy ? miejsce.cudzy.nr : wspolna.nr) && o.slady.length > 0 : miejsce?.rodzaj === "kraina" && o.dm === null && o.gdzie && !o.gdzie[1] && o.gdzie[0] === miejsce.kraina && o.slady.length > 0;
const osobyObok = () => (wspolna && bohater ? [...wspolna.osoby.values()].filter(widzeOsobe) : []);
const gdzieJest = (o) => (!o.gdzie ? "łączy się" : o.dm !== null ? (o.dm === o.nr ? "w swoim domu" : o.dm === wspolna.nr ? "u ciebie w domu" : o.dm >= 100 ? "w siedzibie gildii" : "w odwiedzinach") : o.gdzie[1] ? `w lochu: ${LOCHY[o.gdzie[1]].nazwa}` : KRAINY[o.gdzie[0]]);

// ---------- Wiadomości ----------

function mojRuch() {
  const b2 = bohater, z = (x) => Math.round(x * 100) / 100, r = { m: [miejsce.kraina, wyprawa ? wyprawa.loch : null], x: z(b2.x), z: z(b2.z), k: z(b2.kat), i: z(b2.idzie), n: b2.ktory % 1000, w: b2.wWalce > 0 ? 1 : 0, u: b2.przewrot >= 0 ? 1 : 0, d: b2.martwy ? 1 : 0 };
  if (miejsce.pokoje) r.dm = miejsce.cudzy ? miejsce.cudzy.nr : wspolna?.nr ?? 0; // czyj to dom, a położenie dotyczy wnętrza
  if (wyprawa?.wspolny && wyprawa.pietro) { r.f = wyprawa.pietro; r.h = Math.round(ogranicz(b2.zycie / maksZycie(), 0, 1) * 100); }
  if (b2.atak >= 0) Object.assign(r, { a: b2.rodzaj, c: z(b2.atakCzas) });
  if (b2.pokaz) r.p = [b2.pokaz.ruch, z(b2.pokaz.czas), z(b2.pokaz.uderzenie)];
  if (siedziNa) r.j = siedziNa.id;
  return r;
}
const RODZAJE_CIOSU = ["ciecie", "wir", "strzal", "czar"], liczbaOd = (x, od, doIlu) => (Number.isFinite(x) ? ogranicz(x, od, doIlu) : null);
// Zwraca nowy obiekt tylko ze znanymi polami albo null.
function sprawdzRuch(d) {
  const x = liczbaOd(d?.x, -400, 400), z = liczbaOd(d?.z, -400, 400), k = liczbaOd(d?.k, -100, 100), [kraina, loch] = Array.isArray(d?.m) ? d.m : [];
  if (x === null || z === null || k === null || typeof kraina !== "string" || !Object.hasOwn(KRAINY, kraina)) return null;
  const r = { m: [kraina, typeof loch === "string" && Object.hasOwn(LOCHY, loch) ? loch : null], x, z, k, i: liczbaOd(d.i, 0, 1.3) ?? 0, n: liczbaOd(d.n, 0, 1000) ?? 0, w: d.w ? 1 : 0, u: d.u ? 1 : 0, d: d.d ? 1 : 0 };
  if (RODZAJE_CIOSU.includes(d.a)) Object.assign(r, { a: d.a, c: liczbaOd(d.c, 0.2, 2) ?? 0.5 });
  if (Array.isArray(d.p) && typeof d.p[0] === "string" && Object.hasOwn(RUCHY, d.p[0])) r.p = [d.p[0], liczbaOd(d.p[1], 0.2, 4) ?? 0.8, liczbaOd(d.p[2], 0.05, 0.9) ?? 0.4];
  if (Number.isInteger(d.f) && d.f > 0) { r.f = d.f; r.h = liczbaOd(d.h, 0, 100) ?? 100; }
  if (Number.isInteger(d.dm) && d.dm >= 0 && (d.dm < WSPOLNA.osob || d.dm >= 100 && d.dm < 9100)) r.dm = d.dm;
  if (typeof d.j === "string" && Object.hasOwn(WIERZCHOWCE, d.j)) r.j = d.j;
  return r;
}
function przyjmijRuch(nr, r) {
  const o = wspolna.osoby.get(nr);
  if (!o) return;
  if (!o.gdzie || o.gdzie[0] !== r.m[0] || o.gdzie[1] !== r.m[1] || o.f !== r.f || o.dm !== (r.dm ?? null)) o.slady = []; // inne miejsce: bez przesuwania przez pół świata
  if (r.a && r.n !== o.ostatniCios) Object.assign(o, { atak: 0, atakCzas: r.c, rodzaj: r.a, pokaz: r.p ? { ruch: r.p[0], czas: r.p[1], uderzenie: r.p[2], u: 0 } : null });
  // Ładowanie powrotu nie jest atakiem, więc zaczyna się i kończy samo.
  if (r.p?.[0] === "ladowanie") { if (o.pokaz?.ruch !== "ladowanie") o.pokaz = { ruch: "ladowanie", czas: r.p[1], uderzenie: r.p[2], u: 0 }; } else if (o.pokaz?.ruch === "ladowanie") o.pokaz = null;
  if (r.u && !o.turla) { o.przewrot = 0; o.atak = -1; }
  Object.assign(o, { gdzie: r.m, f: r.f, dm: r.dm ?? null, zdrowie: r.h ?? 100, ostatniCios: r.n, turla: r.u, walka: r.w, lezy: r.d, jedzie: r.j || null });
  // Przez serwer położenia przychodzą rzadziej i mniej równo, więc opóźnienie rysowania dopasowuje się do przerw.
  const przerwa = performance.now() - (o.slady.at(-1)?.t ?? -1e9);
  if (przerwa < 600) o.przerwa = Math.max(przerwa, (o.przerwa || 80) * 0.97);
  o.slady.push({ t: performance.now(), x: r.x, z: r.z, k: r.k, i: r.i });
  if (o.slady.length > 12) o.slady.shift();
}
function pokazZnak(nr, id) {
  const o = wspolna.osoby.get(nr);
  if (!o || !Object.hasOwn(ZNAKI_GRACZA, id)) return;
  o.znak = { tekst: ZNAKI_GRACZA[id], t: 5 };
  dziennik(`${o.imie}: ${ZNAKI_GRACZA[id]}`, WSPOLNA.kolory[nr]);
}
const wyslijDo = (l, kanal, d) => { const k = l[kanal]; if (k?.readyState === "open" && k.bufferedAmount < 60000) try { k.send(JSON.stringify(d), d.nr ?? "ja"); } catch { /* łącze właśnie się zamyka */ } };
const wyslijWszystkim = (kanal, d, oprocz = null) => { for (const l of wspolna.lacza.values()) if (l !== oprocz && l.nr !== null) wyslijDo(l, kanal, d); };
const nazwaKarty = () => kodBohatera(odlozonaPostac || postac);
const listaOsob = (dla) => ({ r: "lista", ty: dla.nr, osoby: [[0, mojaKarta], ...[...wspolna.lacza.values()].filter((l) => l.karta && l !== dla).map((l) => [l.nr, l.karta])] });

function odbierz(l, tekst) {
  if (!wspolna || wspolna.lacza.get(l.uid) !== l || typeof tekst !== "string" || tekst.length > 14000) return;
  // Kto zasypuje wiadomościami, tego przez resztę sekundy nie słuchamy.
  const s = Math.floor(performance.now() / 1000);
  if (l.sekunda !== s) Object.assign(l, { sekunda: s, ile: 0 });
  if (++l.ile > (wspolna.gospodarz ? 40 : 120)) return;
  let d;
  try { d = JSON.parse(tekst); } catch { return; }
  if (!d || typeof d !== "object") return;
  l.slychac = performance.now();
  if (wspolna.gospodarz) odGoscia(l, d); else odGospodarza(l, d);
}
// Gospodarz sam dopisuje numer nadawcy, więc nikt nie może udawać innej osoby.
function odGoscia(l, d) {
  if (d.r === "zegnam") { l.pozegnany = true; return rozlacz(l); }
  if (d.r === "ja") {
    const b2 = typeof d.karta === "string" && d.karta.length < 3000 ? odczytajBohatera(d.karta) : null;
    if (d.wersja !== WSPOLNA.wersja) { wyslijDo(l, "pewny", { r: "wersja" }); setTimeout(() => rozlacz(l), 500); return; }
    if (!b2) return;
    const nowy = !l.karta;
    l.karta = d.karta;
    if (nowy) { wyslijDo(l, "pewny", listaOsob(l)); if (prowadze() && !wyprawa.potyczka) wyslijDo(l, "pewny", opisZaproszenia(true)); }
    nowaOsoba(l.nr, b2);
    wyslijWszystkim("pewny", { r: "osoba", nr: l.nr, karta: l.karta }, l);
    odswiezWspolna();
  } else if (!l.karta) return;
  else if (d.r === "ruch") { const r = sprawdzRuch(d); if (r) { przyjmijRuch(l.nr, r); wyslijWszystkim("szybki", { r: "ruch", nr: l.nr, ...r }, l); } }
  else if (d.r === "czat") { const t = przyjmijCzat(l.nr, d.t); if (t) wyslijWszystkim("pewny", { r: "czat", nr: l.nr, t }, l); }
  else if (d.r === "znak" && typeof d.id === "string" && Object.hasOwn(ZNAKI_GRACZA, d.id)) { pokazZnak(l.nr, d.id); wyslijWszystkim("pewny", { r: "znak", nr: l.nr, id: d.id }, l); }
  else if (d.r === "wsparcie") { const x = sprawdzWsparcie(d); przyjmijWsparcie(l.nr, x); wyslijWszystkim("pewny", { ...x, nr: l.nr }, l); }
  else if (d.r === "kr") { const x = sprawdzKraine(d); if (x) { przyjmijKraine(l.nr, x); wyslijWszystkim("pewny", { ...x, nr: l.nr }, l); } }
  else if (d.r === "sz") { const x = sprawdzSzlak(d); if (x) { przyjmijSzlak(l.nr, x); wyslijWszystkim("pewny", { ...x, nr: l.nr }, l); } }
  else if (d.r === "bil") { const x = sprawdzBilans(d); if (x) { przyjmijBilans(l.nr, x); wyslijWszystkim("pewny", { ...x, nr: l.nr }, l); } }
  else if (d.r === "do") podajDalej(l, d);
  else lochOdGoscia(l, d);
}
const dobryNumer = (nr) => Number.isInteger(nr) && nr >= 0 && nr < WSPOLNA.osob && nr !== wspolna.nr;
function odGospodarza(l, d) {
  const dodaj = (nr, karta) => { const b2 = dobryNumer(nr) && typeof karta === "string" ? odczytajBohatera(karta) : null; if (b2) nowaOsoba(nr, b2); };
  if (d.r === "lista" && Array.isArray(d.osoby) && Number.isInteger(d.ty) && d.ty > 0 && d.ty < WSPOLNA.osob) {
    const wrocil = wspolna.stan === "wraca";
    wspolna.nr = d.ty; wspolna.stan = "gra";
    try { localStorage.setItem(KLUCZ_OSTATNIEJ, JSON.stringify({ kod: wspolna.kod, od: Date.now() })); } catch { /* bez podpowiedzi kodu */ }
    for (const x of d.osoby.slice(0, WSPOLNA.osob)) if (Array.isArray(x)) dodaj(x[0], x[1]);
    if (wrocil) poPowrocie(l); else oglos("🤝 Wspólna gra", "Połączono! Gdy gospodarz wejdzie do lochu, dostaniesz zaproszenie.");
    odswiezWspolna();
  } else if (d.r === "wersja") zakonczWspolna("Macie różne wersje gry. Odświeżcie stronę i spróbujcie jeszcze raz.");
  else if (d.r === "koniec") zakonczWspolna("Gospodarz zakończył wspólną grę.");
  else if (d.r === "usuniety") zakonczWspolna("Gospodarz zakończył twój udział we wspólnej grze.");
  else if (wspolna.stan !== "gra") return;
  else if (d.r === "osoba") { dodaj(d.nr, d.karta); odswiezWspolna(); }
  else if (d.r === "wyszedl" && dobryNumer(d.nr)) { usunOsobe(d.nr, Boolean(d.zerwane)); odswiezWspolna(); }
  else if (d.r === "ruch" && dobryNumer(d.nr)) { const r = sprawdzRuch(d); if (r) przyjmijRuch(d.nr, r); }
  else if (d.r === "czat" && dobryNumer(d.nr)) przyjmijCzat(d.nr, d.t);
  else if (d.r === "znak" && dobryNumer(d.nr) && typeof d.id === "string") pokazZnak(d.nr, d.id);
  else if (d.r === "wsparcie" && dobryNumer(d.nr)) przyjmijWsparcie(d.nr, sprawdzWsparcie(d));
  else if (d.r === "kr" && dobryNumer(d.nr)) { const x = sprawdzKraine(d); if (x) przyjmijKraine(d.nr, x); }
  else if (d.r === "sz" && dobryNumer(d.nr)) { const x = sprawdzSzlak(d); if (x) przyjmijSzlak(d.nr, x); }
  else if (d.r === "bil" && dobryNumer(d.nr)) { const x = sprawdzBilans(d); if (x) przyjmijBilans(d.nr, x); }
  else if (d.r === "od" && dobryNumer(d.nr)) odOsoby(d.nr, d.d);
  else lochOdGospodarza(l, d);
}
function mojZnak(id) {
  if (!wspolna) return;
  zamknijOkno();
  wspolna.znak = { tekst: ZNAKI_GRACZA[id], t: 5 };
  wyslijWszystkim("pewny", wspolna.gospodarz ? { r: "znak", nr: 0, id } : { r: "znak", id });
}

// ---------- Łączenie ----------

const adresGoscia = (kod, uid) => `pokoje/${kod}/goscie/${uid}`;
const spijmy = (ms) => new Promise((r) => setTimeout(r, ms));
// Czeka, aż przeglądarka zbierze swoje adresy. Po 3 sekundach wysyłamy to, co już jest.
const zbierzAdresy = (pc) => new Promise((gotowe) => { if (pc.iceGatheringState === "complete") return gotowe(); setTimeout(gotowe, 3000); pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") gotowe(); }); });
function noweLacze(uid, nr) {
  const pc = new RTCPeerConnection({ iceServers: SERWERY_ADRESOW }), l = { uid, nr, pc, slychac: performance.now(), ile: 0, sekunda: 0 };
  // Oba kanały mają stałe numery, więc obie strony tworzą je tak samo.
  l.pewny = pc.createDataChannel("pewny", { negotiated: true, id: 1 }); l.szybki = pc.createDataChannel("szybki", { negotiated: true, id: 2, ordered: false, maxRetransmits: 0 });
  for (const k of [l.pewny, l.szybki]) k.onmessage = (z) => odbierz(l, z.data);
  l.pewny.onopen = () => { l.slychac = performance.now(); l.otwarte = true; if (!wspolna?.gospodarz) wyslijDo(l, "pewny", { r: "ja", wersja: WSPOLNA.wersja, karta: mojaKarta }); };
  l.pewny.onclose = () => rozlacz(l);
  pc.onconnectionstatechange = () => { if (["failed", "closed"].includes(pc.connectionState)) rozlacz(l); };
  return l;
}
function rozlacz(l) {
  if (!wspolna || wspolna.lacza.get(l.uid) !== l) return l.pc.close();
  wspolna.lacza.delete(l.uid); l.pc.close();
  // Podczas dołączania to jeszcze nie koniec: dolaczDoWspolnej spróbuje drugiej drogi.
  if (!wspolna.gospodarz) return void (wspolna.stan === "gra" && wracajDoWspolnej(wspolna));
  if (l.karta) {
    const zerwane = !l.pozegnany && !wspolna.usunieci.has(l.uid);
    if (zerwane) { wspolna.miejsca.set(l.uid, l.nr); wspolna.od = Date.now(); } // od: przez kilka minut częściej zaglądamy, czy ktoś wraca
    usunOsobe(l.nr, zerwane); wyslijWszystkim("pewny", { r: "wyszedl", nr: l.nr, zerwane: zerwane ? 1 : 0 });
  }
  odswiezWspolna();
}
const NIE_LACZY = "Nie udało się połączyć ani bezpośrednio, ani przez serwer. Upewnijcie się, że obie osoby mają najnowszą wersję gry, a gospodarz ma ją na ekranie, i spróbujcie jeszcze raz.";
const bladWspolnejGry = (b2) => (b2.rodzaj === "reguly" ? "Wspólna gra ruszy wkrótce: serwer jeszcze jej nie przyjmuje." : b2 instanceof BladChmury ? b2.message : "Nie udało się połączyć. Spróbuj jeszcze raz.");

async function stworzWspolna() {
  if (tylkoSolo()) throw new BladChmury("poza", TYLKO_SOLO);
  const kod = losowyKod(), stary = localStorage.getItem(KLUCZ_POKOJU);
  if (stary && DOBRY_KOD.test(stary)) await zapytajBaze("pokoje/" + stary, { method: "DELETE" }).catch(() => { /* pokój już zniknął */ });
  await zapytajBaze("pokoje/" + kod, { method: "PATCH", body: JSON.stringify({ fields: { zalozyl: { stringValue: chmura.gracz.uid }, wygasa: { timestampValue: new Date(Date.now() + WSPOLNA.godzin * 36e5).toISOString() } } }) });
  localStorage.setItem(KLUCZ_POKOJU, kod);
  mojaKarta = nazwaKarty(); bladWspolnej = "";
  const w = wspolna = { kod, gospodarz: true, nr: 0, stan: "gra", lacza: new Map(), osoby: new Map(), usunieci: new Set(), miejsca: new Map(), od: Date.now() };
  pilnujGosci(w);
}
// Gospodarz zagląda, czy ktoś puka. Po kilku minutach robi to rzadziej, żeby nie zużywać dziennego limitu bazy.
async function pilnujGosci(w) {
  while (wspolna === w) {
    if (w.lacza.size < WSPOLNA.osob - 1) try {
      const body = JSON.stringify({ structuredQuery: { from: [{ collectionId: "goscie" }], limit: 10 } });
      for (const x of await zapytajBaze(`pokoje/${w.kod}:runQuery`, { method: "POST", body })) {
        if (!x.document?.fields || wspolna !== w) continue;
        const uid = x.document.name.split("/").pop(), p = zPol(x.document), jest = w.lacza.get(uid);
        if (p.odpowiedz || !p.oferta || w.usunieci.has(uid) || jest?.oferta === p.oferta) continue;
        if (jest) rozlacz(jest);
        if (w.lacza.size < WSPOLNA.osob - 1) wpuscGoscia(w, uid, p.oferta);
      }
    } catch (b2) { if (b2.rodzaj === "limit") return zakonczWspolna(b2.message); /* chwilowy brak sieci: spróbuje za moment */ }
    await spijmy(Date.now() - w.od < 5 * 60000 || okno === "ranking" ? 3000 : 12000);
  }
}
async function wpuscGoscia(w, uid, oferta) {
  const zajete = [...w.lacza.values()].map((l) => l.nr), wolne = [1, 2, 3].filter((n) => !zajete.includes(n)), dawny = w.miejsca.get(uid), nr = wolne.includes(dawny) ? dawny : wolne.find((n) => ![...w.miejsca.values()].includes(n)) ?? wolne[0];
  if (oferta.startsWith("zapas:")) return wpuscPrzezSerwer(w, uid, oferta, nr);
  const l = noweLacze(uid, nr);
  l.oferta = oferta; w.lacza.set(uid, l);
  try {
    await l.pc.setRemoteDescription({ type: "offer", sdp: oferta });
    await l.pc.setLocalDescription(await l.pc.createAnswer());
    await zbierzAdresy(l.pc);
    await odpowiedzGosciowi(w.kod, uid, l.pc.localDescription.sdp);
  } catch { rozlacz(l); }
}
const odpowiedzGosciowi = (kod, uid, odpowiedz) => zapytajBaze(`${adresGoscia(kod, uid)}?updateMask.fieldPaths=odpowiedz`, { method: "PATCH", body: JSON.stringify(naPola({ odpowiedz })) });
async function wpuscPrzezSerwer(w, uid, oferta, nr) {
  // Miejsce zajmujemy od razu, żeby następne zajrzenie do bazy nie wpuściło tej samej osoby drugi raz.
  w.lacza.set(uid, { uid, nr, oferta, slychac: performance.now(), pc: { close() {} } });
  const miejsce1 = w.lacza.get(uid);
  try {
    await przygotujPrzekaznik(w.kod, uid);
    const l = await laczePrzekaznika(w.kod, uid, nr, true);
    if (wspolna !== w || w.lacza.get(uid) !== miejsce1) return l.pc.close();
    l.oferta = oferta; w.lacza.set(uid, l); l.sluchaj();
    await odpowiedzGosciowi(w.kod, uid, "zapas");
  } catch { const l = w.lacza.get(uid); if (l?.oferta === oferta) rozlacz(l); }
}
async function dolaczDoWspolnej(kod) {
  if (tylkoSolo()) throw new BladChmury("poza", TYLKO_SOLO);
  if (!await pobierzDokument("pokoje/" + kod)) throw new BladChmury("poza", "Nie ma gry o takim kodzie. Poproś o nowy.");
  mojaKarta = nazwaKarty(); bladWspolnej = "";
  const w = wspolna = { kod, gospodarz: false, nr: null, stan: "laczy", lacza: new Map(), osoby: new Map(), od: Date.now() };
  try { await polaczZGospodarzem(w); } catch (b2) { if (wspolna === w) zakonczWspolna(bladWspolnejGry(b2)); }
}
// Zerwane połączenie: gość zostaje tam, gdzie był, i próbuje wrócić, najwyżej przez WSPOLNA.powrot.
async function wracajDoWspolnej(w) {
  w.stan = "wraca"; w.loch = null; w.czekam = false;
  for (const o of w.osoby.values()) { scena.remove(o.model.grupa); if (o.kon) scena.remove(o.kon.model.grupa); }
  w.osoby.clear();
  oglos("⏳ Połączenie zerwane", "Próbuję wrócić do wspólnej gry…"); dziennik("⏳ Połączenie zerwane. Gra sama próbuje wrócić.", "#ffd8a0");
  odswiezWspolna();
  const od = Date.now();
  while (wspolna === w && w.stan === "wraca" && Date.now() - od < WSPOLNA.powrot) {
    try {
      if (!await pobierzDokument("pokoje/" + w.kod)) return void (wspolna === w && zakonczWspolna("Gospodarz zakończył wspólną grę."));
      if (wspolna === w) await polaczZGospodarzem(w);
    } catch { /* sieć jeszcze nie wróciła: następna próba za chwilę */ }
    if (wspolna !== w || w.stan === "gra") return;
    for (const l of [...w.lacza.values()]) rozlacz(l);
    await spijmy(2000);
  }
  if (wspolna === w && w.stan === "wraca") zakonczWspolna("Nie udało się wrócić do wspólnej gry. Możesz dołączyć jeszcze raz tym samym kodem.");
}
// Po powrocie gość, który był w lochu, prosi o bieżące piętro. Resztę robi wczytajPietro.
function poPowrocie(l) {
  oglos("🤝 Znów razem", "Połączenie wróciło."); dziennik("🤝 Połączenie wróciło.", "#a8ffb8");
  if (goscLochu()) wyslijDo(l, "pewny", { r: "wchodze", f: wyprawa.pietro });
}
async function polaczZGospodarzem(w) {
  const { uid } = chmura.gracz, { kod } = w;
  const zapukaj = async (oferta) => {
    const od = Date.now();
    await zapiszDokument(adresGoscia(kod, uid), { oferta, odpowiedz: "" });
    while (wspolna === w) {
      if (Date.now() - od > WSPOLNA.czekaj) throw new BladChmury("poza", "Gospodarz nie odpowiada. Sprawdź, czy ma otwartą grę i czy jest wolne miejsce.");
      await spijmy(2000);
      const p = await pobierzDokument(adresGoscia(kod, uid));
      if (p?.odpowiedz) return p.odpowiedz;
    }
    return "";
  };
  const poczekaj = async (l, ms) => { for (const od = Date.now(); wspolna === w && w.stan !== "gra" && w.lacza.get(uid) === l && Date.now() - od < ms;) await spijmy(250); return wspolna !== w || w.stan === "gra"; };
  odswiezWspolna();
  try {
    if (typeof RTCPeerConnection !== "undefined" && !w.przezSerwer) {
      const l = noweLacze(uid, 0);
      w.lacza.set(uid, l);
      await l.pc.setLocalDescription(await l.pc.createOffer());
      await zbierzAdresy(l.pc);
      const odpowiedz = await zapukaj(l.pc.localDescription.sdp);
      if (wspolna !== w) return;
      await l.pc.setRemoteDescription({ type: "answer", sdp: odpowiedz });
      if (await poczekaj(l, WSPOLNA.bezposrednio)) return;
      rozlacz(l);
    }
    w.przezSerwer = true; odswiezWspolna();
    if (!await zapukaj("zapas:" + Date.now())) return;
    const l = await laczePrzekaznika(kod, uid, 0, false);
    if (wspolna !== w) return l.pc.close();
    w.lacza.set(uid, l); l.sluchaj();
    wyslijDo(l, "pewny", { r: "ja", wersja: WSPOLNA.wersja, karta: mojaKarta });
    if (!await poczekaj(l, 15000)) throw new BladChmury("poza", NIE_LACZY);
  } finally {
    // Wpis zawiera adresy sieciowe, więc znika zaraz po połączeniu albo po nieudanej próbie.
    await zapytajBaze(adresGoscia(kod, uid), { method: "DELETE" }).catch(() => { /* zniknie razem z pokojem */ });
  }
}
function zakonczWspolna(powod = "") {
  const w = wspolna;
  if (!w) return;
  if (!w.gospodarz) { for (const l of w.lacza.values()) wyslijDo(l, "pewny", { r: "zegnam" }); try { localStorage.removeItem(KLUCZ_OSTATNIEJ); } catch { /* bez pamięci */ } }
  if (w.gospodarz) { wyslijWszystkim("pewny", { r: "koniec" }); zapytajBaze("pokoje/" + w.kod, { method: "DELETE" }).then(() => localStorage.removeItem(KLUCZ_POKOJU)).catch(() => { /* skasuje go następna gra */ }); }
  for (const o of w.osoby.values()) { scena.remove(o.model.grupa); if (o.kon) scena.remove(o.kon.model.grupa); }
  zbiorka = null; zgodaNaPotyczke = false; wspolna = null; poproszeni.clear(); prosbyZnajomych = prosbyZnajomych.filter((p) => p.nr === undefined); wyczyscCzat(); bladWspolnej = powod; daruje = null; przyjete.clear(); if (postac) odbierzPaczki();
  if (miejsce?.cudzy) wyjdzZDomu();
  prowadzilem = false; zdarzeniaLochu = [];
  if (goscLochu()) opuszczonyLoch("Wspólna gra się skończyła.");
  // Chwila zwłoki, żeby pożegnanie zdążyło dojść.
  setTimeout(() => { for (const l of w.lacza.values()) l.pc.close(); zamknijPrzekaznik(w.gospodarz ? w.kod : ""); }, 300);
  if (powod) dziennik(powod, "#ffd8a0");
  odswiezWspolna();
}
addEventListener("pagehide", () => { if (wspolna) for (const l of wspolna.lacza.values()) l.pc.close(); });

// ---------- Co chwilę ----------

let zegarKarty = 0;
function nadajWspolna() {
  if (!wspolna || !bohater || !miejsce) return;
  const teraz = performance.now();
  krokWTle(teraz);
  if (!wspolna || !bohater) return;
  for (const l of [...wspolna.lacza.values()]) if (l.otwarte && teraz - l.slychac > WSPOLNA.cisza) rozlacz(l);
  if (!wspolna || wspolna.stan !== "gra") return;
  const r = { r: "ruch", ...mojRuch() };
  wyslijWszystkim("szybki", wspolna.gospodarz ? { ...r, nr: 0 } : r);
  nadajLoch(teraz); nadajPotyczke(teraz); nadajKraine(teraz); nadajSzlak(teraz);
  // Nowy sprzęt, strój albo poziom: znajomi muszą zobaczyć nowy wygląd.
  if (teraz - zegarKarty > 2000) { zegarKarty = teraz; const k = nazwaKarty(); if (k !== mojaKarta) { mojaKarta = k; wyslijWszystkim("pewny", wspolna.gospodarz ? { r: "osoba", nr: 0, karta: k } : { r: "ja", wersja: WSPOLNA.wersja, karta: k }); } }
}
setInterval(nadajWspolna, WSPOLNA.coIle);

// Rysuje znajomych z małym opóźnieniem, płynnie między dwoma ostatnimi położeniami. Działa także przy otwartym oknie, bo ich gra wtedy nie stoi.
function ruszWspolna(dt) {
  if (!wspolna || !bohater) return;
  if (wspolna.znak && (wspolna.znak.t -= dt) <= 0) wspolna.znak = null;
  for (const o of wspolna.osoby.values()) {
    const widac = widzeOsobe(o), g = o.model.grupa, chwila = performance.now() - ogranicz((o.przerwa || 0) * 1.3, WSPOLNA.opoznienie, 420);
    o.t += dt;
    if (o.znak && (o.znak.t -= dt) <= 0) o.znak = null;
    g.visible = widac;
    if (o.kon && (!widac || o.kon.id !== o.jedzie)) { scena.remove(o.kon.model.grupa); o.kon = null; o.model.srodek.rotation.set(0, 0, 0); }
    if (!widac) continue;
    while (o.slady.length > 2 && o.slady[1].t <= chwila) o.slady.shift();
    const [a, b2 = a] = o.slady, u = b2.t > a.t ? ogranicz((chwila - a.t) / (b2.t - a.t), 0, 1) : 1;
    // Duży skok to przeniesienie, a nie bieg.
    const skok = Math.hypot(b2.x - a.x, b2.z - a.z) > 14;
    o.x = skok ? b2.x : a.x + (b2.x - a.x) * u; o.z = skok ? b2.z : a.z + (b2.z - a.z) * u; o.y = miejsce.wysokosc(o.x, o.z);
    o.kat = a.k + roznicaKatow(b2.k, a.k) * u;
    // Gdy od dawna nic nie przyszło, postać staje, zamiast biec w miejscu.
    const cel1 = performance.now() - o.slady.at(-1).t > 700 ? 0 : b2.i;
    o.idzie += (cel1 - o.idzie) * Math.min(1, dt * 12);
    if (o.atak >= 0 && (o.atak += dt / o.atakCzas) >= 1) o.atak = -1;
    if (o.pokaz && ((o.pokaz.u += dt / o.pokaz.czas) >= 1 || o.przewrot >= 0)) o.pokaz = null;
    if (o.przewrot >= 0 && (o.przewrot += dt / RUCH.przewrot) >= 1) o.przewrot = -1;
    o.martwy = o.lezy ? Math.min(0.45, o.martwy + dt) : 0;
    g.position.set(o.x, o.y, o.z);
    g.rotation.y += roznicaKatow(o.kat, g.rotation.y) * Math.min(1, dt * 18);
    if (odleglosc(o, bohater) > 70) { g.visible = false; if (o.kon) o.kon.model.grupa.visible = false; continue; }
    if (o.jedzie && !o.kon) { const w = WIERZCHOWCE[o.jedzie]; o.kon = { id: o.jedzie, w, model: zbudujModel("wierzchowiec-" + o.jedzie, w.wyglad, w.skala) }; scena.add(o.kon.model.grupa); }
    ruszModel(o.model, { t: o.t, walka: o.walka, idzie: o.kon ? 0 : o.idzie, atak: o.atak, rodzaj: o.rodzaj, ktory: o.ostatniCios, pokaz: o.lezy ? null : o.pokaz, zamach: 0, pada: o.martwy, przewrot: o.przewrot });
    if (o.pokaz?.ruch === "ladowanie") auraPowrotu(o, o.pokaz.u, dt);
    if (o.kon) { o.kon.model.grupa.visible = true; posadzNaKoniu(o.model, o.kon, o.idzie, o.t); }
  }
}
function podpiszOsoby(p) {
  if (!wspolna) return;
  for (const o of osobyObok()) if (o.model.grupa.visible && !przeciwko(o.nr)) {
    const e = naEkran(o.x, o.y + (o.kon ? 3.6 : 2.5), o.z);
    if (!e) continue;
    podpis(p, o.imie, e[0], e[1], WSPOLNA.kolory[o.nr], 14); podpis(p, `${nazwaKlasy(o)}, poziom ${o.poziom}`, e[0], e[1] + 15 * wielkosc(), "#d8d4e4", 12, 400);
    if (o.znak) dymek(p, o.znak.tekst, e[0], e[1] - 14);
    if (!wyprawa) continue;
    pasek(p, e[0], e[1] + 21 * wielkosc(), 54, 5, o.lezy ? 0 : o.zdrowie / 100, "#5fe08a");
    if (o.lezy) { podpis(p, o.podnoszony > 0 ? "Podnosisz…" : "🆘 Stań obok, żeby podnieść", e[0], e[1] - 18 * wielkosc(), "#ffd86a", 14); if (o.podnoszony > 0) pasek(p, e[0], e[1] - 14 * wielkosc(), 80, 6, o.podnoszony / LOCH_WSPOLNY.podnoszenie, "#ffd86a"); }
  }
  if (wspolna.znak) { const e = naEkran(bohater.x, bohater.y + 2.7, bohater.z); if (e) dymek(p, wspolna.znak.tekst, e[0], e[1]); }
}

// ---------- Okno ----------

const odswiezWspolna = () => { if (okno === "ranking" && widokRankingu.dzial === "wspolna") odswiezOkno(); };
const adresZaproszenia = (kod) => `${naItch ? ADRES_GRY : location.origin + location.pathname}#gra=${kod}`;
function rysujWspolna() {
  if (tylkoSolo()) return [el("p", TYLKO_SOLO, "ostrzezenie"), el("p", "Każdą inną klasą można grać razem.", "ciche")];
  const uwaga = el("p", bladWspolnej, "ostrzezenie"), w = wspolna;
  const proba = async (b2, zrob) => { b2.disabled = true; uwaga.textContent = "Łączę…"; try { await zrob(); odswiezWspolna(); } catch (e) { bladWspolnej = bladWspolnejGry(e); uwaga.textContent = bladWspolnej; b2.disabled = false; } };
  if (!w) {
    if (!kodZaproszenia) try { const o = JSON.parse(localStorage.getItem(KLUCZ_OSTATNIEJ)); if (DOBRY_KOD.test(o?.kod) && Date.now() - o.od < 2 * 36e5) kodZaproszenia = o.kod; } catch { /* puste pole */ }
    const kod = el("input"); kod.type = "text"; kod.maxLength = 8; kod.placeholder = "Kod gry"; kod.autocapitalize = "characters"; kod.value = kodZaproszenia; kod.setAttribute("aria-label", "Kod gry");
    const stworz = guzik("Stwórz grę", () => proba(stworz, stworzWspolna), false, kodZaproszenia ? "" : "glowny");
    const dolacz1 = guzik("Dołącz", () => { const k = kod.value.trim().toUpperCase(); if (!DOBRY_KOD.test(k)) { uwaga.textContent = "Kod ma 8 znaków. Dostaniesz go od osoby, która stworzyła grę."; return; } kodZaproszenia = k; proba(dolacz1, () => dolaczDoWspolnej(k)); }, false, kodZaproszenia ? "glowny" : "");
    const znajomi = panelZnajomych(), pierwsi = Boolean(mojeZnajomosci());
    return [...(pierwsi ? znajomi : []), el("p", `Zagraj ze znajomymi, razem do ${WSPOLNA.osob} osób. Jedna osoba tworzy grę i wysyła kod, reszta go wpisuje.`), el("h3", "Nowa gra z kodem"), el("div", "", "rzad", [stworz]), el("h3", "Masz kod?"), el("div", "", "rzad", [kod, dolacz1]), uwaga, ...(pierwsi ? [] : znajomi),
      el("p", "W krainach i miastach widzicie się nawzajem, razem bijecie wrogów i bossów świata, odwiedzacie swoje domy i dajecie sobie prezenty. Lochy też przechodzicie razem: prowadzi gospodarz, a każdy zbiera własne łupy.", "ciche"),
      el("p", "Grajcie tylko z osobami, które znacie: urządzenia zwykle łączą się bezpośrednio, więc uczestnicy mogą technicznie poznać swoje adresy internetowe (IP). Widać też imię, wygląd i poziom postaci.", "ciche")];
  }
  if (w.stan === "laczy") return [el("p", `Łączę z grą ${w.kod}${w.przezSerwer ? " przez serwer, bo sieć nie pozwala bezpośrednio" : ""}… To może potrwać do minuty.`), guzik("Przerwij", () => zakonczWspolna()), uwaga];
  if (daruje !== null) return rysujPodarunki(daruje);
  if (w.stan === "wraca") return [el("p", `⏳ Połączenie zerwane. Wracam do gry ${w.kod}, to może potrwać do półtorej minuty. Nic ci w tym czasie nie grozi.`), guzik("Przestań i graj samodzielnie", () => zakonczWspolna()), uwaga];
  const osoby = [...w.osoby.values()].sort((a, b2) => a.nr - b2.nr), wolne = WSPOLNA.osob - 1 - osoby.length;
  const wiersz = (nr, imie, klasa1, opis, przycisk) => { const s = el("strong", imie); s.style.color = WSPOLNA.kolory[nr]; return el("li", "", nr === w.nr ? "ja" : "", [s, el("small", `${klasa1}${nr ? "" : ", gospodarz"}`), el("span", opis), przycisk]); };
  const lista = [[w.nr, wiersz(w.nr, (odlozonaPostac || postac).imie, `${odmien(klasa().nazwa)}, ${opisRoli(postac.klasa).ikona} ${opisRoli(postac.klasa).nazwa}`, "to ty")], ...osoby.map((o) => {
    let przycisk = null, tak = false;
    if (w.gospodarz) { przycisk = guzik("Usuń", () => { if (!tak) { tak = true; przycisk.textContent = "Na pewno?"; return; } const l = [...w.lacza.values()].find((x) => x.nr === o.nr); if (l) { w.usunieci.add(l.uid); wyslijDo(l, "pewny", { r: "usuniety" }); setTimeout(() => rozlacz(l), 300); } }); }
    return [o.nr, wiersz(o.nr, o.imie, `${nazwaKlasy(o)}, poziom ${o.poziom}, ${opisRoli(o.klasa).ikona} ${opisRoli(o.klasa).nazwa}`, gdzieJest(o) + ([...w.lacza.values()].find((x) => x.nr === o.nr)?.zapas ? " · przez serwer" : ""), przycisk)];
  })].sort((a, b2) => a[0] - b2[0]).map((x) => x[1]);
  // Do krainy znajomego można przejść od razu, jeśli gracz już ją otworzył.
  const dokad = [...new Set(osoby.map((o) => o.gdzie?.[0]).filter((k) => k && !wyprawa && k !== miejsce.kraina))].map((k) => guzik(`Idź do krainy: ${KRAINY[k]}`, () => { zamknijOkno(); wejdzDoKrainy(k); }, !krainaOtwarta(k) || bohater.wWalce > 0));
  const kopiuj = (napis, tekst) => { const b2 = guzik(napis, () => navigator.clipboard?.writeText(tekst).then(() => { b2.textContent = "Skopiowano"; }, () => { uwaga.textContent = `Kod: ${w.kod}`; })); return b2; };
  let pewny = false;
  const wyjdz = guzik(w.gospodarz ? "Zakończ wspólną grę" : "Wyjdź ze wspólnej gry", () => { if (w.gospodarz && osoby.length && !pewny) { pewny = true; wyjdz.textContent = "Na pewno? Rozłączy wszystkich"; return; } zakonczWspolna(); }, false, "usun");
  return [el("h3", `🤝 Kod gry: ${w.kod}`), el("div", "", "rzad", [kopiuj("Kopiuj zaproszenie", adresZaproszenia(w.kod)), kopiuj("Kopiuj sam kod", w.kod)]), el("p", wolne ? `Wolne miejsca: ${wolne}.${w.gospodarz ? " Nie zamykaj gry: gdy wyjdziesz, wspólna gra się skończy." : ""}` : "Komplet graczy.", "ciche"),
    el("div", "", "ranking", [el("ol", "", "", lista)]), el("p", `Twoja rola we wspólnym lochu: ${opisRoli(postac.klasa).ikona} ${opisRoli(postac.klasa).nazwa}. ${opisRoli(postac.klasa).opis}`, "nagroda"), ...panelLochu(w), ...panelZnajomych(), dokad.length ? el("div", "", "wybor", dokad) : null, osoby.length ? el("h3", "Osoby w tej grze") : null, osoby.length ? el("div", "", "wybor", osoby.flatMap((o) => [...(mojeZnajomosci() && !poproszeni.has(o.nr) ? [guzik(`👥 Dodaj do znajomych: ${o.imie}`, (z) => { z.currentTarget.disabled = true; poprosWGrze(o.nr); })] : []), guzik(`🏡 Odwiedź: ${o.imie}`, () => odwiedzZnajomego(o.nr), !mogeOdwiedzic() || miejsce.cudzy?.nr === o.nr), guzik(`🎁 Podaruj: ${o.imie}`, () => { daruje = o.nr; odswiezWspolna(); }, Boolean(odlozonaPostac))])) : null, osoby.length ? el("h3", "Rozmowa") : null, osoby.length ? guzik(`💬 Otwórz czat (${nazwaKlawisza("Enter")})`, otworzCzat, false, "glowny") : null, osoby.length ? el("h3", "Daj znak") : null, osoby.length ? el("div", "", "wybor", Object.entries(ZNAKI_GRACZA).map(([id, t]) => guzik(t, () => mojZnak(id)))) : null, uwaga, el("div", "", "rzad", [wyjdz])];
}
function panelLochu(w) {
  if (w.gospodarz) return [...(prowadze() ? [] : [...panelRajdu(), ...panelPotyczek()]), el("h3", "Siła wrogów we wspólnych lochach"), el("div", "", "wybor", SILY_DRUZYNY.map((s, i) => guzik(s.nazwa, () => { ustawienia.silaDruzyny = i; zapiszKonto(); odswiezWspolna(); }, i === (ustawienia.silaDruzyny ?? 1)))), el("p", `${SILY_DRUZYNY[ustawienia.silaDruzyny ?? 1].opis} Zmiana działa od następnego lochu.`, "ciche"), el("p", !w.osoby.size ? "" : prowadze() ? "⚔️ Prowadzisz wspólny loch. Kto dołączy, trafi na to samo piętro." : wyprawa ? "Ten loch zaczął się bez drużyny. Zaproszenia wyjdą przy następnym wejściu." : "⚔️ Żeby zacząć wspólny loch, wejdź do dowolnej bramy. Znajomi dostaną zaproszenie.", "nagroda")];
  if (!w.loch || goscLochu()) return goscLochu() ? [] : panelPotyczek();
  const r = ROZMIARY[w.loch.rozmiar];
  return [el("h3", "⚔️ Wspólny loch"), el("p", `${nazwaWspolnego(w.loch)}${w.loch.rajd ? "" : `, ${r.ikona} ${r.nazwa}`}, piętro ${w.loch.komnata + 1} z ${w.loch.rajd ? RAJD.komnaty : r.komnaty}. Wrogowie: poziom ${w.loch.poziom}.`), el("div", "", "rzad", [guzik("Dołącz do lochu", dolaczDoLochu, !mogeDolaczyc(), "glowny")]), mogeDolaczyc() ? null : el("p", wyprawa ? "Najpierw wyjdź ze swojego lochu." : "Dołączysz, gdy skończy się walka.", "ciche")];
}
// Kto wszedł przez link z zaproszeniem, od razu widzi okno z wpisanym kodem.
function pokazZaproszenie() {
  if (!kodZaproszenia || wspolna || trwaScena || okno || wyprawa?.krater) return;
  history.replaceState(null, "", location.pathname + location.search);
  pokazZaproszenie.bylo = true;
  widokRankingu.dzial = "wspolna"; otworzOkno("ranking");
}
