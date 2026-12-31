// Dom, który coś daje: gotowanie na piecu, stół warsztatowy i alembik, meble zdobywane z bossów oraz goście z prośbami. Samo wnętrze: wnetrze-domu.js.
// postac.dom.gosc: { id, prosba, ile, dzien, gotowe }, postac.dom.goscie: ilu gości już zadowolonych.

// ---------- Kuchnia ----------

// Działa tylko jeden posiłek naraz. Domowy trzyma dwa razy dłużej niż ten z karczmy.
const POSILKI = {
  posilek: { ikona: "🍲", nazwa: "Ciepły posiłek", opis: "Życie +15%", premie: { zycieProc: 0.15 } },
  zupaRybna: { ikona: "🥣", nazwa: "Zupa rybna", opis: "Życie +20%", premie: { zycieProc: 0.2 }, koszt: { ryba: 1, ziele: 4 } },
  pieczen: { ikona: "🍖", nazwa: "Pieczeń myśliwego", opis: "Obrażenia +6% i życie +8%", premie: { obrazenia: 0.06, zycieProc: 0.08 }, koszt: { skora: 6, ziele: 5 } },
  herbata: { ikona: "🫖", nazwa: "Herbata z nocnych kwiatów", opis: "Energia +20 i szansa na trafienie krytyczne +3%", premie: { energia: 20, krytyk: 0.03 }, koszt: { kwiatNocy: 2, ziele: 4 } },
  szarlotka: { ikona: "🥧", nazwa: "Placek na szczęście", opis: "Zdobycz +25%", premie: { zdobycz: 0.25 }, koszt: { ziele: 8, krysztal: 3 } },
  uczta: { ikona: "🍱", nazwa: "Złota uczta", opis: "Życie +15%, obrażenia +8% i zdobycz +15%", premie: { zycieProc: 0.15, obrazenia: 0.08, zdobycz: 0.15 }, koszt: { zlotaRyba: 1, kwiatNocy: 2, ziele: 6 } },
};
const CZAS_POSILKU = 1200;
const jestPosilkiem = (id) => Object.hasOwn(POSILKI, id);
function zjedz(id, czas = CZAS_ELIKSIRU) {
  postac.wypite = [...postac.wypite.filter((w) => !jestPosilkiem(w.id)), { id, zostalo: czas }];
  przeliczPostac(); ulecz(maksZycie()); zagrajDzwiek("leczenie"); zapiszGre();
}
function rozmowaKuchni() {
  const teraz = postac.wypite.find((w) => jestPosilkiem(w.id));
  pokazRozmowe("🍳 Kuchnia", [teraz ? `Działa: ${POSILKI[teraz.id].nazwa.toLowerCase()}, jeszcze ${Math.ceil(teraz.zostalo / 60)} min.` : `Coś by się zjadło. Domowy posiłek działa ${czasPosilku() / 60} minut, a nowy zastępuje poprzedni.`,
    el("div", "", "kafle", Object.entries(POSILKI).filter(([, x]) => x.koszt).map(([id, x]) => kafelPrzepisu(`${x.ikona} ${x.nazwa}`, x.opis, x.koszt, 0, [guzik("Ugotuj i zjedz", () => { if (!maMaterialy(x.koszt)) return; zaplac(x.koszt); zjedz(id, czasPosilku()); rozmowaKuchni(); }, !maMaterialy(x.koszt), "glowny")], teraz?.id === id)))], []);
}

