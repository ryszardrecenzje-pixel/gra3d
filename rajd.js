// Rajd dla 2–4 osób: dziewięć pięter i trzech bossów z jednej krainy. Każdy boss wymaga innej współpracy.
// wyprawa.rajd: { kraina, poziom }. Wszystko rozstrzyga gospodarz, a goście dostają stan w stanPietra (pole rj), tak jak przy zagadkach.
// Kto zostanie sam (znajomi wyszli albo leżą), też może skończyć: płyta trzyma wtedy jeszcze przez chwilę po zejściu.

const RAJD = { komnaty: 9, ponad: 5, najwyzej: 30, sila: 0.8, plyta: 2.4, przegrzanie: 13, samemu: 9, zwloka: 0.7, pieczec: 2.5, leczenie: 0.04, coLeczy: 12, coCios: 17, kolo: 4.2, czasKola: 4.5, silaKola: 5, silaBledu: 3.2 };
const AKTY_RAJDU = [
  { nazwa: "Dźwignia", progi: [], opis: "Boss ma osłonę. Jedna osoba stoi na świecącej płycie, a reszta bije." },
  { nazwa: "Dwie pieczęcie", progi: [0.7, 0.35], opis: "Gdy boss podniesie osłonę, stańcie na obu płytach w tej samej chwili." },
  { nazwa: "Wspólny cios", progi: [0.5], opis: "Złoty krąg to cios dla wszystkich. Wejdźcie do niego razem, wtedy obrażenia się podzielą." },
];
// Pierwszy, środkowy i ostatni loch krainy.
const lochyRajdu = (kraina) => { const l = strefyKrainy(kraina); return [l[0], l[l.length >> 1], l.at(-1)]; };
const aktRajdu = () => Math.floor(wyprawa.komnata / 3);
const rajdOtwarty = (kraina) => przeszedl(strefyKrainy(kraina).at(-1));
function poziomRajdu(kraina) { const p = poziomLochu(strefyKrainy(kraina).at(-1)) + RAJD.ponad; return ogranicz(postac.poziom, p, p + RAJD.najwyzej); }
function zacznijRajd(kraina) {
  if (!wspolna?.gospodarz || !wspolna.osoby.size || !rajdOtwarty(kraina) || !mogeDolaczyc()) return;
  zamknijOkno();
  zacznijWyprawe({ loch: lochyRajdu(kraina)[0], rozmiar: 1, rajd: { kraina, poziom: poziomRajdu(kraina) } });
  oglos(`🐉 Rajd: ${KRAINY[kraina]}`, "Trzech bossów. Pokonacie ich tylko razem.");
}
function trescRajdu() {
  const m = mieszkancy(wyprawa.loch), slaby = m[0], sredni = m[1], silny = m[2] || m[1];
  return [{ ids: [silny, sredni, sredni, slaby, slaby] }, { elita: silny, skrzynia: true, ids: [sredni, sredni, slaby] }, { boss: bossLochu(wyprawa.loch) }][wyprawa.komnata % 3];
}
function panelRajdu() {
  const wolno = wspolna.osoby.size && mogeDolaczyc();
  return [el("h3", "🐉 Rajd dla 2–4 osób"), el("p", "Dziewięć pięter i trzech bossów, których trzeba pokonać współpracą. Pierwszy ukończony rajd w tygodniu daje dodatkowy legendarny przedmiot.", "ciche"),
    el("div", "", "wybor", Object.keys(KRAINY).filter(krainaOtwarta).map((k) => { const b2 = guzik(`${KRAINY[k]} · poziom ${poziomRajdu(k)}${rajdWTygodniu(k) ? " ✔" : ""}`, () => zacznijRajd(k), !wolno || !rajdOtwarty(k)); if (!rajdOtwarty(k)) b2.title = `Najpierw przejdź loch: ${LOCHY[strefyKrainy(k).at(-1)].nazwa}`; return b2; })),
    el("p", !wspolna.osoby.size ? "Rajd zacznie się, gdy dołączy choć jedna osoba." : wolno ? "Rajd krainy otwiera jej ostatni loch." : "Rajd zaczniesz poza lochem i poza walką.", "ciche")];
}

