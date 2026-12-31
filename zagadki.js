// Zagadki w labiryntach: skarbiec za kratą (klucz, dźwignie albo płyty na czas) i piły jeżdżące w poprzek korytarzy.
// Skarbiec jest zawsze w ślepym zaułku, więc bez rozwiązania zagadki też da się przejść piętro. Wszystko wynika z ziarna wyprawy.
// wyprawa.zagadki: piętra, z których skarb jest już zabrany. miejsce.zagadka: obecna zagadka, miejsce.pily: piły.

const ZAGADKI = { szansa: 0.6, odPoziomu: 3, pily: 0.45, pilyOdPoziomu: 5, rana: 0.14, ranaWroga: 0.1, cierpliwosc: 45 }; // cierpliwosc: po ilu sekundach automat rezygnuje
const RODZAJE_ZAGADEK = {
  klucz: { ikona: "🗝️", kolor: "#ffd24a", nazwa: "Krata z zamkiem", iskra: "Krata jest zamknięta na klucz. Ktoś na tym piętrze musi go nosić.", co: "Potrzebny jest klucz. Nosi go klucznik na tym piętrze." },
  dzwignie: { ikona: "🕹️", kolor: "#7dc8ff", nazwa: "Trzy dźwignie", iskra: "Trzy dźwignie i trzy lampy. Pewnie muszą świecić wszystkie naraz.", co: "Krata otworzy się, gdy zapalą się wszystkie trzy lampy." },
  plyty: { ikona: "⬛", kolor: "#8affa8", nazwa: "Płyty na czas", iskra: "Te płyty zaraz odskakują. Musisz stanąć na wszystkich, zanim pierwsza wróci!", co: "Stań na wszystkich czterech płytach, zanim skończy się czas." },
};
RODZAJE_ZAGADEK.razem = { ikona: "🤝", kolor: "#ff9ad0", nazwa: "Wspólne płyty", iskra: "Te płyty nie zostają wciśnięte. Ktoś musi na nich stać. Najlepiej kilka osób naraz!", co: "Stańcie jednocześnie na różnych płytach i zostańcie tam przez chwilę." }; // tylko we wspólnym lochu
const LAMPY_DZWIGNI = [[0, 1], [1], [1, 2]]; // które lampy przełącza każda dźwignia
OSIAGNIECIA.lamiglowki = { ikona: "🧩", nazwa: "Tęga głowa", opis: "Otwórz 15 skarbców z zagadką jedną postacią", warunek: (p) => (p.licznik.zagadki || 0) >= 15 };

const siatkaBryly = (b2, material = MATERIAL) => { const g = b2.siatka(), s = new THREE.Mesh(g, material); s.castShadow = s.receiveShadow = material === MATERIAL; miejsce.doZwolnienia.push(g); return s; };

// ---------- Skarbiec za kratą ----------

