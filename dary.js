// Dary: moce zbierane w lochu, które działają tylko do końca wyprawy. Co kilka pięter gracz wybiera jeden z trzech.
// wyprawa.dary: lista id (powtórzenie = wyższy stopień), wyprawa.doWyboru: trzy id czekające na decyzję.

const DAR = { maks: 3, coIle: [1, 2, 3], wagi: { zwykly: 60, rzadki: 30, wyjatkowy: 10 } }; // coIle: co ile pięter dar w każdej długości lochu
const JAKOSC_DARU = { zwykly: ["Zwykły", "#b8c8e0"], rzadki: ["Rzadki", "#7ab8ff"], wyjatkowy: ["Wyjątkowy", "#ffc04a"] };
// premie: rodzaje z RODZAJE_PREMII za każdy stopień. opis(s): działanie na danym stopniu, gdy to nie są zwykłe premie.
const DARY = {
  ostrze: { ikona: "⚔️", nazwa: "Ostrze furii", jakosc: "zwykly", premie: { obrazenia: 0.12 } },
  skora: { ikona: "🛡️", nazwa: "Żelazna skóra", jakosc: "zwykly", premie: { pancerz: 0.05 } },
  serce: { ikona: "❤️", nazwa: "Serce olbrzyma", jakosc: "zwykly", premie: { zycieProc: 0.15 } },
  oko: { ikona: "🦅", nazwa: "Oko sokoła", jakosc: "zwykly", premie: { krytyk: 0.07 } },
  zrodlo: { ikona: "💧", nazwa: "Żywe źródło", jakosc: "zwykly", premie: { energia: 25 } },
  ciern: { ikona: "🌵", nazwa: "Płaszcz cierni", jakosc: "zwykly", premie: { kolce: 0.35 } },
  sroka: { ikona: "🐦", nazwa: "Szczęście sroki", jakosc: "zwykly", premie: { zdobycz: 0.25 } },
  lowca: { ikona: "🎯", nazwa: "Łowca olbrzymów", jakosc: "zwykly", opis: (s) => `Strażnicy, elity i bossowie dostają o ${s * 15}% więcej obrażeń` },
  zmierzch: { ikona: "🌘", nazwa: "Tarcza zmierzchu", jakosc: "zwykly", opis: (s) => `Po 6 sekundach bez otrzymania ciosu dostajesz tarczę na ${s * 12}% życia` },
  rana: { ikona: "🩸", nazwa: "Głęboka rana", jakosc: "rzadki", premie: { mnoznikKrytyka: 0.35 } },
  wampir: { ikona: "🦇", nazwa: "Pocałunek nocy", jakosc: "rzadki", premie: { wampiryzm: 0.05 } },
  uczta: { ikona: "🍖", nazwa: "Uczta zwycięzcy", jakosc: "rzadki", opis: (s) => `Każdy pokonany wróg leczy ${s * 3}% życia` },
  lancuch: { ikona: "⚡", nazwa: "Skacząca iskra", jakosc: "rzadki", opis: (s) => `Co czwarty cios przeskakuje błyskawicą na innego wroga: ${s * 70}% ataku` },
  zwloki: { ikona: "💥", nazwa: "Wybuchowe zwłoki", jakosc: "rzadki", opis: (s) => `Pokonany wróg wybucha i rani sąsiadów: ${s * 60}% ataku` },
  przewrot: { ikona: "🔥", nazwa: "Płomienny przewrót", jakosc: "rzadki", opis: (s) => `Przewrót podpala wszystko dookoła: ${s * 80}% ataku` },
  pierwszy: { ikona: "🗡️", nazwa: "Pierwsza krew", jakosc: "rzadki", opis: (s) => `Cios we wroga z pełnym życiem jest o ${s * 60}% mocniejszy` },
  gniew: { ikona: "😡", nazwa: "Gniew rannego", jakosc: "rzadki", opis: (s) => `Gdy masz mniej niż połowę życia, bijesz o ${s * 25}% mocniej` },
  echo: { ikona: "⏳", nazwa: "Echo czasu", jakosc: "rzadki", opis: (s) => `Pokonany wróg skraca czekanie na umiejętności o ${(s * 0.5).toLocaleString("pl")} s` },
  gwiazda: { ikona: "🌟", nazwa: "Wierna gwiazda", jakosc: "wyjatkowy", opis: (s) => `Krąży przy tobie i co półtorej sekundy razi najbliższego wroga: ${s * 55}% ataku` },
  mroz: { ikona: "❄️", nazwa: "Oddech zimy", jakosc: "wyjatkowy", opis: (s) => `Co 6 sekund w walce zamrażasz wrogów wokół siebie na ${(0.6 + s * 0.4).toFixed(1).replace(".", ",")} s` },
  kosa: { ikona: "☠️", nazwa: "Kosa żniwiarza", jakosc: "wyjatkowy", opis: (s) => `Zwykły wróg z życiem poniżej ${s * 10}% od razu ginie` },
  szklo: { ikona: "🔮", nazwa: "Szklane ostrze", jakosc: "wyjatkowy", premie: { obrazenia: 0.35, zycieProc: -0.15 } },
};
// Pary, które razem dają coś dodatkowego. Gracz odkrywa je sam: na karcie widać tylko, że dar „coś przyciąga”.
const POLACZENIA = {
  burza: { z: ["lancuch", "gwiazda"], ikona: "🌩️", nazwa: "Burza gwiazd", opis: "Gwiazda razi dwa razy częściej" },
  pozoga: { z: ["zwloki", "przewrot"], ikona: "🌋", nazwa: "Pożoga", opis: "Wybuchy zwłok i przewrotu są o połowę większe i mocniejsze" },
  zniwa: { z: ["kosa", "uczta"], ikona: "🌾", nazwa: "Krwawe żniwa", opis: "Pokonany wróg oddaje też 10 energii" },
  kat: { z: ["pierwszy", "rana"], ikona: "🪓", nazwa: "Cios kata", opis: "Cios we wroga z pełnym życiem zawsze jest krytyczny" },
  ostatni: { z: ["gniew", "wampir"], ikona: "🧛", nazwa: "Na krawędzi", opis: "Poniżej połowy życia leczenie z obrażeń jest dwa razy silniejsze" },
  forteca: { z: ["zmierzch", "ciern"], ikona: "🏰", nazwa: "Żywa forteca", opis: "Tarcza zmierzchu wraca już po 3 sekundach" },
};
const stopienDaru = (id) => (wyprawa?.dary ? wyprawa.dary.filter((x) => x === id).length : 0);
const polaczenie = (id) => POLACZENIA[id].z.every(stopienDaru);
const opisDaru = (id, s) => DARY[id].opis?.(s) || opisRodzajow(Object.fromEntries(Object.entries(DARY[id].premie).map(([k, x]) => [k, x * s])));
ZRODLA_PREMII.push((dodaj) => { for (const id of wyprawa?.dary || []) if (DARY[id].premie) dodaj(DARY[id].premie); });

