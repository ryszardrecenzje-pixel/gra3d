// Dom pełen życia: domownicy ze swoimi historiami, zwierzęta na podwórku, charakter pokoi, przyjęcia, nocna warta i tajemnica piwnicy.
// postac.dom.znajomi: { gość: ile spełnionych próśb }, .domownicy: { id: { dni, dzien, etap } }, .zwierzeta: { id: od kiedy zbierają się produkty },
// .piwnica: { etap, dzien }, .przyjecie: tydzień ostatniego, .przyjecia: ile było, .warta: dzień ostatniej, .warty: ile udanych.

// ---------- Goście, którzy tylko wpadają ----------

Object.assign(GOSCIE, {
  listonosz: { nazwa: "Listonosz Ambroży", wyglad: ["czlowiek", { szer: 4.7, wlosy: "#7a5a3a", tunika: "#3a5a8a", obszycie: "#ffd860", glowa: "kapelusz", czapka: "#2a4468" }], wita: "„List do pana Domu. Pan Dom jest w domu?”", dzieki: "„Pokwituję w pana imieniu. Znaczy, w imieniu domu.”" },
  babcia: { nazwa: "Babcia Genowefa", wyglad: ["czlowiek", { kobieta: true, szer: 5.6, szata: true, wlosy: "#f0ecf0", tunika: "#7a3a4a", brzuch: "#f4ecd8", chusta: "#c84a4a" }], wita: "„Ale z ciebie chudzina, kochanie. Albo dom urósł.”", dzieki: "„A teraz zjedz coś. To nie była prośba.”" },
  mlynarz: { nazwa: "Młynarz Kacper", wyglad: ["czlowiek", { szer: 6.2, wlosy: "#e8e0d0", broda: "#e8e0d0", tunika: "#e8dcc4", brzuch: "#f8f4ea" }], wita: "„Nie otrzepuj mnie. Tam pod spodem też jest mąka.”", dzieki: "„Niech ci się zawsze miele!”" },
});

// ---------- Zwierzęta na podwórku ----------

Object.assign(MATERIALY, {
  jajko: { nazwa: "Jajko", ikona: "🥚", skad: "Z kurnika na twojej działce" },
  mleko: { nazwa: "Mleko", ikona: "🥛", skad: "Od kozy na twojej działce" },
  miod: { nazwa: "Miód", ikona: "🍯", skad: "Z uli na twojej działce" },
});
Object.assign(MATERIALY_IKONY, {
  jajko: (o) => { elipsa(o, 12, 13, 6.5, 8.5, "#f4ead8"); elipsa(o, 10, 10, 2, 3, "#ffffff"); },
  mleko: (o) => { wielokat(o, [[7, 7], [17, 7], [16, 21], [8, 21]], "#dfe8f0"); wielokat(o, [[7.6, 11], [16.4, 11], [15.6, 20], [8.4, 20]], "#ffffff"); kreska(o, 7, 7, 17, 7, 1.4, "#a8b8c8"); },
  miod: (o) => { wielokat(o, [[6, 9], [18, 9], [19, 15], [16, 21], [8, 21], [5, 15]], "#e8a020"); kreska(o, 6, 8, 18, 8, 2.4, "#8a5a2a"); punkt(o, 9, 13, "#ffe08a", 3, 4); },
});
Object.assign(POSILKI, {
  jajecznica: { ikona: "🍳", nazwa: "Jajecznica z zielem", opis: "Życie +12% i obrażenia +5%", premie: { zycieProc: 0.12, obrazenia: 0.05 }, koszt: { jajko: 3, ziele: 2 } },
  nalesniki: { ikona: "🥞", nazwa: "Góra naleśników", opis: "Energia +25 i zdobycz +20%", premie: { energia: 25, zdobycz: 0.2 }, koszt: { jajko: 2, mleko: 2 } },
  miodownik: { ikona: "🍰", nazwa: "Miodownik babci Genowefy", opis: "Życie +15%, obrażenia +10% i zdobycz +10%", premie: { zycieProc: 0.15, obrazenia: 0.1, zdobycz: 0.1 }, koszt: { jajko: 2, mleko: 1, miod: 2 } },
});
BUDOWY.koza = (w) => {
  const noga = (b2) => b2.dodaj(walec(0.04, 0.035, 0.46, 7), w.kolor2, [0, -0.22, 0]);
  return [
    ["korpus", "", [0, 0.66, 0], (b2) => b2.dodaj(kula(0.26), w.kolor, [], [], [0.85, 0.95, 1.45]).dodaj(kula(0.16), w.kolor2, [0, 0.06, -0.2], [], [1, 0.8, 1.1]).dodaj(kula(0.1), "#f0c8b8", [0, -0.22, -0.16])],
    ["glowa", "korpus", [0, 0.28, 0.42], (b2) => { b2.dodaj(kula(0.12), w.kolor, [0, 0, 0.04], [0.5, 0, 0], [0.75, 0.9, 1.5]).dodaj(walec(0.08, 0.11, 0.26, 8), w.kolor, [0, -0.13, -0.08], [-0.6, 0, 0]).dodaj(stozek(0.04, 0.16), "#e8e0d0", [0, -0.17, 0.12], [Math.PI, 0, 0]); for (const k of [-1, 1]) b2.dodaj(obly([[k * 0.05, 0.08, 0, 0.026], [k * 0.08, 0.22, -0.05, 0.02], [k * 0.09, 0.3, -0.16, 0.006]], 7), "#6a5a48").dodaj(kula(0.05), w.kolor2, [k * 0.13, 0.02, -0.02], [0, 0, k * 0.5], [1.5, 0.5, 0.8]).dodaj(kula(0.018, 1), "#1c1418", [k * 0.08, 0.04, 0.09]); }],
    ["ogon", "korpus", [0, 0.12, -0.38], (b2) => b2.dodaj(kula(0.05), w.kolor2, [0, 0.03, 0], [], [0.7, 1.5, 0.7])],
    ["nogaL", "", [0.11, 0.46, 0.22], noga], ["nogaP", "", [-0.11, 0.46, 0.22], noga], ["nogaTP", "", [-0.11, 0.46, -0.24], noga], ["nogaTL", "", [0.11, 0.46, -0.24], noga],
  ];
};
// minut: co ile minut prawdziwego czasu przybywa jeden produkt, maks: ile się zmieści.
const ZWIERZETA_DOMU = {
  kury: { ikona: "🐔", nazwa: "Kurnik", opis: "Trzy kury i jedna, która udaje koguta", od: 1, cena: 800, daje: "jajko", minut: 20, maks: 9, miejsce: [-6.6, 2.2], zbierz: "Zbierz jajka" },
  koza: { ikona: "🐐", nazwa: "Koza Balbina", opis: "Daje mleko i zjada pranie", od: 2, cena: 3500, daje: "mleko", minut: 60, maks: 6, miejsce: [-3.6, 7.2], zbierz: "Wydój kozę" },
  ule: { ikona: "🐝", nazwa: "Dwa ule", opis: "Pszczoły pracują, ty tylko nie machaj rękami", od: 3, cena: 8000, daje: "miod", minut: 120, maks: 5, miejsce: [11.4, -6.4], zbierz: "Podbierz miód" },
};
const mamZwierze = (id) => Boolean(postac.dom.zwierzeta?.[id]);
const ileProduktow = (id) => { const z = ZWIERZETA_DOMU[id]; return mamZwierze(id) ? Math.min(z.maks, Math.floor((Date.now() - postac.dom.zwierzeta[id]) / (z.minut * 60000))) : 0; };
function kupZwierze(id) {
  const z = ZWIERZETA_DOMU[id];
  if (mamZwierze(id) || postac.dom.stopien < z.od || postac.zloto < z.cena) return;
  // Nowe zwierzę od razu ma coś w podarunku, żeby nie trzeba było czekać na pierwszy raz.
  postac.zloto -= z.cena; (postac.dom.zwierzeta ||= {})[id] = Date.now() - 2 * z.minut * 60000;
  zagrajDzwiek("zwyciestwo"); zapiszGre(); rozmowaZyciaDomu();
}
function zbierzProdukty(id) {
  const z = ZWIERZETA_DOMU[id], ile = ileProduktow(id);
  if (!ile) return 0;
  postac.dom.zwierzeta[id] = Date.now(); dodajMaterial(z.daje, ile);
  dziennik(`${MATERIALY[z.daje].ikona} ${MATERIALY[z.daje].nazwa} +${ile}`);
  return ile;
}

// ---------- Charakter pokoi ----------

