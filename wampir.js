// Wampir: za umiejętności płaci własnym życiem zamiast energii, a odzyskuje je z zadanych ran.
// Energia wampira jest zawsze pełna (pilnujKrwi), więc nigdy nie blokuje ciosów, a jej pasek pokazuje głód. Premie do energii obniżają cenę krwi.
// Statystyki są w klasy.js, drzewko i sprzęt w nowe-klasy.js, wygląd ciosów w widowiska-lista.js. Pola ciosów: wyssanie (ile razy mocniej leczy), znak (naznacza krwią).

const WAMPIR = {
  koszt: 0.0034, najtaniej: 0.03, najdrozej: 0.12, // cena umiejętności: część obecnego życia za punkt energii i jej granice
  wyssanie: 0.3, boss: 0.5, naSekunde: 0.07, zapas: 2, // granica premii „leczenie z obrażeń”, część leczenia z bossów, najwięcej na sekundę (część życia), ile sekund można odłożyć
  glod: 0.35, noc: 0.1, dzien: -0.05, // premie do ataku: przy znikomym życiu, nocą i w pełnym słońcu
  nadmiar: 0.2, ubywa: 0.04, // największa tarcza z nadmiaru krwi i ile jej znika na sekundę (część życia)
  skazenie: 0.6, naIle: 4, // trująca podłoga: tyle zostaje z leczenia i na ile sekund
  flakon: 0.18, // mikstura energii jest dla wampira flakonem krwi
  znak: { czas: 8, sila: 1.5, promien: 4.5, leczenie: 0.05 },
};
const wampir = () => postac?.klasa === "wampir";

// Zakończenie wybrane w scenie „wampir-koniec” (postac.decyzje.wampir). Każde daje inną moc na stałe.
const ZAKONCZENIA_WAMPIRA = {
  panowanie: { ikona: "🍵", nazwa: "Własny głód na smyczy", opis: "Umiejętności kosztują o jedną trzecią mniej krwi.", premie: { zycieProc: 0.1, obrazenia: 0.05 } },
  glod: { ikona: "🩸", nazwa: "Hrabia bez dna", opis: "Głód wzmacnia ataki do 50% zamiast 35%.", premie: { obrazenia: 0.08, wampiryzm: 0.03 } },
  lekarstwo: { ikona: "💓", nazwa: "Serce, które ruszyło", opis: "Słońce już nie osłabia, a raz na 3 minuty śmiertelny cios nie zabija.", premie: { drugaSzansa: 1, zycieProc: 0.06 } },
};
const zakonczenieWampira = () => (wampir() && ZAKONCZENIA_WAMPIRA[postac.decyzje.wampir]) || null;
ZRODLA_PREMII.push((dodaj) => { const k = zakonczenieWampira(); if (k) dodaj(k.premie); });

// ---------- Krew ----------

const taniejKrwi = () => Math.sqrt(100 / Math.max(40, maksEnergia()));
const cenaKrwi = (cios) => (cios.energia > 0 ? ogranicz(cios.energia * WAMPIR.koszt * taniejKrwi(), WAMPIR.najtaniej, WAMPIR.najdrozej) * (postac.decyzje.wampir === "panowanie" ? 0.67 : 1) * (mamMoc("krew") ? 0.6 : 1) : 0);
function zaplacKrwia(cios) {
  const b2 = bohater, ile = b2.zycie * cenaKrwi(cios); // część obecnego życia, więc sam koszt nigdy nie zabija
  if (!ile) return;
  b2.zycie = Math.max(1, b2.zycie - ile);
  rozprysnij(b2.x, b2.y + 1.1, b2.z, "krew", 8, 3);
}
const glodWampira = () => (wampir() && bohater && !bohater.martwy ? (postac.decyzje.wampir === "glod" ? 0.5 : WAMPIR.glod) * (1 - ogranicz(bohater.zycie / maksZycie(), 0, 1)) : 0);
function poraWampira() {
  if (!wampir() || miejsce?.rodzaj !== "kraina") return 0;
  return pora() === "noc" ? WAMPIR.noc : postac.decyzje.wampir === "lekarstwo" ? 0 : WAMPIR.dzien;
}
const mocWampira = () => 1 + glodWampira() + poraWampira();

