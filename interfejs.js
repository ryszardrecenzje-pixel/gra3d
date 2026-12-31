// Ekran gry: paski, pasek umiejętności, napisy nad głowami, minimapa i okna.

const element = (id) => document.getElementById(id);
function el(znacznik, tekst = "", klasaCss = "", dzieci = []) {
  const e = document.createElement(znacznik);
  if (tekst) e.textContent = tekst;
  if (klasaCss) e.className = klasaCss;
  e.append(...dzieci.filter(Boolean));
  return e;
}
function guzik(tekst, zrob, wylaczony = false, klasaCss = "") {
  const b2 = el("button", tekst, klasaCss);
  b2.type = "button"; b2.disabled = wylaczony; b2.onclick = zrob;
  return b2;
}

// ---------- Napisy w świecie gry ----------

let napisy = [];
const rzut = new THREE.Vector3();
// Zamienia miejsce w świecie na punkt ekranu.
function naEkran(x, y, z) {
  rzut.set(x, y, z).project(kamera);
  return rzut.z > 1 ? null : [(rzut.x + 1) / 2 * innerWidth, (1 - rzut.y) / 2 * innerHeight];
}
// ile: liczba do sumowania. Szybkie ciosy w ten sam cel łączą się w jeden napis.
function napisNad(o, tekst, kolor, rozmiar, ile = 0) {
  const stary = ile && napisy.find((n) => n.cel === o && n.ile && n.kolor === kolor && n.t < 0.3);
  if (stary) { stary.ile += ile; stary.tekst = liczba(stary.ile) + (/!$/.test(tekst) ? "!" : ""); stary.rozmiar = Math.min(34, Math.max(stary.rozmiar, rozmiar) + 1); stary.t = Math.min(stary.t, 0.08); return; }
  if (napisy.length > (ustawienia.oszczednie ? 14 : 40)) napisy.shift();
  napisy.push({ x: o.x + (Math.random() - 0.5) * 0.7, y: o.y + 1.9 * (o.skala || 1), z: o.z, tekst, kolor, rozmiar, t: 0, cel: o, ile });
}
// Miejsca zajęte przez napisy w tej klatce. Kolejny napis odsuwa się w górę, zamiast wchodzić na poprzedni.
let zajete = [];
function wolnaWysokosc(x, y, szer, wys) {
  for (let i = 0; i < 7; i++) { const q = zajete.find((k) => Math.abs(k[0] - x) < (k[2] + szer) / 2 && Math.abs(k[1] - y) < (k[3] + wys) / 2); if (!q) break; y = q[1] - (q[3] + wys) / 2 - 1; }
  zajete.push([x, y, szer, wys]);
  return y;
}
function podpis(p, tekst, x, y, kolor, rozmiar, gruby = 600) {
  rozmiar *= wielkosc();
  p.font = `${gruby} ${rozmiar}px "Segoe UI", system-ui, sans-serif`;
  p.lineWidth = 3.5; p.strokeStyle = "#120e18d0"; p.strokeText(tekst, x, y);
  p.fillStyle = kolor; p.fillText(tekst, x, y);
}
function pasek(p, x, y, s, w, u, kolor) {
  p.fillStyle = "#120e18c8"; p.fillRect(x - s / 2 - 1, y - 1, s + 2, w + 2);
  p.fillStyle = kolor; p.fillRect(x - s / 2, y, s * ogranicz(u, 0, 1), w);
}
function rysujWarstwe(dt) {
  const plotno = element("warstwa"), g = Math.min(ustawienia.oszczednie ? 1 : ustawienia.prosto ? 1.5 : 2, devicePixelRatio || 1);
  if (plotno.width !== Math.round(innerWidth * g) || plotno.height !== Math.round(innerHeight * g)) { plotno.width = Math.round(innerWidth * g); plotno.height = Math.round(innerHeight * g); }
  const p = plotno.getContext("2d");
  p.setTransform(g, 0, 0, g, 0, 0);
  p.clearRect(0, 0, innerWidth, innerHeight);
  p.textAlign = "center"; p.lineJoin = "round";
  zajete = [];
  if (miejsce.rodzaj === "kraina" && !okno) rysujStrzalke(p);
  for (const o of miejsce.sekrety || []) if (o.rodzaj === "krag" && odleglosc(o, bohater) < 16) o.kamienie.forEach((k) => { const e = naEkran(k.x, miejsce.wysokosc(k.x, k.z) + 2.5, k.z), jasny = o.znaleziony || o.kolejnosc.indexOf(k.symbol) < o.dotkniete; if (e) { p.globalAlpha = jasny ? 1 : 0.72; podpis(p, SYMBOLE[k.symbol][0], e[0], e[1], "#ffffff", jasny ? 30 : 23); p.globalAlpha = 1; } });
  for (const n of miejsce.npc) if (n.id && odleglosc(n, bohater) < 32) {
    const e = naEkran(n.x, n.y + 2.5, n.z);
    if (!e) continue;
    e[1] = wolnaWysokosc(e[0], e[1], Math.max(n.nazwa.length * 7.6, n.rola.length * 6.2) * wielkosc(), 33 * wielkosc());
    podpis(p, n.nazwa, e[0], e[1], "#a8ffb8", 14); podpis(p, n.rola, e[0], e[1] + 15 * wielkosc(), "#d8d4e4", 12, 400);
    const znak = znakNpc(n.id);
    if (znak) podpis(p, znak, e[0], e[1] - 18 + Math.sin(czasGry * 4) * 3, "#ffd24a", 32, 800);
  }
  podpiszOsoby(p); podpiszSojusznika(p); rysujPowrot(p);
  for (const n of miejsce.mieszkancy || []) if (n.dymek && odleglosc(n, bohater) < 14) { const e = naEkran(n.x, n.y + 2.3 * n.skala, n.z); if (e) podpis(p, n.dymek.tekst, e[0], e[1], "#fff8e4", 13, 500); }
  for (const b2 of miejsce.bramy) if (odleglosc(b2, bohater) < 42) { const e = naEkran(b2.x, miejsce.wysokosc(b2.x, b2.z) + 6.6, b2.z); if (e) { podpis(p, LOCHY[b2.loch].nazwa, e[0], e[1], "#ffe08a", 16); podpis(p, `loch, poziom ${poziomLochu(b2.loch)}`, e[0], e[1] + 16, "#d8d4e4", 12, 400); } }
  for (const w of miejsce.wydarzenia || []) if (odleglosc(w, bohater) < 26 && widoczne(w)) { const e = naEkran(w.x, w.y + 2.5, w.z); if (e) podpis(p, "?", e[0], e[1] + Math.sin(czasGry * 4) * 3, "#8fe0ff", 28, 800); }
  for (const l of lupy) if (l.sprzet && l.t > 0.4 && filtrLupu(l) !== "pomin" && odleglosc(l, bohater) < 16 && widoczne(l)) { const e = naEkran(l.x, miejsce.wysokosc(l.x, l.z) + 0.9, l.z); if (e) podpis(p, l.napis, e[0], e[1], l.kolor, 12); }
  // W tłumie na oszczędnej grafice nazwę ma tylko cel i herszt, bo pisanie kosztuje najwięcej z całej tej warstwy.
  const tlok = ustawienia.oszczednie && wrogowie.length > 6;
  for (const w of wrogowie) {
    if (w.martwy || w.rodzaj === "boss" && !wyprawa?.potyczka || !w.model.grupa.visible && w.przeciwnik === undefined || (w !== cel && w.stan !== "goni" && odleglosc(w, bohater) > 17)) continue;
    const e = naEkran(w.x, w.y + (w.rodzaj === "odlamek" ? 3.7 : 2.05) * w.skala, w.z);
    if (!e) continue;
    const s = w.rodzaj === "elita" ? 74 : 50, r = w.poziom - postac.poziom;
    if (w === cel || w.rodzaj !== "slaby" && w.stan === "goni" && !tlok || w.rodzaj === "elita" || w.rodzaj === "odlamek") podpis(p, `${w.nazwa} ${w.poziom} ${w.rola ? ROLE[w.rola].ikona : ""}${ikonyCech(w)}`, e[0], e[1] - 5, w === cel ? "#ffffff" : r > 4 ? "#ff7a6a" : r < -8 ? "#a8a4b8" : "#ffd8a0", 12);
    pasek(p, e[0], e[1], s, 5, w.zycie / w.maks, w.trucizna > 0 ? "#8fd84a" : w.rodzaj === "elita" ? "#ff9a3a" : "#e0483c");
  }
  for (const o of miejsce.scenki || []) if (o.dymek) { const e = naEkran(o.c1.x, o.c1.y + 2.9, o.c1.z); if (e) podpis(p, o.dymek.tekst, e[0], e[1] + (obronaObok()?.c1 === o.c1 ? 26 : 0), "#fff8e4", 14, 600); }
  const chroniony = obronaObok();
  if (chroniony) { const e = naEkran(chroniony.x, chroniony.y + (chroniony.typ === "obrona" ? 4.3 : 2.9), chroniony.z); if (e) { podpis(p, chroniony.nazwa, e[0], e[1] - 5, "#a8e4ff", 13); pasek(p, e[0], e[1], 76, 6, chroniony.zycie / chroniony.maks, "#5fc8ff"); if (chroniony.dymek) podpis(p, chroniony.dymek.tekst, e[0], e[1] - 24, "#fff8e4", 14, 500); } }
  const krysztal = miejsce.komnata?.krysztal;
  if (krysztal?.zycie > 0) { const e = naEkran(krysztal.x, 3.6, krysztal.z); if (e) { podpis(p, "Kryształ", e[0], e[1] - 5, "#a8e4ff", 13); pasek(p, e[0], e[1], 70, 6, krysztal.zycie / krysztal.maks, "#5fc8ff"); } }
  for (const x of [miejsce.portal, miejsce.portal2]) if (x?.dokad) { const e = naEkran(x.x, 3.8, x.z), o = nazwaDrogi(x.dokad); if (e) podpis(p, o, e[0], e[1], "#ffe8b0", 14); }
  if (sluga) { const e = naEkran(sluga.x, sluga.y + 2.05 * STOPNIE_SLUGI[sluga.stopien].skala, sluga.z); if (e) pasek(p, e[0], e[1], 46, 4, sluga.zycie / sluga.maks, "#5fe08a"); }
  for (const n of napisy) {
    n.t += dt;
    const e = naEkran(n.x, n.y + n.t * 1.5, n.z);
    if (!e) continue;
    p.globalAlpha = ogranicz(2.6 - n.t * 2.6, 0, 1);
    podpis(p, n.tekst, e[0], wolnaWysokosc(e[0], e[1], n.tekst.length * n.rozmiar * 0.56, n.rozmiar), n.kolor, n.rozmiar * (n.t < 0.12 ? 1.35 - n.t * 2.9 : 1), 700);
  }
  p.globalAlpha = 1;
  napisy = napisy.filter((n) => n.t < 1);
  if (iskra?.t > 0) { const g0 = iskra.model.grupa.position, e = naEkran(g0.x, g0.y + 1.1, g0.z); if (e) dymek(p, iskra.tekst, e[0], e[1] - (podopieczny ? 75 : 0)); }
}

