// Potyczki drużynowe: krótkie walki dwóch na dwóch z wyrównaną siłą. Każdy walczy gotowym wojownikiem swojej klasy na poziomie POTYCZKA.poziom, a prawdziwa postać czeka w odlozonaPostac.
// wyprawa.potyczka: { rodzaj: "boty" | "gracze", liga, druzyny: [[numery], [numery]], ja: moja drużyna, stan: "start" | "walka" | "przerwa" | "koniec", t, runda, wynik: [0, 0] }.
// „boty”: jedna osoba z sojusznikiem albo dwie razem przeciw parze z ligi. Boty żyją u gospodarza, a gość ma ich kopie, tak jak we wspólnym lochu.
// „gracze”: przeciwnicy to ludzie. Każdy widzi ich jako wroga z polem przeciwnik (kopia bez własnego modelu) i wysyła, jaką część życia odebrał. Obrażenia liczy u siebie ten, kto obrywa, więc unik działa mimo opóźnienia.
// Rundy rozstrzyga gospodarz. Nagrodą za walki z ludźmi jest tylko wygląd.

const POTYCZKA = { poziom: 40, ranga: 14, odPoziomu: 10, start: 3.5, przerwa: 4, limit: 100, rundy: 2, coIle: 160, zycie: 26, samotny: 1.7, maksCios: 0.35, dziennie: 3, czekajNaGraczy: 45000 };
// Ile siły ataku na sekundę zadaje średnio każda klasa. Dzięki temu wszystkie potrzebują podobnego czasu, żeby pokonać człowieka.
const TEMPO_KLASY = { wojownik: 5.2, zabojca: 7.8, mag: 6, nekromanta: 5.5, lowca: 8.6, paladyn: 3.4, mnich: 5.8, szaman: 6.2, wampir: 7, smoczy: 6.4, odmieniec: 6.6 };
// [nazwa ligi, siła, pary: [imię, klasa, płeć]]
const LIGI = [
  ["Podwórko", 0.55, [["Kuba", "wojownik", "m"], ["Hela", "lowca", "k"]]],
  ["Karczma", 0.7, [["Zyta", "mnich", "k"], ["Olaf", "szaman", "m"]]],
  ["Targowisko", 0.85, [["Bronek", "paladyn", "m"], ["Liwia", "mag", "k"]]],
  ["Koszary", 1, [["Gerda", "wojownik", "k"], ["Tymon", "zabojca", "m"]]],
  ["Gościniec", 1.15, [["Iwo", "lowca", "m"], ["Sława", "mnich", "k"]]],
  ["Zamek", 1.3, [["Dobromir", "paladyn", "m"], ["Jaga", "nekromanta", "k"]]],
  ["Akademia", 1.45, [["Ksenia", "mag", "k"], ["Wit", "szaman", "m"]]],
  ["Smocza Arena", 1.65, [["Radomir", "smoczy", "m"], ["Mila", "zabojca", "k"]]],
  ["Dwór Ciszy", 1.85, [["Czcibor", "nekromanta", "m"], ["Nadzieja", "paladyn", "k"]]],
  ["Mistrzowie", 2.1, [["Świętosława", "smoczy", "k"], ["Bezimienny", "wojownik", "m"]]],
];
const SOJUSZNICY = { wampir: ["Edda", "szaman", "k"], wojownik: ["Edda", "szaman", "k"], zabojca: ["Bolko", "paladyn", "m"], mag: ["Bolko", "paladyn", "m"], nekromanta: ["Bolko", "paladyn", "m"], lowca: ["Bolko", "paladyn", "m"], paladyn: ["Ruta", "lowca", "k"], mnich: ["Ruta", "lowca", "k"], szaman: ["Bolko", "paladyn", "m"], smoczy: ["Edda", "szaman", "k"] };
Object.assign(STROJE, {
  potyczka3: { dzial: "barwa", nazwa: "Barwy areny", kolor: "#c8642a", potyczka: "wygraj 3 ligi potyczek" }, potyczka6: { dzial: "plaszcz", nazwa: "Płaszcz gladiatora", kolor: "#a83a2a", potyczka: "wygraj 6 lig potyczek" },
  potyczka10: { dzial: "bron", nazwa: "Blask mistrzów", kolor: "#ffd86a", potyczka: "wygraj wszystkie ligi potyczek" }, potyczkaLudzie: { dzial: "plaszcz", nazwa: "Szarfa rywali", kolor: "#3a6ab8", potyczka: "wygraj 5 potyczek ze znajomymi" },
});

const potyczka = () => wyprawa?.potyczka || null;
const ligaGracza = (p = odlozonaPostac || postac) => p.potyczki?.liga || 0; // ile lig już wygranych
const przeciwko = (nr) => { const t = potyczka(); return Boolean(t?.rodzaj === "gracze" && t.druzyny[1 - t.ja].includes(nr)); };
const wDruzynie = () => { const t = potyczka(); return t.druzyny[t.ja]; };
let sojusznik = null, zbiorka = null, zegarPotyczki = 0; // zbiorka: { rodzaj, liga, druzyny, tak: Set(nr), od } u gospodarza, gdy czeka na odpowiedzi

// ---------- Wyrównany wojownik ----------