// Leczy, a to, co się nie zmieści, zamienia w krótką tarczę.
function przyjmijKrew(ile) {
  const b2 = bohater, m = maksZycie(), brakuje = Math.max(0, m - b2.zycie);
  b2.zycie += Math.min(ile, brakuje);
  if (ile > brakuje && b2.tarcza < m * WAMPIR.nadmiar) { const s = Math.min(ile - brakuje, m * WAMPIR.nadmiar - b2.tarcza); b2.tarcza += s; b2.nadmiar = (b2.nadmiar || 0) + s; }
}
// Wołane po każdym trafieniu. d: ile życia naprawdę ubyło wrogowi.
function wyssij(w, d, cios) {
  const b2 = bohater, m = maksZycie();
  if (b2.martwy) return;
  let ile = d * Math.min(WAMPIR.wyssanie, premia("wampiryzm")) * (cios?.wyssanie || 1) * leczenieDarow();
  if (["boss", "odlamek"].includes(w.rodzaj)) ile *= WAMPIR.boss;
  if (b2.skazony > 0) ile *= WAMPIR.skazenie;
  if (wyprawa?.potyczka) ile *= 0.5;
  ile = Math.min(ile, b2.zapasKrwi ?? m * WAMPIR.naSekunde * WAMPIR.zapas);
  if (!(ile > 0)) return;
  b2.zapasKrwi = (b2.zapasKrwi ?? m * WAMPIR.naSekunde * WAMPIR.zapas) - ile;
  przyjmijKrew(ile);
  b2.wyssane = (b2.wyssane || 0) + ile;
  for (let i = 0; i < 3; i++) czastka(w.x, w.y + 0.9, w.z, (b2.x - w.x) * 2.2 + Math.random() - 0.5, 1 + Math.random(), (b2.z - w.z) * 2.2 + Math.random() - 0.5, i ? "#ff4a5a" : "#a8101c", 0.42, 1);
}
const naznaczKrwia = (w) => { w.znakDo = czasGry + WAMPIR.znak.czas; };
function wybuchKrwi(w) {
  if (!(w.znakDo > czasGry)) return;
  const z = WAMPIR.znak;
  w.znakDo = 0;
  pierscien(w.x, w.z, z.promien, "krew", 0.5); rozprysnij(w.x, w.y + 1, w.z, "krew", 26, 7);
  if (!bohater.martwy) przyjmijKrew(maksZycie() * z.leczenie);
  for (const x of wrogowWokol(w.x, w.z, z.promien)) if (x !== w) zran(x, silaAtaku() * z.sila, "#ff5a6a");
}

// Co klatkę: pełna energia, odnawianie zapasu leczenia, znikanie nadmiaru i wygląd (oczy świecą tym mocniej, im większy głód).
let znanyWampir = null;
function pilnujKrwi(dt) {
  const b2 = bohater, jest = wampir();
  if (znanyWampir !== jest) {
    znanyWampir = jest;
    document.body.classList.toggle("krwia", jest);
    element("mikstura-energii").querySelector(".znak").textContent = jest ? "🩸" : "⚡";
    element("mikstura-energii").title = `${jest ? "Flakon krwi" : "Mikstura energii"} (${nazwaKlawisza("KeyT")})`;
  }
  if (!jest) return;
  const m = maksZycie(), glod = glodWampira();
  b2.energia = maksEnergia();
  b2.zapasKrwi = Math.min(m * WAMPIR.naSekunde * WAMPIR.zapas, (b2.zapasKrwi ?? m) + m * WAMPIR.naSekunde * dt);
  b2.skazony = Math.max(0, (b2.skazony || 0) - dt);
  if (b2.nadmiar > 0) { const u = Math.min(b2.nadmiar, m * WAMPIR.ubywa * dt); b2.nadmiar -= u; b2.tarcza = Math.max(0, b2.tarcza - u); }
  b2.wyssaneOd = (b2.wyssaneOd || 0) + dt;
  if (b2.wyssaneOd > 0.9) { if (b2.wyssane > m * 0.012) napisNad(b2, "+" + liczba(b2.wyssane), "#ff8a96", 15); b2.wyssane = 0; b2.wyssaneOd = 0; if (!b2.martwy) pilnujWampira(); }
  for (const k of ["zarL", "zarP"]) b2.model?.czesci[k]?.scale.setScalar(1 + glod * 3.2);
  if (b2.martwy) return;
  if (Math.random() < dt * (b2.wWalce ? 9 : 2.5)) { const a = b2.kat + (Math.random() < 0.5 ? 1 : -1) * 1.45; czastka(b2.x + Math.sin(a) * 0.42, b2.y + 0.75 + Math.random() * 0.3, b2.z + Math.cos(a) * 0.42, 0, 0.7, 0, "#c81428", 0.7, -0.4); }
  for (const w of wrogowie) if (w.znakDo > czasGry && !w.martwy && Math.random() < dt * 8) czastka(w.x + Math.random() * 0.5 - 0.25, w.y + 2.1 * w.skala, w.z + Math.random() * 0.5 - 0.25, 0, 0.3, 0, "#ff2a3e", 0.8, 2.4);
}
const opisGlodu = () => { const p = poraWampira(); return `Głód: atak +${procent(glodWampira())}${p > 0 ? ` · 🌙 +${procent(p)}` : p < 0 ? ` · ☀️ −${procent(-p)}` : ""}${bohater.skazony > 0 ? " · ☠️" : ""}`; };
function wypijFlakon() {
  const b2 = bohater;
  if (b2.martwy || b2.energiaOd > 0 || !postac.miksturyEnergii || b2.zycie >= maksZycie() * 0.95) return false;
  postac.miksturyEnergii--; b2.energiaOd = 12; ulecz(maksZycie() * WAMPIR.flakon);
  return true;
}