// Strzałka przy bohaterze pokazuje najbliższy cel i odległość do niego.
function rysujStrzalke(p) {
  const mojZnak = znacznik(), cele = mojZnak ? [mojZnak] : drogowskazy(), b2 = bohater; // własny znacznik ma pierwszeństwo przed zadaniami
  if (!cele.length || b2.wWalce || lowienie) return;
  const c1 = cele.reduce((a, x) => (odleglosc(x, b2) < odleglosc(a, b2) ? x : a)), d = odleglosc(c1, b2);
  if (d < 14) return;
  const kat = katDo(b2, c1), e = naEkran(b2.x + Math.sin(kat) * 2.6, b2.y + 0.15, b2.z + Math.cos(kat) * 2.6), o = naEkran(b2.x + Math.sin(kat) * 2, b2.y + 0.15, b2.z + Math.cos(kat) * 2);
  if (!e || !o) return;
  p.save(); p.translate(e[0], e[1]); p.rotate(Math.atan2(e[1] - o[1], e[0] - o[0])); p.globalAlpha = 0.85; p.fillStyle = mojZnak ? "#7ae8ff" : "#ffd24a"; p.strokeStyle = "#17131f"; p.lineWidth = 2;
  p.beginPath(); p.moveTo(13, 0); p.lineTo(-7, -9); p.lineTo(-3, 0); p.lineTo(-7, 9); p.closePath(); p.fill(); p.stroke(); p.restore();
  podpis(p, `${Math.round(d)} m`, e[0], e[1] + 25, "#ffe9a0", 12, 600);
}
// Słowa Iskry: zawijany tekst w ramce.
function dymek(p, tekst, x, y) {
  p.font = `500 14px "Segoe UI", system-ui, sans-serif`;
  if (angielski) tekst = tlumacz(tekst); // przed podziałem na wiersze
  const wiersze = [""];
  for (const s of tekst.split(" ")) { const n = wiersze.at(-1) ? wiersze.at(-1) + " " + s : s; if (p.measureText(n).width > 230) wiersze.push(s); else wiersze[wiersze.length - 1] = n; }
  const szer = Math.max(...wiersze.map((w) => p.measureText(w).width)) + 22, wys = wiersze.length * 18 + 12, lewo = ogranicz(x - szer / 2, 6, innerWidth - szer - 6), gora = y - wys;
  p.fillStyle = "#241c38e8"; p.strokeStyle = "#ffd86a"; p.lineWidth = 1.5;
  p.beginPath(); p.roundRect(lewo, gora, szer, wys, 9); p.fill(); p.stroke();
  p.fillStyle = "#fff6d8"; wiersze.forEach((w, i) => p.fillText(w, lewo + szer / 2, gora + 20 + i * 18));
}

// ---------- Paski i przyciski ----------

const ustaw = (e, wlasnosc, wartosc) => { if (e["_" + wlasnosc] !== wartosc) { e["_" + wlasnosc] = wartosc; if (wlasnosc === "tekst") e.textContent = wartosc; else if (wlasnosc === "ukryte") e.hidden = wartosc; else e.style.setProperty(wlasnosc, wartosc); } };
let pasekCiosow = [];
function odswiezPasek() {
  const ciosy = listaCiosow();
  pasekCiosow = Array.from({ length: 10 }, (_, i) => ciosy.find((c1) => c1.id === postac.pasek[i]) || null);
  if (ciosPokazowy()) pasekCiosow[1] = ciosPokazowy();
  element("pasek").replaceChildren(...pasekCiosow.map((c1, i) => {
    const b2 = guzik("", () => nacisnijCios(c1), false, "miejsce" + (c1 ? "" : " puste"));
    b2.append(el("kbd", nazwaKlawisza("Digit" + (i + 1) % 10)), c1 ? ikonaUmiejetnosci(c1) : el("span", "", "znak"), el("i"), el("em"));
    b2.setAttribute("aria-label", c1 ? c1.nazwa : "Puste miejsce");
    if (c1) podpowiedz(b2, () => [el("div", "", "naglowek-um", [ikonaUmiejetnosci(c1), el("strong", c1.nazwa)]), el("p", opisCiosu(c1))], true);
    return b2;
  }));
  schowajOpisSieroty();
}
function odswiezHud() {
  const b2 = bohater, mz = maksZycie(), me = maksEnergia();
  ustaw(element("zycie"), "--u", (b2.zycie / mz).toFixed(3)); ustaw(element("zycie-tekst"), "tekst", `${liczba(Math.max(0, b2.zycie))} / ${liczba(mz)}`);
  ustaw(element("tarcza"), "--u", Math.min(1, b2.tarcza / mz).toFixed(3));
  ustaw(element("energia"), "--u", (wampir() ? 1 - b2.zycie / mz : b2.energia / me).toFixed(3)); ustaw(element("energia-tekst"), "tekst", wampir() ? opisGlodu() : `${Math.floor(b2.energia)} / ${Math.round(me)}`);
  ustaw(element("nauka"), "--u", (postac.doswiadczenie / progPoziomu()).toFixed(3)); ustaw(element("nauka-tekst"), "tekst", `Poziom ${postac.poziom} · ${Math.floor(postac.doswiadczenie / progPoziomu() * 100)}%`);
  ustaw(element("kim"), "tekst", `${odlozonaPostac ? "" : znakZycia(postac) + postac.imie + " · "}${nazwaSpecjalizacji()}, poziom ${postac.poziom}`); ustaw(element("zloto"), "tekst", `🪙 ${liczba(postac.zloto)}`);
  ustaw(element("m-zycie"), "tekst", b2.miksturaOd > 0 ? String(Math.ceil(b2.miksturaOd)) : `${postac.mikstury}`); ustaw(element("m-energia"), "tekst", b2.energiaOd > 0 ? String(Math.ceil(b2.energiaOd)) : `${postac.miksturyEnergii}`);
  [...element("pasek").children].forEach((e, i) => {
    const c1 = pasekCiosow[i];
    if (!c1) return;
    const od = b2.odnowienia[c1.id] || 0;
    ustaw(e, "--u", (od / (c1.odnowienie * TURA)).toFixed(2)); ustaw(e.lastChild, "tekst", od > 0 ? (od < 1 ? od.toFixed(1).replace(".", ",") : String(Math.ceil(od))) : "");
    e.classList.toggle("brak", b2.energia < c1.energia);
  });
  podswietlSploty();
  const boss = bossObok();
  ustaw(element("boss"), "ukryte", !boss);
  if (boss) { ustaw(element("boss-nazwa"), "tekst", `${boss.nazwa}, poziom ${boss.poziom} ${ikonyCech(boss)}`); ustaw(element("boss-zycie"), "--u", (boss.zycie / boss.maks).toFixed(3)); }
  const obok = okno ? null : rzeczObok();
  ustaw(element("obok"), "ukryte", !obok); odswiezPrzyciskiDomu();
  if (obok) ustaw(element("obok-tekst"), "tekst", obok.opis);
  ustaw(element("wzmocnienia"), "tekst", [...stanKrainy(), ...wzmocnieniaPostaci.map((w) => `${w.ikona} ${Math.ceil(w.zostalo)} s`), ...mojeDary().map(([id, s]) => DARY[id].ikona + (s > 1 ? "×" + s : "")), ...postac.wypite.map((w) => `${POSILKI[w.id]?.ikona || "🧪"} ${Math.ceil(w.zostalo / 60)} min`)].join("   "));
  ustaw(element("strefa"), "tekst", nazwaMiejsca() + (miejsce.rodzaj === "kraina" && !odlozonaPostac ? ` · ${opisPory()}` : ""));
  ustaw(element("jazda"), "ukryte", !postac.stajnia.length || miejsce.rodzaj !== "kraina"); if (siedziNa || postac.stajnia.length) ustaw(element("jazda-znak"), "tekst", WIERZCHOWCE[maWierzchowca(postac.wierzchowiec) ? postac.wierzchowiec : postac.stajnia[0]].ikona);
  element("przycisk-czat").hidden = !wspolna;
  element("przycisk-auto").setAttribute("aria-pressed", automat || autoAtak); ustaw(element("auto-znak"), "tekst", autoAtak ? "🎯" : "🤖"); ustaw(element("auto-nazwa"), "tekst", automat ? "Auto: cała gra" : autoAtak ? "Auto: atak" : "Auto"); element("przycisk-powrot").setAttribute("aria-pressed", Boolean(powrot)); ustaw(element("przycisk-powrot"), "ukryte", Boolean(wyprawa?.krater)); ustaw(element("przycisk-wspolna"), "ukryte", Boolean(wyprawa?.krater)); element("przycisk-wspolna").setAttribute("aria-pressed", Boolean(wspolna)); // podświetlony, gdy gramy razem
  odswiezRade();
  ustaw(element("kropka-sezon"), "ukryte", !czekaPowrot() && !czekaSezon());
  ustaw(element("kropka-postac"), "ukryte", !postac.punkty); ustaw(element("kropka-rozwoj"), "ukryte", !(UMIEJETNOSCI[postac.klasa].slice(0, 4).some((_, i) => mozliwaSpecjalizacja(i)) || wolneTalenty() > 0 && Object.keys(TALENTY).some(talentDostepny)));
  const bomba = wybranaBomba(), oB = b2.odnowienia.bomba || 0;
  ustaw(element("bomba"), "ukryte", !bomba); if (bomba) { ustaw(element("bomba-znak"), "tekst", BOMBY[bomba].ikona); ustaw(element("m-bomba"), "tekst", oB > 0 ? String(Math.ceil(oB)) : String(postac.bomby[bomba])); } ustaw(element("kropka-umiejetnosci"), "ukryte", !postac.punktyUmiejetnosci);
}
function nazwaMiejsca() {
  if (wyprawa?.otchlan) return `Otchłań, piętro ${pietro()} ${wyprawa.otchlan.utrudnienia.map((id) => UTRUDNIENIA[id].ikona).join("")}`;
  if (wyprawa?.tytan) return `Legowisko: ${PRZECIWNICY[wyprawa.tytan].nazwa}`;
  if (wyprawa?.wyzwanie) return `Wyzwanie dnia: komnata ${wyprawa.komnata + 1} z ${WYZWANIE.komnaty}`;
  if (wyprawa?.jaskinia) return "Ukryta jaskinia";
  if (wyprawa?.krater) return "Piwnica pod kraterem";
  if (wyprawa?.tydzien) return `Loch tygodnia ${wyprawa.tydzien.zasady.map((id) => ZASADY_TYGODNIA[id].ikona).join("")}: piętro ${wyprawa.komnata + 1} z ${ileKomnat()}`;
  if (wyprawa?.potyczka) return nazwaPotyczki();
  if (wyprawa?.weekend) return `🌘 Boss weekendu: ${Math.max(0, Math.ceil(WEEKEND.limit - wyprawa.weekend.czas))} s, rany: ${wyprawa.weekend.rany}`;
  if (wyprawa?.wieza) return `🗼 Wieża, piętro ${wyprawa.wieza.nr} ${wyprawa.wieza.zasady.map((id) => opisZasady(id).ikona).join("")} ${Math.round(wyprawa.wieza.czas)} s`;
  if (wyprawa?.rajd) return `🐉 Rajd, ${LOCHY[wyprawa.loch].nazwa}: piętro ${wyprawa.komnata + 1} z ${RAJD.komnaty}`;
  if (wyprawa?.pojedynek) return `Pojedynek: ${wyprawa.pojedynek.imie}`;
  if (wyprawa) return `${wyprawa.koszmar ? `😈 Koszmar ${wyprawa.koszmar}: ` : ""}${LOCHY[wyprawa.loch].nazwa}, ${ROZMIARY[wyprawa.rozmiar].nazwa.toLowerCase()}: ${wyprawa.tajny && !wyprawa.czekaTajny ? "ukryta komnata" : `piętro ${wyprawa.komnata + 1} z ${ROZMIARY[wyprawa.rozmiar].komnaty}`}`;
  if (miejsce.pokoje) return `${wSiedzibie() ? miejsce.cudzy.imie : miejsce.cudzy ? `Dom gracza ${miejsce.cudzy.imie}` : "Twój dom"}: ${nazwaPokoju(pokojW(bohater.x, bohater.z)[0])}`;
  if (wWiosce(bohater.x, bohater.z)) return `${WIOSKI[miejsce.kraina]} (bezpieczna osada)`;
  if (wBezpiecznym()) return `${MIASTA[miejsce.kraina]} (bezpieczne miasto)`;
  const s = miejsce.strefy.find((x) => odleglosc(x, bohater) < SWIAT.strefa + 4);
  return s ? `${LOCHY[s.id].nazwa}, poziom ${s.poziom}–${s.poziom + 4}` : `${KRAINY[miejsce.kraina]}: dzicz`;
}

