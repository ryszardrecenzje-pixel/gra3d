// Pętla gry, kamera, sterowanie i ekran wyboru postaci.

const WERSJA = 97;
let rysownik = null, kamera = null, wGrze = false, ostatniCzas = 0, zegarHud = 0, zegarZapisu = 0;
const widok = { kat: 0, odleglosc: 14.5, x: 0, y: 0, z: 0 };
const klawisze = new Set();
let myszAtakuje = false, drazek = null;

function ustawJakosc() {
  ostrosc = najostrzej(); zaWolno = 0;
  rysownik.setPixelRatio(ostrosc);
  rysownik.shadowMap.enabled = !ustawienia.prosto;
  slonce.castShadow = !ustawienia.prosto;
  WSPOLNE.zasiegTrawy.value = zasiegTrawyTeraz();
  const materialy = new Set([MATERIAL, MATERIAL_POSTACI, MATERIAL_TRAFIENIA, MATERIAL_KAMIENIA, MATERIAL_DUCHA, MATERIAL_SWIATLA, MATERIAL_TERENU, MATERIAL_TRAWY, MATERIAL_WODY, MATERIAL_KRYSZTALU, ...Object.values(MATERIALY_LISCI), ...MATERIALY_SKLEJONE.values()]);
  scena.traverse((o) => { if (o.material) for (const m of [o.material].flat()) materialy.add(m); });
  for (const m of materialy) m.needsUpdate = true;
}
const najostrzej = () => (ustawienia.oszczednie ? 0.85 : ustawienia.prosto ? 1 : Math.min(1.5, devicePixelRatio || 1)), najmniejOstro = () => (ustawienia.oszczednie ? 0.5 : 0.6);
let zaWolno = 0; // ile razy z rzędu gra zwalniała mimo najmniejszej ostrości; wtedy rada proponuje oszczędną grafikę
// Gdy komputer nie nadąża, obraz robi się odrobinę mniej ostry, za to gra zostaje płynna.
let ostrosc = 1, plynnosc = { czas: 0, klatki: 0 }, klatkaCieni = 0;
function pilnujPlynnosci(dt) {
  licznikKlatek(dt);
  if (dt > 0.25 || document.hidden) return void (plynnosc = { czas: 0, klatki: 0 });
  plynnosc.czas += dt;
  if (++plynnosc.klatki < 60) return;
  const srednio = plynnosc.czas / plynnosc.klatki;
  plynnosc = { czas: 0, klatki: 0 };
  if (pilnujOdciazenia(srednio)) return;
  const cel1 = najostrzej(), dol = najmniejOstro();
  zaWolno = srednio > 0.031 && ostrosc <= dol + 0.01 ? zaWolno + 1 : 0;
  if (zaWolno >= 4) uproscGrafike();
  odOstatniej += srednio * 60;
  if (srednio > 0.023 && ostrosc > dol) {
    // Jeśli zwolniło zaraz po wyostrzeniu, następna próba będzie dużo później.
    if (odOstatniej < 8) probaZa = Math.min(300, probaZa * 3);
    rysownik.setPixelRatio(ostrosc = Math.max(dol, ostrosc * 0.85)); spokojnych = 0;
  } else if (srednio < 0.0185 && ostrosc < cel1 && (spokojnych += srednio * 60) > probaZa) { rysownik.setPixelRatio(ostrosc = Math.min(cel1, ostrosc / 0.85)); spokojnych = odOstatniej = 0; }
}
let spokojnych = 0, odOstatniej = 99, probaZa = 12; // sekundy płynnej gry, po których obraz znów się wyostrza
// Licznik klatek (w ustawieniach): średnia z sekundy, najdłuższa klatka i ostrość obrazu.
let klatki1 = { ile: 0, czas: 0, najdluzsza: 0 };
function licznikKlatek(dt) {
  const p = element("klatki");
  p.hidden = !ustawienia.licznik;
  if (p.hidden || !dt) return;
  klatki1.ile++; klatki1.czas += dt; klatki1.najdluzsza = Math.max(klatki1.najdluzsza, dt);
  if (klatki1.czas < 1) return;
  p.textContent = `${Math.round(klatki1.ile / klatki1.czas)} kl./s · najdłuższa ${Math.round(klatki1.najdluzsza * 1000)} ms · ostrość ${Math.round(ostrosc * 100)}%`;
  klatki1 = { ile: 0, czas: 0, najdluzsza: 0 };
}
function dopasujEkran() {
  rysownik.setSize(innerWidth, innerHeight);
  kamera.aspect = innerWidth / innerHeight;
  kamera.updateProjectionMatrix();
}

