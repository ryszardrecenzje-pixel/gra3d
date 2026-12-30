// Życie na Rubieżach: napady na odbite obozy, opowieści krain ukryte w znajdźkach, codzienny szlak Tropicielki Sawy i gabloty z kolekcją w domu.
// postac.napad: { kraina, nr } albo null, postac.napadZa: od kiedy (Date.now) może przyjść następny. postac.odkrycia["kraina/bNR"]: ile razy gracz obronił obóz.
// postac.szlak: { dzien, kraina, rodzaj, punkty, ile, gotowy }, postac.szlaki: ile szlaków ukończono.

// ---------- Napady na odbite obozy ----------

const NAPAD = { pierwszy: 12, przerwa: 25, blisko: 26, daleko: 62, fale: 3 }; // minuty i metry
const napadTu = () => (miejsce?.rodzaj === "kraina" && miejsce.odkrycia && postac.napad?.kraina === miejsce.kraina ? polany("obozWroga").find((p) => p.nr === postac.napad.nr) || null : null);
const obronyObozu = (p) => Number(postac.odkrycia?.[`${miejsce.kraina}/b${p.nr}`] || 0);
const towaryObozu = (p) => [["rzadki", "epicki"], ["rzadki", "epicki", "epicki"], ["epicki", "epicki", "epicki"], ["epicki", "epicki", "epicki", "epicki"]][Math.min(3, obronyObozu(p))];
const cenaTowaru = { rzadki: 90, epicki: 260, legendarny: 950, mityczny: 1600 }; // dwie ostatnie dla towaru z dawnych zapisów
function pilnujNapadow() {
  if (miejsce.rodzaj !== "kraina" || !miejsce.odkrycia || odlozonaPostac) return;
  const wolne = polany("obozWroga").filter((p) => znalezione("o" + p.nr));
  if (!wolne.length) return;
  const teraz = Date.now();
  if (!postac.napadZa) postac.napadZa = teraz + NAPAD.pierwszy * 60000;
  if (!postac.napad && teraz > postac.napadZa && !(bohater.wWalce > 0) && !miejsce.odkrycia.proba) {
    const daleko = wolne.filter((p) => odleglosc(p, bohater) > 70), p = daleko[Math.floor(Math.random() * daleko.length)]; if (!p) return;
    postac.napad = { kraina: miejsce.kraina, nr: p.nr };
    oglos(`🔥 Napad: ${NAZWY_OBOZOW[miejsce.kraina][p.nr]}`, "Zbójcy chcą odzyskać obóz. Obroń go, kiedy zechcesz: kupiec schował się i czeka."); zagrajDzwiek("sztuczka"); odswiezZadania(); zapiszGre();
  }
}
function ruszNapad() {
  const p = napadTu(), n = miejsce.napad;
  if (!p) return;
  const d = odleglosc(p, bohater);
  if (!n) { if (d < NAPAD.blisko && !bohater.martwy) { miejsce.napad = { p, fala: 0, wrogowie: [], od: czasGry + 1.5 }; oglos("🔥 Obrona obozu", `Pokonaj ${NAPAD.fale} fale napastników.`); } return; }
  if (d > NAPAD.daleko || bohater.martwy) { for (const w of n.wrogowie) if (!w.martwy && wrogowie.includes(w)) usunWroga(w); miejsce.napad = null; return; }
  if (n.wrogowie.some((w) => !w.martwy) || czasGry < n.od) return;
  if (n.fala >= NAPAD.fale) return obronionyOboz(p);
  const s = strefaNajblizsza(p), m = mieszkancy(s.id), poziom = Math.max(s.poziom + 2, Math.min(postac.poziom, s.poziom + 8));
  n.fala++; n.od = czasGry + 1.5;
  const sklad = n.fala < NAPAD.fale ? [m[0], m[1], m[0], m[1], ...(n.fala > 1 ? [m[0]] : [])] : [m[2] || m[1], m[1], m[1], m[0]], kat0 = Math.random() * 6.3;
  n.wrogowie = sklad.map((id, i) => {
    const herszt = n.fala === NAPAD.fale && !i, a = kat0 + i * 0.5, w = dodajWroga(id, bohater.x + Math.sin(a) * 9, bohater.z + Math.cos(a) * 9, poziom, { strefa: s.id, sila: silaPolany("napad"), ...(herszt ? { rodzaj: "elita" } : {}) });
    if (herszt) w.nazwa = "Herszt napastników";
    wypchnij(w, 0.7); rozprysnij(w.x, w.y + 0.8, w.z, "dym", 14); rozzlosc(w, bohater); return w;
  });
  if (n.fala > 1) napisNad(bohater, `Fala ${n.fala} z ${NAPAD.fale}`, "#ffb45a", 18);
  odswiezZadania();
}
function obronionyOboz(p) {
  const s = strefaNajblizsza(p), n = obronyObozu(p) + 1;
  miejsce.napad = null; postac.napad = null; postac.napadZa = Date.now() + NAPAD.przerwa * 60000; odkryj("b" + p.nr, n); p.towar = null;
  polozLup(p, { zloto: zlotoOdkrycia(30) }); polozLup(p, { sprzet: losowyLup(Math.max(s.poziom, Math.min(postac.poziom, s.poziom + 6)), s.id, "epicki") }); dajDoswiadczenie(progPoziomu() * 0.05);
  oglos(`⛺ Obóz obroniony: ${NAZWY_OBOZOW[miejsce.kraina][p.nr]}`, n <= 3 ? `Kupiec ma lepszy towar (${["", "drugi epicki przedmiot", "trzy epickie przedmioty", "cztery epickie przedmioty"][n]}).` : "Kupiec ma świeży towar."); zagrajDzwiek("zwyciestwo"); poOdkryciu(p);
}

