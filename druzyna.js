// Drużyna: do dwóch towarzyszy naraz. Idą za bohaterem i walczą, a wrogowie ich nie zaczepiają.
// postac.druzyna to lista id. postac.towarzysze[id] to { poziom, walki, rozwoj: { id: poziom }, sprzet: { pierscien, amulet } }.

const DRUZYNA = {
  maks: 2, silaWeDwoje: 0.65, drugieMiejsce: "swiatynia", // po tym lochu można zabrać drugiego towarzysza
  wzrostSily: 0.08, maksPoziom: 10, naAwans: 25, // na następny poziom trzeba naAwans × poziom pokonanych wrogów
  silaSprzetu: { zwykly: 0.03, solidny: 0.05, rzadki: 0.08, epicki: 0.12, legendarny: 0.17, mityczny: 0.25 },
};
const MIEJSCA_TOWARZYSZA = ["pierscien", "amulet"], MAKS_ROZWOJU = 4;

// atak: część twojego ataku na sekundę. leczenie: część twojego życia co 3 sekundy walki. ogluszenie: szansa przy ciosie. zatrucie: część obrażeń.
// warunek: reputacja potrzebna, żeby z tobą poszedł. rozwoj: cecha dodaje do pól wyżej, a premie działają na ciebie.
const TOWARZYSZE = {
  wilk: { nazwa: "Wilk", cena: 80, atak: 0.25, opis: "Szybki i ma ostre zęby.", rozwoj: {
    kly: { ikona: "🦷", nazwa: "Ostre kły", opis: "Atak wilka +4%", cecha: { atak: 0.04 } },
    rany: { ikona: "🩸", nazwa: "Szarpane rany", opis: "Ugryzienie zatruwa ranę: +12% obrażeń", cecha: { zatrucie: 0.12 } },
    wataha: { ikona: "🌕", nazwa: "Instynkt watahy", opis: "Twoja szansa na krytyk +1,5%", premie: { krytyk: 0.015 } },
  } },
  giermek: { nazwa: "Giermek", cena: 120, atak: 0.08, leczenie: 0.03, opis: "Opatruje twoje rany w walce i trochę walczy.", rozwoj: {
    opatrunki: { ikona: "🩹", nazwa: "Czyste opatrunki", opis: "Leczenie +0,6% życia", cecha: { leczenie: 0.006 } },
    szermierka: { ikona: "🗡️", nazwa: "Lekcje szermierki", opis: "Atak giermka +4%", cecha: { atak: 0.04 } },
    zbroja: { ikona: "🛡️", nazwa: "Polerowanie zbroi", opis: "Twój pancerz +1,5%", premie: { pancerz: 0.015 } },
  } },
  duszek: { nazwa: "Duszek", cena: 150, atak: 0.12, ogluszenie: 0.15, opis: "Atakuje słabiej, ale czasem ogłusza.", rozwoj: {
    psikus: { ikona: "💫", nazwa: "Złośliwy psikus", opis: "Szansa na ogłuszenie +3%", cecha: { ogluszenie: 0.03 } },
    blask: { ikona: "✨", nazwa: "Zimny blask", opis: "Atak duszka +4%", cecha: { atak: 0.04 } },
    natchnienie: { ikona: "⚡", nazwa: "Natchnienie", opis: "Twoja energia +4", premie: { energia: 4 } },
  } },
  paladynka: { nazwa: "Paladynka", cena: 400, atak: 0.18, leczenie: 0.015, opis: "Bije światłem i lekko leczy. Idzie tylko z kimś szanowanym.", warunek: 30, rozwoj: {
    miecz: { ikona: "🌟", nazwa: "Miecz światła", opis: "Atak paladynki +4%", cecha: { atak: 0.04 } },
    modlitwa: { ikona: "🙏", nazwa: "Modlitwa", opis: "Leczenie +0,5% życia", cecha: { leczenie: 0.005 } },
    przysiega: { ikona: "❤️", nazwa: "Przysięga", opis: "Twoje życie +3%", premie: { zycieProc: 0.03 } },
  } },
  lotrzyca: { nazwa: "Łotrzyca", cena: 400, atak: 0.24, zatrucie: 0.15, opis: "Szybkie, zatrute noże. Idzie tylko z kimś o złej sławie.", warunek: -30, rozwoj: {
    noze: { ikona: "🔪", nazwa: "Drugi nóż", opis: "Atak łotrzycy +4%", cecha: { atak: 0.04 } },
    trucizna: { ikona: "☠️", nazwa: "Własna mieszanka", opis: "Trucizna: +12% obrażeń", cecha: { zatrucie: 0.12 } },
    kieszenie: { ikona: "🪙", nazwa: "Lepkie palce", opis: "Lepsze znaleziska +5%", premie: { zdobycz: 0.05 } },
  } },
};

