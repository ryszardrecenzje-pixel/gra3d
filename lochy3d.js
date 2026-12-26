// Wyprawy do lochów: 5, 10 albo 20 komnat, strażnicy, boss i ukryty boss na końcu ekstremalnej drogi.

const ROZMIARY = [
  { nazwa: "Łatwy", ikona: "🟢", komnaty: 5, sila: [0.9, 1], poziom: 0, ranga: 0, nagrody: 1, lupy: ["rzadki"], opis: "5 komnat" },
  { nazwa: "Trudny", ikona: "🟠", komnaty: 10, sila: [1.05, 1.35], poziom: 3, ranga: 1, nagrody: 1.4, lupy: ["rzadki", "epicki"], opis: "10 komnat, strażnik w połowie, epicki łup" },
  { nazwa: "Ekstremalny", ikona: "🔴", komnaty: 20, sila: [1.2, 1.8], poziom: 7, ranga: 2, nagrody: 2, lupy: ["epicki", "epicki", "legendarny"], opis: "20 komnat, 3 strażników, ukryty boss i legendarny łup" },
];
const ukonczoneRozmiary = (id) => postac.rozmiary[id] || 0; // ile wariantów po kolei już za nami
const rozmiarOtwarty = (id, r) => r <= ukonczoneRozmiary(id);

function ruszNaWyprawe(id, r) {
  wyprawa = { loch: id, rozmiar: r, komnata: 0, stan: "walka", poczatek: czasGry };
  wejdzDoKomnaty();
  oglos(`${ROZMIARY[r].ikona} ${LOCHY[id].nazwa}`, LOCHY[id].opis);
}
function trescKomnaty() {
  const { loch, rozmiar, komnata } = wyprawa, { komnaty } = ROZMIARY[rozmiar], m = mieszkancy(loch), slaby = m[0], sredni = m[1], silny = m[2] || m[1];
  if (wyprawa.tajny) return { boss: LOCHY[loch].tajny.boss };
  if (komnata === komnaty - 1) return { boss: bossLochu(loch) };
  if (komnata % 5 === 4) return { elita: silny, ids: [sredni, sredni] };
  if (komnata % 5 === 2) return { skrzynia: true, ids: [sredni, slaby, slaby] };
  return { ids: [[slaby, slaby, slaby, slaby, sredni], [sredni, sredni, slaby, slaby], [], [silny, sredni, sredni, slaby]][komnata % 5] };
}
function wejdzDoKomnaty() {
  const { loch, rozmiar, komnata } = wyprawa, r = ROZMIARY[rozmiar], t = trescKomnaty(), sila = r.sila[0] + (r.sila[1] - r.sila[0]) * komnata / (r.komnaty - 1), poziom = poziomLochu(loch) + r.poziom;
  posprzatajWalke();
  zbudujKomnate(loch, wyprawa.tajny ? 99 : komnata);
  ustawDrobinki([MOTYWY[loch].pochodnie, 0.2, -0.5]);
  postawBohatera(0, 18, Math.PI);
  if (klasa() === KLASY.nekromanta && premia("slugaZycie") >= 0.3) przywolajSluge();
  const dodaj = (id, i, n, opcje) => { const a = i * 6.28 / n; return dodajWroga(id, Math.cos(a) * (n > 1 ? 4 : 0), -5 + Math.sin(a) * 4, poziom, { sila, ...opcje }); };
  (t.ids || []).forEach((id, i, l) => dodaj(id, i, l.length, {}));
  if (t.elita) { const w = dodaj(t.elita, 0, 1, { rodzaj: "elita" }); w.nazwa = "Strażnik: " + PRZECIWNICY[t.elita].nazwa; w.straznik = true; }
  if (t.boss) { const w = dodaj(t.boss, 0, 1, { rodzaj: "boss", sila: sila * (wyprawa.tajny ? 1.15 : 1) }); oglos(w.nazwa, wyprawa.tajny ? LOCHY[loch].tajny.plotka : "Boss lochu"); }
  if (t.skrzynia) { const model = zbudujModel("skrzynia", ["skrzynia", {}], 1.2); model.grupa.position.set(0, 0, -15); scena.add(model.grupa); miejsce.skrzynia = { x: 0, z: -15, model }; miejsce.grupa.add(model.grupa); dodajPrzeszkode(0, -15, 0.9); }
  if (!wyprawa.tajny && komnata % 5 === 1) postawWydarzenie(12, 2, poziom, loch);
  wyprawa.stan = "walka";
  odswiezZadania();
}

