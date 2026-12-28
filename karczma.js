// Gry w karczmie o złoto z gry: kości i siłowanie na rękę. Każdy wieczór ma granicę, żeby nie dało się tu zarabiać bez końca.
// postac.karczma: { dzien, gry: ile gier o stawkę już dzisiaj }.

const KARCZMA = { dziennie: 8, stawki: [["Drobna", 1], ["Zwykła", 3], ["Wysoka", 8]] };
const RYWALE_KARCZMY = [
  { nazwa: "Stary Wacek", ikona: "🧓", ciagnie: 15, uwaga: 0.4, tekst: "„Oczy już nie te, ale ręka pewna.”" },
  { nazwa: "Drwal Borzym", ikona: "🪓", ciagnie: 21, uwaga: 0.8, tekst: "„Stół wytrzyma? To siadaj.”" },
  { nazwa: "Kapitanka Rusłana", ikona: "🏴", ciagnie: 27, uwaga: 1, tekst: "„Przegrałam raz. W zeszłym życiu.”" },
];
let graKarczmy = { rywal: 0, stawka: 0, kosci: null, sila: null };
const dzisiajWKarczmie = () => (postac.karczma?.dzien === dzisiaj() ? postac.karczma : (postac.karczma = { dzien: dzisiaj(), gry: 0 }));
const stawkaKarczmy = () => (dzisiajWKarczmie().gry >= KARCZMA.dziennie ? 0 : Math.round(KARCZMA.stawki[graKarczmy.stawka][1] * (15 + postac.poziom * 6)));
function rozmowaGier() {
  graKarczmy.kosci = null; zatrzymajSile();
  const g = graKarczmy, r = RYWALE_KARCZMY[g.rywal], ile = stawkaKarczmy(), zostalo = KARCZMA.dziennie - dzisiajWKarczmie().gry;
  pokazRozmowe("Gry w karczmie", [el("h3", "Z kim zagrasz?"), el("div", "", "wybor", RYWALE_KARCZMY.map((x, i) => { const b2 = guzik(`${x.ikona} ${x.nazwa}`, () => { g.rywal = i; rozmowaGier(); }); b2.setAttribute("aria-pressed", i === g.rywal); return b2; })), el("p", `${r.tekst} ${["Łatwy przeciwnik.", "Wymagający przeciwnik, wygrana ×1,3.", "Bardzo trudna przeciwniczka, wygrana ×1,7."][g.rywal]}`),
    el("h3", "Stawka"), el("div", "", "wybor", KARCZMA.stawki.map(([n], i) => { const b2 = guzik(n, () => { g.stawka = i; rozmowaGier(); }, !zostalo); b2.setAttribute("aria-pressed", i === g.stawka); return b2; })),
    el("p", zostalo ? `Stawka: ${liczba(ile)} zł. Masz ${liczba(postac.zloto)} zł. Dziś jeszcze ${zostalo} gier o złoto.` : "Na dziś koniec gier o złoto. Dalej możecie grać dla zabawy.", "ciche")],
  [["🎲 Kości", zacznijKosci, postac.zloto < ile], ["💪 Siłowanie na rękę", zacznijSile, postac.zloto < ile], ["Wróć do karczmarki", () => rozmowaKarczma()]]);
}
function wezStawke() { const ile = stawkaKarczmy(); if (postac.zloto < ile) return -1; postac.zloto -= ile; if (ile) dzisiajWKarczmie().gry++; zapiszGre(); return ile; }
// wynik: 1 wygrana, 0 remis, -1 przegrana. Zwraca opis.
function rozliczKarczme(stawka, wynik) {
  const wygrana = Math.round(stawka * [1, 1.3, 1.7][graKarczmy.rywal]);
  if (wynik > 0) { postac.zloto += stawka + wygrana; zagrajDzwiek("zwyciestwo"); } else if (!wynik) postac.zloto += stawka; else zagrajDzwiek("porazka");
  zapiszGre();
  return wynik > 0 ? (stawka ? `Wygrywasz ${liczba(wygrana)} zł!` : "Wygrywasz!") : wynik ? (stawka ? `Przegrywasz ${liczba(stawka)} zł.` : "Przegrywasz.") : "Remis. Stawka wraca.";
}

// ---------- Kości ----------