// ---------- Wybór daru ----------

const lochZDarami = () => wyprawa && !["otchlan", "wyzwanie", "jaskinia", "tytan", "pojedynek", "tajny", "krater", "wieza", "weekend", "potyczka"].some((x) => wyprawa[x]);
// Wołane po pokonaniu straży piętra.
function przygotujDary() {
  if (!lochZDarami() || wyprawa.komnata >= ileKomnat() - 1 || wyprawa.komnata % DAR.coIle[wyprawa.rozmiar]) return;
  const nowe = losujDary(losowanie(wyprawa.ziarno * 13 + wyprawa.komnata * 101 + 7));
  if (wyprawa.doWyboru) wyprawa.zOltarza = nowe; else wyprawa.doWyboru = nowe; // dar z ołtarza jeszcze czeka na wybór
}
function losujDary(los) {
  const wolne = Object.keys(DARY).filter((id) => stopienDaru(id) < DAR.maks), wybrane = [];
  while (wybrane.length < 3 && wolne.length) {
    const suma = wolne.reduce((s, id) => s + DAR.wagi[DARY[id].jakosc] / Object.values(DARY).filter((d) => d.jakosc === DARY[id].jakosc).length, 0);
    let x = los() * suma, i = 0;
    while (i < wolne.length - 1 && (x -= DAR.wagi[DARY[wolne[i]].jakosc] / Object.values(DARY).filter((d) => d.jakosc === DARY[wolne[i]].jakosc).length) > 0) i++;
    wybrane.push(...wolne.splice(i, 1));
  }
  return wybrane;
}
let darPokazany = false; // okno wyboru wraca dopiero po ponownym wejściu w portal
function pokazDary() {
  darPokazany = true;
  const karty = el("div", "", "dary-wybor", wyprawa.doWyboru.map((id, i) => {
    const d = DARY[id], [nazwa, kolor] = JAKOSC_DARU[d.jakosc], mam = stopienDaru(id), laczy = Object.values(POLACZENIA).some((p) => p.z.includes(id) && !mam && p.z.some((x) => x !== id && stopienDaru(x)));
    const b2 = guzik("", () => wezDar(id), false, "dar");
    b2.style.setProperty("--kolor", kolor);
    b2.append(el("kbd", String(i + 1)), el("span", d.ikona, "znak"), el("strong", d.nazwa), el("small", mam ? `${nazwa}, stopień ${mam} → ${mam + 1}` : nazwa, "jakosc"), el("span", opisDaru(id, mam + 1)));
    if (laczy) b2.append(el("em", "✨ Coś w tobie przyciąga ten dar"));
    return b2;
  }));
  pokazRozmowe("Wybierz dar", ["Dar zostaje z tobą do końca tej wyprawy.", karty, wyprawa.dary?.length ? el("p", "Masz już: " + mojeDary().map(([id, s]) => `${DARY[id].ikona} ${DARY[id].nazwa}${s > 1 ? " ×" + s : ""}`).join(", "), "ciche") : null], []);
}
const mojeDary = () => [...new Set(wyprawa?.dary || [])].map((id) => [id, stopienDaru(id)]);
function wezDar(id) {
  if (!wyprawa?.doWyboru?.includes(id)) return;
  const przed = Object.keys(POLACZENIA).filter(polaczenie), d = DARY[id];
  (wyprawa.dary ||= []).push(id);
  wyprawa.doWyboru = wyprawa.zOltarza || null; wyprawa.zOltarza = null; darPokazany = false; // dar z ołtarza nie zabiera tego z portalu
  przeliczPostac();
  if (d.premie?.zycieProc > 0) ulecz(maksZycie() * d.premie.zycieProc);
  bohater.zycie = Math.min(bohater.zycie, maksZycie());
  const nowe = Object.keys(POLACZENIA).find((p) => polaczenie(p) && !przed.includes(p));
  // Dar trafia też do zapisu wyprawy, żeby nie przepadł po zamknięciu gry.
  if (postac.trwa) { postac.trwa.dary = [...wyprawa.dary]; postac.trwa.doWyboru = wyprawa.doWyboru; }
  if (okno === "rozmowa") zamknijOkno();
  slup(bohater.x, bohater.z, "swiatlo", 1.3); zagrajDzwiek("awans");
  if (nowe) { const p = POLACZENIA[nowe]; oglos(`${p.ikona} ${p.nazwa}!`, p.opis); dziennik(`Połączenie darów: ${p.nazwa}. ${p.opis}.`, "#ffc04a"); }
  else dziennik(`${d.ikona} ${d.nazwa}: ${opisDaru(id, stopienDaru(id))}`, JAKOSC_DARU[d.jakosc][1]);
}
// Wejście w portal. Zwraca true, gdy najpierw trzeba wybrać dar. Automat wybiera sam.
function darPrzedZejsciem() {
  if (!wyprawa.doWyboru?.length) return false;
  if (automat) {
    const wartosc = (id) => ({ zwykly: 1, rzadki: 2, wyjatkowy: 3 })[DARY[id].jakosc] + stopienDaru(id) * 0.5 + (Object.values(POLACZENIA).some((p) => p.z.includes(id) && p.z.some((x) => x !== id && stopienDaru(x))) ? 1.5 : 0) - (id === "sroka" ? 0.5 : 0);
    wezDar([...wyprawa.doWyboru].sort((x, y) => wartosc(y) - wartosc(x))[0]);
    return false;
  }
  if (!darPokazany) pokazDary();
  return true;
}
function rysujMojeDary() {
  if (!wyprawa?.dary?.length) return [];
  return [el("h3", "Dary tej wyprawy"), el("div", "", "kafle", [...mojeDary().map(([id, s]) => el("div", "", "kafel", [el("strong", `${DARY[id].ikona} ${DARY[id].nazwa}${s > 1 ? ` ×${s}` : ""}`), el("small", opisDaru(id, s))])), ...Object.keys(POLACZENIA).filter(polaczenie).map((p) => el("div", "", "kafel mam", [el("strong", `${POLACZENIA[p].ikona} ${POLACZENIA[p].nazwa}`), el("small", POLACZENIA[p].opis)]))])];
}

