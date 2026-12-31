// Przygody pięter: zamiast zawsze szukać przejścia i bić jego straż, na piętrze labiryntu robi się coś innego. Od czwartego ukończonego lochu.
// Wszystko wynika z ziarna wyprawy, więc po powrocie jest takie samo. Tylko w zwykłych lochach i Koszmarze dla jednej osoby.
// miejsce.przygoda: { rodzaj, punkty: [{ x, z, r, w (zrobiony), t, model }], koniec, … }. Dopóki trwa, piętro się nie kończy (komnataSkonczona).

const PRZYGODY = { odLochow: 4, punkty: 3, przybysze: 0.6 };
const RODZAJE_PRZYGOD = {
  pieczecie: { ikona: "⛓️", nazwa: "Trzy pieczęcie", opis: "Przejście trzymają pieczęcie w różnych salach. Stań na każdej, aż pęknie.", co: "Pieczęcie", iskra: "Pieczęć pęka powoli. I coś ją chyba słyszy." },
  swiatla: { ikona: "🔥", nazwa: "Zgaszone piętro", opis: "Ktoś zgasił tu światło. Rozpal ogniska: rozjaśnią drogę i poparzą wrogów.", co: "Ogniska", iskra: "Nie widzę własnego blasku. A to się nie zdarza." },
  lowy: { ikona: "🏹", nazwa: "Łowy", opis: "Klucz do przejścia nosi jeden wróg, a on nie stoi w miejscu. Wytrop go.", co: "Zwierzyna", iskra: "Ślady są świeże. Na mapie zaznaczam, gdzie był ostatnio." },
  ucieczka: { ikona: "⏳", nazwa: "Piętro się wali", opis: "Nie musisz walczyć. Dobiegnij do przejścia, zanim spadnie strop.", co: "Do zawalenia", iskra: "Biegnij! Potwory też biegną, tylko w złą stronę!" },
  cien: { ikona: "👁️", nazwa: "Coś idzie za tobą", opis: "Tego nie da się zranić. Zbierz trzy okruchy światła i nie daj się dogonić.", co: "Okruchy", iskra: "Nie odwracaj się. Po prostu nie przestawaj iść." },
  najazd: { ikona: "🚩", nazwa: "Dwie bandy", opis: "Obcy najechali ten loch i bije się tu każdy z każdym. Pokonaj obu hersztów.", co: "Hersztowie", iskra: "Oni się biją między sobą! Możemy chwilę popatrzeć?" },
  spiacy: { ikona: "💤", nazwa: "Śpiące piętro", opis: "Wszyscy śpią. Dojdź do przejścia po cichu. Atak albo zbyt bliskie przejście zbudzi całe piętro.", co: "Cisza", iskra: "Ciii. Ja też spróbuję świecić ciszej." },
};
const IMIONA_ZWIERZYNY = ["Płowy Grzbiet", "Siedem Blizn", "Stary Kieł", "Rdzawa Paszcza", "Cicha Łapa", "Głodny Świt", "Ostatni z Miotu", "Zimne Ślepia"];
OSIAGNIECIA.przygody = { ikona: "🎭", nazwa: "Nigdy tak samo", opis: "Przeżyj wszystkie siedem przygód pięter jedną postacią", warunek: (p) => Object.keys(RODZAJE_PRZYGOD).every((id) => p.przygody?.[id]) };

function przygodyOtwarte() { return rozneLochy() >= PRZYGODY.odLochow; }
// Osobne tryby i wspólna gra mają własne zasady.
const zwyklaDroga = () => Boolean(wyprawa) && !["wspolny", "tydzien", "rajd", "otchlan", "wyzwanie", "jaskinia", "tytan", "pojedynek", "tajny", "krater", "wieza", "weekend", "potyczka"].some((x) => wyprawa[x]);
// Kolejność przygód jest potasowana ziarnem wyprawy, więc obok siebie nigdy nie ma dwóch takich samych. Co trzecie piętro jest zwykłe.
function przygodaPietra(komnata = wyprawa.komnata) {
  if (!zwyklaDroga() || !przygodyOtwarte() || komnata % 5 === 4 || komnata >= ileKomnat() - 1 || (komnata + wyprawa.ziarno) % 3 === 0 || niespodziankaPietra(komnata)) return null;
  const los = losowanie(wyprawa.ziarno * 17 + 3), lista = Object.keys(RODZAJE_PRZYGOD);
  for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(los() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]]; }
  return lista[komnata % lista.length];
}
const nazwaDrogi = (dokad) => { const r = dokad === "walka" && (OSOBLIWOSCI[osobliwoscPietra(wyprawa.komnata + 1)] || RODZAJE_PRZYGOD[przygodaPietra(wyprawa.komnata + 1)]) || RODZAJE_KOMNAT[dokad]; return `${r.ikona} ${r.nazwa}`; };

