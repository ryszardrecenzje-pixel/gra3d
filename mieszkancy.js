// Zwykli mieszkańcy, dzieci i zwierzęta. Nic od nich nie zależy: żyją po swojemu, żeby miasto było żywe.

const POWIEDZONKA = ["Dzień dobry!", "Ładna dziś pogoda.", "Uważaj na siebie za bramą.", "Podobno wilki znów wyły.", "Świeży chleb! Jeszcze ciepły!", "Gdzie się podział mój kot?", "Kowal znów hałasował całą noc.", "Mój dziadek też był bohaterem.", "Oby plony dopisały.", "Zapraszam, zapraszam!", "Ale masz sprzęt!", "Szkoda gadać.", "Karczma dziś pełna.", "Dobrze, że tu jesteś.", "Byle do święta."];
const POWIEDZONKA_DZIECI = ["Goń mnie!", "Też będę bohaterem!", "Berek!", "Pokaż miecz!", "Złapałem żabę!"];
const POWIEDZONKA_PORY = { rano: ["Dzień dobry! Wcześnie dziś wstajesz.", "Chleb prosto z pieca!", "Kogut znów mnie wyprzedził.", "Zaraz otwieram stragan."], wieczor: ["Do karczmy, póki są miejsca!", "Dobry wieczór.", "Nogi mnie bolą po całym dniu.", "Zaraz ciemno, wracam do domu."], sen: ["Cicho, wszyscy śpią.", "Pilnuję, żeby nic nie podeszło.", "Nie śpisz? Ja też nie."] };
// Plan dnia: rano na stragany, w dzień własne sprawy, wieczorem na plac i do karczmy, a nocą do domu. Każdy ma trochę inne godziny (n.nawyk), a co siódmy pilnuje placu nocą.
function planDnia(n) {
  const h = postac.godzina + (n.nawyk ||= Math.random() * 1.6 - 0.8);
  if (!["dorosly", "dziecko", "sprzedawca", "siedzi"].includes(n.rodzaj)) return "dzien";
  if ((n.rodzaj === "dziecko" || n.rodzaj === "sprzedawca" ? h >= 20 || h < 6.6 : h >= 22 || h < 5.6) && !n.nocny) return "sen";
  return h < 9 && h >= 5 ? "rano" : h >= 18 && h < 22 ? "wieczor" : h >= 22 || h < 5 ? "sen" : "dzien";
}
const UBRANIA = ["#6e4034", "#4a5c66", "#5c6238", "#8a6c3c", "#5e4456", "#44506e", "#7e5c44", "#50645a", "#8a4a36", "#a08c6c"], WLOSY = ["#3a2a20", "#6a4426", "#a8703c", "#d8b06a", "#8a3f1c", "#8a8488", "#241c20"], SKORY = ["#e8b88a", "#d8a070", "#f0c8a0", "#b07a50", "#8a5a3a"];
function wygladMieszkanca(nr) {
  const los = losowanie(nr * 131 + 7), z = (lista) => losowyZ(los, lista), w = { szer: 4.6 + los() * 1.3, skora: z(SKORY), wlosy: z(WLOSY), tunika: z(UBRANIA), spodnie: z(["#4a3a30", "#5a5040", "#3a4450"]), buty: z(["#4a3426", "#5e4632"]), wzrost: los() * 2 - 1 };
  if (nr % 2) Object.assign(w, { szata: true, warkocz: true, obszycie: z(["#f0e4cc", "#d8c090", w.tunika]) }, los() < 0.6 ? { brzuch: "#efe6d4" } : {});
  else Object.assign(w, los() < 0.5 ? { broda: w.wlosy } : {}, los() < 0.4 ? { obszycie: "#c8b080" } : {}, los() < 0.3 ? { lysy: true, broda: w.wlosy } : {});
  if (los() < 0.25) Object.assign(w, { chusta: z(UBRANIA) });
  return ["czlowiek", w];
}
BUDOWY.kura = (w) => {
  const noga = (b2) => b2.dodaj(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 5), "#e0a040", [0, -0.08, 0]).dodaj(kula(0.04, 0), "#e0a040", [0, -0.16, 0.02], [], [1, 0.25, 1.4]);
  return [
    ["korpus", "", [0, 0.26, 0], (b2) => b2.dodaj(kula(0.15), w.kolor, [], [], [0.85, 0.9, 1.2]).dodaj(kula(0.11), w.kolor2, [0, 0.1, -0.17], [0.7, 0, 0], [0.4, 1.2, 0.8]).dodaj(kula(0.1), w.kolor2, [0.1, 0.01, -0.02], [], [0.4, 0.8, 1.2]).dodaj(kula(0.1), w.kolor2, [-0.1, 0.01, -0.02], [], [0.4, 0.8, 1.2])],
    ["glowa", "korpus", [0, 0.17, 0.14], (b2) => { b2.dodaj(kula(0.07), w.kolor, [], [], [0.9, 1.3, 0.9]).dodaj(stozek(0.025, 0.07), "#e8a838", [0, 0.02, 0.09], LEZY).dodaj(kula(0.035, 0), "#d83a30", [0, 0.1, 0.01], [], [0.4, 1, 1.4]); for (const k of [-1, 1]) b2.dodaj(kula(0.014, 0), "#17111d", [k * 0.05, 0.035, 0.045]); }],
    ["nogaL", "", [0.05, 0.18, 0], noga], ["nogaP", "", [-0.05, 0.18, 0], noga],
  ];
};
const ZWIERZETA = {
  pies: { ile: 3, skala: 0.95, tempo: 2.4, wyglady: [["czworonog", { wilk: true, kolor: "#a8703c", brzuch: "#e8d0a8", oczy: "#2a1c18", ogon: "#a8703c" }], ["czworonog", { wilk: true, kolor: "#4a4244", brzuch: "#c8b8a8", oczy: "#2a1c18", ogon: "#4a4244" }]] },
  kot: { ile: 3, skala: 0.5, tempo: 1.5, wyglady: [["czworonog", { wilk: true, kolor: "#d8883c", brzuch: "#f4e4cc", oczy: "#6a9a3a", ogon: "#d8883c" }], ["czworonog", { wilk: true, kolor: "#3a3640", brzuch: "#f0ecea", oczy: "#d8b83a", ogon: "#3a3640" }]] },
  kura: { ile: 8, skala: 1.15, tempo: 0.8, wyglady: [["kura", { kolor: "#f0e8dc", kolor2: "#d8c8b4" }], ["kura", { kolor: "#a8602c", kolor2: "#7a4020" }]] },
};
const HANDEL = { dorosli: 20, dzieci: 5, promien: 19.2 };

