// Siedziba gildii: wspólny budynek, który rośnie z wpłat członków. Wnętrze to zwykły dom w trybie odwiedzin (miejsce.cudzy z polem siedziba), więc niczego nie można w nim przestawić.
// Firestore: gildie/{kod}/wplaty/{uid} { razem, dzis, dzien }: ile cegieł dał gracz, ile z tego danego dnia i numer dnia (UTC). Bez imion. Granic pilnują reguły z firestore.rules.
// Wpłaty zostają po odejściu z gildii, żeby budynek nie malał. konto.cegly: kody gildii z moimi wpłatami, potrzebne przy usuwaniu konta. Nagrodą jest tylko wygląd.

// progi: ile cegieł trzeba na kolejny stopień (tyle samo stopni ma dom, więc pokoje i drzwi są wspólne).
const SIEDZIBA = { dziennie: 10, lista: 100, najmniej: 10, osob: 8, biurko: [-3.4, -3.1], stopnie: [
  { od: 0, nazwa: "Izba spotkań", sciany: "drewno", podloga: "dab" }, { od: 40, nazwa: "Dom zebrań", sciany: "drewno", podloga: "orzech" }, { od: 150, nazwa: "Dwór", sciany: "kremowa", podloga: "orzech" },
  { od: 400, nazwa: "Zamek", sciany: "kamien", podloga: "kafle" }, { od: 900, nazwa: "Twierdza", sciany: "kamien", podloga: "marmur" }] };
const POKOJE_SIEDZIBY = { Salon: "Sala główna", Sypialnia: "Izba straży", Kuchnia: "Kuchnia", "Sala kominkowa": "Sala narad", Gabinet: "Biblioteka", "Komnata skarbów": "Skarbiec" };
const P2 = Math.PI / 2;
// [mebel, x, z, obrót, od którego stopnia]
const MEBLE_SIEDZIBY = [
  ["biurko", ...SIEDZIBA.biurko, 0, 1], ["kominek", 3.2, -3.4, 0, 1], ["stol", -2.9, 1.7, 0, 1], ["stol", 2.9, 1.7, 0, 1], ["stolek", -4.1, 1.7, P2, 1], ["stolek", 4.1, 1.7, -P2, 1], ["dywan", 0, 0, 0, 1], ["kinkiet", -1.6, -3.92, 0, 1], ["kinkiet", 1.6, -3.92, 0, 1], ["beczka", 4.4, 3.3, 0, 1],
  ["tarcza", -3.4, -3.92, 0, 2], ["donica", -4.4, 3.3, 0, 2], ["lozko", -11.6, -2.6, 0, 2], ["lozko", -10, -2.6, 0, 2], ["lozko", -8.4, -2.6, 0, 2], ["stojak", -11.6, 2.9, P2, 2], ["szafa", -9, 3.4, Math.PI, 2], ["dywanOkragly", -8.9, 0.6, 0, 2],
  ["piec", 9, -3.3, 0, 3], ["antalek", 11.4, -3, 0, 3], ["stol", 9, 0.8, 0, 3], ["krzeslo", 9, 2.1, Math.PI, 3], ["skrzynki", 11.5, 3, 0, 3], ["komoda", 7, 3.4, Math.PI, 3],
  ["dywan", 0, -7.9, 0, 4], ["stol", -1.3, -9.4, 0, 4], ["stol", 1.3, -9.4, 0, 4], ["zbroja", -4.2, -10.6, 0, 4], ["zbroja", 4.2, -10.6, 0, 4], ["portret", -2.6, -11.32, 0, 4], ["tarcza", 2.6, -11.32, 0, 4], ["lampa", -4.3, -5.3, 0, 4], ["lampa", 4.3, -5.3, 0, 4],
  ["regal", -11, -10.9, 0, 5], ["regal", -9.2, -10.9, 0, 5], ["regal", -7.4, -10.9, 0, 5], ["biurko", -9, -7, 0, 5], ["zegar", -11.8, -5.2, P2, 5], ["fontanna", 9, -7.6, 0, 5], ["monety", 11, -10.3, 0, 5], ["monety", 7, -10.3, 0, 5], ["tron", 9, -10.4, 0, 5],
];
const MIEJSCA_CZLONKOW = [[-1.8, -1.8], [1.6, -1.7], [-1.7, 3], [1.8, 3], [4.2, 0.1], [-4.2, 0.1], [0.1, -2.9], [3.6, -1.9]];
Object.assign(STROJE, { siedziba3: { dzial: "barwa", nazwa: "Cegła i wapno", kolor: "#b86a4a", gildia: "siedziba: Dwór" }, siedziba5: { dzial: "plaszcz", nazwa: "Płaszcz budowniczych", kolor: "#8a93a8", gildia: "siedziba: Twierdza" } });

