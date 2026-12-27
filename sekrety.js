// Sekrety świata: ukryte skrzynie, kamienne kręgi z zagadką, jaskinie, mapy skarbów i złoty chochlik.

const SYMBOLE = {
  slonce: ["☀️", "tego, co budzi koguta"], ksiezyc: ["🌙", "tego, co świeci złodziejom"], gwiazda: ["⭐", "tej, która spada, a nikt jej nie podnosi"], ogien: ["🔥", "tego, co zjada drewno i umiera od wody"],
  kropla: ["💧", "tej, która biegnie bez nóg"], lisc: ["🍃", "tego, co jesienią lata bez skrzydeł"], klucz: ["🗝️", "tego, co mały, a otwiera wielkie"], oko: ["👁️", "tego, co widzi wszystko oprócz siebie"],
};
const sekretyKrainy = () => (miejsce.sekrety || []).filter((s) => s.klucz);
function postawSekrety() {
  miejsce.sekrety = [];
  if (odlozonaPostac) return;
  const los = losowanie(miejsce.kraina.length * 733 + 11);
  miejsce.strefy.forEach((s, nr) => {
    // Skrzynia za plecami strefy, przy samej granicy świata.
    const kat = Math.atan2(s.x, s.z);
    for (let i = 0; i < 80; i++) { const a = kat + (los() - 0.5) * 0.7, d = SWIAT.granica - 5 - los() * 14, x = Math.sin(a) * d, z = Math.cos(a) * d; if (wolneMiejsce(x, z, 1.4) && miejsce.bramy.every((b2) => Math.hypot(b2.x - x, b2.z - z) > 10)) { postawSekret("skrzynia", s, x, z); break; } }
    const p = dzikieMiejsce(los);
    if (p) postawSekret(nr % 2 ? "jaskinia" : "krag", s, ...p);
  });
}
function postawSekret(rodzaj, s, x, z) {
  const klucz = `${rodzaj}-${s.id}`, znaleziony = Boolean(postac.sekrety[klucz]), o = { rodzaj, klucz, strefa: s, x, z, znaleziony };
  miejsce.sekrety.push(o);
  if (rodzaj === "skrzynia") {
    o.model = zbudujModel("skrzynia", ["skrzynia", {}], 1.1); o.model.grupa.position.set(x, miejsce.wysokosc(x, z), z); o.model.grupa.rotation.y = Math.atan2(-x, -z);
    if (znaleziony) o.model.czesci.wieko.rotation.x = -1.6;
    miejsce.grupa.add(o.model.grupa); dodajPrzeszkode(x, z, 0.8);
  } else if (rodzaj === "krag") {
    const los = losowanie(LOCHY[s.id].poziom * 17 + 5), b2 = new Bryla(), sw = new Bryla();
    o.symbole = Object.keys(SYMBOLE).map((q) => [los(), q]).sort((a, q) => a[0] - q[0]).slice(0, 4).map((q) => q[1]);
    o.kolejnosc = o.symbole.map((q) => [los(), q]).sort((a, q) => a[0] - q[0]).map((q) => q[1]);
    o.dotkniete = znaleziony ? 4 : 0;
    o.kamienie = o.symbole.map((q, i) => { const a = i * Math.PI / 2 + 0.4; return { symbol: q, x: x + Math.cos(a) * 4, z: z + Math.sin(a) * 4 }; });
    for (const k of o.kamienie) { const y = miejsce.wysokosc(k.x, k.z) - miejsce.wysokosc(x, z); b2.dodaj(glaz(0.62, 3, 3), "#77727e", [k.x - x, y + 0.8, k.z - z], [0, k.x, 0], [0.75, 2, 0.6]); dodajPrzeszkode(k.x, k.z, 0.6); }
    b2.dodaj(glaz(0.7, 9, 2), "#6a6672", [0, 0.15, 0], [], [1.2, 0.6, 1]).dodaj(kostka(0.9, 0.08, 0.6), "#a8a2b0", [0, 0.55, 0.1], [0.35, 0, 0]);
    for (let i = 0; i < 28; i++) { const a = i * 0.2244, qx = Math.cos(a) * 4, qz = Math.sin(a) * 4; sw.dodaj(kula(0.07, 1), i % 2 ? "#a894f0" : "#7a68c0", [qx, miejsce.wysokosc(x + qx, z + qz) - miejsce.wysokosc(x, z) + 0.06, qz], [], [1, 0.6, 1]); }
    dodajBryle(b2, sw, x, z);
  } else {
    const b2 = new Bryla(), sw = new Bryla(), kat = Math.atan2(-x, -z);
    for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; b2.dodaj(glaz(0.8 + (i % 3) * 0.15, i, 3), i % 2 ? "#6a645e" : "#5c5752", [Math.cos(a) * 1.7, 0.2 + Math.sin(a) * 2, -0.2 * (i % 2)]); }
    for (let i = 0; i < 6; i++) b2.dodaj(glaz(1.3, i + 20, 3), "#625c56", [(i - 2.5) * 0.9, 0.7 + (i % 2) * 0.9, -1.6]);
    b2.dodaj(new THREE.CircleGeometry(1.5, 20), "#050308", [0, 0.9, -0.35]);
    for (let i = 0; i < 5; i++) sw.dodaj(kula(0.05), "#9affd0", [(i - 2) * 0.45, 0.25 + (i % 2) * 0.2, 0.35]);
    dodajBryle(b2, sw, x, z, kat); dodajPrzeszkode(x + Math.sin(kat) * -1.8, z + Math.cos(kat) * -1.8, 1.7);
    miejsce.blaski?.push([x, z, 2.5, "#4aa884"]);
  }
}
function odkryjSekret(o, jakosc, mnoznik = 1) {
  if (o.znaleziony) return;
  o.znaleziony = true; postac.sekrety[o.klucz] = 1;
  const poziom = o.strefa.poziom, x = { x: o.x + Math.sin(katDo(o, bohater)) * 1.8, z: o.z + Math.cos(katDo(o, bohater)) * 1.8 };
  polozLup(x, { zloto: Math.round((60 + poziom * 14) * mnoznik) }); polozLup(x, { sprzet: losowyLup(poziom + 1, o.strefa.id, jakosc) }); polozLup(x, { material: SUROWCE_LOCHOW[o.strefa.id], ile: 3 });
  const n = Object.keys(postac.sekrety).length;
  oglos("Sekret odkryty", `Znalezione: ${n} z ${Object.keys(LOCHY).length * 2}`);
  slup(o.x, o.z, "swiatlo", 1.5); rozprysnij(o.x, miejsce.wysokosc(o.x, o.z) + 1, o.z, "swiatlo", 34); zagrajDzwiek("wspomnienie");
  sprawdzStajnie(); sprawdzOsiagniecia(); zapiszGre();
}
function dotknijKamienia(o, k) {
  if (k.symbol !== o.kolejnosc[o.dotkniete]) {
    o.dotkniete = 0; zagrajDzwiek("porazka"); blyskawica(k.x, 14, k.z, k.x, miejsce.wysokosc(k.x, k.z) + 1, k.z); wstrzasnij(0.4);
    napisNad(bohater, "Zła kolejność!", "#ff9a8a", 17);
    const m = mieszkancy(o.strefa.id);
    for (let i = 0; i < 2; i++) { const w = dodajWroga(m[0], o.x + (i ? 2 : -2), o.z, o.strefa.poziom, { strefa: o.strefa.id }); rozprysnij(w.x, w.y + 1, w.z, "mrok", 16); rozzlosc(w, bohater); }
    return;
  }
  o.dotkniete++; zagrajDzwiek(o.dotkniete === 4 ? "zwyciestwo" : "litera"); slup(k.x, k.z, "swiatlo", 0.6);
  if (o.dotkniete === 4) odkryjSekret(o, "epicki", 2);
}
function sekretObok() {
  if (miejsce.rodzaj !== "kraina") return null;
  const mapa = postac.mapaSkarbu;
  if (mapa?.kraina === miejsce.kraina && odleglosc(mapa, bohater) < KOPANIE) return { opis: "Wykop skarb", zrob: wykopSkarb };
  for (const o of miejsce.sekrety || []) {
    if (Math.abs(o.x - bohater.x) > 9 || Math.abs(o.z - bohater.z) > 9) continue;
    const d = odleglosc(o, bohater);
    if (o.rodzaj === "skrzynia" && !o.znaleziony && d < 2.8) return { opis: "Otwórz ukrytą skrzynię", zrob: () => { odkryjSekret(o, "rzadki"); o.model.czesci.wieko.rotation.x = -1.6; } };
    if (o.rodzaj === "jaskinia" && d < 3.2) return { opis: "Wejdź do ukrytej jaskini", zrob: () => wejdzDoJaskini(o) };
    if (o.rodzaj === "krag" && !o.znaleziony) {
      if (d < 1.9) return { opis: "Przeczytaj tablicę", zrob: () => pokazScene([["", "Na tablicy wyryto: „Dotknij czterech kamieni we właściwej kolejności”."], ["", o.kolejnosc.map((q, i) => `${["Najpierw", "Potem", "Dalej", "Na końcu"][i]} ${SYMBOLE[q][1]}`).join(". ") + "."]]) };
      const k = o.kamienie.find((q) => odleglosc(q, bohater) < 1.9);
      if (k) return { opis: `Dotknij: ${SYMBOLE[k.symbol][0]}`, zrob: () => dotknijKamienia(o, k) };
    }
  }
  return null;
}
// Jaskinia to krótka wyprawa: dwie komnaty, a w drugiej strażnik i skrzynia.
function wejdzDoJaskini(o) {
  const { x, z, klucz } = o, s = o.strefa;
  zacznijWyprawe({ loch: s.id, rozmiar: 0, jaskinia: { x, z, klucz } });
  oglos("Ukryta jaskinia", "Nikt tu nie zaglądał od lat. Prawie nikt.");
}
const trescJaskini = () => { const m = mieszkancy(wyprawa.loch); return wyprawa.komnata ? { elita: m.at(-1), ids: [m[1]], skrzynia: true } : { ids: [m[0], m[0], m[1], m[0]] }; };
// Po powrocie bohater stoi przed wejściem, a pierwszy raz dostaje nagrodę za sekret.
function wyjdzZJaskini({ x, z, klucz }) {
  wejdzDoKrainy(postac.kraina);
  const kat = Math.atan2(-x, -z);
  postawBohatera(x + Math.sin(kat) * 3.6, z + Math.cos(kat) * 3.6, kat);
  Object.assign(widok, { x: bohater.x, z: bohater.z, y: bohater.y });
  const o = miejsce.sekrety.find((q) => q.klucz === klucz);
  if (o) odkryjSekret(o, "rzadki", 1.5);
}

