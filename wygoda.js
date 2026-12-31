// Wygoda: samouczek, własne klawisze, pad, dotyk na telefonie i wielkość interfejsu.

// ---------- Własne klawisze ----------

// ustawienia.klawisze: { klawisz domyślny: klawisz gracza }. Reszta gry zna tylko klawisze domyślne.
const GRUPY_KLAWISZY = {
  "Ruch i kamera": { KeyW: "Do przodu", KeyS: "Do tyłu", KeyA: "W lewo", KeyD: "W prawo", KeyQ: "Obrót kamery w lewo", KeyX: "Obrót kamery w prawo", KeyV: "Wierzchowiec", KeyH: "Powrót do miasta", Enter: "Czat we wspólnej grze" },
  Walka: { Space: "Atak", ShiftLeft: "Przewrót", Tab: "Następny cel", KeyR: "Mikstura życia", KeyT: "Mikstura energii", KeyF: "Bomba", KeyG: "Walka automatyczna", KeyU: "Rozkaz dla bestii (Odmieniec)", KeyE: "Rozmowa, wejście, skrzynia" },
  Umiejętności: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => ["Digit" + n, `${n || 10}. miejsce na pasku`])),
  Okna: { KeyC: "Postać", KeyL: "Rozwój", KeyI: "Ekwipunek", KeyK: "Umiejętności", KeyM: "Mapa", KeyB: "Bestiariusz", KeyP: "Pupil", KeyJ: "Nagrody", KeyN: "Niebo", KeyO: "Osiągnięcia", KeyZ: "Zestawy" },
};
const DO_ZMIANY = Object.assign({}, ...Object.values(GRUPY_KLAWISZY));
const NAZWY_KLAWISZY = { Space: "Spacja", ShiftLeft: "Shift", ShiftRight: "Prawy Shift", Enter: "Enter", Tab: "Tab", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Backquote: "~", CapsLock: "Caps", Backspace: "⌫", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", IntlBackslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Insert: "Ins", Delete: "Del", Home: "Home", End: "End", PageUp: "PgUp", PageDown: "PgDn", Mouse1: "Mysz 3", Mouse3: "Mysz 4", Mouse4: "Mysz 5" };
const naKlawiszu = (domyslny) => ustawienia.klawisze?.[domyslny] || domyslny;
const nazwaKlawisza = (domyslny) => { const k = naKlawiszu(domyslny); return NAZWY_KLAWISZY[k] || k.replace(/^(Key|Digit)/, "").replace(/^Numpad/, "Num "); };
// Zamienia naciśnięty klawisz na domyślny odpowiednik. Puste, gdy ta czynność mieszka teraz gdzie indziej.
function domyslnyKlawisz(kod) {
  const z = ustawienia.klawisze || {}, d = Object.keys(z).find((x) => z[x] === kod);
  return d || (z[kod] ? "" : kod);
}
let czekaNaKlawisz = null, oZmianie = ""; // oZmianie: co się stało po ostatniej zmianie, pokazywane nad listą
// Tych klawiszy używa przeglądarka albo system, więc w walce mogłyby zamknąć kartę lub przerwać grę.
const ZAJETE_NA_STALE = /^(Escape|Control|Alt|Meta|ContextMenu|OS|F\d|Print|Pause|Scroll|NumLock|Arrow|Audio|Media|Browser|Launch)/;
function zmienKlawisz(domyslny, kod) {
  if (!kod || ZAJETE_NA_STALE.test(kod)) { oZmianie = "Tego klawisza używa przeglądarka albo gra, wybierz inny."; return; }
  const z = { ...ustawienia.klawisze }, stary = naKlawiszu(domyslny), zajety = Object.keys(DO_ZMIANY).find((x) => x !== domyslny && naKlawiszu(x) === kod);
  z[domyslny] = kod;
  if (zajety) z[zajety] = stary; // zamiana miejscami, żeby żadna czynność nie zginęła
  for (const x of Object.keys(z)) if (z[x] === x) delete z[x];
  ustawienia.klawisze = z;
  oZmianie = `${DO_ZMIANY[domyslny]}: ${nazwaKlawisza(domyslny)}.` + (zajety ? ` Ten klawisz był zajęty, więc „${DO_ZMIANY[zajety]}” ma teraz ${nazwaKlawisza(zajety)}.` : "");
  zapiszKonto(); podpiszKlawisze(); odswiezPasek();
}
// Nowe klawisze trafiają na wszystkie przyciski na ekranie i do ich podpowiedzi.
function podpiszKlawisze() {
  for (const [id, k] of Object.entries({ mikstura: "KeyR", "mikstura-energii": "KeyT", bomba: "KeyF", jazda: "KeyV", obok: "KeyE" })) element(id).querySelector("kbd").textContent = nazwaKlawisza(k);
  const podpisy = { mikstura: "KeyR", "mikstura-energii": "KeyT", bomba: "KeyF", jazda: "KeyV", "przycisk-auto": "KeyG", "przycisk-powrot": "KeyH", mapka: "KeyM" };
  for (const [id, k] of Object.entries(podpisy)) element(id).title = element(id).title.replace(/\([^)]*\)/, () => `(${nazwaKlawisza(k)})`);
  for (const b2 of document.querySelectorAll("#menu [data-grupa]")) { const okna = GRUPY_OKIEN[b2.dataset.grupa][1].filter((id) => OKNA[id][1].length === 1); if (okna.length) b2.title = okna.map((id) => `${OKNA[id][0]} (${nazwaKlawisza("Key" + OKNA[id][1])})`).join(", "); }
}
function panelKlawiszy() {
  const przyciski = [], grupa = ([nazwa, lista]) => el("section", "", "", [el("h4", nazwa), ...Object.entries(lista).map(([k, opis]) => {
    const b2 = guzik(nazwaKlawisza(k), () => { czekaNaKlawisz = k; for (const x of przyciski) { x.textContent = x === b2 ? "Naciśnij…" : x.dataset.nazwa; x.classList.toggle("czeka", x === b2); } b2.blur(); });
    b2.dataset.nazwa = nazwaKlawisza(k); b2.dataset.klawisz = k; b2.setAttribute("aria-label", `${opis}: ${nazwaKlawisza(k)}, zmień`);
    if (naKlawiszu(k) !== k) b2.classList.add("zmieniony");
    przyciski.push(b2);
    return el("div", "", "klawisz", [el("span", opis), b2]);
  })]);
  const p = el("div", "", "klawiatura", [el("p", "Kliknij przycisk, a potem naciśnij nowy klawisz albo boczny lub środkowy przycisk myszy. Esc przerywa zmianę."), el("p", oZmianie, "nagroda"), el("div", "", "dzialy", Object.entries(GRUPY_KLAWISZY).map(grupa)),
    el("p", "Na stałe: strzałki to też ruch, lewy przycisk myszy to też atak, prawy obraca kamerę, kółko przybliża, a Esc otwiera i zamyka to okno.", "ciche"),
    guzik("Przywróć domyślne", () => { ustawienia.klawisze = {}; oZmianie = "Klawisze są znowu domyślne."; zapiszKonto(); podpiszKlawisze(); odswiezPasek(); odswiezOkno(); }, !Object.keys(ustawienia.klawisze || {}).length)]);
  oZmianie = "";
  return doDotyku ? el("details", "", "kafel", [el("summary", "Klawisze (gdy masz klawiaturę)"), p]) : p;
}

