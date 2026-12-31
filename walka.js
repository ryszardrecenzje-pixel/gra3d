// Walka w czasie rzeczywistym: bohater, wrogowie, pociski, ostrzeżenia przed ciosami i łupy.

PRZECIWNICY.kamienGlosu = { nazwa: "Odłamek Głosu", zycie: 1, atak: [0, 0], doswiadczenie: 0, slabosc: ["obuch"], ciezki: true, lupy: { krysztal: [3, 6], ruda: [2, 5], esencja: [1, 2] } };
WYGLADY.kamienGlosu = ["kamien", {}];
BUDOWY.kamien = () => [["korpus", "", [0, 0, 0], (b2, s) => { b2.dodaj(new THREE.DodecahedronGeometry(1), "#4a4460", [0, 0.6, 0], [0.4, 0.3, 0], [1.1, 1.3, 1]).dodaj(stozek(0.7, 2.2, 5), "#5a5478", [0.1, 2, 0], [0.1, 0, -0.12]); for (const [x, y, z] of [[0.75, 1, 0.6], [-0.6, 1.5, 0.6], [0.2, 0.6, 1], [-0.2, 2.3, 0.4]]) s.dodaj(new THREE.OctahedronGeometry(0.26), "#c08aff", [x, y, z]); }]];

const RUCH = { predkosc: 7.2, przewrot: 0.42, predkoscPrzewrotu: 14, odnowieniePrzewrotu: 1.5, energiaPrzewrotu: 8, krokiAtaku: 0.35 };
let bohater = null, wrogowie = [], gniazda = [], pociski = [], ostrzezenia = [], lupy = [], opoznione = [], sluga = null, cel = null, celReczny = null, wyprawa = null, czasGry = 0;
// wyprawa: { loch, rozmiar, komnata, stan: "walka" | "portal", elity } podczas pobytu w lochu.

const odleglosc = (a, b2) => Math.hypot(a.x - b2.x, a.z - b2.z);
const katDo = (a, b2) => Math.atan2(b2.x - a.x, b2.z - a.z);
const roznicaKatow = (a, b2) => Math.atan2(Math.sin(a - b2), Math.cos(a - b2));
const poCzasie = (s, zrob) => opoznione.push({ t: s, zrob });
const promienWroga = (w) => w.r;

// ---------- Bohater ----------

function postawBohatera(x, z, kat = 0) {
  const stary = bohater;
  if (stary) scena.remove(stary.model.grupa);
  bohater = { x, z, y: miejsce.wysokosc(x, z), kat, r: 0.45, zycie: stary && stary.zycie > 0 ? Math.min(stary.zycie, maksZycie()) : maksZycie(), energia: stary ? Math.min(stary.energia, maksEnergia()) : maksEnergia(), tarcza: 0,
    atak: -1, atakCzas: 0.5, rodzaj: "ciecie", ktory: 0, przewrot: -1, przewrotOd: 0, nietykalny: 1, idzie: 0, spowolniony: 0, odnowienia: stary?.odnowienia || {}, miksturaOd: 0, energiaOd: 0, drugaSzansaOd: stary?.drugaSzansaOd || 0, wWalce: 0, martwy: 0, ruchX: 0, ruchZ: 0, blysk: 0, model: null };
  odswiezModel();
  ustawDruzyne();
  rozgrzejWidowiska(x, bohater.y + 0.5, z);
}
function odswiezModel() {
  if (bohater.model) scena.remove(bohater.model.grupa);
  bohater.model = modelBohatera(postac);
  scena.add(bohater.model.grupa);
}
const wBezpiecznym = () => wWnetrzu() || miejsce.rodzaj === "kraina" && (Math.hypot(bohater.x, bohater.z) < SWIAT.miasto || wWiosce(bohater.x, bohater.z) || mamDom() && wDomu(bohater.x, bohater.z) && !podopieczny);

function przewrot(dx, dz) {
  const b2 = bohater;
  if (zasadaWiezy("bezUniku") || zakladJest("buty")) return napisNad(b2, "Za ciężkie buty", "#c8c4d8", 14), false;
  if (b2.martwy || b2.przewrot >= 0 || b2.przewrotOd > 0 || b2.energia < RUCH.energiaPrzewrotu) return false;
  if (dx || dz) b2.kat = Math.atan2(dx, dz);
  b2.przewrot = 0; b2.atak = -1; b2.energia -= RUCH.energiaPrzewrotu;
  b2.przewrotOd = RUCH.odnowieniePrzewrotu; b2.nietykalny = Math.max(b2.nietykalny, RUCH.przewrot + 0.05);
  b2.odskok = { x: b2.x, z: b2.z, t: czasGry };
  daryPrzewrotu(); mocPrzewrotu();
  zagrajDzwiek("unik");
  return true;
}

// Najbliższy żywy wróg w zasięgu. Obecny cel ma drobną przewagę, żeby celowanie nie skakało między wrogami stojącymi równie blisko.
function najblizszy(zasieg, od = bohater, pomin = []) {
  let najlepszy = null, wynik = Infinity;
  for (const w of wrogowie) {
    if (w.martwy || w.ukryty > 0 || w.spi && (automat || autoAtak) || pomin.includes(w)) continue;
    const d = odleglosc(od, w) - w.r;
    if (d > zasieg || miejsce.odcinki && !widac(od, w) && !miejsce.plan.most) continue;
    const o = d - (od === bohater && w === cel ? 0.3 : 0);
    if (o < wynik) { wynik = o; najlepszy = w; }
  }
  return najlepszy;
}
// Odłamek tylko stoi, więc ustępuje każdemu, kto już atakuje.
function najblizszyCel(zasieg) {
  const w = najblizszy(zasieg);
  return w?.rodzaj === "odlamek" && najblizszy(zasieg, bohater, wrogowie.filter((x) => x.rodzaj === "odlamek" || x.stan !== "goni")) || w;
}
// Ataki i umiejętności same wybierają najbliższego wroga. Trzymają się tylko celu wskazanego myszą, klawiszem albo padem (celReczny), na telefonie nigdy.
const wskazany = () => cel && cel === celReczny && !cel.martwy && !(cel.ukryty > 0);
function celAtaku(zasieg) {
  if (wskazany() && odleglosc(bohater, cel) - cel.r <= zasieg && (miejsce.plan?.most || widac(bohater, cel))) return cel;
  const w = najblizszyCel(zasieg);
  if (w && !wskazany()) cel = w;
  return w;
}

function atakuj() {
  const b2 = bohater, k = klasa();
  if (b2.martwy || b2.atak >= 0 || b2.przewrot >= 0) return false;
  const w = celAtaku(k.zasieg + 1.4), daleko = k.zasieg > 5;
  if (w) b2.kat = katDo(b2, w);
  b2.atak = 0; b2.atakCzas = k.tempo; b2.ktory++;
  b2.rodzaj = daleko ? (k.strzala ? "strzal" : "czar") : "ciecie";
  zacznijDoskok(w, k.zasieg);
  poCzasie(k.tempo * RUCH.krokiAtaku, () => {
    if (b2 !== bohater || b2.martwy || b2.przewrot >= 0) return;
    const ile = zasadaWiezy("stepione") ? 0 : silaAtaku() * k.tempo;
    mocZwyklego(ile);
    if (daleko) {
      wystrzel({ cel: w, ile, styl: k.strzala ? "strzala" : "atak", kolor: k.pocisk, strzala: k.strzala });
      zagrajDzwiek(k.strzala ? "strzal" : "unik");
    } else {
      zagrajDzwiek("unik");
      const kolor = { ogien: "#ffb35a", swiatlo: "#ffe89a", lod: "#a8e4ff", mrok: "#c090ff", trucizna: "#b8f07a" }[zywiolBroni()] || "#ffffff";
      smuga(b2.x, b2.y + 0.95, b2.z, b2.kat, k.zasieg, 2, kolor, b2.ktory % 2);
      let trafieni = 0;
      for (const x of wrogowPrzed(k.zasieg, 1.15)) zadaj(x, ile * (x === w || !trafieni++ ? 1 : 0.75), null);
    }
  });
  return true;
}
const wrogowPrzed = (zasieg, kat) => wrogowie.filter((w) => !w.martwy && odleglosc(bohater, w) - w.r <= zasieg && (Math.abs(roznicaKatow(katDo(bohater, w), bohater.kat)) <= kat || odleglosc(bohater, w) < w.r + 0.7));
const wrogowWokol = (x, z, r) => wrogowie.filter((w) => !w.martwy && Math.hypot(w.x - x, w.z - z) - w.r <= r);
const wrogowWLinii = (kat, dl, szer) => wrogowie.filter((w) => {
  if (w.martwy) return false;
  const dx = w.x - bohater.x, dz = w.z - bohater.z, wzdluz = dx * Math.sin(kat) + dz * Math.cos(kat), bok = Math.abs(dx * Math.cos(kat) - dz * Math.sin(kat));
  return wzdluz > -0.5 && wzdluz < dl + w.r && bok < szer + w.r;
});

function wystrzel({ cel: w, ile, styl, kolor, strzala, cios = null, r = 0.16, kat = bohater.kat, wybuch = 0, wid = null }) {
  const model = wid?.pocisk ? modelPociskuWidowiska(wid.pocisk) : modelPocisku(kolor, strzala, r), b2 = bohater;
  scena.add(model);
  pociski.push({ x: b2.x + Math.sin(kat) * 0.6, z: b2.z + Math.cos(kat) * 0.6, y: b2.y + 1.1, kat, v: strzala ? 30 : 21, zasieg: 17, cel: w, ile, styl, cios, wybuch, model, kolor, nasz: true, wid });
}

// ---------- Ciosy ----------

