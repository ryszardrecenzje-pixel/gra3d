// Księga gości: znajomy w odwiedzinach widzi trofea i ogród, zostawia wpis i serce. Bez serwera, przez łącze wspólnej gry.
// postac.dom.ksiega: { wpisy: [{ imie, tekst, kiedy }], serca: [imiona] }.

const KSIEGA = { wpisow: 30, wyslij: 6, znakow: 80, gotowe: ["Pięknie tu!", "Zazdroszczę trofeów.", "Wpadnę znowu!"] };
const ksiegaDomu = (d = (odlozonaPostac || postac).dom) => (d.ksiega ||= { wpisy: [], serca: [] });
const skrocWpis = (t) => [...czystyTekst(t)].slice(0, KSIEGA.znakow).join("");
let zostawioneSerca = new Set(); // numery osób, którym już posłano serce w tej grze

// Dopisek do opisu domu wysyłanego gościom.
function opisKsiegi(d) {
  const k = ksiegaDomu(d);
  return { k: k.wpisy.slice(-KSIEGA.wyslij).map((w) => [w.imie, w.tekst]), l: k.serca.length, t: odlozonaPostac ? [] : trofeaDomu(), g: d.grzadki.filter(Boolean).map((g) => g.co) };
}
function sprawdzKsiege(d) {
  const lista = (x, ile) => (Array.isArray(x) ? x.slice(0, ile) : []);
  return {
    wpisy: lista(d.k, KSIEGA.wyslij).filter(Array.isArray).map(([imie, tekst]) => ({ imie: czystyTekst(imie).slice(0, 24), tekst: skrocWpis(tekst) })).filter((w) => w.imie && w.tekst),
    ileSerc: Number.isInteger(d.l) ? ogranicz(d.l, 0, 9999) : 0,
    trofea: lista(d.t, 12).filter((id) => typeof id === "string" && Object.hasOwn(PRZECIWNICY, id)), rosliny: lista(d.g, 10).filter((id) => typeof id === "string" && Object.hasOwn(ROSLINY, id)),
  };
}
function przyjmijWpis(o, d) {
  const dom1 = (odlozonaPostac || postac).dom, k = ksiegaDomu(dom1), tekst = skrocWpis(d.t), dzis1 = dzisiaj();
  if (!dom1.stopien) return;
  if (d.s === 1 && !k.serca.includes(o.imie) && k.serca.length < 500) { k.serca.push(o.imie); dziennik(`❤️ ${o.imie} lubi twój dom.`, "#ffb8c8"); }
  // Jedna osoba ma jeden wpis dziennie: nowy zastępuje poprzedni.
  if (tekst) { k.wpisy = [...k.wpisy.filter((w) => w.imie !== o.imie || w.kiedy !== dzis1), { imie: o.imie, tekst, kiedy: dzis1 }].slice(-KSIEGA.wpisow); dziennik(`📖 ${o.imie} zostawia wpis w księdze gości.`, "#ffd86a"); }
  if (wGrze) zapiszGre();
  pokazZmianyGosciom();
}
function otworzKsiege() {
  const u = miejsce.cudzy, k = u ? u.dom.ksiega : ksiegaDomu(), serc = u ? k.ileSerc : k.serca.length;
  const wpisy = [...k.wpisy].reverse().map((w) => el("li", "", "", [el("strong", w.imie + ": "), el("span", w.tekst)]));
  const trofea = u ? k.trofea : trofeaDomu(), rosliny = u ? k.rosliny : postac.dom.grzadki.filter(Boolean).map((g) => g.co);
  const tresc = [el("p", `❤️ ${serc}`, "nagroda"), el("p", trofea.length ? `Trofea: ${trofea.map((id) => PRZECIWNICY[id].nazwa).join(", ")}.` : "Ściana na trofea jeszcze czeka."),
    el("p", rosliny.length ? `W ogrodzie: ${[...new Set(rosliny)].map((id) => ROSLINY[id].nazwa).join(", ")}.` : "Grządki odpoczywają."), ...opisKolekcji(u ? u.dom.kolekcja || [0, 0, 0] : mojaKolekcja()), el("h3", "Wpisy"), wpisy.length ? el("ul", "", "cele", wpisy) : el("p", u ? "Jeszcze nikt nic nie napisał." : "Zaproś znajomych: we wspólnej grze mogą odwiedzić twój dom i coś tu zostawić.", "ciche")];
  if (!u) return pokazRozmowe("Księga gości", tresc, []);
  const pole = el("input"); pole.type = "text"; pole.maxLength = KSIEGA.znakow; pole.placeholder = "Napisz coś miłego"; pole.setAttribute("aria-label", "Wpis do księgi gości");
  pole.onkeydown = (z) => z.stopPropagation();
  const wpisz = (t) => { if (!skrocWpis(t)) return; napiszDo(u.nr, { co: "wpis", t: skrocWpis(t) }); dziennik("📖 Wpis zostaje w księdze.", "#ffd86a"); zamknijOkno(); };
  const serce = guzik(zostawioneSerca.has(u.nr) ? "❤️ Lubisz ten dom" : "🤍 Podoba mi się", () => { zostawioneSerca.add(u.nr); napiszDo(u.nr, { co: "wpis", s: 1 }); zamknijOkno(); }, zostawioneSerca.has(u.nr));
  pokazRozmowe(`Dom gracza ${u.imie}`, [...tresc, el("div", "", "rzad", [serce, ...KSIEGA.gotowe.map((t) => guzik(t, () => wpisz(t)))]), el("div", "", "rzad", [pole, guzik("Wpisz", () => wpisz(pole.value))])], []);
}