// Odcinki korytarza między ślepą salą a jej jedyną sąsiadką, zaczynając od sąsiadki.
function korytarzDo(u, s) {
  const styka = (o, p) => Math.hypot(o[0] - p.x, o[1] - p.z) < 0.01 || Math.hypot(o[2] - p.x, o[3] - p.z) < 0.01, n = s.sasiedzi[0], reszta = u.odc.slice(u.sale.length);
  const prosty = reszta.find((o) => styka(o, s) && styka(o, n));
  if (prosty) return [prosty];
  const b2 = reszta.find((o) => styka(o, s)), koniecB = Math.hypot(b2[0] - s.x, b2[1] - s.z) < 0.01 ? { x: b2[2], z: b2[3] } : { x: b2[0], z: b2[1] };
  return [reszta.find((o) => o !== b2 && styka(o, koniecB) && styka(o, n)), b2];
}
function miejsceKraty(u, s) {
  const n = s.sasiedzi[0], k = korytarzDo(u, s), o = k[0], pokoj = u.odc[n.nr];
  if (!o) return null;
  const [qx, qz] = Math.hypot(o[0] - n.x, o[1] - n.z) < 0.01 ? [o[2], o[3]] : [o[0], o[1]], kat = Math.atan2(qx - n.x, qz - n.z), punkt = (d) => ({ x: n.x + Math.sin(kat) * d, z: n.z + Math.cos(kat) * d });
  let brzeg = 3;
  while (brzeg < 12 && odlegloscOdcinka(punkt(brzeg).x, punkt(brzeg).z, pokoj) < pokoj[4]) brzeg += 0.05;
  const p = punkt(brzeg + 0.5), obce = [...u.odc, ...(u.ukryta?.odc || [])].filter((x) => x !== pokoj && !k.includes(x));
  if (obce.some((x) => odlegloscOdcinka(p.x, p.z, x) < x[4] + 0.9) || [0.5, 1.6, 2.8].some((d) => !wolneMiejsce(punkt(brzeg - d).x, punkt(brzeg - d).z, 0.4))) return null;
  return { ...p, kat, szer: o[4], n, s, odc: [u.odc[s.nr], ...k], przed: punkt(brzeg - 1.6) };
}
const zaKrata = (s) => miejsce.zagadka?.s === s && !miejsce.zagadka.otwarta;
// Wolne punkty na pierścieniu sali, z dala od przejść, kraty i wszystkiego, co już tam stoi.
function punktyWSali(u, n, ile, los, odstep) {
  const p = [], zajete = [...u.slupy, u.wydarzenie, u.skrzynia, ...(u.ukryta ? [[u.ukryta.sciana.x, u.ukryta.sciana.z]] : [])];
  for (let i = 0; i < 300 && p.length < ile; i++) {
    const a = los() * 6.3, d = n.r * (0.5 + los() * 0.18), x = n.x + Math.sin(a) * d, z = n.z + Math.cos(a) * d;
    if (n.sasiedzi.every((q) => Math.abs(roznicaKatow(a, Math.atan2(q.x - n.x, q.z - n.z))) > 0.45) && wolneMiejsce(x, z, 0.9) && zajete.every(([q, w]) => Math.hypot(q - x, w - z) > 2.3) && p.every((q) => Math.hypot(q.x - x, q.z - z) > odstep)) p.push({ x, z });
  }
  return p.length === ile ? p : null;
}

