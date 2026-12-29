// Co czeka w komnatach: pułapki, obrona kryształu, fale, runy, skarbiec i kapliczka oraz rozwidlenia dróg.

const RODZAJE_KOMNAT = {
  walka: { ikona: "⚔️", nazwa: "Wrogowie" },
  pulapki: { ikona: "⚙️", nazwa: "Pułapki", opis: "Podłoga strzela kolcami. Patrz pod nogi.", nagroda: 1.3 },
  obrona: { ikona: "🔷", nazwa: "Obrona kryształu", opis: "Nie pozwól im rozbić kryształu, a odda ci to, co przechował.", nagroda: 1.2 },
  fale: { ikona: "🌊", nazwa: "Zasadzka", opis: "Będzie ich więcej, niż widać.", nagroda: 1.3 },
  runy: { ikona: "🔮", nazwa: "Milczące runy", opis: "Runy świecą po kolei. Stań na nich w tej samej kolejności." },
  skarbiec: { ikona: "💰", nazwa: "Skarbiec", opis: "Skarb i ktoś, kto go pilnuje." },
  kapliczka: { ikona: "🕯️", nazwa: "Ciche miejsce", opis: "Tutaj nikt nie czeka. Odpocznij." },
};
const losKomnaty = (sol = 0) => losowanie(wyprawa.ziarno * 7 + wyprawa.komnata * 131 + sol);
// Rodzaj komnaty: wybrany portalem albo wylosowany z ziarna wyprawy.
function rodzajKomnaty(t) {
  if (wyprawa.wieza) return PIETRA_WIEZY[wyprawa.wieza.nr - 1][5] || "walka";
  if (t.boss || t.elita || wyprawa.tajny || wyprawa.potyczka) return "walka";
  if (wyprawa.wspolny) return !wyprawa.komnata || t.skrzynia ? "walka" : ["walka", "pulapki", "fale"][Math.floor(losKomnaty(5)() * 3)]; // reszta rodzajów działa tylko dla jednej osoby
  if (!wyprawa.wybrana || wyprawa.wybrana === "walka") { const inne = osobliwoscPietra(); if (inne) return inne; if (przygodaPietra()) return "walka"; }
  if (wyprawa.wybrana) return wyprawa.wybrana;
  const l = losKomnaty(5)();
  if (!wyprawa.komnata || t.skrzynia || l < 0.4) return "walka";
  return ["pulapki", "obrona", "fale", "runy"][Math.floor((l - 0.4) / 0.6 * 4)];
}
function wybierzUklad(t) {
  if (wyprawa.wieza) return PIETRA_WIEZY[wyprawa.wieza.nr - 1][1];
  if (wyprawa.potyczka) return "arena";
  if (t.boss) return dodatkowi() ? { ...UKLADY.arena, odc: [[0, 0, 0, 0, 22 + dodatkowi() * LOCH_WSPOLNY.arena]] } : "arena";
  if (wyprawa.krater) return wyprawa.komnata ? "arena" : "korytarz";
  const los = losKomnaty(1);
  los();
  return UKLADY_WALKI[Math.floor(los() * UKLADY_WALKI.length)];
}