const BARWY_MAPY = { poludnie: "#5f8a42", polnoc: "#c8d6e0", zaswiaty: "#7a6a90", gwiazdy: "#30346a", glebia: "#2a7a84", wyspy: "#7fae5e" };
// Plan piętra: jasne to, co odkryte, a z kupioną mapą także zarys reszty.
let plotnoPlanu = null;
function rysujPlanLabiryntu(p, rozmiar, skala, X, Z, opisy) {
  const { plan, plotno, rozmiar: bok } = miejsce.mgla, kreski = (q, kolor, lista) => { q.strokeStyle = kolor; q.lineCap = "round"; for (const [x1, z1, x2, z2, r] of lista) { q.lineWidth = r * 2 * skala; q.beginPath(); q.moveTo(X(x1), Z(z1)); q.lineTo(X(x2) + 0.01, Z(z2)); q.stroke(); } };
  if (wyprawa.mapa) kreski(p, "#443d55", plan.odc);
  plotnoPlanu ||= el("canvas");
  if (plotnoPlanu.width !== rozmiar * 2 || plotnoPlanu.height !== rozmiar * 2) plotnoPlanu.width = plotnoPlanu.height = rozmiar * 2;
  const q = plotnoPlanu.getContext("2d");
  q.setTransform(2, 0, 0, 2, 0, 0); q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, rozmiar, rozmiar);
  kreski(q, barwa(LOCHY[wyprawa.loch].podloga, "#ffffff", 0.12).getStyle(), miejsce.odcinki);
  q.globalCompositeOperation = "destination-in"; q.drawImage(plotno, X(-bok / 2), Z(-bok / 2), bok * skala, bok * skala);
  p.drawImage(plotnoPlanu, 0, 0, rozmiar, rozmiar);
  const { koniec, start, ukryta } = plan;
  podpis(p, "🚩", X(start.x), Z(start.z) + 5, "#ffffff", opisy ? 15 : 11);
  if (!miejsce.portal && (wyprawa.mapa || koniec.odkryta)) podpis(p, "🚪", X(koniec.x), Z(koniec.z) + 6, "#ffffff", opisy ? 20 : 14);
  { const z = miejsce.zagadka; if (z?.widziana && !z.skrzynia.otwarta) podpis(p, z.otwarta ? "🔓" : "🔒", X(z.x), Z(z.z) + 5, "#ffffff", opisy ? 17 : 12); }
  for (const q1 of miejsce.pily || []) if (odkryte(q1)) podpis(p, "✳", X(q1.x), Z(q1.z) + 5, "#ffb0a0", opisy ? 15 : 11, 800);
  if (ukryta?.podpowiedz && !ukryta.otwarta) podpis(p, "?", X(ukryta.sciana.x), Z(ukryta.sciana.z) + 5, "#ffd86a", opisy ? 18 : 13, 800);
}
function rysujMape(plotno, rozmiar, skala, srodek, opisy) {
  const p = plotno.getContext("2d"), g = 2, X = (x) => rozmiar / 2 + (x - srodek.x) * skala, Z = (z) => rozmiar / 2 + (z - srodek.z) * skala;
  if (plotno.width !== rozmiar * g) plotno.width = plotno.height = rozmiar * g;
  p.setTransform(g, 0, 0, g, 0, 0);
  const kolo = (x, z, r, kolor) => { p.fillStyle = kolor; p.beginPath(); p.arc(X(x), Z(z), r, 0, 7); p.fill(); };
  p.fillStyle = "#17131f"; p.fillRect(0, 0, rozmiar, rozmiar);
  const znane = (o) => wyprawa?.mapa || odkryte(o);
  if (miejsce.pokoje) rysujPlanDomu(p, X, Z, skala, opisy);
  else if (miejsce.mgla) rysujPlanLabiryntu(p, rozmiar, skala, X, Z, opisy);
  else if (miejsce.odcinki) { p.strokeStyle = LOCHY[wyprawa.loch].podloga; p.lineCap = "round"; for (const [x1, z1, x2, z2, r] of miejsce.odcinki) { p.lineWidth = r * 2 * skala; p.beginPath(); p.moveTo(X(x1), Z(z1)); p.lineTo(X(x2) + 0.01, Z(z2)); p.stroke(); } }
  else if (miejsce.wyspy) rysujWyspyNaMapie(p, X, Z, skala);
  else kolo(0, 0, miejsce.granica * skala, BARWY_MAPY[miejsce.kraina]);
  rysujDodatekNaMapie(p, X, Z, skala);
  p.strokeStyle = "#b89a6a"; p.lineWidth = Math.max(2, 4 * skala);
  for (const s of miejsce.strefy) { p.beginPath(); p.moveTo(X(0), Z(0)); p.lineTo(X(s.x), Z(s.z)); p.stroke(); }
  for (const s of miejsce.strefy) kolo(s.x, s.z, SWIAT.strefa * skala, LOCHY[s.id].podloga);
  if (!wyprawa && !miejsce.pokoje) kolo(0, 0, SWIAT.miasto * skala * 0.75, "#b0a89c");
  p.textAlign = "center"; p.lineJoin = "round";
  if (miejsce.rodzaj === "kraina" && naMapie("wody")) rysujWodyNaMapie(p, X, Z, skala, opisy);
  if (naMapie("lochy") || wyprawa) for (const b2 of miejsce.bramy) kolo(b2.x, b2.z, opisy ? 5 : 3.5, "#ffe08a");
  for (const w of miejsce.wydarzenia || []) if (znane(w)) kolo(w.x, w.z, opisy ? 4 : 3, "#8fe0ff");
  if (naMapie("ludzie") || wyprawa) for (const n of miejsce.npc) if (n.id) kolo(n.x, n.z, opisy ? 3 : 2.5, "#7dff9a");
  for (const w of wrogowie) if (!w.martwy && !w.schowany && !opisy) kolo(w.x, w.z, ["boss", "elita", "odlamek"].includes(w.rodzaj) ? 3.5 : 2, w.rodzaj === "odlamek" ? "#c08aff" : "#ff5a4a");
  if (opisy && naMapie("lochy")) for (const s of miejsce.strefy) etykieta(X(s.x), Z(s.z), [[LOCHY[s.id].nazwa, "#ffffff", 13], [`poziom ${s.poziom}${postac.ukonczone[s.id] ? " ✔" : ""}`, s.poziom > postac.poziom + 3 ? "#ff9a8a" : "#a8ffb8", 12]], 8);
  if (opisy && !wyprawa && !miejsce.pokoje) etykieta(X(0), Z(0) + 20, [[MIASTA[miejsce.kraina], "#ffffff", 13]], 9);
  { const o = wioska(); if (o) { if (!opisy) kolo(o.x, o.z, o.r * skala * 0.75, "#b0a89c"); podpis(p, "🏘️", X(o.x), Z(o.z) + 6, "#ffffff", opisy ? 20 : 14); if (opisy) etykieta(X(o.x), Z(o.z) + 20, [[WIOSKI[miejsce.kraina], "#ffffff", 13]], 7); } if (miejsce.wolanie) podpis(p, "🆘", X(miejsce.wolanie.x), Z(miejsce.wolanie.z) - 8, "#ffffff", opisy ? 18 : 14); }
  for (const o of osobyObok()) { kolo(o.x, o.z, opisy ? 6 : 4.5, "#17131f"); kolo(o.x, o.z, opisy ? 5 : 3.5, WSPOLNA.kolory[o.nr]); if (opisy) podpis(p, o.imie, X(o.x), Z(o.z) - 8, WSPOLNA.kolory[o.nr], 13); }
  for (const x of [miejsce.portal, miejsce.portal2]) if (x) kolo(x.x, x.z, 4, "#ffffff");
  if (miejsce.rajd) for (const x of [...miejsce.rajd.plyty.filter((p) => p.czynna), ...miejsce.rajd.kola]) kolo(x.x, x.z, 6, "#ffd24a");
  // Drogowskazy: gdy cel jest poza minimapą, gwiazdka stoi na jej brzegu.
  if (!wyprawa && !miejsce.pokoje && naMapie("zadania")) for (const c1 of drogowskazy()) { const dx = (c1.x - srodek.x) * skala, dz = (c1.z - srodek.z) * skala, d = Math.hypot(dx, dz), m = opisy ? 1 : Math.min(1, (rozmiar / 2 - 9) / (d || 1)); podpis(p, "★", rozmiar / 2 + dx * m, rozmiar / 2 + dz * m + 5, "#ffd24a", opisy ? 20 : 15, 800); }
  { const z = miejsce.zdarzenie; if (z && z.widziane && !z.koniec) { const o = z.wrog || z; if (!z.wrog || !z.wrog.martwy) podpis(p, ZDARZENIA[z.rodzaj].ikona, X(o.x), Z(o.z) + 5, "#ffffff", opisy ? 17 : 13); } }
  if (miejsce.przygoda) rysujPrzygodeNaMapie(p, X, Z, opisy);
  for (const k of miejsce.pochodnia?.koksowniki || []) if (k.pali && odkryte(k)) podpis(p, "🔥", X(k.x), Z(k.z) + 5, "#ffffff", opisy ? 17 : 12);
  if (miejsce.rodzaj === "kraina") { znakiDodatkuNaMapie(p, X, Z, opisy); rysujOdkryciaNaMapie(p, X, Z, opisy); rysujRuinyNaMapie(p, X, Z, opisy); if (naMapie("zadania")) rysujRubiezeNaMapie(p, X, Z, opisy); }
  if (!opisy && miejsce.wspomnienie && odleglosc(miejsce.wspomnienie, bohater) < 45) kolo(miejsce.wspomnienie.x, miejsce.wspomnienie.z, 3.5, "#fff6d0");
  if (!wyprawa && !miejsce.pokoje) {
    const o1 = dzialka(), b1 = znakBossaSwiata();
    if (o1 && !odlozonaPostac) podpis(p, mamDom() ? "🏡" : "🪧", X(o1.x), Z(o1.z) + 5, "#ffffff", opisy ? 17 : 13);
    if (b1) { podpis(p, "👹", X(b1.x), Z(b1.z) + 6, "#ffffff", opisy ? 22 : 16); if (opisy) etykieta(X(b1.x), Z(b1.z) + 19, [[b1.opis, "#ffb0a0", 12]], 6); }
    if (naMapie("miejsca")) for (const o of miejsce.sekrety || []) if (o.znaleziony) podpis(p, { skrzynia: "🎁", krag: "🗿", jaskinia: "🕳️" }[o.rodzaj], X(o.x), Z(o.z) + 5, "#ffffff", opisy ? 15 : 12);
    if (!opisy) for (const z of miejsce.zbiory || []) if (widacZbior(z) && odleglosc(z, bohater) < 60) kolo(z.x, z.z, 2, { ziele: "#a8ff7a", ruda: "#e0a070", krysztal: "#8ad8ff", kwiatNocy: "#c8a0ff" }[z.rodzaj]);
    const m = postac.mapaSkarbu;
    if (m?.kraina === miejsce.kraina && !odlozonaPostac) { p.strokeStyle = "#ff5a4a"; p.lineWidth = 2; p.setLineDash([5, 4]); p.beginPath(); p.arc(X(m.bx), Z(m.bz), 18 * skala, 0, 7); if (!m.widziany) p.stroke(); p.setLineDash([]); const [sx, sz] = m.widziany ? [m.x, m.z] : [m.bx, m.bz]; podpis(p, m.widziany ? "✖" : "?", X(sx), Z(sz) + 6, "#ff5a4a", opisy ? 20 : 15, 800); }
  }
  for (const s of skrzynie()) if (!s.otwarta && znane(s)) kolo(s.x, s.z, 3.5, "#ffd24a");
  if (opisy) rysujEtykiety(p, rozmiar);
  rysujZnacznik(p, rozmiar, skala, srodek, opisy);
  // Strzałka pokazuje, w którą stronę patrzy kamera, więc obraca się razem z nią. Tak chciał użytkownik.
  p.save(); p.translate(X(bohater.x), Z(bohater.z)); p.rotate(-widok.kat); p.fillStyle = "#ffffff"; p.strokeStyle = "#17131f"; p.lineWidth = 1.5; p.beginPath(); p.moveTo(0, -8); p.lineTo(5, 6); p.lineTo(0, 3); p.lineTo(-5, 6); p.closePath(); p.fill(); p.stroke(); p.restore();
}

