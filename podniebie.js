// Podniebne Wyspy: ląd z wysp nad chmurami, mosty, prądy powietrza, ciosy bossów, boss świata i trzecia księga. Dane lochów i wrogów: wyspy.js.

Object.assign(KRAINY, { wyspy: "🪁 Podniebne Wyspy" });
Object.assign(KLUCZ_KRAINY, { wyspy: "tafla" });
Object.assign(MIASTA, { wyspy: "Kotwica" });
Object.assign(WIOSKI, { wyspy: "Pierzyna" });
Object.assign(POGODY, { wyspy: { ladnie: 5, chmury: 2, burza: 1 } });
Object.assign(NOCNE_NIEBO, { wyspy: "#141c44" });
Object.assign(BARWY_KWIATOW, { wyspy: ["#ffffff", "#ffd86a", "#8ab8ff", "#ffb0d0"] });
Object.assign(BRZMIENIA, { wyspy: { ton: 60, skala: "lid", mrok: "dor", prowadzi: "flet", akord: "dzwonki", tlo: "smyczki" } });
Object.assign(OSADY_KRAIN, { wyspy: ["wiatrak", "ruina", "wieza", "wiatrak"] });
Object.assign(SPRZETY_LOCHOW, {
  gniazdaBurz: ["gruz", "gruzowisko", "skrzynki"], mlyny: ["beczka", "paki", "beczulki", "stolRozbity"], porzucone: ["stolZastawiony", "swiece", "poslanie", "stolRozbity"], okoCyklonu: ["filar", "gruz", "stosMonet"],
});
Object.assign(KLIMATY, {
  wyspy: { niebo: "#9fd2f4", mgla: [58, 165], trawa: ["#5a8a44", "#88ac58"], swiatlo: ["#d4e8fa", "#7c8a86", 1.3], slonce: ["#fff0cc", 3.1], drzewa: [["drzewoWiatru", 1.7], ["brzoza", 0.8], ["wisnia", 0.5], ["dmuch", 1.3], ["krzakWrzosu", 2.4], ["paproc", 1.6], ["skala", 0.7]], barwa: "#ffffff", woda: "#5ab0d8", dom: ["#f0e6d2", "#4a7fae"], drobinki: ["#ffffff", 1.6, -0.25] },
});
Object.assign(MOTYWY, {
  gniazdaBurz: { posadzka: "skala", ozdoby: [["gniazdo", 12, "#ffffff"], ["wielkiePioro", 16, "#ffffff"], ["skala", 14, "#8a90a0"], ["martwe", 7, "#a8a098"]], pochodnie: "#ffe88a" },
  mlyny: { posadzka: "deski", ozdoby: [["skrzydloMlyna", 10, "#ffffff"], ["workiMaki", 14, "#ffffff"], ["dmuch", 18, "#ffffff"], ["kolumna", 6, "#d8c8a8"]], pochodnie: "#ffd28a" },
  porzucone: { posadzka: "deski", ozdoby: [["samotneDrzwi", 16, "#ffffff"], ["samotneOkno", 10, "#ffffff"], ["ksiegi", 8, "#ffffff"], ["krzakWrzosu", 12, "#ffffff"]], pochodnie: "#ffc87a" },
  okoCyklonu: { posadzka: "plyty", ozdoby: [["kolumna", 14, "#d8ecf8"], ["dzwonkiWiatru", 12, "#ffffff"], ["krysztal", 10, "#c8f0ff"]], pochodnie: "#a8ecff" },
});

// ---------- Co stoi i rośnie na wyspach ----------

Object.assign(OZDOBY, {
  drzewoWiatru: { r: 0.45, ...drzewoLisciaste(113, 3.3, 0.2, "#7a6a5a", ["#6f9c58", "#9cc478", "#588a56"], 1.6) },
  krzakWrzosu: { r: 0, ...krzewiasty(29, 0.65, ["#8a6ab0", "#a884c8", "#5f8a4a"]) },
  dmuch: { r: 0, buduj: (b2) => { const los = losowanie(21); for (const [x, z, h] of [[0, 0, 1.5], [0.4, 0.25, 1], [-0.35, 0.2, 1.2]]) { rura(b2, [x, -0.05, z], [x + 0.12, h, z], 0.03, 0.02, "#7a9a4a", 5); b2.dodaj(kula(0.07, 1), "#c8b080", [x + 0.12, h, z]); for (let i = 0; i < 26; i++) { const u = los() * 2 - 1, a = los() * 6.3, q = Math.sqrt(1 - u * u); b2.dodaj(kula(0.05, 0), "#ffffff", [x + 0.12 + Math.cos(a) * q * 0.26, h + u * 0.26, z + Math.sin(a) * q * 0.26]); } } } },
  wielkiePioro: { r: 0.3, buduj: (b2) => { b2.dodaj(obly([[0, -0.1, 0, 0.05], [0.12, 1.2, 0, 0.045], [0.5, 2.5, 0, 0.015]], 7), "#e8ecf4"); for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { const t = 0.2 + i * 0.085, x = 0.5 * t * t, y = t * 2.5; b2.dodaj(plyta([[0, 0], [k * 0.42 * (1.15 - t * 0.5), 0.3], [k * 0.34 * (1.15 - t * 0.5), 0.48], [0, 0.3]], 0.03), i % 3 ? "#5a78b8" : "#8fb0e8", [x, y - 0.1, 0]); } } },
  gniazdo: { r: 1.1, buduj: (b2, s) => { const los = losowanie(14); for (let i = 0; i < 46; i++) { const a = los() * 6.3, r = 0.95 + los() * 0.3, h = 0.1 + los() * 0.55; b2.dodaj(walec(0.035, 0.05, 1.2, 5), i % 3 ? "#7a5a3c" : "#94724c", [Math.cos(a) * r, h, Math.sin(a) * r], [Math.PI / 2, 0, -a + (los() - 0.5) * 0.7]); } b2.dodaj(walec(0.9, 0.7, 0.2, 14), "#a88a5c", [0, 0.2, 0]); for (const [x, z, k] of [[0.25, 0.1, "#d8e4f4"], [-0.25, 0.2, "#c8d8f0"], [0, -0.3, "#e8f0fa"]]) b2.dodaj(kula(0.26), k, [x, 0.52, z], [0.2, 0, 0.2], [1, 1.35, 1]); } },
  skrzydloMlyna: { r: 0.5, buduj: (b2) => { b2.dodaj(kostka(0.16, 4, 0.16), "#6a4a34", [0, 1.7, 0], [0.12, 0, 0.5]); for (let i = 0; i < 6; i++) b2.dodaj(kostka(0.95, 0.07, 0.07), "#7a5a40", [-0.35 - i * 0.24 + 0.55, 0.85 + i * 0.47, 0.06 + i * 0.05], [0.12, 0, 0.5]); b2.dodaj(kostka(0.86, 2.1, 0.05), "#ecdcb4", [-0.52 + 0.3, 1.9, 0.18], [0.12, 0, 0.5]).dodaj(glaz(0.4, 3, 2), "#8f8a80", [0.95, 0.05, 0]); } },
  workiMaki: { r: 0.6, buduj: (b2) => { for (const [x, y, z, r] of [[0, 0.32, 0, 0], [0.55, 0.3, 0.2, 0.3], [-0.45, 0.3, 0.3, -0.2], [0.1, 0.85, 0.12, 0.4]]) b2.dodaj(kula(0.36), "#e0d0ac", [x, y, z], [0, r, 0], [1, 0.9, 0.85]).dodaj(stozek(0.13, 0.2, 7), "#c8b48c", [x, y + 0.36, z], [Math.PI, 0, 0]).dodaj(kolko(0.09, 0.025, Math.PI * 2, 8), "#a8443a", [x, y + 0.3, z], [Math.PI / 2, 0, 0]); } },
  samotneDrzwi: { r: 0.6, buduj: (b2) => { for (const x of [-0.62, 0.62]) b2.dodaj(kostka(0.16, 2.4, 0.2), "#e8e0d0", [x, 1.2, 0]); b2.dodaj(kostka(1.5, 0.18, 0.24), "#e8e0d0", [0, 2.45, 0]).dodaj(kostka(1.5, 0.14, 0.5), "#9a948c", [0, 0.05, 0.1]).dodaj(kostka(1.06, 2.2, 0.08), "#4f7f8a", [-0.12, 1.2, 0.34], [0, 0.7, 0]).dodaj(kula(0.05, 1), "#e8c060", [0.24, 1.15, 0.1]); for (const y of [0.75, 1.7]) b2.dodaj(kostka(0.7, 0.62, 0.1), "#3f6a76", [-0.12, y, 0.34], [0, 0.7, 0]); } },
  samotneOkno: { r: 0.5, krysztal: false, buduj: (b2) => { b2.dodaj(glaz(0.5, 6, 3), "#8f8a80", [0, 0, 0], [], [1.3, 0.6, 1]); for (const x of [-0.5, 0, 0.5]) b2.dodaj(kostka(0.1, 1.4, 0.12), "#e8e0d0", [x, 1.05, 0], [0, 0, 0.06]); for (const y of [0.36, 1.05, 1.74]) b2.dodaj(kostka(1.12, 0.1, 0.12), "#e8e0d0", [0, y, 0], [0, 0, 0.06]); for (const x of [-0.25, 0.25]) for (const y of [0.7, 1.4]) b2.dodaj(deska(0.42, 0.6, 0.03), "#ffe0a0", [x, y, 0], [0, 0, 0.06]); } },
  dzwonkiWiatru: { r: 0.4, buduj: (b2) => { for (const x of [-0.7, 0.7]) b2.dodaj(walec(0.06, 0.09, 2.5, 7), "#7a5a40", [x, 1.25, 0]); b2.dodaj(walec(0.06, 0.06, 1.8, 7), "#7a5a40", [0, 2.45, 0], [0, 0, Math.PI / 2]); for (let i = 0; i < 6; i++) { const x = -0.5 + i * 0.2, h = 0.5 + (i % 3) * 0.22; b2.dodaj(walec(0.008, 0.008, 0.3, 4), "#c8c0b0", [x, 2.3, 0]).dodaj(walec(0.045, 0.045, h, 8), i % 2 ? "#d8e8f0" : "#c9a050", [x, 2.15 - h / 2, 0]); } } },
});

