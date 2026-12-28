// Wspólny loch: przechodzenie zwykłych lochów razem ze znajomymi z wspolna.js.
// Prowadzi gospodarz. U niego żyją wrogowie, a goście mają ich kopie (w.obcy) i odsyłają swoje ciosy. Mapa piętra powstaje u każdego sama, z tego samego ziarna wyprawy.
// Czerwone pola, pociski i podłogę każdy sprawdza u siebie dla własnego bohatera, więc unik działa mimo opóźnienia. Łupy, skrzynie, dary i doświadczenie każdy ma własne.
// wyprawa.wspolny: loch dla drużyny, wyprawa.gosc: prowadzi ktoś inny, wyprawa.pietro: numer wspólny dla wszystkich, po którym odrzucamy spóźnione wiadomości.
// Nowy rodzaj ciosu wroga idzie przez ostrzez, pociskWroga albo polozPole, wtedy goście zobaczą go sami. Nowy tryb wyprawy dopisz do NIE_WSPOLNE.

const LOCH_WSPOLNY = { wyrownanie: 0.9, zycieZaOsobe: 0.4, zycieBossa: 0.8, atakZaOsobe: 0.1, sale: 2, arena: 2.5, podnoszenie: 3, zasieg: 2.6, poPodniesieniu: 0.4, czekaPortal: 4, poPorazce: 2.5, ponadPoziom: 5, coCiosy: 160, ulga: 0.88 };
const NIE_WSPOLNE = ["otchlan", "wyzwanie", "jaskinia", "tytan", "pojedynek", "krater", "tydzien", "wieza", "weekend"];
let zdarzeniaLochu = [], nrPietra = 0, nrWroga = 0, nrOstrzezenia = 0, zSieci = false, zegarCiosow = 0, kolejnyWrog = 0, bylemGosciem = false, prowadzilem = false;

// Siła wrogów wybrana przez gospodarza. Po każdej wspólnej porażce wrogowie słabną o `ulga`, najwyżej trzy razy w jednym lochu.
const SILY_DRUZYNY = [{ nazwa: "Łagodni", sila: 0.75, nagroda: 0.85, opis: "Wrogowie słabsi o jedną czwartą, doświadczenia mniej o 15%." }, { nazwa: "Zwykli", sila: 1, nagroda: 1, opis: "Wrogowie rosną w siłę z liczbą graczy." }, { nazwa: "Groźni", sila: 1.3, nagroda: 1.25, opis: "Wrogowie silniejsi o 30%, doświadczenia więcej o 25%." }];
const silaWspolna = () => SILY_DRUZYNY[wyprawa?.silaDruzyny ?? 1], ulgaDruzyny = () => LOCH_WSPOLNY.ulga ** Math.min(3, wyprawa?.porazki || 0);
const wzmocnienieWspolne = () => (wyprawa?.wspolny ? silaWspolna().sila * ulgaDruzyny() : 1);

const goscLochu = () => Boolean(wyprawa?.gosc);
const prowadze = () => Boolean(wspolna?.gospodarz && wyprawa?.wspolny && !wyprawa.gosc);
const wLochuZeMna = () => (wspolna && wyprawa?.wspolny ? [...wspolna.osoby.values()].filter((o) => o.f === wyprawa.pietro) : []);
const zywaOsoba = (o) => wspolna?.osoby.get(o.nr) === o && o.f === wyprawa?.pietro && !o.lezy && Number.isFinite(o.x);
// Czy ktoś jest tu razem z graczem. Wtedy otwarte okno nie zatrzymuje gry.
const graWspolnie = () => Boolean(wspolna && wyprawa?.wspolny && (wyprawa.gosc || [...wspolna.lacza.values()].some((l) => l.wLochu)));
const zglos = (...z) => { if (graWspolnie() && prowadze()) zdarzeniaLochu.push(z); };
// druzyna: ile osób było połączonych przy wejściu, od tego zależy wielkość pięter i liczba wrogów. ilu: ile osób naprawdę weszło, od tego zależy siła wrogów.
const dodatkowi = () => (wyprawa?.wspolny ? (wyprawa.druzyna || 1) - 1 : 0);
const mnoznikDruzyny = (w, ilu = wyprawa?.ilu || 1) => 1 + (w.rodzaj === "boss" || w.rodzaj === "elita" ? LOCH_WSPOLNY.zycieBossa : LOCH_WSPOLNY.zycieZaOsobe) * (ilu - 1);
const silaDruzyny = (ilu = wyprawa?.ilu || 1) => 1 + LOCH_WSPOLNY.atakZaOsobe * (ilu - 1);
const moznaWspolnie = (opis) => Boolean(wspolna?.gospodarz && wspolna.osoby.size) && !NIE_WSPOLNE.some((x) => opis[x]);
// Słabszy gracz w lochu ponad swój poziom bije i znosi ciosy prawie tak, jakby loch był na jego poziomie. Nagrody i tak ogranicza poziomNagrody.
let poziomyWyrownania = "", mnoznikiWyrownania = null;
function wyrownanie(co) {
  if (!wyprawa?.wspolny || wyprawa.ilu < 2 || !bohater) return 1;
  const p = postac.poziom, l = poziomWyprawy();
  if (l <= p) return 1;
  if (poziomyWyrownania !== p + "-" + l) { const a = liczbyWroga("szczur", p, "slaby"), b2 = liczbyWroga("szczur", l, "slaby"); poziomyWyrownania = p + "-" + l; mnoznikiWyrownania = { zycie: (b2.zycie / a.zycie) ** LOCH_WSPOLNY.wyrownanie, atak: (a.atak / b2.atak) ** LOCH_WSPOLNY.wyrownanie }; }
  return mnoznikiWyrownania[co];
}
const zaokr = (x) => Math.round(x * 100) / 100;

