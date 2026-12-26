// Zadania sołtysa prowadzą przez całą opowieść. Każda strefa ma trzy: polowanie, Odłamki Głosu i loch.

const KRAINY = { poludnie: "☀️ Południe", polnoc: "❄️ Północ", zaswiaty: "🌌 Zaświaty", gwiazdy: "🌠 Gwiazdy" };
const KLUCZ_KRAINY = { polnoc: "twierdza", zaswiaty: "tron", gwiazdy: "pustka" }; // loch, którego ukończenie otwiera krainę
const MIASTA = { poludnie: "Rozdroże", polnoc: "Ostatni Ogień", zaswiaty: "Przystań Dusz", gwiazdy: "Latarnia" };
const krainaLochu = (id) => LOCHY[id].kraina || "poludnie";
const krainaOtwarta = (kraina) => !KLUCZ_KRAINY[kraina] || przeszedl(KLUCZ_KRAINY[kraina]);
const strefyKrainy = (kraina) => Object.keys(LOCHY).filter((id) => krainaLochu(id) === kraina);
// Zwykli mieszkańcy strefy, od najsłabszego.
const mieszkancy = (id) => [...new Set(LOCHY[id].pokoje.slice(0, -1).flat().filter((x) => x !== "skarb"))].sort((x, y) => PRZECIWNICY[x].doswiadczenie - PRZECIWNICY[y].doswiadczenie);
const bossLochu = (id) => LOCHY[id].pokoje.at(-1);

const ZADANIA = Object.keys(LOCHY).flatMap((id) => {
  const l = LOCHY[id], [slaby, sredni] = mieszkancy(id), boss = PRZECIWNICY[bossLochu(id)].nazwa;
  return [
    { id: id + "-1", strefa: id, nazwa: `${l.nazwa}: pierwsze kroki`, tekst: `${l.wstep} Oczyść okolicę, zanim ktoś jeszcze zginie.`, cele: [{ typ: "wrog", co: slaby, ile: 10 }, { typ: "wrog", co: sredni, ile: 6 }] },
    { id: id + "-2", strefa: id, nazwa: `${l.nazwa}: Odłamek Głosu`, tekst: `Z nieba spadają Odłamki Głosu i budzą potwory. Póki leżą w ziemi, strefa „${l.nazwa}” się nie uspokoi. Rozbij je.`, cele: [{ typ: "odlamek", co: id, ile: 2 }] },
    { id: id + "-3", strefa: id, nazwa: `${l.nazwa}: serce lochu`, tekst: `Brama do lochu stoi w głębi strefy. Na końcu czeka ${boss}. Wejdź tam i skończ z tym.`, koniec: l.final || "Król Ciszy milknie na zawsze. W tej ciszy po raz pierwszy słychać własne kroki.", cele: [{ typ: "loch", co: id, ile: 1 }], rzadkie: true },
  ];
});
const nazwaCelu = (c2) => (c2.typ === "wrog" ? PRZECIWNICY[c2.co].nazwa : c2.typ === "odlamek" ? "Odłamki Głosu" : c2.typ === "dowolny" ? "Wrogowie: " + LOCHY[c2.co].nazwa : `Ukończ loch: ${LOCHY[c2.co].nazwa}`);

const obecneZadanie = () => ZADANIA[postac.zadanie];
const zadaniePrzyjete = () => Boolean(postac.postep.id);
const zadanieGotowe = () => zadaniePrzyjete() && obecneZadanie().cele.every((c2, i) => postac.postep.ile[i] >= c2.ile);
const przyjmijZadanie = () => { const z = obecneZadanie(); postac.postep = { id: z.id, ile: z.cele.map((c2) => (c2.typ === "loch" && postac.ukonczone[c2.co] ? 1 : 0)) }; };

function nagrodaZadania(z) {
  const p = poziomLochu(z.strefa);
  return { doswiadczenie: Math.round(progPoziomu(p) * (z.rzadkie ? 1.2 : 0.6)), zloto: Math.round(40 + p * 14) * (z.rzadkie ? 2 : 1) };
}
function oddajZadanie() {
  const z = obecneZadanie(), n = nagrodaZadania(z);
  postac.zloto += n.zloto;
  postac.mikstury += 2;
  const p = losowyLup(poziomLochu(z.strefa), z.strefa, z.rzadkie ? "rzadki" : "solidny");
  postac.plecak.push(p);
  postac.zadanie++;
  postac.postep = {};
  return { ...n, przedmiot: p };
}

// Zlecenia tropicielki można robić bez końca.
function noweZlecenie() {
  const mozliwe = Object.keys(LOCHY).filter((id) => krainaOtwarta(krainaLochu(id)) && poziomLochu(id) <= postac.poziom + 3);
  if (!mozliwe.length) mozliwe.push("krypta");
  const id = mozliwe.slice(-2)[losuj(0, Math.min(1, mozliwe.length - 1))];
  postac.zlecenie = { cel: { typ: "dowolny", co: id, ile: 20 }, ile: 0 };
}
const nagrodaZlecenia = () => ({ doswiadczenie: Math.round(progPoziomu(Math.max(poziomLochu(postac.zlecenie.cel.co), postac.poziom - 6)) * 0.35), zloto: 60 + postac.poziom * 16 });

// Wywoływane po zabiciu wroga, rozbiciu odłamka i ukończeniu lochu.
function odnotuj(typ, co, strefa) {
  let zmiana = false;
  if (zadaniePrzyjete()) obecneZadanie().cele.forEach((c2, i) => {
    if (c2.typ === typ && c2.co === co && postac.postep.ile[i] < c2.ile) { postac.postep.ile[i]++; zmiana = true; }
  });
  const z = postac.zlecenie;
  if (typ === "wrog" && z && z.cel.co === strefa && z.ile < z.cel.ile) { z.ile++; zmiana = true; }
  if (zmiana) {
    if (zadanieGotowe()) oglos("Zadanie wykonane", "Wróć po nagrodę do sołtys Bogny w mieście.");
    odswiezZadania();
  }
}
