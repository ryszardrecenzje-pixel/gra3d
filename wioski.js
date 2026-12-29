// Druga osada w każdej krainie (OSADY.wioska) i życie na szlaku: karawany do poprowadzenia oraz podróżni w opałach.
// postac.wioski: { dzien, kupione: [numery towarów], karawana: kiedy skończyła się ostatnia }.

const WIOSKI = { poludnie: "Brzezina", polnoc: "Szronowo", zaswiaty: "Cichy Bród", gwiazdy: "Przystań Komet", glebia: "Perłowa Zatoka" };
const SZLAK = { karawanaCo: 10, odstep: [170, 280], czeka: 150 }; // minuty między karawanami, co ile sekund ktoś woła o pomoc i jak długo czeka
const NPC_WIOSKI = {
  starosta: { nazwa: "Starosta Wiesława", rola: "Karawany", lx: -2.6, lz: 3.4, wyglad: ["czlowiek", { kobieta: true, szer: 5.4, wlosy: "#7a5030", tunika: "#6a4a7a", obszycie: "#f0c04a", brzuch: "#4a3020", bron: "kij" }], otworz: () => rozmowaStarosta() },
  handlarka: { nazwa: "Handlarka Dobrawa", rola: "Towary dnia", lx: 2.6, lz: 3.4, wyglad: ["czlowiek", { kobieta: true, szer: 5, szata: true, wlosy: "#2a2028", tunika: "#c0703a", obszycie: "#ffe0a0", glowa: "turban", czapka: "#3a8a7a" }], otworz: () => rozmowaHandlarka() },
};
const wioska = () => (miejsce?.rodzaj === "kraina" ? miejsce.osady?.find((o) => o.co === "wioska") : null);
const wWiosce = (x, z, zapas = 0) => { const o = wioska(); return Boolean(o) && Math.hypot(x - o.x, z - o.z) < o.r + zapas; };

