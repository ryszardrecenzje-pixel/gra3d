// Wspólna walka w krainach, odwiedziny w domach i podarunki. Połączenie i osoby: wspolna.js.
// Gniazda wrogów i bossowie świata stoją u wszystkich w tych samych miejscach, więc nikt nie musi prowadzić. Każdy ma własne kopie i wysyła tylko, jaką część życia im odebrał.
// Kopia trafiona przez znajomego goni jego postać. Gdy wróg padnie u jednej osoby, pada u wszystkich, którzy są blisko, a łupy i doświadczenie każdy dostaje własne.
// Chochliki, patrole i cele zadań są nadal u każdego osobne, a karawany i obrony łączy wspolny-szlak.js.

const WSPOLNA_KRAINA = { coIle: 240, zasieg: 60, nagroda: 30, bossZaOsobe: 0.8 };
let zegarKrainy = 0, bylismyRazem = false;
const kluczWroga = (w) => (w.gniazdo ? `${gniazda.indexOf(w.gniazdo)}-${w.wGniezdzie}` : w.swiatowy ? w.klucz : w.kluczSzlaku || null);
const naDworzeRazem = () => miejsce?.rodzaj === "kraina" && osobyObok().length > 0;
const rozeslij = (d) => (wspolna.gospodarz ? wyslijWszystkim("pewny", { ...d, nr: 0 }) : wyslijDo([...wspolna.lacza.values()][0], "pewny", d));

function nadajKraine(teraz) {
  if (teraz - zegarKrainy < WSPOLNA_KRAINA.coIle) return;
  zegarKrainy = teraz;
  const razem = naDworzeRazem(), lista = [];
  if (razem) for (const w of wrogowie) {
    const czesc = w.martwy ? 0 : Math.max(0, w.zycie / w.maks), przed = bylismyRazem ? w.nadaneZycie ?? 1 : undefined;
    w.nadaneZycie = czesc;
    if (przed === undefined || przed - czesc < 0.001 || lista.length >= 40) continue;
    const klucz = kluczWroga(w);
    if (klucz) lista.push([klucz, Math.round((przed - czesc) * 1000), w.martwy ? 1 : 0]);
  }
  bylismyRazem = razem;
  if (lista.length) rozeslij({ r: "kr", k: miejsce.kraina, l: lista });
}
function sprawdzKraine(d) {
  if (typeof d.k !== "string" || !Object.hasOwn(KRAINY, d.k) || !Array.isArray(d.l)) return null;
  return { r: "kr", k: d.k, l: d.l.slice(0, 40).filter((x) => Array.isArray(x) && typeof x[0] === "string" && x[0].length < 40 && Number.isFinite(x[1])).map((x) => [x[0], ogranicz(Math.round(x[1]), 0, 1000), x[2] ? 1 : 0]) };
}
function przyjmijKraine(nr, d) {
  const o = wspolna.osoby.get(nr);
  if (!o || !bohater || miejsce.rodzaj !== "kraina" || d.k !== miejsce.kraina || !widzeOsobe(o)) return;
  for (const [klucz, promil, padl] of d.l) {
    const w = wrogowie.find((x) => !x.martwy && kluczWroga(x) === klucz);
    if (!w || odleglosc(w, bohater) > WSPOLNA_KRAINA.zasieg) continue;
    if (w.swiatowy) wzmocnijBossaSwiata(w, nr);
    const ile = w.maks * promil / 1000;
    w.zycie = padl ? 0 : Math.max(1, w.zycie - ile); w.nadaneZycie = w.zycie / w.maks; w.blysk = 0.09;
    if (ile >= 1) napisRany(w, liczba(ile), WSPOLNA.kolory[nr], 12);
    if (padl) padaOdZnajomego(w);
    else { if (w.rodzaj !== "odlamek" && w.stan !== "goni") rozzlosc(w, o); ubytekZycia(w); }
  }
}
// Boss świata ma więcej życia, gdy bije go więcej osób. Każdy liczy pomocników u siebie, a rany przychodzą jako część życia, więc wychodzi tyle samo.
function wzmocnijBossaSwiata(w, nr) {
  w.pomocnicy ||= new Set();
  if (w.pomocnicy.has(nr)) return;
  const ile = (n) => 1 + WSPOLNA_KRAINA.bossZaOsobe * n, m = ile(w.pomocnicy.size + 1) / ile(w.pomocnicy.size);
  w.pomocnicy.add(nr); w.maks *= m; w.zycie *= m;
}
function padaOdZnajomego(w) {
  w.nadaneZycie = 0;
  if (w.mojCios || w.swiatowy || odleglosc(w, bohater) < WSPOLNA_KRAINA.nagroda) {
    // Za dużo silniejszego wroga, którego gracz nawet nie drasnął, nagroda jest ograniczona jak we wspólnym lochu.
    const p = Math.min(w.poziom, postac.poziom + LOCH_WSPOLNY.ponadPoziom);
    if (!w.mojCios && p < w.poziom) { w.doswiadczenie *= doswiadczenieZa(p) / doswiadczenieZa(w.poziom); w.poziom = p; }
    return zabij(w);
  }
  if (w.gniazdo && --w.gniazdo.zywi <= 0) w.gniazdo.czas = w.gniazdo.odnowienie;
  rozprysnij(w.x, w.y + 0.8, w.z, "krew", 10); usunWroga(w);
}
// Czy wróg w krainie może dalej gonić znajomego. Jego postać na tym ekranie nie dostaje obrażeń: liczy je gra znajomego.
const goniZnajomego = (w) => !wyprawa && Boolean(w.cel?.osoba);
const znajomyUciekl = (o) => wspolna?.osoby.get(o.nr) !== o || !widzeOsobe(o) || o.lezy || Math.hypot(o.x, o.z) < SWIAT.miasto || wWiosce(o.x, o.z);

