// Ruiny domostw (OSADY.ruina) można odbudować w trzech krokach. Mieszkańcy płacą za to czynsz raz na dobę, sami, gdziekolwiek jest gracz.
// postac.ruiny: { domy: { "poludnie0": stopień 1-3 }, wyplata: dzień ostatniej wypłaty }. Numer ruiny to jej kolejność w krainie.
// Dom musi zmieścić się w promieniu ruiny, bo położenie drzew i gniazd nie może zależeć od postaci.

const RUINY = { najwyzejDni: 3, splata: 8, stopnie: [ // czynsz: ile razy zwykła stawka, splata: po ilu dniach zwraca się złoto
  { nazwa: "Odbudowana chata", czynsz: 1, koszt: { ruda: 20, skora: 12 }, opis: "dach nad głową i pierwszy mieszkaniec" },
  { nazwa: "Gospodarstwo", czynsz: 2, koszt: { stal: 12, garbowana: 10 }, opis: "większy dom, zagroda i pełna spiżarnia" },
  { nazwa: "Dwór", czynsz: 3.5, koszt: { stal: 30, klejnot: 12, esencja: 15 }, opis: "piętrowy dwór z oficyną, sztandarami i światłami" },
] };
// [imię, kobieta, włosy, tunika, co mówi]
const GOSPODARZE = {
  poludnie: [["Gospodyni Jaśmina", true, "#7a4a2a", "#5f8a4a", "„Dziadek mówił, że ten komin jeszcze zadymi. I dymi!”"]],
  polnoc: [["Gospodarz Mroźko", false, "#c8c4c0", "#3f6a94", "„Na Północy dom to nie ściany, tylko to, że ktoś napalił przed tobą.”"]],
  zaswiaty: [["Gospodyni Mgiełka", true, "#d8d0e8", "#6a4a8a", "„Duchy też tu mieszkają. Czynszu nie płacą, za to pilnują garnków.”"], ["Gospodarz Cichoń", false, "#3a3040", "#7a5a6a", "„Dawno nie słyszałem, jak skrzypią własne schody. Piękny dźwięk.”"]],
  gwiazdy: [["Gospodyni Iskierka", true, "#f0d890", "#4a5aa0", "„Przez dziurę w dachu było widać gwiazdy. Teraz mam okno, i też widać.”"], ["Gospodarz Kometnik", false, "#5a4a70", "#c08a3a", "„Coś tu kiedyś spadło na dom. Zbieramy kawałki i stawiamy na półce.”"]],
  glebia: [["Gospodyni Fala", true, "#2f6a70", "#3a9a8a", "„Suszenie prania trwa tu wieki, ale widok z okna jest wart każdej koszuli.”"], ["Gospodarz Małżan", false, "#a86a4a", "#4a7a9a", "„Ryby pukają w okiennice. Mówię im, że tu się teraz płaci czynsz.”"]],
  wyspy: [["Gospodarz Obłoczek", false, "#e8e0d0", "#5a90b8", "„Najpierw sprawdź, gdzie jest próg, a gdzie krawędź wyspy. Reszta przyjdzie sama.”"]],
};
const spisRuin = () => zDodatkiem(GOSPODARZE).flatMap((kraina) => GOSPODARZE[kraina].map((g, nr) => ({ kraina, nr, klucz: kraina + nr, g })));
const ruinyTu = () => (miejsce?.rodzaj === "kraina" ? (miejsce.osady || []).filter((o) => o.co === "ruina") : []);
const kluczRuiny = (o) => miejsce.kraina + ruinyTu().indexOf(o);
const stopienRuiny = (klucz) => (odlozonaPostac || postac)?.ruiny?.domy?.[klucz] || 0;
const stawkaCzynszu = () => 60 + postac.poziom * 14; // rośnie z poziomem postaci
const czynszZa = (stopien) => (stopien ? Math.round(stawkaCzynszu() * RUINY.stopnie[stopien - 1].czynsz) : 0);
const czynszDzienny = () => spisRuin().reduce((s, r) => s + czynszZa(stopienRuiny(r.klucz)), 0);
function kosztRuiny(stopien) { // stopien: ile kroków jest już za nami
  const s = RUINY.stopnie[stopien], ile = 1 + Math.min(postac.poziom, 150) / 60;
  return { zloto: Math.round((czynszZa(stopien + 1) - czynszZa(stopien)) * RUINY.splata / 10) * 10, ...Object.fromEntries(Object.entries(s.koszt).map(([id, n]) => [id, Math.round(n * ile)])) };
}

// ---------- Czynsz ----------

