// Wyjątkowe przedmioty: legendarny i mityczny sprzęt nie wypada przypadkiem ani nie leży na straganie. Daje go wielki wyczyn albo najlepsza kuźnia.
// postac.wyczyny: { klucz: 1 }, wyczyny już nagrodzone legendą (Nowa gra plus je zeruje). postac.mityczne: { id: 1 }, odebrane nagrody mityczne, na zawsze.

const jestWyjatkowy = (jakosc) => jakosc === "legendarny" || jakosc === "mityczny";

// Jakość nagrody za wyczyn: legenda tylko za pierwszym razem, potem przedmiot epicki.
function zaWyczyn(klucz) {
  const w = postac.wyczyny ||= {};
  if (w[klucz]) return "epicki";
  w[klucz] = 1;
  return "legendarny";
}
const ileWyczynow = (poczatek) => Object.keys(postac.wyczyny || {}).filter((k) => k.startsWith(poczatek + "-")).length;

// ---------- Kucie ----------

// Czego trzeba, żeby wykuć taki sprzęt: [opis, czy jest]. Poziomu rzemiosła pilnuje osobno JAKOSCI_WYROBU.
const WYMOGI_KUCIA = { legendarny: { kuznia: 4 }, mityczny: { kuznia: 5, arcymistrz: true } };
const wymogiKucia = (jakosc) => {
  const w = WYMOGI_KUCIA[jakosc];
  return !w ? [] : [[`${KUZNIA.stopnie[w.kuznia - 1].nazwa} przy domu`, stopienKuzni() >= w.kuznia], [`poziom rzemiosła ${JAKOSCI_WYROBU[jakosc]}`, poziomRzemiosla() >= JAKOSCI_WYROBU[jakosc]], ...(w.arcymistrz ? [["umiejętność Arcymistrz", Boolean(postac.umiejetnosci["rz-arcymistrz"])]] : [])];
};
const umieWykuc = (jakosc) => wymogiKucia(jakosc).every(([, jest]) => jest);
// Jakość, gdy praca uda się lepiej niż zwykle. Wyjątkowy sprzęt i tu wymaga najlepszej kuźni.
function jakoscArcydziela(jakosc) {
  const lepsza = KOLEJNOSC_JAKOSCI[Math.min(KOLEJNOSC_JAKOSCI.length - 1, KOLEJNOSC_JAKOSCI.indexOf(jakosc) + 1)];
  return jestWyjatkowy(lepsza) && !(jakoscTu(lepsza) && umieWykuc(lepsza)) ? jakosc : lepsza;
}
function opisWymogowKucia() {
  const brak = Object.keys(WYMOGI_KUCIA).filter((j) => !jakoscTu(j) || !umieWykuc(j));
  return brak.length ? el("div", "", "kafel wymogi", [el("strong", "✨ Wyjątkowy sprzęt"), ...brak.map((j) => el("small", "", "", [el("span", `${JAKOSCI[j].nazwa}: `, "wymog-nazwa"), ...wymogiKucia(j).flatMap(([t, jest], i) => [i ? ", " : "", el("span", `${jest ? "✔" : "✖"} ${t}`, jest ? "stac" : "brak")])])),
    miejsceKucia === "kowal" ? el("small", "Kowal Dobromir kuje najwyżej epicki sprzęt. Wyjątkowy powstaje we własnej kuźni.", "ciche") : null]) : null;
}

// ---------- Nagrody mityczne ----------

const NAGRODY_MITYCZNE = {
  wieza: { ikona: "🗼", nazwa: "Przejdź 50 pięter Wieży Mistrzów", stan: (p) => [PIETRA_WIEZY.filter((_, i) => p.wieza?.[i + 1]).length, 50] },
  tajni: { ikona: "🗝️", nazwa: "Pokonaj wszystkich ukrytych bossów", stan: (p) => { const l = Object.values(LOCHY).filter((x) => x.tajny); return [l.filter((x) => p.bestiariusz?.[x.tajny.boss]).length, l.length]; } },
  tytani: { ikona: "👣", nazwa: "Pokonaj każdego tytana", stan: (p) => { const l = Object.keys(TYTANI); return [l.filter((id) => p.tytani?.[id]).length, l.length]; } },
  krainy: { ikona: "🧭", nazwa: "Odkryj wszystkie krainy w 100%", stan: (p) => { const l = Object.keys(BESTIE); return [l.filter((k) => p.odkrycia?.[k + "/p100"]).length, l.length]; } },
};
// Woła to sprawdzOsiagniecia. Przedmiot trafia prosto do plecaka, nawet pełnego.
function dajMityczne() {
  for (const [id, n] of Object.entries(NAGRODY_MITYCZNE)) {
    const [mam, z] = n.stan(postac);
    if (postac.mityczne?.[id] || mam < z) continue;
    (postac.mityczne ||= {})[id] = 1;
    const p = losowyLup(postac.poziom, null, "mityczny", 1);
    postac.plecak.push(p); dziennik(`Znajdujesz: ${tytulPrzedmiotu(p)}`, BARWY_JAKOSCI.mityczny);
    oglos(`✹ Mityczny przedmiot: ${wzor(p).nazwa}`, `${n.nazwa}: zrobione!`); zagrajDzwiek("zwyciestwo"); zapiszGre();
  }
}