function rysujWampira() {
  if (!wampir()) return [];
  const k = zakonczenieWampira(), kafel = (tytul, tekst, klasaKafla = "kafel mam") => el("div", "", klasaKafla, [el("strong", tytul), el("small", tekst)]);
  return [el("h3", "Krew hrabiego"), el("div", "", "kafle", [
    kafel("🩸 Krew zamiast energii", `Umiejętności kosztują od ${procent(WAMPIR.najtaniej)} do ${procent(WAMPIR.najdrozej)} obecnego życia i nigdy same nie zabijają. Kondycja i premie do zapasu krwi obniżają cenę, teraz o ${procent(Math.max(0, 1 - taniejKrwi()))}. Mikstura energii działa jak flakon krwi: leczy ${procent(WAMPIR.flakon)} życia.`),
    kafel("🧛 Leczenie z ran", `Wraca do ciebie ${procent(Math.min(WAMPIR.wyssanie, premia("wampiryzm")))} zadanych obrażeń, najwyżej ${procent(WAMPIR.wyssanie)}. Bossowie oddają połowę tego, a trująca podłoga osłabia leczenie na ${WAMPIR.naIle} sekundy. Nadmiar zmienia się w krótką tarczę.`),
    kafel("🌙 Głód i noc", `Im mniej życia, tym mocniejszy atak, najwyżej o ${procent(postac.decyzje.wampir === "glod" ? 0.5 : WAMPIR.glod)}. Nocą w krainie atak +${procent(WAMPIR.noc)}${postac.decyzje.wampir === "lekarstwo" ? "." : `, w dzień −${procent(-WAMPIR.dzien)}.`}`),
    k ? el("div", "", "kafel mam", [el("strong", `${k.ikona} ${k.nazwa}`), el("small", k.opis), el("small", opisRodzajow(k.premie))]) : null,
  ].filter(Boolean))];
}

// ---------- Opowieść: kto zamknął kryptę ----------

