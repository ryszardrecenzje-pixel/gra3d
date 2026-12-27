// Cele zadań stojące w świecie: znaleziska, ślady, eskorty, obrony i rzadcy wrogowie. miejsce.cele odświeża się po każdej zmianie zadań.

// Każdy cel: { klucz, zrodlo: [cele, ile], i, c2, x, z, y, grupa }.
const strefaCelu = (id) => miejsce.strefy?.find((s) => s.id === id);
function wolnePoleStrefy(s, los, od = 0.25, doIlu = 0.85) {
  for (let i = 0; i < 90; i++) {
    const a = los() * 6.3, d = SWIAT.strefa * (od + los() * (doIlu - od)), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d;
    if (wolneMiejsce(x, z, 1.6) && Math.hypot(x, z) > SWIAT.miasto + 8 && Math.hypot(x, z) < SWIAT.granica - 6 && miejsce.bramy.every((b2) => Math.hypot(b2.x - x, b2.z - z) > 7) && miejsce.cele.every((c1) => Math.hypot(c1.x - x, c1.z - z) > 6)) return [x, z];
  }
  return [s.x + 5, s.z + 5];
}
const naDrodzeDo = (s, d) => { const l = Math.hypot(s.x, s.z); return [s.x / l * d, s.z / l * d]; };

const WYGLAD_CELU = {
  zbierz: (b2, s) => { b2.dodaj(glaz(0.35, 1, 2), "#6d6058", [0, 0.05, 0], [], [1.3, 0.5, 1.1]); s.dodaj(new THREE.OctahedronGeometry(0.2), "#ffe08a", [0, 0.6, 0], [], [0.8, 1.2, 0.8]); },
  slad: (b2, s) => { b2.dodaj(kostka(0.9, 0.12, 0.6), "#7a6a54", [0, 0.08, 0], [0, 0.5, 0]).dodaj(glaz(0.22, 2, 2), "#5d5850", [0.5, 0.08, 0.35]); s.dodaj(kolko(0.55, 0.035, Math.PI * 2, 20), "#8fe0ff", [0, 0.16, 0], [Math.PI / 2, 0, 0]); },
  obrona: (b2, s) => {
    b2.dodaj(kostka(2.4, 0.15, 2.4), "#7a5c3c", [0, 0.1, 0]);
    for (const [x, z] of [[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3], [0, -1.8], [-1.9, 0], [1.9, 0]]) b2.dodaj(walec(0.11, 0.14, 1.7, 8), "#8a6840", [x, 0.8, z], [x * 0.09, 0, -z * 0.09]).dodaj(stozek(0.13, 0.4, 8), "#a88050", [x * 1.02, 1.8, z * 1.02]);
    b2.dodaj(walec(0.07, 0.09, 3.6, 8), "#6a4a2a", [0, 1.8, 0]).dodaj(kostka(1.2, 0.75, 0.05), "#b03a30", [0.62, 3.1, 0]);
    for (let i = 0; i < 3; i++) b2.dodaj(kostka(0.6, 0.5, 0.6), "#8a6238", [-0.7 + i * 0.7, 0.4, 0.7 - (i % 2) * 0.5], [0, i, 0]);
    s.dodaj(kula(0.14), "#ffd27a", [0, 3.75, 0]);
  },
};
BUDOWY.woz = () => [["korpus", "", [0, 0, 0], (b2, s) => {
  b2.dodaj(kostka(1.5, 0.18, 2.5), "#8a6238", [0, 0.85, 0]);
  for (const x of [-0.72, 0.72]) b2.dodaj(kostka(0.08, 0.55, 2.5), "#a07444", [x, 1.15, 0]);
  for (const z of [-0.85, 0, 0.85]) b2.dodaj(kolko(0.78, 0.05, Math.PI, 14), "#7a5630", [0, 1.35, z]);
  b2.dodaj(new THREE.CylinderGeometry(0.8, 0.8, 2.3, 16, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), "#e8dcc0", [0, 1.35, 0]);
  for (const x of [-0.85, 0.85]) for (const z of [-0.8, 0.8]) b2.dodaj(kolko(0.45, 0.07, Math.PI * 2, 14), "#5a4028", [x, 0.5, z], [0, Math.PI / 2, 0]).dodaj(walec(0.1, 0.1, 0.16, 8), "#8a6238", [x, 0.5, z], [0, 0, Math.PI / 2]);
  s.dodaj(kula(0.1), "#ffd27a", [0.6, 1.9, 1.35]);
}]];

