// Mieszkańcy miast i rozmowy z nimi.

const NPC = {
  soltys: { nazwa: "Sołtys Bogna", rola: "Zadania", kat: 0.35, wyglad: ["czlowiek", { kobieta: true, szer: 5, szata: true, wlosy: "#a8a4b0", tunika: "#7a3a4a", obszycie: "#f0c04a", bron: "kij" }], otworz: () => rozmowaSoltys() },
  zielarka: { nazwa: "Zielarka Mira", rola: "Alchemia", kat: 0.92, wyglad: ["czlowiek", { kobieta: true, szer: 4.6, szata: true, wlosy: "#6a4a2a", tunika: "#5a8a4a", obszycie: "#e0b8f0", glowa: "kapelusz", czapka: "#4a6a3a", bron: "rozga", magia: "#a8f05a", druga: "fiolki" }], otworz: () => rozmowaZielarka() },
  kupiec: { nazwa: "Kupiec Jarema", rola: "Handel", kat: 1.5, wyglad: ["czlowiek", { szer: 6, wlosy: "#5a3722", broda: "#5a3722", tunika: "#3f7a5a", brzuch: "#e8d8b8", glowa: "turban", czapka: "#e0b040" }], otworz: () => rozmowaKupiec() },
  kowal: { nazwa: "Kowal Dobromir", rola: "Kuźnia", kat: 2.45, wyglad: ["czlowiek", { szer: 6.8, reka: 2.6, lysy: true, broda: "#8a3f1c", tunika: "#5a4a40", rekaw: "#e0a878", brzuch: "#3a2a20", bron: "mlot" }], otworz: () => rozmowaKowal() },
  karczmarka: { nazwa: "Karczmarka Jagna", rola: "Karczma i towarzysze", kat: 2, wyglad: ["czlowiek", { kobieta: true, szer: 5.4, szata: true, wlosy: "#c05a2a", tunika: "#b0563a", obszycie: "#f4e8d0", brzuch: "#f4ead8" }], otworz: () => rozmowaKarczma() },
  budowniczy: { nazwa: "Budowniczy Gniewko", rola: "Obóz i Nowa gra plus", kat: 2.98, wyglad: ["czlowiek", { szer: 6, wlosy: "#3a2a20", broda: "#3a2a20", tunika: "#c9a040", brzuch: "#6a4a2a", bron: "topor" }], otworz: () => { pewnyObieg = false; rozmowaOboz(); } },
  wrozbita: { nazwa: "Wróżbita Ziemowit", rola: "Otchłań, tytani, wyzwanie dnia", kat: 3.96, wyglad: ["czlowiek", { szer: 4.8, szata: true, wlosy: "#d8d4e4", broda: "#d8d4e4", tunika: "#3a2a5a", obszycie: "#b070ff", glowa: "kaptur", czapka: "#2a1f44", magia: "#b070ff", bron: "laskaMroku", druga: "orb" }], otworz: () => rozmowaWrozbita() },
  tropicielka: { nazwa: "Tropicielka Sawa", rola: "Zlecenia", kat: 3.5, wyglad: ["czlowiek", { kobieta: true, szer: 4.6, wlosy: "#8d2230", tunika: "#4a6a3a", plaszcz: "#2f4a2a", bron: "luk", druga: "kolczan" }], otworz: () => rozmowaTropicielka() },
  mistrz: { nazwa: "Mistrz Ciszko", rola: "Zmiana rozwoju i Wieża", kat: 4.45, wyglad: ["czlowiek", { szer: 4.8, szata: true, wlosy: "#e8e2f0", broda: "#f4f0ff", dlugaBroda: true, tunika: "#4a4fa0", obszycie: "#f0c04a", glowa: "kapelusz", czapka: "#3d3a8a", bron: "kostur" }], otworz: () => rozmowaMistrz() },
  przewoznik: { nazwa: "Przewoźnik Milan", rola: "Podróże", kat: 5.4, wyglad: ["czlowiek", { szer: 5.2, tunika: "#33465a", plaszcz: "#26314d", glowa: "kaptur", czapka: "#26314d", bron: "kij", druga: "lampion", magia: "#8fdcff" }], otworz: () => rozmowaPrzewoznik() },
};