const stylPotyczki = (k) => ogranicz(Math.round(ustawienia.stylPotyczki?.[k] ?? 0), 0, 3);
function wojownikPotyczki(prawdziwa) {
  const { klasa: k, plec, imie, wyglad } = prawdziwa, droga = stylPotyczki(k), bezNapisow = [oglos, zagrajDzwiek];
  // Sprzęt i rozdanie są zawsze takie same dla danej klasy i stylu.
  oglos = zagrajDzwiek = () => {};
  try {
    zZiarnem("potyczka " + k, () => {
      postac = nowaPostac(k);
      Object.assign(postac, { plec, imie, wyglad: { ...wyglad }, poziom: POTYCZKA.poziom, mikstury: 1, miksturyEnergii: 1, punkty: (POTYCZKA.poziom - 1) * ZASADY.punktyZaPoziom, punktyUmiejetnosci: 1 + (POTYCZKA.poziom - 1) * ZASADY.punktyDrzewka });
      for (const m of Object.keys(MIEJSCA)) { const typy = Object.keys(SPRZET[k]).filter((t) => SPRZET[k][t].miejsce === m); if (typy.length) postac.ekwipunek[m] = stworzPrzedmiot(losowy(typy), POTYCZKA.ranga, "rzadki"); }
      przeliczPostac();
      for (let i = 0; i < 4; i++) { const d = (droga + i) % 4; UMIEJETNOSCI[k][d].lista.forEach((_, n) => rozwinUmiejetnosc(d, n, 9)); wybierzSpecjalizacje(d); if (i === 0) wybierzSpecjalizacje(d); }
      rozdajAutomatycznie();
    });
  } finally { [oglos, zagrajDzwiek] = bezNapisow; }
  przeliczPostac();
}

// ---------- Wejście i wyjście ----------

const mogePotyczke = () => mogeDolaczyc() && !podopieczny && postac.poziom >= POTYCZKA.odPoziomu;
function wejdzNaPotyczke(t) {
  if (okno) zamknijOkno();
  przerwijPowrot(""); zsiadz();
  if (automat) { automat = false; autoAtak = true; dziennik("🎯 W potyczce działa tylko automatyczny atak.", "#a8d8ff"); }
  zapiszGre();
  odlozonaPostac = postac; zdejmijBohatera(); wojownikPotyczki(odlozonaPostac);
  const razem = t.rodzaj === "gracze" || t.druzyny[0].length > 1, gosc = razem && !wspolna.gospodarz;
  sojusznik = null; zegarPotyczki = 0;
  wyprawa = { loch: "korona", rozmiar: 0, koszmar: 0, komnata: 0, stan: "walka", poczatek: czasGry, ziarno: 7, druzyna: 1, ilu: 1, silaDruzyny: 1, wspolny: razem, gosc, pietro: razem ? t.f : 0, poziomGospodarza: POTYCZKA.poziom, potyczka: { rodzaj: t.rodzaj, liga: t.liga, druzyny: t.druzyny, ja: razem && t.druzyny[1].includes(wspolna.nr) ? 1 : 0, stan: "start", t: 0, runda: 1, wynik: [0, 0], bot: 0 } };
  if (razem) { bylemGosciem = gosc; if (!gosc) { prowadzilem = true; zdarzeniaLochu = []; for (const l of wspolna.lacza.values()) l.wLochu = [...t.druzyny[0], ...t.druzyny[1]].includes(l.nr); } }
  przeliczPostac(); wejdzDoKomnaty(); odswiezPasek();
  zacznijRunde();
}
function miejsceStartu(nr) {
  const t = potyczka(), d = t.druzyny[0].includes(nr) ? 0 : 1, i = t.druzyny[d].indexOf(nr), ile = t.druzyny[d].length;
  return [ile > 1 ? (i ? 3 : -3) : 0, d ? -15 : 15];
}
function zacznijRunde() {
  const t = potyczka(), [x, z] = miejsceStartu(t.rodzaj === "gracze" || wyprawa.wspolny ? wspolna.nr : 0);
  Object.assign(t, { stan: "start", t: 0 });
  for (const w of [...wrogowie]) usunWroga(w);
  for (const o of ostrzezenia) o.usun(); ostrzezenia = []; for (const p of [...pola]) usunPole(p);
  Object.assign(bohater, { x, z, y: 0, kat: z > 0 ? Math.PI : 0, martwy: 0, zycie: maksZycie(), energia: maksEnergia(), tarcza: 0, atak: -1, przewrot: -1, odnowienia: {}, spowolniony: 0, uciszony: 0, drugaSzansaOd: 999, nietykalny: POTYCZKA.start });
  wzmocnieniaPostaci = []; postac.mikstury = 1; postac.miksturyEnergii = 1; przeliczPostac();
  bohater.model.grupa.rotation.y = bohater.kat; widok.x = x; widok.z = z; widok.kat = z > 0 ? 0 : Math.PI;
  if (t.rodzaj === "boty" && !goscLochu()) postawBoty();
  oglos(t.rodzaj === "gracze" ? `Runda ${t.runda}` : `Liga: ${LIGI[t.liga][0]}`, t.rodzaj === "gracze" && t.runda > 1 ? `Wynik ${t.wynik[t.ja]} : ${t.wynik[1 - t.ja]}` : "Przygotuj się!");
  zagrajDzwiek("sztuczka");
}