function postawZagadke(u, poziom, t) {
  const los = losKomnaty(61), wymuszona = zasadaTygodnia("tartak");
  if (LOCHY[wyprawa.loch].poziom >= ZAGADKI.pilyOdPoziomu || wymuszona) postawPily(u, los, wymuszona);
  // Gość losuje tak samo jak gospodarz, ale o tym, czy zagadka jest i jaka, decyduje gospodarz.
  const g = goscLochu();
  if (los() > ZAGADKI.szansa || LOCHY[wyprawa.loch].poziom < ZAGADKI.odPoziomu || (g ? !Object.hasOwn(RODZAJE_ZAGADEK, wyprawa.zagadkaGospodarza) : wyprawa.zagadki?.includes(wyprawa.komnata))) return;
  const zWydarzeniem = (miejsce.wydarzenia || []).length ? u.wydarzenie : null;
  const kraty = u.slepe.filter((s) => !(t.skrzynia && s === u.naSkrzynie) && s.sasiedzi[0] !== u.koniec && !(zWydarzeniem && Math.hypot(zWydarzeniem[0] - s.x, zWydarzeniem[1] - s.z) < s.r)).map((s) => miejsceKraty(u, s)).filter(Boolean);
  if (!kraty.length) return;
  const k = zListy(kraty, los), dzwignie = punktyWSali(u, k.n, 3, los, 2.3), plyty = punktyWSali(u, k.n, 4, los, 3.1);
  const klucznicy = wrogowie.filter((w) => w.tlo && w.gromada && w.gromada !== "sala" + k.s.nr && w.gromada !== "sala" + k.n.nr);
  const rodzaje = [klucznicy.length && "klucz", dzwignie && "dzwignie", plyty && "plyty", plyty && dodatkowi() && "razem"].filter(Boolean);
  if (!rodzaje.length && !g) return;
  const losowana = los(), rodzaj = g ? wyprawa.zagadkaGospodarza : rodzaje[Math.floor(losowana * rodzaje.length)];
  if (rodzaj === "dzwignie" && !dzwignie || ["plyty", "razem"].includes(rodzaj) && !plyty) return;
  const z = miejsce.zagadka = { rodzaj, ...k, poziom }, r = RODZAJE_ZAGADEK[z.rodzaj];
  // Skarbiec znika z planu, więc nikt do niego nie wejdzie i nie zajrzy, dopóki krata stoi.
  for (const w of wrogowie.filter((x) => x.gromada === "sala" + k.s.nr)) usunWroga(w);
  // Skrzynia stoi w głębi, po przeciwnej stronie niż wejście.
  const [ax, az, bx, bz] = k.odc.at(-1), [ox, oz] = Math.hypot(ax - k.s.x, az - k.s.z) < 0.01 ? [bx, bz] : [ax, az], kat = Math.atan2(k.s.x - ox, k.s.z - oz);
  postawSkrzynie(k.s.x + Math.sin(kat) * k.s.r * 0.45, k.s.z + Math.cos(kat) * k.s.r * 0.45, { zagadka: true });
  z.skrzynia = skrzynie().at(-1);
  miejsce.odcinki = miejsce.odcinki.filter((o) => !k.odc.includes(o)); miejsce.wezly = przygotujWezly({ odc: miejsce.odcinki });
  zbudujKrate(z, r.kolor);
  if (z.rodzaj === "klucz") {
    const w = g ? null : z.klucznik = zListy(klucznicy, los), b2 = new Bryla();
    if (w) { w.nazwa = "Klucznik: " + PRZECIWNICY[w.id].nazwa; w.maks = Math.round(w.maks * 1.8); w.zycie = w.maks; }
    b2.dodaj(kolko(0.16, 0.05), r.kolor, [0, 0.3, 0]).dodaj(kostka(0.08, 0.42, 0.08), r.kolor, [0, -0.06, 0]).dodaj(kostka(0.2, 0.07, 0.07), r.kolor, [0.09, -0.22, 0]).dodaj(kostka(0.14, 0.07, 0.07), r.kolor, [0.07, -0.08, 0]);
    z.znak = siatkaBryly(b2, MATERIAL_SWIATLA); miejsce.grupa.add(z.znak);
    if (w) w.poSmierci = () => { z.klucz = true; z.znak.visible = false; zagrajDzwiek("moneta"); oglos("🗝️ Masz klucz!", "Pasuje do kraty na tym piętrze."); };
  }
  if (z.rodzaj === "dzwignie") {
    z.dzwignie = dzwignie.map((p, i) => {
      const b2 = new Bryla(), raczka = new Bryla(), l = new Bryla(), g = new THREE.Group();
      b2.dodaj(kostka(0.8, 0.5, 0.6), "#5a5668", [0, 0.25, 0]).dodaj(walec(0.07, 0.07, 1.9, 8), "#4a3a30", [0, 1.2, -0.42]).dodaj(walec(0.3, 0.16, 0.24, 10), "#3a3640", [0, 2.15, -0.42]);
      raczka.dodaj(walec(0.05, 0.06, 0.95, 8), "#8a8494", [0, 0.47, 0]).dodaj(kula(0.12), "#c04038", [0, 0.98, 0]);
      l.dodaj(kula(0.24), "#9adcff", [0, 2.38, -0.42], [], [1, 1.25, 1]);
      const r2 = siatkaBryly(raczka), l2 = siatkaBryly(l, MATERIAL_SWIATLA);
      r2.position.y = 0.45; g.add(siatkaBryly(b2), r2, l2); g.position.set(p.x, 0, p.z); g.rotation.y = katDo(p, k.n); miejsce.grupa.add(g); dodajPrzeszkode(p.x, p.z, 0.45);
      return { ...p, i, raczka: r2, lampa: l2, w: false };
    });
    // Zagadka powstaje od rozwiązania: świecą wszystkie lampy, a potem przestawiamy wybrane dźwignie.
    z.potrzebne = new Set(zListy([[0, 1], [0, 2], [1, 2], [0, 1, 2]], los)); z.lampy = [true, true, true];
    for (const i of z.potrzebne) for (const l of LAMPY_DZWIGNI[i]) z.lampy[l] = !z.lampy[l];
    pokazDzwignie(z);
  }
  if (z.rodzaj === "plyty" || z.rodzaj === "razem") {
    z.plyty = (z.rodzaj === "razem" ? plyty.slice(0, ogranicz(wyprawa.druzyna, 2, 3)) : plyty).map((p) => {
      const b2 = new Bryla(), s = new Bryla(), g = new THREE.Group();
      b2.dodaj(walec(0.95, 1.02, 0.14, 8), "#8a8698", [0, 0.07, 0]); s.dodaj(kolko(0.7, 0.05, Math.PI * 2, 16), r.kolor, [0, 0.16, 0], [Math.PI / 2, 0, 0]);
      const swieci = siatkaBryly(s, MATERIAL_SWIATLA); g.add(siatkaBryly(b2), swieci); g.position.set(p.x, 0.02, p.z); miejsce.grupa.add(g);
      return { ...p, grupa: g, swieci, w: false };
    });
    // Czas liczymy z najdłuższej z dróg „zawsze do najbliższej płyty”, żeby zawsze dało się zdążyć.
    const droga = (od) => { const zostaly = z.plyty.filter((x) => x !== od); let suma2 = 0, tu = od; while (zostaly.length) { zostaly.sort((x, y) => odleglosc(tu, x) - odleglosc(tu, y)); suma2 += odleglosc(tu, zostaly[0]); tu = zostaly.shift(); } return suma2; };
    z.naCzas = Math.max(...z.plyty.map(droga)) / RUCH.predkosc * 1.4 + 1.2; z.zostalo = 0;
    pokazPlyty(z);
  }
}
function zbudujKrate(z, kolor) {
  const g = new THREE.Group(), prety = new Bryla(), znak = new Bryla(), rama = new Bryla(), sz = z.szer + 0.35;
  for (let x = -sz; x <= sz + 0.01; x += sz / 5) prety.dodaj(walec(0.075, 0.075, 3.5, 8), "#4c4a58", [x, 1.75, 0]).dodaj(walec(0.001, 0.11, 0.3, 8), "#6a6878", [x, 3.62, 0]);
  for (const y of [0.7, 2, 3.1]) prety.dodaj(kostka(sz * 2 + 0.2, 0.14, 0.16), "#5c5868", [0, y, 0]);
  prety.dodaj(kostka(0.7, 0.7, 0.2), "#3c3846", [0, 1.65, 0.06]);
  for (const b2 of [-0.12, 0.17]) znak.dodaj(kula(0.17), kolor, [0, 1.7, b2]);
  for (const s of [-1, 1]) rama.dodaj(kostka(0.8, 4.2, 0.9), "#6a6478", [s * (sz + 0.4), 2.1, 0]);
  rama.dodaj(kostka(sz * 2 + 1.7, 0.6, 1), "#6a6478", [0, 4.2, 0]);
  const krata = new THREE.Group(); krata.add(siatkaBryly(prety), siatkaBryly(znak, MATERIAL_SWIATLA)); g.add(krata, siatkaBryly(rama));
  g.position.set(z.x, 0, z.z); g.rotation.y = z.kat; miejsce.grupa.add(g); z.krata = krata;
}
function pokazDzwignie(z) { z.dzwignie.forEach((d, i) => { d.lampa.scale.setScalar(z.lampy[i] ? 1 : 0.001); d.raczka.rotation.x = d.w ? 0.6 : -0.6; }); }
function pokazPlyty(z) { for (const p of z.plyty) { p.grupa.position.y = p.w ? -0.08 : 0.02; p.swieci.scale.setScalar(p.w ? 1 : 0.001); } }