function blokadaCiosu(cios) {
  if (!cios) return "Puste miejsce";
  if (bohater.martwy) return "";
  if (zasadaWiezy("zwykle")) return "Tu działają tylko zwykłe ataki";
  if (bohater.uciszony > 0) return "Cisza odbiera ci głos";
  if (bohater.odnowienia[cios.id] > 0) return "Jeszcze się odnawia";
  if (bohater.energia < cios.energia && !zaKrew(cios)) return "Za mało energii";
  return null;
}
function uzyjCiosu(cios) {
  const b2 = bohater, powod = blokadaCiosu(cios);
  if (powod !== null) { if (powod) napisNad(b2, powod, "#c8c4d8", 14); return false; }
  if (b2.przewrot >= 0) return false;
  const forma = formaCiosu(cios), daleko = klasa().zasieg > 5, zasieg = forma === "skok" ? 9 : daleko ? 14 : 8;
  const w = forma === "siebie" ? null : celAtaku(zasieg);
  if (["pocisk", "skok", "lancuch"].includes(forma) && !w) { napisNad(b2, "Brak celu w zasięgu", "#c8c4d8", 14); return false; }
  cios = zaplacZaCios(cios);
  if (w) b2.kat = katDo(b2, w);
  const wid = widowiskoCiosu(cios), za = wid ? wid[1] : 0.12, uderzen = cios.mnoznik ? cios.uderzenia : 1;
  // Ruch umiejętności (b2.pokaz) jest osobno od odliczania ataku, więc długa animacja nie opóźnia zwykłych ciosów.
  if (wid) { const czas = Math.min(1.5, za + 0.3 + (uderzen - 1) * 0.17); b2.pokaz = { ruch: wid[0], u: 0, czas, uderzenie: Math.min(0.7, za / czas) }; }
  if (forma !== "siebie") { b2.atak = 0; b2.atakCzas = 0.5; b2.ktory++; b2.rodzaj = ["wokol"].includes(forma) && !daleko ? "wir" : daleko ? (klasa().strzala ? "strzal" : "czar") : "ciecie"; }
  zagrajDzwiek(DZWIEK_STYLU[cios.efekt] || "mocny");
  if (cios.ofiara) b2.zycie = Math.max(1, b2.zycie - maksZycie() * cios.ofiara);
  if (cios.nietykalnosc) b2.nietykalny = Math.max(b2.nietykalny, 1.3);
  if (cios.leczenie) ulecz(maksZycie() * cios.leczenie);
  if (cios.tarcza) { b2.oslonaOd = czasGry; b2.tarcza = Math.max(b2.tarcza, maksZycie() * cios.tarcza); if (!wid) pierscien(b2.x, b2.z, 2, "tarcza"); }
  if (cios.wzmocnienie) { wzmocnieniaPostaci.push({ premie: cios.wzmocnienie.premie, zostalo: cios.wzmocnienie.tury * 2 * TURA, ikona: cios.ikona }); if (!wid) unoszace(b2.x, b2.y, b2.z, cios.efekt, 26); }
  if (cios.przywolanie) przywolajSluge();
  wesprzyjDruzyne(cios);
  if (wid) for (let i = 0; i < uderzen; i++) {
    // Miejsce uderzenia wybieramy na początku, żeby to, co spada z nieba, trafiło dokładnie tam.
    const pokaz = () => { if (b2 !== bohater || b2.martwy) return; const m = miejsceCiosu(cios, forma, w, i, za); wid[2](m); if (cios.mnoznik) poCzasie(za, () => { if (b2 === bohater && !b2.martwy) uderzCiosem(cios, forma, w, daleko, i, wid, m); }); };
    if (i) poCzasie(i * 0.17, pokaz); else pokaz();
  } else if (cios.mnoznik) for (let i = 0; i < cios.uderzenia; i++) poCzasie(0.12 + i * 0.17, () => { if (b2 === bohater && !b2.martwy) uderzCiosem(cios, forma, w, daleko, i); });
  return true;
}
function miejsceCiosu(cios, forma, w, ktory, za) {
  const b2 = bohater, jest = w && !w.martwy;
  if (jest) b2.kat = katDo(b2, w);
  let d = { luk: 2, stozek: 3, linia: 5 }[forma] ?? 7, x = b2.x, z = b2.z;
  if (forma !== "wokol" && forma !== "siebie") {
    if (jest && (forma !== "luk" || odleglosc(b2, w) < 4)) { x = w.x; z = w.z; } else { x += Math.sin(b2.kat) * d; z += Math.cos(b2.kat) * d; }
    if (forma === "obszar" && ktory) { x += (Math.random() - 0.5) * 3; z += (Math.random() - 0.5) * 3; }
  }
  return miejsceWidowiska(b2, jest ? w : null, x, z, za, ktory);
}

function uderzCiosem(cios, forma, w, daleko, ktory, wid = null, m = null) {
  const b2 = bohater, ile = silaAtaku() * cios.mnoznik, styl = cios.efekt, y = b2.y + 1, bok = Math.max(0.35, cios.rozprysk || 0);
  const [jasny, ciemny] = KOLORY_EFEKTOW[styl] || KOLORY_EFEKTOW.uderzenie;
  const trafWszystkich = (lista) => lista.forEach((x) => zadaj(x, ile * (x === w || !w ? 1 : bok), cios));
  if (w && !w.martwy) b2.kat = katDo(b2, w);
  if (!ktory) mocUderzenia(cios, forma, w, ile, jasny);
  if (forma === "luk") {
    if (!wid) smuga(b2.x, y, b2.z, b2.kat, 3.8, 2.4, jasny, ktory % 2);
    rozprysnij(b2.x + Math.sin(b2.kat) * 2, y, b2.z + Math.cos(b2.kat) * 2, styl, wid ? 8 : 16);
    wstrzasnij(0.2);
    trafWszystkich(cios.rozprysk ? wrogowPrzed(3.8, 1.25) : w && odleglosc(b2, w) - w.r < 4 ? [w] : wrogowPrzed(3.8, 1.25).slice(0, 1));
  } else if (forma === "wokol") {
    const r = daleko ? 6 : 4.8;
    if (!wid) { pierscien(b2.x, b2.z, r, styl); smuga(b2.x, y, b2.z, b2.kat, r * 0.85, 6.2, jasny, ktory % 2); }
    for (let i = 0; i < (wid ? 0 : 18); i++) { const a = i * 0.349; czastka(b2.x + Math.sin(a) * 1.4, b2.y + 0.5, b2.z + Math.cos(a) * 1.4, Math.sin(a) * 9, 2, Math.cos(a) * 9, i % 2 ? jasny : ciemny, 0.45, 4); }
    wstrzasnij(0.3);
    trafWszystkich(wrogowWokol(b2.x, b2.z, r));
  } else if (forma === "stozek") {
    for (let i = 0; i < (wid ? 0 : 46); i++) { const a = b2.kat + (Math.random() - 0.5) * 1.5, s = 8 + Math.random() * 9; czastka(b2.x, y, b2.z, Math.sin(a) * s, Math.random() * 1.4, Math.cos(a) * s, i % 2 ? jasny : ciemny, 0.5, 1); }
    trafWszystkich(wrogowPrzed(7.5, 0.85));
  } else if (forma === "linia") {
    const dl = 15;
    if (!wid) promien(b2.x, b2.z, b2.x + Math.sin(b2.kat) * dl, b2.z + Math.cos(b2.kat) * dl, y, ciemny, 0.3); if (!wid) promien(b2.x, b2.z, b2.x + Math.sin(b2.kat) * dl, b2.z + Math.cos(b2.kat) * dl, y, "#ffffff", 0.1);
    trafWszystkich(wrogowWLinii(b2.kat, dl, 1.1));
  } else if (forma === "pocisk") {
    const o = wid?.[3];
    if (o?.zNieba) {
      // Cios spada prosto na cel, więc trafia od razu, z tymi samymi obrażeniami co pocisk.
      if (w && !w.martwy) { zadaj(w, ile, cios); if (cios.rozprysk) for (const x of wrogowWokol(w.x, w.z, 3)) if (x !== w) zadaj(x, ile * cios.rozprysk, cios); }
      wstrzasnij(0.25);
    } else wystrzel({ cel: w, ile, styl, kolor: jasny, cios, r: 0.3, wybuch: cios.rozprysk ? 3 : 0, wid: o });
  } else if (forma === "obszar") {
    if (wid) { wstrzasnij(0.35); return trafWszystkich(wrogowWokol(m.x, m.z, 4.2)); }
    const mx = w && !w.martwy ? w.x : b2.x + Math.sin(b2.kat) * 7, mz = w && !w.martwy ? w.z : b2.z + Math.cos(b2.kat) * 7, x = mx + (ktory ? (Math.random() - 0.5) * 3 : 0), z = mz + (ktory ? (Math.random() - 0.5) * 3 : 0), r = 4.2;
    if (styl === "blyskawica") for (let i = 0; i < 3; i++) blyskawica(x + (Math.random() - 0.5) * 2, 11, z + (Math.random() - 0.5) * 2, x + (Math.random() - 0.5) * 3, miejsce.wysokosc(x, z), z + (Math.random() - 0.5) * 3);
    else slup(x, z, styl, 1.6);
    pierscien(x, z, r, styl); rozprysnij(x, miejsce.wysokosc(x, z) + 0.5, z, styl, 28, 8);
    wstrzasnij(0.35);
    trafWszystkich(wrogowWokol(x, z, r));
  } else if (forma === "skok") {
    if (w && !w.martwy && !ktory) {
      const d = Math.max(0, odleglosc(b2, w) - w.r - 1.2), kx = Math.sin(b2.kat), kz = Math.cos(b2.kat);
      if (!wid) promien(b2.x, b2.z, b2.x + kx * d, b2.z + kz * d, y, jasny, 0.35, 0.3);
      b2.x += kx * d; b2.z += kz * d; b2.nietykalny = Math.max(b2.nietykalny, 0.3);
      wypchnij(b2, b2.r);
    }
    if (!wid) pierscien(b2.x, b2.z, 3.6, styl); rozprysnij(b2.x + Math.sin(b2.kat), y, b2.z + Math.cos(b2.kat), styl, wid ? 10 : 24, 7);
    wstrzasnij(0.35);
    trafWszystkich(wrogowWokol(b2.x + Math.sin(b2.kat) * 1.2, b2.z + Math.cos(b2.kat) * 1.2, 3.4));
  } else if (forma === "lancuch") {
    let od = b2, x = w, sila = 1;
    const trafieni = [];
    while (x && trafieni.length < 6) {
      const wysoko = od === b2 ? y : od.y + 1;
      if (styl === "blyskawica") blyskawica(od.x, wysoko, od.z, x.x, x.y + 1, x.z); else promien(od.x, od.z, x.x, x.z, x.y + 1, jasny, 0.14);
      trafieni.push(x);
      zadaj(x, ile * sila, cios);
      sila *= bok; od = x; x = najblizszy(6, od, trafieni);
    }
  }
}