// ---------- Opowieści krain ----------

// Co 5 znajdziek jedna część, a po komplecie krótka scena.
const OPOWIESC_CO = 5;
const OPOWIESCI = {
  poludnie: { tytul: "Las z imionami", czesci: [
    "Gajowy Onufry co jesień zakopywał jeden żołądź. Mówił, że to na wszelki wypadek. Nikt nie zapytał, na jaki.", "Kiedy z Rozdroża zniknęła pierwsza osoba, Onufry zakopał drugi żołądź. Rano na patyku obok wisiało imię.",
    "Potem ludzie znikali częściej. W lesie przybywało młodych dębów i każdy szumiał trochę inaczej.", "Zimą przyszli po drewno. Onufry stanął na ścieżce z miotłą i powiedział: „Tych nie. Te mają imiona”.",
    "Kiedy zabrakło samego Onufrego, ktoś zakopał jeszcze jeden żołądź. Krzywo i za płytko, bo kopało dziecko.", "Ten dąb wyrósł najwyższy. Jesienią jego żołędzie świecą, żeby nikt nie musiał szukać po ciemku."],
    final: [["", "Trzydzieści żołędzi leży na dłoni i grzeje jak ostatni dzień lata."], ["Iskra", "Szumią. Słyszysz? Każdy mówi jedno słowo i to słowo jest imieniem."], ["Ty", "Zakopiemy je?"], ["Iskra", "Jeden zostawmy. Na wszelki wypadek."]] },
  polnoc: { tytul: "Dzwoneczki pani Astrid", czesci: [
    "Na Północy zamieć potrafi zabrać drogę spod nóg. Dlatego pani Astrid uszyła córce czapkę z dzwoneczkiem.", "„Dzwoń, a zawsze cię znajdę” powtarzała. Córka dzwoniła tak dużo, że sąsiedzi prosili o litość.",
    "Potem przyszła Cisza i dzwoneczek przestał brzmieć. Ruszał się, ale nie było go słychać.", "Astrid odlała trzydzieści nowych z lodu, bo lód pęka, a pękania nie da się uciszyć.",
    "Rozwiesiła je po całej krainie. Sąsiedzi, ci sami, pomagali jej trzymać drabinę.", "Córka wróciła piątego dnia. Powiedziała, że szła za trzaskiem i że w domu jest strasznie cicho bez jej czapki."],
    final: [["", "Dzwoneczki trącają się o siebie. Najpierw nieśmiało, potem wszystkie naraz."], ["Iskra", "To jest okropnie głośne."], ["Ty", "Mam je uciszyć?"], ["Iskra", "Nie waż się."]] },
  zaswiaty: { tytul: "Okno po lewej", czesci: [
    "W Zaświatach w każdym oknie pali się świeczka. To umówiony znak: ktoś tu jeszcze czeka.", "Tomisław czekał najdłużej. Zapomniał już, na kogo, ale pamiętał, że trzeba zapalać po lewej.",
    "Świeczki kończyły się co wieczór. Rano znajdował na progu nową i nigdy nie widział, kto ją przynosi.", "Raz nie zasnął. Na progu stała staruszka i też nie pamiętała, dlaczego przychodzi.",
    "Usiedli razem. Mówili o pogodzie, o zupie i o tym, że ktoś kiedyś śmiał się tak, że gasły świece.", "Wtedy ona się zaśmiała i świeczka zgasła. Nie zapalili jej już. Nie było po co."],
    final: [["", "Trzydzieści płomyków zapala się samo, od pierwszego do ostatniego."], ["Iskra", "Ktoś stoi w tamtym oknie. Dwoje ktosiów."], ["Ty", "Machają do nas?"], ["Iskra", "Nie. Zamykają okiennice. Już nie muszą patrzeć na drogę."]] },
  gwiazdy: { tytul: "Kometa, która się spóźniła", czesci: [
    "Każda kometa ma rozkład jazdy. Ta jedna wracała co sto lat i zawsze była na czas.", "Pewnego razu zobaczyła na małej planecie kogoś, kto machał jej obiema rękami.",
    "Nikt wcześniej do niej nie machał. Zwolniła. Komety nie powinny zwalniać, bo zaczynają się kruszyć.", "Gubiła okruch za okruchem, ale zdążyła zobaczyć, że to dziewczynka i że ma nie do pary skarpetki.",
    "Na następny powrót spóźniła się o siedem dni. Dziewczynka była już staruszką, a skarpetki dalej były nie do pary.", "Pomachała. Kometa rozsypała się ze szczęścia i dlatego jej okruchy są ciepłe."],
    final: [["", "Okruchy same układają się w ogon i przez chwilę w twojej dłoni leci kometa."], ["Iskra", "Znałam ją. Zawsze mówiła, że spieszy się do kogoś."], ["Ty", "Zdążyła?"], ["Iskra", "Pomachaj, to ci odpowie."]] },
  glebia: { tytul: "Poławiaczka Marcjanna", czesci: [
    "Marcjanna nurkowała najgłębiej w Podzwoniu, ale nigdy nie przyniosła na górę ani jednej perły.", "Śmiali się, że jest najgorszą poławiaczką na świecie. Kiwała głową i nurkowała dalej.",
    "Na dnie leżą czarne perły. Powstają z tego, czego ktoś nie zdążył powiedzieć, zanim zamknęła się nad nim woda.", "Marcjanna słuchała ich po kolei. Potem pukała do właściwych drzwi i mówiła: „Miałam przekazać, że przeprasza”.",
    "Czasem przekazywała: „Klucz jest pod doniczką”. Ludzie płakali przy tym tak samo.", "Swoją perłę zostawiła na końcu. Jest w niej tylko: „Woda była ciepła. Nie martwcie się”."],
    final: [["", "Perły cichną jedna po drugiej. Powiedziały już wszystko."], ["Iskra", "Trzydzieści wiadomości. Komu je oddamy?"], ["Ty", "Każdemu po jednej, aż trafimy."], ["Iskra", "To potrwa. Dobrze. Lubię, kiedy coś trwa."]] },
  wyspy: { tytul: "Ptak, który nie umiał lądować", czesci: [
    "Na Podniebnych Wyspach żył ptak, który świetnie latał, tylko nikt go nie nauczył, jak się ląduje.", "Krążył więc nad Kotwicą rok, potem drugi, i udawał, że tak właśnie chciał.",
    "Chłopiec z latawcem zauważył, że ptak patrzy na dachy. Tak się patrzy na coś, czego się wstydzi zazdrościć.", "Rozłożył na łące wszystkie pierzyny z domu. Mama nie była zachwycona, ale dołożyła swoją.",
    "Ptak spadł jak worek ziemniaków. Pióra leciały jeszcze do wieczora i każde miało inny kolor.", "Od tej pory umiał lądować i robił to codziennie po kilka razy, zupełnie bez potrzeby."],
    final: [["", "Pióra unoszą się, kręcą i opadają miękko, prosto pod nogi."], ["Iskra", "Ja też nie umiałam lądować. Pamiętasz? Zrobiłam krater."], ["Ty", "Trzeba było poprosić o pierzynę."], ["Iskra", "Następnym razem poproszę ciebie."]] },
};
const ileCzesciOpowiesci = (k) => Math.min(6, Math.floor(ileZnajdziek(k) / OPOWIESC_CO));
function pilnujOpowiesci() {
  if (miejsce.rodzaj !== "kraina" || !miejsce.odkrycia || odlozonaPostac || okno || bohater.wWalce > 0 || bohater.martwy) return;
  const k = miejsce.kraina, o = OPOWIESCI[k], n = ileCzesciOpowiesci(k), bylo = Number(postac.odkrycia[k + "/opowiesc"] || 0);
  if (n > bylo) { odkryj("opowiesc", n); dziennik(`📖 „${o.tytul}”: część ${n} z 6 czeka w oknie Cele`, "#ffe0a8"); }
  if (ileZnajdziek(k) >= ODKRYWANIE.znajdzki && !znalezione("final")) { odkryj("final"); zapiszGre(); pokazScene(o.final); }
}
function panelOpowiesci() {
  const mam = Object.keys(OPOWIESCI).filter((k) => ileCzesciOpowiesci(k));
  if (!mam.length) return [el("h3", "📖 Opowieści krain"), el("p", `Co ${OPOWIESC_CO} znajdziek z jednej krainy odsłania się kawałek jej opowieści.`, "ciche")];
  return [el("h3", "📖 Opowieści krain"), ...mam.map((k) => { const n = ileCzesciOpowiesci(k), o = OPOWIESCI[k]; return el("details", "", "kafel", [el("summary", `${ZNAJDZKI[k].ikona} ${o.tytul} (${n} z 6)`), ...o.czesci.slice(0, n).map((t) => el("p", t)), n < 6 ? el("p", `Następna część po ${(n + 1) * OPOWIESC_CO} znajdźkach.`, "ciche") : guzik("Zobacz zakończenie", () => { zamknijOkno(); pokazScene(o.final); })]); })];
}