function pociagnijDzwignie(z, d) {
  d.w = !d.w; if (!z.potrzebne.delete(d.i)) z.potrzebne.add(d.i);
  for (const l of LAMPY_DZWIGNI[d.i]) z.lampy[l] = !z.lampy[l];
  zagrajDzwiek("mocny"); pokazDzwignie(z);
  if (z.lampy.every(Boolean)) otworzKrate(z);
}
function otworzKrate(z) {
  if (z.otwarta) return;
  z.otwarta = true;
  if (prowadze()) (wyprawa.zagadki ||= []).push(wyprawa.komnata);
  miejsce.odcinki = [...miejsce.odcinki, ...z.odc]; miejsce.wezly = przygotujWezly({ odc: miejsce.odcinki });
  przygotujMgle();
  zagrajDzwiek("skrzynia"); wstrzasnij(0.25); rozprysnij(z.x, 0.4, z.z, "ziemia", 24, 4);
  oglos("Krata się otwiera!", "Skarbiec stoi otworem.");
}
function otworzSkarbiec(s) {
  const { loch, rozmiar } = wyprawa, poziom = poziomNagrody(miejsce.zagadka.poziom), { ranga } = ROZMIARY[rozmiar], gdzie = { x: s.x, z: s.z };
  s.otwarta = true; s.kat = 0;
  polozLup(gdzie, { sprzet: losowyLup(poziom, loch, Math.random() < 0.4 ? "epicki" : "rzadki", ranga) });
  polozLup(gdzie, { sprzet: losowyLup(poziom, loch, "rzadki", ranga) });
  for (let i = 0; i < 4; i++) polozLup(gdzie, { zloto: Math.round((3 + poziom * 1.3) * 5) });
  polozLup(gdzie, { material: SUROWCE_LOCHOW[loch], ile: 3 }); polozLup(gdzie, { mikstura: 1 });
  slup(s.x, s.z, "swiatlo", 1.3); zagrajDzwiek("skrzynia");
  postac.licznik.zagadki = (postac.licznik.zagadki || 0) + 1;
  (wyprawa.zagadki ||= []).push(wyprawa.komnata);
  if (postac.trwa) postac.trwa.zagadki = [...wyprawa.zagadki];
  sprawdzOsiagniecia(); zapiszGre();
}