let stanSiedziby = null; // { kod, suma, ja: mój wpis albo null } z ostatniego pobrania
const dzienUTC = () => Math.floor(Date.now() / 86400000), cenaCegly = () => 30 + postac.poziom * 4;
const stopienSiedziby = (suma) => SIEDZIBA.stopnie.filter((s) => suma >= s.od).length;
const adresWplaty = (kod, uid = chmura.gracz.uid) => `gildie/${kod}/wplaty/${uid}`;
const zostaloCegiel = (ja) => SIEDZIBA.dziennie - (ja?.dzien === dzienUTC() ? ja.dzis : 0);
// Osobne okno w sieci dla każdej gildii: znajomi widzą się w środku tylko wtedy, gdy są w tej samej.
const numerSiedziby = (kod) => 100 + [...kod].reduce((s, x) => (s * 31 + x.charCodeAt(0)) % 9000, 7);

async function wplatyGildii(kod) {
  const body = JSON.stringify({ structuredQuery: { from: [{ collectionId: "wplaty" }], orderBy: [{ field: { fieldPath: "razem" }, direction: "DESCENDING" }], limit: SIEDZIBA.lista } });
  return (await zapytajBaze(`gildie/${kod}:runQuery`, { method: "POST", body })).filter((x) => x.document?.fields).map(({ document: d }) => ({ uid: d.name.split("/").pop(), ...zPol(d) }));
}
async function pobierzSiedzibe() {
  const { kod } = mojaGildia(), lista = await wplatyGildii(kod);
  stanSiedziby = { kod, suma: lista.reduce((s, x) => s + (Number(x.razem) || 0), 0), ja: lista.find((x) => x.uid === chmura.gracz.uid) || null };
  if (stanSiedziby.ja?.razem >= SIEDZIBA.najmniej) for (const n of [3, 5]) if (stopienSiedziby(stanSiedziby.suma) >= n && !maStroj("siedziba" + n)) dajStroj("siedziba" + n);
  return stanSiedziby;
}
// Złoto znika dopiero wtedy, gdy serwer przyjmie wpłatę.
async function wplacCegly(ile) {
  const { kod } = mojaGildia(), p = postac, tam = await pobierzDokument(adresWplaty(kod)), dzien = dzienUTC(), n = Math.min(ile, zostaloCegiel(tam)), cena = n * cenaCegly();
  if (n < 1) throw new BladChmury("poza", "Dzisiejsze cegły są już wmurowane. Wróć jutro.");
  if (postac !== p || p.zloto < cena) throw new BladChmury("poza", "Za mało złota.");
  konto.cegly = [...new Set([...(konto.cegly || []), kod])]; zapiszKonto();
  await zapiszDokument(adresWplaty(kod), { razem: (tam?.razem || 0) + n, dzis: (tam?.dzien === dzien ? tam.dzis : 0) + n, dzien });
  p.zloto -= cena; if (postac === p) { zapiszGre(); odswiezPasek(); }
  zagrajDzwiek("mocny");
  const przed = stanSiedziby?.kod === kod ? stopienSiedziby(stanSiedziby.suma) : 9, { suma } = await pobierzSiedzibe(), teraz = stopienSiedziby(suma);
  if (teraz > przed) { oglos(`🏰 ${SIEDZIBA.stopnie[teraz - 1].nazwa}`, "Siedziba gildii urosła!"); zagrajDzwiek("zwyciestwo"); }
}
// Przy rozwiązaniu gildii znikają wszystkie wpłaty, a przy usuwaniu konta własne, także z dawnych gildii.
async function usunWplatyGildii(kod) { for (let i = 0; i < 10; i++) { const l = await wplatyGildii(kod); for (const x of l) await zapytajBaze(adresWplaty(kod, x.uid), { method: "DELETE" }); if (l.length < SIEDZIBA.lista) return; } }
async function usunMojeCegly() { for (const kod of konto.cegly || []) await zapytajBaze(adresWplaty(kod), { method: "DELETE" }); delete konto.cegly; }

// ---------- Wnętrze ----------

