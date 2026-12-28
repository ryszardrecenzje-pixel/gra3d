// Loch tygodnia: co poniedziałek inny loch i trzy odmienione zasady, takie same dla wszystkich. Gra się własną postacią.
// wyprawa.tydzien: { id: poniedziałek, zasady: [id], poziom, czas }. konto.tydzien: najlepszy wynik { id, punkty, ukonczony }.

const TYDZIEN = { odPoziomu: 6, sila: 1.05, punkty: { pietro: 200, zycie: 200, czas: 900 } };
// zla: utrudnia. wplyw: premie z zasady.js. cecha: dostaje ją każdy wróg. atak i zycie: mnożniki wrogów. Resztę obsługują walka.js, labirynt.js i zagadki.js.
const ZASADY_TYGODNIA = {
  wybuchy: { zla: true, ikona: "💣", nazwa: "Wybuchowi", opis: "Każdy pokonany wróg wybucha. Odsuń się!", cecha: "msciwy" },
  susza: { zla: true, ikona: "🚱", nazwa: "Susza", opis: "Mikstury nie działają, ale wrogowie zostawiają podwójny łup" },
  szklo: { zla: true, ikona: "🔮", nazwa: "Szklany świat", opis: "Ty i wrogowie zadajecie o 60% więcej obrażeń", wplyw: { obrazenia: 0.6 }, atak: 1.6 },
  burza: { zla: true, ikona: "🌩️", nazwa: "Burza pod ziemią", opis: "Co kilka sekund obok ciebie uderza piorun" },
  ciemnosc: { zla: true, ikona: "🌑", nazwa: "Gęsta ciemność", opis: "Widzisz tylko połowę tego, co zwykle" },
  olbrzymy: { zla: true, ikona: "🗿", nazwa: "Olbrzymy", opis: "Wrogowie mają o 50% więcej życia, ale lepsze znaleziska", zycie: 1.5, wplyw: { zdobycz: 0.4 } },
  tartak: { zla: true, ikona: "⚙️", nazwa: "Tartak", opis: "W korytarzach wszędzie jeżdżą piły" },
  uczta: { ikona: "🍖", nazwa: "Uczta", opis: "Każdy pokonany wróg leczy 5% życia", wplyw: { leczenieProc: 0.05 } },
  hojnosc: { ikona: "🎁", nazwa: "Hojne niebo", opis: "Zaczynasz z dwoma darami" },
  furia: { ikona: "🎯", nazwa: "Bystre oko", opis: "Szansa na krytyk +20%", wplyw: { krytyk: 0.2 } },
  zapal: { ikona: "⚡", nazwa: "Nadmiar sił", opis: "Energia +60", wplyw: { energia: 60 } },
};
STROJE.tygodniowa = { dzial: "plaszcz", nazwa: "Siedmiu dni", kolor: "#3f8f9a", tydzien: true };
const odmienioneZasady = () => wyprawa?.tydzien || wyprawa?.wieza || null; // Wieża Mistrzów korzysta z części tych samych zasad
const zasadaTygodnia = (id) => Boolean(odmienioneZasady()?.zasady.includes(id));
const mnoznikTygodnia = (pole) => (odmienioneZasady()?.zasady || []).reduce((s, id) => s * (ZASADY_TYGODNIA[id]?.[pole] || 1), 1);
ZRODLA_PREMII.push((dodaj) => { for (const id of odmienioneZasady()?.zasady || []) if (ZASADY_TYGODNIA[id]?.wplyw) dodaj(ZASADY_TYGODNIA[id].wplyw); });

function planTygodnia(id = tydzienDaty()) { return zZiarnem("loch tygodnia " + id, () => {
  const wez = (zla, ile) => { const l = Object.keys(ZASADY_TYGODNIA).filter((x) => Boolean(ZASADY_TYGODNIA[x].zla) === zla), w = []; while (w.length < ile) w.push(...l.splice(Math.floor(Math.random() * l.length), 1)); return w; };
  return { id, loch: losowy(Object.keys(LOCHY)), ziarno: losuj(1, 9999), zasady: [...wez(true, 2), ...wez(false, 1)] };
}); }
const wynikTygodnia = () => { const id = tydzienDaty(); return konto.tydzien?.id === id ? konto.tydzien : { id, punkty: 0, ukonczony: false }; };
const punktyTygodnia = (pietra, czas, zycie, calosc) => pietra * TYDZIEN.punkty.pietro + (calosc ? Math.round(TYDZIEN.punkty.zycie * zycie) + Math.max(0, TYDZIEN.punkty.czas - Math.round(czas)) : 0);

