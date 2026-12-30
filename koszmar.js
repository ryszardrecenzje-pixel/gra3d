// Koszmar: trudność bez końca dla każdego lochu, cechy wrogów oraz łowy na tytanów. Otwiera się po ukończeniu Tronu Ciszy.
// postac.koszmar: najwyższy pokonany. wybranyKoszmar: wybrany przy bramie (0 to zwykła gra). koszmary: rekord każdego lochu.

const KOSZMAR = { poziom: 50, coPoziom: 5, sila: 1.7, drugaCecha: 10, szansaCechy: 0.5, skok: 0.5, epickie: 8, szybko: [[12, 12], [20, 8], [35, 4]] }; // skok: kto kończy z taką częścią życia, awansuje o dwa stopnie; szybko: [sekundy walki z bossem, o tyle stopni awans], żeby silna postać od razu trafiła na swój Koszmar

// Cechy wrogów działają w walka.js.
const CECHY = {
  wsciekly: { ikona: "😡", nazwa: "Wściekły", opis: "z każdą sekundą walki bije mocniej" },
  krwiopijca: { ikona: "🦇", nazwa: "Krwiopijca", opis: "gdy cię zrani, odzyskuje część życia" },
  kamienny: { ikona: "🪨", nazwa: "Kamienny", opis: "dostaje o 35% mniej od ciosów, które nie trafiają w jego słabość" },
  msciwy: { ikona: "💣", nazwa: "Mściwy", opis: "po śmierci wybucha: uciekaj z czerwonego pola" },
  zywotny: { ikona: "🌱", nazwa: "Żywotny", opis: "co sekundę odzyskuje 1% życia, a boss 0,3%" },
  kolczasty: { ikona: "🌵", nazwa: "Kolczasty", opis: "twoje trafienia lekko cię ranią" },
};
const maCeche = (w, id) => Boolean(w.cechy?.includes(id));
const ikonyCech = (w) => (w.cechy || []).map((id) => CECHY[id].ikona).join("");

const koszmarOtwarty = () => przeszedl("tron");
const sugerowanyKoszmar = () => Math.max(1, Math.floor((postac.poziom - KOSZMAR.poziom) / KOSZMAR.coPoziom) + 1);
const maksKoszmar = () => (koszmarOtwarty() ? Math.max(postac.koszmar + 1, sugerowanyKoszmar()) : 0);
const poziomKoszmaru = (n) => KOSZMAR.poziom + (n - 1) * KOSZMAR.coPoziom;
// Koszmar nigdy nie osłabia lochu: wrogowie mają co najmniej taki poziom, jak w zwykłej wersji.
const poziomLochuWKoszmarze = (id, n) => (n ? Math.max(poziomKoszmaru(n), poziomLochu(id)) : poziomLochu(id));

function losujCechy(id, boss) {
  if (PRZECIWNICY[id].cechy) return PRZECIWNICY[id].cechy;
  if (!wyprawa?.koszmar || !boss && Math.random() >= KOSZMAR.szansaCechy) return [];
  const lista = Object.keys(CECHY), pierwsza = losowy(lista);
  return boss && wyprawa.koszmar >= KOSZMAR.drugaCecha ? [pierwsza, losowy(lista.filter((x) => x !== pierwsza))] : [pierwsza];
}
// O ile stopni awansuje postać: liczy się, jak szybko padł boss i ile życia jej zostało. Kompani z sieci się nie liczą.
function awansKoszmaru(czas, zycie) { return Math.max(1 + (zycie >= KOSZMAR.skok ? 1 : 0), wyprawa?.wspolny ? 0 : KOSZMAR.szybko.find(([s]) => czas <= s)?.[1] || 0); }
// Rany od cech bolą, ale nigdy nie zabijają.
function ranaOdCechy(czesc) { bohater.zycie = Math.max(1, bohater.zycie - maksZycie() * czesc); }