function ruszWyprawe(dt) {
  if (miejsce.skrzynia?.otwarta && miejsce.skrzynia.kat < 1.6) { miejsce.skrzynia.kat += dt * 4; miejsce.skrzynia.model.czesci.wieko.rotation.x = -miejsce.skrzynia.kat; }
  if (wyprawa.stan === "walka" && !wrogowie.some((w) => !w.martwy)) komnataCzysta();
  if (wyprawa.stan === "portal" && !bohater.martwy && Math.hypot(bohater.x - miejsce.portal.x, bohater.z - miejsce.portal.z) < 1.6) {
    if (miejsce.portal.koniec) return wrocDoKrainy();
    wyprawa.komnata++;
    wejdzDoKomnaty();
  }
}
function komnataCzysta() {
  const { loch, rozmiar, komnata } = wyprawa, r = ROZMIARY[rozmiar], ostatnia = komnata >= r.komnaty - 1;
  wyprawa.stan = "portal";
  if (miejsce.portal) return; // po zasadzce z wydarzenia portal już stoi
  if (komnata % 5 === 4 && !ostatnia) { ulecz(maksZycie() * 0.6); bohater.energia = maksEnergia(); postac.mikstury++; oglos("Strażnik pokonany", "Chwila odpoczynku: odzyskujesz siły i znajdujesz miksturę."); }
  if (ostatnia && !wyprawa.tajny) {
    ukonczLoch();
    if (rozmiar === 2 && LOCHY[loch].tajny) { wyprawa.tajny = true; wyprawa.czekaTajny = true; }
  } else if (wyprawa.tajny) wyprawa.czekaTajny = false;
  const koniec = ostatnia && !wyprawa.czekaTajny;
  if (wyprawa.czekaTajny) { wyprawa.komnata--; oglos("Coś jeszcze oddycha w ciemności", "Portal prowadzi głębiej. Czeka tam ktoś ukryty."); }
  const b2 = new Bryla(), s = new Bryla(), kolor = koniec ? "#8affb0" : wyprawa.czekaTajny ? "#ff6a8a" : MOTYWY[loch].pochodnie;
  b2.dodaj(walec(1.7, 1.9, 0.25, 12), "#7a7688", [0, 0.1, 0]);
  s.dodaj(kolko(1.5, 0.12, Math.PI * 2, 18), kolor, [0, 1.8, 0]).dodaj(new THREE.CircleGeometry(1.4, 18), kolor, [0, 1.8, 0]);
  dodajBryle(b2, s, 0, -8);
  miejsce.portal = { x: 0, z: -8, koniec };
  zagrajDzwiek("skrzynia");
  odswiezZadania();
}
function ukonczLoch() {
  const { loch, rozmiar } = wyprawa, l = LOCHY[loch], r = ROZMIARY[rozmiar], pierwszy = !postac.ukonczone[loch];
  postac.ukonczone[loch] = (postac.ukonczone[loch] || 0) + 1;
  if (rozmiar === 2) postac.licznik.ekstremalne++;
  dajDoswiadczenie(progPoziomu(Math.min(postac.poziom, poziomLochu(loch) + r.poziom + 4)) * [0.3, 0.7, 1.5][rozmiar]);
  if (ukonczoneRozmiary(loch) === rozmiar) {
    postac.rozmiary[loch] = rozmiar + 1;
    postac.punktyUmiejetnosci += PUNKTY_ZA_ROZMIAR[rozmiar];
    if (rozmiar < 2) dziennik(`Otwarty wariant: ${ROZMIARY[rozmiar + 1].ikona} ${ROZMIARY[rozmiar + 1].nazwa}`, "#ffd86a");
  }
  plonyObozu();
  odnotuj("loch", loch, loch);
  oglos(`${r.ikona} Loch ukończony!`, pierwszy ? Object.entries(KLUCZ_KRAINY).filter(([, k]) => k === loch).map(([k]) => `Otwiera się nowa kraina: ${KRAINY[k]}. Zapytaj przewoźnika.`)[0] || "Wróć do miasta po nagrodę." : "Droga stoi otworem.");
  zagrajDzwiek("zwyciestwo");
  sprawdzOsiagniecia();
  zapiszGre();
}
function otworzSkrzynie() {
  const s = miejsce.skrzynia;
  if (!s || s.otwarta) return;
  s.otwarta = true; s.kat = 0;
  const w = { x: s.x, z: s.z + 1.6, id: "kamienGlosu", rodzaj: "elita", poziom: poziomLochu(wyprawa.loch) + ROZMIARY[wyprawa.rozmiar].poziom, strefa: wyprawa.loch };
  wyrzucLupy(w);
  rozprysnij(s.x, 1, s.z, "swiatlo", 30);
  zagrajDzwiek("skrzynia");
}
function wrocDoKrainy() {
  const { loch } = wyprawa;
  wyprawa = null;
  wejdzDoKrainy(krainaLochu(loch), loch);
}
