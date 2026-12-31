// Piętra o innym kształcie (most, winda, wagonik, igrzyska) i rzadkie niespodzianki (kuchnia goblinów, targ potworów, lustro).
// Działają w zwykłych lochach i Koszmarze dla jednej osoby. Rodzaj piętra zależy tylko od ziarna wyprawy (osobliwoscPietra).
// miejsce.osobliwosc: { rodzaj, t, poziom, sila, fala, koniec, … }. Dopóki nie ma „koniec”, przejście się nie otworzy.

const OSOBLIWOSCI = {
  most: { ikona: "🌉", nazwa: "Most nad przepaścią", opis: "Z drugiej strony toczą głazy. Schodź im z drogi, a zmiotą też wrogów.", nagroda: 1.2,
    uklad: { odc: [[0, 34, 0, 34, 8], [0, 34, 0, -34, 4.4], [0, 0, 0, 0, 7], [0, -36, 0, -36, 10]], most: [0, 1, 2, 3], we: [0, 37], wy: [0, -41], grupy: [[0, 0], [0, -34]], skrzynia: [-6, -36], wydarzenie: [5, 34], slupy: [] } },
  winda: { ikona: "🛗", nazwa: "Stara winda", opis: "Jedzie w górę. Na każdym poziomie ktoś chce wsiąść.", nagroda: 1.3, pusto: true, bok: 13, fale: 3,
    uklad: { odc: [[0, 0, 0, 0, 13]], most: [0], bezWody: true, we: [0, 8], wy: [0, -9], grupy: [[0, 0]], skrzynia: [-8, 0], wydarzenie: [8, 0], slupy: [] } },
  wagonik: { ikona: "🛒", nazwa: "Przejażdżka wagonikiem", opis: "Trzymaj się! Uważaj na belki, a wrogowie wskakują w biegu.", nagroda: 1.3, pusto: true, fale: 5,
    uklad: { odc: [[-9, 0, 9, 0, 4.6]], most: [0], bezWody: true, we: [-8, 0], wy: [9, 0], grupy: [[0, 0]], skrzynia: [-2, -2], wydarzenie: [4, 2], slupy: [] } },
  igrzyska: { ikona: "🏟️", nazwa: "Igrzyska potworów", opis: "Pełne trybuny. Po każdej walce możesz odejść z nagrodą albo zaryzykować dalej.", pusto: true, fale: 4, uklad: "arena" },
  kuchnia: { ikona: "👨‍🍳", nazwa: "Kuchnia goblinów", opis: "Pachnie całkiem nieźle. Kucharz nie lubi gości.", pusto: true, rzadkie: true, uklad: "sala" },
  targ: { ikona: "🎪", nazwa: "Targ potworów", opis: "Dziś nikt nie walczy. Rozejrzyj się, zjedz coś i idź dalej.", pusto: true, rzadkie: true, uklad: "sala" },
  lustro: { ikona: "🪞", nazwa: "Lustrzana sala", opis: "Ktoś po drugiej stronie zna wszystkie twoje ruchy.", pusto: true, rzadkie: true, uklad: "sala" },
};
Object.assign(RODZAJE_KOMNAT, OSOBLIWOSCI);
const NIEZWYKLE = { odLochow: 2, szansa: 0.65, rzadkieOd: 4, rzadkie: 0.1, przerwaGlazow: 3.6, przerwaBelek: 5.5 };
OSIAGNIECIA.osobliwosci = { ikona: "🎠", nazwa: "Gdzie ja jestem?", opis: "Odwiedź wszystkie siedem niezwykłych pięter jedną postacią", warunek: (p) => Object.keys(OSOBLIWOSCI).every((id) => p.osobliwosci?.[id]) };

