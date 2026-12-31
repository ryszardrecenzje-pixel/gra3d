// Gra ze znajomymi bez serwera: kod bohatera, z którym można stoczyć pojedynek, i wynik wyzwania do wysłania.

const ZNAK_BOHATERA = "BOHATER1:", MIEJSCA_WYGLADU = ["bron", "druga", "glowa", "zbroja", "rekawice", "buty", "amulet"];
const CIOSY_BOHATERA = { wojownik: ["zamach", "szarza", "kolo"], zabojca: ["skok", "szarza", "kolo"], mag: ["deszcz", "krag", "fala"], nekromanta: ["deszcz", "krag", "kolo"], lowca: ["krag", "deszcz", "szarza"], paladyn: ["zamach", "fala", "skok"], mnich: ["skok", "zamach", "szarza"], wampir: ["krag", "skok", "deszcz"], szaman: ["deszcz", "fala", "krag"], smoczy: ["fala", "zamach", "skok"], odmieniec: ["skok", "zamach", "krag"] };
PRZECIWNICY.rywal = { ...PRZECIWNICY.krolCiszy, nazwa: "Rywal", slabosc: [], odpornosc: [], sztuczka: null, faza: "szal", rozmiar: 0.76, tajny: false, lupy: {} };
WYGLADY.rywal = WYGLADY.upadly;