// ---------- Mapa skarbu ----------

// Z tylu metrów można kopać i z tylu Iskra woła „Gorąco!”, więc jedno zawsze idzie z drugim.
const KOPANIE = 6;
// Kopczyk z krzyżem w miejscu skarbu. Widać go dopiero z bliska.
function ruszKopczyk(m, d) {
  if (miejsce.kopczyk && miejsce.kopczyk.skarb !== m) { miejsce.kopczyk.grupa.removeFromParent(); miejsce.kopczyk = null; }
  if (!m || m.kraina !== miejsce.kraina) return;
  if (!miejsce.kopczyk) {
    const b2 = new Bryla().dodaj(glaz(1.1, 7, 3), "#7a5636", [0, 0.05, 0], [], [1.25, 0.4, 1.25]), sw = new Bryla();
    for (const k of [0.785, -0.785]) sw.dodaj(kostka(1.7, 0.1, 0.3), "#ff5a3a", [0, 0.52, 0], [0, k, 0]);
    miejsce.kopczyk = { skarb: m, grupa: dodajBryle(b2, sw, m.x, m.z) };
  }
  miejsce.kopczyk.grupa.visible = d < 18;
}
function znajdzMapeSkarbu(tekst = "Na ziemi leżała zwinięta mapa.") {
  if (postac.mapaSkarbu || odlozonaPostac || miejsce.rodzaj !== "kraina") return;
  const p = dzikieMiejsce(Math.random);
  if (!p) return;
  postac.mapaSkarbu = { kraina: miejsce.kraina, x: p[0], z: p[1], bx: p[0] + (Math.random() - 0.5) * 22, bz: p[1] + (Math.random() - 0.5) * 22 };
  oglos("🗺️ Mapa skarbu", `${tekst} Skarb jest w czerwonym kręgu na mapie. Szukaj kopczyka z krzyżem.`);
}
function wykopSkarb() {
  const m = postac.mapaSkarbu, poziom = postac.poziom;
  postac.mapaSkarbu = null; postac.licznik.skarby = (postac.licznik.skarby || 0) + 1;
  rozprysnij(m.x, miejsce.wysokosc(m.x, m.z) + 0.3, m.z, "piasek", 40); zagrajDzwiek("skrzynia"); slup(m.x, m.z, "swiatlo", 1.2);
  polozLup(m, { zloto: 150 + poziom * 45 }); polozLup(m, { sprzet: losowyLup(poziom, null, Math.random() < 0.35 ? "epicki" : "rzadki") }); polozLup(m, { material: "klejnot", ile: 2 });
  oglos("Skarb wykopany!", "Ktoś go tu zostawił na czarną godzinę. Dziś jest twoja."); sprawdzOsiagniecia(); zapiszGre();
}

