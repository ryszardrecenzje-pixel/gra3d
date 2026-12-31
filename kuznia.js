// Kucie w trzech miejscach: u kowala w mieście, we własnej kuźni przy domu i na polowym kowadle podczas przygody.
// postac.dom.kuznia: stopień kuźni, 0 albo brak to pusta parcela. Przedmiot z kunsztem ma pola: kunszt (o ile większe premie), kowal (imię), nadranga (o ile ranga jest wyższa niż zwykle), dodatkowe (premie i efekty ponad jakość), gniazdo.

const KUZNIA = { miejsce: [3.9, 5.4], obrot: -0.75, stopnie: [ // kunszt: większe premie wykutego sprzętu, ranga: dodatkowe rangi, arcydzielo: szansa na jakość wyżej
  { nazwa: "Palenisko pod daszkiem", poziom: 5, koszt: { zloto: 800, ruda: 30, skora: 15 }, kunszt: 0.04, ranga: 0, arcydzielo: 0.02 },
  { nazwa: "Kuźnia z miechem", poziom: 20, koszt: { zloto: 5000, stal: 20, garbowana: 10 }, kunszt: 0.06, ranga: 0, arcydzielo: 0.04 },
  { nazwa: "Kamienna kuźnia", poziom: 38, koszt: { zloto: 25000, stal: 50, klejnot: 20, esencja: 30 }, kunszt: 0.08, ranga: 1, arcydzielo: 0.06 },
  { nazwa: "Kuźnia mistrza", poziom: 55, koszt: { zloto: 70000, stal: 90, klejnot: 40, serce: 6 }, kunszt: 0.1, ranga: 1, arcydzielo: 0.08 },
  { nazwa: "Kuźnia legend", poziom: 80, koszt: { zloto: 220000, stal: 160, esencja: 90, serce: 18 }, kunszt: 0.12, ranga: 2, arcydzielo: 0.1 },
] };
const TYTULY_KUCIA = { kowal: "Kowal Dobromir", dom: "Kuźnia w domu", pole: "Polowe kowadło" };
const POLOWA_JAKOSC = ["", "rzadki", "epicki", "legendarny", "mityczny"]; // najlepsza jakość na polowym kowadle, według liczby umiejętności
let miejsceKucia = "kowal"; // wraca do "kowal", gdy zamknie się okno kucia (interfejs.js)

const stopienKuzni = () => postac.dom.kuznia || 0;
const kujeWDomu = () => miejsceKucia === "dom" && !odlozonaPostac && !postac.jednoZycie; // wtedy materiały i sprzęt ze wspólnej skrzyni liczą się jak własne
function premiaKuzni() {
  const s = KUZNIA.stopnie[stopienKuzni() - 1], czesc = !s || odlozonaPostac ? 0 : miejsceKucia === "dom" ? 1 : miejsceKucia === "pole" && zWarsztatu("polowe") >= 4 ? 0.5 : 0;
  return czesc ? { kunszt: s.kunszt * czesc, ranga: Math.floor(s.ranga * czesc), arcydzielo: s.arcydzielo * czesc } : { kunszt: 0, ranga: 0, arcydzielo: 0 };
}
const grupaWyrobu = (gdzie) => ({ bron: "Broni", druga: "Broni", pierscien: "Bizuterii", amulet: "Bizuterii" }[gdzie] || "Zbroi");
const kunsztWyrobu = (gdzie) => premiaKuzni().kunszt + zWarsztatu("kunszt") + zWarsztatu("kunszt" + grupaWyrobu(gdzie));
const nadrangaWyrobu = () => premiaKuzni().ranga + zWarsztatu("rangaWyrobu");
const szansaArcydziela = (gdzie) => Math.min(0.85, 0.05 + premia("arcydzielo") + premiaKuzni().arcydzielo + zWarsztatu("arc" + grupaWyrobu(gdzie)));
// Wyjątkowy sprzęt powstaje tylko we własnej kuźni (wyjatkowe.js), a w polu wtedy, gdy ma ją przy domu.
const jakoscTu = (jakosc) => !(jestWyjatkowy(jakosc) && (miejsceKucia === "kowal" || !umieWykuc(jakosc))) && jakoscWPolu(jakosc);
const jakoscWPolu = (jakosc) => miejsceKucia !== "pole" || KOLEJNOSC_JAKOSCI.indexOf(jakosc) <= KOLEJNOSC_JAKOSCI.indexOf(POLOWA_JAKOSC[Math.min(4, zWarsztatu("polowe"))]);

// Kunszt powiększa dodatnie premie. Na niskich rangach zaokrąglenie zjadłoby cały zysk, więc największa premia rośnie zawsze co najmniej o 1.
function dodajKunszt(p, kunszt) {
  if (!(kunszt > 0)) return p;
  const dobre = Object.keys(p.premie).filter((id) => p.premie[id] > 0), suma = () => dobre.reduce((s, id) => s + p.premie[id], 0), przed = suma();
  for (const id of dobre) p.premie[id] = Math.round(p.premie[id] * (1 + kunszt));
  if (dobre.length && suma() === przed) p.premie[dobre.reduce((x, y) => (p.premie[y] > p.premie[x] ? y : x))]++;
  p.kunszt = Math.round(kunszt * 1000) / 1000;
  return p;
}
// Wykończenie świeżego wyrobu: umiejętności warsztatu i premie kuźni.
function wykonczWyrob(p, gdzie, { moc, wtop } = {}) {
  const grupa = grupaWyrobu(gdzie), dobry = JAKOSCI[p.jakosc].gniazda > 0, kunszt = kunsztWyrobu(gdzie), nadranga = nadrangaWyrobu();
  const dodatki = grupa === "Zbroi" ? zWarsztatu("dodatekZbroi") : 0, efekty = grupa === "Broni" && dobry ? zWarsztatu("efektBroni") : 0;
  if (dodatki || efekty) { p.dodatkowe = { dodatki, efekty }; dodajLosowe(p, dodatki, efekty); }
  if (wtop) p.efekty[wtop] = EFEKTY[wtop].wartosc;
  if (grupa === "Bizuterii" && dobry && zWarsztatu("gniazdoBizuterii")) p.gniazdo = 1;
  if (zWarsztatu("wyborMocy") && zMoca(p.jakosc) && Object.hasOwn(MOCE, moc || "")) p.moc = moc;
  if (dobry && zWarsztatu("runaWKuciu")) p.runy = [losowy(Object.keys(RUNY))];
  dodajKunszt(p, kunszt);
  if (kunszt > 0 || nadranga) p.kowal = postac.imie;
  if (nadranga) p.nadranga = nadranga;
  return p;
}
const opisKunsztu = (p) => (p.kowal ? el("span", `⚒️ Kunszt +${procent(p.kunszt || 0)}, dzieło: ${p.kowal}`, "kunszt") : null);

