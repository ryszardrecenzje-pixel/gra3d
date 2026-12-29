// Wygoda na mapie: filtry i nazwy, które na siebie nie wchodzą, własny znacznik, okno „Cele” oraz lżejsza grafika na czas dużej walki.
// ustawienia.mapaBez: { rodzaj: true }, czyli to, co gracz schował. postac.znacznik: { kraina, x, z, nazwa } albo null.

// ---------- Filtry i nazwy na mapie ----------

const FILTRY_MAPY = { lochy: "Lochy", ludzie: "Ludzie", zadania: "★ Zadania", wody: "🎣 Jeziora", znajdzki: "Znajdźki", miejsca: "🗼 Miejsca" };
const naMapie = (co) => !ustawienia.mapaBez?.[co];
let etykietyMapy = []; // nazwy z jednego rysowania dużej mapy: { x, y, wiersze: [[tekst, kolor, rozmiar]], waga }
const etykieta = (x, y, wiersze, waga) => etykietyMapy.push({ x, y, wiersze, waga });
// Najważniejsze nazwy zajmują miejsce pierwsze. Gdy brakuje miejsca, nazwa przesuwa się w górę lub w dół, a mniej ważna znika do czasu przybliżenia.
function rysujEtykiety(p, rozmiar) {
  const zajete1 = [], w = wielkosc(), wynik = [];
  for (const e of etykietyMapy.sort((a, b2) => b2.waga - a.waga)) {
    const wys = e.wiersze.reduce((s, q) => s + q[2] * w * 1.22, 0), szer = Math.max(...e.wiersze.map(([t, , r]) => { p.font = `600 ${r * w}px "Segoe UI", system-ui, sans-serif`; return p.measureText(t).width; })) + 8;
    const x = ogranicz(e.x, szer / 2, Math.max(szer / 2, rozmiar - szer / 2));
    if (e.x < -20 || e.x > rozmiar + 20 || e.y < -20 || e.y > rozmiar + 20) continue;
    const y = [0, -1, 1, -2, 2].map((k) => e.y + k * (wys * 0.6 + 5)).find((q) => q - wys / 2 > 0 && q + wys / 2 < rozmiar && zajete1.every((k) => Math.abs(k[0] - x) >= (k[2] + szer) / 2 || Math.abs(k[1] - q) >= (k[3] + wys) / 2));
    if (y === undefined) continue;
    zajete1.push([x, y, szer, wys]); wynik.push(e);
    let t = y - wys / 2;
    for (const [tekst, kolor, r] of e.wiersze) { t += r * w * 1.22; podpis(p, tekst, x, t - r * w * 0.3, kolor, r); }
  }
  etykietyMapy = [];
  return Object.assign(wynik, { pola: zajete1 });
}
function filtryMapy(rysuj) {
  return el("div", "", "wybor filtry", Object.entries(FILTRY_MAPY).map(([id, nazwa]) => {
    const b2 = guzik(nazwa, () => { ustawienia.mapaBez = { ...ustawienia.mapaBez, [id]: naMapie(id) }; zapiszKonto(); b2.setAttribute("aria-pressed", naMapie(id)); rysuj(); });
    b2.setAttribute("aria-pressed", naMapie(id)); return b2;
  }));
}

// ---------- Własny znacznik ----------

