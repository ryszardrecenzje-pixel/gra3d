// Wędkarstwo: gatunki ryb każdej krainy, spis z trwałymi premiami, ławica dnia, niespodzianki na haczyku i ryby w kuchni Jagny.
// Samo zarzucanie i holowanie jest w zbieractwo.js. postac.ryby: { [gatunek]: rekord w cm }, postac.rybyDzien: dzień ostatniego oddanego zamówienia.

const WEDKARSTWO = {
  krol: 0.03, krolWLawicy: 0.12, nocna: 0.45,        // szanse na gatunek
  skrzynka: 0.06, potwor: 0.05, potworOd: 8,         // niespodzianki po udanym połowie, potwór od tego poziomu postaci
  premiaGatunku: { zycieProc: 0.005 }, premiaKrainy: { obrazenia: 0.01, zdobycz: 0.03 },
  zamowienie: 5,
};
// Cztery gatunki w krainie: dwa zwykłe, jeden nocny i król. ryb: na ile zwykłych ryb wystarcza w kuchni.
const RODZAJE_RYB = [{ ryb: 1, cm: [12, 40] }, { ryb: 1, cm: [18, 55] }, { ryb: 2, cm: [35, 80], kiedy: "Bierze tylko nocą" }, { ryb: 5, cm: [110, 190], kiedy: "Rzadki. Najłatwiej o niego w ławicy" }];
const GATUNKI = {
  poludnie: ["Karaś złotobrzuchy", "Szczupak trzcinowy", "Sum księżycowy", "Król Karpi"],
  polnoc: ["Pstrąg lodowy", "Sielawa śnieżna", "Miętus zorzowy", "Król Pstrągów"],
  zaswiaty: ["Płotka bez cienia", "Okoń szeptun", "Węgorz widmowy", "Król Umarłych Wód"],
  gwiazdy: ["Iskrownik", "Lin mgławicowy", "Kometa ogoniasta", "Król Gwiezdnych Ryb"],
  glebia: ["Skalar koralowy", "Flądra perłowa", "Świecik głębinowy", "Król Raf"],
  wyspy: ["Obłocznica", "Płoć wiatrówka", "Piorunnik nocny", "Król Chmur"],
};
const idRyby = (kraina, nr) => `${kraina}${nr}`;
const poznaneRyby = (kraina) => GATUNKI[kraina].filter((_, nr) => postac.ryby?.[idRyby(kraina, nr)]).length;
ZRODLA_PREMII.push((dodaj) => {
  for (const k of Object.keys(GATUNKI)) { const ile = poznaneRyby(k); if (ile) dodaj(WEDKARSTWO.premiaGatunku, ile); if (ile === GATUNKI[k].length) dodaj(WEDKARSTWO.premiaKrainy); }
});

// Codziennie w innym stawie: ryby biorą szybciej, dają dwa razy więcej i łatwiej tam o króla.
function lawica() {
  if (miejsce.rodzaj !== "kraina" || !miejsce.stawy?.length) return null;
  const data = dzisiaj();
  if (miejsce.lawica?.data !== data) miejsce.lawica = { data, staw: zZiarnem(`lawica ${miejsce.kraina} ${data}`, () => miejsce.stawy[Math.floor(Math.random() * miejsce.stawy.length)]) };
  return miejsce.lawica.staw;
}
function losujGatunek(staw) {
  const r = Math.random(), krol = staw === lawica() ? WEDKARSTWO.krolWLawicy : WEDKARSTWO.krol;
  if (r < krol) return 3;
  return pora() === "noc" && Math.random() < WEDKARSTWO.nocna ? 2 : losuj(0, 1);
}
// Plusk w ławicy widać z daleka.
function pluskajLawice(dt) {
  const q = lawica();
  if (!q || odleglosc(q, bohater) > 45 || Math.random() > dt * 2.5) return;
  const a = Math.random() * 6.3, d = Math.random() * q.r * 0.7;
  rozprysnij(q.x + Math.cos(a) * d, q.poziom + 0.1, q.z + Math.sin(a) * d, "lod", 7, 3);
}

