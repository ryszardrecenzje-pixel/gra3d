// Kształty broni, rzeczy w drugiej ręce i nakryć głowy. Nazwy są takie jak rodzaje sprzętu w przedmioty.js.

const DREWNO = "#8a5a34", STAL = "#c3ccd9", ZLOTO = "#f0c04a", KOSC = "#eee6cf";

// Punkt odległy o a wzdłuż broni i o b w bok od dłoni.
function odDloni(x, y, stopnie) {
  const k = stopnie * Math.PI / 180, c = Math.cos(k), s = Math.sin(k);
  return (a, b = 0) => [x + c * a - s * b, y + s * a + c * b];
}

const ostrze = (o, p, dlugosc, grubosc, metal, jelec = 3) => {
  kreska(o, ...p(-2), ...p(1), 1.1, DREWNO);
  kreska(o, ...p(2), ...p(dlugosc), grubosc, metal);
  kreska(o, ...p(2, -jelec), ...p(2, jelec), 0.9, ZLOTO);
};
const drzewce = (o, p, od, doIlu, kolor = DREWNO) => kreska(o, ...p(od), ...p(doIlu), 1, kolor);
const luk = (o, p, a, promien, grubosc, metal) => {
  for (let i = 0; i < 6; i++) {
    const k = (t) => [a + Math.sin(t) * promien * 0.5, promien * (1 - Math.cos(t))];
    kreska(o, ...p(...k(i * 0.32)), ...p(...k((i + 1) * 0.32)), grubosc * (1 - i * 0.12), metal);
  }
};

const BRONIE = {
  miecz: (o, p, m) => ostrze(o, p, 14, 1.5, m),
  topor: (o, p, m) => { drzewce(o, p, -4, 13); wielokat(o, [p(7, 1), p(5, 6), p(10, 8), p(15, 6), p(12, 1)], m); },
  dwureczny: (o, p, m) => { drzewce(o, p, -7, 15); wielokat(o, [p(8, 1), p(5, 7), p(11, 9), p(17, 7), p(13, 1)], m); wielokat(o, [p(8, -1), p(6, -6), p(11, -7), p(16, -6), p(13, -1)], m); },
  mlot: (o, p, m) => { drzewce(o, p, -4, 11); wielokat(o, [p(9, -5), p(9, 5), p(15, 5), p(15, -5)], m); },
  wlocznia: (o, p, m) => { drzewce(o, p, -9, 11); kreska(o, ...p(11, -3), ...p(11, 3), 0.9, m); for (const b of [-3, 0, 3]) kreska(o, ...p(11, b), ...p(16 + (b ? 0 : 1), b), 0.8, m); },
  maczuga: (o, p) => { kreska(o, ...p(-3), ...p(5), 1.2, DREWNO); kreska(o, ...p(6), ...p(12), 2.6, DREWNO); for (const b of [-2.5, 2.5]) kreska(o, ...p(9, b), ...p(10, b * 1.5), 0.6, STAL); },
  tasak: (o, p, m) => { kreska(o, ...p(-2), ...p(1), 1.1, DREWNO); wielokat(o, [p(1, -1), p(2, 3), p(11, 3), p(12, -1)], m); },
  sztylety: (o, p, m) => ostrze(o, p, 9, 1.2, m, 2),
  szpon: (o, p, m) => { for (const b of [-2, 0, 2]) kreska(o, ...p(1, b), ...p(10, b * 1.5), 0.8, m); },
  rapier: (o, p, m) => { ostrze(o, p, 17, 0.8, m, 1); elipsa(o, ...p(2), 2, 2, ZLOTO); },
  sierp: (o, p, m) => { drzewce(o, p, -3, 5); luk(o, p, 5, 8, 1.6, m); },
  kosa: (o, p, m) => { drzewce(o, p, -11, 13, "#5b4a3a"); luk(o, p, 12, 9, 1.8, m); },
  kostur: (o, p, m, z) => { drzewce(o, p, -10, 10); kreska(o, ...p(9, -3), ...p(12, -3), 0.8, DREWNO); kreska(o, ...p(9, 3), ...p(12, 3), 0.8, DREWNO); elipsa(o, ...p(12), 2.7, 2.7, z); },
  rozga: (o, p) => { drzewce(o, p, -5, 11, "#6e8a3c"); for (const [a, b] of [[7, 3], [10, -3], [12, 2]]) elipsa(o, ...p(a, b), 2, 1.5, "#7fc45a"); },
  ostrzeRun: (o, p, m, z) => { ostrze(o, p, 14, 1.6, m); for (const a of [5, 8, 11]) punkt(o, ...p(a), z); },
  laskaMroku: (o, p, m, z) => { drzewce(o, p, -10, 9, KOSC); elipsa(o, ...p(12), 3.2, 3, KOSC); punkt(o, p(12)[0] - 1, p(12)[1] - 1, z, 1, 1); punkt(o, p(12)[0] + 1, p(12)[1] - 1, z, 1, 1); },
  pastoral: (o, p, m, z) => { drzewce(o, p, -10, 11, ZLOTO); luk(o, p, 11, 5, 1.2, ZLOTO); elipsa(o, ...p(12, 3), 1.6, 1.6, z); },
};