const znacznik = () => { const z = !odlozonaPostac && postac?.znacznik; return z && miejsce?.rodzaj === "kraina" && z.kraina === miejsce.kraina ? z : null; };
// Znane miejsca, do których znacznik się przykleja: [x, z, nazwa].
function znaneMiejsca() {
  const o = miejsce.odkrycia, w = wioska();
  return [...miejsce.strefy.map((s) => [s.x, s.z, LOCHY[s.id].nazwa]), ...(w ? [[w.x, w.z, WIOSKI[miejsce.kraina]]] : []), ...miejsce.stawy.map((q) => [q.x, q.z, "Jezioro"]),
    ...polany().filter((q) => q.co === "widok" || odsloniete(q)).map((q) => [q.x, q.z, q.co === "obozWroga" ? NAZWY_OBOZOW[miejsce.kraina][q.nr] : OSADY[q.co].nazwa]),
    ...(o ? [...o.znajdzki.filter((q) => !q.mam && odsloniete(q)).map((q) => [q.x, q.z, ZNAJDZKI[miejsce.kraina].nazwa]), ...o.czesci.filter((q) => !q.mam && odsloniete(q)).map((q) => [q.x, q.z, "Część posągu"]), ...sekretyKrainy().filter((q) => !q.znaleziony && wZasieguWiezy(q)).map((q) => [q.x, q.z, "Sekret"])] : [])];
}
function postawZnacznik(x, z, nazwa = "Znacznik") {
  postac.znacznik = { kraina: miejsce.kraina, x, z, nazwa };
  dziennik(`📌 ${nazwa}: strzałka pokaże drogę.`, "#7ae8ff"); zapiszGre();
}
function kliknijMape(x, z, luz) {
  const stary = znacznik();
  if (stary && Math.hypot(stary.x - x, stary.z - z) < luz) { postac.znacznik = null; zapiszGre(); return; }
  const m = znaneMiejsca().map((q) => [Math.hypot(q[0] - x, q[1] - z), q]).sort((a, b2) => a[0] - b2[0])[0];
  if (m && m[0] < luz) return postawZnacznik(...m[1]);
  if (Math.hypot(x, z) < miejsce.granica) postawZnacznik(x, z);
}
function pilnujZnacznika() {
  const z = znacznik();
  if (z && odleglosc(z, bohater) < 7) { postac.znacznik = null; dziennik(`📌 Jesteś na miejscu: ${z.nazwa}`, "#7ae8ff"); }
}
function rysujZnacznik(p, rozmiar, skala, srodek, opisy) {
  const z = znacznik(); if (!z) return;
  const dx = (z.x - srodek.x) * skala, dz = (z.z - srodek.z) * skala, m = opisy ? 1 : Math.min(1, (rozmiar / 2 - 10) / (Math.hypot(dx, dz) || 1));
  podpis(p, "📌", rozmiar / 2 + dx * m, rozmiar / 2 + dz * m + 3, "#ffffff", opisy ? 22 : 16);
}

// ---------- Okno „Cele” ----------