// Pokój, w którym stoją rzeczy do siebie pasujące, dostaje charakter i daje premię. zestaw: z każdej grupy wystarczy jeden mebel.
const CHARAKTERY = {
  Salon: { nazwa: "Gościnny salon", opis: "Nagrody od gości większe o 30%", zestaw: [["stol", "stolik"], ["krzeslo", "stolek", "fotel", "sofa"], ["dywan", "dywanOkragly", "futro"], ["obraz", "portret", "lutniaBarda"]] },
  Sypialnia: { nazwa: "Spokojny sen", opis: "Wypoczynek trwa o 25% dłużej", zestaw: [["lozko", "lozkoKrolewskie"], ["szafa", "komoda"], ["lampa", "swiece", "kinkiet"], ["dywan", "dywanOkragly", "futro"]] },
  Kuchnia: { nazwa: "Pachnąca kuchnia", opis: "Domowe posiłki działają 30 minut", zestaw: [["piec"], ["stol", "stolik"], ["beczka", "antalek"], ["skrzynki", "komoda", "szafkaZiol"]] },
  "Sala kominkowa": { nazwa: "Sala opowieści", opis: "Gdy masz wypoczynek: życie +5%", zestaw: [["kominek"], ["fotel", "sofa", "fotelBujany"], ["futro", "dywan", "dywanOkragly"], ["poroze", "obraz", "portret", "tarcza"]] },
  Gabinet: { nazwa: "Pracownia", opis: "Wypoczynek daje jeszcze 5% doświadczenia", zestaw: [["biurko"], ["regal"], ["krzeslo", "fotel"], ["zegar", "globus", "modelNieba", "mapaMorska"]] },
  "Komnata skarbów": { nazwa: "Prawdziwy skarbiec", opis: "Gdy masz wypoczynek: zdobycz +8%", zestaw: [["monety"], ["zbroja", "tron"], ["stojak", "tarcza"], ["kinkiet", "lampa", "swiecznikKrypty"]] },
};
const pokojMebla = (m) => POKOJE.find(([, x1, z1, x2, z2]) => m.x > x1 - 0.2 && m.x < x2 + 0.2 && m.z > z1 - 0.2 && m.z < z2 + 0.2)?.[0];
// Których grup brakuje w pokoju. Pusta lista: pokój ma już charakter.
function brakiPokoju(pokoj) { const tu = new Set((postac.dom.meble || []).filter((m) => pokojMebla(m) === pokoj).map((m) => m.co)); return CHARAKTERY[pokoj].zestaw.filter((grupa) => !grupa.some((co) => tu.has(co))); }
const maCharakter = (pokoj) => mamDom() && POKOJE.some((p) => p[0] === pokoj && p[5] <= postac.dom.stopien) && !brakiPokoju(pokoj).length;
const naukaDomu = () => DOM.nauka + (maCharakter("Gabinet") ? 0.05 : 0);
const czasPosilku = () => (maCharakter("Kuchnia") ? 1800 : CZAS_POSILKU);
ZRODLA_PREMII.push((dodaj) => {
  if (!(postac.dom.wypoczety > 0)) return;
  if (maCharakter("Sala kominkowa")) dodaj({ zycieProc: 0.05 });
  if (maCharakter("Komnata skarbów")) dodaj({ zdobycz: 0.08 });
});

// ---------- Pamiątki po historiach domowników ----------

const pamiatkaDomu = (ikona, nazwa, czyja, urok, r, buduj, sciana) => ({ ikona, nazwa, zDomu: czyja, urok, r, buduj, cena: Infinity, od: 1, ...(sciana ? { sciana: true } : {}) });
Object.assign(MEBLE, {
  fotelBujany: pamiatkaDomu("🪑", "Fotel bujany Kunegundy", "wdowa", 12, 0.6, (b2) => {
    for (const x of [-0.36, 0.36]) { b2.dodaj(obly([[x, 0.16, 0.62, 0.03], [x, 0.05, 0.25, 0.035], [x, 0.04, -0.2, 0.035], [x, 0.18, -0.66, 0.03]], 8), DREWNO_CIEMNE); for (const z of [-0.26, 0.28]) b2.dodaj(walec(0.03, 0.03, 0.46, 8), DREWNO_MEBLI, [x, 0.28, z]); b2.dodaj(kostka(0.07, 0.05, 0.66), DREWNO_MEBLI, [x, 0.74, 0.02]).dodaj(walec(0.025, 0.025, 0.26, 8), DREWNO_MEBLI, [x, 0.61, 0.28]); }
    b2.dodaj(kostka(0.76, 0.07, 0.68), DREWNO_MEBLI, [0, 0.5, 0]).dodaj(kostka(0.66, 0.1, 0.58), "#a04a5a", [0, 0.57, 0.02]).dodaj(kostka(0.76, 0.08, 0.06), DREWNO_MEBLI, [0, 1.3, -0.46], [-0.18, 0, 0]);
    for (let i = 0; i < 6; i++) b2.dodaj(walec(0.02, 0.02, 0.8, 6), DREWNO_MEBLI, [-0.3 + i * 0.12, 0.92, -0.39], [-0.18, 0, 0]);
    b2.dodaj(kostka(0.5, 0.42, 0.04), "#c8a0e0", [0.05, 0.98, -0.34], [-0.18, 0, 0.06]);
  }),
  lutniaBarda: pamiatkaDomu("🪕", "Pierwsza lutnia Lutosława", "bard", 11, 0.35, (b2) => { b2.dodaj(kula(0.24), "#b8743a", [0, 1.25, 0.02], [], [0.85, 1.15, 0.4]).dodaj(walec(0.07, 0.07, 0.02, 16), "#2a1810", [0, 1.28, 0.115], [Math.PI / 2, 0, 0]).dodaj(kostka(0.07, 0.6, 0.05), DREWNO_CIEMNE, [0, 1.76, 0.05]).dodaj(kostka(0.11, 0.18, 0.05), DREWNO_CIEMNE, [0, 2.08, 0.02], [-0.4, 0, 0]); for (let i = 0; i < 4; i++) b2.dodaj(kostka(0.006, 0.86, 0.006), "#f0e4c0", [-0.024 + i * 0.016, 1.62, 0.125]); }, true),
  mapaMorska: pamiatkaDomu("🗺️", "Mapa morska Borysa", "zeglarz", 12, 0.6, (b2) => { b2.dodaj(kostka(1.5, 1, 0.05), DREWNO_CIEMNE, [0, 1.5, 0]).dodaj(kostka(1.38, 0.88, 0.03), "#a8c8c8", [0, 1.5, 0.025]); for (const [x, y, a, q] of [[-0.4, 1.66, 0.2, 0.13], [0.06, 1.38, 0.16, 0.2], [0.44, 1.7, 0.18, 0.1], [-0.36, 1.26, 0.13, 0.09]]) b2.dodaj(kula(1, 2), "#d8b878", [x, y, 0.04], [], [a, q, 0.012]); for (let i = 0; i < 9; i++) b2.dodaj(kula(0.014, 1), "#a8322c", [-0.42 + i * 0.1, 1.62 - Math.sin(i * 0.7) * 0.16, 0.055]); for (const a of [0, 1.57]) b2.dodaj(kostka(0.02, 0.22, 0.01), "#4a3424", [0.52, 1.28, 0.05], [0, 0, a]); }, true),
  szafkaZiol: pamiatkaDomu("🧴", "Szafka Bonifacego", "cyrulik", 11, 0.6, (b2, s) => { b2.dodaj(kostka(1.2, 1.7, 0.06), DREWNO_CIEMNE, [0, 0.85, -0.2]); for (const x of [-0.58, 0.58]) b2.dodaj(kostka(0.07, 1.7, 0.42), DREWNO_MEBLI, [x, 0.85, 0]); for (const y of [0.05, 0.6, 1.12, 1.68]) b2.dodaj(kostka(1.22, 0.06, 0.44), DREWNO_MEBLI, [0, y, 0]); for (let i = 0; i < 12; i++) { const x = -0.42 + (i % 4) * 0.28, y = [0.09, 0.64, 1.16][Math.floor(i / 4)], k = ["#8a4a6a", "#4a8a5a", "#c8a040", "#4a6a9a"][(i * 5) % 4]; (i % 3 ? b2 : s).dodaj(toczony([[0, 0], [0.09, 0], [0.1, 0.16], [0.04, 0.24], [0.045, 0.3], [0, 0.3]], 12), k, [x, y, 0.02]); } }),
  pulpitHerminy: pamiatkaDomu("📖", "Księga przypisów Herminy", "uczona", 13, 0.45, (b2, s) => { b2.dodaj(toczony([[0, 0], [0.32, 0], [0.26, 0.08], [0.07, 0.16], [0.06, 0.9], [0, 0.9]], 20), DREWNO_CIEMNE).dodaj(kostka(0.76, 0.05, 0.54), DREWNO_MEBLI, [0, 1.02, 0], [0.45, 0, 0]); for (const k of [-1, 1]) b2.dodaj(kostka(0.33, 0.07, 0.44), "#f4ead0", [k * 0.17, 1.07, 0], [0.45, 0, k * -0.08]); for (let i = 0; i < 6; i++) for (const k of [-1, 1]) b2.dodaj(kostka(0.24, 0.008, 0.015), "#5a4a3a", [k * 0.17, 1.19 - i * 0.032, -0.1 + i * 0.055], [0.45, 0, 0]); s.dodaj(kula(0.05), "#ffe08a", [0.34, 1.3, -0.14]); }),
  gniazdoDomowika: pamiatkaDomu("🧦", "Gniazdo domowika", "domowik", 15, 0.55, (b2, s) => { for (let i = 0; i < 22; i++) { const a = i * 0.6; b2.dodaj(obly([[Math.cos(a) * 0.42, 0.06 + (i % 4) * 0.06, Math.sin(a) * 0.42, 0.03], [Math.cos(a + 0.5) * 0.46, 0.1 + (i % 4) * 0.06, Math.sin(a + 0.5) * 0.46, 0.035], [Math.cos(a + 1) * 0.42, 0.07 + (i % 4) * 0.06, Math.sin(a + 1) * 0.42, 0.02]], 6), ["#c8a060", "#a87a40", "#d8b878"][i % 3]); } b2.dodaj(kula(0.36), "#b84a4a", [0, 0.1, 0], [], [1, 0.35, 1]).dodaj(kula(0.13), "#f0e4d0", [-0.16, 0.24, -0.1], [], [1.4, 0.6, 1]); for (const [x, z, k] of [[0.2, 0.14, "#4a7a9a"], [0.05, 0.24, "#c8a040"]]) b2.dodaj(kostka(0.09, 0.05, 0.22), k, [x, 0.24, z], [0, x * 5, 0]).dodaj(kostka(0.09, 0.05, 0.12), k, [x + 0.05, 0.24, z + 0.12], [0, 1.2, 0]); s.dodaj(kula(0.04), "#ffe9a0", [0.3, 0.34, -0.22]); }),
});

