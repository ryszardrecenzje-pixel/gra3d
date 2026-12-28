// Lista znajomych: zaproszenie do wspólnej gry jednym kliknięciem, bez przepisywania kodu. Włącza ją sam gracz, a wejść można tylko za obopólną zgodą.
// konto.znajomi: { kod: mój kod znajomego ("" = wyłączona), od, lista: { kod: { imie, od } }, usunieci: { kod: kiedy }, wyslane: { kod: kiedy } }.
// Firestore: skrzynki/{kod} (wlasciciel, imie, klasa, kiedy) i skrzynki/{kod}/listy/{uid nadawcy} (rodzaj, imie, skrzynka, gra, kiedy). Każdy nadawca ma w cudzej skrzynce jeden list.
// Zegary urządzeń bywają złe, więc wiek listów i obecność liczymy z czasu serwera (updateTime).

const ZNAJOMI = { ile: 30, coIle: 30000, czesto: 10000, obecnosc: 240000, gra: 420000, wazne: 600000 }; // gra: tak długo po ostatnim znaku ktoś „gra teraz”; wazne: tyle żyje zaproszenie
let ostatnieListy = 0, ostatniaObecnosc = 0, przesuniecieZegara = 0, bladZnajomych = "", trwajaListy = false, zaproszenieDoGry = null; // zaproszenieDoGry: { skrzynka, imie, gra, do }
let prosbyZnajomych = [], obecnosc = {}, poproszeni = new Map(); // prosby: [{ uid, skrzynka, imie, nr }] (nr: prośba ze wspólnej gry), poproszeni: numery osób, które sam poprosiłem w tej grze
const mojeZnajomosci = () => (konto.znajomi?.kod && chmura.gracz && pamiecChmury.uid === chmura.gracz.uid ? konto.znajomi : null);
const adresSkrzynki = (kod) => "skrzynki/" + kod, adresListu = (kod, uid = chmura.gracz.uid) => `skrzynki/${kod}/listy/${uid}`;
const imieDlaZnajomych = () => { const x = String((odlozonaPostac || postac).imie || "").trim().replace(/\s+/g, " ").slice(0, 18); return DOBRE_IMIE.test(x) ? x : "Gracz"; };
const czysteImie = (x) => (typeof x === "string" && DOBRE_IMIE.test(x) ? x : "Gracz");
const bladListy = (b2) => (b2.rodzaj === "reguly" ? "Lista znajomych ruszy wkrótce: serwer jeszcze jej nie przyjmuje." : b2 instanceof BladChmury ? b2.message : "Nie udało się połączyć z listą znajomych.");

// ---------- Rozmowa z serwerem ----------

