// Własne ciosy każdego bossa, zmiany areny w drugiej fazie, trwałe pola na podłodze i role zwykłych wrogów.

// ---------- Pola, które zostają na ziemi ----------

// styl: ogien (parzy), trucizna (truje), lod i siec (spowalniają), cisza (odbiera ciosy), pylki (usypiają).
const POLA = {
  ogien: { kolor: "#ff6a1c", rana: 0.5 }, trucizna: { kolor: "#8fd03a", rana: 0.35 }, lod: { kolor: "#9ae0ff", rana: 0.12, stan: "spowolniony" }, siec: { kolor: "#e8e4f0", rana: 0.05, stan: "spowolniony" },
  cisza: { kolor: "#6a3fb0", rana: 0.2, stan: "uciszony" }, pylki: { kolor: "#f0b8ff", rana: 0.15, stan: "spowolniony" }, piasek: { kolor: "#d8b070", rana: 0.2, stan: "spowolniony" }, swiatlo: { kolor: "#ffe89a", rana: 0.5 },
};
let pola = [];
function polozPole(w, styl, x, z, r, czas) {
  if (pola.length > 40) usunPole(pola[0]);
  const m = new THREE.Mesh(siatkaPola({ ksztalt: "kolo", x, z, r }), new THREE.MeshBasicMaterial({ color: POLA[styl].kolor, transparent: true, side: THREE.DoubleSide, opacity: 0.32, depthWrite: false, toneMapped: false }));
  m.position.set(x, wysokoscWidoczna(x, z) + 0.1 + pola.length * 0.001, z);
  scena.add(m);
  pola.push({ ksztalt: "kolo", x, z, r, styl, zostalo: czas, wrog: w, sila: w.sila, m, od: 0.6 });
  zglos("pole", w.nr || 0, styl, zaokr(x), zaokr(z), r, czas, Math.round(w.sila));
}
function usunPole(p) { scena.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); pola = pola.filter((x) => x !== p); }
function ruszPola(dt) {
  for (const p of [...pola]) {
    const o = POLA[p.styl];
    if ((p.zostalo -= dt) <= 0) { usunPole(p); continue; }
    p.m.material.opacity = Math.min(0.32, p.zostalo * 0.3) * (0.85 + Math.sin(czasGry * 5 + p.x) * 0.15);
    if (Math.random() < dt * p.r * 2.4) { const a = Math.random() * 6.3, d = Math.sqrt(Math.random()) * p.r; czastka(p.x + Math.cos(a) * d, 0.2, p.z + Math.sin(a) * d, 0, p.styl === "ogien" ? 2.4 : 0.8, 0, o.kolor, 0.8, -0.3); }
    if (bohater.martwy || Math.hypot(bohater.x - p.x, bohater.z - p.z) > p.r) continue;
    if (p.styl === "trucizna" && bohater.nietykalny <= 0) bohater.skazony = WAMPIR.naIle; // osłabia leczenie wampira
    if (o.stan && bohater.nietykalny <= 0) bohater[o.stan] = Math.max(bohater[o.stan] || 0, 0.7);
    if ((p.od -= dt) <= 0) { p.od = 0.5; if (bohater.nietykalny <= 0) zranBohatera(p.sila * o.rana, null, "Płonąca podłoga"); }
  }
}

// ---------- Pomocnicy ----------