// ---------- Cele wrogów u gospodarza ----------

function najblizszyGracz(w) {
  return [bohater.martwy ? null : bohater, ...wLochuZeMna().filter(zywaOsoba)].filter(Boolean).sort((x, y) => odleglosc(x, w) - odleglosc(y, w))[0] || null;
}
const dobryCel = (c1) => Boolean(c1) && (c1 === bohater ? !bohater.martwy : c1 === sluga || (c1.obiekt ? c1.zycie > 0 : c1.osoba && zywaOsoba(c1)));
function zranOsobe(o, ile, w) { zglos("rana", o.nr, Math.round(ile), w?.nr ?? 0); }

// ---------- Gospodarz: wysyłanie ----------

const opisWroga = (w) => [w.nr, w.id, w.rodzaj, w.poziom, Math.round(w.maks), Math.round(w.zycie), zaokr(w.x), zaokr(w.z), zaokr(w.kat), Math.round(w.sila), w.cechy || [], (w.tlo ? 1 : 0) + (w.straznik ? 2 : 0) + (w.zlodziej ? 4 : 0), Math.round(w.doswiadczenie)];
function opisPietra() {
  const { loch, rozmiar, koszmar, ziarno, komnata, tajny, mapa, pietro: f } = wyprawa;
  return { r: "pietro", f, loch, rozmiar, koszmar, ziarno, komnata, tajny: tajny ? 1 : 0, mapa: mapa ? 1 : 0, druzyna: wyprawa.druzyna, sila: wyprawa.silaDruzyny ?? 1, poziom: poziomWyprawy(), rajd: wyprawa.rajd?.kraina, ...opisTajemnic(), wr: wrogowie.filter((w) => !w.martwy).map(opisWroga) };
}
const opisZaproszenia = (nowy) => ({ r: "lochInfo", loch: wyprawa.loch, rozmiar: wyprawa.rozmiar, komnata: wyprawa.komnata, poziom: poziomWyprawy(), rajd: wyprawa.rajd?.kraina, nowy: nowy ? 1 : 0 });
function wyslijPietro(l) { for (const w of wrogowie) w.nr ||= ++nrWroga; l.wLochu = true; wyslijDo(l, "pewny", opisPietra()); }
// Każda następna osoba wzmacnia wrogów, także już stojących, a jej odejście ich osłabia.
function ustawIlu() {
  if (wyprawa.potyczka) return;
  const ilu = 1 + [...wspolna.lacza.values()].filter((l) => l.wLochu).length, przed = wyprawa.ilu || 1;
  if (ilu === przed) return;
  wyprawa.ilu = ilu;
  for (const w of wrogowie) { const m = mnoznikDruzyny(w) / mnoznikDruzyny(w, przed); w.maks *= m; w.zycie *= m; w.sila *= silaDruzyny() / silaDruzyny(przed); }
}
function poWejsciuNaPietro() {
  if (!prowadze() || wyprawa.potyczka) return;
  zdarzeniaLochu = []; ostatniStan = JSON.stringify(stanPietra()); proszeni.clear(); wyprawa.pietro = ++nrPietra; wyprawa.wszyscyLeza = 0; wyprawa.schodzi = null;
  for (const w of wrogowie) { w.nr ||= ++nrWroga; w.zgloszony = true; }
  for (const l of wspolna.lacza.values()) if (l.karta) { if (l.wLochu) wyslijPietro(l); wyslijDo(l, "pewny", opisZaproszenia(!prowadzilem && !l.wLochu)); }
  if (!prowadzilem) dziennik("🤝 Znajomi dostali zaproszenie do tego lochu.", "#a8e4ff");
  prowadzilem = true;
}
function wyslijZdarzenia() {
  const nowi = wrogowie.filter((w) => !w.zgloszony), lista = [...nowi.map((w) => { w.nr ||= ++nrWroga; w.zgloszony = true; return ["nowy", opisWroga(w)]; }), ...zdarzeniaLochu];
  zdarzeniaLochu = [];
  for (let paczka = [], dl = 0, i = 0; i < lista.length; i++) {
    paczka.push(lista[i]); dl += JSON.stringify(lista[i]).length + 1;
    if (dl < 9000 && i < lista.length - 1) continue;
    for (const l of wspolna.lacza.values()) if (l.wLochu) wyslijDo(l, "pewny", { r: "zd", f: wyprawa.pietro, z: paczka });
    paczka = []; dl = 0;
  }
}
// Położenia w jednym krótkim napisie (reguły bazy pozwalają na 700 znaków). Najpierw ci, którzy walczą, reszta po kolei.
const stanWroga = (w) => (w.stan === "goni" ? 1 : 0) + (w.zamachCzas > 0 ? 2 : 0) + (w.ogluszony > 0 ? 4 : 0) + (w.ukryty > 0 ? 8 : 0) + (w.kruchosc > 0 ? 16 : 0) + (w.trucizna > 0 ? 32 : 0);
function wyslijPolozenia() {
  // Kto stoi bez zmian, idzie do znajomych tylko co 2 sekundy, żeby nie zapychać łącza.
  const teraz = performance.now(), wpis = (w) => [w.nr, Math.round(w.x * 10), Math.round(w.z * 10), Math.round(Math.atan2(Math.sin(w.kat), Math.cos(w.kat)) * 10), Math.ceil(w.zycie / w.maks * 1000), stanWroga(w), w.ktory % 10].join();
  const zywi = wrogowie.filter((w) => !w.martwy && w.zgloszony && ((w.wpis = wpis(w)) !== w.wyslane || teraz - w.kiedyWyslane > 2000)), walczacy = zywi.filter((w) => w.stan !== "stoi"), reszta = zywi.filter((w) => w.stan === "stoi");
  const po = (l) => l.map((_, i) => l[(i + kolejnyWrog) % l.length]);
  kolejnyWrog += 1 + Math.floor(Math.random() * 7);
  let s = "";
  for (const w of [...po(walczacy), ...po(reszta)]) { if (s.length + w.wpis.length > 610) break; s += (s ? ";" : "") + w.wpis; w.wyslane = w.wpis; w.kiedyWyslane = teraz; }
  if (s) for (const l of wspolna.lacza.values()) if (l.wLochu) wyslijDo(l, "szybki", { r: "wr", f: wyprawa.pietro, s });
}
// Woła to nadajWspolna, czyli zegar, który działa także w karcie schowanej w tle.
function nadajLoch(teraz) {
  if (wspolna.gospodarz) {
    if (prowadze()) { ustawIlu(); if (graWspolnie()) { if (!wyprawa.potyczka) nadajStanPietra(); wyslijZdarzenia(); wyslijPolozenia(); } }
    else if (prowadzilem) { prowadzilem = false; zdarzeniaLochu = []; for (const l of wspolna.lacza.values()) { l.wLochu = false; wyslijDo(l, "pewny", { r: "koniecLochu" }); } }
    return;
  }
  const [l] = wspolna.lacza.values();
  if (bylemGosciem && !goscLochu()) wyslijDo(l, "pewny", { r: "wychodze" });
  bylemGosciem = goscLochu();
  if (!bylemGosciem || teraz - zegarCiosow < LOCH_WSPOLNY.coCiosy) return;
  zegarCiosow = teraz;
  const lista = [];
  for (const w of wrogowie) if (w.obcy && !w.martwy && w.przeciwnik === undefined) {
    const st = ["ogluszony", "kruchosc", "trucizna"].map((k) => { const nowy = (w[k] || 0) > (w.znane[k] || 0) + 0.05; w.znane[k] = Math.max(0, w[k] || 0); return nowy ? zaokr(w[k]) : 0; });
    if (!w.zadane && !st.some(Boolean) && !w.pchX && !w.pchZ) continue;
    lista.push([w.nr, Math.round(w.zadane || 0), ...st, st[1] ? zaokr(w.kruchoscIle || 0) : 0, st[2] ? Math.round(w.truciznaIle || 0) : 0, zaokr(w.pchX), zaokr(w.pchZ)]);
    w.zadane = 0; w.pchX = w.pchZ = 0;
  }
  if (lista.length) wyslijDo(l, "pewny", { r: "ciosy", f: wyprawa.pietro, l: lista.slice(0, 80) });
}