// ---------- Domownicy ----------

const IMIE_DOMOWIKA = "Domowik Trzask";
// praca: co daje raz dziennie, zwraca napis. gada: co mruczy pod nosem. historia: trzy rozmowy po 1, 3 i 6 dniach pracy, na końcu pamiątka.
const DOMOWNICY = {
  wdowa: { pokoj: "Kuchnia", rola: "Gospodyni", opis: "Raz dziennie częstuje obiadem", pyta: "„Chodzę tak do ciebie i chodzę. Taniej by było, gdybym już nie wychodziła.”", pamiatka: "fotelBujany",
    praca: () => { const id = losowy(["pieczen", "szarlotka", "herbata", "nalesniki", "jajecznica"]), { nazwa } = POSILKI[id]; zjedz(id, czasPosilku()); return `🍲 Obiad: ${nazwa}`; },
    gada: ["Kto znowu zostawił otwarte drzwi?", "Sól. Gdzie jest sól? A, w ręce.", "Nieboszczyk nie lubił kaszy. Teraz już nie narzeka.", "Siadaj, jeszcze ciepłe."],
    historia: [
      [["Wdowa Kunegunda", "Wiesz, ile nakryć stawiam na stole? O jedno za dużo. Od jedenastu lat."], ["Ty", "Dla męża?"], ["Wdowa Kunegunda", "Dla przyzwyczajenia. Ono je mało i nie chrapie."]],
      [["Wdowa Kunegunda", "Mówię o nim same żarty, prawda? O zębie. O kaszy."], ["Ty", "Trochę tak."], ["Wdowa Kunegunda", "Bo jak mówię poważnie, to gaśnie mi pod kuchnią. A ktoś musi ugotować."]],
      [["Wdowa Kunegunda", "Dziś rano nakryłam do stołu i policzyłam. Zgadzało się. Pierwszy raz."], ["Ty", "Bo teraz ktoś tu siada."], ["Wdowa Kunegunda", "Zrobił mi kiedyś fotel. Skrzypi jak on. Postaw go tam, gdzie słychać dom. Mnie już nie jest potrzebny do czekania."]],
    ] },
  cyrulik: { pokoj: "Sypialnia", rola: "Domowy cyrulik", opis: "Raz dziennie daje 3 mikstury i eliksir", pyta: "„Mam dwadzieścia par nożyczek i ani jednego okna. Tu są okna.”", pamiatka: "szafkaZiol",
    praca: () => { const id = losowy(Object.keys(ELIKSIRY)), { nazwa } = ELIKSIRY[id]; postac.mikstury += 3; postac.eliksiry[id] = (postac.eliksiry[id] || 0) + 1; return `❤️ Mikstury +3 i eliksir: ${nazwa}`; },
    gada: ["Nie boli. Mnie nie boli.", "Wąsy to poważna decyzja.", "Trzy razy dziennie po jedzeniu. Albo jeden raz, ale dużo.", "Skórka z jabłka leczy wszystko oprócz jabłek."],
    historia: [
      [["Cyrulik Bonifacy", "Zanim strzygłem, leczyłem. W wojsku. Dużo czerwonego, mało wdzięczności."], ["Ty", "Czemu przestałeś?"], ["Cyrulik Bonifacy", "Włosy odrastają."]],
      [["Cyrulik Bonifacy", "Był taki chłopak. Prosił, żebym go najpierw ostrzygł, bo wraca do domu i matka będzie patrzeć."], ["Ty", "I wrócił?"], ["Cyrulik Bonifacy", "Ostrzygłem go najładniej w życiu."]],
      [["Cyrulik Bonifacy", "Przyszła dziś kobieta z synem. Rozbite kolano. Wszyscy patrzyli na mnie, a ja na nożyczki."], ["Ty", "Co zrobiłeś?"], ["Cyrulik Bonifacy", "Zszyłem. Ręce pamiętały. Potem ostrzygłem go za darmo i oboje się śmiali. Weź szafkę. Zrobiłem sobie większą, z miejscem na bandaże."]],
    ] },
  bard: { pokoj: "Sala kominkowa", rola: "Domowy bard", opis: "Raz dziennie śpiewa o tobie: złoto i reputacja", pyta: "„Ballada o tym domu ma już czterdzieści zwrotek. Muszę zamieszkać w środku, bo gubię wątek.”", pamiatka: "lutniaBarda",
    praca: () => { const zl = 200 + postac.poziom * 25; postac.zloto += zl; zmienReputacje(1); return `🎵 Do kapelusza wpadło ${liczba(zl)} zł, a miasto nuci twoje imię`; },
    gada: ["Co się rymuje z „komoda”? Tylko „woda”.", "La, la, laaa… nie, to był kot.", "Cisza też jest muzyką. Ale nikt za nią nie płaci.", "Zwrotka czterdziesta pierwsza: o klamce."],
    historia: [
      [["Bard Lutosław", "Powiem ci sekret. Nie skończyłem w życiu żadnej ballady."], ["Ty", "Żadnej?"], ["Bard Lutosław", "Przed końcem zawsze robię się głodny. To bardzo artystyczny głód."]],
      [["Bard Lutosław", "Jak kończysz pieśń, ludzie wstają i wychodzą. Jak nie kończysz, to siedzą i czekają."], ["Ty", "Nie chcesz, żeby wychodzili."], ["Bard Lutosław", "Nikt nie chce. Bard ma tylko gorszą wymówkę."]],
      [["Bard Lutosław", "Skończyłem. Tę o domu. Zagrałem wczoraj do ostatniego słowa."], ["Ty", "I co?"], ["Bard Lutosław", "Nikt nie wyszedł. Ktoś powiedział, że zupa stygnie. To najlepsze oklaski, jakie miałem. Weź moją pierwszą lutnię. Ona zna tylko początki."]],
    ] },
  uczona: { pokoj: "Gabinet", rola: "Domowa uczona", opis: "Raz dziennie uczy cię czegoś nowego: doświadczenie", pyta: "„Badanie foteli wymaga stałej obserwacji. Najlepiej całodobowej.”", pamiatka: "pulpitHerminy",
    praca: () => { const ile = Math.round(progPoziomu(postac.poziom) * 0.08); dajDoswiadczenie(ile); return `📚 Lekcja: ${losowy(LEKCJE_HERMINY)}`; },
    gada: ["Przypis do przypisu. Cudownie.", "Hipoteza: fotel jest wygodny. Sprawdzam szósty raz.", "Kto zagiął róg strony, ten nie zna litości.", "Ciekawe. Bardzo ciekawe. Nie, to okruszek."],
    historia: [
      [["Uczona Hermina", "Piszę wielkie dzieło. Same przypisy. Tekst główny jeszcze mi się nie zdarzył."], ["Ty", "A o czym będzie?"], ["Uczona Hermina", "O wszystkim, czego nie widziałam, bo czytałam."]],
      [["Uczona Hermina", "W akademii mieli mnie za najlepszą. Przez dwadzieścia lat nikt nie zapytał, czy mi tam dobrze."], ["Ty", "A było?"], ["Uczona Hermina", "Nie wiem. Nie zanotowałam. I to mnie zaniepokoiło."]],
      [["Uczona Hermina", "Mam pierwsze zdanie tekstu głównego! Posłuchaj: „W kuchni pachniało jabłkami, a ktoś fałszował na lutni”."], ["Ty", "To o naszym domu."], ["Uczona Hermina", "Tak. Okazuje się, że przez cały czas zbierałam przypisy właśnie do tego. Księga jest twoja. Ja znam ją na pamięć."]],
    ] },
  zeglarz: { pokoj: "Salon", rola: "Domowy żeglarz", opis: "Raz dziennie przynosi ryby", pyta: "„Podłoga się nie buja, a ja się przyzwyczaiłem. Masz tu wolny hamak?”", pamiatka: "mapaMorska",
    praca: () => { const zlota = Math.random() < 0.2; dodajMaterial("ryba", 3); if (zlota) dodajMaterial("zlotaRyba", 1); return zlota ? "🐟 Ryby +3 i jedna złota. Trochę się rzucała" : "🐟 Ryby +3. Świeże, bo jeszcze zdziwione"; },
    gada: ["Kurs na kuchnię!", "Za moich czasów okna były okrągłe.", "Barometr mówi, że będzie zupa.", "Ahoj. Znaczy, dzień dobry."],
    historia: [
      [["Stary żeglarz Borys", "Czterdzieści lat na wodzie. Wiesz, czego nie ma na wodzie? Progu."], ["Ty", "Progu?"], ["Stary żeglarz Borys", "Żeby na nim usiąść i nic nie robić."]],
      [["Stary żeglarz Borys", "Na mapie mam jedną wyspę zaznaczoną krzyżykiem. Szukałem jej pół życia."], ["Ty", "Skarb?"], ["Stary żeglarz Borys", "Lepiej. Córka narysowała ten krzyżyk, jak miała pięć lat. Powiedziała: tu będziemy mieszkać."]],
      [["Stary żeglarz Borys", "Dostałem list. Córka ma już własne dzieci. Pyta, gdzie teraz mieszkam, bo chce przyjechać."], ["Ty", "Co odpisałeś?"], ["Stary żeglarz Borys", "Narysowałem krzyżyk. Dokładnie tu. Powieś mapę, niech wszyscy widzą, że wyspa się znalazła."]],
    ] },
};
const LEKCJE_HERMINY = ["dlaczego kot spada na łapy, a chleb na masło", "jak policzyć schody bez liczenia schodów", "co mówią stare mapy, gdy nikt nie słucha", "czemu smoki nie noszą kapeluszy", "skąd echo wie, co powiedzieć"];
// Domowik mieszka tu dłużej niż ktokolwiek. Pojawia się po rozwiązaniu tajemnicy piwnicy i nie zajmuje łóżka.
const DOMOWIK = { nazwa: IMIE_DOMOWIKA, wyglad: ["czlowiek", { szer: 6.4, wlosy: "#8a6a48", broda: "#a88a5c", skora: "#d8a878", tunika: "#6a4a34", brzuch: "#c8a878", buty: "#8a3a34", glowa: "kaptur", czapka: "#5a3e2c", glowaR: 7.4 }],
  gada: ["Kto przestawił stołek o dwa palce? Ja wiem kto.", "Skarpeta lewa. Zawsze ginie lewa. Smaczna.", "Dach suchy, piec ciepły, wszyscy są. Można spać.", "Pająka spod schodów nie ruszać. Płaci czynsz."] };
