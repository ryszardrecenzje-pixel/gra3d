// Rywal: wędrowna postać innej klasy, która rośnie razem z graczem i pamięta każde spotkanie. Czeka na placu miasta.
// postac.rywal: { imie, klasa, plec, poziom, ekwipunek, wyglad, spotkania: [true, gdy wygrał gracz], serce, koniec: "przyjaciel" | "wrog" }.

const RYWAL = { poziomy: [8, 18, 28, 40, 52, 66, 80], jakosci: ["zwykly", "solidny", "solidny", "rzadki", "rzadki", "epicki", "legendarny"], rewanz: 7 };
const IMIONA_RYWALI = { m: ["Ostrowid", "Jaromir", "Wszebor", "Racław", "Zbroimir"], k: ["Dobrawa", "Mirosza", "Ludmira", "Zdzisława", "Wojsława"] };
function nowyRywal() {
  const klasy = Object.keys(KLASY).filter((k) => k !== postac.klasa && k !== "odmieniec" && !KLASY[k].premium), plec = Math.random() < 0.5 ? "k" : "m";
  return { imie: losowy(IMIONA_RYWALI[plec].filter((x) => x !== postac.imie)), klasa: losowy(klasy), plec, poziom: 1, ekwipunek: {}, wyglad: {}, spotkania: [], serce: 0, koniec: null };
}
const wygranychZRywalem = () => postac.rywal.spotkania.filter(Boolean).length;
function uzbrojRywala(r) {
  const nr = Math.min(r.spotkania.length, RYWAL.poziomy.length - 1), jakosc = RYWAL.jakosci[nr];
  r.poziom = postac.poziom; r.ekwipunek = {};
  for (const m of MIEJSCA_WYGLADU) { const typ = Object.keys(SPRZET[r.klasa]).filter((t) => SPRZET[r.klasa][t].miejsce === m)[nr % 2] || Object.keys(SPRZET[r.klasa]).find((t) => SPRZET[r.klasa][t].miejsce === m); if (typ && (nr > 1 || !["glowa", "amulet"].includes(m))) r.ekwipunek[m] = { typ, jakosc }; }
  delete portrety[r.imie];
}
// Czy rywal teraz czeka w mieście. Po pojedynkach fabularnych wróg wraca co tydzień.
function rywalCzeka() {
  const r = postac.rywal, nr = r?.spotkania.length || 0;
  if (odlozonaPostac || r?.koniec === "przyjaciel") return false;
  if (r?.koniec === "wrog") return r.rewanz !== tydzienDaty();
  return nr < RYWAL.poziomy.length && postac.poziom >= RYWAL.poziomy[nr];
}
// Raz na sekundę.
function pilnujRywala() {
  if (miejsce.rodzaj !== "kraina") return;
  if (miejsce.rywal && !rywalCzeka()) { miejsce.grupa.remove(miejsce.rywal.model.grupa); miejsce.rywal = null; return; }
  if (miejsce.rywal || !rywalCzeka()) return;
  const r = postac.rywal ||= nowyRywal(), d = 6.6, zajete = [...miejsce.npc, miejsce.pomnik, miejsce.ozdobaSwieta].filter((x) => x?.x !== undefined);
  uzbrojRywala(r);
  const [x, z] = Array.from({ length: 48 }, (_, i) => [Math.sin(i * Math.PI / 24) * d, Math.cos(i * Math.PI / 24) * d]).filter(([px, pz]) => wolneMiejsce(px, pz, 0.8)).sort((p, q) => Math.min(...zajete.map((n) => Math.hypot(n.x - q[0], n.z - q[1]))) - Math.min(...zajete.map((n) => Math.hypot(n.x - p[0], n.z - p[1]))))[0] || [d, 0];
  const model = modelBohatera(r, 1.08); model.grupa.position.set(x, miejsce.wysokosc(x, z), z); model.grupa.rotation.y = Math.atan2(x, z);
  miejsce.grupa.add(model.grupa); miejsce.rywal = { x, z, model };
  dziennik(`⚔️ Na placu ktoś na ciebie czeka: ${r.imie}, ${nazwaKlasy(r).toLowerCase()}.`, "#ffd86a");
}
function ruszRywala() {
  const r = miejsce.rywal;
  if (!r || !(r.model.grupa.visible = odleglosc(r, bohater) < 50)) return;
  if (odleglosc(r, bohater) < 9) r.model.grupa.rotation.y = katDo(r, bohater);
  ruszModel(r.model, { t: czasGry, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
}
const rywalObok = () => (miejsce.rywal && odleglosc(miejsce.rywal, bohater) < 2.8 ? { opis: `Porozmawiaj: ${postac.rywal.imie}`, zrob: rozmowaRywala } : null);

// Kwestie kolejnych spotkań. wygral: czy ostatnim razem wygrał gracz.
function slowaRywala(r) {
  const nr = r.spotkania.length, wygral = r.spotkania.at(-1), kto = r.imie, k = r.plec === "k", f = (m, z) => (k ? z : m);
  const pamiec = nr && [kto, wygral ? losowy(["Wciąż boli mnie ramię. To, w które trafiło. I to drugie, z zazdrości.", "Ostatnio to ja leżałem na ziemi. Zapamiętałem niebo. Ładne było.", "Od tamtej walki ćwiczę o świcie. Nawet w święta."]) : losowy(["Ostatnio szybko poszło. Mam nadzieję, że to był zły dzień.", "Wracasz! Dobrze. Nie lubię, gdy ktoś leży za długo.", "Wygrana smakuje dziwnie, gdy nikt nie prosi o rewanż."])];
  if (pamiec && k) pamiec[1] = pamiec[1].replace("leżałem", "leżałam").replace("Zapamiętałem", "Zapamiętałam");
  if (r.koniec === "wrog") return [pamiec, [kto, "Tydzień minął. Miecz nie. Stawaj."]];
  return [
    [[kto, `Więc to o tobie mówią przy studni. ${f("Szedłem", "Szłam")} trzy dni, żeby zobaczyć, czy przesadzają.`], [kto, `Jestem ${kto}. Zapamiętaj, bo będziemy się widywać.`]],
    [pamiec, [kto, "Mam nową broń i starą dumę. Sprawdzimy, które cięższe?"]],
    [pamiec, [kto, "Wiesz, że wszyscy pytają mnie o ciebie? Nikt nie pyta ciebie o mnie. Zmieńmy to."]],
    [pamiec, [kto, `${f("Byłem", "Byłam")} pod kraterem. Też coś tam słyszę, gdy zasypiam. Myślałem, że tylko ja.`.replace("Myślałem", f("Myślałem", "Myślałam"))], [kto, "Nieważne. Broń w górę."]],
    [pamiec, [kto, "Moja wioska już nie istnieje. Ciebie wtedy tam nie było. Mnie też nie. Tylko jedno z nas ma prawo o tym zapomnieć."], [kto, "Bij mocno. Dziś tego potrzebuję."]],
    [pamiec, [kto, "Doliczyłam się wszystkich naszych walk. To najdłuższa rozmowa w moim życiu.".replace("Doliczyłam", f("Doliczyłem", "Doliczyłam"))]],
    [pamiec, [kto, "Ostatni raz. Potem albo staniemy obok siebie, albo już zawsze naprzeciwko."], [kto, "Nie oszczędzaj mnie. To byłaby obelga."]],
  ][Math.min(nr, 6)];
}
const ODPOWIEDZI_RYWALOWI = [["Cieszę się, że jesteś. Zaczynajmy.", 1, "Uśmiech trwa pół sekundy. To i tak długo."], ["Mniej gadania.", 0, "„Nareszcie ktoś rozsądny.”"], ["Znowu ty? Szkoda mojego czasu.", -1, "Coś gaśnie w tych oczach. Coś innego się zapala."]];
function rozmowaRywala() {
  const r = postac.rywal;
  pokazScene([...slowaRywala(r).filter(Boolean), { wybor: [...ODPOWIEDZI_RYWALOWI.map(([t, serce, odp]) => [t, () => { r.serce += serce; r.walczy = true; }, [["", odp]]]), ["Jeszcze nie teraz.", () => { r.walczy = false; }, [[r.imie, "Poczekam. Umiem czekać."]]]] }], () => { if (r.walczy) pojedynekZRywalem(); });
}
function pojedynekZRywalem() {
  const r = postac.rywal;
  r.walczy = false; uzbrojRywala(r);
  zacznijWyprawe({ loch: "korona", rozmiar: 0, pojedynek: r, spotkanieRywala: true });
  oglos(`⚔️ ${r.imie}`, `Spotkanie ${r.spotkania.length + 1}. Bilans: ty ${wygranychZRywalem()}, ${r.imie} ${r.spotkania.length - wygranychZRywalem()}.`);
}
function poSpotkaniu(wygral) {
  const r = postac.rywal, bylWrogiem = r.koniec === "wrog";
  wyprawa.spotkanieRywala = false;
  r.spotkania.push(wygral);
  if (bylWrogiem) r.rewanz = tydzienDaty();
  if (wygral) {
    const nr = Math.min(r.spotkania.length, 7);
    polozLup({ x: 0, z: 0 }, { zloto: 100 + postac.poziom * 40 }); polozLup({ x: 1, z: 1 }, { sprzet: losowyLup(postac.poziom, null, bylWrogiem ? "epicki" : nr > 6 ? zaWyczyn("rywal-7") : nr > 2 ? "epicki" : "rzadki", 1) });
    dajDoswiadczenie(progPoziomu() * 0.2);
    oglos("Wygrane spotkanie!", `${r.imie} podnosi się powoli i kiwa głową.`); zagrajDzwiek("zwyciestwo");
  }
  if (!bylWrogiem && r.spotkania.length >= RYWAL.poziomy.length) postac.kolejka.push("rywal-koniec");
  sprawdzOsiagniecia(); zapiszGre();
}
Object.assign(SCENY, {
  "rywal-koniec": () => {
    const r = postac.rywal, kto = r.imie, wygrane = wygranychZRywalem();
    return [["", "Siadacie na murku. Broń leży na ziemi, między wami, i wreszcie wygląda jak zwykłe żelazo."], [kto, `Siedem walk. ${wygrane} dla ciebie, ${r.spotkania.length - wygrane} dla mnie. ${wygrane > 3 ? "Mogę z tym żyć." : "I wciąż przychodzisz. To jest dopiero siła."}`],
      r.serce >= 0 ? [kto, "Nikt nigdy nie wracał. Tylko ty."] : [kto, "Nigdy nie było ci ze mną po drodze. Zauważyłam.".replace("Zauważyłam", r.plec === "k" ? "Zauważyłam" : "Zauważyłem")],
      { wybor: [
        ...(r.serce >= -2 ? [[odmieniec() ? "„Usiądź ze mną czasem. Nikt tego nie robi”." : "„Chodź ze mną. Obok, nie naprzeciwko”.", () => koniecRywala("przyjaciel"), [[kto, odmieniec() ? "Będę wpadać. Z winem i z nową blizną do obejrzenia." : "Dobrze. Ale chrapię i nie oddaję koców."], ["Iskra", "Policzyłam. To pierwszy raz, kiedy oboje się uśmiechacie."]]]] : []),
        ["„Zostańmy naprzeciwko. Tak jest uczciwiej”.", () => koniecRywala("wrog"), [[kto, "W takim razie co tydzień, na placu. Nie waż się spóźnić."], ["", "Odchodząc, nie ogląda się. Ale zwalnia."]]],
      ] }];
  },
});
function koniecRywala(co) {
  const r = postac.rywal;
  r.koniec = co; r.rewanz = tydzienDaty();
  if (co === "przyjaciel" && !odmieniec()) { postac.towarzysze.rywal = { ...nowyTowarzysz(), poziom: 4 }; dziennik(`${r.imie} czeka w karczmie. Możesz zabrać ze sobą.`, "#ffd86a"); }
  przeliczPostac(); zapiszGre();
}
ZRODLA_PREMII.push((dodaj) => { const k = postac.rywal?.koniec; if (k === "wrog") dodaj({ obrazenia: 0.06 }); else if (k && odmieniec()) dodaj({ zycieProc: 0.06 }); });
TOWARZYSZE.rywal = { get nazwa() { return postac?.rywal?.imie || "Rywal"; }, ukryty: () => !postac.towarzysze.rywal, cena: 0, atak: 0.26, opis: "Zna każdy twój ruch, bo przed każdym kiedyś uciekał.", rozwoj: {
  ostrze: { ikona: "⚔️", nazwa: "Stare porachunki", opis: "Atak +4%", cecha: { atak: 0.04 } },
  zaslona: { ikona: "💫", nazwa: "Znajome sztuczki", opis: "Szansa na ogłuszenie +2%", cecha: { ogluszenie: 0.02 } },
  duma: { ikona: "🔥", nazwa: "Ambicja", opis: "Twoje obrażenia +1,5%", premie: { obrazenia: 0.015 } },
} };
OSIAGNIECIA.rywal = { ikona: "🤺", nazwa: "Siedem spotkań", opis: "Dokończ historię z rywalem", warunek: (p) => Boolean(p.rywal?.koniec) };