// x, y: dłoń. m: kolor metalu, z: kolor magii.
const DRUGA_REKA = {
  puklerz: (o, x, y, m) => { elipsa(o, x, y - 1, 5.5, 5.5, m); elipsa(o, x, y - 1, 2, 2, ZLOTO); },
  pawez: (o, x, y, m) => { wielokat(o, [[x - 5, y - 10], [x + 5, y - 10], [x + 5, y + 5], [x, y + 9], [x - 5, y + 5]], m); punkt(o, x - 1, y - 7, ZLOTO, 2, 11); punkt(o, x - 3, y - 3, ZLOTO, 6, 2); },
  egida: (o, x, y, m, z) => { elipsa(o, x, y - 1, 5, 7, z); elipsa(o, x, y - 1, 2, 3, "#ffffff"); },
  krotki: (o, x, y, m) => ostrze(o, odDloni(x, y, -115), 10, 1.3, m, 2),
  sztylety: (o, x, y, m) => ostrze(o, odDloni(x, y, -125), 9, 1.2, m, 2),
  noze: (o, x, y, m) => { for (const k of [-125, -95, -65]) kreska(o, ...odDloni(x, y, k)(1), ...odDloni(x, y, k)(8), 0.8, m); },
  sztandar: (o, x, y, m, z) => { kreska(o, x, y + 8, x, y - 22, 0.9, DREWNO); wielokat(o, [[x - 1, y - 21], [x - 12, y - 20], [x - 9, y - 16], [x - 12, y - 11], [x - 1, y - 12]], z); },
  fiolki: (o, x, y) => { elipsa(o, x - 1, y + 1, 2.3, 2.6, "#7ddf64"); punkt(o, x - 1.5, y - 3, KOSC, 2, 2); },
  karty: (o, x, y) => { for (const k of [-130, -100, -70]) kreska(o, ...odDloni(x, y, k)(2), ...odDloni(x, y, k)(6), 1.6, KOSC); punkt(o, x - 1, y - 6, "#cc3f3f", 2, 2); },
  ksiega: (o, x, y, m, z) => { wielokat(o, [[x - 5, y - 4], [x + 4, y - 4], [x + 4, y + 4], [x - 5, y + 4]], "#8d3a4a"); punkt(o, x - 2, y - 1, z, 3, 2); },
  orb: (o, x, y, m, z) => { elipsa(o, x - 1, y - 5, 3.6, 3.6, z); punkt(o, x - 3, y - 7, "#ffffff", 2, 1); },
  czaszka: (o, x, y, m, z) => { elipsa(o, x - 1, y - 4, 3.6, 3.4, KOSC); punkt(o, x - 3, y - 5, z, 1, 2); punkt(o, x, y - 5, z, 1, 2); },
  lampion: (o, x, y, m, z) => { kreska(o, x, y, x, y + 3, 0.6, STAL); elipsa(o, x, y + 6, 2.6, 3, z); },
};

