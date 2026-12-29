// To, co drużyna robi na piętrze razem: zagadki, ukryte komnaty, klątwa, goblin i role klas.
// Rozstrzyga gospodarz. Gość wysyła prośbę (zrobNaPietrze), a gospodarz odsyła cały stan piętra (stanPietra) za każdym razem, gdy coś się zmieni.
// Skrzynie, kupca, ołtarz i wydarzenia z wyborem każdy ma własne. Wróg, którego wywołał gość (zasadzka), powstaje u gospodarza przez prosOWroga.

let budujePietro = false, ostatniStan = "", proszeni = new Map(); // proszeni: numer gościa → ilu wrogów wywołał na tym piętrze

// ---------- Stan piętra ----------

function stanPietra() {
  const z = miejsce.zagadka, k = miejsce.zdarzenie;
  return { rj: stanRajdu(), u: miejsce.mgla?.plan.ukryta?.otwarta ? 1 : 0, m: miejsce.mimik ? 1 : 0, k: k?.rodzaj !== "przekleta" ? 0 : k.klatwa ? 1 : k.wynik || 0,
    z: z ? { k: z.klucz ? 1 : 0, o: z.otwarta ? 1 : 0, d: z.dzwignie?.map((d) => (d.w ? 1 : 0)), p: z.plyty?.map((p) => (p.w ? 1 : 0)), n: z.potrzeba } : null };
}
// Co gość musi wiedzieć, zanim zbuduje piętro.
const opisTajemnic = () => ({ zag: miejsce.zagadka?.rodzaj || 0, kl: miejsce.zagadka?.klucznik?.nr || 0, zdarz: miejsce.zdarzenie?.rodzaj || 0, stan: stanPietra() });
function nadajStanPietra() {
  const s = JSON.stringify(stanPietra());
  if (s === ostatniStan) return;
  ostatniStan = s; zglos("stan", stanPietra());
}
// spokojnie: gość dopiero wszedł na piętro, więc nie dostaje skarbu za to, co stało się bez niego.
function wczytajStanPietra(s, spokojnie = false) {
  if (!goscLochu() || !s || typeof s !== "object") return;
  const { mgla, zagadka: z, zdarzenie: k } = miejsce;
  if (s.u && mgla?.plan.ukryta && !mgla.plan.ukryta.otwarta) rozbijSciane();
  if (s.m && !miejsce.mimik) { miejsce.mimik = true; (wyprawa.zabrane ||= []).push(wyprawa.komnata); const x = skrzynie().find((q) => q.ukryta); if (x && !x.otwarta) { x.otwarta = true; miejsce.zMimika = true; miejsce.grupa.remove(x.model.grupa); } if (!spokojnie) oglos("To mimik!", "Skrzynia miała zęby."); }
  if (k?.rodzaj === "przekleta") {
    if (s.k === 1 && !k.klatwa && !k.koniec) { k.klatwa = { czas: 40, straz: [{ martwy: 0 }] }; if (!spokojnie) { zagrajDzwiek("sztuczka"); oglos("☠️ Klątwa zbudzona!", "Pokonajcie strażników w 40 sekund, a skarb będzie lepszy."); } }
    if (s.k > 1 && !k.koniec) { if (k.klatwa && !spokojnie) { k.klatwa.czas = s.k === 2 ? 1 : 0; otworzPrzekleta(k); } else { k.koniec = true; k.klatwa = null; k.model.czesci.wieko.rotation.x = -1.6; } }
  }
  wczytajStanRajdu(s.rj);
  if (!z || !s.z || typeof s.z !== "object") return;
  if (s.z.k && !z.klucz) { z.klucz = true; if (z.znak) z.znak.visible = false; if (!spokojnie) oglos("🗝️ Macie klucz!", "Pasuje do kraty na tym piętrze."); }
  if (z.dzwignie && Array.isArray(s.z.d)) z.dzwignie.forEach((d, i) => { if (d.w !== Boolean(s.z.d[i])) pociagnijDzwignie(z, d); });
  if (z.plyty && Array.isArray(s.z.p)) {
    const przed = z.plyty.filter((p) => p.w).length;
    z.plyty.forEach((p, i) => { p.w = Boolean(s.z.p[i]); });
    const teraz = z.plyty.filter((p) => p.w).length;
    if (z.rodzaj === "plyty") { if (teraz && !przed) z.zostalo = z.naCzas; if (!teraz) z.zostalo = 0; }
    if (teraz > przed) zagrajDzwiek("moneta");
    if (Number.isInteger(s.z.n)) z.potrzeba = s.z.n;
    pokazPlyty(z);
  }
  if (s.z.o) otworzKrate(z);
}

// ---------- Prośby gości ----------

