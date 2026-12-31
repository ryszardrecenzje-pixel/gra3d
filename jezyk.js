// Język gry. Cała gra jest napisana po polsku, a tryb angielski podmienia dopiero to, co trafia na ekran.
// Zapisy, konto i wspólna gra zostają takie same, więc gracze w obu językach mogą grać razem. Po polsku ten plik nic nie robi.

const KLUCZ_JEZYKA = "rozwoj3d-jezyk"; // osobno od zapisów gry ("rpg3d-"), bo język należy do urządzenia
// Paczka na itch.io ma w index.html znacznik data-itch. Tam gra zaczyna po angielsku (chyba że przeglądarka jest polska), a zaproszenia prowadzą na stronę gry. Logowanie działa, bo adres itch.io jest dopisany w Firebase (Authentication, Authorized domains).
const naItch = "itch" in document.documentElement.dataset;
const ADRES_GRY = "https://ryszardrecenzje-pixel.github.io/gra3d/";
const angielski = (() => { let wybrany = null; try { wybrany = localStorage.getItem(KLUCZ_JEZYKA); } catch { /* zapis zablokowany: zostaje język domyślny */ } return wybrany ? wybrany === "en" : naItch && !/^pl\b/i.test(navigator.language); })();
const MOWA = angielski ? "en-GB" : "pl-PL"; // zapis dat i liczb
if (angielski) document.write(`<script src="slownik-en.js?v=${document.body.dataset.wersja}"><\/script><script>podmieniajNapisy()<\/script>`);

function zmienJezyk() {
  try { localStorage.setItem(KLUCZ_JEZYKA, angielski ? "pl" : "en"); } catch { return; }
  location.reload();
}
function przyciskJezyka() {
  const b2 = guzik(angielski ? "🌐 Graj po polsku" : "🌐 Play in English", zmienJezyk);
  b2.id = "jezyk"; b2.lang = angielski ? "pl" : "en"; b2.translate = false;
  return b2;
}

// ---------- Tłumaczenie jednego tekstu ----------

