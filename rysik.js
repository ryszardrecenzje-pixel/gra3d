// Rysowanie obrazków z prostych kształtów. Każda część sama dostaje światło, cień i obrys.
// Kształty opisujemy w małych jednostkach (postać ma 48 na 48), a rysujemy SKALA razy dokładniej.

const SKALA = 3;

const kolory = new Map();
function rgb(kolor) {
  if (typeof kolor !== "string") return kolor;
  if (!kolory.has(kolor)) kolory.set(kolor, [1, 3, 5].map((i) => parseInt(kolor.slice(i, i + 2), 16)));
  return kolory.get(kolor);
}
const zmieszaj = (a, b, ile) => rgb(a).map((v, i) => v + (rgb(b)[i] - v) * ile);
const OBRYS = "#17111d";
// Rozkład 4 na 4, który zmienia ostre przejścia odcieni w drobną fakturę.
const FAKTURA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16 - 0.5);

// os i obrot (w stopniach) obracają cały obrazek, a dx i dy go przesuwają.
function nowyObraz(bok = 48) {
  const n = bok * SKALA;
  return { bok, n, piksele: new Uint8ClampedArray(n * n * 4), obrot: 0, os: [22, 45], dx: 0, dy: 0 };
}

// maska(x, y) mówi, czy punkt należy do części. plaska: bez światła i cienia.
function czesc(o, maska, kolor, plaska = false) {
  const { bok, n, piksele } = o, kat = -o.obrot * Math.PI / 180, cos = Math.cos(kat), sin = Math.sin(kat);
  const nalezy = (x, y) => {
    const px = x - o.dx - o.os[0], py = y - o.dy - o.os[1];
    return maska(px * cos - py * sin + o.os[0], px * sin + py * cos + o.os[1]);
  };
  // Najpierw zgrubnie szukamy, gdzie część leży, żeby dokładnie liczyć tylko tam.
  let x0 = bok, y0 = bok, x1 = -1, y1 = -1;
  for (let y = 0; y < bok; y++) for (let x = 0; x < bok; x++) if (nalezy(x + 0.5, y + 0.5)) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 < 0) return;
  x0 = Math.max(0, x0 - 1) * SKALA; y0 = Math.max(0, y0 - 1) * SKALA;
  const s = Math.min(bok, x1 + 2) * SKALA - x0, w = Math.min(bok, y1 + 2) * SKALA - y0;
  const pole = new Uint8Array(s * w);
  let gora = w, dol = 0, lewo = s, prawo = 0;
  for (let y = 0; y < w; y++) for (let x = 0; x < s; x++) if (nalezy((x + x0 + 0.5) / SKALA, (y + y0 + 0.5) / SKALA)) {
    pole[y * s + x] = 1;
    gora = Math.min(gora, y); dol = Math.max(dol, y); lewo = Math.min(lewo, x); prawo = Math.max(prawo, x);
  }
  const jest = (x, y) => x >= 0 && y >= 0 && x < s && y < w && pole[y * s + x];
  const baza = rgb(kolor);
  const odcienie = [zmieszaj(baza, "#fff3d0", 0.3), zmieszaj(baza, "#fff3d0", 0.14), baza, zmieszaj(baza, "#1a1030", 0.17), zmieszaj(baza, "#1a1030", 0.34)];
  const blask = zmieszaj(baza, "#fffaf0", 0.5), glebia = zmieszaj(baza, "#120a28", 0.5), obrys = rgb(OBRYS);
  const szer = Math.max(1, prawo - lewo), wys = Math.max(1, dol - gora), mala = Math.min(szer, wys) < 5;
  const wstaw = (i, k) => { piksele[i] = k[0]; piksele[i + 1] = k[1]; piksele[i + 2] = k[2]; piksele[i + 3] = 255; };
  for (let y = 0; y < w; y++) for (let x = 0; x < s; x++) {
    const i = ((y + y0) * n + x + x0) * 4;
    if (pole[y * s + x]) {
      if (plaska) { wstaw(i, baza); continue; }
      if (!jest(x, y - 1) || !jest(x - 1, y - 1)) { wstaw(i, mala ? odcienie[0] : blask); continue; }
      if (!jest(x, y + 1) || !jest(x + 1, y + 1)) { wstaw(i, mala ? odcienie[3] : glebia); continue; }
      // Światło pada z lewej z góry.
      const swiatlo = ((x - lewo) / szer) * 0.4 + ((y - gora) / wys) * 0.75;
      const ton = swiatlo * 4.2 - 0.35 + FAKTURA[(y & 3) * 4 + (x & 3)] * 0.55;
      wstaw(i, odcienie[Math.max(0, Math.min(4, Math.round(ton)))]);
    } else if (!plaska && piksele[i + 3] && (jest(x - 1, y) || jest(x + 1, y) || jest(x, y - 1) || jest(x, y + 1) || jest(x, y - 2))) {
      for (let k = 0; k < 3; k++) piksele[i + k] += (obrys[k] - piksele[i + k]) * 0.55; // cień rzucany na część z tyłu
    }
  }
}