const mieszka = (id) => Boolean(postac.dom.domownicy?.[id]);
const mamDomowika = () => (postac.dom.piwnica?.etap || 0) >= 5;
const ileDomownikow = () => Object.keys(DOMOWNICY).filter(mieszka).length;
const lozekWDomu = () => (postac.dom.meble || []).filter((m) => MEBLE[m.co]?.sen).length;
const ZAZYLOSC = 2; // po ilu spełnionych prośbach gość chce zostać na stałe
const zazylosc = (id) => Math.max(postac.dom.znajomi?.[id] || 0, Math.floor((postac.dom.goscie || 0) / Object.keys(DOMOWNICY).length));
const chceZostac = (id) => !mieszka(id) && zazylosc(id) >= ZAZYLOSC;
// Dlaczego ktoś nie może się jeszcze wprowadzić. Pusty napis: może.
function czemuNieZostanie(id) {
  if (odtracony()) return "Do odmieńca nikt się nie wprowadzi";
  if (!chceZostac(id)) { const ile = zazylosc(id); return `Spełnione prośby: ${ile} z ${ZAZYLOSC}`; }
  if (ileDomownikow() >= postac.dom.stopien) return "Najpierw rozbuduj dom";
  return lozekWDomu() < ileDomownikow() + 2 ? "Potrzebne jeszcze jedno łóżko" : "";
}
function wprowadz(id) {
  if (czemuNieZostanie(id)) return;
  (postac.dom.domownicy ||= {})[id] = { dni: 0, dzien: "", etap: 0 };
  if (postac.dom.gosc?.id === id && !postac.dom.gosc.gotowe) postac.dom.gosc = null;
  const { nazwa } = GOSCIE[id];
  zapiszGre(); sprawdzOsiagniecia(); zagrajDzwiek("zwyciestwo"); zamknijOkno();
  pokazScene([[nazwa, DOMOWNICY[id].pyta], ["Ty", "Zostań. Miejsca wystarczy."], ["", "Po chwili słychać, jak ktoś ustawia buty przy drzwiach. Równo, obok twoich."]], odswiezLokatorow);
}
function pracaDomownika(id) {
  const d = postac.dom.domownicy[id];
  if (!d || d.dzien === dzisiaj()) return;
  d.dzien = dzisiaj(); d.dni++;
  const tekst = DOMOWNICY[id].praca();
  zapiszGre(); zagrajDzwiek("moneta"); dziennik(tekst + ".", "#ffe0a0"); zamknijOkno();
}
const PROGI_HISTORII = [1, 3, 6];
const nowaOpowiesc = (id) => { const d = postac.dom.domownicy[id]; return d.etap < 3 && d.dni >= PROGI_HISTORII[d.etap]; };
function wysluchaj(id) {
  if (!nowaOpowiesc(id)) return;
  const d = postac.dom.domownicy[id], { historia, pamiatka } = DOMOWNICY[id], ostatnia = d.etap === 2;
  zamknijOkno();
  pokazScene(historia[d.etap], () => { d.etap++; if (ostatnia) dajMebel(pamiatka); sprawdzOsiagniecia(); zapiszGre(); });
}
function rozmowaDomownika(id) {
  const o = DOMOWNICY[id], d = postac.dom.domownicy[id], g = GOSCIE[id], zrobione = d.dzien === dzisiaj();
  pokazRozmowe(g.nazwa, [`„${losowy(o.gada)}”`, el("p", o.opis + ".", "ciche"), d.etap < 3 && !nowaOpowiesc(id) ? el("p", "Znacie się coraz lepiej. Zagadaj znowu za jakiś czas.", "ciche") : null],
    [zrobione ? null : ["🎁 Odbierz to, co dziś przygotowane", () => pracaDomownika(id)], nowaOpowiesc(id) ? ["💬 Usiądź i posłuchaj", () => wysluchaj(id)] : null, ["Do zobaczenia przy kolacji", zamknijOkno]].filter(Boolean));
}
function rozmowaDomowika() {
  pokazRozmowe(IMIE_DOMOWIKA, [`„${losowy(DOMOWIK.gada)}”`, el("p", "Gdy wracasz na działkę, Trzask zbiera dojrzałe plony, sadzi to samo od nowa i opróżnia kurnik, udój i ule.", "ciche")],
    [[postac.dom.leniwy ? "Możesz znowu zajmować się ogrodem" : "Ogród zostaw mnie", () => { postac.dom.leniwy = !postac.dom.leniwy; zapiszGre(); rozmowaDomowika(); }], ["Dobranoc, Trzask", zamknijOkno]]);
}
// Domowik robi porządek na podwórku, gdy gracz jest na działce.
function porzadkiDomowika() {
  if (!mamDomowika() || postac.dom.leniwy) return;
  let ile = 0;
  postac.dom.grzadki.forEach((g, i) => {
    if (!g || !ROSLINY[g.co] || wzrostRosliny(g) < 1) return;
    ile++; zbierzGrzadke(i); zasadz(i, g.co);
  });
  for (const id of Object.keys(ZWIERZETA_DOMU)) ile += zbierzProdukty(id);
  if (ile) { dziennik("🧦 Trzask uprzątnął podwórko. Zniknęła tylko jedna skarpeta.", "#ffe0a0"); zapiszGre(); }
}

// ---------- Lokatorzy we wnętrzu ----------

