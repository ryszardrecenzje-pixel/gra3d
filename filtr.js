// Filtr łupów (postac.filtr): słabe rzeczy zostają na ziemi albo od razu zamieniają się w materiały. Domyślnie wyłączony.
// Ustawienia podmieniaj zawsze na nowy obiekt (ustawFiltr), bo po nim łup na ziemi poznaje, że trzeba go ocenić ponownie.

const TRYBY_FILTRA = { "": "Wyłączony", pomin: "Zostawiaj na ziemi", rozbierz: "Rozbieraj od razu" };
const GRANICE_FILTRA = { zwykly: "Tylko zwykłe", solidny: "Do solidnych", rzadki: "Do rzadkich", epicki: "Do epickich" };
const filtrPostaci = () => ({ tryb: "", jakosc: "solidny", ...postac.filtr });
const ustawFiltr = (zmiany) => { postac.filtr = { ...filtrPostaci(), ...zmiany }; };

// Tych rzeczy filtr nie rusza, nawet gdy ich jakość mieści się w granicy.
function wartaZachowania(p) {
  const { miejsce: m } = wzor(p);
  if (p.blokada || KOLEJNOSC_JAKOSCI.indexOf(p.jakosc) > KOLEJNOSC_JAKOSCI.indexOf("epicki") || ocenaZamiany(p) > 0.004) return true;
  if (p.zestaw && postac.ekwipunek[m]?.zestaw !== p.zestaw && czesciZestawu()[p.zestaw]) return true;
  return ["pierscien", "amulet"].includes(m) && postac.druzyna.some((id) => { const s = postac.towarzysze[id]?.sprzet[m]; return mocSprzetu(p) > (s ? mocSprzetu(s) : 0); });
}
// Co zrobić z rzeczą: "" (weź), "pomin" albo "rozbierz".
function coZRzecza(p) {
  const f = filtrPostaci();
  return !f.tryb || KOLEJNOSC_JAKOSCI.indexOf(p.jakosc) > KOLEJNOSC_JAKOSCI.indexOf(f.jakosc) || wartaZachowania(p) ? "" : f.tryb;
}
// Łup na ziemi pytany jest co klatkę, więc pamięta odpowiedź do zmiany filtra albo założonej rzeczy.
function filtrLupu(l) {
  if (!l.sprzet || !postac.filtr?.tryb) return "";
  const zalozona = postac.ekwipunek[wzor(l.sprzet).miejsce];
  if (l.wgFiltra !== postac.filtr || l.wgRzeczy !== zalozona) { l.wgFiltra = postac.filtr; l.wgRzeczy = zalozona; l.coFiltr = coZRzecza(l.sprzet); }
  return l.coFiltr;
}
// Tego łupu nie podnosi ani bohater, ani pupil, ani automat.
const zostajeNaZiemi = (l) => { if (!l.sprzet) return false; const co = filtrLupu(l); return co === "pomin" || !co && plecakPelny() && !jestWyjatkowy(l.sprzet.jakosc); };
// Rozbiórki nie da się cofnąć, więc tuż przed nią rzecz oceniana jest jeszcze raz.
function rozbierzLup(p) {
  if (coZRzecza(p) !== "rozbierz") return false;
  const zysk = zyskZRozbiorki([p]).map(([id, ile]) => `${MATERIALY[id].ikona} +${ile}`).join("  ");
  rozbierz(p);
  dziennik(`🔨 ${tytulPrzedmiotu(p)}: ${zysk}`, "#c9b79a");
  return true;
}

let otwartyFiltr = false;
function rysujFiltr() {
  const f = filtrPostaci(), wybor = (opis, lista, pole) => el("div", "", "wybor", [el("b", opis), ...Object.entries(lista).map(([id, nazwa]) => {
    const g = guzik(nazwa, () => { ustawFiltr({ [pole]: id }); zapiszGre(); odswiezOkno(); }); g.setAttribute("aria-pressed", f[pole] === id); return g;
  })]);
  return [el("div", "", "rzad", [el("h3", "Filtr łupów"), guzik("Wróć do ekwipunku", () => { otwartyFiltr = false; odswiezOkno(); })]),
    el("p", "Filtr zajmuje się słabymi rzeczami, zanim trafią do plecaka. Tego, co już w nim jest, nie rusza."),
    wybor("Słabe rzeczy", TRYBY_FILTRA, "tryb"), f.tryb ? wybor("Jakość", GRANICE_FILTRA, "jakosc") : null,
    f.tryb ? el("p", f.tryb === "pomin" ? "Na ziemi zostają małe i bez podpisu. Pupil i walka automatyczna też je omijają." : "Dostajesz materiały i wprawę jak przy zwykłym rozbieraniu, także przy pełnym plecaku. Tego nie da się cofnąć.", "ciche") : null,
    el("h3", "Tego filtr nie rusza"),
    el("ul", "", "", ["Rzecz lepsza od założonej", "Legendarna i mityczna", "Brakująca część zestawu, który już nosisz", "Pierścień i amulet lepszy od tego, co ma towarzysz w drużynie"].map((t) => el("li", t)))].filter(Boolean);
}