// ---------- Przechodzenie między miejscami ----------

function wejdzDoKrainy(kraina, odLochu = null) {
  posprzatajWalke();
  wyprawa = null; postac.trwa = null;
  przeliczPostac();
  zbudujKraine(kraina);
  if (kraina !== postac.kraina || !POGODY[kraina][pogoda.rodzaj]) ustawPogode("ladnie");
  pogoda.swiatloki = null;
  oswietlSwiat();
  postawNpc();
  rozstawGniazda(); rozstawGniazdaOdkryc();
  const b2 = odLochu && miejsce.bramy.find((x) => x.loch === odLochu);
  if (b2) { const d = Math.hypot(b2.x, b2.z); postawBohatera(b2.x - b2.x / d * 5, b2.z - b2.z / d * 5, katDo(b2, { x: 0, z: 0 })); } else postawBohatera(0, 6, 0);
  postac.kraina = kraina;
  Object.assign(widok, { x: bohater.x, z: bohater.z, y: bohater.y });
  rozstawWydarzenia();
  postawWspomnienia();
  podopieczny = null; miejsce.cele = [];
  odswiezCele();
  postawZbiory(); postawSekrety(); postawOdkrycia(); urzadzDodatek(); urzadzDom();
  sprawdzStajnie();
  if (kraina !== "poludnie") zaplanujScene("kraina-" + kraina);
  odswiezZadania();
  zapiszGre();
}

// ---------- Kamera ----------

function ustawKamere(dt) {
  const wzrok = podniesWzrok(dt), film = kameraUjecia(dt);
  const w = widok, m = Math.min(1, dt * 9);
  w.x += (bohater.x - w.x) * m; w.z += (bohater.z - w.z) * m; w.y += (bohater.y - w.y) * m;
  const d = w.odleglosc, drgania = wstrzas * wstrzas * 0.9, r = () => (Math.random() - 0.5) * drgania;
  // Widok z góry, pod skosem. Im bliżej, tym niżej schodzi kamera.
  const wysoko = smukle(4, 21, d), zPrzodu = d * (0.93 - 0.2 * wysoko), zGory = d * (0.36 + 0.4 * wysoko), bok = zPrzodu + (34 - zPrzodu) * wzrok, gora = zGory + (8 - zGory) * wzrok;
  if (!film) kamera.position.set(w.x + Math.sin(w.kat) * bok + r(), w.y + 0.6 + gora + r(), w.z + Math.cos(w.kat) * bok + r());
  const teren = miejsce.wysokosc(kamera.position.x, kamera.position.z) + 2;
  if (kamera.position.y < teren) kamera.position.y = teren;
  if (!film) kamera.lookAt(w.x, w.y + 1 + wzrok * 5.5, w.z);
  const [px, py, pz] = miejsce.rodzaj === "kraina" && pogoda.slonce || [-22, 30, 15];
  slonce.position.set(w.x + px, w.y + py, w.z + pz);
  slonce.target.position.set(w.x, w.y, w.z);
  lampaBohatera.position.set(bohater.x, bohater.y + 3.4, bohater.z);
  WSPOLNE.bohater.value.set(bohater.x, bohater.y, bohater.z);
  ruszTrawe(w.x, w.z);
}

// ---------- Sterowanie ----------