// ---------- Walka z bossem ----------

const MATERIAL_OSLONY = new THREE.MeshBasicMaterial({ color: "#ffd24a", transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false });
const bossRajdu = () => wrogowie.find((w) => w.rodzaj === "boss" && !w.martwy);
const oslonietyRajdem = (w) => Boolean(miejsce.rajd?.oslona && w.rodzaj === "boss");
// miejsce.rajd: { akt, oslona, plyty: [{ x, z, czynna, w }], ... }. Istnieje tylko u bossa rajdu.
function urzadzRajd() {
  if (!wyprawa.rajd || wyprawa.komnata % 3 !== 2) return;
  const r = miejsce.rajd = { akt: aktRajdu(), oslona: aktRajdu() === 0, ktora: 0, grzeje: 0, trzyma: 0, razem: 0, leczy: 0, prog: 0, cios: RAJD.coCios * 0.6, kola: [] };
  r.plyty = [-1, 1].map((s) => {
    const x = s * 15, z = 4, grupa = new THREE.Group(), b2 = new Bryla(), sw = new Bryla();
    b2.dodaj(walec(RAJD.plyta, RAJD.plyta + 0.2, 0.16, 24), "#6a6478", [0, 0.08, 0]);
    sw.dodaj(kolko(RAJD.plyta - 0.25, 0.1, Math.PI * 2, 28), "#ffd24a", [0, 0.2, 0], [Math.PI / 2, 0, 0]);
    grupa.add(new THREE.Mesh(b2.siatka(), MATERIAL));
    const swieci = new THREE.Group(), slupek = new THREE.Mesh(new THREE.CylinderGeometry(RAJD.plyta * 0.8, RAJD.plyta * 0.8, 7, 20, 1, true).translate(0, 3.5, 0), MATERIAL_OSLONY);
    swieci.add(new THREE.Mesh(sw.siatka(), MATERIAL_SWIATLA), slupek); grupa.add(swieci);
    grupa.position.set(x, 0, z); miejsce.grupa.add(grupa);
    return { x, z, grupa, swieci, czynna: r.akt === 0 && s < 0, w: false };
  });
  r.kula = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), MATERIAL_OSLONY); r.kula.visible = false; miejsce.grupa.add(r.kula);
  pokazRajd();
  setTimeout(() => { if (miejsce.rajd === r) oglos(`${r.akt + 1}. ${AKTY_RAJDU[r.akt].nazwa}`, AKTY_RAJDU[r.akt].opis); }, 3200);
  dziennik(`🐉 ${AKTY_RAJDU[r.akt].opis}`, "#ffe08a");
}
function pokazRajd() { for (const p of miejsce.rajd.plyty) { p.swieci.visible = p.czynna; p.grupa.position.y = p.w ? -0.1 : 0; } }
const stanRajdu = () => { const r = miejsce.rajd; return r ? { o: r.oslona ? 1 : 0, a: r.plyty.map((p) => (p.czynna ? 1 : 0)), w: r.plyty.map((p) => (p.w ? 1 : 0)) } : 0; };
function wczytajStanRajdu(s) {
  const r = miejsce.rajd;
  if (!r || !s || !Array.isArray(s.a) || !Array.isArray(s.w)) return;
  const bylo = r.oslona; r.oslona = Boolean(s.o);
  r.plyty.forEach((p, i) => { p.czynna = Boolean(s.a[i]); p.w = Boolean(s.w[i]); });
  if (bylo !== r.oslona) zmianaOslony(r);
  pokazRajd();
}
function zmianaOslony(r) {
  const w = bossRajdu();
  if (!w) return;
  zagrajDzwiek(r.oslona ? "sztuczka" : "krytyk"); napisNad(w, r.oslona ? "Osłona!" : "Osłona pękła!", "#ffe08a", 22);
  if (!r.oslona) rozprysnij(w.x, 1.4, w.z, "swiatlo", 24);
}
const zywiRajdu = () => [bohater, ...wLochuZeMna().filter(zywaOsoba)].filter((o) => !o.martwy);
function ruszRajd(dt) {
  const r = miejsce.rajd, w = r && bossRajdu();
  if (!r) return;
  r.kula.visible = Boolean(w && r.oslona && !(w.ukryty > 0));
  if (w) { r.kula.position.set(w.x, w.y + w.skala * 0.9, w.z); r.kula.scale.setScalar(w.skala * 1.35 + Math.sin(czasGry * 4) * 0.05); }
  ruszKola(r, dt);
  if (!w) { if (r.oslona || r.plyty.some((p) => p.czynna)) { r.oslona = false; for (const p of r.plyty) p.czynna = p.w = false; pokazRajd(); } return; }
  if (goscLochu() || w.stan !== "goni") return;
  const zywi = zywiRajdu(), sam = zywi.length < 2, bylo = JSON.stringify(stanRajdu()), oslona = r.oslona;
  for (const p of r.plyty) {
    const stoi = p.czynna && zywi.some((o) => odleglosc(o, p) < RAJD.plyta);
    p.trzyma = stoi ? (sam ? RAJD.samemu : RAJD.zwloka) : Math.max(0, (p.trzyma || 0) - dt);
    p.w = p.czynna && p.trzyma > 0;
  }
  if (r.akt === 0) dzwigniaRajdu(r, dt); else pieczecieRajdu(r, w, dt);
  if (r.akt === 2 && (r.cios -= dt) <= 0) { r.cios = RAJD.coCios; const c1 = losowy(zywi); zglos("kolo", zaokr(c1.x), zaokr(c1.z)); koloRajdu(c1.x, c1.z); }
  if (oslona !== r.oslona) zmianaOslony(r);
  if (bylo !== JSON.stringify(stanRajdu())) pokazRajd();
}
// Pierwszy boss: osłona znika, dopóki ktoś stoi na płycie. Płyta się przegrzewa i trzeba przejść na drugą.
function dzwigniaRajdu(r, dt) {
  const p = r.plyty[r.ktora];
  r.oslona = !p.w;
  if (!p.w || (r.grzeje += dt) < RAJD.przegrzanie) return;
  r.grzeje = 0; r.ktora = 1 - r.ktora; r.oslona = true;
  r.plyty.forEach((q, i) => { q.czynna = i === r.ktora; q.w = false; q.trzyma = 0; });
  zglos("napis", 1); napisRajdu(1);
}
// Drugi i trzeci boss: przy progach życia osłona zostaje, aż obie płyty będą zajęte naraz.
function pieczecieRajdu(r, w, dt) {
  const progi = AKTY_RAJDU[r.akt].progi;
  if (!r.oslona) {
    if (r.prog >= progi.length || w.zycie > w.maks * progi[r.prog]) return;
    r.prog++; r.oslona = true; r.razem = r.leczy = 0;
    for (const p of r.plyty) { p.czynna = true; p.w = false; p.trzyma = 0; }
    zglos("napis", 2); napisRajdu(2);
    return;
  }
  if ((r.leczy += dt) > RAJD.coLeczy) { r.leczy = 0; w.zycie = Math.min(w.maks, w.zycie + w.maks * RAJD.leczenie); napisNad(w, "Leczy się!", "#8affa8", 20); }
  r.razem = r.plyty.every((p) => p.w) ? r.razem + dt : 0;
  if (r.razem < RAJD.pieczec) return;
  r.oslona = false; for (const p of r.plyty) { p.czynna = p.w = false; p.trzyma = 0; }
}
const NAPISY_RAJDU = { 1: ["Płyta się przegrzała!", "Świeci teraz druga. Niech ktoś na niej stanie."], 2: ["Boss podnosi osłonę!", "Stańcie na obu płytach naraz."] };
function napisRajdu(nr) { if (NAPISY_RAJDU[nr] && miejsce.rajd) { oglos(...NAPISY_RAJDU[nr]); zagrajDzwiek("sztuczka"); } }