function ulecz(ile) {
  const b2 = bohater, przed = b2.zycie;
  if (wyprawa?.potyczka) ile *= 0.5; // w potyczce leczenie działa o połowę słabiej
  b2.zycie = Math.min(maksZycie(), b2.zycie + ile);
  if (b2.zycie - przed > maksZycie() * 0.02) { napisNad(b2, "+" + liczba(b2.zycie - przed), "#7dff9a", 17); unoszace(b2.x, b2.y, b2.z, "leczenie", 12); }
}
function wypijMiksture() {
  const b2 = bohater;
  if (b2.martwy || b2.miksturaOd > 0 || !postac.mikstury || b2.zycie >= maksZycie()) return false;
  if (zakladJest("sucho")) { b2.miksturaOd = 3; napisNad(b2, "Zakład: bez mikstur", "#ffb08a", 15); return false; }
  if (zasadaTygodnia("susza")) { b2.miksturaOd = 3; napisNad(b2, "Susza! Mikstury nie działają", "#ffb08a", 15); return false; }
  postac.mikstury--; b2.miksturaOd = 4;
  ulecz(maksZycie() * 0.4);
  zagrajDzwiek("leczenie");
  return true;
}
function wypijEnergie() {
  if (wampir()) return wypijFlakon();
  const b2 = bohater;
  if (b2.martwy || b2.energiaOd > 0 || !postac.miksturyEnergii || b2.energia >= maksEnergia()) return false;
  postac.miksturyEnergii--; b2.energiaOd = 12; b2.energia = Math.min(maksEnergia(), b2.energia + maksEnergia() * 0.6);
  napisNad(b2, "Energia!", "#7dc8ff", 16);
  return true;
}

// ---------- Obrażenia ----------

// Liczba obrażeń nad głową. Osobno można ukryć rany wrogów i własne (Ustawienia).
const napisRany = (o, ...reszta) => (bezNapisu(o === bohater ? "bezRan" : "bezObrazen") ? null : napisNad(o, ...reszta));
// cios: umiejętność albo null przy zwykłym ataku. Obrażenia od szkieletu, kolców i trucizny idą przez zran.
function zadaj(w, ile, cios) {
  if (w.martwy || w.ukryty > 0) return;
  bohater.wWalce = 5;
  rozzlosc(w, bohater);
  if (w.cel?.osoba && !(w.sciagniety > czasGry) && Math.random() < (wyprawa ? 0.12 : 0.4)) w.cel = bohater;
  if (cios && zasadaWiezy("sploty") && !(w.odslonietyDo > czasGry) && !znaSplot()) pokazOdsloniecie(w);
  if (cios && graWspolnie() && ROLA_KLASY[postac.klasa] === "mistyk") { w.kruchosc = Math.max(w.kruchosc, 4); w.kruchoscIle = Math.max(w.kruchoscIle || 0, 0.12); }
  if (w.cel?.obiekt) w.cel = bohater;
  if (Math.random() > szansaTrafienia()) { napisNad(w, "pudło", "#c8c4d8", 14); return; }
  const krytyk = Math.random() < szansaKrytyka() || pewnyKrytyk(w), sk = skutecznosc(cios, w.id);
  let d = ile * odwet() * (0.92 + Math.random() * 0.16) * sk * (w.kruchosc > 0 ? 1 + w.kruchoscIle : 1);
  d *= premiaBieglosci(zywiolCiosu(cios)) * mnoznikDarow(w) * wiedzaOWrogu(w.id);
  cwicz(zywiolCiosu(cios));
  if (krytyk) d *= silaKrytyka();
  if (sk <= 1 && maCeche(w, "kamienny")) d *= 0.65;
  if (maCeche(w, "kolczasty")) ranaOdCechy(0.006);
  if (w.rola === "tarczownik" && !(w.ogluszony > 0) && !(w.zamachCzas > 0) && Math.abs(roznicaKatow(katDo(w, bohater), w.kat)) < 1.1) { d *= 0.45; if (Math.random() < 0.25) napisNad(w, "tarcza!", "#a8d8ff", 14); }
  if (cios?.egzekucja && w.zycie < w.maks * ZASADY.progEgzekucji) d *= 2;
  const bylo = w.zycie;
  zran(w, d, krytyk ? "#ffd24a" : sk > 1 ? "#ff9a5a" : sk < 1 ? "#a8a4b8" : "#ffffff", krytyk);
  const wampiryzm = premia("wampiryzm") * leczenieDarow();
  const ubylo = ogranicz(bylo - w.zycie, 0, bylo); // bez tego, co zatrzymał hart albo osłona
  if (wampir()) wyssij(w, ubylo, cios);
  else if (wampiryzm > 0) bohater.zycie = Math.min(maksZycie(), bohater.zycie + Math.min(maksZycie() * 0.06, ubylo * wampiryzm * 0.35));
  const jad = (cios?.trucizna || 0) + premia("zatrucie") * (odmieniec() ? Math.min(1, ile / silaAtaku()) : 1);
  // U odmieńca każde zadrapanie dokłada truciznę do tej, która już działa.
  if (jad > 0 && odmieniec()) { w.truciznaIle = Math.max(0, w.trucizna) / 4.5 * (w.truciznaIle || 0) + silaAtaku() * jad * (1 + premia("mocTrucizny")) / 4.5; w.trucizna = 4.5; }
  else if (jad > 0) { w.trucizna = 4.5; w.truciznaIle = Math.max(w.truciznaIle || 0, silaAtaku() * jad * (1 + premia("mocTrucizny")) / 4.5); }
  daryPoCiosie(w); mocTrafienia(w, cios, krytyk); splotCiosu(w, cios);
  if (krytyk || w.martwy) zatrzymajNaChwile(w.martwy ? WYCZUCIE.dobicie : WYCZUCIE.krytyk);
  if (w.martwy) return;
  if (!cios) return cofnijTrafionego(w);
  if (cios.ogluszenie && w.rodzaj !== "odlamek" && (cios.kamien || !(w.odporny > 0))) { w.ogluszony = cios.ogluszenie * TURA * (w.rodzaj === "boss" ? 0.5 : 1); w.odporny = w.ogluszony + 5; w.kamien = Boolean(cios.kamien); przerwijZamach(w); }
  if (cios.znak) naznaczKrwia(w);
  if (cios.kruchosc) { w.kruchosc = cios.kruchosc.tury * TURA; w.kruchoscIle = cios.kruchosc.ile; }
  if (cios.odepchniecie && !PRZECIWNICY[w.id].ciezki && w.rodzaj !== "boss") { const k = katDo(bohater, w); w.pchX = Math.sin(k) * 9; w.pchZ = Math.cos(k) * 9; }
}
// zOtoczenia: rana od beczki, pułapki albo żywiołu lochu, liczona z życia wroga, więc hart jej nie zmniejsza.
function zran(w, d, kolor = "#ffffff", duze = false, zOtoczenia = false) {
  if (w.martwy) return;
  if (oslonietyRajdem(w) || oslonietyWieza(w)) return void (czasGry - (w.odbil ?? -9) > 0.5 && (w.odbil = czasGry, napisNad(w, "osłona", "#ffe08a", 16)));
  if (w.hart && !zOtoczenia) d = zahartowany(w, d);
  w.blysk = 0.09; w.odKiedy ??= czasGry;
  napisRany(w, liczba(d) + (duze ? "!" : ""), kolor, duze ? 25 : 17, d);
  rozprysnij(w.x, w.y + 0.9 * w.skala, w.z, "uderzenie", duze ? 12 : 5, 4);
  zagrajDzwiek(duze ? "krytyk" : "cios");
  policz("zadane", Math.min(d, w.zycie));
  // Kopia wroga we wspólnym lochu: życie odejmuje gospodarz, tu tylko na próbę.
  w.mojCios = true;
  if (w.obcy) { w.zadane = (w.zadane || 0) + d; w.zycie = Math.max(1, w.zycie - d); return; }
  w.zycie -= d;
  ubytekZycia(w);
}
function ubytekZycia(w) {
  if (w.rodzaj === "odlamek") {
    // Co ćwierć życia Odłamek budzi obrońców.
    while (w.fale > 0 && w.zycie < w.maks * w.fale / 4) { w.fale--; obroncyOdlamka(w); }
  } else if (w.rodzaj === "boss" && !w.faza && w.zycie < w.maks / 2) zmienFaze(w);
  if (w.zycie <= 0) zabij(w); else pilnujZrywu(w);
}

function zranBohatera(ile, w, opis = "") {
  const b2 = bohater;
  if (b2.martwy) return;
  przerwijPowrot("Powrót przerwany!"); // także uniknięty cios
  b2.wWalce = 6;
  if (idealnyBlok()) return zRefleksem(true, w), napisNad(b2, "zablokowane", "#a8e4ff", 15);
  if (b2.nietykalny > 0) {
    if (swiezyPrzewrot()) zRefleksem(false, w);
    if (b2.przewrot >= 0) { postac.licznik.uniki++; b2.energia = Math.min(maksEnergia(), b2.energia + 10); cwicz("garda"); sprawdzOsiagniecia(); }
    napisNad(b2, "unik!", "#a8e4ff", 17);
    return;
  }
  if (Math.random() < szansaUniku() * (1 - 0.45 * (w?.zaprawa || 0))) { // zahartowani celniej trafiają
    napisNad(b2, "unik", "#a8e4ff", 15);
    cwicz("zwinnosc");
    if (w && !w.martwy && Math.random() < premia("kontra") && odleglosc(b2, w) < klasa().zasieg + 3) { napisNad(b2, "riposta!", "#ffe08a", 15); zran(w, silaAtaku() * 0.9, "#ffe08a"); }
    return;
  }
  ile *= wyrownanie("atak") * atakWMroku();
  let d = ile * (0.9 + Math.random() * 0.2) * (1 - pancerz()) * (w?.trucizna > 0 ? 1 - Math.min(0.5, premia("oslabienie")) : 1) * oslonaBestii();
  if (zasadaWiezy("trzy") && w) d = maksZycie() * 0.34;
  else if (b2.tarcza > 0) { const s = Math.min(b2.tarcza, d); b2.tarcza -= s; d -= s; }
  if (w && !w.martwy && premia("kolce") > 0) zran(w, d * premia("kolce") + 1, "#d8a0ff");
  if (d < 1) return;
  b2.zycie -= d; b2.blysk = 0.1; policz("otrzymane", d);
  if (w && !w.martwy && maCeche(w, "krwiopijca")) w.zycie = Math.min(w.maks, w.zycie + w.maks * (w.rodzaj === "boss" ? 0.01 : 0.04));
  cwicz("hart");
  napisRany(b2, "−" + liczba(d), "#ff6a5a", 19);
  zagrajDzwiek("bol");
  if (d > maksZycie() * 0.12) wstrzasnij(0.45);
  if (b2.zycie > 0) return;
  if (premia("drugaSzansa") && b2.drugaSzansaOd <= 0) { b2.zycie = maksZycie() * 0.4; b2.drugaSzansaOd = 180; b2.nietykalny = 2; oglos("Druga szansa", "Śmiertelny cios cię nie zatrzymał."); return; }
  b2.zycie = 0; b2.martwy = 0.01; postac.licznik.smierci++; policz("smierci");
  wzmocnieniaPostaci = [];
  if (powalony()) return zagrajDzwiek("porazka");
  const strata = Math.min(postac.doswiadczenie, wyprawa?.weekend ? 0 : Math.round(progPoziomu() * 0.04));
  postac.doswiadczenie -= strata;
  zagrajDzwiek("porazka");
  const pogromca = zapamietajPogromce(w);
  wyprawaPoPorazce();
  pokazPorazke(w ? w.nazwa : opis, strata, pogromca);
}