function postawMieszkancow() {
  const los = losowanie(miejsce.kraina.length * 53 + 9), polowa = ustawienia.prosto ? 0.5 : 1, lista = [];
  const dodaj = (rodzaj, klucz, wyglad, skala, tempo, x, z, reszta = {}) => {
    const model = zbudujModel(klucz, wyglad, skala), n = { rodzaj, model, x, z, y: miejsce.wysokosc(x, z), tempo, kat: los() * 6.3, predkosc: 0, czeka: los() * 4, droga: null, skala, nocny: rodzaj === "dorosly" && lista.length % 7 === 3, ...reszta };
    if (planDnia(n) === "sen" && !n.nocny) n.wDomu = true;
    model.grupa.position.set(x, n.y, z); model.grupa.rotation.y = n.kat;
    // Cień samego tułowia i głowy wygląda tak samo, a rysuje się dużo szybciej.
    for (const [nazwa, c1] of Object.entries(model.czesci)) if (nazwa !== "korpus" && nazwa !== "glowa") c1.children.forEach((m) => { m.castShadow = false; });
    miejsce.grupa.add(model.grupa);
    lista.push(n);
    return n;
  };
  const gdzies = (r1, r2) => { for (let i = 0; i < 30; i++) { const a = los() * 6.3, d = r1 + los() * (r2 - r1), x = Math.sin(a) * d, z = Math.cos(a) * d; if (wolneMiejsce(x, z, 0.5)) return [x, z]; } return [0, 8]; };
  // Sprzedawcy i siedzący na ławkach nie ruszają się z miejsca.
  let nr = miejsce.kraina.length * 3;
  for (const p of miejsce.postoje) if (p.sprzedawca || (p.lawka && los() < 0.7)) { dodaj(p.lawka ? "siedzi" : "sprzedawca", "mieszkaniec-" + nr, wygladMieszkanca(nr), 1.02, 0, p.x, p.z, { kat: p.kat, stoi: true }); p.zajete = true; nr = (nr + 1) % 24; }
  for (let i = 0; i < HANDEL.dorosli * polowa; i++) { nr = (nr + 1) % 24; dodaj("dorosly", "mieszkaniec-" + nr, wygladMieszkanca(nr), 1 + los() * 0.08, 1.1 + los() * 0.7, ...gdzies(4, HANDEL.promien)); }
  for (let i = 0; i < HANDEL.dzieci * polowa; i++) { const w = wygladMieszkanca(30 + i); w[1].broda = null; w[1].lysy = false; w[1].glowaR = 7; dodaj("dziecko", "dziecko-" + i, w, 0.64, 2.9 + los() * 0.5, ...gdzies(5, 12)); }
  for (const [id, z] of Object.entries(ZWIERZETA)) for (let i = 0; i < z.ile * polowa; i++) dodaj(id, id + "-" + (i % 2), z.wyglady[i % 2], z.skala, z.tempo, ...gdzies(6, HANDEL.promien));
  // Osada ma własnych mieszkańców i jest ich tym więcej, im bardziej urosła.
  const o = wioska();
  if (o) for (let i = 0; i < dodatkowiMieszkancy() * polowa; i++) { const dziecko = i % 4 === 3, w = wygladMieszkanca(40 + i), a = i * 2.4, [x, z] = wOsadzie(o, Math.sin(a) * 6, Math.cos(a) * 6); if (dziecko) Object.assign(w[1], { broda: null, lysy: false, glowaR: 7 }); dodaj(dziecko ? "dziecko" : "dorosly", "osadnik-" + i, w, dziecko ? 0.64 : 1.02, dziecko ? 2.7 : 1.2, x, z, { osada: o }); }
  miejsce.mieszkancy = lista;
  miejsce.ptaki = postawPtaki(los);
}
// Dokąd teraz: do straganu, pod czyjś dom, za miasto po drodze albo gdziekolwiek na plac.
function nowyCel(n) {
  if (n.osada) { const a = Math.random() * 6.3, d = 2.5 + Math.random() * 6, [x, z] = wOsadzie(n.osada, Math.sin(a) * d, Math.cos(a) * d); return { x, z }; }
  const p = planDnia(n);
  if (n.rodzaj === "dorosly" && p === "wieczor" && Math.random() < 0.6) { const k = miejsce.npc.find((q) => q.id === "karczmarka"), a = Math.random() * 6.3, d = 1.8 + Math.random() * 3; if (k && Math.random() < 0.5) return { x: k.x * 0.8 + Math.sin(a) * d, z: k.z * 0.8 + Math.cos(a) * d }; return { x: Math.sin(a) * (5.4 + d * 0.6), z: Math.cos(a) * (5.4 + d * 0.6), kat: a + Math.PI }; }
  if (n.rodzaj === "dorosly" && p === "rano" && Math.random() < 0.6) { const l = miejsce.postoje.filter((q) => !q.sprzedawca && !q.lawka); if (l.length) return losowyZ(Math.random, l); }
  if (n.rodzaj === "dziecko") { const inne = miejsce.mieszkancy.filter((m) => m.rodzaj === "dziecko" && m !== n); if (inne.length && Math.random() < 0.7) { const m = losowyZ(Math.random, inne); return { x: m.x + Math.random() * 3 - 1.5, z: m.z + Math.random() * 3 - 1.5 }; } }
  const q = Math.random();
  if (n.rodzaj === "dorosly") {
    const wolne = miejsce.postoje.filter((p) => !p.sprzedawca && !p.lawka);
    if (q < 0.35 && wolne.length) return losowyZ(Math.random, wolne);
    if (q < 0.55 && miejsce.domy.length) { const d = losowyZ(Math.random, miejsce.domy); return { x: d.x, z: d.z, kat: Math.atan2(d.x, d.z) }; }
    if (q < 0.72) { const inni = miejsce.mieszkancy.filter((m) => m !== n && m.rodzaj === "dorosly" && !m.droga); if (inni.length) { const m = losowyZ(Math.random, inni), a = Math.random() * 6.3; return { x: m.x + Math.sin(a) * 1.3, z: m.z + Math.cos(a) * 1.3, rozmowca: m }; } }
    if (q < 0.82) { const s = losowyZ(Math.random, miejsce.strefy), d = Math.hypot(s.x, s.z), r = 25 + Math.random() * 14; return { x: s.x / d * r, z: s.z / d * r }; }
  }
  const zasieg = n.rodzaj === "kura" ? 4 : 14, a = Math.random() * 6.3, d = Math.random() * zasieg, x = n.x + Math.sin(a) * d, z = n.z + Math.cos(a) * d, r = Math.hypot(x, z), g = Math.min(1, HANDEL.promien / r);
  return { x: x * g, z: z * g };
}
function ruszMieszkancow(dt) {
  if (!miejsce.mieszkancy) return;
  for (const n of miejsce.mieszkancy) {
    const doBohatera = odleglosc(n, bohater), g = n.model.grupa;
    const p = planDnia(n), spi = p === "sen" && !n.nocny;
    if (n.wDomu) { if (spi) { g.visible = false; n.dymek = null; continue; } n.wDomu = false; n.czeka = Math.random() * 6; }
    // Pora spać: idzie do najbliższych drzwi, a sprzedawcy znikają, gdy gracz jest dalej.
    if (spi && !n.droga?.doDomu) { if (n.stoi) { if (doBohatera > 16) n.wDomu = true; } else { const d = n.osada ? { x: n.osada.x + (n.x - n.osada.x) * 1.4, z: n.osada.z + (n.z - n.osada.z) * 1.4 } : [...miejsce.domy].sort((q, y) => odleglosc(q, n) - odleglosc(y, n))[0]; if (d) n.droga = { x: d.x, z: d.z, czas: 26, doDomu: true }; else n.wDomu = true; } }
    g.visible = doBohatera < 34;
    if (n.dymek && (n.dymek.t -= dt) <= 0) n.dymek = null;
    let chce = 0;
    if (!n.stoi) {
      if (!n.droga && (n.czeka -= dt) <= 0) { const c1 = nowyCel(n); if (n.osada || Math.hypot(c1.x, c1.z) < 42) n.droga = { ...c1, czas: 16 }; else n.czeka = 1; }
      // Kury i koty uciekają spod nóg.
      if ((n.rodzaj === "kura" || n.rodzaj === "kot") && doBohatera < 1.8 && bohater.szybkosc !== 0) { const a = katDo(bohater, n); n.droga = { x: n.x + Math.sin(a) * 3, z: n.z + Math.cos(a) * 3, czas: 1.2, ucieka: true }; }
      if (n.droga) {
        const d = odleglosc(n.droga, n);
        n.droga.czas -= dt;
        if (n.droga.doDomu && (d < 0.9 || n.droga.czas <= 0)) { n.wDomu = true; n.droga = null; continue; }
        if (d < 0.35 || n.droga.czas <= 0) {
          if (d < 1) { if (n.droga.rozmowca) { n.obrot = katDo(n, n.droga.rozmowca); if (!n.droga.rozmowca.stoi && !n.droga.rozmowca.droga) { n.droga.rozmowca.obrot = katDo(n.droga.rozmowca, n); n.droga.rozmowca.czeka = Math.max(n.droga.rozmowca.czeka, 6); } } else n.obrot = n.droga.kat; }
          n.czeka = n.rodzaj === "dziecko" ? Math.random() : 2 + Math.random() * 7;
          n.droga = null;
        } else {
          n.obrot = undefined;
          chce = n.tempo * (n.droga.ucieka ? 3 : 1);
          let kat = katDo(n, n.droga);
          // Omija fontannę i to, co stoi tuż przed nim.
          const px = n.x + Math.sin(kat) * 1.4, pz = n.z + Math.cos(kat) * 1.4;
          if (!wolneMiejsce(px, pz, 0.45)) kat += n.skret ||= Math.random() < 0.5 ? 1.25 : -1.25; else if (Math.random() < dt) n.skret = 0;
          n.kat += roznicaKatow(kat, n.kat) * Math.min(1, dt * 6);
        }
      }
      n.predkosc += (chce - n.predkosc) * Math.min(1, dt * 7);
      if (n.predkosc > 0.03) {
        n.x += Math.sin(n.kat) * n.predkosc * dt; n.z += Math.cos(n.kat) * n.predkosc * dt;
        if (doBohatera < 0.8) { const a = katDo(bohater, n); n.x += Math.sin(a) * dt * 2; n.z += Math.cos(a) * dt * 2; }
        wypchnij(n, 0.3);
        n.y = miejsce.wysokosc(n.x, n.z);
      } else if (n.obrot !== undefined) n.kat += roznicaKatow(n.obrot, n.kat) * Math.min(1, dt * 5);
    }
    // Od czasu do czasu ktoś się odezwie.
    const mowi = ["dorosly", "sprzedawca", "siedzi", "dziecko"].includes(n.rodzaj);
    if (mowi && !n.dymek && doBohatera < 9 && Math.random() < dt * 0.045) n.dymek = { t: 3.2, tekst: losowyZ(Math.random, odmieniec() ? szeptyOdmienca(n.rodzaj === "dziecko") : miejsce.swieto && Math.random() < 0.4 ? miejsce.swieto.gada : n.rodzaj === "dziecko" ? POWIEDZONKA_DZIECI : Math.random() < 0.5 && POWIEDZONKA_PORY[p] || POWIEDZONKA) };
    if (!g.visible) continue;
    g.position.set(n.x, n.y, n.z);
    g.rotation.y = n.kat;
    ruszModel(n.model, { t: czasGry, idzie: Math.min(1, n.predkosc), atak: -1, zamach: 0, pada: 0, przewrot: -1 });
    ozyw(n);
  }
  ruszPtaki(miejsce.ptaki);
}
// Drobne ruchy postoju: siedzenie, gestykulowanie, dziobanie.
function ozyw(n) {
  const c1 = n.model.czesci, t = czasGry + n.model.faza;
  if (n.rodzaj === "siedzi") {
    n.model.srodek.position.y = -0.42; n.model.srodek.position.z = -0.06;
    c1.nogaL.rotation.x = c1.nogaP.rotation.x = -1.45; c1.lydkaL.rotation.x = c1.lydkaP.rotation.x = 1.4;
    c1.rekaL.rotation.x = c1.rekaP.rotation.x = -0.55; c1.przedramieL.rotation.x = c1.przedramieP.rotation.x = -0.7;
  } else if (n.rodzaj === "kura" && n.predkosc < 0.1) c1.korpus.rotation.x = Math.max(0, Math.sin(t * 1.7)) * (0.5 + 0.25 * Math.sin(t * 14));
  else if (c1.przedramieP && n.predkosc < 0.1 && (n.dymek || Math.sin(t * 0.7) > 0.45)) { c1.rekaP.rotation.x = -0.5 + Math.sin(t * 2.6) * 0.2; c1.przedramieP.rotation.x = -1.2 + Math.sin(t * 4.1) * 0.3; }
}

