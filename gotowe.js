// Gotowe modele (gotowe-dane.js, autor: Kay Lousberg, licencja CC0) i miejsca, w których stoją: budowle i obozy w dziczy oraz sprzęty w lochach.

const odczytane = {};
function daneModelu(nazwa) {
  return (odczytane[nazwa] ||= (() => {
    const d = DANE_MODELI[nazwa], bajty = (t) => Uint8Array.from(atob(t), (z) => z.charCodeAt(0));
    return { p: new Int16Array(bajty(d.p).buffer), n: new Int8Array(bajty(d.n).buffer), k: bajty(d.k), i: new Uint16Array(bajty(d.i).buffer), m: d.m / 32767, barwy: d.b.match(/#.{6}/g).map((x) => stonowana(new THREE.Color(x), 0.62)) };
  })());
}
// Dokłada gotowy model do bryły, więc dalej zachowuje się jak każda ozdoba rysowana w kodzie.
Bryla.prototype.gotowy = function (nazwa, skala = 1, [x, y, z] = [0, 0, 0], obrot = 0, powierzchnia = "kamien") {
  const { p, n, k, i: trojkaty, m, barwy } = daneModelu(nazwa), s = Math.sin(obrot), c1 = Math.cos(obrot), cecha = POWIERZCHNIE[powierzchnia], q = m * skala;
  this.dodajTrojkaty(this.punkty.length / 3, trojkaty);
  for (let i = 0; i < p.length / 3; i++) {
    const a = p[i * 3] * q, w = p[i * 3 + 2] * q, na = n[i * 3] / 127, nw = n[i * 3 + 2] / 127, b2 = barwy[k[i]];
    this.punkty.push(a * c1 + w * s + x, p[i * 3 + 1] * q + y, w * c1 - a * s + z);
    this.normalne.push(na * c1 + nw * s, n[i * 3 + 1] / 127, nw * c1 - na * s);
    this.kolory.push(b2.r, b2.g, b2.b); this.cechy.push(...cecha);
  }
  return this;
};
const sprzet3d = (nazwa, r, skala = 1, powierzchnia = "drewno", srodek = 0) => ({ r, buduj: (b2) => b2.gotowy(nazwa, skala, [srodek, 0, 0], 0, powierzchnia) });
Object.assign(OZDOBY, {
  beczka: sprzet3d("barrel_large", 0.5, 0.55), beczkaZdobna: sprzet3d("barrel_large_decorated", 0.5, 0.55), beczulki: sprzet3d("barrel_small_stack", 0.55, 0.6), antalek: sprzet3d("keg_decorated", 0.8, 0.6),
  paki: sprzet3d("box_stacked", 0.9, 0.5), skrzynki: sprzet3d("crates_stacked", 0.7, 0.62), stolZastawiony: sprzet3d("table_medium_decorated_A", 0.7, 0.65), stolikZeSwiecami: sprzet3d("table_small_decorated_B", 0.4, 0.7),
  stolZlamany: sprzet3d("table_long_broken", 0.8, 0.65), stolRozbity: sprzet3d("table_medium_broken", 0.7, 0.65), stolek: sprzet3d("stool", 0, 0.75), poslanie: sprzet3d("bed_floor", 0, 0.75, "tkanina"),
  swiece: sprzet3d("candle_triple", 0, 0.8, "kosc"), stosMonet: sprzet3d("coin_stack_large", 0.4, 0.55, "metal"), gruz: sprzet3d("rubble_half", 0.9, 0.5, "kamien", -1), gruzowisko: sprzet3d("rubble_large", 1.3, 0.42, "kamien"),
  filar: sprzet3d("pillar_decorated", 0.8, 0.85, "kamien"), stojakBroni: sprzet3d("weaponrack", 0.4, 5), worek: sprzet3d("sack", 0.2, 6, "tkanina"), kosz: sprzet3d("bucket_arrows", 0.25, 4), skrzynkaOtwarta: sprzet3d("crate_open", 0.4, 3.4),
});
// Co z tych rzeczy pasuje do którego lochu.
const SPRZETY_LOCHOW = {
  krypta: ["swiece", "gruz", "stolRozbity", "filar"], jaskinia: ["poslanie", "skrzynki", "worek", "gruz"], swiatynia: ["filar", "swiece", "gruzowisko", "stosMonet"], kuznia: ["beczka", "stojakBroni", "paki", "beczulki"],
  twierdza: ["stolZlamany", "stojakBroni", "beczka", "gruzowisko", "filar"], lodowiec: ["skrzynki", "poslanie", "beczka", "gruz"], las: ["worek", "skrzynkaOtwarta", "gruz"], biblioteka: ["stolZastawiony", "stolikZeSwiecami", "stolek", "swiece", "paki"],
  tron: ["filar", "swiece", "stolZlamany", "stosMonet"], wydmy: ["filar", "gruzowisko", "stosMonet", "beczulki"], ogrody: ["antalek", "stolZastawiony", "stolek", "beczkaZdobna"], zegar: ["paki", "stolikZeSwiecami", "skrzynki", "stolek"],
  pustka: ["gruz", "gruzowisko", "stolRozbity"], ksiezyc: ["gruz", "skrzynki", "poslanie"], huta: ["beczka", "beczulki", "stojakBroni", "paki"], komety: ["gruz", "gruzowisko", "skrzynki"], korona: ["filar", "stosMonet", "stolZastawiony", "swiece"],
  rafa: ["gruz", "filar", "stosMonet"], wraki: ["beczka", "skrzynki", "paki", "stolRozbity", "beczulki"], row: ["gruz", "gruzowisko", "skrzynki"], tafla: ["filar", "stolZastawiony", "swiece", "stosMonet"],
};
function rozstawSprzety(loch, ozdoby, los, zasieg, wolno) {
  const lista = SPRZETY_LOCHOW[loch], stoja = [], u = miejsce.plan;
  if (!lista) return;
  // Tylko szerokie sale, z dala od linii między środkiem sali a ważnymi miejscami i sąsiednimi przejściami.
  const sale = u.odc.filter(([a, b2, c1, d, r]) => a === c1 && b2 === d && r >= (u.labirynt ? 5.4 : 7.5)), wazne = [u.we, u.wy, u.skrzynia, u.wydarzenie, ...u.grupy, ...u.odc.flatMap(([a, b2, c1, d]) => [[a, b2], [c1, d]])];
  const odLinii = (x, z, [a, b2], [c1, d]) => { const dx = c1 - a, dz = d - b2, t = ogranicz(((x - a) * dx + (z - b2) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a - dx * t, z - b2 - dz * t); };
  const zBoku = (x, z) => dalekoOdSkrytki(u, x, z) && sale.some(([a, b2, , , r]) => Math.hypot(x - a, z - b2) < r - 1) && wazne.every((p, i) => wazne.every((q, j) => j < i || odLinii(x, z, p, q) > 2.4));
  // Stoją grupkami przy ścianach, tak jak ktoś by je naprawdę zostawił.
  for (let i = 0; i < (u.labirynt ? 700 : 260) && stoja.length < (u.labirynt ? 7 : 5); i++) {
    const a = los() * 6.3, d = Math.sqrt(los()) * zasieg, x = Math.sin(a) * d, z = Math.cos(a) * d, w = wnetrze(x, z)[0];
    if (w < 1.3 || w > 2.8 || !zBoku(x, z) || !wolno(x, z, 1.3) || stoja.some(([q, y]) => Math.hypot(q - x, y - z) < 7)) continue;
    stoja.push([x, z]);
    ozdoby.dodaj("k", losowyZ(los, lista), x, z, 0.95 + los() * 0.15, los() * 6.3, "#ffffff");
    for (let j = 0; j < 2; j++) { const b2 = los() * 6.3, x2 = x + Math.sin(b2) * 1.7, z2 = z + Math.cos(b2) * 1.7; if (wnetrze(x2, z2)[0] > 1 && zBoku(x2, z2) && wolno(x2, z2, 0.7)) ozdoby.dodaj("k", losowyZ(los, lista.filter((n) => OZDOBY[n].r < 0.75)), x2, z2, 0.85 + los() * 0.2, los() * 6.3, "#ffffff"); }
  }
}

// ---------- Budowle i obozy w dziczy ----------

// r: ile miejsca zajmuje, postaw: co tam stoi. Przeszkody są okrągłe.
const OSADY = {
  wiatrak: { nazwa: "Stary wiatrak", r: 6, postaw: (o) => { dom(o, "building_windmill_red", 6.6, 2.7); smigla(o, "building_windmill_red_smigla", 6.6); drobiazg(o, "worek", 3.6, 2.4); drobiazg(o, "worek", 4.1, 1.7); drobiazg(o, "taczka", -3.8, 2.6); } },
  kosciolek: { nazwa: "Kościółek przy trakcie", r: 6.5, postaw: (o) => { dom(o, "building_church_red", 6, 3.1); for (const [x, z] of [[-4.6, 1], [-4.8, 2.9], [4.7, 1.6]]) drobiazg(o, "nagrobek", x, z); drobiazg(o, "swiece", 1.7, 4.4); } },
  tartak: { nazwa: "Tartak", r: 6.5, postaw: (o) => { dom(o, "building_lumbermill_red", 5.4, 3.4); drobiazg(o, "klody", 4.6, 3); drobiazg(o, "klody", 4.9, -1.5, 1); drobiazg(o, "pniak", -4.7, 3); drobiazg(o, "taczka", -4.4, -2); } },
  kopalnia: { nazwa: "Opuszczona kopalnia", r: 7, postaw: (o) => { dom(o, "building_mine_red", 5, 4.2); drobiazg(o, "kamienie", 5, 3.6); drobiazg(o, "taczka", 3, 5.6); drobiazg(o, "skrzynkaOtwarta", -4.9, 3.6); } },
  wieza: { nazwa: "Strażnica", r: 5, postaw: (o) => { dom(o, "building_tower_A_red", 5.2, 2.7); drobiazg(o, "stojakBroni", 3.4, 2.4, -0.8); drobiazg(o, "beczka", -3.3, 2); drobiazg(o, "tarczaStrzelecka", -3.8, -2.8); } },
  ruina: { nazwa: "Ruiny domostwa", r: 6.5, postaw: (o) => { dom(o, "building_destroyed", 5.6, 3.7); drobiazg(o, "gruz", 5, 2.6); drobiazg(o, "stolRozbity", -4.8, 2.6); drobiazg(o, "skrzynki", 3.2, -4.6); } },
  oboz: { nazwa: "Obozowisko", r: 6, postaw: (o) => { drobiazg(o, "namiot", -2.8, -2.2, 0.9); drobiazg(o, "namiot", 2.8, -2.4, -0.9); drobiazg(o, "stojakBroni", 0, -4.3); drobiazg(o, "skrzynkaOtwarta", -4, 1.4); drobiazg(o, "worek", -3.6, 2.4); drobiazg(o, "poslanie", 3.4, 1.4, 1.2); drobiazg(o, "tarczaStrzelecka", 4.6, 3.8, 2.6); drobiazg(o, "stolek", 1.2, 1.6); drobiazg(o, "stolek", -1.4, 1.2); ognisko(o); } },
};
Object.assign(OZDOBY, {
  namiot: sprzet3d("tent", 1.3, 5.2, "tkanina"), taczka: sprzet3d("wheelbarrow", 0.6, 4.4), klody: sprzet3d("resource_lumber", 1, 4), kamienie: sprzet3d("resource_stone", 0.8, 4, "kamien"), tarczaStrzelecka: sprzet3d("target", 0.5, 5.6),
});
const OSADY_KRAIN = { poludnie: ["wiatrak", "kosciolek", "tartak", "oboz", "ruina", "oboz"], polnoc: ["kopalnia", "wieza", "oboz", "ruina", "tartak"], zaswiaty: ["ruina", "kosciolek", "wieza", "ruina"], gwiazdy: ["wieza", "ruina", "oboz", "ruina"], glebia: ["ruina", "wieza", "ruina", "oboz"] };
// Wybiera miejsca, zanim powstanie teren, bo pod budowlą musi on być płaski.
function zaplanujOsady(kraina, strefy, stawy, wysokosc) {
  const los = losowanie(kraina.length * 313 + 11), wynik = [miejsceWioski(kraina, strefy, stawy, wysokosc)].filter(Boolean);
  for (const co of OSADY_KRAIN[kraina]) for (let i = 0, dom = co === "dom"; i < (dom ? 4000 : 500); i++) {
    // Działka gracza leży blisko miasta.
    const a = los() * 6.3, d = dom ? 46 + los() * 34 : 42 + los() * (SWIAT.srodek - 58), x = Math.sin(a) * d, z = Math.cos(a) * d, { r } = OSADY[co], droga = Math.min(...strefy.map((s) => odlegloscOdDrogi(x, z, s)));
    if (droga < r + 5 || droga > r + 26 || strefy.some((s) => Math.hypot(x - s.x, z - s.z) < SWIAT.strefa + r + 5) || stawy.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r + 12) || wynik.some((o) => Math.hypot(x - o.x, z - o.z) < (dom ? 26 : 38) + (o.co === "wioska" ? 12 : 0))) continue;
    // Frontem do najbliższej drogi.
    const s = strefy.reduce((n, q) => (odlegloscOdDrogi(x, z, q) < odlegloscOdDrogi(x, z, n) ? q : n)), t = (x * s.x + z * s.z) / (s.x ** 2 + s.z ** 2);
    wynik.push({ co, x, z, r, poziom: wysokosc(x, z), kat: Math.atan2(s.x * t - x, s.z * t - z) });
    break;
  }
  return wynik;
}
const wOsadzie = (o, x, z) => [o.x + x * Math.cos(o.kat) + z * Math.sin(o.kat), o.z + z * Math.cos(o.kat) - x * Math.sin(o.kat)];
function dom(o, nazwa, skala, r) { dodajBryle(new Bryla().gotowy(nazwa, skala), null, o.x, o.z, o.kat); dodajPrzeszkode(o.x, o.z, r); }
function drobiazg(o, nazwa, x, z, obrot = 0) { const [a, b2] = wOsadzie(o, x, z); o.ozdoby.dodaj("osada", nazwa, a, b2, 1, o.kat + obrot, "#ffffff"); }
function smigla(o, nazwa, skala) {
  const [x, y, z] = DANE_MODELI[nazwa].os, [a, b2] = wOsadzie(o, x * skala, z * skala), siatka = new Bryla().gotowy(nazwa, skala).siatka(), g = new THREE.Group(), m = new THREE.Mesh(siatka, MATERIAL);
  m.castShadow = true; g.position.set(a, miejsce.wysokosc(o.x, o.z) + y * skala, b2); g.rotation.y = o.kat; g.add(m);
  miejsce.grupa.add(g); miejsce.doZwolnienia.push(siatka); (miejsce.smigla ||= []).push(m);
}
function bryleOgniska(b2, s) {
  for (let i = 0; i < 8; i++) b2.dodaj(glaz(0.17, i, 2), "#8a847c", [Math.sin(i * 0.785) * 0.55, 0.06, Math.cos(i * 0.785) * 0.55]);
  for (let i = 0; i < 4; i++) b2.dodaj(walec(0.06, 0.07, 0.8, 6), "#5a3b26", [Math.sin(i * 1.57) * 0.16, 0.22, Math.cos(i * 1.57) * 0.16], [0.7 * Math.cos(i * 1.57), 0, -0.7 * Math.sin(i * 1.57)]);
  for (const [x, z, k] of [[0, 0, 1], [0.13, 0.08, 0.7], [-0.12, 0.05, 0.62]]) s.dodaj(toczony([[0, 0.1], [0.17 * k, 0.2], [0.15 * k, 0.4], [0.06 * k, 0.75 * k + 0.1], [0, 0.95 * k + 0.1]]), "#ffa23c", [x, 0, z]).dodaj(toczony([[0, 0.12], [0.1 * k, 0.2], [0.08 * k, 0.36], [0, 0.6 * k + 0.1]]), "#fff0b0", [x, 0.02, z + 0.02]);
}
function ognisko(o) {
  const b2 = new Bryla(), s = new Bryla();
  bryleOgniska(b2, s);
  dodajBryle(b2, s, o.x, o.z); dodajPrzeszkode(o.x, o.z, 0.6);
  miejsce.blaski?.push([o.x, o.z, 5, "#ffb05a"]); (miejsce.ogniska ||= []).push(o);
}
function ruszOsady(dt) {
  ruszKuznie(dt);
  if (miejsce?.smigla) for (const m of miejsce.smigla) m.rotation.z += dt * 0.7;
  if (miejsce?.ogniska && bohater) for (const o of miejsce.ogniska) if (Math.random() < dt * 9 && Math.hypot(o.x - bohater.x, o.z - bohater.z) < 40) czastka(o.x + (Math.random() - 0.5) * 0.3, o.poziom + 0.7, o.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.4, 1.2 + Math.random(), 0, Math.random() < 0.5 ? "#ffb04a" : "#ff6a2a", 0.9, -0.4);
}
