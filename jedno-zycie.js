// Tryb jednego życia: śmierć kończy postać (postac.jednoZycie), a imię trafia na pomnik w mieście (konto.polegli). Nagrodą jest tylko wygląd.
// Nie liczą się: pierwsza wyprawa pod kraterem, wyzwanie dnia i pojedynek. We wspólnym lochu można jeszcze czekać na podniesienie.

const JEDNO_ZYCIE = { pamieta: 40, stroje: [[30, "ocalalych"], [60, "ostatnia"]] };
Object.assign(STROJE, {
  ocalalych: { dzial: "plaszcz", nazwa: "Ocalałych", kolor: "#8a8f9c", jednoZycie: 30 }, ostatnia: { dzial: "bron", nazwa: "Ostatnie słowo", kolor: "#e8f0ff", jednoZycie: 60 },
});
OSIAGNIECIA.jednoZycie = { ikona: "🕯️", nazwa: "Drugiego nie będzie", opis: "Zdobądź 40. poziom postacią z jednym życiem", warunek: (p) => p.jednoZycie && p.poziom >= 40 };
const znakZycia = (p) => (p.jednoZycie ? "🕯️ " : "");
let wybraneJedno = false; // przycisk na ekranie wyboru postaci

function ostrzezPrzedJednym() {
  return zapytaj("🕯️ Jedno życie", ["Ta postać może zginąć tylko raz.", el("ul", "", "cele", ["Śmierć kasuje postać na zawsze, także w chmurze.", "Wspólna skrzynia jest dla niej zamknięta.", "We wspólnym lochu znajomi mogą cię jeszcze podnieść, ale porażka całej drużyny to koniec.", "Tego trybu nie da się wyłączyć."].map((t) => el("li", t))),
    el("p", `Nagroda to tylko wygląd: peleryna „${STROJE.ocalalych.nazwa}” na 30. poziomie i skórka broni „${STROJE.ostatnia.nazwa}” na 60. Imiona poległych zostają na pomniku w mieście.`, "nagroda")], [["Rozumiem, zaczynam", true], ["Wracam do wyboru", false]]);
}
function przyciskJednegoZycia() {
  const b2 = guzik("🕯️ Jedno życie", () => { wybraneJedno = !wybraneJedno; rysujWybor(); });
  b2.setAttribute("aria-pressed", wybraneJedno); b2.title = "Dla nowej postaci: śmierć kończy grę";
  return b2;
}
// Raz na sekundę.
function pilnujJednegoZycia() { if (postac.jednoZycie && !odlozonaPostac) for (const [od, id] of JEDNO_ZYCIE.stroje) if (postac.poziom >= od) dajStroj(id); }

// Zwraca true, gdy to był koniec postaci.
function ostatecznaSmierc(kto = "") {
  if (!postac.jednoZycie || odlozonaPostac || wyprawa?.krater || wyprawa?.pojedynek || wyprawa?.weekend) return false;
  if (postac.polegla) return true;
  const { imie, klasa: id, plec, poziom, licznik } = postac;
  postac.polegla = true; // od teraz zapiszGre jej nie zapisze
  const wpis = { imie, klasa: id, plec, poziom, zabici: licznik.zabici, kto, gdzie: nazwaMiejsca(), kiedy: Date.now() };
  konto.polegli = [wpis, ...(konto.polegli || [])].slice(0, JEDNO_ZYCIE.pamieta); zapiszKonto();
  usunZapis(id, postac.miejsceZapisu);
  setTimeout(() => {
    if (trwaScena) pominScene();
    pokazRozmowe("🕯️ Koniec drogi", [`${imie}, ${nazwaKlasy(postac)}, poziom ${poziom}. Pokonani wrogowie: ${liczba(licznik.zabici)}.`, kto ? el("p", `Ostatnia walka: ${kto}.`) : null, el("p", "Imię zostaje na pomniku w każdym mieście.", "ciche")], [["Wróć do wyboru postaci", () => location.reload()]]);
    element("okno-akcje").lastChild.remove(); element("okno-zamknij").hidden = true;
  }, 1300);
  return true;
}
const polaczPoleglych = (p1 = [], p2 = []) => [...new Map([...p1, ...p2].map((x) => [`${x.kiedy}-${x.imie}`, x])).values()].sort((x, y) => y.kiedy - x.kiedy).slice(0, JEDNO_ZYCIE.pamieta);