// ---------- Gospodarz: wiadomości od gości ----------

function lochOdGoscia(l, d) {
  const o = wspolna.osoby.get(l.nr);
  if (!o) return;
  if (d.r === "wychodze") { l.wLochu = false; return; }
  if (d.r === "pot") return potyczkaOdGoscia(l, d);
  if (!prowadze() || wyprawa.potyczka && d.r === "wchodze") { if (d.r === "wchodze") wyslijDo(l, "pewny", { r: "koniecLochu" }); return; }
  if (d.r === "wchodze") {
    if (wyprawa.stan !== "walka") { l.wLochu = true; return wyslijDo(l, "pewny", { r: "czekaj", f: wyprawa.pietro }); }
    wyslijZdarzenia(); wyslijPietro(l); ustawIlu();
    dziennik(`🤝 ${o.imie} wchodzi do lochu`, WSPOLNA.kolory[o.nr]);
  } else if (d.f !== wyprawa.pietro) return;
  else if (d.r === "podnies") podniesOsobe(d.nr);
  else if (d.r === "zag") prosbaGoscia(o, d);
  else if (d.r === "sciagam") { if (zywaOsoba(o) && ROLA_KLASY[o.klasa] === "obronca") sciagnijWrogow(o); }
  else if (d.r === "ciosy" && Array.isArray(d.l)) for (const c1 of d.l.slice(0, 80)) {
    if (!Array.isArray(c1) || !c1.every(Number.isFinite)) continue;
    const w = wrogowie.find((x) => x.nr === c1[0]);
    if (w && !w.martwy) ciosOdGoscia(w, o, c1);
  }
}
function ciosOdGoscia(w, o, [, ile, oglusz, krucho, jad, kruchoIle, jadIle, px, pz]) {
  rozzlosc(w, o);
  if (w.cel === bohater && !(w.sciagniety > czasGry) && Math.random() < 0.12) w.cel = o;
  if (oglusz > 0 && w.rodzaj !== "odlamek" && !(w.odporny > 0)) { w.ogluszony = Math.min(oglusz, 6); w.odporny = w.ogluszony + 5; przerwijZamach(w); }
  if (krucho > 0) { w.kruchosc = Math.min(krucho, 20); w.kruchoscIle = ogranicz(kruchoIle, 0, 1); }
  if (jad > 0) { w.trucizna = Math.min(jad, 5); w.truciznaIle = Math.max(w.truciznaIle || 0, ogranicz(jadIle, 0, w.maks)); }
  if ((px || pz) && !PRZECIWNICY[w.id].ciezki && w.rodzaj !== "boss") { w.pchX = ogranicz(px, -12, 12); w.pchZ = ogranicz(pz, -12, 12); }
  if (!(ile > 0) || w.ukryty > 0 || oslonietyRajdem(w)) return;
  w.zycie -= Math.min(ile, w.maks); w.blysk = 0.09;
  napisNad(w, liczba(ile), WSPOLNA.kolory[o.nr], 12);
  ubytekZycia(w);
}

