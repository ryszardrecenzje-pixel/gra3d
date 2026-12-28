// Sezony: co dwa miesiące nowy motyw, zadania i 20 progów nagród. Wszystko wynika z daty, więc nie potrzeba serwera.
// konto.sezon: { id, punkty, odebrane, tydzien, t: [postęp zadań tygodnia], dzien, d: [postęp zadań dnia] }.

const SEZON = { prog: 100, progi: 20, tygodniowe: 100, dzienne: 40, ileTygodniowych: 5, ileDziennych: 2 };
// Numer to para miesięcy: 0 styczeń i luty, 5 listopad i grudzień. Każdy sezon ma barwnik, pelerynę i skórkę broni.
const SEZONY = [
  { ikona: "❄️", nazwa: "Sezon Zamieci", kiedy: "styczeń i luty", barwy: ["#a8dcf5", "#f4fbff"], stroje: [["Szron", "#a8d0e8"], ["Zimowa", "#dfeefa"], ["Sopel", "#8fe0ff"]] },
  { ikona: "🌱", nazwa: "Sezon Przebudzenia", kiedy: "marzec i kwiecień", barwy: ["#8fd05a", "#fff0a8"], stroje: [["Pierwszy liść", "#8fbf4a"], ["Wiosenna", "#a8d86a"], ["Żywe drewno", "#7ac050"]] },
  { ikona: "🌸", nazwa: "Sezon Kwiatów", kiedy: "maj i czerwiec", barwy: ["#f0a0c8", "#ffffff"], stroje: [["Płatek", "#e88ab8"], ["Kwietna", "#f0b0d0"], ["Róża", "#ff7ab0"]] },
  { ikona: "🌠", nazwa: "Sezon Spadających Gwiazd", kiedy: "lipiec i sierpień", barwy: ["#7a8cff", "#ffe08a"], stroje: [["Letnia noc", "#3f4fb0"], ["Gwiezdny pył", "#5a6ad8"], ["Meteoryt", "#9aa8ff"]] },
  { ikona: "🌾", nazwa: "Sezon Żniw", kiedy: "wrzesień i październik", barwy: ["#e8a03c", "#b8442c"], stroje: [["Dynia", "#d8742a"], ["Jesienna", "#b85a24"], ["Bursztyn", "#ffa83c"]] },
  { ikona: "🏮", nazwa: "Sezon Lampionów", kiedy: "listopad i grudzień", barwy: ["#e84a3c", "#ffd24a"], stroje: [["Lampion", "#c8342c"], ["Świąteczna", "#a81f2f"], ["Płomyk", "#ff6a3c"]] },
];
SEZONY.forEach((s, i) => s.stroje.forEach(([nazwa, kolor], j) => { STROJE[`sezon${i}-${j}`] = { dzial: Object.keys(DZIALY_STROJU)[j], nazwa, kolor, sezon: i }; }));

const numerSezonu = (d = new Date()) => Math.floor(d.getMonth() / 2);
const idSezonu = (d = new Date()) => `${d.getFullYear()}-${numerSezonu(d)}`;
const koniecSezonu = (d = new Date()) => new Date(d.getFullYear(), numerSezonu(d) * 2 + 2, 1);
const tydzienDaty = (d = new Date()) => dzisiaj(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7));

// Rodzaje zadań: ile trzeba przez tydzień i ile przez dzień. Postęp zgłasza sezonowo(rodzaj).
const ZADANIA_SEZONU = {
  wrog: { opis: "Pokonaj wrogów", tydzien: 250, dzien: 40 }, elita: { opis: "Pokonaj hersztów", tydzien: 12, dzien: 2 }, boss: { opis: "Pokonaj bossów", tydzien: 6, dzien: 1 },
  loch: { opis: "Ukończ lochy", tydzien: 5, dzien: 1 }, zbior: { opis: "Zbierz zioła, rudy lub plony", tydzien: 30, dzien: 6 }, ryba: { opis: "Złów ryby", tydzien: 6, dzien: 2 },
  odlamek: { opis: "Rozbij Odłamki Głosu", tydzien: 6, dzien: 1 }, zlecenie: { opis: "Oddaj zlecenia Tropicielki", tydzien: 4, dzien: 1 }, swiat: { opis: "Pokonaj bossa świata", tydzien: 1 },
};
const wybierzZadania = (ziarno, pole, ile) => zZiarnem(`sezon ${pole} ${ziarno}`, () => Object.keys(ZADANIA_SEZONU).filter((id) => ZADANIA_SEZONU[id][pole]).map((id) => [Math.random(), id]).sort((x, y) => x[0] - y[0]).slice(0, ile).map(([, id]) => id));
let pamiecZadan = {}, sezonDoZapisu = false;
const zadaniaSezonu = (pole, data) => (pamiecZadan[pole]?.data === data ? pamiecZadan[pole] : (pamiecZadan[pole] = { data, lista: wybierzZadania(data, pole, pole === "dzien" ? SEZON.ileDziennych : SEZON.ileTygodniowych) })).lista;

