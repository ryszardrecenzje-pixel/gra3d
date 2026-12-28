// Tygodniowy ranking wyzwania dnia i Otchłani. Udział jest dobrowolny, pod wymyślonym imieniem. Bez logowania i bez zgody nic nie wysyłamy.
// To samo okno pokazuje też gildie (gildie.js) i wspólną grę (wspolna.js).
// konto.ranking: { bierze, imie, tydzien, otchlan: najgłębsze piętro w tym tygodniu, wyslane: { rodzaj: punkty }, slady: ["rodzaj/tydzien"], zmiana: kiedy gracz zdecydował o udziale }.
// Wpisy leżą w Firestore: rankingi/{rodzaj}/tygodnie/{poniedziałek}/wyniki/{uid}. Granic pilnują reguły z firestore.rules.
// Gra działa u gracza, więc reguły odrzucą wyniki niemożliwe, ale nie wykryją każdego oszustwa. Dlatego nagrodą jest tylko wygląd.

const RANKING = { ile: 50, najlepsi: 10, pamiec: 28, coIle: 60000, dzien: 1550, pietro: 500, tydzien: 2200 }; // pamiec: po ilu dniach gra kasuje własny stary wpis
const RODZAJE_RANKINGU = {
  wyzwanie: { ikona: "📅", nazwa: "Wyzwanie dnia", opis: "Suma najlepszych wyników z każdego dnia tygodnia.", miara: "pkt" },
  otchlan: { ikona: "🕳️", nazwa: "Otchłań", opis: "Najgłębsze piętro w tym tygodniu.", miara: "piętro" },
  tydzien: { ikona: "🌀", nazwa: "Loch tygodnia", opis: "Najlepsze przejście lochu tygodnia u wróżbity.", miara: "pkt" },
};
STROJE.laur = { dzial: "plaszcz", nazwa: "Laur tygodnia", kolor: "#e0c060", ranking: true };
const DOBRE_IMIE = /^[\p{L}0-9][\p{L}0-9 _-]{1,17}$/u;
let widokRankingu = { dzial: "ranking", rodzaj: "wyzwanie", dawny: false }, ostatniRanking = 0;

function mojRanking() {
  const tydzien = tydzienDaty();
  const r = konto.ranking ||= { bierze: false, imie: "", tydzien, otchlan: 0, wyslane: {}, slady: [] };
  if (r.tydzien !== tydzien) Object.assign(r, { tydzien, otchlan: 0, wyslane: {} });
  return r;
}
const dniTygodnia = (poniedzialek) => { const [r, m, d] = poniedzialek.split("-").map(Number); return Array.from({ length: 7 }, (_, i) => dzisiaj(new Date(r, m - 1, d + i))); };
const poprzedniTydzien = () => dzienWczesniej(tydzienDaty(), 7);
const mojWynik = (rodzaj) => (rodzaj === "tydzien" ? Math.min(RANKING.tydzien, wynikTygodnia().punkty) : rodzaj === "otchlan" ? Math.min(RANKING.pietro, mojRanking().otchlan) : dniTygodnia(mojRanking().tydzien).reduce((s, d) => s + Math.min(RANKING.dzien, konto.historia?.[d]?.punkty || 0), 0));
function pietroDoRankingu(p) { const r = mojRanking(); if (p > r.otchlan) { r.otchlan = p; zapiszKonto(); } }

// ---------- Rozmowa z serwerem ----------