// ---------- Przybysze ----------

// Kto mieszka na tym piętrze. Od czwartego lochu część gatunków przychodzi z innych lochów, które gracz już zna.
function skladPietra() {
  const swoi = mieszkancy(wyprawa.loch);
  if (!zwyklaDroga() || !przygodyOtwarte() || !wyprawa.komnata) return swoi;
  const los = losKomnaty(83), obce = Object.keys(LOCHY).filter((id) => id !== wyprawa.loch && postac.ukonczone[id]).sort();
  if (los() > PRZYGODY.przybysze || !obce.length) return swoi;
  const obcy = mieszkancy(zListy(obce, los)), nowy = [...swoi], ile = los() < 0.4 ? 2 : 1;
  for (let i = 0, od = Math.floor(los() * swoi.length); i < ile; i++) { const n = (od + i) % swoi.length; nowy[n] = obcy[Math.min(n, obcy.length - 1)]; }
  return nowy;
}
const lochPrzybysza = (id) => Object.keys(LOCHY).find((l) => mieszkancy(l).includes(id));

// ---------- Budowa ----------

const MODELE_PUNKTOW = {
  pieczecie: (b2, s) => { b2.dodaj(walec(1.9, 2.1, 0.16, 16), "#4a4458", [0, 0.06, 0]); s.dodaj(kolko(1.7, 0.06, Math.PI * 2, 24).rotateX(Math.PI / 2), "#c08aff", [0, 0.2, 0]).dodaj(new THREE.OctahedronGeometry(0.45), "#c08aff", [0, 2.5, 0], [], [0.7, 1.5, 0.7]); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b2.dodaj(walec(0.1, 0.16, 1.5, 6), "#6a6478", [Math.cos(a) * 1.9, 0.75, Math.sin(a) * 1.9]); } },
  swiatla: (b2) => { b2.dodaj(walec(0.75, 0.45, 0.5, 12), "#5a5668", [0, 0.75, 0]).dodaj(walec(0.2, 0.35, 0.6, 8), "#4a4658", [0, 0.3, 0]); for (let i = 0; i < 4; i++) b2.dodaj(walec(0.07, 0.09, 1, 6), "#6a4630", [0, 1.05, 0], [0.9, i * 0.8, 0]); },
  cien: (b2, s) => { b2.dodaj(walec(0.45, 0.6, 0.3, 8), "#4a4658", [0, 0.15, 0]); s.dodaj(new THREE.OctahedronGeometry(0.32), "#fff2b0", [0, 1.1, 0], [], [0.8, 1.4, 0.8]); },
};
const PLOMIEN = (g) => { const s = new Bryla(); s.dodaj(stozek(0.5, 1.5), "#ffb040", [0, 1.7, 0]).dodaj(stozek(0.28, 1), "#fff2b0", [0, 1.6, 0.05]); g.add(siatkaBryly(s, MATERIAL_SWIATLA)); };
WYGLADY.idacyCien = ["duch", { kolor: "#14101f", twarz: "#050308", oczy: "#ff3a5a" }];