async function pokazSieZnajomym() {
  const z1 = mojeZnajomosci();
  if (!z1) return;
  ostatniaObecnosc = Date.now();
  const d = await zapiszDokument(adresSkrzynki(z1.kod), { wlasciciel: chmura.gracz.uid, imie: imieDlaZnajomych(), klasa: (odlozonaPostac || postac).klasa, kiedy: Date.now() });
  if (d.updateTime) przesuniecieZegara = Date.parse(d.updateTime) - Date.now();
}
const napiszList = (kod, rodzaj, gra = "") => zapiszDokument(adresListu(kod), { rodzaj, imie: imieDlaZnajomych(), skrzynka: konto.znajomi.kod, gra, kiedy: Date.now() });
const skasujList = (uid) => zapytajBaze(adresListu(konto.znajomi.kod, uid), { method: "DELETE" }).catch(() => { /* zniknie przy następnym czytaniu */ });
async function wlaczZnajomych() {
  const stare = konto.znajomi;
  konto.znajomi = { kod: losowyKod(), od: Date.now(), lista: stare?.lista || {}, usunieci: stare?.usunieci || {}, wyslane: {} };
  try { await pokazSieZnajomym(); } catch (b2) { konto.znajomi = stare; throw b2; }
  zapiszKonto();
}
// Kasuje skrzynkę razem z listami, więc nikt już nie znajdzie gracza pod starym kodem.
async function wylaczZnajomych() {
  const z1 = mojeZnajomosci();
  if (!z1) return;
  for (const l of await pobierzListy(z1.kod)) await zapytajBaze(adresListu(z1.kod, l.uid), { method: "DELETE" });
  await zapytajBaze(adresSkrzynki(z1.kod), { method: "DELETE" });
  Object.assign(z1, { kod: "", od: Date.now() }); prosbyZnajomych = []; obecnosc = {}; zaproszenieDoGry = null; rysujZaproszenie(); zapiszKonto();
}
async function pobierzListy(kod) {
  const body = JSON.stringify({ structuredQuery: { from: [{ collectionId: "listy" }], limit: 20 } });
  return (await zapytajBaze(`${adresSkrzynki(kod)}:runQuery`, { method: "POST", body })).filter((x) => x.document?.fields).map(({ document: d }) => { const x = zPol(d); return { uid: d.name.split("/").pop(), rodzaj: x.rodzaj, imie: czysteImie(x.imie), skrzynka: String(x.skrzynka), gra: String(x.gra || ""), wiek: Date.now() + przesuniecieZegara - Date.parse(d.updateTime) }; });
}
function dodajZnajomego(kod, imie) {
  const z1 = konto.znajomi;
  if (!z1.lista[kod] && Object.keys(z1.lista).length >= ZNAJOMI.ile) return false;
  z1.lista[kod] = { imie, od: Date.now() }; delete z1.wyslane[kod]; delete z1.usunieci[kod]; prosbyZnajomych = prosbyZnajomych.filter((p) => p.skrzynka !== kod); zapiszKonto();
  dziennik(`🤝 ${imie} jest teraz na liście znajomych`, "#a8ffb8"); return true;
}
async function przeczytajListy() {
  const z1 = mojeZnajomosci();
  if (!z1 || trwajaListy) return;
  trwajaListy = true; ostatnieListy = Date.now();
  try {
    if (Date.now() - ostatniaObecnosc > ZNAJOMI.obecnosc) await pokazSieZnajomym();
    const listy = await pobierzListy(z1.kod), prosby = prosbyZnajomych.filter((p) => p.nr !== undefined);
    for (const l of listy) {
      if (konto.znajomi !== z1 || !DOBRY_KOD.test(l.skrzynka) || l.skrzynka === z1.kod) { skasujList(l.uid); continue; }
      const znam = Object.hasOwn(z1.lista, l.skrzynka);
      // Zgoda albo zaproszenie od kogoś, kogo sami poprosiliśmy, oznacza przyjęcie prośby.
      if (!znam && z1.wyslane[l.skrzynka] && l.rodzaj !== "prosba") dodajZnajomego(l.skrzynka, l.imie);
      if (l.rodzaj === "prosba") {
        if (znam || z1.wyslane[l.skrzynka]) { dodajZnajomego(l.skrzynka, l.imie); await napiszList(l.skrzynka, "zgoda"); skasujList(l.uid); } else { prosby.push(l); if (!prosbyZnajomych.some((p) => p.skrzynka === l.skrzynka)) dziennik(`👥 ${l.imie} chce dodać cię do znajomych. Zajrzyj do okna „Gracze”.`, "#ffd86a"); }
      } else {
        if (l.rodzaj === "gra" && Object.hasOwn(z1.lista, l.skrzynka) && DOBRY_KOD.test(l.gra) && l.wiek < ZNAJOMI.wazne && wspolna?.kod !== l.gra) { zaproszenieDoGry = { skrzynka: l.skrzynka, imie: l.imie, gra: l.gra, do: Date.now() + ZNAJOMI.wazne - Math.max(0, l.wiek) }; z1.lista[l.skrzynka].imie = l.imie; zagrajDzwiek("awans"); rysujZaproszenie(); }
        skasujList(l.uid);
      }
    }
    prosbyZnajomych = prosby; bladZnajomych = "";
  } catch (b2) { bladZnajomych = bladListy(b2); if (b2.rodzaj === "reguly" || b2.rodzaj === "limit") ostatnieListy = Date.now() + 15 * 60000; } finally { trwajaListy = false; }
}
// Raz na sekundę z pętli gry.
function pilnujZnajomych() {
  if (zaproszenieDoGry && Date.now() > zaproszenieDoGry.do) zaproszenieDoGry = null;
  rysujZaproszenie();
  if (!mojeZnajomosci() || chmura.wstrzymana || Date.now() - ostatnieListy < ZNAJOMI.coIle) return;
  przeczytajListy();
}
async function pobierzObecnosc() {
  const z1 = mojeZnajomosci();
  await Promise.all(Object.keys(z1.lista).map(async (kod) => {
    const d = await zapytajBaze(adresSkrzynki(kod)).catch((b2) => { if (b2.rodzaj === "spor") return null; throw b2; });
    obecnosc[kod] = d ? { klasa: zPol(d).klasa, gra: Date.now() + przesuniecieZegara - Date.parse(d.updateTime) < ZNAJOMI.gra } : { brak: true };
    if (d && z1.lista[kod]) z1.lista[kod].imie = czysteImie(zPol(d).imie);
  }));
}
async function poprosZnajomego(kod) {
  const z1 = mojeZnajomosci();
  if (kod === z1.kod) throw new BladChmury("poza", "To twój własny kod.");
  if (z1.lista[kod]) throw new BladChmury("poza", "Ta osoba już jest na liście.");
  if (Object.keys(z1.lista).length >= ZNAJOMI.ile) throw new BladChmury("poza", `Lista jest pełna (${ZNAJOMI.ile} osób).`);
  const tam = await pobierzDokument(adresSkrzynki(kod));
  if (!tam) throw new BladChmury("poza", "Nikt nie ma takiego kodu znajomego.");
  if (tam.wlasciciel === chmura.gracz.uid) throw new BladChmury("poza", "To twój własny kod.");
  await napiszList(kod, "prosba");
  z1.wyslane = Object.fromEntries([...Object.entries(z1.wyslane).slice(-19), [kod, Date.now()]]); zapiszKonto();
}
async function przyjmijProsbe(p) {
  if (!dodajZnajomego(p.skrzynka, p.imie)) throw new BladChmury("poza", `Lista jest pełna (${ZNAJOMI.ile} osób).`);
  if (p.nr !== undefined) return napiszDo(p.nr, { co: "znajomyOk", kod: konto.znajomi.kod });
  await napiszList(p.skrzynka, "zgoda"); await skasujList(p.uid);
}
async function zaprosZnajomego(kod) {
  if (!wspolna) await stworzWspolna();
  if (wspolna.stan !== "gra") throw new BladChmury("poza", "Poczekaj, aż połączysz się ze wspólną grą.");
  await napiszList(kod, "gra", wspolna.kod);
}

