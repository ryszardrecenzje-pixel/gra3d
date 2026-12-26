// Pikselowe ikony sprzętu i materiałów. Broń, tarcze i nakrycia głowy mają te same kształty co na postaci.

const ozdobne = (o, kolor, x = 12, y = 9) => { elipsa(o, x, y, 3, 3, kolor); punkt(o, x - 1.5, y - 1.5, "#ffffff"); };
const lancuch = (o) => { for (const k of [-1, 1]) kreska(o, 12 + k * 7, 2, 12 + k, 12, 0.8, ZLOTO); };

const KSZTALTY_IKON = {
  rekawice: (o, m) => { wielokat(o, [[7, 21], [7, 10], [17, 10], [17, 21]], m); for (const x of [8, 11, 14]) kreska(o, x + 0.5, 11, x + 0.5, 5, 1.4, m); kreska(o, 17, 14, 20, 10, 1.4, m); punkt(o, 7, 18, ZLOTO, 10, 2); },
  buty: (o, m) => { wielokat(o, [[7, 3], [14, 3], [14, 14], [21, 16], [21, 20], [7, 20]], m); punkt(o, 7, 4, zmieszaj(m, "#ffffff", 0.4), 7, 2); punkt(o, 7, 20, "#3a2a20", 14, 2); },
  pierscien: (o, m, akcent) => { czesc(o, (x, y) => { const d = Math.hypot(x - 12, y - 15); return d <= 6.5 && d >= 3.8; }, m); ozdobne(o, akcent, 12, 7); },
  amulet: (o, m, akcent) => { lancuch(o); elipsa(o, 12, 16, 5, 5.5, m); elipsa(o, 12, 16, 2.6, 3, akcent); punkt(o, 11, 14, "#ffffff"); },
};
// Amulety o własnym kształcie.
const KSZTALTY_AMULETOW = {
  kiel: (o) => { lancuch(o); wielokat(o, [[8, 11], [16, 11], [14, 18], [10, 23], [11, 17]], KOSC); },
  piorko: (o) => { lancuch(o); wielokat(o, [[12, 9], [17, 14], [14, 22], [10, 23], [8, 15]], "#3a3550"); kreska(o, 12, 10, 11, 22, 0.6, "#8d83a8"); },
  symbol: (o, m) => { lancuch(o); wielokat(o, [[10, 9], [14, 9], [14, 13], [18, 13], [18, 16], [14, 16], [14, 23], [10, 23], [10, 16], [6, 16], [6, 13], [10, 13]], m); },
  totem: (o) => { lancuch(o); wielokat(o, [[8, 10], [16, 10], [17, 22], [7, 22]], "#8b8896"); punkt(o, 9, 14, OBRYS, 2, 2); punkt(o, 13, 14, OBRYS, 2, 2); punkt(o, 10, 19, OBRYS, 4, 1); },
  zuchwa: (o) => { lancuch(o); wielokat(o, [[7, 11], [17, 11], [15, 21], [9, 21]], KOSC); for (const x of [9, 11.5, 14]) punkt(o, x, 13, OBRYS, 1, 3); },
};
const AKCENTY = {
  sygnet: "#d8323c", obraczka: "#6fc26a", pierscienCienia: "#5c4a8a", oczko: "#4f8fe0", pierscienMocy: "#b06cf0", pieczec: "#f0731c",
  medalion: "#d8323c", krwawnik: "#b3202c", moneta: "#ffe9a8", amuletZycia: "#4fd07a", oko: "#4f8fe0", filakterium: "#5dff8f", pierscienDusz: "#5dff8f", obraczkaKosci: KOSC,
};

