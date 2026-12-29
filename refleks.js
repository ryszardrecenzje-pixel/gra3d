// Refleks: przewrót albo tarcza użyte tuż przed ciosem. Na chwilę zwalniają czas i wzmacniają następny atak.
// Działa tylko, gdy gra człowiek: pełny automat robi uniki sam, więc nic za nie nie dostaje.

const REFLEKS = { unik: 0.26, blok: 0.45, odwet: 0.6, trwa: 4, energia: 12, przerwa: 1.5, zwolnienie: 0.55, tempo: 0.35 }; // czasy w sekundach, odwet: o ile mocniejszy jest następny atak
let zwolnienie = 0; // ile prawdziwych sekund czas będzie jeszcze płynął wolniej

function zRefleksem(blok, w) {
  const b2 = bohater;
  if (automat || czasGry < (b2.refleksOd || 0)) return;
  b2.refleksOd = czasGry + REFLEKS.przerwa; b2.odwet = czasGry + REFLEKS.trwa;
  b2.energia = Math.min(maksEnergia(), b2.energia + REFLEKS.energia);
  if (!ustawienia.bezZwolnien) zwolnienie = REFLEKS.zwolnienie;
  postac.licznik.refleks = (postac.licznik.refleks || 0) + 1;
  if (zasadaWiezy("refleks")) for (const n of wrogowie) if (!n.martwy) pokazOdsloniecie(n);
  napisNad(b2, blok ? "idealny blok!" : "idealny unik!", "#ffe08a", 23);
  pierscien(b2.x, b2.z, 3.2, blok ? "tarcza" : "swiatlo", 0.5); rozprysnij(b2.x, b2.y + 1, b2.z, "swiatlo", 16, 5); zagrajDzwiek("awans");
  if (blok && w && !w.martwy && odleglosc(w, b2) < w.r + 4) zran(w, silaAtaku(), "#ffe08a");
  sprawdzOsiagniecia();
}
// Cios trafiłby, gdyby bohater nie zaczął przed chwilą przewrotu. bylWZasiegu(p): czy z miejsca p trafiłby.
function otarcie(bylWZasiegu, w) {
  const o = bohater.odskok;
  if (o && !bohater.martwy && czasGry - o.t < REFLEKS.unik + 0.1 && bylWZasiegu({ ...bohater, x: o.x, z: o.z })) zRefleksem(false, w);
}
const idealnyBlok = () => bohater.tarcza > 0 && czasGry - (bohater.oslonaOd ?? -9) < REFLEKS.blok;
const swiezyPrzewrot = () => bohater.przewrot >= 0 && bohater.przewrot * RUCH.przewrot < REFLEKS.unik;
// Wzmacnia pierwszy atak po idealnym uniku, także taki, który trafia kilku wrogów naraz.
function odwet() {
  if (!(bohater.odwet > czasGry)) return 1;
  bohater.odwet = Math.min(bohater.odwet, czasGry + 0.35);
  return 1 + REFLEKS.odwet;
}
// We wspólnej grze czas płynie u wszystkich tak samo, więc zostaje samo wzmocnienie.
function tempoCzasu(dt) {
  if (ujecie) return UJECIE.tempo;
  if (zwolnienie <= 0) return 1;
  zwolnienie -= dt;
  return graWspolnie() || okno ? 1 : REFLEKS.tempo;
}
OSIAGNIECIA.refleks = { ikona: "⏱️", nazwa: "Mrugnięcie", opis: "Idealny unik albo blok: 25 razy", warunek: (p) => (p.licznik.refleks || 0) >= 25 };