// ---------- Rozbieranie i surowce ----------

// Ile materiałów daje rozebranie. kl: klasa, do której należy przedmiot.
function odzyskZ(p, kl = postac.klasa) {
  const wiecej1 = zWarsztatu("odzysk"), z = {}, dodaj = (id, ile) => { if (ile > 0) z[id] = (z[id] || 0) + ile; }, n = p.hart || 0;
  for (const [id, ile] of Object.entries(SPRZET[kl][p.typ].koszt)) dodaj(id, Math.ceil(ile / 2) + Math.round(ile / 2 * wiecej1));
  dodaj("esencja", Math.round(JAKOSCI[p.jakosc].esencja * (1 + wiecej1)));
  if (n && zWarsztatu("zwrotHartu")) { dodaj("ruda", Math.floor(n * (n + 1) / 2)); dodaj("krysztal", Math.floor(n * (n + 1) * 0.375)); }
  return z;
}
const rzeczyZeSkrzyni = () => (kujeWDomu() ? daneSkrzyni().rzeczy.filter((r) => SPRZET[r.klasa]?.[r.p.typ]) : []);
const poRuchuSkrzyni = () => { daneSkrzyni().zmiana = Date.now(); zapiszKonto(); };
function wyjmijNaDobre(r) { const s = daneSkrzyni(); s.rzeczy = s.rzeczy.filter((x) => x !== r); wyjmijRuny(r.p); poRuchuSkrzyni(); }
function rozbierzZeSkrzyni(r) {
  if (!rzeczyZeSkrzyni().includes(r)) return false;
  for (const [id, ile] of Object.entries(odzyskZ(r.p, r.klasa))) dodajMaterial(id, ile);
  wyjmijNaDobre(r); zdobadzWprawe(1); zagrajDzwiek("mocny"); zapiszGre();
  return true;
}
function rysujSkrzynieKuzni() {
  const rzeczy = rzeczyZeSkrzyni(), m = Object.entries(daneSkrzyni().materialy).filter(([id, ile]) => ile > 0 && MATERIALY[id]);
  return [el("p", "Kucie w domu samo sięga do wspólnej skrzyni: najpierw idą materiały z plecaka, a potem ze skrzyni. Sprzęt ze skrzyni rozbierzesz tutaj albo wtopisz w nowy przedmiot w dziale Wykuwanie.", "ciche"),
    el("h3", "Materiały w skrzyni"), m.length ? el("div", "", "materialy", m.map(([id, ile]) => el("span", "", "", [ikonaMaterialu(id), el("b", `${MATERIALY[id].nazwa} ${ile}`)]))) : el("p", "Pusto. Materiały włożysz w oknie Skrzynia.", "ciche"),
    el("h3", `Sprzęt w skrzyni: ${rzeczy.length}`), rzeczy.length ? el("div", "", "kafle", rzeczy.map((r) => {
      const w = SPRZET[r.klasa][r.p.typ];
      let pewny = !cennaRzecz(r.p);
      const b2 = guzik("🔨 Rozbierz", () => { if (!pewny) { pewny = true; b2.textContent = "Na pewno? To cenna rzecz"; return; } if (rozbierzZeSkrzyni(r)) rozmowaKowal(); });
      return el("div", "", "kafel j-" + r.p.jakosc, [el("div", "", "rzad", [ikonaSprzetu(r.p.typ, w.miejsce, r.p.jakosc), el("strong", `${w.nazwa}${r.p.hart ? ` +${r.p.hart}` : ""}`)]), el("small", `${JAKOSCI[r.p.jakosc].nazwa}, ranga ${r.p.stopien}, ${KLASY[r.klasa].nazwa.toLowerCase()}`), el("div", "", "koszt drobny", Object.entries(odzyskZ(r.p, r.klasa)).map(([id, ile]) => el("span", `${MATERIALY[id].ikona} ${MATERIALY[id].nazwa} +${ile}`))), b2]);
    })) : el("p", "Pusto.", "ciche")];
}
const WYMIANA_SUROWCOW = 3;
function kafelWymiany() {
  if (!zWarsztatu("wymiana")) return null;
  const w = wyborKowala, cele = [...new Set(wszystkieLochy().filter((id) => postac.ukonczone[id]).map((id) => SUROWCE_LOCHOW[id]))].filter(Boolean), mam = [...new Set(Object.values(SUROWCE_LOCHOW))].filter((id) => ileMaterialu(id) >= WYMIANA_SUROWCOW);
  if (!mam.includes(w.oddaje)) w.oddaje = mam[0];
  if (!cele.includes(w.bierze) || w.bierze === w.oddaje) w.bierze = cele.find((id) => id !== w.oddaje);
  const lista = (pole, ids, opis) => { const s = el("select"); s.append(...ids.map((id) => new Option(`${MATERIALY[id].ikona} ${MATERIALY[id].nazwa} (${ileMaterialu(id)})`, id))); s.value = w[pole] || ""; s.setAttribute("aria-label", opis); s.onchange = () => { w[pole] = s.value; rozmowaKowal(); }; return s; };
  const mozna = mam.length > 0 && Boolean(w.bierze);
  return el("div", "", "kafel wymiana", [el("strong", "🔁 Wymiana surowców"), el("small", `${WYMIANA_SUROWCOW} za 1. Dostaniesz tylko surowce z ukończonych lochów.`), ...(mozna ? [lista("oddaje", mam, "Oddajesz"), lista("bierze", cele.filter((id) => id !== w.oddaje), "Dostajesz")] : [el("small", `Potrzebujesz ${WYMIANA_SUROWCOW} jednakowych surowców z lochu.`, "brak")]),
    guzik("Wymień", () => { const koszt = { [w.oddaje]: WYMIANA_SUROWCOW }; if (!maMaterialy(koszt)) return; zaplac(koszt); dodajMaterial(w.bierze, 1); zagrajDzwiek("moneta"); zapiszGre(); rozmowaKowal(); }, !mozna)]);
}

// ---------- Okno kucia ----------