const nowyTowarzysz = () => ({ poziom: 1, walki: 0, rozwoj: {}, sprzet: {} });
const miejscaWDruzynie = () => (przeszedl(DRUZYNA.drugieMiejsce) ? DRUZYNA.maks : 1);
const pasujeReputacja = ({ warunek }) => !warunek || (warunek > 0 ? postac.reputacja >= warunek : postac.reputacja <= warunek);
const punktyTowarzysza = (id) => { const t = postac.towarzysze[id]; return t.poziom - 1 - Object.values(t.rozwoj).reduce((x, y) => x + y, 0); };
const mocSprzetu = (p) => DRUZYNA.silaSprzetu[p.jakosc] * Math.min(1, p.stopien / rangaPoziomu(postac.poziom));
const cenaTowarzysza = (id) => TOWARZYSZE[id].cena * 4;
function silaTowarzysza(id) {
  const t = postac.towarzysze[id], zeSprzetu = Object.values(t.sprzet).reduce((s, p) => s + mocSprzetu(p), 0);
  return silaZKoszar() * (1 + (t.poziom - 1) * DRUZYNA.wzrostSily) * (1 + zeSprzetu) * (postac.druzyna.length > 1 ? DRUZYNA.silaWeDwoje : 1);
}
// Pole towarzysza (atak, leczenie…) razem z rozwojem.
const cechaTowarzysza = (id, cecha) => Object.entries(TOWARZYSZE[id].rozwoj).reduce((s, [u, x]) => s + (x.cecha?.[cecha] || 0) * (postac.towarzysze[id].rozwoj[u] || 0), (TOWARZYSZE[id][cecha] || 0) + (wyborTowarzysza(id)?.cecha?.[cecha] || 0));
ZRODLA_PREMII.push((dodaj) => { for (const id of postac.druzyna) for (const [u, x] of Object.entries(TOWARZYSZE[id].rozwoj)) if (x.premie) dodaj(x.premie, postac.towarzysze[id].rozwoj[u] || 0); });

function przelaczTowarzysza(id) {
  postac.druzyna = postac.druzyna.includes(id) ? postac.druzyna.filter((x) => x !== id) : [...postac.druzyna, id].slice(-miejscaWDruzynie());
  poDruzynie();
}
function najmij(id) {
  if (postac.towarzysze[id] || postac.zloto < cenaTowarzysza(id) || !pasujeReputacja(TOWARZYSZE[id])) return;
  postac.zloto -= cenaTowarzysza(id);
  postac.towarzysze[id] = nowyTowarzysz();
  zagrajDzwiek("moneta");
  przelaczTowarzysza(id);
}
const poDruzynie = () => { przeliczPostac(); ustawDruzyne(); zapiszGre(); };
// Kto nie zgadza się z reputacją, odchodzi do karczmy.
function sprawdzDruzyne() {
  const odchodza = postac.druzyna.filter((id) => !pasujeReputacja(TOWARZYSZE[id]));
  if (!odchodza.length) return;
  for (const id of odchodza) dziennik(`${TOWARZYSZE[id].nazwa} nie chce iść z kimś o takiej reputacji i wraca do karczmy.`, "#ff9a8a");
  postac.druzyna = postac.druzyna.filter((id) => !odchodza.includes(id));
  poDruzynie();
}
function naukaDruzyny(ile) {
  for (const id of postac.druzyna) {
    const t = postac.towarzysze[id];
    if (t.poziom >= DRUZYNA.maksPoziom) continue;
    t.walki += ile;
    if (t.walki < t.poziom * DRUZYNA.naAwans) continue;
    t.walki = 0; t.poziom++;
    dziennik(`${TOWARZYSZE[id].nazwa}: poziom ${t.poziom}! Punkt rozwoju czeka w karczmie.`, "#ffd86a");
  }
}
// Najlepszy pierścień albo amulet z plecaka.
const najlepszaBizuteria = (id, m) => postac.plecak.filter((p) => !p.blokada && wzor(p).miejsce === m && mocSprzetu(p) > (postac.towarzysze[id].sprzet[m] ? mocSprzetu(postac.towarzysze[id].sprzet[m]) : 0)).sort((x, y) => mocSprzetu(y) - mocSprzetu(x))[0];
function dajBizuterie(id, m) {
  const p = najlepszaBizuteria(id, m), t = postac.towarzysze[id];
  if (!p) return;
  postac.plecak = postac.plecak.filter((x) => x !== p);
  if (t.sprzet[m]) postac.plecak.push(t.sprzet[m]);
  t.sprzet[m] = p;
}

