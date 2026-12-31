// Wyczucie walki: zapamiętane naciśnięcia, doskok do wroga, lżejszy ruch w zamachu, mniej pudeł na początku i mocniejsze trafienia.

const WYCZUCIE = {
  pamiec: 0.3, // ile sekund za wcześnie można nacisnąć cios, atak albo przewrót
  doskok: 1.4, zapas: 0.45, // z jak daleka poza zasięgiem postać doskakuje do wroga i jak głęboko w zasięg wchodzi
  wZamachu: 0.8, // tempo ruchu podczas ataku
  trafienie: 0.97, pewnyDo: 10, zwyklyOd: 20, // do 10. poziomu prawie bez pudeł, od 20. zwykła szansa
  cofniecie: 2.6, cofniecieZDaleka: 1.3,
  krytyk: 0.045, dobicie: 0.06, przerwa: 0.7 // zatrzymanie obrazu i najkrótszy odstęp między dwoma, w sekundach
};

// ---------- Zapamiętane naciśnięcia ----------

let wcisniete = null; // { co: "cios" | "przewrot" | "atak", cios, zostalo }: tylko to, co nacisnął gracz, automat tego nie używa
const zachowajNacisniecie = (co, zostalo, cios = null) => { if (co !== "atak" || !wcisniete || wcisniete.co === "atak") wcisniete = { co, cios, zostalo }; };
const doKoncaPrzewrotu = () => (bohater.przewrot >= 0 ? (1 - bohater.przewrot) * RUCH.przewrot : 0);

function nacisnijCios(cios) {
  if (!cios || !bohater || bohater.martwy) return;
  const przewrotJeszcze = doKoncaPrzewrotu(), odnowienie = bohater.odnowienia[cios.id] || 0, czekaj = Math.max(przewrotJeszcze, odnowienie);
  if (czekaj > 0 && odnowienie <= Math.max(WYCZUCIE.pamiec, przewrotJeszcze)) return zachowajNacisniecie("cios", czekaj + 0.15, cios);
  wcisniete = null;
  uzyjCiosu(cios);
}
function nacisnijPrzewrot() {
  if (!bohater || bohater.martwy) return;
  if (bohater.przewrotOd > 0) { if (bohater.przewrotOd <= WYCZUCIE.pamiec) zachowajNacisniecie("przewrot", bohater.przewrotOd + 0.15); return; }
  if (bohater.energia < RUCH.energiaPrzewrotu) return void napisNad(bohater, "Za mało energii", "#c8c4d8", 14);
  wcisniete = null;
  przewrot(...kierunekRuchu());
}
function nacisnijAtak() {
  if (bohater && !bohater.martwy && !lowienie && !okno) zachowajNacisniecie("atak", Math.max(WYCZUCIE.pamiec, doKoncaPrzewrotu() + 0.15));
}
// Wykonuje zapamiętane naciśnięcie, gdy tylko się da. Wołane w każdym kroku gry przed zwykłym atakiem.
function wykonajWcisniete(dt) {
  const n = wcisniete;
  if (!n) return;
  if (okno || lowienie || bohater.martwy || (n.zostalo -= dt) < 0) { wcisniete = null; return; }
  if (n.co === "atak") { if (atakuj()) wcisniete = null; return; }
  if (bohater.przewrot >= 0 || (n.co === "cios" ? bohater.odnowienia[n.cios.id] : bohater.przewrotOd) > 0) return;
  wcisniete = null;
  if (n.co === "cios") uzyjCiosu(n.cios); else nacisnijPrzewrot();
}

// ---------- Doskok i ruch w zamachu ----------

