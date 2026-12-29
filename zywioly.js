// Żywioły ciosów oraz słabości i odporności wrogów (pola slabosc i odpornosc w lochy.js).

const ZYWIOLY = {
  ostrze: "🗡️ ostrza", obuch: "🔨 obuchy", ogien: "🔥 ogień", lod: "❄️ lód", mrok: "🌑 mrok", trucizna: "☠️ trucizna", swiatlo: "✨ światło",
};
// Zwykły atak bierze żywioł z broni. Czego tu nie ma, bije jak ostrze albo jak żywioł klasy.
const ZYWIOL_BRONI = { mlot: "obuch", ostrzeRun: "ostrze", rozga: "trucizna", laskaMroku: "mrok", kostur: "ogien", pastoral: "swiatlo" };
const ZYWIOL_KLASY = { mag: "ogien", nekromanta: "mrok" };
// Umiejętności biorą żywioł ze swojego efektu.
const ZYWIOL_EFEKTU = { swiatlo: "swiatlo", gwiazdy: "obuch", trucizna: "trucizna", wybuch: "ogien", lod: "lod", mrok: "mrok" };

const zywiolBroni = () => ZYWIOL_BRONI[postac.ekwipunek.bron?.typ] || ZYWIOL_KLASY[postac.klasa] || "ostrze";
Object.assign(ZYWIOL_KLASY, { paladyn: "swiatlo", szaman: "swiatlo", mnich: "obuch", smoczy: "ogien", odmieniec: "trucizna", wampir: "mrok" });
Object.assign(ZYWIOL_BRONI, { piesci: "obuch", kij: "obuch" });
Object.assign(ZYWIOL_EFEKTU, { blyskawica: "swiatlo", ogien: "ogien", fala: "obuch", dusze: "mrok", ziemia: "obuch" });

const zywiolCiosu = (cios) => ZYWIOL_EFEKTU[cios?.efekt] || (postac.klasa === "mag" && cios?.id === "klasowy" ? "lod" : zywiolBroni());

function skutecznosc(cios, idWroga) {
  const { slabosc = [], odpornosc = [] } = PRZECIWNICY[idWroga] || {}, zywiol = zywiolCiosu(cios);
  return slabosc.includes(zywiol) ? ZASADY.premiaSlabosci : odpornosc.includes(zywiol) ? ZASADY.karaOdpornosci : 1;
}