const maOdkrycie = (k, klucz) => Boolean(postac.odkrycia?.[`${k}/${klucz}`]);
// Każdy cel: { ikona, nazwa, mam, z, nagroda, gdzie: [x, z, nazwa] albo null, kraina }. Im bliżej końca, tym wyżej na liście.
function listaCelow() {
  const lista = [], tu = miejsce.rodzaj === "kraina" && miejsce.odkrycia ? miejsce.kraina : null, o = miejsce.odkrycia, blisko = (q, nazwa) => { const [n] = [...q].sort((a, b2) => odleglosc(a, bohater) - odleglosc(b2, bohater)); return n ? [n.x, n.z, nazwa || n.nazwa || OSADY[n.co]?.nazwa] : null; };
  const wieza = () => blisko(polany("widok").filter((p) => !znalezione("w" + p.nr)));
  for (const k of Object.keys(KRAINY)) {
    if (!krainaOtwarta(k) || !ZNAJDZKI[k]) continue;
    const jest = k === tu, z = ZNAJDZKI[k], n = ileZnajdziek(k), prog = (Math.floor(n / ODKRYWANIE.prog) + 1) * ODKRYWANIE.prog, ile = (litera, max) => { let s = 0; for (let i = 0; i < max; i++) if (maOdkrycie(k, litera + i)) s++; return s; };
    const dodaj = (ikona, nazwa, mam, zIlu, nagroda, gdzie = null, opis = false) => { if (mam < zIlu) lista.push({ ikona, nazwa, mam, z: zIlu, opis: opis && (mam >= zIlu - 1 ? "komplet, czas na finał" : `${mam} z ${zIlu - 1}`), nagroda, gdzie: jest ? gdzie : null, kraina: k }); };
    if (n < ODKRYWANIE.znajdzki) dodaj(z.ikona, z.wiele, n, prog, ["życie +0,5% na stałe", "obrażenia +0,5% na stałe", "zdobycz +2% na stałe i peleryna"][prog / ODKRYWANIE.prog - 1], jest && (blisko(o.znajdzki.filter((q) => !q.mam && odsloniete(q)), z.nazwa) || wieza()));
    if (!maOdkrycie(k, "ruina")) dodaj("🗝️", "Ruiny na cztery klucze", ile("k", 4), 5, "legendarny przedmiot i punkt umiejętności", jest && (kluczeMam() >= 4 ? blisko(polany("ruinaKluczy")) : blisko(gniazda.filter((g) => g.klucznik !== undefined && !znalezione("k" + g.klucznik)).map((g) => ({ x: g.x, z: g.z })), "Klucznik")), true);
    if (!maOdkrycie(k, "posag")) dodaj("🗿", POSAGI[k].nazwa, ile("c", ODKRYWANIE.czesci), ODKRYWANIE.czesci + 1, `wszystkie postacie: ${POSAGI[k].opis}`, jest && (o.czesci.every((q) => q.mam) ? blisko(polany("posag")) : blisko(o.czesci.filter((q) => !q.mam && odsloniete(q)), "Część posągu") || wieza()), true);
    if (!bestiaDzis(k)) { const t = Number(postac.odkrycia?.[k + "/trop"] || 0); dodaj("🐾", "Trop legendarnej bestii", t, ODKRYWANIE.slady + 1, maOdkrycie(k, "bestia") ? "epicki przedmiot i esencje" : "legendarny przedmiot i obrażenia +1%", jest && (t >= ODKRYWANIE.slady ? blisko(polany("legowisko")) : blisko(o.slady.filter((q) => q.nr === t), "Ślad bestii")), true); }
    dodaj("⛺", "Odbite obozy", ile("o", 3), 3, "kupiec i szybka podróż", jest && blisko(polany("obozWroga").filter((p) => !znalezione("o" + p.nr) && odsloniete(p))) || (jest ? wieza() : null));
    dodaj("⛩️", "Kapliczki prób", Object.keys(PROBY).filter((id) => maOdkrycie(k, id)).length, 3, "punkt statystyk za każdą", jest && (blisko(polany().filter((p) => PROBY[p.co] && !znalezione(p.co) && odsloniete(p))) || wieza()));
    if (jest) { const x = procentOdkrycia(), d = [25, 50, 75, 100].find((q) => !znalezione("p" + q)); if (d) dodaj("🧭", "Odkrycie krainy (w procentach)", x, d, PROGI_ODKRYCIA[d], wieza()); }
  }
  { const n = postac.napad, s = szlakDzis(); if (n) lista.push({ ikona: "🔥", nazwa: `Napad na obóz: ${NAZWY_OBOZOW[n.kraina][n.nr]}`, mam: 0.99, z: 1, nagroda: "epicki przedmiot i lepszy towar kupca", gdzie: napadTu() ? [napadTu().x, napadTu().z, NAZWY_OBOZOW[n.kraina][n.nr]] : null, kraina: n.kraina, pilne: true }); if (s && !s.gotowy) lista.push({ ikona: SZLAKI[s.rodzaj].ikona, nazwa: `Szlak dnia: ${SZLAKI[s.rodzaj].nazwa}`, mam: s.ile, z: s.punkty.length, nagroda: "rzadki przedmiot, a co piąty szlak legendarny", gdzie: s.rodzaj !== "szkic" && szlakTu() ? blisko(s.punkty.filter((x) => !x.byl).map((x) => ({ x: x.x, z: x.z })), SZLAKI[s.rodzaj].nazwa) : null, szkic: s.rodzaj === "szkic" && szlakTu() ? s.punkty[0] : null, kraina: s.kraina }); }
  const q = postac.zlecenie; if (q?.cel) lista.push({ ikona: "🏹", nazwa: `Zlecenie Sawy: ${nazwaCelu(q.cel)}`, mam: Math.min(q.ile, q.cel.ile), z: q.cel.ile, nagroda: "złoto i doświadczenie", gdzie: null, kraina: null });
  // Ta sama bliskość końca: najpierw kraina, w której gracz właśnie jest.
  const waga = (c1) => c1.mam / c1.z + (c1.kraina === tu ? 0.25 : 0) + (c1.mam ? 0.1 : 0);
  return lista.sort((a, b2) => waga(b2) - waga(a));
}
const pasekCelu = (u) => { const p = el("span"); p.style.width = Math.round(100 * u) + "%"; return p; };
function rysujCele() {
  if (odlozonaPostac) return [el("p", "Cele wrócą razem z twoją postacią.")];
  const kafel = (c1) => el("div", "", "kafel cel", [el("strong", `${c1.ikona} ${c1.nazwa}`), el("small", `${c1.kraina ? KRAINY[c1.kraina] + " · " : ""}${c1.pilne ? "teraz" : c1.opis || `${c1.mam} z ${c1.z}`}`, "ciche"), el("div", "", "postep-celu", [pasekCelu(c1.mam / c1.z)]), el("small", `Nagroda: ${c1.nagroda}`, "nagroda"),
    c1.szkic ? rysujSzkic(c1.szkic) : null, c1.gdzie ? guzik("📌 Prowadź", () => { postawZnacznik(...c1.gdzie); zamknijOkno(); }) : null].filter(Boolean));
  const wszystkie = listaCelow(), z = obecneZadanie();
  return [el("p", "Najwyżej jest to, co najbliżej końca. „Prowadź” stawia znacznik, a strzałka pokazuje drogę."), z ? el("p", `★ Zadanie: ${z.nazwa}`) : null, el("h3", "Najbliżej nagrody"), el("div", "", "kafle", wszystkie.slice(0, 6).map(kafel)), wszystkie.length > 6 ? el("details", "", "", [el("summary", `Pozostałe cele: ${wszystkie.length - 6}`), el("div", "", "kafle", wszystkie.slice(6).map(kafel))]) : null, ...panelOpowiesci()].filter(Boolean);
}

