// Wieża Mistrzów: 50 ułożonych pięter, każde z własnymi zasadami i do trzech gwiazdek. Wejście u Mistrza Ciszki.
// wyprawa.wieza: { nr, zasady, poziom, czas, najmniej, mikstury }. postac.wieza: { nr: maska gwiazdek }. Pełny automat tu nie działa.

const WIEZA = { odPoziomu: 10, poziom: [8, 2], sila: [1.1, 0.016], zycie: 0.4, odslona: 6, blizniacy: 10, nagrody: { 10: "mistrzowska", 30: "gwiezdna", 50: "szczytowa" } };
Object.assign(STROJE, {
  mistrzowska: { dzial: "plaszcz", nazwa: "Uczeń Wieży", kolor: "#5a6ad0", wieza: 10 }, gwiezdna: { dzial: "bron", nazwa: "Trzydzieste piętro", kolor: "#ffd86a", wieza: 30 }, szczytowa: { dzial: "plaszcz", nazwa: "Ze szczytu", kolor: "#e8e2f8", wieza: 50 },
});
// Zasady tylko z Wieży. Pozostałe (susza, szklo, burza, olbrzymy, wybuchy, uczta, furia, zapal) są wspólne z lochem tygodnia.
const ZASADY_WIEZY = {
  zwykle: { ikona: "✊", nazwa: "Bez umiejętności", opis: "Działają tylko zwykłe ataki" },
  stepione: { ikona: "🪵", nazwa: "Stępiona broń", opis: "Zwykłe ataki nic nie robią. Zostają umiejętności" },
  sploty: { ikona: "🪢", nazwa: "Tylko połączenia", opis: "Wrogowie mają osłonę, dopóki nie użyjesz na nich połączenia ciosów. Kto nie zna żadnego, zdejmuje ją dowolną umiejętnością" },
  refleks: { ikona: "⏱️", nazwa: "Tylko refleks", opis: "Idealny unik albo blok zdejmuje osłonę ze wszystkich na 6 sekund" },
  kolejnosc: { ikona: "👑", nazwa: "Po kolei", opis: "Zranić można tylko wroga ze złotym kręgiem" },
  lawa: { ikona: "🌋", nazwa: "Gorąca podłoga", opis: "Kto stoi w miejscu, ten się parzy" },
  trzy: { ikona: "🥚", nazwa: "Trzy trafienia", opis: "Każdy cios zabiera trzecią część życia, bez względu na pancerz" },
  bezUniku: { ikona: "🦶", nazwa: "Ciężkie buty", opis: "Nie ma przewrotów" },
  blizniacy: { ikona: "👥", nazwa: "Bliźniacy", opis: "Obaj muszą paść w ciągu 10 sekund, inaczej pierwszy wstanie" },
  przetrwaj: { ikona: "⏳", nazwa: "Przetrwaj", opis: "Wrogowie przychodzą bez końca. Wytrzymaj minutę" },
};
const opisZasady = (id) => ZASADY_WIEZY[id] || ZASADY_TYGODNIA[id];
// Piętro: [nazwa, układ, wrogowie (słabi, średni, silni) albo "boss", zasady, sekundy na drugą gwiazdkę, rodzaj komnaty].
const PIETRA_WIEZY = [
  ["Próg", "sala", [4, 1, 0], [], 25], ["Pierwsza lekcja", "korytarz", [3, 2, 0], ["zwykle"], 30], ["Stopy parzą", "krag", [4, 1, 0], ["lawa"], 25], ["Suche gardło", "krzyz", [3, 2, 0], ["susza"], 25], ["Strażnik parteru", "arena", "boss", [], 45],
  ["Tępe ostrze", "zakret", [4, 2, 0], ["stepione"], 30], ["Kto pierwszy", "sala", [4, 2, 0], ["kolejnosc"], 35], ["Kolce", "korytarz", [4, 2, 0], ["furia"], 30, "pulapki"], ["Szklanka", "krzyz", [3, 2, 1], ["szklo"], 25], ["Dwa cienie", "arena", "boss", ["blizniacy"], 65],
  ["Mrugnięcie", "sala", [2, 2, 0], ["refleks"], 40], ["Klepsydra", "krag", [4, 1, 0], ["przetrwaj"], 60], ["Mosty w burzy", "mosty", [3, 3, 0], ["burza"], 35], ["Jajko", "zakret", [3, 2, 0], ["trzy"], 30], ["Odźwierny", "arena", "boss", ["bezUniku"], 50],
  ["Węzeł", "krzyz", [2, 3, 0], ["sploty"], 40], ["Kryształ", "sala", [4, 2, 0], ["zapal"], 35, "obrona"], ["Wielkie i ciche", "blizniacze", [2, 2, 1], ["olbrzymy"], 40], ["Proch", "schody", [5, 2, 0], ["wybuchy"], 30], ["Gorący tron", "arena", "boss", ["lawa"], 55],
  ["Pięść", "krag", [3, 3, 0], ["zwykle", "uczta"], 40], ["Bez ucieczki", "korytarz", [4, 3, 0], ["bezUniku", "susza"], 40], ["Porządek", "krzyz", [3, 3, 1], ["kolejnosc", "zapal"], 45], ["Szkło i ogień", "sala", [4, 2, 0], ["szklo", "lawa"], 30], ["Ten, kto czeka", "arena", "boss", ["refleks"], 80],
  ["Kolczasta zasadzka", "zakret", [4, 2, 0], ["burza"], 50, "fale"], ["Trzy oddechy", "mosty", [3, 2, 0], ["trzy", "furia"], 30], ["Druga klepsydra", "blizniacze", [4, 2, 0], ["przetrwaj", "susza"], 60], ["Same słowa", "schody", [3, 3, 1], ["stepione", "olbrzymy"], 50], ["Bracia", "arena", "boss", ["blizniacy", "uczta"], 80],
  ["Supeł", "krag", [3, 3, 0], ["sploty", "burza"], 50], ["Domino", "korytarz", [6, 2, 0], ["wybuchy", "szklo"], 30], ["Ciche stopy", "krzyz", [3, 3, 1], ["lawa", "susza"], 45], ["Lista", "sala", [3, 4, 0], ["kolejnosc", "burza"], 50], ["Szklany pan", "arena", "boss", ["szklo", "trzy"], 50],
  ["Podwójny kryształ", "sala", [4, 3, 0], ["susza"], 50, "obrona"], ["Ciężkie kroki", "schody", [4, 3, 1], ["bezUniku", "olbrzymy"], 55], ["Oko w oko", "zakret", [2, 3, 1], ["refleks", "furia"], 55], ["Głodne ostrze", "krag", [4, 3, 0], ["zwykle", "lawa"], 45], ["Stopiony król", "arena", "boss", ["lawa", "burza"], 65],
  ["Trzecia klepsydra", "krzyz", [5, 2, 0], ["przetrwaj", "wybuchy"], 60], ["Jajko na moście", "mosty", [3, 3, 0], ["trzy", "bezUniku"], 40], ["Zawiłość", "blizniacze", [3, 3, 1], ["sploty", "susza"], 60], ["Kolejka do nieba", "sala", [4, 3, 1], ["kolejnosc", "lawa"], 60], ["Dwa końce", "arena", "boss", ["blizniacy", "burza"], 85],
  ["Pusta dłoń", "korytarz", [4, 3, 1], ["zwykle", "szklo"], 45], ["Wszystko naraz", "zakret", [5, 3, 0], ["burza", "wybuchy", "susza"], 50], ["Ostatni refleks", "krag", [3, 3, 1], ["refleks", "trzy"], 60], ["Próg nieba", "schody", [4, 3, 2], ["olbrzymy", "stepione"], 65], ["Mistrz", "arena", "boss", ["refleks", "lawa", "susza"], 100],
];
const lochPietraWiezy = (nr) => { const l = Object.keys(LOCHY); return l[Math.floor((nr - 1) * l.length / PIETRA_WIEZY.length)]; };
const zasadaWiezy = (id) => Boolean(wyprawa?.wieza?.zasady.includes(id));
const gwiazdki = (nr) => [1, 2, 4].filter((x) => (postac.wieza[nr] || 0) & x).length;
const sumaGwiazdek = () => Object.keys(postac.wieza).reduce((s, nr) => s + gwiazdki(nr), 0);
const najdalejWWiezy = () => Math.min(PIETRA_WIEZY.length, Math.max(0, ...Object.keys(postac.wieza).map(Number)) + 1);
const drugaGwiazdka = (nr) => (PIETRA_WIEZY[nr - 1][3].includes("przetrwaj") ? "bez mikstur" : `w ${PIETRA_WIEZY[nr - 1][4]} s`);

