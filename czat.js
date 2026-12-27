// Czat we wspólnej grze: klawisz Enter albo przycisk 💬. Idzie tą samą drogą co znaki (wspolna.js), nie trafia do zapisu i znika razem ze wspólną grą.
// Tekst piszą inni ludzie, więc zawsze przechodzi przez czystyTekst i pokazuje się przez textContent.

const CZAT = { znakow: 160, pamiec: 60, dymek: 46, ile: 7 }; // ile: przez ile sekund wisi dymek
let rozmowaCzatu = []; // [{ nr, imie, tekst }]
const czatOtwarty = () => !element("czat").hidden;
// Bez znaków sterujących i odwracających kierunek pisma.
const czystyTekst = (t) => (typeof t === "string" ? [...t.slice(0, 1000).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, " ").replace(/\s+/g, " ").trim()].slice(0, CZAT.znakow).join("") : "");
const dymekCzatu = (tekst) => ({ tekst: [...tekst].length > CZAT.dymek ? [...tekst].slice(0, CZAT.dymek).join("").trimEnd() + "…" : tekst, t: CZAT.ile });

function dopiszCzat(nr, imie, tekst) {
  rozmowaCzatu.push({ nr, imie, tekst });
  if (rozmowaCzatu.length > CZAT.pamiec) rozmowaCzatu.shift();
  if (czatOtwarty()) rysujCzat(); else dziennik(`💬 ${imie}: ${tekst}`, WSPOLNA.kolory[nr]);
}
function rysujCzat() {
  const lista = element("czat-lista");
  lista.replaceChildren(...(rozmowaCzatu.length ? rozmowaCzatu.map((x) => { const imie = el("b", x.imie + ": "); imie.style.color = WSPOLNA.kolory[x.nr]; return el("p", "", "", [imie, el("span", x.tekst)]); }) : [el("p", "Jeszcze nikt nic nie napisał.", "ciche")]));
  lista.scrollTop = lista.scrollHeight;
}
function otworzCzat() {
  if (wspolna?.stan !== "gra") return dziennik("Czat działa we wspólnej grze ze znajomymi.", "#ffd8a0");
  if (okno) zamknijOkno();
  klawisze.clear();
  element("czat").hidden = false; element("kropka-czat").hidden = true;
  rysujCzat(); element("czat-pole").focus();
}
function zamknijCzat() { element("czat").hidden = true; element("czat-pole").blur(); }
function wyslijCzat() {
  const pole = element("czat-pole"), tekst = czystyTekst(pole.value);
  if (tekst) {
    if (wspolna?.stan !== "gra") return dziennik("Połączenie wraca. Wyślij to za chwilę.", "#ffd8a0");
    pole.value = "";
    wspolna.znak = dymekCzatu(tekst); dopiszCzat(wspolna.nr, postac.imie, tekst);
    wyslijWszystkim("pewny", wspolna.gospodarz ? { r: "czat", nr: 0, t: tekst } : { r: "czat", t: tekst });
  }
  // Na komputerze Enter wraca do gry, a na telefonie okienko zostaje, żeby nie wysuwać klawiatury za każdym razem.
  if (!tekst || !matchMedia("(pointer: coarse)").matches) zamknijCzat();
}
// Zwraca oczyszczony tekst, żeby gospodarz mógł podać go dalej.
function przyjmijCzat(nr, surowy) {
  const o = wspolna.osoby.get(nr), tekst = czystyTekst(surowy);
  if (!o || !tekst) return "";
  o.znak = dymekCzatu(tekst);
  if (!czatOtwarty()) { element("kropka-czat").hidden = false; zagrajDzwiek("moneta"); }
  dopiszCzat(nr, o.imie, tekst);
  return tekst;
}
function wyczyscCzat() { rozmowaCzatu = []; element("czat-pole").value = ""; element("kropka-czat").hidden = true; zamknijCzat(); }
function przygotujCzat() {
  element("przycisk-czat").onclick = () => (czatOtwarty() ? zamknijCzat() : otworzCzat());
  element("czat-zamknij").onclick = zamknijCzat;
  element("czat").addEventListener("submit", (z) => { z.preventDefault(); wyslijCzat(); });
  // Esc ma zamknąć tylko czat, a nie otworzyć ustawienia.
  element("czat").addEventListener("keydown", (z) => { if (z.code === "Escape") zamknijCzat(); z.stopPropagation(); });
}