function ukonczKoszmar() {
  const n = wyprawa.koszmar, awans = awansKoszmaru(wyprawa.czasBossa ?? 999, bohater.zycie / maksZycie()), przed = maksKoszmar();
  postac.koszmary[wyprawa.loch] = Math.max(postac.koszmary[wyprawa.loch] || 0, n);
  postac.koszmar = Math.max(postac.koszmar, n + awans - 1);
  postac.tropy++;
  dziennik(`Znajdujesz trop tytana. Masz: ${postac.tropy}`, "#ffd86a");
  if (n >= KOSZMAR.epickie) polozLup({ x: 0, z: -4 }, { sprzet: losowyLup(poziomWyprawy(), wyprawa.loch, n % 10 ? "epicki" : zaWyczyn("koszmar-" + n), 2) });
  if (maksKoszmar() > przed) dziennik(`Otwiera się Koszmar ${maksKoszmar()}!${awans > 1 ? ` Poszło tak dobrze, że awansujesz o ${awans} stopni naraz.` : ""}`, "#ff9ab0");
}
// Wybór trudności przy bramie lochu.
function wyborKoszmaru(id) {
  if (!koszmarOtwarty()) return null;
  const n = Math.min(postac.wybranyKoszmar, maksKoszmar()), maks = maksKoszmar(), zalecany = Math.min(maks, sugerowanyKoszmar());
  const b2 = (tekst, ile, wyl) => { const g = guzik(tekst, () => { postac.wybranyKoszmar = ogranicz(ile, 0, maks); zapiszGre(); rozmowaBrama(id); }, wyl); g.setAttribute("aria-pressed", ile === n); return g; };
  return el("div", "", "", [el("div", "", "wybor", [b2("Zwykła trudność", 0), b2("−", n - 1, !n), el("strong", n ? `😈 Koszmar ${n}` : "Koszmar wyłączony"), b2("+", n + 1, n >= maks), b2(`Dla ciebie: ${zalecany}`, zalecany), b2(`Najwyższy: ${maks}`, maks)]),
    el("p", n ? `Wrogowie mają od ${poziomLochuWKoszmarze(id, n)}. poziomu i dodatkowe cechy. Rekord tego lochu: ${postac.koszmary[id] || "brak"}. Za ukończenie dostajesz trop tytana.` : "Koszmar nie ma końca: im szybciej pokonasz bossa, tym więcej stopni otworzysz naraz. Daje lepsze łupy i tropy tytanów. Każdy loch jest wtedy wyzwaniem, także pierwszy.", "ciche")]);
}

// ---------- Tytani ----------

// postac.tropy: zebrane tropy. postac.tytani: ile razy pokonano każdego. postac.relikwie: relikwie, które działają.
const LOWY = { tropy: 3, maksRelikwii: 2, wzrost: 0.25, coWygrana: 4, sila: 3 }; // wygrana kosztuje tropy, a tytan wraca o coWygrana stopni koszmaru silniejszy
const TYTANI = {
  tytanGor: { koszmar: 2, relikwia: { ikona: "🪨", nazwa: "Serce góry", premie: { zycieProc: 0.15, pancerz: 0.03 } }, opis: "Śpi pod pasmem gór, które uważa za kołdrę." },
  matkaRojow: { koszmar: 5, relikwia: { ikona: "🦂", nazwa: "Żądło matki", premie: { zatrucie: 0.08, mocTrucizny: 0.3, obrazenia: 0.05 } }, opis: "Jej dzieci zjadły już trzy królestwa." },
  lewiatan: { koszmar: 8, relikwia: { ikona: "🌊", nazwa: "Łza lewiatana", premie: { energia: 30, obrazenia: 0.1 } }, opis: "Morze to tylko miejsce, w którym się chowa." },
  olbrzymPopiolow: { koszmar: 11, relikwia: { ikona: "🌋", nazwa: "Węgiel świata", premie: { obrazenia: 0.2, kolce: 0.15 } }, opis: "Tam, gdzie usiądzie, powstaje wulkan." },
  wszechwidzacy: { koszmar: 14, relikwia: { ikona: "👁️", nazwa: "Trzecia powieka", premie: { krytyk: 0.1, mnoznikKrytyka: 0.3 } }, opis: "Widzi twój następny ruch. Ten po nim też." },
  jezdziecKonca: { koszmar: 18, relikwia: { ikona: "⌛", nazwa: "Klepsydra końca", premie: { wampiryzm: 0.05, obrazenia: 0.12, zycieProc: 0.08 } }, opis: "Przyjeżdża ostatni. Zawsze punktualnie." },
};
const LEGOWISKA = { tytanGor: "lodowiec", matkaRojow: "jaskinia", lewiatan: "swiatynia", olbrzymPopiolow: "kuznia", wszechwidzacy: "pustka", jezdziecKonca: "tron" };
const koszmarTytana = (id) => TYTANI[id].koszmar + (postac.tytani[id] || 0) * LOWY.coWygrana;
const silaRelikwii = (id) => (postac.tytani[id] ? 1 + (postac.tytani[id] - 1) * LOWY.wzrost : 0);
ZRODLA_PREMII.push((dodaj) => postac.relikwie.forEach((id) => dodaj(TYTANI[id].relikwia.premie, silaRelikwii(id))));

