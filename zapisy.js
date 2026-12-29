// Ochrona postępu: trzy miejsca na postać każdej klasy, kopia zapasowa, wracanie do przerwanej wyprawy i przenoszenie zapisu.

const MIEJSCA_ZAPISU = 3;
const IMIONA = ["Sasza", "Jagon", "Nemir", "Tarn", "Orin", "Kos", "Cis", "Żar", "Wichura", "Borsuk", "Mirt", "Ryś", "Świt", "Popiel", "Dar", "Jaskier", "Rdest", "Wrzos", "Bursztyn", "Szelest"];
const kluczZapisu = (id, m = 0) => "rpg3d-" + id + (m ? "-" + (m + 1) : "");

function czytajStan(klucz, id, m) {
  try {
    const stan = JSON.parse(localStorage.getItem(klucz) || "null");
    if (!stan?.postac || stan.postac.klasa !== id) return null;
    const pusta = nowaPostac(id);
    return { ...pusta, ...stan.postac, licznik: { ...pusta.licznik, ...stan.postac.licznik }, imie: stan.postac.imie || IMIONA[(id.length * 5 + m * 7) % IMIONA.length], miejsceZapisu: m };
  } catch { return null; }
}
// Gdy główny zapis jest uszkodzony, wraca kopia z początku ostatniej gry.
const odczytajZapis = (id, m = 0) => czytajStan(kluczZapisu(id, m), id, m) || czytajStan(kluczZapisu(id, m) + "-kopia", id, m);
const zapisyKlasy = (id) => Array.from({ length: MIEJSCA_ZAPISU }, (_, m) => odczytajZapis(id, m)).filter(Boolean).sort((x, y) => (y.czasZapisu || 0) - (x.czasZapisu || 0));
const wolneMiejsceZapisu = (id) => { for (let m = 0; m < MIEJSCA_ZAPISU; m++) if (!odczytajZapis(id, m)) return m; return -1; };

let bladZapisu = false;
// Ta sama postać w dwóch kartach: gra należy do tej, która zapisała ostatnia. Druga niczego już nie zapisuje i prosi o wczytanie gry od nowa.
let przejeta = false, zapisanyKlucz = "";
function nowszyZapis(p) {
  const klucz = kluczZapisu(p.klasa, p.miejsceZapisu);
  let stan = null;
  try { stan = localStorage.getItem(klucz); } catch { return false; }
  // Postać z jednym życiem, która zniknęła z pamięci, poległa w innej karcie.
  if (!stan) return Boolean(p.jednoZycie) && zapisanyKlucz === klucz;
  return Number(/"czasZapisu":(\d+)/.exec(stan)?.[1] || 0) > (p.czasZapisu || 0);
}
function pilnujKarty() {
  const p = odlozonaPostac || postac;
  if (przejeta) return true;
  if (!p || p.polegla || !nowszyZapis(p)) return false;
  przejeta = true; wGrze = false;
  if (wspolna) zakonczWspolna();
  if (trwaScena) pominScene();
  pokazRozmowe("Gra działa w innej karcie", [`${p.imie} gra teraz w innej karcie albo oknie i tam jest nowszy zapis.`, el("p", "Ta karta niczego już nie zapisuje, żeby nie cofnąć postępu. Możesz ją zamknąć.")], []);
  element("okno-akcje").replaceChildren(guzik("Graj tutaj od ostatniego zapisu", () => location.reload(), false, "glowny"));
  element("okno-zamknij").hidden = true;
  return true;
}
addEventListener("storage", (z) => { const p = odlozonaPostac || postac; if (wGrze && p && z.key === kluczZapisu(p.klasa, p.miejsceZapisu)) pilnujKarty(); });
// Życie i energia zostają w zapisie wyprawy, żeby odświeżenie strony nie leczyło.
function zapamietajSily() {
  if (wyprawa && !odlozonaPostac && postac.trwa && bohater && !bohater.martwy && bohater.zycie > 0) Object.assign(postac.trwa, { zycie: bohater.zycie, energia: bohater.energia, szansaOd: bohater.drugaSzansaOd || 0 });
}
function zapiszGre() {
  const prawdziwa = odlozonaPostac || postac; // bohatera dnia nigdy nie zapisujemy
  if (!prawdziwa || prawdziwa.polegla) return; // poległego z jednym życiem już nie zapisujemy
  if (pilnujKarty()) return;
  prawdziwa.czasZapisu = Math.max(Date.now(), (prawdziwa.czasZapisu || 0) + 1); // zawsze rośnie, także po cofnięciu zegara
  zapamietajSily();
  let blad = false;
  try { const klucz = kluczZapisu(prawdziwa.klasa, prawdziwa.miejsceZapisu); localStorage.setItem(klucz, JSON.stringify({ wersja: WERSJA_ZAPISU, postac: prawdziwa })); zapisanyKlucz = klucz; } catch { blad = true; }
  if (blad !== bladZapisu) { bladZapisu = blad; element("blad-zapisu").hidden = !blad; }
}
function zrobKopie(p) {
  const klucz = kluczZapisu(p.klasa, p.miejsceZapisu);
  try { const stan = localStorage.getItem(klucz); if (stan) localStorage.setItem(klucz + "-kopia", stan); } catch { /* brak miejsca: gramy bez kopii */ }
}
function usunZapis(id, m) { localStorage.removeItem(kluczZapisu(id, m)); localStorage.removeItem(kluczZapisu(id, m) + "-kopia"); skasowanoPostac(kluczZapisu(id, m)); }