// Woła to wejdzDoKomnaty, gdy piętro jest już zaludnione, a przed mgłą.
function postawPrzygode(u, rodzaj, poziom, sila) {
  const los = losKomnaty(71), sale = u.sale.filter((s) => s !== u.start && s !== u.koniec && !zaKrata(s)).map((s) => [los(), s]).sort((x, y) => x[0] - y[0]).map(([, s]) => s), p = miejsce.przygoda = { rodzaj, poziom, sila, punkty: [], koniec: false, t: 0 }, m = skladPietra();
  const nowy = (id, s, opcje, dane) => { const w = dodajWroga(id, s.x, s.z, poziom, { sila, ...opcje }); wypchnij(w, 0.8); Object.assign(w, { domX: w.x, domZ: w.z, tlo: true, ...dane }); return w; };
  // Straż przejścia już nie decyduje o końcu piętra.
  for (const w of wrogowie) w.tlo = true;
  if (MODELE_PUNKTOW[rodzaj]) for (const s of sale.slice(0, PRZYGODY.punkty)) {
    const q = punktyWSali(u, s, 1, los, 0)?.[0] || { x: s.x, z: s.z }, b2 = new Bryla(), sw = new Bryla(), g = new THREE.Group();
    MODELE_PUNKTOW[rodzaj](b2, sw); g.add(siatkaBryly(b2)); if (rodzaj !== "swiatla") g.add(siatkaBryly(sw, MATERIAL_SWIATLA));
    g.position.set(q.x, 0, q.z); miejsce.grupa.add(g);
    p.punkty.push({ x: q.x, z: q.z, model: g, t: 0, w: false });
  }
  if (rodzaj === "lowy") {
    const w = p.zwierz = nowy(m.at(-1), sale[0], { rodzaj: "elita", sila: sila * 1.1 });
    w.nazwa = zListy(IMIONA_ZWIERZYNY, los); w.maks = w.zycie = Math.round(w.maks * 1.5); p.slad = { x: w.x, z: w.z };
  }
  if (rodzaj === "ucieczka") p.zostalo = p.czas = 35 + u.daleko * 13;
  if (rodzaj === "cien") {
    p.cien = { x: u.start.x, z: u.start.z, y: 0, r: 0.6, kat: 0, t: 0, czeka: 9, model: zbudujModel("idacyCien", WYGLADY.idacyCien, 1.5) };
    p.cien.model.grupa.position.set(u.start.x, 0, u.start.z); miejsce.grupa.add(p.cien.model.grupa);
  }
  if (rodzaj === "najazd") {
    const los2 = Object.keys(LOCHY).filter((id) => id !== wyprawa.loch && postac.ukonczone[id]).sort(), obcy = mieszkancy(zListy(los2.length ? los2 : ["krypta"], los));
    for (const w of wrogowie) w.banda = 1;
    sale.forEach((s, i) => { for (let j = 0; j < 3; j++) nowy(obcy[j ? 0 : 1], { x: s.x + Math.cos(j * 2 + i) * 3, z: s.z + Math.sin(j * 2 + i) * 3 }, { sila: sila * 0.9 }, { banda: 2, gromada: "obcy" + s.nr }).doswiadczenie *= LABIRYNT.naukaTla; });
    const nasz = nowy(m.at(-1), u.koniec, { rodzaj: "elita" }, { banda: 1, gromada: "koniec" }), ich = nowy(obcy.at(-1), sale[0], { rodzaj: "elita" }, { banda: 2, gromada: "obcy" + sale[0].nr });
    p.hersztowie = [nasz, ich];
  }
  if (rodzaj === "spiacy") for (const w of wrogowie) w.spi = true;
  const r = RODZAJE_PRZYGOD[rodzaj];
  oglos(`${r.ikona} ${r.nazwa}`, r.opis);
}

// ---------- Przebieg ----------