// Niespodzianka trafia się najwyżej raz na wyprawę i ma pierwszeństwo przed przygodą.
const nadajeSie = (nr) => nr > 0 && nr % 5 !== 2 && nr % 5 !== 4 && nr < ileKomnat() - 1;
function niespodziankaPietra(nr = wyprawa.komnata) {
  if (!zwyklaDroga() || rozneLochy() < NIEZWYKLE.rzadkieOd || !nadajeSie(nr)) return null;
  const los = losowanie(wyprawa.ziarno * 31 + 7); los();
  if (los() >= NIEZWYKLE.rzadkie) return null;
  const pietra = Array.from({ length: ileKomnat() }, (_, i) => i).filter(nadajeSie);
  return zListy(pietra, los) === nr ? zListy(Object.keys(OSOBLIWOSCI).filter((id) => OSOBLIWOSCI[id].rzadkie), los) : null;
}
function osobliwoscPietra(nr = wyprawa.komnata) {
  const rzadka = niespodziankaPietra(nr);
  if (rzadka) return rzadka;
  if (!zwyklaDroga() || rozneLochy() < NIEZWYKLE.odLochow || !nadajeSie(nr) || (nr + wyprawa.ziarno) % 3) return null;
  const los = losowanie(wyprawa.ziarno * 53 + 11), ksztalty = Object.keys(OSOBLIWOSCI).filter((id) => !OSOBLIWOSCI[id].rzadkie), od = Math.floor(los() * ksztalty.length);
  return losowanie(wyprawa.ziarno * 13 + nr * 97)() < NIEZWYKLE.szansa ? ksztalty[(od + Math.floor(nr / 3)) % ksztalty.length] : null;
}
const osobliwoscSkonczona = () => !miejsce.osobliwosc || miejsce.osobliwosc.koniec;

// ---------- Budowa ----------