function ruszZagadke(dt) {
  ruszPily(dt);
  const z = miejsce.zagadka;
  if (!z) return;
  if (!z.widziana && widoczne(z.przed) && odleglosc(z, bohater) < 13) { z.widziana = true; iskraMowi(RODZAJE_ZAGADEK[z.rodzaj].iskra); dziennik(`${RODZAJE_ZAGADEK[z.rodzaj].ikona} Za kratą widać skrzynię. ${RODZAJE_ZAGADEK[z.rodzaj].co}`, "#ffd8a0"); }
  if (z.otwarta) { if (z.krata.position.y > -3.95) z.krata.position.y = Math.max(-3.95, z.krata.position.y - dt * 3.2); return; }
  if (z.klucznik && !z.klucz) { const w = z.klucznik; z.znak.visible = !w.martwy && widoczne(w); z.znak.position.set(w.x, w.y + 2.5 * w.skala + 0.3 + Math.sin(czasGry * 3) * 0.1, w.z); z.znak.rotation.y += dt * 2; }
  if (!z.plyty) return;
  if (z.rodzaj === "razem") {
    if (!goscLochu()) ruszPlytyRazem(z, dt);
    if (z.potrzeba > 1 && !(z.mowi > czasGry) && z.plyty.some((p) => odleglosc(p, bohater) < 1.05)) { z.mowi = czasGry + 2.5; napisNad(bohater, `Płyty: ${z.plyty.filter((p) => p.w).length} z ${z.potrzeba}`, "#ff9ad0", 17); }
    return;
  }
  if (z.zostalo > 0) {
    const przed = Math.ceil(z.zostalo);
    z.zostalo -= dt;
    if (goscLochu()) z.zostalo = Math.max(0.01, z.zostalo); // koniec czasu ogłasza gospodarz
    if (z.zostalo <= 0) { for (const p of z.plyty) p.w = false; pokazPlyty(z); zagrajDzwiek("bol"); napisNad(bohater, "Płyty wróciły", "#ff9a8a", 16); }
    else if (Math.ceil(z.zostalo) < przed) napisNad(bohater, String(Math.ceil(z.zostalo)), "#8affa8", 18);
  }
  if (goscLochu()) return;
  const na = z.plyty.find((p) => !p.w && naPlycie(p).length);
  if (!na) return;
  if (z.zostalo <= 0) z.zostalo = z.naCzas;
  na.w = true; zagrajDzwiek("moneta"); pierscien(na.x, na.z, 1.6, "swiatlo"); pokazPlyty(z);
  if (z.plyty.every((p) => p.w)) { z.zostalo = 0; otworzKrate(z); }
}
function zagadkaObok() {
  const z = miejsce.zagadka;
  if (!z || z.otwarta) return null;
  const d = z.dzwignie?.find((x) => odleglosc(x, bohater) < 2);
  if (d) return { opis: "Pociągnij dźwignię", zrob: () => zrobNaPietrze("dzwignia", d.i) };
  if (odleglosc(z, bohater) > 3) return null;
  if (z.klucz) return { opis: "Otwórz kratę kluczem", zrob: () => zrobNaPietrze("krata") };
  return { opis: "Obejrzyj kratę", zrob: () => dziennik(`${RODZAJE_ZAGADEK[z.rodzaj].ikona} ${RODZAJE_ZAGADEK[z.rodzaj].co}`, "#ffd8a0") };
}
// Dokąd ma iść automat, żeby rozwiązać zagadkę. zrob: co robi na miejscu.
function zagadkaAutomatu(dt) {
  const z = miejsce.zagadka;
  if (!z || !z.widziana || z.skrzynia.otwarta || (z.trudAutomatu || 0) > ZAGADKI.cierpliwosc) return null;
  const cel2 = z.otwarta ? { x: z.skrzynia.x, z: z.skrzynia.z } : z.klucz ? { ...z.przed, blisko: 2, zrob: () => zrobNaPietrze("krata") }
    : z.dzwignie ? (() => { const d = z.dzwignie[[...z.potrzebne][0]]; return { x: d.x, z: d.z, blisko: 1.9, zrob: () => { if (!(z.ciagnalem > czasGry)) { z.ciagnalem = czasGry + 0.7; zrobNaPietrze("dzwignia", d.i); } } }; })()
      : z.rodzaj === "razem" ? (() => { const wolne = z.plyty.filter((p) => !wLochuZeMna().some((o) => odleglosc(o, p) < 1.3)).sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater))[0]; return wolne ? { x: wolne.x, z: wolne.z } : null; })()
      : z.plyty ? (([p]) => ({ x: p.x, z: p.z }))(z.plyty.filter((x) => !x.w).sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater))) : null;
  if (cel2) z.trudAutomatu = (z.trudAutomatu || 0) + dt;
  return cel2;
}