const zyje = (w) => !w.martwy && wrogowie.includes(w);
const kolo = (w, x, z, r, czas, sila, styl, potem) => ostrzez(w, { ksztalt: "kolo", x, z, r, czas, sila, styl, potem });
// Kolejne kroki ciosu. Przerywa je śmierć albo ogłuszenie bossa.
const kroki = (w, co, lista) => lista.forEach((zrob, i) => poCzasie(i * co, () => { if (zyje(w) && !(w.ogluszony > 0)) zrob(i); }));
const obokCelu = (w, d) => { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * d; return [w.cel.x + Math.cos(a) * r, w.cel.z + Math.sin(a) * r]; };
const ileWKomnacie = () => (miejsce.odcinki ? miejsce.granica : 16);
// Na dworze środek mapy to miasto, więc punkty leżą wokół bohatera.
function losowePunkty(ile, odstep = 5) {
  const p = [], sx = miejsce.odcinki ? 0 : bohater.x, sz = miejsce.odcinki ? 0 : bohater.z;
  for (let i = 0; i < 200 && p.length < ile; i++) { const a = Math.random() * 6.3, d = Math.sqrt(Math.random()) * (ileWKomnacie() - 3), x = sx + Math.cos(a) * d, z = sz + Math.sin(a) * d; if (wolneMiejsce(x, z, 1.5) && p.every(([q, y]) => Math.hypot(q - x, y - z) > odstep)) p.push([x, z]); }
  return p;
}
// Cios w całą komnatę. Ratunek: cień kolumny (kolumny: true) albo jasne kręgi.
function wszedzie(w, { czas, sila, styl, kolumny = false }) {
  const o = { ksztalt: "wszedzie", x: w.x, z: w.z, r: ileWKomnacie() + 4, czas, sila, styl, schrony: [] };
  if (kolumny && miejsce.kolumny?.length) o.zaslony = miejsce.kolumny; else o.schrony = losowePunkty(3, 9).map(([x, z]) => ({ x, z, r: 2.6 }));
  oglos(w.nazwa, o.zaslony ? "Schowaj się za kolumną!" : "Biegnij do jasnego kręgu!");
  return ostrzez(w, o);
}
function pomocnicy(w, id, ile, sila = 0.7) {
  const zywych = wrogowie.filter((x) => !x.martwy).length;
  for (let i = 0; i < Math.min(ile, 7 - zywych); i++) { const a = i * 6.28 / ile + Math.random(), x = dodajWroga(id, w.x + Math.cos(a) * 3.4, w.z + Math.sin(a) * 3.4, Math.max(1, w.poziom - 1), { strefa: w.strefa, sila }); wypchnij(x, 0.6); rozprysnij(x.x, 0.6, x.z, "dym", 14); rozzlosc(x, bohater); }
}

// ---------- Własny cios każdego bossa ----------