// Ptak: szósty rodzaj latającego stwora. Skrzydła z trzech rzędów lotek leżą płasko, więc uderzają w górę i w dół.
LATAJACE.add("ptak");
BUDOWY.ptak = (w) => {
  const G = w.gruby || 1, c1 = w.kolor, c2 = w.kolor2, lotki = [barwa(c1, "#17111d", 0.3).getStyle(), c1, c2];
  const skrzydlo = (k) => (b2) => {
    b2.dodaj(obly([[0, 0, 0.05, 0.1], [k * 0.45, 0.05, 0.12, 0.075], [k * 0.95, 0.03, 0.02, 0.03]], 9), c1);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 10 - r; i++) {
      const t = i / (9 - r), x = k * (0.08 + t * 0.86), dl = (0.82 - r * 0.24) * (0.72 + 0.4 * Math.sin(t * 2.2)), a = k * (0.05 + t * 0.95);
      b2.dodaj(obly([[x, r * 0.02, 0.06, 0.03], [x + Math.sin(a) * dl * 0.55, r * 0.022 - 0.01, 0.04 - Math.cos(a) * dl * 0.55, 0.065], [x + Math.sin(a) * dl, r * 0.02 - 0.03, 0.02 - Math.cos(a) * dl, 0.012]], 6, 0.22), lotki[r]);
    }
  };
  return [
    ["korpus", "", [0, 1.35, 0], (b2) => {
      b2.dodaj(kula(0.3), c1, [0, 0, -0.04], [0.25, 0, 0], [0.85 * G, 0.86 * G, 1.3]).dodaj(kula(0.24), w.brzuch, [0, -0.09 * G, 0.12], [0.3, 0, 0], [0.86 * G, 0.86 * G, 1.1]);
      const dl = w.dlugiOgon ? 1.15 : 0.6;
      for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.17; b2.dodaj(obly([[a * 0.2, 0.02, -0.3, 0.04], [Math.sin(a) * dl * 0.6, 0.02 - Math.abs(a) * 0.05, -0.32 - Math.cos(a) * dl * 0.55, 0.06], [Math.sin(a) * dl, -0.04, -0.32 - Math.cos(a) * dl, 0.012]], 6, 0.3), i % 2 ? c2 : c1); }
      for (const k of [-1, 1]) { b2.dodaj(obly([[k * 0.11, -0.2 * G, 0.02, 0.05], [k * 0.12, -0.4 * G, -0.02, 0.028], [k * 0.12, -0.46 * G, 0.06, 0.022]], 7), w.dziob); for (const x of [-0.05, 0, 0.05]) b2.dodaj(obly([[k * 0.12, -0.46 * G, 0.05, 0.022], [k * 0.12 + x, -0.48 * G, 0.15, 0.016], [k * 0.12 + x * 1.2, -0.53 * G, 0.19, 0.002]], 5), w.dziob); }
    }],
    ["glowa", "korpus", [0, 0.24 * G, 0.28], (b2, s) => {
      b2.dodaj(kula(0.19), c1, [], [], [1, 0.98, 1.05]).dodaj(kula(0.14), w.brzuch, [0, -0.06, 0.07]).dodaj(obly([[0, 0.02, 0.14, 0.066], [0, 0.0, 0.27, 0.042], [0, -0.07, 0.35, 0.004]], 8), w.dziob).dodaj(obly([[0, -0.04, 0.14, 0.045], [0, -0.055, 0.25, 0.012]], 7), barwa(w.dziob, "#17111d", 0.3).getStyle());
      for (const k of [-1, 1]) { s.dodaj(kula(0.045, 1), w.oczy, [k * 0.11, 0.05, 0.13]); b2.dodaj(kula(0.02, 0), "#0f0c18", [k * 0.125, 0.05, 0.168]).dodaj(obly([[k * 0.04, 0.09, 0.17, 0.018], [k * 0.15, 0.13, 0.08, 0.024]], 6), lotki[0]); if (w.uszy) b2.dodaj(stozek(0.06, 0.2, 5), c1, [k * 0.12, 0.2, 0], [0, 0, -k * 0.35]); }
      if (w.czub) for (let i = 0; i < 5; i++) b2.dodaj(obly([[0, 0.13, 0.02 - i * 0.04, 0.03], [(i % 2 - 0.5) * 0.06, 0.3 + (2 - Math.abs(i - 2)) * 0.05, -0.1 - i * 0.06, 0.004]], 5, 0.5), w.czub);
      if (w.blask) s.dodaj(kolko(0.24, 0.014, Math.PI * 2, 22), w.blask, [0, 0.3, -0.02], [Math.PI / 2.3, 0, 0]);
    }],
    ["skrzydloL", "korpus", [0.2 * G, 0.1, 0], skrzydlo(1)], ["skrzydloP", "korpus", [-0.2 * G, 0.1, 0], skrzydlo(-1)],
  ];
};

// ---------- Układ wysp ----------

