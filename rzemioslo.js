// Wielkie drzewko rzemiosła, takie samo dla każdej klasy: pień z pięciu dawnych umiejętności warsztatu, z każdej wyrasta gałąź w lewo i w prawo, a na czubku siedzi Arcymistrz.
// Działanie premii: zWarsztatu("nazwa") w miejscu, którego dotyczy (kuznia.js, alchemia.js, zasady.js). Zapisy pamiętają id, więc go nie zmieniaj.

// [przy której umiejętności pnia, strona, dział, umiejętności: [id, ikona, nazwa, opis, premie za poziom, ile poziomów]]
const GALEZIE_WARSZTATU = [
  [0, -1, "⛏️ Surowce", [
    ["odzysk", "♻️", "Nic się nie marnuje", "Rozbieranie sprzętu oddaje o 25% więcej surowców", { odzysk: 0.25 }, 3],
    ["zbiory", "🧺", "Pełny kosz", "Zbierasz o 1 sztukę więcej ziół, rud i kryształów", { zbiory: 1 }, 3],
    ["zwrot", "🧲", "Odzysk z ulepszeń", "Rozbieranie oddaje też połowę rudy i kryształów włożonych w ulepszenia", { zwrotHartu: 1 }, 1],
    ["wymiana", "🔁", "Wymiana surowców", "W dziale Półprodukty zamienisz 3 surowce z jednego lochu na 1 z innego ukończonego lochu", { wymiana: 1 }, 1]]],
  [0, 1, "🧱 Półprodukty", [
    ["forma", "🧱", "Oszczędna forma", "Szansa na drugi półprodukt za darmo +10%", { drugiPolprodukt: 0.1 }, 3],
    ["nauka", "📖", "Szybka nauka", "Wprawa w rzemiośle rośnie o 15% szybciej", { wprawa: 0.15 }, 3],
    ["piec", "🌋", "Wielki piec", "Szansa na drugi półprodukt za darmo +10%", { drugiPolprodukt: 0.1 }, 3],
    ["destylacja", "🧿", "Destylacja", "Esencja, serce lochu i pył wychodzą podwójnie z dodatkową szansą 25%", { drugaEsencja: 0.25 }, 1]]],
  [1, -1, "🏕️ Kuźnia polowa", [
    ["kowadlo", "⛺", "Składane kowadło", "Kujesz podczas przygody: półprodukty, rozbieranie i sprzęt do rzadkiego. Kowadło rozkładasz w Ekwipunku", { polowe: 1 }, 1],
    ["miech", "🪗", "Przenośny miech", "W polu także ulepszasz sprzęt i kujesz epicki", { polowe: 1 }, 1],
    ["torba", "🎒", "Torba runiarza", "W polu także wykuwasz i wkładasz runy oraz kujesz legendarny sprzęt, jeśli umiesz go wykuć w domu", { polowe: 1 }, 1],
    ["plecy", "🐢", "Kuźnia na plecach", "W polu kujesz też mityczny sprzęt, jeśli umiesz go wykuć w domu, i masz połowę premii swojej kuźni przy domu", { polowe: 1 }, 1]]],
  [1, 1, "⚗️ Alchemia", [
    ["wywar", "⏲️", "Gęsty wywar", "Eliksiry działają o 15% dłużej", { czasEliksiru: 0.15 }, 3],
    ["kociolek", "🍲", "Podwójny kociołek", "Szansa na drugi eliksir albo bombę za darmo +10%", { drugiEliksir: 0.1 }, 3],
    ["esencje", "🧪", "Mocne esencje", "Eliksiry są silniejsze o 6%", { mocEliksiru: 0.06 }, 3],
    ["trzeci", "🍾", "Mocna głowa", "Działają naraz trzy eliksiry zamiast dwóch", { trzeciEliksir: 1 }, 1]]],
  [2, -1, "🗡️ Zbrojmistrz", [
    ["klinga", "🗡️", "Dobra klinga", "Kunszt wykutej broni i drugiej ręki +2%", { kunsztBroni: 0.02 }, 3],
    ["wywazenie", "⚖️", "Wyważenie", "Szansa, że broń i druga ręka wyjdą o jakość lepsze, +5%", { arcBroni: 0.05 }, 3],
    ["damast", "🌀", "Dziwerowana stal", "Kunszt wykutej broni i drugiej ręki +2%", { kunsztBroni: 0.02 }, 3],
    ["dusza", "🔥", "Dusza ostrza", "Broń i druga ręka od rzadkiej jakości dostają jeden dodatkowy efekt", { efektBroni: 1 }, 1]]],
  [2, 1, "🛡️ Płatnerz", [
    ["nity", "🔩", "Gęste nity", "Kunszt wykutych hełmów, zbroi, rękawic i butów +2%", { kunsztZbroi: 0.02 }, 3],
    ["miara", "📏", "Szycie na miarę", "Szansa, że hełm, zbroja, rękawice i buty wyjdą o jakość lepsze, +5%", { arcZbroi: 0.05 }, 3],
    ["podszewka", "🧵", "Podwójna podszewka", "Kunszt wykutych hełmów, zbroi, rękawic i butów +2%", { kunsztZbroi: 0.02 }, 3],
    ["plyta", "🏰", "Zbroja jak mur", "Hełm, zbroja, rękawice i buty dostają jedną dodatkową premię do statystyki", { dodatekZbroi: 1 }, 1]]],
  [3, -1, "💍 Jubiler", [
    ["szlif", "💎", "Równy szlif", "Kunszt wykutych pierścieni i amuletów +2%", { kunsztBizuterii: 0.02 }, 3],
    ["lupa", "🔍", "Lupa jubilera", "Szansa, że pierścień i amulet wyjdą o jakość lepsze, +5%", { arcBizuterii: 0.05 }, 3],
    ["filigran", "🕸️", "Filigran", "Kunszt wykutych pierścieni i amuletów +2%", { kunsztBizuterii: 0.02 }, 3],
    ["oprawa", "👁️", "Dodatkowa oprawa", "Wykuty pierścień i amulet od rzadkiej jakości ma o jedno gniazdo na runę więcej", { gniazdoBizuterii: 1 }, 1]]],
  [3, 1, "⚒️ Hartownik", [
    ["zar", "🌡️", "Wyczucie żaru", "Szansa na udane ulepszenie +4%", { hartowanie: 0.04 }, 3],
    ["ostroznosc", "🧤", "Ostrożna ręka", "Nieudane ulepszenie oddaje 20% materiałów", { zwrotProby: 0.2 }, 3],
    ["rytm", "🥁", "Rytm młota", "Szansa, że ulepszenie da od razu dwa stopnie, +6%", { podwojnyHart: 0.06 }, 3],
    ["szczyt", "🏔️", "Dziesiąte uderzenie", "Sprzęt ulepszysz o jeden stopień wyżej niż dotąd", { szczytHartu: 1 }, 1]]],
  [4, -1, "🪬 Runiarz", [
    ["rylec", "🖋️", "Cienki rylec", "Szansa, że runa nie zużyje materiałów, +12%", { darmowaRuna: 0.12 }, 3],
    ["echo", "🔔", "Echo runy", "Szansa na drugą taką samą runę +10%", { drugaRuna: 0.1 }, 3],
    ["glebia", "🌌", "Głębokie znaki", "Runy w twoim sprzęcie są silniejsze o 6%", { mocRun: 0.06 }, 3],
    ["podarek", "🎁", "Runa w prezencie", "Wykuty sprzęt z gniazdem ma już w sobie losową runę", { runaWKuciu: 1 }, 1]]],
  [4, 1, "🏆 Mistrzowskie dzieła", [
    ["wzornik", "📐", "Wzornik", "Sam wybierasz, jaki dokładnie przedmiot powstanie", { wyborWzoru: 1 }, 1],
    ["zamysl", "🎨", "Zamysł", "Sam wybierasz jedną z dodatkowych premii wykuwanego sprzętu", { wyborDodatku: 1 }, 1],
    ["szkola", "🎓", "Własna szkoła", "Kunszt wszystkiego, co wykujesz, +1%", { kunszt: 0.01 }, 3],
    ["tchnienie", "🐲", "Tchnienie legendy", "Sam wybierasz moc wykutego legendarnego i mitycznego sprzętu", { wyborMocy: 1 }, 1]]],
];
const ARCYMISTRZ = ["arcymistrz", "🌠", "Arcymistrz", "Wszystko, co wykujesz, ma rangę wyższą o 1 i kunszt +3%", { rangaWyrobu: 1, kunszt: 0.03 }, 1];