function ruszNaTydzien() {
  const { loch, ziarno, zasady, id } = planTygodnia(), dary = zasady.includes("hojnosc") ? zZiarnem("dary " + id, () => [0, 1].map(() => losowy(Object.keys(DARY).filter((x) => DARY[x].jakosc === "rzadki")))) : [];
  zamknijOkno();
  zacznijWyprawe({ loch, rozmiar: 0, ziarno, dary, tydzien: { id, zasady, poziom: postac.poziom, czas: 0 } });
  oglos("🌀 Loch tygodnia", zasady.map((x) => `${ZASADY_TYGODNIA[x].ikona} ${ZASADY_TYGODNIA[x].nazwa}`).join("  "));
}
function ruszTydzien(dt) {
  const t = odmienioneZasady();
  if (!t || wyprawa.stan !== "walka" || bohater.martwy) return;
  if (wyprawa.tydzien) t.czas += dt;
  if (!zasadaTygodnia("burza") || (t.piorun = (t.piorun ?? 4) - dt) > 0) return;
  t.piorun = 4.5;
  const w = { nazwa: "Piorun", sila: liczbyWroga(mieszkancy(wyprawa.loch)[1], t.poziom, "sredni", 1).atak, wsciekly: 1, martwy: 1, x: bohater.x, z: bohater.z };
  for (let i = 0; i < 2; i++) { const a = Math.random() * 6.3, d = i * (2.5 + Math.random() * 3); ostrzez(w, { ksztalt: "kolo", x: bohater.x + Math.cos(a) * d, z: bohater.z + Math.sin(a) * d, r: 2.1, czas: 1.2, sila: 1.5, styl: "swiatlo" }); }
}
// Po każdym pokonanym piętrze zapisuje wynik, a po bossie daje nagrodę: dużą raz w tygodniu.
function pietroTygodnia(ostatnie) {
  const t = wyprawa.tydzien, dawniej = wynikTygodnia(), punkty = punktyTygodnia(wyprawa.komnata + 1, t.czas, bohater.zycie / maksZycie(), ostatnie), ten = t.id === dawniej.id;
  if (ten) { konto.tydzien = { id: t.id, punkty: Math.max(punkty, dawniej.punkty), ukonczony: dawniej.ukonczony || ostatnie }; zapiszKonto(); }
  if (!ostatnie) return;
  zapiszDucha(punkty);
  const pierwszy = ten && !dawniej.ukonczony, p = miejsce.plan.wy, gdzie = { x: p[0], z: p[1] + 3 };
  dajDoswiadczenie(progPoziomu() * (pierwszy ? 0.6 : 0.15));
  if (pierwszy) {
    polozLup(gdzie, { sprzet: losowyLup(t.poziom, wyprawa.loch, "legendarny", 1) }); polozLup(gdzie, { sprzet: losowyLup(t.poziom, wyprawa.loch, "epicki", 1) }); polozLup(gdzie, { material: "esencja", ile: 6 });
    dajStroj("tygodniowa");
  }
  sezonowo("loch"); zagrajDzwiek("zwyciestwo"); sprawdzOsiagniecia(); zapiszGre();
  oglos("🌀 Loch tygodnia ukończony!", `${liczba(punkty)} pkt${punkty > dawniej.punkty ? ". To twój najlepszy wynik!" : ""}`);
}
function kafleTygodnia() {
  const { loch, zasady } = planTygodnia(), w = wynikTygodnia(), { punkty: p } = TYDZIEN;
  if (postac.poziom < TYDZIEN.odPoziomu) return [el("p", `🔒 Loch tygodnia otwiera się od ${TYDZIEN.odPoziomu}. poziomu.`, "ostrzezenie")];
  return [el("p", `W tym tygodniu: ${LOCHY[loch].nazwa}, 5 pięter. Wrogowie mają twój poziom, a zasady są odmienione. W poniedziałek przyjdą nowe.`),
    el("div", "", "kafle", zasady.map((id) => { const z = ZASADY_TYGODNIA[id]; return el("div", "", "kafel" + (z.zla ? "" : " mam"), [el("strong", `${z.ikona} ${z.nazwa}`), el("small", z.opis)]); })),
    el("p", `Punkty: ${p.pietro} za piętro, a po bossie do ${p.zycie} za życie i do ${p.czas} za czas.`, "ciche"),
    el("p", `Twój wynik: ${liczba(w.punkty)} pkt. ${w.ukonczony ? "Nagroda tygodnia już odebrana, ale wynik można poprawić." : `Pierwsze ukończenie: legendarny i epicki przedmiot, esencja ×6 oraz peleryna „${STROJE.tygodniowa.nazwa}”.`}`, "nagroda"),
    el("p", opisDuchow(), "ciche"), guzik(ustawienia.bezDuchow ? "Pokaż duchy" : "Ukryj duchy", () => { ustawienia.bezDuchow = !ustawienia.bezDuchow; zapiszKonto(); rozmowaWrozbita(); }),
    guzik("Zejdź do lochu tygodnia", ruszNaTydzien, false, "glowny")];
}