// Ląd to koła o falistym brzegu, a mosty to odcinki. Wszystko powstaje z ziarna, więc u znajomych wyspy leżą tak samo.
// miejsce.wyspy: { kola, mosty, prady, lad, brzeg }. lad i brzeg to siatki odległości od krawędzi (dodatnie w środku): sam ląd oraz ląd z mostami.
const WYSPY = { miasto: 52, strefa: 42, dzikie: 17, chmury: -14, szerDrogi: 2.7, szerMostu: 2.2, krok: 2, polowa: 146, lot: 30, luk: 9 };
const promienWyspy = (k, a) => k.r * (1 + 0.06 * Math.sin(3 * a + k.f) + 0.04 * Math.sin(5 * a - k.f * 2));
function zaplanujWyspy(strefy, stawy, osady) {
  const los = losowanie(4021), kola = [], mosty = [], prady = [], kolo = (x, z, r, co) => { const k = { x, z, r, f: los() * 6.3, co }; kola.push(k); return k; };
  const most = (x1, z1, x2, z2, szer) => mosty.push([x1, z1, x2, z2, szer]);
  kolo(0, 0, WYSPY.miasto, "miasto");
  for (const s of strefy) { kolo(s.x, s.z, WYSPY.strefa, "strefa"); most(0, 0, s.x, s.z, WYSPY.szerDrogi); }
  // Nowa wyspa łączy się mostem z najbliższym lądem albo drogą. Most kończy się tuż za brzegiem, a nie na środku, gdzie stoi budowla albo staw.
  const przylacz = (k) => {
    let naj = null;
    for (const q of kola) if (q !== k && q.co !== "skrytka") { const d = Math.hypot(k.x - q.x, k.z - q.z), ile = d - k.r - q.r; if (!naj || ile < naj.ile) naj = { ile, d, x: q.x + (k.x - q.x) / d * (q.r * 0.9 - 4), z: q.z + (k.z - q.z) / d * (q.r * 0.9 - 4) }; }
    for (const s of strefy) { const [x, z] = punktDrogi(k.x, k.z, s), d = Math.hypot(k.x - x, k.z - z), ile = d - k.r; if (ile < naj.ile) naj = { ile, d, x, z }; }
    if (naj.ile < -7) return;
    const d = Math.hypot(k.x - naj.x, k.z - naj.z);
    most(naj.x, naj.z, k.x + (naj.x - k.x) / d * (k.r * 0.9 - 4), k.z + (naj.z - k.z) / d * (k.r * 0.9 - 4), WYSPY.szerMostu);
  };
  for (const o of osady) { const k = kolo(o.x, o.z, o.r + 9, "osada"); if (o.droga) most(...o.droga, o.x, o.z, WYSPY.szerMostu); else przylacz(k); }
  for (const q of stawy) przylacz(kolo(q.x, q.z, q.r + 10, "staw"));
  for (let i = 0; i < 900 && kola.filter((k) => k.co === "dzika").length < WYSPY.dzikie; i++) {
    const a = los() * 6.3, d = 60 + los() * 118, x = Math.cos(a) * d, z = Math.sin(a) * d, r = 13 + los() * 11;
    if (kola.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r + 5)) continue;
    przylacz(kolo(x, z, r, "dzika"));
  }
  // Kilka wysp na Rubieżach, żeby między tamtejszymi budowlami dało się gdzieś zatrzymać.
  for (let i = 0, n = 0; i < 600 && n < 9; i++) {
    const a = los() * 6.3, d = 222 + los() * 28, x = Math.cos(a) * d, z = Math.sin(a) * d, r = 12 + los() * 6;
    if (kola.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r + 5)) continue;
    przylacz(kolo(x, z, r, "dzika")); n++;
  }
  // Prądy: na skrytkę za każdą strefą (nie ma tam mostu) i między sąsiednimi strefami.
  const prad = (a, b2, nazwa1, nazwa2) => {
    const d = Math.hypot(b2.x - a.x, b2.z - a.z), kx = (b2.x - a.x) / d, kz = (b2.z - a.z) / d, brzeg1 = a.r * 0.84, brzeg2 = b2.r * 0.84 - (b2.r < 20 ? 2 : 0);
    const p = { x: a.x + kx * brzeg1, z: a.z + kz * brzeg1, dokad: nazwa2 }, q = { x: b2.x - kx * brzeg2, z: b2.z - kz * brzeg2, dokad: nazwa1 };
    p.cel = q; q.cel = p; prady.push(p, q);
  };
  const wyspy1 = strefy.map((s, i) => ({ ...kola[i + 1], id: s.id, kat: Math.atan2(s.x, s.z) })).sort((p, q) => p.kat - q.kat);
  wyspy1.forEach((s, i) => { const n = wyspy1[(i + 1) % wyspy1.length]; prad(s, n, LOCHY[s.id].nazwa, LOCHY[n.id].nazwa); });
  for (const s of wyspy1) { const a = s.kat + 0.22; prad(s, kolo(Math.sin(a) * 201, Math.cos(a) * 201, 11, "skrytka"), LOCHY[s.id].nazwa, "mała wyspa bez mostu"); }
  const N = WYSPY.polowa * 2 + 1, lad = new Float32Array(N * N), brzeg = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i - WYSPY.polowa) * WYSPY.krok, z = (j - WYSPY.polowa) * WYSPY.krok;
    let w = -60;
    for (const k of kola) { const d = Math.hypot(x - k.x, z - k.z); if (k.r * 1.1 - d > w) w = Math.max(w, promienWyspy(k, Math.atan2(z - k.z, x - k.x)) - d); }
    lad[j * N + i] = w;
    for (const [x1, z1, x2, z2, szer] of mosty) { const dx = x2 - x1, dz = z2 - z1, t = ogranicz(((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz), 0, 1); w = Math.max(w, szer - Math.hypot(x - x1 - dx * t, z - z1 - dz * t)); }
    brzeg[j * N + i] = w;
  }
  return { kola, mosty, prady, lad, brzeg, drogi: new Map() };
}
function zSiatkiWysp(s, x, z) {
  const N = WYSPY.polowa * 2 + 1, a = ogranicz(x / WYSPY.krok + WYSPY.polowa, 0, N - 1.001), c1 = ogranicz(z / WYSPY.krok + WYSPY.polowa, 0, N - 1.001), i = Math.floor(a), j = Math.floor(c1), u = a - i, v = c1 - j, k = j * N + i;
  return (s[k] * (1 - u) + s[k + 1] * u) * (1 - v) + (s[k + N] * (1 - u) + s[k + N + 1] * u) * v;
}
const ladWysp = (x, z) => zSiatkiWysp(miejsce.wyspy.lad, x, z), brzegWysp = (x, z) => zSiatkiWysp(miejsce.wyspy.brzeg, x, z);
// Nikt nie spada: krawędź zatrzymuje jak mur, a kto znalazł się za nią, wraca na najbliższy brzeg.
function pilnujBrzegu(o, r) {
  for (let i = 0; i < 5; i++) {
    const brak = r - brzegWysp(o.x, o.z);
    if (brak <= 0) return;
    const gx = brzegWysp(o.x + 1, o.z) - brzegWysp(o.x - 1, o.z), gz = brzegWysp(o.x, o.z + 1) - brzegWysp(o.x, o.z - 1), d = Math.hypot(gx, gz);
    if (d < 0.05) { o.x *= 0.97; o.z *= 0.97; continue; }
    o.x += gx / d * (brak + 0.01); o.z += gz / d * (brak + 0.01);
  }
}
const odMostu = (x, z) => Math.min(...miejsce.wyspy.mosty.map(([x1, z1, x2, z2, szer]) => { const dx = x2 - x1, dz = z2 - z1, t = ogranicz(((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - x1 - dx * t, z - z1 - dz * t) - szer; }));
// Czy na wyspie może stanąć ozdoba: nie na moście, nie w powietrzu i nie na prądzie.
function ozdobaNaWyspie(x, z, r) {
  if (ladWysp(x, z) < r + 0.7) return false;
  return !r || odMostu(x, z) > r && miejsce.wyspy.prady.every((p) => Math.hypot(p.x - x, p.z - z) > r + 2.6);
}

// ---------- Droga przez mosty ----------

// Prosto, jeśli po drodze jest ląd, a jeśli nie, to po mostach. Odległości od celu liczy się raz dla kratki celu i zapamiętuje.
const KRATKA_WYSP = 3, BOK_WYSP = 197; // kratka × bok musi objąć całą SWIAT.granica z obu stron
const prostoWyspami = (a, b2) => { const d = odleglosc(a, b2), n = Math.ceil(d / 1.6); for (let i = 1; i < n; i++) if (brzegWysp(a.x + (b2.x - a.x) * i / n, a.z + (b2.z - a.z) * i / n) < 0.5) return false; return true; };
function kratkaWysp(x, z) {
  const m = (BOK_WYSP - 1) / 2, i0 = Math.round(x / KRATKA_WYSP) + m, j0 = Math.round(z / KRATKA_WYSP) + m;
  let naj = null, ile = 1e9;
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const px = (i - m) * KRATKA_WYSP, pz = (j - m) * KRATKA_WYSP, d = Math.hypot(px - x, pz - z); if (i >= 0 && j >= 0 && i < BOK_WYSP && j < BOK_WYSP && d < ile && brzegWysp(px, pz) > 0.5) { ile = d; naj = j * BOK_WYSP + i; } }
  return naj;
}
function odleglosciWysp(cel1) {
  const { drogi } = miejsce.wyspy;
  if (drogi.has(cel1)) return drogi.get(cel1);
  if (drogi.size > 12) drogi.delete(drogi.keys().next().value);
  const wolna = (miejsce.wyspy.wolne ||= Uint8Array.from({ length: BOK_WYSP * BOK_WYSP }, (_, k) => (brzegWysp((k % BOK_WYSP - (BOK_WYSP - 1) / 2) * KRATKA_WYSP, (Math.floor(k / BOK_WYSP) - (BOK_WYSP - 1) / 2) * KRATKA_WYSP) > 0.5 ? 1 : 0)));
  const ile = new Uint16Array(BOK_WYSP * BOK_WYSP).fill(65535), kolejka = new Int32Array(BOK_WYSP * BOK_WYSP);
  let od = 0, konca = 1;
  ile[cel1] = 0; kolejka[0] = cel1;
  while (od < konca) { const k = kolejka[od++], i = k % BOK_WYSP; for (const n of SASIEDZI_WYSP) { const q = k + n; if (q >= 0 && q < ile.length && Math.abs(q % BOK_WYSP - i) <= 1 && wolna[q] && ile[q] === 65535) { ile[q] = ile[k] + 1; kolejka[konca++] = q; } } }
  drogi.set(cel1, ile);
  return ile;
}
const SASIEDZI_WYSP = [1, -1, BOK_WYSP, -BOK_WYSP, BOK_WYSP + 1, BOK_WYSP - 1, 1 - BOK_WYSP, -BOK_WYSP - 1];
function drogaWyspami(kto, dokad) {
  const t = kto.trasaWysp;
  if (t && t.miejsce === miejsce && t.do > czasGry && Math.hypot(t.cx - dokad.x, t.cz - dokad.z) < 3 && odleglosc(kto, t.p) > 1.2) return t.p;
  if (prostoWyspami(kto, dokad)) { kto.trasaWysp = null; return dokad; }
  const tu = kratkaWysp(kto.x, kto.z), tam = kratkaWysp(dokad.x, dokad.z);
  if (tu === null || tam === null) return dokad;
  const ile = odleglosciWysp(tam);
  if (ile[tu] === 65535) return dokad;
  let k = tu, p = null;
  for (let n = 0; n < 16 && ile[k]; n++) {
    k = SASIEDZI_WYSP.map((s) => k + s).filter((q) => ile[q] < ile[k])[0] ?? k;
    const q = { x: (k % BOK_WYSP - (BOK_WYSP - 1) / 2) * KRATKA_WYSP, z: (Math.floor(k / BOK_WYSP) - (BOK_WYSP - 1) / 2) * KRATKA_WYSP };
    if (p && !prostoWyspami(kto, q)) break;
    p = q;
  }
  if (!p) return dokad;
  kto.trasaWysp = { miejsce, p, cx: dokad.x, cz: dokad.z, do: czasGry + 0.5 };
  return p;
}

// ---------- Wygląd: mosty, chmury i skały w powietrzu ----------

function zbudujMosty() {
  const { mosty } = miejsce.wyspy, los = losowanie(77);
  for (const [x1, z1, x2, z2, szer] of mosty) {
    const dl = Math.hypot(x2 - x1, z2 - z1), kx = (x2 - x1) / dl, kz = (z2 - z1) / dl, kat = Math.atan2(kx, kz);
    // Droga do strefy mija kilka wysp, więc jeden odcinek to czasem dwa osobne mosty.
    let b2 = null, sx = 0, sz = 0, y0 = 0, slupy = [], nr = 0;
    const koniec = () => {
      if (!b2) return;
      for (const k of [-1, 1]) for (let i = 1; i < slupy.length; i++) { const [a, c1] = [slupy[i - 1], slupy[i]].map((p) => [p.x + kz * k * szer - sx, p.y + 1 - y0, p.z - kx * k * szer - sz]), s = a.map((v, j) => (v + c1[j]) / 2 - (j === 1 ? 0.22 : 0)); rura(b2, a, s, 0.03, 0.03, "#c8b088", 5); rura(b2, s, c1, 0.03, 0.03, "#c8b088", 5); }
      dodajBryle(b2, null, sx, sz); b2 = null; slupy = [];
    };
    for (let d = 0; d < dl; d += 0.6) {
      const x = x1 + kx * d, z = z1 + kz * d;
      if (ladWysp(x, z) > 1.4) { koniec(); continue; }
      const y = miejsce.wysokosc(x, z);
      if (!b2) { b2 = new Bryla(); sx = x; sz = z; y0 = y; nr = 0; }
      b2.dodaj(deska(szer * 2 + 0.15 + los() * 0.3, 0.12, 0.5), barwa("#94704a").multiplyScalar(0.78 + los() * 0.4).getStyle(), [x - sx, y - y0 - 0.03, z - sz], [0, kat + (los() - 0.5) * 0.05, 0]);
      if (nr++ % 5 === 0) { slupy.push({ x, y, z }); for (const k of [-1, 1]) b2.dodaj(walec(0.07, 0.09, 1.3, 7), "#6a4a34", [x - sx + kz * k * szer, y - y0 + 0.45, z - sz - kx * k * szer]); }
    }
    koniec();
  }
}
function zbudujChmury() {
  const los = losowanie(515), grupa = new THREE.Group(), material = new THREE.MeshLambertMaterial({ color: "#a9b9cf", emissive: "#4a5c78", emissiveIntensity: 0.22 }), materialDna = new THREE.MeshLambertMaterial({ color: "#a9b9cf", emissive: "#4a5c78", emissiveIntensity: 0.22, vertexColors: true });
  const dno = new THREE.PlaneGeometry(900, 900, 176, 176).rotateX(-Math.PI / 2), p = dno.attributes.position, barwy = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, WYSPY.chmury - 1.5 + Math.sin(x * 0.07) * Math.cos(z * 0.083) * 1.6 + Math.sin(x * 0.19 + z * 0.13) * Math.cos(z * 0.23 - x * 0.07) * 1.7); const j = 0.86 + 0.16 * Math.sin(x * 0.11 + 2) * Math.cos(z * 0.14) + 0.12 * Math.sin(x * 0.31 - z * 0.27) + los() * 0.05; barwy.push(j * 0.96, j * 0.99, j * 1.04); }
  dno.setAttribute("color", new THREE.Float32BufferAttribute(barwy, 3));
  dno.computeVertexNormals();
  grupa.add(new THREE.Mesh(dno, materialDna));
  const klab = new THREE.IcosahedronGeometry(1, 2), klebow = 5, ile = (ustawienia.oszczednie ? 60 : ustawienia.prosto ? 130 : 260) * klebow, m = new THREE.InstancedMesh(klab, material, ile), o = new THREE.Object3D(), kolor = new THREE.Color();
  // Każda chmura to kilka kul: duże w środku, małe na brzegach i u góry.
  for (let i = 0; i < ile; i += klebow) {
    let x = 0, z = 0;
    for (let q = 0; q < 12; q++) { const a = los() * 6.3, d = Math.sqrt(los()) * (i % 4 ? 285 : 390); x = Math.cos(a) * d; z = Math.sin(a) * d; if (d > 285 || ladWysp(x, z) < -6) break; }
    const R = 4.5 + los() * 6, ton = 0.86 + los() * 0.3;
    for (let q = 0; q < klebow; q++) {
      const a = q * 1.26 + los(), d = q ? R * (0.55 + los() * 0.55) : 0, r = q ? R * (0.42 + los() * 0.3) : R;
      o.position.set(x + Math.cos(a) * d, WYSPY.chmury - 1.6 + (q ? los() * R * 0.28 : 0), z + Math.sin(a) * d); o.rotation.set(0, los() * 6.3, 0); o.scale.set(r, r * (0.5 + los() * 0.14), r * (0.85 + los() * 0.25)); o.updateMatrix(); m.setMatrixAt(i + q, o.matrix); m.setColorAt(i + q, kolor.setScalar(ton * (0.95 + los() * 0.1)));
    }
  }
  m.frustumCulled = false;
  grupa.add(m); miejsce.grupa.add(grupa);
  miejsce.chmury = grupa; miejsce.doZwolnienia.push(dno, klab, material, materialDna);
}
// Drobne wysepki, na które nie da się wejść: w przerwach między wyspami i daleko na horyzoncie.
function zbudujSkalyWPowietrzu() {
  const los = losowanie(909), paczki = new Map();
  for (let i = 0, n = 0; i < 900 && n < (ustawienia.oszczednie ? 26 : 54); i++) {
    const daleko = n % 3 === 0, a = los() * 6.3, d = daleko ? 280 + los() * 70 : 50 + los() * 210, x = Math.cos(a) * d, z = Math.sin(a) * d, r = daleko ? 4 + los() * 9 : 1 + los() * 2.2;
    if (d < 288 && ladWysp(x, z) > -r - 3.5 || !daleko && odMostu(x, z) < r + 5) continue;
    const klucz = Math.floor(a / 0.8), b2 = paczki.get(klucz) || new Bryla(), y = daleko ? los() * 16 - 8 : -8 + los() * 5, zielen = barwa("#6a9a4e").multiplyScalar(0.85 + los() * 0.3).getStyle(), s = barwa("#8f8478").multiplyScalar(0.85 + los() * 0.25).getStyle();
    paczki.set(klucz, b2); n++;
    b2.dodaj(glaz(r, i, 3), s, [x, y - r * 0.55, z], [0, los() * 6, 0], [1, 0.8, 0.9]).dodaj(glaz(r * 0.62, i + 3, 3), s, [x + r * 0.1, y - r * 1.3, z], [0, los() * 6, 0], [0.9, 1.3, 0.9]).dodaj(kula(r * 0.98, 2), zielen, [x, y - 0.1 * r, z], [], [1, 0.24, 0.9]);
    if (r > 2.4) for (let q = 0; q < 3; q++) { const px = x + (los() - 0.5) * r, pz = z + (los() - 0.5) * r, h = r * (0.25 + los() * 0.25); b2.dodaj(walec(0.06 * h, 0.1 * h, h, 6), "#6a4e38", [px, y + h * 0.5, pz]).dodaj(kula(h * 0.55, 1), zielen, [px, y + h * 1.2, pz], [], [1, 0.85, 1]); }
  }
  const y0 = miejsce.wysokosc(0, 0);
  for (const b2 of paczki.values()) dodajBryle(b2, null, 0, 0).position.y = y0;
}
function zbudujPrady() {
  for (const p of miejsce.wyspy.prady) {
    const b2 = new Bryla(), s = new Bryla();
    for (let i = 0; i < 9; i++) { const a = i * 0.698; b2.dodaj(glaz(0.3, i, 2), i % 2 ? "#a8b0b8" : "#c4ccd2", [Math.sin(a) * 1.5, 0.06, Math.cos(a) * 1.5], [0, a, 0], [1.1, 0.6, 0.8]); }
    for (const r of [0.5, 0.9, 1.25]) s.dodaj(kolko(r, 0.025, Math.PI * 1.5, 26), "#c8f0ff", [0, 0.12, 0], [Math.PI / 2, 0, r * 4]);
    dodajBryle(b2, s, p.x, p.z);
    miejsce.blaski?.push([p.x, p.z, 3, "#a8e0ff"]);
  }
}
function zbudujNiebo1() { zbudujMosty(); zbudujPrady(); zbudujChmury(); zbudujSkalyWPowietrzu(); }
function ruszWyspy(dt) {
  if (!miejsce?.wyspy || !bohater) return;
  miejsce.chmury.position.x = Math.sin(czasGry * 0.017) * 14; miejsce.chmury.position.z = Math.cos(czasGry * 0.013) * 11; miejsce.chmury.position.y = Math.sin(czasGry * 0.09) * 0.5;
  for (const p of miejsce.wyspy.prady) if (Math.random() < dt * 12 && Math.hypot(p.x - bohater.x, p.z - bohater.z) < 38) { const a = Math.random() * 6.3; czastka(p.x + Math.cos(a) * 1.2, miejsce.wysokosc(p.x, p.z) + 0.2, p.z + Math.sin(a) * 1.2, -Math.sin(a) * 2.2, 3.4 + Math.random() * 2, Math.cos(a) * 2.2, "#dcf6ff", 1.1, 0); }
}