function odswiezZadania() {
  const lista = [], z = odlozonaPostac || wyprawa?.krater ? null : obecneZadanie();
  if (z) {
    lista.push(el("strong", z.nazwa));
    if (!zadaniePrzyjete()) lista.push(el("span", krainaLochu(z.strefa) === postac.kraina ? "Porozmawiaj z sołtys Bogną (!)" : `Popłyń z przewoźnikiem: ${MIASTA[krainaLochu(z.strefa)]}`));
    else if (zadanieGotowe()) lista.push(el("span", "Gotowe! Wróć do sołtys Bogny", "gotowe"));
    else z.cele.forEach((c2, i) => lista.push(el("span", `${nazwaCelu(c2)}: ${postac.postep.ile[i]} / ${c2.ile}`, postac.postep.ile[i] >= c2.ile ? "gotowe" : "")));
  }
  if (miejsce?.przygoda && !miejsce.przygoda.koniec) { const r = RODZAJE_PRZYGOD[miejsce.przygoda.rodzaj]; lista.unshift(el("strong", `${r.ikona} ${r.nazwa}`), el("span", `${r.co}: ${stanPrzygody()}`)); }
  lista.unshift(...wierszeLochu(), ...wierszeOdkryc(), ...wierszeRubiezy());
  const q = postac.zlecenie;
  if (q && !odlozonaPostac) lista.push(el("strong", "Zlecenie Sawy"), el("span", q.ile >= q.cel.ile ? "Gotowe! Odbierz nagrodę" : `${nazwaCelu(q.cel)}: ${q.ile} / ${q.cel.ile}${q.zostalo ? ` · ${Math.ceil(q.zostalo)} s` : ""}`, q.ile >= q.cel.ile ? "gotowe" : ""));
  if (!odlozonaPostac) for (const id of Object.keys(postac.watki)) if (watekPrzyjety(id)) { const e = etapWatku(id); lista.push(el("strong", WATKI[id].nazwa)); if (watekGotowy(id)) lista.push(el("span", `Wróć: ${dajacyWatek(id).nazwa}`, "gotowe")); else e.cele.forEach((c2, i) => lista.push(el("span", `${nazwaCelu(c2)}: ${postac.watki[id].ile[i] || 0} / ${c2.ile}${krainaLochu(c2.co) !== postac.kraina ? ` (${MIASTA[krainaLochu(c2.co)]})` : ""}`))); }
  lista.push(...wierszeRozdzialow());
  if (postac.frakcja && !odlozonaPostac && !wyprawa?.krater) { const f = mojaFrakcja(), gotowe = zadanieFrakcjiGotowe(); lista.push(el("strong", `${f.ikona} ${f.nazwa}`), el("span", gotowe ? `Gotowe! Wróć: ${f.kto}` : `${ZADANIA_FRAKCJI[rodzajZadaniaFrakcji()].opis}: ${postac.frakcja.ile} / ${celFrakcji()}`, gotowe ? "gotowe" : "")); }
  element("sledzone").replaceChildren(...lista);
}

