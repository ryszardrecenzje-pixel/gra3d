// Bossowie świata: po jednym w każdej krainie, pod gołym niebem i o stałych porach. Pory wynikają z zegara, więc są takie same dla wszystkich graczy.
// postac.bossSwiata: klucz ostatniego pokonanego pojawienia, żeby nagroda była raz na pojawienie.

const BOSS_SWIATA = { coIle: 30, trwa: 12, zapowiedz: 5, odPoziomu: 5, sila: 1.15, widzi: 13, szansaStroju: 0.25 }; // minuty; widzi: z ilu metrów zaczyna walkę
// od: o ile minut po pełnej godzinie i po wpół do. Sztuczki tylko takie, które działają poza lochem.
const BOSSOWIE_SWIATA = { poludnie: { id: "wilczyca", od: 0, stroj: "wilcza" }, polnoc: { id: "hrym", od: 8, stroj: "lodowa" }, zaswiaty: { id: "snowidka", od: 15, stroj: "senna" }, gwiazdy: { id: "nowa", od: 23, stroj: "sloneczna" } };
Object.assign(PRZECIWNICY, {
  wilczyca: { slabosc: ["ogien", "ostrze"], odpornosc: ["mrok"], boss: true, sztuczka: "ryk", faza: ["wilkLodowy", "wilkLodowy"], nazwa: "Wilczyca Nowiu", zycie: 180, atak: [11, 16], doswiadczenie: 200, rozmiar: 2.3, lupy: { skora: [8, 10], serce: [2, 2] } },
  hrym: { slabosc: ["ogien", "obuch"], odpornosc: ["lod", "trucizna"], ciezki: true, boss: true, sztuczka: "wodnaOslona", faza: "szal", nazwa: "Hrym, Pan Lodospadów", zycie: 200, atak: [12, 17], doswiadczenie: 200, rozmiar: 1.9, lupy: { ruda: [8, 10], serce: [3, 3] } },
  snowidka: { slabosc: ["swiatlo", "ogien"], odpornosc: ["mrok", "trucizna"], boss: true, sztuczka: "siec", faza: "regeneracja", nazwa: "Snowidka", zycie: 200, atak: [12, 17], doswiadczenie: 200, rozmiar: 1.9, lupy: { krysztal: [8, 10], serce: [3, 3] } },
  nowa: { slabosc: ["mrok", "lod"], odpornosc: ["swiatlo", "ogien"], boss: true, sztuczka: "cofnietyCzas", faza: "szal", nazwa: "Smok Nowej Gwiazdy", zycie: 220, atak: [13, 18], doswiadczenie: 200, rozmiar: 1.9, lupy: { krysztal: [6, 8], ruda: [4, 6], serce: [4, 4] } },
});
Object.assign(WYGLADY, {
  wilczyca: ["czworonog", { wilk: true, kolor: "#2c3150", brzuch: "#c8d4f4", pysk: "#8f9cc8", ogon: "#2c3150", oczy: "#e8f4ff" }],
  hrym: ["golem", { kolor: "#8fc4dc", kolor2: "#5a8fb0", blask: "#e0fbff", koral: "#ffffff", bron: "mlot", metal: "#cfeaf8" }],
  snowidka: ["pajak", { kolor: "#e0c8f0", nogi: "#8a6ab8", oczy: "#ff7ac8", gruby: 9, znak: "#ff9ae0", korona: true, kobieta: true }],
  nowa: ["smok", { kolor: "#e8b84a", kolor2: "#b0702a", brzuch: "#fff4c8", kolce: "#ffffff", oczy: "#7a5aff", skrzydla: 1.15, rogi: 4, runy: "#fffbe0" }],
});
Object.assign(STROJE, {
  wilcza: { dzial: "plaszcz", nazwa: "Futro Nowiu", kolor: "#39406a", boss: "wilczyca" }, lodowa: { dzial: "bron", nazwa: "Wieczny szron", kolor: "#c0f0ff", boss: "hrym" },
  senna: { dzial: "barwa", nazwa: "Senny jedwab", kolor: "#c49ae0", boss: "snowidka" }, sloneczna: { dzial: "bron", nazwa: "Żar gwiazdy", kolor: "#ffd860", boss: "nowa" },
});
for (const { id } of Object.values(BOSSOWIE_SWIATA)) SPIS_WROGOW.set(id, [id, null, true, false, "Bossowie świata"]);
OSIAGNIECIA.lowcaOlbrzymow = { ikona: "🌍", nazwa: "O właściwej porze", opis: "Pokonaj 5 bossów świata", warunek: (p) => (p.licznik.bossowieSwiata || 0) >= 5 };