const adresWpisu = (slad) => { const [rodzaj, tydzien] = slad.split("/"); return `rankingi/${rodzaj}/tygodnie/${tydzien}/wyniki/${chmura.gracz.uid}`; };
async function usunWpisy(slady) {
  const r = mojRanking();
  for (const slad of [...slady]) { await zapytajBaze(adresWpisu(slad), { method: "DELETE" }); r.slady = r.slady.filter((x) => x !== slad); delete r.wyslane[slad.split("/")[0]]; }
  zapiszKonto();
}
// Wysyła tylko lepsze wyniki, najwyżej raz na minutę. Stare wpisy gracza przy okazji kasuje.
async function wyslijRanking(zaraz = false) {
  const r = mojRanking(), p = odlozonaPostac || postac;
  if (!r.bierze || !chmura.gracz || !p || chmura.wstrzymana || pamiecChmury.uid !== chmura.gracz.uid || (!zaraz && Date.now() - ostatniRanking < RANKING.coIle)) return;
  const nowe = Object.keys(RODZAJE_RANKINGU).filter((id) => mojWynik(id) > (r.wyslane[id] || 0));
  if (!nowe.length) return;
  ostatniRanking = Date.now();
  let odmowa = null;
  for (const id of nowe) {
    let punkty = mojWynik(id);
    const slad = `${id}/${r.tydzien}`;
    // Ślad zapisujemy przed wysłaniem, żeby wpis dało się skasować także po przerwanym połączeniu.
    if (!r.slady.includes(slad)) { r.slady.push(slad); zapiszKonto(); }
    try { await zapytajBaze(adresWpisu(slad), { method: "PATCH", body: JSON.stringify({ fields: { imie: { stringValue: r.imie }, klasa: { stringValue: p.klasa }, punkty: { integerValue: String(punkty) } } }) }); } catch (b2) {
      // Odmowa bywa też wtedy, gdy inne urządzenie gracza wysłało już lepszy wynik.
      const tam = b2.rodzaj === "reguly" ? await zapytajBaze(adresWpisu(slad)).catch(() => null) : null, dawne = Number(tam?.fields?.punkty?.integerValue) || 0;
      if (dawne < punkty) { if (b2.rodzaj !== "reguly") throw b2; odmowa = b2; continue; } // jeden odrzucony wynik nie zatrzymuje pozostałych
      punkty = dawne;
    }
    r.wyslane[id] = punkty;
  }
  zapiszKonto();
  const granica = dzienWczesniej(dzisiaj(), RANKING.pamiec), stare = r.slady.filter((s) => s.split("/")[1] < granica);
  if (stare.length) await usunWpisy(stare);
  if (odmowa) throw odmowa;
}
// Zwraca listę wpisów od najlepszego. Imiona pochodzą od obcych: pokazujemy je tylko jako zwykły tekst.
async function pobierzRanking(rodzaj, tydzien) {
  const body = JSON.stringify({ structuredQuery: { from: [{ collectionId: "wyniki" }], orderBy: [{ field: { fieldPath: "punkty" }, direction: "DESCENDING" }], limit: RANKING.ile } });
  const odp = await zapytajBaze(`rankingi/${rodzaj}/tygodnie/${tydzien}:runQuery`, { method: "POST", body });
  return odp.filter((x) => x.document?.fields).map(({ document: d }) => ({ ja: d.name.split("/").pop() === chmura.gracz.uid, imie: String(d.fields.imie?.stringValue || "?").slice(0, 18), klasa: KLASY[d.fields.klasa?.stringValue]?.nazwa || "", punkty: Number(d.fields.punkty?.integerValue) || 0 }));
}
const bladRankingu = (b2) => (b2.rodzaj === "reguly" ? "Ranking ruszy wkrótce: serwer nie przyjmuje jeszcze wyników." : b2 instanceof BladChmury ? b2.message : "Nie udało się pobrać rankingu.");

// ---------- Okno ----------

