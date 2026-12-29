// Pierwsze minuty gry: krótka wyprawa do krateru (wyprawa.krater) z walką, pierwszym łupem i małym bossem, a potem menu odkrywane po kolei.

const POCZATEK = { straznik: "szkielet", sila: 0.8 };
SCENY.poczatek = () => [
  ["", "Tej nocy z nieba nad Rozdrożem spadła gwiazda. Wszyscy we wsi pomyśleli życzenie i poszli spać. Tylko ty wychodzisz sprawdzić, czy nic jej się nie stało."],
  ["", "Ziemia na brzegu krateru pęka. Lądujesz w starej piwnicy. W ciemności widać czyjeś oczy. Kilka par."],
];
// Tylko dla kogoś, kto widzi grę pierwszy raz. Kolejne postacie zaczynają od razu na placu.
const pierwszaGra = () => !Object.keys(konto.osiagniecia).length && !Object.keys(KLASY).some((id) => zapisyKlasy(id).length);
function zacznijPoczatek() {
  zacznijWyprawe({ loch: "krypta", rozmiar: 0, krater: true });
  postac.widziane.poczatek = 1;
  pokazScene(SCENY.poczatek());
}
// Przy strażniku bohater dostaje na jedną walkę silny cios z dalszego poziomu, żeby było widać, na co warto rosnąć.
function ciosPokazowy() {
  if (!wyprawa?.krater || !wyprawa.komnata || wyprawa.stan !== "walka") return null;
  const u = UMIEJETNOSCI[postac.klasa].flatMap((g) => g.lista).filter((x) => x.cios?.mnoznik && !x.cios.przywolanie && ["wokol", "obszar", "stozek", "luk", "linia"].includes(formaCiosu(x.cios))).sort((x, y) => y.cios.mnoznik * y.cios.uderzenia - x.cios.mnoznik * x.cios.uderzenia)[0];
  return u ? { ...u.cios, id: u.id, nazwa: u.nazwa, ikona: u.ikona, energia: 0, odnowienie: 5 } : null;
}
const trescPoczatku = () => (wyprawa.komnata ? { elita: POCZATEK.straznik } : { ids: ["szczur", "szczur", "szczur"], skrzynia: true });
function ustawStraznikaPoczatku(w) {
  w.nazwa = "Strażnik krateru";
  oglos("Strażnik krateru", "Czerwone pole to zapowiedź ciosu. Uciekaj z niego!");
  if (ciosPokazowy()) { odswiezPasek(); bohater.odnowienia[ciosPokazowy().id] = 0; }
  w.poSmierci = () => {
    if (postac.poziom < 2) dajDoswiadczenie(progPoziomu(1));
    slup(w.x, w.z, "swiatlo", 1.6); polozLup(w, { sprzet: losowyLup(1, null, "epicki") });
    odswiezPasek();
  };
}
// Pierwsza skrzynia zawsze daje lepszą broń dla tej klasy.
function skrzyniaPoczatku(s) {
  const bron = Object.keys(SPRZET[postac.klasa]).find((t) => SPRZET[postac.klasa][t].miejsce === "bron");
  polozLup(s, { sprzet: stworzPrzedmiot(bron, 2, "rzadki") }); polozLup(s, { mikstura: 1 });
  for (let i = 0; i < 3; i++) polozLup(s, { zloto: 8 });
}
function wyjdzZPoczatku() {
  wejdzDoKrainy("poludnie"); odswiezPasek();
  if (postac.samouczek < 2) postac.samouczek = 2;
  zaplanujScene("prolog");
  zapiszGre();
}