const doKodu = (x) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(x))));
// w: strój, czyli barwnik, peleryna i skórka broni.
function kodBohatera(p = postac) {
  const sprzet = {};
  for (const m of MIEJSCA_WYGLADU) if (p.ekwipunek[m]) sprzet[m] = [p.ekwipunek[m].typ, p.ekwipunek[m].jakosc];
  return ZNAK_BOHATERA + doKodu({ k: p.klasa, g: p.plec, i: p.imie, p: p.poziom, s: sprzet, w: p.wyglad || {} });
}
// Kod pochodzi od obcej osoby, więc bierzemy z niego tylko to, co gra dobrze zna.
function odczytajBohatera(kod) {
  try {
    const czysty = String(kod).replace(/\s/g, "");
    if (!czysty.startsWith(ZNAK_BOHATERA) || czysty.length > 3000) return null;
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(czysty.slice(ZNAK_BOHATERA.length)), (z) => z.charCodeAt(0))));
    if (!Object.hasOwn(KLASY, d.k) || !Number.isFinite(d.p)) return null;
    const ekwipunek = {};
    for (const m of MIEJSCA_WYGLADU) { const [typ, jakosc] = Array.isArray(d.s?.[m]) ? d.s[m] : []; if (Object.hasOwn(SPRZET[d.k], typ) && SPRZET[d.k][typ].miejsce === m && Object.hasOwn(JAKOSCI, jakosc)) ekwipunek[m] = { typ, jakosc }; }
    const wyglad = { bezHelmu: d.w?.bezHelmu === true };
    for (const dzial of Object.keys(DZIALY_STROJU)) { const id = d.w?.[dzial]; if (typeof id === "string" && Object.hasOwn(STROJE, id) && STROJE[id].dzial === dzial) wyglad[dzial] = id; }
    return { wyglad, klasa: d.k, plec: d.g === "k" ? "k" : "m", imie: String(d.i || "Rywal").replace(/[^\p{L}\p{N} '-]/gu, "").slice(0, 18) || "Rywal", poziom: ogranicz(Math.round(d.p), 1, 9999), ekwipunek };
  } catch { return null; }
}
// Rywal dostaje poziom gracza, żeby szanse były równe. Lepszy sprzęt i wyższy poziom dają mu tylko małą przewagę.
function silaRywala(r) {
  const jakosc = Object.values(r.ekwipunek).reduce((s, x) => s + KOLEJNOSC_JAKOSCI.indexOf(x.jakosc), 0) / MIEJSCA_WYGLADU.length;
  return ogranicz(1.2 + jakosc * 0.09 + (r.poziom - postac.poziom) * 0.005, 1, 2);
}
function zacznijPojedynek(rywal) {
  if (tylkoSolo()) return dziennik(TYLKO_SOLO, "#ff9a8a");
  zamknijOkno();
  postac.rywale = [rywal, ...postac.rywale.filter((x) => x.imie !== rywal.imie || x.klasa !== rywal.klasa)].slice(0, 6);
  zacznijWyprawe({ loch: "korona", rozmiar: 0, pojedynek: rywal });
  oglos(`${rywal.imie}`, `${nazwaKlasy(rywal)}, poziom ${rywal.poziom}. Kto wygra?`);
}
function ubierzRywala(w) {
  const r = wyprawa.pojedynek;
  scena.remove(w.model.grupa); w.model = modelBohatera(r, 1.15); scena.add(w.model.grupa);
  Object.assign(w, { nazwa: r.imie, sztuczki: CIOSY_BOHATERA[r.klasa], zDystansu: KLASY[r.klasa].zasieg > 5, skala: 1.15, r: 0.6, doswiadczenie: 0, cechy: [], rola: null, bezLupow: true });
}
const kluczPojedynku = (r) => `${new Date().toISOString().slice(0, 10)}|${r.klasa}|${r.imie}`;
function koniecPojedynku() {
  if (wyprawa.spotkanieRywala) return poSpotkaniu(true);
  const r = wyprawa.pojedynek, klucz = kluczPojedynku(r), pierwszy = postac.ostatniPojedynek !== klucz;
  postac.licznik.pojedynki = (postac.licznik.pojedynki || 0) + 1;
  // Nagroda jest raz dziennie za rywala, żeby pojedynki nie zastąpiły przygody.
  if (pierwszy) { postac.ostatniPojedynek = klucz; polozLup({ x: 0, z: 0 }, { zloto: 100 + postac.poziom * 30 }); polozLup({ x: 0, z: 0 }, { sprzet: losowyLup(postac.poziom, null, "rzadki") }); }
  oglos("Wygrany pojedynek!", pierwszy ? `${r.imie} schyla głowę i oddaje ci zakład.` : `${r.imie} chce rewanżu. Nagroda wróci jutro.`);
  zagrajDzwiek("zwyciestwo"); sprawdzOsiagniecia(); zapiszGre();
}
async function skopiuj(tekst, pole) {
  try { await navigator.clipboard.writeText(tekst); dziennik("Skopiowano. Wklej to w wiadomości do znajomego.", "#8fe08a"); }
  catch { pole.value = tekst; pole.focus(); pole.select(); dziennik("Zaznaczono tekst. Skopiuj go przez Ctrl+C.", "#ffd8a0"); }
}
function rozmowaZnajomi() {
  const pole = el("textarea"), wynik = el("p", "", "ostrzezenie");
  pole.rows = 3; pole.placeholder = "Tu wklej kod bohatera od znajomego"; pole.setAttribute("aria-label", "Kod bohatera");
  const dzis = wynikDnia(dzisiaj()).punkty, adres = naItch ? ` ${ADRES_GRY}` : location.protocol === "https:" ? ` ${location.origin}${location.pathname}` : "";
  pokazRozmowe("Pojedynki ze znajomymi", ["„Twój znajomy ma dużą gębę? Niech przyśle bohatera, a stół do siłowania sam się znajdzie.”",
    el("p", "Wyślij znajomemu kod swojego bohatera. Gdy znajomy wklei go u siebie, zmierzy się z twoją postacią: jej wyglądem, bronią i stylem walki. Kod nie zawiera twojego zapisu."),
    el("div", "", "wybor", [guzik("Skopiuj kod mojego bohatera", () => skopiuj(kodBohatera(), pole), false, "glowny"), dzis ? guzik("Skopiuj wynik wyzwania dnia", () => skopiuj(`RPG Rozwój 3D, dzisiejsze wyzwanie: ${dzis} punktów. Pobijesz mnie?${adres}`, pole)) : null].filter(Boolean)),
    el("h3", "Zmierz się"), pole, wynik, guzik("Walcz!", () => { const r = odczytajBohatera(pole.value); if (!r) { wynik.textContent = "Ten kod jest niepełny albo uszkodzony. Poproś o niego jeszcze raz."; return; } zacznijPojedynek(r); }, false, "glowny"),
    postac.rywale.length ? el("h3", "Ostatni rywale") : null, postac.rywale.length ? el("div", "", "wybor", postac.rywale.map((r) => guzik(`${KLASY[r.klasa].ikona} ${r.imie}, poziom ${r.poziom}`, () => zacznijPojedynek(r)))) : null], [["Wróć do karczmy", rozmowaKarczma]]);
}