// Złoty krąg: każdy liczy u siebie, ile osób w nim stoi, i zadaje obrażenia tylko sobie.
function koloRajdu(x, z) {
  const r = miejsce.rajd;
  if (!r || r.kola.length > 3) return;
  const g = new THREE.CircleGeometry(RAJD.kolo, 36).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, MATERIAL_OSLONY), srodek = new THREE.Mesh(g, MATERIAL_OSLONY);
  m.position.set(x, 0.14, z); srodek.position.set(x, 0.16, z); miejsce.grupa.add(m, srodek);
  r.kola.push({ x, z, t: RAJD.czasKola, m, srodek });
  oglos("Wspólny cios!", "Wszyscy do złotego kręgu!"); zagrajDzwiek("sztuczka");
}
function ruszKola(r, dt) {
  for (const k of [...r.kola]) {
    k.t -= dt; k.srodek.scale.set(...[1, 1, 1].map((x, i) => (i === 1 ? 1 : x * ogranicz(1 - k.t / RAJD.czasKola, 0.01, 1))));
    if (k.t > 0) continue;
    r.kola = r.kola.filter((x) => x !== k); miejsce.grupa.remove(k.m, k.srodek); k.m.geometry.dispose();
    slup(k.x, k.z, "swiatlo", 2); wstrzasnij(0.4);
    const w = bossRajdu();
    if (!w || bohater.martwy) continue;
    const zywi = zywiRajdu(), w1 = zywi.filter((o) => odleglosc(o, k) < RAJD.kolo).length, ja = odleglosc(bohater, k) < RAJD.kolo;
    if (w1 < Math.min(2, zywi.length)) zranBohatera(w.sila * RAJD.silaBledu, null, "Niepodzielony cios"); else if (ja) zranBohatera(w.sila * RAJD.silaKola / Math.max(2, w1), null, "Wspólny cios");
  }
}
// Dokąd ma iść automat: do kręgu albo na płytę, której pilnuje ta osoba (po kolei według numerów graczy).
function celRajdu() {
  const r = miejsce.rajd;
  if (!r || !bossRajdu()) return null;
  if (r.kola[0]) return r.kola[0];
  const czynne = r.plyty.filter((p) => p.czynna), numery = [bohater.martwy ? null : wspolna?.nr ?? 0, ...wLochuZeMna().filter(zywaOsoba).map((o) => o.nr)].filter((x) => x !== null).sort(), ja = numery.indexOf(wspolna?.nr ?? 0);
  if (!czynne.length || ja < 0) return null;
  if (numery.length < 2) return czynne.find((p) => !p.w) || null;
  return czynne[ja] || null;
}