// Bieżący sezon. Gdy zmieni się sezon, tydzień lub dzień, zaczyna odpowiednią część od nowa.
function sezon() {
  const id = idSezonu(), tydzien = tydzienDaty(), dzien = dzisiaj();
  let s = konto.sezon;
  if (s?.id !== id) s = konto.sezon = { id, punkty: 0, odebrane: 0, tydzien: "", t: [], dzien: "", d: [] };
  if (s.tydzien !== tydzien) { s.tydzien = tydzien; s.t = zadaniaSezonu("tydzien", tydzien).map(() => 0); }
  if (s.dzien !== dzien) { s.dzien = dzien; s.d = zadaniaSezonu("dzien", dzien).map(() => 0); }
  return s;
}
const progiSezonu = (s = sezon()) => Math.min(SEZON.progi, Math.floor(s.punkty / SEZON.prog));
function sezonowo(rodzaj, ile = 1) {
  if (odlozonaPostac || wyprawa?.pojedynek) return;
  frakcyjnie(rodzaj, ile); gildyjnie(rodzaj, ile); goscinnie(rodzaj, ile); osadowo(rodzaj, ile);
  const s = sezon();
  for (const [pole, data, postep, nagroda] of [["tydzien", s.tydzien, s.t, SEZON.tygodniowe], ["dzien", s.dzien, s.d, SEZON.dzienne]]) {
    const i = zadaniaSezonu(pole, data).indexOf(rodzaj), cel1 = ZADANIA_SEZONU[rodzaj][pole];
    if (i < 0 || postep[i] >= cel1) continue;
    postep[i] = Math.min(cel1, postep[i] + ile); sezonDoZapisu = true;
    if (postep[i] < cel1) continue;
    const przed = progiSezonu(s);
    s.punkty += nagroda;
    dziennik(`${SEZONY[numerSezonu()].ikona} Zadanie sezonu: ${ZADANIA_SEZONU[rodzaj].opis.toLowerCase()}, +${nagroda} punktów`, "#ffd86a");
    zagrajDzwiek("moneta");
    if (progiSezonu(s) > przed) oglos(`${SEZONY[numerSezonu()].ikona} Nagroda sezonu czeka`, `Próg ${progiSezonu(s)} z ${SEZON.progi}. Odbierz ją w oknie „Nagrody” (${nazwaKlawisza("KeyJ")}).`);
  }
}
// Zapis konta najwyżej raz na sekundę, a nie po każdym wrogu.
function pilnujSezonu() { if (sezonDoZapisu) { sezonDoZapisu = false; zapiszKonto(); } }

// Nagroda za próg n (od 1). Co piąty próg to rzecz do wyglądu albo sprzęt.
function nagrodaProgu(n, nr = numerSezonu()) {
  const stroj = { 5: 0, 10: 1, 20: 2 }[n];
  if (stroj !== undefined) { const id = `sezon${nr}-${stroj}`; return { ikona: "🎨", opis: `${DZIALY_STROJU[STROJE[id].dzial]}: „${STROJE[id].nazwa}”`, daj: () => dajStroj(id) }; }
  if (n === 15) return { ikona: "🎁", opis: "Legendarny przedmiot", sprzet: true, daj: () => { const p = losowyLup(postac.poziom, null, "legendarny"); postac.plecak.push(p); dziennik(`Znajdujesz: ${tytulPrzedmiotu(p)}`, BARWY_JAKOSCI[p.jakosc]); } };
  const zloto = 40 + postac.poziom * 18;
  return [{ ikona: "💰", opis: `${liczba(zloto)} złota`, daj: () => { postac.zloto += zloto; } }, { ikona: "🔷", opis: "Kryształy ×6", daj: () => dodajMaterial("krysztal", 6) }, { ikona: "✨", opis: "Esencja ×4", daj: () => dodajMaterial("esencja", 4) }, { ikona: "💎", opis: "Serce lochu ×2", daj: () => dodajMaterial("serce", 2) }][(n - 1) % 5 % 4];
}
const czekaSezon = () => !odlozonaPostac && progiSezonu() > sezon().odebrane;
function odbierzSezon() {
  const s = sezon();
  while (s.odebrane < progiSezonu(s)) {
    const n = nagrodaProgu(s.odebrane + 1);
    if (n.sprzet && plecakPelny()) { dziennik("Najpierw zrób miejsce w plecaku.", "#ff9a8a"); break; }
    n.daj(); s.odebrane++;
  }
  zapiszKonto(); zapiszGre(); zagrajDzwiek("zwyciestwo");
  if (okno) odswiezOkno();
}