// ---------- Wrogowie ----------

function dodajWroga(id, x, z, poziom, { rodzaj, sila = 1, strefa = null, gniazdo = null, straznik = false } = {}) {
  if (goscLochu() && !zSieci) { if (!budujePietro) prosOWroga(id, x, z, rodzaj); return atrapaWroga(id, x, z, poziom); }
  const r0 = rodzaj || rodzajWroga(id), l = liczbyWroga(id, poziom, r0, sila), wz = PRZECIWNICY[id];
  const skala = (wz.rozmiar || 1) * (r0 === "elita" ? 1.35 : r0 === "boss" ? 1.3 : 1) * 1.05, model = sklejModel(zbudujModel(id, WYGLADY[id], skala));
  const w = { id, x, z, y: miejsce.wysokosc(x, z), kat: Math.random() * 6, poziom, rodzaj: r0, nazwa: (r0 === "elita" ? "Herszt: " : "") + wz.nazwa, zycie: l.zycie, maks: l.zycie, sila: l.atak, doswiadczenie: l.doswiadczenie, r: 0.5 * skala * (["pajak", "smok", "golem", "skorpion"].includes(WYGLADY[id][0]) ? 1.35 : 1), skala, model, strefa, gniazdo, straznik,
    domX: x, domZ: z, stan: "stoi", przerwa: 0.5 + Math.random(), wedruje: Math.random() * 4, idzie: 0, zamach: 0, ogluszony: 0, blysk: 0, trucizna: 0, kruchosc: 0, odporny: 0, atak: -1, ktory: 0, zDystansu: wz.zDystansu, martwy: 0, pchX: 0, pchZ: 0, nastepnaSztuczka: 4, faza: 0, fale: 3, wsciekly: 1 };
  if (wyprawa) { w.zycie = w.maks = Math.round(w.maks * mnoznikWrogow("zycie") * mnoznikTygodnia("zycie") * mnoznikZakladu("zycie") * mnoznikDruzyny(w) * wzmocnienieWspolne()); if (wyprawa.wspolny) w.doswiadczenie *= silaWspolna().nagroda; w.sila *= silaDruzyny() * wzmocnienieWspolne() * mnoznikWrogow("atak") * mnoznikTygodnia("atak") * mnoznikZakladu("atak"); }
  w.cechy = losujCechy(id, r0 === "boss");
  if (zasadaTygodnia("wybuchy")) w.cechy = [...new Set([...w.cechy, "msciwy"])];
  scena.add(model.grupa); if (odciazenie) cienWroga(w);
  if (r0 === "boss") w.sztuczki = ["kolo", "krag", "szarza", "deszcz", "fala", "skok", "zamach"].filter((_, i) => (id.length * 7 + id.charCodeAt(1) + i * 3) % 7 < 3);
  w.rola = r0 === "boss" || r0 === "odlamek" || poziom < 5 ? null : ROLA_WROGA[id];
  w.hart = hartWroga(r0, poziom); w.sila *= atakZHartem(poziom, r0); w.zaprawa = zaprawaWroga(w, poziom);
  wrogowie.push(w);
  return w;
}
function usunWroga(w) { scena.remove(w.model.grupa); przerwijZamach(w); wrogowie = wrogowie.filter((x) => x !== w); if (cel === w) cel = null; }

function rozzlosc(w, na) {
  if (w.rodzaj === "odlamek" || w.stan === "goni" || w.obcy || w.atrapa) return;
  if (w.spi) obudzPietro();
  w.stan = "goni";
  w.cel = sluga && naSluge(w) ? sluga : na;
  // Pomaga reszta grupy.
  if (w.gromada) for (const x of wrogowie) if (x.gromada === w.gromada && x.stan === "stoi") rozzlosc(x, na);
  if (w.gniazdo) for (const x of wrogowie) if (x.gniazdo === w.gniazdo && x.stan === "stoi" && odleglosc(x, w) < 9) rozzlosc(x, na);
}
function przerwijZamach(w) { if (w.ostrzezenie) { zglos("ustaje", w.ostrzezenie.nr); w.ostrzezenie.usun(); ostrzezenia = ostrzezenia.filter((o) => o !== w.ostrzezenie); w.ostrzezenie = null; } w.zamach = 0; w.zamachCzas = 0; w.szarza = null; }

function ostrzez(w, o) {
  o.t = 0; o.sila = o.sila || 1; o.wrog = w;
  if (prowadze()) { o.nr = ++nrOstrzezenia; zglos("ostrz", { nr: o.nr, w: w.nr || 0, k: o.ksztalt, x: zaokr(o.x), z: zaokr(o.z), kat: o.kat, r: o.r, r1: o.r1, luk: o.luk, dl: o.dl, szer: o.szer, czas: o.czas, styl: o.styl, moc: Math.round(w.sila * o.sila * w.wsciekly), schrony: o.schrony?.map((s) => [zaokr(s.x), zaokr(s.z)]), zaslony: o.zaslony ? 1 : undefined }); }
  rysujOstrzezenie(o);
  ostrzezenia.push(o);
  return o;
}
const wPolu = (o, c1) => {
  if (o.ksztalt !== "linia") {
    const d = Math.hypot(c1.x - o.x, c1.z - o.z);
    if (o.ksztalt === "wszedzie") return (miejsce.odcinki || Math.hypot(c1.x - o.x, c1.z - o.z) < o.r) && !o.schrony.some((s) => Math.hypot(c1.x - s.x, c1.z - s.z) < s.r) && !o.zaslony?.some((k) => wCieniu(o, k, c1));
    if (d >= o.r + c1.r * 0.5) return false;
    if (o.ksztalt === "pierscien") return d > o.r1 - c1.r * 0.5;
    return o.ksztalt !== "stozek" || d < 0.8 || Math.abs(roznicaKatow(katDo(o, c1), o.kat)) < o.luk + 0.25 / d;
  }
  const dx = c1.x - o.x, dz = c1.z - o.z, wzdluz = dx * Math.sin(o.kat) + dz * Math.cos(o.kat), bok = Math.abs(dx * Math.cos(o.kat) - dz * Math.sin(o.kat));
  return wzdluz > -0.4 && wzdluz < o.dl + 0.4 && bok < o.szer / 2 + c1.r * 0.6;
};
// Cień kolumny k, gdy cios wychodzi z punktu o.
const DLUGOSC_CIENIA = 6.5;
function wCieniu(o, k, c1) {
  const kat = katDo(o, k), dx = c1.x - k.x, dz = c1.z - k.z, wzdluz = dx * Math.sin(kat) + dz * Math.cos(kat), bok = Math.abs(dx * Math.cos(kat) - dz * Math.sin(kat));
  return wzdluz > 0 && wzdluz < DLUGOSC_CIENIA && bok < k.r + 0.25 + wzdluz * 0.12;
}
function ruszOstrzezenia(dt) {
  for (const o of [...ostrzezenia]) {
    o.t += dt;
    o.wypelnij(Math.min(1, o.t / o.czas));
    if (o.t < o.czas) continue;
    o.usun();
    ostrzezenia = ostrzezenia.filter((x) => x !== o);
    if (o.wrog?.ostrzezenie === o) o.wrog.ostrzezenie = null;
    if (o.ksztalt === "stozek" || o.ksztalt === "linia") { const k0 = KOLORY_EFEKTOW[o.styl || "ogien"]; for (let i = 0; i < 34; i++) { const d = Math.random() * (o.dl || o.r), a = o.kat + (o.luk ? (Math.random() - 0.5) * 2 * o.luk : 0), bok = o.szer ? (Math.random() - 0.5) * o.szer : 0; czastka(o.x + Math.sin(a) * d + Math.cos(a) * bok, 0.3, o.z + Math.cos(a) * d - Math.sin(a) * bok, 0, 2 + Math.random() * 3, 0, k0[i % 2], 0.5, 4); } }
    else if (o.ksztalt === "wszedzie") { pierscien(o.x, o.z, o.r, o.styl, 0.7); for (let i = 0; i < 90; i++) { const a = Math.random() * 6.3, d = Math.random() * 18; czastka(o.x + Math.sin(a) * d, 0.4, o.z + Math.cos(a) * d, Math.sin(a) * 8, 3, Math.cos(a) * 8, KOLORY_EFEKTOW[o.styl][i % 2], 0.7, 3); } wstrzasnij(0.6); }
    else { pierscien(o.x, o.z, o.r, o.styl || "ogien"); rozprysnij(o.x, miejsce.wysokosc(o.x, o.z) + 0.4, o.z, o.styl || "ogien", 22, 7); }
    wstrzasnij(0.3); zagrajDzwiek("mocny");
    if (wPolu(o, bohater)) zranBohatera(o.moc ?? o.wrog.sila * o.sila * o.wrog.wsciekly, o.wrog); else otarcie((p) => wPolu(o, p), o.wrog);
    if (sojusznik && wPolu(o, sojusznik)) zranSojusznika(o.moc ?? o.wrog.sila * o.sila);
    if (sluga && wPolu(o, sluga)) zranSluge(o.moc ?? o.wrog.sila * o.sila);
    o.potem?.();
  }
}