function urzadzKomnate(rodzaj, u, poziom, sila) {
  const k = miejsce.komnata = { rodzaj, t: 0 }, [mx, mz] = u.grupy.at(-1), m = mieszkancy(wyprawa.loch), los = losKomnaty(9);
  if (rodzaj === "pulapki") k.wlasciciel = { nazwa: "Pułapka", sila: liczbyWroga(m[1], poziom, "sredni", sila).atak * mnoznikWrogow("atak"), wsciekly: 1, martwy: 1, x: 0, z: 0 };
  if (rodzaj === "obrona") {
    const maks = wrogowie.reduce((s, w) => s + w.sila, 0) * 9, model = new THREE.Group(), b2 = new Bryla(), s = new Bryla(), [x, z] = u.duze ? [0, 14] : u.grupy[0];
    b2.dodaj(walec(1, 1.3, 0.5, 10), "#6d6880", [0, 0.25, 0]); s.dodaj(new THREE.OctahedronGeometry(0.8), "#7fd8ff", [0, 1.9, 0], [], [0.8, 1.5, 0.8]);
    model.add(new THREE.Mesh(b2.siatka(), MATERIAL), new THREE.Mesh(s.siatka(), MATERIAL_SWIATLA));
    model.position.set(x, 0, z); miejsce.grupa.add(model);
    k.krysztal = { obiekt: true, nazwa: "Kryształ", x, z, y: 0, r: 0.9, skala: 1.2, zycie: maks, maks, model };
    k.fale = 2;
    for (const w of wrogowie) { [w.x, w.z] = [mx + (los() - 0.5) * 6, mz + (los() - 0.5) * 6]; wypchnij(w, 0.7); }
  }
  if (rodzaj === "fale") k.fale = 2;
  if (rodzaj === "runy") {
    const p = [], srodki = u.duze ? [[14, 0], [-14, 0], [0, 14], [0, -13]] : null;
    for (let i = 0; i < 400 && p.length < 4; i++) { const a = los() * 6.3, d = Math.sqrt(los()) * 9, x = srodki ? srodki[p.length][0] : mx + Math.cos(a) * d, z = srodki ? srodki[p.length][1] : mz + Math.sin(a) * d; if (srodki || wnetrze(x, z)[0] > 1.6 && wolneMiejsce(x, z, 1.2) && p.every((q) => Math.hypot(q.x - x, q.z - z) > 4)) p.push({ x, z }); }
    k.runy = p.map((q, i) => { const s = new THREE.Mesh(new THREE.CircleGeometry(1, 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ["#ff7a6a", "#7dc8ff", "#8affa8", "#ffe08a"][i], transparent: true, opacity: 0.35, toneMapped: false })); s.position.set(q.x, 0.12, q.z); miejsce.grupa.add(s); miejsce.doZwolnienia.push(s.geometry, s.material); return { ...q, s }; });
    k.kolejnosc = k.runy.map((_, i) => i).sort((x, y) => (x * 7 + wyprawa.ziarno) % 5 - (y * 7 + wyprawa.ziarno) % 5); k.krok = 0;
  }
  if (rodzaj === "skarbiec") for (let i = 0; i < 5; i++) polozLup({ x: u.skrzynia[0], z: u.skrzynia[1] }, { zloto: Math.round((3 + poziom * 1.3) * 3) });
  if (rodzaj === "kapliczka") { ulecz(maksZycie() * 0.5); bohater.energia = maksEnergia(); postac.mikstury++; pochodniaSpokoju(mx, mz); }
}
function pochodniaSpokoju(x, z) {
  const s = new Bryla(), b2 = new Bryla();
  for (let i = 0; i < 9; i++) { const a = i * 0.7, w = 0.3 + (i % 3) * 0.2; b2.dodaj(walec(0.1, 0.12, w, 8), "#f0e6d0", [Math.cos(a) * 1.1, w / 2, Math.sin(a) * 1.1]); s.dodaj(kula(0.09), "#ffd27a", [Math.cos(a) * 1.1, w + 0.1, Math.sin(a) * 1.1], [], [0.8, 1.6, 0.8]); }
  dodajBryle(b2, s, x, z);
}
function zranObiekt(o, ile) {
  if (o === sojusznik) return zranSojusznika(ile);
  if (o.zycie <= 0 || o.obcySzlak) return; // życie cudzego wozu liczy gra jego opiekuna
  o.zycie -= ile; rozprysnij(o.x, 1.6, o.z, "lod", 8);
  if (o.zycie <= 0) { o.model.visible = false; rozprysnij(o.x, 1.6, o.z, "lod", 60, 9); zagrajDzwiek("lod"); if (o !== podopieczny) dziennik("Kryształ pękł. Nagroda przepadła.", "#ff9a8a"); }
}
function dolozFale() {
  const { loch } = wyprawa, m = mieszkancy(loch), u = miejsce.plan, [x, z] = u.grupy.at(-1), lista = [m[1], m[0], m[0], ...(wyprawa.rozmiar ? [m[1]] : [])];
  zglos("fala");
  zagrajDzwiek("sztuczka"); oglos("Nadchodzą kolejni!", miejsce.komnata.krysztal ? "Broń kryształu." : "To była zasadzka.");
  lista.forEach((id, i) => { const w = dodajWroga(id, x + Math.cos(i * 1.7) * 3, z + Math.sin(i * 1.7) * 3, poziomWyprawy(), { sila: miejsce.silaKomnaty }); wypchnij(w, 0.7); rozprysnij(w.x, 0.7, w.z, "mrok", 16); rozzlosc(w, bohater); });
  celujWKrysztal();
}
function celujWKrysztal() { const o = miejsce.komnata.krysztal; if (o?.zycie > 0) wrogowie.forEach((w, i) => { if (!w.martwy && !w.tlo && i % 3 !== 2) { w.stan = "goni"; w.cel = o; } }); }
// Dodatkowa skrzynia za zagadkę albo obronę.
function wreczSkrzynie(powod) {
  oglos("Udało się!", powod);
  const p = miejsce.plan.nagroda || miejsce.plan.skrzynia;
  postawSkrzynie(...p);
  slup(p[0], p[1], "swiatlo", 1.4);
}