// ---------- Gość: kopie wrogów ----------

// Podczas budowania piętra gość nie tworzy wrogów. Dostaje w zamian pustą figurę, a prawdziwą listę przysyła gospodarz.
const atrapaWroga = (id, x, z, poziom) => ({ id, x, z, poziom, atrapa: true, r: 0.5, skala: 1, zycie: 1, maks: 1, sila: 0, doswiadczenie: 0, cechy: [], martwy: 1, stan: "stoi", model: { grupa: new THREE.Group(), czesci: {} } });
function dodajObcego(e) {
  if (!Array.isArray(e) || wrogowie.length > 140) return;
  const [nr, id, rodzaj, poziom, maks, zycie, x, z, kat, sila, cechy, znaki, nauka] = e;
  if (typeof id !== "string" || !Object.hasOwn(PRZECIWNICY, id) || !Object.hasOwn(WYGLADY, id) || typeof rodzaj !== "string" || !Object.hasOwn(RODZAJE_WROGOW, rodzaj)) return;
  if (![nr, poziom, maks, zycie, x, z, kat, sila, znaki, nauka].every(Number.isFinite) || maks <= 0 || wrogowie.some((w) => w.nr === nr)) return;
  zSieci = true;
  const w = dodajWroga(id, ogranicz(x, -200, 200), ogranicz(z, -200, 200), ogranicz(Math.round(poziom), 1, 9999), { rodzaj });
  zSieci = false;
  Object.assign(w, { obcy: true, nr, maks, zycie: ogranicz(zycie, 1, maks), kat, sila: Math.max(0, sila), cechy: Array.isArray(cechy) ? cechy.filter((c1) => typeof c1 === "string" && Object.hasOwn(CECHY, c1)).slice(0, 4) : [], tlo: Boolean(znaki & 1), straznik: Boolean(znaki & 2), doswiadczenie: ogranicz(nauka, 0, w.doswiadczenie * 4), dokadX: w.x, dokadZ: w.z, znane: {}, zadane: 0 });
  if (w.straznik) w.nazwa = "Strażnik: " + PRZECIWNICY[id].nazwa;
  if (id === "mimik") { w.nazwa = "Mimik"; w.poSmierci = () => { if (miejsce.zMimika) skarbUkrytej(w); }; }
  if (znaki & 4) { przebierzGoblina(w); if (miejsce.zdarzenie) miejsce.zdarzenie.wrog = w; }
  if (wyprawa.potyczka) ubierzBota(w); else if (rodzaj === "boss") oglos(w.nazwa, "Boss lochu");
  return w;
}
function przyjmijPolozenia(s) {
  if (typeof s !== "string" || s.length > 700) return;
  for (const x of s.split(";")) {
    const [nr, px, pz, kat, promil, stan, ktory] = x.split(",").map(Number), w = wrogowie.find((y) => y.nr === nr);
    if (!w || w.martwy || ![px, pz, kat, promil, stan, ktory].every(Number.isFinite)) continue;
    w.dokadX = ogranicz(px / 10, -200, 200); w.dokadZ = ogranicz(pz / 10, -200, 200); w.katDocelowy = kat / 10; w.przyszlo = performance.now();
    // Wyjście spod ziemi, skok i zmiana miejsca to przeniesienie, a nie bieg.
    if (Math.hypot(w.dokadX - w.x, w.dokadZ - w.z) > 9) { w.x = w.dokadX; w.z = w.dokadZ; }
    w.zycie = Math.max(1, w.maks * ogranicz(promil, 0, 1000) / 1000 - (w.zadane || 0));
    w.stan = stan & 1 ? "goni" : "stoi";
    if (stan & 2) { if (!(w.zamachCzas > 0)) w.zamach = 0; w.zamachCzas = 0.4; } else w.zamachCzas = 0;
    w.ukryty = stan & 8 ? 0.5 : 0;
    for (const [bit, k] of [[4, "ogluszony"], [16, "kruchosc"], [32, "trucizna"]]) if (stan & bit && !(w[k] > 0.4)) w[k] = w.znane[k] = 0.4;
    if (stan & 16) w.kruchoscIle ||= 0.2;
    if (w.ktoryBylo !== undefined && w.ktoryBylo !== ktory) { w.atak = 0.25; w.ktory++; }
    w.ktoryBylo = ktory;
  }
}
function ruszObcego(w, dt) {
  if (w.przeciwnik !== undefined) return ruszPrzeciwnika(w, dt);
  w.schowany = !!miejsce.mgla && !widoczne(w); w.model.grupa.visible = !w.schowany;
  for (const k of ["blysk", "odporny", "zamachCzas", "ukryty"]) w[k] = Math.max(0, (w[k] || 0) - dt);
  for (const k of ["ogluszony", "kruchosc", "trucizna"]) { w[k] = Math.max(0, (w[k] || 0) - dt); w.znane[k] = Math.max(0, (w.znane[k] || 0) - dt); }
  blysnij(w.model, w.blysk > 0);
  const m = 1 - Math.exp(-dt * 7), dx = (w.dokadX - w.x) * m, dz = (w.dokadZ - w.z) * m, v = Math.hypot(dx, dz) / Math.max(dt, 0.001);
  w.x += dx; w.z += dz; w.y = miejsce.wysokosc(w.x, w.z);
  if (w.katDocelowy !== undefined) w.kat = w.katDocelowy;
  w.idzie += ((v > 0.5 ? (w.stan === "goni" ? 1 : 0.45) : 0) - w.idzie) * Math.min(1, dt * 8);
  if (w.zamachCzas > 0) w.zamach = Math.min(1, w.zamach + dt / 0.6); else w.zamach = 0;
  if (w.atak >= 0 && (w.atak += dt / 0.45) >= 1) w.atak = -1;
  const g = w.model.grupa;
  g.position.set(w.x, w.y - (w.ukryty > 0 ? 6 : 0), w.z);
  g.rotation.y += roznicaKatow(w.kat, g.rotation.y) * Math.min(1, dt * 12);
  if (g.visible) ruszModel(w.model, { t: czasGry, idzie: w.idzie, atak: w.atak, rodzaj: w.zDystansu ? "czar" : "ciecie", ktory: w.ktory, zamach: w.zamachCzas > 0 ? w.zamach : 0, ogluszony: w.ogluszony > 0, trafiony: w.blysk > 0, walka: w.stan === "goni", pada: 0, przewrot: -1 });
}

