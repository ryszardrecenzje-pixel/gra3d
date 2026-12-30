// Reputacja (od −100 do 100) i wydarzenia: spotkania z wyborem w lochach i w strefach. Decyzje wracają później (postac.decyzje).

const REPUTACJA = { maks: 100, rabat: 0.2, paser: 0.4 }; // przy 100 punktach ceny są niższe o 20%, przy −100 wyższe, ale kupiec płaci za sprzęt o 40% więcej
// od: najniższa reputacja dla danej nazwy, od najlepszej.
const NAZWY_REPUTACJI = [
  { od: 70, nazwa: "Bohater ludu", ikona: "😇" }, { od: 20, nazwa: "Szanowana postać", ikona: "🙂" },
  { od: -19, nazwa: "Mało znana postać", ikona: "😐" }, { od: -69, nazwa: "Zła sława", ikona: "😠" }, { od: -100, nazwa: "Postrach krainy", ikona: "😈" },
];
const stopienReputacji = () => NAZWY_REPUTACJI.find((s) => postac.reputacja >= s.od);
const zeZnakiem = (ile) => (ile > 0 ? "+" : ile < 0 ? "−" : "") + Math.abs(ile);
const mnoznikCen = () => (1 - postac.reputacja / REPUTACJA.maks * REPUTACJA.rabat) * drozyzna() * drozejZaWybory();
const mnoznikPasera = () => (stopienOdmienca()?.skup || 1) + Math.max(0, -postac.reputacja) / REPUTACJA.maks * REPUTACJA.paser * (odmieniec() ? 0 : 1);
function zmienReputacje(ile) {
  const przed = stopienReputacji();
  if (odtracony() && ile > 0) ile = Math.max(1, Math.round(ile * ODMIENIEC.wdziecznosc)); // zasługi przypisuje się komuś innemu
  postac.reputacja = ogranicz(postac.reputacja + ile, -REPUTACJA.maks, odtracony() ? ODMIENIEC.najlepsza : REPUTACJA.maks);
  dziennik(`Reputacja ${zeZnakiem(ile)} (teraz ${zeZnakiem(postac.reputacja)})`, ile > 0 ? "#8fe08a" : "#ff9a8a");
  if (stopienReputacji() !== przed) oglos(`${stopienReputacji().ikona} ${odmien(stopienReputacji().nazwa)}`, "Ludzie mówią o tobie inaczej.");
  sprawdzDruzyne();
}
const pamietaj = (co, jak) => { postac.decyzje[co] = jak; };
const zapomnij = (co) => { delete postac.decyzje[co]; };

// ---------- Skutki wydarzeń ----------

let toWydarzenie = null; // { id, x, z, poziom, strefa, model }
const zyciePrzez = (czesc) => Math.max(1, Math.round(maksZycie() * czesc));
// Wydarzenie nigdy nie zabija: zostaje co najmniej 1 życia.
function bolWydarzenia(czesc) {
  const ile = Math.max(0, Math.min(zyciePrzez(czesc), Math.floor(bohater.zycie) - 1));
  bohater.zycie -= ile; bohater.blysk = 0.1;
  zagrajDzwiek("bol");
  return ile;
}
const szansaZe = (id, podstawa) => Math.min(0.9, podstawa + statystyka(id) * 0.01);
const skalaMaterialow = () => 1 + Math.floor(toWydarzenie.poziom / 12);
const cenaWLochu = (ile) => Math.round(ile * (1 + toWydarzenie.poziom * 0.3) * mnoznikCen());
const dajZloto = (ile) => { postac.zloto = Math.max(0, postac.zloto + ile); };
const dodajWplyw = (rodzaj, ile) => { wzmocnieniaPostaci.push({ premie: { [rodzaj]: ile }, zostalo: 600, ikona: ile > 0 ? "🌟" : "🕸️" }); };
const dodajMaterialy = (lista) => { for (const [id, ile] of Object.entries(lista)) { dodajMaterial(id, ile); dziennik(`${MATERIALY[id].ikona} ${MATERIALY[id].nazwa} +${ile}`); } };
const dajRzecz = (jakosc) => polozLup(toWydarzenie, { sprzet: losowyLup(toWydarzenie.poziom, toWydarzenie.strefa, jakosc) });
function zasadzka(ile, rodzaj) {
  const m = mieszkancy(toWydarzenie.strefa);
  for (let i = 0; i < ile; i++) { const a = i * 6.28 / ile + 0.6; rozzlosc(dodajWroga(rodzaj ? m.at(-1) : m[i % 2], toWydarzenie.x + Math.cos(a) * 4, toWydarzenie.z + Math.sin(a) * 4, toWydarzenie.poziom, { rodzaj, strefa: toWydarzenie.strefa }), bohater); }
  if (wyprawa) wyprawa.stan = "walka";
}