function ruszNaWieze(nr) {
  const [nazwa, , , zasady] = PIETRA_WIEZY[nr - 1];
  if (automat) { automat = false; dziennik("Mistrz Ciszko prosi, żeby tu walczyć samemu. Automatyczna gra jest wyłączona.", "#ffd8a0"); }
  zamknijOkno();
  zacznijWyprawe({ loch: lochPietraWiezy(nr), rozmiar: 0, ziarno: 1000 + nr * 37, wieza: { nr, zasady, poziom: Math.max(postac.poziom, WIEZA.poziom[0] + WIEZA.poziom[1] * nr), czas: 0, najmniej: 1, mikstury: postac.mikstury } });
  if (zasady.includes("blizniacy")) { const w = wrogowie.find((x) => x.rodzaj === "boss"), d = dodajWroga(w.id, w.x + 5, w.z, w.poziom, { rodzaj: "boss", sila: miejsce.silaKomnaty * 0.75 }); w.x -= 4; w.zycie = w.maks *= 0.75; for (const x of [w, d]) { wypchnij(x, x.r); x.domX = x.x; x.domZ = x.z; x.poSmierci = () => { if (wyprawa?.wieza) wyprawa.wieza.padl = { czas: czasGry, id: x.id, x: x.x, z: x.z }; }; } }
  oglos(`🗼 Piętro ${nr}: ${nazwa}`, zasady.map((id) => `${opisZasady(id).ikona} ${opisZasady(id).opis}`).join(". ") || "Zwykła walka. Pokaż, co umiesz.");
}
function trescWiezy() {
  const [, , sklad] = PIETRA_WIEZY[wyprawa.wieza.nr - 1], m = mieszkancy(wyprawa.loch);
  return sklad === "boss" ? { boss: bossLochu(wyprawa.loch) } : { ids: sklad.flatMap((ile, i) => Array(ile).fill(m[Math.min(i, m.length - 1)])) };
}
const silaWiezy = () => WIEZA.sila[0] + WIEZA.sila[1] * wyprawa.wieza.nr;
const odslon = (w) => { w.odslonietyDo = czasGry + WIEZA.odslona; };
const oslonietyWieza = (w) => Boolean(wyprawa?.wieza) && ((zasadaWiezy("sploty") || zasadaWiezy("refleks")) && !(w.odslonietyDo > czasGry) || zasadaWiezy("kolejnosc") && wyprawa.wieza.cel !== w);
const znaSplot = () => { const mam = new Set(["klasowy", ...listaCiosow().map((x) => x.id)]); return mojeSploty().some(([, s]) => s.a && mam.has(s.a) && mam.has(s.b)); };
function pokazOdsloniecie(w) { odslon(w); pierscien(w.x, w.z, 2.2, "swiatlo", 0.4); napisNad(w, "osłona pękła!", "#ffe08a", 16); }