const tlumacz = (() => {
  const dokladne = new Map(), male = new Map(), szablony = [], pamiec = new Map(), angielskie = new Set();
  let gotowy = false, glebokosc = 0;
  const maly = (t) => t.charAt(0).toLowerCase() + t.slice(1), duzy = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const PRZOD = /^[^\p{L}\p{N}„(]+/u, TYL = /[\s:.,…!?;·]+$/u, LITERY = /\p{L}/u, SLOWA = /\p{L}[\p{L}’']*/gu;

  // Krótkie słowo przy wstawce musi stać osobno, żeby „zł” nie pasowało do „złoto”.
  const naWzor = (x) => (/^\p{L}{1,3}(?!\p{L})/u.test(x) ? "(?<!\\p{L})" : "") + x.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") + (/(?<!\p{L})\p{L}{1,3}$/u.test(x) ? "(?!\\p{L})" : "");
  function przygotuj() {
    gotowy = true;
    const wpisy = Object.entries(SLOWNIK_EN);
    // Ozdobę z przodu gra często wstawia osobno, a tu odpada, zanim zacznie się szukanie.
    for (const [pl, en] of wpisy.slice()) if (/^\{0\} .*\p{L}{5}/u.test(pl) && en.startsWith("{0} ")) wpisy.push([pl.slice(4), en.slice(4)]);
    for (const [pl, en] of wpisy) {
      for (const x of en.toLowerCase().match(SLOWA) || []) angielskie.add(x);
      if (!/\{\d+\}/.test(pl)) { dokladne.set(pl, en); if (!male.has(pl.toLowerCase())) male.set(pl.toLowerCase(), [pl, en]); continue; }
      const czesci = pl.split(/\{\d+\}/), numery = pl.match(/\{\d+\}/g), stale = czesci.map((x) => x.trim()).filter((x) => LITERY.test(x)).sort((a, b) => b.length - a.length);
      if (!stale.length) continue;
      szablony.push({ en, numery, stale, waga: czesci.join("").length, wzor: new RegExp("^" + czesci.map(naWzor).join("(.*?)") + "$", "isu") });
    }
    szablony.sort((a, b) => b.waga - a.waga);
  }
  // Wielkość pierwszej litery bierze się z tekstu gry, bo te same słowa stoją na początku i w środku zdania.
  const dopasuj = (t, pl, en) => (t[0] === pl[0] ? en : t[0] === t[0].toUpperCase() ? duzy(en) : /^I\b/.test(en) ? en : maly(en));
  function calosc(t) {
    const w = dokladne.get(t);
    if (w !== undefined) return w;
    const m = male.get(t.toLowerCase());
    return m ? dopasuj(t, ...m) : null;
  }
  // Ile słów zostało po polsku. Słowo wielką literą może być imieniem, więc waży mało.
  const obce = (t) => (t.match(SLOWA) || []).reduce((n, x) => n + (angielskie.has(x.toLowerCase()) ? 0 : x[0] === x[0].toUpperCase() ? 0.1 : 1), 0);
  // Do tekstu pasuje czasem kilka szablonów. Wygrywa pierwszy, po którym nic nie zostaje po polsku.
  function najlepsze(t) {
    let wynik = null, ile = Infinity;
    for (const proba of [zCudzyslowu, zSzablonow, zKawalkow, zeSlow]) for (const w of proba(t)) { const n = obce(w); if (n < ile) { wynik = w; ile = n; } if (!n) return wynik; }
    return wynik;
  }
  function* zCudzyslowu(t) { if (/^„[^]*”$/.test(t)) yield `“${tlumaczTekst(t.slice(1, -1))}”`; }
  function* zSzablonow(t) {
    const niskie = t.toLowerCase();
    for (const s of szablony) {
      if (!s.stale.every((x) => niskie.includes(x.toLowerCase()))) continue;
      const m = s.wzor.exec(t);
      if (!m) continue;
      const wartosci = {};
      s.numery.forEach((n, i) => { wartosci[n] = tlumaczTekst(m[i + 1]); });
      const wynik = s.en.replace(/\{\d+\}/g, (n) => wartosci[n] ?? n);
      yield /^\{/.test(s.en) || t[0] !== t[0].toUpperCase() ? wynik : duzy(wynik);
    }
  }
  // Zdania i wyliczenia, które gra skleja z kawałków.
  function* zKawalkow(t) {
    for (const dziel of [/([.!?…]["”]?\s+|\n)/u, /(\s[·|–—→]\s|;\s|:\s)/u, /(,\s)/u, /(\s\(|\)\s?|„|”|\s\+\s|\/)/u]) {
      const k = t.split(dziel);
      if (k.length < 3) continue;
      const w = k.map((x, i) => (i % 2 ? x.replace("„", "“") : tlumaczTekst(x)));
      if (w.some((x, i) => x !== k[i])) yield w.join("");
    }
  }
  // Nazwy złożone ze słów, na przykład rzeczy: jakość, przedmiot i jego przydomek.
  function* zeSlow(t) {
    const s = t.split(" "), w = [];
    let znane = 0;
    if (s.length > 14) return;
    for (let i = 0; i < s.length;) {
      let ile = 0;
      for (let j = s.length; j > i && !ile; j--) { if (i === 0 && j === s.length) continue; const k = s.slice(i, j).join(" "), [, a, r, b2] = rozbierz(k), x = r && calosc(r); if (x) { w.push(a + x + b2); ile = j - i; znane += ile; } }
      if (!ile) { w.push(s[i]); if (!/\p{L}/u.test(s[i])) znane++; ile = 1; }
      i += ile;
    }
    if (znane * 2 > s.length && w.join(" ") !== t) yield w.join(" ");
  }
  function rozbierz(t) {
    const a = PRZOD.exec(t)?.[0] || "", reszta = t.slice(a.length), b2 = TYL.exec(reszta)?.[0] || "";
    return [t, a, reszta.slice(0, reszta.length - b2.length), b2];
  }
  function tlumaczTekst(t) {
    if (!t || !LITERY.test(t)) return t && t.replace(/(\d),(\d)/g, "$1.$2");
    const znany = pamiec.get(t);
    if (znany !== undefined) return znany;
    if (glebokosc > 12) return t;
    glebokosc++;
    const [, a, r, b2] = rozbierz(t);
    let w = r && (calosc(r) ?? najlepsze(r));
    glebokosc--;
    w = w == null ? t : a + w + b2;
    w = w.replace(/(\d),(\d)/g, "$1.$2").replace(/(\d) z (?=\d)/g, "$1 of ");
    if (pamiec.size > 6000) pamiec.clear();
    pamiec.set(t, w);
    return w;
  }
  return (t) => { if (!gotowy) { if (typeof SLOWNIK_EN === "undefined") return t; przygotuj(); } return tlumaczTekst(String(t)); };
})();

// ---------- Podmiana na ekranie ----------

function podmieniajNapisy() {
  if (typeof SLOWNIK_EN === "undefined") return; // bez słownika gra zostaje po polsku
  document.documentElement.lang = "en";
  const wlasne = new WeakMap(), OPISY = ["title", "aria-label", "placeholder", "alt", "data-strony"]; // wlasne: napisy, które już są po angielsku
  // Wpisane przez graczy zostaje bez zmian.
  const pomin = (e) => !e || e.closest("[translate=no], #czat-lista b, #czat-lista span, script, style, textarea");
  const napis = (n) => {
    if (wlasne.get(n) === n.data || pomin(n.parentElement)) return;
    const w = tlumacz(n.data);
    wlasne.set(n, w);
    if (w !== n.data) n.data = w;
  };
  const opis = (e, a) => {
    const t = e.getAttribute(a), znane = wlasne.get(e) || {};
    if (!t || znane[a] === t || pomin(e)) return;
    znane[a] = tlumacz(t); wlasne.set(e, znane);
    if (znane[a] !== t) e.setAttribute(a, znane[a]);
  };
  const drzewo = (n) => {
    if (n.nodeType === 3) return napis(n);
    if (n.nodeType !== 1) return;
    const spacer = document.createTreeWalker(n, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let x = n; x; x = spacer.nextNode()) if (x.nodeType === 3) napis(x); else for (const a of OPISY) if (x.hasAttribute(a)) opis(x, a);
  };
  // Obserwator działa, zanim przeglądarka narysuje klatkę, więc polski tekst nie miga.
  new MutationObserver((zmiany) => {
    for (const z of zmiany) if (z.type === "childList") z.addedNodes.forEach(drzewo); else if (z.type === "characterData") napis(z.target); else opis(z.target, z.attributeName);
  }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: OPISY });
  // Napisy malowane na płótnie: podpisy nad postaciami, szyldy i mapa.
  for (const nazwa of ["fillText", "strokeText", "measureText"]) {
    const stara = CanvasRenderingContext2D.prototype[nazwa];
    CanvasRenderingContext2D.prototype[nazwa] = function (tekst, ...reszta) { return stara.call(this, tlumacz(tekst), ...reszta); };
  }
  drzewo(document.documentElement);
}