// Za ile dni mieszkańcy są winni czynsz. Po dłuższej nieobecności najwyżej za trzy.
function dniCzynszu() {
  const od = postac.ruiny?.wyplata, dzis = dzisiaj();
  if (!od || od >= dzis) return 0;
  for (let i = 1; i < RUINY.najwyzejDni; i++) if (dzienWczesniej(dzis, i) <= od) return i;
  return RUINY.najwyzejDni;
}
// Raz na sekundę.
function pilnujCzynszu() {
  if (odlozonaPostac || !postac.ruiny || trwaScena || bohater.martwy) return;
  const dni = dniCzynszu();
  if (!dni) return;
  const ile = czynszDzienny() * dni, domy = Object.keys(postac.ruiny.domy).length;
  postac.zloto += ile; postac.ruiny.wyplata = dzisiaj();
  zagrajDzwiek("moneta"); oglos(`🏠 Czynsz: +${liczba(ile)} zł`, `Domy, które płacą: ${domy}. Dni: ${dni}.`); zapiszGre();
}

// ---------- W świecie ----------

const zwyklaRuina = OSADY.ruina.postaw;
OSADY.ruina.postaw = (o) => {
  const stopien = stopienRuiny(kluczRuiny(o));
  if (!stopien) return zwyklaRuina(o);
  const los = losowanie(miejsce.kraina.length * 71 + ruinyTu().indexOf(o)), [sciany, dach] = KLIMATY[miejsce.kraina].dom, b2 = new Bryla(), s = new Bryla();
  const dom1 = (x, z, obrot, skala) => { const [a, c1] = wOsadzie(o, x, z), kat = o.kat + obrot; zbudujDom(a, c1, kat, sciany, dach, los, skala); for (const k of [-1, 1]) dodajPrzeszkode(a + Math.cos(kat) * 1.1 * skala * k, c1 - Math.sin(kat) * 1.1 * skala * k, 2.2 * skala); };
  const plotek = (x, z, dl, obrot) => { for (let i = 0; i <= Math.round(dl); i++) { const d = i - dl / 2; b2.dodaj(kostka(0.1, 0.8, 0.1), "#7a5a3c", [x + Math.cos(obrot) * d, 0.4, z - Math.sin(obrot) * d]); } for (const y of [0.35, 0.65]) b2.dodaj(kostka(dl, 0.09, 0.06), "#9a7650", [x, y, z], [0, obrot, 0]); };
  if (stopien === 1) { dom1(0, -1.2, 0, 1); drobiazg(o, "klody", 4.6, -1.5, 1); drobiazg(o, "gruz", -5, -2.4); drobiazg(o, "taczka", -4.4, 1.6); }
  if (stopien === 2) { dom1(-0.8, -1.8, 0, 1.25); plotek(4.6, 0.2, 3, 0); plotek(4.6, 3.2, 3, 0); plotek(6.1, 1.7, 3, Math.PI / 2); drobiazg(o, "worek", 4.4, 1.4); drobiazg(o, "worek", 5.1, 2.1); drobiazg(o, "beczka", -4.9, 1.4); drobiazg(o, "klody", -5.2, -1.8, 1.5); }
  if (stopien === 3) {
    dom1(-1.1, -2, 0, 1.45); dom1(4.6, -0.6, -Math.PI / 2, 0.8);
    for (const k of [-1, 1]) {
      b2.dodaj(walec(0.08, 0.1, 4.4, 8), "#5c4230", [k * 1.9 - 0.6, 2.2, 5.2]).dodaj(kostka(0.9, 1.8, 0.06), dach, [k * 1.9 - 0.6, 3.2, 5.3]).dodaj(kostka(0.9, 0.12, 0.1), ZLOTO, [k * 1.9 - 0.6, 4.14, 5.3]).dodaj(kula(0.14), ZLOTO, [k * 1.9 - 0.6, 4.5, 5.2]);
      const [px, pz] = wOsadzie(o, k * 1.9 - 0.6, 5.2); dodajPrzeszkode(px, pz, 0.25);
      const [lx, lz] = wOsadzie(o, k * 3 - 0.6, 4.4); pochodnia(o.ozdoby, "osada", lx, lz, "#ffcf7a");
    }
    drobiazg(o, "beczka", -5.4, 1.6); drobiazg(o, "skrzynki", -5.6, -0.2);
  }
  for (let i = 0; i < 5; i++) b2.dodaj(glaz(0.5, i, 2), "#a89e90", [-0.95 + Math.sin(i * 2) * 0.2, 0.02, 2.1 + i * 0.95], [0, i, 0], [1, 0.16, 0.85]);
  dodajBryle(b2, s, o.x, o.z, o.kat);
};
function postawGospodarzy() {
  ruinyTu().forEach((o, nr) => {
    const g = GOSPODARZE[miejsce.kraina]?.[nr];
    if (!g || !stopienRuiny(kluczRuiny(o))) return;
    const [imie, kobieta, wlosy, tunika] = g, [x, z] = wOsadzie(o, 1.6, 4), y = miejsce.wysokosc(x, z), id = "gospodarz-" + miejsce.kraina + nr, model = sklejModel(zbudujModel("npc-" + id, ["czlowiek", { kobieta, szer: 5.2, wlosy, tunika, obszycie: "#e8d8b0", brzuch: "#5a4030" }], 1.1), true);
    model.grupa.position.set(x, y, z); model.grupa.rotation.y = o.kat; miejsce.grupa.add(model.grupa); dodajPrzeszkode(x, z, 0.5);
    miejsce.npc.push({ id, nazwa: imie, rola: kobieta ? "Mieszkanka" : "Mieszkaniec", x, z, y, model, obrot: o.kat, otworz: () => rozmowaRuiny(o) });
  });
}
function ruinaObok() {
  if (odlozonaPostac || wyprawa) return null;
  const o = ruinyTu().find((q) => GOSPODARZE[miejsce.kraina]?.[ruinyTu().indexOf(q)] && !stopienRuiny(kluczRuiny(q)) && Math.hypot(q.x - bohater.x, q.z - bohater.z) < q.r + 0.5);
  return o ? { opis: "Odbuduj ruiny", zrob: () => rozmowaRuiny(o) } : null;
}
function rozmowaRuiny(o) {
  if (odlozonaPostac) return;
  const klucz = kluczRuiny(o), n = stopienRuiny(klucz), [imie, , , , slowa] = GOSPODARZE[miejsce.kraina][ruinyTu().indexOf(o)];
  pokazRozmowe(n ? imie : "Ruiny domostwa", [n ? slowa : "Zostały ściany i pusty komin. Odbuduj dom, a wprowadzi się ktoś, kto raz dziennie zapłaci ci czynsz.",
    n ? el("p", `Ten dom płaci ${liczba(czynszZa(n))} zł dziennie. Wszystkie twoje domy: ${liczba(czynszDzienny())} zł dziennie.`, "nagroda") : null,
    el("p", "Czynsz przychodzi sam, raz dziennie, i rośnie z twoim poziomem. Gdy długo nie grasz, czeka najwyżej za trzy dni.", "ciche"),
    el("div", "", "kafle", RUINY.stopnie.map((s, i) => kafelPrzepisu(`${i < n ? "✔ " : ""}🏠 ${s.nazwa}`, [s.opis, `Czynsz: ${liczba(czynszZa(i + 1))} zł dziennie`], i < n ? null : kosztRuiny(i), 0, i === n ? [guzik(n ? "Rozbuduj" : "Odbuduj", () => odbudujRuine(o), !maMaterialy(kosztRuiny(i)), "glowny")] : [], i < n)))].filter(Boolean), []);
}
function odbudujRuine(o) {
  const klucz = kluczRuiny(o), n = stopienRuiny(klucz), s = RUINY.stopnie[n];
  if (!s || odlozonaPostac || wyprawa || bohater.wWalce > 0 || !maMaterialy(kosztRuiny(n))) return false;
  zaplac(kosztRuiny(n));
  const r = (postac.ruiny ||= { domy: {}, wyplata: dzisiaj() }), [x, z] = wOsadzie(o, 0.2, o.r + 1.4), kat = o.kat + Math.PI;
  r.domy[klucz] = n + 1;
  zamknijOkno(); zsiadz(); koniecLowienia();
  wejdzDoKrainy(miejsce.kraina); // kraina buduje się od nowa, już z domem
  postawBohatera(x, z, kat); Object.assign(widok, { x, z, y: bohater.y });
  rozprysnij(o.x, o.poziom + 1.5, o.z, "swiatlo", 40); zagrajDzwiek("zwyciestwo"); zapiszGre();
  oglos(`🏠 ${s.nazwa}`, `Czynsz: ${liczba(czynszZa(n + 1))} zł dziennie. Pierwszy przyjdzie jutro.`);
  return true;
}