// ---------- Wydarzenia ----------

// Wybór to [tekst, skutek, czy zablokowany, zmiana reputacji]. Skutek zwraca zdanie o tym, co się stało.
// kiedy: wydarzenie pojawia się tylko wtedy, gdy wcześniejsza decyzja na to pozwala.
const WYDARZENIA = {
  kapliczka: { nazwa: "Stara kapliczka", ikona: "🕯️", opis: "Świece palą się, choć nikogo tu nie ma.", wybory: () => [
    ["Pomódl się (życie +30%)", () => { ulecz(zyciePrzez(0.3)); return "Czujesz spokój i ulgę."; }, false, 2],
    ["Złóż ofiarę z krwi (życie −20%, obrażenia +15%)", () => { bolWydarzenia(0.2); dodajWplyw("obrazenia", 0.15); return "Przez 10 minut zadajesz o 15% więcej obrażeń."; }, bohater.zycie <= zyciePrzez(0.2)],
  ] },
  pulapka: { nazwa: "Korytarz pełen pułapek", ikona: "🪤", opis: "Pod płytkami coś tyka.", wybory: () => {
    const szansa = szansaZe("zrecznosc", 0.35);
    return [
      [`Rozbrój pułapki (szansa ${procent(szansa)}, zależy od zręczności)`, () => {
        if (Math.random() >= szansa) return `Klik! Tracisz ${bolWydarzenia(0.25)} życia.`;
        dodajMaterialy({ ruda: 2 + skalaMaterialow(), krysztal: 1 + skalaMaterialow() });
        return "Rozbrajasz mechanizm i zabierasz cenne części.";
      }],
      ["Przebiegnij (życie −8%)", () => `Strzałki tylko cię drasnęły. Tracisz ${bolWydarzenia(0.08)} życia.`],
    ];
  } },
  wedrowiec: { nazwa: "Wędrowny handlarz", ikona: "🧳", opis: "Skąd on się tu wziął? Uśmiecha się szeroko.", wybory: () => {
    const cena = cenaWLochu(15), szansa = szansaZe("charyzma", 0.25);
    return [
      [`Kup miksturę (${cena} 🪙)`, () => { postac.zloto -= cena; postac.mikstury++; return "Masz jedną miksturę więcej."; }, postac.zloto < cena],
      [`Poproś o prezent (szansa ${procent(szansa)}, zależy od charyzmy)`, () => {
        if (Math.random() >= szansa) return "Handlarz śmieje się i znika w ciemności.";
        postac.mikstury++;
        return "Handlarz polubił cię i daje ci miksturę za darmo.";
      }],
      [`Okradnij go (szansa ${procent(szansaZe("zrecznosc", 0.4))}, zależy od zręczności)`, () => {
        if (Math.random() >= szansaZe("zrecznosc", 0.4)) return `Handlarz był szybszy. Tracisz ${bolWydarzenia(0.15)} życia.`;
        postac.mikstury++;
        const z = cenaWLochu(15);
        dajZloto(z);
        return `Zabierasz mu miksturę i ${z} złota.`;
      }, false, -10],
    ];
  } },
  hazardzista: { nazwa: "Kościany hazardzista", ikona: "🎲", opis: "Szkielet stuka kośćmi o stół. „Zagramy?”", wybory: () => {
    const stawka = cenaWLochu(20);
    return [
      [`Zagraj o ${stawka} 🪙 (szansa 50%)`, () => {
        const wygrana = Math.random() < 0.5;
        dajZloto(wygrana ? stawka : -stawka);
        return wygrana ? `Wygrywasz ${stawka} złota!` : `Przegrywasz ${stawka} złota.`;
      }, postac.zloto < stawka],
      ["Odejdź od stołu", () => "Szkielet wzrusza ramionami. Trochę mu grzechocze."],
    ];
  } },
  zrodlo: { nazwa: "Lśniące źródło", ikona: "⛲", opis: "Woda świeci słabym, błękitnym światłem.", wybory: () => [
    ["Napij się (życie +60%)", () => { ulecz(zyciePrzez(0.6)); return "Woda smakuje jak letni poranek."; }],
    ["Napełnij butelkę (+1 mikstura)", () => { postac.mikstury++; return "Masz jedną miksturę więcej."; }],
  ] },
  wiezien: { nazwa: "Wołanie zza krat", ikona: "⛓️", opis: "Ktoś błaga o pomoc. Brzmi prawie jak człowiek.", wybory: () => [
    ["Otwórz kratę (ryzyko zasadzki)", () => {
      if (Math.random() < 0.35) {
        zasadzka(3);
        return "To była zasadzka!";
      }
      dajRzecz("solidny");
      return "Uwolniony więzień oddaje ci swój sprzęt.";
    }, false, 6],
    ["Idź dalej", () => "Wołanie cichnie za twoimi plecami.", false, -4],
  ] },
  ksiega: { nazwa: "Zakurzona księga", ikona: "📖", opis: "Litery same układają się w słowa.", wybory: () => {
    const szansa = szansaZe("inteligencja", 0.45), ile = Math.round(progPoziomu(toWydarzenie.poziom) * 0.08);
    return [
      [`Przeczytaj (szansa ${procent(szansa)}, zależy od magii)`, () => {
        if (Math.random() >= szansa) return `Księga cię parzy. Tracisz ${bolWydarzenia(0.12)} życia.`;
        dajDoswiadczenie(ile);
        return `Poznajesz dawne sekrety. Doświadczenie +${ile}.`;
      }],
      ["Sprzedaj kartki", () => { const z = cenaWLochu(10); dajZloto(z); return `Wyrywasz ozdobne kartki warte ${z} złota.`; }],
    ];
  } },
  grobowiec: { nazwa: "Przeklęty grobowiec", ikona: "⚰️", opis: "Napis ostrzega: „Kto zabierze, ten osłabnie”.", wybory: () => [
    ["Zabierz sprzęt (dobry przedmiot, obrażenia −10%)", () => {
      dodajWplyw("obrazenia", -0.1);
      dajRzecz("rzadki");
      return "Klątwa minie po 10 minutach: do tego czasu zadajesz o 10% mniej obrażeń.";
    }, false, -6],
    ["Zostaw grobowiec w spokoju", () => { ulecz(zyciePrzez(0.1)); return "Duch zmarłego dziękuje i leczy część twoich ran."; }, false, 4],
  ] },
  ranny: { nazwa: "Ranny poszukiwacz", ikona: "🩹", opis: "Siedzi pod ścianą i trzyma się za bok. Obok leży pełna sakiewka.", wybory: () => [
    ["Oddaj mu miksturę", () => { postac.mikstury--; pamietaj("ranny", "ocalony"); return "Ranny wstaje o własnych siłach. „Nie zapomnę ci tego”."; }, postac.mikstury < 1, 10],
    ["Zabierz sakiewkę", () => { const z = cenaWLochu(30); dajZloto(z); pamietaj("ranny", "okradziony"); return `Masz ${z} złota więcej. Ranny patrzy za tobą bez słowa.`; }, false, -12],
    ["Opatrz go i idź dalej", () => "Rana przestaje krwawić. Ranny kiwa głową.", false, 3],
  ] },
  uciekinierzy: { nazwa: "Uciekinierzy", ikona: "👨‍👩‍👧", opis: "Rodzina z tobołkami szuka wyjścia z lochu.", wybory: () => {
    const cena = cenaWLochu(20);
    return [
      [`Daj im ${cena} 🪙 na drogę`, () => { postac.zloto -= cena; pamietaj("uciekinierzy", "pomoc"); return "Płaczą ze szczęścia i zapamiętują twoje imię."; }, postac.zloto < cena, 10],
      ["Zażądaj opłaty za przejście", () => { const z = cenaWLochu(25); dajZloto(z); pamietaj("uciekinierzy", "myto"); return `Oddają ci wszystko, co mają: ${z} złota.`; }, false, -12],
      [`Odprowadź ich do wyjścia (życie −15%)`, () => `Droga była niebezpieczna. Tracisz ${bolWydarzenia(0.15)} życia, ale wszyscy są cali.`, false, 6],
    ];
  } },
  jeniec: { nazwa: "Ork z białą flagą", ikona: "🏳️", opis: "Rzuca broń na ziemię. „Mam dość wojny. Daj mi odejść”.", wybory: () => [
    ["Daruj mu życie", () => { pamietaj("ork", "darowany"); return "Ork kłania się i znika w korytarzu."; }, false, 8],
    ["Dobij go i zabierz łupy", () => { pamietaj("ork", "zabity"); dodajMaterialy({ ruda: 3 + skalaMaterialow(), esencja: 1 }); return "Zabierasz jego rzeczy. Ktoś kiedyś o niego zapyta."; }, false, -10],
  ] },
  skarbonka: { nazwa: "Skarbonka świątynna", ikona: "⚱️", opis: "Napis mówi: „Dla wdów i sierot z Rozdroża”.", wybory: () => {
    const cena = cenaWLochu(25);
    return [
      [`Wrzuć ${cena} 🪙`, () => { postac.zloto -= cena; ulecz(zyciePrzez(0.4)); return "Robi ci się lekko na sercu, a rany się zamykają."; }, postac.zloto < cena, 9],
      ["Rozbij skarbonkę", () => { const z = cenaWLochu(45); dajZloto(z); return `W środku było ${z} złota.`; }, false, -14],
      ["Zostaw ją w spokoju", () => "Idziesz dalej."],
    ];
  } },

  dlugWdziecznosci: { nazwa: "Znajoma twarz", ikona: "🤝", opis: "To ranny, którego ocaliła twoja mikstura! Zdrowy i świetnie uzbrojony.", kiedy: () => postac.decyzje.ranny === "ocalony", wybory: () => [
    ["Przyjmij prezent (dobry przedmiot)", () => { zapomnij("ranny"); dajRzecz("rzadki"); return "„Teraz jesteśmy kwita” – mówi z uśmiechem."; }],
    ["Poproś o wspólną walkę (obrażenia +20% przez 10 minut)", () => { zapomnij("ranny"); dodajWplyw("obrazenia", 0.2); return "Idzie krok za tobą i osłania ci plecy."; }],
  ] },
  zemstaRannego: { nazwa: "Oddawaj sakiewkę!", ikona: "😡", opis: "Okradziony poszukiwacz wrócił i nie jest sam.", kiedy: () => postac.decyzje.ranny === "okradziony", wybory: () => {
    const cena = cenaWLochu(45);
    return [
      [`Oddaj z nawiązką ${cena} 🪙`, () => { zapomnij("ranny"); postac.zloto -= cena; return "Liczy monety, spluwa i odchodzi."; }, postac.zloto < cena, 5],
      ["Walcz z jego najemnikiem (elita)", () => { zapomnij("ranny"); zasadzka(1, "elita"); return "Najemnik rusza do walki!"; }],
    ];
  } },
  obozUciekinierow: { nazwa: "Obóz ocalonych", ikona: "🏕️", opis: "Rodzina, której pomogła twoja dobroć, rozbiła tu obóz.", kiedy: () => postac.decyzje.uciekinierzy === "pomoc", wybory: () => [
    ["Odpocznij przy ognisku (życie +100%)", () => { zapomnij("uciekinierzy"); ulecz(maksZycie()); return "Śpisz spokojnie, bo ktoś czuwa."; }],
    ["Weź zapasy (+2 mikstury)", () => { zapomnij("uciekinierzy"); postac.mikstury += 2; return "Dostajesz dwie mikstury na drogę."; }],
  ] },
  sidla: { nazwa: "Sidła na poborcę", ikona: "🪢", opis: "Ci, od których wzięto myto, zastawili pułapkę. Na ciebie.", kiedy: () => postac.decyzje.uciekinierzy === "myto", wybory: () => {
    const szansa = szansaZe("zrecznosc", 0.3);
    return [
      [`Wyrwij się (szansa ${procent(szansa)}, zależy od zręczności)`, () => { zapomnij("uciekinierzy"); return Math.random() < szansa ? "Przecinasz linę i lądujesz na nogach." : `Lina zaciska się mocno. Tracisz ${bolWydarzenia(0.35)} życia.`; }],
      ["Przeproś i pozwól się rozbroić (tracisz 1 miksturę)", () => { zapomnij("uciekinierzy"); postac.mikstury = Math.max(0, postac.mikstury - 1); return "Wypuszczają cię. Może nie są tacy źli."; }, false, 4],
    ];
  } },
  orkPrzyjaciel: { nazwa: "Ork z herbatą", ikona: "🍵", opis: "Ten sam ork, już bez flagi. Otworzył tu herbaciarnię.", kiedy: () => postac.decyzje.ork === "darowany", wybory: () => [
    ["Wypij herbatę (życie +50% i trochę doświadczenia)", () => {
      const ile = Math.round(progPoziomu(toWydarzenie.poziom) * 0.08);
      zapomnij("ork"); ulecz(zyciePrzez(0.5)); dajDoswiadczenie(ile);
      return `Opowiada ci o słabych punktach bossów. Doświadczenie +${ile}.`;
    }],
    ["Weź cegłę herbaty na drogę (+1 mikstura)", () => { zapomnij("ork"); postac.mikstury++; return "Pachnie dymem i miodem."; }],
  ] },
  bracia: { nazwa: "Bracia zabitego orka", ikona: "🪓", opis: "„To ty. On się poddał” – warczą i podnoszą topory.", kiedy: () => postac.decyzje.ork === "zabity", wybory: () => {
    const cena = cenaWLochu(40);
    return [
      ["Stań do walki z ich dwoma hersztami", () => { zapomnij("ork"); zasadzka(2, "elita"); return "Bracia nasyłają na ciebie swoich!"; }],
      [`Zapłać za krew ${cena} 🪙`, () => { zapomnij("ork"); postac.zloto -= cena; return "Biorą złoto, ale nie podają ręki."; }, postac.zloto < cena, 4],
    ];
  } },
};