const KROKI_POCZATKU = [
  { tekst: () => `Ruszaj się: ${K("KeyW")} ${K("KeyA")} ${K("KeyS")} ${K("KeyD")}. Kamerę obracasz prawym przyciskiem myszy.`, dotyk: "Ruszaj się lewym drążkiem. Palec na ekranie obraca kamerę.", czy: (s) => s.droga > 5 },
  { tekst: () => `Atakuj: ${K("Space")} albo lewy przycisk myszy. Możesz przytrzymać.`, dotyk: "Atakuj czerwonym przyciskiem. Możesz go przytrzymać.", czy: () => postac.licznik.zabici > 0 },
  { tekst: () => `Mocniejszy cios jest pod ${K("Digit1")}. ${wampir() ? "Kosztuje trochę krwi, ale rany wroga ją oddają." : "Kosztuje energię, więc używaj go z głową."}`, dotyk: "Mocniejszy cios to kafel nad przyciskiem ataku. Kosztuje energię.", czy: () => Object.entries(bohater.odnowienia).some(([k, x]) => x > 0 && k !== "bomba") || wyprawa.stan === "portal" },
  { tekst: () => `W głębi stoi skrzynia. Podejdź i naciśnij ${K("KeyE")}.`, dotyk: "W głębi stoi skrzynia. Podejdź i stuknij przycisk na dole.", czy: () => wyprawa.komnata > 0 || skrzynie().some((s) => s.otwarta) },
  { tekst: () => `Zbierz łup i załóż nową broń: ${K("KeyI")}, a potem „Załóż najlepsze”.`, dotyk: "Zbierz łup i załóż nową broń: przycisk 🎒, a potem „Załóż najlepsze”.", czy: () => Object.values(postac.ekwipunek).some((p) => p && p.jakosc !== "zwykly") },
  { tekst: () => "Wejdź w świetlisty portal. Coś dużego rusza się niżej.", czy: () => wyprawa.komnata > 0 },
  { tekst: () => `Dziwna siła z góry daje ci na chwilę potężny cios: ${K("Digit2")}. Kiedyś będzie twój na stałe.`, dotyk: "Dziwna siła z góry daje ci na chwilę potężny cios: nowy kafel obok pierwszego. Kiedyś będzie twój na stałe.", czy: () => !ciosPokazowy() || bohater.odnowienia[ciosPokazowy().id] > 0 || wyprawa.stan === "portal" },
  { tekst: () => `Zejdź z czerwonego pola albo zrób przewrót: ${K("ShiftLeft")}. Mało życia? Mikstura: ${K("KeyR")}.`, dotyk: "Zejdź z czerwonego pola albo zrób przewrót niebieskim przyciskiem. Mało życia? Stuknij serce.", czy: () => wyprawa.stan === "portal" },
  { tekst: () => "Udało się! Zabierz łup i wyjdź przez portal na powierzchnię.", czy: () => false },
];

// ---------- Menu odkrywane po kolei ----------

// Okno pojawia się w menu dopiero wtedy, gdy jest po co tam zajrzeć. Klawisze działają od początku.
const ODKRYWANE = {
  umiejetnosci: (p) => p.poziom >= 2, bestiariusz: (p) => p.licznik.zabici >= 12, cele: (p) => p.poziom >= 3 || Object.keys(p.odkrycia || {}).length > 0, sezon: (p) => p.poziom >= 3, rozwoj: (p) => p.poziom >= 5, niebo: (p) => p.widziane.prolog && p.poziom >= 2,
  zestawy: (p) => p.poziom >= 8, wyglad: (p) => p.poziom >= 4, skrzynia: (p) => p.poziom >= 6 || Boolean(konto.skrzynia?.zmiana), pupil: (p) => p.poziom >= 5 || p.bestie.length > 0, ranking: (p) => p.poziom >= 3 || Boolean(kodZaproszenia), osiagniecia: (p) => p.licznik.zabici >= 1,
};
const oknoOdkryte = (id) => !ODKRYWANE[id] || Boolean(odlozonaPostac) || postac.obieg > 0 || postac.odkryte.includes(id);
// cicho: przy wczytaniu dawnego zapisu wszystko, co się należy, pojawia się bez ogłaszania.
function odkryjOkna(cicho = false) {
  if (odlozonaPostac) return;
  for (const [id, czy] of Object.entries(ODKRYWANE)) {
    if (postac.odkryte.includes(id) || !czy(postac)) continue;
    postac.odkryte.push(id);
    const b2 = przyciskGrupy(id);
    if (cicho) continue;
    dziennik(`Nowe okno: ${OKNA[id][0]}${OKNA[id][1] ? ` (${nazwaKlawisza("Key" + OKNA[id][1])})` : ""}`, "#ffd86a");
    if (b2) { b2.classList.add("nowe"); setTimeout(() => b2.classList.remove("nowe"), 6000); }
  }
  odswiezMenu();
}