// ---------- Działanie w walce ----------

let licznikDarow = { cios: 0, gwiazda: 0, mroz: 0, spokoj: 0, ile: 0 };
const maloZycia = () => bohater.zycie < maksZycie() * 0.5;
const kasaDaru = (w, czesc, kolor) => zran(w, silaAtaku() * czesc, kolor);
// Mnożnik zwykłych ciosów i umiejętności bohatera.
function mnoznikDarow(w) {
  if (!wyprawa?.dary) return 1;
  let m = 1;
  if (w.rodzaj === "boss" || w.rodzaj === "elita") m += stopienDaru("lowca") * 0.15;
  if (maloZycia()) m += stopienDaru("gniew") * 0.25;
  if (w.zycie >= w.maks) m += stopienDaru("pierwszy") * 0.6;
  return m;
}
const pewnyKrytyk = (w) => Boolean(wyprawa?.dary) && w.zycie >= w.maks && polaczenie("kat");
const leczenieDarow = () => (wyprawa?.dary && maloZycia() && polaczenie("ostatni") ? 2 : 1);
function daryPoCiosie(w) {
  if (!wyprawa?.dary) return;
  const kosa = stopienDaru("kosa"), iskraDaru = stopienDaru("lancuch");
  if (kosa && !w.martwy && !["boss", "elita", "odlamek"].includes(w.rodzaj) && w.zycie < w.maks * kosa * 0.1) { napisNad(w, "żniwo!", "#d8a0ff", 18); rozprysnij(w.x, w.y + 1, w.z, "mrok", 14); zran(w, w.zycie + 1, "#d8a0ff"); }
  if (iskraDaru && ++licznikDarow.cios % 4 === 0) {
    const n = najblizszy(7, w, [w]);
    if (n) { blyskawica(w.x, w.y + 1, w.z, n.x, n.y + 1, n.z); kasaDaru(n, iskraDaru * 0.7, "#9ad0ff"); }
  }
}
function wybuchDaru(x, z, czesc, r, pomin) {
  const moc = polaczenie("pozoga") ? 1.5 : 1;
  pierscien(x, z, r * moc, "ogien", 0.4); rozprysnij(x, 0.7, z, "ogien", 16, 6);
  for (const n of wrogowWokol(x, z, r * moc)) if (n !== pomin) kasaDaru(n, czesc * moc, "#ff9a5a");
}
function daryPoZabojstwie(w) {
  if (!wyprawa?.dary) return;
  if (stopienDaru("uczta")) ulecz(maksZycie() * 0.03 * stopienDaru("uczta"));
  if (polaczenie("zniwa")) bohater.energia = Math.min(maksEnergia(), bohater.energia + 10);
  if (stopienDaru("echo")) for (const k in bohater.odnowienia) if (k !== "bomba") bohater.odnowienia[k] = Math.max(0, bohater.odnowienia[k] - 0.5 * stopienDaru("echo"));
  // Wybuch chwilę po śmierci, żeby cała gromada nie znikała w jednej klatce.
  if (stopienDaru("zwloki")) poCzasie(0.12, () => { if (wyprawa?.dary && bohater && !bohater.martwy) wybuchDaru(w.x, w.z, 0.6 * stopienDaru("zwloki"), 3.4, w); });
}
const daryPrzewrotu = () => { if (stopienDaru("przewrot")) wybuchDaru(bohater.x, bohater.z, 0.8 * stopienDaru("przewrot"), 3.2); };
let model_gwiazdy = null;
function ruszDary(dt) {
  const ile = wyprawa?.dary?.length || 0, l = licznikDarow;
  // Koniec wyprawy, wczytanie albo nowy dar: premie trzeba policzyć od nowa.
  if (ile !== l.ile) { l.ile = ile; przeliczPostac(); if (bohater) bohater.zycie = Math.min(bohater.zycie, maksZycie()); }
  if (wyprawa && darPokazany && ![miejsce.portal, miejsce.portal2].some((p) => p && Math.hypot(bohater.x - p.x, bohater.z - p.z) < 1.9)) darPokazany = false;
  const gwiazda = ile ? stopienDaru("gwiazda") : 0;
  if (!gwiazda && model_gwiazdy) { scena.remove(model_gwiazdy); model_gwiazdy = null; }
  if (!ile || bohater.martwy) return;
  if (gwiazda) {
    if (!model_gwiazdy) { const b2 = new Bryla(); b2.dodaj(new THREE.OctahedronGeometry(0.17), "#fff0b0").dodaj(new THREE.OctahedronGeometry(0.27).scale(0.35, 1.3, 0.35), "#ffc04a"); model_gwiazdy = new THREE.Mesh(b2.siatka(), MATERIAL_SWIATLA); scena.add(model_gwiazdy); }
    const a = czasGry * 2.4;
    model_gwiazdy.position.set(bohater.x + Math.cos(a) * 1.3, bohater.y + 1.7 + Math.sin(a * 1.7) * 0.2, bohater.z + Math.sin(a) * 1.3); model_gwiazdy.rotation.y = a * 2;
    if ((l.gwiazda += dt * (polaczenie("burza") ? 2 : 1)) > 1.5) {
      const w = najblizszy(9);
      if (w && (w.stan === "goni" || w.rodzaj === "boss")) { l.gwiazda = 0; const p = model_gwiazdy.position; promien(p.x, p.z, w.x, w.z, w.y + 1.2, "#ffe08a", 0.07, 0.2); kasaDaru(w, gwiazda * 0.55, "#ffe08a"); }
    }
  }
  const mroz = stopienDaru("mroz");
  if (mroz && bohater.wWalce > 0 && (l.mroz += dt) > 6) {
    const blisko = wrogowWokol(bohater.x, bohater.z, 5.5);
    if (blisko.length) { l.mroz = 0; pierscien(bohater.x, bohater.z, 5.5, "lod", 0.6); for (const w of blisko) if (!["boss", "odlamek"].includes(w.rodzaj)) { w.ogluszony = Math.max(w.ogluszony, 0.6 + mroz * 0.4); rozprysnij(w.x, w.y + 0.8, w.z, "lod", 7); } }
  }
  const tarcza = stopienDaru("zmierzch");
  if (bohater.zycie < (l.zycie ?? 0) - 1) l.spokoj = 0;
  l.zycie = bohater.zycie;
  if (tarcza && (l.spokoj += dt) > (polaczenie("forteca") ? 3 : 6)) { l.spokoj = 0; const t = maksZycie() * 0.12 * tarcza; if (bohater.tarcza < t) { bohater.tarcza = t; pierscien(bohater.x, bohater.z, 1.6, "tarcza"); } }
}