// zrob(w, mocniej): mocniej to druga faza. Zwraca czas, przez który boss stoi i zamachuje się.
const WLASNE_CIOSY = {
  ryk: { nazwa: "Ryk wodza", pole: "ogien", zrob: (w, m) => { const kat = katDo(w, w.cel); ostrzez(w, { ksztalt: "stozek", x: w.x, z: w.z, kat, luk: 0.75, r: 11, czas: 1.1, sila: 2.4, styl: "uderzenie", potem: () => { if (zyje(w)) w.wsciekly = Math.min(1.5, w.wsciekly + 0.06); } }); if (m) kroki(w, 0.45, [() => {}, () => {}, () => {}, ...[0, 1, 2].map(() => () => kolo(w, w.cel.x, w.cel.z, 3, 0.9, 1.9, "uderzenie"))]); return 1.2; } },
  siec: { nazwa: "Deszcz sieci", pole: "siec", zrob: (w, m) => { kroki(w, 0.22, Array.from({ length: m ? 9 : 6 }, (_, i) => () => { const [x, z] = i ? obokCelu(w, 7) : [w.cel.x, w.cel.z]; kolo(w, x, z, 2.4, 1, 1.4, "tarcza", () => { if (zyje(w)) polozPole(w, "siec", x, z, 2.4, 9); }); })); if (m) poCzasie(1.6, () => zyje(w) && pomocnicy(w, "pajak", 2, 0.5)); return 1.4; } },
  wodnaOslona: { nazwa: "Przypływ i odpływ", pole: "lod", zrob: (w, m) => { kroki(w, 1.05, (m ? [0, 1, 0, 1] : [0, 1]).map((na) => () => ostrzez(w, na ? { ksztalt: "pierscien", x: w.x, z: w.z, r1: 5, r: 13, czas: 1, sila: 2.4, styl: "lod" } : { ksztalt: "kolo", x: w.x, z: w.z, r: 5.4, czas: 1, sila: 2.4, styl: "lod" }))); return m ? 4.2 : 2.1; } },
  podpalenie: { nazwa: "Płonący krzyż", pole: "ogien", zrob: (w, m) => { const n = m ? 6 : 4, od = Math.random() * 6.3; for (let i = 0; i < n; i++) { const kat = od + i * 2 * Math.PI / n; ostrzez(w, { ksztalt: "linia", x: w.x, z: w.z, kat, dl: 17, szer: 2.6, czas: 1.3, sila: 2.2, styl: "ogien", potem: () => { if (zyje(w)) for (const d of [4, 8, 12]) { const x = w.x + Math.sin(kat) * d, z = w.z + Math.cos(kat) * d; if (wolneMiejsce(x, z, 0.5)) polozPole(w, "ogien", x, z, 1.7, 7); } } }); } return 1.4; } },
  smoczyOgien: { nazwa: "Smoczy ogień", pole: "ogien", zrob: (w, m) => {
    if (m && w.ktory % 2) { wszedzie(w, { czas: 3, sila: 4.5, styl: "ogien", kolumny: true }); return 3; }
    const kat = katDo(w, w.cel); ostrzez(w, { ksztalt: "stozek", x: w.x, z: w.z, kat, luk: 0.7, r: 15, czas: 1.4, sila: 2.8, styl: "ogien", potem: () => { if (zyje(w)) for (const [d, b2] of [[5, 0], [9, -0.35], [9, 0.35], [13, 0], [13, 0.5], [13, -0.5]]) { const x = w.x + Math.sin(kat + b2) * d, z = w.z + Math.cos(kat + b2) * d; if (wolneMiejsce(x, z, 0.5)) polozPole(w, "ogien", x, z, 2.2, 9); } } }); return 1.5; } },
  mroz: { nazwa: "Serce zamieci", pole: "lod", zrob: (w, m) => {
    if (m && w.ktory % 2) { wszedzie(w, { czas: 3, sila: 4, styl: "lod", kolumny: true }); return 3; }
    ostrzez(w, { ksztalt: "pierscien", x: w.x, z: w.z, r1: 4, r: 17, czas: 1.7, sila: 2.4, styl: "lod" }); kroki(w, 0.3, [0, 1, 2, 3, 4, 5].map((i) => () => { if (i < 2) return; const [x, z] = obokCelu(w, 6); kolo(w, x, z, 2, 1, 1.5, "lod", () => { if (zyje(w)) polozPole(w, "lod", x, z, 2, 7); }); })); return 1.8; } },
  korzenie: { nazwa: "Korzenie", pole: "trucizna", zrob: (w, m) => { kroki(w, 0.42, Array.from({ length: m ? 8 : 5 }, () => () => kolo(w, w.cel.x, w.cel.z, 1.9, 0.75, 1.5, "trucizna"))); if (m) poCzasie(1, () => zyje(w) && pomocnicy(w, "ciern", 2, 0.5)); return 1.6; } },
  kradziezGlosu: { nazwa: "Kradzież głosu", pole: "cisza", zrob: (w, m) => { kroki(w, 0.5, Array.from({ length: m ? 5 : 3 }, (_, i) => () => { for (let k = 0; k < 12; k++) pociskWroga(w, k * Math.PI / 6 + i * 0.26, 6.5, 1.1, "uciszony"); })); if (m) for (const [x, z] of losowePunkty(3, 6)) kolo(w, x, z, 3, 1.4, 1.8, "mrok", () => { if (zyje(w)) polozPole(w, "cisza", x, z, 3, 10); }); return m ? 2.4 : 1.4; } },
  cisza: { nazwa: "Cisza", pole: "cisza", zrob: (w, m) => { kolo(w, w.x, w.z, 7, 1.3, 2.4, "mrok", () => { if (zyje(w)) polozPole(w, "cisza", w.x, w.z, 6, 6); }); const od = katDo(w, w.cel); kroki(w, 0.55, Array.from({ length: m ? 5 : 3 }, (_, i) => () => ostrzez(w, { ksztalt: "linia", x: w.x, z: w.z, kat: m ? katDo(w, w.cel) : od + (i - 1) * 0.6, dl: 18, szer: 2.4, czas: 1, sila: 2.2, styl: "mrok" }))); return m ? 3 : 2; } },
  burzaPiaskowa: { nazwa: "Pod piaskiem", pole: "piasek", zrob: (w, m) => {
    // Znika pod ziemią, a kręgi pokazują, dokąd płynie.
    const n = m ? 6 : 4; w.ukryty = n * 0.5 + 0.9;
    kroki(w, 0.5, Array.from({ length: n }, (_, i) => () => { const ostatni = i === n - 1, x = w.cel.x, z = w.cel.z; kolo(w, x, z, ostatni ? 4.2 : 2.2, ostatni ? 0.9 : 0.75, ostatni ? 2.8 : 1.4, "piasek", () => { if (!zyje(w)) return; if (ostatni) { w.x = x; w.z = z; w.ukryty = 0; wypchnij(w, 0.9); } if (m) polozPole(w, "piasek", x, z, 2.2, 8); }); })); return w.ukryty; } },
  sennePylki: { nazwa: "Senne pyłki", pole: "pylki", zrob: (w, m) => { for (const [x, z] of [[w.cel.x, w.cel.z], ...losowePunkty(m ? 7 : 4, 4)]) kolo(w, x, z, 3, 1.5, 1.7, "mrok", () => { if (zyje(w)) polozPole(w, "pylki", x, z, 3, 11); }); return 1.5; } },
  cofnietyCzas: { nazwa: "Wskazówki zegara", pole: "swiatlo", zrob: (w, m) => { const od = katDo(w, w.cel) - 0.8, n = m ? 12 : 8; kroki(w, 0.3, Array.from({ length: n }, (_, i) => () => { for (const k of m ? [0, Math.PI] : [0]) ostrzez(w, { ksztalt: "linia", x: w.x, z: w.z, kat: od + i * 0.42 + k, dl: 19, szer: 2.6, czas: 0.95, sila: 2, styl: "swiatlo" }); })); if (m && !w.cofnal) { w.cofnal = true; w.zycie = Math.min(w.maks, w.zycie + w.maks * 0.08); napisNad(w, "Cofa czas!", "#ffe08a", 20); } return n * 0.3 + 0.6; } },
  pierwszeSlowo: { nazwa: "Pierwsze słowo", pole: "cisza", zrob: (w, m) => { wszedzie(w, { czas: m ? 2.7 : 3.3, sila: 4.5, styl: "swiatlo" }); return 3; } },
  przyplyw: { nazwa: "Wielka fala", pole: "lod", zrob: (w, m) => { const kat = Math.floor(Math.random() * 4) * Math.PI / 2, kx = Math.sin(kat), kz = Math.cos(kat), R = ileWKomnacie(), szer = 6; let luka = losuj(1, 5); kroki(w, 1.15, Array.from({ length: m ? 4 : 2 }, () => () => { luka = ogranicz(luka + losuj(-1, 1) * 2 + (Math.random() < 0.5 ? 1 : -1), 0, 6); for (let i = 0; i < 7; i++) if (i !== luka) { const b2 = (i - 3) * szer; ostrzez(w, { ksztalt: "linia", x: kz * b2 - kx * R, z: -kx * b2 - kz * R, kat, dl: R * 2, szer: szer - 0.1, czas: 1.7, sila: 2.3, styl: "lod" }); } })); return m ? 4.6 : 2.6; } },
  rozblysk: { nazwa: "Rozbłysk", pole: "ogien", zrob: (w, m) => { wszedzie(w, { czas: m ? 2.5 : 3, sila: 4.2, styl: "ogien", kolumny: true }); if (m) poCzasie(3, () => zyje(w) && WLASNE_CIOSY.podpalenie.zrob(w, false)); return 3; } },
  warkocz: { nazwa: "Warkocz komety", pole: "ogien", zrob: (w, m) => { kroki(w, 1.25, Array.from({ length: m ? 4 : 2 }, () => () => { const kat = katDo(w, w.cel), dl = Math.min(20, odleglosc(w, w.cel) + 6), x = w.x, z = w.z; w.kat = kat; ostrzez(w, { ksztalt: "linia", x, z, kat, dl, szer: 3, czas: 0.8, sila: 2.4, styl: "lod", potem: () => { if (!zyje(w)) return; w.szarza = { kat, zostalo: dl, v: 60 }; w.zamachCzas = Math.max(0.3, w.zamachCzas); for (let d = 3; d < dl; d += 3.4) { const px = x + Math.sin(kat) * d, pz = z + Math.cos(kat) * d; if (wolneMiejsce(px, pz, 0.5)) polozPole(w, "ogien", px, pz, 1.5, 6); } } }); })); return 0.9; } },
  supernowa: { nazwa: "Supernowa", pole: "swiatlo", zrob: (w, m) => { if (m && w.ktory % 2) { wszedzie(w, { czas: 3, sila: 5, styl: "swiatlo", kolumny: Math.random() < 0.5 }); return 3; } kroki(w, 0.8, [0, 1, 2, 3].map((i) => () => ostrzez(w, { ksztalt: "pierscien", x: w.x, z: w.z, r1: i * 4.4, r: (i + 1) * 4.4, czas: 1.1, sila: 2.4, styl: "swiatlo" }))); return 3.4; } },
  kosci: { nazwa: "Klatka z kości", pole: "trucizna", zrob: (w, m) => { const { x, z } = w.cel, luka = Math.random() * 6.3; for (let i = 0; i < 8; i++) { const a = luka + 0.8 + i * 0.68; kolo(w, x + Math.sin(a) * 4, z + Math.cos(a) * 4, 1.6, 1.4, 1.5, "tarcza"); } kolo(w, x, z, 2.8, 1.8, 2.8, "mrok"); if (m) poCzasie(1, () => zyje(w) && pomocnicy(w, "szkielet", 2, 0.5)); return 1.9; } },
  odbicie: { nazwa: "Lustrzane odbicia", pole: "cisza", zrob: (w, m) => { const n = m ? 4 : 3, od = Math.random() * 6.3, { x, z } = w.cel; for (let i = 0; i < n; i++) { const a = od + i * 6.28 / n, px = x + Math.sin(a) * 9, pz = z + Math.cos(a) * 9; rozprysnij(px, 1, pz, "mrok", 20); ostrzez(w, { ksztalt: "linia", x: px, z: pz, kat: a + Math.PI, dl: 18, szer: 2.2, czas: 1.3, sila: 2.2, styl: "mrok" }); if (!i) poCzasie(1.3, () => { if (zyje(w)) { w.x = px; w.z = pz; wypchnij(w, 0.9); } }); } return 1.4; } },
};
const wlasnyCios = (w) => WLASNE_CIOSY[PRZECIWNICY[w.id].sztuczka];
function rzucWlasny(w) { const c1 = wlasnyCios(w); napisNad(w, c1.nazwa, "#ffb080", 19); zagrajDzwiek("sztuczka"); w.zamachCzas = c1.zrob(w, Boolean(w.faza)); }
// Druga faza: część podłogi przestaje być bezpieczna, a jedna kolumna się wali.
function zmienArene(w) {
  const c1 = wlasnyCios(w);
  if (!c1 || !miejsce.odcinki) return;
  wstrzasnij(0.6);
  losowePunkty(6, 6).forEach(([x, z], i) => { if (odleglosc({ x, z }, bohater) > 3.5) poCzasie(i * 0.15, () => { if (zyje(w)) { slup(x, z, { ogien: "ogien", lod: "lod", trucizna: "trucizna", swiatlo: "swiatlo" }[c1.pole] || "mrok", 1.4); polozPole(w, c1.pole, x, z, 2.7, 75); } }); });
}