const SZTUCZKI = {
  kolo: (w) => { w.ostrzezenie = ostrzez(w, { ksztalt: "kolo", x: w.cel.x, z: w.cel.z, r: 3.4, czas: 1.05, sila: 2.4 }); w.zamachCzas = 1.05; },
  fala: (w) => { w.ostrzezenie = ostrzez(w, { ksztalt: "kolo", x: w.x, z: w.z, r: 7.5, czas: 1.6, sila: 2.8 }); w.zamachCzas = 1.6; },
  deszcz: (w) => { for (let i = 0; i < 6; i++) poCzasie(i * 0.28, () => { if (!w.martwy) ostrzez(w, { ksztalt: "kolo", x: w.cel.x + (Math.random() - 0.5) * (i ? 8 : 0), z: w.cel.z + (Math.random() - 0.5) * (i ? 8 : 0), r: 2.3, czas: 1, sila: 1.7 }); }); w.zamachCzas = 0.9; },
  szarza: (w) => { const kat = katDo(w, w.cel), dl = Math.min(16, odleglosc(w, w.cel) + 4); w.kat = kat; w.ostrzezenie = ostrzez(w, { ksztalt: "linia", x: w.x, z: w.z, kat, dl, szer: 2.6, czas: 0.95, sila: 2.3, potem: () => { if (!w.martwy) w.szarza = { kat, zostalo: dl }; } }); w.zamachCzas = 0.95; },
  skok: (w) => { const x = w.cel.x, z = w.cel.z; w.ostrzezenie = ostrzez(w, { ksztalt: "kolo", x, z, r: 4, czas: 1.1, sila: 2.5, styl: "uderzenie", potem: () => { if (!w.martwy) { w.x = x; w.z = z; wypchnij(w, 0.9); } } }); w.zamachCzas = 1.1; },
  zamach: (w) => { w.ostrzezenie = ostrzez(w, { ksztalt: "stozek", x: w.x, z: w.z, kat: w.kat, luk: 1.25, r: 7, czas: 0.95, sila: 2.4, styl: "uderzenie" }); w.zamachCzas = 0.95; },
  krag: (w) => { w.zamachCzas = 0.7; poCzasie(0.7, () => { if (w.martwy || w.ogluszony > 0) return; for (let i = 0; i < 14; i++) pociskWroga(w, i * Math.PI / 7 + w.ktory * 0.2, 7.5, 1.3); }); },
};
function pociskWroga(w, kat, v, sila = 1, stan = null) {
  const kolor = { ogien: "#ff8a3c", lod: "#8fdcff", mrok: "#b070ff", trucizna: "#a8f05a", swiatlo: "#ffe89a" }[(PRZECIWNICY[w.id].odpornosc || [])[0]] || "#ff7a6a", model = modelPocisku(kolor, false, 0.24);
  scena.add(model);
  pociski.push({ x: w.x + Math.sin(kat) * w.r, z: w.z + Math.cos(kat) * w.r, y: w.y + 1, kat, v, zasieg: 16, ile: w.sila * sila * w.wsciekly, model, kolor, wrog: w, stan });
  zglos("pocisk", w.nr || 0, zaokr(pociski.at(-1).x), zaokr(pociski.at(-1).z), zaokr(kat), v, Math.round(pociski.at(-1).ile), stan);
}
function zmienFaze(w) {
  w.faza = 1; zglos("faza", w.nr);
  const { faza } = PRZECIWNICY[w.id];
  oglos(w.nazwa, faza === "szal" ? "wpada w szał!" : faza === "regeneracja" ? "zbiera siły!" : Array.isArray(faza) ? "wzywa pomoc!" : "traci cierpliwość!");
  zagrajDzwiek("sztuczka");
  if (faza === "regeneracja") w.zycie = Math.min(w.maks, w.zycie + w.maks * 0.15);
  else if (Array.isArray(faza)) for (const [i, id] of [...faza, ...faza].slice(0, 3).entries()) rozzlosc(dodajWroga(id, w.x + Math.cos(i * 2) * 3, w.z + Math.sin(i * 2) * 3, Math.max(1, w.poziom - 1), { strefa: w.strefa }), bohater);
  else w.wsciekly = Math.max(1.2, w.wsciekly * 1.2);
  w.nastepnaSztuczka = Math.min(w.nastepnaSztuczka, 1.5); w.kolejny = 0;
  zmienArene(w);
}
function obroncyOdlamka(w) {
  const m = mieszkancy(w.strefa), ile = 4;
  pierscien(w.x, w.z, 7, "mrok"); zagrajDzwiek("sztuczka");
  for (let i = 0; i < ile; i++) { const a = i * 6.28 / ile + Math.random(); rozzlosc(dodajWroga(m[i % 2 && w.fale < 2 ? Math.min(2, m.length - 1) : i % 2], w.x + Math.cos(a) * 4, w.z + Math.sin(a) * 4, w.poziom, { strefa: w.strefa }), bohater); }
}

function ruszWroga(w, dt) {
  if (w.martwy) {
    w.martwy += dt;
    ruszModel(w.model, { t: czasGry, idzie: 0, atak: -1, zamach: 0, pada: w.martwy / 1.3, przewrot: -1 });
    if (w.martwy > 1.3) usunWroga(w);
    return;
  }
  if (w.obcy) return ruszObcego(w, dt);
  const obok = prowadze() ? najblizszyGracz(w) : null, doBohatera = odleglosc(w, obok || bohater);
  if (doBohatera > 62 && w.stan === "stoi") { w.model.grupa.visible = false; return; }
  // We mgle wojny wrogów nie widać, a daleko od bohatera stoją i nic nie liczą.
  w.schowany = !!miejsce.mgla && !widoczne(w);
  const naEkranie = wKadrze(w, 9 + 3 * w.skala);
  w.model.grupa.visible = !w.schowany && naEkranie;
  if (w.schowany && w.stan === "stoi" && doBohatera > 22 && !(w.trucizna > 0)) return;
  w.blysk -= dt; w.kruchosc -= dt; w.odporny -= dt;
  if (w.kamien && !(w.ogluszony > 0)) { w.kamien = false; rozprysnij(w.x, w.y + w.skala, w.z, "ziemia", 26, 5); }
  blysnij(w.model, w.blysk > 0, w.kamien);
  if (w.stan === "goni") { if (maCeche(w, "wsciekly")) w.wsciekly = Math.min(2.2, w.wsciekly + 0.02 * dt); if (maCeche(w, "zywotny")) w.zycie = Math.min(w.maks, w.zycie + w.maks * (w.rodzaj === "boss" ? 0.003 : 0.01) * dt); }
  if (w.trucizna > 0) { w.trucizna -= dt; w.jadOd = (w.jadOd || 0) + dt; if (w.jadOd > 0.75) { w.jadOd = 0; rozzlosc(w, bohater); zran(w, w.truciznaIle * 0.75, "#b8f07a"); if (w.martwy) return; } }
  w.x += w.pchX * dt; w.z += w.pchZ * dt; { const s = 0.86 ** (dt * 60); w.pchX *= s; w.pchZ *= s; }
  let idzie = 0;
  if (w.rodzaj === "odlamek" || w.czescKolosa) { /* stoi w miejscu */ }
  else if (w.ogluszony > 0) { w.ogluszony -= dt * (1 + 1.5 * (w.zaprawa || 0)); if (Math.random() < dt * 8) czastka(w.x, w.y + 2 * w.skala, w.z, Math.random() - 0.5, 0.6, Math.random() - 0.5, "#ffe08a", 0.5, 0); }
  else if (w.szarza) {
    const v = (w.szarza.v || 24) * dt; w.x += Math.sin(w.szarza.kat) * v; w.z += Math.cos(w.szarza.kat) * v; w.szarza.zostalo -= v; idzie = 1;
    if (w.szarza.zostalo <= 0) w.szarza = null;
  } else if (w.spi) { if (!bohater.martwy && doBohatera < w.r + 1.9 && widac(w, bohater)) rozzlosc(w, bohater); } // śpiące piętro
  else if (w.stan === "stoi") {
    w.wedruje -= dt;
    if (w.wedruje < 0) { w.wedruje = 3 + Math.random() * 6; w.dokad = { x: w.domX + (Math.random() - 0.5) * 7, z: w.domZ + (Math.random() - 0.5) * 7 }; }
    if (w.dokad && odleglosc(w, w.dokad) > 0.5) { idzie = 0.45; idzDo(w, w.dokad, 1.8 * dt); }
    // Dużo słabsi wrogowie boją się zacząć walkę.
    const wzrok = miejsce.rodzaj === "loch" ? ({ boss: 15, elita: 9 }[w.rodzaj] || 7.5) * (1 - premia("cichyKrok")) * czujnoscWMroku() : w.swiatowy ? BOSS_SWIATA.widzi : w.rodzaj === "boss" ? 40 : postac.poziom > w.poziom + 12 ? 0 : w.poziom <= 2 ? 5 : 9;
    if (obok ? doBohatera < wzrok && widac(w, obok) : !bohater.martwy && doBohatera < wzrok && !wBezpiecznym() && widac(w, bohater)) rozzlosc(w, obok || bohater);
  } else if (w.stan === "wraca") {
    idzie = 1; idzDo(w, { x: w.domX, z: w.domZ }, 8 * dt); w.zycie = Math.min(w.maks, w.zycie + w.maks * (w.swiatowy ? 0.04 : 0.3) * dt);
    if (Math.hypot(w.x - w.domX, w.z - w.domZ) < 1) w.stan = "stoi";
  } else { idzie = polujWrog(w, dt); if (!wrogowie.includes(w)) return; }
  // Rozsuwa tłum.
  for (const x of wrogowie) if (x !== w && !x.martwy && Math.abs(x.x - w.x) < 3 && Math.abs(x.z - w.z) < 3) { const d = odleglosc(w, x) || 0.1, min = (w.r + x.r) * 0.9; if (d < min) { const s = (min - d) * 0.5; w.x += (w.x - x.x) / d * s; w.z += (w.z - x.z) / d * s; } }
  if (w.rodzaj !== "odlamek" && !w.czescKolosa) wypchnij(w, Math.min(w.r, 0.9));
  w.y = miejsce.wysokosc(w.x, w.z);
  w.idzie += (idzie - w.idzie) * Math.min(1, dt * 10);
  if (w.atak >= 0) { w.atak += dt / 0.45; if (w.atak >= 1) w.atak = -1; }
  const g = w.model.grupa;
  if (w.ukryty > 0) { w.ukryty -= dt; if (Math.random() < dt * 30) rozprysnij(w.x, 0.2, w.z, "piasek", 2, 3); }
  g.position.set(w.x, w.y - (w.ukryty > 0 ? 6 : 0), w.z);
  g.rotation.y += roznicaKatow(w.kat, g.rotation.y) * Math.min(1, dt * 12);
  // Skamieniały wróg zastyga w tej pozie, w której go trafiono.
  if (!w.kamien && naEkranie) ruszModel(w.model, { t: czasGry, idzie: w.idzie, atak: w.atak, rodzaj: w.zDystansu ? "czar" : "ciecie", ktory: w.ktory, zamach: w.zamachCzas > 0 ? Math.min(1, w.zamach) : 0, ogluszony: w.ogluszony > 0 || w.spi, trafiony: w.blysk > 0, walka: w.stan === "goni", pada: 0, przewrot: -1 });
}
function idzDo(w, d, krok) {
  d = naDrodze(w, d);
  w.kat = katDo(w, d);
  // Omija przeszkody: gdy przed nim coś stoi, skręca w bok.
  let kat = w.kat;
  for (const s of [0, 0.6, -0.6, 1.2, -1.2]) if (wolneMiejsce(w.x + Math.sin(w.kat + s) * 1.2, w.z + Math.cos(w.kat + s) * 1.2, 0.35)) { kat = w.kat + s; break; }
  w.x += Math.sin(kat) * krok; w.z += Math.cos(kat) * krok;
}
function polujWrog(w, dt) {
  if (w.zlodziej) return uciekaj(w, dt);
  const druzynowo = prowadze();
  if (druzynowo) { if (!dobryCel(w.cel)) w.cel = najblizszyGracz(w) || bohater; }
  else if (goniZnajomego(w)) { if (znajomyUciekl(w.cel)) { w.cel = bohater; if (bohater.martwy || odleglosc(w, bohater) > 14) { przerwijZamach(w); w.stan = "wraca"; return 0; } } }
  else if (w.banda) { w.cel = celBandy(w); if (!w.cel) { przerwijZamach(w); w.stan = "wraca"; return 0; } }
  else if (w.cel?.obiekt ? w.cel.zycie <= 0 : w.cel === sluga ? !sluga : w.cel !== bohater) w.cel = bohater;
  const c1 = w.cel, d = odleglosc(w, c1), zDomu = Math.hypot(w.x - w.domX, w.z - w.domZ), boss = w.rodzaj === "boss";
  // W labiryncie pościg kończy się, gdy ofiara zniknie za murami, więc nie ciągnie się za nią cały loch.
  if ((druzynowo ? !dobryCel(c1) : bohater.martwy && !goniZnajomego(w)) || (miejsce.mgla && d > 24 && !widac(w, c1)) || (miejsce.rodzaj === "kraina" && (zDomu > (w.napad || w.swiatowy ? 60 : 32) || wBezpiecznym() && !goniZnajomego(w) && !(w.oblega && c1.obiekt)))) { przerwijZamach(w); w.stan = "wraca"; return 0; }
  if (w.zamachCzas > 0) {
    // Zamach trwa: wróg stoi, a gracz ma czas na unik.
    w.zamach += dt / w.zamachIle; w.zamachCzas -= dt;
    if (w.szarza) return 0;
    if (w.zamachCzas <= 0) { w.atak = 0.25; w.ktory++; w.zamach = 0; if (w.zwykly) uderzenieWroga(w); }
    return 0;
  }
  w.przerwa -= dt * (1 + 0.5 * (w.zaprawa || 0)); w.nastepnaSztuczka -= dt;
  const zasieg = w.zDystansu ? 9 : w.r + c1.r + 0.75;
  if ((boss || w.rodzaj === "elita" || w.rola) && w.nastepnaSztuczka <= 0 && d < 16 && widac(w, c1)) {
    w.zwykly = false; w.kat = katDo(w, c1); w.zamach = 0; w.kolejny = (w.kolejny || 0) + 1;
    if (boss) ciosBossa(w);
    else if (w.rola) w.zamachCzas = CIOSY_ROLI[w.rola](w);
    else SZTUCZKI[losowy(["kolo", "zamach", "skok"])](w);
    w.zamachIle = w.zamachCzas; w.przerwa = 0.9; w.nastepnaSztuczka = boss ? w.zamachCzas + 3 / (w.faza ? 1.35 : 1) : w.rodzaj === "elita" ? 6 : 8 + Math.random() * 4;
    return 0;
  }
  // Strzelec cofa się przed kimś, kto podszedł za blisko.
  if (w.zDystansu && w.rola === "lucznik" && d < 4.5 && w.przerwa > 0.3) { const x = { x: 2 * w.x - c1.x, z: 2 * w.z - c1.z }; if (wolneMiejsce(w.x + (w.x - c1.x) / d, w.z + (w.z - c1.z) / d, 0.6)) { idzDo(w, x, 4 * dt); return 1; } }
  if (d <= zasieg && (!w.zDystansu || widac(w, c1))) {
    w.kat = katDo(w, c1);
    if (w.przerwa <= 0) {
      if (Math.random() < zastraszenie() * (boss ? 0.4 : 1)) { w.przerwa = 1.4; napisNad(w, "waha się", "#ffd8a0", 14); return 0; }
      w.zwykly = true; w.zamach = 0; w.zamachCzas = w.zamachIle = w.zDystansu ? 0.6 : boss ? 0.6 : 0.5; w.przerwa = (boss ? 1.1 : 1.35) + Math.random() * 0.4;
    }
    return 0;
  }
  idzDo(w, c1, (boss ? 4.6 : ["czworonog", "pajak", "nietoperz"].includes(w.model.rodzaj) ? 6 : 4.9) * dt);
  return 1;
}
function uderzenieWroga(w) {
  const c1 = w.cel;
  if (c1?.banda) return void ((w.zDystansu || odleglosc(w, c1) <= w.r + c1.r + 1.25) && ciosBandy(w, c1));
  if (w.zDystansu) { pociskWroga(w, katDo(w, c1), 11); zagrajDzwiek("unik"); return; }
  const siega = (p) => odleglosc(w, p) <= w.r + p.r + 1.25 && Math.abs(roznicaKatow(katDo(w, p), w.kat)) <= 1.2;
  if (!c1 || !siega(c1)) return void (c1 === bohater && otarcie(siega, w)); // gracz zdążył odejść
  if (c1 === sluga) zranSluge(w.sila); else if (c1.obiekt) zranObiekt(c1, w.sila); else if (c1.osoba) zranOsobe(c1, w.sila * w.wsciekly, w); else zranBohatera(w.sila * w.wsciekly, w);
}