const MATERIALY_IKONY = {
  skora: (o) => { wielokat(o, [[5, 4], [9, 6], [15, 6], [19, 4], [18, 11], [21, 19], [14, 18], [12, 21], [10, 18], [3, 19], [6, 11]], "#a8703c"); },
  ruda: (o) => { wielokat(o, [[4, 18], [6, 10], [12, 6], [19, 10], [21, 18], [14, 21]], "#7d7a88"); for (const [x, y] of [[8, 12], [13, 10], [15, 15], [10, 17]]) punkt(o, x, y, "#f0a04a", 2, 2); },
  krysztal: (o) => { wielokat(o, [[7, 21], [5, 13], [8, 8], [11, 13], [11, 21]], "#4f9ae0"); wielokat(o, [[10, 21], [10, 8], [14, 2], [18, 8], [17, 21]], "#7dc8ff"); },
  serce: (o) => { for (const k of [-1, 1]) elipsa(o, 12 + k * 3.6, 9, 4.6, 4.6, "#c2334f"); wielokat(o, [[4, 11], [20, 11], [12, 21]], "#c2334f"); punkt(o, 8, 7, "#ffd0d8", 2, 2); },
  ziele: (o) => { kreska(o, 12, 21, 12, 8, 0.8, "#4f8a3c"); for (const [x, y] of [[8, 14], [16, 12], [9, 8], [15, 6]]) elipsa(o, x, y, 3.6, 2.2, "#6fc26a"); punkt(o, 11, 3, "#f3d0ff", 3, 3); },
  stal: (o) => { wielokat(o, [[6, 9], [19, 9], [22, 17], [3, 17]], "#aab4c8"); punkt(o, 8, 11, "#ffffff", 8, 1); },
  garbowana: (o) => { elipsa(o, 12, 12, 9, 5.5, "#8a4f2a"); elipsa(o, 5, 12, 2.6, 4.6, "#c98a54"); punkt(o, 5, 12, OBRYS); kreska(o, 14, 7, 14, 17, 0.7, "#e8c890"); },
  klejnot: (o) => { wielokat(o, [[7, 5], [17, 5], [22, 11], [12, 21], [2, 11]], "#5fd0f0"); wielokat(o, [[9, 6], [15, 6], [16, 11], [8, 11]], "#d8f8ff"); },
  esencja: (o) => { wielokat(o, [[12, 2], [15, 9], [22, 12], [15, 15], [12, 22], [9, 15], [2, 12], [9, 9]], "#c99bff"); punkt(o, 11, 11, "#ffffff", 2, 2); },
  kosc: (o) => { kreska(o, 7, 17, 17, 7, 1.8, KOSC); for (const [x, y] of [[5, 16], [8, 19], [16, 5], [19, 8]]) elipsa(o, x, y, 2.4, 2.4, KOSC); },
  jedwab: (o) => { elipsa(o, 12, 12, 7, 8, "#e6e0f5"); for (const y of [8, 12, 16]) kreska(o, 6, y + 1, 18, y - 1, 0.5, "#a99ad0"); },
  perla: (o) => { wielokat(o, [[3, 13], [21, 13], [17, 21], [7, 21]], "#4f8fa0"); elipsa(o, 12, 11, 5, 5, "#e8f6ff"); punkt(o, 10, 8, "#ffffff", 2, 2); },
  zar: (o) => { wielokat(o, [[12, 2], [18, 11], [18, 18], [12, 22], [6, 18], [6, 11]], "#f0531c"); wielokat(o, [[12, 10], [15, 15], [12, 20], [9, 15]], "#ffd257"); },
  luska: (o) => { wielokat(o, [[4, 5], [12, 2], [20, 5], [18, 16], [12, 22], [6, 16]], "#c2303a"); kreska(o, 12, 5, 12, 18, 0.7, "#ff9a7a"); },
  lod: (o) => { wielokat(o, [[4, 8], [12, 3], [20, 8], [20, 17], [12, 22], [4, 17]], "#a8dcf5"); wielokat(o, [[4, 8], [12, 3], [20, 8], [12, 12]], "#e6f8ff"); },
  zywica: (o) => { wielokat(o, [[12, 2], [18, 12], [17, 19], [12, 22], [7, 19], [6, 12]], "#e09a2c"); elipsa(o, 10, 14, 2, 3, "#ffe08a"); },
  atrament: (o) => { wielokat(o, [[5, 11], [19, 11], [20, 21], [4, 21]], "#3a3a66"); punkt(o, 9, 7, "#8a8ab8", 6, 4); kreska(o, 13, 8, 19, 2, 0.8, "#f1ecdf"); },
  szept: (o) => { for (const [y, d] of [[7, 13], [12, 17], [17, 10]]) { kreska(o, 4, y, d, y, 0.9, "#cfc3f0"); elipsa(o, d + 1, y - 1, 2, 2, "#cfc3f0"); } },
  szklo: (o) => { wielokat(o, [[12, 2], [17, 9], [14, 22], [8, 13]], "#f0c890"); wielokat(o, [[12, 2], [14, 10], [12, 18], [9, 12]], "#fff0d0"); wielokat(o, [[17, 12], [21, 16], [17, 22]], "#e0a860"); },
  platek: (o) => { for (const [x, y] of [[12, 6], [6, 11], [18, 11], [8, 18], [16, 18]]) elipsa(o, x, y, 4.2, 4.2, "#f0a0c8"); elipsa(o, 12, 12.5, 3, 3, "#fff0a8"); },
  trybik: (o) => { for (const [x, y] of [[12, 3], [12, 21], [3, 12], [21, 12], [6, 6], [18, 6], [6, 18], [18, 18]]) elipsa(o, x, y, 2.4, 2.4, "#c9973a"); elipsa(o, 12, 12, 7.5, 7.5, "#e5b454"); elipsa(o, 12, 12, 3, 3, "#4a3426"); },
  okruch: (o) => { wielokat(o, [[12, 2], [20, 10], [17, 20], [9, 22], [3, 13]], "#2a1f4a"); wielokat(o, [[12, 5], [16, 11], [12, 17], [7, 12]], "#7a4fd8"); punkt(o, 11, 10, "#ffffff", 2, 2); },
  regolit: (o) => { elipsa(o, 12, 12, 9, 9, "#d8d6e6"); elipsa(o, 16, 9, 7.5, 7.5, "#8d8aa8"); for (const [x, y] of [[6, 11], [8, 16], [7, 7]]) elipsa(o, x, y, 1.5, 1.5, "#a9a6c0"); },
  promien: (o) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; kreska(o, 12, 12, 12 + Math.cos(a) * 10, 12 + Math.sin(a) * 10, 1, "#ffb03b"); } elipsa(o, 12, 12, 5.5, 5.5, "#ffe08a"); },
  warkocz: (o) => { wielokat(o, [[13, 6], [22, 1], [17, 11]], "#6cc9ff"); wielokat(o, [[10, 5], [20, 3], [18, 14], [9, 19]], "#a8dcf5"); elipsa(o, 9, 14, 6.5, 6.5, "#e6f8ff"); punkt(o, 6, 11, "#ffffff", 2, 2); },
  gwiazda: (o) => { wielokat(o, Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? 4.6 : 11; return [12 + Math.cos(a) * d, 12.5 + Math.sin(a) * d]; }), "#ffe08a"); punkt(o, 10, 9, "#ffffff", 3, 3); },
  pyl: (o) => { elipsa(o, 12, 15, 9, 5, "#4b2f8a"); for (const [x, y] of [[7, 13], [12, 11], [16, 14], [10, 16], [13, 5], [6, 7], [18, 7]]) punkt(o, x, y, "#e8c9ff", 2, 2); },
  mikstura: (o) => { elipsa(o, 12, 15, 6.5, 6.5, "#5fc46a"); punkt(o, 9, 12, "#d8ffd8", 2, 2); wielokat(o, [[10, 4], [14, 4], [14, 10], [10, 10]], "#cfe0ee"); punkt(o, 9, 2, "#8a5a34", 6, 3); },
  posilek: (o) => { for (const x of [8, 12, 16]) kreska(o, x, 8, x + 1, 3, 0.6, "#d8d0e0"); elipsa(o, 12, 12, 9, 3, "#c9743a"); czesc(o, (x, y) => ((x - 12) / 9.5) ** 2 + ((y - 12) / 9) ** 2 <= 1 && y > 12.5, "#8a5a34"); },
};