// x, y: środek głowy, r: jej promień.
const GLOWY = {
  helm: (o, x, y, r, m) => { czesc(o, (a, b) => ((a - x) / (r + 1)) ** 2 + ((b - y) / (r + 1.5)) ** 2 <= 1 && b < y - 0.5, m); punkt(o, x + 2, y - 1, zmieszaj(m, OBRYS, 0.3), 1, 4); wielokat(o, [[x, y - r - 1], [x - 6, y - r - 4], [x - 9, y - r + 2], [x - 5, y - r + 1]], "#cc3f3f"); },
  rogaty: (o, x, y, r, m) => { for (const s of [-1, 1]) wielokat(o, [[x + s * r * 0.7, y - 3], [x + s * (r + 5), y - 5], [x + s * (r + 5), y - 11], [x + s * (r + 2), y - 7]], KOSC); czesc(o, (a, b) => ((a - x) / (r + 1)) ** 2 + ((b - y) / (r + 1)) ** 2 <= 1 && b < y - 0.5, m); },
  korona: (o, x, y, r, m, z) => { wielokat(o, [[x - r, y - 2], [x - r - 1, y - r - 4], [x - 2, y - r], [x, y - r - 5], [x + 2, y - r], [x + r + 1, y - r - 4], [x + r, y - 2]], ZLOTO); punkt(o, x - 1, y - r + 1, z, 2, 2); },
  kaptur: (o, x, y, r, m) => czesc(o, (a, b) => ((a - x + 0.5) / (r + 1.8)) ** 2 + ((b - y) / (r + 2)) ** 2 <= 1 && !(((a - x - 2.5) / (r - 1)) ** 2 + ((b - y - 1) / (r - 1)) ** 2 <= 1), m),
  maska: (o, x, y, r) => { wlosy(o, x, y, r, "#2b2333"); wielokat(o, [[x - 1, y - 2], [x + r + 1, y - 2], [x + r, y + 2], [x, y + 2]], KOSC); punkt(o, x + 1, y - 1, OBRYS); punkt(o, x + 4, y - 1, OBRYS); },
  opaska: (o, x, y, r, m) => { wlosy(o, x, y, r, "#5a3722"); kreska(o, x - r, y - 3, x + r, y - 3, 1.2, "#a8323c"); kreska(o, x - r, y - 3, x - r - 4, y + 1, 1, "#a8323c"); elipsa(o, x + 1.5, y, 1.6, 1.6, OBRYS, true); },
  kapelusz: (o, x, y, r, m, z) => { wielokat(o, [[x - r, y - 3], [x - 5, y - r - 9], [x - 9, y - r - 10], [x, y - r - 11], [x + r, y - 3]], m); kreska(o, x - r - 4, y - 2.5, x + r + 4, y - 2.5, 1.4, m); punkt(o, x - 1, y - 6, z, 3, 2); },
  diadem: (o, x, y, r, m, z) => { wlosy(o, x, y, r, "#e8e2f0"); kreska(o, x - r, y - 3, x + r, y - 3, 0.8, ZLOTO); elipsa(o, x + 2, y - 4, 1.6, 1.8, z); },
  turban: (o, x, y, r, m) => { elipsa(o, x - 0.5, y - 5, r + 1.5, 4.5, m); kreska(o, x - r, y - 6, x + r, y - 3, 0.8, zmieszaj(m, OBRYS, 0.3)); elipsa(o, x + 2, y - 6, 1.4, 1.4, "#cc3f3f"); },
  czaszkaHelm: (o, x, y, r, m, z) => { GLOWY.kaptur(o, x, y, r + 0.5, "#2a2a3a"); czesc(o, (a, b) => ((a - x - 0.5) / r) ** 2 + ((b - y + 1) / r) ** 2 <= 1 && b < y + 1, KOSC); punkt(o, x, y - 2, z, 2, 2); punkt(o, x + 3, y - 2, z, 2, 2); },
  mitra: (o, x, y, r, m, z) => { wielokat(o, [[x - r, y - 2], [x - r - 1, y - 8], [x, y - r - 11], [x + r + 1, y - 8], [x + r, y - 2]], m); punkt(o, x - 0.5, y - 12, z, 1, 6); punkt(o, x - 2.5, y - 10, z, 5, 1); },
};

