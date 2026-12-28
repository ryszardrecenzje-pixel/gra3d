// Duchy w lochu tygodnia: najlepszy przebieg własny i znajomych jako przezroczyste postacie. Loch jest dla wszystkich taki sam, więc droga pasuje każdemu.
// Własny duch leży w rpg3d-duch, a duchy znajomych (przychodzą przez wspólną grę) w rpg3d-duchy. Zapis: { id: poniedziałek, imie, kod: bohater, punkty, pietra: [[x, z, x, z, …]] } w dziesiątych częściach metra.

const DUCHY = { co: 0.7, probek: 400, znajomych: 4, klucz: "rpg3d-duch", kluczZnajomych: "rpg3d-duchy" };
let duchyTu = [], zegarDuchow = 0;
const czytajDucha = (klucz) => { try { return JSON.parse(localStorage.getItem(klucz)); } catch { return null; } };
const piszDucha = (klucz, d) => { try { localStorage.setItem(klucz, JSON.stringify(d)); } catch { /* brak miejsca: duch przepada */ } };
const mojDuch = () => { const d = czytajDucha(DUCHY.klucz); return d?.id === tydzienDaty() && Array.isArray(d.pietra) ? d : null; };
const duchyZnajomych = () => { const d = czytajDucha(DUCHY.kluczZnajomych); return d?.id === tydzienDaty() && Array.isArray(d.lista) ? d.lista : []; };

function usunDuchy() { for (const d of duchyTu) scena.remove(d.model.grupa); duchyTu = []; }
// Woła to wejdzDoKomnaty.
function postawDuchy() {
  usunDuchy();
  if (!wyprawa?.tydzien || wyprawa.tydzien.id !== tydzienDaty()) return;
  (wyprawa.slad ||= [])[wyprawa.komnata] = [];
  if (ustawienia.bezDuchow) return;
  for (const d of [mojDuch(), ...duchyZnajomych()]) {
    const slad = d?.pietra[wyprawa.komnata], kto = d && odczytajBohatera(d.kod);
    if (!slad?.length || !kto) continue;
    const model = modelBohatera(kto);
    for (const m of model.bryly) { m.material = MATERIAL_DUCHA; m.castShadow = false; }
    model.grupa.visible = false; scena.add(model.grupa);
    duchyTu.push({ model, slad, t: 0, kat: 0, imie: d.moj ? "Twój najlepszy przebieg" : d.imie, koniec: false });
  }
}
function ruszDuchy(dt) {
  const s = wyprawa?.slad?.[wyprawa.komnata];
  if (!wyprawa?.tydzien) { if (duchyTu.length) usunDuchy(); return; }
  if (s && wyprawa.stan === "walka" && !bohater.martwy && (zegarDuchow -= dt) <= 0) { zegarDuchow = DUCHY.co; if (s.length < DUCHY.probek * 2) s.push(Math.round(bohater.x * 10), Math.round(bohater.z * 10)); }
  for (const d of duchyTu) {
    d.t += dt;
    const i = Math.floor(d.t / DUCHY.co), u = d.t / DUCHY.co - i, ile = d.slad.length / 2, n = Math.min(i, ile - 1), m = Math.min(i + 1, ile - 1);
    const x = (d.slad[n * 2] * (1 - u) + d.slad[m * 2] * u) / 10, z = (d.slad[n * 2 + 1] * (1 - u) + d.slad[m * 2 + 1] * u) / 10, dx = (d.slad[m * 2] - d.slad[n * 2]) / 10, dz = (d.slad[m * 2 + 1] - d.slad[n * 2 + 1]) / 10, idzie = Math.hypot(dx, dz) > 0.25;
    if (idzie) d.kat = Math.atan2(dx, dz);
    d.model.grupa.position.set(x, miejsce.wysokosc(x, z), z); d.model.grupa.rotation.y = d.kat;
    d.model.grupa.visible = i < ile + 3 && odkryte({ x, z });
    if (d.model.grupa.visible) ruszModel(d.model, { t: d.t, idzie: idzie ? 1 : 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
    if (i >= ile && !d.koniec) { d.koniec = true; if (wyprawa.stan === "walka") dziennik(`👻 ${d.imie}: to piętro już za nim.`, "#a8d8ff"); }
  }
}
// Po bossie: zostaje tylko lepszy przebieg z tego tygodnia.
function zapiszDucha(punkty) {
  const stary = mojDuch();
  if (stary && stary.punkty >= punkty || !wyprawa.slad?.some((s) => s?.length)) return;
  piszDucha(DUCHY.klucz, { id: tydzienDaty(), moj: true, imie: postac.imie, kod: kodBohatera(postac), punkty, pietra: Array.from({ length: ileKomnat() }, (_, i) => wyprawa.slad[i] || []) });
  if (wspolna) for (const o of wspolna.osoby.values()) o.duchWyslany = false;
}
// Piętra idą w osobnych wiadomościach, bo jedna mogłaby być za długa.
let nastepnaWysylka = 0;
function wyslijDuchy() {
  if (wspolna?.stan !== "gra" || performance.now() < nastepnaWysylka) return;
  nastepnaWysylka = performance.now() + 3000;
  const d = mojDuch();
  if (d) for (const o of wspolna.osoby.values()) if (!o.duchWyslany) { o.duchWyslany = true; d.pietra.forEach((s, n) => napiszDo(o.nr, { co: "duch", id: d.id, n, ile: d.pietra.length, p: d.punkty, ...(n ? {} : { kod: d.kod }), s })); }
}
function przyjmijDucha(o, d) {
  if (d.id !== tydzienDaty() || !Number.isInteger(d.n) || d.n < 0 || !Number.isInteger(d.ile) || d.ile < 1 || d.ile > 5 || d.n >= d.ile || !Array.isArray(d.s) || d.s.length % 2 || d.s.length > DUCHY.probek * 2 || !d.s.every((x) => Number.isInteger(x) && Math.abs(x) < 5000)) return;
  if (d.n === 0) { if (typeof d.kod !== "string" || !odczytajBohatera(d.kod)) return; o.duch = { imie: o.imie, kod: d.kod, punkty: Number.isInteger(d.p) ? d.p : 0, pietra: [] }; }
  if (!o.duch || o.duch.pietra.length !== d.n) return;
  o.duch.pietra.push(d.s);
  if (o.duch.pietra.length < d.ile) return;
  piszDucha(DUCHY.kluczZnajomych, { id: d.id, lista: [...duchyZnajomych().filter((x) => x.imie !== o.imie), o.duch].slice(-DUCHY.znajomych) });
  o.duch = null; dziennik(`👻 Duch gracza ${o.imie} czeka w lochu tygodnia.`, "#a8d8ff");
}
const opisDuchow = () => { const l = [mojDuch() && "twój najlepszy przebieg", ...duchyZnajomych().map((d) => d.imie)].filter(Boolean); return `👻 ${l.length ? `Duchy w lochu: ${l.join(", ")}.` : "Po ukończeniu zostanie tu twój duch."} Duchy znajomych przychodzą same, gdy połączycie się we wspólnej grze.`; };