function zabij(w) {
  if (w.naSmierc) { w.martwy = 0.01; w.zycie = 0; if (cel === w) cel = null; return w.naSmierc(); }
  w.martwy = 0.01; w.zycie = 0;
  zglos("smierc", w.nr);
  if (w.mojCios) policz("pokonani");
  if (wyprawa?.wspolny) ograniczNagrode(w);
  przerwijZamach(w);
  for (const o of ostrzezenia.filter((x) => x.wrog === w)) { o.usun(); ostrzezenia = ostrzezenia.filter((x) => x !== o); }
  if (w.rodzaj === "boss") for (const p of [...pola]) usunPole(p);
  if (!w.obcy && (maCeche(w, "msciwy") || w.rola === "wybuchowy")) ostrzez(w, { ksztalt: "kolo", x: w.x, z: w.z, r: 4, czas: 1.1, sila: 2.2 });
  blysnij(w.model, false);
  rozprysnij(w.x, w.y + 0.8, w.z, w.rodzaj === "odlamek" ? "mrok" : "krew", w.rodzaj === "boss" ? 60 : 16, w.rodzaj === "boss" ? 10 : 5);
  zagrajDzwiek("smierc");
  if (cel === w) cel = null;
  const slabszy = postac.poziom - w.poziom, nauka = w.doswiadczenie * (slabszy > 8 ? Math.max(0.05, 1 - (slabszy - 8) * 0.12) : 1) * naukaZObozu();
  if (slabszy < 15) naukaDruzyny({ boss: 10, elita: 4 }[w.rodzaj] || 1);
  postac.licznik.zabici++;
  zapiszWBestiariuszu(w); daryPoZabojstwie(w); naukaPupila(w); naukaBestii(w); zarazPrzySmierci(w); wybuchKrwi(w);
  sezonowo("wrog"); if (["boss", "elita", "odlamek"].includes(w.rodzaj)) sezonowo(w.rodzaj);
  ulecz(maksZycie() * premia("leczenieProc"));
  dajDoswiadczenie(nauka);
  if (w.rodzaj === "odlamek") { postac.licznik.odlamki++; odnotuj("odlamek", w.strefa, w.strefa); oglos("Odłamek Głosu rozbity", "Potwory w okolicy tracą siły."); for (const x of wrogowie) if (!x.martwy && x.strefa === w.strefa && odleglosc(x, w) < 14) x.ogluszony = 2.5; }
  else if (w.strefa) odnotuj("wrog", w.id, w.strefa);
  if (w.okaz) { odnotuj("elita", w.okaz, w.okaz); polozLup(w, { sprzet: losowyLup(w.poziom, w.strefa, "rzadki") }); }
  if (w.rodzaj === "boss" && iskra) iskraMowi(losowy(GADANIE_ISKRY.zwyciestwo));
  if (!w.bezLupow) { wyrzucLupy(w); if (zasadaTygodnia("susza")) wyrzucLupy(w); }
  if (w.rodzaj === "boss" && wyprawa) wyprawa.czasBossa = (czasGry - (w.odKiedy ?? czasGry)) * Math.min(1, w.maks / (w.surowe || w.maks));
  w.poSmierci?.();
  if (wyprawa) { wstajaKosci(w); lupyZMroku(w); }
  if (w.gniazdo) { w.gniazdo.zywi--; if (w.gniazdo.zywi <= 0) w.gniazdo.czas = w.gniazdo.odnowienie; }
  if (w.rodzaj === "boss") { ostatniCios(w); wstrzasnij(0.7); pierscien(w.x, w.z, 9, "swiatlo", 0.8); if (PRZECIWNICY[w.id].tajny || Object.values(LOCHY).some((l) => l.tajny?.boss === w.id)) postac.licznik.tajni++; }
  sprawdzOsiagniecia();
}
function dajDoswiadczenie(ile) {
  ile *= mnoznikNauki();
  if (ile < 1) return;
  if (!bezNapisu("bezDoswiadczenia")) napisNad(bohater, `+${liczba(ile)} dośw.`, "#c8a8ff", 13);
  if (!dodajDoswiadczenie(ile)) return;
  bohater.zycie = maksZycie(); bohater.energia = maksEnergia();
  slup(bohater.x, bohater.z, "swiatlo", 1.4); unoszace(bohater.x, bohater.y, bohater.z, "swiatlo", 40, 1.4); pierscien(bohater.x, bohater.z, 5, "swiatlo", 0.8);
  zagrajDzwiek("awans");
  oglos(`Poziom ${postac.poziom}!`, `Do rozdania: ${postac.punkty} punktów statystyk i ${postac.punktyUmiejetnosci} umiejętności.`);
  zapiszGre();
}