const elipsa = (o, cx, cy, rx, ry, kolor, plaska) => czesc(o, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, kolor, plaska);

function kreska(o, x1, y1, x2, y2, r, kolor, plaska) {
  const dx = x2 - x1, dy = y2 - y1, dlugosc = dx * dx + dy * dy || 1;
  czesc(o, (x, y) => {
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / dlugosc));
    return (x - x1 - t * dx) ** 2 + (y - y1 - t * dy) ** 2 <= r * r;
  }, kolor, plaska);
}

function wielokat(o, punkty, kolor, plaska) {
  czesc(o, (x, y) => {
    let w = false;
    for (let i = 0, j = punkty.length - 1; i < punkty.length; j = i++) {
      const [xi, yi] = punkty[i], [xj, yj] = punkty[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) w = !w;
    }
    return w;
  }, kolor, plaska);
}

const punkt = (o, x, y, kolor, s = 1, w = 1) => czesc(o, (px, py) => px >= x && px < x + s && py >= y && py < y + w, kolor, true);

// Ciemny obrys dookoła całości, a potem przeniesienie na płótno.
function gotowyObraz(o, odwrocony = false) {
  const { n, piksele } = o, plotno = document.createElement("canvas");
  plotno.width = plotno.height = n;
  const p = plotno.getContext("2d"), dane = p.createImageData(n, n), obrys = rgb(OBRYS);
  const jest = (x, y) => x >= 0 && y >= 0 && x < n && y < n && piksele[(y * n + x) * 4 + 3];
  const blisko = (x, y) => jest(x - 1, y) || jest(x + 1, y) || jest(x, y - 1) || jest(x, y + 1) || jest(x - 2, y) || jest(x + 2, y) || jest(x, y - 2) || jest(x, y + 2) || jest(x - 1, y - 1) || jest(x + 1, y - 1) || jest(x - 1, y + 1) || jest(x + 1, y + 1);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, d = (y * n + (odwrocony ? n - 1 - x : x)) * 4;
    if (piksele[i + 3]) for (let k = 0; k < 4; k++) dane.data[d + k] = piksele[i + k];
    else if (blisko(x, y)) { for (let k = 0; k < 3; k++) dane.data[d + k] = obrys[k]; dane.data[d + 3] = 255; }
  }
  p.putImageData(dane, 0, 0);
  return plotno;
}

// Wygładza skosy obrazka z dużych pikseli i zwraca go dwa razy większego (metoda Scale2x).
function wygladz(zrodlo) {
  const { width: s, height: w } = zrodlo, we = new Uint32Array(zrodlo.getContext("2d").getImageData(0, 0, s, w).data.buffer);
  const wynik = document.createElement("canvas");
  wynik.width = s * 2; wynik.height = w * 2;
  const p = wynik.getContext("2d"), dane = p.createImageData(s * 2, w * 2), wy = new Uint32Array(dane.data.buffer);
  for (let y = 0; y < w; y++) for (let x = 0; x < s; x++) {
    const c = we[y * s + x], a = y ? we[(y - 1) * s + x] : c, d = y < w - 1 ? we[(y + 1) * s + x] : c, l = x ? we[y * s + x - 1] : c, r = x < s - 1 ? we[y * s + x + 1] : c;
    const i = y * 2 * s * 2 + x * 2;
    wy[i] = l === a && l !== d && a !== r ? a : c;
    wy[i + 1] = a === r && a !== l && r !== d ? r : c;
    wy[i + s * 2] = d === l && d !== r && l !== a ? l : c;
    wy[i + s * 2 + 1] = r === d && r !== a && d !== l ? d : c;
  }
  p.putImageData(dane, 0, 0);
  return wynik;
}