const wSiedzibie = () => Boolean(miejsce?.cudzy?.siedziba);
const nazwaPokoju = (nazwa) => (wSiedzibie() ? POKOJE_SIEDZIBY[nazwa] : nazwa);
function opisSiedziby(suma) {
  const stopien = stopienSiedziby(suma), { sciany, podloga } = SIEDZIBA.stopnie[stopien - 1];
  return { stopien, wystroj: { sciany, podloga }, meble: MEBLE_SIEDZIBY.filter((m) => m[4] <= stopien).map(([co, x, z, kat]) => ({ co, x, z, kat })) };
}
async function wejdzDoSiedziby() {
  const { kod, nazwa } = mojaGildia(), { suma } = await pobierzSiedzibe(), lista = wgranaGildia?.kod === kod ? wgranaGildia.lista : (await pobierzGildie()).lista;
  if (!mogeOdwiedzic()) throw new BladChmury("poza", "Do siedziby wejdziesz poza lochem i poza walką.");
  const skad = miejsce.cudzy?.skad || (wWnetrzu() ? null : { kraina: miejsce.kraina, x: bohater.x, z: bohater.z });
  zamknijOkno(); wejdzDoDomu(null, { siedziba: true, nr: numerSiedziby(kod), imie: nazwa, skad, dom: opisSiedziby(suma) });
  postawCzlonkow(lista);
  oglos(`🏰 ${nazwa}`, SIEDZIBA.stopnie[stopienSiedziby(suma) - 1].nazwa);
}
// Najbardziej pracowici członkowie stoją w sali głównej. To tylko figury z imieniem i klasą.
function postawCzlonkow(lista) {
  let i = 0;
  for (const x of lista.filter((y) => !y.ja && KLASY[y.idKlasy]).slice(0, SIEDZIBA.osob)) {
    const [a, q] = MIEJSCA_CZLONKOW[i++], model = modelBohatera({ imie: x.imie, klasa: x.idKlasy, plec: "m", poziom: 40, wyglad: {}, ekwipunek: strojBota(x.idKlasy) }), obrot = Math.atan2(-a, 0.6 - q);
    model.grupa.position.set(a, 0, q); model.grupa.rotation.y = obrot; miejsce.grupa.add(model.grupa);
    miejsce.npc.push({ id: "czlonek", nazwa: x.imie, rola: x.klasa, x: a, z: q, y: 0, model, obrot });
  }
}
function siedzibaObok() {
  const [x, z] = SIEDZIBA.biurko;
  return odleglosc(bohater, { x, z }) < 2.1 ? { opis: "Księga budowy: dołóż cegły", zrob: () => { widokRankingu.dzial = "gildia"; otworzOkno("ranking"); } } : null;
}

// ---------- Okno „Gracze”, dział „Gildia” ----------

// proba: wspólna obsługa błędów z rysujGildie.
function panelSiedziby(proba) {
  const { kod } = mojaGildia(), pudlo = el("div", "", "siedziba", [el("p", "Sprawdzam, jak stoi budowa…", "ciche")]);
  const rysuj = () => {
    const { suma, ja } = stanSiedziby, nr = stopienSiedziby(suma), dalej = SIEDZIBA.stopnie[nr], zostalo = zostaloCegiel(ja), stac = Math.min(zostalo, Math.floor(postac.zloto / cenaCegly())), obcy = Boolean(odlozonaPostac);
    const m = el("div", "", "miernik nauka", [el("i")]), od = SIEDZIBA.stopnie[nr - 1].od; m.style.setProperty("--u", dalej ? (suma - od) / (dalej.od - od) : 1);
    const wejdz = guzik("Wejdź do siedziby", () => proba(wejdz, wejdzDoSiedziby), wSiedzibie() || !mogeOdwiedzic(), "glowny"), jedna = guzik(`Dołóż cegłę (${liczba(cenaCegly())} zł)`, () => proba(jedna, () => wplacCegly(1)), stac < 1 || obcy), wiele = guzik(`Dołóż ${stac} (${liczba(stac * cenaCegly())} zł)`, () => proba(wiele, () => wplacCegly(stac)), obcy);
    pudlo.replaceChildren(...[el("strong", `${SIEDZIBA.stopnie[nr - 1].nazwa}, stopień ${nr} z ${SIEDZIBA.stopnie.length}`), m, el("p", dalej ? `Cegły: ${liczba(suma)} z ${liczba(dalej.od)}. Następnie: ${dalej.nazwa}.` : `Budowa skończona. Cegły: ${liczba(suma)}.`),
      el("p", `Twoje cegły: ${ja?.razem || 0}. Na dziś zostało: ${zostalo} z ${SIEDZIBA.dziennie}. Za Dwór i Twierdzę jest nowy wygląd dla każdego, kto dał choć ${SIEDZIBA.najmniej}.`, "ciche"), el("div", "", "wybor", [wejdz, jedna, stac > 1 ? wiele : null].filter(Boolean))]);
  };
  if (stanSiedziby?.kod === kod) rysuj();
  pobierzSiedzibe().then(rysuj, (b2) => pudlo.replaceChildren(el("p", b2.rodzaj === "reguly" ? "Budowa siedziby ruszy wkrótce: serwer jeszcze jej nie zna." : bladGildii(b2), "ostrzezenie")));
  return [el("h3", "🏰 Siedziba"), pudlo];
}