// ---------- Wiadomości do jednej osoby ----------

function napiszDo(nr, d) {
  if (wspolna?.stan !== "gra") return;
  const l = [...wspolna.lacza.values()].find((x) => !wspolna.gospodarz || x.nr === nr);
  if (l) wyslijDo(l, "pewny", wspolna.gospodarz ? { r: "od", nr: 0, d } : { r: "do", do: nr, d });
}
// U gospodarza: podaje dalej wiadomość od jednego gościa do drugiego.
function podajDalej(l, d) {
  if (!d.d || typeof d.d !== "object") return;
  if (d.do === 0) return odOsoby(l.nr, d.d);
  const x = [...wspolna.lacza.values()].find((y) => y.nr === d.do && y !== l);
  if (x) wyslijDo(x, "pewny", { r: "od", nr: l.nr, d: d.d });
}
function odOsoby(nr, d) {
  const o = wspolna.osoby.get(nr);
  if (!o || !d || typeof d !== "object") return;
  if (d.co === "cios") przyjmijCiosGracza(nr, d);
  else if (d.co === "znajomy" || d.co === "znajomyOk") listZGry(o, d);
  else if (d.co === "dom?") napiszDo(nr, { co: "dom", dom: opisDomu() });
  else if (d.co === "dom") przyjmijDom(o, d.dom);
  else if (d.co === "wpis") przyjmijWpis(o, d);
  else if (d.co === "duch") przyjmijDucha(o, d);
  else if (d.co === "dar" && Number.isInteger(d.id)) napiszDo(nr, { co: przyjmijDar(o, d) ? "darOk" : "darNie", id: d.id });
  else if ((d.co === "darOk" || d.co === "darNie") && Number.isInteger(d.id)) rozliczPaczke(d.id, d.co === "darOk", o.imie);
}

// ---------- Odwiedziny ----------