function zacznijLowy(id) {
  if (postac.tropy < LOWY.tropy) return;
  zamknijOkno();
  zacznijWyprawe({ loch: LEGOWISKA[id], rozmiar: 2, tytan: id, koszmar: koszmarTytana(id) });
  oglos(PRZECIWNICY[id].nazwa, TYTANI[id].opis);
}
function pokonanyTytan() {
  const id = wyprawa.tytan, { relikwia } = TYTANI[id];
  postac.tropy -= LOWY.tropy;
  postac.tytani[id] = (postac.tytani[id] || 0) + 1;
  if (postac.tytani[id] === 1 && postac.relikwie.length < LOWY.maksRelikwii) postac.relikwie.push(id);
  przeliczPostac();
  oglos(`${relikwia.ikona} ${relikwia.nazwa}`, postac.tytani[id] > 1 ? `Relikwia rośnie w siłę: stopień ${postac.tytani[id]}.` : "Zdobywasz relikwię tytana!");
  zagrajDzwiek("zwyciestwo"); sprawdzOsiagniecia(); zapiszGre();
}
function przelaczRelikwie(id) {
  postac.relikwie = postac.relikwie.includes(id) ? postac.relikwie.filter((x) => x !== id) : [...postac.relikwie, id].slice(-LOWY.maksRelikwii);
  przeliczPostac(); zapiszGre();
}
const kafleTytanow = () => (koszmarOtwarty() ? [el("p", `👣 Tropy tytanów: ${postac.tropy}. Wygrane polowanie kosztuje ${LOWY.tropy}, przegrane nic. Tropy zostają po lochach ukończonych w Koszmarze. Działają najwyżej ${LOWY.maksRelikwii} relikwie.`), el("div", "", "kafle", Object.entries(TYTANI).map(([id, { relikwia, opis }]) => {
  const ile = postac.tytani[id] || 0, poziom = poziomKoszmaru(koszmarTytana(id)), wz = PRZECIWNICY[id], dziala = postac.relikwie.includes(id);
  return kafelPrzepisu(`${wz.nazwa}${ile ? `, pokonany ${ile}×` : ""}`, [opis, `Poziom ${poziom}. Słabości: ${wz.slabosc.map((z) => ZYWIOLY[z]).join(", ")}`, ...wz.cechy.map((x) => `${CECHY[x].ikona} ${CECHY[x].nazwa}: ${CECHY[x].opis}`), `${relikwia.ikona} ${relikwia.nazwa}${ile ? `, stopień ${ile}` : ""}: ${opisRodzajow(Object.fromEntries(Object.entries(relikwia.premie).map(([r, x]) => [r, x * (silaRelikwii(id) || 1)])))}`], null, 1,
    [guzik("Zapoluj", () => zacznijLowy(id), postac.tropy < LOWY.tropy), ile ? guzik(dziala ? "Zdejmij relikwię" : "Włącz relikwię", () => { przelaczRelikwie(id); rozmowaWrozbita(); }) : null].filter(Boolean), dziala);
}))] : [el("p", `🔒 Tytani i Koszmar czekają za lochem „${LOCHY.tron.nazwa}”.`, "ostrzezenie")]);