// ---------- Przerwana wyprawa ----------

// postac.trwa: tyle z wyprawy, ile trzeba, żeby do niej wrócić. punkt: komnata za ostatnim pokonanym strażnikiem.
function zapamietajWyprawe() {
  if (wyprawa.wyzwanie || wyprawa.wieza || wyprawa.weekend || wyprawa.potyczka || wyprawa.spotkanieRywala) return;
  if (wyprawa.gosc) { postac.trwa = null; return zapiszGre(); } // do cudzej wyprawy nie da się wrócić po ponownym otwarciu gry
  const { stan, poczatek, wspolny, druzyna: osob, pietro: nr, ilu, schodzi, wszyscyLeza, przegrana, ...reszta } = wyprawa;
  postac.trwa = structuredClone(reszta);
  zapiszGre();
}
const kosztPowrotu = () => Math.round(postac.zloto * 0.1);
// Po porażce zostaje tylko droga od ostatniego strażnika. oplata: zapłata przy powrocie, także po ponownym otwarciu gry.
function wyprawaPoPorazce() {
  if (wyprawa?.wyzwanie) return;
  przegrajZaklad("padasz w lochu");
  if (postac.trwa) for (const k of ["zycie", "energia", "szansaOd"]) delete postac.trwa[k]; // po porażce wstaje się zdrowym
  if (wyprawa?.spotkanieRywala) poSpotkaniu(false);
  zaliczWeekend();
  postac.trwa = wyprawa?.krater ? { ...postac.trwa, oplata: 0 } : wyprawa?.punkt ? { ...postac.trwa, komnata: wyprawa.punkt, tajny: false, czekaTajny: false, oplata: kosztPowrotu() } : null;
  zapiszGre();
}
function wrocDoWyprawy() {
  const { oplata = 0, zycie, energia, szansaOd = 0, ...opis } = postac.trwa;
  postac.zloto = Math.max(0, postac.zloto - oplata);
  if (bohater) { scena.remove(bohater.model.grupa); bohater = null; }
  okno = null; element("zaslona").hidden = true;
  zacznijWyprawe(opis);
  if (zycie > 0) { Object.assign(bohater, { zycie: Math.min(zycie, maksZycie()), energia: Math.min(energia ?? maksEnergia(), maksEnergia()), drugaSzansaOd: szansaOd }); zapiszGre(); }
  oglos("Wracasz na szlak", nazwaMiejsca());
}
// Po ukończonym lochu nie ma do czego wracać, a po strażniku wraca się za niego. Dzięki temu nikt nie pokona tego samego bossa dwa razy.
function posunWyprawe(koniec) {
  if (!postac.trwa || wyprawa.krater) return;
  const { komnata, tajny, czekaTajny, otchlan, rajd, punkt } = wyprawa;
  if (koniec) postac.trwa = null;
  else if (czekaTajny) Object.assign(postac.trwa, { komnata, punkt, tajny: Boolean(tajny), czekaTajny: false, wybrana: null });
  else if (komnata % 5 === 4 || rajd && komnata % 3 === 2) Object.assign(postac.trwa, { komnata: komnata + 1, punkt, wybrana: null, ...(otchlan ? { otchlan: structuredClone(otchlan) } : {}) });
  else return;
  zapiszGre();
}
function zapytajOWyprawe() {
  const t = postac.trwa, gdzie = t.pojedynek ? `pojedynek, ${t.pojedynek.imie}` : t.tydzien ? `loch tygodnia, piętro ${t.komnata + 1}` : t.rajd ? `rajd, piętro ${t.komnata + 1}` : t.jaskinia ? "ukryta jaskinia" : t.tajny ? `${LOCHY[t.loch].nazwa}, ukryta komnata` : t.otchlan ? `Otchłań, piętro ${t.komnata + 1}` : t.tytan ? `legowisko: ${PRZECIWNICY[t.tytan].nazwa}` : `${LOCHY[t.loch].nazwa}, komnata ${t.komnata + 1}`;
  pokazRozmowe("Niedokończona wyprawa", [`Ostatnio przerwano ją tutaj: ${gdzie}.`, t.oplata ? el("p", `Powrót kosztuje ${liczba(t.oplata)} złota.`, "ciche") : null], [["Wróć do lochu", wrocDoWyprawy], ["Zostań w mieście", () => { postac.trwa = null; zamknijOkno(); }]]);
}