// ---------- Gość: wiadomości od gospodarza ----------

const dobryLoch = (d) => typeof d.loch === "string" && Object.hasOwn(LOCHY, d.loch) && Number.isInteger(d.rozmiar) && d.rozmiar >= 0 && d.rozmiar < ROZMIARY.length && Number.isInteger(d.komnata) && d.komnata >= 0 && d.komnata < ROZMIARY[d.rozmiar].komnaty && Number.isInteger(d.poziom) && d.poziom > 0 && d.poziom < 10000;
function lochOdGospodarza(l, d) {
  if (d.r === "pot") return potyczkaOdGospodarza(l, d);
  if (d.r === "lochInfo" && dobryLoch(d)) {
    wspolna.loch = { loch: d.loch, rozmiar: d.rozmiar, komnata: d.komnata, poziom: d.poziom, rajd: krainaRajdu(d) };
    odswiezWspolna();
    if (d.nowy && !goscLochu()) zaprosDoLochu();
  } else if (d.r === "koniecLochu") { wspolna.loch = null; odswiezWspolna(); if (goscLochu()) opuszczonyLoch("Gospodarz wyszedł z lochu."); else if (wspolna.czekam) { wspolna.czekam = false; dziennik("Ten loch już się skończył.", "#ffd8a0"); } }
  else if (d.r === "czekaj") {
    // Gość, który wrócił po zerwaniu: jego piętro jest już puste.
    if (goscLochu()) { for (const w of [...wrogowie]) usunWroga(w); if (d.f === wyprawa.pietro) ZDARZENIA_LOCHU.czysto(); if (bohater.martwy) wstan(); }
    oglos("🤝 Za chwilę wchodzisz", "Dołączysz na następnym piętrze.");
  }
  else if (d.r === "pietro" && dobryLoch(d) && (goscLochu() || wspolna.czekam) && Number.isInteger(d.f) && Number.isInteger(d.ziarno) && Array.isArray(d.wr)) wczytajPietro(d);
  else if (!goscLochu() || d.f !== wyprawa.pietro) return;
  else if (d.r === "wr") przyjmijPolozenia(d.s);
  else if (d.r === "zd" && Array.isArray(d.z)) for (const z of d.z.slice(0, 400)) if (Array.isArray(z) && Object.hasOwn(ZDARZENIA_LOCHU, z[0])) { ZDARZENIA_LOCHU[z[0]](...z.slice(1)); if (!goscLochu()) return; }
}
const krainaRajdu = (d) => (typeof d.rajd === "string" && Object.hasOwn(KRAINY, d.rajd) && d.komnata < RAJD.komnaty ? d.rajd : null);
const nazwaWspolnego = (l) => (l.rajd ? `🐉 Rajd, ${KRAINY[l.rajd]}` : LOCHY[l.loch].nazwa);
const mogeDolaczyc = () => !wyprawa && !odlozonaPostac && !bohater.martwy && !(bohater.wWalce > 0) && !trwaScena;
function zaprosDoLochu() {
  const { loch, rozmiar, poziom } = wspolna.loch, r = ROZMIARY[rozmiar], kto = wspolna.osoby.get(0)?.imie || "Gospodarz";
  dziennik(`🤝 ${kto} wchodzi do lochu: ${nazwaWspolnego(wspolna.loch)}. Dołączysz w oknie „Wspólna gra”.`, "#a8e4ff"); zagrajDzwiek("awans");
  if (!mogeDolaczyc() || okno) return oglos("🤝 Zaproszenie do lochu", `${nazwaWspolnego(wspolna.loch)}. Otwórz okno „Wspólna gra”.`);
  pokazRozmowe("Wspólny loch", [`${kto} wchodzi do lochu „${nazwaWspolnego(wspolna.loch)}” i zaprasza cię ze sobą.`, el("p", `${wspolna.loch.rajd ? `Trzech bossów, ${RAJD.komnaty}` : `${r.ikona} ${r.nazwa}, ${r.komnaty}`} pięter, wrogowie od poziomu ${poziom}. Masz poziom ${postac.poziom}.`, poziom > postac.poziom + 4 ? "ostrzezenie" : ""), el("p", "Każdy zbiera własne łupy. Gdy padniesz, znajomy może cię podnieść, stając obok.", "ciche")], [["Dołącz", dolaczDoLochu]]);
}
function dolaczDoLochu() {
  if (okno) zamknijOkno();
  if (!wspolna?.loch || !mogeDolaczyc()) return;
  wspolna.czekam = true;
  wyslijDo([...wspolna.lacza.values()][0], "pewny", { r: "wchodze" });
}
function wczytajPietro(d) {
  const stara = goscLochu() ? wyprawa : {};
  if (!stara.gosc && !mogeDolaczyc()) { wspolna.czekam = false; return wyslijDo([...wspolna.lacza.values()][0], "pewny", { r: "wychodze" }); }
  // Powrót po zerwaniu na to samo piętro: zostają łupy, skrzynie i miejsce, a zmieniają się tylko wrogowie.
  if (stara.gosc && stara.pietro === d.f && stara.stan === "walka") {
    for (const w of [...wrogowie]) usunWroga(w);
    for (const e of d.wr.slice(0, 140)) dodajObcego(e);
    poWczytaniu(d);
    return;
  }
  wspolna.czekam = false; przerwijPowrot("");
  if (okno && !trwaScena) { okno = null; element("zaslona").hidden = true; }
  wyprawa = { loch: d.loch, rozmiar: d.rozmiar, koszmar: ogranicz(Math.round(Number(d.koszmar)) || 0, 0, 999), ziarno: d.ziarno, komnata: d.komnata, tajny: Boolean(d.tajny), mapa: Boolean(d.mapa), stan: "walka", poczatek: stara.poczatek ?? czasGry, stat: stara.stat, silaDruzyny: SILY_DRUZYNY[d.sila] ? d.sila : 1, dary: stara.dary, doWyboru: stara.doWyboru, zOltarza: stara.zOltarza, punkt: stara.punkt, zdarzenia: stara.zdarzenia, zabrane: stara.zabrane, zagadkaGospodarza: d.zag, zdarzenieGospodarza: d.zdarz, wspolny: true, druzyna: ogranicz(Math.round(Number(d.druzyna)) || 1, 1, WSPOLNA.osob), gosc: true, pietro: d.f, poziomGospodarza: d.poziom, rajd: krainaRajdu(d) ? { kraina: d.rajd, poziom: d.poziom } : null };
  przeliczPostac();
  wejdzDoKomnaty();
  for (const e of d.wr.slice(0, 140)) dodajObcego(e);
  poWczytaniu(d);
  bylemGosciem = true;
  if (!stara.gosc) oglos(`${ROZMIARY[d.rozmiar].ikona} ${LOCHY[d.loch].nazwa}`, "Idziesz razem z drużyną.");
  // Dar, którego gość nie zdążył wybrać przed zejściem.
  if (wyprawa.doWyboru?.length) darPrzedZejsciem();
}
function poWczytaniu(d) {
  const w = wrogowie.find((x) => x.nr === d.kl);
  if (w && miejsce.zagadka) { miejsce.zagadka.klucznik = w; w.nazwa = "Klucznik: " + PRZECIWNICY[w.id].nazwa; }
  wczytajStanPietra(d.stan, true);
}
const autorCiosu = (nr, x, z) => wrogowie.find((w) => w.nr === nr) || { nazwa: "Pułapka", id: "szkielet", sila: 0, wsciekly: 1, martwy: 1, x, z, y: 0, r: 0.5 };
const KSZTALTY_CIOSOW = ["kolo", "linia", "stozek", "pierscien", "wszedzie"];
const ZDARZENIA_LOCHU = {
  nowy: (e) => { const w = dodajObcego(e); if (w) rozprysnij(w.x, 0.7, w.z, "mrok", 14); },
  smierc: (nr) => { const w = wrogowie.find((x) => x.nr === nr); if (w && !w.martwy) zabij(w); },
  faza: (nr) => { const w = wrogowie.find((x) => x.nr === nr); if (w) { w.faza = 1; oglos(w.nazwa, "zmienia sposób walki!"); zagrajDzwiek("sztuczka"); } },
  stan: (s) => wczytajStanPietra(s),
  znika: (nr) => { const w = wrogowie.find((x) => x.nr === nr); if (w) { rozprysnij(w.x, w.y + 0.6, w.z, "swiatlo", 20); usunWroga(w); } },
  fala: () => { zagrajDzwiek("sztuczka"); oglos("Nadchodzą kolejni!", "To była zasadzka."); },
  ostrz: (d) => {
    if (!d || !KSZTALTY_CIOSOW.includes(d.k) || ostrzezenia.length > 80) return;
    const n = (x, od, doIlu, inaczej) => liczbaOd(x, od, doIlu) ?? inaczej, x = n(d.x, -200, 200, 0), z = n(d.z, -200, 200, 0), w = autorCiosu(d.w, x, z);
    const o = { ksztalt: d.k, x, z, kat: n(d.kat, -100, 100, 0), r: n(d.r, 0.2, 120, 3), r1: n(d.r1, 0, 100, 0), luk: n(d.luk, 0.05, 3.2, 1), dl: n(d.dl, 0.5, 200, 10), szer: n(d.szer, 0.2, 30, 2), czas: n(d.czas, 0.3, 6, 1), styl: typeof d.styl === "string" && Object.hasOwn(KOLORY_EFEKTOW, d.styl) ? d.styl : undefined, moc: n(d.moc, 0, 1e9, 0), nr: d.nr };
    for (const k of { kolo: ["luk", "dl", "szer", "kat", "r1"], pierscien: ["luk", "dl", "szer", "kat"], stozek: ["dl", "szer", "r1"], linia: ["luk", "r", "r1"], wszedzie: ["luk", "dl", "szer", "kat", "r1"] }[d.k]) delete o[k];
    if (d.k === "wszedzie") { o.schrony = (Array.isArray(d.schrony) ? d.schrony : []).slice(0, 6).map((s) => ({ x: n(s?.[0], -200, 200, 0), z: n(s?.[1], -200, 200, 0), r: 2.6 })); if (d.zaslony) o.zaslony = miejsce.kolumny; o.styl ||= "ogien"; oglos(w.nazwa, o.zaslony ? "Schowaj się za kolumną!" : "Biegnij do jasnego kręgu!"); }
    ostrzez(w, o);
  },
  ustaje: (nr) => { for (const o of ostrzezenia.filter((x) => x.nr === nr)) { o.usun(); ostrzezenia = ostrzezenia.filter((x) => x !== o); } },
  pocisk: (nr, x, z, kat, v, ile, stan) => { if (![x, z, kat, v, ile].every(Number.isFinite) || pociski.length > 150) return; pociskWroga(autorCiosu(nr, x, z), kat, ogranicz(v, 1, 40), 1, ["uciszony", "spowolniony"].includes(stan) ? stan : null); Object.assign(pociski.at(-1), { x, z, ile: Math.max(0, ile) }); },
  pole: (nr, styl, x, z, r, czas, sila) => { if (typeof styl === "string" && Object.hasOwn(POLA, styl) && [x, z, r, czas, sila].every(Number.isFinite)) polozPole({ sila: Math.max(0, sila) }, styl, x, z, ogranicz(r, 0.5, 12), ogranicz(czas, 0.5, 90)); },
  rana: (kogo, ile, nr) => { if (kogo === wspolna.nr && Number.isFinite(ile) && ile > 0) zranBohatera(ile, wrogowie.find((w) => w.nr === nr) || null, "potwór"); },
  czysto: () => { if (miejsce.komnata) miejsce.komnata.fale = 0; if (wyprawa.stan === "walka") komnataCzysta(); },
  schodzimy: () => { oglos("Gospodarz schodzi niżej", "Za chwilę przejdziecie wszyscy."); },
  podnies: (nr) => { if (nr === wspolna.nr) wstan(); },
  porazka: () => stratyDruzyny(),
  kolo: (x, z) => { if (Math.abs(x) < 60 && Math.abs(z) < 60) koloRajdu(x, z); },
  napis: (nr) => napisRajdu(nr),
};