const KIERUNKI = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
function kierunekRuchu() {
  let x = 0, z = 0;
  for (const [k, [kx, kz]] of Object.entries(KIERUNKI)) if (klawisze.has(k)) { x += kx; z += kz; }
  if (drazek) { x += drazek.x; z += drazek.z; }
  x += pad.x; z += pad.z;
  const dl = Math.hypot(x, z);
  if (!dl) return [0, 0];
  const s = Math.min(1, dl) / dl, c1 = Math.cos(widok.kat), s1 = Math.sin(widok.kat);
  return [(x * c1 + z * s1) * s, (-x * s1 + z * c1) * s];
}
function nastepnyCel() {
  const lista = wrogowie.filter((w) => !w.martwy && odleglosc(w, bohater) < 20).sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater));
  if (lista.length) cel = celReczny = lista[(lista.indexOf(cel) + 1) % lista.length];
}
let nacisnietoE = -1e9; // kiedy gracz sam zaczął rozmowę
const AKCJE = {
  ShiftLeft: nacisnijPrzewrot, ShiftRight: nacisnijPrzewrot, KeyE: () => { nacisnietoE = performance.now(); rzeczObok()?.zrob(); }, KeyR: () => wypijMiksture(), KeyT: () => wypijEnergie(), KeyG: () => przelaczAutomat(), KeyF: () => rzucBombe(), KeyV: () => wsiadz(), KeyH: () => zacznijPowrot(), KeyL: () => otworzOkno("rozwoj"), Tab: nastepnyCel,
  Enter: () => otworzCzat(), KeyU: () => wydajRozkaz(),
  KeyC: () => otworzOkno("postac"), KeyI: () => otworzOkno("ekwipunek"), KeyK: () => otworzOkno("umiejetnosci"), KeyM: () => otworzOkno("mapa"), KeyB: () => otworzOkno("bestiariusz"), KeyP: () => otworzOkno("pupil"), KeyJ: () => otworzOkno("sezon"), KeyZ: () => otworzOkno("zestawy"), KeyO: () => otworzOkno("osiagniecia"), KeyN: () => otworzOkno("niebo"), Escape: () => (okno ? zamknijOkno() : otworzOkno("ustawienia")),
};
// Naciśnięty klawisz albo przycisk myszy. Zwraca true, gdy gra go użyła.
function wcisnijKlawisz(fizyczny, powtorka = false) {
  if (czekaNaKlawisz) { const k = czekaNaKlawisz; czekaNaKlawisz = null; if (fizyczny !== "Escape") zmienKlawisz(k, fizyczny); odswiezOkno(); return true; }
  const kod = domyslnyKlawisz(fizyczny), numer = /^(Digit|Numpad)(\d)$/.exec(kod);
  if (okno === "rozmowa" && darPokazany && wyprawa?.doWyboru && numer) { if (!powtorka) wezDar(wyprawa.doWyboru[numer[2] - 1]); return true; }
  const cyfra = okno === "rozmowa" && /^(?:Digit|Numpad)(\d)$/.exec(fizyczny);
  if (cyfra) { if (!powtorka) wybierzCyfra(cyfra[1]); return true; }
  if (okno === "rozmowa" && /^Arrow(Left|Right)$/.test(fizyczny)) { numerujWybory(fizyczny === "ArrowRight" ? 1 : -1); return true; }
  if (okno && (!AKCJE[kod] || !/^(Key[BCIJKLMNOPEZ]|Escape)$/.test(kod))) return false;
  if (okno && kod === "KeyE") { zamknijOkno(); return true; }
  const znany = Boolean(AKCJE[kod] || KIERUNKI[kod] || kod === "Space" || numer);
  if (powtorka || !kod) return znany;
  klawisze.add(kod);
  if (kod === "Space") nacisnijAtak();
  if (numer) { const c1 = pasekCiosow[(Number(numer[2]) + 9) % 10]; nacisnijCios(c1); } else AKCJE[kod]?.();
  return znany;
}
function przygotujSterowanie() {
  for (const z of ["pointerup", "keydown"]) document.addEventListener(z, obudzDzwiek);
  document.addEventListener("keydown", (z) => {
    if (trwaScena) return klawiszSceny(z);
    if (!wGrze || z.ctrlKey || z.altKey || z.metaKey || ["SELECT", "INPUT"].includes(z.target.tagName) && z.code !== "Escape") return;
    if (z.code === "Enter" && !czekaNaKlawisz && z.target.matches?.("button:focus-visible, summary")) return; // przycisk wybrany klawiaturą
    if (wcisnijKlawisz(z.code, z.repeat)) z.preventDefault();
  });
  document.addEventListener("keyup", (z) => klawisze.delete(domyslnyKlawisz(z.code)));
  // Środkowy i boczne przyciski myszy działają jak klawisze i też można je przypisać.
  document.addEventListener("mousedown", (z) => { if (wGrze && !trwaScena && NAZWY_KLAWISZY["Mouse" + z.button] && wcisnijKlawisz("Mouse" + z.button)) z.preventDefault(); });
  document.addEventListener("mouseup", (z) => { if (!NAZWY_KLAWISZY["Mouse" + z.button]) return; if (wGrze) z.preventDefault(); klawisze.delete(domyslnyKlawisz("Mouse" + z.button)); });
  addEventListener("blur", () => { klawisze.clear(); myszAtakuje = false; });
  document.addEventListener("visibilitychange", () => { if (document.hidden && wGrze) zapiszGre(); });
  addEventListener("pagehide", () => { if (wGrze) zapiszGre(); });
  addEventListener("resize", dopasujEkran);

  const pole = element("swiat");
  let obracam = null;
  pole.addEventListener("contextmenu", (z) => z.preventDefault());
  pole.addEventListener("pointerdown", (z) => {
    if (z.pointerType === "touch") return;
    if (z.button === 2) { obracam = z.clientX; pole.setPointerCapture(z.pointerId); return; }
    if (z.button !== 0) return;
    if (chwycMebel(z)) return;
    myszAtakuje = true;
    wskazCel(z); nacisnijAtak();
  });
  pole.addEventListener("pointermove", (z) => { if (obracam !== null) { widok.kat -= (z.clientX - obracam) * 0.006; obracam = z.clientX; } });
  addEventListener("pointermove", ciagnijMebel); addEventListener("pointerup", puscMebel); addEventListener("pointercancel", puscMebel);
  addEventListener("pointerup", () => { obracam = null; myszAtakuje = false; });
  pole.addEventListener("wheel", (z) => { widok.odleglosc = ogranicz(widok.odleglosc + Math.sign(z.deltaY) * 1.3, 4.5, 30); }, { passive: true });

  // Telefon: drążek po lewej, przyciski po prawej.
  const d = element("drazek"), galka = element("galka");
  const przesun = (z) => { const r = d.getBoundingClientRect(), x = z.clientX - r.left - r.width / 2, y = z.clientY - r.top - r.height / 2, dl = Math.max(1, Math.hypot(x, y) / (r.width / 2)); drazek = { x: x / dl / (r.width / 2), z: y / dl / (r.width / 2) }; galka.style.transform = `translate(${x / dl}px, ${y / dl}px)`; };
  d.addEventListener("pointerdown", (z) => { d.setPointerCapture(z.pointerId); przesun(z); });
  d.addEventListener("pointermove", (z) => { if (drazek) przesun(z); });
  for (const n of ["pointerup", "pointercancel"]) d.addEventListener(n, () => { drazek = null; galka.style.transform = ""; });
  const a = element("dotyk-atak");
  a.addEventListener("pointerdown", (z) => { z.stopPropagation(); a.setPointerCapture(z.pointerId); klawisze.add("Space"); nacisnijAtak(); });
  for (const n of ["pointerup", "pointercancel"]) a.addEventListener(n, () => klawisze.delete("Space"));
  // Przeglądarka wysyła „click” tylko za pierwszy palec, a ten trzyma drążek. Dlatego przyciski walki działają już od dotknięcia.
  const hud = element("hud"), przyciskWalki = (z) => z.pointerType === "touch" && z.target.closest?.("#dol button:not(#obok), #dotyk-unik, #mapka"); // #obok ma własną obsługę niżej: inaczej działałby dwa razy, przy dotknięciu i przy puszczeniu
  hud.addEventListener("pointerdown", (z) => { const b2 = przyciskWalki(z); if (b2 && !b2.disabled) { b2.releasePointerCapture?.(z.pointerId); b2.click(); } });
  hud.addEventListener("click", (z) => { if (z.isTrusted && przyciskWalki(z)) z.stopImmediatePropagation(); }, true); // spóźniony „click” po tym samym dotknięciu
  hud.addEventListener("contextmenu", (z) => z.preventDefault());
  element("dotyk-unik").onclick = nacisnijPrzewrot;
  element("mapka").onclick = () => otworzOkno("mapa");
  element("obok").onclick = () => rzeczObok()?.zrob();
  // Skrzynie i rozmowy mają działać także wtedy, gdy drugi palec trzyma drążek. Dopiero przy puszczeniu, żeby to samo dotknięcie nie wybrało odpowiedzi w nowym oknie.
  element("obok").addEventListener("touchend", (z) => { z.preventDefault(); const p = z.changedTouches[0], r = element("obok").getBoundingClientRect(); if (p.clientX > r.left - 12 && p.clientX < r.right + 12 && p.clientY > r.top - 12 && p.clientY < r.bottom + 12) element("obok").click(); });
  element("mikstura").onclick = () => wypijMiksture();
  element("mikstura-energii").onclick = () => wypijEnergie();
  element("bomba").onclick = () => rzucBombe();
  element("jazda").onclick = () => wsiadz();
  for (const [id, zrob] of [["urzadz", rozmowaMebli], ["zarzadzaj", rozmowaDom], ["ksiega", otworzKsiege], ["wyjdz", wyjdzZDomu], ["obroc", obrocMebel], ["odloz", odlozPrzymiarke]]) element("dom-" + id).onclick = zrob;
  element("lezysz-wyjdz").onclick = poddajSie;
  element("przycisk-powrot").onclick = () => zacznijPowrot();
  przygotujCzat();
  element("przycisk-auto").onclick = () => przelaczAutomat();
  przygotujRady();
  przygotujDotyk(); podpiszKlawisze(); ustawWielkosc();
  element("samouczek-pomin").onclick = () => { if (spotkanie) return zamknijSpotkanie(); postac.samouczek = 99; if (wyprawa?.krater) wrocDoKrainy(); else zapiszGre(); };
  element("okno-zamknij").onclick = zamknijOkno;
  element("scena").onclick = (z) => { if (!z.target.closest("button")) dalejScena(); };
  element("scena-dalej").onclick = dalejScena; element("scena-pomin").onclick = pominScene;
  element("zaslona").onpointerdown = (z) => { if (z.target === element("zaslona")) zamknijOkno(); };
}
// Kliknięcie we wroga wybiera go na cel, a kliknięcie obok obraca postać.
function wskazCel(z) {
  let najlepszy = null, d = 46;
  for (const w of wrogowie) { if (w.martwy || w.schowany) continue; const e = naEkran(w.x, w.y + w.skala * 0.9, w.z); if (e) { const q = Math.hypot(e[0] - z.clientX, e[1] - z.clientY); if (q < d) { d = q; najlepszy = w; } } }
  if (najlepszy) cel = celReczny = najlepszy;
  const e = naEkran(bohater.x, bohater.y + 1, bohater.z);
  if (e && !najlepszy && bohater.atak < 0) { const x = z.clientX - e[0], y = z.clientY - e[1], c1 = Math.cos(widok.kat), s1 = Math.sin(widok.kat); bohater.kat = Math.atan2(x * c1 + y * s1, -x * s1 + y * c1); }
  return najlepszy;
}