let czekamNaDom = null; // numer osoby, której dom właśnie się wczytuje
const opisDomu = () => { const { dom } = odlozonaPostac || postac; if (!dom.stopien) return null; const { sciany = "kremowa", podloga = "dab" } = dom.wystroj || {}; return { ...opisKsiegi(dom), o: mojaKolekcja(), s: dom.stopien, w: [sciany, podloga], m: (dom.meble || MEBLE_NA_START.map(([co, x, z, kat]) => ({ co, x, z, kat }))).map((m) => [m.co, m.x, m.z, m.kat]) }; };
function sprawdzDom(d) {
  if (!d || !Number.isInteger(d.s) || d.s < 1 || d.s > DOM.stopnie.length || !Array.isArray(d.w) || !Array.isArray(d.m)) return null;
  return { ksiega: sprawdzKsiege(d), kolekcja: sprawdzKolekcje(d.o), stopien: d.s, wystroj: { sciany: Object.hasOwn(SCIANY, d.w[0]) ? d.w[0] : "kremowa", podloga: Object.hasOwn(PODLOGI, d.w[1]) ? d.w[1] : "dab" },
    meble: d.m.slice(0, MEBLI_W_DOMU.at(-1)).filter((m) => Array.isArray(m) && typeof m[0] === "string" && Object.hasOwn(MEBLE, m[0]) && [m[1], m[2], m[3]].every((x) => Number.isFinite(x) && Math.abs(x) < 20)).map(([co, x, z, kat]) => ({ co, x, z, kat })) };
}
const mogeOdwiedzic = () => !wyprawa && !odlozonaPostac && !bohater.martwy && !(bohater.wWalce > 0) && !podopieczny;
function odwiedzZnajomego(nr) {
  zamknijOkno(); czekamNaDom = nr; napiszDo(nr, { co: "dom?" });
  setTimeout(() => { if (czekamNaDom === nr) { czekamNaDom = null; dziennik("Nikt nie otwiera. Spróbuj za chwilę.", "#ffd8a0"); } }, 6000);
}
function przyjmijDom(o, surowy) {
  const dom = sprawdzDom(surowy);
  // Gospodarz domu coś przestawił, a gość jest w środku.
  if (miejsce?.cudzy?.nr === o.nr && dom && czekamNaDom !== o.nr) {
    const stary = miejsce.cudzy.dom, tenSam = stary.stopien === dom.stopien && stary.wystroj.sciany === dom.wystroj.sciany && stary.wystroj.podloga === dom.wystroj.podloga;
    miejsce.cudzy.dom = dom;
    if (tenSam) rysujMeble(); else { const { x, z, kat } = bohater; wejdzDoDomu({ x, z, kat }, miejsce.cudzy); }
    return;
  }
  if (czekamNaDom !== o.nr) return;
  czekamNaDom = null;
  if (!dom) return dziennik(`${o.imie} nie ma jeszcze domu.`, "#ffd8a0");
  if (!mogeOdwiedzic()) return;
  const skad = miejsce.cudzy?.skad || (wWnetrzu() ? null : { kraina: miejsce.kraina, x: bohater.x, z: bohater.z });
  wejdzDoDomu(null, { nr: o.nr, imie: o.imie, dom, skad: skad || { kraina: "poludnie", x: 0, z: 6 } });
  oglos(`🏡 Dom gracza ${o.imie}`, `${DOM.stopnie[dom.stopien - 1].nazwa}. Wyjdziesz drzwiami.`);
}
// Zmiany w domu widzą od razu ci, którzy są w środku.
function pokazZmianyGosciom() { if (wspolna?.stan === "gra" && !miejsce.cudzy) for (const o of wspolna.osoby.values()) if (o.dm === wspolna.nr) napiszDo(o.nr, { co: "dom", dom: opisDomu() }); }

// ---------- Podarunki ----------