function dziennik(tekst, kolor = "#e8e4f0") {
  const w = el("p", tekst), d = element("dziennik");
  if (["#ff9a8a", "#ff6a5a", "#ff8a8a"].includes(kolor)) w.className = "wazne";
  w.style.color = kolor || "#e8e4f0";
  d.append(w);
  while (d.children.length > 6) d.firstChild.remove();
  setTimeout(() => w.remove(), 7000);
}
let zegarOgloszenia = 0;
function oglos(tytul, opis) {
  const o = element("ogloszenie");
  o.replaceChildren(el("strong", tytul), el("span", opis));
  o.classList.remove("widac"); void o.offsetWidth; o.classList.add("widac");
  clearTimeout(zegarOgloszenia);
  zegarOgloszenia = setTimeout(() => o.classList.remove("widac"), 3600);
}

// ---------- Podpowiedzi ----------

// Mysz: opis po najechaniu. Palec: rzeczy pokazują opis przy stuknięciu, a czary (dwa = true) dopiero przy podwójnym, żeby nie zasłaniał walki.
let palcem = false, opisCzyj = null, opisZegar = 0, ostatnieStukniecie = { klucz: "", t: 0 };
function schowajOpis() { element("podpowiedz").hidden = true; opisCzyj = null; clearTimeout(opisZegar); }
// Przycisk mógł zniknąć razem z odświeżonym paskiem albo oknem. Wtedy nikt już nie zgłosi, że mysz z niego zjechała.
const schowajOpisSieroty = () => { if (opisCzyj && !opisCzyj.isConnected) schowajOpis(); };
document.addEventListener("pointerdown", schowajOpis, true);
// Telefon po stuknięciu udaje też mysz, więc pamiętamy, co naprawdę dotyka ekranu.
for (const n of ["pointerover", "pointerdown"]) document.addEventListener(n, (z) => { palcem = z.pointerType === "touch"; }, true);
function podpowiedz(e, tresc, dwa = false) {
  const pokaz = () => {
    const d = element("podpowiedz"), r = e.getBoundingClientRect();
    d.replaceChildren(...tresc().filter(Boolean)); d.hidden = false;
    d.style.left = ogranicz(r.left + r.width / 2 - d.offsetWidth / 2, 8, innerWidth - d.offsetWidth - 8) + "px";
    d.style.top = (r.top - d.offsetHeight - 8 > 4 ? r.top - d.offsetHeight - 8 : Math.min(innerHeight - d.offsetHeight - 6, r.bottom + 8)) + "px";
    clearTimeout(opisZegar); opisCzyj = palcem ? null : e;
    if (palcem) opisZegar = setTimeout(schowajOpis, dwa ? 5000 : 9000);
  };
  e.onmouseenter = e.onfocus = () => { if (!dwa || !palcem) pokaz(); };
  e.onmouseleave = e.onblur = () => { if (!dwa || !palcem) schowajOpis(); };
  if (dwa) e.addEventListener("pointerdown", () => {
    if (!palcem) return;
    const klucz = e.getAttribute("aria-label") || "", teraz = performance.now(), drugie = ostatnieStukniecie.klucz === klucz && teraz - ostatnieStukniecie.t < 400;
    ostatnieStukniecie = { klucz, t: drugie ? 0 : teraz };
    if (drugie) pokaz();
  });
}

// ---------- Okna ----------

let okno = null; // nazwa otwartego okna; wtedy gra stoi
const OKNA = {
  postac: ["Postać", "C", () => [...rysujPostac(), ...rysujOdmienca(), ...rysujWampira(), ...rysujMojeDary(), ...rysujMoce()]], rozwoj: ["Rozwój", "L", rysujRozwoj], ekwipunek: ["Ekwipunek", "I", rysujEkwipunek], umiejetnosci: ["Umiejętności", "K", rysujUmiejetnosci], zestawy: ["Zestawy", "Z", rysujStyle],
  mapa: ["Mapa", "M", rysujOknoMapy], bestiariusz: ["Bestiariusz", "B", rysujBestiariusz], pupil: ["Pupil", "P", () => [...rysujBestie(), ...rysujPupila()]], skrzynia: ["Skrzynia", "", rysujSkrzynie], cele: ["Cele", "", rysujCele], wyglad: ["Wygląd", "", rysujWyglad], sezon: ["Nagrody", "J", rysujSezon], ranking: ["Gracze", "", rysujRanking], osiagniecia: ["Osiągnięcia", "O", rysujOsiagniecia], niebo: ["Niebo", "N", rysujNiebo], ustawienia: ["Ustawienia i pomoc", "Esc", rysujUstawienia],
};
function otworzOkno(nazwa) {
  if (okno === nazwa) return zamknijOkno();
  okno = nazwa; miejsceKucia = "kowal";
  odswiezOkno();
  element("okno").focus();
}
function odswiezOkno(przewin = false) {
  const [tytul, , rysuj] = OKNA[okno], tresc = element("okno-tresc"), y = tresc.scrollTop;
  element("okno-tytul").textContent = tytul;
  element("okno-karty").replaceChildren(...rysujKarty());
  tresc.replaceChildren(...[opisPierwszegoRazu(okno), ...rysuj()].filter(Boolean));
  tresc.scrollTop = przewin ? 0 : y;
  element("okno-akcje").replaceChildren(); delete element("okno-akcje").dataset.strony;
  element("zaslona").hidden = false; element("podpowiedz").hidden = true;
}
// Odpowiedzi w rozmowie wybiera się cyframi: najpierw przyciski na dole, potem te w treści, a 0 zamyka. Gdy jest ich więcej niż 9, strzałki w bok przenoszą numery na następne. Numer rysuje styl (data-nr), więc napis przycisku się nie zmienia.
let stronaCyfr = 0, cyfryOd = 0; // okno, które otwiera się samo, przez sekundę nie słucha cyfr, bo gracz może właśnie rzucać umiejętność
function numerujWybory(krok = 0) {
  if (!wGrze) return;
  const dol = [...element("okno-akcje").querySelectorAll("button")], zamyka = dol.find((b2) => b2.onclick === zamknijOkno);
  const lista = [...dol.filter((b2) => b2 !== zamyka), ...element("okno-tresc").querySelectorAll("button")].filter((b2) => !b2.querySelector("kbd") && b2.checkVisibility());
  for (const b2 of dol.concat(lista)) delete b2.dataset.nr;
  const ostatnia = Math.max(0, Math.ceil(lista.length / 9) - 1);
  stronaCyfr = ogranicz(stronaCyfr + krok, 0, ostatnia);
  const teraz = lista.slice(stronaCyfr * 9, stronaCyfr * 9 + 9);
  teraz.forEach((b2, i) => { b2.dataset.nr = i + 1; });
  if (ostatnia) element("okno-akcje").dataset.strony = `← → kolejne cyfry (${stronaCyfr + 1} z ${ostatnia + 1})`; else delete element("okno-akcje").dataset.strony;
  if (krok) teraz[0]?.scrollIntoView({ block: "nearest" });
  if (zamyka) zamyka.dataset.nr = 0;
}
function wybierzCyfra(nr) { if (performance.now() >= cyfryOd) element("okno").querySelector(`button[data-nr="${nr}"]`)?.click(); }
let tytulRozmowy = "";
function pokazRozmowe(tytul, tresc, przyciski) {
  const ta_sama = okno === "rozmowa" && tytulRozmowy === tytul, y = element("okno-tresc").scrollTop;
  tresc = slowaDoOdmienca(tytul, tresc, ta_sama);
  if (!okno && performance.now() - nacisnietoE > 500) cyfryOd = performance.now() + 1000;
  okno = "rozmowa"; tytulRozmowy = tytul;
  if (tytul !== TYTULY_KUCIA[miejsceKucia]) miejsceKucia = "kowal";
  element("okno-tytul").textContent = tytul;
  element("okno-karty").replaceChildren();
  element("okno-tresc").replaceChildren(...tresc.filter(Boolean).map((t) => (typeof t === "string" ? el("p", t) : t)));
  element("okno-akcje").replaceChildren(...przyciski.map(([t, zrob, wyl]) => guzik(t, zrob, wyl, "glowny")), guzik("Zamknij", zamknijOkno));
  element("zaslona").hidden = false; element("podpowiedz").hidden = true;
  if (!ta_sama) stronaCyfr = 0;
  numerujWybory();
  if (ta_sama) element("okno-tresc").scrollTop = y; else { element("okno-tresc").scrollTop = 0; element("okno").focus(); }
}
function zamknijOkno() {
  if (przejeta) return; // gra działa w innej karcie
  if (bohater?.martwy && !graWspolnie()) return;
  okno = null; miejsceKucia = "kowal"; czekaNaKlawisz = null; otwartyFiltr = false;
  element("zaslona").hidden = true; element("podpowiedz").hidden = true;
  zapiszGre();
}
const poZmianie = () => { przeliczPostac(); bohater.zycie = Math.min(bohater.zycie, maksZycie()); odswiezPasek(); sprawdzOsiagniecia(); zapiszGre(); if (OKNA[okno]) odswiezOkno(); };

