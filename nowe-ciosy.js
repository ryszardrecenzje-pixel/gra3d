// Dodatkowe ciosy bossów na wyższych poziomach trudności. Przy każdej walce boss losuje inne (w.nowe), więc ten sam loch nie wygląda dwa razy tak samo.
// Trudny loch: 1 nowy cios, ekstremalny i rajd: 2 oraz ostatni zryw przy ćwiartce życia, Koszmar od 5. poziomu: jeszcze jeden.
// Ciosy idą tylko przez kolo, ostrzez, pociskWroga i polozPole, więc działają też u gości i pod gołym niebem.

const STYL_POLA = { ogien: "ogien", trucizna: "trucizna", lod: "lod", siec: "tarcza", cisza: "mrok", pylki: "mrok", piasek: "piasek", swiatlo: "swiatlo" };
const ZRYW = 0.25; // przy jakiej części życia zaczyna się ostatni zryw
// zrob(w, styl, pole, mocniej). Zwraca czas zamachu, tak jak WLASNE_CIOSY.
const NOWE_CIOSY = {
  spirala: { nazwa: "Spirala", zrob: (w, styl, pole, m) => { const n = m ? 22 : 15, od = katDo(w, w.cel), k = Math.random() < 0.5 ? 1 : -1, x = w.x, z = w.z; kroki(w, 0.13, Array.from({ length: n }, (_, i) => () => { const a = od + k * i * 0.75, d = 2.4 + i * 0.62; kolo(w, x + Math.sin(a) * d, z + Math.cos(a) * d, 2.1, 0.95, 1.6, styl); })); return n * 0.13 + 0.4; } },
  szachownica: { nazwa: "Szachownica", zrob: (w, styl, pole, m) => { const x = w.x, z = w.z; kroki(w, 1.25, Array.from({ length: m ? 3 : 2 }, (_, i) => () => { for (let a = -2; a <= 2; a++) for (let b2 = -2; b2 <= 2; b2++) if ((a + b2 + i) % 2 === 0) kolo(w, x + a * 4.6, z + b2 * 4.6, 2.5, 1.2, 1.9, styl); })); return m ? 3.6 : 2.4; } },
  kleszcze: { nazwa: "Kleszcze", zrob: (w, styl, pole, m) => { kroki(w, 1.15, Array.from({ length: m ? 4 : 2 }, (_, i) => () => { const kat = katDo(w, w.cel), bok = (o) => ostrzez(w, { ksztalt: "linia", x: w.x + Math.cos(kat) * o, z: w.z - Math.sin(kat) * o, kat, dl: 17, szer: 3, czas: 1.05, sila: 2, styl }); if (i % 2) bok(0); else { bok(3.1); bok(-3.1); } })); return m ? 4.4 : 2.2; } },
  wir: { nazwa: "Wir pocisków", zrob: (w, styl, pole, m) => { const od = Math.random() * 6.3, k = Math.random() < 0.5 ? 1 : -1; kroki(w, 0.17, Array.from({ length: m ? 20 : 13 }, (_, i) => () => { for (let r = 0; r < (m ? 4 : 3); r++) pociskWroga(w, od + k * i * 0.21 + r * 6.283 / (m ? 4 : 3), 6.8, 1); })); return m ? 3.6 : 2.4; } },
  poscig: { nazwa: "Pościg", zrob: (w, styl, pole, m) => { kroki(w, 0.5, Array.from({ length: m ? 7 : 5 }, () => () => { const { x, z } = w.cel; kolo(w, x, z, 2.2, 0.9, 1.6, styl, () => { if (zyje(w)) polozPole(w, pole, x, z, 2, 5); }); })); return m ? 2.6 : 1.8; } },
  petla: { nazwa: "Pętla", zrob: (w, styl, pole, m) => { const x = w.cel.x, z = w.cel.z; ostrzez(w, { ksztalt: "pierscien", x, z, r1: 3, r: 9.5, czas: 1.2, sila: 2.2, styl }); kroki(w, 1.3, [() => {}, () => kolo(w, x, z, 4.2, 1.1, 2.2, styl), ...(m ? [() => ostrzez(w, { ksztalt: "pierscien", x, z, r1: 4, r: 10, czas: 1.1, sila: 2.2, styl })] : [])]); return m ? 3.6 : 2.3; } },
  czteryStrony: { nazwa: "Cztery strony", zrob: (w, styl, pole, m) => { const od = katDo(w, w.cel); kroki(w, 0.85, Array.from({ length: m ? 4 : 3 }, (_, i) => () => { for (const p of [0, Math.PI]) ostrzez(w, { ksztalt: "stozek", x: w.x, z: w.z, kat: od + p + i * Math.PI / 2, luk: 0.72, r: 12, czas: 1, sila: 2.2, styl }); })); return m ? 3.6 : 2.7; } },
  skoki: { nazwa: "Trzy skoki", zrob: (w, styl, pole, m) => { const n = m ? 4 : 3; w.ukryty = 0; kroki(w, 1.05, Array.from({ length: n }, (_, i) => () => { const { x, z } = w.cel; kolo(w, x, z, i === n - 1 ? 4.4 : 3.2, 0.95, i === n - 1 ? 2.6 : 1.9, styl, () => { if (zyje(w) && wolneMiejsce(x, z, 0.8)) { w.x = x; w.z = z; wypchnij(w, 0.9); rozprysnij(x, 0.4, z, "dym", 18); } }); })); return n * 1.05 + 0.1; } },
};
function trudnoscBossa(w) {
  if (w.swiatowy) return 1;
  if (!wyprawa || wyprawa.krater || wyprawa.jaskinia || wyprawa.pojedynek || wyprawa.weekend || wyprawa.potyczka || wyprawa.wyzwanie) return 0;
  return Math.min(3, (wyprawa.rajd || wyprawa.tytan ? 2 : wyprawa.otchlan ? 1 : wyprawa.rozmiar || 0) + (wyprawa.koszmar >= 5 ? 1 : 0));
}
function noweCiosy(w) { return (w.nowe ||= Object.keys(NOWE_CIOSY).map((id) => [Math.random(), id]).sort((x, y) => x[0] - y[0]).slice(0, trudnoscBossa(w)).map((x) => x[1])); }
function rzucNowy(w, id = noweCiosy(w)[(w.kolejny >> 1) % noweCiosy(w).length]) {
  const c1 = NOWE_CIOSY[id], pole = wlasnyCios(w).pole;
  napisNad(w, c1.nazwa, "#ffd08a", 19); zagrajDzwiek("sztuczka");
  w.zamachCzas = c1.zrob(w, STYL_POLA[pole] || "uderzenie", pole, Boolean(w.faza));
}
// Co drugi raz własny cios bossa, a pomiędzy nimi na zmianę nowy i zwykły.
function ciosBossa(w) {
  const swoj = wlasnyCios(w), nowe = swoj ? noweCiosy(w) : [];
  if (w.zryw === 1) { w.zryw = 2; const id = losowy(nowe); rzucNowy(w, id); return; }
  if (w.kolejny % 2 && swoj) return rzucWlasny(w);
  if (nowe.length && w.kolejny % 4 === 2) return rzucNowy(w);
  SZTUCZKI[losowy(w.sztuczki)](w);
}
function pilnujZrywu(w) {
  if (w.zryw || w.rodzaj !== "boss" || !w.faza || w.zycie > w.maks * ZRYW || w.zycie <= 0 || trudnoscBossa(w) < 2 || !wlasnyCios(w)) return;
  w.zryw = 1; w.wsciekly = Math.min(1.5, w.wsciekly * 1.08); w.nastepnaSztuczka = Math.min(w.nastepnaSztuczka, 0.8);
  zglos("faza", w.nr); oglos(w.nazwa, "Ostatni zryw!"); zagrajDzwiek("sztuczka"); slup(w.x, w.z, STYL_POLA[wlasnyCios(w).pole] || "mrok", 1.8);
}