const CZYNY_PIETRA = {
  dzwignia: (kto, i) => { const z = miejsce.zagadka, d = !z?.otwarta && z?.dzwignie?.[i]; if (d && odleglosc(kto, d) < 6) pociagnijDzwignie(z, d); },
  krata: (kto) => { const z = miejsce.zagadka; if (z?.klucz && !z.otwarta && odleglosc(kto, z) < 8) otworzKrate(z); },
  sciana: (kto) => { const u = miejsce.mgla?.plan.ukryta; if (u && !u.otwarta && odleglosc(kto, u.sciana) < 8) rozbijSciane(); },
  mimik: (kto) => { const u = miejsce.mgla?.plan.ukryta; if (u?.otwarta && !miejsce.mimik && losKomnaty(31)() < LABIRYNT.mimik) wypuscMimika(kto); },
  klatwa: (kto) => { const z = miejsce.zdarzenie; if (z?.rodzaj === "przekleta" && !z.koniec && !z.klatwa && odleglosc(kto, z) < 8) budzKlatwe(z); },
};
// Robi to od razu albo prosi gospodarza.
function zrobNaPietrze(co, i = 0) {
  if (goscLochu()) wyslijDo([...wspolna.lacza.values()][0], "pewny", { r: "zag", f: wyprawa.pietro, co, i }); else CZYNY_PIETRA[co](bohater, i);
}
function prosOWroga(id, x, z, rodzaj) { if (wspolna?.stan === "gra") wyslijDo([...wspolna.lacza.values()][0], "pewny", { r: "zag", f: wyprawa.pietro, co: "wrog", id, x: zaokr(x), z: zaokr(z), el: rodzaj === "elita" ? 1 : 0 }); }
function prosbaGoscia(o, d) {
  if (d.co !== "wrog") return void (typeof d.co === "string" && Object.hasOwn(CZYNY_PIETRA, d.co) && Number.isInteger(d.i) && CZYNY_PIETRA[d.co](o, d.i));
  const ile = proszeni.get(o.nr) || 0, x = liczbaOd(d.x, -200, 200), z = liczbaOd(d.z, -200, 200);
  if (ile >= 6 || x === null || z === null || !mieszkancy(wyprawa.loch).includes(d.id) || Math.hypot(x - o.x, z - o.z) > 14) return;
  proszeni.set(o.nr, ile + 1);
  const w = dodajWroga(d.id, x, z, poziomWyprawy(), { rodzaj: d.el ? "elita" : undefined, sila: miejsce.silaKomnaty });
  wypchnij(w, 0.7); w.tlo = true; w.domX = w.x; w.domZ = w.z; rozzlosc(w, o);
}
// Mimik jest jeden na całą drużynę, a skarb po nim dostaje każdy, kto nie otworzył swojej skrzyni wcześniej.
function wypuscMimika(kto) {
  const [x, z] = miejsce.mgla.plan.ukryta.skrzynia, s = skrzynie().find((q) => q.ukryta);
  miejsce.mimik = true; (wyprawa.zabrane ||= []).push(wyprawa.komnata);
  if (s && !s.otwarta) { s.otwarta = true; miejsce.zMimika = true; miejsce.grupa.remove(s.model.grupa); }
  const w = dodajWroga("mimik", x, z, poziomWyprawy(), { rodzaj: "elita", sila: miejsce.silaKomnaty });
  w.nazwa = "Mimik"; w.tlo = true; w.poSmierci = () => { if (miejsce.zMimika) skarbUkrytej(w); };
  oglos("To mimik!", "Skrzynia miała zęby."); zagrajDzwiek("sztuczka"); wstrzasnij(0.4);
  rozzlosc(w, kto); w.cel = kto; w.przerwa = 0.9;
}

// ---------- Płyty dla kilku osób ----------

const naPlycie = (p) => [bohater, ...wLochuZeMna().filter(zywaOsoba)].filter((o) => !o.martwy && odleglosc(o, p) < 1.05);
// Liczy tylko gospodarz: na tylu płytach naraz, ile jest osób (najwyżej tyle, ile płyt), ktoś musi postać półtorej sekundy.
function ruszPlytyRazem(z, dt) {
  z.potrzeba = Math.min(z.plyty.length, 1 + wLochuZeMna().length);
  let zmiana = false;
  for (const p of z.plyty) { const w = naPlycie(p).length > 0; if (w !== p.w) { p.w = w; zmiana = true; if (w) { zagrajDzwiek("moneta"); pierscien(p.x, p.z, 1.6, "swiatlo"); } } }
  if (zmiana) pokazPlyty(z);
  z.trzymane = z.plyty.filter((p) => p.w).length >= z.potrzeba ? (z.trzymane || 0) + dt : 0;
  if (z.trzymane > 1.5) otworzKrate(z);
}

// ---------- Role w drużynie ----------