// ---------- Boty ----------

const botJakoPostac = ([imie, klasa, plec]) => ({ imie, klasa, plec, poziom: POTYCZKA.poziom, wyglad: {}, ekwipunek: strojBota(klasa) });
const strojBota = (k) => zZiarnem("bot " + k, () => Object.fromEntries(MIEJSCA_WYGLADU.map((m) => { const typy = Object.keys(SPRZET[k]).filter((x) => SPRZET[k][x].miejsce === m); return typy.length ? [m, { typ: losowy(typy), jakosc: "epicki" }] : null; }).filter(Boolean)));
function ubierzBota(w) {
  const t = potyczka(), b2 = LIGI[t.liga][2][t.bot++ % 2], r = botJakoPostac(b2);
  scena.remove(w.model.grupa); w.model = modelBohatera(r, 1.05); scena.add(w.model.grupa);
  Object.assign(w, { nazwa: r.imie, sztuczki: CIOSY_BOHATERA[r.klasa], zDystansu: KLASY[r.klasa].zasieg > 5, skala: 1.05, r: 0.55, doswiadczenie: 0, cechy: [], rola: null, bezLupow: true });
}
function postawBoty() {
  const t = potyczka(), [, sila] = LIGI[t.liga], sam = t.druzyny[0].length === 1 && tylkoSolo();
  t.bot = 0;
  for (const x of [-3, 3]) {
    const w = dodajWroga("rywal", x, -13, POTYCZKA.poziom, { rodzaj: "boss", sila: 1 });
    ubierzBota(w); w.kat = 0; w.domX = w.x; w.domZ = w.z;
    // Życie i siła zależą od ligi i od tego, ilu ludzi walczy.
    w.maks = w.zycie = Math.round(silaAtaku() * POTYCZKA.zycie * TEMPO_KLASY[postac.klasa] * 0.75 * (0.4 + 0.6 * sila) * (t.druzyny[0].length > 1 ? 1.15 : 1) * (sam ? 0.75 : 1));
    // Delikatne klasy dostają słabsze ciosy, wytrzymałe mocniejsze.
    w.sila *= (0.4 + 0.28 * sila) * (sam ? 0.75 : 1) * ogranicz(Math.sqrt(maksZycie() / Math.max(0.05, 1 - pancerz()) / 640), 0.65, 1.2);
  }
  if (!wyprawa.wspolny && !tylkoSolo()) postawSojusznika();
}
// Sojusznik jednej osoby: bije sam, wrogowie mogą go zranić, a przed częścią czerwonych pól ucieka.
function postawSojusznika() {
  if (sojusznik) scena.remove(sojusznik.model.grupa);
  const r = botJakoPostac(SOJUSZNICY[postac.klasa]), x = bohater.x + 4, z = bohater.z;
  sojusznik = { obiekt: true, typ: "sojusznik", nazwa: r.imie, daleko: KLASY[r.klasa].zasieg > 5, x, z, y: 0, r: 0.5, kat: Math.PI, maks: maksZycie() * 2.4, zycie: maksZycie() * 2.4, atak: -1, ktory: 0, idzie: 0, przerwa: 1, blysk: 0, pada: 0, model: modelBohatera(r) };
  scena.add(sojusznik.model.grupa);
}
function zranSojusznika(ile) {
  const s = sojusznik;
  if (!s || s.zycie <= 0) return;
  const d = ile * 0.6; s.zycie -= d; s.blysk = 0.1; if (!bezNapisu("bezRan")) napisNad(s, "−" + liczba(d), "#ffb08a", 14);
  if (s.zycie <= 0) { s.zycie = 0; s.pada = 0.01; dziennik(`${s.nazwa} pada!`, "#ff9a8a"); zagrajDzwiek("porazka"); }
}
function ruszSojusznikaPotyczki(dt) {
  const s = sojusznik;
  if (!s) return;
  let idzie = 0;
  s.blysk -= dt; s.przerwa -= dt;
  if (s.zycie > 0) {
    for (const p of pociski) if (!p.nasz && Math.hypot(p.x - s.x, p.z - s.z) < 0.7) { zranSojusznika(p.ile); p.zasieg = 0; p.x = 1e4; }
    const w = najblizszy(60, s), grozne = ostrzezenia.find((o) => o.t > 0.35 && wPolu(o, s)), zasieg = s.daleko ? 9 : 1.9;
    if (grozne && potyczka().stan === "walka") {
      s.ucieka = grozne; const a = s.dokad ??= Math.random() * 6.3; idzie = 1;
      idzDo(s, { x: s.x + Math.sin(a) * 4, z: s.z + Math.cos(a) * 4 }, 4.4 * dt);
    } else if (w && potyczka().stan === "walka") {
      s.dokad = undefined;
      if (odleglosc(s, w) > zasieg + w.r) { idzie = 1; idzDo(s, w, 5.6 * dt); }
      else if (s.przerwa <= 0) { s.kat = katDo(s, w); s.atak = 0; s.ktory++; s.przerwa = 1.2; if (s.daleko) promien(s.x, s.z, w.x, w.z, s.y + 1.1, "#a8e4ff", 0.06); zran(w, w.maks * 0.017 * (0.85 + Math.random() * 0.3), "#a8e4ff"); }
    }
    wypchnij(s, s.r);
  } else s.pada += dt;
  s.y = miejsce.wysokosc(s.x, s.z);
  if (s.atak >= 0 && (s.atak += dt / 0.45) >= 1) s.atak = -1;
  s.idzie += (idzie - s.idzie) * Math.min(1, dt * 10);
  s.model.grupa.position.set(s.x, s.y, s.z); s.model.grupa.rotation.y += roznicaKatow(s.kat, s.model.grupa.rotation.y) * Math.min(1, dt * 12);
  blysnij(s.model, s.blysk > 0);
  ruszModel(s.model, { t: czasGry, idzie: s.idzie, atak: s.atak, rodzaj: s.daleko ? "strzal" : "ciecie", ktory: s.ktory, trafiony: s.blysk > 0, walka: true, zamach: 0, pada: Math.min(1, s.pada / 0.8), przewrot: -1 });
}