// ---------- Lot z prądem ----------

function pradObok() {
  if (!miejsce.wyspy || bohater.lot || bohater.wWalce > 0) return null;
  const p = miejsce.wyspy.prady.find((q) => odleglosc(q, bohater) < 2.6);
  return p ? { opis: `🌀 Skocz w prąd: ${p.dokad}`, zrob: () => skoczWPrad(p) } : null;
}
function skoczWPrad(p) {
  const b2 = bohater, d = odleglosc(p, p.cel), a = katDo(p, p.cel);
  if (b2.martwy || b2.lot) return;
  zsiadz(); koniecLowienia();
  b2.przewrot = b2.atak = -1; b2.pokaz = null; b2.kat = a;
  // Ląduje kawałek za kręgiem, żeby od razu nie proponowało powrotu.
  b2.lot = { x1: b2.x, z1: b2.z, x2: p.cel.x + Math.sin(a) * 3.4, z2: p.cel.z + Math.cos(a) * 3.4, u: 0, czas: Math.max(1.3, d / WYSPY.lot), luk: Math.min(14, WYSPY.luk * (0.5 + d / 90)) };
  zagrajDzwiek("unik"); pierscien(b2.x, b2.z, 2.4, "swiatlo"); rozprysnij(b2.x, b2.y + 0.4, b2.z, "swiatlo", 26, 8);
}
// Zastępuje zwykły ruch bohatera, dopóki leci.
function lecBohaterem(dt) {
  const b2 = bohater, l = b2.lot, g = b2.model.grupa;
  l.u = Math.min(1, l.u + dt / l.czas); b2.nietykalny = Math.max(b2.nietykalny || 0, 0.3); b2.idzie = 0;
  const t = l.u * l.u * (3 - 2 * l.u);
  b2.x = l.x1 + (l.x2 - l.x1) * t; b2.z = l.z1 + (l.z2 - l.z1) * t;
  if (l.u >= 1) { b2.lot = null; wypchnij(b2, b2.r); }
  b2.y = miejsce.wysokosc(b2.x, b2.z) + (b2.lot ? Math.sin(l.u * Math.PI) * l.luk : 0);
  g.position.set(b2.x, b2.y, b2.z); g.rotation.y += roznicaKatow(b2.kat, g.rotation.y) * Math.min(1, dt * 18);
  if (Math.random() < dt * 50) czastka(b2.x + (Math.random() - 0.5) * 1.4, b2.y + Math.random() * 1.8, b2.z + (Math.random() - 0.5) * 1.4, -Math.sin(b2.kat) * 5, 0.4, -Math.cos(b2.kat) * 5, "#e4f8ff", 0.7, 0);
  ruszModel(b2.model, { t: czasGry, trafiony: false, walka: false, idzie: 0, atak: -1, rodzaj: b2.rodzaj, ktory: 0, pokaz: null, zamach: 0, pada: 0, przewrot: b2.lot && l.u > 0.2 && l.u < 0.55 ? (l.u - 0.2) / 0.35 : -1 });
  if (!b2.lot) { pierscien(b2.x, b2.z, 2.6, "swiatlo"); rozprysnij(b2.x, b2.y + 0.2, b2.z, "dym", 18, 6); wstrzasnij(0.2); }
}
function rysujWyspyNaMapie(p, X, Z, skala) {
  const { kola, mosty, prady } = miejsce.wyspy;
  p.fillStyle = "#cfe4f2"; p.beginPath(); p.arc(X(0), Z(0), miejsce.granica * skala, 0, 7); p.fill();
  p.strokeStyle = "#a8845a"; p.lineCap = "round";
  for (const [x1, z1, x2, z2, szer] of mosty) { p.lineWidth = Math.max(2, szer * 2 * skala); p.beginPath(); p.moveTo(X(x1), Z(z1)); p.lineTo(X(x2), Z(z2)); p.stroke(); }
  p.fillStyle = BARWY_MAPY.wyspy;
  for (const k of kola) { p.beginPath(); for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20, r = promienWyspy(k, a); p.lineTo(X(k.x + Math.cos(a) * r), Z(k.z + Math.sin(a) * r)); } p.fill(); }
  p.fillStyle = "#3f9fd0";
  for (const q of prady) { p.beginPath(); p.arc(X(q.x), Z(q.z), Math.max(2.5, 2.2 * skala), 0, 7); p.fill(); }
}