// Udany połów. l: stan łowienia ze zbieractwo.js.
function zlowiono(l) {
  const kraina = miejsce.kraina, r = RODZAJE_RYB[l.gatunek], id = idRyby(kraina, l.gatunek), nazwa = GATUNKI[kraina][l.gatunek], nowy = !postac.ryby[id];
  const cm = losuj(...r.cm) + postac.zbieractwo.poziom, rekord = !nowy && cm > postac.ryby[id], ile = r.ryb * (l.staw === lawica() ? 2 : 1);
  postac.ryby[id] = Math.max(cm, postac.ryby[id] || 0);
  dodajMaterial("ryba", ile); if (l.zlota) dodajMaterial("zlotaRyba", 1);
  wprawaZbieracza(l.zlota || l.gatunek > 1 ? 5 : 2);
  postac.licznik.ryby = (postac.licznik.ryby || 0) + 1; postac.licznik.ryba = Math.max(cm, postac.licznik.ryba || 0); sezonowo("ryba");
  zagrajDzwiek("skrzynia"); koniecLowienia(`🐟 ${nazwa}, ${cm} cm${rekord ? ", rekord!" : ""}`);
  dziennik(`🐟 Ryba +${ile}${l.zlota ? ", 🐠 Złota rybka +1" : ""}`);
  if (nowy) {
    przeliczPostac(); zagrajDzwiek("awans");
    const cala = poznaneRyby(kraina) === GATUNKI[kraina].length;
    oglos(cala ? "🎣 Komplet ryb tej krainy!" : `🎣 Nowy gatunek: ${nazwa}`, `Na stałe: ${opisRodzajow(cala ? { ...WEDKARSTWO.premiaGatunku, ...WEDKARSTWO.premiaKrainy } : WEDKARSTWO.premiaGatunku)}`);
  }
  niespodzianka(l);
  sprawdzOsiagniecia(); zapiszGre();
}
function niespodzianka(l) {
  const r = Math.random(), brzeg = { x: bohater.x, z: bohater.z }, { skrzynka, potwor, potworOd } = WEDKARSTWO;
  if (r < 0.08) { if (!postac.mapaSkarbu) { zagrajDzwiek("wspomnienie"); znajdzMapeSkarbu("W brzuchu ryby była zwinięta mapa!"); } }
  else if (r < 0.08 + skrzynka) {
    polozLup(brzeg, { zloto: 40 + postac.poziom * 12 }); polozLup(brzeg, { sprzet: losowyLup(postac.poziom, null, "solidny") });
    dziennik("🧰 Haczyk wyciągnął z dna starą skrzynkę!", "#ffd86a");
  } else if (r < 0.08 + skrzynka + potwor && postac.poziom >= potworOd && !podopieczny) wynurzPotwora(l.staw);
}
function wynurzPotwora(staw) {
  const s = miejsce.strefy.reduce((q, y) => (odleglosc(y, bohater) < odleglosc(q, bohater) ? y : q)), id = losowy(mieszkancy(s.id)), kat = katDo(staw, bohater) + 0.5, d = staw.r + 1;
  const w = dodajWroga(id, staw.x + Math.sin(kat) * d, staw.z + Math.cos(kat) * d, postac.poziom, { rodzaj: "elita" });
  w.nazwa = `${PRZECIWNICY[id].nazwa} z głębin`; w.zeStawu = true;
  wypchnij(w, 0.6); rozprysnij(w.x, staw.poziom + 0.3, w.z, "lod", 50, 8); wstrzasnij(0.35); zagrajDzwiek("plusk");
  rozzlosc(w, bohater); oglos("🌊 Coś wielkiego na haczyku!", "To nie jest ryba. Pilnuje za to niezłego skarbu.");
}
function lupyZeStawu(w) {
  polozLup(w, { material: "zlotaRyba", ile: 1 }); polozLup(w, { zloto: 80 + w.poziom * 20 }); polozLup(w, { sprzet: losowyLup(w.poziom, null, "rzadki") });
}

// ---------- Kuchnia i zamówienie dnia ----------