const ROLE_DRUZYNY = {
  obronca: { ikona: "🛡️", nazwa: "Obrońca", opis: "Twoje umiejętności ściągają na ciebie wrogów z okolicy, także bossa." },
  opiekun: { ikona: "💚", nazwa: "Opiekun", opis: "Twoje leczenie i tarcze działają w całości na drużynę obok, a każda umiejętność leczy ją dodatkowo o 3% życia." },
  mistyk: { ikona: "🔮", nazwa: "Mistyk", opis: "Wróg trafiony twoją umiejętnością przez 4 sekundy dostaje o 12% więcej obrażeń od wszystkich." },
  lowczy: { ikona: "🎯", nazwa: "Łowczy", opis: "Po twojej umiejętności drużyna obok ma przez 5 sekund o 8% większą szansę na cios krytyczny." },
};
const ROLA_KLASY = { wojownik: "obronca", smoczy: "obronca", paladyn: "opiekun", szaman: "opiekun", mnich: "opiekun", mag: "mistyk", wampir: "mistyk", nekromanta: "mistyk", lowca: "lowczy", zabojca: "lowczy", odmieniec: "lowczy" };
const ROLA = { zasieg: 12, sciaganie: 8, naIle: 4, inni: 0.4 }; // inni: jaką część leczenia, tarczy i wzmocnienia dostaje drużyna, gdy rzuca je ktoś, kto nie jest opiekunem
const WSPOLNE_PREMIE = { obrazenia: 0.25, krytyk: 0.2, pancerz: 0.2, unik: 0.15, wampiryzm: 0.06 }; // najwyższe wartości przyjmowane od innych

// Woła to każda rzucona umiejętność.
function wesprzyjDruzyne(cios) {
  if (!graWspolnie() && !naDworzeRazem() || wspolna.stan !== "gra") return;
  const rola = ROLA_KLASY[postac.klasa], m = rola === "opiekun" ? 1 : ROLA.inni, d = { r: "wsparcie", f: wyprawa?.pietro ?? 0, l: zaokr((cios.leczenie || 0) * m + (rola === "opiekun" ? 0.03 : 0)), t: zaokr((cios.tarcza || 0) * m), p: {}, s: 0 };
  if (cios.wzmocnienie) { d.s = zaokr(cios.wzmocnienie.tury * 2 * TURA); for (const k of Object.keys(WSPOLNE_PREMIE)) if (cios.wzmocnienie.premie[k] > 0) d.p[k] = zaokr(cios.wzmocnienie.premie[k] * m); }
  if (rola === "lowczy") { d.s = Math.max(5, d.s); d.p.krytyk = Math.max(0.08, d.p.krytyk || 0); }
  if (d.l || d.t || Object.keys(d.p).length) rozeslij(d);
  if (rola === "obronca") { if (goscLochu()) rozeslij({ r: "sciagam", f: wyprawa.pietro }); else sciagnijWrogow(bohater); }
}
function sciagnijWrogow(kto) {
  for (const w of wrogowie) if (!w.martwy && !w.zlodziej && w.rodzaj !== "odlamek" && !w.cel?.obiekt && odleglosc(w, kto) - w.r < ROLA.sciaganie && (!miejsce.mgla || widac(w, kto))) {
    rozzlosc(w, kto); if (w.cel !== kto) napisNad(w, "!", "#ffb35a", 18);
    w.cel = kto; w.sciagniety = czasGry + ROLA.naIle;
  }
}
function sprawdzWsparcie(d) {
  const p = {};
  if (d.p && typeof d.p === "object") for (const [k, ile] of Object.entries(WSPOLNE_PREMIE)) { const x = liczbaOd(d.p[k], 0, ile); if (x) p[k] = x; }
  return { r: "wsparcie", f: Number.isInteger(d.f) ? d.f : 0, l: liczbaOd(d.l, 0, 0.4) ?? 0, t: liczbaOd(d.t, 0, 0.4) ?? 0, p, s: liczbaOd(d.s, 0, 12) ?? 0 };
}
function przyjmijWsparcie(nr, d) {
  const o = wspolna.osoby.get(nr);
  if (!o || !bohater || bohater.martwy || d.f !== (wyprawa?.pietro ?? 0) || !widzeOsobe(o) || o.lezy || odleglosc(o, bohater) > ROLA.zasieg) return;
  if (d.l) ulecz(maksZycie() * d.l);
  if (d.t) { bohater.tarcza = Math.max(bohater.tarcza, maksZycie() * d.t); pierscien(bohater.x, bohater.z, 2, "tarcza"); }
  if (!d.s || !Object.keys(d.p).length) return;
  // Kolejne wsparcie od tej samej osoby zastępuje poprzednie, więc premie się nie piętrzą.
  wzmocnieniaPostaci = wzmocnieniaPostaci.filter((w) => w.od !== nr); wzmocnieniaPostaci.push({ premie: d.p, zostalo: d.s, ikona: "🤝", od: nr });
}
const opisRoli = (k) => ROLE_DRUZYNY[ROLA_KLASY[k]];