// ---------- Prośba wprost we wspólnej grze ----------

function poprosWGrze(nr) { poproszeni.set(nr, wspolna.osoby.get(nr)); napiszDo(nr, { co: "znajomy", kod: konto.znajomi.kod }); dziennik(`👥 Prośba wysłana: ${wspolna.osoby.get(nr).imie}`, "#c8e0ff"); }
function listZGry(o, d) {
  if (typeof d.kod !== "string" || !DOBRY_KOD.test(d.kod) || !mojeZnajomosci() || d.kod === konto.znajomi.kod) return;
  const imie = czysteImie(o.imie);
  if (d.co === "znajomyOk") { if (poproszeni.get(o.nr) === o) { poproszeni.delete(o.nr); dodajZnajomego(d.kod, imie); odswiezWspolna(); } return; }
  if (konto.znajomi.lista[d.kod]) return napiszDo(o.nr, { co: "znajomyOk", kod: konto.znajomi.kod });
  if (prosbyZnajomych.some((p) => p.skrzynka === d.kod) || prosbyZnajomych.filter((p) => p.nr === o.nr).length) return;
  prosbyZnajomych.push({ skrzynka: d.kod, imie, nr: o.nr }); dziennik(`👥 ${imie} chce dodać cię do znajomych. Zajrzyj do okna „Gracze”.`, "#ffd86a"); odswiezWspolna();
}

// ---------- Widok ----------