// ---------- Ile punktów naraz ----------

const KROKI = [1, 5, 10, 50, "maks"];
const ileNaraz = (wolne) => (ustawienia.krok === "maks" ? wolne : Math.min(wolne, ustawienia.krok || 1));
function rzadKrokow() {
  return el("div", "", "wybor", [el("span", "Naraz:"), ...KROKI.map((k) => { const b2 = guzik(k === "maks" ? "Wszystkie" : "×" + k, () => { ustawienia.krok = k; zapiszKonto(); odswiezOkno(); }); b2.setAttribute("aria-pressed", (ustawienia.krok || 1) === k); return b2; })]);
}

function rysujPostac() {
  const p = postac, staty = el("div", "", "statystyki"), poch = el("dl", "", "pochodne");
  const { zalecane } = ROZDANIE[p.klasa], polecana = polecanaStatystyka(); // zalecane na górze listy
  for (const id of [...zalecane, ...Object.keys(OPISY_STATYSTYK).filter((x) => !zalecane.includes(x))]) {
    const o = OPISY_STATYSTYK[id], premie = statystyka(id) - p.statystyki[id];
    staty.append(el("div", "", "statystyka" + (id === polecana ? " polecana" : ""), [el("strong", o.nazwa, "", id === polecana ? [el("em", " ⭐ polecana teraz")] : zalecane.includes(id) ? [el("em", " (zalecane)")] : []), el("span", `${p.statystyki[id]}${premie ? ` + ${Math.round(premie)}` : ""}`), el("small", id === "kondycja" && wampir() ? "umiejętności kosztują mniej krwi" : o.opis), guzik(`+${ileNaraz(p.punkty) || 1}`, () => { const n = ileNaraz(p.punkty); p.statystyki[id] += n; p.punkty -= n; poZmianie(); }, !p.punkty)]));
  }
  for (const [n, w] of opisPochodnych()) poch.append(el("dt", n), el("dd", w));

  const imie = el("input"); imie.type = "text"; imie.maxLength = 18; imie.value = p.imie; imie.onchange = () => { p.imie = imie.value.trim() || losowy(IMIONA); imie.value = p.imie; zapiszGre(); odswiezOkno(); };
  return [el("div", "", "postac-uklad", [rysujKarte(), el("div", "", "", [odlozonaPostac ? null : el("label", "", "przelacznik", [el("span", "Imię postaci"), imie]), el("p", `Punkty statystyk do rozdania: ${p.punkty}`, p.punkty ? "nagroda" : "ciche"), el("div", "", "rzad", [rzadKrokow(), guzik("Rozdaj automatycznie", () => { rozdajAutomatycznie(); poZmianie(); }, !p.punkty, "glowny")]), el("p", `Podział automatyczny (${odmien(klasa().nazwa)}): ${Object.entries(ROZDANIE[p.klasa].udzial).map(([id, ile]) => `${OPISY_STATYSTYK[id].nazwa} ${ile}%`).join(", ")}.`, "ciche"), staty, el("h3", "Z czego to wynika"), poch, el("p", `Szansa na krytyk powyżej ${procent(krzywaKrytyka().prog)} rośnie coraz wolniej i nie przekroczy ${procent(krzywaKrytyka().granica)}${p.klasa === "zabojca" ? " (najwięcej ze wszystkich klas)" : ""}. Nadwyżka nie przepada: wzmacnia same krytyki.`, "ciche")])])];
}

// ---------- Sprzęt ----------

function kartaRzeczy(p) {
  const w = el("div", "", "karta-rzeczy j-" + p.jakosc), zestaw = p.zestaw ? ZESTAWY[p.zestaw] : null, ile = zestaw ? czesciZestawu()[p.zestaw] || 0 : 0;
  w.append(ikonaSprzetu(p.typ === "krotkiLuk" ? "luk" : p.typ, wzor(p).miejsce, p.jakosc), el("div", "", "", [el("strong", tytulPrzedmiotu(p)), el("small", `${JAKOSCI[p.jakosc].nazwa}, ${MIEJSCA[wzor(p).miejsce].toLowerCase()}, ranga ${p.stopien}`), el("span", opisPremii(premieRazem(p))), Object.keys(p.efekty).length ? el("span", opisEfektow(p), "efekt") : null, wierszMocy(p) || null, p.runy?.length ? el("span", "◆ " + p.runy.map((id) => opisRuny(id, p.stopien)).join(", "), "efekt") : null, opisKunsztu(p),
    zestaw ? el("small", `◈ ${zestaw.nazwa} (${ile} cz.): ` + Object.entries(zestaw.progi).map(([n, x]) => `${ile >= n ? "✔" : ""}${n} cz. ${x.opis}`).join("; ")) : null]));
  return w;
}
function porownanie(p) {
  if (postac.ekwipunek[wzor(p).miejsce] === p) return null;
  const x = ocenaZamiany(p), s = (Math.abs(x) * 100).toFixed(1).replace(".", ",") + "%";
  return x > 0.004 ? el("p", `▲ Lepszy o ${s}`, "stac") : x < -0.004 ? el("p", `▼ Słabszy o ${s}`, "brak") : el("p", "= Podobny", "ciche");
}
function kafelek(p, akcja, zrob) {
  const b2 = el("button", "", "rzecz j-" + p.jakosc, [ikonaSprzetu(p.typ, wzor(p).miejsce, p.jakosc)]);
  b2.type = "button"; b2.onclick = zrob; b2.setAttribute("aria-label", `${tytulPrzedmiotu(p)}. ${akcja}`);
  if (p.hart) b2.append(el("em", "+" + p.hart));
  if (p.blokada) b2.append(el("i", "🔒"));
  if (postac.plecak.includes(p) && ocenaZamiany(p) > 0.004) b2.append(el("b", "▲"));
  podpowiedz(b2, () => [kartaRzeczy(p), porownanie(p), el("p", p.blokada ? "Zablokowany" : akcja, "ciche")]);
  return b2;
}
// Rozbieranie wielu rzeczy naraz: u kowala i w ekwipunku. odswiez: co narysować po zmianie.
let zaznaczone = new Set(), pewnyRozbiorki = false, rozbieramWiele = false;
const cennaRzecz = (p) => KOLEJNOSC_JAKOSCI.indexOf(p.jakosc) >= KOLEJNOSC_JAKOSCI.indexOf("epicki") || p.hart > 0 || p.runy?.length > 0;
function zyskZRozbiorki(lista) {
  const z = {};
  for (const p of lista) for (const [id, ile] of Object.entries(odzyskZ(p))) z[id] = (z[id] || 0) + ile;
  return Object.entries(z).filter(([id]) => MATERIALY[id]);
}
function rozbieranieWielu(odswiez) {
  const wolne = postac.plecak.filter((p) => !p.blokada), grupa = (f) => wolne.filter(f);
  zaznaczone = new Set(wolne.filter((p) => zaznaczone.has(p)));
  if (!postac.plecak.length) return [el("p", "Plecak jest pusty.", "ciche")];
  const po = () => { pewnyRozbiorki = false; odswiez(); }, szybkie = el("div", "", "wybor");
  // Kafel grupy zaznacza całą grupę, a gdy jest już zaznaczona, odznacza ją.
  const dodajGrupe = (nazwa, lista) => {
    if (!lista.length) return;
    const cala = lista.every((p) => zaznaczone.has(p)), b2 = guzik(`${nazwa} (${lista.length})`, () => { for (const p of lista) if (cala) zaznaczone.delete(p); else zaznaczone.add(p); po(); });
    b2.setAttribute("aria-pressed", cala); szybkie.append(b2);
  };
  for (const j of KOLEJNOSC_JAKOSCI) dodajGrupe(JAKOSCI[j].nazwa, grupa((p) => p.jakosc === j));
  dodajGrupe("Gorsze od założonych", grupa((p) => ocenaZamiany(p) <= 0.004));
  dodajGrupe("Wszystko", wolne);
  const siatka = el("div", "", "siatka-rzeczy");
  postac.plecak.slice().sort((x, y) => KOLEJNOSC_JAKOSCI.indexOf(x.jakosc) - KOLEJNOSC_JAKOSCI.indexOf(y.jakosc) || x.stopien - y.stopien).forEach((p) => {
    const k = kafelek(p, zaznaczone.has(p) ? "Kliknij, żeby odznaczyć" : "Kliknij, żeby zaznaczyć", () => { if (p.blokada) return; if (!zaznaczone.delete(p)) zaznaczone.add(p); po(); });
    k.setAttribute("aria-pressed", zaznaczone.has(p)); siatka.append(k);
  });
  const lista = [...zaznaczone], cenne = lista.filter(cennaRzecz).length, zysk = zyskZRozbiorki(lista);
  const rozbij = guzik(pewnyRozbiorki ? `Na pewno? Wśród nich cenne: ${cenne}` : `🔨 Rozbierz zaznaczone (${lista.length})`, () => {
    if (cenne && !pewnyRozbiorki) { pewnyRozbiorki = true; return odswiez(); }
    lista.forEach(rozbierz); zaznaczone.clear(); wybranaRzecz = null; zagrajDzwiek("mocny");
    dziennik(`Rozebrano rzeczy: ${lista.length}`, "#ffd8a0"); przeliczPostac(); zapiszGre(); po();
  }, !lista.length, "glowny");
  return [el("p", "Zaznacz rzeczy pojedynczo albo całymi grupami. Zablokowane 🔒 są bezpieczne.", "ciche"), szybkie, siatka,
    zysk.length ? el("div", "", "materialy", zysk.map(([id, ile]) => el("span", "", "", [ikonaMaterialu(id), el("b", `${MATERIALY[id].nazwa} +${ile}`)]))) : null,
    el("div", "", "rzad", [rozbij, lista.length ? guzik("Odznacz wszystko", () => { zaznaczone.clear(); po(); }) : null].filter(Boolean))].filter(Boolean);
}
let wybranaRzecz = null;
function rysujEkwipunek() {
  const lalka = el("div", "", "siatka-rzeczy zalozone"), plecak = el("div", "", "siatka-rzeczy"), p = wybranaRzecz;
  for (const [m, nazwa] of Object.entries(MIEJSCA)) {
    const x = postac.ekwipunek[m];
    lalka.append(el("div", "", "gniazdo", [x ? kafelek(x, "Kliknij, żeby wybrać", () => { wybranaRzecz = x; odswiezOkno(); }) : el("span", "–", "rzecz pusta"), el("small", nazwa)]));
  }
  postac.plecak.slice().sort((x, y) => y.stopien - x.stopien || KOLEJNOSC_JAKOSCI.indexOf(y.jakosc) - KOLEJNOSC_JAKOSCI.indexOf(x.jakosc)).forEach((x) => plecak.append(kafelek(x, "Kliknij, żeby wybrać", () => { wybranaRzecz = x; odswiezOkno(); })));
  const zmiana = (f) => () => { f(); wybranaRzecz = null; odswiezModel(); zagrajDzwiek("tarcza"); poZmianie(); };
  let wybrana = el("p", "Wybierz przedmiot, żeby zobaczyć opis.", "ciche");
  if (p && (postac.plecak.includes(p) || postac.ekwipunek[wzor(p).miejsce] === p)) {
    const zalozona = postac.ekwipunek[wzor(p).miejsce] === p;
    wybrana = el("div", "", "wybrana", [kartaRzeczy(p), porownanie(p), el("div", "", "rzad", zalozona ? [guzik("Zdejmij", zmiana(() => zdejmij(wzor(p).miejsce)), plecakPelny())] : [guzik("Załóż", zmiana(() => zaloz(p)), false, "glowny"), guzik(p.blokada ? "🔒 Odblokuj" : "🔓 Zablokuj", () => { p.blokada = !p.blokada; poZmianie(); }), guzik("Rozbierz", zmiana(() => rozbierz(p)), p.blokada)])]);
  }
  const materialy = Object.entries(postac.materialy).filter(([, ile]) => ile > 0);
  if (otwartyFiltr) return rysujFiltr();
  if (rozbieramWiele) return [el("div", "", "rzad", [el("h3", `Rozbieranie: plecak ${postac.plecak.length} / ${miejscaWPlecaku()}`), guzik("Wróć do ekwipunku", () => { rozbieramWiele = false; zaznaczone.clear(); odswiezOkno(); })]), ...rozbieranieWielu(odswiezOkno)];
  return [el("h3", "Założone"), lalka, wybrana, el("div", "", "rzad", [el("h3", `Plecak ${postac.plecak.length} / ${miejscaWPlecaku()}`), guzik("Załóż najlepsze", () => { const n = zalozNajlepsze(); dziennik(n ? `Założono lepszy sprzęt: ${n}` : "Masz już najlepszy sprzęt."); wybranaRzecz = null; odswiezModel(); poZmianie(); }, false, "glowny"), guzik("🔨 Rozbierz wiele", () => { rozbieramWiele = true; pewnyRozbiorki = false; odswiezOkno(); }, !postac.plecak.length), guzik(`🧺 Filtr łupów${postac.filtr?.tryb ? ": działa" : ""}`, () => { otwartyFiltr = true; odswiezOkno(); })]), postac.plecak.length ? plecak : el("p", "Plecak jest pusty.", "ciche"), ...rysujTorbe(),
    wierszKowadla(), el("h3", "Materiały"), materialy.length ? el("div", "", "materialy", materialy.map(([id, ile]) => { const e = el("span", "", "", [ikonaMaterialu(id), el("b", `${MATERIALY[id].nazwa} ${ile}`)]); e.title = MATERIALY[id].skad; return e; })) : el("p", "Jeszcze nic. Wypadają z wrogów.", "ciche")];
}