// Ustawia kształt na środku, a mały powiększa dwa razy.
function wysrodkuj(obraz) {
  const n = 24 * SKALA, { data } = obraz.getContext("2d").getImageData(0, 0, n, n), xs = [], ys = [];
  for (let i = 0; i < n * n; i++) if (data[i * 4 + 3]) { xs.push(i % n); ys.push(Math.floor(i / n)); }
  const x = Math.min(...xs), y = Math.min(...ys), s = Math.max(...xs) - x + 1, w = Math.max(...ys) - y + 1;
  const razy = Math.max(s, w) <= n * 0.6 ? n / Math.max(n / 2, s, w) : 1;
  const wynik = document.createElement("canvas"), p = wynik.getContext("2d");
  wynik.width = wynik.height = n;
  p.imageSmoothingEnabled = false;
  p.drawImage(obraz, x, y, s, w, Math.round(n / 2 - s * razy / 2), Math.round(n / 2 - w * razy / 2), Math.round(s * razy), Math.round(w * razy));
  return wynik;
}

const obrazkiIkon = new Map();
function ikona(klucz, rysuj) {
  if (!obrazkiIkon.has(klucz)) {
    const o = nowyObraz(24);
    o.bezGlowy = true;
    rysuj(o);
    obrazkiIkon.set(klucz, wysrodkuj(gotowyObraz(o)));
  }
  const plotno = document.createElement("canvas");
  plotno.width = plotno.height = 24 * SKALA;
  plotno.className = "ikona";
  plotno.getContext("2d").drawImage(obrazkiIkon.get(klucz), 0, 0);
  return plotno;
}