function postawNpc() {
  const zajete = [];
  miejsce.npc = Object.entries(NPC).map(([id, n]) => {
    // Nie stoją na drodze: przesuwają się obok niej.
    let kat = n.kat;
    for (let i = 0; i < 60 && (miejsce.strefy.some((s) => Math.abs(roznicaKatow(kat, katStrefy(s))) < 0.22) || zajete.some((k) => Math.abs(roznicaKatow(kat, k)) < 0.3)); i++) kat += 0.06;
    zajete.push(kat);
    const x = Math.sin(kat) * 11, z = Math.cos(kat) * 11, model = sklejModel(zbudujModel(n.klucz || "npc-" + id, n.wyglad, 1.1), true);
    model.grupa.position.set(x, miejsce.wysokosc(x, z), z);
    model.grupa.rotation.y = kat + Math.PI;
    miejsce.grupa.add(model.grupa);
    dodajPrzeszkode(x, z, 0.5);
    return { id, ...n, x, z, y: miejsce.wysokosc(x, z), model, obrot: kat + Math.PI };
  });
  postawWioske();
  postawMieszkancow();
}
function ruszNpc(dt) {
  if (miejsce.rodzaj !== "kraina" || Math.hypot(bohater.x, bohater.z) > 60 && !wWiosce(bohater.x, bohater.z, 45)) return;
  for (const n of miejsce.npc) {
    const blisko = odleglosc(n, bohater) < 7, g = n.model.grupa;
    g.rotation.y += roznicaKatow(blisko ? katDo(n, bohater) : n.obrot, g.rotation.y) * Math.min(1, dt * 5);
    g.visible = odleglosc(n, bohater) < 50 && wKadrze(n);
    if (g.visible) ruszModel(n.model, { t: czasGry, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
  }
  ruszMieszkancow(dt); ruszRywala();
}

// To, z czym można teraz wejść w interakcję klawiszem E.
function rzeczObok() {
  if (bohater.martwy) return null;
  const swieta1 = swietoObok();
  if (swieta1 && miejsce.npc.every((n) => odleglosc(n, bohater) > odleglosc(miejsce.ozdobaSwieta, bohater))) return swieta1;
  for (const n of miejsce.npc) if (n.id && !wWnetrzu() && odleglosc(n, bohater) < 3.2) return { opis: `Porozmawiaj: ${n.nazwa}`, zrob: () => { zagrajDzwiek("moneta"); if (!rozmowaWatku(n)) n.otworz(); } };
  const wsp = miejsce.wspomnienie, c1 = celObok(), oswajany = oswojObok();
  if (oswajany) return oswajany;
  if (wsp && odleglosc(wsp, bohater) < 2.6) return { opis: "Posłuchaj wspomnienia", zrob: () => zbierzWspomnienie(wsp) };
  if (c1) return c1;
  for (const b2 of miejsce.bramy) if (odleglosc(b2, bohater) < 5.5) return { opis: `Wejdź: ${LOCHY[b2.loch].nazwa}`, zrob: () => rozmowaBrama(b2.loch) };
  for (const w of miejsce.wydarzenia || []) if (odleglosc(w, bohater) < 3.2 && !wrogowie.some((x) => !x.martwy && x.stan === "goni" && odleglosc(x, bohater) < 11)) return { opis: `Podejdź: ${WYDARZENIA[w.id].nazwa}`, zrob: () => rozmowaWydarzenie(w) };
  const q = swieta1 || oblezenieObok() || rywalObok() || szlakObok() || pomnikObok() || pradObok() || zagadkaObok() || zdarzenieObok() || osobliwoscObok() || kartkaObok() || sekretObok() || odkrycieObok() || domObok() || plonObok();
  if (q) return q;
  const s = skrzyniaObok(), { ukryta } = miejsce.mgla?.plan || {};
  if (s) return { opis: "Otwórz skrzynię", zrob: () => otworzSkrzynie(s) };
  if (skrzyniaBlisko()) return { opis: "🔒 Skrzynia: najpierw pokonaj wrogów", zrob: () => napisNad(bohater, "Najpierw pokonaj wrogów", "#ffd8a0", 15) };
  if (ukryta && !ukryta.otwarta && odleglosc(ukryta.sciana, bohater) < 3.2) return { opis: "Rozbij popękaną ścianę", zrob: () => zrobNaPietrze("sciana") };
  return pochodniaObok() || kolosObok();
}

// ---------- Rozmowy ----------

const opisNagrody = (n) => `${liczba(n.doswiadczenie * mnoznikNauki())} doświadczenia, ${liczba(n.zloto)} złota`;
function rozmowaSoltys() {
  const z = obecneZadanie();
  if (!z) return pokazRozmowe("Sołtys Bogna", ["„Zrobiło się cicho. Ale to dobra cisza, taka, w której słychać ptaki i dzwony. Dziękuję ci za wszystko.”", el("p", "Opowieść jest skończona. Zostały ekstremalne lochy, zlecenia tropicielki i klasy premium.")], []);
  if (!krainaOtwarta(krainaLochu(z.strefa)) || krainaLochu(z.strefa) !== miejsce.kraina) {
    const k = krainaLochu(z.strefa);
    return pokazRozmowe("Sołtys Bogna", [`„Tu już sobie poradzimy. Teraz potrzebują cię gdzie indziej: ${KRAINY[k]}, miasto ${MIASTA[k]}. Przewoźnik Milan cię tam zabierze.”`], []);
  }
  const n = nagrodaZadania(z), lista = el("ul", "", "cele");
  z.cele.forEach((c2, i) => lista.append(el("li", `${nazwaCelu(c2)}: ${zadaniePrzyjete() ? postac.postep.ile[i] : 0} / ${c2.ile}`, zadaniePrzyjete() && postac.postep.ile[i] >= c2.ile ? "gotowe" : "")));
  const uwaga = poziomLochu(z.strefa) > postac.poziom + 2 ? el("p", `Ta strefa jest dla poziomu ${poziomLochu(z.strefa)}. Zrób najpierw kilka zleceń tropicielki.`, "ostrzezenie") : null;
  if (!zadaniePrzyjete()) return pokazRozmowe("Sołtys Bogna", [el("h3", z.nazwa), `„${z.tekst}”`, lista, el("p", `Nagroda: ${opisNagrody(n)}, przedmiot i 2 mikstury`, "nagroda"), uwaga], [["Przyjmuję", () => { przyjmijZadanie(); zapiszGre(); odswiezZadania(); odswiezCele(); zamknijOkno(); oglos("Nowe zadanie", z.nazwa); }]]);
  if (!zadanieGotowe()) return pokazRozmowe("Sołtys Bogna", [el("h3", z.nazwa), "„Jeszcze nie skończone. Uważaj na siebie: czerwone pole na ziemi to znak, że trzeba uciekać.”", lista], []);
  pokazRozmowe("Sołtys Bogna", [el("h3", z.nazwa), z.id === "tron-3" ? zakonczenie() : z.koniec || "„Dobra robota. Ludzie znów wychodzą przed domy.”", lista, el("p", `Nagroda: ${opisNagrody(n)}, przedmiot i 2 mikstury`, "nagroda")], [["Odbierz nagrodę", () => {
    if (plecakPelny()) return dziennik("Najpierw zrób miejsce w plecaku.", "#ff9a8a");
    const w = oddajZadanie();
    zagrajDzwiek("zwyciestwo");
    dziennik(`Nagroda: ${tytulPrzedmiotu(w.przedmiot)}`, BARWY_JAKOSCI[w.przedmiot.jakosc]);
    dajDoswiadczenie(w.doswiadczenie);
    zapiszGre(); odswiezZadania(); odswiezCele(); rozmowaSoltys();
  }]]);
}

function rozmowaTropicielka() {
  if (!postac.zlecenie?.rodzaj) noweZlecenie();
  const z = postac.zlecenie, n = nagrodaZlecenia(), gotowe = z.ile >= z.cel.ile;
  pokazRozmowe("Tropicielka Sawa", [`„${RODZAJE_ZLECEN[z.rodzaj].opis}”`, el("p", `Strefa: ${LOCHY[z.cel.co].nazwa}, poziom ${poziomLochu(z.cel.co)}.`), el("ul", "", "cele", [el("li", `${nazwaCelu(z.cel)}: ${z.ile} / ${z.cel.ile}`, gotowe ? "gotowe" : "")]), el("p", `Nagroda: ${opisNagrody(n)}`, "nagroda")],
    [gotowe ? ["Odbierz nagrodę", () => { postac.zloto += n.zloto; postac.licznik.zlecenia++; sezonowo("zlecenie"); dajDoswiadczenie(n.doswiadczenie); noweZlecenie(); zapiszGre(); odswiezZadania(); zagrajDzwiek("zwyciestwo"); rozmowaTropicielka(); }] : ["Inne zlecenie", () => { noweZlecenie(); odswiezZadania(); rozmowaTropicielka(); }], ...(miejsce.odkrycia ? [[`🧭 Szlak dnia${szlakDzis()?.gotowy ? " ✔" : ""}`, rozmowaSzlaku]] : [])]);
}

function rozmowaMistrz() {
  const cena = Math.round(postac.poziom * postac.poziom * 3 * drozyzna());
  const przycisk = (tekst, zrob) => [`${tekst} · ${liczba(cena)} zł`, () => { if (postac.zloto < cena) return dziennik("Za mało złota.", "#ff9a8a"); postac.zloto -= cena; zrob(); zapiszGre(); zagrajDzwiek("awans"); rozmowaMistrz(); }];
  pokazRozmowe("Mistrz Ciszko", ["„Każdą drogę można przejść od nowa. Statystyki i umiejętności cofam osobno, więc jedno nie rusza drugiego.”", el("p", `Wolne punkty: statystyki ${postac.punkty}, umiejętności ${postac.punktyUmiejetnosci}. Reset statystyk oddaje też talenty.`)],
    [[`🗼 Wieża Mistrzów (${sumaGwiazdek()} ⭐)`, rozmowaWieza], przycisk("Cofnij statystyki", statystykiOdNowa), przycisk("Cofnij umiejętności", () => { umiejetnosciOdNowa(); odswiezPasek(); })]);
}

function rozmowaPrzewoznik() {
  pokazRozmowe("Przewoźnik Milan", ["„Znam wszystkie drogi. Do niektórych trzeba tylko najpierw znaleźć klucz.”"], Object.keys(KRAINY).map((k) => {
    const otwarta = krainaOtwarta(k), poziom = Math.min(...strefyKrainy(k).map(poziomLochu));
    return [otwarta ? `${KRAINY[k]}: ${MIASTA[k]} (od ${poziom}. poziomu)` : `🔒 ${KRAINY[k]}: ukończ loch „${LOCHY[KLUCZ_KRAINY[k]].nazwa}”`, () => { zamknijOkno(); wejdzDoKrainy(k); }, !otwarta || k === miejsce.kraina];
  }));
}

function rozmowaBrama(id) {
  const l = LOCHY[id], lista = el("div", "", "warianty"), mamMape = postac.mapyLochow[id], cenaMapy = Math.round((25 + poziomLochu(id) * 9) * mnoznikCen());
  ROZMIARY.forEach((r, i) => {
    const otwarty = rozmiarOtwarty(id, i), b2 = guzik(`${r.ikona} ${r.nazwa}`, () => { zamknijOkno(); ruszNaWyprawe(id, i); }, !otwarty);
    b2.append(el("small", `${r.opis}. Wrogowie: poziom ${(postac.wybranyKoszmar ? poziomKoszmaru(Math.min(postac.wybranyKoszmar, maksKoszmar())) : poziomLochu(id)) + r.poziom}`), el("small", otwarty ? (ukonczoneRozmiary(id) > i ? "✔ ukończony" : PUNKTY_ZA_ROZMIAR[i] ? `Za pierwsze ukończenie: +${PUNKTY_ZA_ROZMIAR[i]} pkt umiejętności` : "nieukończony") : `🔒 ukończ: ${ROZMIARY[i - 1].nazwa}`));
    lista.append(b2);
  });
  const druzynowo = !wspolna ? null : el("p", wspolna.gospodarz ? (wspolna.osoby.size ? "🤝 Znajomi dostaną zaproszenie i przejdą ten loch razem z tobą." : "🤝 Nikt jeszcze nie dołączył, więc wejdziesz bez drużyny.") : "🤝 Do wspólnego lochu prowadzi gospodarz. Tędy wejdziesz bez drużyny.", "nagroda");
  pokazRozmowe(l.nazwa, [l.wstep, druzynowo, el("p", `Sugerowany poziom: ${poziomLochu(id)}. Boss: ${PRZECIWNICY[bossLochu(id)].nazwa}.`, poziomLochu(id) > postac.poziom + 2 ? "ostrzezenie" : ""), opisZywiolu(id) && rozneLochy() ? el("p", opisZywiolu(id), "ciche") : null, opisPamieci(id), wyborKoszmaru(id), wybranyZaklad.length ? el("p", `🤝 Zakład: ${wybranyZaklad.map((x) => ZAKLADY[x].nazwa).join(", ")}. Stawka: ${ROZMIARY.map((r, i) => `${r.ikona} ${liczba(stawkaZakladu(i))} zł`).join(", ")}.`, "nagroda") : null, lista, el("p", mamMape ? "🗺️ Masz mapę tego lochu. Zużyje się w najbliższej wyprawie." : "🗺️ Mapa pokazuje sale, przejście, skrzynie i wydarzenia na wszystkich piętrach jednej wyprawy. Ukrytych komnat na niej nie ma, bo nikt o nich nie wie.", "ciche")], [["🤝 Zakład z odźwiernym", () => rozmowaZakladu(id)], ...(znaneKartki(id) ? [["📖 Historia lochu", () => pokazHistorie(id)]] : []), ...(mamMape ? [] : [[`Kup mapę lochu · ${liczba(cenaMapy)} zł`, () => { if (postac.zloto < cenaMapy) return dziennik("Za mało złota.", "#ff9a8a"); postac.zloto -= cenaMapy; postac.mapyLochow[id] = 1; zagrajDzwiek("moneta"); zapiszGre(); rozmowaBrama(id); }, postac.zloto < cenaMapy]])]);
}

function rozmowaKupiec() {
  const p = postac, cenaM = Math.round((12 + p.poziom * 3) * mnoznikCen() * rabatMikstur()), cenaE = Math.round((9 + p.poziom * 2) * mnoznikCen()), cenaS = Math.round((60 + rangaPoziomu(p.poziom) * 45) * mnoznikCen()), cenaSprzedazy = (x) => Math.round(cenaRzeczy(x) * mnoznikPasera());
  const kup = (tekst, cena, zrob) => [`${tekst} · ${liczba(cena)} zł`, () => { if (p.zloto < cena) return dziennik("Za mało złota.", "#ff9a8a"); p.zloto -= cena; zrob(); zagrajDzwiek("moneta"); zapiszGre(); rozmowaKupiec(); }];
  const zwykle = p.plecak.filter((x) => !x.blokada && ["zwykly", "solidny"].includes(x.jakosc)), suma = zwykle.reduce((s, x) => s + cenaSprzedazy(x), 0);
  const lista = el("div", "", "siatka-rzeczy");
  p.plecak.forEach((x) => { const k = kafelek(x, `Sprzedaj za ${cenaSprzedazy(x)} zł`, () => { if (x.blokada) return; p.plecak = p.plecak.filter((y) => y !== x); wyjmijRuny(x); p.zloto += cenaSprzedazy(x); zagrajDzwiek("moneta"); zapiszGre(); rozmowaKupiec(); }); lista.append(k); });
  pokazRozmowe("Kupiec Jarema", ["„Mam wszystko, czego potrzebuje ktoś, kto chce wrócić żywy.”", el("p", `Masz ${liczba(p.zloto)} zł, mikstury życia: ${p.mikstury}, mikstury energii: ${p.miksturyEnergii}.`), el("h3", "Twój plecak (kliknij, żeby sprzedać)"), p.plecak.length ? lista : el("p", "Plecak jest pusty.", "ciche")],
    [kup("Mikstura życia", cenaM, () => p.mikstury++), kup("5 mikstur życia", cenaM * 5, () => { p.mikstury += 5; }), kup("Mikstura energii", cenaE, () => p.miksturyEnergii++), ...konieNaSprzedaz().map(([id, w]) => kup(`${w.ikona} ${w.nazwa}`, Math.round(w.cena * mnoznikCen()), () => dajWierzchowca(id))),
      [`Losowy solidny przedmiot · ${liczba(cenaS)} zł`, () => { if (p.zloto < cenaS || plecakPelny()) return dziennik(plecakPelny() ? "Plecak jest pełny." : "Za mało złota.", "#ff9a8a"); p.zloto -= cenaS; const x = losowyLup(p.poziom, null, "solidny"); p.plecak.push(x); dziennik(`Kupujesz: ${tytulPrzedmiotu(x)}`, BARWY_JAKOSCI[x.jakosc]); zapiszGre(); rozmowaKupiec(); }],
      [`Sprzedaj zwykłe i solidne (${zwykle.length}) · ${liczba(suma)} zł`, () => { p.plecak = p.plecak.filter((x) => !zwykle.includes(x)); p.zloto += suma; zagrajDzwiek("moneta"); zapiszGre(); rozmowaKupiec(); }, !zwykle.length]]);
}

const wyborKowala = { dzial: "ulepsz", miejsce: "bron", jakosc: "zwykly", zestaw: "" };
const opisKosztu = (koszt) => Object.entries(koszt).map(([id, ile]) => { const mam = id === "zloto" ? postac.zloto : postac.materialy[id] || 0; return el("span", id === "zloto" ? `🪙 ${liczba(mam)}/${liczba(ile)}` : `${MATERIALY[id].ikona} ${MATERIALY[id].nazwa} ${mam}/${ile}`, mam >= ile ? "stac" : "brak"); });
function rozmowaKowal() {
  const w = wyborKowala, tresc = [], rzad = (lista, pole) => el("div", "", "wybor", lista.map(([id, nazwa]) => { const b2 = guzik(nazwa, () => { w[pole] = id; rozmowaKowal(); }); b2.setAttribute("aria-pressed", w[pole] === id); return b2; }));
  tresc.push(el("p", `Poziom rzemiosła ${poziomRzemiosla()} (wprawa ${postac.warsztat.wprawa}/${postac.warsztat.poziom * 6})`), rzad([["ulepsz", "⬆️ Ulepszanie"], ["wykuj", "🔨 Wykuwanie"], ["polprodukty", "🧱 Półprodukty"], ["runy", "◆ Runy"], ...(postac.klasa === "nekromanta" ? [["szkielet", "🦴 Szkielet"]] : []), ["rozbierz", "♻️ Rozbieranie"]], "dzial"));
  const przyciski = [];
  if (w.dzial === "ulepsz") {
    const p = postac.ekwipunek[w.miejsce];
    tresc.push(el("p", "Do +3 zawsze się udaje. Dalej szansa maleje, ale przedmiot nigdy nie ginie.", "ciche"), rzad(Object.entries(MIEJSCA), "miejsce"));
    if (!p) tresc.push(el("p", "Nic tu nie masz na sobie.", "ciche"));
    else {
      tresc.push(kartaRzeczy(p));
      if ((p.hart || 0) >= maksHart()) tresc.push(el("p", `To już szczyt możliwości: +${maksHart()}.`, "nagroda"));
      else {
        const koszt = kosztHartu(p);
        tresc.push(el("p", "", "koszt", opisKosztu(koszt)));
        przyciski.push([`Ulepsz do +${(p.hart || 0) + 1} · szansa ${procent(szansaHartu(p))}`, () => { const udane = hartuj(p); zagrajDzwiek(udane ? "awans" : "mocny"); dziennik(udane ? `Udało się: ${tytulPrzedmiotu(p)}` : "Tym razem się nie udało.", udane ? "#ffd86a" : "#ff9a8a"); odswiezModel(); sprawdzOsiagniecia(); zapiszGre(); rozmowaKowal(); }, !maMaterialy(koszt)]);
      }
      tresc.push(ulepszeniaPrzedmiotu(p));
    }
  } else if (w.dzial === "wykuj") {
    const lochy = Object.keys(LOCHY).filter((id) => postac.ukonczone[id] && (postac.materialy[SUROWCE_LOCHOW[id]] || 0) >= 3), zZestawem = KOLEJNOSC_JAKOSCI.indexOf(w.jakosc) >= 2;
    if (!lochy.includes(w.zestaw)) w.zestaw = "";
    const koszt = { ...kosztWyrobu(w.miejsce, w.jakosc), ...(zZestawem && w.zestaw ? { [SUROWCE_LOCHOW[w.zestaw]]: 3 } : {}) }, brak = JAKOSCI_WYROBU[w.jakosc] > poziomRzemiosla();
    tresc.push(rzad(Object.entries(MIEJSCA), "miejsce"), rzad(KOLEJNOSC_JAKOSCI.map((j) => [j, JAKOSCI[j].nazwa]), "jakosc"));
    if (zZestawem) tresc.push(el("p", "Za 3 surowce z ukończonego lochu przedmiot należy do jego zestawu.", "ciche"), rzad([["", "Bez zestawu"], ...lochy.map((id) => [id, ZESTAWY[id].nazwa])], "zestaw"));
    tresc.push(el("p", `Powstanie losowy przedmiot, ranga ${rangaWyrobu()}. Wymaga poziomu rzemiosła ${JAKOSCI_WYROBU[w.jakosc]}.`, brak ? "ostrzezenie" : ""), el("p", "", "koszt", opisKosztu(koszt)));
    przyciski.push(["Wykuj", () => {
      if (plecakPelny()) return dziennik("Plecak jest pełny.", "#ff9a8a");
      const zestaw = zZestawem ? w.zestaw : "", p = wykuj(w.miejsce, w.jakosc, zestaw || null);
      if (!p) return;
      if (zestaw) postac.materialy[SUROWCE_LOCHOW[zestaw]] -= 3;
      zagrajDzwiek("mocny"); dziennik(`Powstaje: ${tytulPrzedmiotu(p)}`, BARWY_JAKOSCI[p.jakosc]); zapiszGre(); rozmowaKowal();
    }, brak || !maMaterialy(koszt)]);
  } else if (w.dzial === "polprodukty") tresc.push(...kaflePolproduktow());
  else if (w.dzial === "runy") tresc.push(...kafleRun());
  else if (w.dzial === "szkielet") tresc.push(...kafleSzkieletu());
  else {
    tresc.push(...rozbieranieWielu(rozmowaKowal));
  }
  pokazRozmowe("Kowal Dobromir", tresc, przyciski);
}