// ---------- Pad ----------

// Pad udaje klawisze. Z przytrzymanym spustem przyciski A B X Y dają umiejętności: prawy 1–4, lewy 5–8.
const PRZYCISKI_PADA = { 0: "Space", 1: "ShiftLeft", 2: "KeyE", 3: "KeyR", 4: "KeyF", 5: "Tab", 8: "KeyM", 9: "Escape", 11: "KeyG", 12: "KeyT", 13: "KeyV", 14: "KeyC", 15: "KeyI" };
let pad = { x: 0, z: 0, wcisniete: new Set(), jest: false };
function ruszPada(dt) {
  const p = [...(navigator.getGamepads?.() || [])].find((x) => x?.connected);
  if (!p) { if (pad.jest) pad = { x: 0, z: 0, wcisniete: new Set(), jest: false }; return; }
  if (!pad.jest) { pad.jest = true; dziennik("Pad podłączony. Opis przycisków jest w Pomocy.", "#a8d8ff"); }
  const os = (i) => (Math.abs(p.axes[i] || 0) > 0.18 ? p.axes[i] : 0), teraz = new Set(p.buttons.map((b2, i) => (b2.pressed || b2.value > 0.4 ? i : -1)).filter((i) => i >= 0));
  pad.x = os(0); pad.z = os(1);
  widok.kat -= os(2) * dt * 2.4; widok.odleglosc = ogranicz(widok.odleglosc + os(3) * dt * 9, 4.5, 30);
  const nowe = [...teraz].filter((i) => !pad.wcisniete.has(i)), puszczone = [...pad.wcisniete].filter((i) => !teraz.has(i));
  pad.wcisniete = teraz;
  for (const i of nowe) wcisnietyPad(i, teraz);
  for (const i of puszczone) if (i === 0) klawisze.delete("Space");
}
function wcisnietyPad(i, teraz) {
  if (trwaScena || okno) {
    const pole = trwaScena ? element("scena") : element("okno"), lista = [...pole.querySelectorAll("button:not(:disabled), input, select, summary")].filter((x) => x.offsetParent), nr = lista.indexOf(document.activeElement);
    if ([12, 14].includes(i)) lista.at(nr > 0 ? nr - 1 : -1)?.focus();
    else if ([13, 15].includes(i)) lista[(nr + 1) % lista.length]?.focus();
    else if (i === 0) { if (nr >= 0) lista[nr].click(); else if (trwaScena) dalejScena(); }
    else if (i === 1 || i === 9) { if (trwaScena) pominScene(); else zamknijOkno(); }
    return;
  }
  const spust = teraz.has(7) ? 0 : teraz.has(6) ? 4 : -1;
  if (i < 4 && spust >= 0) { const c1 = pasekCiosow[spust + i]; nacisnijCios(c1); return; }
  const k = PRZYCISKI_PADA[i];
  if (k === "Space") { klawisze.add(k); nacisnijAtak(); } else if (k) AKCJE[k]?.();
}