function rysujSezon() {
  if (odlozonaPostac) return [el("p", "Nagrody i zadania sezonu czekają na twoją prawdziwą postać.")];
  const s = sezon(), nr = numerSezonu(), x = SEZONY[nr], dni = Math.ceil((koniecSezonu() - Date.now()) / 864e5), prog = progiSezonu(s), pasek = el("div", "", "miernik nauka", [el("i")]);
  pasek.style.setProperty("--u", prog >= SEZON.progi ? 1 : (s.punkty % SEZON.prog) / SEZON.prog);
  const zadania = (pole, data, postep, punkty) => el("ul", "", "cele", zadaniaSezonu(pole, data).map((id, i) => { const z = ZADANIA_SEZONU[id]; return el("li", `${z.opis}: ${postep[i]} / ${z[pole]} (+${punkty} pkt)`, postep[i] >= z[pole] ? "gotowe" : ""); }));
  return [...kaflePowrotu(), el("h3", `${x.ikona} ${x.nazwa}`), el("p", `Do końca: ${dni} ${dni === 1 ? "dzień" : "dni"}. Potem zaczyna się ${SEZONY[(nr + 1) % 6].nazwa}, a ten wróci za rok razem ze swoimi nagrodami.`),
    pasek, el("p", prog >= SEZON.progi ? "Wszystkie progi zdobyte." : `Próg ${prog} z ${SEZON.progi}. Do następnego: ${SEZON.prog - s.punkty % SEZON.prog} punktów.`),
    guzik(czekaSezon() ? `Odbierz nagrody (${prog - s.odebrane})` : "Brak nagród do odebrania", odbierzSezon, !czekaSezon(), "glowny"),
    el("h3", "Zadania na dziś"), zadania("dzien", s.dzien, s.d, SEZON.dzienne), el("h3", "Zadania tygodnia"), zadania("tydzien", s.tydzien, s.t, SEZON.tygodniowe),
    el("h3", "Nagrody sezonu"), el("div", "", "progi", Array.from({ length: SEZON.progi }, (_, i) => { const n = nagrodaProgu(i + 1); return el("div", "", "kafel" + (i < s.odebrane ? " mam" : i < prog ? " dzis" : ""), [el("small", `Próg ${i + 1}`), el("span", i < s.odebrane ? "✔" : n.ikona, "znak"), el("small", n.opis)]); }))];
}

// Ozdoby placu w barwach sezonu: girlandy z chorągiewek i lampiony między słupkami.
function ozdobPlac(przyDrodze) {
  const { barwy } = SEZONY[numerSezonu()], b2 = new Bryla(), s = new Bryla(), R = 18.6, N = 20, slupy = [];
  for (let i = 0; i < N; i++) { const a = i * Math.PI * 2 / N + 0.16; slupy.push(przyDrodze(a, 0.13) ? null : a); }
  slupy.forEach((a, i) => {
    if (a === null) return;
    const x = Math.sin(a) * R, z = Math.cos(a) * R, y = miejsce.wysokosc(x, z), nast = slupy[(i + 1) % N];
    b2.dodaj(walec(0.05, 0.07, 3.3, 7), "#6a4a32", [x, y + 1.65, z]).dodaj(kula(0.1), barwy[0], [x, y + 3.36, z]);
    dodajPrzeszkode(x, z, 0.12);
    if (nast === null) return;
    const x2 = Math.sin(nast) * R, z2 = Math.cos(nast) * R, y2 = miejsce.wysokosc(x2, z2), kat = Math.atan2(x2 - x, z2 - z);
    const punkt = (t) => [x + (x2 - x) * t, y + (y2 - y) * t + 3.25 - Math.sin(t * Math.PI) * 0.75, z + (z2 - z) * t];
    b2.dodaj(obly([0, 0.25, 0.5, 0.75, 1].map((t) => [...punkt(t), 0.014]), 4), "#4a3a2c");
    for (let j = 1; j < 12; j++) { const [q, w, r] = punkt(j / 12); if (j % 4 === 2) s.dodaj(kula(0.14), barwy[1], [q, w - 0.18, r], [], [1, 1.25, 1]); else b2.dodaj(stozek(0.15, 0.34, 3), barwy[j % 2], [q, w - 0.17, r], [Math.PI, kat, 0], [1, 1, 0.15]); }
  });
  dodajBryle(b2, s, 0, 0).position.y = 0;
}
