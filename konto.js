// Rzeczy wspólne dla wszystkich postaci: ustawienia, osiągnięcia i odblokowane klasy premium.

const KLUCZ_KONTA = "rpg3d-konto";
// Osiągnięcie z polem klasa otwiera klasę premium. warunek(postac) sprawdzamy po każdej ważnej zmianie.
const OSIAGNIECIA = {
  pierwszaKrew: { ikona: "🩸", nazwa: "Pierwsza krew", opis: "Pokonaj pierwszego wroga", warunek: (p) => p.licznik.zabici >= 1 },
  mistrzDrogi: { ikona: "🥋", nazwa: "Mistrz drogi", opis: "Zdobądź 20. poziom dowolną postacią", klasa: "mnich", warunek: (p) => p.poziom >= 20 },
  lamaczOdlamkow: { ikona: "⚡", nazwa: "Łamacz Odłamków", opis: "Rozbij 15 Odłamków Głosu jedną postacią", klasa: "szaman", warunek: (p) => p.licznik.odlamki >= 15 },
  pogromcaSmoka: { ikona: "🐉", nazwa: "Pogromca smoka", opis: "Pokonaj Czerwonego smoka w Smoczej twierdzy", klasa: "nekromanta", warunek: (p) => p.ukonczone.twierdza },
  krolCiszy: { ikona: "👑", nazwa: "Koniec Ciszy", opis: "Pokonaj Króla Ciszy na Tronie Ciszy", klasa: "smoczy", warunek: (p) => p.ukonczone.tron },
  lowcaStu: { ikona: "⚔️", nazwa: "Sto starć", opis: "Pokonaj 100 wrogów", warunek: (p) => p.licznik.zabici >= 100 },
  tysiac: { ikona: "💀", nazwa: "Żniwo", opis: "Pokonaj 1000 wrogów", warunek: (p) => p.licznik.zabici >= 1000 },
  zwinny: { ikona: "💨", nazwa: "Nie trafisz mnie", opis: "Unik w ostatniej chwili: 50 razy", warunek: (p) => p.licznik.uniki >= 50 },
  kowalskaDlon: { ikona: "🔨", nazwa: "Kowalska dłoń", opis: "Ulepsz przedmiot do +9", warunek: (p) => p.licznik.hart >= 9 },
  ekstremalny: { ikona: "🔴", nazwa: "Do samego końca", opis: "Ukończ dowolny loch w wariancie ekstremalnym", warunek: (p) => p.licznik.ekstremalne >= 1 },
  tajemnica: { ikona: "🗝️", nazwa: "Ktoś tu był", opis: "Pokonaj ukrytego bossa", warunek: (p) => p.licznik.tajni >= 1 },
  wDrodze: { ikona: "🐺", nazwa: "Nie w pojedynkę", opis: "Najmij towarzysza w karczmie albo oswój bestię", warunek: (p) => p.druzyna.length >= 1 || p.bestie.length >= 1 },
  odNowa: { ikona: "🔁", nazwa: "Jeszcze raz", opis: "Zacznij Nową grę plus", warunek: (p) => p.obieg >= 1 },
  gleboko: { ikona: "🕳️", nazwa: "Bez dna", opis: "Zejdź na 25. piętro Otchłani", warunek: (p) => p.rekordOtchlani >= 25 },
  koszmar: { ikona: "😈", nazwa: "Nie budź mnie", opis: "Ukończ loch w Koszmarze 5", warunek: (p) => Object.values(p.koszmary).some((n) => n >= 5) },
  tytan: { ikona: "👣", nazwa: "Większy pada głośniej", opis: "Pokonaj tytana", warunek: (p) => Object.keys(p.tytani).length >= 1 },
  pojedynek: { ikona: "🤝", nazwa: "Bez urazy", opis: "Wygraj pojedynek z bohaterem znajomego", warunek: (p) => (p.licznik.pojedynki || 0) >= 1 },
  odkrywca: { ikona: "🧭", nazwa: "Tego nie ma na mapie", opis: "Odkryj 10 sekretów świata", warunek: (p) => Object.keys(p.sekrety).length >= 10 },
  wszystkieSekrety: { ikona: "🗺️", nazwa: "Świat bez tajemnic", opis: "Odkryj wszystkie 42 sekrety", warunek: (p) => Object.keys(p.sekrety).length >= 42 },
  wedkarz: { ikona: "🎣", nazwa: "Taaaka ryba", opis: "Złów 25 ryb", warunek: (p) => (p.licznik.ryby || 0) >= 25 },
  chochlik: { ikona: "🍀", nazwa: "Mam cię!", opis: "Złap złotego chochlika", warunek: (p) => (p.licznik.chochliki || 0) >= 1 },
  jezdziec: { ikona: "🐎", nazwa: "Pełna stajnia", opis: "Zdobądź 5 wierzchowców", warunek: (p) => p.stajnia.length >= 5 },
  imiona: { ikona: "✨", nazwa: "Nikt nie zginie", opis: "Zbierz wszystkie 17 wspomnień", warunek: (p) => p.wspomnienia.length >= 17 },
  sasiad: { ikona: "🏡", nazwa: "Dobre sąsiedztwo", opis: "Doprowadź do końca 5 wątków mieszkańców", warunek: (p) => Object.values(p.watki).filter((w) => w.koniec).length >= 5 },
  bezAutomatu: { ikona: "🎯", nazwa: "Własnymi rękami", opis: "Pokonaj 10 bossów bez walki automatycznej", warunek: (p) => (p.licznik.wlasnoreczne || 0) >= 10 },
  gwiazdy: { ikona: "🌠", nazwa: "Ktoś patrzy w górę", opis: "Pokonaj Królową Gwiazd", warunek: (p) => p.ukonczone.korona },
};

let konto = { osiagniecia: {}, ustawienia: {} };
let kontoNaDysku = null; // co ta karta ostatnio czytała albo zapisała
try { kontoNaDysku = localStorage.getItem(KLUCZ_KONTA); konto = { ...konto, ...JSON.parse(kontoNaDysku || "{}") }; } catch { /* zapis uszkodzony albo zablokowany: zaczynamy od nowa */ }
const ustawienia = konto.ustawienia;

function zapiszKonto() {
  if (przejeta) return;
  // Druga karta zmieniła wspólne dane: łączymy je, zamiast nadpisywać.
  try { const tam = localStorage.getItem(KLUCZ_KONTA); if (tam && tam !== kontoNaDysku) { const w = polaczKonta(konto, JSON.parse(tam)); Object.assign(ustawienia, w.ustawienia); Object.assign(konto, w, { ustawienia }); } } catch { /* tamten zapis jest uszkodzony */ }
  try { const tekst = JSON.stringify(konto); localStorage.setItem(KLUCZ_KONTA, tekst); kontoNaDysku = tekst; } catch { /* przeglądarka blokuje zapis */ }
}
const klasaOtwarta = (id) => !KLASY[id].premium || Boolean(konto.osiagniecia[KLASY[id].premium]);

function sprawdzOsiagniecia() {
  if (odlozonaPostac) return; // bohater dnia nie zdobywa osiągnięć
  dajMityczne();
  for (const [id, o] of Object.entries(OSIAGNIECIA)) {
    if (konto.osiagniecia[id] || !o.warunek(postac)) continue;
    konto.osiagniecia[id] = Date.now();
    zapiszKonto();
    oglos(`${o.ikona} Osiągnięcie: ${o.nazwa}`, o.klasa ? `Odblokowana klasa premium: ${KLASY[o.klasa].nazwa}` : o.opis);
    zagrajDzwiek("zwyciestwo");
  }
}