const wlosy = (o, x, y, r, kolor) => o.bezGlowy || czesc(o, (a, b) => ((a - x + 0.5) / (r + 0.8)) ** 2 + ((b - y) / (r + 1)) ** 2 <= 1 && (b < y - 2 || a < x - 2), kolor);

// Zbroje na ikonach sprzętu.
const ZBROJE = {
  pancerz: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c + s, b], [c + s - 1, d - 2], [c - s + 1, d - 2]], m); punkt(o, c, b + 2, zmieszaj(m, OBRYS, 0.35), 1, d - b - 5); for (const k of [-1, 1]) elipsa(o, c + k * (s + 0.5), b + 1, 3, 2.6, m); },
  kolczuga: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c + s, b], [c + s, d - 2], [c - s, d - 2]], m); for (let y = b + 2; y < d - 3; y += 2) for (let x = c - s + 1 + (y % 4 ? 0 : 1); x < c + s - 1; x += 2) punkt(o, x, y, zmieszaj(m, OBRYS, 0.4)); },
  uswiecona: (o, c, b, d, s, m) => { ZBROJE.pancerz(o, c, b, d, s, m); punkt(o, c, b + 1, ZLOTO, 1, 6); punkt(o, c - 2, b + 3, ZLOTO, 5, 1); },
  kurta: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c - 1, b], [c - 1, d + 2], [c - s - 1, d + 2]], m); wielokat(o, [[c + 2, b], [c + s, b], [c + s + 1, d + 2], [c + 2, d + 2]], m); },
  utwardzana: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c + s, b], [c + s, d - 2], [c - s, d - 2]], m); for (const k of [-3, 0, 3]) for (const y of [2, 5]) punkt(o, c + k, b + y, ZLOTO); },
  wezowa: (o, c, b, d, s, m) => { wielokat(o, [[c - s, b], [c + s, b], [c + s, d - 2], [c - s, d - 2]], m); for (let y = b + 1; y < d - 3; y += 2) kreska(o, c - 3 + (y % 4), y, c - 1 + (y % 4), y + 1, 0.6, zmieszaj(m, "#ffffff", 0.35), true); },
  szata: (o, c, b, d, s, m) => { punkt(o, c, b, m, 2, 17); wielokat(o, [[c - s, b - 1], [c + s, b - 1], [c + 1, b + 5]], m); },
  plaszczGwiazd: (o, c, b, d, s, m) => { wielokat(o, [[c - s - 1, b - 1], [c + s + 1, b - 1], [c + s, b + 5], [c - s, b + 5]], m); for (const [x, y] of [[-4, 9], [3, 8], [-2, 13], [4, 14], [-5, 16], [0, 2]]) punkt(o, c + x, b + y, "#fff6c9"); },
  runiczna: (o, c, b, d, s, m, z) => { ZBROJE.pancerz(o, c, b, d, s, m); punkt(o, c - 3, b + 3, z, 2, 1); punkt(o, c + 2, b + 3, z, 2, 1); punkt(o, c, b + 5, z, 1, 2); },
  calun: (o, c, b, d, s, m) => ZBROJE.szata(o, c, b, d, s, m),
  kosciana: (o, c, b, d, s, m) => { for (let i = 0; i < 3; i++) kreska(o, c - s + 1, b + 2 + i * 2.5, c + s - 1, b + 2 + i * 2.5, 0.8, m); for (const k of [-1, 1]) elipsa(o, c + k * (s + 0.5), b, 2.8, 2.4, KOSC); },
};
const BARWY_JAKOSCI = { zwykly: null, solidny: "#8fc48a", rzadki: "#7db4f2", epicki: "#bd8cf5", legendarny: "#ffce52", mityczny: "#ff5f8f" };
const TKANINY = { kurta: "#8a5a34", utwardzana: "#6e4a30", wezowa: "#4f9a58", szata: "#4f6fc4", plaszczGwiazd: "#2c3470", kaptur: "#3d3550", kapelusz: "#6b49b8", turban: "#e8e2d0", kosciana: KOSC, calun: "#26343a" };