const OSOBY_WYDARZEN = { wedrowiec: "kupiec", hazardzista: "szkielet", ranny: "giermek", uciekinierzy: "giermek", jeniec: "ork", dlugWdziecznosci: "giermek", zemstaRannego: "lotrzyca", obozUciekinierow: "giermek", sidla: "lotrzyca", orkPrzyjaciel: "ork", bracia: "ork", wiezien: "giermek" };
function losujWydarzenie() {
  const byly = postac.byleWydarzenia || [], mozliwe = Object.keys(WYDARZENIA).filter((id) => !byly.includes(id) && (WYDARZENIA[id].kiedy || (() => true))()), skutki = mozliwe.filter((id) => WYDARZENIA[id].kiedy);
  const id = losowy(skutki.length && Math.random() < 0.6 ? skutki : mozliwe);
  postac.byleWydarzenia = [...byly, id].slice(-6);
  return id;
}
// Co wydarzy się w tym miejscu, losuje się dopiero przy podejściu, żeby pasowało do ostatnich decyzji.
function postawWydarzenie(x, z, poziom, strefa) {
  const id = losujWydarzenie(), osoba = OSOBY_WYDARZEN[id], b2 = new Bryla(), s = new Bryla(), grupa = new THREE.Group(), y = miejsce.wysokosc(x, z);
  let model = null;
  if (osoba) { model = zbudujModel("w-" + osoba, NPC[osoba]?.wyglad || WYGLADY[osoba], 1); grupa.add(model.grupa); model.grupa.rotation.y = Math.random() * 6; }
  else {
    b2.dodaj(walec(0.9, 1.1, 0.3, 9), "#6d6880", [0, 0.15, 0]).dodaj(walec(0.45, 0.6, 1, 8), "#8a859c", [0, 0.75, 0]);
    s.dodaj(kula(0.32), { zrodlo: "#7fd8ff", kapliczka: "#ffd86a", grobowiec: "#b070ff", pulapka: "#ff8a5a" }[id] || "#ffe08a", [0, 1.55, 0]);
    grupa.add(new THREE.Mesh(b2.siatka(), MATERIAL), new THREE.Mesh(s.siatka(), MATERIAL_SWIATLA));
  }
  grupa.position.set(x, y, z);
  miejsce.grupa.add(grupa);
  (miejsce.wydarzenia ||= []).push({ id, x, z, y, poziom, strefa, model, grupa });
}
function rozstawWydarzenia() {
  for (const s of miejsce.strefy) for (let i = 0; i < 400; i++) {
    const a = Math.random() * 6.3, d = SWIAT.strefa * (0.3 + Math.random() * 0.6), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d;
    if (wolneMiejsce(x, z, 2) && Math.hypot(x, z) > SWIAT.miasto + 6 && gniazda.every((g) => Math.hypot(g.x - x, g.z - z) > 11)) { postawWydarzenie(x, z, s.poziom + 1, s.id); break; }
  }
}
function usunWydarzenie(w) { miejsce.grupa.remove(w.grupa); miejsce.wydarzenia = miejsce.wydarzenia.filter((x) => x !== w); }
function rozmowaWydarzenie(w) {
  toWydarzenie = w;
  const o = WYDARZENIA[w.id];
  pokazRozmowe(`${o.ikona} ${o.nazwa}`, [o.opis, el("p", `Masz ${liczba(postac.zloto)} zł, mikstury: ${postac.mikstury}.`, "ciche")], o.wybory().map(([tekst, skutek, blokada, reputacja]) => [`${tekst}${reputacja ? ` · reputacja ${zeZnakiem(reputacja)}` : ""}`, () => {
    usunWydarzenie(w);
    const wynik = skutek();
    if (reputacja) zmienReputacje(reputacja);
    przeliczPostac(); zapiszGre();
    pokazRozmowe(`${o.ikona} ${o.nazwa}`, [wynik], []);
  }, blokada]));
}