// ---------- W świecie ----------

let druzyna = []; // modele towarzyszy, ustawiane razem z bohaterem
function ustawDruzyne() {
  for (const s of druzyna) scena.remove(s.model.grupa);
  druzyna = postac.druzyna.map((id, i) => {
    const bok = (i ? -1 : 1) * 1.6, x = bohater.x + Math.cos(bohater.kat) * bok, z = bohater.z - Math.sin(bohater.kat) * bok, model = id === "rywal" ? modelBohatera(postac.rywal, 1) : zbudujModel("t-" + id, WYGLADY[id], id === "duszek" ? 0.8 : 1);
    scena.add(model.grupa);
    return { id, bok, x, z, y: miejsce.wysokosc(x, z), r: 0.4, kat: bohater.kat, atak: -1, ktory: 0, idzie: 0, przerwa: i * 0.5, leczenieOd: 3, blysk: 0, model };
  });
}
function ruszDruzyne(dt) {
  for (const s of druzyna) {
    const dom = { x: bohater.x + Math.cos(bohater.kat) * s.bok - Math.sin(bohater.kat) * 1.2, z: bohater.z - Math.sin(bohater.kat) * s.bok - Math.cos(bohater.kat) * 1.2 };
    ruszSojusznika(s, dt, dom, 1, (w) => {
      const ile = silaAtaku() * cechaTowarzysza(s.id, "atak") * silaTowarzysza(s.id), jad = cechaTowarzysza(s.id, "zatrucie");
      if (jad) { w.trucizna = 4.5; w.truciznaIle = Math.max(w.truciznaIle || 0, ile * jad * 3); }
      if (Math.random() < cechaTowarzysza(s.id, "ogluszenie") * (w.rodzaj === "boss" ? 0.4 : 1) && !(w.odporny > 0) && w.rodzaj !== "odlamek") { w.ogluszony = 1; w.odporny = 6; przerwijZamach(w); }
      zran(w, ile, "#a8e4ff");
    });
    s.leczenieOd -= dt;
    if (s.leczenieOd > 0 || !bohater.wWalce || bohater.martwy) continue;
    s.leczenieOd = 3;
    const leczenie = cechaTowarzysza(s.id, "leczenie") * silaTowarzysza(s.id);
    if (leczenie && bohater.zycie < maksZycie()) { ulecz(maksZycie() * leczenie); promien(s.x, s.z, bohater.x, bohater.z, s.y + 1, "#8affa8", 0.08); }
  }
}

// ---------- Karczma ----------