// ---------- Czysty ekran ----------

// Chowa napisy, które można schować osobno, a z komunikatów zostawia tylko ostrzeżenia. Znaki „czysty” obsługuje styl.css.
const bezNapisu = (pole) => Boolean(ustawienia[pole] || ustawienia.czysto);
const ustawCzystyEkran = () => document.body.classList.toggle("czysty", Boolean(ustawienia.czysto));

// ---------- Lżejsza grafika w dużej walce ----------

// Bez przebudowy materiałów, bo ta sama zacięłaby grę: krótsza trawa, rzadsze cienie i mniej iskier. Po walce szczegóły wracają.
const ODCIAZENIE = { wolno: 0.0215, plynnie: 0.0188, powrot: 5, trawa: [1, 0.6, 0.35], cienie: [2, 4, 8] };
let odciazenie = 0, spokojOdWalki = 0;
const zasiegTrawyTeraz = () => (ustawienia.oszczednie ? 11 : ustawienia.prosto ? 20 : 34) * ODCIAZENIE.trawa[odciazenie];
const wDuzejWalce = () => Boolean(bohater) && !okno && bohater.wWalce > 0 && wrogowie.filter((w) => !w.martwy && odleglosc(w, bohater) < 30).length >= 4;
function ustawOdciazenie(n) {
  odciazenie = ogranicz(n, 0, 2); spokojOdWalki = 0;
  WSPOLNE.zasiegTrawy.value = zasiegTrawyTeraz();
  for (const w of wrogowie) cienWroga(w);
}
function cienWroga(w) { const cien = odciazenie < 1 || w.rodzaj === "boss"; for (const m of w.model.bryly) m.castShadow = cien; }
// Zwraca true, gdy walkę dało się odciążyć i nie trzeba jeszcze zmniejszać ostrości. srednio: średni czas klatki z ostatnich 60.
function pilnujOdciazenia(srednio) {
  if (ustawienia.bezOdciazania) { if (odciazenie) ustawOdciazenie(0); return false; }
  if (srednio > ODCIAZENIE.wolno && odciazenie < 2 && wDuzejWalce()) { ustawOdciazenie(odciazenie + 1); return true; }
  if (odciazenie && !(bohater?.wWalce > 0)) { spokojOdWalki += srednio * 60; if (spokojOdWalki > ODCIAZENIE.powrot) { ustawOdciazenie(0); spokojnych = Math.max(spokojnych, probaZa - 3); } } else spokojOdWalki = 0;
  return false;
}