// Trzy kości i jedna poprawka. Trójka bije parę, para bije sumę, a przy tym samym układzie liczą się oczka.
const rzutKoscia = () => 1 + Math.floor(Math.random() * 6);
function ukladKosci(k) {
  const [a, b2, c1] = [...k].sort((x, y) => x - y), suma = a + b2 + c1;
  return a === c1 ? [300 + a, `trójka: ${a}`] : a === b2 || b2 === c1 ? [100 + b2 * 10 + (a === b2 ? c1 : a), `para: ${b2}`] : [suma, `suma: ${suma}`];
}
// Które kości rywal rzuca jeszcze raz. Gdy nie uważa, robi to na chybił trafił.
function poprawkaRywala(k, uwaga) {
  if (Math.random() > uwaga) return k.map(() => Math.random() < 0.4);
  const ile = (x) => k.filter((y) => y === x).length;
  if (k.some((x) => ile(x) > 1)) return k.map((x) => ile(x) === 1);
  const najwyzsza = Math.max(...k); return k.map((x) => x !== najwyzsza);
}
function zacznijKosci() {
  const stawka = wezStawke();
  if (stawka < 0) return;
  graKarczmy.kosci = { stawka, ja: [rzutKoscia(), rzutKoscia(), rzutKoscia()], on: [rzutKoscia(), rzutKoscia(), rzutKoscia()], jeszcze: [false, false, false], koniec: null };
  zagrajDzwiek("moneta"); rysujKosci();
}
function rysujKosci() {
  const g = graKarczmy.kosci, r = RYWALE_KARCZMY[graKarczmy.rywal], kosc = (x) => "⚀⚁⚂⚃⚄⚅"[x - 1];
  const moje = g.ja.map((x, i) => { const b2 = guzik(kosc(x), () => { g.jeszcze[i] = !g.jeszcze[i]; rysujKosci(); }, Boolean(g.koniec)); b2.className = "kosc"; b2.setAttribute("aria-pressed", g.jeszcze[i]); b2.setAttribute("aria-label", `Kość ${i + 1}: ${x}${g.jeszcze[i] ? ", do ponownego rzutu" : ""}`); return b2; });
  pokazRozmowe("Kości", [el("h3", `${r.ikona} ${r.nazwa}: ${ukladKosci(g.on)[1]}`), el("div", "", "rzad kosci", g.on.map((x) => el("span", kosc(x), "kosc"))), el("h3", `Ty: ${ukladKosci(g.ja)[1]}`), el("div", "", "rzad kosci", moje),
    g.koniec ? el("p", g.koniec, "nagroda") : el("p", "Zaznacz kości, które chcesz rzucić jeszcze raz (najwyżej raz). Trójka bije parę, a para sumę.", "ciche")],
  g.koniec ? [["Jeszcze raz", zacznijKosci, postac.zloto < stawkaKarczmy()], ["Inna gra", rozmowaGier]] : [[g.jeszcze.some(Boolean) ? "Rzuć zaznaczone" : "Zostaw i sprawdź", () => {
    const zle = poprawkaRywala(g.on, r.uwaga);
    g.ja = g.ja.map((x, i) => (g.jeszcze[i] ? rzutKoscia() : x)); if (ukladKosci(g.ja)[0] >= ukladKosci(g.on)[0]) g.on = g.on.map((x, i) => (zle[i] ? rzutKoscia() : x));
    g.jeszcze = [false, false, false]; g.koniec = rozliczKarczme(g.stawka, Math.sign(ukladKosci(g.ja)[0] - ukladKosci(g.on)[0])); rysujKosci();
  }]]);
}

// ---------- Siłowanie na rękę ----------

const ruchSily = () => 4.1 * ogranicz(1 + (statystyka("sila") - postac.poziom) / 400, 0.95, 1.2);
function zatrzymajSile() { if (graKarczmy.sila) { clearInterval(graKarczmy.sila.zegar); graKarczmy.sila = null; } }
function zacznijSile() {
  const stawka = wezStawke();
  if (stawka < 0) return;
  zatrzymajSile();
  const r = RYWALE_KARCZMY[graKarczmy.rywal], s = graKarczmy.sila = { stawka, stan: 50, t: 0, zegar: 0, ostatnio: performance.now(), start: 1.2 };
  const pasek = el("div", "", "silowanie", [el("i")]), opis = el("p", "Przygotuj się…", "nagroda"), pchaj = el("button", "💪 Ciągnij!", "glowny ciagnij"); pchaj.type = "button";
  const ruch = () => { if (graKarczmy.sila === s && s.start <= 0) { s.stan += ruchSily(); pokaz1(); } }, pokaz1 = () => { pasek.firstChild.style.width = `${ogranicz(s.stan, 0, 100)}%`; };
  pchaj.onpointerdown = (z) => { z.preventDefault(); ruch(); }; pchaj.onclick = (z) => { if (!z.detail) ruch(); };
  pokazRozmowe("Siłowanie na rękę", [`${r.ikona} ${r.nazwa}. Stukaj w przycisk jak najszybciej, aż pasek dojdzie do końca.`, pasek, opis, el("div", "", "rzad", [pchaj])], []);
  pokaz1();
  s.krok = (dt) => {
    if (s.start > 0) { if ((s.start -= dt) <= 0) { opis.textContent = "Ciągnij!"; zagrajDzwiek("sztuczka"); } return; }
    s.t += dt;
    // Rywal szarpie falami, a po kilkunastu sekundach słabnie.
    s.stan -= r.ciagnie * (1 + Math.sin(s.t * 2.2) * 0.35) * (s.t > 12 ? 0.75 : 1) * dt; pokaz1();
    if (s.stan > 0 && s.stan < 100) return;
    const wynik = s.stan >= 100 ? 1 : -1; zatrzymajSile();
    pokazRozmowe("Siłowanie na rękę", [`${r.ikona} ${r.nazwa}: ${wynik > 0 ? "„Niech mnie! Stawiam kolejkę.”" : "„Za rok przyjdź znowu.”"}`, el("p", rozliczKarczme(s.stawka, wynik), "nagroda")], [["Jeszcze raz", zacznijSile, postac.zloto < stawkaKarczmy()], ["Inna gra", rozmowaGier]]);
  };
  s.zegar = setInterval(() => {
    if (okno !== "rozmowa" || !pasek.isConnected) { if (graKarczmy.sila === s) { zatrzymajSile(); if (s.stawka) dziennik("Odchodzisz od stołu, więc stawka przepada.", "#ff9a8a"); } else clearInterval(s.zegar); return; }
    const teraz = performance.now(); s.krok(Math.min(0.1, (teraz - s.ostatnio) / 1000)); s.ostatnio = teraz;
  }, 50);
}