// Duża mapa: kółko myszy, dwa palce albo przyciski przybliżają, a przeciąganie przesuwa.
function mapaDoPrzyblizania(r) {
  const m = el("canvas", "", "duza-mapa"), calosc = r / (miejsce.granica * 2.1), palce = new Map(), klikalna = miejsce.rodzaj === "kraina" && !odlozonaPostac;
  let klik = null; // krótkie stuknięcie bez przesuwania stawia znacznik
  let razy = 1, x = 0, z = 0;
  m.style.width = m.style.height = r + "px";
  const rysuj = () => { const g = miejsce.granica * 1.05 * (1 - 1 / razy); x = ogranicz(x, -g, g); z = ogranicz(z, -g, g); rysujMape(m, r, calosc * razy, { x, z }, true); };
  // Punkt pod palcem lub kursorem zostaje na swoim miejscu.
  const przybliz = (ile, px = r / 2, pz = r / 2) => { const stare = calosc * razy; razy = ogranicz(razy * ile, 1, 8); const nowe = calosc * razy; x += (px - r / 2) * (1 / stare - 1 / nowe); z += (pz - r / 2) * (1 / stare - 1 / nowe); rysuj(); };
  const gdzie = (q) => { const o = m.getBoundingClientRect(), s = r / (o.width || r); return [(q.clientX - o.left) * s, (q.clientY - o.top) * s]; };
  m.addEventListener("wheel", (q) => { q.preventDefault(); przybliz(q.deltaY < 0 ? 1.25 : 0.8, ...gdzie(q)); }, { passive: false });
  m.addEventListener("pointerdown", (q) => { m.setPointerCapture(q.pointerId); palce.set(q.pointerId, gdzie(q)); klik = palce.size === 1 && !q.button ? gdzie(q) : null; });
  m.addEventListener("pointermove", (q) => {
    const stary = palce.get(q.pointerId), nowy = gdzie(q);
    if (!stary) return;
    if (klik && Math.hypot(nowy[0] - klik[0], nowy[1] - klik[1]) > 7) klik = null;
    const inny = [...palce].find(([id]) => id !== q.pointerId)?.[1];
    if (inny) { const od = Math.hypot(stary[0] - inny[0], stary[1] - inny[1]), teraz = Math.hypot(nowy[0] - inny[0], nowy[1] - inny[1]); przybliz(teraz / Math.max(1, od), (nowy[0] + inny[0]) / 2, (nowy[1] + inny[1]) / 2); }
    else if (razy === 1) { element("okno-tresc").scrollTop -= nowy[1] - stary[1]; palce.set(q.pointerId, gdzie(q)); return; } // cała mapa: palec przewija okno
    else { x -= (nowy[0] - stary[0]) / (calosc * razy); z -= (nowy[1] - stary[1]) / (calosc * razy); rysuj(); }
    palce.set(q.pointerId, nowy);
  });
  for (const n of ["pointerup", "pointercancel"]) m.addEventListener(n, (q) => {
    palce.delete(q.pointerId);
    if (n === "pointerup" && klik && klikalna) { const s = calosc * razy; kliknijMape(x + (klik[0] - r / 2) / s, z + (klik[1] - r / 2) / s, 15 / s); rysuj(); }
    klik = null;
  });
  rysuj();
  return [m, el("div", "", "wybor", [guzik("➕ Przybliż", () => przybliz(1.5)), guzik("➖ Oddal", () => przybliz(1 / 1.5)), guzik("📍 Pokaż mnie", () => { razy = Math.max(razy, 3); x = bohater.x; z = bohater.z; rysuj(); }), guzik("Cała mapa", () => { razy = 1; rysuj(); })]), ...(klikalna ? [filtryMapy(rysuj), el("p", "Stuknij mapę, żeby postawić znacznik 📌. Strzałka obok bohatera poprowadzi do niego, a drugie stuknięcie go zdejmie. Po przybliżeniu widać więcej nazw.", "ciche")] : [])];
}
function rysujOknoMapy() {
  const mapa = mapaDoPrzyblizania(Math.min(680, innerWidth - 60, Math.max(240, innerHeight - 200)));
  const w = !bohater.wWalce;
  if (miejsce.pokoje) return [el("p", nazwaMiejsca()), ...mapa, el("div", "", "rzad", [guzik("Wyjdź na dwór", () => { zamknijOkno(); wyjdzZDomu(); }), guzik("Wróć do miasta", () => { zamknijOkno(); zacznijPowrot(); })])];
  return [el("p", nazwaMiejsca()), ...mapa, miejsce.rodzaj === "kraina" && opisWod(), el("div", "", "rzad", [guzik(wyprawa ? "Porzuć loch i wróć" : "Wróć do miasta", () => { zamknijOkno(); if (wyprawa) wrocDoKrainy(); else zacznijPowrot(); }, !w && !wyprawa), w ? null : el("small", wyprawa ? "" : "Dostępne poza walką", "ciche")]),
    !wyprawa && el("h3", "Szybka podróż"), !wyprawa && el("div", "", "wybor", miejsce.strefy.map((s) => guzik(postac.odwiedzone[s.id] ? LOCHY[s.id].nazwa : "🔒 Nieodkryte", () => podrozuj(s), !postac.odwiedzone[s.id] || !w || Boolean(podopieczny))).concat(wioska() ? guzik(postac.wioski?.byl?.[miejsce.kraina] ? `🏘️ ${WIOSKI[miejsce.kraina]}` : "🔒 Nieodkryta osada", podrozujDoWioski, !postac.wioski?.byl?.[miejsce.kraina] || !w || Boolean(podopieczny)) : []).concat(guzikiObozow(w && !podopieczny))),
    ...(wyprawa ? [] : panelOdkryc()), !wyprawa && !odlozonaPostac && mamDom() && el("div", "", "rzad", [guzik("🏡 Wróć do swojego domu", () => wrocDoDomu(), !w || Boolean(podopieczny))]), !wyprawa && el("h3", "Bossowie świata"), ...(wyprawa ? [] : kafleBossowSwiata()),
    !wyprawa && el("p", `Sekrety tej krainy: ${sekretyKrainy().filter((s) => s.znaleziony).length} z ${sekretyKrainy().length}. Szukaj w dziczy i na krańcach świata: skrzyń, kamiennych kręgów i jaskiń.`),
    el("h3", "Stajnia"), kafleStajni(), el("p", miejsce.mgla ? `🚩 wejście, 🚪 przejście w dół, żółte kropki to skrzynie, a błękitne to wydarzenia. ${wyprawa.mapa ? "Szary zarys pochodzi z kupionej mapy." : "Resztę planu odkryjesz, zwiedzając."} Znak „?” to miejsce, w którym coś się nie zgadza.` : "Żółte kropki to bramy lochów, zielone to mieszkańcy, błękitne to wydarzenia, a fioletowe na minimapie to Odłamki Głosu.", "ciche")];
}
function rysujOsiagniecia() {
  return [...rysujPrzebiegi(), ...spisWyjatkowych(), el("p", "Osiągnięcia są wspólne dla wszystkich postaci. Niektóre otwierają klasy premium."), el("div", "", "kafle", Object.entries(OSIAGNIECIA).map(([id, o]) => el("div", "", "kafel" + (konto.osiagniecia[id] ? " mam" : ""), [el("strong", `${o.ikona} ${o.nazwa}`), el("small", o.opis), o.klasa ? el("small", `Klasa premium: ${KLASY[o.klasa].nazwa}`, "nagroda") : null])))];
}
// Suwak ustawienia od 0 do 1.
function suwak(pole, wartosc, po) {
  const s = el("input"); s.type = "range"; s.min = 0; s.max = 100; s.value = wartosc * 100;
  s.oninput = () => { ustawienia[pole] = s.value / 100; if (pole === "muzyka" && s.value > 0) ustawienia.cisza = false; zapiszKonto(); po?.(); };
  return s;
}
const GRAFIKA = [["Pełna", "Cienie, gęsta trawa i daleki widok."], ["Prostsza", "Bez cieni i z rzadszą trawą. Na telefonie włączona od początku."], ["Oszczędna", "Na słaby telefon: bliższy widok, mało trawy i proste powierzchnie. Mniej grzeje telefon."]];
function wyborGrafiki() {
  const ktora = ustawienia.oszczednie ? 2 : ustawienia.prosto ? 1 : 0;
  return el("div", "", "grafika", [el("div", "", "wybor", [el("span", "Grafika"), ...GRAFIKA.map(([n], i) => { const b2 = guzik(n, () => { ustawienia.prosto = i > 0; ustawienia.oszczednie = i > 1; ustawienia.grafikaWybrana = true; zapiszKonto(); ustawJakosc(); odswiezOkno(); }); b2.setAttribute("aria-pressed", i === ktora); return b2; })]), el("p", GRAFIKA[ktora][1], "ciche")]);
}
function rysujUstawienia() {
  const glos = el("input"); glos.type = "range"; glos.min = 0; glos.max = 100; glos.value = glosnosc() * 100; glos.oninput = () => { ustawienia.glosnosc = glos.value / 100; ustawienia.cisza = false; zapiszKonto(); }; glos.onchange = () => zagrajDzwiek("moneta");
  const przelacz = (tekst, pole, po) => { const c1 = el("input"); c1.type = "checkbox"; c1.checked = Boolean(ustawienia[pole]); c1.onchange = () => { ustawienia[pole] = c1.checked; zapiszKonto(); po?.(); }; return el("label", "", "przelacznik", [c1, el("span", tekst)]); };
  return [el("h3", "Klawisze"), panelKlawiszy(), el("h3", "Jak wygrywać"), el("ul", "", "", ["Czerwone pole na ziemi to zapowiedź ciosu. Zejdź z niego albo zrób przewrót.", "Przewrót albo tarcza tuż przed ciosem to idealny unik lub blok: czas na chwilę zwalnia, wraca energia, a następny atak jest mocniejszy o 60%.", "Niektóre umiejętności użyte jedna po drugiej łączą się. Listę połączeń znajdziesz pod umiejętnościami.", "Odłamki Głosu to fioletowe kryształy. Co ćwierć życia budzą obrońców, ale dają dobre łupy.", "W mieście nikt cię nie zaatakuje, a życie wraca bardzo szybko.", "Gra stoi, gdy otwarte jest jakieś okno. We wspólnym lochu toczy się dalej."].map((t) => el("li", t))),
    el("h3", "Ustawienia"), el("label", "", "przelacznik", [el("span", "Dźwięki"), glos]), el("label", "", "przelacznik", [el("span", "Muzyka"), suwak("muzyka", glosnoscMuzyki())]), wyborWielkosci(), przelacz("Bez wstrząsów ekranu", "spokojnie"), przelacz("Bez zwalniania i zatrzymywania czasu w walce", "bezZwolnien"), przelacz("Bez filmowego ujęcia po pokonaniu bossa", "bezUjec"), przelacz("Czysty ekran: bez liczb, podpowiedzi i mniej ważnych komunikatów", "czysto", ustawCzystyEkran), przelacz("Bez liczb obrażeń zadawanych wrogom", "bezObrazen"), przelacz("Bez liczb obrażeń, które dostajesz", "bezRan"), przelacz("Bez napisów o podniesionym złocie", "bezZlota"), przelacz("Bez napisów o zdobytym doświadczeniu", "bezDoswiadczenia"), przelacz("Bez podpowiedzi „co teraz” i opisów dla nowych graczy", "bezRad"), wyborGrafiki(), przelacz("Bez samoczynnego upraszczania grafiki w dużej walce", "bezOdciazania"), przelacz("Licznik klatek (pokazuje płynność gry)", "licznik"),
    el("details", "", "kafel", [el("summary", "Pad i telefon"), el("p", "Pad: lewa gałka rusza postacią, prawa kamerą. A atak, B przewrót, X rozmowa, Y mikstura życia, LB bomba, RB następny cel. Z przytrzymanym prawym spustem A B X Y to umiejętności 1–4, z lewym 5–8. Krzyżak: energia, wierzchowiec, postać, ekwipunek. W oknach krzyżak wybiera, A zatwierdza, B zamyka."), el("p", "Telefon: drążek rusza postacią, palec na świecie obraca kamerę, dwa palce przybliżają, a ataki same trafiają w najbliższego wroga.")]),
    el("p", "Budowle w dziczy i sprzęty w lochach: modele KayKit, autor Kay Lousberg (CC0). Silnik grafiki: three.js.", "ciche"),
    el("div", "", "rzad", [guzik("Pełny ekran", pelnyEkran), guzik("Pokaż wszystkie podpowiedzi od nowa", () => { for (const k of Object.keys(postac.widziane)) if (/^(okno|raz)-/.test(k)) delete postac.widziane[k]; ustawienia.bezRad = false; zapiszKonto(); odswiezOkno(); }), guzik("Pokaż samouczek od nowa", () => { postac.samouczek = 0; stanSamouczka = null; zamknijOkno(); }), guzik("Zmień postać", () => { zapiszGre(); location.reload(); })]), el("h3", "Gra jako aplikacja"), panelAplikacji(), el("h3", "Konto i zapis w chmurze"), panelChmury(), el("h3", "Przenoszenie zapisu"), el("p", "Gra zapisuje się sama w tej przeglądarce. Kod albo plik to też najlepsza kopia zapasowa: są w nim wszystkie twoje postacie.", "ciche"), panelPrzenoszenia()];
}

