// Walka automatyczna (klawisz G) ma dwa poziomy.
// Pierwszy (autoAtak): gdy gracz stoi, bohater bije najbliższego wroga w zasięgu i używa umiejętności. Nie rusza się sam, nie robi uników i nie pije mikstur.
// Drugi (automat): komputer gra sam, także chodzi. Otwiera się po PELNY_AUTOMAT różnych lochach.

let automat = false, automatMysli = 0;
let ruchAutomatu = [0, 0];
let autoAtak = false; // gdy działa automat, jest false
const PELNY_AUTOMAT = 10;
// W wyzwaniu dnia liczą się lochy prawdziwej postaci, a po Nowej grze plus poziom zostaje.
const rozneLochy = () => { const p = odlozonaPostac || postac; return p.obieg ? PELNY_AUTOMAT : Object.keys(p.ukonczone).length; };
const mamPelnyAutomat = () => rozneLochy() >= PELNY_AUTOMAT;
// Klawisz i przycisk przełączają po kolei: wyłączona, atak, cała gra.
function przelaczAutomat() {
  const kolor = "#a8d8ff";
  if (automat) { automat = false; return dziennik("Walka automatyczna wyłączona", kolor); }
  if (!autoAtak) { autoAtak = true; return dziennik(`🎯 Automatyczny atak: stań, a bohater sam bije najbliższego wroga (${nazwaKlawisza("KeyG")})`, kolor); }
  autoAtak = false;
  if (mamPelnyAutomat() && !wyprawa?.wieza && !wyprawa?.potyczka) { automat = true; return dziennik("🤖 Automatyczna gra: bohater sam chodzi i walczy", kolor); }
  dziennik(`Walka automatyczna wyłączona. Automatyczna gra otworzy się po ${PELNY_AUTOMAT} różnych lochach (masz ${rozneLochy()}).`, kolor);
}

function kierunekUcieczki() {
  const b2 = bohater, wszystkie = [...ostrzezenia, ...pola], grozne = wszystkie.filter((o) => wPolu(o, { ...b2, r: b2.r + 0.5 }));
  if (!grozne.length) return null;
  // Cios w całą komnatę: biegnie do najbliższego bezpiecznego miejsca.
  const wielki = grozne.find((o) => o.ksztalt === "wszedzie");
  if (wielki) {
    const miejsca = [...wielki.schrony, ...(wielki.zaslony || []).map((k) => { const a = katDo(wielki, k); return { x: k.x + Math.sin(a) * 2, z: k.z + Math.cos(a) * 2 }; })].filter((p) => (miejsce.odcinki ? wnetrze(p.x, p.z)[0] > 0.5 : wolneMiejsce(p.x, p.z, 0.5))).sort((x, y) => odleglosc(b2, x) - odleglosc(b2, y));
    if (miejsca[0]) { const [sx, sz] = kuCelowi(miejsca[0]), d = odleglosc(b2, miejsca[0]); return { kat: Math.atan2(sx, sz), pilne: d > 4 && d / RUCH.predkosc > wielki.czas - wielki.t }; }
  }
  // Sprawdza 16 kierunków i wybiera najkrótszą drogę poza wszystkie pola.
  // Przy podobnej odległości woli tę stronę, w którą i tak idzie.
  const cel2 = cel && !cel.martwy && klasa().zasieg < 5 || miejsce.komnata?.wlasciciel ? cel && naDrodze(b2, cel) : null;
  let najlepszy = null, wynik = Infinity, ocena = Infinity;
  for (let i = 0; i < 16; i++) for (const d of [2, 4, 6, 8]) {
    const a = i * Math.PI / 8, p = { x: b2.x + Math.sin(a) * d, z: b2.z + Math.cos(a) * d, r: b2.r + 0.4 };
    const o1 = d + (cel2 ? odleglosc(p, cel2) * 0.45 : 0);
    if (o1 >= ocena || !wolneMiejsce(p.x, p.z, 0.4) || !widac(b2, p) || wszystkie.some((o) => wPolu(o, p))) continue;
    ocena = o1; wynik = d; najlepszy = a;
  }
  if (najlepszy === null) return null;
  const zostalo = Math.min(...grozne.map((o) => (o.czas ? o.czas - o.t : 9)));
  return { kat: najlepszy, pilne: zostalo < 0.42 || wynik / RUCH.predkosc > zostalo };
}

