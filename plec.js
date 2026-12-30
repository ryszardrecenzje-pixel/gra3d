// Płeć postaci (postac.plec: "m" albo "k"): wygląd kobiecych wersji klas, imiona i nazwy w formie żeńskiej. Nie wpływa na siłę.
// Stare zapisy nie mają tego pola, więc dostają "m". Nowa klasa wymaga wpisu w WYGLADY_KOBIET i FORMY_KOBIET.

const IMIONA_KOBIET = ["Kalina", "Malwa", "Zorza", "Jaskółka", "Wilga", "Lawenda", "Tarnina", "Łuna", "Sarna", "Konwalia", "Mgła", "Czeremcha", "Pliszka", "Olcha", "Wichna", "Rosa", "Wierzba", "Jemioła", "Szałwia", "Sasza"];
// Zmiany względem WYGLADY danej klasy. fryzura: rozpuszczone, kucyk, warkocz, warkocze, kok, koki.
const WYGLADY_KOBIET = {
  wojownik: { szer: 4.8, wlosy: "#9a4420", fryzura: "warkocz" },
  zabojca: { szer: 4.2, wlosy: "#1c1626", fryzura: "kucyk" },
  mag: { szer: 4.3, wlosy: "#b04a28", broda: null, fryzura: "rozpuszczone" },
  nekromanta: { szer: 4.2, wlosy: "#e6e2f2", fryzura: "rozpuszczone" },
  lowca: { szer: 4.3, wlosy: "#c8702c", fryzura: "warkocz" },
  paladyn: { szer: 4.9, wlosy: "#f0d284", fryzura: "kok" },
  mnich: { szer: 4.4, lysy: false, wlosy: "#2a1c18", fryzura: "koki" },
  szaman: { szer: 4.4, wlosy: "#2a2330", fryzura: "warkocze" },
  smoczy: { szer: 5.1, wlosy: "#8a1c26", fryzura: "kucyk" },
  wampir: { szer: 4.2, wlosy: "#f0ecf2", fryzura: "rozpuszczone", szata: true, zaczesane: false },
  odmieniec: { szer: 4.6, wlosy: "#c9cdb6", fryzura: "rozpuszczone", kly: false },
};
const FORMY_KOBIET = {
  "Wampir": "Wampirzyca", "Hemomanta": "Hemomantka", "Szkarłatny władca": "Szkarłatna władczyni", "Biesiadnik": "Biesiadniczka", "Gospodarz wiecznej uczty": "Gospodyni wiecznej uczty", "Nocny lotnik": "Nocna lotniczka", "Pan nocy": "Pani nocy", "Dworzanin": "Dworka", "Książę krwi": "Księżna krwi", "Winiarz krwi": "Winiarka krwi", "Pan włości": "Pani włości", "Gospodarz balu": "Gospodyni balu", "Cichy dziedzic": "Cicha dziedziczka",
  "Wojownik": "Wojowniczka", "Zabójca": "Zabójczyni", "Mag": "Magini", "Nekromanta": "Nekromantka", "Łowca": "Łowczyni", "Paladyn": "Paladynka", "Mnich": "Mniszka", "Szaman burzy": "Szamanka burzy", "Smoczy rycerz": "Smocza rycerka",
  "Rzeźnik": "Rzeźniczka", "Pan wojny": "Pani wojny", "Strażnik": "Strażniczka", "Krzyżowiec": "Rycerka krzyża", "Święty mściciel": "Święta mścicielka", "Czempion": "Czempionka", "Stalowy barbarzyńca": "Stalowa barbarzynka", "Inkwizytor": "Inkwizytorka", "Krwawy gladiator": "Krwawa gladiatorka", "Templariusz": "Templariuszka", "Dowódca gwardii": "Dowódczyni gwardii", "Święty czempion": "Święta czempionka",
  "Egzekutor": "Egzekutorka", "Nieuchwytny": "Nieuchwytna", "Alchemik jadów": "Alchemiczka jadów", "Władca trucizn": "Władczyni trucizn", "Szczęściarz": "Szczęściara", "Król złodziei": "Królowa złodziei", "Nocny łowca": "Nocna łowczyni", "Najemnik": "Najemniczka", "Mglisty wąż": "Mglista żmija", "Iluzjonista": "Iluzjonistka", "Truciciel z dworu": "Trucicielka z dworu",
  "Piromanta": "Piromantka", "Pan płomieni": "Pani płomieni", "Kriomanta": "Kriomantka", "Czarnoksiężnik": "Czarnoksiężniczka", "Pożeracz dusz": "Pożeraczka dusz", "Runiczny rycerz": "Runiczna rycerka", "Arcymag wojny": "Arcymagini wojny", "Mistrz żywiołów": "Mistrzyni żywiołów", "Demonolog": "Demonolożka", "Ognisty rycerz": "Ognista rycerka", "Mroźny lisz": "Mroźna liszka", "Lodowy strażnik": "Lodowa strażniczka", "Mroczny templariusz": "Mroczna templariuszka",
  "Kościany pan": "Kościana pani", "Król umarłych": "Królowa umarłych", "Żniwiarz": "Żniwiarka", "Pasterz dusz": "Pasterka dusz", "Siewca zarazy": "Siewczyni zarazy", "Czwarty jeździec": "Czwarta amazonka", "Krwawy mag": "Krwawa magini", "Pan krwi": "Pani krwi", "Strażnik krypty": "Strażniczka krypty", "Dżumowy grabarz": "Dżumowa grabarka", "Rzeźbiarz ciał": "Rzeźbiarka ciał", "Szeptacz śmierci": "Szeptaczka śmierci", "Wampir": "Wampirzyca",
  "Snajper": "Snajperka", "Łucznik burzy": "Łuczniczka burzy", "Władca ulewy": "Władczyni ulewy", "Traper": "Traperka", "Król kniei": "Królowa kniei", "Zwiadowca": "Zwiadowczyni", "Burzowy strzelec": "Burzowa strzelczyni", "Cichy myśliwy": "Cicha myśliwa", "Jeździec wichru": "Amazonka wichru", "Leśny upiór": "Leśna upiorzyca",
  "Rycerz światła": "Rycerka światła", "Obrońca wiary": "Obrończyni wiary", "Szafarz łaski": "Szafarka łaski", "Żywy święty": "Żywa święta", "Sędzia": "Sędzina", "Wielki inkwizytor": "Wielka inkwizytorka", "Złoty rycerz": "Złota rycerka", "Opiekun": "Opiekunka", "Strażnik prawa": "Strażniczka prawa", "Spowiednik": "Spowiedniczka",
  "Mistrz pięści": "Mistrzyni pięści", "Tancerz wiatru": "Tancerka wiatru", "Pustelnik": "Pustelnica", "Oświecony": "Oświecona", "Strażnik ducha": "Strażniczka ducha", "Żelazny opat": "Żelazna opatka", "Wędrowny mędrzec": "Wędrowna mędrczyni", "Strażnik świątyni": "Strażniczka świątyni",
  "Gromowładny": "Gromowładna", "Kamienny szaman": "Kamienna szamanka", "Szaman deszczu": "Szamanka deszczu", "Pan przypływów": "Pani przypływów", "Zaklinacz duchów": "Zaklinaczka duchów", "Przyjaciel przodków": "Przyjaciółka przodków", "Władca pogody": "Władczyni pogody", "Posłaniec gromu": "Posłanniczka gromu", "Strażnik źródeł": "Strażniczka źródeł",
  "Pancerny smok": "Pancerna smoczyca", "Mistrz glewii": "Mistrzyni glewii", "Smoczy książę": "Smocza księżna", "Król smoków": "Królowa smoków", "Strażnik skarbu": "Strażniczka skarbu", "Pogromca królów": "Pogromczyni królów",
  "Odmieniec": "Odmienica", "Truciciel studni": "Trucicielka studni", "Władca zarazy": "Władczyni zarazy", "Kamienny strażnik": "Kamienna strażniczka", "Zaklinacz bestii": "Zaklinaczka bestii", "Król legowiska": "Królowa legowiska", "Wygnaniec": "Wygnana", "Zimnokrwisty": "Zimnokrwista", "Pasterz potworów": "Pasterka potworów", "Szczurołap": "Szczurołapka", "Samotnik": "Samotnica",
  "Ochotnik": "Ochotniczka", "Rycerz Świtu": "Rycerka Świtu", "Obrońca Świtu": "Obrończyni Świtu", "Złodziej głosów": "Złodziejka głosów", "Mistrz zasłony": "Mistrzyni zasłony", "Pan Zmierzchu": "Pani Zmierzchu", "Opiekun lasu": "Opiekunka lasu", "Bohater ludu": "Bohaterka ludu",
};
const odmien = (nazwa, plec = postac?.plec) => (plec === "k" && FORMY_KOBIET[nazwa]) || nazwa;
const nazwaKlasy = ({ klasa: id, plec }) => odmien(KLASY[id].nazwa, plec);
const wgPlci = (meska, zenska) => (postac?.plec === "k" ? zenska : meska);