// ---------- Ludzie po drugiej stronie ----------

const zyciePrzeciwnika = () => { const t = potyczka(); return silaAtaku() * POTYCZKA.zycie * TEMPO_KLASY[postac.klasa] * (t.druzyny[t.ja].length > t.druzyny[1 - t.ja].length ? POTYCZKA.samotny : t.druzyny[t.ja].length < t.druzyny[1 - t.ja].length ? 1 / Math.sqrt(POTYCZKA.samotny) : 1); };
function pilnujPrzeciwnikow() {
  const t = potyczka();
  if (t.rodzaj !== "gracze") return;
  for (const nr of t.druzyny[1 - t.ja]) {
    const o = wspolna.osoby.get(nr), w = wrogowie.find((x) => x.przeciwnik === nr), jest = t.stan === "walka" && o && widzeOsobe(o) && !(o.lezy && t.t > 1.5);
    if (w && !jest) { if (o?.lezy) { rozprysnij(w.x, 1, w.z, "krew", 20); if (t.stan === "walka") dziennik(`${o.imie} pada!`, "#ffd86a"); } usunWroga(w); }
    if (!w && jest) {
      const maks = zyciePrzeciwnika();
      wrogowie.push({ przeciwnik: nr, id: "rywal", obcy: true, nazwa: o.imie, rodzaj: "elita", poziom: POTYCZKA.poziom, x: o.x, z: o.z, y: o.y || 0, kat: o.kat || 0, r: 0.5, skala: 1, maks, zycie: maks, sila: 1, wsciekly: 1, doswiadczenie: 0, cechy: [], rola: null, stan: "goni", martwy: 0, znane: {}, zadane: 0, bezLupow: true, pchX: 0, pchZ: 0, blysk: 0, ogluszony: 0, kruchosc: 0, trucizna: 0, odporny: 0, zamach: 0, atak: -1, ktory: 0, idzie: 0, fale: 0, faza: 1, cel: null, model: { grupa: new THREE.Group(), czesci: {} } });
    }
  }
}
function ruszPrzeciwnika(w, dt) {
  const o = wspolna?.osoby.get(w.przeciwnik);
  if (!o) return;
  Object.assign(w, { x: o.x, z: o.z, y: o.y, kat: o.kat, ukryty: 0 });
  for (const k of ["blysk", "odporny", "ogluszony", "kruchosc"]) w[k] = Math.max(0, (w[k] || 0) - dt);
  if (w.trucizna > 0) { w.trucizna -= dt; w.jadOd = (w.jadOd || 0) + dt; if (w.jadOd > 0.75) { w.jadOd = 0; zran(w, w.truciznaIle * 0.75, "#b8f07a"); } }
  // Prawdziwe życie przychodzi od przeciwnika, a własne, jeszcze niepotwierdzone ciosy odejmujemy od razu.
  w.wDrodze = Math.max(0, (w.wDrodze || 0) - w.maks * 0.4 * dt);
  w.zycie = Math.max(1, w.maks * ogranicz(o.zdrowie, 0, 100) / 100 - (w.zadane || 0) - w.wDrodze);
  blysnij(o.model, w.blysk > 0);
}
function nadajPotyczke(teraz) {
  const t = potyczka();
  if (t?.rodzaj !== "gracze" || t.stan !== "walka" || teraz - zegarPotyczki < POTYCZKA.coIle) return;
  zegarPotyczki = teraz;
  for (const w of wrogowie) if (w.przeciwnik !== undefined) {
    const sp = w.ogluszony > 0 && !(w.znane.ogluszony > 0.05) ? 1 : 0;
    w.znane.ogluszony = w.ogluszony;
    if (!w.zadane && !sp) continue;
    napiszDo(w.przeciwnik, { co: "cios", f: wyprawa.pietro, rn: t.runda, u: Math.min(1000, Math.max(1, Math.round(w.zadane / w.maks * 1000))), sp });
    w.wDrodze = (w.wDrodze || 0) + w.zadane; w.zadane = 0; w.pchX = w.pchZ = 0;
  }
}
// Cios od człowieka: liczy się tylko w trakcie rundy i tylko od kogoś z drugiej drużyny.
function przyjmijCiosGracza(nr, d) {
  const t = potyczka();
  if (!t || !przeciwko(nr) || t.stan !== "walka" || d.f !== wyprawa.pietro || d.rn !== t.runda || !Number.isFinite(d.u) || bohater.martwy) return;
  const w = wrogowie.find((x) => x.przeciwnik === nr) || null, unik = bohater.nietykalny > 0;
  zranBohatera(ogranicz(d.u / 1000, 0, POTYCZKA.maksCios) * maksZycie() / Math.max(0.05, 1 - pancerz()), w, wspolna.osoby.get(nr)?.imie || "przeciwnik");
  if (d.sp && !unik && !bohater.martwy) bohater.spowolniony = Math.max(bohater.spowolniony || 0, 1.5);
}