// ---------- Pętla ----------

let zegarMiejsc = 0;
function krokGry(dt) {
  // Okno zatrzymuje grę, ale nie wtedy, gdy obok walczy ktoś jeszcze.
  if (okno) { wcisniete = null; if (graWspolnie()) krokWalki(dt, 0, 0); return; }
  let [sx, sz] = kierunekRuchu();
  if (klawisze.has("KeyQ")) widok.kat -= dt * 1.8;
  if (klawisze.has("KeyX")) widok.kat += dt * 1.8;
  const reka = sx || sz || klawisze.has("Space") || myszAtakuje;
  if (automat && !reka && !lowienie && !powrot) { myslAutomat(dt); [sx, sz] = ruchAutomatu = uwazajNaPily(ruchAutomatu); }
  else if (autoAtak && !reka && !lowienie && !powrot) myslAtak(dt);
  if (lowienie) { ruszLowienie(dt, klawisze.has("Space") || myszAtakuje, sx || sz); sx = sz = 0; }
  else { wykonajWcisniete(dt); if ((klawisze.has("Space") || myszAtakuje) && atakuj() && wcisniete?.co === "atak") wcisniete = null; }
  krokWalki(dt, sx, sz);
  if (bohater && miejsce) { ruszWnetrze(dt); ruszObejscie(dt); ruszPochwale(dt); wyslijDuchy(); }
  if (bohater) ruszPowrot(dt, sx || sz);
  if (miejsce && bohater) ruszDary(dt);
  if (!miejsce) return;
  ruszNpc(dt);
  if (!bohater || okno) return;
  ruszWspomnienia(); ruszWynikLochu(dt); ruszCele(dt); ruszOpowiesc(dt); ruszPogode(dt); ruszZbiory(dt); ruszSekrety(dt); ruszOdkrycia(dt); ruszDodatek(dt);
  if ((zegarMiejsc += dt) > 1) { zegarMiejsc = 0; odwiedzStrefe(); sprawdzPupile(); pilnujBossaSwiata(); pilnujZnacznika(); pilnujRubiezy(); pilnujPatroli(); pilnujSzlaku(); pilnujOblezenia(); pilnujRywala(); pilnujJednegoZycia(); pilnujBudowy(); pilnujPrzybycia(); pilnujSpotkan(); pilnujDomu(); pilnujZyciaDomu(); pilnujCzynszu(); pilnujSezonu(); pilnujZnajomych(); pilnujDodatku(); odkryjOkna(); if (kodZaproszenia && !pokazZaproszenie.bylo) pokazZaproszenie(); }
}
function petla(teraz) {
  requestAnimationFrame(petla);
  if (!wGrze) return;
  const dt = ogranicz((teraz - ostatniCzas) / 1000 || 0, 0, 0.05);
  pilnujPlynnosci((teraz - ostatniCzas) / 1000 || 0);
  ostatniCzas = teraz;
  ruszPada(dt);
  krokGry(dt * Math.min(tempoCzasu(dt), tempoTrafienia(dt)));
  ruszWspolna(dt);
  if (bohater) ruszSamouczek(okno ? 0 : dt);
  narysujKlatke(dt);
  ruszMuzyke(dt);
}
function narysujKlatke(dt) {
  WSPOLNE.czas.value += dt;
  if (!okno || graWspolnie()) ruszEfekty(dt, bohater.x, bohater.z);
  ustawKamere(dt);
  if (miejsce.sciany) schowajSciany();
  przejrzyjScene();
  // Cienie liczymy co drugą klatkę: różnicy nie widać, a to połowa ich kosztu.
  klatkaCieni = (klatkaCieni + 1) % ODCIAZENIE.cienie[odciazenie];
  if (!klatkaCieni) rysownik.shadowMap.needsUpdate = true;
  // Oszczędna grafika: to, co i tak ginie we mgle, w ogóle się nie rysuje.
  const daleko = ustawienia.oszczednie && miejsce.rodzaj === "kraina" ? Math.ceil(scena.fog.far / 5) * 5 + 5 : 420;
  if (kamera.far !== daleko) { kamera.far = daleko; kamera.updateProjectionMatrix(); }
  ruszKarte(dt);
  rysownik.render(scena, kamera);
  rysujWarstwe(okno && !graWspolnie() ? 0 : dt);
  zegarHud -= dt; zegarZapisu += dt;
  if (zegarHud <= 0) { zegarHud = 0.08; odswiezHud(); if (!element("mapka").hidden) rysujMape(element("mapka"), 190, miejsce.pokoje ? 6 : wyprawa ? (miejsce.mgla ? 1.9 : 2.8) : 1.15, wyprawa && !miejsce.mgla ? { x: 0, z: 0 } : bohater, false); }
  if (zegarZapisu > 20) { zegarZapisu = 0; zapiszGre(); }
}