// ---------- Fryzury ----------

// Włosy z tyłu głowy. G: promień głowy, której środek leży w punkcie 0, a twarz patrzy na +z.
const FRYZURY = {
  rozpuszczone: (b2, G, k) => { for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; b2.dodaj(obly([[Math.sin(a) * G * 0.7, G * 0.2, -Math.cos(a) * G * 0.75, G * 0.22], [Math.sin(a) * G * 0.9, -G * 0.7, -Math.cos(a) * G * 0.8, G * 0.25], [Math.sin(a) * G * 0.95, -G * 1.7, -Math.cos(a) * G * 0.95, G * 0.2], [Math.sin(a) * G * 0.7, -G * (2.4 + (i % 2) * 0.2), -Math.cos(a) * G * 0.95, 0.003]], 7), k); } },
  kucyk: (b2, G, k) => {
    b2.dodaj(kolko(G * 0.2, G * 0.07, Math.PI * 2, 10), "#c8a050", [0, G * 0.5, -G * 1.12], [0.35, 0, 0]);
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.13; b2.dodaj(obly([[x * G * 0.4, G * 0.48, -G * 0.95, G * 0.13], [x * G, G * 0.55, -G * 1.35, G * 0.17], [x * G * 1.7, -G * 0.4, -G * 1.75, G * 0.2], [x * G * 1.9, -G * 1.6, -G * 1.6, G * 0.17], [x * G * 1.2, -G * (2.5 - Math.abs(x)), -G * 1.4, 0.003]], 7), k); }
  },
  warkocz: (b2, G, k) => splot(b2, G, k, 1),
  warkocze: (b2, G, k) => { splot(b2, G, k, 1); splot(b2, G, k, -1); },
  kok: (b2, G, k) => { b2.dodaj(kula(G * 0.46), k, [0, G * 0.42, -G * 1.15], [], [1, 0.9, 0.85]).dodaj(kolko(G * 0.36, G * 0.1, Math.PI * 2, 14), k, [0, G * 0.42, -G * 1.2], [0.2, 0, 0]).dodaj(walec(G * 0.035, G * 0.035, G * 1.3, 6), "#e0b84a", [0, G * 0.5, -G * 1.25], [0, 0, 1.2]); pasemka(b2, G, k); },
  koki: (b2, G, k) => { for (const s of [-1, 1]) b2.dodaj(kula(G * 0.36), k, [s * G * 0.62, G * 0.98, -G * 0.35]).dodaj(kolko(G * 0.27, G * 0.055, Math.PI * 2, 12), "#c8463a", [s * G * 0.5, G * 0.78, -G * 0.28], [Math.PI / 2 - 0.35, s * 0.5, 0]); pasemka(b2, G, k); },
};
// Warkocz przełożony przez ramię na pierś.
function splot(b2, G, k, s) {
  const droga = [[0.5, -0.35, -0.75], [0.92, -0.85, -0.35], [1.02, -1.3, 0.25], [0.86, -1.75, 0.82], [0.76, -2.2, 1.08], [0.7, -2.65, 1.2], [0.66, -3.05, 1.2], [0.63, -3.4, 1.14]];
  droga.forEach(([x, y, z], i) => { const r = G * (0.27 - i * 0.014); for (const q of [-1, 1]) b2.dodaj(kula(r), k, [s * x * G + q * r * 0.42, y * G, z * G], [0, 0, q * 0.6], [0.8, 1.15, 0.85]); });
  b2.dodaj(kolko(G * 0.14, G * 0.05, Math.PI * 2, 10), "#c8a050", [s * 0.61 * G, -3.62 * G, 1.1 * G], [Math.PI / 2, 0, 0]).dodaj(stozek(G * 0.15, G * 0.42, 8), k, [s * 0.6 * G, -3.86 * G, 1.08 * G], [Math.PI, 0, 0]);
}
// Włosy rozdzielone na środku, które opadają po obu stronach twarzy.
const grzywka = (b2, G, k) => { for (const s of [-1, 1]) for (const [i, dl] of [[0, -0.35], [1, 0.02], [2, 0.3]]) b2.dodaj(obly([[s * G * 0.05, G * (1.1 - i * 0.03), G * (0.05 + i * 0.22), G * 0.1], [s * G * (0.42 - i * 0.05), G * (0.98 - i * 0.05), G * (0.45 + i * 0.16), G * 0.14], [s * G * (0.8 - i * 0.08), G * (0.55 - i * 0.02), G * (0.5 + i * 0.12), G * 0.12], [s * G * (0.92 - i * 0.05), G * dl, G * (0.38 + i * 0.13), 0.004]], 8), k); };
const pasemka = (b2, G, k) => { for (const s of [-1, 1]) b2.dodaj(obly([[s * G * 0.5, G * 0.4, G * 0.5, G * 0.08], [s * G * 0.86, G * 0.05, G * 0.5, G * 0.075], [s * G * 0.84, -G * 0.55, G * 0.5, G * 0.05], [s * G * 0.74, -G * 0.95, G * 0.55, 0.002]], 6), k); };
// Delikatniejsza twarz: mniejszy nos i węższa broda.
const rysyKobiety = (x, y, z, r) => { const nos = z > 0 ? Math.exp(-(((y + 0.14) / 0.1) ** 2)) * Math.exp(-((x / 0.13) ** 2)) : 0; return r - nos * 0.08 - 0.05 * pasmo(-0.25, -0.75, y) * pasmo(0.05, 0.45, Math.abs(x)); };