// ---------- Telefon ----------

// Jeden palec na świecie obraca kamerę, dwa palce przybliżają, a stuknięcie zaczyna rozmowę albo pokazuje wroga.
function przygotujDotyk() {
  const pole = element("swiat"), palce = new Map();
  let rozstaw = 0, ruch = 0;
  const odstep = () => { const [a, b2] = [...palce.values()]; return Math.hypot(a.x - b2.x, a.y - b2.y); };
  pole.addEventListener("pointerdown", (z) => { if (z.pointerType !== "touch" || !palce.size && chwycMebel(z)) return; palce.set(z.pointerId, { x: z.clientX, y: z.clientY }); ruch = palce.size > 1 ? 99 : 0; if (palce.size === 2) rozstaw = odstep(); });
  addEventListener("pointermove", (z) => {
    const p = palce.get(z.pointerId);
    if (!p) return;
    const dx = z.clientX - p.x, dy = z.clientY - p.y;
    p.x = z.clientX; p.y = z.clientY; ruch += Math.hypot(dx, dy);
    if (palce.size === 1 && ruch > 8) widok.kat -= dx * 0.008;
    if (palce.size === 2) { const d = odstep(); widok.odleglosc = ogranicz(widok.odleglosc * rozstaw / Math.max(1, d), 4.5, 30); rozstaw = d; }
  });
  addEventListener("pointerup", (z) => { if (!palce.delete(z.pointerId) || ruch > 8 || !wGrze) return; if (!wskazCel(z)) rzeczPodPalcem(z); celReczny = null; }); // na telefonie celem jest zawsze najbliższy wróg
  addEventListener("pointercancel", (z) => palce.delete(z.pointerId));
}
function rzeczPodPalcem(z) {
  const e = naEkran(bohater.x, bohater.y + 1, bohater.z), r = rzeczObok();
  if (r && e && Math.hypot(e[0] - z.clientX, e[1] - z.clientY) < 190) r.zrob();
}
const pelnyEkran = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.("landscape")).catch(() => {}); };

// ---------- Wielkość interfejsu ----------

const wielkosc = () => ustawienia.wielkosc || 1;
function ustawWielkosc() { document.documentElement.style.setProperty("--wielkosc", wielkosc()); for (const id of ["hud", "okno", "scena-pole", "ogloszenie"]) element(id).style.zoom = wielkosc(); }
function wyborWielkosci() {
  const w = el("div", "", "wybor", [el("span", "Wielkość napisów i przycisków")]);
  for (const [n, t] of [[0.85, "Mała"], [1, "Zwykła"], [1.2, "Duża"], [1.4, "Największa"]]) { const b2 = guzik(t, () => { ustawienia.wielkosc = n; zapiszKonto(); ustawWielkosc(); odswiezOkno(); }); b2.setAttribute("aria-pressed", wielkosc() === n); w.append(b2); }
  return w;
}

// ---------- Samouczek ----------