// ---------- Przenoszenie zapisu ----------

const ZNAK_KODU = "RPG3D1:";
function kodZapisu() {
  zapiszGre(); zapiszKonto();
  const wszystko = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("rpg3d-") && !k.endsWith("-kopia")) wszystko[k] = localStorage.getItem(k); }
  let znaki = "";
  for (const bajt of new TextEncoder().encode(JSON.stringify(wszystko))) znaki += String.fromCharCode(bajt);
  return ZNAK_KODU + btoa(znaki);
}
// Zwraca { klucz: wartość } albo null, gdy kod jest zły.
function odczytajKod(kod) {
  try {
    const czysty = kod.replace(/\s/g, "");
    if (!czysty.startsWith(ZNAK_KODU)) return null;
    const dane = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(czysty.slice(ZNAK_KODU.length)), (z) => z.charCodeAt(0))));
    const dobre = Object.entries(dane).filter(([k, w]) => /^rpg3d-[a-z0-9-]+$/.test(k) && typeof w === "string" && JSON.parse(w) && (k === KLUCZ_KONTA || KLASY[JSON.parse(w).postac?.klasa]));
    return dobre.length ? Object.fromEntries(dobre) : null;
  } catch { return null; }
}
function wczytajKod(kod) {
  const dane = odczytajKod(kod);
  if (!dane) return false;
  wGrze = false; postac = null; odlozonaPostac = null; // bieżąca gra nie może już nadpisać wczytanej
  for (const [k, w] of Object.entries(dane)) localStorage.setItem(k, w);
  location.reload();
  return true;
}
function panelPrzenoszenia() {
  const pole = el("textarea"), wynik = el("p", "", "ciche"), plik = el("input");
  pole.rows = 3; pole.placeholder = "Tu wklej kod zapisu"; pole.setAttribute("aria-label", "Kod zapisu");
  plik.type = "file"; plik.accept = ".txt"; plik.hidden = true;
  plik.onchange = async () => { if (plik.files[0]) { pole.value = await plik.files[0].text(); wynik.textContent = "Plik gotowy. Naciśnij „Wczytaj”."; } };
  let pewny = false;
  const wczytaj = guzik("Wczytaj", () => {
    const dane = odczytajKod(pole.value);
    if (!dane) { wynik.textContent = "Ten kod jest pusty albo niepełny. Skopiuj go jeszcze raz w całości."; return; }
    if (!pewny) { pewny = true; wczytaj.textContent = "Na pewno? Zastąpi postacie na tych samych miejscach"; return; }
    if (!wczytajKod(pole.value)) wynik.textContent = "Nie udało się wczytać zapisu.";
  });
  return el("div", "", "przenoszenie", [el("div", "", "rzad", [
    guzik("Skopiuj kod", () => { pole.value = kodZapisu(); pole.select(); navigator.clipboard?.writeText(pole.value).then(() => { wynik.textContent = "Skopiowano. Wklej kod w grze na drugim komputerze."; }, () => { wynik.textContent = "Kod jest w polu poniżej. Skopiuj go ręcznie."; }); }),
    guzik("Pobierz plik", () => { const a = el("a"); a.href = URL.createObjectURL(new Blob([kodZapisu()], { type: "text/plain" })); a.download = `rpg-rozwoj-3d-${new Date().toISOString().slice(0, 10)}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); wynik.textContent = "Plik z zapisem pobrany."; }),
    guzik("Otwórz plik", () => plik.click()), wczytaj]), pole, plik, wynik]);
}