Object.assign(POSILKI, {
  wedzonaRyba: { ikona: "🐟", nazwa: "Wędzona ryba", opis: "Życie +12% i pancerz +5%", premie: { zycieProc: 0.12, pancerz: 0.05 }, koszt: { ryba: 5, ziele: 3 } },
  szaszlykRybny: { ikona: "🍢", nazwa: "Szaszłyk rybny", opis: "Obrażenia +9% i szansa na trafienie krytyczne +3%", premie: { obrazenia: 0.09, krytyk: 0.03 }, koszt: { ryba: 8, ziele: 4 } },
  krolewskiPolmisek: { ikona: "👑", nazwa: "Królewski półmisek", opis: "Obrażenia +12%, życie +15% i zdobycz +20%", premie: { obrazenia: 0.12, zycieProc: 0.15, zdobycz: 0.2 }, koszt: { ryba: 15, zlotaRyba: 1, ziele: 6 } },
});
const nagrodaZaRyby = () => ({ doswiadczenie: Math.round(progPoziomu(postac.poziom) * 0.2), zloto: Math.round(50 + postac.poziom * 14) });
function rozmowaRyb() {
  const n = nagrodaZaRyby(), ile = WEDKARSTWO.zamowienie, mam = postac.materialy.ryba || 0, oddane = postac.rybyDzien === dzisiaj(), teraz = postac.wypite.find((w) => jestPosilkiem(w.id));
  const oddaj = () => {
    if ((postac.materialy.ryba || 0) < ile || postac.rybyDzien === dzisiaj()) return;
    postac.materialy.ryba -= ile; postac.rybyDzien = dzisiaj(); postac.zloto += n.zloto; postac.mikstury += 2;
    zagrajDzwiek("zwyciestwo"); dajDoswiadczenie(n.doswiadczenie); zapiszGre(); rozmowaRyb();
  };
  pokazRozmowe("🎣 Ryby u Jagny", ["„Ty łowisz, ja smażę. Ości na pół.”",
    el("h3", "Zamówienie na dziś"), el("p", oddane ? "Oddane. Jutro karczma znów będzie głodna." : `Przynieś ryby: ${Math.min(mam, ile)} z ${ile}. Nagroda: ${opisNagrody(n)} i 2 mikstury życia.`, oddane ? "ciche" : "nagroda"),
    el("h3", "Jagna usmaży"), el("p", teraz ? `Działa: ${POSILKI[teraz.id].nazwa.toLowerCase()}, jeszcze ${Math.ceil(teraz.zostalo / 60)} min.` : "Danie działa 10 minut. Ugotowane we własnym domu działa 20 minut.", "ciche"),
    el("div", "", "kafle", ["wedzonaRyba", "szaszlykRybny", "krolewskiPolmisek"].map((id) => { const x = POSILKI[id]; return kafelPrzepisu(`${x.ikona} ${x.nazwa}`, x.opis, x.koszt, 0, [guzik("Zamów i zjedz", () => { if (!maMaterialy(x.koszt)) return; zaplac(x.koszt); zjedz(id); rozmowaRyb(); }, !maMaterialy(x.koszt), "glowny")], teraz?.id === id); })),
    el("h3", "Spis ryb"), ...spisRyb()],
  [["Oddaj zamówienie", oddaj, oddane || mam < ile], ["Wróć do karczmy", rozmowaKarczma]]);
}

// ---------- Spis i mapa ----------

function spisRyb() {
  const krainy = Object.keys(GATUNKI), razem = krainy.reduce((s, k) => s + poznaneRyby(k), 0);
  return [el("p", `Złowione gatunki: ${razem} z ${krainy.length * RODZAJE_RYB.length}. Każdy daje na stałe: ${opisRodzajow(WEDKARSTWO.premiaGatunku)}, a komplet krainy: ${opisRodzajow(WEDKARSTWO.premiaKrainy)}.`),
    ...krainy.map((k) => {
      const d = el("details", "", "", [el("summary", `${KRAINY[k]}: ${poznaneRyby(k)} z ${GATUNKI[k].length}`), el("div", "", "kafle", GATUNKI[k].map((nazwa, nr) => {
        const cm = postac.ryby[idRyby(k, nr)], r = RODZAJE_RYB[nr];
        return el("div", "", "kafel" + (cm ? " mam" : ""), [el("strong", cm ? `${nr === 3 ? "👑" : "🐟"} ${nazwa}` : "❔ Nieznana ryba"), el("small", cm ? `Rekord: ${cm} cm` : r.kiedy || "Bierze o każdej porze")]);
      }))]);
      d.open = k === miejsce.kraina;
      return d;
    })];
}
const opisWod = () => el("p", `🎣 Niebieskie koła to stawy, w których złowisz ryby (${miejsce.stawy.length}). Złota obwódka to dzisiejsza ławica: ryby biorą szybciej, dają dwa razy więcej i łatwiej o króla. Gatunki tej krainy: ${poznaneRyby(miejsce.kraina)} z ${GATUNKI[miejsce.kraina].length}.`);
function rysujWodyNaMapie(p, X, Z, skala, opisy) {
  const wLawicy = odlozonaPostac ? null : lawica();
  for (const q of miejsce.stawy || []) {
    const r = Math.max(opisy ? 7 : 4, (q.r + 2.5) * skala);
    p.beginPath(); p.arc(X(q.x), Z(q.z), r, 0, 7);
    p.fillStyle = "#3f9fe8"; p.fill();
    p.strokeStyle = q === wLawicy ? "#ffd24a" : "#d4f0ff"; p.lineWidth = q === wLawicy ? 3 : 1.5; p.stroke();
    if (opisy) podpis(p, "🎣", X(q.x), Z(q.z) + 5, "#ffffff", 14);
    if (q === wLawicy) { if (opisy) etykieta(X(q.x), Z(q.z) + r + 9, [["Ławica", "#ffd24a", 12]], 3); else podpis(p, "🐟", X(q.x), Z(q.z) + 4, "#ffd24a", 11); }
  }
}