// ---------- Złoty chochlik ----------

// Nie walczy, tylko ucieka z workiem. Znika po 25 sekundach.
WYGLADY.chochlik = ["czlowiek", { szer: 5.2, skora: "#7ab84a", tunika: "#c8962a", spodnie: "#6a4a2a", glowa: "kaptur", czapka: "#ffd24a", oczy: "#ffef7a", plaszcz: "#d8a83a", wzrost: -9 }];
let chochlikOd = 160;
function ruszSekrety(dt) {
  if (miejsce.rodzaj !== "kraina" || odlozonaPostac) return;
  const m = postac.mapaSkarbu;
  if (m?.kraina === miejsce.kraina) {
    const d = odleglosc(m, bohater), stopien = d < KOPANIE ? 3 : d < 14 ? 2 : d < 26 ? 1 : 0;
    if (stopien > (m.stopien || 0)) iskraMowi(["", "Ciepło…", "Cieplej! Coś tu brzęczy.", "Gorąco! Kop, kop, kop!"][stopien]);
    m.stopien = stopien;
    if (d < 18) m.widziany = 1;
    ruszKopczyk(m, d);
  } else ruszKopczyk(null);
  if (!wBezpiecznym() && !podopieczny && !bohater.wWalce && (chochlikOd -= dt) <= 0) {
    chochlikOd = 200 + Math.random() * 200;
    const a = Math.random() * 6.3, x = bohater.x + Math.cos(a) * 9, z = bohater.z + Math.sin(a) * 9, s = miejsce.strefy.reduce((q, y) => (odleglosc(y, bohater) < odleglosc(q, bohater) ? y : q));
    if (wolneMiejsce(x, z, 1)) wypuscChochlika(x, z, s);
  }
}
function wypuscChochlika(x, z, s) {
  const w = dodajWroga(mieszkancy(s.id)[0], x, z, Math.max(1, Math.min(postac.poziom, s.poziom + 6)), { strefa: null });
  scena.remove(w.model.grupa); w.model = zbudujModel("chochlik", WYGLADY.chochlik, 0.8); scena.add(w.model.grupa);
  Object.assign(w, { nazwa: "Złoty chochlik", skala: 0.8, r: 0.5, zlodziej: 25, rola: null, cechy: [], maks: Math.round(w.maks * 1.6), stan: "goni", cel: bohater });
  w.zycie = w.maks;
  rozprysnij(x, w.y + 0.6, z, "swiatlo", 24); zagrajDzwiek("moneta"); oglos("Złoty chochlik!", "Łap go, zanim ucieknie z workiem złota!");
}
// Zastępuje zwykłą pogoń. Zwraca, jak szybko idzie.
function uciekaj(w, dt) {
  if ((w.zlodziej -= dt) <= 0) { rozprysnij(w.x, w.y + 0.6, w.z, "swiatlo", 20); napisNad(w, "hi hi hi!", "#ffe08a", 17); zglos("znika", w.nr); usunWroga(w); return 0; }
  if (Math.random() < dt * 4) rozprysnij(w.x, w.y + 0.5, w.z, "swiatlo", 2, 2);
  if (miejsce.mgla) return uciekajWLabiryncie(w, dt);
  const d = odleglosc(w, bohater);
  if (d > 13) { w.kat = katDo(w, bohater); return 0; }
  const kat = katDo(bohater, w) + Math.sin(w.zlodziej * 1.7) * 0.8;
  idzDo(w, { x: w.x + Math.sin(kat) * 5, z: w.z + Math.cos(kat) * 5 }, 5.2 * dt);
  return 1;
}

// ---------- Podróże ----------

const odwiedzStrefe = () => { const s = miejsce.strefy?.find((q) => odleglosc(q, bohater) < SWIAT.strefa); if (s && !postac.odwiedzone[s.id] && !odlozonaPostac) { postac.odwiedzone[s.id] = 1; oglos(LOCHY[s.id].nazwa, "Nowe miejsce na mapie. Możesz tu odtąd wracać jednym kliknięciem."); } };
function podrozuj(s) {
  const [x, z] = naDrodzeDo(s, Math.hypot(s.x, s.z) - SWIAT.strefa * 0.85);
  zamknijOkno(); zsiadz(); koniecLowienia();
  postawBohatera(x, z, Math.atan2(s.x, s.z)); Object.assign(widok, { x, z, y: bohater.y });
  rozprysnij(x, bohater.y + 0.8, z, "swiatlo", 26); zagrajDzwiek("unik");
}
