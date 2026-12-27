// Nagrody za powrót: siedem dni po kolei. Opuszczony dzień niczego nie zeruje, kalendarz po prostu czeka.
// konto.powroty: { dzien: data ostatniej nagrody, ile: ile nagród już odebrano }.

const NAGRODY_POWROTU = [
  { ikona: "💰", opis: () => `${liczba(zlotoPowrotu())} złota`, daj: () => { postac.zloto += zlotoPowrotu(); } },
  { ikona: "❤️", opis: () => "Mikstury: 3 życia i 2 energii", daj: () => { postac.mikstury += 3; postac.miksturyEnergii += 2; } },
  { ikona: "🔷", opis: () => "Kryształy ×10", daj: () => dodajMaterial("krysztal", 10) },
  { ikona: "✨", opis: () => "Esencja ×6", daj: () => dodajMaterial("esencja", 6) },
  { ikona: "💰", opis: () => `${liczba(zlotoPowrotu() * 2)} złota`, daj: () => { postac.zloto += zlotoPowrotu() * 2; } },
  { ikona: "💎", opis: () => "Serce lochu ×3", daj: () => dodajMaterial("serce", 3) },
  { ikona: "🎁", opis: () => "Epicki przedmiot", sprzet: true, daj: () => { const p = losowyLup(postac.poziom, null, "epicki"); postac.plecak.push(p); dziennik(`Znajdujesz: ${tytulPrzedmiotu(p)}`, BARWY_JAKOSCI[p.jakosc]); } },
];
const zlotoPowrotu = () => 60 + postac.poziom * 25;
const powroty = () => konto.powroty || { dzien: "", ile: 0 };
const czekaPowrot = () => !odlozonaPostac && powroty().dzien < dzisiaj();
function odbierzPowrot() {
  if (!czekaPowrot()) return;
  const { ile } = powroty(), n = NAGRODY_POWROTU[ile % 7];
  if (n.sprzet && plecakPelny()) return dziennik("Najpierw zrób miejsce w plecaku.", "#ff9a8a");
  n.daj();
  konto.powroty = { dzien: dzisiaj(), ile: ile + 1 };
  for (const [id, s] of Object.entries(STROJE)) if (s.powrot && ile + 1 >= s.powrot * 7) dajStroj(id);
  zapiszKonto(); zapiszGre(); zagrajDzwiek("zwyciestwo");
  if (okno) odswiezOkno();
}
function kaflePowrotu() {
  const { ile } = powroty(), czeka = czekaPowrot(), tu = ile % 7, odebrane = !czeka && tu === 0 && ile ? 7 : tu;
  return [el("h3", "Nagroda za dziś"), el("p", "Każdego dnia, w którym grasz, czeka następna nagroda. Opuszczone dni niczego nie zerują."),
    el("div", "", "tydzien", NAGRODY_POWROTU.map((n, i) => el("div", "", "kafel" + (i < odebrane ? " mam" : czeka && i === tu ? " dzis" : ""), [el("small", `Dzień ${i + 1}`), el("span", i < odebrane ? "✔" : n.ikona, "znak"), el("small", n.opis())]))),
    guzik(czeka ? "Odbierz nagrodę" : "Następna nagroda jutro", odbierzPowrot, !czeka, "glowny")];
}