// ---------- Rundy ----------

const zywiPotyczki = (d) => potyczka().druzyny[d].filter((nr) => (nr === (wspolna?.nr ?? 0) ? !bohater.martwy : (() => { const o = wspolna?.osoby.get(nr), l = [...(wspolna?.lacza.values() || [])].find((x) => x.nr === nr); return o && l?.wLochu && !(o.lezy && potyczka().t > 1.5); })()));
const zdrowieDruzyny = (d) => zywiPotyczki(d).reduce((s, nr) => s + (nr === wspolna.nr ? bohater.zycie / maksZycie() * 100 : wspolna.osoby.get(nr).zdrowie), 0);
const nadajGosciom = (d) => { if (wspolna?.gospodarz) for (const l of wspolna.lacza.values()) if (l.wLochu) wyslijDo(l, "pewny", { r: "pot", f: wyprawa.pietro, ...d }); };
function ruszPotyczke(dt) {
  const t = potyczka(), prowadzacy = !goscLochu();
  t.t += dt;
  pilnujPrzeciwnikow(); ruszSojusznikaPotyczki(dt);
  if (bohater.martwy) bohater.martwy = Math.min(0.9, bohater.martwy);
  if (t.stan === "start") {
    for (const w of wrogowie) { w.stan = "stoi"; w.przerwa = 0.4; w.nastepnaSztuczka = 2.5; w.x = w.domX ?? w.x; w.z = w.domZ ?? w.z; }
    const zostalo = Math.ceil(POTYCZKA.start - t.t);
    if (zostalo !== t.odliczone && zostalo > 0 && zostalo < 4) { t.odliczone = zostalo; oglos(String(zostalo)); zagrajDzwiek("moneta"); }
    if (t.t >= POTYCZKA.start) { t.stan = "walka"; t.t = 0; oglos("Walka!"); zagrajDzwiek("mocny"); }
    return;
  }
  if (t.stan === "walka") {
    if (!wyprawa.wspolny) for (const w of wrogowie) if (!w.martwy) { w.stan = "goni"; if (!((w.wybierze = (w.wybierze || 0) - dt) > 0)) { w.wybierze = 4; w.cel = sojusznik?.zycie > 0 && Math.random() < 0.5 ? sojusznik : bohater; } }
    if (wyprawa.wspolny && prowadzacy && t.rodzaj === "boty") for (const w of wrogowie) if (!w.martwy && w.stan !== "goni") { w.stan = "goni"; w.cel = najblizszyGracz(w); }
    if (!prowadzacy) return;
    const kto = werdykt();
    if (kto !== null) koniecRundy(kto);
    return;
  }
  if (t.stan === "przerwa" && prowadzacy && t.t >= POTYCZKA.przerwa) { t.runda++; nadajGosciom({ t: "runda", nr: t.runda }); zacznijRunde(); }
}
// Numer zwycięskiej drużyny albo null, gdy walka trwa.
function werdykt() {
  const t = potyczka();
  if (!zywiPotyczki(0).length) return 1;
  if (t.rodzaj === "boty") return wrogowie.some((w) => !w.martwy) ? (t.t > POTYCZKA.limit * 2 ? 1 : null) : 0;
  if (!zywiPotyczki(1).length) return 0;
  return t.t > POTYCZKA.limit ? (zdrowieDruzyny(0) >= zdrowieDruzyny(1) ? 0 : 1) : null;
}
function koniecRundy(kto) {
  const t = potyczka(), nieobecni = t.rodzaj === "gracze" && [0, 1].some((d) => !t.druzyny[d].some((nr) => nr === wspolna.nr || [...wspolna.lacza.values()].some((l) => l.nr === nr && l.wLochu)));
  t.wynik[kto]++;
  const koniec = t.rodzaj === "boty" || nieobecni || t.wynik[kto] >= POTYCZKA.rundy;
  nadajGosciom({ t: koniec ? "koniec" : "koniecRundy", kto, wynik: t.wynik });
  pokazKoniecRundy(kto, koniec);
}
function pokazKoniecRundy(kto, koniec) {
  const t = potyczka(), moja = kto === t.ja;
  Object.assign(t, { stan: koniec ? "koniec" : "przerwa", t: 0, wygrana: moja });
  bohater.nietykalny = 99; pilnujPrzeciwnikow();
  if (!koniec) { oglos(moja ? "Runda dla was!" : "Runda dla rywali", `Wynik ${t.wynik[t.ja]} : ${t.wynik[1 - t.ja]}`); return zagrajDzwiek(moja ? "awans" : "porazka"); }
  oglos(moja ? "🏆 Zwycięstwo!" : "Przegrana", t.rodzaj === "gracze" ? `Wynik ${t.wynik[t.ja]} : ${t.wynik[1 - t.ja]}` : ""); zagrajDzwiek(moja ? "zwyciestwo" : "porazka");
  const w = wyprawa;
  setTimeout(() => { if (wyprawa === w) zakonczPotyczke(); }, 2600);
}
// Oddaje prawdziwą postać. Wywoływane po walce, po ucieczce i gdy zniknie gospodarz.
function zakonczPotyczke() {
  const t = potyczka(), skonczona = t.stan === "koniec", wygrana = skonczona && t.wygrana, wspolnie = wyprawa.wspolny;
  if (sojusznik) scena.remove(sojusznik.model.grupa);
  sojusznik = null;
  if (okno) { okno = null; element("zaslona").hidden = true; }
  zdejmijBohatera();
  postac = odlozonaPostac; odlozonaPostac = null; wyprawa = null;
  przeliczPostac();
  wejdzDoKrainy(postac.kraina);
  const nagroda = wygrana ? nagrodaPotyczki(t) : "";
  odswiezPasek(); sprawdzOsiagniecia(); zapiszGre();
  if (!skonczona) return dziennik("Potyczka przerwana.", "#ffd8a0");
  const dalej = t.rodzaj === "boty" && !wspolnie ? [[wygrana && t.liga + 1 < LIGI.length ? `Następna liga: ${LIGI[t.liga + 1][0]}` : "Jeszcze raz", () => wejdzNaPotyczke({ rodzaj: "boty", liga: wygrana ? Math.min(LIGI.length - 1, t.liga + 1) : t.liga, druzyny: [[0], []] })]] : [];
  pokazRozmowe(wygrana ? "🏆 Wygrana potyczka" : "Przegrana potyczka", [t.rodzaj === "gracze" ? `Wynik: ${t.wynik[t.ja]} : ${t.wynik[1 - t.ja]}.` : `Liga: ${LIGI[t.liga][0]}.`, nagroda ? el("p", nagroda, "nagroda") : el("p", wygrana ? "Dzisiejsze nagrody są już odebrane." : "Nic nie tracisz. Spróbuj innego stylu walki albo częściej używaj przewrotu.", "ciche")], [...dalej, ["Okno potyczek", rozmowaPotyczki]]);
}
function nagrodaPotyczki(t) {
  const p = (postac.potyczki ||= { liga: 0, wygrane: 0, ludzie: 0, dzien: "", dzis: 0 });
  if (t.rodzaj === "gracze") { p.ludzie++; if (p.ludzie >= 5) dajStroj("potyczkaLudzie"); return `Wygrane ze znajomymi: ${p.ludzie}.`; }
  p.wygrane++;
  const nowa = t.liga >= p.liga;
  if (nowa) { p.liga = t.liga + 1; for (const n of [3, 6, 10]) if (p.liga >= n) dajStroj("potyczka" + n); }
  if (p.dzien !== dzisiaj()) Object.assign(p, { dzien: dzisiaj(), dzis: 0 });
  if (!nowa && p.dzis >= POTYCZKA.dziennie) return "";
  p.dzis++;
  const zloto = Math.round((nowa ? 2 : 1) * (60 + postac.poziom * 15) * (1 + t.liga * 0.1));
  postac.zloto += zloto; dajDoswiadczenie(progPoziomu() * (nowa ? 0.08 : 0.03)); dodajMaterial("esencja", nowa ? 3 : 1);
  return `${nowa ? "Nowa liga! " : ""}Nagroda: ${liczba(zloto)} zł, doświadczenie i esencja ×${nowa ? 3 : 1}.`;
}