function rysujZaproszenie() {
  const p = element("zaproszenie"), z1 = zaproszenieDoGry, widac = Boolean(z1 && wGrze && !trwaScena && wspolna?.kod !== z1.gra), znak = widac ? z1.gra + z1.imie : "";
  p.hidden = !widac;
  if (p.dataset.znak === znak) return;
  p.dataset.znak = znak;
  if (!widac) return p.replaceChildren();
  p.replaceChildren(el("span", `🤝 ${z1.imie} zaprasza do wspólnej gry`), guzik("Dołącz", () => przyjmijZaproszenie(), false, "glowny"), guzik("Nie teraz", () => { zaproszenieDoGry = null; rysujZaproszenie(); }));
}
async function przyjmijZaproszenie() {
  const z1 = zaproszenieDoGry;
  zaproszenieDoGry = null; rysujZaproszenie();
  if (!z1) return;
  if (tylkoSolo()) return dziennik(TYLKO_SOLO, "#ff9a8a");
  if (wspolna) zakonczWspolna();
  widokRankingu.dzial = "wspolna";
  if (okno !== "ranking") otworzOkno("ranking");
  try { await dolaczDoWspolnej(z1.gra); } catch (b2) { bladWspolnej = bladWspolnejGry(b2); odswiezWspolna(); }
}
function panelZnajomych() {
  const z1 = mojeZnajomosci(), uwaga = el("p", "", "ostrzezenie"), tytul = el("h3", "👥 Lista znajomych");
  const proba = async (b2, zrob, potem = "") => { b2.disabled = true; uwaga.textContent = ""; try { await zrob(); if (potem) { b2.textContent = potem; return; } odswiezWspolna(); } catch (e) { uwaga.textContent = bladListy(e); b2.disabled = false; } };
  if (!z1) {
    const wlacz = guzik("Włącz listę znajomych", () => proba(wlacz, wlaczZnajomych));
    return [tytul, el("p", "Dodaj kogoś raz, a potem zapraszaj do gry jednym kliknięciem."), el("div", "", "rzad", [wlacz]), uwaga, el("p", "Kto zna twój kod znajomego, zobaczy imię i klasę twojej ostatniej postaci oraz to, czy teraz grasz. Listę można w każdej chwili wyłączyć.", "ciche")];
  }
  const lista = el("div", "", "ranking"), prosby = el("div"), kod = el("input");
  kod.type = "text"; kod.maxLength = 8; kod.placeholder = "Kod znajomego"; kod.autocapitalize = "characters"; kod.setAttribute("aria-label", "Kod znajomego");
  const dodaj = guzik("Dodaj", () => { const k = kod.value.trim().toUpperCase(); if (!DOBRY_KOD.test(k)) { uwaga.textContent = "Kod znajomego ma 8 znaków."; return; } proba(dodaj, async () => { await poprosZnajomego(k); dziennik("👥 Prośba wysłana. Pojawi się na liście, gdy ktoś ją przyjmie.", "#c8e0ff"); }); });
  const kopiuj = guzik(`Kopiuj mój kod: ${z1.kod}`, () => navigator.clipboard?.writeText(z1.kod).then(() => { kopiuj.textContent = "Skopiowano"; }, () => { uwaga.textContent = `Kod: ${z1.kod}`; }));
  const rysuj = () => {
    prosby.replaceChildren(...prosbyZnajomych.map((p) => { const tak = guzik("Przyjmij", () => proba(tak, () => przyjmijProsbe(p)), false, "glowny"), nie = guzik("Odrzuć", () => { prosbyZnajomych = prosbyZnajomych.filter((x) => x !== p); if (p.uid) skasujList(p.uid); odswiezWspolna(); }); return el("div", "", "kafel", [el("strong", `${p.imie} chce cię dodać`), el("small", "Przyjmuj tylko osoby, które znasz."), el("div", "", "rzad", [tak, nie])]); }));
    const l = Object.entries(z1.lista).sort(([k1, a], [k2, d]) => Boolean(obecnosc[k2]?.gra) - Boolean(obecnosc[k1]?.gra) || a.imie.localeCompare(d.imie, "pl"));
    lista.replaceChildren(l.length ? el("ol", "", "", l.map(([k, x]) => {
      const o = obecnosc[k], zapros = guzik("Zaproś do gry", () => proba(zapros, () => zaprosZnajomego(k), "Zaproszono ✔"), Boolean(o?.brak) || wspolna?.stan === "laczy", "glowny");
      let pewny = false; const usun = guzik("Usuń", () => { if (!pewny) { pewny = true; usun.textContent = "Na pewno?"; return; } delete z1.lista[k]; z1.usunieci[k] = Date.now(); zapiszKonto(); odswiezWspolna(); });
      return el("li", "", "", [el("strong", x.imie), el("small", (o && KLASY[o.klasa]?.nazwa) || ""), el("span", !o ? "" : o.brak ? "wyłączona lista" : o.gra ? "🟢 gra teraz" : "nie gra"), zapros, usun]);
    })) : el("p", "Lista jest jeszcze pusta. Wyślij komuś swój kod albo wpisz jego kod niżej.", "ciche"));
  };
  rysuj();
  if (Date.now() - ostatnieListy > ZNAJOMI.czesto || !Object.keys(z1.lista).every((k) => obecnosc[k])) Promise.all([przeczytajListy(), pobierzObecnosc()]).then(() => { uwaga.textContent = bladZnajomych; if (lista.isConnected && !lista.contains(document.activeElement)) rysuj(); }, (b2) => { uwaga.textContent = bladListy(b2); });
  let wylaczam = false;
  const wylacz = guzik("Wyłącz listę", () => { if (!wylaczam) { wylaczam = true; wylacz.textContent = "Na pewno? Dostaniesz potem nowy kod"; return; } proba(wylacz, wylaczZnajomych); }, false, "usun");
  return [tytul, prosby, lista, el("div", "", "rzad", [kod, dodaj]), el("div", "", "rzad", [kopiuj, wylacz]), uwaga];
}
// Dwa urządzenia: kod z ostatnio włączonej lub wyłączonej listy, a znajomi z obu, chyba że ktoś został później usunięty.
function polaczZnajomych(z1, z2) {
  if (!z1 || !z2) return z1 || z2;
  const nowsze = (z1.od || 0) >= (z2.od || 0) ? z1 : z2, usunieci = { ...z1.usunieci }, lista = {};
  for (const k in z2.usunieci) usunieci[k] = Math.max(usunieci[k] || 0, z2.usunieci[k]);
  for (const z of [z1, z2]) for (const [k, x] of Object.entries(z.lista)) if (!(usunieci[k] >= x.od) && !(lista[k]?.od >= x.od)) lista[k] = x;
  for (const k in lista) delete usunieci[k];
  return { kod: nowsze.kod, od: nowsze.od, lista, usunieci, wyslane: { ...z1.wyslane, ...z2.wyslane } };
}