// Dokąd iść we mgle: z mapą prosto do przejścia, bez mapy do najbliższej nieodwiedzonej sali, a na końcu do straży.
function dokadZwiedzac() {
  const { plan } = miejsce.mgla, straz = wrogowie.find((x) => !x.martwy && !x.tlo);
  if (wyprawa.mapa && !plan.koniec.odkryta) return plan.koniec;
  if (plan.koniec.odkryta && straz) return straz;
  const teraz = miejsce.mgla.dokad;
  if (teraz && !teraz.odkryta) return teraz;
  const koszt = kosztyDrogi(bohater), blisko = (s) => Math.min(...miejsce.wezly.filter((x) => odleglosc(x, s) < 3.5).map((x) => koszt.get(x)), Infinity);
  return (miejsce.mgla.dokad = plan.sale.filter((x) => !x.odkryta && !zaKrata(x)).sort((x, y) => blisko(x) - blisko(y))[0]) || straz;
}

// Strzelec cofa się tylko wtedy, gdy ma za plecami miejsce. Pod ścianą stoi i strzela.
function maGdzieCofnac(w) { const a = katDo(w, bohater); return [1.5, 3].every((d) => wolneMiejsce(bohater.x + Math.sin(a) * d, bohater.z + Math.cos(a) * d, 0.6)); }

// Najlepsza gotowa umiejętność przeciw wrogowi w. Zwraca true, gdy coś zostało użyte. zMiejsca: bez ciosów, które przenoszą bohatera.
function czarAutomatu(w, d, dt, zMiejsca = false) {
  const b2 = bohater, daleko = klasa().zasieg > 5;
  automatMysli -= dt;
  if (automatMysli > 0 || d >= Math.max(klasa().zasieg, 7)) return false;
  automatMysli = 0.25;
  const wielu = wrogowWokol(w.x, w.z, 4.5).length;
  const gotowe = postac.pasek.map((id) => id && ciosPoId(id)).filter((c1) => c1 && blokadaCiosu(c1) === null).filter((c1) => {
    if (c1.przywolanie && !sluga) return true;
    if (!c1.mnoznik) return c1.wzmocnienie ? w.rodzaj !== "slaby" || wielu > 2 : c1.leczenie ? b2.zycie < maksZycie() * 0.6 : b2.zycie < maksZycie() * 0.85 && w.stan === "goni";
    const f = formaCiosu(c1);
    if (zMiejsca && f === "skok") return false;
    return d < (f === "luk" ? 3 : f === "wokol" ? (daleko ? 5 : 3.8) : f === "stozek" ? 6 : f === "skok" ? 8 : daleko ? 13 : 7);
  });
  const wartosc = (c1) => (c1.przywolanie && !sluga ? 99 : 0) + c1.mnoznik * c1.uderzenia * (1 + (wielu - 1) * (c1.rozprysk || 0)) + (c1.mnoznik ? 0 : 5) + (c1.kruchosc ? 1 : 0) + (gotowySplot(w, c1) ? 1.5 : 0);
  gotowe.sort((x, y) => wartosc(y) - wartosc(x));
  if (!zMiejsca && (["boss", "elita"].includes(w.rodzaj) || wielu > 3) && rzucBombe()) return true;
  if (!gotowe[0] || b2.atak >= 0.6) return false;
  uzyjCiosu(gotowe[0]);
  return true;
}
function myslAtak(dt) {
  const b2 = bohater;
  if (b2.martwy || b2.przewrot >= 0) return;
  const w = wskazany() ? cel : najblizszyCel(14);
  if (!w || w.swiatowy && w.stan !== "goni" && w !== celReczny) return; // bossa świata zaczepia tylko gracz
  if (miejsce.odcinki && !miejsce.plan.most && !widac(b2, w)) return;
  const d = odleglosc(b2, w) - w.r;
  if (!czarAutomatu(w, d, dt, true) && d <= klasa().zasieg) atakuj();
}