// ---------- Pomnik ----------

// Stoi w każdym mieście w tym samym rodzaju miejsca: między mieszkańcami, z dala od dróg. Nie używa losowości krainy.
function postawPomnik(strefy) {
  const d = 8, npc = Object.values(NPC).map((n) => n.kat), pusto = (a) => Math.min(...strefy.map((s) => Math.abs(roznicaKatow(a, katStrefy(s)))), Math.abs(roznicaKatow(a, 0)), ...npc.map((k) => Math.abs(roznicaKatow(a, k)) * 0.8));
  const kat = Array.from({ length: 72 }, (_, i) => i * Math.PI / 36).filter((a) => wolneMiejsce(Math.sin(a) * d, Math.cos(a) * d, 1.2)).sort((x, y) => pusto(y) - pusto(x))[0];
  if (kat === undefined) return;
  const x = Math.sin(kat) * d, z = Math.cos(kat) * d, b2 = new Bryla(), s = new Bryla(), przod = kat + Math.PI, bok = (lx, y, lz) => [lx * Math.cos(przod) + lz * Math.sin(przod), y, lz * Math.cos(przod) - lx * Math.sin(przod)];
  b2.dodaj(kostka(1.7, 0.24, 1.2), "#77747c", [0, 0.1, 0], [0, przod, 0]).dodaj(kostka(1.35, 0.22, 0.9), "#8d8a92", [0, 0.3, 0], [0, przod, 0]).dodaj(kostka(1.05, 1.75, 0.34), "#6a6872", [0, 1.24, 0], [0, przod, 0]).dodaj(new THREE.CylinderGeometry(0.525, 0.525, 0.34, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), "#6a6872", [0, 2.1, 0], [0, przod, 0]);
  for (let i = 0; i < 6; i++) b2.dodaj(deska(0.5 + (i * 7 % 4) * 0.08, 0.045, 0.02), "#c9b98a", bok(0, 1.78 - i * 0.17, 0.18), [0, przod, 0]);
  for (const [lx, w] of [[-0.62, 0.26], [0, 0.18], [0.6, 0.3]]) { b2.dodaj(walec(0.055, 0.065, w, 8), "#efe6d4", bok(lx, 0.41 + w / 2, 0.36)); s.dodaj(kula(0.05, 0), "#ffd27a", bok(lx, 0.47 + w, 0.36), [], [0.8, 1.6, 0.8]); }
  dodajBryle(b2, s, x, z); dodajPrzeszkode(x, z, 0.85); miejsce.blaski?.push([x, z, 3, "#ffc87a"]);
  miejsce.pomnik = { x, z };
}
const pomnikObok = () => (miejsce.pomnik && odleglosc(miejsce.pomnik, bohater) < 2.8 ? { opis: "🕯️ Pomnik poległych", zrob: rozmowaPomnik } : null);
function rozmowaPomnik() {
  const lista = konto.polegli || [];
  pokazRozmowe("🕯️ Pomnik poległych", ["Tu zostają imiona tych, którzy mieli jedno życie.", ...(lista.length ? lista.map((p) => el("div", "", "kafel", [el("strong", `${p.imie}, poziom ${p.poziom}`), el("small", `${KLASY[p.klasa] ? nazwaKlasy({ klasa: p.klasa, plec: p.plec, specjalizacja: [] }) : ""}, ${new Date(p.kiedy).toLocaleDateString("pl-PL")}. Pokonani: ${liczba(p.zabici)}`), el("small", [p.gdzie, p.kto && `ostatnia walka: ${p.kto}`].filter(Boolean).join(", "))])) : [el("p", "Kamień jest jeszcze pusty. Tryb „Jedno życie” włącza się na ekranie wyboru, przy tworzeniu nowej postaci.", "ciche")])], []);
}