// ---------- Ciosy bossów ----------

Object.assign(WLASNE_CIOSY, {
  // Równe pasy piór. W drugiej serii spadają tam, gdzie przed chwilą było bezpiecznie.
  deszczPior: { nazwa: "Deszcz piór", pole: "swiatlo", zrob: (w, m) => {
    const n = m ? 4 : 2, kat = katDo(w, w.cel), { x, z } = w.cel;
    kroki(w, 1, Array.from({ length: n }, (_, i) => () => { const a = kat + (i > 1 ? Math.PI / 2 : 0), kx = Math.sin(a), kz = Math.cos(a); for (let j = -2; j <= 2; j++) { const bok = j * 5 + (i % 2 ? 2.5 : 0); ostrzez(w, { ksztalt: "linia", x: x + kz * bok - kx * 12, z: z - kx * bok - kz * 12, kat: a, dl: 24, szer: 2.6, czas: 0.95, sila: 2.1, styl: "swiatlo" }); } }));
    return n + 0.1; } },
  // Cztery ramiona obracają się wokół bossa: trzeba iść razem z nimi.
  skrzydlaMlyna: { nazwa: "Skrzydła młyna", pole: "piasek", zrob: (w, m) => {
    const od = katDo(w, w.cel) + 0.5, strona = Math.random() < 0.5 ? 1 : -1, n = m ? 9 : 6, { x, z } = w;
    kroki(w, 0.42, Array.from({ length: n }, (_, i) => () => { for (let k = 0; k < 4; k++) ostrzez(w, { ksztalt: "linia", x, z, kat: od + strona * i * 0.26 + k * Math.PI / 2, dl: 15, szer: 2, czas: 0.95, sila: 1.7, styl: "uderzenie" }); if (m && i === n - 1) kolo(w, x, z, 5, 1.1, 2.6, "uderzenie"); }));
    return n * 0.42 + 0.7; } },
  // Trzaska połową pokoju, a zaraz potem drugą: trzeba przebiec na drugą stronę bossa.
  trzaskDrzwi: { nazwa: "Trzaśnięcie drzwiami", pole: "cisza", zrob: (w, m) => {
    const n = m ? 4 : 2, kat = katDo(w, w.cel), { x, z } = w;
    kroki(w, 1.15, Array.from({ length: n }, (_, i) => () => { zagrajDzwiek("sztuczka"); ostrzez(w, { ksztalt: "stozek", x, z, kat: kat + (i % 2) * Math.PI, luk: 1.5, r: 15, czas: i ? 1.1 : 1.3, sila: 2.7, styl: "mrok", potem: () => { if (zyje(w) && m) { const a = kat + (i % 2) * Math.PI; for (const b2 of [-0.8, 0, 0.8]) pociskWroga(w, a + b2, 9, 0.9); } } }); }));
    return n * 1.15 + 0.2; } },
  // Wiatr spycha na zewnątrz, a bezpiecznie jest tylko w samym środku.
  okoWiru: { nazwa: "Oko wiru", pole: "lod", zrob: (w, m) => {
    const czas = m ? 2.3 : 2.1;
    ciagnij(w, czas, m ? -3.6 : -2.8);
    ostrzez(w, { ksztalt: "pierscien", x: w.x, z: w.z, r1: 4.6, r: 17, czas, sila: 3, styl: "lod", potem: () => { if (zyje(w) && m) for (let i = 0; i < 8; i++) pociskWroga(w, w.kat + i * 0.785, 9, 0.9); } });
    if (m) poCzasie(czas, () => { if (zyje(w)) kolo(w, w.x, w.z, 5, 1.1, 2.5, "lod"); });
    return czas + (m ? 1.1 : 0.1); } },
});
Object.assign(ROLA_WROGA, { harpia: "lucznik", rokh: "berserker", dmuchawiec: "wybuchowy", zarnowiec: "berserker", lokator: "przywolywacz", piecowy: "berserker", goniec: "lucznik", strazOka: "tarczownik" });