function ruszKomnate(dt) {
  const k = miejsce.komnata;
  if (!k) return;
  k.t += dt;
  const walka = wyprawa.stan === "walka", o = k.krysztal, [gx, gz] = miejsce.plan.grupy.at(-1);
  // W labiryncie komnata zaczyna działać dopiero wtedy, gdy bohater dojdzie do sali z przejściem.
  const naMiejscu = !miejsce.mgla || Math.hypot(bohater.x - gx, bohater.z - gz) < 11 && widac(bohater, { x: gx, z: gz });
  const naSali = prowadze() ? [bohater.martwy ? null : bohater, ...wLochuZeMna().filter(zywaOsoba)].filter((x) => x && (!miejsce.mgla || Math.hypot(x.x - gx, x.z - gz) < 11)) : naMiejscu ? [bohater] : [];
  if (miejsce.mgla && naMiejscu && !k.ogloszona) { k.ogloszona = true; const r = RODZAJE_KOMNAT[k.rodzaj]; if (walka && r.opis) oglos(`${r.ikona} ${r.nazwa}`, r.opis); }
  if (o) { o.model.children[1].rotation.y += dt; if (walka && naMiejscu && !k.start && k.t > 1) { k.start = true; celujWKrysztal(); } }
  if (k.wlasciciel && walka && naSali.length && !goscLochu() && k.t > 1.9) {
    // Pułapki: kolce tam, gdzie bohater idzie, i smugi strzał w poprzek.
    k.t = 0; k.ktora = (k.ktora || 0) + 1;
    const w = k.wlasciciel, b2 = losowy(naSali);
    if (k.ktora % 4 === 0) { const kat = Math.random() * 6.3; ostrzez(w, { ksztalt: "linia", x: b2.x - Math.sin(kat) * 9, z: b2.z - Math.cos(kat) * 9, kat, dl: 18, szer: 1.6, czas: 1.2, sila: 1.4, styl: "uderzenie" }); }
    else for (let i = 0; i < 3; i++) { const a = Math.random() * 6.3, d = i ? 3 + Math.random() * 5 : 0; ostrzez(w, { ksztalt: "kolo", x: b2.x + Math.cos(a) * d, z: b2.z + Math.sin(a) * d, r: 1.7, czas: 1.15, sila: 1.4, styl: "uderzenie" }); }
  }
  if (k.runy && !k.koniec) {
    // Pokaz kolejności powtarza się, aż gracz zacznie.
    const cykl = (czasGry * 1.4) % (k.runy.length + 2);
    k.runy.forEach((r, i) => { const nr = k.kolejnosc.indexOf(i); r.s.material.opacity = nr < k.krok ? 0.95 : Math.floor(cykl) === nr ? 0.9 : 0.25; });
    const na = k.runy.findIndex((r) => Math.hypot(r.x - bohater.x, r.z - bohater.z) < 1);
    if (na < 0) k.stoi = -1;
    else if (na !== k.pod) k.stoiOd = 0;
    k.pod = na; k.stoiOd += dt;
    if (na >= 0 && na !== k.stoi && k.stoiOd > 0.35) {
      k.stoi = na;
      const nr = k.kolejnosc.indexOf(na);
      if (nr === k.krok) { k.krok++; zagrajDzwiek("moneta"); pierscien(k.runy[na].x, k.runy[na].z, 2, "swiatlo"); if (k.krok === k.runy.length) { k.koniec = true; wreczSkrzynie("Runy gasną, a ściana oddaje skrytkę."); } }
      else if (nr > k.krok) { k.krok = 0; zagrajDzwiek("bol"); napisNad(bohater, "Nie ta kolejność", "#ff9a8a", 16); }
    }
  }
}
// Zwraca true, gdy komnata naprawdę się skończyła.
function komnataSkonczona() {
  if (!osobliwoscSkonczona()) return false;
  const k = miejsce.komnata;
  if (!k?.fale) return true;
  k.fale--; if (!k.fale) return true;
  dolozFale();
  return false;
}
function nagrodaKomnaty() {
  const k = miejsce.komnata;
  if (!k) return;
  if (k.krysztal?.zycie > 0) wreczSkrzynie("Kryształ ocalał i dzieli się tym, co przechował.");
  const n = RODZAJE_KOMNAT[k.rodzaj].nagroda;
  if (n) polozLup(miejsce.plan.wy.reduce((_, v, i, w) => ({ x: w[0], z: w[1] + 3 })), { zloto: Math.round((3 + poziomWyprawy() * 1.3) * 5 * n) });
}
// Rozwidlenie: dwa portale i dwie różne komnaty do wyboru. Nie przed strażnikiem ani bossem.
function rozwidlenie() {
  const { komnata, tytan, otchlan, wyzwanie, tajny } = wyprawa, nast = komnata + 1;
  if (wyprawa.wspolny || tytan || otchlan || wyzwanie || tajny || nast >= ileKomnat() - 1 || nast % 5 === 4 || nast % 5 === 2 || niespodziankaPietra(nast) || losKomnaty(3)() < 0.35) return null;
  const los = losKomnaty(4), losowa = los() < 0.45 ? zListy(["skarbiec", "kapliczka"], los) : "walka", rzadka = przygodaPietra(nast) || osobliwoscPietra(nast) ? "walka" : losowa;
  return [zListy(["pulapki", "obrona", "fale", "runy"], los), rzadka];
}
const zListy = (lista, los) => lista[Math.floor(los() * lista.length)];