// ---------- Nagrody ----------

const rajdWTygodniu = (k) => postac.rajdy[k] === tydzienDaty();
function pokonanyBossRajdu(ostatnia) {
  const w = bohater, p = poziomNagrody(poziomWyprawy());
  polozLup(w, { sprzet: losowyLup(p, null, ostatnia ? "legendarny" : "epicki") }); polozLup(w, { material: "esencja", ile: 4 + aktRajdu() * 2 });
  if (!ostatnia) { ulecz(maksZycie() * 0.6); bohater.energia = maksEnergia(); postac.mikstury++; wyprawa.punkt = wyprawa.komnata + 1; return oglos(`Boss ${aktRajdu() + 1} z 3 pokonany!`, "Odzyskujecie siły. Po porażce wrócicie tutaj."); }
  const k = wyprawa.rajd.kraina, pierwszy = !rajdWTygodniu(k);
  podsumujLoch();
  dajDoswiadczenie(progPoziomu(Math.min(postac.poziom, poziomWyprawy() + 4)) * 1.2); postac.zloto += Math.round(p * 60);
  postac.licznik.rajdy = (postac.licznik.rajdy || 0) + 1; postac.rajdy[k] = tydzienDaty();
  if (pierwszy) polozLup(w, { sprzet: losowyLup(p, null, "legendarny") });
  dajStroj("rajdowa"); sezonowo("loch");
  oglos("🐉 Rajd ukończony!", pierwszy ? "Pierwszy w tym tygodniu: legendarny przedmiot dodatkowo." : "Świetna robota, drużyno."); zagrajDzwiek("zwyciestwo");
  sprawdzOsiagniecia(); zapiszGre();
}