// ---------- Zbiórka znajomych ----------

// Gospodarz pyta wszystkich, a walka rusza, gdy każdy się zgodzi.
function zwolajPotyczke(rodzaj, liga, partner) {
  if (!mogePotyczke()) return dziennik("Potyczkę zaczniesz poza lochem i poza walką.", "#ffd8a0");
  const nr = [...wspolna.osoby.keys()].sort((x, y) => x - y), druzyny = rodzaj === "boty" ? [[0, partner], []] : nr.length === 1 ? [[0], nr] : [[0, partner], nr.filter((x) => x !== partner)];
  const z = zbiorka = { rodzaj, liga, druzyny, tak: new Set(), kto: druzyny.flat().filter((x) => x), od: Date.now() };
  for (const l of wspolna.lacza.values()) if (z.kto.includes(l.nr)) wyslijDo(l, "pewny", { r: "pot", t: "zapros", rodzaj, liga, druzyny });
  setTimeout(() => { if (zbiorka === z) odwolajZbiorke("Nie wszyscy odpowiedzieli."); }, POTYCZKA.czekajNaGraczy);
  odswiezWspolna();
}
function odwolajZbiorke(powod) {
  const z = zbiorka; zbiorka = null;
  if (!z || !wspolna) return;
  for (const l of wspolna.lacza.values()) if (z.kto.includes(l.nr)) wyslijDo(l, "pewny", { r: "pot", t: "odwolane" });
  dziennik(`⚔️ Potyczka odwołana. ${powod}`, "#ffd8a0"); odswiezWspolna();
}
const dobreDruzyny = (d) => Array.isArray(d) && d.length === 2 && d.every((x) => Array.isArray(x) && x.length <= 2 && x.every((n) => Number.isInteger(n) && n >= 0 && n < WSPOLNA.osob)) && new Set(d.flat()).size === d.flat().length && d[0].includes(0);
const dobraPotyczka = (d) => (d.rodzaj === "boty" && d.druzyny?.[1]?.length === 0 || d.rodzaj === "gracze" && d.druzyny?.[1]?.length > 0) && Number.isInteger(d.liga) && d.liga >= 0 && d.liga < LIGI.length && dobreDruzyny(d.druzyny);
const opisDruzyn = (d) => { const imie = (nr) => (nr === wspolna.nr ? (odlozonaPostac || postac).imie : wspolna.osoby.get(nr)?.imie || "?"); return d.rodzaj === "boty" ? `${d.druzyny[0].map(imie).join(" i ")} przeciw parze z ligi „${LIGI[d.liga][0]}”` : d.druzyny.map((x) => x.map(imie).join(" i ")).join(" przeciw "); };
// U gospodarza: odpowiedź gościa.
function potyczkaOdGoscia(l, d) {
  if (!zbiorka || !zbiorka.kto.includes(l.nr)) return;
  if (d.t === "nie") return odwolajZbiorke(`${wspolna.osoby.get(l.nr)?.imie || "Ktoś"}: ${d.zajety ? "zajęte ręce, spróbujcie za chwilę." : "nie teraz."}`);
  if (d.t !== "tak") return;
  zbiorka.tak.add(l.nr);
  if (zbiorka.tak.size < zbiorka.kto.length) return odswiezWspolna();
  if (!mogePotyczke()) return odwolajZbiorke("Gospodarz jest zajęty.");
  const { rodzaj, liga, druzyny } = zbiorka, dane = { rodzaj, liga, druzyny, f: ++nrPietra };
  zbiorka = null;
  for (const x of wspolna.lacza.values()) if (druzyny.flat().includes(x.nr)) wyslijDo(x, "pewny", { r: "pot", t: "start", ...dane });
  wejdzNaPotyczke(dane);
}
// U gościa: wszystko, co mówi gospodarz.
let zgodaNaPotyczke = false;
function potyczkaOdGospodarza(l, d) {
  const odpowiedz = (x) => wyslijDo(l, "pewny", { r: "pot", ...x });
  if (d.t === "zapros" && dobraPotyczka(d) && d.druzyny.flat().includes(wspolna.nr)) {
    if (tylkoSolo() || !mogePotyczke() || okno && okno !== "ranking") return odpowiedz({ t: "nie", zajety: 1 });
    zagrajDzwiek("awans");
    pokazRozmowe("⚔️ Potyczka", [`${wspolna.osoby.get(0)?.imie || "Gospodarz"} zaprasza na potyczkę.`, el("p", opisDruzyn(d), "nagroda"), el("p", `Wszyscy walczą wyrównanym wojownikiem swojej klasy na ${POTYCZKA.poziom}. poziomie. Niczego nie można stracić.`), ...wyborStylu(() => {})], [["Walczę!", () => { zgodaNaPotyczke = true; zamknijOkno(); odpowiedz({ t: "tak" }); oglos("⚔️ Czekamy na resztę"); }], ["Nie teraz", () => { zamknijOkno(); odpowiedz({ t: "nie" }); }]]);
  } else if (d.t === "odwolane") { zgodaNaPotyczke = false; dziennik("⚔️ Potyczka odwołana.", "#ffd8a0"); }
  else if (d.t === "start" && zgodaNaPotyczke && dobraPotyczka(d) && Number.isInteger(d.f) && d.druzyny.flat().includes(wspolna.nr)) {
    zgodaNaPotyczke = false;
    if (!mogePotyczke()) return odpowiedz({ t: "nie" }), wyslijDo(l, "pewny", { r: "wychodze" });
    wejdzNaPotyczke({ rodzaj: d.rodzaj, liga: d.liga, druzyny: d.druzyny, f: d.f });
  } else if (!potyczka() || !goscLochu() || d.f !== wyprawa.pietro) return;
  else if (d.t === "runda" && Number.isInteger(d.nr)) { potyczka().runda = d.nr; zacznijRunde(); }
  else if ((d.t === "koniecRundy" || d.t === "koniec") && (d.kto === 0 || d.kto === 1) && Array.isArray(d.wynik) && d.wynik.length === 2 && d.wynik.every((x) => Number.isInteger(x) && x >= 0 && x < 9) && potyczka().stan !== "koniec") { potyczka().wynik = d.wynik; pokazKoniecRundy(d.kto, d.t === "koniec"); }
}

