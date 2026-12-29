// Moce legendarne: każdy legendarny i mityczny przedmiot ma jedną moc (p.moc), która zmienia działanie umiejętności.

const LEGENDY = { maks: 3 }; // tyle różnych mocy działa naraz, licząc od broni
const MOCE = {
  trojca: { ikona: "🔱", nazwa: "Potrójny grot", opis: "Umiejętności w jeden cel wypuszczają pociski w dwóch następnych wrogów: 45% obrażeń" },
  krag: { ikona: "🔥", nazwa: "Wypalona ziemia", opis: "Umiejętność raniąca zostawia na 3 sekundy płonący krąg: 20% ataku co chwilę" },
  piata: { ikona: "🖐️", nazwa: "Piąta pieczęć", opis: "Co piąta umiejętność zadaje podwójne obrażenia" },
  echo: { ikona: "🔔", nazwa: "Dzwon powrotu", opis: "Co szósta umiejętność od razu się odnawia" },
  zniwo: { ikona: "⏳", nazwa: "Klepsydra żniw", opis: "Umiejętność, która zabije wroga, odnawia się o połowę szybciej" },
  zima: { ikona: "❄️", nazwa: "Zimowe serce", opis: "Krytyczne trafienie umiejętnością zamraża wroga na sekundę" },
  wir: { ikona: "🌀", nazwa: "Taniec ostrzy", opis: "Co trzeci zwykły atak trafia wszystkich dookoła ciebie" },
  odruch: { ikona: "💫", nazwa: "Gniew opiekuna", opis: "Umiejętności bez obrażeń (tarcze, leczenie, wzmocnienia) rażą wrogów wokół: 150% ataku" },
  cien: { ikona: "👤", nazwa: "Płaszcz cienia", opis: "Przewrót zostawia cień, który po chwili wybucha: 120% ataku" },
  krew: { ikona: "🩸", nazwa: "Krwawy pakt", opis: "Gdy brakuje energii, umiejętności kosztują 4% życia (wampir płaci o 40% mniej krwi)" },
};
const zMoca = (jakosc) => jakosc === "legendarny" || jakosc === "mityczny";
const dajMoc = (p) => { if (zMoca(p.jakosc) && !MOCE[p.moc]) p.moc = losowy(Object.keys(MOCE)); return p; };
// Przedmioty zdobyte przed pojawieniem się mocy dostają je przy wczytaniu postaci.
const dolozMoce = (p) => [...Object.values(p.ekwipunek), ...p.plecak].forEach(dajMoc);
const aktywneMoce = () => [...new Set(Object.keys(MIEJSCA).map((m) => postac.ekwipunek[m]?.moc).filter((id) => MOCE[id]))].slice(0, LEGENDY.maks);
const mamMoc = (id) => Object.values(postac.ekwipunek).some((p) => p.moc === id) && aktywneMoce().includes(id);
const wierszMocy = (p) => MOCE[p.moc] && el("span", `${MOCE[p.moc].ikona} ${MOCE[p.moc].nazwa}: ${MOCE[p.moc].opis}.${Object.values(postac.ekwipunek).includes(p) && !mamMoc(p.moc) ? ` Nie działa: naraz działają ${LEGENDY.maks} moce.` : ""}`, "moc");

// ---------- Działanie ----------