// Każdy krok znika sam, gdy gracz zrobi to, o co prosi. dotyk: treść dla telefonu.
const doDotyku = matchMedia("(hover: none) and (pointer: coarse)").matches;
const K = (k) => nazwaKlawisza(k);
const SAMOUCZEK = [
  { tekst: () => `Ruszaj się: ${K("KeyW")} ${K("KeyA")} ${K("KeyS")} ${K("KeyD")} albo strzałki.`, dotyk: "Ruszaj się lewym drążkiem.", czy: (s) => s.droga > 9 },
  { tekst: () => `Obróć kamerę: ${K("KeyQ")} i ${K("KeyX")} albo prawy przycisk myszy. Kółko przybliża.`, dotyk: "Przesuń palcem po ekranie, żeby się rozejrzeć. Dwa palce przybliżają.", czy: (s) => Math.abs(s.obrot) > 0.5 },
  { tekst: () => `Nad sołtys Bogną wisi żółty „!”. Podejdź do niej i naciśnij ${K("KeyE")}.`, dotyk: "Nad sołtys Bogną wisi żółty „!”. Podejdź i stuknij przycisk rozmowy.", czy: () => zadaniePrzyjete() || postac.zadanie > 0 },
  { tekst: () => "Idź za złotą strzałką. Prowadzi do celu zadania, a gwiazdki widać też na mapie.", czy: () => !wBezpiecznym() },
  { tekst: () => `Atakuj: ${K("Space")} albo lewy przycisk myszy. Możesz przytrzymać. Pokonaj pierwszego wroga.`, dotyk: "Atakuj czerwonym przyciskiem. Możesz go przytrzymać. Pokonaj pierwszego wroga.", czy: () => postac.licznik.zabici > 0 },
  { tekst: () => `Czerwone pole na ziemi to zapowiedź ciosu. Uciekaj z niego przewrotem: ${K("ShiftLeft")}.`, dotyk: "Czerwone pole na ziemi to zapowiedź ciosu. Uciekaj z niego niebieskim przyciskiem.", czy: (s) => s.przewrot || postac.widziane.poczatek },
  { tekst: () => `Umiejętności są pod klawiszami ${K("Digit1")}, ${K("Digit2")}, ${K("Digit3")} i dalej. Nowe kupisz w oknie Umiejętności (${K("KeyK")}).`, dotyk: "Umiejętności to kafle na dole. Dwa szybkie stuknięcia pokażą opis. Nowe kupisz w oknie Umiejętności (drzewko po lewej).", czy: () => Object.keys(bohater.odnowienia).some((k) => bohater.odnowienia[k] > 0 && k !== "bomba") || Object.keys(postac.umiejetnosci).length > 0 },
  { tekst: () => `Po awansie rozdaj punkty w oknie Postać (${K("KeyC")}). Jest tam przycisk, który zrobi to za ciebie.`, dotyk: "Po awansie rozdaj punkty w oknie Postać. Jest tam przycisk, który zrobi to za ciebie.", czy: () => postac.poziom > 1 && !postac.punkty },
  { tekst: () => `Gdy zostanie mało życia, wypij miksturę: ${K("KeyR")}. Świat jest pełen sekretów, więc zbaczaj z drogi. Powodzenia!`, dotyk: "Gdy zostanie mało życia, stuknij serce. Świat jest pełen sekretów, więc zbaczaj z drogi. Powodzenia!", czy: (s) => s.czas > 14 },
];
let stanSamouczka = null;
function ruszSamouczek(dt) {
  const pole = element("samouczek"), wstep = Boolean(wyprawa?.krater), lista = wstep ? KROKI_POCZATKU : SAMOUCZEK, nr = wstep ? postac.widziane.krokPoczatku || 0 : postac.samouczek, krok = lista[nr];
  if (spotkanie) return ustaw(pole, "ukryte", Boolean(okno));
  if (!krok || odlozonaPostac) return ustaw(pole, "ukryte", true);
  if (!stanSamouczka || stanSamouczka.nr !== nr || stanSamouczka.lista !== lista) { stanSamouczka = { nr, lista, droga: 0, obrot: 0, czas: 0, przewrot: false, x: bohater.x, z: bohater.z, kat: widok.kat }; element("samouczek-tekst").textContent = doDotyku && krok.dotyk || krok.tekst(); element("samouczek-krok").textContent = `${nr + 1} / ${lista.length}`; element("samouczek-pomin").textContent = wstep ? "Pomiń wstęp" : "Pomiń samouczek"; }
  const s = stanSamouczka;
  s.droga += Math.min(1, Math.hypot(bohater.x - s.x, bohater.z - s.z)); s.x = bohater.x; s.z = bohater.z; s.obrot = widok.kat - s.kat; s.czas += dt; s.przewrot ||= bohater.przewrot >= 0;
  ustaw(pole, "ukryte", Boolean(okno));
  if (krok.czy(s)) { if (wstep) postac.widziane.krokPoczatku = nr + 1; else postac.samouczek++; zagrajDzwiek("moneta"); }
}

// ---------- Telefon ----------

// Ekran nie gaśnie, gdy gra bohater automatyczny. Przeglądarka odbiera blokadę po zmianie karty, więc prosimy o nią ponownie.
let blokadaEkranu = null;
async function pilnujEkranu() {
  if (!doDotyku || !wGrze || document.hidden || blokadaEkranu || !navigator.wakeLock) return;
  try { blokadaEkranu = await navigator.wakeLock.request("screen"); blokadaEkranu.addEventListener("release", () => { blokadaEkranu = null; }); } catch { blokadaEkranu = null; }
}
for (const n of ["pointerup", "visibilitychange"]) document.addEventListener(n, pilnujEkranu);
if (doDotyku) { document.getElementById("scena-pomin").textContent = "Pomiń"; document.getElementById("scena-dalej").textContent = "Dalej"; } // element() powstaje dopiero w interfejs.js
