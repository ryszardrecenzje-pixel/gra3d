// Wierzchowce: skąd się biorą, jak wyglądają i jak się na nich jeździ (klawisz V). Tylko pod gołym niebem.

BUDOWY.kon = (w) => {
  const c1 = w.kolor, c2 = w.kolor2, ciemny = barwa(c1, "#17111d", 0.35).getStyle();
  const noga = (tyl) => (b2) => b2.dodaj(obly([[0, 0.14, 0, tyl ? 0.17 : 0.13], [0, -0.1, tyl ? 0.05 : 0, tyl ? 0.13 : 0.1], [0, -0.36, tyl ? 0.02 : 0, 0.06], [0, -0.44, tyl ? -0.05 : 0.01, 0.055], [0, -0.74, 0, 0.038], [0, -0.84, 0.02, 0.05]], 10), c1).dodaj(walec(0.055, 0.075, 0.11, 10), "#2a2220", [0, -0.89, 0.03]).dodaj(obly([[0, -0.72, -0.02, 0.045], [0, -0.82, -0.01, 0.062]], 8), c2);
  return [
    ["korpus", "", [0, 1.02, 0], (b2, s) => {
      b2.dodaj(obly([[0, 0.06, -0.78, 0.05], [0, 0.07, -0.66, 0.22], [0, 0.04, -0.4, 0.29], [0, -0.01, 0, 0.3], [0, 0.02, 0.38, 0.3], [0, 0.08, 0.6, 0.23], [0, 0.12, 0.72, 0.06]], 18, 0.95), c1);
      // Szyja z grzywą, czaprak i siodło.
      b2.dodaj(obly([[0, 0.05, 0.5, 0.21], [0, 0.32, 0.72, 0.16], [0, 0.62, 0.9, 0.115], [0, 0.74, 0.96, 0.09]], 12, 0.8), c1);
      const grzywa = w.swieci ? s : b2;
      for (let i = 0; i < 11; i++) { const t = i / 10; grzywa.dodaj(obly([[0, 0.24 + t * 0.55, 0.42 + t * 0.44, 0.05], [0.07 * (i % 2 ? 1 : -1), 0.2 + t * 0.52, 0.3 + t * 0.42, 0.045], [0.11 * (i % 2 ? 1 : -1), 0.05 + t * 0.5, 0.26 + t * 0.4, 0.004]], 6), c2); }
      b2.dodaj(obly([[0, 0.02, -0.34, 0.315], [0, 0, 0, 0.325], [0, 0.03, 0.2, 0.32]], 16, 0.95), w.czaprak || "#7a2f2a").dodaj(obly([[0, 0.36, -0.28, 0.05], [0, 0.31, -0.16, 0.15], [0, 0.3, 0.05, 0.14], [0, 0.38, 0.16, 0.04]], 10, 1.1), "#5a3b26");
      if (w.lapy) for (const k of [-1, 1]) b2.dodaj(kostka(0.05, 0.3, 0.05), "#8a6840", [k * 0.34, -0.05, 0]);
    }],
    ["glowa", "korpus", [0, 0.76, 0.96], (b2, s) => {
      b2.dodaj(obly([[0, 0.03, -0.06, 0.09], [0, 0.02, 0.06, 0.115], [0, -0.07, 0.22, 0.085], [0, -0.17, 0.38, 0.065], [0, -0.2, 0.44, 0.05]], 12, 0.85), c1).dodaj(obly([[0, -0.19, 0.38, 0.062], [0, -0.21, 0.46, 0.045]], 10), ciemny);
      for (const k of [-1, 1]) {
        b2.dodaj(obly([[k * 0.055, 0.1, 0, 0.034], [k * 0.07, 0.2, 0.01, 0.022], [k * 0.07, 0.26, 0.02, 0.001]], 7), c1);
        s.dodaj(kula(0.02, 0), w.oczy || "#1c1410", [k * 0.095, 0, 0.12]);
        if (w.poroze) { b2.dodaj(obly([[k * 0.05, 0.1, -0.03, 0.026], [k * 0.2, 0.36, -0.12, 0.022], [k * 0.3, 0.62, 0, 0.004]], 7), w.poroze); for (const [t, d] of [[0.3, 0.18], [0.6, 0.2], [0.85, 0.14]]) b2.dodaj(obly([[k * (0.05 + t * 0.2), 0.1 + t * 0.42, -0.08, 0.016], [k * (0.1 + t * 0.2), 0.14 + t * 0.42 + d * 0.6, 0.12, 0.002]], 6), w.poroze); }
      }
      if (w.rog) s.dodaj(stozek(0.035, 0.5, 10), "#fff0b0", [0, 0.28, 0.14], [0.6, 0, 0]);
      (w.swieci ? s : b2).dodaj(obly([[0, 0.12, -0.02, 0.05], [0, 0.06, 0.12, 0.035], [0, -0.03, 0.2, 0.003]], 6), c2);
    }],
    ["ogon", "korpus", [0, 0.12, -0.74], (b2, s) => (w.swieci ? s : b2).dodaj(w.poroze ? obly([[0, 0, 0, 0.06], [0, 0.02, -0.12, 0.002]], 6) : obly([[0, 0, 0.02, 0.05], [0, -0.04, -0.16, 0.08], [0, -0.35, -0.26, 0.09], [0, -0.68, -0.24, 0.004]], 9), c2)],
    ["nogaL", "", [0.17, 0.94, 0.46], noga(false)], ["nogaP", "", [-0.17, 0.94, 0.46], noga(false)], ["nogaTP", "", [-0.17, 0.96, -0.5], noga(true)], ["nogaTL", "", [0.17, 0.96, -0.5], noga(true)],
  ];
};
// siodlo: wysokość miejsca jeźdźca. skad: podpowiedź dla gracza.
const WIERZCHOWCE = {
  gniady: { nazwa: "Gniady koń", ikona: "🐎", tempo: 1.75, siodlo: 1.42, skala: 1.05, wyglad: ["kon", { kolor: "#8a5230", kolor2: "#2e1f18" }], skad: "Kupiec Jarema, od 8. poziomu", cena: 900 },
  siwek: { nazwa: "Siwek z Północy", ikona: "🐴", tempo: 1.8, siodlo: 1.42, skala: 1.08, wyglad: ["kon", { kolor: "#dcdfe4", kolor2: "#8a94a8", czaprak: "#2f5a7a" }], skad: "Kupiec Jarema, po Smoczej twierdzy", cena: 5000, po: "twierdza" },
  jelen: { nazwa: "Duch lasu", ikona: "🦌", tempo: 1.85, siodlo: 1.4, skala: 1.06, wyglad: ["kon", { kolor: "#8a7350", kolor2: "#e8dcc0", poroze: "#d8c8a0", czaprak: "#3a5a34" }], skad: "Znajdź 12 sekretów w świecie", warunek: (p) => Object.keys(p.sekrety).length >= 12 },
  wilk: { nazwa: "Biały wilk", ikona: "🐺", tempo: 1.95, siodlo: 1.3, skala: 1.75, wyglad: ["czworonog", { wilk: true, kolor: "#dfe8f0", brzuch: "#ffffff", pysk: "#f4f8fb", ogon: "#dfe8f0", oczy: "#5fc8ff" }], skad: "Oszczędź białego wilka w wątku tropicielki", warunek: (p) => p.decyzje.wilkZyje },
  skorpion: { nazwa: "Pancerny skorpion", ikona: "🦂", tempo: 1.9, siodlo: 1.05, skala: 1.7, wyglad: null, skad: "Pokonaj pierwszego tytana", warunek: (p) => Object.keys(p.tytani || {}).length > 0 || Object.keys(p.relikwie || {}).length > 0 },
  smok: { nazwa: "Popiołek, młody smok", ikona: "🐉", tempo: 2.15, siodlo: 1.62, skala: 1.02, wyglad: ["smok", { kolor: "#c8502e", kolor2: "#ffd08a", kolce: "#3a2420", oczy: "#ffe45a", skrzydla: 1 }], skad: "Przygarnij pisklę i dojdź do 45. poziomu", warunek: (p) => p.decyzje.piskle === "przygarniete" && p.poziom >= 45 },
  gwiezdny: { nazwa: "Gwiezdny rumak", ikona: "🌟", tempo: 2.25, siodlo: 1.42, skala: 1.12, wyglad: ["kon", { kolor: "#3a4490", kolor2: "#ffe89a", swieci: true, rog: true, czaprak: "#c8a03a", oczy: "#ffffff" }], skad: "Zapal wszystkie 17 imion na niebie", warunek: (p) => p.wspomnienia.length >= 17 },
};
WIERZCHOWCE.skorpion.wyglad = WYGLADY.skorpionica;
let siedziNa = null; // { id, model }
const maWierzchowca = (id) => postac.stajnia.includes(id);
function sprawdzStajnie() {
  for (const [id, w] of Object.entries(WIERZCHOWCE)) if (!maWierzchowca(id) && w.warunek?.(postac)) dajWierzchowca(id);
}
function dajWierzchowca(id) {
  // Nowy trafia do stajni, a gracz dalej jeździ na tym, którego wybrał. Sam wybiera się tylko pierwszy.
  const zostaje = maWierzchowca(postac.wierzchowiec);
  postac.stajnia.push(id); if (!zostaje) postac.wierzchowiec = id;
  oglos(`${WIERZCHOWCE[id].ikona} ${WIERZCHOWCE[id].nazwa}`, zostaje ? `Nowy wierzchowiec czeka w stajni. Wybierzesz go w oknie mapy (${nazwaKlawisza("KeyM")}).` : `Nowy wierzchowiec! Wsiadasz i zsiadasz klawiszem ${nazwaKlawisza("KeyV")}.`);
  zagrajDzwiek("zwyciestwo");
}
function wsiadz() {
  if (siedziNa) return zsiadz();
  if (!postac.stajnia.length) return dziennik("Nie masz jeszcze wierzchowca. Pierwszego sprzedaje kupiec Jarema (od 8. poziomu).", "#ffd8a0");
  if (miejsce.rodzaj !== "kraina") return dziennik("Tu nie ma miejsca na jazdę.", "#ffd8a0");
  if (bohater.wWalce || bohater.martwy || lowienie) return;
  const id = maWierzchowca(postac.wierzchowiec) ? postac.wierzchowiec : postac.stajnia[0], w = WIERZCHOWCE[id];
  siedziNa = { id, w, model: zbudujModel("wierzchowiec-" + id, w.wyglad, w.skala) };
  scena.add(siedziNa.model.grupa);
  rozprysnij(bohater.x, bohater.y + 0.5, bohater.z, "dym", 12); zagrajDzwiek("wsiada");
}
function zsiadz() { if (!siedziNa) return; scena.remove(siedziNa.model.grupa); siedziNa = null; if (bohater) bohater.model.srodek.rotation.set(0, 0, 0); }
const tempoJazdy = () => (siedziNa ? siedziNa.w.tempo : 1.25);
// Wołane po ruchu bohatera: ustawia zwierzę pod jeźdźcem i sadza go okrakiem.
function ruszWierzchowca() {
  if (!siedziNa) return;
  if (miejsce.rodzaj !== "kraina" || bohater.martwy || bohater.wWalce || bohater.atak >= 0 || bohater.przewrot >= 0) return zsiadz();
  posadzNaKoniu(bohater.model, siedziNa, bohater.idzie, czasGry);
  if (bohater.idzie > 0.6 && Math.random() < 0.25) czastka(bohater.x + (Math.random() - 0.5) * 0.6, bohater.y + 0.1, bohater.z + (Math.random() - 0.5) * 0.6, 0, 0.8, 0, siedziNa.w.wyglad[1].swieci ? "#ffe89a" : "#a89878", 0.5, 1);
}
// Także dla znajomych ze wspólnej gry. siedzi: { w, model }.
function posadzNaKoniu(jezdziec, siedzi, idzie, t) {
  const g = jezdziec.grupa, m = siedzi.model, c1 = jezdziec.czesci;
  m.grupa.position.copy(g.position); m.grupa.rotation.y = g.rotation.y;
  ruszModel(m, { t, idzie: idzie * 0.9, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
  g.position.y += siedzi.w.siodlo - 0.62 + Math.sin((m.chod?.faza || 0) + 0.6) * 0.07 * idzie;
  if (c1.lydkaL) {
    c1.nogaL.rotation.set(-1.0, 0, 0.62); c1.nogaP.rotation.set(-1.0, 0, -0.62); c1.lydkaL.rotation.x = c1.lydkaP.rotation.x = 1.15;
    c1.korpus.rotation.x = 0.05 + idzie * 0.12; c1.spodnica?.scale.set(1.5, 0.7, 1.5);
    c1.rekaL.rotation.set(-0.7, 0, 0.05); c1.rekaP.rotation.set(-0.7, 0, -0.05);
  }
}
const kafleStajni = () => el("div", "", "kafle", Object.entries(WIERZCHOWCE).map(([id, w]) => { const mam = maWierzchowca(id); return el("div", "", "kafel" + (mam ? " mam" : ""), [el("strong", `${w.ikona} ${mam ? w.nazwa : "???"}`), el("small", mam ? `Szybkość +${Math.round((w.tempo / 1.25 - 1) * 100)}%` : w.skad), mam ? guzik(postac.wierzchowiec === id ? "Wybrany" : "Wybierz", () => { postac.wierzchowiec = id; zsiadz(); zapiszGre(); odswiezOkno(); }, postac.wierzchowiec === id) : null]); }));
// Dla kupca: przyciski z końmi, których jeszcze nie ma w stajni.
const konieNaSprzedaz = () => Object.entries(WIERZCHOWCE).filter(([id, w]) => w.cena && !maWierzchowca(id) && postac.poziom >= 8 && (!w.po || przeszedl(w.po)));