// Gdyby automat mimo wszystko utknął w lochu, po pół minuty bez postępu staje na środku najbliższej sali i szuka drogi od nowa.
let ostatniPostep = { znak: "", od: 0 };
function pilnujPostepu() {
  if (!wyprawa || !miejsce.odcinki || graWspolnie()) return;
  const b2 = bohater, znak = [wyprawa.komnata, wyprawa.stan, wrogowie.length, Math.round(wrogowie.reduce((s, w) => s + (w.martwy ? 0 : w.zycie), 0)), skrzynie().filter((s) => s.otwarta).length, Math.round(b2.x / 6), Math.round(b2.z / 6)].join();
  if (znak !== ostatniPostep.znak) return void Object.assign(ostatniPostep, { znak, od: czasGry });
  if (czasGry - ostatniPostep.od < 30) return;
  ostatniPostep.od = czasGry; b2.trasa = null; b2.uparty = 0; objazd.do = 0; postoj.uciekaDo = 0; cel = null;
  const [x1, z1, x2, z2] = [...miejsce.odcinki].sort((p, q) => Math.hypot((p[0] + p[2]) / 2 - b2.x, (p[1] + p[3]) / 2 - b2.z) - Math.hypot((q[0] + q[2]) / 2 - b2.x, (q[1] + q[3]) / 2 - b2.z))[0];
  b2.x = (x1 + x2) / 2; b2.z = (z1 + z2) / 2; wypchnij(b2, 0.6);
}
function myslAutomat(dt) {
  const b2 = bohater;
  pilnujPostepu();
  if (b2.martwy || miejsce.pokoje) { ruchAutomatu = [0, 0]; return; }
  if (b2.zycie < maksZycie() * 0.45) wypijMiksture();
  if (b2.energia < maksEnergia() * 0.15) wypijEnergie();
  if (wampir() && b2.zycie < maksZycie() * 0.4) wypijFlakon();
  // Pod walącym się stropem trzeba biec, a nie odskakiwać przed każdym kamieniem.
  const u = !(celPrzygody() && miejsce.przygoda.rodzaj === "ucieczka" && b2.zycie > maksZycie() * 0.5) && kierunekUcieczki();
  if (u) { ruchAutomatu = [Math.sin(u.kat), Math.cos(u.kat)]; if (u.pilne) przewrot(...ruchAutomatu); return; }
  const rj = celRajdu();
  if (rj && odleglosc(b2, rj) > 1.2) { ruchAutomatu = kuCelowi(rj); return; }
  const daleko = klasa().zasieg > 5;
  let w = wskazany() ? cel : najblizszyCel(28) || (cel && !cel.martwy && !(cel.ukryty > 0) ? cel : null);
  if (w?.swiatowy && w !== cel && w.stan !== "goni") w = null; // bossa świata zaczepia tylko gracz
  if (wyprawa && !w && !miejsce.mgla) w = wrogowie.filter((x) => !x.martwy && !(x.ukryty > 0)).sort((x, y) => odleglosc(x, b2) - odleglosc(y, b2))[0];
  if (miejsce.mgla && w?.schowany) { const blizej = najblizszy(28); if (blizej || w.stan !== "goni" || odleglosc(w, b2) > 14) cel = w = blizej; }
  if (wyprawa && !w && !miejsce.mgla && wrogowie.some((x) => !x.martwy)) { ruchAutomatu = [0, 0]; return; }
  if (wyprawa && !w) {
    let stoiPrzy = null;
    const s = skrzynie().filter((x) => !x.otwarta && odkryte(x)).sort((x, y) => odleglosc(x, b2) - odleglosc(y, b2))[0], k = miejsce.komnata, r = k?.runy && !k.koniec && (!miejsce.mgla || miejsce.portal) ? k.runy[k.kolejnosc[k.krok]] : null, d = s || r || lupy.find((l) => l.sprzet && !zostajeNaZiemi(l) && odkryte(l)) || miejsce.portal || (stoiPrzy = celPrzygody()) || miejsce.mgla && (dokadZwiedzac() || miejsce.przygoda && miejsce.plan.koniec);
    if (s && odleglosc(b2, s) < 2.6) otworzSkrzynie();
    const zg = !s && zagadkaAutomatu(dt);
    if (zg) { if (zg.zrob && odleglosc(b2, zg) < zg.blisko) zg.zrob(); ruchAutomatu = kuCelowi(zg); return; }
    ruchAutomatu = d && !(d === r && odleglosc(b2, r) < 0.4) && !(d === stoiPrzy && odleglosc(b2, d) < 0.8) ? kuCelowi(d) : [0, 0];
    return;
  }
  // Najpierw ten, kto już atakuje i ma mało życia.
  if (!w || (w.stan !== "goni" && w.rodzaj !== "boss")) w = wrogowie.filter((x) => !x.martwy && x.stan === "goni" && odleglosc(x, b2) < 20).sort((x, y) => odleglosc(x, b2) - odleglosc(y, b2))[0] || w;
  if (!w || (!wyprawa && postac.poziom + 6 < w.poziom && w.stan !== "goni")) { ruchAutomatu = [0, 0]; return; }
  cel = w;
  const zaMurem = miejsce.odcinki && !miejsce.plan.most && !widac(b2, w), d = odleglosc(b2, w) - w.r + (zaMurem ? 40 : 0), zasieg = klasa().zasieg;
  ruchAutomatu = rj ? [0, 0] : d > zasieg * 0.85 ? kuCelowi(w) : daleko && d < 3.5 && w.stan === "goni" && b2.atak < 0 && maGdzieCofnac(w) ? kuCelowi({ x: 2 * b2.x - w.x, z: 2 * b2.z - w.z }) : [0, 0];
  if (czarAutomatu(w, d, dt)) return;
  if (d <= zasieg) atakuj();
}
let postoj = { x: 0, z: 0, od: 0, uciekaDo: 0, kat: 0 }; // wykrywa, że bohater utknął, choć idzie
let objazd = { strona: 1, do: 0 }; // raz wybrana strona obejścia, żeby nie wahać się przed przeszkodą
function kuCelowi(d) {
  d = naDrodze(bohater, d);
  const b2 = bohater, prosto = katDo(b2, d);
  if (czasGry - postoj.od > 2) b2.uparty = czasGry + 5;
  if (czasGry < postoj.uciekaDo) return [Math.sin(postoj.kat), Math.cos(postoj.kat)];
  if (Math.hypot(b2.x - postoj.x, b2.z - postoj.z) > 5 || czasGry - postoj.od > 6) Object.assign(postoj, { x: b2.x, z: b2.z, od: czasGry });
  else if (czasGry - postoj.od > 2) {
    const wolne = [1.4, -1.4, 2, -2, 2.6, -2.6, 3.1].filter((k) => wolneMiejsce(b2.x + Math.sin(prosto + k) * 1.8, b2.z + Math.cos(prosto + k) * 1.8, 0.5));
    Object.assign(postoj, { od: czasGry, uciekaDo: czasGry + 0.7, kat: prosto + (wolne[Math.floor(Math.random() * wolne.length)] ?? 3.1) }); objazd.do = 0;
  }
  const wolno = (k) => wolneMiejsce(b2.x + Math.sin(prosto + k) * 1.3, b2.z + Math.cos(prosto + k) * 1.3, 0.5), trwa = czasGry < objazd.do, g = objazd.strona;
  for (const s of trwa ? [0, g * 0.5, g, g * 1.6, g * 2.2, -g * 0.5, -g, -g * 1.6] : [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.2, -2.2]) if (wolno(s)) {
    if (s) objazd = { strona: Math.sign(s), do: czasGry + 1.2 };
    return [Math.sin(prosto + s), Math.cos(prosto + s)];
  }
  return [Math.sin(prosto), Math.cos(prosto)];
}