// ---------- Meble, których się używa, i zdobycze ----------
const UZYCIE_MEBLA = { piec: ["🍳 Gotuj", () => rozmowaKuchni()], warsztat: ["🔨 Pracuj przy stole", () => rozmowaKowal("dom")], alembik: ["⚗️ Warz mikstury", () => rozmowaZielarka()] };
// zBossa: z którego lochu. Takiego mebla nie da się kupić.
const zdobyczny = (ikona, nazwa, zBossa, urok, r, buduj, sciana) => ({ ikona, nazwa, zBossa, urok, r, buduj, cena: Infinity, od: 1, ...(sciana ? { sciana: true } : {}) });
Object.assign(MEBLE, {
  warsztat: { ikona: "🛠️", nazwa: "Stół warsztatowy", cena: 900, urok: 4, r: 0.85, od: 2, buduj: (b2, s) => { nogiMebla(b2, 0.7, 0.3, 0.8); b2.dodaj(kostka(1.6, 0.12, 0.8), DREWNO_MEBLI, [0, 0.84, 0]).dodaj(kostka(0.42, 0.1, 0.2), "#5a5e6a", [-0.4, 1.12, 0]).dodaj(kostka(0.2, 0.16, 0.16), "#4a4e5a", [-0.4, 1, 0]).dodaj(walec(0.03, 0.03, 0.5, 8), DREWNO_CIEMNE, [0.25, 0.94, 0.1], [0, 0.4, Math.PI / 2]).dodaj(kostka(0.12, 0.12, 0.24), "#8a909c", [0.48, 0.96, 0.02], [0, 0.4, 0]).dodaj(kostka(1.6, 0.8, 0.06), DREWNO_CIEMNE, [0, 1.3, -0.36]); for (const [x, k] of [[-0.5, "#9aa2b0"], [-0.15, "#b0b8c4"], [0.2, "#9aa2b0"], [0.55, "#c9973a"]]) b2.dodaj(kostka(0.06, 0.42, 0.04), k, [x, 1.35, -0.31]); s.dodaj(kula(0.05), "#ffd27a", [0.7, 1.02, -0.2]); } },
  alembik: { ikona: "⚗️", nazwa: "Alembik", cena: 1100, urok: 5, r: 0.7, od: 3, buduj: (b2, s) => { nogiMebla(b2, 0.5, 0.28, 0.72); b2.dodaj(kostka(1.2, 0.1, 0.72), DREWNO_MEBLI, [0, 0.76, 0]).dodaj(toczony([[0, 0], [0.2, 0.02], [0.24, 0.16], [0.1, 0.36], [0.06, 0.5], [0, 0.5]], 20), "#c07a4a", [-0.28, 0.82, 0]).dodaj(obly([[-0.28, 1.3, 0, 0.05], [0, 1.42, 0, 0.035], [0.26, 1.12, 0, 0.02]], 8), "#c07a4a"); s.dodaj(toczony([[0, 0], [0.13, 0.02], [0.15, 0.14], [0.05, 0.26], [0, 0.26]], 18), "#8af0a0", [0.28, 0.82, 0]).dodaj(toczony([[0, 0], [0.07, 0.01], [0.07, 0.15], [0.03, 0.2], [0, 0.2]], 14), "#c08aff", [0.05, 0.82, 0.22]); } },
  swiecznikKrypty: zdobyczny("💀", "Świecznik z krypty", "krypta", 8, 0.4, (b2, s) => { b2.dodaj(toczony([[0, 0], [0.3, 0], [0.26, 0.08], [0.06, 0.16], [0.05, 1.3], [0, 1.32]], 16), "#4a4458").dodaj(kula(0.17), KOSC, [0, 0.62, 0.05], [], [0.9, 1.05, 1]).dodaj(kolko(0.36, 0.035, Math.PI * 2, 24), "#4a4458", [0, 1.28, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 5; i++) { const x = Math.sin(i * 1.257) * 0.36, z = Math.cos(i * 1.257) * 0.36; b2.dodaj(walec(0.045, 0.05, 0.2, 10), "#f4ecd8", [x, 1.4, z]); plomyk(s, x, 1.5, z, 0.8); } }),
  lampionJedwabny: zdobyczny("🕸️", "Lampion z pajęczego jedwabiu", "jaskinia", 8, 0.4, (b2, s) => { b2.dodaj(walec(0.24, 0.3, 0.08, 16), "#5a4a6a", [0, 0.04, 0]).dodaj(obly([[0, 0.05, 0, 0.04], [0.1, 0.9, 0, 0.035], [0, 1.65, 0, 0.03], [-0.25, 1.75, 0, 0.02]], 8), "#5a4a6a"); s.dodaj(toczony([[0, 0], [0.16, 0.08], [0.24, 0.3], [0.16, 0.52], [0, 0.58]], 18), "#f0e4ff", [-0.25, 1.12, 0]); for (let i = 0; i < 6; i++) b2.dodaj(kolko(0.245, 0.008, Math.PI * 2, 20), "#cfc4e0", [-0.25, 1.41, 0], [0, i * 0.52, 0], [1, 1.18, 1]); }),
  misaPerlowa: zdobyczny("🫧", "Perłowa misa", "swiatynia", 9, 0.55, (b2, s) => { b2.dodaj(toczony([[0, 0], [0.32, 0], [0.28, 0.1], [0.1, 0.2], [0.12, 0.62], [0.5, 0.82], [0.54, 0.94], [0.46, 0.92], [0, 0.78]], 28), "#d8e8ec"); s.dodaj(walec(0.44, 0.44, 0.02, 28), "#7fd8f0", [0, 0.88, 0]); for (const [x, z, r] of [[0, 0, 0.14], [0.2, 0.1, 0.08], [-0.16, 0.16, 0.07], [0.05, -0.22, 0.09]]) b2.dodaj(kula(r), "#fbf4ff", [x, 0.92, z]); }),
  zarnik: zdobyczny("♨️", "Żarnik mistrza kuźni", "kuznia", 10, 0.55, (b2, s) => { b2.dodaj(toczony([[0, 0.3], [0.3, 0.34], [0.48, 0.6], [0.5, 0.7], [0.42, 0.68], [0, 0.5]], 24), "#4a4048"); for (let i = 0; i < 3; i++) b2.dodaj(obly([[Math.sin(i * 2.09) * 0.42, 0, Math.cos(i * 2.09) * 0.42, 0.03], [Math.sin(i * 2.09) * 0.3, 0.42, Math.cos(i * 2.09) * 0.3, 0.04]], 7), "#6a5a50"); for (let i = 0; i < 9; i++) s.dodaj(glaz(0.11, i, 1), i % 2 ? "#ff7a2c" : "#ffb04a", [Math.sin(i * 2.4) * 0.26, 0.64 + (i % 3) * 0.04, Math.cos(i * 2.4) * 0.26]); plomyk(s, 0, 0.72, 0, 2.2); }),
  smoczyLeb: zdobyczny("🐲", "Smoczy łeb", "twierdza", 14, 0.45, (b2, s) => { b2.dodaj(plyta([[-0.42, 0.45], [0.42, 0.45], [0.36, -0.2], [0, -0.55], [-0.36, -0.2]], 0.08), DREWNO_MEBLI, [0, 1.4, 0]).dodaj(kula(0.26), "#a8322c", [0, 1.45, 0.16], [], [0.95, 0.9, 1]).dodaj(kula(0.18), "#a8322c", [0, 1.36, 0.42], [], [0.85, 0.7, 1.3]).dodaj(kula(0.14), "#d8a070", [0, 1.27, 0.38], [], [0.9, 0.45, 1.25]); for (const x of [-1, 1]) { b2.dodaj(obly([[x * 0.12, 1.62, 0.1, 0.055], [x * 0.24, 1.84, 0, 0.04], [x * 0.2, 2.02, -0.02, 0.008]], 8), "#e8dcc0").dodaj(kula(0.025), "#3a1a18", [x * 0.06, 1.42, 0.65]); s.dodaj(kula(0.045), "#ffd24a", [x * 0.15, 1.53, 0.34]); } }, true),
  rzezbaLodowa: zdobyczny("❄️", "Rzeźba z wiecznego lodu", "lodowiec", 11, 0.5, (b2, s) => { b2.dodaj(walec(0.42, 0.48, 0.3, 8), "#c8d8e4", [0, 0.15, 0]); s.dodaj(obly([[0, 0.3, 0, 0.2], [0.12, 0.7, 0, 0.16], [-0.04, 1.1, 0, 0.12], [0.1, 1.42, 0.05, 0.07], [0.28, 1.46, 0.08, 0.02]], 10), "#a8e4ff").dodaj(plyta([[0, 0], [-0.5, 0.42], [-0.34, -0.06], [-0.42, -0.3]], 0.04), "#d0f4ff", [-0.05, 1.02, -0.05]).dodaj(plyta([[0, 0], [0.5, 0.42], [0.34, -0.06], [0.42, -0.3]], 0.04), "#d0f4ff", [0.05, 1.02, -0.05]); }),
  globus: zdobyczny("🌐", "Globus głosów", "biblioteka", 11, 0.5, (b2, s) => { nogiMebla(b2, 0.24, 0.24, 0.5); b2.dodaj(walec(0.36, 0.36, 0.06, 24), DREWNO_MEBLI, [0, 0.52, 0]).dodaj(kolko(0.42, 0.025, Math.PI * 2, 28), ZLOTO, [0, 0.98, 0], [0, 0, 0.4]); s.dodaj(kula(0.34), "#5a8ac8", [0, 0.98, 0]); for (const [x, y, z, r] of [[0.2, 0.12, 0.2, 0.15], [-0.18, 0.18, 0.18, 0.13], [0.02, -0.18, 0.24, 0.14], [-0.2, -0.05, -0.2, 0.16], [0.24, -0.1, -0.12, 0.14]]) b2.dodaj(kula(r, 1), "#8fb06a", [x, 0.98 + y, z], [], [1, 0.8, 1]); }),
  wahadlo: zdobyczny("⚙️", "Zegar bez wskazówek", "zegar", 13, 0.5, (b2) => { b2.dodaj(kostka(0.8, 0.14, 0.5), DREWNO_CIEMNE, [0, 0.07, 0]).dodaj(kolko(0.5, 0.08, Math.PI * 2, 28), ZLOTO, [0, 1.1, 0]).dodaj(kostka(0.1, 0.55, 0.1), ZLOTO, [0, 0.36, 0]); for (let i = 0; i < 12; i++) b2.dodaj(kostka(0.12, 0.14, 0.12), "#c9973a", [Math.sin(i * 0.5236) * 0.6, 1.1 + Math.cos(i * 0.5236) * 0.6, 0], [0, 0, -i * 0.5236]); b2.dodaj(kolko(0.24, 0.05, Math.PI * 2, 20), "#a87a3a", [0.12, 1.18, 0.1]).dodaj(kolko(0.16, 0.045, Math.PI * 2, 18), "#d8b060", [-0.16, 0.98, 0.12]); }),
  modelNieba: zdobyczny("🪐", "Model nieba", "korona", 16, 0.65, (b2, s) => { b2.dodaj(toczony([[0, 0], [0.4, 0], [0.32, 0.1], [0.07, 0.2], [0.05, 1], [0, 1]], 20), "#5a5088"); s.dodaj(kula(0.2), "#ffd860", [0, 1.18, 0]); for (const [r, a, k, q, m] of [[0.36, 0.3, "#c8a0ff", 0.4, 0.07], [0.52, -0.25, "#7fd0ff", 2.4, 0.09], [0.66, 0.12, "#ff9a7a", 4.5, 0.08]]) { b2.dodaj(kolko(r, 0.012, Math.PI * 2, 32), ZLOTO, [0, 1.18, 0], [Math.PI / 2 + a, 0, 0]); s.dodaj(kula(m), k, [Math.cos(q) * r, 1.18 - Math.sin(q) * r * Math.sin(a), Math.sin(q) * r * Math.cos(a)]); } }),
  dzwonGlebi: zdobyczny("🔔", "Dzwon z Głębi", "tafla", 16, 0.7, (b2) => { for (const x of [-0.6, 0.6]) b2.dodaj(kostka(0.14, 1.7, 0.14), DREWNO_CIEMNE, [x, 0.85, 0]).dodaj(kostka(0.2, 0.1, 0.7), DREWNO_CIEMNE, [x, 0.05, 0]); b2.dodaj(kostka(1.5, 0.14, 0.18), DREWNO_CIEMNE, [0, 1.72, 0]).dodaj(toczony([[0, 0.78], [0.14, 0.76], [0.24, 0.6], [0.28, 0.25], [0.42, 0], [0.36, 0], [0.2, 0.3], [0, 0.6]], 28), "#5aa8a0", [0, 0.82, 0]).dodaj(kula(0.09), "#3a6a68", [0, 0.8, 0]); }),
});
const mamMebel = (co) => Boolean(postac.dom.schowek?.[co] || postac.dom.meble?.some((m) => m.co === co));
const zdobycze = () => Object.keys(MEBLE).filter((co) => MEBLE[co].zBossa);
function dajMebel(co) {
  postac.dom.schowek = { ...postac.dom.schowek, [co]: (postac.dom.schowek?.[co] || 0) + 1 };
  oglos(`${MEBLE[co].ikona} Mebel: ${MEBLE[co].nazwa}`, mamDom() ? "Czeka w schowku domu." : "Będzie czekać w schowku, aż kupisz dom.");
}
// Boss lochu oddaje swój mebel z szansą 1 do 4, dopóki gracz go nie ma.
function zdobyczMebla(loch) { const co = zdobycze().find((x) => MEBLE[x].zBossa === loch); if (co && !odlozonaPostac && !mamMebel(co) && Math.random() < 0.25) dajMebel(co); }

// ---------- Goście ----------

const GOSCIE = {
  cyrulik: { nazwa: "Cyrulik Bonifacy", wyglad: ["czlowiek", { szer: 5.4, wlosy: "#4a3020", broda: "#4a3020", tunika: "#8a4a6a", brzuch: "#f0e4d0" }], wita: "„Jaki porządek! U mnie w domu mieszkają głównie nożyczki.”", dzieki: "„Do zobaczenia. I niech ktoś w końcu przytnie tę grzywkę.”" },
  wdowa: { nazwa: "Wdowa Kunegunda", wyglad: ["czlowiek", { kobieta: true, szer: 5, szata: true, wlosy: "#d0ccd8", tunika: "#4a4a68", obszycie: "#c8a0e0" }], wita: "„Przyszłam tylko na chwilę. Czyli do wieczora.”", dzieki: "„Złote serce. Mój nieboszczyk też miał, ale w zębie.”" },
  bard: { nazwa: "Bard Lutosław", wyglad: ["czlowiek", { szer: 4.8, wlosy: "#c09040", tunika: "#3a7a8a", obszycie: "#ffd860", glowa: "kapelusz", czapka: "#a83a4a" }], wita: "„Piszę balladę o tym domu. Na razie mam tytuł i duży apetyt.”", dzieki: "„Dodam ci zwrotkę. Rymuje się z „heros”, prawie.”" },
  uczona: { nazwa: "Uczona Hermina", wyglad: ["czlowiek", { kobieta: true, szer: 4.7, szata: true, wlosy: "#6a3a2a", tunika: "#5a6a3a", obszycie: "#e8dcb0", bron: "kostur" }], wita: "„Badam wpływ wygodnych foteli na postęp nauki. Wyniki są obiecujące.”", dzieki: "„Wspaniale. Zapiszę cię w przypisach, a tam czyta się najchętniej.”" },
  zeglarz: { nazwa: "Stary żeglarz Borys", wyglad: ["czlowiek", { szer: 6, wlosy: "#e8e4ea", broda: "#e8e4ea", tunika: "#2f4a6a", brzuch: "#d8d0c0" }], wita: "„Podłoga się nie buja. Podejrzane, ale przyjemne.”", dzieki: "„Pomyślnych wiatrów! W kominie też.”" },
};
// Co gość może chcieć: przynieść materiał albo coś zrobić (rodzaj z sezonowo). od: od którego poziomu.
const PROSBY = [
  { material: "ziele", ile: 12, od: 1, tekst: "Potrzebuję ziół na napar. Dużego naparu." }, { material: "skora", ile: 14, od: 1, tekst: "Szukam skór na nowe buty. Dla całej rodziny." }, { material: "ruda", ile: 14, od: 3, tekst: "Kowal nie chce mi sprzedać rudy, bo mówi, że ją zjem." },
  { material: "ryba", ile: 3, od: 5, tekst: "Śni mi się ryba. Trzy ryby. Pomożesz?" }, { material: "krysztal", ile: 10, od: 8, tekst: "Kryształy ładnie dzwonią. Zbieram na całą gamę." }, { material: "kwiatNocy", ile: 3, od: 15, tekst: "Nocne kwiaty pachną jak dom mojej babci." },
  { zrob: "wrog", ile: 40, od: 1, nazwa: "Pokonaj wrogów", tekst: "Na drogach jest niebezpiecznie. Mógłby ktoś coś z tym zrobić?" }, { zrob: "elita", ile: 3, od: 5, nazwa: "Pokonaj elity", tekst: "Herszty pobierają myto za myto. To już przesada." },
  { zrob: "loch", ile: 1, od: 5, nazwa: "Przejdź loch", tekst: "Opowiedz mi o lochu. Ale takim, z którego dopiero wrócisz." }, { zrob: "boss", ile: 2, od: 8, nazwa: "Pokonaj bossów", tekst: "W karczmie nikt mi nie wierzy, że znam kogoś, kto bije bossów." },
];
const UROK_DLA_GOSCI = 8;
// Najwyżej jeden nowy gość dziennie, a niezałatwiona prośba czeka.
function zaprosGoscia() {
  if (odtracony()) return; // do odmieńca nikt nie przychodzi
  const d = postac.dom, dzis = dzisiaj();
  if (d.gosc && (!d.gosc.gotowe || d.gosc.dzien === dzis) || urokDomu() < UROK_DLA_GOSCI) return;
  const mozliwe = PROSBY.map((x, i) => i).filter((i) => PROSBY[i].od <= postac.poziom);
  d.gosc = { id: losowy(Object.keys(GOSCIE).filter((id) => id !== d.gosc?.id && !mieszka(id))), prosba: losowy(mozliwe), ile: 0, dzien: dzis, gotowe: false };
}
const prosbaGosciaDomu = () => { const g = postac.dom.gosc; return g && !g.gotowe && GOSCIE[g.id] && PROSBY[g.prosba] ? PROSBY[g.prosba] : null; };
// Woła to sezonowo, tak jak przy zadaniach frakcji i gildii.
function goscinnie(rodzaj, ile) {
  const x = postac?.dom?.gosc && prosbaGosciaDomu();
  if (!x || x.zrob !== rodzaj || postac.dom.gosc.ile >= x.ile) return;
  postac.dom.gosc.ile = Math.min(x.ile, postac.dom.gosc.ile + ile);
  if (postac.dom.gosc.ile >= x.ile) dziennik(`🏡 Prośba spełniona. ${GOSCIE[postac.dom.gosc.id].nazwa} czeka u ciebie w domu.`, "#ffd86a");
}
function posadzGoscia() {
  zaprosGoscia();
  if (!prosbaGosciaDomu()) return;
  const { id } = postac.dom.gosc, g = GOSCIE[id], [x, z] = [[-2.4, 1.9], [2.2, 2.6], [-3.4, 0.6], [1.4, -1.4], [-1.2, -1.6], [3.6, 1.8]].find(([a, q]) => wolneMiejsce(a, q, 0.5)) || [-2.4, 1.9], model = zbudujModel("gosc-" + id, g.wyglad, 1.1), obrot = Math.atan2(-x, 1.6 - z);
  model.grupa.position.set(x, 0, z); model.grupa.rotation.y = obrot; miejsce.grupa.add(model.grupa);
  miejsce.npc.push({ id: "gosc", nazwa: g.nazwa, rola: "Gość", x, z, y: 0, model, obrot, otworz: rozmowaGoscia });
}
function ruszGoscia(dt) {
  for (const n of miejsce.npc) { if (n.lokator) continue; const g = n.model.grupa; g.rotation.y += roznicaKatow(odleglosc(n, bohater) < 5 ? katDo(n, bohater) : n.obrot, g.rotation.y) * Math.min(1, dt * 5); ruszModel(n.model, { t: czasGry, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 }); }
}
const nagrodaGoscia = () => { const k = maCharakter("Salon") ? 1.3 : 1; return { zloto: Math.round((150 + postac.poziom * 28) * k), doswiadczenie: Math.round(progPoziomu(postac.poziom) * 0.22 * k) }; };
function rozmowaGoscia() {
  const x = prosbaGosciaDomu(), g = GOSCIE[postac.dom.gosc.id], n = nagrodaGoscia();
  if (!x) return zamknijOkno();
  const mam = x.material ? Math.min(x.ile, postac.materialy[x.material] || 0) : postac.dom.gosc.ile, gotowe = mam >= x.ile, braki = zdobycze().filter((co) => !mamMebel(co)), zMeblem = ((postac.dom.goscie || 0) + 1) % 4 === 0 && braki.length > 0;
  pokazRozmowe(g.nazwa, [g.wita, `„${x.tekst}”`, el("ul", "", "cele", [el("li", `${x.material ? `Przynieś: ${MATERIALY[x.material].nazwa}` : x.nazwa}: ${mam} / ${x.ile}`, gotowe ? "gotowe" : "")]), el("p", `Nagroda: ${opisNagrody(n)}${zMeblem ? " i wyjątkowy mebel" : ""}`, "nagroda"), el("p", "Nowy gość zagląda najwyżej raz dziennie, a co czwarty przynosi mebel.", "ciche")],
    [gotowe ? [x.material ? "Oddaj i pożegnaj" : "Pożegnaj gościa", () => {
      if (x.material) postac.materialy[x.material] -= x.ile;
      Object.assign(postac.dom.gosc, { gotowe: true, dzien: dzisiaj() }); postac.dom.goscie = (postac.dom.goscie || 0) + 1; { const z = (postac.dom.znajomi ||= {}), kto = postac.dom.gosc.id; z[kto] = (z[kto] || 0) + 1; if (DOMOWNICY[kto] && chceZostac(kto)) dziennik(`🏘️ ${g.nazwa}: chce tu zostać na stałe. Zajrzyj do okna „Życie domu”.`, "#ffd86a"); }
      postac.zloto += n.zloto; dajDoswiadczenie(n.doswiadczenie); if (zMeblem) dajMebel(losowy(braki));
      for (const q of miejsce.npc) if (!q.lokator) miejsce.grupa.remove(q.model.grupa);
      miejsce.npc = miejsce.npc.filter((q) => q.lokator); zamknijOkno(); zagrajDzwiek("zwyciestwo"); dziennik(`${g.nazwa}: ${g.dzieki}`, "#ffd86a"); zapiszGre();
    }] : null, ["Wrócę do tego", zamknijOkno]].filter(Boolean));
}