// ---------- Ptaki i motyle (w Głębi: ryby) ----------

function postawPtaki(los) {
  const skrzydlo = (k, r, kolor) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, r * 0.35, 0, 0, -r * 0.35, k * r, 0.02, -r * 0.1], 3)); miejsce.doZwolnienia.push(g); const m = new THREE.MeshBasicMaterial({ color: kolor, side: THREE.DoubleSide }); miejsce.doZwolnienia.push(m); return new THREE.Mesh(g, m); };
  const barwy = BARWY_KWIATOW[miejsce.kraina];
  return Array.from({ length: 22 }, (_, i) => {
    const motyl = i >= 10, g = new THREE.Group(), ryba = miejsce.kraina === "glebia", kolor = motyl || ryba ? barwy[i % barwy.length] : "#3a3438", r = motyl ? 0.13 : 0.42, l = skrzydlo(1, r, kolor), p = skrzydlo(-1, r, kolor);
    if (ryba) g.rotation.z = Math.PI / 2; // skrzydła stają się płetwami
    g.add(l, p); miejsce.grupa.add(g);
    return { g, l, p, motyl, a: los() * 6.3, d: motyl ? 3 + los() * 13 : 16 + los() * 16, h: motyl ? 0.7 + los() : 6.5 + los() * 3, tempo: (motyl ? 0.25 : 0.16) + los() * 0.1, f: los() * 6 };
  });
}
function ruszPtaki(lista) {
  for (const q of lista) {
    const t = czasGry * q.tempo + q.a, r = q.d + Math.sin(t * 2.3 + q.f) * 3, x = Math.sin(t) * r + (q.motyl ? Math.sin(czasGry * 1.3 + q.f) * 1.2 : 0), z = Math.cos(t) * r + (q.motyl ? Math.cos(czasGry * 1.1 + q.f) * 1.2 : 0);
    q.g.position.set(x, miejsce.wysokosc(x, z) + q.h + Math.sin(czasGry * (q.motyl ? 3 : 0.7) + q.f) * (q.motyl ? 0.25 : 0.8), z);
    q.g.rotation.y = t + Math.PI / 2;
    q.g.visible = q.g.position.distanceTo(kamera.position) > 9; // tuż przed kamerą zasłaniałyby pół ekranu
    const m = Math.sin(czasGry * (q.motyl ? 16 : 8) + q.f) * (q.motyl ? 1.1 : 0.55 * Math.max(0.15, Math.sin(czasGry * 0.6 + q.f)));
    q.l.rotation.z = m; q.p.rotation.z = -m;
  }
}