// ---------- Padanie i podnoszenie ----------

// Zwraca true, gdy bohater tylko leży i czeka na pomoc. Bez towarzyszy porażka jest zwykła.
function powalony() {
  if (wyprawa?.potyczka) { oglos("Leżysz!", wDruzynie().length > 1 ? "Druga osoba walczy dalej." : ""); return true; }
  if (!graWspolnie()) return false;
  if (okno && !trwaScena) { okno = null; element("zaslona").hidden = true; }
  oglos("Leżysz!", "Znajomy może cię podnieść, stając obok.");
  return true;
}
function wstan() {
  const b2 = bohater;
  if (!b2.martwy) return;
  Object.assign(b2, { martwy: 0, zycie: maksZycie() * LOCH_WSPOLNY.poPodniesieniu, nietykalny: 2.5, atak: -1, przewrot: -1 });
  slup(b2.x, b2.z, "swiatlo", 1.3); zagrajDzwiek("leczenie"); oglos("Wstajesz!", "Znajomy postawił cię na nogi.");
}
// U gospodarza: ktoś został podniesiony, on sam albo gość.
function podniesOsobe(nr) {
  if (nr === 0) return wstan();
  if (Number.isInteger(nr) && wspolna.osoby.get(nr)?.lezy) zglos("podnies", nr);
}
function poddajSie() {
  if (!bohater?.martwy || ostatecznaSmierc("porażka we wspólnym lochu")) return;
  scena.remove(bohater.model.grupa); bohater = null; wyprawa = null;
  wejdzDoKrainy(postac.kraina);
}
function stratyDruzyny() {
  if (ostatecznaSmierc("porażka drużyny")) return;
  const strata = Math.min(postac.doswiadczenie, Math.round(progPoziomu() * 0.04));
  postac.doswiadczenie -= strata;
  dziennik(`Cała drużyna padła. Tracisz ${liczba(strata)} doświadczenia i zaczynacie od ostatniego strażnika.`, "#ff9a8a");
}
// Loch bez gospodarza. Po wygranej można jeszcze zebrać łupy i samemu wyjść portalem.
function opuszczonyLoch(powod) {
  if (wyprawa.potyczka) return void (wyprawa.potyczka.stan === "koniec" || (dziennik(powod, "#ffd8a0"), zakonczPotyczke()));
  if (wyprawa.stan === "portal" && miejsce.portal?.koniec) { for (const w of [...wrogowie]) usunWroga(w); if (bohater.martwy) wstan(); return dziennik(`${powod} Zbierz łupy i wyjdź portalem.`, "#ffd8a0"); }
  dziennik(powod, "#ffd8a0");
  if (bohater.martwy) return poddajSie();
  if (okno && !trwaScena) { okno = null; element("zaslona").hidden = true; }
  wrocDoKrainy();
}