// Wysłana rzecz czeka w postac.paczki, dopóki znajomy jej nie potwierdzi. Bez potwierdzenia wraca do właściciela.
let przyjete = new Set(), daruje = null; // daruje: komu gracz właśnie wybiera podarunek
const mogeDarowac = (p) => !p.blokada && !p.podarowany && !p.runy?.length;
function wyslijDar(nr, rzecz) {
  const id = Date.now() % 1e9 * 10 + (postac.paczki.length % 10);
  if (rzecz.sprzet) postac.plecak = postac.plecak.filter((x) => x !== rzecz.sprzet);
  else if (rzecz.zloto) { if (postac.zloto < rzecz.zloto) return; postac.zloto -= rzecz.zloto; }
  else { if ((postac.materialy[rzecz.material] || 0) < rzecz.ile) return; postac.materialy[rzecz.material] -= rzecz.ile; }
  postac.paczki.push({ id, ...rzecz }); zapiszGre();
  const p = rzecz.sprzet;
  napiszDo(nr, { co: "dar", id, ...(p ? { p: [p.typ, wzor(p).miejsce, p.stopien, p.jakosc, p.zestaw || "", p.hart || 0, p.moc || ""] } : rzecz.zloto ? { zl: rzecz.zloto } : { m: [rzecz.material, rzecz.ile] }) });
  setTimeout(() => rozliczPaczke(id, false), 15000);
}
function rozliczPaczke(id, doszla, imie = "") {
  const ja = odlozonaPostac || postac, p = ja?.paczki?.find((x) => x.id === id);
  if (!p) return;
  ja.paczki = ja.paczki.filter((x) => x !== p);
  if (doszla) { dziennik(`🎁 ${imie} dostaje podarunek.`, "#a8ffb8"); zagrajDzwiek("moneta"); }
  else { if (p.sprzet) ja.plecak.push(p.sprzet); else if (p.zloto) ja.zloto += p.zloto; else ja.materialy[p.material] = (ja.materialy[p.material] || 0) + p.ile; dziennik("🎁 Podarunek nie doszedł i wrócił do ciebie.", "#ffd8a0"); }
  if (wGrze) zapiszGre();
  if (okno === "ranking") odswiezWspolna();
}
// Po wczytaniu zapisu: paczki, na które nikt nie zdążył odpowiedzieć, wracają.
function odbierzPaczki() { for (const p of [...(postac.paczki || [])]) rozliczPaczke(p.id, false); }
// Sprzęt odkuwa się na nowo: dla klasy i poziomu tego, kto go dostaje. Dzięki temu pasuje każdemu, a z sieci nie przychodzą żadne gotowe liczby.
function odkujDar(d) {
  const [typ, gdzie, stopien, jakosc, zestaw, hart, moc] = d, lista = SPRZET[postac.klasa];
  if (typeof jakosc !== "string" || !Object.hasOwn(JAKOSCI, jakosc) || !Number.isFinite(stopien)) return null;
  const typy = Object.keys(lista).filter((t) => lista[t].miejsce === gdzie), wybrany = typeof typ === "string" && Object.hasOwn(lista, typ) && lista[typ].miejsce === gdzie ? typ : typy.length ? losowy(typy) : null;
  if (!wybrany) return null;
  const p = stworzPrzedmiot(wybrany, ogranicz(Math.round(stopien), 1, rangaPoziomu(postac.poziom) + 1), jakosc, typeof zestaw === "string" && Object.hasOwn(ZESTAWY, zestaw) ? zestaw : undefined);
  if (hart > 0) p.hart = Math.round(ogranicz(hart, 0, 9));
  if (p.moc && typeof moc === "string" && Object.hasOwn(MOCE, moc)) p.moc = moc;
  p.podarowany = true;
  return p;
}
function przyjmijDar(o, d) {
  const klucz = `${o.nr}:${d.id}`;
  if (przyjete.has(klucz)) return true;
  if (odlozonaPostac) return false;
  if (Array.isArray(d.p)) {
    const p = plecakPelny() ? null : odkujDar(d.p);
    if (!p) { if (plecakPelny()) dziennik(`🎁 ${o.imie} chce ci coś dać, ale masz pełny plecak.`, "#ff9a8a"); return false; }
    postac.plecak.push(p); oglos(`🎁 Podarunek od: ${o.imie}`, tytulPrzedmiotu(p)); dziennik(`🎁 ${o.imie} daje ci: ${tytulPrzedmiotu(p)}`, "#a8ffb8");
  } else if (Number.isInteger(d.zl) && d.zl > 0 && d.zl <= 1e7) { postac.zloto += d.zl; dziennik(`🎁 ${o.imie} daje ci ${liczba(d.zl)} zł`, "#a8ffb8"); }
  else if (Array.isArray(d.m) && typeof d.m[0] === "string" && Object.hasOwn(MATERIALY, d.m[0]) && Number.isInteger(d.m[1]) && d.m[1] > 0 && d.m[1] <= 1000) { dodajMaterial(d.m[0], d.m[1]); dziennik(`🎁 ${o.imie} daje ci: ${MATERIALY[d.m[0]].nazwa} ×${d.m[1]}`, "#a8ffb8"); }
  else return false;
  przyjete.add(klucz); zagrajDzwiek("skrzynia"); zapiszGre();
  return true;
}
function rysujPodarunki(nr) {
  const o = wspolna.osoby.get(nr), po = () => odswiezWspolna(), rzeczy = postac.plecak.filter(mogeDarowac), wroc = guzik("Wróć", () => { daruje = null; po(); });
  if (!o) { daruje = null; return [wroc]; }
  const kwoty = [...new Set([100, 1000, Math.floor(postac.zloto / 4)])].filter((x) => x > 0 && x <= postac.zloto && x <= 1e7), mat = Object.entries(postac.materialy).filter(([id, ile]) => ile > 0 && MATERIALY[id]);
  return [el("h3", `🎁 Podarunek dla: ${o.imie}`), el("p", "Sprzęt dopasuje się do klasy i poziomu osoby, która go dostanie, a jego premie wylosują się na nowo. Podarowanej rzeczy nie można oddać dalej.", "ciche"), wroc,
    el("h3", "Złoto"), kwoty.length ? el("div", "", "wybor", kwoty.map((x) => guzik(`${liczba(x)} zł`, () => { wyslijDar(nr, { zloto: x }); po(); }))) : el("p", "Nie masz złota.", "ciche"),
    el("h3", "Materiały"), mat.length ? el("div", "", "wybor", mat.map(([id, ile]) => guzik(`${MATERIALY[id].ikona} ${MATERIALY[id].nazwa} ×${Math.min(10, ile)}`, () => { wyslijDar(nr, { material: id, ile: Math.min(10, postac.materialy[id]) }); po(); }))) : el("p", "Nie masz materiałów.", "ciche"),
    el("h3", "Sprzęt z plecaka"), rzeczy.length ? el("div", "", "kafle", rzeczy.map((p) => el("div", "", "kafel", [kartaRzeczy(p), guzik("Podaruj", () => { wyslijDar(nr, { sprzet: p }); po(); })]))) : el("p", "Nie masz nic do oddania. Rzeczy zablokowanych, podarowanych i z runami nie można przekazać.", "ciche")];
}