const PREMIE_WARSZTATU = {}; // rodzaj premii → [[id umiejętności, ile za poziom]]
{
  const wpis = ([id, ikona, nazwa, slowa, premie, maks], dzial, reszta) => ({ id: "rz-" + id, ikona, nazwa, slowa, opis: slowa, premie, maks, dzial, ...reszta });
  for (const drogi of Object.values(UMIEJETNOSCI)) {
    drogi[4].opis = "Od pierwszego młotka do arcydzieł: lepszy sprzęt, runy, eliksiry i kuźnia, którą zabierzesz w drogę";
    for (const [nr, bok, dzial, lista] of GALEZIE_WARSZTATU) drogi[4].lista.push(...lista.map((x, i) => wpis(x, dzial, { galaz: { nr, bok, i } })));
    drogi[4].lista.push(wpis(ARCYMISTRZ, "🔨 Warsztat", { wymaga: 2, poziom: 60 }));
  }
  for (const [id, , , , premie] of [...GALEZIE_WARSZTATU.flatMap((g) => g[3]), ARCYMISTRZ]) for (const [co, ile] of Object.entries(premie)) (PREMIE_WARSZTATU[co] ||= []).push(["rz-" + id, ile]);
}
// Suma premii warsztatu. Liczy prosto z umiejętności, więc wolno jej używać także w środku liczenia premii postaci.
const zWarsztatu = (co) => PREMIE_WARSZTATU[co].reduce((s, [id, ile]) => s + (postac.umiejetnosci[id] || 0) * ile, 0);
const szansaWarsztatu = (co) => Math.random() < zWarsztatu(co);

// Woła to galazki.js: kto na kim rośnie i gdzie.
function posadzWarsztat(lista) {
  const pien = lista.filter((u) => !u.galaz);
  pien.forEach((u, i) => Object.assign(u, { rodzice: i ? [pien[i - 1]] : [], miejsce: { typ: "pien", nr: i, warsztat: true } }));
  for (const u of lista) if (u.galaz) { const { nr, bok, i } = u.galaz; Object.assign(u, { rodzice: [i ? lista[lista.indexOf(u) - 1] : pien[nr]], wymaga: i ? 2 : 1, miejsce: { typ: "dzial", nr, bok, i, warsztat: true } }); }
}
