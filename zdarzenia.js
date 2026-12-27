// Rzadkie zdarzenia na piętrach labiryntów: goblin ze skarbem, przeklęta skrzynia, wędrowny kupiec i ołtarz krwi.
// Co i gdzie się pojawi, zależy od ziarna wyprawy. wyprawa.zdarzenia: piętra, na których gracz już z tego skorzystał.

const ZDARZENIA = {
  goblin: { szansa: 0.3, ikona: "💰" }, przekleta: { szansa: 0.3, ikona: "☠️", opis: "Otwórz przeklętą skrzynię" },
  kupiec: { szansa: 0.2, ikona: "🛒", opis: "Porozmawiaj: Wędrowny kupiec" }, oltarz: { szansa: 0.2, ikona: "🩸", opis: "Podejdź do ołtarza krwi" },
};
const SZANSA_ZDARZENIA = 0.32;
WYGLADY.goblinZeSkarbem = ["czlowiek", { szer: 5.4, skora: "#8ac04a", tunika: "#8a3a6a", spodnie: "#4a3a2a", glowa: "kaptur", czapka: "#ffd24a", oczy: "#ffef7a", plaszcz: "#e0b040", wzrost: -8 }];

function postawZdarzenie(u, poziom, sila) {
  const los = losKomnaty(41), sale = u.sale.filter((s) => s !== u.start && s !== u.koniec && s !== u.naSkrzynie && dalekoOdSkrytki(u, s.x, s.z) && ![miejsce.zagadka?.s, miejsce.zagadka?.n].includes(s) && miejsce.zagadka?.klucznik?.gromada !== "sala" + s.nr);
  // O tym, czy na piętrze coś jest, decyduje gospodarz. Ołtarz gościa pamięta tylko jego własna lista.
  const bylo = wyprawa.zdarzenia?.includes(wyprawa.komnata), g = goscLochu() && wyprawa.zdarzenieGospodarza;
  if (los() > SZANSA_ZDARZENIA || !sale.length || (goscLochu() ? !g || g === "oltarz" && bylo : bylo)) return;
  let x = los(), rodzaj = "goblin";
  for (const id of Object.keys(ZDARZENIA)) if ((x -= ZDARZENIA[id].szansa) <= 0) { rodzaj = id; break; }
  const s = zListy(sale, los), z = miejsce.zdarzenie = { rodzaj, x: s.x, z: s.z, poziom, sila };
  // Wokół zdarzenia jest spokojnie, żeby dało się do niego podejść.
  if (rodzaj !== "przekleta") for (const w of wrogowie.filter((q) => q.gromada === "sala" + s.nr)) usunWroga(w);
  const b2 = new Bryla(), sw = new Bryla();
  if (rodzaj === "goblin") {
    const w = z.wrog = dodajWroga(mieszkancy(wyprawa.loch)[0], s.x, s.z, poziom, { sila });
    if (w.atrapa) { z.wrog = null; return; } // gość dostanie go od gospodarza
    przebierzGoblina(w); w.maks = Math.round(w.maks * 2.2); w.doswiadczenie *= 3;
    w.zycie = w.maks;
    return;
  }
  if (rodzaj === "przekleta") {
    z.model = zbudujModel("skrzynia", ["skrzynia", {}], 1.45); z.model.grupa.position.set(s.x, 0, s.z); miejsce.grupa.add(z.model.grupa);
    for (let i = 0; i < 7; i++) { const a = i * 0.9; b2.dodaj(glaz(0.22, i, 2), "#3a2a44", [Math.cos(a) * 1.5, 0.1, Math.sin(a) * 1.5]); sw.dodaj(kula(0.07), "#c060ff", [Math.cos(a) * 1.5, 0.42, Math.sin(a) * 1.5]); }
  } else if (rodzaj === "kupiec") {
    const m = z.osoba = zbudujModel("npc-kupiec", NPC.kupiec.wyglad, 1.1); m.grupa.position.set(s.x, 0, s.z); miejsce.grupa.add(m.grupa);
    b2.dodaj(kostka(1.5, 0.75, 0.6), "#7a5438", [1.6, 0.38, 0]).dodaj(kostka(1.7, 0.08, 0.8), "#b0563a", [1.6, 0.8, 0]); sw.dodaj(kula(0.12), "#ffd27a", [1.1, 1.05, 0]).dodaj(new THREE.OctahedronGeometry(0.13), "#8ad8ff", [1.6, 1, 0]).dodaj(kula(0.1), "#ff6a7a", [2.05, 0.98, 0]);
  } else {
    b2.dodaj(walec(1.1, 1.35, 0.3, 8), "#4a3a44", [0, 0.15, 0]).dodaj(walec(0.55, 0.75, 0.8, 8), "#5e4a54", [0, 0.7, 0]).dodaj(walec(0.75, 0.5, 0.2, 10), "#4a3a44", [0, 1.18, 0]);
    sw.dodaj(new THREE.CircleGeometry(0.62, 18).rotateX(-Math.PI / 2), "#d01838", [0, 1.29, 0]);
  }
  dodajBryle(b2, sw, s.x, s.z); dodajPrzeszkode(s.x, s.z, 0.8);
}
function przebierzGoblina(w) {
  scena.remove(w.model.grupa); w.model = zbudujModel("goblinZeSkarbem", WYGLADY.goblinZeSkarbem, 0.85); scena.add(w.model.grupa);
  Object.assign(w, { nazwa: "Goblin ze skarbem", skala: 0.85, r: 0.5, zlodziej: 24, rola: null, cechy: [], tlo: true, poSmierci: () => skarbGoblina(w) });
}
function zapamietajZdarzenie() {
  (wyprawa.zdarzenia ||= []).push(wyprawa.komnata);
  if (postac.trwa) { postac.trwa.zdarzenia = [...wyprawa.zdarzenia]; postac.trwa.doWyboru = wyprawa.doWyboru; zapiszGre(); }
}
function ruszZdarzenie(dt) {
  const z = miejsce?.zdarzenie;
  if (!z) return;
  if (!z.widziane && widoczne(z.wrog && !z.wrog.martwy ? z.wrog : z) && !z.koniec) {
    z.widziane = true; zagrajDzwiek(z.rodzaj === "goblin" ? "moneta" : "sztuczka");
    if (z.rodzaj === "goblin") oglos("💰 Goblin ze skarbem!", "Łap go, zanim ucieknie z workiem!");
    else dziennik({ przekleta: "☠️ Ta skrzynia szepcze. Lepiej się przygotuj, zanim ją otworzysz.", kupiec: "🛒 Ktoś rozłożył tu stragan. W lochu!", oltarz: "🩸 Ołtarz krwi: moc za część życia." }[z.rodzaj], "#ffd8a0");
  }
  if (z.osoba && odleglosc(z, bohater) < 25) { z.osoba.grupa.rotation.y = katDo(z, bohater); ruszModel(z.osoba, { t: czasGry, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 }); }
  if (z.klatwa) {
    z.klatwa.czas -= dt;
    if (!z.klatwa.straz.some((w) => !w.martwy)) otworzPrzekleta(z);
  }
}
// Goblin biegnie do tej sali, do której ma bliżej niż bohater.
function uciekajWLabiryncie(w, dt) {
  const kto = prowadze() && najblizszyGracz(w) || bohater;
  if (odleglosc(w, kto) > 16) { w.kat = katDo(w, kto); return 0; }
  if (!w.dokadUcieka || odleglosc(w, w.dokadUcieka) < 1.5) w.dokadUcieka = miejsce.mgla.plan.sale.filter((s) => odleglosc(s, w) > 3 && !zaKrata(s)).map((s) => [odleglosc(s, kto) - odleglosc(s, w) * 0.8 + Math.random() * 4, s]).sort((x, y) => y[0] - x[0])[0]?.[1];
  if (!w.dokadUcieka) return 0;
  idzDo(w, w.dokadUcieka, 5 * dt);
  return 1;
}
function skarbGoblina(w) {
  const r = ROZMIARY[wyprawa.rozmiar];
  for (let i = 0; i < 6; i++) polozLup(w, { zloto: Math.round((3 + w.poziom * 1.3) * 7) });
  polozLup(w, { sprzet: losowyLup(poziomNagrody(w.poziom), wyprawa.loch, Math.random() < 0.12 ? "legendarny" : "epicki", r.ranga) });
  slup(w.x, w.z, "swiatlo", 1.4); oglos("Worek pękł!", "Goblin zostawia cały swój skarb.");
  if (miejsce.zdarzenie) miejsce.zdarzenie.koniec = true;
  zapamietajZdarzenie();
}
function budzKlatwe(z) {
  const m = mieszkancy(wyprawa.loch), ids = [m[2] || m[1], m[1], m[1], m[0], m[0], ...(wyprawa.rozmiar ? [m[0]] : [])];
  zapamietajZdarzenie();
  z.klatwa = { czas: 40, straz: ids.map((id, i) => {
    const a = i * 6.28 / ids.length, w = dodajWroga(id, z.x + Math.cos(a) * 3.4, z.z + Math.sin(a) * 3.4, z.poziom, { rodzaj: i ? undefined : "elita", sila: z.sila });
    wypchnij(w, 0.7); w.tlo = true; w.domX = w.x; w.domZ = w.z; rozprysnij(w.x, 0.8, w.z, "mrok", 18); rozzlosc(w, bohater);
    return w;
  }) };
  zagrajDzwiek("sztuczka"); wstrzasnij(0.5); pierscien(z.x, z.z, 6, "mrok", 0.8);
  oglos("☠️ Klątwa zbudzona!", "Pokonaj strażników w 40 sekund, a skarb będzie lepszy.");
}
function otworzPrzekleta(z) {
  const naCzas = z.klatwa.czas > 0, { loch, rozmiar } = wyprawa, { ranga } = ROZMIARY[rozmiar], poziom = poziomNagrody(z.poziom);
  z.klatwa = null; z.koniec = true; z.wynik = naCzas ? 2 : 3; z.model.czesci.wieko.rotation.x = -1.6;
  polozLup(z, { sprzet: losowyLup(poziom, loch, naCzas ? (Math.random() < 0.25 ? "legendarny" : "epicki") : "rzadki", ranga) });
  if (naCzas) polozLup(z, { sprzet: losowyLup(poziom, loch, "rzadki", ranga) });
  for (let i = 0; i < 4; i++) polozLup(z, { zloto: Math.round((3 + z.poziom * 1.3) * 5) });
  polozLup(z, { material: SUROWCE_LOCHOW[loch], ile: 3 });
  slup(z.x, z.z, "swiatlo", 1.5); zagrajDzwiek("skrzynia"); oglos("Klątwa złamana", naCzas ? "Udało się na czas: najlepszy skarb jest twój." : "Skarb trochę przygasł, ale jest twój.");
}
function rozmowaWedrowca(z) {
  const poziom = poziomNagrody(z.poziom), cena = (x) => Math.round(x * (1 + poziom * 0.35) * mnoznikCen()), po = () => { zagrajDzwiek("moneta"); zapiszGre(); rozmowaWedrowca(z); };
  z.towar ||= [losowyLup(poziom, wyprawa.loch, "rzadki", 1), losowyLup(poziom, wyprawa.loch, "epicki", 1)];
  const kup = (tekst, ile, zrob, wyl) => [`${tekst} · ${liczba(ile)} zł`, () => { if (postac.zloto < ile) return dziennik("Za mało złota.", "#ff9a8a"); postac.zloto -= ile; zrob(); po(); }, wyl || postac.zloto < ile];
  const rzeczy = z.towar.map((p, i) => { const ile = cena(p.jakosc === "epicki" ? 260 : 90); return el("div", "", "kafel", [kartaRzeczy(p), porownanie(p), guzik(`Kup · ${liczba(ile)} zł`, () => { if (plecakPelny()) return dziennik("Plecak jest pełny.", "#ff9a8a"); postac.zloto -= ile; postac.plecak.push(p); z.towar.splice(i, 1); po(); }, postac.zloto < ile)]); });
  pokazRozmowe("Wędrowny kupiec", ["„Tu na dole ceny są wyższe, ale kolejki krótsze.”", el("p", `Masz ${liczba(postac.zloto)} zł.`), rzeczy.length ? el("div", "", "kafle wrogowie", rzeczy) : el("p", "Cały sprzęt już u ciebie. Interesy z tobą to przyjemność.", "ciche")],
    [kup("3 mikstury życia", cena(16), () => { postac.mikstury += 3; }), kup("Plan tego lochu", cena(12), () => { wyprawa.mapa = true; if (postac.trwa) postac.trwa.mapa = true; }, Boolean(wyprawa.mapa))]);
}
function rozmowaOltarza(z) {
  const mozna = lochZDarami() && bohater.zycie > maksZycie() * 0.45;
  pokazRozmowe("Ołtarz krwi", ["Misa jest prawie pełna. Brakuje tylko twojej części.", el("p", "Oddasz 40% obecnego życia, a wybierzesz dodatkowy dar na tę wyprawę.", "nagroda"), mozna ? null : el("p", "Masz teraz za mało życia.", "ostrzezenie")], [["Oddaj krew", () => {
    z.koniec = true; bohater.zycie *= 0.6; bohater.nietykalny = 1.5;
    rozprysnij(z.x, 1.4, z.z, "krew", 40); zagrajDzwiek("mrok");
    const byl = wyprawa.doWyboru;
    wyprawa.doWyboru = losujDary(losKomnaty(43)); wyprawa.zOltarza = byl || null;
    zapamietajZdarzenie();
    pokazDary();
  }, !mozna]]);
}
function zdarzenieObok() {
  const z = miejsce.zdarzenie;
  if (!z || z.koniec || z.klatwa || z.rodzaj === "goblin" || odleglosc(z, bohater) > 3.2 || z.rodzaj !== "kupiec" && wrogowie.some((w) => !w.martwy && w.stan === "goni")) return null;
  return { opis: ZDARZENIA[z.rodzaj].opis, zrob: () => ({ przekleta: () => zrobNaPietrze("klatwa"), kupiec: rozmowaWedrowca, oltarz: rozmowaOltarza })[z.rodzaj](z) };
}