// ---------- Co klatkę ----------

function ruszWspolnyLoch(dt) {
  ustaw(element("lezysz"), "ukryte", !(wyprawa.wspolny && !wyprawa.potyczka && bohater.martwy && graWspolnie()));
  if (!wyprawa.wspolny || wyprawa.potyczka) return;
  if (wspolna?.stan === "wraca") { bohater.nietykalny = Math.max(bohater.nietykalny || 0, 0.5); for (const w of wrogowie) w.zadane = 0; return; }
  const obok = wLochuZeMna();
  if (!bohater.martwy) for (const o of obok) {
    if (!o.lezy || !(odleglosc(o, bohater) < LOCH_WSPOLNY.zasieg)) { o.podnoszony = 0; continue; }
    if ((o.podnoszony = (o.podnoszony || 0) + dt) < LOCH_WSPOLNY.podnoszenie) continue;
    o.podnoszony = -1.5; // chwila, zanim przyjdzie wiadomość, że już stoi
    if (wspolna.gospodarz) podniesOsobe(o.nr); else wyslijDo([...wspolna.lacza.values()][0], "pewny", { r: "podnies", f: wyprawa.pietro, nr: o.nr });
    slup(o.x, o.z, "swiatlo", 1.1); postac.licznik.podniesieni = (postac.licznik.podniesieni || 0) + 1; policz("podniesieni");
  }
  if (goscLochu() || !bohater.martwy) return void (wyprawa.wszyscyLeza = 0);
  if (!graWspolnie()) { if (!wyprawa.przegrana) { wyprawa.przegrana = true; const s = Math.min(postac.doswiadczenie, Math.round(progPoziomu() * 0.04)); postac.doswiadczenie -= s; wyprawaPoPorazce(); pokazPorazke("", s); } return; }
  if (obok.some((o) => !o.lezy)) return void (wyprawa.wszyscyLeza = 0);
  if ((wyprawa.wszyscyLeza += dt) < LOCH_WSPOLNY.poPorazce) return;
  zglos("porazka"); wyslijZdarzenia(); stratyDruzyny();
  wyprawa.porazki = (wyprawa.porazki || 0) + 1;
  Object.assign(wyprawa, { komnata: wyprawa.punkt || 0, tajny: false, czekaTajny: false });
  wejdzDoKomnaty();
  oglos("Jeszcze raz!", wyprawa.porazki > 3 ? "Cała drużyna wraca do ostatniego strażnika." : "Wracacie do ostatniego strażnika, a wrogowie są trochę słabsi.");
}
// Portal: prowadzi gospodarz. Gdy ktoś jest daleko, czeka chwilę, żeby drużyna zdążyła zebrać łupy.
function mozeZejsc(dt) {
  if (goscLochu()) { if (!(czasGry - (wyprawa.mowil ?? -99) < 5)) { wyprawa.mowil = czasGry; napisNad(bohater, "Czekamy na gospodarza", "#a8e4ff", 16); } return false; }
  const daleko = wLochuZeMna().filter((o) => o.lezy || odleglosc(o, bohater) > 7);
  if (!graWspolnie() || !daleko.length) return true;
  const s = wyprawa.schodzi;
  if (!s || czasGry - s.ostatnio > 0.4) { wyprawa.schodzi = { t: 0, ostatnio: czasGry }; zglos("schodzimy"); oglos("Schodzicie niżej", "Zostań w portalu, a za chwilę przejdą wszyscy."); return false; }
  s.ostatnio = czasGry;
  return (s.t += dt) > LOCH_WSPOLNY.czekaPortal;
}
// Karta w tle nie rysuje klatek, a wrogowie całej drużyny żyją u gospodarza. Wtedy grę posuwa zegar wspólnej gry.
function krokWTle(teraz) {
  if (!document.hidden || !wGrze || !graWspolnie()) return;
  let minelo = Math.min(1.2, (teraz - ostatniCzas) / 1000);
  if (minelo < 0.045) return;
  ostatniCzas = teraz;
  for (; minelo > 0.001 && graWspolnie(); minelo -= 0.05) { const dt = Math.min(0.05, minelo); krokGry(dt); ruszWspolna(dt); }
}

// ---------- Nagrody ----------

// Z dużo silniejszą drużyną nagroda odpowiada najwyżej kilku poziomom ponad własny.
const poziomNagrody = (poziom) => (wyprawa?.wspolny ? Math.min(poziom, postac.poziom + LOCH_WSPOLNY.ponadPoziom) : poziom);
function ograniczNagrode(w) {
  const p = poziomNagrody(w.poziom);
  if (p < w.poziom) { w.doswiadczenie *= doswiadczenieZa(p) / doswiadczenieZa(w.poziom); w.poziom = p; }
}
// Loch gościa liczy się do jego opowieści tylko wtedy, gdy sam mógłby do niego wejść.
const lochSieLiczy = () => !goscLochu() || krainaOtwarta(krainaLochu(wyprawa.loch)) && rozmiarOtwarty(wyprawa.loch, wyprawa.rozmiar);
