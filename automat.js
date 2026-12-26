// Walka automatyczna (klawisz G): sama szuka wrogów, używa ciosów, pije mikstury i ucieka z czerwonych pól.

let automat = false, automatMysli = 0;
let ruchAutomatu = [0, 0];

function kierunekUcieczki() {
  const b2 = bohater, grozne = ostrzezenia.filter((o) => wPolu(o, { ...b2, r: b2.r + 0.5 }));
  if (!grozne.length) return null;
  // Sprawdza 16 kierunków i wybiera najkrótszą drogę poza wszystkie pola.
  let najlepszy = null, wynik = Infinity;
  for (let i = 0; i < 16; i++) for (const d of [2, 4, 6, 8]) {
    const a = i * Math.PI / 8, p = { x: b2.x + Math.sin(a) * d, z: b2.z + Math.cos(a) * d, r: b2.r + 0.4 };
    if (d >= wynik || Math.hypot(p.x, p.z) > miejsce.granica - 1 || ostrzezenia.some((o) => wPolu(o, p))) continue;
    wynik = d; najlepszy = a;
  }
  if (najlepszy === null) return null;
  const zostalo = Math.min(...grozne.map((o) => o.czas - o.t));
  return { kat: najlepszy, pilne: zostalo < 0.42 || wynik / RUCH.predkosc > zostalo };
}

function myslAutomat(dt) {
  const b2 = bohater;
  if (b2.martwy) { ruchAutomatu = [0, 0]; return; }
  if (b2.zycie < maksZycie() * 0.45) wypijMiksture();
  if (b2.energia < maksEnergia() * 0.15) wypijEnergie();
  const u = kierunekUcieczki();
  if (u) { ruchAutomatu = [Math.sin(u.kat), Math.cos(u.kat)]; if (u.pilne) przewrot(...ruchAutomatu); return; }
  const daleko = klasa().zasieg > 5;
  let w = cel && !cel.martwy ? cel : najblizszy(28);
  if (wyprawa && !w) {
    const s = miejsce.skrzynia, d = s && !s.otwarta ? s : lupy.find((l) => l.sprzet && !plecakPelny()) || miejsce.portal;
    if (s && !s.otwarta && odleglosc(b2, s) < 2.6) otworzSkrzynie();
    ruchAutomatu = d ? kuCelowi(d) : [0, 0];
    return;
  }
  // Najpierw ten, kto już atakuje i ma mało życia.
  if (!w || (w.stan !== "goni" && w.rodzaj !== "boss")) w = wrogowie.filter((x) => !x.martwy && x.stan === "goni" && odleglosc(x, b2) < 20).sort((x, y) => odleglosc(x, b2) - odleglosc(y, b2))[0] || w;
  if (!w || (postac.poziom + 6 < w.poziom && w.stan !== "goni")) { ruchAutomatu = [0, 0]; return; }
  cel = w;
  const d = odleglosc(b2, w) - w.r, zasieg = klasa().zasieg;
  ruchAutomatu = d > zasieg * 0.85 ? kuCelowi(w) : daleko && d < 3.5 && w.stan === "goni" && b2.atak < 0 ? kuCelowi({ x: 2 * b2.x - w.x, z: 2 * b2.z - w.z }) : [0, 0];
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
function kuCelowi(d) {
  const b2 = bohater, prosto = katDo(b2, d);
  for (const s of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) if (wolneMiejsce(b2.x + Math.sin(prosto + s) * 1.3, b2.z + Math.cos(prosto + s) * 1.3, 0.5)) return [Math.sin(prosto + s), Math.cos(prosto + s)];
  return [Math.sin(prosto), Math.cos(prosto)];
}