function urzadzOsobliwosc(rodzaj, u, poziom, sila) {
  if (!OSOBLIWOSCI[rodzaj]) return;
  const o = miejsce.osobliwosc = { rodzaj, t: 0, poziom, sila, fala: 0, przerwa: 2.5, tlo: [], punkty: [], koniec: ["most", "targ"].includes(rodzaj),
    rana: { nazwa: OSOBLIWOSCI[rodzaj].nazwa, sila: liczbyWroga(mieszkancy(wyprawa.loch)[1], poziom, "sredni", sila).atak * mnoznikWrogow("atak") * mnoznikZakladu("atak"), wsciekly: 1, martwy: 1, x: 0, z: 0 } };
  (postac.osobliwosci ||= {})[rodzaj] = 1; sprawdzOsiagniecia();
  BUDOWA_OSOBLIWOSCI[rodzaj]?.(o, u, losKomnaty(71));
}
function dodajTlo(b2, swiatlo) {
  const g = new THREE.Group(); g.add(siatkaBryly(b2)); if (swiatlo) g.add(siatkaBryly(swiatlo, MATERIAL_SWIATLA));
  miejsce.grupa.add(g); return g;
}
const kamienLochu = (los) => barwa(LOCHY[wyprawa.loch].podloga, "#2a2634", 0.35).multiplyScalar(0.75 + los() * 0.45).getStyle();
const BUDOWA_OSOBLIWOSCI = {
  // Szyb windy: pierścienie muru pod platformą zjeżdżają w dół, więc platforma wydaje się jechać w górę.
  winda: (o, u, los) => {
    for (let i = 0; i < 6; i++) {
      const b2 = new Bryla(), s = new Bryla();
      for (let k = 0; k < 26; k++) { const a = k * Math.PI / 13 + i * 0.12; b2.dodaj(kostka(4.6, 1.5, 1.6), kamienLochu(los), [Math.sin(a) * 18.5, 0, Math.cos(a) * 18.5], [0, a, 0]); }
      for (let k = 0; k < 4; k++) { const a = k * 1.57 + i * 0.7; s.dodaj(kula(0.4), MOTYWY[wyprawa.loch].pochodnie, [Math.sin(a) * 17.2, 0.4, Math.cos(a) * 17.2]); }
      o.tlo.push(dodajTlo(b2, s));
    }
    const l = new Bryla();
    for (const k of [0, 1, 2, 3]) { const a = k * 1.57 + 0.78; l.dodaj(walec(0.14, 0.14, 26, 6), "#4a4650", [Math.sin(a) * 13.6, -13, Math.cos(a) * 13.6]); }
    dodajTlo(l);
  },
  // Wagonik: tory, podpory i skały pędzą obok platformy.
  wagonik: (o, u, los) => {
    for (let i = 0; i < 9; i++) {
      const b2 = new Bryla(), s = new Bryla();
      for (let k = 0; k < 5; k++) b2.dodaj(kostka(0.5, 0.3, 13), "#6a4a30", [k * 2, -1.3, 0]);
      for (const z of [-3, 3]) b2.dodaj(kostka(10, 0.25, 0.3), "#8a8a98", [4, -1.05, z]).dodaj(kostka(0.7, 9, 0.7), "#5a3e28", [0, -6, z]);
      for (let k = 0; k < 5; k++) { const bok = los() < 0.5 ? -1 : 1, d = 11 + los() * 14; b2.dodaj(glaz(1.2 + los() * 2.2, k + i, 3), kamienLochu(los), [los() * 10, -4 + los() * 3.4, bok * d], [0, los() * 6, 0], [1, 1.6, 1]); }
      s.dodaj(kula(0.35), MOTYWY[wyprawa.loch].pochodnie, [0, 0.6, -8.4]); b2.dodaj(kostka(0.3, 3, 0.3), "#5a3e28", [0, -1, -8.4]);
      const g = dodajTlo(b2, s); g.position.x = i * 10 - 45; o.tlo.push(g);
    }
    const k = new Bryla();
    for (const x of [-9, 0, 9]) for (const z of [-4.2, 4.2]) k.dodaj(walec(1.1, 1.1, 0.4, 14), "#5a5a68", [x, -0.8, z], [Math.PI / 2, 0, 0]);
    dodajTlo(k);
  },
  igrzyska: (o, u, los) => {
    const barwy = ["#8ac04a", "#c06a5a", "#d8d0b8", "#8a6ab0", "#5a9a8a", "#c0a050"];
    for (let i = 0; i < 4; i++) {
      const b2 = new Bryla();
      for (let k = 0; k < 24; k++) {
        const a = (k * 4 + i) * Math.PI / 48 + los() * 0.02, rzad = k % 3, r = 25.6 + rzad * 1.8, y = 3.1 + rzad * 1.1, kolor = zListy(barwy, los), x = Math.sin(a) * r, z = Math.cos(a) * r;
        b2.dodaj(walec(0.32, 0.48, 1, 7), kolor, [x, y + 0.5, z]).dodaj(kula(0.36), barwa(kolor, "#ffffff", 0.25).getStyle(), [x, y + 1.3, z]);
        for (const q of [-1, 1]) b2.dodaj(walec(0.09, 0.09, 0.8, 5), kolor, [x + Math.cos(a) * 0.45 * q, y + 1.4, z - Math.sin(a) * 0.45 * q]);
      }
      o.tlo.push(dodajTlo(b2));
    }
    const t = new Bryla();
    for (let rzad = 0; rzad < 3; rzad++) for (let k = 0; k < 40; k++) { const a = k * Math.PI / 20; t.dodaj(kostka(4.4, 3.1 + rzad * 1.1, 1.8), kamienLochu(los), [Math.sin(a) * (25.6 + rzad * 1.8), (3.1 + rzad * 1.1) / 2, Math.cos(a) * (25.6 + rzad * 1.8)], [0, a, 0]); }
    dodajTlo(t);
  },
  kuchnia: (o, u, los) => {
    const b2 = new Bryla(), s = new Bryla();
    b2.dodaj(walec(1.7, 1.2, 1.5, 14), "#3a3a46", [0, 1, -5]).dodaj(walec(0.12, 0.12, 2.6, 6), "#7a5a3a", [0.6, 2.2, -5], [0, 0, 0.5]);
    s.dodaj(walec(1.5, 1.5, 0.1, 14), "#ffb84a", [0, 1.7, -5]);
    for (let i = 0; i < 7; i++) s.dodaj(kula(0.24), "#ff7a2a", [Math.cos(i * 0.9) * 1.3, 0.2, -5 + Math.sin(i * 0.9) * 1.3]);
    for (const [x, z] of [[-8, -1], [8, -1], [-6, 6], [6, 6]]) {
      b2.dodaj(kostka(3.4, 0.2, 1.7), "#8a5f3a", [x, 1, z]);
      for (const q of [-1.4, 1.4]) b2.dodaj(kostka(0.2, 1, 1.4), "#6a4528", [x + q, 0.5, z]);
      for (let i = 0; i < 4; i++) { const p = [x - 1.2 + i * 0.8, 1.25, z + (los() - 0.5) * 0.9]; i % 2 ? b2.dodaj(kula(0.24), zListy(["#c8503a", "#d8a040", "#7ab04a"], los), p) : b2.dodaj(walec(0.28, 0.2, 0.3, 9), "#e0d4bc", p); }
      dodajPrzeszkode(x, z, 1.4);
    }
    dodajTlo(b2, s); dodajPrzeszkode(0, -5, 1.7);
    for (let i = 0; i < 5; i++) { const a = i * 1.25, w = dodajWroga("goblin", Math.cos(a) * 5, -5 + Math.sin(a) * 5 + 2, o.poziom, { sila: o.sila }); w.nazwa = "Kuchcik"; wypchnij(w, 0.8); }
    const szef = dodajWroga("goblin", 0, -1.5, o.poziom, { rodzaj: "elita", sila: o.sila }); szef.nazwa = "Kucharz Chochla";
    o.punkty.push({ x: 0, z: -5, zasieg: 3.6, ikona: "🍲", opis: "Zajrzyj do kotła", kiedy: () => o.koniec && !o.zjedzone, zrob: () => rozmowaKotla(o) });
  },
  targ: (o, u, los) => {
    const m = mieszkancy(wyprawa.loch), stragany = [[-10, -1, "#a83a4a"], [10, -1, "#3a6aa8"], [0, -7, "#5a9a4a"]], kto = [m[1], m[0], "goblin"];
    stragany.forEach(([x, z, plotno], i) => {
      const b2 = new Bryla(), s = new Bryla();
      b2.dodaj(kostka(3.6, 1, 1.3), "#8a5f3a", [0, 0.5, 1]);
      for (const p of [-1.7, 1.7]) b2.dodaj(walec(0.08, 0.08, 3, 6), "#6a4528", [p, 1.5, 0.4]);
      for (let k = 0; k < 6; k++) b2.dodaj(kostka(0.64, 0.1, 2.4), k % 2 ? "#f0e8d8" : plotno, [k * 0.64 - 1.6, 3, 0.6], [0.25, 0, 0]);
      for (let k = 0; k < 4; k++) s.dodaj(kula(0.16), "#ffd88a", [k * 0.9 - 1.35, 2.75, 1.7]);
      const g = dodajTlo(b2, s); g.position.set(x, 0, z); dodajPrzeszkode(x, z + 0.6, 1.8);
      postawGoscia(o, kto[i], x, z - 1.2, 0, 1);
    });
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = 6 + los() * 2; postawGoscia(o, zListy(m.slice(0, 2), los), Math.cos(a) * r, 5 + Math.sin(a) * r * 0.7, los() * 6, 0.8 + los() * 0.25); }
    const p = (nr, ikona, opis, zrob) => o.punkty.push({ x: stragany[nr][0], z: stragany[nr][1] + 1.6, zasieg: 3.4, ikona, opis, zrob });
    p(0, "🛒", "Porozmawiaj: Handlarz bez twarzy", () => rozmowaWedrowca(o.handlarz ||= { poziom: o.poziom }));
    p(1, "🔁", "Porozmawiaj: Zamieniacz", () => rozmowaZamiany(o));
    p(2, "🥘", "Porozmawiaj: Ciotka Łycha", () => rozmowaCiotki(o));
  },
  lustro: (o, u, los) => {
    o.lustra = [];
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + 0.39, x = Math.sin(a) * 18.6, z = Math.cos(a) * 18.6, b2 = new Bryla(), s = new Bryla();
      b2.dodaj(kostka(3.4, 5, 0.3), "#b89a4a", [0, 2.5, 0]); s.dodaj(kostka(2.8, 4.4, 0.1), "#9ac8e8", [0, 2.5, -0.2]);
      const g = dodajTlo(b2, s); g.position.set(x, 0, z); g.rotation.y = a; o.lustra.push({ x: Math.sin(a) * 15.5, z: Math.cos(a) * 15.5 });
    }
    o.odbicie = postawOdbicie(o, 0, -6, "elita", o.sila * 1.15); o.faza = 0;
  },
};
function postawGoscia(o, id, x, z, kat, skala) {
  const m = zbudujModel(id, WYGLADY[id], skala * (PRZECIWNICY[id].rozmiar || 1));
  m.grupa.position.set(x, 0, z); m.grupa.rotation.y = kat; miejsce.grupa.add(m.grupa); (o.goscie ||= []).push({ m, x, z, kat }); dodajPrzeszkode(x, z, 0.6);
}
function postawOdbicie(o, x, z, rodzaj, sila) {
  const w = dodajWroga(mieszkancy(wyprawa.loch)[1], x, z, o.poziom, { rodzaj, sila }), elita = rodzaj === "elita";
  scena.remove(w.model.grupa); w.model = modelBohatera(postac, elita ? 1.15 : 0.9); scena.add(w.model.grupa);
  Object.assign(w, { nazwa: elita ? `Odbicie: ${postac.imie}` : "Odłamek odbicia", sztuczki: CIOSY_BOHATERA[postac.klasa], zDystansu: klasa().zasieg > 5, skala: elita ? 1.15 : 0.9, r: 0.6, cechy: [], rola: null, bezLupow: true, odbicie: true });
  return w;
}

