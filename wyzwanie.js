// Wyzwanie dnia: raz dziennie nowy loch i gotowy bohater, takie same dla wszystkich.
// Wszystko wynika z daty, więc nie potrzeba serwera. Rzuty w walce są już losowe.

const WYZWANIE = { komnaty: 8, poziom: 20, rangaSprzetu: 9, mikstury: 3, poziomWrogow: 16, punkty: { komnata: 100, zycie: 200, mikstura: 50, czas: 400 }, historia: 60, seria: { premia: 0.1, maks: 5 } };
const ULATWIENIA = {
  gniew: { ikona: "🔥", nazwa: "Święty gniew", opis: "Zadajesz o 20% więcej obrażeń", wplyw: { obrazenia: 0.2 } },
  oko: { ikona: "🎯", nazwa: "Sokole oko", opis: "Szansa na krytyk +15%", wplyw: { krytyk: 0.15 } },
  krew: { ikona: "🩸", nazwa: "Głód krwi", opis: "Leczysz się o 6% zadanych obrażeń", wplyw: { wampiryzm: 0.06 } },
  skala: { ikona: "🪨", nazwa: "Skóra jak skała", opis: "Pancerz +10%", wplyw: { pancerz: 0.1 } },
  zapal: { ikona: "⚡", nazwa: "Zapał", opis: "Energia +30", wplyw: { energia: 30 } },
  ciernie: { ikona: "🌵", nazwa: "Ciernie", opis: "Oddajesz 30% otrzymanych obrażeń", wplyw: { kolce: 0.3 } },
};
// Prawdziwa postać czeka tutaj, gdy gracz prowadzi bohatera dnia. Tylko ona jest zapisywana.
let odlozonaPostac = null;

const dzisiaj = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, "0")).join("-");
// Powtarzalne „losowanie”: ta sama data daje te same liczby na każdym urządzeniu.
function zZiarnem(tekst, dzialanie) {
  let a = 2166136261;
  for (const znak of tekst) a = Math.imul(a ^ znak.charCodeAt(0), 16777619);
  const prawdziwe = Math.random;
  Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try { return dzialanie(); } finally { Math.random = prawdziwe; }
}

const planWyzwania = (dzien) => zZiarnem("wyzwanie 3d " + dzien, () => {
  const lochy = Object.keys(LOCHY), id = losowy(lochy), zwykli = lochy.flatMap(mieszkancy);
  const komnaty = Array.from({ length: WYZWANIE.komnaty }, (_, i) => (i === WYZWANIE.komnaty - 1 ? { boss: bossLochu(id) } : i === 3 ? { elita: losowy(zwykli), ids: [losowy(zwykli)] } : { ids: Array.from({ length: 3 + i % 3 }, () => losowy(zwykli)) }));
  return { dzien, klasa: losowy(Object.keys(KLASY).filter((k) => k !== "odmieniec")), loch: id, komnaty, utrudnienie: losowy(Object.keys(UTRUDNIENIA)), ulatwienie: losowy(Object.keys(ULATWIENIA)), droga: losuj(0, 3) };
});
function bohaterWyzwania(plan) {
  zZiarnem("bohater " + plan.dzien, () => {
    postac = nowaPostac(plan.klasa);
    postac.plec = odlozonaPostac?.plec || "m"; // dopiero po losowaniu, żeby zadanie dnia było u wszystkich takie samo
    Object.assign(postac, { poziom: WYZWANIE.poziom, mikstury: WYZWANIE.mikstury, miksturyEnergii: 2, punkty: (WYZWANIE.poziom - 1) * ZASADY.punktyZaPoziom, punktyUmiejetnosci: 1 + (WYZWANIE.poziom - 1) * ZASADY.punktyDrzewka });
    for (const m of Object.keys(MIEJSCA)) postac.ekwipunek[m] = stworzPrzedmiot(losowy(Object.keys(SPRZET[plan.klasa]).filter((t) => SPRZET[plan.klasa][t].miejsce === m)), WYZWANIE.rangaSprzetu, "rzadki");
    przeliczPostac();
    // Punkty umiejętności idą najpierw w drogę dnia, a potem w następne.
    for (let i = 0; i < 4; i++) UMIEJETNOSCI[plan.klasa][(plan.droga + i) % 4].lista.forEach((_, n) => rozwinUmiejetnosc((plan.droga + i) % 4, n, 9));
    rozdajAutomatycznie();
  });
}
const wynikDnia = (dzien) => (konto.wyzwanie?.dzien === dzien ? konto.wyzwanie : { dzien, punkty: 0, komnaty: 0, proby: 0, nagrodzone: 0 });
function zmienWynik(dzien, zmiana) {
  const w = { ...wynikDnia(dzien) };
  zmiana(w);
  konto.wyzwanie = w;
  konto.historia = { ...konto.historia, [dzien]: { punkty: w.punkty, komnaty: w.komnaty } };
  for (const stary of Object.keys(konto.historia).sort().slice(0, -WYZWANIE.historia)) delete konto.historia[stary];
  zapiszKonto();
}
const zdejmijBohatera = () => { if (bohater) scena.remove(bohater.model.grupa); bohater = null; wzmocnieniaPostaci = []; };