function rozmowaKarczma() {
  if (odmieniec()) return karczmaOdmienca();
  const cena = Math.round((15 + postac.poziom * 5) * mnoznikCen()), kafle = el("div", "", "kafle");
  for (const [id, t] of Object.entries(TOWARZYSZE)) {
    if (t.ukryty?.()) continue;
    const ja = postac.towarzysze[id], idzie = postac.druzyna.includes(id), pasuje = pasujeReputacja(t), po = () => { poDruzynie(); rozmowaKarczma(); };
    const k = el("div", "", "kafel" + (idzie ? " mam" : ""), [el("strong", t.nazwa + (ja ? `, poziom ${ja.poziom}` : "")), el("small", t.opis), t.warunek ? el("small", `Reputacja: ${t.warunek > 0 ? `co najmniej ${t.warunek}` : `najwyżej −${-t.warunek}`}`, pasuje ? "stac" : "brak") : null]);
    if (!ja) k.append(el("div", "", "rzad", [guzik(`Najmij · ${cenaTowarzysza(id)} zł`, () => { najmij(id); rozmowaKarczma(); }, postac.zloto < cenaTowarzysza(id) || !pasuje)]));
    else {
      const punkty = punktyTowarzysza(id);
      k.append(...[el("small", `Siła ${procent(silaTowarzysza(id))}${ja.poziom < DRUZYNA.maksPoziom ? `, do awansu: ${ja.poziom * DRUZYNA.naAwans - ja.walki}` : ""}`),
        ...Object.entries(t.rozwoj).map(([u, x]) => { const n = ja.rozwoj[u] || 0, b2 = guzik(`${x.ikona} ${x.nazwa} ${n}/${MAKS_ROZWOJU}`, () => { ja.rozwoj[u] = n + 1; po(); }, punkty < 1 || n >= MAKS_ROZWOJU); b2.title = x.opis; b2.append(el("small", x.opis)); return b2; }),
        punkty > 0 ? el("small", `Punkty rozwoju: ${punkty}`, "nagroda") : null,
        ...MIEJSCA_TOWARZYSZA.map((m) => el("small", `${MIEJSCA[m]}: ${ja.sprzet[m] ? `${tytulPrzedmiotu(ja.sprzet[m])} (+${procent(mocSprzetu(ja.sprzet[m]))})` : "brak"}`)),
        el("div", "", "rzad", [guzik(idzie ? "Zostań" : "Chodź ze mną", () => { przelaczTowarzysza(id); rozmowaKarczma(); }, !idzie && !pasuje), ...MIEJSCA_TOWARZYSZA.map((m) => (najlepszaBizuteria(id, m) ? guzik(`Daj lepszy ${m === "pierscien" ? "pierścień" : "amulet"}`, () => { dajBizuterie(id, m); po(); }) : null)), Object.keys(ja.rozwoj).length ? guzik("Cofnij rozwój", () => { ja.rozwoj = {}; po(); }) : null].filter(Boolean))].filter(Boolean));
    }
    if (ja) k.append(...kafelWatku(id));
    kafle.append(k);
  }
  pokazRozmowe("Karczmarka Jagna", ["„Gorąca zupa i ktoś do towarzystwa. Więcej do szczęścia nie trzeba.”", el("p", `${stopienReputacji().ikona} ${odmien(stopienReputacji().nazwa)}, reputacja ${zeZnakiem(postac.reputacja)}. Masz ${liczba(postac.zloto)} zł.`), el("h3", `Towarzysze (naraz: ${miejscaWDruzynie()})`), miejscaWDruzynie() < 2 ? el("p", `Drugiego zabierzesz po ukończeniu lochu „${LOCHY[DRUZYNA.drugieMiejsce].nazwa}”.`, "ciche") : null, kafle],
    [[`Ciepły posiłek (życie +15% na 10 minut) · ${cena} zł`, () => { postac.zloto -= cena; zjedz("posilek"); rozmowaKarczma(); }, postac.zloto < cena],
    [`Zupa rybna: to samo za 2 ryby (masz ${postac.materialy.ryba || 0})`, () => { postac.materialy.ryba -= 2; zjedz("posilek"); rozmowaKarczma(); }, (postac.materialy.ryba || 0) < 2],
    ["🎣 Ryby: zamówienie, dania i spis", rozmowaRyb], ["🎲 Gry w karczmie", rozmowaGier], ["🏟️ Potyczki dwoje na dwoje", rozmowaPotyczki], ["⚔️ Pojedynki ze znajomymi", rozmowaZnajomi],
    ["🛏️ Prześpij się do rana", () => { zamknijOkno(); przespij(7); oglos("Nowy dzień", "Siły wróciły, a za oknem pieje kogut."); }], ["🌙 Zdrzemnij się do zmroku", () => { zamknijOkno(); przespij(21.5); oglos("Zapada noc", "Za bramą będzie groźniej, ale i łupy będą lepsze."); }]]);
}