function usunCel(c1) { miejsce.grupa.remove(c1.grupa); c1.grupa.traverse((x) => { if (x.userData.wlasna) { x.geometry.dispose(); if (![MATERIAL, MATERIAL_SWIATLA].includes(x.material)) x.material.dispose(); } }); miejsce.cele = miejsce.cele.filter((x) => x !== c1); }
function postawCel(dane, x, z) {
  const grupa = new THREE.Group(), y = miejsce.wysokosc(x, z), { c2 } = dane, b2 = new Bryla(), s = new Bryla();
  let model = null;
  if (c2.typ === "eskorta") { model = zbudujModel("eskorta-" + c2.wyglad, wygladPodopiecznego(c2.wyglad), c2.wyglad === "woz" ? 1.15 : c2.wyglad === "dziecko" ? 0.66 : 1); grupa.add(model.grupa); model.grupa.rotation.y = Math.atan2(x, z); }
  else if (WYGLAD_CELU[c2.typ]) { WYGLAD_CELU[c2.typ](b2, s); for (const [q, m] of [[b2, MATERIAL], [s, MATERIAL_SWIATLA]]) { const o = new THREE.Mesh(q.siatka(), m); o.castShadow = m === MATERIAL; o.userData.wlasna = true; grupa.add(o); } }
  // Złoty słup światła widać z daleka.
  const slupek = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.5, 16, 10, 1, true), new THREE.MeshBasicMaterial({ color: "#ffd86a", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
  slupek.position.y = 8; slupek.userData.wlasna = true; grupa.add(slupek);
  grupa.position.set(x, y, z);
  miejsce.grupa.add(grupa);
  miejsce.cele.push({ ...dane, x, z, y, grupa, model, slupek });
}
const wygladPodopiecznego = (id) => (id === "woz" ? ["woz", {}] : id === "dziecko" ? OSOBY_SCEN["Ocalona dziewczynka"] : id === "duch" ? WYGLADY.duch : WYGLADY[id]);

function odswiezCele() {
  if (miejsce?.rodzaj !== "kraina" || odlozonaPostac) return;
  miejsce.cele ||= [];
  const zrodla = trwajaceCele(), z = postac.zlecenie, chciane = new Set();
  if (z && z.ile < z.cel.ile) zrodla.push([[z.cel], { get 0() { return z.ile; } }, "Zlecenie Sawy", ""]);
  for (const [cele, ile, nazwa] of zrodla) cele.forEach((c2, i) => {
    const s = strefaCelu(c2.co), klucz = `${nazwa}|${i}|${c2.co}`, zostalo = c2.ile - (ile[i] || 0);
    if (!s || zostalo <= 0 || !["zbierz", "slad", "eskorta", "obrona", "elita"].includes(c2.typ)) return;
    chciane.add(klucz);
    const sa = miejsce.cele.filter((c1) => c1.klucz === klucz).length, ma = c2.typ === "zbierz" ? zostalo + 1 : zostalo, los = losowanie(LOCHY[c2.co].poziom * 19 + nazwa.length * 7 + i + (c2.ile - zostalo) * 3);
    if (podopieczny?.klucz === klucz) return;
    for (let n = sa; n < ma; n++) { const [x, zz] = c2.typ === "eskorta" ? naDrodzeDo(s, SWIAT.miasto + 7) : c2.typ === "obrona" ? naDrodzeDo(s, Math.hypot(s.x, s.z) * 0.72).map((v, k) => v + (k ? -s.x : s.z) / Math.hypot(s.x, s.z) * 6) : wolnePoleStrefy(s, los); postawCel({ klucz, c2, i, ile, strefa: s, numer: n }, x, zz); }
    if (c2.typ === "elita") { const c1 = miejsce.cele.find((x) => x.klucz === klucz); if (c1 && !wrogowie.includes(c1.wrog)) wypuscOkaz(c1); }
  });
  for (const c1 of [...miejsce.cele]) if (!chciane.has(c1.klucz)) usunCel(c1);
}
function wypuscOkaz(c1) {
  const w = dodajWroga(c1.c2.wrog, c1.x, c1.z, c1.strefa.poziom + 3, { rodzaj: "elita", sila: 1.35, strefa: c1.strefa.id });
  w.nazwa = c1.c2.oszczedz ? "Biały Wilk" : "Rzadki okaz: " + PRZECIWNICY[w.id].nazwa; w.okaz = c1.strefa.id;
  w.model.grupa.scale.multiplyScalar(1.15); w.r *= 1.15;
  c1.wrog = w;
}

// ---------- Rozmowa z celem ----------

const CZYNNOSC = { zbierz: (c2) => `Podnieś: ${c2.nazwa}`, slad: () => "Obejrzyj ślad", eskorta: (c2) => `Ruszajmy: ${c2.kto}`, obrona: (c2) => `Zacznij obronę: ${c2.kto}` };
function celObok() {
  if (miejsce.rodzaj !== "kraina" || podopieczny) return null;
  for (const c1 of miejsce.cele || []) if (CZYNNOSC[c1.c2.typ] && odleglosc(c1, bohater) < (c1.c2.typ === "obrona" ? 4.5 : 3)) return { opis: CZYNNOSC[c1.c2.typ](c1.c2), zrob: () => zrobCel(c1) };
  return null;
}
function zrobCel(c1) {
  const { c2 } = c1;
  if (["eskorta", "obrona"].includes(c2.typ) && wrogowie.some((w) => !w.martwy && w.stan === "goni" && odleglosc(w, bohater) < 14)) return napisNad(bohater, "Najpierw rozpraw się z wrogami", "#ffd8a0", 15);
  if (c2.typ === "zbierz") { usunCel(c1); rozprysnij(c1.x, c1.y + 0.6, c1.z, "swiatlo", 14); zagrajDzwiek("moneta"); napisNad(bohater, `${c2.ikona} ${c2.nazwa}`, "#ffe9a0", 16); return odnotuj("zbierz", c2.co); }
  if (c2.typ === "slad") {
    const nr = c1.ile[c1.i] || 0, tekst = c2.teksty[Math.min(nr, c2.teksty.length - 1)];
    usunCel(c1); zagrajDzwiek("wspomnienie");
    return pokazScene([["", tekst]], () => { odnotuj("slad", c2.co); const zostalo = c2.ile - nr - 1; if (zostalo) iskraMowi(zostalo === 1 ? "Został jeszcze jeden." : `Zostały jeszcze ${zostalo}.`); });
  }
  if (c2.typ === "eskorta") ruszEskorte(c1); else zacznijObrone(c1);
}

// ---------- Eskorta i obrona ----------

// podopieczny: ktoś albo coś, czego trzeba pilnować. Jest „obiektem”, więc wrogowie mogą go atakować.
let podopieczny = null;
const GADANIE_PODROZNYCH = ["Zaczekaj na mnie!", "Czy to daleko?", "Coś się rusza w krzakach…", "Dobrze, że nie idę tędy bez obstawy.", "Moja babcia mówiła, żeby tędy nie chodzić.", "Ładna pogoda na napad. Znaczy, na spacer."];
function nowyPodopieczny(c1, zycie) {
  podopieczny = { obiekt: true, klucz: c1.klucz, c1, nazwa: c1.c2.kto, x: c1.x, z: c1.z, y: c1.y, r: 0.9, skala: 1.2, zycie, maks: zycie, kat: Math.atan2(c1.x, c1.z), model: { set visible(v) { c1.grupa.visible = v; } }, fala: 0, dymek: null };
}
const zycieObiektu = (s) => liczbyWroga(mieszkancy(s.id)[1], s.poziom, "sredni", 1).atak * 26;
function ruszEskorte(c1) {
  nowyPodopieczny(c1, zycieObiektu(c1.strefa));
  podopieczny.typ = "eskorta"; podopieczny.zasadzki = [0.28, 0.58, 0.85];
  [podopieczny.celX, podopieczny.celZ] = naDrodzeDo(c1.strefa, Math.hypot(c1.strefa.x, c1.strefa.z) - 9);
  podopieczny.droga = Math.hypot(podopieczny.celX - c1.x, podopieczny.celZ - c1.z);
  oglos(c1.c2.nazwa, "Trzymaj się blisko i odpieraj napastników.");
}
function zacznijObrone(c1) {
  nowyPodopieczny(c1, zycieObiektu(c1.strefa) * 1.6);
  Object.assign(podopieczny, { typ: "obrona", czas: 1.5, r: 1.8 });
  oglos(c1.c2.nazwa, "Nadciągają trzy fale.");
}
function napad(ile, daleko) {
  const p = podopieczny, s = p.c1.strefa, m = mieszkancy(s.id), od = Math.random() * 6.3;
  zagrajDzwiek("sztuczka");
  for (let i = 0; i < ile; i++) {
    const a = od + i * 0.5, w = dodajWroga(m[i % 3 === 2 ? 1 : 0], p.x + Math.cos(a) * daleko, p.z + Math.sin(a) * daleko, s.poziom, { strefa: s.id });
    wypchnij(w, 0.7); w.y = miejsce.wysokosc(w.x, w.z); w.domX = p.x; w.domZ = p.z; w.napad = true; rozprysnij(w.x, w.y + 0.6, w.z, "dym", 14); rozzlosc(w, bohater);
    if (i % 3 !== 1) w.cel = p;
  }
}
const napastnicy = () => wrogowie.filter((w) => w.napad && !w.martwy);
function koniecPodopiecznego(udalo) {
  const p = podopieczny;
  p.pomocnicy = pomocnicySzlaku();
  podopieczny = null;
  for (const w of napastnicy()) if (w.cel === p) w.cel = bohater;
  usunCel(p.c1);
  if (udalo) { zagrajDzwiek("zwyciestwo"); slup(p.x, p.z, "swiatlo", 1.4); if (!p.poKoncu) odnotuj(p.typ, p.c1.c2.co); } else { if (!p.poKoncu) oglos("Nie udało się", "Wróć na początek i spróbuj jeszcze raz."); zagrajDzwiek("porazka"); }
  p.poKoncu?.(udalo, p); koniecWspolnegoSzlaku(udalo);
  odswiezCele();
}
function ruszPodopiecznego(dt) {
  const p = podopieczny;
  if (!p) return;
  if (p.zycie <= 0 || bohater.martwy || odleglosc(p, bohater) > 60) return koniecPodopiecznego(false);
  if (p.dymek && (p.dymek.t -= dt) <= 0) p.dymek = null;
  if (p.typ === "obrona") {
    if (napastnicy().length) return;
    if ((p.czas -= dt) > 0) return;
    const fale = p.fale || 3;
    if (p.fala === fale) return koniecPodopiecznego(true);
    p.fala++; p.czas = 2.5;
    oglos(`Fala ${p.fala} z ${fale}`, p.fala === fale ? "To już ostatnia!" : "Idą!");
    return napad(2 + p.fala + pomocnicySzlaku(), 13);
  }
  // Eskorta idzie tylko wtedy, gdy ktoś jest obok i nie ma walki.
  const doCelu = Math.hypot(p.celX - p.x, p.celZ - p.z), zostalo = doCelu + (p.punkty?.length ? Math.hypot(p.punkty[0][0] - p.celX, p.punkty[0][1] - p.celZ) : 0), u = 1 - zostalo / p.droga, idzie = odleglosc(p, bohater) < 13 && !napastnicy().length;
  // Karawana ma jeszcze zakręt po drodze.
  if (doCelu < 2 && p.punkty?.length) { [p.celX, p.celZ] = p.punkty.shift(); return; }
  if (doCelu < 2) return koniecPodopiecznego(true);
  if (p.zasadzki.length && u > p.zasadzki[0]) { p.zasadzki.shift(); p.dymek = { tekst: "Napadają nas!", t: 3 }; return napad(3 + pomocnicySzlaku() * 2, 9); }
  if (idzie) {
    p.kat = Math.atan2(p.celX - p.x, p.celZ - p.z);
    p.x += Math.sin(p.kat) * 4 * dt; p.z += Math.cos(p.kat) * 4 * dt; p.y = miejsce.wysokosc(p.x, p.z);
    p.zycie = Math.min(p.maks, p.zycie + p.maks * 0.01 * dt);
  }
  if (!p.dymek && Math.random() < dt / 9) p.dymek = { tekst: losowy(GADANIE_PODROZNYCH), t: 3 };
  p.c1.x = p.x; p.c1.z = p.z;
  p.c1.grupa.position.set(p.x, p.y, p.z); p.c1.model.grupa.rotation.y = p.kat;
  if (p.c1.c2.wyglad !== "woz") ruszModel(p.c1.model, { t: czasGry, idzie: idzie ? 0.6 : 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
}
function ruszCele(dt) {
  if (miejsce.rodzaj !== "kraina") { podopieczny = null; return; }
  ruszPodopiecznego(dt); ruszCudzySzlak(dt);
  for (const c1 of miejsce.cele || []) {
    c1.grupa.visible = odleglosc(c1, bohater) < 95; c1.slupek.material.opacity = 0.16 + Math.sin(czasGry * 2.2) * 0.06;
    if (c1.c2.typ === "elita") { if (c1.wrog && !c1.wrog.martwy) { c1.x = c1.wrog.x; c1.z = c1.wrog.z; c1.grupa.position.set(c1.x, miejsce.wysokosc(c1.x, c1.z), c1.z); } else if (!wrogowie.includes(c1.wrog)) wypuscOkaz(c1); }
  }
  ruszZlecenie(dt);
}
// Wszystkie miejsca, do których prowadzą teraz zadania. Rysuje je mapa.
function drogowskazy() {
  const r = (miejsce.cele || []).map((c1) => ({ x: c1.x, z: c1.z }));
  if (miejsce.wolanie) r.push(miejsce.wolanie);
  if (cudzySzlak?.miejsce === miejsce) r.push(cudzySzlak);
  for (const [cele, ile] of trwajaceCele()) cele.forEach((c2, i) => {
    if ((ile[i] || 0) >= c2.ile) return;
    if (c2.typ === "loch") { const b2 = miejsce.bramy.find((x) => x.loch === c2.co); if (b2) r.push(b2); }
    if (["wrog", "odlamek"].includes(c2.typ)) { const s = strefaCelu(c2.typ === "odlamek" ? c2.co : obecneZadanie()?.strefa); if (s) r.push(s); }
  });
  for (const n of miejsce.npc) if (znakNpc(n.id)) r.push(n);
  return r;
}

// ---------- Wątki w rozmowach ----------

function znakNpc(id) {
  if (!id || odlozonaPostac) return "";
  if (id === "soltys" && obecneZadanie() && krainaLochu(obecneZadanie().strefa) === miejsce.kraina) return zadanieGotowe() ? "?" : zadaniePrzyjete() ? "" : "!";
  if (id === "tropicielka" && postac.zlecenie?.ile >= postac.zlecenie?.cel.ile) return "?";
  if (id === "posel") return zadanieFrakcjiGotowe() ? "?" : !postac.frakcja && postac.poziom >= FRAKCJA.odPoziomu && !postac.widziane.strony ? "!" : "";
  const watek = WATKI[id] && watekOtwarty(id) ? (watekGotowy(id) ? "?" : watekPrzyjety(id) ? "" : "!") : "";
  // Sawa ma zlecenie dla każdego, kto żadnego jeszcze nie wziął.
  return watek || (id === "tropicielka" && !postac.zlecenie?.rodzaj ? "!" : "");
}
// Zwraca true, gdy mieszkaniec ma coś ważniejszego do powiedzenia niż zwykłe sprawy.
function rozmowaWatku(n) {
  const w = WATKI[n.id];
  if (!w || !watekOtwarty(n.id) || watekPrzyjety(n.id) && !watekGotowy(n.id)) return false;
  const dalej = () => { const p = postac.watki[n.id]; p.etap++; p.ile = []; zapiszGre(); odswiezZadania(); odswiezCele(); };
  if (!watekPrzyjety(n.id)) postac.watki[n.id] = { etap: 0, ile: [], koniec: false, slyszany: false };
  const p = postac.watki[n.id];
  // Wykonany etap od razu przechodzi w następny.
  if (etapWatku(n.id).cele && p.slyszany) dalej();
  const e = etapWatku(n.id);
  p.slyszany = true;
  if (e.wybor) {
    pokazScene([[n.nazwa, e.tekst], { wybor: e.wybor.map(([napis, decyzja, rep, odpowiedz]) => [napis, () => { pamietaj(decyzja, true); if (rep) zmienReputacje(rep); }, [["", odpowiedz]]]) }], () => {
      p.koniec = true;
      const g = nagrodaWatku();
      postac.zloto += g.zloto; polozLup(bohater, { sprzet: losowyLup(postac.poziom, null, "rzadki") });
      dajDoswiadczenie(g.doswiadczenie); zagrajDzwiek("zwyciestwo"); oglos(w.nazwa, `Koniec wątku. Nagroda: ${liczba(g.zloto)} złota i rzadki przedmiot.`);
      przeliczPostac(); zapiszGre(); odswiezZadania(); sprawdzOsiagniecia();
    });
  } else pokazScene([[n.nazwa, e.tekst]], () => { oglos(w.nazwa, e.cele.map(nazwaCelu).join(", ")); odswiezZadania(); odswiezCele(); });
  return true;
}
// Trwałe skutki wyborów z wątków i opowieści.
ZRODLA_PREMII.push((dodaj) => {
  const d = postac.decyzje;
  if (d.piskle === "przygarniete") dodaj({ obrazenia: 0.03 });
  if (d.piskle === "wolne") dodaj({ zdobycz: 0.05 });
  if (d.korona === "zalozona") dodaj({ obrazenia: 0.06 });
  if (d.korona === "rozbita") dodaj({ zycieProc: 0.06 });
  if (d.korona === "oddana") dodaj({ energia: 12 });
  if (d.iskra === "imiona") dodaj({ obrazenia: 0.05, zycieProc: 0.05, zdobycz: 0.05 });
  if (d.wilkZyje) dodaj({ zdobycz: 0.05 });
  if (d.basia) dodaj({ energia: 8 });
  if (d.studniaDobromir) dodaj({ tansze: 0.2 }); else if (d.studniaRazem) dodaj({ tansze: 0.1 });
});
const rabatMikstur = () => (postac.decyzje.studniaMira ? 0.75 : postac.decyzje.studniaRazem ? 0.88 : 1);