const ikonaMaterialu = (id) => ikona(id, MATERIALY_IKONY[id]);

function ikonaSprzetu(typ, miejsce, jakosc = "zwykly") {
  const tkanina = TKANINY[typ] || (["rekawice", "buty"].includes(miejsce) ? "#8a6a4a" : miejsce === "pierscien" || miejsce === "amulet" ? ZLOTO : STAL);
  const m = BARWY_JAKOSCI[jakosc] ? zmieszaj(tkanina, BARWY_JAKOSCI[jakosc], 0.6) : tkanina;
  return ikona(`${typ}|${miejsce}|${jakosc}`, (o) => {
    const magia = "#6cc9ff";
    if (miejsce === "bron") return BRONIE[typ](o, odDloni(7, 17, -45), m, magia);
    if (miejsce === "druga") return typ === "plaszcz" ? wielokat(o, [[8, 3], [16, 3], [21, 21], [15, 19], [12, 22], [8, 19], [3, 21]], zmieszaj(TKANINY.kaptur, m, 0.5)) : DRUGA_REKA[typ](o, typ === "sztandar" ? 17 : 13, typ === "sztandar" ? 22 : ["noze", "karty", "krotki"].includes(typ) ? 18 : 13, m, magia);
    if (miejsce === "glowa") return GLOWY[typ](o, 12, 15, 6, m, magia);
    if (miejsce === "zbroja") {
      wielokat(o, [[6, 4], [18, 4], [22, 9], [19, 12], [18, 21], [6, 21], [5, 12], [2, 9]], zmieszaj(m, OBRYS, 0.25));
      return ZBROJE[typ](o, 12, 4, 21, 5.5, m, magia);
    }
    return (KSZTALTY_AMULETOW[typ] || KSZTALTY_IKON[miejsce])(o, m, AKCENTY[typ] || "#6cc9ff");
  });
}