// ---------- Wybór postaci ----------

let podgladPostaci = null;
function rysujWybor() {
  const plec = wybranaPlec();
  kolejkaKart.length = 0; rysujWyborPlci();
  element("klasy").replaceChildren(...Object.entries(KLASY).map(([id, k]) => {
    const zapisy = zapisyKlasy(id), [zapis] = zapisy, otwarta = klasaOtwarta(id), o = OSIAGNIECIA[k.premium], b2 = guzik("", () => zacznij(id, zapis), !otwarta, "klasa" + (k.premium ? " premium" : "") + (k.ostrzezenie ? " ryzyko" : ""));
    const znak = el("span", otwarta ? k.ikona : "🔒", "znak"), kto = zapis || nowaPostac(id, plec);
    if (otwarta) portretNaKarte(znak, kto);
    b2.append(znak, el("strong", `${otwarta ? k.ikona + " " : ""}${nazwaKlasy(kto)}`), el("small", k.opis.replace("Premium. ", "")), el("em", !otwarta ? `Odblokuj: ${o.opis}` : zapis ? `Graj dalej: ${znakZycia(zapis)}${zapis.imie}, poziom ${zapis.poziom}` : `Nowa postać: ${PLCI[plec][1].toLowerCase()}${wybraneJedno ? ", jedno życie" : ""}`));
    b2.onmouseenter = b2.onfocus = () => pokazPodglad(id, zapis);
    const w = el("div", "", "wpis", [b2]);
    for (const z of zapisy) {
      let pewny = false;
      const graj = guzik(`${znakZycia(z)}${z.imie}, poziom ${z.poziom}`, () => zacznij(id, z), false, "usun"), usun = guzik("Usuń", () => { if (!pewny) { pewny = true; usun.textContent = "Na pewno? Kliknij jeszcze raz"; return; } usunZapis(id, z.miejsceZapisu); rysujWybor(); }, false, "usun");
      usun.setAttribute("aria-label", `Usuń postać ${z.imie}`);
      graj.onmouseenter = graj.onfocus = () => pokazPodglad(id, z);
      w.append(el("div", "", "zapis", zapisy.length > 1 ? [graj, usun] : [usun]));
    }
    if (zapis && zapisy.length < MIEJSCA_ZAPISU) w.lastChild.prepend(guzik(`+ Nowa postać: ${PLCI[plec][1].toLowerCase()}`, () => zacznij(id, null), false, "usun"));
    return w;
  }));
}
function pokazPodglad(id, zapis) {
  if (podgladPostaci) scena.remove(podgladPostaci.grupa);
  ogladana = id;
  podgladPostaci = modelBohatera(zapis || nowaPostac(id, wybranaPlec()), 1);
  scena.add(podgladPostaci.grupa);
}
function zacznij(id, zapis, zgoda = false) {
  const pytania = zapis || zgoda ? [] : [id === "odmieniec" && ostrzezPrzedOdmiencem, wybraneJedno && ostrzezPrzedJednym].filter(Boolean);
  if (pytania.length) return void (async () => { for (const pytaj of pytania) if (!await pytaj()) return; zacznij(id, null, true); })();
  if (podgladPostaci) scena.remove(podgladPostaci.grupa);
  // Ekran wyboru mógł czekać długo, a postać grała w innej karcie.
  const swiezy = zapis && odczytajZapis(id, zapis.miejsceZapisu);
  if ((swiezy?.czasZapisu || 0) > (zapis?.czasZapisu || 0)) zapis = swiezy;
  const pierwsza = !zapis && pierwszaGra(), nowy = !zapis && nowyGracz();
  postac = zapis || { ...nowaPostac(id, wybranaPlec()), miejsceZapisu: Math.max(0, wolneMiejsceZapisu(id)), jednoZycie: wybraneJedno };
  if (zapis) zrobKopie(zapis);
  if (!zapis && nowy) postac.widziane.powoli = 1;
  const { trwa } = postac;
  dolozMoce(postac);
  odbierzPaczki();
  przeliczPostac();
  if (!zapis) { const bron = Object.keys(SPRZET[id]).find((t) => SPRZET[id][t].miejsce === "bron"); postac.ekwipunek.bron = stworzPrzedmiot(bron, 1, "zwykly"); postac.punktyUmiejetnosci = 1; }
  element("start").hidden = true; element("hud").hidden = false;
  wGrze = true; ostatniCzas = performance.now();
  bohater = null; automat = autoAtak = false;
  wejdzDoKrainy(krainaOtwarta(postac.kraina) ? postac.kraina : "poludnie");
  odswiezPasek();
  obudzDzwiek();
  odkryjOkna(true);
  if (pierwsza) return zacznijPoczatek();
  if (!zapis || postac.widziane.poczatek && !postac.widziane.prolog) zaplanujScene("prolog"); else postac.widziane.prolog ||= 1;
  if (postac.poziom > 3 || postac.obieg) postac.samouczek = 99;
  if (trwa) { postac.trwa = trwa; if (trwa.krater) { postac.kolejka = postac.kolejka.filter((x) => x !== "prolog"); wrocDoWyprawy(); } else zapytajOWyprawe(); }
}