// ---------- Szlak dnia ----------

const SZLAKI = {
  szkic: { ikona: "🖼️", nazwa: "Miejsce ze szkicu", mowi: "„Znalazłam ten szkic w kapeluszu. Kapelusz nie był mój. Sprawdź, co to za miejsce.”", robi: () => "Znajdź miejsce ze środka szkicu" },
  stado: { ikona: "🐺", nazwa: "Stada na Rubieżach", mowi: "„Podchodzą coraz bliżej. Dwa stada, dwa miejsca. Pokaż im, że tu ktoś mieszka.”", robi: () => "Rozgrom oba stada" },
  zwiad: { ikona: "🔭", nazwa: "Obchód", mowi: "„Trzy miejsca, jeden dzień. Wystarczy, że tam staniesz i popatrzysz. Ziemia lubi, gdy się na nią patrzy.”", robi: () => "Odwiedź trzy miejsca" },
};
const SZLAKOW_DO_LEGENDY = 20, SZLAKOW_DO_EPICKIEGO = 5;
const szlakDzis = () => (postac.szlak?.dzien === dzisiaj() ? postac.szlak : null);
const szlakTu = () => { const s = szlakDzis(); return s && !s.gotowy && miejsce?.rodzaj === "kraina" && miejsce.odkrycia && s.kraina === miejsce.kraina && !odlozonaPostac ? s : null; };
// Ten sam dzień i ta sama kraina dają ten sam szlak.
function ulozSzlak(dzien = dzisiaj()) {
  const los = losowanie([...`${dzien}${miejsce.kraina}`].reduce((s, z) => (s * 31 + z.charCodeAt(0)) % 99991, 7)); for (let i = 0; i < 5; i++) los();
  const rodzaj = Object.keys(SZLAKI)[Math.floor(los() * 3)], bierz = (lista, ile) => { const l = [...lista], w = []; while (l.length && w.length < ile) w.push(l.splice(Math.floor(los() * l.length), 1)[0]); return w; };
  const budowle = miejsce.osady.filter((o) => o.co !== "dom" && o.co !== "wioska" && !(o.co === "obozWroga" || o.co === "legowisko") && Math.hypot(o.x, o.z) > 60);
  const z = rodzaj === "stado" ? bierz(gniazda.filter((g) => g.stado !== undefined), 2).map((g) => ({ x: g.x, z: g.z, stado: g.stado })) : bierz(budowle, rodzaj === "szkic" ? 1 : 3).map((o) => ({ x: o.x, z: o.z, r: o.r }));
  return { dzien, kraina: miejsce.kraina, rodzaj, punkty: z, ile: 0, gotowy: false };
}
function zaliczPunktSzlaku(q) {
  const s = postac.szlak; q.byl = true; s.ile++;
  rozprysnij(bohater.x, bohater.y + 1, bohater.z, "swiatlo", 20); zagrajDzwiek("wspomnienie");
  if (s.ile < s.punkty.length) { dziennik(`${SZLAKI[s.rodzaj].ikona} ${SZLAKI[s.rodzaj].nazwa}: ${s.ile} z ${s.punkty.length}`, "#a8ffd8"); odswiezZadania(); return zapiszGre(); }
  s.gotowy = true; const n = postac.szlaki = (postac.szlaki || 0) + 1, legenda = n % SZLAKOW_DO_LEGENDY === 0, poziom = Math.max(strefaNajblizsza(bohater).poziom, postac.poziom);
  polozLup(bohater, { zloto: zlotoOdkrycia(60) }); polozLup(bohater, { material: "esencja", ile: 2 }); polozLup(bohater, { sprzet: losowyLup(poziom, null, legenda ? "legendarny" : n % SZLAKOW_DO_EPICKIEGO ? "rzadki" : "epicki") }); dajDoswiadczenie(progPoziomu() * 0.12); sezonowo("zlecenie");
  oglos(`🧭 Szlak ukończony: ${SZLAKI[s.rodzaj].nazwa}`, legenda ? "Dwudziesty szlak: legendarny przedmiot! Sawa gwiżdże z uznaniem." : `Do legendarnego przedmiotu jeszcze szlaków: ${SZLAKOW_DO_LEGENDY - n % SZLAKOW_DO_LEGENDY}.`); zagrajDzwiek("zwyciestwo"); odswiezZadania(); zapiszGre();
}
function wybiteStado(nr) { const s = szlakTu(), q = s?.rodzaj === "stado" && s.punkty.find((x) => x.stado === nr && !x.byl); if (q) zaliczPunktSzlaku(q); }
function pilnujSzlaku1() { const s = szlakTu(); if (!s || s.rodzaj === "stado") return; const q = s.punkty.find((x) => !x.byl && odleglosc(x, bohater) < x.r + 3); if (q) zaliczPunktSzlaku(q); }
// Szkic: okolica bez nazw, narysowana węglem na starym papierze.
function rysujSzkic(q) {
  const m = el("canvas", "", "szkic"), b = 240, p = m.getContext("2d"), skala = b / 150, X = (x) => b / 2 + (x - q.x) * skala, Z = (z) => b / 2 + (z - q.z) * skala, kolo = (x, z, r, wypelnij) => { p.beginPath(); p.arc(X(x), Z(z), r * skala, 0, 7); if (wypelnij) { p.fillStyle = wypelnij; p.fill(); } p.stroke(); };
  m.width = m.height = b; p.fillStyle = "#e4d3aa"; p.fillRect(0, 0, b, b); p.strokeStyle = "#5a4630"; p.lineWidth = 2; p.lineCap = "round";
  if (miejsce.wyspy) { for (const k of miejsce.wyspy.kola) kolo(k.x, k.z, k.r, "#d6c294"); for (const [x1, z1, x2, z2] of miejsce.wyspy.mosty) { p.beginPath(); p.moveTo(X(x1), Z(z1)); p.lineTo(X(x2), Z(z2)); p.stroke(); } } else kolo(0, 0, miejsce.granica);
  p.setLineDash([7, 5]); for (const s of miejsce.strefy) { kolo(s.x, s.z, SWIAT.strefa); p.beginPath(); p.moveTo(X(0), Z(0)); p.lineTo(X(s.x), Z(s.z)); p.stroke(); } p.setLineDash([]);
  kolo(0, 0, SWIAT.miasto * 0.75, "#cbb588"); for (const w of miejsce.stawy) { kolo(w.x, w.z, w.r + 2, "#b9b48e"); kolo(w.x, w.z, w.r * 0.5); }
  for (const o of miejsce.osady) if (o.x !== q.x || o.z !== q.z) { p.beginPath(); p.moveTo(X(o.x) - 6, Z(o.z) + 5); p.lineTo(X(o.x), Z(o.z) - 6); p.lineTo(X(o.x) + 6, Z(o.z) + 5); p.closePath(); p.stroke(); }
  p.strokeStyle = "#a83228"; p.lineWidth = 4; p.beginPath(); for (const k of [-1, 1]) { p.moveTo(b / 2 - 8, b / 2 - 8 * k); p.lineTo(b / 2 + 8, b / 2 + 8 * k); } p.stroke();
  m.setAttribute("role", "img"); m.setAttribute("aria-label", "Szkic okolicy z czerwonym krzyżykiem pośrodku"); return m;
}
const stronaSwiata = (q) => ["północ", "północny zachód", "zachód", "południowy zachód", "południe", "południowy wschód", "wschód", "północny wschód"][Math.round(((Math.atan2(-q.x, -q.z) + 6.2832) % 6.2832) / 0.7854) % 8];
function rozmowaSzlaku() {
  if (!miejsce.odkrycia) return;
  const s = szlakDzis() || ulozSzlak(), wziety = Boolean(szlakDzis()), r = SZLAKI[s.rodzaj], inna = s.kraina !== miejsce.kraina;
  if (s.gotowy) return pokazRozmowe("🧭 Szlak dnia", ["„Na dziś wystarczy. Nogi też muszą mieć o czym opowiadać.”", el("p", `Ukończone szlaki: ${postac.szlaki || 0}. Nowy będzie jutro.`)], [["Wróć", rozmowaTropicielka]]);
  if (inna) return pokazRozmowe("🧭 Szlak dnia", [`„Twój dzisiejszy szlak jest gdzie indziej: ${KRAINY[s.kraina]}.”`, el("p", `${r.ikona} ${r.nazwa}: ${s.ile} z ${s.punkty.length}`)], [["Wolę szlak stąd", () => { postac.szlak = ulozSzlak(); zapiszGre(); odswiezZadania(); rozmowaSzlaku(); }], ["Wróć", rozmowaTropicielka]]);
  pokazRozmowe("🧭 Szlak dnia", [el("h3", `${r.ikona} ${r.nazwa}`), r.mowi, s.rodzaj === "szkic" ? rysujSzkic(s.punkty[0]) : null, el("p", s.rodzaj === "szkic" ? `To gdzieś na ${stronaSwiata(s.punkty[0])} od miasta. Przerywane koła to strefy lochów, a trójkąty to budowle.` : `${r.robi()}: ${s.ile} z ${s.punkty.length}. Miejsca są na mapie.`), el("p", `Nagroda: złoto, doświadczenie, 2 esencje i rzadki przedmiot. Co piąty szlak: epicki, co dwudziesty: legendarny (masz ${postac.szlaki || 0}).`, "nagroda")],
    wziety ? [["Wróć", rozmowaTropicielka]] : [["Ruszam na szlak", () => { postac.szlak = s; zapiszGre(); odswiezZadania(); zamknijOkno(); oglos("🧭 Szlak dnia", r.robi() + "."); }], ["Wróć", rozmowaTropicielka]]);
}