// ---------- Boss świata ----------

BOSSOWIE_SWIATA.wyspy = { id: "latawiec", od: 19, stroj: "latawcowa" };
PRZECIWNICY.latawiec = { slabosc: ["ogien", "ostrze"], odpornosc: ["swiatlo"], boss: true, sztuczka: "skrzydlaMlyna", faza: "szal", nazwa: "Latawiec bez sznurka", zycie: 236, atak: [14, 20], doswiadczenie: 240, rozmiar: 1.8, lupy: { skora: [8, 10], krysztal: [4, 5], serce: [6, 6] } };
WYGLADY.latawiec = ["smok", { kolor: "#d8443a", kolor2: "#f0c04a", brzuch: "#fff4d8", kolce: "#4a9ad8", oczy: "#ffffff", skrzydla: 1.15, szyja: 12, glowaR: 5.6, runy: "#ffe88a" }];
Object.assign(STROJE, {
  latawcowa: { dzial: "barwa", nazwa: "Latawiec", kolor: "#d8543a", boss: "latawiec" }, podniebna: { dzial: "plaszcz", nazwa: "Skrawek nieba", kolor: "#a8d8f8", osiagniecie: "wyspy" },
});
SPIS_WROGOW.set("latawiec", ["latawiec", null, true, false, "Bossowie świata"]);
OSIAGNIECIA.wyspy = { ikona: "🪁", nazwa: "Można już odetchnąć", opis: "Dojdź do końca Oka cyklonu", warunek: (p) => p.ukonczone.okoCyklonu };
MEBLE.kolyskaGwiazd = zdobyczny("🛏️", "Kołyska z ostatniego domu", "okoCyklonu", 18, 0.7, (b2, s) => {
  for (const x of [-0.55, 0.55]) b2.dodaj(kolko(0.5, 0.05, Math.PI, 18), DREWNO_MEBLI, [x, 0.52, 0], [Math.PI, Math.PI / 2, 0]);
  b2.dodaj(kostka(1.2, 0.1, 0.62), DREWNO_MEBLI, [0, 0.34, 0]);
  for (const z of [-0.32, 0.32]) b2.dodaj(kostka(1.2, 0.34, 0.06), DREWNO_MEBLI, [0, 0.54, z]);
  for (const x of [-0.6, 0.6]) b2.dodaj(kostka(0.06, 0.5, 0.62), DREWNO_MEBLI, [x, 0.62, 0]);
  b2.dodaj(kula(0.3), "#cfe4f8", [0, 0.48, 0], [], [1.7, 0.45, 0.85]);
  for (const [x, k] of [[-0.2, "#ffe08a"], [0.2, "#bfe8ff"]]) s.dodaj(new THREE.OctahedronGeometry(0.09), k, [x, 0.72, 0], [], [0.8, 1.2, 0.8]);
});

// ---------- Znaleziska i miejsce obrony ----------

Object.assign(ZNALEZISKA, {
  "🪶": (b2) => { b2.dodaj(obly([[0, 0.12, 0, 0.018], [0.05, 0.5, 0, 0.016], [0.18, 0.88, 0, 0.004]], 6), "#f0f4fa"); for (const k of [-1, 1]) for (let i = 0; i < 7; i++) { const t = 0.25 + i * 0.1; b2.dodaj(plyta([[0, 0], [k * 0.13, 0.08], [k * 0.1, 0.16], [0, 0.1]], 0.012), i % 3 ? "#5a78b8" : "#8fb0e8", [0.18 * t * t, 0.1 + t * 0.78, 0]); } },
  "🗝️": (b2, s) => { b2.dodaj(kolko(0.13, 0.035, Math.PI * 2, 18), "#c9973a", [0, 0.82, 0]).dodaj(walec(0.03, 0.03, 0.5, 8), "#c9973a", [0, 0.44, 0]); for (const y of [0.24, 0.34]) b2.dodaj(kostka(0.14, 0.05, 0.04), "#c9973a", [0.08, y, 0]); s.dodaj(kula(0.04, 0), "#fff0b0", [0, 0.82, 0]); },
});
KLOCKI.kolowrot = (b2) => {
  b2.dodaj(kostka(3, 0.24, 2.2), "#8d8a84", [0, 0.08, 0]);
  for (const k of [-1, 1]) { b2.dodaj(kostka(0.26, 2.3, 0.3), "#6a4a34", [k * 1.15, 1.2, 0]); for (const z of [-0.6, 0.6]) b2.dodaj(kostka(0.18, 1.7, 0.18), "#7a5a40", [k * 1.15, 0.9, z], [z > 0 ? -0.55 : 0.55, 0, 0]); b2.dodaj(kolko(0.72, 0.07, Math.PI * 2, 22), "#4a4650", [k * 1.42, 1.7, 0], [0, Math.PI / 2, 0]); for (let i = 0; i < 4; i++) b2.dodaj(kostka(0.07, 1.4, 0.09), "#6a4a34", [k * 1.42, 1.7, 0], [i * 0.785, 0, 0]); }
  b2.dodaj(walec(0.42, 0.42, 2.1, 18), "#94704a", [0, 1.7, 0], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 9; i++) b2.dodaj(kolko(0.47, 0.06, Math.PI * 2, 16), "#6a6a76", [-0.84 + i * 0.21, 1.7, 0], [0, Math.PI / 2, 0]);
  for (let i = 0; i < 8; i++) b2.dodaj(kolko(0.13, 0.04, Math.PI * 2, 9), "#6a6a76", [0.2, 1.5 - i * 0.19, 0.5 + i * 0.13], [0.5, i % 2 ? Math.PI / 2 : 0, 0], [0.8, 1.2, 1]);
};
MIEJSCA_SCENEK.kolowrot = (m) => { m.postaw("kolowrot", 0, 0, 0); m.model("barrel_large", 0.5, -2.2, -0.7, 0, "drewno"); zasieki(m, 3.6, [0.6, -0.6, 1.8, -1.8, Math.PI]); m.postaw("pochodnia", 0, 3.1, 0); m.zapora(0, 0, 1.4); m.osoba(16, -0.9, 2, 0, "wola"); m.straz(1.2, 2.2, 0.4); };
OBRONY["kołowrót Kotwicy"] = "kolowrot";

