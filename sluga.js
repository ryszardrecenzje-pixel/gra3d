// Szkielet nekromanty: obrońca z mieczem i tarczą. Im więcej włożono w niego ulepszeń, tym większy i lepiej uzbrojony.

// od: ile siły z ulepszeń potrzeba. Siła to suma premii ze wszystkich źródeł (umiejętności, specjalizacja, warsztat).
const STOPNIE_SLUGI = [
  { nazwa: "Kościany sługa", od: 0, skala: 1.05 },
  { nazwa: "Kościany zbrojny", od: 0.25, skala: 1.12 },
  { nazwa: "Strażnik krypty", od: 0.75, skala: 1.2 },
  { nazwa: "Rycerz śmierci", od: 1.4, skala: 1.3 },
  { nazwa: "Czempion umarłych", od: 2.1, skala: 1.41 },
  { nazwa: "Król kości", od: 3, skala: 1.54 },
];
const silaSlugi = () => premia("slugaAtak") + premia("slugaZycie") + premia("slugaPancerz") * 2 + premia("slugaOslona") * 0.5;
const stopienSlugi = () => { const s = silaSlugi() + 1e-6; return STOPNIE_SLUGI.findLastIndex((x) => s >= x.od); };

// ---------- Uzbrojenie ----------

const rogKosci = (b2, k, x, y, z, dl, gr = 0.03) => b2.dodaj(obly([[x, y, z, gr], [x + k * dl * 0.45, y + dl * 0.4, z, gr * 0.7], [x + k * dl * 0.6, y + dl, z - dl * 0.1, 0.002]], 8), KOSC);
const czaszkaZdobna = (b2, s, r, [x, y, z], blask) => { b2.dodaj(rzezbaGlowy(r), KOSC, [x, y, z]); for (const k of [-1, 1]) { b2.dodaj(kula(r * 0.25, 0), "#17111d", [x + k * r * 0.3, y + r * 0.12, z + r * 0.72], [], [1.1, 1, 0.6]); s.dodaj(kula(r * 0.14, 0), blask, [x + k * r * 0.3, y + r * 0.12, z + r * 0.88]); } };
// Wielki miecz z czaszką w jelcu. od 0 do 2: coraz dłuższy, potem z runami, na końcu ze świecącym ostrzem.
const mieczGrobowy = (ile) => (b2, s, m, z) => {
  const dl = 0.98 + ile * 0.16, szer = 0.1 + ile * 0.018;
  klinga(b2, m, 0.12, dl, szer, 0.03);
  b2.dodaj(walec(0.02, 0.022, 0.24), "#2a2030", [0, 0, -0.02], LEZY).dodaj(kula(0.036), m, [0, 0, -0.16]);
  for (const k of [-1, 1]) b2.dodaj(obly([[0, 0, 0.09, 0.028], [k * 0.1, 0, 0.1, 0.022], [k * (0.18 + ile * 0.02), 0, 0.17, 0.003]], 8), KOSC);
  czaszkaZdobna(b2, s, 0.045, [0, 0.03, 0.09], z);
  if (ile > 0) for (let i = 0; i < 4 + ile; i++) s.dodaj(new THREE.BoxGeometry(0.036, 0.014, 0.05), z, [0, 0, 0.3 + i * 0.15]).dodaj(new THREE.BoxGeometry(0.014, 0.036, 0.05), z, [0, 0, 0.3 + i * 0.15]);
  if (ile > 1) for (const k of [-1, 1]) s.dodaj(obly([[0, k * szer * 0.5, 0.2, 0.006], [0, k * szer * 0.52, 0.75, 0.011], [0, 0, dl + 0.16, 0.003]], 6), z);
};
// Tarcza w kształcie wieka trumny, w kościanej ramie i z czaszką pośrodku.
const tarczaTrumienna = (q, ile) => (b2, s, m, z) => {
  const p = [[-0.17, 0.5], [0.17, 0.5], [0.31, 0.2], [0.17, -0.62], [-0.17, -0.62], [-0.31, 0.2]].map(([x, y]) => [x * q, y * q]), cx = -0.04, cy = 0.04, cz = 0.17;
  b2.dodaj(plyta(p, 0.05), m, [cx, cy, cz]);
  p.forEach(([x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; b2.dodaj(obly([[cx + x, cy + y, cz + 0.015, 0.03 * q], [cx + (x + x2) / 2, cy + (y + y2) / 2, cz + 0.02, 0.022 * q], [cx + x2, cy + y2, cz + 0.015, 0.03 * q]], 7), KOSC); });
  czaszkaZdobna(b2, s, 0.11 * q, [cx, cy + 0.12 * q, cz + 0.13 * q], z);
  // Skrzyżowane kości pod czaszką.
  for (const k of [-1, 1]) b2.dodaj(obly([[cx - k * 0.13 * q, cy - 0.08 * q, cz + 0.052, 0.026], [cx, cy - 0.21 * q, cz + 0.045, 0.014], [cx + k * 0.13 * q, cy - 0.34 * q, cz + 0.052, 0.026]], 7), KOSC);
  if (ile > 0) for (const [x, y, k] of [[-0.31, 0.2, -1], [0.31, 0.2, 1], [-0.17, 0.5, -1], [0.17, 0.5, 1]]) rogKosci(b2, k, cx + x * q, cy + y * q, cz, 0.16 + ile * 0.04);
  if (ile > 1) p.forEach(([x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; s.dodaj(obly([[cx + x * 0.86, cy + y * 0.86, cz + 0.03, 0.009], [cx + x2 * 0.86, cy + y2 * 0.86, cz + 0.03, 0.009]], 6), z); });
};
Object.assign(KSZTALT_BRONI, { mieczGrobowy: mieczGrobowy(0), mieczRunow: mieczGrobowy(1), mieczKrola: mieczGrobowy(2) });
Object.assign(KSZTALT_DRUGIEJ, {
  drewniana: (b2, s, m) => { b2.dodaj(toczony([[0, 0], [0.28, 0.01], [0.3, 0.035], [0.28, 0.05], [0, 0.07]], 24), DREWNO, [-0.04, 0, 0.2], [-Math.PI / 2, 0, 0]).dodaj(kolko(0.29, 0.018, Math.PI * 2, 24), m, [-0.04, 0, 0.17]).dodaj(polkula(0.075), m, [-0.04, 0, 0.18], [Math.PI / 2, 0, 0]); for (const x of [-0.13, 0.05]) b2.dodaj(kostka(0.035, 0.5, 0.02), m, [x, 0, 0.19]); },
  okuta: (b2, s, m, z) => { b2.dodaj(toczony([[0, 0], [0.2, 0.015], [0.34, 0.06], [0.365, 0.08], [0.33, 0.1], [0, 0.12]], 28), m, [-0.04, 0, 0.21], [-Math.PI / 2, 0, 0]).dodaj(kolko(0.35, 0.02, Math.PI * 2, 28), KOSC, [-0.04, 0, 0.14]); czaszkaZdobna(b2, s, 0.085, [-0.04, 0.01, 0.25], z); },
  trumienna: tarczaTrumienna(1, 0), trumiennaRycerza: tarczaTrumienna(1.08, 0), trumiennaCzempiona: tarczaTrumienna(1.14, 1), trumiennaKrola: tarczaTrumienna(1.2, 2),
});

// ---------- Wygląd na każdym stopniu ----------

function wygladSlugi(st) {
  const blask = ["#5dff8f", "#5dff8f", "#6affa0", "#7affb8", "#8affd0", "#a0fff0"][st], stal = ["#8a7462", "#a8a6ae", "#8f94a4", "#5a5e70", "#4a4c62", "#3c3a56"][st], szmata = ["#4a4038", "#4a3a34", "#3c3048", "#33263f", "#3b1f4c", "#1f4238"][st], S = 1 + ((4.6 + st * 0.32) / 5 - 1) * 0.6;
  const w = { kosci: true, szer: 4.6 + st * 0.32, oczy: blask, magia: blask, metal: stal, metalDrugiej: stal, bron: ["miecz", "miecz", "mieczGrobowy", "mieczGrobowy", "mieczRunow", "mieczKrola"][st], druga: ["drewniana", "okuta", "trumienna", "trumiennaRycerza", "trumiennaCzempiona", "trumiennaKrola"][st] };
  if (st > 0 && st < 5) Object.assign(w, { glowa: st > 2 ? "rogaty" : "helm", czapka: stal });
  if (st === 2) w.naramienniki = stal;
  if (st > 2) Object.assign(w, { pancerz: stal, plaszcz: szmata });
  const bark = (k) => (b2, s) => { if (st > 1) rogKosci(b2, k, k * 0.05, 0.06, 0, 0.12 + st * 0.035); if (st > 3) { rogKosci(b2, k, k * 0.09, 0.02, 0, 0.16 + st * 0.02, 0.024); czaszkaZdobna(b2, s, 0.07, [k * 0.055, 0.045, 0.035], blask); } };
  const karwasz = (b2) => { if (st > 1) b2.dodaj(obly([[0, -0.03, 0, 0.034], [0, -0.1, 0.002, 0.048], [0, -0.21, 0, 0.038]], 12), stal); };
  w.dodatki = {
    korpus: (b2, s) => {
      // Dusza świeci między żebrami, a pod zbroją z oczu czaszki na piersi.
      if (st < 3) s.dodaj(kula(0.04 + st * 0.012), blask, [0, 0.32, 0.01]); else czaszkaZdobna(b2, s, 0.075 + (st - 3) * 0.01, [0, 0.34, 0.115 * S], blask);
      b2.dodaj(kolko(0.125 * S, 0.022, Math.PI * 2, 18), "#3a2a20", [0, 0.03, 0], LEZY, [1, 0.8, 1]);
      // Postrzępiona przepaska z przodu i z tyłu.
      for (const k of [1, -1]) b2.dodaj(plyta([[-0.09 * S, 0], [0.09 * S, 0], [0.1 * S, -0.32], [0.06, -0.42 - st * 0.02], [0.03, -0.34], [-0.01, -0.47 - st * 0.02], [-0.05, -0.36], [-0.1 * S, -0.4]], 0.014), szmata, [0, 0.03, k * 0.105 * S], [-k * 0.1, 0, 0]);
      if (st > 3) for (let i = 0; i < 4; i++) rogKosci(b2, 0, 0, 0.14 + i * 0.1, -0.12 * S, 0.13 + (i === 2 ? 0.05 : 0), 0.024); // kolce wzdłuż kręgosłupa
    },
    glowa: (b2, s) => { if (st < 5) return; const G = 0.137; b2.dodaj(kolko(G * 0.95, G * 0.17, Math.PI * 2, 20), ZLOTO, [0, G * 0.62, 0], LEZY); for (let i = 0; i < 9; i++) { const a = i * 0.698, h = i % 2 ? 0.1 : 0.17; b2.dodaj(obly([[Math.sin(a) * G * 0.95, G * 0.6, Math.cos(a) * G * 0.95, 0.02], [Math.sin(a) * G * 1.15, G * 0.6 + h * 0.6, Math.cos(a) * G * 1.15, 0.014], [Math.sin(a) * G * 1.2, G * 0.6 + h * 1.2, Math.cos(a) * G * 1.2, 0.002]], 7), KOSC); s.dodaj(kula(0.014, 0), blask, [Math.sin(a + 0.35) * G * 1.1, G * 0.66, Math.cos(a + 0.35) * G * 1.1]); } },
    rekaL: bark(1), rekaP: bark(-1), przedramieL: karwasz, przedramieP: karwasz,
    ...Object.fromEntries(["L", "P"].flatMap((x) => [
      ["noga" + x, (b2) => { if (st > 2) b2.dodaj(obly([[0, 0, 0.008, 0.055], [0, -0.14, 0.012, 0.072], [0, -0.33, 0.008, 0.052]], 12), stal); }],
      ["lydka" + x, (b2) => { if (st > 0) b2.dodaj(obly([[0, -0.03, 0.014, 0.04], [0, -0.14, 0.01, 0.056], [0, -0.37, 0.008, 0.042]], 12), stal); if (st > 1) b2.dodaj(kula(0.05), stal, [0, 0.005, 0.026]); if (st > 2) rogKosci(b2, 0, 0, 0.01, 0.06, 0.09, 0.02); }],
    ])),
  };
  return ["czlowiek", w];
}
const modelSlugi = (st) => zbudujModel("sluga|" + st, wygladSlugi(st), STOPNIE_SLUGI[st].skala);

// ---------- W walce ----------

const SLUGA = { blok: 0.15, wstawanie: 0.7 }; // blok: szansa, że tarcza zatrzyma cały cios
function przywolajSluge() {
  const maks = maksZycie() * (ZASADY.slugaZycie + premia("slugaZycie")) * 1.6;
  if (sluga) { sluga.maks = maks; sluga.zycie = maks; unoszace(sluga.x, sluga.y, sluga.z, "dusze", 24); return; }
  const x = bohater.x + Math.sin(bohater.kat) * 1.6, z = bohater.z + Math.cos(bohater.kat) * 1.6, stopien = stopienSlugi();
  sluga = { x, z, y: miejsce.wysokosc(x, z), r: 0.45, kat: bohater.kat, zycie: maks, maks, atak: -1, ktory: 0, idzie: 0, przerwa: SLUGA.wstawanie, blysk: 0, oslona: 0, wstaje: SLUGA.wstawanie, stopien, model: modelSlugi(stopien) };
  sluga.model.grupa.rotation.y = bohater.kat;
  scena.add(sluga.model.grupa);
  unoszace(x, sluga.y, z, "dusze", 30 + stopien * 6); slup(x, z, "dusze", 0.7 + stopien * 0.15); if (stopien > 2) { rozprysnij(x, sluga.y + 0.2, z, "ziemia", 14); wstrzasnij(0.08 * stopien); }
  for (const w of wrogowie) if (w.stan === "goni" && Math.random() < ZASADY.slugaOslona + premia("slugaOslona")) w.cel = sluga;
}
function usunSluge() { if (sluga) scena.remove(sluga.model.grupa); sluga = null; }
function zranSluge(ile) {
  if (!sluga) return;
  sluga.oslona = 0.4;
  if (Math.random() < SLUGA.blok) { napisNad(sluga, "blok", "#c8d8ff", 14); rozprysnij(sluga.x + Math.sin(sluga.kat) * 0.6, sluga.y + 1.1, sluga.z + Math.cos(sluga.kat) * 0.6, "tarcza", 8, 3); return; }
  sluga.zycie -= ile * (1 - pancerz()) * (1 - Math.min(0.6, premia("slugaPancerz"))); sluga.blysk = 0.1;
  if (sluga.zycie <= 0) { rozprysnij(sluga.x, sluga.y + 0.8, sluga.z, "dusze", 20); usunSluge(); }
}
function ruszSluge(dt) {
  if (!sluga) return;
  const s = sluga, stopien = stopienSlugi();
  if (stopien !== s.stopien) {
    const kat = s.model.grupa.rotation.y;
    scena.remove(s.model.grupa); s.model = modelSlugi(stopien); s.model.grupa.rotation.y = kat; scena.add(s.model.grupa);
    if (stopien > s.stopien) { unoszace(s.x, s.y, s.z, "dusze", 40); dziennik(`Twój szkielet to teraz: ${STOPNIE_SLUGI[stopien].nazwa}!`, "#a8ffc0"); }
    s.stopien = stopien;
  }
  s.oslona = Math.max(0, s.oslona - dt);
  ruszSojusznika(s, s.wstaje > 0 ? 0.0001 : dt, { x: bohater.x - Math.sin(bohater.kat) * 1.8, z: bohater.z - Math.cos(bohater.kat) * 1.8 }, 0.9, (w) => zran(w, silaAtaku() * (ZASADY.slugaAtak + premia("slugaAtak")) * 0.9, "#a8ffc0"));
  // Wyrasta spod ziemi.
  if (s.wstaje > 0) { s.wstaje -= dt; s.model.grupa.position.y = s.y - 2.1 * STOPNIE_SLUGI[stopien].skala * Math.max(0, s.wstaje / SLUGA.wstawanie) ** 2; }
  else if (stopien > 2 && Math.random() < dt * (stopien - 1) * 2.5) czastka(s.x + (Math.random() - 0.5) * 0.9, s.y + Math.random() * 1.6, s.z + (Math.random() - 0.5) * 0.9, 0, 0.9, 0, "#8affc8", 0.8, -0.5);
}