function zacznijWyzwanie() {
  const plan = planWyzwania(dzisiaj());
  zamknijOkno();
  odlozonaPostac = postac;
  zmienWynik(plan.dzien, (w) => { w.proby++; });
  zdejmijBohatera();
  bohaterWyzwania(plan);
  zacznijWyprawe({ loch: plan.loch, rozmiar: 0, wyzwanie: { plan, pokonane: 0, od: czasGry } });
  odswiezPasek();
  oglos("Wyzwanie dnia", `Prowadzisz gotową postać: ${odmien(KLASY[plan.klasa].nazwa)}, ${WYZWANIE.poziom}. poziom.`);
}
function komnataWyzwania() {
  const w = wyprawa.wyzwanie;
  w.pokonane = wyprawa.komnata + 1;
  if (w.pokonane < WYZWANIE.komnaty) return ulecz(maksZycie() * 0.25);
  w.czas = Math.round(czasGry - w.od); w.zycie = bohater.zycie / maksZycie();
}
function punktyWyzwania({ pokonane, czas, zycie }) {
  const p = WYZWANIE.punkty; // premie liczą się dopiero po przejściu całości
  return pokonane * p.komnata + (pokonane === WYZWANIE.komnaty ? Math.round(p.zycie * zycie) + p.mikstura * Math.min(WYZWANIE.mikstury, postac.mikstury) + Math.max(0, p.czas - czas) : 0);
}
// Oddaje prawdziwą postać i pokazuje wynik. Wywoływane po wygranej, porażce i porzuceniu.
function zakonczWyzwanie() {
  const { plan, ...w } = wyprawa.wyzwanie, punkty = punktyWyzwania(w), dawniej = wynikDnia(plan.dzien), rekord = punkty > dawniej.punkty, nowe = Math.max(0, w.pokonane - dawniej.nagrodzone);
  zdejmijBohatera();
  postac = odlozonaPostac; odlozonaPostac = null; wyprawa = null;
  przeliczPostac();
  const zloto = Math.round(nowe * (25 + postac.poziom * 12) * premiaSerii()), calosc = w.pokonane === WYZWANIE.komnaty && dawniej.nagrodzone < WYZWANIE.komnaty;
  postac.zloto += zloto; dodajMaterial("krysztal", nowe); if (calosc) dodajMaterial("esencja", 5);
  zmienWynik(plan.dzien, (x) => { x.punkty = Math.max(x.punkty, punkty); x.komnaty = Math.max(x.komnaty, w.pokonane); x.nagrodzone = Math.max(x.nagrodzone, w.pokonane); });
  wejdzDoKrainy(postac.kraina);
  odswiezPasek();
  pokazRozmowe("Wyzwanie dnia: koniec", [`Komnaty: ${w.pokonane} z ${WYZWANIE.komnaty}. Punkty: ${punkty}.${rekord ? " To twój najlepszy wynik dzisiaj!" : ""}`, nowe ? el("p", `Nagroda: ${liczba(zloto)} złota, kryształy ×${nowe}${calosc ? ", esencja ×5" : ""}`, "nagroda") : el("p", "Nagroda za te komnaty była już dziś odebrana.", "ciche")], [["Jeszcze raz", zacznijWyzwanie]]);
}

// ---------- Kalendarz ----------

