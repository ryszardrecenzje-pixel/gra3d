// Wyprawy do lochów: 5, 10 albo 20 komnat, strażnicy, boss i ukryty boss na końcu ekstremalnej drogi.

const ROZMIARY = [
  { nazwa: "Łatwy", ikona: "🟢", komnaty: 5, sila: [0.9, 1], poziom: 0, ranga: 0, nagrody: 1, lupy: ["rzadki"], opis: "5 komnat" },
  { nazwa: "Trudny", ikona: "🟠", komnaty: 10, sila: [1.05, 1.35], poziom: 3, ranga: 1, nagrody: 1.4, lupy: ["rzadki", "epicki"], opis: "10 komnat, strażnik w połowie, epicki łup" },
  { nazwa: "Ekstremalny", ikona: "🔴", komnaty: 20, sila: [1.2, 1.8], poziom: 7, ranga: 2, nagrody: 2, lupy: ["epicki", "epicki", "legendarny"], opis: "20 komnat, 3 strażników, ukryty boss i legendarny łup" },
];
const ukonczoneRozmiary = (id) => postac.rozmiary[id] || 0; // ile wariantów po kolei już za nami
const rozmiarOtwarty = (id, r) => r <= ukonczoneRozmiary(id);

function ruszNaWyprawe(id, r) {
  const koszmar = Math.min(postac.wybranyKoszmar, maksKoszmar());
  const mapa = Boolean(postac.mapyLochow[id]);
  delete postac.mapyLochow[id];
  zacznijWyprawe({ loch: id, rozmiar: r, koszmar, mapa });
  oglos(`${ROZMIARY[r].ikona} ${LOCHY[id].nazwa}`, koszmar ? `😈 Koszmar ${koszmar}` : LOCHY[id].opis);
}
// opis: { loch, rozmiar } oraz koszmar, tytan, otchlan albo wyzwanie (osobne pliki).
function zacznijWyprawe(opis) {
  wyprawa = { wspolny: moznaWspolnie(opis), silaDruzyny: ustawienia.silaDruzyny ?? 1, druzyna: moznaWspolnie(opis) ? 1 + wspolna.osoby.size : 1, komnata: 0, koszmar: 0, stan: "walka", poczatek: czasGry, ziarno: opis.wyzwanie ? Number(opis.wyzwanie.plan.dzien.replace(/\D/g, "")) % 9973 : losuj(1, 9999), ...opis };
  przeliczPostac();
  wejdzDoKomnaty();
}
const ileKomnat = () => (wyprawa.pojedynek || wyprawa.wieza || wyprawa.weekend || wyprawa.potyczka ? 1 : wyprawa.jaskinia || wyprawa.krater ? 2 : wyprawa.otchlan ? Infinity : wyprawa.tytan ? 1 : wyprawa.rajd ? RAJD.komnaty : wyprawa.wyzwanie ? WYZWANIE.komnaty : ROZMIARY[wyprawa.rozmiar].komnaty);
function poziomWyprawy() {
  const { loch, rozmiar, komnata, koszmar, tytan, otchlan, wyzwanie } = wyprawa;
  if (wyprawa.gosc) return wyprawa.poziomGospodarza;
  if (otchlan) return OTCHLAN.start + komnata * OTCHLAN.coPietro;
  if (wyprawa.potyczka) return POTYCZKA.poziom;
  if (wyzwanie) return WYZWANIE.poziomWrogow + komnata;
  if (wyprawa.krater) return 1;
  if (odmienioneZasady()) return odmienioneZasady().poziom;
  if (wyprawa.rajd) return wyprawa.rajd.poziom + Math.floor(komnata / 3);
  if (wyprawa.pojedynek || wyprawa.weekend) return postac.poziom;
  if (tytan) return poziomKoszmaru(koszmar);
  return (koszmar ? poziomKoszmaru(koszmar) : poziomLochu(loch)) + ROZMIARY[rozmiar].poziom;
}
function trescKomnaty() {
  if (wyprawa.otchlan) return trescOtchlani();
  if (wyprawa.pojedynek) return { boss: "rywal" };
  if (wyprawa.potyczka) return { ids: [] };
  if (wyprawa.wieza) return trescWiezy();
  if (wyprawa.weekend) return { boss: bossWeekendu() };
  if (wyprawa.jaskinia) return trescJaskini();
  if (wyprawa.krater) return trescPoczatku();
  if (wyprawa.tytan) return { boss: wyprawa.tytan };
  if (wyprawa.rajd) return trescRajdu();
  if (wyprawa.wyzwanie) return wyprawa.wyzwanie.plan.komnaty[wyprawa.komnata];
  const { loch, rozmiar, komnata } = wyprawa, { komnaty } = ROZMIARY[rozmiar], m = skladPietra(), slaby = m[0], sredni = m[1], silny = m[2] || m[1];
  if (wyprawa.tajny) return { boss: LOCHY[loch].tajny.boss };
  if (komnata === komnaty - 1) return { boss: bossLochu(loch) };
  if (komnata % 5 === 4) return { elita: silny, ids: [sredni, sredni] };
  if (komnata % 5 === 2) return { skrzynia: true, ids: [sredni, slaby, slaby] };
  return { ids: [[slaby, slaby, slaby, slaby, sredni], [sredni, sredni, slaby, slaby], [], [silny, sredni, sredni, slaby]][komnata % 5] };
}
function wejdzDoKomnaty() {
  budujePietro = true;
  if (wyprawa.rajd) wyprawa.loch = lochyRajdu(wyprawa.rajd.kraina)[aktRajdu()];
  if (wyprawa.otchlan) { if (wyprawa.otchlan.doWyboru) nalozUtrudnienie(losowy(wyprawa.otchlan.doWyboru)); wyprawa.loch = lochPietra(pietro()); }
  const { loch, rozmiar, komnata, koszmar, tytan, otchlan, wyzwanie } = wyprawa, r = ROZMIARY[rozmiar], t = trescKomnaty(), poziom = poziomWyprawy();
  const sila = wyprawa.pojedynek ? silaRywala(wyprawa.pojedynek) : wyprawa.wieza ? silaWiezy() : wyprawa.weekend ? WEEKEND.sila : otchlan || wyzwanie ? 1 : tytan ? LOWY.sila : (r.sila[0] + (r.sila[1] - r.sila[0]) * komnata / (r.komnaty - 1)) * (koszmar ? KOSZMAR.sila : 1) * (wyprawa.tydzien ? TYDZIEN.sila : 1) * (wyprawa.rajd ? RAJD.sila : 1);
  posprzatajWalke();
  // Drużyna spotyka więcej wrogów: przy przejściu, a u bossa stoi też jego straż.
  if (dodatkowi()) t.ids = [...(t.ids || []), ...Array.from({ length: dodatkowi() * (t.boss ? 1 : 2) }, (_, i) => mieszkancy(loch)[t.boss || i % 2 ? 1 : 0])];
  const rodzaj = rodzajKomnaty(t), labirynt = wLabiryncie(t, rodzaj), uklad = labirynt ? planPietra() : wybierzUklad(t), u = zbudujKomnate(loch, wyprawa.tajny ? 99 : wyprawa.ziarno + komnata, uklad), pierwsza = u.grupy[0], glowna = u.grupy.at(-1);
  if (rodzaj === "kapliczka") t.ids = [];
  if (rodzaj === "skarbiec") { t.skrzynia = true; t.ids = []; t.elitaSkarbu = mieszkancy(loch).at(-1); }
  ustawDrobinki([MOTYWY[loch].pochodnie, 0.2, -0.5]);
  postawBohatera(...u.we, katDo({ x: u.we[0], z: u.we[1] }, { x: (u.patrz || pierwsza)[0], z: (u.patrz || pierwsza)[1] }));
  Object.assign(widok, { x: bohater.x, z: bohater.z });
  if (klasa() === KLASY.nekromanta && premia("slugaZycie") >= 0.3) przywolajSluge();
  // Grupa dzieli się: pierwsza połowa czeka bliżej wejścia, reszta głębiej.
  const dodaj = (id, i, n, opcje) => {
    const blizej = u.grupy.length > 1 && !t.elita && i < n / 2, [gx, gz] = blizej ? pierwsza : glowna, a = i * 6.28 / n, d = n > 1 ? 3 : 0, w = dodajWroga(id, gx + Math.cos(a) * d, gz + Math.sin(a) * d, poziom, { sila, ...opcje });
    wypchnij(w, 0.8); w.domX = w.x; w.domZ = w.z; w.gromada = blizej ? "a" : "b";
    return w;
  };
  (t.ids || []).forEach((id, i, l) => dodaj(id, i, l.length, {}));
  if (t.elita) { const w = dodaj(t.elita, 0, 1, { rodzaj: "elita", sila: wyprawa.krater ? POCZATEK.sila : wyprawa.jaskinia ? 1.15 : sila }); w.nazwa = "Strażnik: " + PRZECIWNICY[t.elita].nazwa; w.straznik = true; if (wyprawa.krater) ustawStraznikaPoczatku(w); }
  if (t.boss) { const w = dodaj(t.boss, 0, 1, { rodzaj: "boss", sila: sila * (wyprawa.tajny ? 1.15 : 1) }); if (wyprawa.pojedynek) ubierzRywala(w); else if (!tytan && !wyprawa.weekend) oglos(w.nazwa, wyprawa.tajny ? LOCHY[loch].tajny.plotka : otchlan ? `Strażnik ${komnata + 1}. piętra` : "Boss lochu"); }
  if (t.elitaSkarbu) dodaj(t.elitaSkarbu, 0, 1, { rodzaj: "elita" });
  if (t.skrzynia) postawSkrzynie(...u.skrzynia);
  if (!wyprawa.tajny && !tytan && !wyzwanie && !wyprawa.krater && komnata % 5 === 1) postawWydarzenie(...u.wydarzenie, poziomNagrody(poziom), loch);
  if (t.boss && !tytan && !otchlan && !wyzwanie && !wyprawa.tajny && !wyprawa.pojedynek && !odmienioneZasady() && !wyprawa.rajd && !wyprawa.weekend && !wyprawa.wspolny) zaplanujScene("boss-" + loch);
  miejsce.silaKomnaty = sila;
  urzadzKomnate(rodzaj, u, poziom, sila); urzadzRajd();
  if (labirynt) { zaludnijLabirynt(u, poziomNagrody(poziom), sila, poziom); postawZagadke(u, poziom, t); postawZdarzenie(u, poziom, sila); const przygoda = rodzaj === "walka" && !t.elita && przygodaPietra(); if (przygoda) postawPrzygode(u, przygoda, poziom, sila); postawNemezis(u, poziom, sila); przygotujMgle(u); zapowiedzPrzybyszow(); if (!przygoda) oglos(`Piętro ${komnata + 1} z ${ileKomnat()}`, t.elita ? "Znajdź przejście w dół. Pilnuje go strażnik." : "Znajdź przejście w dół i pokonaj jego straż."); }
  else if (RODZAJE_KOMNAT[rodzaj].opis) oglos(`${RODZAJE_KOMNAT[rodzaj].ikona} ${RODZAJE_KOMNAT[rodzaj].nazwa}`, RODZAJE_KOMNAT[rodzaj].opis);
  wyprawa.stan = "walka"; budujePietro = false;
  poWejsciuNaPietro();
  postawDuchy(); ostatniPostep.od = czasGry;
  zapamietajWyprawe();
  odswiezZadania();
}