function pokazPorazke(kto, strata, pogromca = "") {
  if (ostatecznaSmierc(kto)) return;
  setTimeout(() => {
    pokazRozmowe("Padasz", [`${kto ? `Pokonuje cię: ${kto}.` : ""} Tracisz ${liczba(strata)} doświadczenia.`, pogromca ? el("p", `🗡️ ${pogromca}`, "ostrzezenie") : null, el("p", `Wskazówka: patrz na czerwone pola i używaj przewrotu (${nazwaKlawisza("ShiftLeft")}). Miksturę pijesz klawiszem ${nazwaKlawisza("KeyR")}.`, "ciche")], []);
    const w9 = wyprawa?.wieza, punkt = w9 ? guzik("Spróbuj jeszcze raz", () => { okno = null; element("zaslona").hidden = true; scena.remove(bohater.model.grupa); bohater = null; ruszNaWieze(w9.nr); }, false, "glowny") : postac.trwa && !wyprawa?.wyzwanie ? guzik(postac.trwa.krater ? "Spróbuj jeszcze raz" : `Wstań przy strażniku, komnata ${postac.trwa.komnata + 1} · ${liczba(postac.trwa.oplata)} zł`, wrocDoWyprawy, false, "glowny") : "";
    element("okno-akcje").replaceChildren(punkt, guzik("Wstań w mieście", () => { const k = miejsce.kraina; okno = null; element("zaslona").hidden = true; if (wyprawa?.wyzwanie) return zakonczWyzwanie(); bohater = (scena.remove(bohater.model.grupa), null); wyprawa = null; wejdzDoKrainy(k || postac.kraina); }, false, "glowny"));
    numerujWybory();
  }, 1100);
}