const dzienWczesniej = (dzien, ile) => { const [r, m, d] = dzien.split("-").map(Number); return dzisiaj(new Date(r, m - 1, d - ile)); };
// Ile dni z rzędu gracz próbował. Dzisiejszy brak próby jeszcze nie przerywa serii.
function seriaDni(dzien = dzisiaj()) {
  const historia = konto.historia || {};
  let ile = 0;
  for (let i = historia[dzien] ? 0 : 1; ile < WYZWANIE.historia && historia[dzienWczesniej(dzien, i)]; i++) ile++;
  return ile;
}
const premiaSerii = () => 1 + WYZWANIE.seria.premia * ogranicz(seriaDni() - 1, 0, WYZWANIE.seria.maks);
function kafleWyzwania() {
  const dzien = dzisiaj(), plan = planWyzwania(dzien), w = wynikDnia(dzien), historia = konto.historia || {}, [r, m, d] = dzien.split("-").map(Number), odPoniedzialku = (new Date(r, m - 1, d).getDay() + 6) % 7, u = UTRUDNIENIA[plan.utrudnienie], l = ULATWIENIA[plan.ulatwienie], seria = seriaDni();
  const kalendarz = el("div", "", "kalendarz", [...["pn", "wt", "śr", "cz", "pt", "so", "nd"].map((x) => el("small", x)), ...Array.from({ length: 28 + odPoniedzialku + 1 }, (_, i) => { const ten = dzienWczesniej(dzien, 28 + odPoniedzialku - i), h = historia[ten], p = el("div", "", "dzien" + (h ? h.komnaty === WYZWANIE.komnaty ? " calosc" : " proba" : "") + (ten === dzien ? " dzisiaj" : ""), [el("span", String(Number(ten.slice(8)))), h ? el("strong", String(h.punkty)) : null]); p.title = ten; return p; })]);
  return [el("p", `Dziś: ${KLASY[plan.klasa].nazwa} na ${WYZWANIE.poziom}. poziomie, ${LOCHY[plan.loch].nazwa}, ${WYZWANIE.komnaty} komnat. Bohater i zasady są gotowe i takie same dla wszystkich. Twoja postać bezpiecznie czeka.`), el("p", `${l.ikona} ${l.nazwa}: ${l.opis}. ${u.ikona} ${u.nazwa}: ${u.opis}.`), el("p", `Dzisiejszy wynik: ${w.punkty} pkt, komnaty ${w.komnaty} z ${WYZWANIE.komnaty}, próby ${w.proby}. Seria: ${seria} ${seria === 1 ? "dzień" : "dni"} z rzędu${premiaSerii() > 1 ? `, złoto +${Math.round((premiaSerii() - 1) * 100)}%` : ""}.`, "nagroda"), guzik("Zacznij wyzwanie dnia", zacznijWyzwanie, false, "glowny"), el("h3", "Kalendarz"), kalendarz];
}

// ---------- Wróżbita: wejście do wszystkiego, co nie ma końca ----------

let dzialWrozbity = "otchlan";
function rozmowaWrozbita() {
  const dzialy = [["otchlan", "🕳️ Otchłań"], ["tytani", "👣 Tytani"], ["wyzwanie", "📅 Wyzwanie dnia"], ["tydzien", "🌀 Loch tygodnia"], ["weekend", "🌘 Boss weekendu"]], od = pierwszePietro();
  const karty = el("div", "", "wybor", dzialy.map(([id, n]) => { const b2 = guzik(n, () => { dzialWrozbity = id; rozmowaWrozbita(); }); b2.setAttribute("aria-pressed", id === dzialWrozbity); return b2; }));
  const tresc = dzialWrozbity === "tytani" ? kafleTytanow() : dzialWrozbity === "wyzwanie" ? kafleWyzwania() : dzialWrozbity === "tydzien" ? kafleTygodnia() : dzialWrozbity === "weekend" ? kafleWeekendu() : otchlanOtwarta()
    ? [el("p", "Loch bez końca. Wrogowie rosną o 2 poziomy na każdym piętrze, co 5 pięter czeka boss, a po nim wybierasz utrudnienie."), el("p", `Twój rekord: piętro ${postac.rekordOtchlani}`, "nagroda"), el("div", "", "wybor", [guzik("Zejdź na 1. piętro", () => wejdzDoOtchlani(1), false, "glowny"), od > 1 ? guzik(`Zejdź od razu na ${od}. piętro`, () => wejdzDoOtchlani(od)) : null].filter(Boolean))]
    : [el("p", `🔒 Otchłań otworzy się po ukończeniu lochu „${LOCHY.twierdza.nazwa}”.`, "ostrzezenie")];
  pokazRozmowe("Wróżbita Ziemowit", ["„Widzę w kuli, że jeszcze ci mało.”", karty, ...tresc], [["🏆 Ranking tygodnia", () => otworzOkno("ranking")]]);
}