const zaKrew = (cios) => bohater.energia < cios.energia && bohater.zycie > maksZycie() * 0.25 && mamMoc("krew");
// Wołane w chwili użycia. Zwraca cios, który naprawdę poleci.
function zaplacZaCios(cios) {
  const b2 = bohater;
  if (wampir()) zaplacKrwia(cios);
  else if (zaKrew(cios)) { b2.zycie -= maksZycie() * 0.04; rozprysnij(b2.x, b2.y + 1, b2.z, "krew", 10); } else b2.energia -= cios.energia;
  b2.odnowienia[cios.id] = cios.odnowienie * TURA;
  b2.ileCiosow = (b2.ileCiosow || 0) + 1;
  if (b2.ileCiosow % 6 === 0 && mamMoc("echo")) { b2.odnowienia[cios.id] = 0.3; napisNad(b2, "jeszcze raz!", "#ffd86a", 16); }
  if (!cios.mnoznik && mamMoc("odruch")) poCzasie(0.15, () => { if (b2 !== bohater || b2.martwy) return; pierscien(b2.x, b2.z, 5, "gwiazdy", 0.5); for (const w of wrogowWokol(b2.x, b2.z, 5)) zran(w, silaAtaku() * 1.5, "#ffd86a"); });
  if (cios.mnoznik && b2.ileCiosow % 5 === 0 && mamMoc("piata")) { napisNad(b2, "piąta pieczęć!", "#ffd86a", 17); return { ...cios, mnoznik: cios.mnoznik * 2 }; }
  return cios;
}
// Wołane przy pierwszym uderzeniu umiejętności.
function mocUderzenia(cios, forma, w, ile, kolor) {
  if (mamMoc("trojca") && w && ["pocisk", "luk", "skok"].includes(forma)) {
    const { uderzenia, energia, id, nazwa, ikona, opis, ogluszenie, trucizna, kruchosc, odepchniecie, rozprysk, ...sam } = cios;
    for (const n of wrogowWokol(w.x, w.z, 7).filter((x) => x !== w && widac(bohater, x)).sort((x, y) => odleglosc(x, w) - odleglosc(y, w)).slice(0, 2)) wystrzel({ cel: n, ile: ile * 0.45, styl: cios.efekt, kolor, cios: sam, kat: katDo(bohater, n) });
  }
  if (mamMoc("krag")) {
    const x = w && !w.martwy ? w.x : bohater.x, z = w && !w.martwy ? w.z : bohater.z;
    for (let i = 1; i < 6; i++) poCzasie(i * 0.6, () => { pierscien(x, z, 3, "ogien", 0.6); rozprysnij(x, miejsce.wysokosc(x, z) + 0.2, z, "ogien", 7, 3); for (const n of wrogowWokol(x, z, 3)) zran(n, silaAtaku() * 0.2, "#ff9a5a"); });
  }
}
function mocTrafienia(w, cios, krytyk) {
  if (!cios) return;
  if (w.martwy) { if (cios.id && mamMoc("zniwo")) bohater.odnowienia[cios.id] = (bohater.odnowienia[cios.id] || 0) * 0.5; return; }
  if (krytyk && !["boss", "odlamek"].includes(w.rodzaj) && !(w.odporny > 0) && mamMoc("zima")) { w.ogluszony = Math.max(w.ogluszony, 1); w.odporny = 4; przerwijZamach(w); rozprysnij(w.x, w.y + 0.8, w.z, "lod", 10); }
}
function mocZwyklego(ile) {
  if (bohater.ktory % 3 || !mamMoc("wir")) return;
  pierscien(bohater.x, bohater.z, 4.6, "wir", 0.35);
  for (const w of wrogowWokol(bohater.x, bohater.z, 4.6)) zran(w, ile, "#ffe08a");
}
function mocPrzewrotu() {
  if (!mamMoc("cien")) return;
  const { x, y, z } = bohater;
  rozprysnij(x, y + 0.8, z, "mrok", 14, 2);
  poCzasie(0.9, () => { pierscien(x, z, 3.6, "mrok", 0.5); rozprysnij(x, y + 0.8, z, "mrok", 22, 7); for (const w of wrogowWokol(x, z, 3.6)) zran(w, silaAtaku() * 1.2, "#c8a0ff"); });
}
function rysujMoce() {
  const lista = aktywneMoce();
  return lista.length ? [el("h3", `Moce legendarne (${lista.length} z ${LEGENDY.maks})`), el("div", "", "kafle", lista.map((id) => el("div", "", "kafel mam", [el("strong", `${MOCE[id].ikona} ${MOCE[id].nazwa}`), el("small", MOCE[id].opis)])))] : [];
}