// ---------- Mapa, zadania i pętla ----------

function drogowskazyRubiezy() { const s = szlakTu(), n = napadTu(); return [...(n ? [n] : []), ...(s && s.rodzaj !== "szkic" ? s.punkty.filter((q) => !q.byl) : [])]; }
function rysujRubiezeNaMapie(p, X, Z, opisy) {
  const s = szlakTu(), n = napadTu(), k = kolosTu();
  if (k && k.stan !== "spi") podpis(p, "🗿", X(k.x), Z(k.z), "#ffffff", opisy ? 26 : 19);
  if (n) podpis(p, "🔥", X(n.x), Z(n.z) - 7, "#ffffff", opisy ? 20 : 15);
  if (s && s.rodzaj !== "szkic") for (const q of s.punkty) if (!q.byl) podpis(p, SZLAKI[s.rodzaj].ikona, X(q.x), Z(q.z) - (opisy ? 9 : 6), "#ffffff", opisy ? 17 : 13);
}
function wierszeRubiezy() {
  const s = szlakTu(), n = napadTu(), x = miejsce?.napad;
  const k = kolosTu();
  return [...(k && k.stan !== "idzie" && k.stan !== "spi" ? [el("strong", `🗿 ${k.o.nazwa}`), el("span", { walka: "Rozbij kryształy przy stopach", lezy: "Wbiegnij na plecy i zniszcz serce" }[k.stan] || "")] : []), ...(n ? [el("strong", `🔥 Napad: ${NAZWY_OBOZOW[miejsce.kraina][n.nr]}`), el("span", x ? `Fala ${x.fala} z ${NAPAD.fale}` : "Obroń obóz")] : []), ...(s ? [el("strong", `${SZLAKI[s.rodzaj].ikona} ${SZLAKI[s.rodzaj].nazwa}`), el("span", s.rodzaj === "szkic" ? "Szkic pokaże ci Sawa albo okno Cele" : `${s.ile} z ${s.punkty.length}`)] : [])];
}
function pilnujRubiezy() { pilnujNapadow(); pilnujOpowiesci(); pilnujSzlaku1(); pilnujKolekcji(); }