const wyborKowala = { dzial: "ulepsz", miejsce: "bron", jakosc: "zwykly", zestaw: "", wzor: "", dodatek: "", moc: "", wtop: "" };
// Sprzęt z efektem, który można wtopić w nowy przedmiot: z plecaka i ze skrzyni. Klucz trzyma wybór, dopóki lista się nie zmieni.
const doWtopienia = () => (miejsceKucia !== "dom" ? [] : [...postac.plecak.filter((p) => !p.blokada).map((p) => ({ p, nazwa: tytulPrzedmiotu(p) })), ...rzeczyZeSkrzyni().map((r) => ({ p: r.p, r, nazwa: `📦 ${SPRZET[r.klasa][r.p.typ].nazwa}${r.p.hart ? ` +${r.p.hart}` : ""}` }))]
  .flatMap((x, i) => Object.keys(x.p.efekty || {}).map((efekt) => ({ ...x, efekt, klucz: `${i}|${x.p.typ}|${x.p.stopien}|${efekt}` }))));

function rozmowaKowal(gdzie = null) {
  if (gdzie) miejsceKucia = gdzie;
  const w = wyborKowala, pole = miejsceKucia === "pole", polowe = pole ? zWarsztatu("polowe") : 9, tresc = [], przyciski = [];
  const rzad = (lista, co) => el("div", "", "wybor", lista.map(([id, nazwa]) => { const b2 = guzik(nazwa, () => { w[co] = id; rozmowaKowal(); }); b2.setAttribute("aria-pressed", w[co] === id); return b2; }));
  const dzialy = [polowe >= 2 && ["ulepsz", "⬆️ Ulepszanie"], ["wykuj", "🔨 Wykuwanie"], ["polprodukty", "🧱 Półprodukty"], polowe >= 3 && ["runy", "◆ Runy"], postac.klasa === "nekromanta" && polowe >= 2 && ["szkielet", "🦴 Szkielet"], ["rozbierz", "♻️ Rozbieranie"], kujeWDomu() && ["skrzynia", "📦 Skrzynia"], miejsceKucia === "dom" && !odlozonaPostac && ["kuznia", "🏗️ Kuźnia"]].filter(Boolean);
  if (!dzialy.some(([id]) => id === w.dzial)) w.dzial = "wykuj";
  tresc.push(el("p", `Poziom rzemiosła ${poziomRzemiosla()} (wprawa ${postac.warsztat.wprawa}/${postac.warsztat.poziom * 6})`), opisMiejscaKucia(), rzad(dzialy, "dzial"));
  if (w.dzial === "ulepsz") {
    const p = postac.ekwipunek[w.miejsce];
    tresc.push(el("p", "Do +3 zawsze się udaje. Dalej szansa maleje, ale przedmiot nigdy nie ginie.", "ciche"), poleconeUlepszenie(), rzad(Object.entries(MIEJSCA), "miejsce"));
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
  } else if (w.dzial === "wykuj") wykuwanie(w, tresc, przyciski, rzad);
  else if (w.dzial === "polprodukty") tresc.push(...kaflePolproduktow(), kafelWymiany());
  else if (w.dzial === "runy") tresc.push(...kafleRun());
  else if (w.dzial === "szkielet") tresc.push(...kafleSzkieletu());
  else if (w.dzial === "skrzynia") tresc.push(...rysujSkrzynieKuzni());
  else if (w.dzial === "kuznia") tresc.push(...rozbudowaKuzni());
  else tresc.push(...rozbieranieWielu(() => rozmowaKowal()));
  pokazRozmowe(TYTULY_KUCIA[miejsceKucia], tresc, przyciski);
}
function opisMiejscaKucia() {
  if (miejsceKucia === "dom") { const s = KUZNIA.stopnie[stopienKuzni() - 1], k = premiaKuzni(); return el("p", s ? `${s.nazwa}: kunszt +${procent(k.kunszt)}, ranga +${k.ranga}, szansa na lepszą jakość +${procent(k.arcydzielo)}.` : "Przy samym stole kujesz tak jak u kowala. Lepszy sprzęt powstaje dopiero w kuźni, którą postawisz na działce.", s ? "nagroda" : "ciche"); }
  return miejsceKucia === "pole" ? el("p", `Na polowym kowadle powstanie sprzęt najwyżej takiej jakości: ${JAKOSCI[KOLEJNOSC_JAKOSCI.filter(jakoscTu).at(-1)].nazwa.toLowerCase()}.`, "ciche") : null;
}
function wykuwanie(w, tresc, przyciski, rzad) {
  if (!jakoscTu(w.jakosc)) w.jakosc = "zwykly";
  const lochy = wszystkieLochy().filter((id) => postac.ukonczone[id] && ileMaterialu(SUROWCE_LOCHOW[id]) >= 3), dobra = KOLEJNOSC_JAKOSCI.indexOf(w.jakosc) >= 2, lista = SPRZET[postac.klasa], typy = Object.keys(lista).filter((t) => lista[t].miejsce === w.miejsce), wtopy = dobra ? doWtopienia() : [];
  if (!lochy.includes(w.zestaw)) w.zestaw = "";
  if (!zWarsztatu("wyborWzoru") || !typy.includes(w.wzor)) w.wzor = "";
  if (!wtopy.some((x) => x.klucz === w.wtop)) w.wtop = "";
  const koszt = { ...kosztWyrobu(w.miejsce, w.jakosc), ...(dobra && w.zestaw ? { [SUROWCE_LOCHOW[w.zestaw]]: 3 } : {}) }, brak = JAKOSCI_WYROBU[w.jakosc] > poziomRzemiosla();
  const lista1 = (pole, nazwa, opcje) => { const s = el("select"); s.append(...opcje.map(([id, t]) => new Option(t, id))); s.value = w[pole]; s.onchange = () => { w[pole] = s.value; rozmowaKowal(); }; return el("label", "", "przelacznik", [el("span", nazwa), s]); };
  tresc.push(rzad(Object.entries(MIEJSCA), "miejsce"), rzad(KOLEJNOSC_JAKOSCI.filter(jakoscTu).map((j) => [j, JAKOSCI[j].nazwa]), "jakosc"), opisWymogowKucia());
  if (dobra) tresc.push(el("p", "Za 3 surowce z ukończonego lochu przedmiot należy do jego zestawu.", "ciche"), rzad([["", "Bez zestawu"], ...lochy.map((id) => [id, ZESTAWY[id].nazwa])], "zestaw"));
  if (zWarsztatu("wyborWzoru")) tresc.push(lista1("wzor", "Przedmiot", [["", "Losowy"], ...typy.map((t) => [t, `${lista[t].nazwa}: ${opisPremii(lista[t].premie)}`])]));
  if (zWarsztatu("wyborDodatku") && JAKOSCI[w.jakosc].dodatki) tresc.push(lista1("dodatek", "Dodatkowa premia", [["", "Losowa"], ...Object.entries(OPISY_STATYSTYK).map(([id, o]) => [id, o.nazwa])]));
  if (zWarsztatu("wyborMocy") && KOLEJNOSC_JAKOSCI.indexOf(w.jakosc) >= 3) tresc.push(lista1("moc", "Moc legendarna", [["", "Losowa"], ...Object.entries(MOCE).map(([id, m]) => [id, `${m.ikona} ${m.nazwa}`])]));
  if (dobra && miejsceKucia === "dom") tresc.push(wtopy.length ? lista1("wtop", "Wtop przedmiot", [["", "Nic"], ...wtopy.map((x) => [x.klucz, `${x.nazwa}: ${EFEKTY[x.efekt].nazwa} +${procent(EFEKTY[x.efekt].wartosc)}`])]) : null, el("p", wtopy.length ? "Wtopiony przedmiot znika, a jego efekt przechodzi na nowy. Runy z niego wracają do ciebie." : "Gdy masz w plecaku albo w skrzyni sprzęt z efektem specjalnym, możesz go tu wtopić i przenieść efekt na nowy przedmiot.", "ciche"));
  const k = kunsztWyrobu(w.miejsce);
  tresc.push(el("p", `Powstanie ${w.wzor ? "wybrany" : "losowy"} przedmiot, ranga ${rangaWyrobu()}. Wymaga poziomu rzemiosła ${JAKOSCI_WYROBU[w.jakosc]}.`, brak ? "ostrzezenie" : ""), el("p", `${jakoscArcydziela(w.jakosc) === w.jakosc ? "Lepszej jakości nie da się tu osiągnąć." : `Szansa na jakość o stopień lepszą: ${procent(szansaArcydziela(w.miejsce))}.`}${k > 0 ? ` Kunszt: premie większe o ${procent(k)}.` : ""}`, k > 0 ? "nagroda" : "ciche"), el("p", "", "koszt", opisKosztu(koszt)));
  przyciski.push(["Wykuj", () => {
    if (plecakPelny()) return dziennik("Plecak jest pełny.", "#ff9a8a");
    if (!maMaterialy(koszt)) return;
    const zestaw = dobra ? w.zestaw : "", wtop = wtopy.find((x) => x.klucz === w.wtop), p = wykuj(w.miejsce, w.jakosc, zestaw || null, { wzor: w.wzor, dodatek: w.dodatek, moc: w.moc, wtop: wtop?.efekt });
    if (!p) return;
    if (zestaw) zaplac({ [SUROWCE_LOCHOW[zestaw]]: 3 });
    if (wtop) { if (wtop.r) wyjmijNaDobre(wtop.r); else { postac.plecak = postac.plecak.filter((x) => x !== wtop.p); wyjmijRuny(wtop.p); } w.wtop = ""; }
    ostatniWyrob = p;
    zagrajDzwiek("mocny"); dziennik(`Powstaje: ${tytulPrzedmiotu(p)}`, BARWY_JAKOSCI[p.jakosc]); przeliczPostac(); zapiszGre(); rozmowaKowal();
  }, brak || !maMaterialy(koszt)]);
  if (ostatniWyrob && postac.plecak.includes(ostatniWyrob)) tresc.push(el("h3", "Właśnie powstało"), kartaRzeczy(ostatniWyrob), porownanie(ostatniWyrob), guzik("Załóż", () => { zaloz(ostatniWyrob); ostatniWyrob = null; odswiezModel(); zagrajDzwiek("tarcza"); sprawdzOsiagniecia(); zapiszGre(); rozmowaKowal(); }));
}
let ostatniWyrob = null;