// Łapa odmieńca: dłoń i cztery zakrzywione pazury.
const pazurySzkic = (o, p, m, skora = "#8f9c78", gr = 1.3) => { elipsa(o, ...p(3), 4.6, 4.2, skora); for (const x of [-4.5, -1.5, 1.5, 4.5]) { kreska(o, ...p(5, x), ...p(8, x * 1.15), 1.7, skora); kreska(o, ...p(8, x * 1.15), ...p(12, x * 1.35 + 0.6), gr, m); kreska(o, ...p(12, x * 1.35 + 0.6), ...p(16, x * 1.2 + 2), gr * 0.6, m); } };
Object.assign(TKANINY, { pazury: "#d8ceb0", pazuryJadu: "#8fa860", pazurySkaly: "#7c8488" });
// Broń i dodatki nowych klas.
Object.assign(BRONIE, {
  luk: (o, p, m) => { for (let i = 0; i < 10; i++) { const k = (t) => p(4 + Math.sin(t) * 9, 6 - Math.cos(t) * 9 + 3); kreska(o, ...k(-0.3 + i * 0.34), ...k(-0.3 + (i + 1) * 0.34), 1.1, m); } kreska(o, ...p(1, 0), ...p(8, 16), 0.4, "#f4efe2"); },
  kusza: (o, p, m) => { drzewce(o, p, -5, 9); kreska(o, ...p(7, -8), ...p(10, 0), 1.2, m); kreska(o, ...p(7, 8), ...p(10, 0), 1.2, m); kreska(o, ...p(7, -8), ...p(7, 8), 0.4, "#f4efe2"); },
  piesci: (o, p, m) => { elipsa(o, ...p(6), 5, 4.5, m); for (const x of [-3, 0, 3]) elipsa(o, ...p(11, x), 1.4, 1.4, ZLOTO); },
  pazury: (o, p, m) => pazurySzkic(o, p, m), pazurySkaly: (o, p, m) => pazurySzkic(o, p, m, "#9aa09a", 1.9), pazuryJadu: (o, p, m) => { pazurySzkic(o, p, m); for (const [a, k] of [[14, -4], [10, 6], [16, 2]]) elipsa(o, ...p(a, k), 1, 1.4, "#a8f04a"); },
  kij: (o, p, m) => { drzewce(o, p, -10, 14); kreska(o, ...p(10), ...p(14), 1.5, m); kreska(o, ...p(-10), ...p(-7), 1.5, m); },
  glewia: (o, p, m) => { drzewce(o, p, -9, 8); wielokat(o, [p(7, -1), p(8, 4), p(15, 3), p(18, 0), p(14, -1)], m); },
});
Object.assign(DRUGA_REKA, {
  kolczan: (o, x, y, m) => { wielokat(o, [[x - 4, y - 6], [x + 3, y - 6], [x + 2, y + 8], [x - 3, y + 8]], "#8a5a34"); for (const k of [-3, -0.5, 2]) kreska(o, x + k, y - 6, x + k, y - 11, 0.6, m); },
  modlitewnik: (o, x, y, m, z) => { DRUGA_REKA.ksiega(o, x, y, m, z); punkt(o, x - 1, y - 3, ZLOTO, 1, 6); punkt(o, x - 3, y - 1, ZLOTO, 5, 1); },
  beben: (o, x, y, m) => { elipsa(o, x, y, 6.5, 6.5, "#8a5a34"); elipsa(o, x, y, 4.8, 4.8, "#f1e2c4"); kreska(o, x - 2, y - 2, x + 2, y + 2, 0.7, m); },
  koraliki: (o, x, y) => { for (let i = 0; i < 8; i++) elipsa(o, x + Math.cos(i * 0.785) * 5, y + Math.sin(i * 0.785) * 5, 1.6, 1.6, i ? "#a8703c" : ZLOTO); },
  smoczaTarcza: (o, x, y, m) => { wielokat(o, [[x - 6, y - 7], [x, y - 10], [x + 6, y - 7], [x + 4, y + 5], [x, y + 9], [x - 4, y + 5]], m); elipsa(o, x, y - 2, 2.2, 3, "#ffe14a"); },
});
