// Drzewko umiejętności: kto na kim rośnie i gałązki, które ulepszają poznane ciosy. Rysowanie jest w drzewko.js.
// Pień drogi to jej umiejętności bierne, konary to ciosy, a korona to szczyty. Z każdego poznanego ciosu wyrastają cztery gałązki:
// dwie rozwijane (moc i tempo) oraz para owoców do wyboru. Ich id to "<cios>~moc", "~tempo", "~a" i "~b" (zapisy je pamiętają, nie zmieniaj).

const GALAZKI = { moc: 0.08, tempo: 0.06, tempoWsparcia: 0.04, pien: 2, konar: 3, owoc: 2 }; // pien, konar i owoc: jaki poziom poprzedniej umiejętności otwiera następną

// Owoce ciosów. zmien dostaje kopię ciosu, moze mówi, do których ciosów owoc pasuje. Kolejność w OWOCE_EFEKTU: co najlepiej pasuje do wyglądu ciosu.
const wiecej = (pole, ile) => (c1) => { c1[pole] = Math.round(((c1[pole] || 0) + ile) * 1000) / 1000; };
const OWOCE = {
  rana: { ikona: "🩸", nazwa: "Otwarta rana", opis: "Zadaje też 50% ataku rozłożone w czasie", moze: (c1) => c1.mnoznik, zmien: wiecej("trucizna", 0.5) },
  ogluszenie: { ikona: "💫", nazwa: "Oszołomienie", opis: "Na krótko ogłusza trafionych", moze: (c1) => c1.mnoznik && !c1.ogluszenie, zmien: wiecej("ogluszenie", 0.5) },
  kruchosc: { ikona: "🎯", nazwa: "Odsłonięcie", opis: "Trafieni przez 2 tury dostają +15% obrażeń", moze: (c1) => c1.mnoznik && !c1.kruchosc, zmien: (c1) => { c1.kruchosc = { ile: 0.15, tury: 2 }; } },
  odlamki: { ikona: "💥", nazwa: "Odłamki", opis: "Połowa obrażeń trafia też wrogów obok", moze: (c1) => c1.mnoznik && !c1.rozprysk, zmien: wiecej("rozprysk", 0.5) },
  dobicie: { ikona: "☠️", nazwa: "Dobicie", opis: "Podwójne obrażenia, gdy wróg ma mało życia", moze: (c1) => c1.mnoznik && !c1.egzekucja && !c1.rozprysk, zmien: (c1) => { c1.egzekucja = true; } },
  seria: { ikona: "⚔️", nazwa: "Jeszcze jeden", opis: "O jedno uderzenie więcej", moze: (c1) => c1.mnoznik && c1.uderzenia >= 3, zmien: wiecej("uderzenia", 1) },
  zycie: { ikona: "💗", nazwa: "Drugi oddech", opis: "Leczy 5% życia", moze: () => true, zmien: wiecej("leczenie", 0.05) },
  oslona: { ikona: "🛡️", nazwa: "Osłona", opis: "Daje tarczę na 8% życia", moze: () => true, zmien: wiecej("tarcza", 0.08) },
};
const OWOCE_EFEKTU = {
  ogien: ["rana", "odlamki"], wybuch: ["rana", "odlamki"], lod: ["ogluszenie", "kruchosc"], mrok: ["zycie", "kruchosc"], dusze: ["zycie", "kruchosc"], krew: ["zycie", "rana"], trucizna: ["kruchosc", "zycie"],
  swiatlo: ["zycie", "oslona"], tarcza: ["oslona", "zycie"], egzekucja: ["dobicie", "rana"], strzala: ["odlamki", "kruchosc"], gwiazdy: ["ogluszenie", "oslona"], blyskawica: ["ogluszenie", "odlamki"], dym: ["kruchosc", "dobicie"],
};
const ZAWSZE_OWOCE = ["seria", "rana", "odlamki", "ogluszenie", "kruchosc", "dobicie", "zycie", "oslona"];