// ---------- Okna ----------

function wyborStylu(poZmianie) {
  const k = (odlozonaPostac || postac).klasa, rzad = el("div", "", "wybor");
  UMIEJETNOSCI[k].slice(0, 4).forEach((d, i) => { const b2 = guzik(d.galaz, () => { ustawienia.stylPotyczki = { ...ustawienia.stylPotyczki, [k]: i }; zapiszKonto(); for (const [n, x] of [...rzad.children].entries()) x.setAttribute("aria-pressed", n === i); poZmianie(); }); b2.setAttribute("aria-pressed", i === stylPotyczki(k)); b2.title = d.opis || ""; rzad.append(b2); });
  return [el("h3", "Twój styl walki"), rzad];
}
function panelPotyczek() {
  const w = wspolna, wolno = mogePotyczke(), osoby = [...w.osoby.values()].sort((x, y) => x.nr - y.nr), liga = Math.min(LIGI.length - 1, ligaGracza());
  const wstep = [el("h3", "⚔️ Potyczki"), el("p", "Krótkie walki na arenie z wyrównaną siłą, do dwóch wygranych rund.", "ciche")];
  if (!w.gospodarz) return [...wstep, el("p", "Potyczkę zaczyna gospodarz. Dostaniesz zaproszenie.", "ciche")];
  if (zbiorka) return [...wstep, el("p", `Czekam na odpowiedzi: ${zbiorka.tak.size} z ${zbiorka.kto.length}.`), el("div", "", "rzad", [guzik("Odwołaj", () => odwolajZbiorke(""))])];
  if (!osoby.length) return [...wstep, el("p", "Zaczniesz, gdy dołączy choć jedna osoba.", "ciche")];
  const gracze = osoby.length === 1 ? [guzik(`Przeciw sobie: ${osoby[0].imie}`, () => zwolajPotyczke("gracze", 0), !wolno)] : osoby.map((o) => guzik(osoby.length === 2 ? `${o.imie} ze mną, dwoje na jedno` : `W parze ze mną: ${o.imie}`, () => zwolajPotyczke("gracze", 0, o.nr), !wolno));
  return [...wstep, el("div", "", "wybor", [...gracze, ...osoby.map((o) => guzik(`Razem z: ${o.imie}, liga „${LIGI[liga][0]}”`, () => zwolajPotyczke("boty", liga, o.nr), !wolno))]), osoby.length === 2 ? el("p", "Kto walczy w pojedynkę, jest wyraźnie silniejszy.", "ciche") : null, wolno ? null : el("p", `Potyczkę zaczniesz od ${POTYCZKA.odPoziomu}. poziomu, poza lochem i poza walką.`, "ciche")];
}
function rozmowaPotyczki() {
  const p = postac.potyczki || { liga: 0, wygrane: 0, ludzie: 0 }, za = postac.poziom < POTYCZKA.odPoziomu;
  const kafle = LIGI.map(([nazwa, , para], i) => el("div", "", "kafel" + (i < p.liga ? " mam" : ""), [el("strong", `${i < p.liga ? "✔ " : i > p.liga ? "🔒 " : "⚔️ "}${i + 1}. ${nazwa}`), el("small", para.map(([imie, k]) => `${KLASY[k].ikona} ${imie}`).join(" i ")), guzik("Walcz", () => wejdzNaPotyczke({ rodzaj: "boty", liga: i, druzyny: [[0], []] }), i > p.liga || !mogePotyczke(), i === p.liga ? "glowny" : "")]));
  pokazRozmowe("⚔️ Potyczki", za ? [el("p", `🔒 Potyczki otwierają się od ${POTYCZKA.odPoziomu}. poziomu.`, "ostrzezenie")] : ["„Na tej arenie nie liczy się miecz po dziadku. Liczy się, kto umie walczyć.”",
    el("p", tylkoSolo() ? `Walczysz samotnie przeciw parze, bo nikt nie chce stanąć obok. Przeciwnicy są za to trochę słabsi. Wszyscy mają wyrównany sprzęt i ${POTYCZKA.poziom}. poziom.` : `Dwoje na dwoje: obok ciebie staje sojusznik. Wszyscy mają wyrównany sprzęt i ${POTYCZKA.poziom}. poziom, a twoja postać bezpiecznie czeka.`),
    ...wyborStylu(() => {}), el("h3", "Ligi"), el("div", "", "kafle", kafle), el("p", `Nagroda jest za każdą nową ligę i za ${POTYCZKA.dziennie} wygrane dziennie.${tylkoSolo() ? "" : ` Ze znajomymi zagrasz w oknie „Gracze”, w dziale „Wspólna gra”. Wygrane z nimi: ${p.ludzie || 0}.`}`, "ciche")], [["Wróć do karczmy", rozmowaKarczma]]);
}
OSIAGNIECIA.potyczki = { ikona: "🏟️", nazwa: "Ręka w rękę", opis: "Wygraj wszystkie ligi potyczek", warunek: (p) => (p.potyczki?.liga || 0) >= LIGI.length };
// Napis pod minimapą i pasek sojusznika.
const nazwaPotyczki = () => { const t = potyczka(); return t.rodzaj === "gracze" ? `⚔️ Potyczka ${t.wynik[t.ja]} : ${t.wynik[1 - t.ja]}, runda ${t.runda}` : `⚔️ Potyczka, liga: ${LIGI[t.liga][0]}`; };
function podpiszSojusznika(p) {
  if (!sojusznik || sojusznik.zycie <= 0) return;
  const e = naEkran(sojusznik.x, sojusznik.y + 2.3, sojusznik.z);
  if (e) { podpis(p, sojusznik.nazwa, e[0], e[1] - 5, "#a8ffb8", 13); pasek(p, e[0], e[1], 54, 5, sojusznik.zycie / sojusznik.maks, "#5fe08a"); }
}