// ---------- Mapa ----------

function rysujRuinyNaMapie(p, X, Z, opisy) {
  if (!naMapie("miejsca") || odlozonaPostac) return;
  for (const o of ruinyTu()) {
    const n = stopienRuiny(kluczRuiny(o));
    podpis(p, n ? "🏠" : "🏚️", X(o.x), Z(o.z) + 6, "#ffffff", opisy ? 18 : 13);
    if (opisy) etykieta(X(o.x), Z(o.z) + 20, [[n ? RUINY.stopnie[n - 1].nazwa : "Ruiny do odbudowy", n ? "#ffe0a0" : "#d8d0c8", 12]], 3);
  }
}
function rysujSpisRuin() {
  if (odlozonaPostac || miejsce.rodzaj !== "kraina") return [];
  const l = spisRuin(), domy = l.filter((r) => stopienRuiny(r.klucz)).length;
  return [el("h3", `🏠 Odbudowane domy: ${domy} z ${l.length}`), el("p", domy ? `Czynsz: ${liczba(czynszDzienny())} zł dziennie.` : "Podejdź do ruin domostwa 🏚️ i odbuduj je. Mieszkańcy będą płacić czynsz raz dziennie.", domy ? "nagroda" : "ciche"),
    el("ul", "", "cele", zDodatkiem(GOSPODARZE).map((k) => { const tu = l.filter((r) => r.kraina === k), n = tu.filter((r) => stopienRuiny(r.klucz)).length; return n || k === miejsce.kraina ? el("li", `${n === tu.length ? "✔ " : ""}${KRAINY[k]}: ${n} z ${tu.length}`) : null; }))];
}