// ---------- Łupy ----------

function wyrzucLupy(w) {
  const loch = w.strefa || wyprawa?.loch, r = wyprawa ? ROZMIARY[wyprawa.rozmiar] : null, boss = w.rodzaj === "boss", elita = w.rodzaj === "elita", kamien = w.rodzaj === "odlamek";
  const zloto = Math.round((3 + w.poziom * 1.3) * (0.7 + Math.random() * 0.6) * (boss ? 18 : elita ? 6 : kamien ? 9 : 1) * (r?.nagrody || 1) * zlotoZObozu());
  polozLup(w, { zloto });
  for (const [id, [od, doIlu]] of Object.entries(PRZECIWNICY[w.id].lupy || {})) if (boss || elita || kamien || Math.random() < 0.55) polozLup(w, { material: id, ile: Math.max(1, losuj(od, doIlu)) * (elita ? 2 : 1) });
  if (loch && Math.random() < (boss ? 1 : elita || kamien ? 0.8 : 0.12)) polozLup(w, { material: SUROWCE_LOCHOW[loch], ile: boss ? 3 : 1 });
  if (Math.random() < 0.05 || boss) polozLup(w, { mikstura: 1 });
  if (w.zlodziej) { polozLup(w, { zloto: zloto * 14 }); polozLup(w, { sprzet: losowyLup(w.poziom, null, "rzadki") }); postac.licznik.chochliki = (postac.licznik.chochliki || 0) + 1; }
  if (w.zeStawu) lupyZeStawu(w);
  if (w.nocny) { polozLup(w, { zloto }); if (Math.random() < 0.2) polozLup(w, { sprzet: losowyLup(w.poziom, loch, "solidny") }); if (Math.random() < 0.3) polozLup(w, { material: "kwiatNocy", ile: 1 }); }
  if (elita && !wyprawa && Math.random() < 0.15 || w.nocny && Math.random() < 0.04) znajdzMapeSkarbu("Wróg miał przy sobie zwiniętą mapę.");
  const ile = boss ? 2 : elita ? 1 : kamien ? 2 : Math.random() < 0.09 * Math.sqrt(szczescie()) ? 1 : 0;
  for (let i = 0; i < ile; i++) polozLup(w, { sprzet: losowyLup(w.poziom, loch, boss ? "rzadki" : elita || kamien ? "solidny" : "zwykly", r?.ranga || 0) });
  if (boss && r) for (const j of r.lupy) polozLup(w, { sprzet: losowyLup(w.poziom, loch, j, r.ranga) });
  if (boss && wyprawa?.tajny && !postac.wyczyny?.["tajny-" + w.id]) polozLup(w, { sprzet: losowyLup(w.poziom, loch, zaWyczyn("tajny-" + w.id), r.ranga) });
  // Boss pokonany bez pomocy automatu daje więcej.
  if (boss && !w.zAutomatem && !wyprawa?.wyzwanie) { polozLup(w, { sprzet: losowyLup(w.poziom, loch, r ? r.lupy.at(-1) : "rzadki", r?.ranga || 0) }); polozLup(w, { zloto: Math.round(zloto * 0.5) }); postac.licznik.wlasnoreczne = (postac.licznik.wlasnoreczne || 0) + 1; dziennik("Własnoręczne zwycięstwo: dodatkowy łup!", "#ffd86a"); }
}
function polozLup(w, l) {
  const a = Math.random() * 6.3, d = 0.6 + Math.random() * 1.6, b2 = new Bryla(), s = new Bryla();
  if (l.zloto) { for (const [x, z] of [[0, 0], [0.16, 0.08], [-0.1, 0.14]]) s.dodaj(walec(0.13, 0.13, 0.05, 8), "#ffd24a", [x, 0.1, z], [0.5, 0, 0.3]); }
  else if (l.sprzet) { const k = BARWY_JAKOSCI[l.sprzet.jakosc] || "#e8e4f0"; b2.dodaj(kostka(0.42, 0.3, 0.42), "#7a5a3c", [0, 0.2, 0]); s.dodaj(kostka(0.46, 0.07, 0.14), k, [0, 0.3, 0]); if (!["zwykly", "solidny"].includes(l.sprzet.jakosc)) s.dodaj(walec(0.03, 0.09, 4, 5), k, [0, 2, 0]); l.napis = tytulPrzedmiotu(l.sprzet); l.kolor = k; }
  else s.dodaj(l.mikstura ? kula(0.18) : new THREE.OctahedronGeometry(0.17), l.mikstura ? "#ff6a7a" : "#9adcff", [0, 0.24, 0]);
  Object.assign(l, { x: w.x + Math.cos(a) * d, z: w.z + Math.sin(a) * d, t: 0 });
  wypchnij(l, 0.4);
  l.grupa = new THREE.Group();
  l.siatki = [[b2, MATERIAL], [s, MATERIAL_SWIATLA]].map(([x, m]) => { const g = x.siatka(); if (g) l.grupa.add(new THREE.Mesh(g, m)); return g; });
  l.grupa.position.set(l.x, miejsce.wysokosc(l.x, l.z), l.z);
  scena.add(l.grupa);
  lupy.push(l);
}
const usunLup = (l) => { scena.remove(l.grupa); l.siatki.forEach((g) => g?.dispose()); lupy = lupy.filter((x) => x !== l); };
function ruszLupy(dt) {
  for (const l of [...lupy]) {
    l.t += dt;
    const d = odleglosc(l, bohater);
    if (l.t > 90 && !jestWyjatkowy(l.sprzet?.jakosc)) { usunLup(l); continue; }
    if (l.t > 0.5 && !bohater.martwy && d < 4.5 && !zostajeNaZiemi(l)) { const v = Math.min(1, dt * 7); l.x += (bohater.x - l.x) * v; l.z += (bohater.z - l.z) * v; }
    l.grupa.position.set(l.x, miejsce.wysokosc(l.x, l.z) + Math.max(0, 0.5 - Math.abs(l.t - 0.25) * 2) + Math.sin(l.t * 3) * 0.05, l.z);
    l.grupa.rotation.y += dt * 1.5;
    const slaby = filtrLupu(l);
    l.grupa.scale.setScalar(slaby === "pomin" ? 0.6 : 1);
    if (slaby === "pomin") continue;
    if (l.t < 0.5 || d > 1.1 || bohater.martwy) continue;
    if (l.sprzet) {
      if (slaby && rozbierzLup(l.sprzet)) { zagrajDzwiek("moneta"); usunLup(l); continue; }
      if (plecakPelny() && !jestWyjatkowy(l.sprzet.jakosc)) { if (!l.pelny) { l.pelny = true; napisNad(bohater, "Plecak pełny", "#ff9a8a", 15); } continue; }
      postac.plecak.push(l.sprzet); dziennik(`Znajdujesz: ${tytulPrzedmiotu(l.sprzet)}`, l.kolor); if (jestWyjatkowy(l.sprzet.jakosc)) zaproponujPochwale({ tytul: wzor(l.sprzet).nazwa, opis: `${JAKOSCI[l.sprzet.jakosc].nazwa} łup` });
    } else if (l.zloto) { postac.zloto += l.zloto; if (!bezNapisu("bezZlota")) napisNad(bohater, `+${liczba(l.zloto)} złota`, "#ffd86a", 13); }
    else if (l.mikstura) { postac.mikstury++; dziennik("Mikstura życia +1", "#ff9aa8"); }
    else { dodajMaterial(l.material, l.ile); dziennik(`${MATERIALY[l.material].ikona} ${MATERIALY[l.material].nazwa} +${l.ile}`); }
    zagrajDzwiek("moneta");
    usunLup(l);
  }
}

// ---------- Pociski ----------

function ruszPociski(dt) {
  for (const p of [...pociski]) {
    if (p.nasz && p.cel && !p.cel.martwy) p.kat += ogranicz(roznicaKatow(katDo(p, p.cel), p.kat), -9 * dt, 9 * dt);
    p.x += Math.sin(p.kat) * p.v * dt; p.z += Math.cos(p.kat) * p.v * dt; p.zasieg -= p.v * dt;
    p.model.position.set(p.x, p.y, p.z); p.model.rotation.y = p.kat;
    if (p.wid?.pocisk) { const s = p.model.children[0]; if (p.wid.pocisk[3]) s.rotation.x += dt * 12; else if (p.wid.obrotPocisku) s.rotation.x = Math.PI / 2; for (let i = 0; i < 2; i++) czastka(p.x + (Math.random() - 0.5) * 0.3, p.y + (Math.random() - 0.5) * 0.3, p.z + (Math.random() - 0.5) * 0.3, 0, 0.4, 0, p.wid.pocisk[1], 0.4, 0); }
    if (Math.random() < dt * 40) czastka(p.x, p.y, p.z, 0, 0.3, 0, p.kolor, 0.3, 0);
    let koniec = p.zasieg <= 0 || miejsce.odcinki && !miejsce.plan.most && (wnetrze(p.x, p.z)[0] < -0.3 || !p.nasz && miejsce.kolumny.some((k) => Math.hypot(k.x - p.x, k.z - p.z) < k.r));
    if (p.nasz) {
      const w = wrogowie.find((x) => !x.martwy && Math.hypot(x.x - p.x, x.z - p.z) < x.r + 0.45);
      if (w) {
        koniec = true;
        zadaj(w, p.ile, p.cios);
        p.wid?.traf?.({ ...miejsceWidowiska(bohater, w, w.x, w.z, 0, 0), kat: p.kat });
        if (p.wybuch) { if (!p.wid?.traf) pierscien(p.x, p.z, p.wybuch, p.styl); rozprysnij(p.x, p.y, p.z, p.styl, 24, 7); for (const x of wrogowWokol(p.x, p.z, p.wybuch)) if (x !== w) zadaj(x, p.ile * (p.cios?.rozprysk || 0.5), p.cios); }
      }
    } else {
      if (sluga && Math.hypot(sluga.x - p.x, sluga.z - p.z) < 0.8) { zranSluge(p.ile); koniec = true; }
      else if (!bohater.martwy && Math.hypot(bohater.x - p.x, bohater.z - p.z) < 0.7) { if (p.stan && bohater.nietykalny <= 0) bohater[p.stan] = 3; zranBohatera(p.ile, p.wrog); koniec = true; }
    }
    if (koniec) { scena.remove(p.model); p.model.children[0].geometry.dispose(); pociski = pociski.filter((x) => x !== p); }
  }
}