Object.assign(OSOBY_SCEN, { "Ludmiła": ["czlowiek", { kobieta: true, szer: 4.3, szata: true, skora: "#e4c8b4", wlosy: "#ddd6cc", fryzura: "kok", tunika: "#4a3a5a", obszycie: "#c8a86a" }] });
const prologBezWampira = SCENY.prolog;
SCENY.prolog = () => (wampir() ? [
  ["", postac.widziane.poczatek ? "Wychodzisz na powierzchnię. Trzysta lat temu był tu ogród. Teraz jest dziura, a na jej brzegu leży coś małego i świeci." : "Trzysta lat ciszy. Potem huk, i wieko, którego nie dało się unieść, leży w kawałkach. Nad tobą jest niebo. W samym środku krypty leży coś małego i świeci."],
  ["Iskra", "Au. Au, au, au. Kto tu postawił ten dom bez okien?"],
  ["Ty", "To krypta. Moja."],
  ["Iskra", "O. Przepraszam za dach. Spało się dobrze?"],
  ["Ty", "Za krótko. I za długo."],
  { wybor: [["„Będę mówić na ciebie Iskra”.", () => { pamietaj("powitanie", "cieplo"); }, [["Iskra", "Iskra. Iskra! Ładne. Mogę je zatrzymać na zawsze? U ciebie „na zawsze” to chyba naprawdę długo."]]], ["„Świecisz. To niegrzeczne o tej porze”.", () => { pamietaj("powitanie", "zart"); }, [["Iskra", "Jest środek nocy!"], ["Ty", "Właśnie. Pora śniadania."], ["Iskra", "…Nie smakuję dobrze. Uprzedzam. Mów mi Iskra."]]]] },
  ["Iskra", "W tej ziemi tkwią głosy i każdy powtarza tylko swoje imię. Pomożesz mi je pozbierać? Może któryś z nich zna moje. A może któryś wie, kto cię tu zamknął."],
  ["", "Wieko leży odwrócone. Od środka nie ma na nim ani jednej rysy. Od zewnątrz jest ich mnóstwo. Równiutkich, jedna obok drugiej."],
  ["", "Z miasta słychać podniesione głosy. Sołtys Bogna zwołała ludzi na placu. Znowu ktoś zniknął."],
] : prologBezWampira());