const maDzialanie = (c1) => c1.mnoznik || c1.leczenie || c1.tarcza || c1.wzmocnienie;
function galazkiCiosu(u, nr) {
  const c1 = u.cios, g = [], wspolne = { ulepsza: u, poziom: u.poziom }, nazwa = c1.mnoznik ? "Cięższy cios" : "Mocniejsze działanie", tempo = c1.mnoznik ? GALAZKI.tempo : GALAZKI.tempoWsparcia, ile = (x) => Math.round(x * 100) + "%";
  if (maDzialanie(c1)) g.push({ ...wspolne, id: u.id + "~moc", ikona: "💪", nazwa, opis: c1.mnoznik ? `Obrażenia tego ciosu +${ile(GALAZKI.moc)}` : `Działa mocniej o ${ile(GALAZKI.moc)}`, maks: 3, wymaga: 1,
    zmien: (k, n) => { const x = 1 + GALAZKI.moc * n; if (k.mnoznik) k.mnoznik *= x; else { if (k.leczenie) k.leczenie *= x; if (k.tarcza) k.tarcza *= x; if (k.wzmocnienie) k.wzmocnienie = { ...k.wzmocnienie, premie: Object.fromEntries(Object.entries(k.wzmocnienie.premie).map(([id, w]) => [id, w > 0 ? w * x : w])) }; } } });
  g.push({ ...wspolne, id: u.id + "~tempo", ikona: "⏱️", nazwa: "Szybszy powrót", opis: `Odnowienie i koszt mniejsze o ${ile(tempo)}`, maks: 3, wymaga: 1,
    zmien: (k, n) => { k.odnowienie = Math.max(1, k.odnowienie * (1 - tempo * n)); k.energia = Math.round(k.energia * (1 - tempo * n)); } });
  // Co drugi cios zaczyna od innego owocu, żeby drogi z jednym żywiołem nie były jednakowe.
  const pasuja = [...new Set([...(OWOCE_EFEKTU[c1.efekt] || []), ...ZAWSZE_OWOCE])].filter((o) => OWOCE[o].moze(c1)), para = [pasuja[0], pasuja[1 + nr % Math.max(1, Math.min(3, pasuja.length - 1))]];
  para.forEach((o, i) => { const { ikona, nazwa: n, opis, zmien } = OWOCE[o]; g.push({ ...wspolne, id: `${u.id}~${"ab"[i]}`, ikona, nazwa: n, opis, maks: 1, wymaga: GALAZKI.owoc, wybor: "owoc-" + u.id, zmien }); });
  return g;
}
// Cios po ulepszeniach z gałązek. Niczego nie zmienia w danych drzewka.
function ulepszonyCios(u) {
  if (!u.galazki?.some(mamUmiejetnosc)) return u.cios;
  const k = { ...u.cios };
  for (const g of u.galazki) if (mamUmiejetnosc(g)) g.zmien(k, mamUmiejetnosc(g));
  return k;
}

// ---------- Budowa drzewa ----------

// Każda umiejętność dostaje rodzice (wystarczy jedna z nich) i miejsce, czyli gdzie rośnie na rysunku.
function posadzDroge(lista) {
  const zwykle = lista.filter((u) => !u.poziom), pien = zwykle.filter((u) => !u.cios), konary = zwykle.filter((u) => u.cios), szczyty = lista.filter((u) => u.poziom), ostatni = pien.at(-1), nowe = [];
  pien.forEach((u, i) => Object.assign(u, { rodzice: i ? [pien[i - 1]] : [], wymaga: GALAZKI.pien, miejsce: { typ: "pien", nr: i } }));
  konary.forEach((u, i) => Object.assign(u, { rodzice: [pien[Math.min(i, pien.length - 1)]], wymaga: GALAZKI.konar, miejsce: { typ: "konar", nr: Math.min(i, pien.length - 1), bok: i % 2 ? 1 : -1 } }));
  szczyty.forEach((u, i) => Object.assign(u, { rodzice: i < 2 ? [ostatni] : i === 2 ? szczyty.slice(0, 2) : [szczyty[2]], wymaga: 1, miejsce: { typ: "korona", nr: i, bok: [-1, 1, 0, -1, 1][i] } }));
  lista.filter((u) => u.cios).forEach((u, nr) => {
    u.galazki = galazkiCiosu(u, nr);
    const rozwijane = u.galazki.filter((g) => !g.wybor);
    for (const g of u.galazki) { g.rodzice = g.wybor ? rozwijane : [u]; g.miejsce = { typ: "galazka", id: g.id.split("~")[1], bok: u.miejsce.bok }; }
    nowe.push(...u.galazki);
  });
  // Na końcu listy, bo gotowe postacie (wyzwanie dnia, potyczki) rozwijają drogę po kolei.
  lista.push(...nowe);
}
// Drogi bez ciosów: każdy dział to osobny konar prosto z pnia, a warsztat rośnie prosto w górę.
function posadzDzialy(lista) {
  const dzialy = [...new Set(lista.map((u) => u.dzial))];
  for (const u of lista) { const w = lista.filter((x) => x.dzial === u.dzial), i = w.indexOf(u), d = dzialy.indexOf(u.dzial); Object.assign(u, { rodzice: i ? [w[i - 1]] : [], miejsce: dzialy.length === 1 ? { typ: "pien", nr: i } : { typ: "dzial", nr: d, i, bok: d % 2 ? 1 : -1 } }); }
}
for (const drogi of Object.values(UMIEJETNOSCI)) { drogi.slice(0, 4).forEach((d) => posadzDroge(d.lista)); posadzDzialy(drogi[4].lista); }
for (const d of DROGI_WSPOLNE) posadzDzialy(d.lista);

const poziomOtwarcia = (u, rodzic) => Math.min(u.wymaga || 1, rodzic.maks);
const drogaOtwarta = (u) => !u.rodzice.length || u.rodzice.some((r) => mamUmiejetnosc(r) >= poziomOtwarcia(u, r));