// ---------- Ruch ----------

// Fala wrogów wchodzi z brzegów platformy.
function wpuscFale(o, ids, od, opcje = {}) {
  ids.forEach((id, i) => {
    const a = i * 6.28 / ids.length + o.fala, x = Math.sin(a) * od[0], z = Math.cos(a) * od[1], w = dodajWroga(id, x, z, o.poziom, { sila: o.sila, ...(i ? {} : opcje) });
    wypchnij(w, 0.7); w.domX = w.x; w.domZ = w.z; rozprysnij(w.x, 0.7, w.z, "dym", 14); rozzlosc(w, bohater);
  });
  zagrajDzwiek("sztuczka");
}
function skonczOsobliwosc(o, tytul, opis, jakosc, skrzynia = true) {
  o.koniec = true;
  const [x, z] = miejsce.plan.wy;
  if (jakosc) polozLup({ x: x * 0.6, z: z * 0.6 }, { sprzet: losowyLup(poziomNagrody(o.poziom), wyprawa.loch, jakosc, ROZMIARY[wyprawa.rozmiar].ranga) });
  if (skrzynia) wreczSkrzynie(opis); else oglos(tytul, opis);
  odswiezZadania();
}
const wrogowieZyja = () => wrogowie.some((w) => !w.martwy);
function trafieniToczacym(o, x, z, r, kat, sila, opis) {
  if (!bohater.martwy && Math.hypot(bohater.x - x, bohater.z - z) < r + bohater.r && czasGry - (o.trafil ?? -9) > 0.8) {
    o.trafil = czasGry; zranBohatera(o.rana.sila * sila, null, opis);
    if (bohater.nietykalny <= 0) { bohater.x += Math.sin(kat) * 1.6; bohater.z += Math.cos(kat) * 1.6; wypchnij(bohater, bohater.r); }
  }
  for (const w of wrogowWokol(x, z, r)) if (czasGry - (w.toczony ?? -9) > 1) { w.toczony = czasGry; zran(w, Math.max(1, w.maks * (w.rodzaj === "elita" ? 0.12 : 0.3)), "#ffe0a0", false, true); w.pchX = Math.sin(kat) * 8; w.pchZ = Math.cos(kat) * 8; }
}
const RUCH_OSOBLIWOSCI = {
  most: (o, dt) => {
    o.przerwa -= dt; o.glazy ||= [];
    if (o.przerwa <= 0 && wyprawa.stan === "walka" && bohater.z > -26) {
      o.przerwa = NIEZWYKLE.przerwaGlazow + Math.random() * 1.5;
      const b2 = new Bryla(); b2.dodaj(glaz(1.35, losuj(0, 5), 3), barwa(LOCHY[wyprawa.loch].podloga, "#8a8494", 0.5).getStyle(), [0, 0, 0]);
      const x = losowy([-2.7, 0, 2.7]), g = dodajTlo(b2), slad = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 26).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ff5a3a", transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false }));
      miejsce.grupa.add(slad); miejsce.doZwolnienia.push(slad.geometry, slad.material); zagrajDzwiek("mocny");
      // Głaz rusza tuż poza ekranem, więc czerwony ślad widać na długo przed nim.
      o.glazy.push({ x, z: Math.max(-30, bohater.z - 24), g, slad });
    }
    for (const k of [...o.glazy]) {
      k.z += 9.5 * dt; k.g.position.set(k.x, 1.2, k.z); k.g.rotation.x += 7 * dt; k.slad.position.set(k.x, 0.12, k.z + 13);
      if (Math.random() < dt * 14) czastka(k.x, 0.3, k.z - 1, Math.random() - 0.5, 1.5, -1, "#c8b8a0", 0.6, 3);
      trafieniToczacym(o, k.x, k.z, 1.25, 0, 1.3, "Toczący się głaz");
      if (k.z > 31) { rozprysnij(k.x, 1, k.z, "ziemia", 22, 6); miejsce.grupa.remove(k.g, k.slad); o.glazy.splice(o.glazy.indexOf(k), 1); }
    }
  },
  winda: (o, dt) => {
    const jedzie = !wrogowieZyja() && !o.koniec;
    o.v = (o.v || 0) + ((jedzie ? 7 : 0) - (o.v || 0)) * Math.min(1, dt * 2.5); o.droga = (o.droga || 0) + o.v * dt;
    o.tlo.forEach((g, i) => { g.position.y = -1.6 - (((i * 3 - 1 + o.droga) % 18) + 18) % 18; });
    if (!jedzie) return;
    if (o.v > 5 && Math.random() < dt * 3) wstrzasnij(0.08);
    if ((o.przerwa -= dt) > 0) return;
    if (o.fala >= OSOBLIWOSCI.winda.fale) return skonczOsobliwosc(o, "Ostatni poziom", "Winda staje na samej górze.");
    const m = skladPietra(), silny = m[2] || m[1];
    o.fala++; o.przerwa = 3.2; odswiezZadania(); oglos(`🛗 Poziom ${o.fala} z ${OSOBLIWOSCI.winda.fale}`, o.fala === 3 ? "Ktoś ciężki wsiada." : "Wsiadają!"); wstrzasnij(0.3);
    wpuscFale(o, [[m[0], m[0], m[1], m[0]], [m[1], m[1], m[0], m[0]], [silny, m[1], m[0], m[0], m[1]]][o.fala - 1], [10.5, 10.5], o.fala === 3 ? { rodzaj: "elita" } : {});
  },
  wagonik: (o, dt) => {
    o.v = (o.v ?? 15) + ((o.koniec ? 0 : 15) - (o.v ?? 15)) * Math.min(1, dt * 1.2);
    for (const g of o.tlo) { g.position.x -= o.v * dt; if (g.position.x < -55) g.position.x += 90; }
    if (o.v > 4 && Math.random() < dt * 9) czastka(-9 + Math.random() * 18, -0.6, losowy([-4, 4]), -6, 1.5, 0, "#ffc86a", 0.4, 5);
    for (const k of [...(o.belki || [])]) { k.t += dt; k.g.position.x = 34 - 34 * k.t / k.czas; if (k.g.position.x < -34) { miejsce.grupa.remove(k.g); o.belki.splice(o.belki.indexOf(k), 1); } }
    if (o.koniec) return;
    o.belka = (o.belka ?? 4) - dt;
    if (o.belka <= 0) {
      o.belka = NIEZWYKLE.przerwaBelek - Math.min(1.5, o.fala * 0.3);
      const z = losowy([-2.6, 0, 2.6]), b2 = new Bryla(), czas = 1.7, tu = miejsce; b2.dodaj(kostka(0.8, 0.8, 3), "#7a5230", [0, 1.4, 0]).dodaj(kostka(0.5, 7, 0.5), "#5a3e28", [0, 4.4, 0]);
      const g = dodajTlo(b2); g.position.set(34, 0, z); (o.belki ||= []).push({ g, t: 0, czas });
      ostrzez(o.rana, { ksztalt: "linia", x: -14, z, kat: Math.PI / 2, dl: 28, szer: 3, czas, sila: 1.3, styl: "uderzenie" });
      poCzasie(czas, () => { if (tu === miejsce) for (const w of [...wrogowie]) if (!w.martwy && Math.abs(w.z - z) < 1.5) zran(w, w.maks * 0.25, "#ffe0a0", false, true); });
    }
    const ilu = wrogowie.filter((w) => !w.martwy).length;
    if (o.fala >= OSOBLIWOSCI.wagonik.fale) { if (!ilu) skonczOsobliwosc(o, "Koniec torów", "Wagonik hamuje z piskiem. Dojechaliśmy!"); return; }
    if ((o.przerwa -= dt * (ilu ? 1 : 2.5)) > 0 || ilu > 5) return;
    const m = skladPietra(); o.fala++; o.przerwa = 8; odswiezZadania();
    wpuscFale(o, o.fala % 2 ? [m[0], m[0], m[1]] : [m[1], m[1]], [10, 3.6]);
  },
  igrzyska: (o, dt) => {
    const radosc = o.wiwat > 0 ? 1 : 0.35; o.wiwat = Math.max(0, (o.wiwat || 0) - dt);
    o.tlo.forEach((g, i) => { g.position.y = Math.abs(Math.sin(czasGry * (4 + radosc * 4) + i * 1.3)) * 0.35 * radosc; });
    if (o.koniec || wrogowieZyja()) return;
    if ((o.przerwa -= dt) > 0 || trwaScena || okno) return;
    if (o.fala && !o.dalej) {
      if (!o.czeka) { o.czeka = true; o.wiwat = 5; for (let i = 0; i < 40; i++) { const a = Math.random() * 6.3; czastka(bohater.x + Math.cos(a) * 5, 6, bohater.z + Math.sin(a) * 5, 0, -0.5, 0, losowy(["#ff7a8a", "#ffd86a", "#8ad8ff", "#a8ff9a"]), 2.4, 1.5); } zagrajDzwiek("zwyciestwo"); if (automat || o.fala >= OSOBLIWOSCI.igrzyska.fale) return koniecIgrzysk(o); rozmowaIgrzysk(o); }
      return;
    }
    const m = skladPietra(), silny = m[2] || m[1]; o.dalej = false; o.czeka = false; o.fala++; o.przerwa = 1.2; o.wiwat = 3; odswiezZadania();
    oglos(`🏟️ Walka ${o.fala}`, ["Na rozgrzewkę!", "Publiczność wstaje z miejsc.", "Robi się gorąco.", "Walka o wszystko!"][o.fala - 1]);
    wpuscFale(o, [[m[0], m[0], m[1], m[0]], [m[1], m[1], m[1], m[0]], [silny, m[1], m[1], m[0]], [silny, silny, m[1], m[1]]][o.fala - 1], [15, 15], o.fala > 2 ? { rodzaj: "elita" } : {});
  },
  kuchnia: (o, dt) => {
    if (Math.random() < dt * 8) czastka(Math.random() * 2 - 1, 2, -5 + Math.random() * 2 - 1, 0, 1.3, 0, "#fff0d0", 1.3, -0.2);
    if (!o.koniec && !wrogowieZyja()) { skonczOsobliwosc(o, "Kuchnia jest twoja!", "W kotle coś jeszcze bulgocze. Podejdź i wybierz danie.", null, false); if (automat) { zjedz("uczta"); o.zjedzone = true; } }
  },
  targ: (o) => { for (const g of o.goscie) if (Math.hypot(g.x - bohater.x, g.z - bohater.z) < 26) { if (Math.hypot(g.x - bohater.x, g.z - bohater.z) < 5) g.m.grupa.rotation.y = katDo(g, bohater); ruszModel(g.m, { t: czasGry + g.x, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 }); } },
  lustro: (o) => {
    const w = o.odbicie;
    if (!w.martwy && w.zycie < w.maks * (1 - (o.faza + 1) / 3) && o.faza < 2) {
      o.faza++; oglos("🪞 Lustra pękają!", "Z odłamków wychodzą kolejne odbicia.");
      for (const l of [...o.lustra].sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater)).slice(0, 2)) { rozprysnij(l.x, 2, l.z, "lod", 30, 7); const n = postawOdbicie(o, l.x, l.z, "slaby", o.sila * 0.8); rozzlosc(n, bohater); }
      zagrajDzwiek("lod");
    }
    if (!o.koniec && !wrogowieZyja()) skonczOsobliwosc(o, "Lustro milknie", "Odbicie oddaje to, co ci zabrało.", "epicki");
  },
};
function ruszOsobliwosc(dt) {
  const o = miejsce.osobliwosc;
  if (!o || bohater.martwy) return;
  o.t += dt; RUCH_OSOBLIWOSCI[o.rodzaj]?.(o, dt);
}
function osobliwoscObok() {
  const o = miejsce.osobliwosc;
  if (!o) return null;
  if (o.czeka && !o.koniec) return { opis: "Odpowiedz publiczności", zrob: () => rozmowaIgrzysk(o) };
  return o.punkty.find((p) => odleglosc(p, bohater) < p.zasieg && (!p.kiedy || p.kiedy())) || null;
}
const stanOsobliwosci = () => { const o = miejsce.osobliwosc, n = OSOBLIWOSCI[o.rodzaj].fale; return o.koniec ? { most: "uważaj na głazy", targ: "rozejrzyj się po straganach" }[o.rodzaj] || "gotowe, droga wolna" : n ? `${{ winda: "poziom", wagonik: "wskoczyli", igrzyska: "walka" }[o.rodzaj]} ${o.fala} z ${n}` : OSOBLIWOSCI[o.rodzaj].opis; };

