// Walka automatyczna (klawisz G): sama szuka wrogów, używa ciosów, pije mikstury i ucieka z czerwonych pól.

let automat = false, automatMysli = 0;
let ruchAutomatu = [0, 0];

function kierunekUcieczki() {
  const b2 = bohater, wszystkie = [...ostrzezenia, ...pola], grozne = wszystkie.filter((o) => wPolu(o, { ...b2, r: b2.r + 0.5 }));
  if (!grozne.length) return null;
  // Cios w całą komnatę: biegnie do najbliższego bezpiecznego miejsca.
  const wielki = grozne.find((o) => o.ksztalt === "wszedzie");
  if (wielki) {
    const miejsca = [...wielki.schrony, ...(wielki.zaslony || []).map((k) => { const a = katDo(wielki, k); return { x: k.x + Math.sin(a) * 2, z: k.z + Math.cos(a) * 2 }; })].filter((p) => wnetrze(p.x, p.z)[0] > 0.5).sort((x, y) => odleglosc(b2, x) - odleglosc(b2, y));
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

function myslAutomat(dt) {
  const b2 = bohater;
  if (b2.martwy) { ruchAutomatu = [0, 0]; return; }
  if (b2.zycie < maksZycie() * 0.45) wypijMiksture();
  if (b2.energia < maksEnergia() * 0.15) wypijEnergie();
  const u = kierunekUcieczki();
  if (u) { ruchAutomatu = [Math.sin(u.kat), Math.cos(u.kat)]; if (u.pilne) przewrot(...ruchAutomatu); return; }
  const daleko = klasa().zasieg > 5;
  let w = wskazany() ? cel : najblizszyCel(28) || (cel && !cel.martwy && !(cel.ukryty > 0) ? cel : null);
  if (w?.swiatowy && w !== cel && w.stan !== "goni") w = null; // bossa świata zaczepia tylko gracz
  if (wyprawa && !w && !miejsce.mgla) w = wrogowie.filter((x) => !x.martwy && !(x.ukryty > 0)).sort((x, y) => odleglosc(x, b2) - odleglosc(y, b2))[0];
  if (miejsce.mgla && w?.schowany) { const blizej = najblizszy(28); if (blizej || w.stan !== "goni" || odleglosc(w, b2) > 14) cel = w = blizej; }
  if (wyprawa && !w && !miejsce.mgla && wrogowie.some((x) => !x.martwy)) { ruchAutomatu = [0, 0]; return; }
  if (wyprawa && !w) {
    const s = skrzynie().filter((x) => !x.otwarta && odkryte(x)).sort((x, y) => odleglosc(x, b2) - odleglosc(y, b2))[0], k = miejsce.komnata, r = k?.runy && !k.koniec && (!miejsce.mgla || miejsce.portal) ? k.runy[k.kolejnosc[k.krok]] : null, d = s || r || lupy.find((l) => l.sprzet && !plecakPelny() && odkryte(l)) || miejsce.portal || miejsce.mgla && dokadZwiedzac();
    if (s && odleglosc(b2, s) < 2.6) otworzSkrzynie();
    const zg = !s && zagadkaAutomatu(dt);
    if (zg) { if (zg.zrob && odleglosc(b2, zg) < zg.blisko) zg.zrob(); ruchAutomatu = kuCelowi(zg); return; }
    ruchAutomatu = d && !(d === r && odleglosc(b2, r) < 0.4) ? kuCelowi(d) : [0, 0];
    return;
  }
  // Najpierw ten, kto już atakuje i ma mało życia.
  if (!w || (w.stan !== "goni" && w.rodzaj !== "boss")) w = wrogowie.filter((x) => !x.martwy && x.stan === "goni" && odleglosc(x, b2) < 20).sort((x, y) => odleglosc(x, b2) - odleglosc(y, b2))[0] || w;
  if (!w || (!wyprawa && postac.poziom + 6 < w.poziom && w.stan !== "goni")) { ruchAutomatu = [0, 0]; return; }
  cel = w;
  const zaMurem = miejsce.odcinki && !miejsce.plan.most && !widac(b2, w), d = odleglosc(b2, w) - w.r + (zaMurem ? 40 : 0), zasieg = klasa().zasieg;
  ruchAutomatu = d > zasieg * 0.85 ? kuCelowi(w) : daleko && d < 3.5 && w.stan === "goni" && b2.atak < 0 && maGdzieCofnac(w) ? kuCelowi({ x: 2 * b2.x - w.x, z: 2 * b2.z - w.z }) : [0, 0];
  automatMysli -= dt;
  if (automatMysli <= 0 && d < Math.max(zasieg, 7)) {
    automatMysli = 0.25;
    const wielu = wrogowWokol(w.x, w.z, 4.5).length;
    const gotowe = postac.pasek.map((id) => id && ciosPoId(id)).filter((c1) => c1 && blokadaCiosu(c1) === null).filter((c1) => {
      if (c1.przywolanie && !sluga) return true;
      if (!c1.mnoznik) return c1.wzmocnienie ? w.rodzaj !== "slaby" || wielu > 2 : c1.leczenie ? b2.zycie < maksZycie() * 0.6 : b2.zycie < maksZycie() * 0.85 && w.stan === "goni";
      const f = formaCiosu(c1);
      return d < (f === "luk" ? 3 : f === "wokol" ? (daleko ? 5 : 3.8) : f === "stozek" ? 6 : f === "skok" ? 8 : daleko ? 13 : 7);
    });
    const wartosc = (c1) => (c1.przywolanie && !sluga ? 99 : 0) + c1.mnoznik * c1.uderzenia * (1 + (wielu - 1) * (c1.rozprysk || 0)) + (c1.mnoznik ? 0 : 5) + (c1.kruchosc ? 1 : 0);
    gotowe.sort((x, y) => wartosc(y) - wartosc(x));
    if ((["boss", "elita"].includes(w.rodzaj) || wielu > 3) && rzucBombe()) return;
    if (gotowe[0] && b2.atak < 0.6) { uzyjCiosu(gotowe[0]); return; }
  }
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