// ---------- Opowieść: księga trzecia ----------

Object.assign(OSOBY_SCEN, { Halny: () => WYGLADY.halny, Gromopióra: () => WYGLADY.gromopiora, "Tymek od latawca": ["czlowiek", { szer: 4, glowaR: 6.6, wzrost: -4, wlosy: "#c8783c", tunika: "#d8443a", rekaw: "#f0e4cc", chusta: "#f0c04a" }] });
const IMIONA_WYSP = ["gniazdaBurz", "mlyny", "porzucone", "okoCyklonu"];
Object.assign(WSPOMNIENIA, {
  gniazdaBurz: ["Latarnik Bruno", "W czasie burzy liczył na głos sekundy między błyskiem a grzmotem, żeby syn się nie bał. Syn do dziś liczy. Nie boi się niczego."],
  mlyny: ["Młynarka Fela", "Oddawała sąsiadom o garść mąki więcej, niż przynieśli ziarna. „Wiatr dorzucił” mówiła. Wszyscy wiedzieli, że to nie wiatr."],
  porzucone: ["Pani spod siódemki", "Zostawiła klucz pod doniczką na wypadek, gdyby ktoś nie miał dokąd wrócić. Przez czterdzieści lat klucza użyto trzy razy. „I dobrze, że leżał” mówiła."],
  okoCyklonu: ["Chłopiec z balonikiem", "Puścił go, żeby zobaczyć, dokąd leci. Nie płakał. Pomachał i powiedział: „Baw się dobrze”. Halny pamięta to do dziś, słowo w słowo."],
});
const iskraZGory = () => wybrano("arksi", "rozbita") && nieboNaNowo();
Object.assign(SCENY, {
  "kraina-wyspy": () => [
    ["", "Milan rozwija żagiel do góry nogami, przywiązuje do dziobu siedem gęsi i siada, jakby robił to co tydzień. Łódź odrywa się od wody."],
    ["Przewoźnik Milan", "Skoro da się zejść po drabinie na dno, to da się i popłynąć w górę. Tylko nie patrz w dół. W dole jest strasznie dużo dołu."],
    ["", "Nad chmurami wiszą wyspy. Kawałek sadu. Podwórko z trzepakiem. Pół ulicy. Na jednej stoi huśtawka i jeszcze się buja."],
    iskraZGory() ? ["Iskra", "Tutaj! Stąd do Astry jest jeden skok, więc pozwoliła mi zejść. Wiem, że po tamtym lustrze trudno nam rozmawiać. Ale to miejsce… ja je znam."] : ["Iskra", "Znam to miejsce. Spadałam tędy. Tylko że wtedy nie było tu żadnych wysp. Było samo nic."],
    { imie: ["Iskra", "Zorza została na dole i macha. Mówi, że ktoś musi pilnować, czy niebo dobrze się odbija."], siostry: ["Iskra", "Astra i ta mała z lustra patrzą na nas, jedna z góry, druga z dołu. Czuję się trochę jak kanapka."], razem: ["Iskra", "Połowa mnie pamięta, jak spadałam. Druga połowa pamięta, jak na to patrzyła. I obie nie wiedzą, kto puścił."] }[postac.decyzje.arksi] || ["Iskra", "Przez całe życie pytam o jedno: kto wtedy puścił moją rękę? Astra mówi, że nie ona. Ja też nie."],
    ["Tymek od latawca", "To proste. Wiatr. Mojego latawca też puścił. Znaczy, zabrał. Znaczy… możecie go poszukać? Jest czerwony i ostatnio zrobił się bardzo duży."],
    ["Hela z Rozdroża", "Poczta działa i tu, listy same przylatują. Wszystkie mają ten sam adres: „Do domu”. Bez ulicy. Bez numeru. Nie wiem, gdzie je zanieść."]],

  "boss-gniazdaBurz": () => [["Gromopióra", "ANI KROKU. ONE ŚPIĄ. JAK KTÓREŚ PĘKNIE, BĘDZIE GRAD WIELKOŚCI KRÓW."], ["Iskra", "Pióra spadają pasami! Najpierw stań między nimi, a potem przeskocz tam, gdzie już spadły."]],
  "po-gniazdaBurz": () => [
    ["Gromopióra", "Dawniej burza wykluwała się raz na miesiąc. Teraz co noc. Jak ktoś nie śpi i wzdycha, to jajka to czują."],
    ["Ty", "Kto nie śpi?"],
    ["Gromopióra", "Ten, który nosi. Od nocy, kiedy upuścił gwiazdę. Widziałam ją, malutka była, krzyczała „łap mnie”. A on miał pełne ręce."],
    ["Iskra", "…To ja. To ja tak krzyczałam."],
    ...(wybrano("piskle", "przygarniete") || wybrano("piskle", "wolne") ? [["", "Smok, którego życie było kiedyś w twoich rękach, próbuje usiąść na jednym z jajek. Gromopióra patrzy na niego długo. „Ten może zostać” mówi. „Ale niech nie ziewa”."]] : [])],
  "boss-mlyny": () => [["Młynarz Bezsenny", "Nie zatrzymuj! Jak staną, on się znudzi. Jak się znudzi, to pomyśli. A jak pomyśli, to mu się ręce zaczną trząść!"], ["Iskra", "Ramiona się kręcą. Nie uciekaj przed nimi, tylko idź razem z nimi, dookoła!"]],
  "po-mlyny": () => [
    ["Młynarz Bezsenny", "Dziewięć lat nie spałem. Kręcę, żeby słyszał, że ktoś tu jest. Samemu się trzyma najgorzej."],
    ["Młynarz Bezsenny", "On był wtedy młody. Bawił się z dwiema gwiazdami w karuzelę. Kręcił nimi, kręcił, a one piszczały ze szczęścia: szybciej, szybciej!"],
    ["Iskra", "Pamiętam. O nie. Pamiętam. To ja wołałam „szybciej”."],
    ["Młynarz Bezsenny", "I ręka się wyślizgnęła. Nikt nie puścił. Po prostu się wyślizgnęła. Ale spróbuj to powiedzieć komuś, kto trzymał."],
    ...(postac.decyzje.piesn ? [["", "Nucisz kołysankę z karczmy Jagny. Młyn łapie rytm i zwalnia. Młynarz zasypia na stojąco, w pół słowa."]] : [])],
  "boss-porzucone": () => [["Gospodyni Pustych Domów", "Nareszcie goście! Buty zostawcie przy progu. Płaszcze na wieszak. A drzwi zamknę ja. Na zawsze, dobrze?"], ["Iskra", "Trzaska najpierw jedną połową pokoju, a potem drugą. Przebiegnij koło niej na drugą stronę!"]],
  "po-porzucone": () => [
    ["Gospodyni Pustych Domów", "Ludzie wyjeżdżają na chwilę. Zostawiają kubek na stole. A potem chwila się przedłuża. On to wszystko podnosi, zanim się zawali."],
    ["", "W ostatnim domu stoi kołyska. Jest pusta, ale ciepła. W pościeli zostały dwa małe wgniecenia, jedno przy drugim."],
    ["Iskra", "To nasza. Moja i Astry. On ją trzyma tyle lat. Czekał, aż wrócę do domu."],
    ["", { imie: "Iskra długo milczy. „Zorza nigdy nie miała kołyski” mówi. „Zapytam ją, czy chce tę”.", siostry: "Iskra mierzy wgniecenia dłonią. „Zmieści się i trzecia, jak się posuniemy”.", razem: "Iskra kładzie się w kołysce i wypełnia oba wgniecenia naraz. „Pasuje” szepcze.", rozbita: "Iskra poprawia pościel, żeby wgniecenia było widać. „Powinno być trzecie” mówi cicho." }[postac.decyzje.arksi] || "Iskra głaszcze brzeg kołyski, jakby to było zwierzę, które długo czekało."],
    ["Gospodyni Pustych Domów", "Idźcie do niego. Ale delikatnie. On nie jest zły, tylko okropnie zmęczony."]],
  "boss-okoCyklonu": () => [
    ["", "W samym środku wichury jest cicho. Stoi tam ktoś ogromny i siwy, z rękami nad głową. Ręce drżą."],
    ["Halny", "Cofnijcie się. Mam pełne ręce. Sad. Podwórko. Siedemdziesiąt trzy domy. Huśtawka. Wszystko trzymam. Wszystko."],
    ["Iskra", "To ja. Ta, co wołała „szybciej”."],
    ["Halny", "Nie. NIE. Jej nie ma. Puściłem. Jeden raz, na jedno mrugnięcie. Nikt mnie już nie nabierze. NIE PUSZCZĘ!"],
    ["Iskra", "On cię odpycha! W środku, tuż przy nim, jest cicho. Biegnij do oka!"]],
  "po-okoCyklonu": () => [
    ["Halny", "To naprawdę ty. Urosłaś. Świecisz inaczej. Bałem się, że jak spojrzę w dół, to zobaczę…"],
    ["Iskra", "Zobaczyłbyś mnie, jak uczę się chodzić po ziemi. Było bardzo dużo błota. Nikt mnie nie puścił, wiesz? Kręciliśmy się za szybko. Wszyscy troje."],
    ["Halny", "Ręce mnie bolą. Tak bardzo mnie bolą. Ale jeśli je opuszczę, wszystko spadnie. Co mam zrobić?"],
    { wybor: [
      ["„Postaw je. Po jednej, powoli”.", () => { pamietaj("wiatr", "ladowanie"); zmienReputacje(10); }, [["Halny", "A jak źle postawię?"], ["Iskra", "To poprawimy. Domy to nie gwiazdy, nie obrażą się."], ["", "Pierwsza ląduje huśtawka. Halny czeka, aż przestanie się bujać, i dopiero wtedy cofa palce. Potem oddycha. To najdłuższy oddech, jaki ktokolwiek słyszał."]]],
      ["„Trzymaj dalej, ale nie w pojedynkę”.", () => { pamietaj("wiatr", "mlyny"); zmienReputacje(8); }, [["", "Rozwijasz łańcuchy z kołowrotu Kotwicy. Młynarz bierze jeden, Gospodyni drugi, Gromopióra łapie trzeci w dziób. Tymek chwyta swój sznurek od latawca."], ["Halny", "Lżej. Jest… lżej. Czemu nikt mi nie powiedział, że tak można?"], ["Iskra", "Nie zapytałeś. My też nie. Wszyscy tu jesteśmy trochę niemądrzy."]]],
      ["Zabierz mu oddech", () => { pamietaj("wiatr", "sila"); zmienReputacje(-20); }, [["", "Wiatr wchodzi w ciebie jak zimna woda. Halny opuszcza ręce i patrzy na nie, jakby były cudze."], ["", "Najdalsze wyspy kołyszą się i odpływają w chmury. Na szczęście były puste. Prawie na pewno były puste."], ["Iskra", "Teraz ty masz pełne ręce. Wiesz o tym, prawda?"]]],
      ...(IMIONA_WYSP.every((id) => postac.wspomnienia.includes(id)) ? [["⭐ Zawołaj wszystkich, których głosy niósł", () => { pamietaj("wiatr", "oddech"); zmienReputacje(22); }, [
        ["", "Mówisz ich imiona, jedno po drugim. Każde to kiedyś poniósł wiatr: krzyk przez pole, śmiech zza płotu, szept przez uchylone okno."],
        ["", "I wszyscy naraz robią wydech. Latarnik, młynarka, pani spod siódemki, chłopiec z balonikiem. Wyspy leżą na tym oddechu jak na poduszce."],
        ["Halny", "To… to nie ja trzymam. Trzyma się samo."],
        ["Astra", "Chodź spać. Kołyska jest za mała, ale coś wymyślimy."],
        ["", "Halny kładzie się w poprzek nieba i zasypia, zanim zdąży zamknąć oczy. Iskra przykrywa go chmurą. Potem drugą, bo wystają mu nogi."]]]] : [["🔒 Gdyby ktoś zebrał cztery imiona z wysp…", null]])] },
    { epilog: () => epilogWysp() }],
});
function epilogWysp() {
  const d = postac.decyzje, r = [["", "Tego roku lato pachnie sianem i świeżym praniem. Prawie nie wieje."]];
  r.push(["", { ladowanie: "Domy stoją teraz tam, gdzie ktoś ich potrzebował. Jeden wylądował w samym środku Rozdroża. Bogna zrobiła w nim szkołę i nie pyta, skąd ma dach w niebieskie dachówki.", mlyny: "Wieczorem w całej Kotwicy słychać łańcuchy. Ludzie trzymają je na zmianę, po godzinie. Kto ma dyżur, dostaje zupę i miejsce z najlepszym widokiem.", sila: "Nad morzem krążą kawałki dachów. Ludzie wołają za nimi po imieniu, jak za psami. Kiedy podnosisz rękę, wieje.", oddech: "Wyspy unoszą się i opadają bardzo powoli, jak ktoś, kto śpi. Dzieci mówią „ciii”, zanim zaczną się bawić." }[d.wiatr] || "Wyspy kołyszą się nad chmurami, a pod nimi rosną maki."]);
  r.push(["Hela z Rozdroża", d.wiatr === "sila" ? "Listy z adresem „Do domu” dalej przylatują. Kładę je na parapecie i otwieram okno. Tylko tyle umiem." : "Wiem już, gdzie nosić listy „Do domu”! Pod klucz z doniczki. Pani spod siódemki miała rację, komuś się w końcu przydał."]);
  r.push(["Tymek od latawca", d.wiatr === "sila" ? "Nie chcę już latawca. Boję się go puścić." : "Latawiec wrócił! Sam! Trochę się skurczył i chyba mu głupio. Przywiązałem go luźno, żeby mógł wychodzić."]);
  r.push(iskraZGory() ? ["Iskra", "Wracam na górę. Powiem Astrze, że to nie ona i że to nie ja. Długo na to czekałyśmy. I… poszukam okruchów tamtego lustra. Może jeszcze któryś odmacha."] : ["Iskra", { sila: "Zostanę z tobą. Ktoś musi ci mówić, kiedy masz odpocząć. Jemu nikt nie mówił.", oddech: "Pytanie, które miałam całe życie, zrobiło się nagle małe. Wyślizgnęła się. To wszystko. Można się po prostu wyślizgnąć i dalej być kochaną." }[d.wiatr] || "Wiesz, co mu powiedziałam na pożegnanie? „Szybciej!”. Najpierw zbladł. A potem zaczął się śmiać, aż pospadały jabłka."]);
  if (d.wojnaStron) r.push(epilogFrakcji(d.wojnaStron));
  r.push(["", d.wiatr === "sila" ? "Nocą budzi cię cisza. Podnosisz ręce, tak na wszelki wypadek. I trzymasz." : "Wieczorem coś porusza firanką, chociaż okno jest zamknięte. „Dobranoc” mówisz na wszelki wypadek. Firanka opada."]);
  r.push(["Tymek od latawca", "Nie idź jeszcze. Ktoś chodzi po Kotwicy i pyta, kto to wszystko zrobił. Zapytałem, kim jest. Powiedział, że nikim."]);
  return r;
}
ZRODLA_PREMII.push((dodaj) => dodaj({ ladowanie: { zycieProc: 0.09 }, mlyny: { pancerz: 0.05, zdobycz: 0.06 }, sila: { obrazenia: 0.09 }, oddech: { obrazenia: 0.05, zycieProc: 0.05, unik: 0.03 } }[postac.decyzje.wiatr] || {}));