// ---------- Kuźnia na działce ----------

function rozbudowaKuzni() {
  const n = stopienKuzni(), opis = (s) => [`Kunszt: premie wykutego sprzętu +${procent(s.kunszt)}`, `Ranga sprzętu +${s.ranga}`, `Szansa na jakość o stopień lepszą +${procent(s.arcydzielo)}`];
  return [el("p", "Kuźnia stoi na twojej działce. Wszystko, co w niej powstaje, jest lepsze niż u kowala, a materiały mogą leżeć we wspólnej skrzyni."), el("div", "", "kafle", KUZNIA.stopnie.map((s, i) => {
    const nastepny = i === n, zaNisko = postac.poziom < s.poziom;
    return kafelPrzepisu(`${i < n ? "✔ " : ""}⚒️ ${s.nazwa}`, [...opis(s), i >= n && zaNisko ? `Od ${s.poziom}. poziomu postaci` : ""].filter(Boolean), i < n ? null : s.koszt, 0, nastepny ? [guzik(n ? "Rozbuduj" : "Zbuduj", zbudujKuznie, zaNisko || !maMaterialy(s.koszt), "glowny")] : [], i < n);
  }))];
}
function zbudujKuznie() {
  const s = KUZNIA.stopnie[stopienKuzni()];
  if (!s || !mamDom() || odlozonaPostac || postac.poziom < s.poziom || !maMaterialy(s.koszt)) return false;
  zaplac(s.koszt); postac.dom.kuznia = stopienKuzni() + 1;
  wrocDoDomu(true); // kraina buduje się od nowa, już z większą kuźnią
  const [x, z] = wOsadzie(dzialka(), KUZNIA.miejsce[0] - 2.9, KUZNIA.miejsce[1] + 1); postawBohatera(x, z, katDo({ x, z }, dawnePolozenieKuzni())); Object.assign(widok, { x, z, y: bohater.y });
  zapiszGre(); zagrajDzwiek("zwyciestwo"); oglos(`⚒️ ${s.nazwa}`, `Kunszt +${procent(s.kunszt)}, ranga +${s.ranga}. Kuj tu z materiałów ze skrzyni.`);
  return true;
}
const dawnePolozenieKuzni = () => { const [x, z] = wOsadzie(dzialka(), ...KUZNIA.miejsce); return { x, z }; };
function rozmowaKuzni() { wyborKowala.dzial = stopienKuzni() ? (wyborKowala.dzial === "kuznia" ? "wykuj" : wyborKowala.dzial) : "kuznia"; rozmowaKowal("dom"); }