// ---------- Sojusznicy ----------

// Wspólny ruch szkieletu i towarzyszy: idą za bohaterem i biją tych, którzy już walczą.
// wybierz(s): kogo bić, gdy nie najbliższego (rozkazy bestii). Taki cel może jeszcze nie walczyć.
function ruszSojusznika(s, dt, dom, coIle, uderz, wybierz = null) {
  const w = wybierz ? wybierz(s) : najblizszy(11, s);
  s.przerwa -= dt; s.blysk -= dt;
  let idzie = 0;
  if (odleglosc(s, bohater) > 25) { s.x = dom.x; s.z = dom.z; }
  if (w && (w.stan === "goni" || w.rodzaj === "odlamek" || wybierz && w === cel && rozkazBestii() === "atakuj") && odleglosc(s, bohater) < 15) {
    if (odleglosc(s, w) > w.r + 1.3) { idzie = 1; idzDo(s, w, 7.5 * dt); }
    else if (s.przerwa <= 0) { s.kat = katDo(s, w); s.atak = 0; s.ktory++; s.przerwa = coIle; uderz(w); }
  } else if (odleglosc(s, dom) > 1.4) { idzie = 1; idzDo(s, dom, Math.min(9, 4 + odleglosc(s, dom)) * dt); }
  wypchnij(s, s.r);
  s.y = miejsce.wysokosc(s.x, s.z);
  if (s.atak >= 0) { s.atak += dt / 0.45; if (s.atak >= 1) s.atak = -1; }
  s.idzie += (idzie - s.idzie) * Math.min(1, dt * 10);
  s.model.grupa.position.set(s.x, s.y, s.z); s.model.grupa.rotation.y += roznicaKatow(s.kat, s.model.grupa.rotation.y) * Math.min(1, dt * 12);
  blysnij(s.model, s.blysk > 0);
  ruszModel(s.model, { t: czasGry, idzie: s.idzie, atak: s.atak, rodzaj: "ciecie", ktory: s.ktory, trafiony: s.blysk > 0, walka: !!w && w.stan === "goni", oslona: s.oslona > 0, zamach: 0, pada: 0, przewrot: -1 });
}

// ---------- Gniazda wrogów w strefach ----------

function posprzatajWalke() {
  zsiadz(); koniecLowienia(); przepedzZjawy();
  for (const w of wrogowie) scena.remove(w.model.grupa);
  for (const p of pociski) scena.remove(p.model);
  for (const o of ostrzezenia) o.usun();
  for (const p of [...pola]) usunPole(p);
  for (const l of [...lupy]) usunLup(l);
  usunSluge();
  wrogowie = []; pociski = []; ostrzezenia = []; opoznione = []; gniazda = []; cel = null;
}
function rozstawGniazda() {
  for (const s of miejsce.strefy) {
    const m = mieszkancy(s.id), los = losowanie(LOCHY[s.id].poziom * 31 + 7), wolny = (r) => { for (let i = 0; i < 60; i++) { const a = los() * 6.3, d = Math.sqrt(los()) * SWIAT.strefa * 0.88, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (wolneMiejsce(x, z, r) && Math.hypot(x, z) > SWIAT.miasto + 8 && gniazda.every((g) => Math.hypot(g.x - x, g.z - z) > 8) && miejsce.bramy.every((b2) => Math.hypot(b2.x - x, b2.z - z) > 9)) return [x, z]; } return [s.x, s.z]; };
    const grupy = [[m[0], m[0], m[0], m[0]], [m[0], m[0], m[0]], [m[1], m[0], m[0]], [m[1], m[1], m[1]], [m[1], m[1], m[0], m[0]], [m[2] || m[1], m[1], m[1]], [m[2] || m[1], m[2] || m[1]]];
    grupy.forEach((ids, i) => { const [x, z] = wolny(1.6); gniazda.push({ x, z, ids, poziom: s.poziom + Math.floor(i / 2), strefa: s.id, odnowienie: 24, czas: 0, zywi: 0 }); });
    { const [x, z] = wolny(1.6); gniazda.push({ x, z, ids: [m[m.length - 1]], poziom: s.poziom + 3, strefa: s.id, rodzaj: "elita", odnowienie: 75, czas: 0, zywi: 0 }); }
    for (let i = 0; i < 2; i++) { const [x, z] = wolny(2.2); gniazda.push({ x, z, ids: ["kamienGlosu"], poziom: s.poziom + 1 + i, strefa: s.id, rodzaj: "odlamek", odnowienie: 80, czas: 0, zywi: 0 }); }
  }
}
function ruszGniazda(dt) {
  for (const g of gniazda) {
    if (g.leniwe && !leniweGniazdo(g)) continue;
    if (g.zywi > 0) continue;
    g.czas -= dt;
    // Nie pojawiają się tuż obok gracza.
    if (g.czas > 0 || Math.hypot(g.x - bohater.x, g.z - bohater.z) < 13) continue;
    g.ids.forEach((id, i) => { const a = i * 2.2, d = g.ids.length > 1 ? 1.7 : 0; dodajWroga(id, g.x + Math.cos(a) * d, g.z + Math.sin(a) * d, g.poziom, { rodzaj: g.rodzaj, strefa: g.strefa, gniazdo: g, sila: g.sila }).wGniezdzie = i; g.przystroj?.(wrogowie.at(-1)); if (pora() === "noc" && g.poziom >= NOC.poduszka && !g.rodzaj && Math.random() < 0.3) uczynNocnym(wrogowie.at(-1)); });
    g.zywi = g.ids.length;
  }
}

// ---------- Krok gry ----------

function ruszBohatera(dt, sx, sz) {
  const b2 = bohater;
  for (const k of ["przewrotOd", "nietykalny", "miksturaOd", "energiaOd", "drugaSzansaOd", "wWalce", "blysk", "spowolniony", "uciszony"]) b2[k] = Math.max(0, (b2[k] || 0) - dt);
  for (const id in b2.odnowienia) b2.odnowienia[id] = Math.max(0, b2.odnowienia[id] - dt);
  wzmocnieniaPostaci = wzmocnieniaPostaci.filter((w) => (w.zostalo -= dt) > 0);
  let idzie = 0;
  if (b2.martwy) b2.martwy += dt;
  else if (b2.lot) return lecBohaterem(dt);
  else {
    b2.energia = Math.min(maksEnergia(), b2.energia + przyrostEnergii() * dt * (b2.wWalce ? 1 : 2.5));
    b2.zycie = Math.min(maksZycie(), b2.zycie + maksZycie() * dt * (b2.wWalce ? 0.003 : wBezpiecznym() ? 0.15 : 0.035));
    pilnujKrwi(dt);
    if (!b2.wWalce) b2.tarcza = Math.max(0, b2.tarcza - maksZycie() * 0.05 * dt);
    const dl = Math.hypot(sx, sz), tempo = tempoZamachu(dt);
    if (b2.przewrot >= 0) {
      b2.przewrot += dt / RUCH.przewrot;
      const v = RUCH.predkoscPrzewrotu * lekkiPrzewrot() * dt * (1.25 - b2.przewrot * 0.5);
      b2.x += Math.sin(b2.kat) * v; b2.z += Math.cos(b2.kat) * v;
      if (b2.przewrot >= 1) b2.przewrot = -1;
    } else if (dl > 0.05) {
      const v = RUCH.predkosc * Math.min(1, dl) * tempo * (b2.spowolniony ? 0.55 : 1) * (b2.wWalce ? 1 : tempoJazdy());
      b2.x += sx / dl * v * dt; b2.z += sz / dl * v * dt; idzie = b2.wWalce ? 1 : 1.15;
      if (b2.atak < 0) b2.kat = Math.atan2(sx, sz);
    }
    ruszDoskok(dt);
    wypchnij(b2, b2.r);
    for (const w of wrogowie) if (!w.martwy && b2.przewrot < 0) { const d = odleglosc(b2, w), min = w.r * 0.75 + b2.r; if (d < min && d > 0.01) { b2.x += (b2.x - w.x) / d * (min - d); b2.z += (b2.z - w.z) / d * (min - d); } }
    if (b2.pokaz && ((b2.pokaz.u += dt / b2.pokaz.czas) >= 1 || b2.przewrot >= 0)) b2.pokaz = null;
    if (b2.atak >= 0) { b2.atak += dt / b2.atakCzas; if (b2.atak >= 1) b2.atak = -1; }
  }
  b2.y = miejsce.wysokosc(b2.x, b2.z);
  b2.idzie += (idzie - b2.idzie) * Math.min(1, dt * 12);
  const g = b2.model.grupa;
  g.position.set(b2.x, b2.y, b2.z);
  g.rotation.y += roznicaKatow(b2.kat, g.rotation.y) * Math.min(1, dt * 18);
  blysnij(b2.model, b2.blysk > 0);
  const patrz = cel && !cel.martwy && !b2.martwy && odleglosc(cel, b2) < 14 ? roznicaKatow(katDo(b2, cel), b2.kat) : undefined;
  ruszModel(b2.model, { t: czasGry, patrz: Math.abs(patrz) < 1.7 ? patrz : undefined, trafiony: b2.blysk > 0, walka: b2.wWalce > 0, idzie: siedziNa ? 0 : b2.idzie, atak: b2.atak, rodzaj: b2.rodzaj, ktory: b2.ktory, pokaz: b2.martwy ? null : b2.pokaz, zamach: 0, pada: b2.martwy ? Math.min(0.45, b2.martwy) : 0, przewrot: b2.przewrot });
}

function krokWalki(dt, sx, sz) {
  czasGry += dt;
  ruszWypite(dt);
  for (const o of [...opoznione]) if ((o.t -= dt) <= 0) { opoznione = opoznione.filter((x) => x !== o); o.zrob(); }
  ruszBohatera(dt, ...poslizg(dt, sx, sz));
  ruszWierzchowca();
  ruszSluge(dt);
  ruszDruzyne(dt);
  ruszPupila(dt);
  ruszBestie(dt);
  ruszStraz(dt);
  for (const w of [...wrogowie]) ruszWroga(w, dt * tempoWroga(w));
  ruszKolosa(dt);
  ruszOstrzezenia(dt);
  ruszPola(dt);
  ruszPociski(dt);
  if (automat) for (const w of wrogowie) if (w.rodzaj === "boss") w.zAutomatem = true;
  ruszLupy(dt);
  ruszGniazda(dt);
  if (wyprawa) ruszWyprawe(dt);
}