// ---------- Piły ----------

function postawPily(u, los, wszedzie) {
  if (!wszedzie && los() > ZAGADKI.pily) return;
  const miejsca = [];
  for (const o of u.odc.slice(u.sale.length)) {
    const [x1, z1, x2, z2, r] = o, dl = Math.hypot(x2 - x1, z2 - z1);
    let naj = null;
    for (let i = 4; i <= 16; i++) {
      const x = x1 + (x2 - x1) * i / 20, z = z1 + (z2 - z1) * i / 20, luz = Math.min(...u.odc.filter((q) => q !== o).map((q) => odlegloscOdcinka(x, z, q) - q[4]), ...(u.ukryta ? [Math.hypot(x - u.ukryta.sciana.x, z - u.ukryta.sciana.z) - 3] : []));
      if (luz > (naj?.luz ?? 0.7)) naj = { x, z, luz };
    }
    if (!naj || dl <= 5) continue;
    const kat = Math.atan2(x2 - x1, z2 - z1), zasieg = r - 0.6;
    // Na torze piły nie może stać kolumna ani sprzęt.
    if ([-1, -0.6, -0.3, 0, 0.3, 0.6, 1].every((t) => wolneMiejsce(naj.x + Math.cos(kat) * zasieg * t, naj.z - Math.sin(kat) * zasieg * t, 0.4))) miejsca.push({ x: naj.x, z: naj.z, kat, zasieg });
  }
  miejsce.pily = [];
  for (let i = wszedzie ? 5 : 1 + Math.floor(los() * 2); i > 0 && miejsca.length; i--) {
    const p = miejsca.splice(Math.floor(los() * miejsca.length), 1)[0], b2 = new Bryla(), rowek = new Bryla(), g = new THREE.Group();
    b2.dodaj(walec(0.85, 0.85, 0.07, 26), "#8a909c", [], [0, 0, Math.PI / 2]).dodaj(walec(0.24, 0.24, 0.16, 12), "#5a4a3a", [], [0, 0, Math.PI / 2]);
    for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7; b2.dodaj(deska(0.05, 0.24, 0.16), "#d4d8e0", [0, Math.cos(a) * 0.9, Math.sin(a) * 0.9], [a + 0.5, 0, 0]); }
    rowek.dodaj(deska(2 * p.zasieg + 1.2, 0.04, 0.2), "#17131a", [0, 0.03, 0]);
    p.tarcza = siatkaBryly(b2); p.tarcza.rotation.y = Math.PI / 2; g.add(p.tarcza, siatkaBryly(rowek)); g.position.set(p.x, 0, p.z); g.rotation.y = p.kat; miejsce.grupa.add(g);
    miejsce.pily.push(Object.assign(p, { faza: los() * 6.3, tempo: 2.1 + los() * 0.5, od: 0 }));
  }
}
const bokPily = (p, za = 0) => Math.sin((czasGry + za) * p.tempo + p.faza) * p.zasieg;
// Położenie rzeczy względem piły: wzdłuż korytarza i w poprzek.
const wzgledemPily = (p, o) => { const dx = o.x - p.x, dz = o.z - p.z; return [dx * Math.sin(p.kat) + dz * Math.cos(p.kat), dx * Math.cos(p.kat) - dz * Math.sin(p.kat)]; };
function ruszPily(dt) {
  for (const p of miejsce.pily || []) {
    const bok = bokPily(p), dotyka = (o, r) => { const [w, d] = wzgledemPily(p, o); return Math.hypot(Math.max(0, Math.abs(w) - 0.1), Math.max(0, Math.abs(d - bok) - 0.75)) < r; };
    p.tarcza.position.set(bok, 0.28, 0); p.tarcza.rotation.x += dt * 14; p.od -= dt;
    if (odleglosc(p, bohater) > 30) continue;
    // Rani mocno, ale nigdy nie dobija.
    if (p.od <= 0 && !bohater.martwy && dotyka(bohater, bohater.r * 0.7)) { p.od = 0.9; zranBohatera(Math.min(maksZycie() * ZAGADKI.rana, bohater.zycie * 0.5) / Math.max(0.1, 1 - pancerz()), null, "piła"); }
    if (!goscLochu()) for (const w of [...wrogowie]) if (!w.martwy && !(w.pilaOd > czasGry) && dotyka(w, w.r * 0.7)) { w.pilaOd = czasGry + 1.2; zran(w, Math.max(1, w.maks * ZAGADKI.ranaWroga), "#d4d8e0", false, true); }
  }
}
// Automat czeka przed piłą, aż będzie daleko od miejsca, w które idzie.
function uwazajNaPily(ruch) {
  if (!ruch[0] && !ruch[1]) return ruch;
  for (const p of miejsce.pily || []) {
    const [tu, bok] = wzgledemPily(p, bohater), [dalej] = wzgledemPily(p, { x: bohater.x + ruch[0] * 1.6, z: bohater.z + ruch[1] * 1.6 });
    if (Math.abs(tu) < 0.95 || Math.abs(tu) > 2.6 || Math.abs(dalej) >= Math.abs(tu) || Math.abs(bok) > p.zasieg + 1) continue;
    if ([0.1, 0.22, 0.34].some((s) => Math.abs(bokPily(p, s) - bok) < 1.35)) { p.czeka = (p.czeka || 0) + 1; if (p.czeka < 200) { postoj.od = czasGry; return [0, 0]; } }
    else p.czeka = 0;
  }
  return ruch;
}