// Które to pojawienie i kiedy się zaczyna. Po odejściu bossa wskazuje już następne.
function poraBossa(kraina, teraz = Date.now()) {
  const { od } = BOSSOWIE_SWIATA[kraina], m = 60000, okres = BOSS_SWIATA.coIle * m, nr = Math.floor((teraz - od * m) / okres), start = nr * okres + od * m;
  const trwa = teraz < start + BOSS_SWIATA.trwa * m, s = trwa ? start : start + okres;
  return { klucz: `${kraina}-${trwa ? nr : nr + 1}`, start: s, koniec: s + BOSS_SWIATA.trwa * m, trwa };
}
const godzinaBossa = (t) => { const d = new Date(t); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`; };
function miejsceBossa(klucz) {
  if (miejsce.miejsceBossa?.klucz === klucz) return miejsce.miejsceBossa;
  const los = losowanie([...klucz].reduce((s, z) => (s * 31 + z.charCodeAt(0)) >>> 0, 7) % 100000);
  let p = null;
  for (let i = 0; i < 60 && !p; i++) { const q = dzikieMiejsce(los); if (q && Math.min(...miejsce.strefy.map((s) => odlegloscOdDrogi(q[0], q[1], s))) < 32 && (i > 45 || [0, 1, 2, 3, 4, 5].every((k) => wolneMiejsce(q[0] + Math.sin(k) * 5, q[1] + Math.cos(k) * 5, 0.8)))) p = q; }
  p ||= dzikieMiejsce(los) || [0, SWIAT.miasto + 20];
  return (miejsce.miejsceBossa = { klucz, x: p[0], z: p[1] });
}
const bossSwiata = () => wrogowie.find((w) => w.swiatowy);
// Boss, którego pokazuje pasek i słychać w muzyce: ten z lochu albo świata, ale tylko z bliska.
const bossObok = () => wrogowie.find((w) => w.rodzaj === "boss" && !w.martwy && (!w.swiatowy || odleglosc(w, bohater) < 36));

function pilnujBossaSwiata() {
  if (miejsce.rodzaj !== "kraina" || odlozonaPostac || postac.poziom < BOSS_SWIATA.odPoziomu) return;
  const kraina = miejsce.kraina, { klucz, start, koniec, trwa } = poraBossa(kraina), { id, stroj } = BOSSOWIE_SWIATA[kraina], { nazwa } = PRZECIWNICY[id], w = bossSwiata();
  if (w && !w.martwy && w.klucz !== klucz && w.stan === "stoi") { rozprysnij(w.x, w.y + 1, w.z, "mrok", 40); usunWroga(w); return dziennik(`${nazwa} odchodzi. Wróci o ${godzinaBossa(start)}.`); }
  if (postac.bossSwiata === klucz || w) return;
  if (!trwa) {
    const minut = Math.ceil((start - Date.now()) / 60000);
    if (minut <= BOSS_SWIATA.zapowiedz && miejsce.zapowiedziany !== klucz) { miejsce.zapowiedziany = klucz; oglos(`👹 Za ${minut} min: ${nazwa}`, `Miejsce jest już na mapie (${nazwaKlawisza("KeyM")}).`); }
    return;
  }
  const m = miejsceBossa(klucz), poziom = Math.max(postac.poziom, Math.min(...miejsce.strefy.map((s) => s.poziom)));
  if (odleglosc(m, bohater) < 7) return; // nie wyrasta spod nóg
  const b2 = dodajWroga(id, m.x, m.z, poziom, { rodzaj: "boss", sila: BOSS_SWIATA.sila });
  Object.assign(b2, { swiatowy: true, klucz, poSmierci: () => {
    zaproponujPochwale({ tytul: PRZECIWNICY[id].nazwa, opis: "Boss świata pokonany" });
    const pierwszy = !postac.bestiariusz[id] || postac.bestiariusz[id] === 1;
    postac.bossSwiata = klucz; postac.licznik.bossowieSwiata = (postac.licznik.bossowieSwiata || 0) + 1;
    polozLup(b2, { sprzet: losowyLup(poziom, null, "epicki") }); polozLup(b2, { material: "esencja", ile: 6 });
    if (pierwszy || Math.random() < BOSS_SWIATA.szansaStroju) dajStroj(stroj);
    sezonowo("swiat"); zapiszGre();
    oglos(`👹 ${nazwa} pokonany!`.replace("Wilczyca Nowiu pokonany", "Wilczyca Nowiu pokonana").replace("Snowidka pokonany", "Snowidka pokonana"), `Następne spotkanie o ${godzinaBossa(start + BOSS_SWIATA.coIle * 60000)}.`);
  } });
  oglos(`👹 ${nazwa} nadchodzi!`, `Zostanie do ${godzinaBossa(koniec)}. Szukaj znaku 👹 na mapie (${nazwaKlawisza("KeyM")}).`);
  zagrajDzwiek("sztuczka");
}
// Znak na mapie: od zapowiedzi do odejścia albo pokonania.
function znakBossaSwiata() {
  if (miejsce.rodzaj !== "kraina" || odlozonaPostac || postac.poziom < BOSS_SWIATA.odPoziomu) return null;
  const p = poraBossa(miejsce.kraina), w = bossSwiata();
  if (postac.bossSwiata === p.klucz || !p.trwa && p.start - Date.now() > BOSS_SWIATA.zapowiedz * 60000) return null;
  return { ...(w && !w.martwy ? { x: w.x, z: w.z } : miejsceBossa(p.klucz)), opis: p.trwa ? `do ${godzinaBossa(p.koniec)}` : `o ${godzinaBossa(p.start)}` };
}
function kafleBossowSwiata() {
  if (postac.poziom < BOSS_SWIATA.odPoziomu) return [el("p", `Bossowie świata pojawiają się od ${BOSS_SWIATA.odPoziomu}. poziomu.`, "ciche")];
  return [el("p", `Przychodzą co ${BOSS_SWIATA.coIle} minut i zostają ${BOSS_SWIATA.trwa} minut. Nagroda jest raz na każde pojawienie.`), el("div", "", "kafle", zDodatkiem(BOSSOWIE_SWIATA).map((kraina) => {
    const { id } = BOSSOWIE_SWIATA[kraina];
    const p = poraBossa(kraina), zrobiony = postac.bossSwiata === p.klucz, otwarta = krainaOtwarta(kraina);
    return el("div", "", "kafel" + (p.trwa && otwarta && !zrobiony ? " dzis" : ""), [el("strong", otwarta ? `👹 ${PRZECIWNICY[id].nazwa}` : "🔒 Nieznany boss"), el("small", KRAINY[kraina]), el("small", zrobiony ? `Pokonany. Wróci o ${godzinaBossa(p.start + BOSS_SWIATA.coIle * 60000)}` : p.trwa ? `Jest teraz, do ${godzinaBossa(p.koniec)}` : `Przyjdzie o ${godzinaBossa(p.start)}`)]);
  }))];
}