function ruszWieze(dt) {
  const t = wyprawa.wieza;
  if (!t || wyprawa.stan !== "walka" || bohater.martwy) return;
  t.czas += dt; t.najmniej = Math.min(t.najmniej, bohater.zycie / maksZycie());
  const zywi = wrogowie.filter((w) => !w.martwy);
  if (zasadaWiezy("kolejnosc")) {
    if (!t.cel || t.cel.martwy) t.cel = zywi.sort((x, y) => odleglosc(x, bohater) - odleglosc(y, bohater))[0] || null;
    if (t.cel && (t.krag = (t.krag || 0) - dt) <= 0) { t.krag = 0.7; pierscien(t.cel.x, t.cel.z, 1.7, "swiatlo", 0.7); }
  }
  if (zasadaWiezy("lawa")) {
    const ruch = Math.hypot(bohater.x - (t.x ?? bohater.x), bohater.z - (t.z ?? bohater.z)) > 1.2;
    if (ruch || t.x === undefined) { t.x = bohater.x; t.z = bohater.z; t.stoi = 0; }
    t.stoi += dt;
    if (t.stoi > 1.6) { t.stoi -= 0.6; pierscien(bohater.x, bohater.z, 1.4, "ogien", 0.4); rozprysnij(bohater.x, bohater.y + 0.3, bohater.z, "ogien", 12, 3); bolWiezy(maksZycie() * 0.06, "Gorąca podłoga"); }
  }
  if (t.padl && zywi.some((w) => w.rodzaj === "boss") && czasGry - t.padl.czas > WIEZA.blizniacy) {
    const { id, x, z } = t.padl, w = dodajWroga(id, x, z, t.poziom, { rodzaj: "boss", sila: miejsce.silaKomnaty * 0.75 });
    t.padl = null; w.zycie = w.maks * 0.4; w.bezLupow = true; w.doswiadczenie = 0; w.poSmierci = () => { t.padl = { czas: czasGry, id, x: w.x, z: w.z }; };
    slup(x, z, "mrok", 1.4); rozzlosc(w, bohater); oglos("Bliźniak wstaje!", "Muszą paść prawie razem."); zagrajDzwiek("sztuczka");
  }
  if (zasadaWiezy("przetrwaj") && t.czas >= 60 && !t.dosc) { t.dosc = true; for (const w of zywi) { w.bezLupow = true; zabij(w); } }
}
// Ból od podłogi: omija uniki i pancerz, ale też może zabić.
function bolWiezy(ile, skad) {
  const b2 = bohater;
  if (b2.zycie > ile) { b2.zycie -= ile; b2.blysk = 0.1; napisRany(b2, "−" + liczba(ile), "#ff8a4a", 17); return; }
  b2.nietykalny = 0; b2.przewrot = -1; b2.oslonaOd = -9; b2.tarcza = 0; b2.zycie = 1; for (let i = 0; i < 40 && !b2.martwy && b2.zycie <= 1; i++) zranBohatera(maksZycie() * 9, null, skad);
}
// „Przetrwaj”: zamiast końca komnaty przychodzą następni.
function dolozWWiezy() {
  if (!zasadaWiezy("przetrwaj") || wyprawa.wieza.dosc) return false;
  const m = mieszkancy(wyprawa.loch), [x, z] = miejsce.plan.grupy.at(-1);
  zagrajDzwiek("sztuczka");
  for (let i = 0; i < 5; i++) { const w = dodajWroga(m[i % 4 === 3 ? 1 : 0], x + Math.cos(i * 1.3) * 3, z + Math.sin(i * 1.3) * 3, wyprawa.wieza.poziom, { sila: miejsce.silaKomnaty }); wypchnij(w, 0.7); w.bezLupow = true; w.doswiadczenie *= 0.3; rozprysnij(w.x, 0.7, w.z, "mrok", 14); rozzlosc(w, bohater); }
  return true;
}
function koniecPietraWiezy() {
  const t = wyprawa.wieza, { nr } = t, [nazwa, , , zasady, limit] = PIETRA_WIEZY[nr - 1], bezMikstur = postac.mikstury >= t.mikstury, dawniej = postac.wieza[nr] || 0, przedSuma = sumaGwiazdek();
  const zdobyte = [true, zasady.includes("przetrwaj") ? bezMikstur : t.czas <= limit, t.najmniej >= WIEZA.zycie], maska = zdobyte.reduce((s, tak, i) => s | (tak ? 1 << i : 0), 0);
  postac.wieza[nr] = dawniej | maska;
  const nowe = sumaGwiazdek() - przedSuma, zloto = nowe * (40 + t.poziom * 12);
  postac.zloto += zloto; if (nowe) dajDoswiadczenie(progPoziomu() * 0.06 * nowe);
  if (!dawniej) { dodajMaterial("esencja", 1 + Math.floor(nr / 10)); if (nr % 5 === 0) polozLup(bohater, { sprzet: losowyLup(t.poziom, wyprawa.loch, nr % 10 ? "epicki" : "legendarny", 1) }); }
  if (WIEZA.nagrody[nr]) dajStroj(WIEZA.nagrody[nr]);
  zagrajDzwiek("zwyciestwo"); sprawdzOsiagniecia(); zapiszGre();
  const w = wyprawa, warunki = ["Piętro przebyte", `Druga gwiazdka: ${drugaGwiazdka(nr)}`, "Życie nigdy poniżej 40%"];
  setTimeout(() => {
    if (wyprawa !== w || bohater.martwy || okno) return;
    pokazRozmowe(`🗼 Piętro ${nr}: ${nazwa}`, [el("p", zdobyte.map((x) => (x ? "⭐" : "☆")).join(" "), "gwiazdki"), el("ul", "", "cele", warunki.map((x, i) => el("li", `${zdobyte[i] ? "⭐" : "☆"} ${x}`))), el("p", `Czas: ${Math.round(t.czas)} s.${nowe ? ` Nagroda: ${liczba(zloto)} zł i doświadczenie.` : " Te gwiazdki masz już od dawna."}`, "nagroda")],
      [...(nr < PIETRA_WIEZY.length ? [["Następne piętro", () => ruszNaWieze(nr + 1)]] : []), ["Jeszcze raz", () => ruszNaWieze(nr)]]);
  }, 1500);
}
function rozmowaWieza() {
  const dalej = najdalejWWiezy(), kafle = PIETRA_WIEZY.map(([nazwa, , , zasady], i) => {
    const nr = i + 1, b2 = guzik(`${nr}`, () => ruszNaWieze(nr), nr > dalej), ile = gwiazdki(nr);
    b2.append(el("small", nr > dalej ? "🔒" : "★".repeat(ile) + "☆".repeat(3 - ile))); b2.title = nr > dalej ? "Najpierw przejdź poprzednie piętro" : `${nazwa}. ${zasady.map((id) => opisZasady(id).nazwa).join(", ") || "Bez dodatkowych zasad"}`; b2.setAttribute("aria-label", `Piętro ${nr}: ${b2.title}, gwiazdki: ${ile}`);
    return b2;
  }), [nazwa, , , zasady] = PIETRA_WIEZY[dalej - 1];
  pokazRozmowe("🗼 Wieża Mistrzów", postac.poziom < WIEZA.odPoziomu ? [el("p", `🔒 Wieża otwiera się od ${WIEZA.odPoziomu}. poziomu.`, "ostrzezenie")] : ["„Pięćdziesiąt pięter. Na każdym ktoś kiedyś się czegoś nauczył. Zwykle boleśnie.”",
    el("p", `Gwiazdki: ${sumaGwiazdek()} z ${PIETRA_WIEZY.length * 3}. Pierwsza jest za przejście, druga za czas, a trzecia, gdy życie nigdy nie spadnie poniżej 40%. Wrogowie mają co najmniej twój poziom.`),
    el("div", "", "kafel mam", [el("strong", `Piętro ${dalej}: ${nazwa}`), ...zasady.map((id) => el("small", `${opisZasady(id).ikona} ${opisZasady(id).nazwa}: ${opisZasady(id).opis}`)), el("small", `Druga gwiazdka: ${drugaGwiazdka(dalej)}`), guzik("Wejdź", () => ruszNaWieze(dalej), false, "glowny")]),
    el("h3", "Wszystkie piętra"), el("div", "", "pietra", kafle)], [["Wróć do Mistrza", rozmowaMistrz]]);
}
OSIAGNIECIA.wieza = { ikona: "🗼", nazwa: "Szczyt", opis: "Przejdź 50 pięter Wieży Mistrzów", warunek: (p) => Boolean(p.wieza?.[50]) };
OSIAGNIECIA.gwiazdki = { ikona: "⭐", nazwa: "Własne niebo", opis: "Zdobądź 100 gwiazdek w Wieży Mistrzów", warunek: (p) => p === postac && sumaGwiazdek() >= 100 };