// Zakończenie opowieści po Tronie Ciszy zależy od tego, jak gracz traktował innych.
function zakonczenie() {
  const { reputacja, decyzje } = postac;
  if (decyzje.korona) return { rozbita: "„Słyszysz?” pyta Bogna. Na placu ktoś się kłóci, ktoś śpiewa, ktoś woła psa. „Najładniejszy hałas na świecie.”", oddana: "„Bogumił” powtarza Bogna. „Mój dziadek też był Bogumił. Zapytam go, czy lubi rosół.”", zalozona: "Bogna patrzy na koronę i cofa się o krok. „Głosy wróciły” mówi ostrożnie. „Wszyscy jednak wolą na razie szeptać. Przy tobie.”" }[decyzje.korona];
  if (reputacja >= 20) return "Wypowiadasz imię Króla, a on płacze pierwszy raz od stu lat. Oddaje ci koronę, ale ty oddajesz głosy ludziom. W Rozdrożu śpiewają o tobie do rana.";
  if (reputacja <= -20) return "Wypowiadasz imię Króla i zabierasz mu koronę. Głosy wracają do ludzi, lecz nikt nie śmie odezwać się pierwszy. Na Tronie Ciszy znów ktoś siedzi. Ty.";
  return "Wypowiadasz imię Króla i cisza pęka. Ludzie odzyskują głosy, ale nikt nie wie, komu dziękować. Odchodzisz tą samą drogą, a wiatr znowu szumi.";
}