// ---------- Role zwykłych wrogów ----------

const ROLE = {
  tarczownik: { ikona: "🛡️", opis: "z przodu przyjmuje mało obrażeń: zajdź od tyłu albo ogłusz" },
  lucznik: { ikona: "🎯", opis: "celuje wzdłuż linii i ucieka, gdy się zbliżysz" },
  szaman: { ikona: "💚", opis: "leczy towarzyszy: pokonaj go najpierw" },
  berserker: { ikona: "🐗", opis: "szarżuje" },
  wybuchowy: { ikona: "🧨", opis: "ginąc, wybucha" },
  przywolywacz: { ikona: "🌀", opis: "wzywa pomoc" },
};
const ROLA_WROGA = {
  utopiony: "tarczownik", upadly: "tarczownik", zamarzniety: "tarczownik", straznikWiedzy: "tarczownik", bezimienny: "tarczownik", szklany: "tarczownik", mosiezny: "tarczownik", gwardzista: "tarczownik", szkielet: "tarczownik",
  zegarmistrz: "lucznik", oczko: "lucznik", odlamek: "lucznik", dzin: "lucznik", echo: "lucznik", duch: "szaman", upior: "szaman", rusalka: "szaman", zalobnik: "szaman", szeptacz: "przywolywacz", czarnoksieznik: "przywolywacz", astronom: "przywolywacz",
  kowal: "berserker", golem: "berserker", wilkLodowy: "berserker", kat: "berserker", drzewiec: "berserker", sprezynowiec: "berserker", pozeracz: "berserker", ksiezycowyGolem: "berserker", hutnik: "berserker", kometnik: "berserker", zywoplot: "berserker", jadowity: "berserker",
  zarowy: "wybuchowy", ciern: "wybuchowy", iskierka: "wybuchowy", kraterek: "wybuchowy", protuberancja: "wybuchowy", skarabeusz: "wybuchowy",
};
const CIOSY_ROLI = {
  tarczownik: (w) => { w.ostrzezenie = ostrzez(w, { ksztalt: "stozek", x: w.x, z: w.z, kat: w.kat, luk: 0.8, r: w.rodzaj === "elita" ? 6 : 4.2, czas: 0.95, sila: 1.8, styl: "uderzenie" }); return 0.95; },
  lucznik: (w) => { for (const b2 of w.rodzaj === "elita" ? [-0.3, 0, 0.3] : [0]) w.ostrzezenie = ostrzez(w, { ksztalt: "linia", x: w.x, z: w.z, kat: w.kat + b2, dl: 15, szer: 1.4, czas: 1.05, sila: 1.8, styl: "swiatlo" }); return 1.05; },
  szaman: (w) => { const ranni = wrogowie.filter((x) => !x.martwy && x.rodzaj !== "odlamek" && odleglosc(x, w) < 11 && x.zycie < x.maks * 0.9); for (const x of ranni) { x.zycie = Math.min(x.maks, x.zycie + x.maks * (x.rodzaj === "elita" ? 0.08 : 0.2)); promien(w.x, w.z, x.x, x.z, w.y + 1, "#8affa8", 0.08); unoszace(x.x, x.y, x.z, "leczenie", 10); } if (!ranni.length || w.rodzaj === "elita") for (let i = -1; i < 2; i++) pociskWroga(w, w.kat + i * 0.35, 9, 0.9); return 0.8; },
  berserker: (w) => { SZTUCZKI.szarza(w); return w.zamachCzas; },
  wybuchowy: (w) => { w.ostrzezenie = kolo(w, w.x, w.z, w.rodzaj === "elita" ? 5 : 3, 1, 1.9, "wybuch"); return 1; },
  przywolywacz: (w) => { if (wrogowie.filter((x) => !x.martwy && x.przywolany === w).length < 2) { const m = mieszkancy(w.strefa || wyprawa?.loch || "krypta"), x = dodajWroga(m[0], w.x + Math.sin(w.kat + 1) * 2, w.z + Math.cos(w.kat + 1) * 2, w.poziom, { strefa: w.strefa, sila: 0.6 }); x.przywolany = w; x.doswiadczenie *= 0.3; wypchnij(x, 0.5); rozprysnij(x.x, 0.6, x.z, "mrok", 16); rozzlosc(x, bohater); } else for (const b2 of [-0.25, 0.25]) pociskWroga(w, w.kat + b2, 9, 1); return 0.9; },
};