// Postać doskakuje tylko w walce wręcz i nigdy wbrew graczowi: nie wtedy, gdy od wroga ucieka, i nie w pole ataku, przepaść ani ścianę.
function zacznijDoskok(w, zasieg) {
  const b2 = bohater;
  b2.doskok = null;
  if (!w || zasieg > 5 || b2.lot) return;
  const d = odleglosc(b2, w) - w.r, ile = d - zasieg + WYCZUCIE.zapas;
  if (d <= zasieg - 0.1) return;
  const kat = katDo(b2, w), sx = Math.sin(kat), sz = Math.cos(kat), [rx, rz] = kierunekRuchu();
  if (rx * sx + rz * sz < -0.2) return;
  const cel1 = { x: b2.x + sx * ile, z: b2.z + sz * ile, r: b2.r };
  if (!wolneMiejsce(cel1.x, cel1.z, b2.r) || !wolneMiejsce((cel1.x + b2.x) / 2, (cel1.z + b2.z) / 2, b2.r)) return;
  if (ostrzezenia.some((o) => wPolu(o, cel1) && !wPolu(o, b2)) || pola.some((p) => Math.hypot(cel1.x - p.x, cel1.z - p.z) <= p.r && Math.hypot(b2.x - p.x, b2.z - p.z) > p.r)) return;
  b2.doskok = { cel: w, zasieg, zostalo: WYCZUCIE.doskok + WYCZUCIE.zapas, v: (WYCZUCIE.doskok + WYCZUCIE.zapas) / (b2.atakCzas * RUCH.krokiAtaku * 0.8) };
}
function ruszDoskok(dt) {
  const b2 = bohater, s = b2.doskok;
  if (!s) return;
  const brak = odleglosc(b2, s.cel) - s.cel.r - s.zasieg + WYCZUCIE.zapas;
  if (b2.atak < 0 || b2.atak > RUCH.krokiAtaku || b2.przewrot >= 0 || s.cel.martwy || brak <= 0 || s.zostalo <= 0) { b2.doskok = null; return; }
  const krok = Math.min(brak, s.zostalo, s.v * dt);
  b2.kat = katDo(b2, s.cel); s.zostalo -= krok;
  b2.x += Math.sin(b2.kat) * krok; b2.z += Math.cos(b2.kat) * krok;
}
// Zwalnia i przyspiesza płynnie zamiast skokiem.
function tempoZamachu(dt) {
  const b2 = bohater, chce = b2.atak >= 0 ? WYCZUCIE.wZamachu : 1;
  b2.tempo ??= 1;
  return (b2.tempo += (chce - b2.tempo) * Math.min(1, dt * 14));
}

// ---------- Trafienia ----------

// Dolna granica szansy na trafienie dla początkujących postaci.
function pewnaReka(szansa) {
  if (postac.obieg || postac.poziom >= WYCZUCIE.zwyklyOd || szansa >= WYCZUCIE.trafienie) return szansa;
  return szansa + (WYCZUCIE.trafienie - szansa) * Math.min(1, (WYCZUCIE.zwyklyOd - postac.poziom) / (WYCZUCIE.zwyklyOd - WYCZUCIE.pewnyDo));
}
// Zwykły atak lekko cofa zwykłych wrogów. Hersztów, bossów i ciężkich nie rusza.
function cofnijTrafionego(w) {
  if (["boss", "elita", "odlamek"].includes(w.rodzaj) || w.czescKolosa || PRZECIWNICY[w.id].ciezki) return;
  const k = katDo(bohater, w), v = klasa().zasieg > 5 ? WYCZUCIE.cofniecieZDaleka : WYCZUCIE.cofniecie;
  if (Math.hypot(w.pchX, w.pchZ) < v) { w.pchX = Math.sin(k) * v; w.pchZ = Math.cos(k) * v; }
}
let zatrzymanie = 0, odZatrzymania = 9; // w prawdziwych sekundach
function zatrzymajNaChwile(ile) {
  if (ustawienia.bezZwolnien || automat || graWspolnie() || odZatrzymania < WYCZUCIE.przerwa) return;
  zatrzymanie = ile; odZatrzymania = 0;
}
// Przy bardzo rzadkich klatkach zatrzymanie wyglądałoby jak przycięcie, więc go nie ma.
function tempoTrafienia(dt) {
  odZatrzymania += dt;
  if (zatrzymanie <= 0) return 1;
  zatrzymanie -= dt;
  return dt > 0.04 || okno || graWspolnie() ? 1 : 0.05;
}