OSADY.wioska = { nazwa: "Osada", r: 16, postaw: (o) => {
  const los = losowanie(miejsce.kraina.length * 53 + 9), [sciany, dach] = KLIMATY[miejsce.kraina].dom;
  const dom1 = (a, d, skala) => {
    const [x, z] = wOsadzie(o, Math.sin(a) * d, Math.cos(a) * d), kat = o.kat + a + Math.PI;
    zbudujDom(x, z, kat, sciany, dach, los, skala);
    for (const k of [-1, 1]) dodajPrzeszkode(x + Math.cos(kat) * 1.1 * skala * k, z - Math.sin(kat) * 1.1 * skala * k, 2.2 * skala);
  };
  for (const [a, skala] of [[0.95, 1.05], [-0.95, 1.15], [1.85, 1.2], [-1.85, 1], [Math.PI, 1.3]]) dom1(a, 11, skala);
  rozbudujOsade(o, dom1);
  ognisko(o);
  drobiazg(o, "beczka", -5.6, 1.6); drobiazg(o, "skrzynki", 5.4, 0.6); drobiazg(o, "taczka", 5.8, 5); drobiazg(o, "klody", -6, 5.6); drobiazg(o, "stolek", 1.5, -1.5); drobiazg(o, "stolek", -1.6, -1.2); drobiazg(o, "worek", 4.4, 2);
  for (const k of [-1, 1]) { const [x, z] = wOsadzie(o, 3.4 * k, 14.5); pochodnia(o.ozdoby, "osada", x, z, "#ffcf7a"); }
} };
// Osada ma stałe miejsce, więc wybiera je jako pierwsza, a pozostałe budowle ją omijają.
function miejsceWioski(kraina, strefy, stawy, wysokosc) {
  const los = losowanie(kraina.length * 419 + 23), { r } = OSADY.wioska;
  for (let i = 0; i < 6000; i++) {
    const a = los() * 6.3, d = 122 + los() * (SWIAT.srodek - 154), x = Math.sin(a) * d, z = Math.cos(a) * d, droga = Math.min(...strefy.map((s) => odlegloscOdDrogi(x, z, s)));
    if (droga < r + 4 || droga > r + 40 + i / 100 || strefy.some((s) => Math.hypot(x - s.x, z - s.z) < SWIAT.strefa + r + 4) || stawy.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + r + 10)) continue;
    const s = najblizszaDroga(x, z, strefy), [px, pz] = punktDrogi(x, z, s);
    return { co: "wioska", x, z, r, poziom: wysokosc(x, z), kat: Math.atan2(px - x, pz - z), droga: [px, pz] };
  }
  return null;
}
const najblizszaDroga = (x, z, strefy) => strefy.reduce((n, q) => (odlegloscOdDrogi(x, z, q) < odlegloscOdDrogi(x, z, n) ? q : n));
const punktDrogi = (x, z, s) => { const t = ogranicz((x * s.x + z * s.z) / (s.x ** 2 + s.z ** 2), 0, 1); return [s.x * t, s.z * t]; };
// Ścieżka od bramy osady do drogi.
function naSciezce(x, z) {
  const o = wioska();
  if (!o) return Infinity;
  const [ax, az] = o.droga, dx = o.x - ax, dz = o.z - az, t = ogranicz(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
}
function postawWioske() {
  const o = wioska();
  if (!o) return;
  for (const [id, n] of Object.entries(NPC_WIOSKI)) {
    if ((n.od || 0) > stopienOsady()) continue;
    const [x, z] = wOsadzie(o, n.lx, n.lz), y = miejsce.wysokosc(x, z), model = sklejModel(zbudujModel("npc-" + id, n.wyglad, 1.1), true);
    model.grupa.position.set(x, y, z); model.grupa.rotation.y = o.kat; miejsce.grupa.add(model.grupa); dodajPrzeszkode(x, z, 0.5);
    miejsce.npc.push({ id, ...n, x, z, y, model, obrot: o.kat });
  }
}

function podrozujDoWioski() {
  const [x, z] = wOsadzie(wioska(), 0, 11);
  zamknijOkno(); zsiadz(); koniecLowienia();
  postawBohatera(x, z, wioska().kat + Math.PI); Object.assign(widok, { x, z, y: bohater.y });
  rozprysnij(x, bohater.y + 0.8, z, "swiatlo", 26); zagrajDzwiek("unik");
}

// ---------- Handlarka ----------

const daneWiosek = () => { const w = (postac.wioski ||= {}); if (w.dzien !== dzisiaj()) Object.assign(w, { dzien: dzisiaj(), kupione: [], zadania: {} }); return w; };
const TOWARY = [["ziele", 15, 3], ["skora", 15, 4], ["ruda", 15, 4], ["krysztal", 10, 7], ["stal", 5, 16], ["garbowana", 5, 16], ["klejnot", 4, 26], ["esencja", 4, 34], ["kwiatNocy", 3, 30], ["ryba", 2, 30], ["serce", 1, 260]]; // [materiał, ile, cena sztuki na 1. poziomie]
const towaryDnia = () => zZiarnem(`osada ${miejsce.kraina} ${dzisiaj()}`, () => TOWARY.map((t) => [Math.random(), t]).sort((x, y) => x[0] - y[0]).slice(0, stopienOsady() ? 6 : 4).map(([, t]) => t));
function rozmowaHandlarka() {
  const w = daneWiosek();
  pokazRozmowe("Handlarka Dobrawa", ["„Co dzień co innego, zależy, co się nie zepsuło po drodze.”", el("p", `Towary zmieniają się codziennie i w każdej krainie są inne. Masz ${liczba(postac.zloto)} zł.`), el("div", "", "kafle", towaryDnia().map(([id, ile, cena], i) => {
    const nr = `${miejsce.kraina}-${i}`, razem = Math.round(cena * ile * (1 + postac.poziom / 25) * mnoznikCen()), wziete = w.kupione.includes(nr);
    return el("div", "", "kafel", [el("strong", `${MATERIALY[id].ikona} ${MATERIALY[id].nazwa} ×${ile}`), el("small", `Masz: ${postac.materialy[id] || 0}`), guzik(wziete ? "Sprzedane" : `Kup · ${liczba(razem)} zł`, () => { if (postac.zloto < razem || w.kupione.includes(nr)) return; postac.zloto -= razem; dodajMaterial(id, ile); w.kupione.push(nr); zagrajDzwiek("moneta"); zapiszGre(); rozmowaHandlarka(); }, wziete || postac.zloto < razem)]);
  }))], []);
}

// ---------- Karawana ----------

const doKarawany = () => Math.ceil(((postac.wioski?.karawana || 0) + SZLAK.karawanaCo * 60000 - Date.now()) / 60000);
const nagrodaSzlaku = (ile) => ({ zloto: Math.round((140 + postac.poziom * 34) * ile), doswiadczenie: Math.round(progPoziomu(postac.poziom) * 0.3 * ile) });
function rozmowaStarosta() {
  const czeka = doKarawany(), n = nagrodaSzlaku(premiaKarawany());
  pokazRozmowe("Starosta Wiesława", [`„Witaj w osadzie ${WIOSKI[miejsce.kraina]}! Tu jest bezpiecznie, ale droga do miasta to inna sprawa.”`, ...panelOsady(), el("h3", "Karawana do miasta"), el("p", `Poprowadź wóz do miasta ${MIASTA[miejsce.kraina]}. Jedzie tylko wtedy, gdy trzymasz się blisko, a po drodze będą zasadzki. Znajomi ze wspólnej gry mogą pomóc: napastników będzie więcej, ale nagrodę dostanie każdy.`), el("p", `Nagroda: ${opisNagrody(n)}, rzadki przedmiot i esencja`, "nagroda"), czeka > 0 ? el("p", `Następny wóz będzie gotowy za ${czeka} min.`, "ciche") : null],
    [["Ruszajmy", zacznijKarawane, czeka > 0 || Boolean(podopieczny) || Boolean(odlozonaPostac)], ["Odpocznij przy ognisku", () => { ulecz(maksZycie()); bohater.energia = maksEnergia(); zagrajDzwiek("leczenie"); zamknijOkno(); }]]);
}
// Strefa z poziomem dopasowanym do gracza, żeby napady nie były ani śmieszne, ani śmiertelne.
const strefaSzlaku = (x, z) => { const s = najblizszaDroga(x, z, miejsce.strefy); return { ...s, poziom: ogranicz(postac.poziom, Math.min(...miejsce.strefy.map((q) => q.poziom)), s.poziom + 10) }; };
// Cel spoza zadań: nie trafia do miejsce.cele, bo odswiezCele usuwa tam wszystko, czego nie zna.
function celSzlaku(c2, s, x, z) { postawCel({ klucz: "szlak", c2: { ...c2, co: s.id }, strefa: s }, x, z); return miejsce.cele.pop(); }
function zacznijKarawane() {
  const o = wioska();
  if (!o || podopieczny || doKarawany() > 0) return;
  zamknijOkno(); usunWolanie();
  const [x, z] = wOsadzie(o, 0, o.r + 1), s = strefaSzlaku(o.x, o.z), droga = punktDrogi(o.x, o.z, s), brama = naDrodzeDo(s, SWIAT.miasto + 2), c1 = celSzlaku({ typ: "eskorta", wyglad: "woz", kto: "Karawana", nazwa: "Karawana do miasta" }, s, x, z);
  nowyPodopieczny(c1, zycieObiektu(s) * 1.4);
  Object.assign(podopieczny, { typ: "eskorta", zasadzki: [0.22, 0.45, 0.68, 0.88], celX: droga[0], celZ: droga[1], punkty: [brama], poKoncu: (udalo, p) => {
    if (!udalo) return oglos("Karawana rozbita", `Wróć do osady ${WIOSKI[miejsce.kraina]} i spróbuj jeszcze raz.`);
    daneWiosek().karawana = Date.now();
    nagrodzSzlak(p, premiaKarawany(), "🐎 Karawana dotarła!"); rozwinOsade(PUNKTY_OSADY.karawana); polozLup(p, { sprzet: losowyLup(postac.poziom, null, "rzadki") }); polozLup(p, { material: "esencja", ile: 3 });
  } });
  podopieczny.droga = Math.hypot(droga[0] - x, droga[1] - z) + Math.hypot(brama[0] - droga[0], brama[1] - droga[1]);
  oglos("🐎 Karawana rusza", "Trzymaj się blisko wozu i odpieraj napastników.");
}
function nagrodzSzlak(p, ile, tytul) {
  const n = nagrodaSzlaku(ile * (1 + SZLAK_DRUZYNY.premia * (p.pomocnicy || 0)));
  postac.zloto += n.zloto; dajDoswiadczenie(n.doswiadczenie); postac.licznik.szlak = (postac.licznik.szlak || 0) + 1;
  oglos(tytul, `Nagroda: ${opisNagrody(n)}.`); sezonowo("zlecenie"); zapiszGre();
}

// ---------- Podróżni w opałach ----------

let wolanieZa = 90; // sekundy do następnego wołania o pomoc
function usunWolanie() { if (miejsce?.wolanie) { if (podopieczny?.c1 !== miejsce.wolanie.c1) usunCel(miejsce.wolanie.c1); miejsce.wolanie = null; } }
// Raz na sekundę.
function pilnujSzlaku() {
  if (miejsce.rodzaj !== "kraina" || odlozonaPostac) return;
  NA_ZAPAS.shift()?.();
  if (wWiosce(bohater.x, bohater.z) && !postac.wioski?.byl?.[miejsce.kraina]) { const d = daneWiosek(); d.byl = { ...d.byl, [miejsce.kraina]: true }; oglos(`🏘️ ${WIOSKI[miejsce.kraina]}`, "Nowa osada. Od teraz trafisz tu szybką podróżą."); zapiszGre(); }
  const w = miejsce.wolanie;
  if (w) { if ((w.czas -= 1) <= 0 || odleglosc(w, bohater) > 130) usunWolanie(); return; }
  if (podopieczny || lowienie || wBezpiecznym() || bohater.wWalce || bohater.martwy || (wolanieZa -= 1) > 0) return;
  wolanieZa = 12;
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * 6.3, d = 34 + Math.random() * 16, x = bohater.x + Math.sin(a) * d, z = bohater.z + Math.cos(a) * d;
    if (!wDziczy(x, z) || !(i < 32 ? miejsceNaScenke(x, z) : wolneMiejsce(x, z, 3))) continue;
    const c1 = celSzlaku({ typ: "obrona", kto: "Podróżni", nazwa: "Podróżni w opałach" }, strefaSzlaku(x, z), x, z);
    miejsce.wolanie = { x, z, c1, czas: SZLAK.czeka }; wolanieZa = losuj(...SZLAK.odstep);
    oglos("🆘 Ktoś woła o pomoc", "Podróżni zabarykadowali się w dziczy. Miejsce jest na mapie."); zagrajDzwiek("sztuczka");
    return;
  }
}
function szlakObok() {
  const w = miejsce.wolanie;
  if (!w || podopieczny || odleglosc(w, bohater) > 4.5) return null;
  return { opis: "Pomóż podróżnym", zrob: () => {
    if (wrogowie.some((x) => !x.martwy && x.stan === "goni" && odleglosc(x, bohater) < 14)) return napisNad(bohater, "Najpierw rozpraw się z wrogami", "#ffd8a0", 15);
    const { c1 } = w; miejsce.wolanie = null;
    nowyPodopieczny(c1, zycieObiektu(c1.strefa) * 1.5);
    Object.assign(podopieczny, { typ: "obrona", czas: 1.5, r: 1.8, fale: 2, poKoncu: (udalo, p) => (udalo ? (nagrodzSzlak(p, 0.55, "🆘 Podróżni ocaleni!"), rozwinOsade(PUNKTY_OSADY.obrona)) : oglos("Nie udało się", "Podróżni uciekli w las.")) });
    oglos("Podróżni w opałach", "Nadciągają dwie fale.");
  } };
}
