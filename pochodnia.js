// Pochodnia: na części pięter jest ciemno i światło trzeba nosić ze sobą. Wypala się, można ją odpalić od koksownika albo samemu zgasić.
// W mroku widać mało, a wrogowie biją mocniej, ale później cię zauważają i zostawiają więcej. miejsce.pochodnia: { paliwo: 0–1, pali, koksowniki }.

const POCHODNIA = { szansa: 0.3, odLochow: 2, czas: 80, koksowniki: 3, wzrok: 0.45, zauwaza: 0.5, atak: 1.3, zloto: 0.8, sprzet: 0.1 };
const wMroku = () => { const p = miejsce?.pochodnia; return Boolean(p && !(p.pali && p.paliwo > 0)); };
const wzrokPochodni = () => { const p = miejsce?.pochodnia; return !p ? 1 : wMroku() ? POCHODNIA.wzrok : 0.7 + 0.3 * Math.min(1, p.paliwo * 2); };
const czujnoscWMroku = () => (wMroku() ? POCHODNIA.zauwaza : 1);
const atakWMroku = () => (wMroku() ? POCHODNIA.atak : 1);

function postawPochodnie(u) {
  const los = losKomnaty(97);
  if (!zwyklaDroga() || !wyprawa.komnata || rozneLochy() < POCHODNIA.odLochow || miejsce.przygoda && !["pieczecie", "lowy", "najazd"].includes(miejsce.przygoda.rodzaj) || los() > POCHODNIA.szansa) return;
  const p = miejsce.pochodnia = { paliwo: 1, pali: true, koksowniki: [] };
  for (const s of u.sale.filter((x) => x !== u.start && !zaKrata(x)).map((x) => [los(), x]).sort((x, y) => x[0] - y[0]).map(([, x]) => x)) {
    const q = p.koksowniki.length < POCHODNIA.koksowniki && punktyWSali(u, s, 1, los, 0)?.[0];
    if (!q) continue;
    const b2 = new Bryla(), g = new THREE.Group();
    MODELE_PUNKTOW.swiatla(b2); g.add(siatkaBryly(b2)); PLOMIEN(g); g.position.set(q.x, 0, q.z); miejsce.grupa.add(g);
    p.koksowniki.push({ ...q, model: g, pali: true });
  }
  dziennik(`🔥 Ciemne piętro. Pochodnia się wypala, a odpalisz ją przy koksowniku. W mroku wrogowie są silniejsi, ale zostawiają więcej.`, "#ffd8a0");
}
function przelaczPochodnie() {
  const p = miejsce.pochodnia;
  if (!p || p.paliwo <= 0) return;
  p.pali = !p.pali; zagrajDzwiek(p.pali ? "ogien" : "unik"); rozprysnij(bohater.x, bohater.y + 1.8, bohater.z, p.pali ? "ogien" : "dym", 14, 2);
  if (!p.pali && !p.byloCiemno) { p.byloCiemno = true; dziennik("🌑 Idziesz w mroku: wrogowie zauważą cię później, biją mocniej i zostawiają więcej.", "#d0a0ff"); }
  miejsce.mgla.zegar = 0; odswiezZadania();
}
function ruszPochodnie(dt) {
  const p = miejsce.pochodnia;
  if (!p || bohater.martwy) return;
  if (p.pali && p.paliwo > 0) {
    p.paliwo = Math.max(0, p.paliwo - dt / POCHODNIA.czas);
    if (p.paliwo <= 0) { zagrajDzwiek("unik"); oglos("🌑 Pochodnia zgasła", "Poszukaj koksownika, zostały na mapie."); }
  }
  for (const k of p.koksowniki) if (k.pali && p.paliwo < 0.85 && odleglosc(k, bohater) < 2.4) {
    k.pali = false; k.model.children[1].visible = false; p.paliwo = 1; p.pali = true;
    rozprysnij(k.x, 1.6, k.z, "ogien", 26, 5); zagrajDzwiek("ogien"); napisNad(bohater, "🔥 pochodnia płonie", "#ffb35a", 17);
  }
  lampaBohatera.intensity = wMroku() ? 5 : 26 * (0.55 + 0.45 * Math.min(1, p.paliwo * 2)) * (0.95 + Math.random() * 0.1);
  // Im słabsza pochodnia, tym ciemniej w całym lochu. Jasność przechodzi płynnie.
  p.baza ||= [niebo.intensity, slonce.intensity];
  p.jasno = (p.jasno ?? 1) + ((wMroku() ? 0.12 : 0.35 + 0.35 * Math.min(1, p.paliwo * 2)) - (p.jasno ?? 1)) * Math.min(1, dt * 4);
  niebo.intensity = p.baza[0] * p.jasno; slonce.intensity = p.baza[1] * p.jasno;
  const co = stanPochodni();
  if (co !== p.pokazane) { p.pokazane = co; odswiezZadania(); }
}
const stanPochodni = () => { const p = miejsce.pochodnia; return p.paliwo <= 0 ? "wypalona, znajdź koksownik" : p.pali ? `starczy na ${Math.ceil(p.paliwo * POCHODNIA.czas / 5) * 5} s` : "zgaszona, idziesz w mroku"; };
// Kto padł w mroku, zostawia więcej.
function lupyZMroku(w) {
  if (!wMroku() || w.bezLupow || w.rodzaj === "boss") return;
  polozLup(w, { zloto: Math.max(1, Math.round((3 + w.poziom * 1.3) * POCHODNIA.zloto * (w.rodzaj === "elita" ? 4 : 1))) });
  if (Math.random() < POCHODNIA.sprzet) polozLup(w, { sprzet: losowyLup(poziomNagrody(w.poziom), wyprawa.loch, "rzadki") });
}
const pochodniaObok = () => { const p = miejsce.pochodnia; return p && p.paliwo > 0 && !(bohater.wWalce > 0) ? { opis: p.pali ? "Zgaś pochodnię" : "Zapal pochodnię", zrob: przelaczPochodnie } : null; };