// ---------- Spis w oknie osiągnięć ----------

// [ikona, za co, ile razy już było, ile razy można]. Bez liczb: nagroda wraca co tydzień albo co sezon.
function zrodlaLegend() {
  const kr = Object.keys(BESTIE), o = (co) => kr.filter((k) => postac.odkrycia?.[`${k}/${co}`]).length, tajni = Object.values(LOCHY).filter((l) => l.tajny).length;
  return [
    ["🗝️", "Pierwsze zwycięstwo z ukrytym bossem lochu", ileWyczynow("tajny"), tajni], ["🗿", "Pierwszy powalony kolos w krainie", kr.filter((k) => postac.kolosy?.[k]).length, kr.length],
    ["🐾", "Pierwsza legendarna bestia krainy", o("bestia"), kr.length], ["🔐", "Skarbiec ruin na cztery klucze", o("ruina"), kr.length], ["🧭", "Kraina odkryta w 100%", o("p100"), kr.length],
    ["🗼", "Co dziesiąte piętro Wieży Mistrzów", [10, 20, 30, 40, 50].filter((n) => postac.wieza?.[n]).length, 5], ["🗡️", "Wróg osobisty o sile 3 lub większej, raz na każdą siłę", ileWyczynow("nemezis"), NEMEZIS.maks - 2],
    ["🤝", "Zakład z trzema utrudnieniami, raz w każdym wariancie lochu", ileWyczynow("zaklad"), ROZMIARY.length], ["🤺", "Zwycięstwo w ostatnim spotkaniu z rywalem", ileWyczynow("rywal"), 1], ["🚩", "Najwyższy stopień u jednej ze stron", ileWyczynow("strona"), 1],
    ["😈", "Co dziesiąty stopień Koszmaru"], ["🥾", "Co dwudziesty szlak dnia"], ["🌀", "Loch tygodnia, raz w tygodniu"], ["🐉", "Rajd, raz w tygodniu w każdej krainie"], ["🎁", "Piętnasty próg nagród sezonu"],
  ];
}
function spisWyjatkowych() {
  if (!postac || odlozonaPostac) return [];
  const kafel = (ikona, nazwa, mam, z) => el("div", "", "kafel" + (z && mam >= z ? " mam" : ""), [el("strong", `${ikona} ${nazwa}`), z ? el("small", `${Math.min(mam, z)} z ${z}`) : el("small", "Można powtarzać", "nagroda")]);
  return [el("h3", "★ Skąd wziąć legendarny sprzęt"), el("p", "Legendarny i mityczny sprzęt nie wypada przypadkiem. Zdobywasz go za wielkie wyczyny albo kujesz we własnej kuźni.", "ciche"), el("div", "", "kafle", zrodlaLegend().map((x) => kafel(...x))),
    el("h3", "✹ Skąd wziąć mityczny sprzęt"), el("div", "", "kafle", Object.entries(NAGRODY_MITYCZNE).map(([, n]) => kafel(n.ikona, n.nazwa, ...n.stan(postac)))), el("h3", "⚒️ Wyjątkowy sprzęt z własnej kuźni"),
    el("div", "", "kafle", Object.keys(WYMOGI_KUCIA).map((j) => el("div", "", "kafel" + (umieWykuc(j) ? " mam" : ""), [el("strong", `${JAKOSCI[j].nazwa} sprzęt`), ...wymogiKucia(j).map(([t, jest]) => el("small", `${jest ? "✔" : "✖"} ${t}`, jest ? "stac" : "brak"))]))), el("h3", "🏆 Osiągnięcia")];
}