const wolneWPokoju = ([, x1, z1, x2, z2]) => { for (let i = 0; i < 40; i++) { const x = x1 + 0.7 + Math.random() * (x2 - x1 - 1.4), z = z1 + 0.7 + Math.random() * (z2 - z1 - 1.4); if (wolneMiejsce(x, z, 0.5) && Math.hypot(x - WEJSCIE_DOMU.x, z - WEJSCIE_DOMU.z) > 1.8) return [x, z]; } return null; };
function dodajLokatora(id, nazwa, rola, wyglad, skala, pokoj, otworz, gada) {
  const p = pokojeDomu().find((q) => q[0] === pokoj) || POKOJE[0], gdzie = wolneWPokoju(p);
  if (!gdzie) return;
  const [x, z] = gdzie, model = zbudujModel("dom-" + id, wyglad, skala);
  model.grupa.position.set(x, 0, z); miejsce.grupa.add(model.grupa);
  miejsce.npc.push({ id, nazwa, rola, x, z, y: 0, model, obrot: Math.random() * 6, lokator: true, pokoj: p, cel: null, czeka: 1 + Math.random() * 5, idzie: 0, gada, otworz });
}
function odswiezLokatorow() {
  if (!wWnetrzu() || miejsce.cudzy) return;
  for (const n of miejsce.npc.filter((q) => q.lokator)) miejsce.grupa.remove(n.model.grupa);
  miejsce.npc = miejsce.npc.filter((n) => !n.lokator);
  if (odtracony()) return;
  for (const [id, o] of Object.entries(DOMOWNICY)) if (mieszka(id)) dodajLokatora(id, GOSCIE[id].nazwa, o.rola, GOSCIE[id].wyglad, 1.1, o.pokoj, () => rozmowaDomownika(id), o.gada);
  if (mamDomowika()) dodajLokatora("domowik", IMIE_DOMOWIKA, "Domowik", DOMOWIK.wyglad, 0.55, "Salon", rozmowaDomowika, DOMOWIK.gada);
}
// Krótkie pogawędki dwojga domowników, którzy są w domu.
const POGAWEDKI = [
  ["wdowa", "zeglarz", "Zdejmij buty, wilku morski.", "Kapitan nie opuszcza butów."],
  ["bard", "uczona", "Zaśpiewać ci przypis?", "Tylko drobnym drukiem."],
  ["cyrulik", "bard", "Ta grzywka prosi o pomoc.", "Ta grzywka jest częścią występu."],
  ["uczona", "wdowa", "Czy zupa ma źródła?", "Studnia i marchewka."],
  ["zeglarz", "cyrulik", "Na morzu strzygł nas wiatr.", "Widać. Nierówno."],
  ["domowik", "wdowa", "Mleko było chude.", "To po co wylizałeś miskę?"],
  ["domowik", "uczona", "W trzeciej książce mieszka mól. Na imię mu Stefan.", "Wiem. Prosiłam go o recenzję."],
];
let pogawedkaZa = 8, odpowiedz = null;
function ruszLokatorow(dt) {
  const lista = miejsce.npc.filter((n) => n.lokator);
  if (!lista.length) return;
  for (const n of lista) {
    const g = n.model.grupa, blisko = odleglosc(n, bohater) < 2.6;
    let idzie = 0;
    if (blisko) n.obrot = katDo(n, bohater);
    else if (n.cel) {
      const d = Math.hypot(n.cel[0] - n.x, n.cel[1] - n.z), krok = Math.min(d, dt * 1.15), x = n.x + (n.cel[0] - n.x) / (d || 1) * krok, z = n.z + (n.cel[1] - n.z) / (d || 1) * krok;
      if (d < 0.1 || !wolneMiejsce(x, z, 0.34)) { n.cel = null; n.czeka = 3 + Math.random() * 7; } else { n.obrot = Math.atan2(n.cel[0] - n.x, n.cel[1] - n.z); n.x = x; n.z = z; idzie = 0.45; }
    } else if ((n.czeka -= dt) < 0) { n.cel = wolneWPokoju(n.pokoj); n.czeka = 2; }
    n.idzie += (idzie - n.idzie) * Math.min(1, dt * 8);
    g.position.set(n.x, 0, n.z); g.rotation.y += roznicaKatow(n.obrot, g.rotation.y) * Math.min(1, dt * 6);
    ruszModel(n.model, { t: czasGry, idzie: n.idzie, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
  }
  if (okno || trwaScena || przymiarka) return;
  if (odpowiedz && (odpowiedz.za -= dt) < 0) { napisNad(odpowiedz.n, odpowiedz.tekst, "#ffe9c0", 14); odpowiedz = null; }
  if ((pogawedkaZa -= dt) > 0) return;
  pogawedkaZa = 11 + Math.random() * 9;
  const pary = POGAWEDKI.map(([a, b2, t1, t2]) => [lista.find((n) => n.id === a), lista.find((n) => n.id === b2), t1, t2]).filter(([a, b2]) => a && b2);
  if (pary.length && Math.random() < 0.55) { const [a, b2, t1, t2] = losowy(pary); napisNad(a, t1, "#ffe9c0", 14); odpowiedz = { n: b2, tekst: t2, za: 2.2 }; }
  else { const n = losowy(lista); if (n.gada) napisNad(n, losowy(n.gada), "#ffe9c0", 14); }
}

// ---------- Tajemnica piwnicy ----------

const KLAPA_PIWNICY = [-4.1, 0.5];
const SCENY_PIWNICY = [
  { opis: "Coś stuka w piwnicy. Posłuchaj", scena: () => [["", "Trzy stuknięcia. Przerwa. Dwa stuknięcia. Potem ktoś bardzo cicho mówi: „Psik”."], ["Iskra", "Ty też to słyszysz? Świetnie. To znaczy fatalnie. To znaczy świetnie, że nie tylko ja."],
    { wybor: [["Zastukać w odpowiedzi", () => {}, [["", "Stukasz trzy razy. Długa cisza. A potem z dołu jedno stuknięcie. Urażone."]]], ["Zapytać, kto tam", () => {}, [["", "„Nikt” – odpowiada piwnica. Głosem kogoś, kto kłamie i sam to wie."]]]] }] },
  { opis: "W piwnicy ktoś burczy. Zostaw mleko (1)", koszt: { mleko: 1 }, scena: () => [["", "Stawiasz miseczkę na schodku. Rano jest pusta, umyta i stoi o jeden schodek wyżej."], ["Iskra", "Czyli to coś je, sprząta i chce więcej. Znam ludzi, którzy robią tylko dwie z tych rzeczy."]] },
  { opis: "Na schodku leży skarpeta. Zejdź niżej", scena: () => [["", "Na dole nie ma pająków ani beczek. Jest czterdzieści jeden lewych skarpet, ułożonych kolorami, i ściana pełna kresek."], ["Ty", "Kreski przy imionach. Halina, Józek, mały Wit… Ktoś mierzył tu dzieci."], ["", "Najstarsza kreska jest sprzed stu lat. Przy każdej ktoś dopisał koślawo: „urosło, dobrze”."]] },
  { opis: "Zostaw miód i poczekaj (1)", koszt: { miod: 1 }, scena: () => [["", "Siedzisz po ciemku. Miód powoli ubywa. Potem ciemność mówi: „Gapisz się”."], ["Ty", "Mieszkasz tu?"], [IMIE_DOMOWIKA, "Ja tu mieszkam. Ty tu śpisz. Dom stał tu wcześniej, zanim go zbudowali. Spłonął. Ludzie poszli. Ja nie umiem iść. Ja jestem od domu."], ["Ty", "Sto lat byłeś sam?"], [IMIE_DOMOWIKA, "Nie sam. Ze skarpetami."]] },
  { opis: "Porozmawiaj z tym, kto mieszka w piwnicy", scena: () => [[IMIE_DOMOWIKA, "Kupiłeś działkę. Masz papier. Ja papieru nie mam. No to mów. Kiedy mam przestać?"],
    { wybor: [
      ["„Nie przestawaj. To także twój dom”", () => { postac.decyzje.domowik = "razem"; }, [["", "Domowik długo ogląda swoje buty. Są nie do pary."], [IMIE_DOMOWIKA, "To dziś nie śpię. Dach trzeba sprawdzić. I kto ruszał stołek."]]],
      ["Dać mu własny klucz do drzwi", () => { postac.decyzje.domowik = "klucz"; }, [["", "Bierze klucz w obie ręce. Jest prawie tak duży jak on."], [IMIE_DOMOWIKA, "Przechodzę przez ściany. Klucz mi niepotrzebny. Nie oddam."]]],
      ["Stanąć przy ścianie i podać mu węgiel", () => { postac.decyzje.domowik = "kreska"; }, [["", "Każe ci się wyprostować. Rysuje kreskę nad twoją głową, bardzo starannie, i pisze obok twoje imię."], [IMIE_DOMOWIKA, "Urosło. Dobrze."]]],
    ] }, ["", "Od dziś ktoś w tym domu nie śpi, żeby reszta mogła spać."]] },
];
const krokPiwnicy = () => (postac.dom.stopien >= 2 ? SCENY_PIWNICY[postac.dom.piwnica?.etap || 0] : null);
const piwnicaWola = () => Boolean(krokPiwnicy()) && postac.dom.piwnica?.dzien !== dzisiaj();
function zejdzDoPiwnicy() {
  const k = krokPiwnicy();
  if (!k || !piwnicaWola()) return;
  if (k.koszt && !maMaterialy(k.koszt)) return napisNad(bohater, `Brakuje: ${MATERIALY[Object.keys(k.koszt)[0]].nazwa}`, "#ffd8a0", 15);
  if (k.koszt) zaplac(k.koszt);
  const etap = (postac.dom.piwnica?.etap || 0) + 1;
  pokazScene(k.scena(), () => {
    postac.dom.piwnica = { etap, dzien: dzisiaj() }; zapiszGre();
    if (etap >= 5) { dajMebel("gniazdoDomowika"); dziennik("🧦 Domowik Trzask będzie teraz dbał o ogród i zwierzęta.", "#ffd86a"); sprawdzOsiagniecia(); }
    else dziennik("🕯️ Piwnica na dziś ucichła. Zajrzyj tu jutro.", "#ffe0a0");
  });
}

// ---------- Przyjęcia ----------

const PRZYJECIE = { od: 2, koszt: { jajko: 4, mleko: 2, ryba: 2 }, goscie: ["soltys", "karczmarka", "kowal", "zielarka", "kupiec", "budowniczy"] };
const cenaPrzyjecia = () => 500 + postac.poziom * 40;
// Każda sytuacja ma trzy wyjścia: [tekst, punkty, co się stało].
const CHWILE_PRZYJECIA = [
  ["Wszyscy patrzą na ciebie. Ktoś stuka łyżką w kubek. Pora na toast.", [["Za tych, którzy przyszli", 2, "Krótko i ciepło. Kowal ociera oko i mówi, że to od dymu."], ["Za moje przygody, a było ich wiele", 0, "Po kwadransie zupa jest zimna, a Jagna śpi na stojąco."], ["Za tego, kto pozmywa", 1, "Śmiech, a potem bardzo długa cisza przy zlewie."]]],
  ["Kupiec i kowal kłócą się, kto zje ostatni kawałek ciasta.", [["Podzielić na pół", 1, "Obaj są zadowoleni w połowie."], ["Zjeść samemu", 1, "Godzą się natychmiast. Przeciwko tobie."], ["Dać je temu, kto lepiej zatańczy", 2, "Kowal tańczy jak kowadło, ale z uczuciem. Ciasto wygrywa Mira."]]],
  ["Ktoś wywrócił świecznik. Obrus zaczyna się tlić.", [["Zgasić kompotem", 2, "Pachnie pieczoną śliwką. Goście biją brawo i proszą o jeszcze."], ["Krzyknąć „Pali się!”", 0, "Budowniczy wybiega przez okno. Zamknięte."], ["Udawać, że to część wieczoru", 1, "Obrus był stary. Teraz jest stary i krótszy."]]],
  ["Zapada niezręczna cisza. Słychać tylko, jak ktoś gryzie ogórek.", [["Poprosić o muzykę", 1, "Ktoś gra na grzebieniu. Zaskakująco smutne."], ["Opowiedzieć o pierwszym zabłądzeniu w lochu", 2, "Każdy ma taką historię. Wieczór robi się dwa razy dłuższy."], ["Też ugryźć ogórka", 1, "Po chwili gryzą wszyscy. Równo. Prawie chór."]]],
  ["Bogna pyta głośno, czy dom ma prawdziwą piwnicę i czy można zobaczyć.", [["„Tam ktoś mieszka”", 2, "Bogna wkłada pod drzwi kawałek placka. „Moja babka też takiego miała” – mówi."], ["„Tam są tylko ziemniaki”", 1, "Z dołu ktoś prycha. Bogna udaje, że nie słyszy."], ["Zmienić temat na pogodę", 0, "O pogodzie rozmawiacie godzinę. Padało."]]],
  ["Do drzwi puka zmoknięty obcy. Zobaczył światło i pyta o drogę.", [["Wskazać drogę", 0, "Dziękuje i znika w deszczu. Ktoś przy stole odkłada łyżkę."], ["Dostawić krzesło", 2, "Obcy zna siedem pieśni i jeden przepis na kaczkę. Zostaje do rana."], ["Dać kawałek placka na drogę", 1, "Rano znajdujesz na progu umyty talerz i kwiat."]]],
];
const powodPrzyjecia = () => (odtracony() ? "Nikt nie przyjdzie do odmieńca" : postac.dom.stopien < PRZYJECIE.od ? "Najpierw rozbuduj dom" : postac.dom.przyjecie === tydzienDaty() ? "Przyjęcie było w tym tygodniu. Goście jeszcze trawią" : "");
function wyprawPrzyjecie() {
  if (powodPrzyjecia() || !maMaterialy(PRZYJECIE.koszt) || postac.zloto < cenaPrzyjecia()) return;
  zaplac(PRZYJECIE.koszt); postac.zloto -= cenaPrzyjecia(); postac.dom.przyjecie = tydzienDaty();
  zamknijOkno();
  if (!wWnetrzu()) wejdzDoDomu();
  for (const id of PRZYJECIE.goscie) if (NPC[id]) { dodajLokatora("bal-" + id, NPC[id].nazwa, "Gość", NPC[id].wyglad, 1.1, "Salon", () => { pokazRozmowe(NPC[id].nazwa, [losowy(["„Dawno nie było tak pysznie.”", "„Ładnie tu masz. Krzywo, ale ładnie.”", "„Za tydzień też mam czas.”"])], []); }); }
  let punkty = 0;
  const chwile = [...CHWILE_PRZYJECIA].sort(() => Math.random() - 0.5).slice(0, 3);
  pokazScene([["", "Dom pachnie jedzeniem, a w sieni rośnie góra butów. Zaczyna się przyjęcie."],
    ...chwile.flatMap(([opis, wyjscia]) => [["", opis], { wybor: wyjscia.map(([tekst, ile, skutek]) => [tekst, () => { punkty += ile; }, [["", skutek]]]) }])], () => koniecPrzyjecia(punkty));
}
function koniecPrzyjecia(punkty) {
  const poziom1 = punkty >= 5 ? 2 : punkty >= 3 ? 1 : 0, n = { zloto: Math.round((400 + postac.poziom * 60) * (1 + poziom1 * 0.5)), doswiadczenie: Math.round(progPoziomu(postac.poziom) * (0.2 + poziom1 * 0.15)) };
  postac.dom.przyjecia = (postac.dom.przyjecia || 0) + 1; postac.dom.wypoczety = Math.max(postac.dom.wypoczety, czasWypoczynku() * (1 + poziom1 * 0.5));
  postac.zloto += n.zloto; dajDoswiadczenie(n.doswiadczenie); zmienReputacje(1 + poziom1);
  const braki = zdobycze().filter((co) => !mamMebel(co)); if (poziom1 === 2 && braki.length) dajMebel(losowy(braki));
  oglos(["🎉 Wszyscy żyją", "🎉 Udane przyjęcie", "🎉 Będą o tym mówić latami"][poziom1], `Nagroda: ${opisNagrody(n)}.`);
  zagrajDzwiek("zwyciestwo"); sprawdzOsiagniecia(); przeliczPostac(); zapiszGre();
}

// ---------- Nocna warta ----------

const WARTA = { odStopnia: 2, odPoziomu: 15, fale: 4, nagroda: 1.6, zycie: 2.2 };
const wartaCzeka = () => postac.dom.stopien >= WARTA.odStopnia && postac.poziom >= WARTA.odPoziomu && postac.dom.warta !== dzisiaj() && pora() === "noc" && Boolean(dzialka()) && !podopieczny && !bohater.martwy;
function zacznijWarte() {
  if (!wartaCzeka()) return;
  const o = dzialka(), [x, z] = wOsadzie(o, 0, DOM.r + 5), c1 = celSzlaku({ typ: "obrona", kto: "Twoja furtka", nazwa: "Nocna warta" }, strefaSzlaku(x, z), x, z);
  zamknijOkno(); zsiadz();
  nowyPodopieczny(c1, zycieObiektu(c1.strefa) * WARTA.zycie);
  Object.assign(podopieczny, { typ: "obrona", czas: 2.5, r: 1.8, fale: WARTA.fale, oblezenie: "dom", zewnatrz: o.kat, straz: odtracony() ? [] : [...Object.keys(DOMOWNICY).filter(mieszka).map((id) => GOSCIE[id].wyglad), ...(mamDomowika() ? [DOMOWIK.wyglad] : [])], nowaFala: falaWarty, poKoncu: (udalo, p) => {
    rozejdzStraz(); postac.dom.warta = dzisiaj();
    if (!udalo) { for (const id of Object.keys(ZWIERZETA_DOMU)) if (mamZwierze(id)) postac.dom.zwierzeta[id] = Date.now(); zapiszGre(); return oglos("Furtka padła", "Złodzieje zabrali jajka, mleko i miód. Kury patrzą na ciebie z wyrzutem."); }
    postac.dom.warty = (postac.dom.warty || 0) + 1;
    polozLup(p, { sprzet: losowyLup(postac.poziom, null, "rzadki") }); polozLup(p, { material: "esencja", ile: 3 });
    nagrodzSzlak(p, WARTA.nagroda, "🔔 Dom śpi spokojnie"); sprawdzOsiagniecia();
  } });
  wezwijStraz(podopieczny);
  oglos("🔔 Nocna warta", "Ktoś skrada się do kurnika. Nie wpuść nikogo za furtkę. Domownicy pomagają, czym mają pod ręką.");
}
function falaWarty(p) {
  const s = p.c1.strefa, m = mieszkancy(s.id), ostatnia = p.fala === p.fale;
  zagrajDzwiek("sztuczka");
  for (let i = 0; i < 3 + p.fala + (ostatnia ? 1 : 0); i++) {
    const wodz = ostatnia && i === 0, a = p.zewnatrz + (Math.random() - 0.5) * 1.6, d = 13 + Math.random() * 4;
    const w = dodajWroga(m[wodz ? 1 : i % 4 === 3 ? 1 : 0], p.x + Math.sin(a) * d, p.z + Math.cos(a) * d, s.poziom, { strefa: s.id, ...(wodz ? { rodzaj: "elita", sila: 1.3 } : {}) });
    if (wodz) { w.nazwa = "Król złodziei kur"; w.model.grupa.scale.multiplyScalar(1.15); }
    wypchnij(w, 0.7); w.y = miejsce.wysokosc(w.x, w.z); w.domX = p.x; w.domZ = p.z; w.napad = w.oblega = true; rozprysnij(w.x, w.y + 0.6, w.z, "dym", 14); rozzlosc(w, bohater);
    if (i % 3 !== 1) w.cel = p;
  }
}

// ---------- Podwórko ----------

const opisObejscia = () => (odlozonaPostac || !mamDom() ? "" : [postac.dom.stopien, ...Object.keys(ZWIERZETA_DOMU).map((id) => (mamZwierze(id) ? 1 + Math.min(2, ileProduktow(id)) : 0)), ktoNaDworze()].join());
// W dzień jedno z domowników siedzi na dworze, co godzinę kto inny.
function ktoNaDworze() { const lista = odtracony() ? [] : Object.keys(DOMOWNICY).filter(mieszka), g = Math.floor(postac.godzina); return g >= 8 && g < 19 && lista.length ? lista[g % lista.length] : ""; }
function urzadzObejscie() {
  const o = dzialka();
  if (!o) return;
  if (o.obejscie) { miejsce.grupa.remove(o.obejscie); o.bryly.forEach((x) => x.dispose()); }
  o.obejscie = new THREE.Group(); o.bryly = []; o.zwierzaki = []; o.opisObejscia = opisObejscia(); miejsce.grupa.add(o.obejscie);
  if (odlozonaPostac || !mamDom()) return;
  const b2 = new Bryla(), s = new Bryla(), y0 = miejsce.wysokosc(o.x, o.z), y = (x, z) => { const [a, c1] = wOsadzie(o, x, z); return miejsce.wysokosc(a, c1) - y0; }, D = "#8a6242", C = "#5c3c26";
  const zwierzak = (klucz, wyglad, skala, x, z, r) => { const m = zbudujModel("obejscie-" + klucz, wyglad, skala), [a, c1] = wOsadzie(o, x, z); m.grupa.position.set(a, miejsce.wysokosc(a, c1), c1); o.obejscie.add(m.grupa); o.zwierzaki.push({ model: m, x: a, z: c1, domX: a, domZ: c1, r, kat: Math.random() * 6, idzie: 0, cel: null, czeka: Math.random() * 4 }); };
  if (mamZwierze("kury")) {
    const [x, z] = ZWIERZETA_DOMU.kury.miejsce, h = y(x, z);
    for (const [a, c1] of [[-0.6, -0.45], [0.6, -0.45], [-0.6, 0.45], [0.6, 0.45]]) b2.dodaj(kostka(0.1, 0.6, 0.1), C, [x + a, h + 0.3, z + c1]);
    b2.dodaj(kostka(1.5, 0.9, 1.15), D, [x, h + 0.98, z]).dodaj(kostka(1.75, 0.08, 0.95), "#a8483c", [x, h + 1.66, z + 0.34], [0.62, 0, 0]).dodaj(kostka(1.75, 0.08, 0.95), "#8f3b32", [x, h + 1.66, z - 0.34], [-0.62, 0, 0]).dodaj(kostka(0.36, 0.46, 0.05), "#2a1a12", [x + 0.3, h + 0.86, z + 0.58]).dodaj(kostka(0.34, 0.05, 1), C, [x + 0.3, h + 0.34, z + 1], [0.62, 0, 0]);
    for (let i = 0; i < 4; i++) b2.dodaj(kostka(0.34, 0.03, 0.04), D, [x + 0.3, h + 0.52 - i * 0.12, z + 0.82 + i * 0.17]);
    b2.dodaj(toczony([[0, 0], [0.26, 0], [0.32, 0.14], [0.26, 0.12], [0, 0.06]], 14), "#c8a060", [x - 0.4, h, z + 1.1]);
    for (let i = 0; i < Math.min(3, ileProduktow("kury")); i++) b2.dodaj(kula(0.07), "#f4ead8", [x - 0.48 + i * 0.09, h + 0.13, z + 1.08 + (i % 2) * 0.08], [], [0.85, 1.15, 0.85]);
    for (let i = 0; i < 4; i++) zwierzak("kura" + (i % 2), i % 2 ? ["kura", { kolor: "#a8602c", kolor2: "#7a4020" }] : ["kura", { kolor: "#f0e8dc", kolor2: "#d8c8b4" }], i === 3 ? 1.5 : 1.2, x + 1.2 - i * 0.6, z + 2 + (i % 2) * 0.5, 1.7);
  }
  if (mamZwierze("koza")) {
    const [x, z] = ZWIERZETA_DOMU.koza.miejsce, h = y(x, z);
    b2.dodaj(walec(0.06, 0.07, 1, 8), C, [x - 0.9, h + 0.5, z]).dodaj(kula(0.42, 1), "#d8b860", [x - 0.4, h + 0.12, z - 0.7], [], [1.2, 0.5, 1]).dodaj(toczony([[0, 0], [0.16, 0], [0.2, 0.3], [0.17, 0.3], [0, 0.24]], 14), "#a8acb4", [x + 0.9, h, z - 0.5]);
    // Sznur z praniem, którego jednego kawałka już brakuje.
    for (const k of [-2.6, 0.2]) b2.dodaj(walec(0.05, 0.06, 1.9, 8), C, [x + k, h + 0.95, z - 1.7]);
    b2.dodaj(kostka(2.8, 0.02, 0.02), "#e8dcc0", [x - 1.2, h + 1.8, z - 1.7]);
    for (const [k, sz, wy, kolor] of [[-2.2, 0.5, 0.7, "#f0e8dc"], [-1.5, 0.34, 0.4, "#c84a4a"], [-0.95, 0.5, 0.34, "#4a7a9a"], [-0.3, 0.4, 0.62, "#f4f0e8"]]) b2.dodaj(kostka(sz, wy, 0.03), kolor, [x + k, h + 1.78 - wy / 2, z - 1.7]);
    zwierzak("koza", ["koza", { kolor: "#f0ebe0", kolor2: "#8a6a4a" }], 1.15, x, z, 0.9);
  }
  if (mamZwierze("ule")) {
    const [x, z] = ZWIERZETA_DOMU.ule.miejsce;
    for (const k of [-0.65, 0.65]) { const h = y(x + k, z); b2.dodaj(kostka(0.8, 0.12, 0.7), C, [x + k, h + 0.24, z]); for (const q of [-0.3, 0.3]) b2.dodaj(kostka(0.08, 0.24, 0.5), C, [x + k + q, h + 0.1, z]); for (let i = 0; i < 6; i++) b2.dodaj(kolko(0.33 - i * i * 0.009, 0.085, Math.PI * 2, 18), i % 2 ? "#d8a850" : "#c8963c", [x + k, h + 0.38 + i * 0.14, z], [Math.PI / 2, 0, 0]); b2.dodaj(kula(0.12), "#c8963c", [x + k, h + 1.18, z]).dodaj(kula(0.07, 1), "#2a1a10", [x + k, h + 0.5, z + 0.36], [], [1, 1, 0.4]); }
    for (let i = 0; i < 9; i++) s.dodaj(kula(0.028, 0), "#ffd040", [x + Math.sin(i * 2.4) * (0.5 + i * 0.07), y(x, z) + 0.8 + (i * 0.37) % 0.9, z + 0.5 + Math.cos(i * 1.9) * 0.4]);
  }
  if (postac.dom.stopien >= 2) {
    // Klapa do piwnicy przy ścianie domu.
    const [x, z] = KLAPA_PIWNICY, h = y(x, z);
    b2.dodaj(kostka(1.5, 0.22, 1.2), "#8d8478", [x, h + 0.08, z]); for (const k of [-0.32, 0.32]) { b2.dodaj(kostka(0.6, 0.07, 1), D, [x + k, h + 0.22, z]).dodaj(kostka(0.6, 0.03, 0.08), "#4a4e5a", [x + k, h + 0.265, z + 0.3]).dodaj(kostka(0.6, 0.03, 0.08), "#4a4e5a", [x + k, h + 0.265, z - 0.3]); }
    if (mamDomowika()) s.dodaj(kula(0.07), "#ffd880", [x + 0.55, h + 0.36, z + 0.45]);
  }
  const kto = ktoNaDworze();
  if (kto) { const [x, z] = [1.4, 3]; b2.dodaj(kostka(1.5, 0.08, 0.42), D, [x, y(x, z) + 0.42, z - 0.55]); for (const k of [-0.6, 0.6]) b2.dodaj(kostka(0.09, 0.4, 0.36), C, [x + k, y(x, z) + 0.2, z - 0.55]); zwierzak("osoba-" + kto, GOSCIE[kto].wyglad, 1.1, x, z + 0.3, 1.4); }
  const g = new THREE.Group();
  for (const [bryla, mat] of [[b2, MATERIAL], [s, MATERIAL_SWIATLA]]) { const siatka = bryla.siatka(); if (siatka) { const q = new THREE.Mesh(siatka, mat); q.receiveShadow = q.castShadow = mat === MATERIAL; o.bryly.push(siatka); g.add(q); } }
  g.position.set(o.x, y0, o.z); g.rotation.y = o.kat; o.obejscie.add(g);
}
function ruszObejscie(dt) {
  const o = miejsce?.rodzaj === "kraina" && dzialka();
  if (!o?.zwierzaki?.length || !o.obejscie.visible) return;
  for (const n of o.zwierzaki) {
    let idzie = 0;
    if (n.cel) {
      const d = Math.hypot(n.cel[0] - n.x, n.cel[1] - n.z), krok = Math.min(d, dt * 0.9);
      if (d < 0.08) { n.cel = null; n.czeka = 2 + Math.random() * 6; } else { n.kat = Math.atan2(n.cel[0] - n.x, n.cel[1] - n.z); n.x += Math.sin(n.kat) * krok; n.z += Math.cos(n.kat) * krok; idzie = 0.5; }
    } else if ((n.czeka -= dt) < 0) { const a = Math.random() * 6.3, d = Math.random() * n.r; n.cel = [n.domX + Math.sin(a) * d, n.domZ + Math.cos(a) * d]; }
    n.idzie += (idzie - n.idzie) * Math.min(1, dt * 8);
    n.model.grupa.position.set(n.x, miejsce.wysokosc(n.x, n.z), n.z); n.model.grupa.rotation.y += roznicaKatow(n.kat, n.model.grupa.rotation.y) * Math.min(1, dt * 6);
    ruszModel(n.model, { t: czasGry, idzie: n.idzie, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
  }
}
let premieDomu = "", zapowiedzWarty = "";
// Raz na sekundę.
function pilnujZyciaDomu() {
  if (odlozonaPostac) return;
  const p = postac.dom.wypoczety > 0 ? `${maCharakter("Sala kominkowa")}${maCharakter("Komnata skarbów")}` : "";
  if (p !== premieDomu) { premieDomu = p; przeliczPostac(); }
  const o = dzialka();
  if (!o) return;
  const blisko = Math.hypot(o.x - bohater.x, o.z - bohater.z) < 70;
  if (blisko && o.opisObejscia !== opisObejscia()) urzadzObejscie();
  if (o.obejscie) o.obejscie.visible = blisko;
  if (!wDomu(bohater.x, bohater.z, 2) || !mamDom()) return;
  porzadkiDomowika();
  if (wartaCzeka() && zapowiedzWarty !== dzisiaj()) { zapowiedzWarty = dzisiaj(); dziennik("🔔 Za płotem ktoś szepcze o twoich kurach. Przy furtce możesz stanąć na warcie.", "#ffd8a0"); }
}
// Co można zrobić na podwórku klawiszem E. Woła to domObok.
function podworkoObok(blisko) {
  if (wartaCzeka() && blisko([0, 14], 3)) return { opis: "🔔 Stań na nocnej warcie", zrob: zacznijWarte };
  for (const [id, z] of Object.entries(ZWIERZETA_DOMU)) if (mamZwierze(id) && blisko(z.miejsce, 2.3)) { const n = ileProduktow(id); return { opis: n ? `${z.zbierz} (${n})` : z.nazwa, zrob: () => { if (!n) return napisNad(bohater, "Jeszcze nic nie ma", "#ffd8a0", 15); zbierzProdukty(id); zagrajDzwiek("skrzynia"); zapiszGre(); } }; }
  return piwnicaWola() && blisko(KLAPA_PIWNICY, 2) ? { opis: krokPiwnicy().opis, zrob: zejdzDoPiwnicy } : null;
}

// ---------- Okno „Życie domu” ----------

function rozmowaZyciaDomu() {
  const { stopien } = postac.dom, miejsc = `${ileDomownikow()} / ${stopien}`, powod = powodPrzyjecia();
  const domownik = ([id, o]) => { const powod1 = mieszka(id) ? "" : czemuNieZostanie(id), d = postac.dom.domownicy?.[id]; return el("div", "", "kafel" + (mieszka(id) ? " mam" : ""), [el("strong", GOSCIE[id].nazwa), el("small", o.rola), el("small", o.opis), mieszka(id) ? el("small", d.dzien === dzisiaj() ? "✔ Pomoc na dziś odebrana" : "🎁 Czeka w domu") : powod1 ? el("small", powod1) : guzik("Zaproś na stałe", () => wprowadz(id))]); };
  const zwierze = ([id, z]) => el("div", "", "kafel" + (mamZwierze(id) ? " mam" : ""), [el("strong", `${z.ikona} ${z.nazwa}`), el("small", z.opis), el("small", `${MATERIALY[z.daje].ikona} ${MATERIALY[z.daje].nazwa}: ${z.minut} min`), mamZwierze(id) ? el("small", `${ileProduktow(id)} / ${z.maks}`) : guzik(stopien < z.od ? `Od: ${DOM.stopnie[z.od - 1].nazwa}` : `Kup · ${liczba(z.cena)} zł`, () => kupZwierze(id), stopien < z.od || postac.zloto < z.cena)]);
  const pokoj = ([nazwa1, c1]) => { const p = POKOJE.find((q) => q[0] === nazwa1), jest = p[5] <= stopien, braki = jest ? brakiPokoju(nazwa1) : []; return el("div", "", "kafel" + (jest && !braki.length ? " mam" : ""), [el("strong", `${jest && !braki.length ? "✔ " : ""}${nazwa1}`), el("small", c1.nazwa), el("small", c1.opis), !jest ? el("small", `Od: ${DOM.stopnie[p[5] - 1].nazwa}`) : braki.length ? el("small", "Brakuje:") : null, ...braki.map((g) => el("small", "• " + MEBLE[g[0]].nazwa))].filter(Boolean)); };
  pokazRozmowe("🏘️ Życie domu", ["Dom żyje wtedy, gdy ktoś w nim mieszka.",
    el("h3", "Domownicy"), el("p", miejsc, "ciche"), el("p", "Gość, któremu spełnisz dwie prośby, chętnie zostanie na stałe. Każdy domownik potrzebuje łóżka, a na każdym stopniu rozbudowy mieści się jeden więcej.", "ciche"), el("div", "", "kafle", Object.entries(DOMOWNICY).map(domownik)),
    mamDomowika() ? el("p", "🧦 Trzask pilnuje ogrodu i zwierząt.") : krokPiwnicy() ? el("p", piwnicaWola() ? "🕯️ Z piwnicy słychać hałasy. Klapa jest na dworze, przy ścianie domu." : "🕯️ Piwnica na dziś ucichła.") : null,
    el("h3", "Zwierzęta"), el("div", "", "kafle", Object.entries(ZWIERZETA_DOMU).map(zwierze)),
    el("h3", "Charakter pokoi"), el("p", "Ustaw w pokoju rzeczy, które do siebie pasują, a dostanie własny charakter i premię.", "ciche"), el("div", "", "kafle", Object.entries(CHARAKTERY).map(pokoj)),
    el("h3", "Przyjęcie"), el("p", powod ? powod + "." : "Raz w tygodniu zaproś pół miasta. Im lepiej poprowadzisz wieczór, tym większa nagroda.", "ciche"), powod ? null : el("div", "", "kafle", [kafelPrzepisu("🎉 Przyjęcie", [`Koszt: ${liczba(cenaPrzyjecia())} zł`], PRZYJECIE.koszt, 0, [guzik("Zaproś gości", wyprawPrzyjecie, !maMaterialy(PRZYJECIE.koszt) || postac.zloto < cenaPrzyjecia(), "glowny")])]),
    stopien >= WARTA.odStopnia ? el("p", "🔔 W nocy możesz raz na dobę stanąć przy furtce na warcie i obronić dom przed złodziejami.", "ciche") : null], [["Wróć", rozmowaDom]]);
}
Object.assign(OSIAGNIECIA, {
  pelnyDom: { ikona: "🏘️", nazwa: "Pełna chata", opis: "Miej w domu pięcioro domowników i domowika", warunek: (p) => Object.keys(p.dom.domownicy || {}).length >= 5 && (p.dom.piwnica?.etap || 0) >= 5 },
  duszaTowarzystwa: { ikona: "🎉", nazwa: "Dusza towarzystwa", opis: "Wypraw 3 przyjęcia", warunek: (p) => (p.dom.przyjecia || 0) >= 3 },
  strozKur: { ikona: "🐔", nazwa: "Stróż kur", opis: "Obroń dom na 5 nocnych wartach", warunek: (p) => (p.dom.warty || 0) >= 5 },
});