// ---------- Gabloty w domu ----------

const KRAINY_KOLEKCJI = Object.keys(ZNAJDZKI);
const maska = (czy) => KRAINY_KOLEKCJI.reduce((s, k, i) => s | (czy(k) ? 1 << i : 0), 0);
// [bestie, posągi, komplety znajdziek]: po jednym bicie na krainę. Tak samo idzie do gości (wspolna-kraina.js).
const mojaKolekcja = (p = odlozonaPostac || postac) => [maska((k) => p.odkrycia?.[k + "/bestia"]), maska((k) => konto.posagi?.[k]), maska((k) => ileZnajdziek(k, p) >= ODKRYWANIE.znajdzki)];
const kolekcjaDomu = () => (miejsce?.cudzy ? miejsce.cudzy.dom.kolekcja || [0, 0, 0] : mojaKolekcja());
const sprawdzKolekcje = (o) => [0, 1, 2].map((i) => (Array.isArray(o) && Number.isInteger(o[i]) ? o[i] & 63 : 0));
const nazwyKolekcji = (nr, m) => KRAINY_KOLEKCJI.filter((_, i) => m >> i & 1).map((k) => [BESTIE[k].trofeum, POSAGI[k].nazwa, ZNAJDZKI[k].wiele][nr]);
function buduj1Gablote(b2, s, nr, ustaw) {
  b2.dodaj(kostka(1.9, 0.5, 0.56), DREWNO_CIEMNE, [0, 0.25, 0]).dodaj(kostka(1.9, 1.5, 0.06), DREWNO_MEBLI, [0, 1.22, -0.25]).dodaj(kostka(2, 0.1, 0.62), ZLOTO, [0, 2, 0]).dodaj(kostka(1.86, 0.05, 0.5), DREWNO_CIEMNE, [0, 1.22, 0]);
  for (const x of [-0.94, 0.94]) b2.dodaj(kostka(0.07, 1.5, 0.52), DREWNO_CIEMNE, [x, 1.22, 0]);
  const m = kolekcjaDomu()[nr];
  KRAINY_KOLEKCJI.forEach((k, i) => { const x = (i % 3 - 1) * 0.58, y = i < 3 ? 1.25 : 0.5; b2.dodaj(walec(0.17, 0.2, 0.06, 12), m >> i & 1 ? ZLOTO : "#3a3440", [x, y + 0.03, 0.02]); if (m >> i & 1) ustaw(b2, s, k, x, y + 0.06); });
}
const GABLOTY = ["gablotaBestii", "gablotaPosagow", "gablotaZnajdziek"];
{
  const gablota = (ikona, nazwa, urok, nr, ustaw) => ({ ikona, nazwa, urok, r: 0.95, cena: Infinity, od: 1, zKolekcji: true, nr, buduj: (b2, s) => buduj1Gablote(b2, s, nr, ustaw) });
  Object.assign(MEBLE, {
    gablotaBestii: gablota("🐾", "Gablota z trofeami bestii", 12, 0, (b2, s, k, x, y) => { const w = WYGLADY[BESTIE[k].id][1]; b2.dodaj(kula(0.17, 2), w.kolor, [x, y + 0.2, 0.02], [], [1, 0.95, 1]).dodaj(kula(0.1, 1), w.brzuch || w.kolor2, [x, y + 0.14, 0.16], [], [1, 0.8, 1]); for (const q of [-1, 1]) { b2.dodaj(stozek(0.05, 0.17, 7), w.kolor2 || w.ogon || w.kolor, [x + q * 0.1, y + 0.39, 0], [0, 0, -q * 0.3]); s.dodaj(kula(0.028, 1), w.oczy, [x + q * 0.065, y + 0.24, 0.17]); } }),
    gablotaPosagow: gablota("🗿", "Gablota z posążkami", 12, 1, (b2, s, k, x, y) => { b2.dodaj(kostka(0.22, 0.1, 0.22), "#8c8690", [x, y + 0.05, 0.02]).dodaj(walec(0.07, 0.11, 0.26, 10), "#b8b0b8", [x, y + 0.23, 0.02]).dodaj(walec(0.02, 0.025, 0.2, 6), "#b8b0b8", [x + 0.1, y + 0.36, 0.02], [0, 0, -0.5]).dodaj(kula(0.07, 1), "#c8c0c8", [x, y + 0.43, 0.02]); s.dodaj(kula(0.04, 1), ZNAJDZKI[k].kolor, [x + 0.16, y + 0.47, 0.02]); }),
    gablotaZnajdziek: gablota("✨", "Gablota ze znajdźkami", 12, 2, (b2, s, k, x, y) => { for (const [a, h, q] of [[-0.09, 0.12, -0.02], [0.09, 0.12, 0.06], [0, 0.32, 0.02]]) s.dodaj(new THREE.OctahedronGeometry(0.075), ZNAJDZKI[k].kolor, [x + a, y + h, q], [], [1, 1.45, 1]); }),
  });
}
function pilnujKolekcji() {
  if (odlozonaPostac || okno) return;
  const m = mojaKolekcja(), nr = GABLOTY.findIndex((co, i) => m[i] && !mamMebel(co));
  if (nr >= 0) { dajMebel(GABLOTY[nr]); zapiszGre(); }
}
const opisKolekcji = (m) => ["Trofea bestii", "Złożone posągi", "Pełne komplety"].map((t, i) => [t, nazwyKolekcji(i, m[i])]).filter(([, l]) => l.length).map(([t, l]) => el("p", `${t}: ${l.join(", ")}.`));