// ---------- Rozmowy ----------

const NAGRODY_IGRZYSK = [null, "rzadki", "epicki", "epicki"];
const zlotoIgrzysk = (o) => Math.round((3 + o.poziom * 1.3) * [4, 10, 20, 40][o.fala - 1]);
function rozmowaIgrzysk(o) {
  const opis = (nr) => `${liczba(zlotoIgrzysk({ ...o, fala: nr }))} zł${NAGRODY_IGRZYSK[nr - 1] ? `, przedmiot: co najmniej ${NAGRODY_IGRZYSK[nr - 1]}` : ""}${nr > 3 ? " i skrzynia" : ""}`;
  pokazRozmowe("🏟️ Publiczność ryczy", ["„Jeszcze! Jeszcze! Jeszcze!”", el("p", `Teraz masz: ${opis(o.fala)}.`, "nagroda"), el("p", `Za wygraną ${o.fala + 1}. walkę: ${opis(o.fala + 1)}. Jeśli padniesz, nie dostaniesz nic.`)],
    [["Walczę dalej!", () => { zamknijOkno(); o.dalej = true; o.przerwa = 0.8; }], ["Biorę nagrodę", () => { zamknijOkno(); koniecIgrzysk(o); }]]);
}
function koniecIgrzysk(o) {
  if (o.koniec) return;
  const [x, z] = miejsce.plan.wy; o.czeka = false; o.wiwat = 8;
  polozLup({ x, z: z + 4 }, { zloto: zlotoIgrzysk(o) });
  skonczOsobliwosc(o, "Publiczność klaszcze", "Nagroda czeka przy przejściu.", NAGRODY_IGRZYSK[o.fala - 1], o.fala > 3);
}
function rozmowaKotla(o) {
  const los = losKomnaty(73), dania = Object.keys(POSILKI).filter((id) => id !== "posilek").sort(() => los() - 0.5).slice(0, 3);
  pokazRozmowe("🍲 Kocioł goblinów", ["Trzy garnki i jedna czysta łyżka. Wybierz jedno danie.", el("ul", "", "cele", dania.map((id) => el("li", `${POSILKI[id].ikona} ${POSILKI[id].nazwa}: ${POSILKI[id].opis}`)))],
    dania.map((id) => [`${POSILKI[id].ikona} ${POSILKI[id].nazwa}`, () => { if (o.zjedzone) return; o.zjedzone = true; zamknijOkno(); zjedz(id); dziennik(`Zjadasz: ${POSILKI[id].nazwa}. ${POSILKI[id].opis}.`, "#ffd8a0"); }]));
}
function rozmowaCiotki(o) {
  const cena = Math.round((20 + o.poziom * 6) * mnoznikCen());
  pokazRozmowe("🥘 Ciotka Łycha", ["„Chudzina! Siadaj. Bić się będziesz jutro.”", el("p", "Uczta leczy, dodaje miksturę i daje: " + POSILKI.uczta.opis.toLowerCase() + ".")],
    [[o.jadlo ? "Już zjedzone" : `Zjedz ucztę · ${liczba(cena)} zł`, () => { if (o.jadlo || postac.zloto < cena) return; o.jadlo = true; postac.zloto -= cena; postac.mikstury++; bohater.energia = maksEnergia(); zjedz("uczta"); zamknijOkno(); }, o.jadlo || postac.zloto < cena]]);
}
// Zamieniacz bierze przedmiot z plecaka i daje losowy tej samej jakości. Trzy zamiany na targ.
function rozmowaZamiany(o) {
  const reszta = 3 - (o.zamiany || 0), rzeczy = postac.plecak.filter((p) => JAKOSCI[p.jakosc] && !p.hart).slice(-8).reverse();
  pokazRozmowe("🔁 Zamieniacz", ["„Ty dajesz swoje, ja daję inne. Nie gorsze i nie lepsze. Inne!”", el("p", `Za przedmiot z plecaka dostaniesz losowy tej samej jakości. Zostało zamian: ${reszta}.`),
    rzeczy.length ? el("div", "", "kafle wrogowie", rzeczy.map((p) => el("div", "", "kafel", [kartaRzeczy(p), guzik("Zamień", () => {
      const nr = postac.plecak.indexOf(p); if (nr < 0 || (o.zamiany || 0) >= 3) return;
      let nowy = null; for (let i = 0; i < 80 && nowy?.jakosc !== p.jakosc; i++) nowy = losowyLup(poziomNagrody(o.poziom), wyprawa.loch, p.jakosc, 0);
      if (nowy.jakosc !== p.jakosc) return;
      postac.plecak[nr] = nowy; o.zamiany = (o.zamiany || 0) + 1; zagrajDzwiek("moneta"); dziennik(`Zamiana: ${tytulPrzedmiotu(p)} → ${tytulPrzedmiotu(nowy)}`, "#ffd8a0"); zapiszGre(); rozmowaZamiany(o);
    }, reszta <= 0)]))) : el("p", "Plecak jest pusty, nie ma czego zamieniać.", "ciche")], []);
}