function rysujRanking() {
  if (odlozonaPostac) return [el("p", "Ranking obejrzysz po zakończeniu wyzwania.")];
  if (location.protocol === "file:" || !chmura.gracz) return [el("p", "Wspólna gra, ranking i gildie są dla zalogowanych graczy. Zaloguj się przez Google na ekranie wyboru postaci (w grze otwartej ze strony internetowej).")];
  sprawdzAutora();
  if (widokRankingu.dzial === "spis" && !jestAutorem()) widokRankingu.dzial = "ranking";
  const dzialy = el("div", "", "wybor", [["ranking", "🏆 Ranking"], ["gildia", "🏰 Gildia"], ["wspolna", "🤝 Wspólna gra"], ...(jestAutorem() ? [["spis", "📋 Gracze gry"]] : [])].map(([id, t]) => { const b2 = guzik(t, () => { widokRankingu.dzial = id; odswiezOkno(); }); b2.setAttribute("aria-pressed", widokRankingu.dzial === id); return b2; }));
  if (widokRankingu.dzial === "wspolna") return [dzialy, ...rysujWspolna()];
  if (widokRankingu.dzial === "spis") return [dzialy, ...rysujSpis()];
  if (widokRankingu.dzial === "gildia") return [dzialy, ...rysujGildie()];
  const r = mojRanking(), { rodzaj, dawny } = widokRankingu, x = RODZAJE_RANKINGU[rodzaj], tydzien = dawny ? poprzedniTydzien() : r.tydzien;
  const wybor = (pole, lista) => el("div", "", "wybor", lista.map(([wartosc, tekst]) => { const b2 = guzik(tekst, () => { widokRankingu[pole] = wartosc; odswiezOkno(); }); b2.setAttribute("aria-pressed", widokRankingu[pole] === wartosc); return b2; }));
  const tabela = el("div", "", "ranking", [el("p", "Wczytuję wyniki…", "ciche")]), uwaga = el("p", "", "ostrzezenie");
  const wczytaj = async () => {
    try {
      if (!dawny) await wyslijRanking(true).catch((b2) => { if (b2.rodzaj !== "reguly") throw b2; });
      const lista = await pobierzRanking(rodzaj, tydzien), ja = lista.findIndex((w) => w.ja);
      tabela.replaceChildren(...(lista.length ? [el("ol", "", "", lista.map((w) => el("li", "", w.ja ? "ja" : "", [el("strong", w.imie), el("small", w.klasa), el("span", `${w.punkty} ${x.miara}`)])))] : [el("p", dawny ? "W tamtym tygodniu nikt nie grał." : "Jeszcze nikogo tu nie ma. Możesz być pierwszą osobą!")]), r.bierze && lista.length === RANKING.ile && ja < 0 ? el("p", `Twój wynik jest poza pierwszą ${RANKING.ile}.`, "ciche") : "");
      if (dawny && ja >= 0 && ja < RANKING.najlepsi) dajStroj("laur");
    } catch (b2) { tabela.replaceChildren(el("p", bladRankingu(b2), "ostrzezenie")); }
  };
  const imie = el("input"); imie.type = "text"; imie.maxLength = 18; imie.value = r.imie; imie.placeholder = "Wymyślone imię"; imie.setAttribute("aria-label", "Imię w rankingu");
  const zapisz = guzik(r.bierze ? "Zmień imię" : "Dołącz do rankingu", async () => {
    const nowe = imie.value.trim().replace(/\s+/g, " ");
    if (!DOBRE_IMIE.test(nowe)) { uwaga.textContent = "Imię musi mieć od 2 do 18 znaków: litery, cyfry, spacje, „-” lub „_”."; return; }
    zapisz.disabled = true;
    try { if (r.bierze && nowe !== r.imie) await usunWpisy(r.slady.filter((s) => s.endsWith(r.tydzien))); Object.assign(r, { bierze: true, imie: nowe, zmiana: Date.now() }); zapiszKonto(); if (okno === "ranking") odswiezOkno(); } catch (b2) { uwaga.textContent = bladRankingu(b2); zapisz.disabled = false; }
  }, false, r.bierze ? "" : "glowny");
  const wypisz = r.bierze ? guzik("Wypisz mnie i usuń moje wyniki", async () => { wypisz.disabled = true; try { Object.assign(r, { bierze: false, zmiana: Date.now() }); zapiszKonto(); await usunWpisy(r.slady); if (okno === "ranking") odswiezOkno(); } catch (b2) { uwaga.textContent = bladRankingu(b2); wypisz.disabled = false; } }) : null;
  wczytaj();
  return [dzialy, wybor("rodzaj", Object.entries(RODZAJE_RANKINGU).map(([id, y]) => [id, `${y.ikona} ${y.nazwa}`])), wybor("dawny", [[false, "Ten tydzień"], [true, "Poprzedni"]]),
    el("p", `${x.opis} Pierwsza dziesiątka zakończonego tygodnia dostaje pelerynę „${STROJE.laur.nazwa}”: wystarczy tu zajrzeć w następnym tygodniu.`), dawny ? null : el("p", `Twój wynik: ${mojWynik(rodzaj)} ${x.miara}`, "nagroda"), tabela,
    el("h3", r.bierze ? "Twój udział" : "Dołącz"), el("p", "Zalogowani gracze zobaczą tylko imię, które tu wpiszesz, klasę postaci i wynik. Nie podawaj prawdziwego imienia ani nazwiska. Wyniki starsze niż 4 tygodnie gra usuwa, gdy znowu grasz.", "ciche"), el("div", "", "rzad", [imie, zapisz, wypisz]), uwaga];
}