// Rysuje kuźnię w układzie własnej parceli: otwarta strona patrzy w stronę +z.
function postawKuznie(o, stopien) {
  const [x, z] = wOsadzie(o, ...KUZNIA.miejsce), kat = o.kat + KUZNIA.obrot, b2 = new Bryla(), s = new Bryla(), KAMIEN = "#8d8478", CIEMNY = "#6f675e";
  if (!stopien) {
    // Parcela pod kuźnię: paliki, sterta kamieni i pieniek.
    for (const [a, c1] of [[-1.7, -1.4], [1.7, -1.4], [-1.7, 1.4], [1.7, 1.4]]) b2.dodaj(walec(0.05, 0.05, 0.6), "#8a6a48", [a, 0.3, c1]);
    for (let i = 0; i < 7; i++) b2.dodaj(glaz(0.3, i, 1), i % 2 ? KAMIEN : CIEMNY, [-0.3 + (i % 3) * 0.42, 0.14 + Math.floor(i / 4) * 0.3, -0.5 + (i % 2) * 0.35]);
    b2.dodaj(walec(0.32, 0.38, 0.5, 10), "#6a4a34", [0.9, 0.25, 0.7]);
    dodajBryle(b2, s, x, z, kat); dodajPrzeszkode(x, z, 0.8);
    return;
  }
  const wolne = (a, c1, r) => dodajPrzeszkode(x + a * Math.cos(kat) + c1 * Math.sin(kat), z + c1 * Math.cos(kat) - a * Math.sin(kat), r);
  miejsce.kuznia = { x, z, y: miejsce.wysokosc(x, z), kat, stopien, ogien: [], ruchome: [] }; // iskry i ruch: ruszKuznie
  miejsce.blaski?.push([x, z, 3 + stopien, "#ff9a4a"]);
  (stopien < 3 ? kuzniaPodDaszkiem : wielkaKuznia)(b2, s, stopien, wolne);
  dodajBryle(b2, s, x, z, kat);
}
function kowadlo(b2, x, z, skala, kolor, pien = "#6a4a34") {
  const p = (a, y, c1) => [x + a * skala, 0.15 + y * skala, z + c1 * skala];
  b2.dodaj(walec(0.36, 0.42, 0.55, 12), pien, p(0, 0.27, 0), [], skala).dodaj(kostka(0.34, 0.16, 0.26), kolor, p(0, 0.62, 0), [], skala).dodaj(kostka(0.86, 0.2, 0.36), kolor, p(0, 0.8, 0), [], skala).dodaj(stozek(0.13, 0.42, 10), kolor, p(-0.6, 0.82, 0), [0, 0, Math.PI / 2], skala);
  b2.dodaj(walec(0.03, 0.03, 0.5, 8), DREWNO_MEBLI, p(0.15, 0.94, 0.05), [0, 0.5, Math.PI / 2], skala).dodaj(kostka(0.14, 0.14, 0.26), "#b8c0cc", p(0.37, 0.97, -0.07), [0, 0.5, 0], skala);
}
function beczkaZWoda(b2, s, x, z) { b2.dodaj(walec(0.36, 0.3, 0.72, 14), DREWNO_MEBLI, [x, 0.5, z]).dodaj(kolko(0.35, 0.03, Math.PI * 2, 18), "#4e525e", [x, 0.7, z], [Math.PI / 2, 0, 0]); s.dodaj(walec(0.3, 0.3, 0.02, 14), "#6ab8d8", [x, 0.86, z]); }
// Miech dmie w stronę kierunek (1: w prawo, -1: w lewo).
function miech(b2, x, z, kierunek) { b2.dodaj(kostka(0.7, 0.12, 0.9), DREWNO_MEBLI, [x, 0.62, z]).dodaj(kostka(0.62, 0.3, 0.8), "#7a4a34", [x, 0.82, z]).dodaj(kostka(0.7, 0.1, 0.9), DREWNO_MEBLI, [x, 1.02, z], [0, 0, 0.12 * kierunek]).dodaj(walec(0.06, 0.04, 0.4, 8), "#4e525e", [x + 0.5 * kierunek, 0.75, z], [0, 0, Math.PI / 2]); }
function kuzniaPodDaszkiem(b2, s, stopien, wolne) {
  const KAMIEN = "#8d8478", CIEMNY = "#6f675e", w = 2.9 + stopien * 0.3, dach = stopien > 1 ? "#8a5c38" : "#b8924a";
  b2.dodaj(kostka(4.1, 0.3, 3.6), KAMIEN, [0, 0, 0]);
  for (let i = 0; i < 10; i++) b2.dodaj(kostka(0.74, 0.05, 0.64), i % 3 ? "#9a9186" : CIEMNY, [-1.6 + (i % 5) * 0.8, 0.16, i < 5 ? 0.5 : 1.25]);
  // Słupy i spadzisty dach nad paleniskiem. Kowadło stoi pod gołym niebem, więc z góry widać, co się dzieje.
  for (const a of [-1.85, 1.85]) b2.dodaj(kostka(0.2, w, 0.2), DREWNO_CIEMNE, [a, w / 2, -1.6]).dodaj(kostka(0.18, w - 0.6, 0.18), DREWNO_CIEMNE, [a, (w - 0.6) / 2, 0]);
  for (let i = 0; i < 4; i++) b2.dodaj(kostka(4.5, 0.09, 0.6), dach, [0, w + 0.06 - i * 0.18, -1.75 + i * 0.52], [0.33, 0, 0]);
  if (stopien > 1) { // ściana z bali i narzędzia na niej
    for (let i = 0; i < 7; i++) b2.dodaj(walec(0.17, 0.17, 3.7, 10), i % 2 ? "#7a5236" : "#6a462e", [0, 0.35 + i * 0.33, -1.66], [0, 0, Math.PI / 2]);
    for (let i = 0; i < 3; i++) b2.dodaj(walec(0.025, 0.025, 0.7, 6), DREWNO_MEBLI, [-1.5 + i * 0.35, 1.75, -1.44]).dodaj(kostka(0.2, 0.14, 0.1), "#9aa2b0", [-1.5 + i * 0.35, 2.1, -1.44]);
  }
  for (let y = 0; y < 3; y++) for (let i = 0; i < 3; i++) b2.dodaj(kostka(0.56, 0.32, 1.1), (i + y) % 2 ? CIEMNY : KAMIEN, [0.2 + i * 0.57, 0.3 + y * 0.32, -0.95]);
  b2.dodaj(kostka(0.75, w + 1.1, 0.6), CIEMNY, [0.78, (w + 1.1) / 2, -1.55]).dodaj(kostka(0.95, 0.18, 0.8), KAMIEN, [0.78, w + 1.15, -1.55]);
  s.dodaj(kostka(0.8, 0.3, 0.06), "#ff8a2c", [0.78, 0.55, -0.38]);
  for (let i = 0; i < 9; i++) s.dodaj(glaz(0.13, i, 1), i % 2 ? "#ff6a1c" : "#ffc04a", [0.35 + (i % 3) * 0.42, 1.12, -1.15 + Math.floor(i / 3) * 0.26]);
  kowadlo(b2, -0.55, 0.55, 1, "#4e525e"); beczkaZWoda(b2, s, 1.45, 0.75);
  if (stopien > 1) miech(b2, -0.55, -0.95, 1);
  miejsce.kuznia.ogien.push([0.78, 1.3, -0.9], [0.78, w + 1.3, -1.55]);
  wolne(0.8, -1.1, 0.95); wolne(-0.7, -1.2, 0.8); wolne(-0.6, 0.55, 0.5); wolne(1.45, 0.75, 0.4);
}
// Od trzeciego stopnia: okrągły kamienny dziedziniec, a na nim budowla coraz wyższa: hala z wielkim piecem, potem baszty i lawa, na końcu smoczy piec z młotem, który unosi się nad kominem.
function wielkaKuznia(b2, s, stopien, wolne) {
  const mistrz = stopien > 3, legenda = stopien > 4, KAMIEN = legenda ? "#5c6072" : mistrz ? "#84808a" : "#8d8478", CIEMNY = legenda ? "#3f4356" : "#645e5e", JASNY = legenda ? "#7a80a0" : "#a89e90", DACH = legenda ? "#2f3a66" : mistrz ? "#7a3038" : "#5a5f6e", w = [3.2, 3.9, 4.8][stopien - 3], kal = [1.7, 2.1, 2.7][stopien - 3];
  // Dziedziniec z kręgiem płyt.
  b2.dodaj(walec(3.25, 3.4, 0.3, 32), CIEMNY, [0, 0, 0]);
  for (const [r, ile] of [[2.85, 22], [2.05, 16], [1.25, 10]]) for (let i = 0; i < ile; i++) { const a = i / ile * Math.PI * 2; b2.dodaj(kostka(r * 5.6 / ile, 0.05, 0.68), (i + ile) % 3 ? KAMIEN : JASNY, [Math.sin(a) * r, 0.16, Math.cos(a) * r], [0, a, 0]); }
  // Mury hali: tył i boki z ciosanych bloków.
  const mur = (x, z, obrot, ile, rzedy) => { for (let y = 0; y < rzedy; y++) for (let i = 0; i < ile; i++) { const d = (i - (ile - 1) / 2) * 0.62 + (y % 2 ? 0.1 : -0.1); b2.dodaj(kostka(0.6, 0.42, 0.42), (i * 3 + y * 5) % 4 ? KAMIEN : JASNY, [x + Math.cos(obrot) * d, 0.35 + y * 0.44, z - Math.sin(obrot) * d], [0, obrot, 0]); } }, rzedy = Math.floor((w - 0.2) / 0.44);
  mur(0, -2.3, 0, 7, rzedy); for (const k of [-1, 1]) mur(k * 2.05, -1.55, Math.PI / 2, 3, rzedy);
  // Łukowate wejście: filary i belka z kluczem.
  for (const k of [-1, 1]) b2.dodaj(walec(0.2, 0.25, w - 0.1, 12), JASNY, [k * 2.05, w / 2, -0.45]).dodaj(kostka(0.6, 0.2, 0.6), CIEMNY, [k * 2.05, 0.28, -0.45]).dodaj(kostka(0.58, 0.18, 0.58), mistrz ? ZLOTO : CIEMNY, [k * 2.05, w - 0.1, -0.45]);
  b2.dodaj(kostka(4.7, 0.3, 0.5), CIEMNY, [0, w + 0.12, -0.45]);
  // Dwuspadowy dach z gontów, kalenica w głąb budowli, więc od frontu widać szczyt.
  const okap = 2.55, spad = Math.atan2(kal, okap), dl = Math.hypot(kal, okap);
  for (const k of [-1, 1]) for (let r = 0; r < 6; r++) for (let i = 0; i < 5; i++) { const t = (r + 0.5) / 6; b2.dodaj(kostka(dl / 6 + 0.12, 0.09, 0.56), (r + i * 2) % 3 ? DACH : barwa(DACH).multiplyScalar(1.25).getStyle(), [k * t * okap, w + 0.3 + kal - t * kal, -2.45 + i * 0.52], [0, 0, -k * (spad - 0.06)]); }
  b2.dodaj(plyta([[-2.2, 0], [2.2, 0], [0, kal * 0.88]], 0.2), KAMIEN, [0, w + 0.22, -0.55]).dodaj(plyta([[-2.2, 0], [2.2, 0], [0, kal * 0.88]], 0.2), KAMIEN, [0, w + 0.22, -2.3]).dodaj(kostka(0.2, 0.2, 2.9), mistrz ? ZLOTO : CIEMNY, [0, w + kal + 0.38, -1.4]);
  // Godło na szczycie: skrzyżowane młoty.
  for (const k of [-1, 1]) b2.dodaj(kostka(0.09, 1, 0.07), mistrz ? ZLOTO : "#b0a89c", [0, w + 0.2 + kal * 0.36, -0.36], [0, 0, k * 0.7]).dodaj(kostka(0.38, 0.2, 0.12), mistrz ? "#fff0b0" : "#c8c0b4", [-k * 0.33, w + 0.58 + kal * 0.36, -0.34], [0, 0, k * 0.7]);
  // Wielki piec z żarem w gardzieli i komin.
  const kominY = w + kal + [1.1, 1.6, 1.4][stopien - 3];
  b2.dodaj(kostka(2, 1.9, 1), CIEMNY, [0, 1.05, -1.75]).dodaj(kostka(2.3, 0.22, 1.2), JASNY, [0, 2.05, -1.72]).dodaj(kostka(1.1, w + kal - 2, 0.8), CIEMNY, [0, 2.1 + (w + kal - 2) / 2, -1.8]);
  b2.dodaj(kostka(1.05, kominY - w - 0.6, 1.05), KAMIEN, [0, (kominY + w + 0.6) / 2, -1.95]).dodaj(kostka(1.3, 0.24, 1.3), JASNY, [0, kominY, -1.95]).dodaj(kostka(1.2, 0.16, 1.2), CIEMNY, [0, kominY - 0.8, -1.95]);
  s.dodaj(kostka(1.15, 0.95, 0.08), "#ff7a1c", [0, 0.85, -1.22]).dodaj(kostka(0.75, 0.6, 0.1), "#ffd070", [0, 0.75, -1.2]).dodaj(kostka(0.7, 0.1, 0.7), "#ff8a2c", [0, kominY + 0.12, -1.95]);
  for (let i = 0; i < 9; i++) s.dodaj(glaz(0.15, i, 1), i % 2 ? "#ff6a1c" : "#ffc04a", [-0.55 + (i % 5) * 0.27, 0.3 + (i % 2) * 0.1, -1.05 + Math.floor(i / 5) * 0.2]);
  for (let i = 0; i < 7; i++) { const a = -1.35 + i * 0.45; b2.dodaj(kostka(0.3, 0.28, 0.24), JASNY, [Math.sin(a) * 0.78, 0.85 + Math.cos(a) * 0.72, -1.18], [0, 0, -a]); }
  kowadlo(b2, 0, 0.95, legenda ? 1.35 : 1.15, legenda ? "#d8b04a" : mistrz ? "#7a8296" : "#4e525e", mistrz ? CIEMNY : undefined);
  miech(b2, -1.42, -1.3, 1); beczkaZWoda(b2, s, 1.75, 0.75);
  // Szlifierka i sztaby.
  b2.dodaj(walec(0.36, 0.36, 0.13, 20), "#b0a89c", [-1.8, 0.8, 0.8], [Math.PI / 2, 0, 0]); for (const k of [-1, 1]) b2.dodaj(kostka(0.08, 0.75, 0.08), DREWNO_CIEMNE, [-1.8, 0.5, 0.8 + k * 0.15]);
  for (let i = 0; i < 6; i++) b2.dodaj(kostka(0.5, 0.11, 0.2), legenda && i > 2 ? ZLOTO : i % 2 ? "#8a909c" : "#a8b0bc", [1.45, 0.25 + Math.floor(i / 2) * 0.12, -1.15 + (i % 2) * 0.24]);
  const k1 = miejsce.kuznia; k1.ogien.push([0, 1, -1], [0, kominY + 0.3, -1.95]);
  wolne(0, -1.85, 1.15); wolne(-1.65, -1.65, 1); wolne(1.65, -1.65, 1); wolne(0, 0.95, 0.6); wolne(1.75, 0.75, 0.4); wolne(-1.8, 0.8, 0.4); for (const k of [-1, 1]) wolne(k * 2.05, -0.45, 0.35);
  if (!mistrz) return;
  // Baszty po bokach, sztandary i kanały z lawą, które płyną z pieca wokół kowadła.
  const wb = legenda ? 6.6 : 4.9;
  for (const k of [-1, 1]) {
    const x = k * 2.62, z = -1.5;
    b2.dodaj(walec(0.62, 0.76, wb, 14), KAMIEN, [x, wb / 2, z]).dodaj(walec(0.8, 0.66, 0.4, 14), JASNY, [x, wb + 0.05, z]); wolne(x, z, 0.8);
    for (let i = 1; i < 4; i++) b2.dodaj(kolko(0.72 - i * 0.02, 0.05, Math.PI * 2, 16), CIEMNY, [x, wb * i / 4, z], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 8; i++) b2.dodaj(kostka(0.26, 0.32, 0.2), JASNY, [x + Math.sin(i * 0.785) * 0.7, wb + 0.38, z + Math.cos(i * 0.785) * 0.7], [0, i * 0.785, 0]);
    for (const y of [0.45, 0.72]) s.dodaj(kostka(0.2, 0.5, 0.06), "#ffb84a", [x, wb * y, z + 0.68]);
    if (legenda) { b2.dodaj(toczony([[0.12, 0], [0.2, 0.3], [0.62, 0.6], [0.66, 0.72], [0.5, 0.7], [0, 0.62]], 14), ZLOTO, [x, wb + 0.25, z]); s.dodaj(toczony([[0, 0], [0.4, 0.15], [0.34, 0.5], [0.14, 1], [0, 1.3]], 10), "#ff9a3c", [x, wb + 0.85, z]).dodaj(toczony([[0, 0], [0.22, 0.12], [0.18, 0.4], [0, 0.85]], 8), "#fff0a0", [x, wb + 0.95, z + 0.05]); k1.ogien.push([x, wb + 1.4, z]); }
    else b2.dodaj(stozek(0.86, 1.7, 14), DACH, [x, wb + 1.05, z]).dodaj(kula(0.13), ZLOTO, [x, wb + 1.98, z]);
    b2.dodaj(kostka(0.62, 1.7, 0.05), legenda ? "#a8323a" : "#8a2f38", [k * 1.38, w - 0.95, -0.2]).dodaj(kostka(0.7, 0.1, 0.09), ZLOTO, [k * 1.38, w - 0.08, -0.2]).dodaj(kostka(0.28, 0.28, 0.03), ZLOTO, [k * 1.38, w - 0.85, -0.16], [0, 0, Math.PI / 4]);
    s.dodaj(kostka(0.16, 0.04, 1.7), "#ff7a1c", [k * 0.62, 0.2, -0.15]); b2.dodaj(kostka(0.08, 0.1, 1.7), CIEMNY, [k * 0.75, 0.2, -0.15]).dodaj(kostka(0.08, 0.1, 1.7), CIEMNY, [k * 0.49, 0.2, -0.15]);
  }
  for (let i = 0; i < 22; i++) { const a = -2.55 + i * 0.243; s.dodaj(kostka(0.28, 0.04, 0.15), i % 3 ? "#ff7a1c" : "#ffb04a", [Math.sin(a) * 1.02, 0.2, 0.95 + Math.cos(a) * 1.02], [0, a, 0]); }
  if (!legenda) return;
  // Smocza głowa nad gardzielą pieca.
  const LUSKA = "#4a3f6a", BRZUCH = "#6e5f94";
  b2.dodaj(obly([[0, 2.9, -1.5, 0.5], [0, 2.95, -0.9, 0.56], [0, 2.8, -0.4, 0.44], [0, 2.68, 0.1, 0.32], [0, 2.62, 0.42, 0.2]], 14), LUSKA).dodaj(obly([[0, 2.45, -1.1, 0.34], [0, 2.22, -0.5, 0.26], [0, 2.12, 0, 0.19], [0, 2.14, 0.28, 0.1]], 12), BRZUCH);
  s.dodaj(obly([[0, 2.55, -0.9, 0.24], [0, 2.44, -0.3, 0.2], [0, 2.38, 0.1, 0.1]], 10), "#ff8a2c");
  for (const k of [-1, 1]) {
    b2.dodaj(obly([[k * 0.3, 3.2, -0.9, 0.17], [k * 0.62, 3.65, -1.15, 0.13], [k * 0.75, 4.2, -1.05, 0.08], [k * 0.66, 4.6, -0.8, 0.02]], 10), "#e8d8a8").dodaj(obly([[k * 0.45, 2.85, -0.9, 0.12], [k * 0.85, 2.95, -1.15, 0.07], [k * 1.1, 3.15, -1.3, 0.015]], 8), "#e8d8a8").dodaj(kostka(0.3, 0.1, 0.42), LUSKA, [k * 0.3, 3.24, -0.45], [0.25, 0, -k * 0.35]);
    s.dodaj(kula(0.1), "#ffe84a", [k * 0.35, 3.08, -0.3]);
    for (let i = 0; i < 4; i++) b2.dodaj(stozek(0.05, 0.2, 6), "#f4ecd0", [k * (0.3 - i * 0.045), 2.42, -0.2 + i * 0.17], [Math.PI, 0, 0]);
  }
  for (let i = 0; i < 4; i++) b2.dodaj(stozek(0.1, 0.36 - i * 0.04, 6), "#e8d8a8", [0, 3.5 - i * 0.12, -1.15 + i * 0.3], [-0.5, 0, 0]);
  k1.ogien.push([0, 2.4, 0.3]);
  // Runy na dziedzińcu i kryształy przy murach.
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; s.dodaj(kostka(0.2, 0.03, 0.08), "#7ad8ff", [Math.sin(a) * 2.45, 0.2, Math.cos(a) * 2.45], [0, a + (i % 2 ? 0.6 : 0), 0]); }
  for (const k of [-1, 1]) for (const [a, h] of [[0, 0.95], [0.26, 0.6], [-0.2, 0.5]]) s.dodaj(new THREE.OctahedronGeometry(0.2), kolorKrysztalu(h), [k * (2.75 + a * 0.3), 0.15 + h * 0.55, 0.15 + a], [0, a * 3, k * 0.15], [0.8, h * 2.4, 0.8]);
  // Młot legend: unosi się nad kominem w złotych kręgach.
  const ruchome = (rysuj, y, dane) => { const q = new Bryla(), t = new Bryla(); rysuj(q, t); const g = dodajBryle(q, t, k1.x, k1.z, k1.kat); g.position.x += Math.sin(k1.kat) * -1.95; g.position.z += Math.cos(k1.kat) * -1.95; g.position.y += y; k1.ruchome.push({ g, y: g.position.y, ...dane }); };
  ruchome((q, t) => { q.dodaj(walec(0.09, 0.09, 1.7, 10), "#6a4632", [0, -0.35, 0]).dodaj(kostka(1.3, 0.62, 0.62), "#c8ccd8", [0, 0.6, 0]).dodaj(kostka(0.2, 0.74, 0.74), ZLOTO, [-0.4, 0.6, 0]).dodaj(kostka(0.2, 0.74, 0.74), ZLOTO, [0.4, 0.6, 0]).dodaj(kula(0.15), ZLOTO, [0, -1.22, 0]); t.dodaj(kostka(0.3, 0.3, 0.68), "#7ad8ff", [0, 0.6, 0], [0, 0, Math.PI / 4]); }, kominY + 2.1, { obrot: 0.5, faluje: 0.18 });
  ruchome((q, t) => { t.dodaj(kolko(1.25, 0.035, Math.PI * 2, 32), "#ffd86a", [], [Math.PI / 2 + 0.25, 0, 0]).dodaj(kolko(1, 0.025, Math.PI * 2, 28), "#7ad8ff", [], [Math.PI / 2 - 0.35, 0, 0]); }, kominY + 2.2, { obrot: -0.8, faluje: 0.1 });
}
const kolorKrysztalu = (h) => (h > 0.9 ? "#8ae0ff" : h > 0.55 ? "#5ab8f0" : "#b0a0ff");
// Co klatkę: iskry z pieca i komina, młot nad kuźnią.
function ruszKuznie(dt) {
  const k = miejsce?.kuznia;
  if (!k || !bohater || Math.hypot(k.x - bohater.x, k.z - bohater.z) > 45) return;
  for (const r of k.ruchome) { r.g.rotation.y += dt * r.obrot; r.g.position.y = r.y + Math.sin(performance.now() / 900) * r.faluje; }
  for (const [a, y, c1] of k.ogien) if (Math.random() < dt * (4 + k.stopien * 1.5)) czastka(k.x + a * Math.cos(k.kat) + c1 * Math.sin(k.kat) + (Math.random() - 0.5) * 0.4, k.y + y, k.z + c1 * Math.cos(k.kat) - a * Math.sin(k.kat) + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.7, 1.2 + Math.random() * 1.4, (Math.random() - 0.5) * 0.7, Math.random() < 0.5 ? "#ffc04a" : "#ff6a2a", 1, -0.3);
}

// ---------- Polowe kowadło ----------

const powodPolowego = () => (odlozonaPostac || wyprawa?.potyczka ? "Tutaj nie rozłożysz kowadła." : bohater.wWalce > 0 || bohater.martwy ? "Najpierw skończ walkę." : "");
function rozlozKowadlo() {
  const powod = powodPolowego();
  if (!zWarsztatu("polowe")) return false;
  if (powod) { dziennik(powod, "#ff9a8a"); return false; }
  rozmowaKowal("pole");
  return true;
}
const wierszKowadla = () => el("div", "", "polowe", zWarsztatu("polowe") ? [guzik("⚒️ Rozłóż polowe kowadło", rozlozKowadlo, Boolean(powodPolowego())), powodPolowego() ? el("small", powodPolowego()) : null] : [el("small", `⚒️ Kucie podczas przygody odblokujesz w drzewku umiejętności: droga ${UMIEJETNOSCI[postac.klasa][4].galaz}, gałąź Kuźnia polowa.`)]);