function uruchom() {
  ustawienia.prosto ??= doDotyku; // telefon zaczyna od prostszej grafiki, a wybór z ustawień zostaje
  const plotno = element("swiat");
  try { rysownik = new THREE.WebGLRenderer({ canvas: plotno, antialias: true, powerPreference: "high-performance" }); } catch {
    element("start").replaceChildren(el("h1", "RPG Rozwój 3D"), el("p", "Ta przeglądarka nie potrafi pokazać grafiki 3D (WebGL). Włącz przyspieszenie sprzętowe w ustawieniach albo spróbuj w innej przeglądarce."));
    return;
  }
  rysownik.toneMapping = THREE.ACESFilmicToneMapping;
  rysownik.toneMappingExposure = 1.08;
  rysownik.shadowMap.type = THREE.PCFShadowMap;
  rysownik.shadowMap.autoUpdate = false;
  kamera = new THREE.PerspectiveCamera(42, 1, 0.5, 420);
  przygotujScene();
  przygotujEfekty();
  ustawJakosc(); ustawCzystyEkran();
  dopasujEkran();
  przygotujSterowanie();
  // W tle ekranu wyboru stoi postać na placu miasta.
  zbudujKraine("poludnie");
  pokazPodglad("wojownik", odczytajZapis("wojownik"));
  rysujWybor();
  const tlo = (t) => {
    if (wGrze) return;
    requestAnimationFrame(tlo);
    const a = t / 9000 + 0.5;
    if (podgladPostaci) { podgladPostaci.grupa.position.set(0, miejsce.wysokosc(0, 8), 8); podgladPostaci.grupa.rotation.y = a * 2; ruszModel(podgladPostaci, { t: t / 1000, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 }); }
    const szeroki = innerWidth > 900, bok = szeroki ? -1.8 : 0;
    kamera.position.set(bok, 1.9, 12.3); kamera.lookAt(bok, szeroki ? 0.95 : -0.2, 8);
    slonce.position.set(-8, 24, 26); slonce.target.position.set(0, 0, 8);
    WSPOLNE.czas.value = t / 1000; WSPOLNE.bohater.value.set(0, 999, 8); ruszTrawe(0, 8);
    rysownik.shadowMap.needsUpdate = true;
    rysownik.render(scena, kamera);
  };
  const przenies = el("details", "", "", [el("summary", "Przenieś zapis z innego komputera"), panelPrzenoszenia()]);
  element("start").append(przenies);
  przygotujChmure();
  document.querySelector("#start h1").before(przyciskJezyka());
  requestAnimationFrame(tlo);
  requestAnimationFrame(petla);
}
uruchom();