Object.assign(SCENY, {
  "wampir-kreski": () => [["", "Wracasz po zmroku na brzeg krateru. Kawałki wieka leżą tam, gdzie spadły."], ["Iskra", "Policzyłam! Trzysta kresek. Ktoś robił jedną co roku."], ["Ty", "Strażnik liczący wyrok."], ["Iskra", "To dziwny strażnik. Zobacz, pod ostatnią leży róża. Sucha, ale nie stara. Najwyżej z zeszłej zimy."], ["", "Podnosisz ją. Kolce ktoś starannie obciął, żeby nie pokłuły."]],
  "wampir-mira": () => [["Zielarka Mira", "Wejdź. Zasłoniłam okna. Nie musisz udawać, że lubisz moją zupę."], ["Ty", "Od kiedy wiesz?"], ["Zielarka Mira", "Od dziecka. U nas w rodzinie najstarsza córka chodzi pierwszego dnia zimy nad kryptę, robi kreskę i kładzie różę. Babka mówiła, że to na szczęście. Prababka, że to obowiązek."],
    { wybor: [
      ["„Kto to zaczął?”", () => { pamietaj("mira", "pytanie"); zmienReputacje(3); }, [["Zielarka Mira", "Ludmiła. Imię przechodziło z ust do ust, razem z różą. Zostawiła coś jeszcze, ale nie umiem tego przeczytać. Znajdę to, daj mi czas."], ["", "Imię uderza cię mocniej niż słońce. Tak miała na imię twoja siostra."]]],
      ["„Trzysta lat pilnowania. Za co?”", () => { pamietaj("mira", "zlosc"); zmienReputacje(-3); }, [["Zielarka Mira", "Nie wiem, za co. Wiem, że ani razu nie przyszłyśmy z kołkiem. Zawsze z różą."], ["Zielarka Mira", "Zaczęła to Ludmiła. Tak miała na imię pierwsza z nas."], ["", "Tak miała na imię twoja siostra."]]]] }],
  "wampir-list": () => [["Zielarka Mira", "Mam. Leżało pod podłogą, w puszce po herbacie. Pismo stare, ale tobie pewnie będzie łatwiej."], ["Ludmiła", "„To ja zamknęłam wieko. Piszę to od razu, żeby nikt nie szukał winnych gdzie indziej.”"], ["Ludmiła", "„Tej nocy zabrakło krwi w piwnicy, a w wiosce spało czterdzieści osób. Usłyszałam, jak otwierasz drzwi. Znam twoje kroki. To nie były twoje kroki.”"], ["Iskra", "Zamknęła cię, żeby ich ratować."],
    { wybor: [
      ["„Czterdzieści osób. Dobrze, że zamknęła”.", () => { pamietaj("list", "spokoj"); zmienReputacje(8); }, [["", "Składasz list wzdłuż starych zagięć. Ktoś otwierał go wiele razy, choć nie umiał przeczytać."], ["Zielarka Mira", "Jest jeszcze druga kartka. Sklejona. Rozkleję ją nad parą, ale to potrwa."]]],
      ["Zgnieć list", () => { pamietaj("list", "gniew"); zmienReputacje(-8); }, [["Ty", "Trzysta lat w ciemności. Jedna noc wystarczyłaby na rozmowę."], ["Zielarka Mira", "Jest jeszcze druga kartka. Sklejona. Zanim ją też zgnieciesz, pozwól mi ją rozkleić."]]]] }],
  "wampir-prosba": () => [["", "Druga kartka jest mniejsza. To nie pismo Ludmiły. To twoje."], ["", "„Lidko, zamknij mnie. Nie otwieraj, nawet jeśli będę prosić. Szukaj lekarstwa, a jeśli nie znajdziesz, to przynajmniej przychodź czasem. Będzie mi raźniej.”"], ["Iskra", "Czyli to nie ona…"], ["Ty", "To była moja prośba."], ["Ludmiła", "„Przychodziłam codziennie. Potem co rok, bo nogi już nie te. Czytałam ci na głos. Mam nadzieję, że było słychać.”"], ["", "Przypominasz sobie. Przez sen, bardzo daleko, ktoś czytał bajki. I zawsze przerywał w najciekawszym miejscu."]],
  "wampir-koniec": () => {
    const zly = postac.decyzje.list === "gniew";
    return [["", "Mira stawia na stole trzy rzeczy: filiżankę herbaty, flakon ciemnej krwi i malutką buteleczkę z czymś, co świeci jak poranek."], ["Zielarka Mira", "Ludmiła zapisała pół przepisu. Jej córka ćwierć. Dalej każda po trochu. Dziś w nocy dopisałam ostatnią linijkę."], ["Iskra", "Trzysta lat jedna rodzina gotowała dla ciebie zupę. Bardzo, bardzo powolną zupę."],
      ["", zly ? "List, który kiedyś był zgnieciony, leży obok. Ktoś go wyprasował." : "List leży obok, złożony wzdłuż starych zagięć."], ["Zielarka Mira", "Nikt ci nie powie, co wybrać. Ona też by nie powiedziała."],
      { wybor: [
        ["Sięgnij po herbatę: „Głód zostaje. Ale to ja trzymam smycz”.", () => wybierzZakonczenieWampira("panowanie"), [["", "Herbata jest za gorąca i smakuje trawą. Wypijasz do dna."], ["Zielarka Mira", "Pierwszy raz widzę wampira, który się krzywi."], ["Iskra", "Ludmiła zamknęła wieko, bo głód był silniejszy. Dziś nie trzeba już żadnego wieka."]]],
        ["Sięgnij po flakon: „Dość już głodowania”.", () => wybierzZakonczenieWampira("glod"), [["", "Świece gasną, wszystkie naraz. Kiedy Mira zapala je z powrotem, twoje oczy świecą mocniej niż one."], ["Zielarka Mira", "Będę przychodzić dalej. Z różą. Na wszelki wypadek."], ["Iskra", "Zostaję. Ktoś musi świecić trochę cieplej niż ty."]]],
        ["Sięgnij po buteleczkę: „Lidka obiecała”.", () => wybierzZakonczenieWampira("lekarstwo"), [["", "Nic się nie dzieje. A potem w ciszy rozlega się jedno uderzenie. I drugie."], ["Iskra", "Co to stuka?"], ["Ty", "Serce. Po trzystu latach człowiek zapomina, jakie jest głośne."], ["", "Kły zostają, głód też. Ale rano wychodzisz na próg i słońce jest po prostu ciepłe."]]],
      ] }];
  },
});
// Od jakiego poziomu dana scena. Wszystkie czekają na powrót do krainy.
const SCENY_WAMPIRA = [[4, "wampir-kreski"], [14, "wampir-mira"], [26, "wampir-list"], [40, "wampir-prosba"], [55, "wampir-koniec"]];
function wybierzZakonczenieWampira(co) {
  pamietaj("wampir", co); przeliczPostac(); zapiszGre();
  const k = ZAKONCZENIA_WAMPIRA[co];
  oglos(`${k.ikona} ${k.nazwa}`, `${k.opis} ${opisRodzajow(k.premie)}.`);
}
function pilnujWampira() {
  if (wyprawa) return;
  for (const [od, id] of SCENY_WAMPIRA) if (postac.poziom >= od) zaplanujScene(id);
}
