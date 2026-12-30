// Wygląd postaci: barwniki, peleryny i skórki broni. Nic nie dodają do siły.
// konto.stroje: { id: czas zdobycia }, wspólne dla wszystkich postaci. postac.wyglad: { barwa, plaszcz, bron, bezHelmu }.

const DZIALY_STROJU = { barwa: "Barwniki", plaszcz: "Peleryny", bron: "Skórki broni" };
// Skąd: cena (złoto, mnożone przez poziom postaci), osiagniecie (z konto.js), sezon (numer z sezony.js), boss (z bossowieswiata.js), powrot (pełne tygodnie z powroty.js).
const STROJE = {
  karmin: { dzial: "barwa", nazwa: "Karmin", kolor: "#a8242f", cena: 20 }, blekit: { dzial: "barwa", nazwa: "Błękit rzeki", kolor: "#2f6fb8", cena: 20 }, zielen: { dzial: "barwa", nazwa: "Zieleń mchu", kolor: "#4f7f35", cena: 20 },
  fiolet: { dzial: "barwa", nazwa: "Fiolet wróżbity", kolor: "#6a3aa0", cena: 35 }, sadza: { dzial: "barwa", nazwa: "Sadza", kolor: "#26222e", cena: 50 }, snieg: { dzial: "barwa", nazwa: "Śnieżna biel", kolor: "#e4e6ee", cena: 50 },
  zloto: { dzial: "barwa", nazwa: "Złotogłów", kolor: "#d8a032", osiagniecie: "tysiac" }, cisza: { dzial: "barwa", nazwa: "Barwa Ciszy", kolor: "#5a5478", osiagniecie: "krolCiszy" },
  podrozna: { dzial: "plaszcz", nazwa: "Podróżna", kolor: "#6a5238", cena: 40 }, rycerska: { dzial: "plaszcz", nazwa: "Rycerska", kolor: "#8f1f2c", cena: 60 }, nocna: { dzial: "plaszcz", nazwa: "Nocna", kolor: "#1f2444", cena: 60 },
  smocza: { dzial: "plaszcz", nazwa: "Pogromcy smoka", kolor: "#c24a22", osiagniecie: "pogromcaSmoka" }, odkrywcy: { dzial: "plaszcz", nazwa: "Odkrywcy", kolor: "#2f7a5f", osiagniecie: "odkrywca" }, gwiazd: { dzial: "plaszcz", nazwa: "Gwiezdna", kolor: "#4a3fa8", osiagniecie: "gwiazdy" },
  wedrowca: { dzial: "plaszcz", nazwa: "Wiernego wędrowca", kolor: "#c9973a", powrot: 1 },
  rajdowa: { dzial: "plaszcz", nazwa: "Drużyny rajdu", kolor: "#d8b23a", rajd: true },
  zimowa: { dzial: "plaszcz", nazwa: "Długiej Nocy", kolor: "#2f6a4f", swieto: "zima" }, kwietna: { dzial: "plaszcz", nazwa: "Kwietna", kolor: "#d87ab0", swieto: "wiosna" }, wianki: { dzial: "plaszcz", nazwa: "Nocy Wianków", kolor: "#e08a3a", swieto: "lato" }, dozynkowa: { dzial: "plaszcz", nazwa: "Dożynkowa", kolor: "#c89a3a", swieto: "jesien" },
  miedz: { dzial: "bron", nazwa: "Miedź", kolor: "#c87442", cena: 60 }, czern: { dzial: "bron", nazwa: "Czarna stal", kolor: "#33303c", cena: 90 }, zlocona: { dzial: "bron", nazwa: "Złocona", kolor: "#f0c04a", osiagniecie: "kowalskaDlon" },
  koszmarna: { dzial: "bron", nazwa: "Koszmarna", kolor: "#a02a5a", osiagniecie: "koszmar" }, wierna: { dzial: "bron", nazwa: "Stary przyjaciel", kolor: "#7fd0b0", powrot: 4 },
};
const maStroj = (id) => Boolean(konto.stroje?.[id] || STROJE[id].osiagniecie && konto.osiagniecia[STROJE[id].osiagniecie]);
const cenaStroju = (id) => Math.round(STROJE[id].cena * (4 + postac.poziom));
function skadStroj({ znajdzki, nemezis, weekend, kompani, cena, osiagniecie, sezon, boss, powrot, ranking, tydzien, frakcja, gildia, rajd, swieto: s1, jednoZycie, oblezenie, wieza, potyczka: p1 }) {
  if (znajdzki) return `Zbierz wszystkie znajdźki: ${ZNAJDZKI[znajdzki].wiele}`;
  if (weekend) return `Boss weekendu: odsłona ${weekend}`;
  if (nemezis) return "Pokonaj na dobre wroga osobistego";
  if (kompani) return "Ukończ loch razem ze znajomym";
  if (p1) return `Potyczki: ${p1}`;
  if (wieza) return `Przejdź ${wieza}. piętro Wieży Mistrzów`;
  if (jednoZycie) return `Zdobądź ${jednoZycie}. poziom postacią z jednym życiem`;
  if (oblezenie) return "Odeprzyj oblężenie miasta albo osady";
  if (s1) return `${SWIETA[s1].nazwa}: odbierz upominek w mieście przez 3 dni`;
  if (rajd) return "Ukończ rajd ze znajomymi";
  if (gildia) return `Gildia: ${gildia}`;
  if (frakcja) return `${FRAKCJE[frakcja].nazwa}: kolejne stopnie`;
  if (tydzien) return "Ukończ loch tygodnia u wróżbity";
  if (ranking) return `Pierwsza dziesiątka tygodniowego rankingu`;
  if (osiagniecie) return `Osiągnięcie „${OSIAGNIECIA[osiagniecie].nazwa}”: ${OSIAGNIECIA[osiagniecie].opis.toLowerCase()}`;
  if (sezon !== undefined) return `Nagroda: ${SEZONY[sezon].nazwa} (${SEZONY[sezon].kiedy}, co rok)`;
  if (boss) return `Boss świata: ${PRZECIWNICY[boss].nazwa}`;
  return powrot ? `Odbierz nagrody z ${powrot * 7} dni` : cena ? "" : "Tajemnica";
}
function dajStroj(id) {
  if (maStroj(id)) return false;
  konto.stroje = { ...konto.stroje, [id]: Date.now() }; zapiszKonto();
  dziennik(`🎨 Nowy wygląd: ${DZIALY_STROJU[STROJE[id].dzial].toLowerCase()}, „${STROJE[id].nazwa}”`, STROJE[id].kolor);
  return true;
}
// Woła to wygladBohatera na samym końcu, więc strój zakrywa kolory sprzętu. w: opis wyglądu.
function ubierzStroj(w, p) {
  const s = p.wyglad || {}, kolor = (dzial) => STROJE[s[dzial]]?.kolor;
  if (kolor("barwa")) { w.tunika = kolor("barwa"); w.rekaw = undefined; if (w.pancerz) w.pancerz = w.zPlyt ? barwa(w.pancerz, kolor("barwa"), 0.45).getStyle() : kolor("barwa"); }
  if (kolor("plaszcz")) w.plaszcz = kolor("plaszcz");
  if (kolor("bron")) { w.metal = kolor("bron"); w.magia = kolor("bron"); if (KSZTALT_BRONI[w.druga]) w.metalDrugiej = w.metal; }
  if (s.bezHelmu) delete w.glowa;
}
function rysujWyglad() {
  if (odlozonaPostac) return [el("p", "Bohatera dnia nie można przebrać. Zmień wygląd swojej postaci po wyzwaniu.")];
  const s = postac.wyglad, po = () => { odswiezModel(); zapiszGre(); zagrajDzwiek("moneta"); odswiezOkno(); };
  const kafel = ([id, x]) => {
    const mam = maStroj(id), ten = s[x.dzial] === id, probka = el("span", "", "probka"); probka.style.background = x.kolor;
    const przycisk = mam ? guzik(ten ? "Zdejmij" : "Załóż", () => { if (ten) delete s[x.dzial]; else s[x.dzial] = id; po(); }) : x.cena ? guzik(`Kup: ${liczba(cenaStroju(id))} zł`, () => { postac.zloto -= cenaStroju(id); dajStroj(id); s[x.dzial] = id; po(); }, postac.zloto < cenaStroju(id)) : null;
    return el("div", "", "kafel stroj" + (ten ? " mam" : mam ? "" : " zamkniety"), [el("div", "", "rzad", [probka, el("strong", x.nazwa)]), !mam && skadStroj(x) ? el("small", skadStroj(x)) : null, przycisk]);
  };
  const obraz = el("img", "", "przymierzalnia"), helm = guzik(s.bezHelmu ? "Pokaż nakrycie głowy" : "Ukryj nakrycie głowy", () => { s.bezHelmu = !s.bezHelmu; po(); });
  const [znak, inna] = PLCI[postac.plec === "k" ? "m" : "k"], plec = guzik(`${znak} Zmień płeć na: ${inna.toLowerCase()}`, () => { postac.plec = postac.plec === "k" ? "m" : "k"; po(); });
  obraz.src = portret("Ty", true); obraz.alt = "Twoja postać";
  return [el("div", "", "przebieralnia", [obraz, el("div", "", "", [el("p", "Wygląd nie zmienia siły postaci. Zdobyte rzeczy są wspólne dla wszystkich twoich postaci."), el("div", "", "wybor", [helm, plec])])]),
    ...Object.entries(DZIALY_STROJU).flatMap(([dzial, nazwa]) => { const lista = Object.entries(STROJE).filter(([, x]) => x.dzial === dzial && (!x.dodatek || dodatekOtwarty())); return [el("h3", `${nazwa}: ${lista.filter(([id]) => maStroj(id)).length} z ${lista.length}`), el("div", "", "kafle", lista.map(kafel))]; })];
}