// ---------- Ekran wyboru postaci ----------

const PLCI = { m: ["♂", "Mężczyzna"], k: ["♀", "Kobieta"] };
const wybranaPlec = () => (ustawienia.plec === "k" ? "k" : "m");
let ogladana = "wojownik"; // klasa, którą teraz pokazuje podgląd
function rysujWyborPlci() {
  element("klasy").before(element("plec")); // pod panelem logowania, tuż nad klasami
  element("plec").replaceChildren(el("span", "Nowa postać:"), ...Object.entries(PLCI).map(([id, [znak, nazwa]]) => {
    const b2 = guzik(`${znak} ${nazwa}`, () => { ustawienia.plec = id; zapiszKonto(); rysujWybor(); pokazPodglad(ogladana, null); });
    b2.setAttribute("aria-pressed", wybranaPlec() === id);
    return b2;
  }), przyciskJednegoZycia(), poleHasla());
}
// Portrety na kartach klas powstają po jednym, żeby ekran nie zamarł. Do tego czasu widać ikonę klasy.
const portretyKlas = new Map(), kolejkaKart = [];
function portretNaKarte(miejsceObrazu, p) {
  const klucz = JSON.stringify(wygladBohatera(p)), wstaw = (url) => { const o = el("img", "", "portret-klasy"); o.src = url; o.alt = ""; miejsceObrazu.replaceChildren(o); };
  if (portretyKlas.has(klucz)) return wstaw(portretyKlas.get(klucz));
  if (kolejkaKart.push(() => { if (!portretyKlas.has(klucz)) portretyKlas.set(klucz, portret("Ty", false, p)); wstaw(portretyKlas.get(klucz)); }) === 1) setTimeout(robPortrety, 60);
}
function robPortrety() {
  if (wGrze) return void (kolejkaKart.length = 0);
  kolejkaKart[0]?.(); kolejkaKart.shift();
  if (kolejkaKart.length) setTimeout(robPortrety, 30);
}