// miejsce.skrzynie: w labiryncie może ich być kilka. opcje.ukryta: skrzynia z ukrytej komnaty, czasem mimik.
function postawSkrzynie(x, z, opcje = {}) {
  if (skrzynie().some((s) => !s.otwarta && Math.hypot(s.x - x, s.z - z) < 1.5)) return;
  const model = zbudujModel("skrzynia", ["skrzynia", {}], 1.2);
  model.grupa.position.set(x, 0, z); model.grupa.rotation.y = katDo({ x, z }, { x: 0, z: 0 });
  miejsce.grupa.add(model.grupa);
  (miejsce.skrzynie ||= []).push({ x, z, model, ...opcje });
  dodajPrzeszkode(x, z, 0.9);
}
function ruszWyprawe(dt) {
  statLochu().czas += dt; ruszWspolnyLoch(dt);
  if (wyprawa.potyczka) return ruszPotyczke(dt);
  ruszMgle(dt);
  ruszZdarzenie(dt);
  ruszZagadke(dt);
  ruszTydzien(dt); ruszDuchy(dt); ruszWieze(dt); ruszWeekend(dt); if (!wyprawa) return; ruszRajd(dt);
  ruszKomnate(dt); ruszPrzygode(dt); ruszNemezis();
  for (const s of skrzynie()) if (s.otwarta && s.kat < 1.6) { s.kat += dt * 4; s.model.czesci.wieko.rotation.x = -s.kat; }
  if (wyprawa.stan === "walka" && !goscLochu() && !zyjeStraz()) komnataCzysta();
  const wPortalu = wyprawa.stan === "portal" && !bohater.martwy && [miejsce.portal, miejsce.portal2].find((p) => p && Math.hypot(bohater.x - p.x, bohater.z - p.z) < 1.6);
  if (wPortalu) {
    if (wPortalu.koniec) return wrocDoKrainy();
    if (darPrzedZejsciem()) return;
    if (wyprawa.wspolny && !mozeZejsc(dt)) return;
    wyprawa.komnata++;
    wyprawa.wybrana = wPortalu.dokad || null;
    wejdzDoKomnaty();
  }
}
function komnataCzysta() {
  const { loch, rozmiar, komnata, tytan, otchlan, wyzwanie } = wyprawa, ostatnia = komnata >= ileKomnat() - 1, zwykly = !tytan && !otchlan && !wyzwanie && !wyprawa.jaskinia && !wyprawa.krater && !wyprawa.pojedynek && !wyprawa.rajd && !wyprawa.wieza && !wyprawa.weekend;
  if (miejsce.przygoda && !miejsce.przygoda.koniec) return;
  if (!miejsce.portal && (dolozWWiezy() || !komnataSkonczona())) return;
  wyprawa.stan = "portal";
  if (miejsce.portal) return; // po zasadzce z wydarzenia portal już stoi
  zglos("czysto");
  nagrodaKomnaty();
  if (otchlan) koniecPietra();
  if (wyzwanie) komnataWyzwania();
  if (wyprawa.tydzien) pietroTygodnia(ostatnia);
  if (tytan) pokonanyTytan();
  if (wyprawa.rajd && komnata % 3 === 2) pokonanyBossRajdu(ostatnia);
  if (wyprawa.pojedynek) koniecPojedynku();
  if (wyprawa.wieza) koniecPietraWiezy();
  if (wyprawa.weekend) { zaliczWeekend(true); oglos("🌘 Komplet ran!", "Twoja kopia bossa pada. Wróć portalem i sprawdź wspólny pasek życia."); }
  if (!wyzwanie && !tytan && !wyprawa.rajd && komnata % 5 === 4 && !ostatnia) { wyprawa.punkt = komnata + 1; dziennik("Punkt powrotu: gdy padniesz, możesz wrócić tutaj.", "#8fe08a"); }
  if (zwykly && komnata % 5 === 4 && !ostatnia) { ulecz(maksZycie() * 0.6); bohater.energia = maksEnergia(); postac.mikstury++; oglos("Strażnik pokonany", "Chwila odpoczynku: odzyskujesz siły i znajdujesz miksturę."); }
  if (zwykly && ostatnia && !wyprawa.tajny && !wyprawa.tydzien) {
    ukonczLoch();
    if (rozmiar === 2 && LOCHY[loch].tajny) { wyprawa.tajny = true; wyprawa.czekaTajny = true; }
  } else if (wyprawa.tajny) wyprawa.czekaTajny = false;
  const koniec = ostatnia && !wyprawa.czekaTajny;
  posunWyprawe(koniec);
  if (wyprawa.czekaTajny) { wyprawa.komnata--; oglos("Coś jeszcze oddycha w ciemności", "Portal prowadzi głębiej. Czeka tam ktoś ukryty."); }
  const kolor = koniec ? "#8affb0" : wyprawa.czekaTajny ? "#ff6a8a" : MOTYWY[loch].pochodnie, [px, pz] = miejsce.plan.wy, dwa = koniec || ostatnia ? null : rozwidlenie();
  const postaw = (x, barwa1, dane) => {
    const b2 = new Bryla(), s = new Bryla();
    b2.dodaj(walec(1.7, 1.9, 0.25, 12), "#7a7688", [0, 0.1, 0]);
    s.dodaj(kolko(1.5, 0.12, Math.PI * 2, 18), barwa1, [0, 1.8, 0]).dodaj(new THREE.CircleGeometry(1.4, 18), barwa1, [0, 1.8, 0]);
    dodajBryle(b2, s, x, pz);
    return { x, z: pz, ...dane };
  };
  if (dwa) { miejsce.portal = postaw(px - 2.6, "#ff9a6a", { dokad: dwa[0] }); miejsce.portal2 = postaw(px + 2.6, "#8ad8ff", { dokad: dwa[1] }); oglos("Rozwidlenie", dwa.map(nazwaDrogi).join("  albo  ")); }
  else miejsce.portal = postaw(px, kolor, { koniec });
  przygotujDary();
  if (wyprawa.doWyboru) dziennik("🎁 W przejściu czeka dar do wyboru.", "#ffc04a");
  zagrajDzwiek("skrzynia");
  odswiezZadania();
}
function ukonczLoch() {
  podsumujLoch();
  if (graWspolnie()) dajStroj("kompanow");
  if (!lochSieLiczy()) { dajDoswiadczenie(progPoziomu() * 0.15); dziennik("Ten loch nie jest jeszcze dla ciebie otwarty, więc masz łupy i doświadczenie, ale nie liczy się do opowieści.", "#ffd8a0"); return oglos("Loch ukończony!", "Dobra robota, drużyno."); }
  const { loch, rozmiar } = wyprawa, l = LOCHY[loch], r = ROZMIARY[rozmiar], pierwszy = !postac.ukonczone[loch];
  postac.ukonczone[loch] = (postac.ukonczone[loch] || 0) + 1;
  if (pierwszy && !postac.obieg && rozneLochy() === PELNY_AUTOMAT) { dziennik("🤖 Otwarta automatyczna gra: bohater może sam chodzić i walczyć.", "#ffd86a"); setTimeout(() => oglos("🤖 Automatyczna gra", `To już ${PELNY_AUTOMAT} różnych lochów. Włączysz ją przyciskiem Auto (${nazwaKlawisza("KeyG")}), naciśniętym dwa razy.`), 6000); }
  if (rozmiar === 2) postac.licznik.ekstremalne++;
  moznaZemsta();
  if (wyprawa.koszmar && (!goscLochu() || wyprawa.koszmar <= maksKoszmar())) ukonczKoszmar();
  dajDoswiadczenie(progPoziomu(Math.min(postac.poziom, poziomWyprawy() + 4)) * [0.3, 0.7, 1.5][rozmiar]);
  if (ukonczoneRozmiary(loch) === rozmiar) {
    postac.rozmiary[loch] = rozmiar + 1;
    postac.punktyUmiejetnosci += PUNKTY_ZA_ROZMIAR[rozmiar];
    if (rozmiar < 2) dziennik(`Otwarty wariant: ${ROZMIARY[rozmiar + 1].ikona} ${ROZMIARY[rozmiar + 1].nazwa}`, "#ffd86a");
  }
  plonyObozu();
  odnotuj("loch", loch, loch); sezonowo("loch"); zdobyczMebla(loch);
  zaplanujScene("po-" + loch);
  oglos(`${r.ikona} Loch ukończony!`, pierwszy ? Object.entries(KLUCZ_KRAINY).filter(([, k]) => k === loch).map(([k]) => `Otwiera się nowa kraina: ${KRAINY[k]}. Zapytaj przewoźnika.`)[0] || "Wróć do miasta po nagrodę." : "Droga stoi otworem.");
  zagrajDzwiek("zwyciestwo");
  sprawdzOsiagniecia();
  zapiszGre();
}
const skrzynie = () => miejsce.skrzynie || [];
// W labiryncie przeszkadza tylko ten, kto goni i jest blisko, a nie ktoś zagubiony na drugim końcu piętra.
const ktosPrzeszkadza = () => wrogowie.some((w) => !w.martwy && (!miejsce.mgla || w.stan === "goni" && !w.schowany && odleglosc(w, bohater) < 11));
const skrzyniaBlisko = (d = 3) => skrzynie().find((s) => !s.otwarta && odleglosc(s, bohater) < d);
// Skrzynia, którą można teraz otworzyć.
const skrzyniaObok = (d = 3) => (ktosPrzeszkadza() ? undefined : skrzyniaBlisko(d));
function otworzSkrzynie(s = skrzyniaObok()) {
  if (!s || s.otwarta) return;
  if (s.ukryta) return otworzUkryta(s);
  if (s.zagadka) return otworzSkarbiec(s);
  s.otwarta = true; s.kat = 0;
  const w = { x: s.x, z: s.z + 1.6, id: "kamienGlosu", rodzaj: "elita", poziom: poziomNagrody(poziomWyprawy()), strefa: wyprawa.loch };
  if (wyprawa.krater) skrzyniaPoczatku(w); else wyrzucLupy(w);
  rozprysnij(s.x, 1, s.z, "swiatlo", 30);
  zagrajDzwiek("skrzynia");
}
function wrocDoKrainy() {
  if (wyprawa.wyzwanie) return zakonczWyzwanie();
  if (wyprawa.potyczka) return zakonczPotyczke();
  const { loch, tytan, otchlan, jaskinia, pojedynek, krater, tydzien, wieza, weekend, stan, gosc } = wyprawa;
  wyprawa = null;
  if (krater) return wyjdzZPoczatku();
  if (jaskinia && stan === "portal") return wyjdzZJaskini(jaskinia);
  if (jaskinia || pojedynek) return wejdzDoKrainy(postac.kraina);
  if (tytan || otchlan || tydzien || wieza || weekend || gosc && !krainaOtwarta(krainaLochu(loch))) return wejdzDoKrainy(postac.kraina);
  wejdzDoKrainy(krainaLochu(loch), loch);
}