const przyPrzejsciu = () => { const { koniec } = miejsce.plan; return odleglosc(bohater, koniec) < koniec.r - 1 && widac(bohater, koniec); };
const wzrokPrzygody = () => { const p = miejsce?.przygoda; return p?.rodzaj !== "swiatla" ? 1 : 0.5 + 0.5 * p.punkty.filter((x) => x.w).length / p.punkty.length; };
function stanPrzygody() {
  const p = miejsce.przygoda;
  if (p.punkty.length) return `${p.punkty.filter((x) => x.w).length} / ${p.punkty.length}`;
  if (p.rodzaj === "ucieczka") return p.zostalo > 0 ? `${Math.ceil(p.zostalo)} s` : "strop spada!";
  if (p.rodzaj === "lowy") return p.zwierz.nazwa;
  if (p.rodzaj === "najazd") return `${p.hersztowie.filter((w) => w.martwy).length} / 2`;
  return p.alarm ? "zbudzone, pokonaj straż" : "nikt się nie budzi";
}
function zakonczPrzygode(powod, nagroda = true) {
  const p = miejsce.przygoda, r = RODZAJE_PRZYGOD[p.rodzaj];
  p.koniec = true;
  if (p.cien) { rozprysnij(p.cien.x, 1.2, p.cien.z, "mrok", 40); miejsce.grupa.remove(p.cien.model.grupa); }
  postac.przygody = { ...postac.przygody, [p.rodzaj]: (postac.przygody?.[p.rodzaj] || 0) + 1 };
  dajDoswiadczenie(progPoziomu() * 0.04);
  if (nagroda) wreczSkrzynie(powod); else oglos(`${r.ikona} ${r.nazwa}`, powod);
  dziennik("Przejście w dół stoi otworem. Widać je na mapie.", "#8fe08a");
  sprawdzOsiagniecia(); odswiezZadania();
}
function zrobPunkt(p, q) {
  q.w = true;
  const ile = p.punkty.filter((x) => x.w).length, wszystkie = ile === p.punkty.length;
  if (p.rodzaj === "pieczecie") {
    q.model.children[1].visible = false; rozprysnij(q.x, 1.4, q.z, "mrok", 40, 7); wstrzasnij(0.3); zagrajDzwiek("mocny");
    // Pękająca pieczęć kogoś zwabia.
    if (!wszystkie) { const m = skladPietra(); for (let i = 0; i < 2; i++) { const a = i * 3 + q.x, w = dodajWroga(m[i ? 0 : 1], q.x + Math.cos(a) * 3.5, q.z + Math.sin(a) * 3.5, p.poziom, { sila: p.sila * 0.9 }); w.tlo = true; w.doswiadczenie *= LABIRYNT.naukaTla; wypchnij(w, 0.7); w.domX = w.x; w.domZ = w.z; rozprysnij(w.x, 0.8, w.z, "mrok", 16); rozzlosc(w, bohater); } }
  } else if (p.rodzaj === "swiatla") {
    PLOMIEN(q.model); rozprysnij(q.x, 1.6, q.z, "ogien", 40, 7); pierscien(q.x, q.z, 9, "ogien", 0.7); zagrajDzwiek("ogien");
    for (const w of wrogowWokol(q.x, q.z, 9)) if (widac(w, q)) { w.ogluszony = Math.max(w.ogluszony, 1.6); rozzlosc(w, bohater); zran(w, w.maks * (w.rodzaj === "elita" ? 0.12 : 0.3), "#ffb35a", false, true); }
    ulecz(maksZycie() * 0.08);
  } else { q.model.children[1].visible = false; rozprysnij(q.x, 1.2, q.z, "swiatlo", 30); zagrajDzwiek("moneta"); if (p.cien) p.cien.czeka = Math.max(p.cien.czeka, 2.5); }
  if (wszystkie) zakonczPrzygode({ pieczecie: "Ostatnia pieczęć pękła.", swiatla: "Piętro znów ma światło.", cien: "Okruchy rozbłysły, a ten, który szedł, stanął." }[p.rodzaj]);
  else dziennik(`${RODZAJE_PRZYGOD[p.rodzaj].ikona} ${RODZAJE_PRZYGOD[p.rodzaj].co}: ${ile} z ${p.punkty.length}`, "#ffd8a0");
  odswiezZadania();
}
function obudzPietro() {
  const p = miejsce.przygoda;
  for (const w of wrogowie) if (w.spi) { w.spi = false; if (odleglosc(w, bohater) < 20) napisNad(w, "❗", "#ffd24a", 26); }
  if (p?.rodzaj !== "spiacy" || p.alarm || p.koniec) return;
  p.alarm = true;
  for (const w of wrogowie) if (w.gromada === "a" || w.gromada === "b") w.tlo = false;
  zagrajDzwiek("sztuczka"); wstrzasnij(0.3); oglos("Pobudka!", "Całe piętro już nie śpi. Teraz trzeba pokonać straż przejścia."); odswiezZadania();
}
function ruszPrzygode(dt) {
  const p = miejsce.przygoda;
  if (!p || p.koniec || bohater.martwy) return;
  p.t += dt;
  const co = stanPrzygody();
  if (co !== p.pokazane) { p.pokazane = co; odswiezZadania(); }
  if (p.t > 3.5 && !p.iskra) { p.iskra = true; iskraMowi(RODZAJE_PRZYGOD[p.rodzaj].iskra); }
  for (const q of p.punkty) if (!q.w) {
    const d = odleglosc(q, bohater), znak = p.rodzaj !== "swiatla" && q.model.children[1];
    if (znak) znak.rotation.y += dt * (1 + q.t * 3);
    if (p.rodzaj === "pieczecie") {
      if (d < 2.1) { q.t += dt; if (Math.random() < dt * 25) czastka(q.x + (Math.random() - 0.5) * 3, 0.2, q.z + (Math.random() - 0.5) * 3, 0, 2.5, 0, "#c08aff", 0.7, 0); if (Math.ceil((2.5 - q.t) / 0.85) !== Math.ceil((2.5 - q.t + dt) / 0.85)) napisNad(bohater, String(Math.max(1, Math.ceil((2.5 - q.t) / 0.85))), "#d8b8ff", 24); } else q.t = Math.max(0, q.t - dt * 0.5);
      if (q.t >= 2.5) zrobPunkt(p, q);
    } else if (d < 1.9) zrobPunkt(p, q);
    if (p.koniec) return;
  }
  if (p.rodzaj === "lowy") ruszLowy(p, dt);
  if (p.rodzaj === "ucieczka") ruszUcieczke(p, dt);
  if (p.cien) ruszCien(p, dt);
  if (p.rodzaj === "najazd") { ruszBandy(); if (p.hersztowie.every((w) => w.martwy)) zakonczPrzygode("Obie bandy zostały bez hersztów."); }
  if (p.rodzaj === "spiacy") {
    if (!p.alarm && Math.random() < dt * 5) { const w = losowy(wrogowie.filter((x) => x.spi && !x.schowany && !x.martwy)); if (w) napisNad(w, "z", "#a8c8ff", 14 + Math.random() * 8); }
    if (!p.alarm && przyPrzejsciu()) { zakonczPrzygode("Nikt nawet nie westchnął. Cisza zostawia dodatkowy skarb."); const [x, z] = miejsce.plan.wy; polozLup({ x, z }, { sprzet: losowyLup(p.poziom, wyprawa.loch, "epicki", ROZMIARY[wyprawa.rozmiar].ranga) }); }
    else if (p.alarm && !zyjeStraz()) zakonczPrzygode("Pobudka była głośna, ale przejście jest wolne.", false);
  }
}
// Zwierzyna chodzi od sali do sali, a przy połowie życia raz ucieka w dym.
function ruszLowy(p, dt) {
  const w = p.zwierz, sale = miejsce.plan.sale.filter((s) => !zaKrata(s));
  if (w.martwy) return zakonczPrzygode(`${w.nazwa}: łowy skończone.`);
  if (w.stan === "stoi") {
    const bliska = sale.reduce((a, s) => (odleglosc(s, w) < odleglosc(a, w) ? s : a));
    if (!p.dokad || odleglosc(w, p.dokad) < 1.5) { p.postoj = (p.postoj ?? 3) - dt; if (p.postoj < 0) { p.postoj = 3; p.skad = bliska; const dalej = bliska.sasiedzi.filter((s) => !zaKrata(s) && s !== p.dokad); p.dokad = losowy(dalej.length ? dalej : bliska.sasiedzi.filter((s) => !zaKrata(s))); } }
    else { idzDo(w, p.dokad, 2.6 * dt); w.idzie = 0.6; w.model.grupa.position.set(w.x, 0, w.z); w.model.grupa.rotation.y = w.kat; }
    w.domX = w.x; w.domZ = w.z; w.dokad = null; w.wedruje = 9;
  }
  if ((p.sladOd = (p.sladOd || 0) + dt) > 7 || !w.schowany) { p.sladOd = 0; p.slad = { x: w.x, z: w.z }; }
  if (w.zycie < w.maks * 0.5 && !p.uciekl) {
    p.uciekl = true; przerwijZamach(w); rozprysnij(w.x, 1, w.z, "dym", 50, 7); zagrajDzwiek("unik");
    const s = [...sale].sort((x, y) => odleglosc(y, bohater) - odleglosc(x, bohater))[0];
    Object.assign(w, { x: s.x, z: s.z, domX: s.x, domZ: s.z, stan: "stoi", trucizna: 0, zycie: w.maks * 0.5 }); wypchnij(w, 0.8);
    p.dokad = null; p.slad = { x: w.x, z: w.z }; if (cel === w) cel = null; if (celReczny === w) celReczny = null;
    oglos("Ucieczka w dymie!", `${w.nazwa} krwawi. Świeży ślad jest na mapie.`);
  }
}
function ruszUcieczke(p, dt) {
  p.zostalo -= dt;
  if (przyPrzejsciu()) return zakonczPrzygode(p.zostalo > 0 ? `Zapas: ${Math.ceil(p.zostalo)} s. Zdążyło się nawet coś znaleźć.` : "Ledwo, ale w jednym kawałku. Skarb został pod gruzem.", p.zostalo > 0);
  if ((p.glaz = (p.glaz ?? 4) - dt) > 0) return;
  // Im mniej czasu, tym częściej coś spada.
  p.glaz = p.zostalo > 0 ? 1.6 + 2.6 * p.zostalo / p.czas : 1.5;
  wstrzasnij(0.18);
  const w = { nazwa: "Walący się strop", sila: liczbyWroga(mieszkancy(wyprawa.loch)[1], p.poziom, "sredni", p.sila).atak * mnoznikWrogow("atak"), wsciekly: 1, martwy: 1, x: bohater.x, z: bohater.z };
  for (let i = 0; i < 3; i++) { const a = Math.random() * 6.3, d = i * (2 + Math.random() * 2.5); ostrzez(w, { ksztalt: "kolo", x: bohater.x + Math.cos(a) * d, z: bohater.z + Math.sin(a) * d, r: 1.9, czas: 1.15, sila: 1.4, styl: "ziemia" }); }
}
// Idzie wolno, ale zna drogę. Po dotknięciu cofa się na początek piętra.
function ruszCien(p, dt) {
  const s = p.cien, d = odleglosc(s, bohater), g = s.model.grupa;
  s.t += dt; s.czeka -= dt;
  const idzie = s.czeka <= 0;
  if (idzie) idzDo(s, bohater, Math.min(4.6, 3.1 + p.t * 0.012) * dt);
  wypchnij(s, 0.5); g.visible = widoczne(s); g.position.set(s.x, 0, s.z); g.rotation.y += roznicaKatow(s.kat, g.rotation.y) * Math.min(1, dt * 6);
  ruszModel(s.model, { t: czasGry * 0.6, idzie: idzie ? 0.6 : 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
  if (Math.random() < dt * 14) czastka(s.x + (Math.random() - 0.5), Math.random() * 2, s.z + (Math.random() - 0.5), 0, 0.5, 0, "#3a1a5a", 0.9, 0);
  if (idzie && d < 9 && (s.tetno = (s.tetno || 0) - dt) < 0) { s.tetno = 0.4 + d * 0.12; zagrajDzwiek("mrok"); napisNad(bohater, "👁️", "#ff6a8a", 13); }
  if (!idzie || d > 1.5) return;
  zranBohatera(maksZycie() * 0.28 / Math.max(0.25, 1 - pancerz()), { nazwa: "Ten, który idzie", martwy: 1, x: s.x, z: s.z }, "Ten, który idzie");
  rozprysnij(s.x, 1.2, s.z, "mrok", 40, 7); wstrzasnij(0.5);
  Object.assign(s, { x: miejsce.plan.start.x, z: miejsce.plan.start.z, czeka: 6 });
  dziennik("👁️ Dotyk jest lodowaty. Znów idzie od początku.", "#d0a0ff");
}

// ---------- Dwie bandy ----------

// Wrogowie z różnych band biją się między sobą, ale ostatni cios zawsze zostawiają graczowi.
const obceBandy = (a, b2) => Boolean(a?.banda && b2?.banda && a.banda !== b2.banda && !b2.martwy);
function ruszBandy() {
  for (const w of wrogowie) if (w.banda && !w.martwy && w.stan === "stoi" && !w.schowany) {
    const x = wrogowie.filter((q) => obceBandy(w, q) && odleglosc(w, q) < 12).sort((q, r) => odleglosc(q, w) - odleglosc(r, w))[0];
    if (x) { w.stan = "goni"; w.cel = x; }
  }
}
// Kogo bić: gracza z bliska albo gdy to on uderzył, a poza tym kogoś z drugiej bandy.
function celBandy(w) {
  if (!bohater.martwy && (w.mojCios || odleglosc(w, bohater) < 4)) return bohater;
  return obceBandy(w, w.cel) && w.cel.zycie > w.cel.maks * 0.2 ? w.cel : wrogowie.filter((q) => obceBandy(w, q) && q.zycie > q.maks * 0.2 && odleglosc(w, q) < 12).sort((q, r) => odleglosc(q, w) - odleglosc(r, w))[0] || (w.mojCios || odleglosc(w, bohater) < 9 ? bohater : null);
}
function ciosBandy(w, c1) {
  const d = c1.maks * (w.rodzaj === "elita" ? 0.12 : 0.06);
  c1.zycie = Math.max(c1.maks * 0.15, c1.zycie - d); c1.blysk = 0.09;
  rozprysnij(c1.x, 1, c1.z, "uderzenie", 4);
}

// ---------- Mapa i automat ----------

function rysujPrzygodeNaMapie(p, X, Z, opisy) {
  const q = miejsce.przygoda, wielkosc = opisy ? 18 : 13, r = p.canvas.width / 4,
    // Cel poza minimapą trzyma się jej brzegu.
    znak = (t, o) => { let x = X(o.x) - r, z = Z(o.z) - r; const d = Math.hypot(x, z), m = opisy ? 1 : Math.min(1, (r - 10) / (d || 1)); podpis(p, t, r + x * m, r + z * m + 5, "#ffffff", wielkosc); };
  if (!q || q.koniec) return;
  for (const o of q.punkty) if (!o.w && odkryte(o)) znak(RODZAJE_PRZYGOD[q.rodzaj].ikona, o);
  if (q.slad) znak("🐾", q.slad);
  if (q.rodzaj === "ucieczka" || q.rodzaj === "spiacy") znak("🚪", miejsce.plan.koniec);
  if (q.cien && q.cien.czeka <= 0) znak("👁️", q.cien);
  for (const w of q.hersztowie || []) if (!w.martwy) znak("👑", w);
}
// Dokąd ma iść automat. null: zwiedzać dalej.
function celPrzygody() {
  const p = miejsce.przygoda;
  if (!p || p.koniec) return null;
  const blizej = (x, y) => odleglosc(x, bohater) - odleglosc(y, bohater);
  // Gdy wszystkie sale są już obejrzane, idzie też do punktu, którego z progu nie było widać.
  const wszystko = miejsce.plan.sale.every((s) => s.odkryta || zaKrata(s));
  if (p.punkty.length) return p.punkty.filter((q) => !q.w && (wszystko || odkryte(q))).sort(blizej)[0] || null;
  if (p.rodzaj === "lowy") return p.slad;
  if (p.rodzaj === "najazd") return p.hersztowie.filter((w) => !w.martwy).sort(blizej)[0];
  return p.alarm ? null : miejsce.plan.koniec;
}
function zapowiedzPrzybyszow() {
  const obcy = skladPietra().find((id) => !mieszkancy(wyprawa.loch).includes(id));
  if (obcy) dziennik(`🐾 Na tym piętrze są przybysze z innego lochu: ${LOCHY[lochPrzybysza(obcy)].nazwa}`, "#ffd8a0");
}
