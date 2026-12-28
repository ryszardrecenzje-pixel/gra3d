// Wątki towarzyszy: krótkie historie w karczmie, zapisane jak wątki mieszkańców (WATKI). Pole towarzysz: od którego jego poziomu.
// Wybór na końcu zmienia jego umiejętność na stałe (WYBORY_DRUZYNY według postac.decyzje).

Object.assign(WATKI, {
  wilk: { nazwa: "Obroża", od: 6, towarzysz: 3, etapy: [
    { tekst: "Wilk kładzie ci na bucie starą obrożę. Jest za mała na niego, ale pachnie domem. Patrzy na drzwi, potem na ciebie, potem znowu na drzwi.", cele: [slady("jaskinia", "Ślady szczenięcia", ["Odciski małych łap i jednego ludzkiego buta. Szły obok siebie.", "Miska z wydrapanym imieniem: „Wicher”. Wilk trąca ją nosem i siada.", "Kamienny kopczyk, a na nim druga taka sama obroża. Ktoś został tu na zawsze i nie był sam."])] },
    { tekst: "Przy kopczyku czeka wataha. Nie warczą. Największy wilk robi krok w tył i zostawia puste miejsce na czele.", wybor: [["Idź, Wicher. Ale wracaj.", "wilkWataha", 4, "Wilk biegnie, zatacza krąg i wraca. Od tej nocy nie poluje już sam. Gdy zawyje, coś odpowiada mu z lasu."], ["Zostań, Wicher. Tu jest twój dom.", "wilkDom", 4, "Wilk zakopuje obie obroże obok siebie. Potem idzie dokładnie pół kroku za tobą i już nigdy dalej."]] },
  ] },
  giermek: { nazwa: "Prawdziwy rycerz", od: 8, towarzysz: 3, etapy: [
    { tekst: "Chciałbym zostać rycerzem. Prawdziwym, nie takim od noszenia tarczy. W świątyni leżą kartki z Kodeksu, ale wiatr je rozwiał. Pomożesz mi je zebrać?", cele: [zbierz("swiatynia", 5, "Kartka Kodeksu", "✉️")] },
    { tekst: "Przeczytałem całość. Ostatnia strona mówi, że rycerz to ten, kto pierwszy wchodzi i ostatni wychodzi. A na marginesie ktoś dopisał: „Albo ten, kto zszywa pozostałych”. Kim mam być?", wybor: [["Klęknij. Pasuję cię na rycerza.", "giermekRycerz", 5, "Wstaje wyższy, choć nikt nie wie jak. Następnego dnia pierwszy raz idzie przodem. Nadal nosi twoją tarczę, na wszelki wypadek."], ["Bądź tym z marginesu.", "giermekMedyk", 5, "Długo milczy, a potem uśmiecha się z ulgą. „Tak naprawdę boję się koni” mówi i idzie gotować bandaże."]] },
  ] },
  duszek: { nazwa: "Czyjeś imię", od: 12, towarzysz: 3, etapy: [
    { tekst: "Miałem imię. Pamiętam, że było krótkie i że ktoś wołał je przez okno. Reszta uciekła. Poszukasz ze mną?", cele: [slady("krypta", "Zatarte imiona", ["Płyta bez napisu. Duszek przechodzi przez nią dwa razy i kręci głową.", "Dziecięcy konik z drewna. Duszek próbuje go podnieść. Prawie się udaje.", "Na odwrocie nagrobka drobne pismo: „Jaśkowi, który bał się burzy. Mama”. Robi się bardzo cicho."])] },
    { tekst: "Jasiek. Wiesz, że teraz mógłbym pójść dalej? Drzwi są otwarte, widzę okno. Ale tam ktoś poczeka. Ona umie czekać.", wybor: [["Zostań jeszcze trochę, Jasiek.", "duszekZostal", 5, "Świeci jaśniej niż kiedykolwiek. „To ja będę tą burzą” ogłasza i straszy trzy kury."], ["Pomachaj jej. Niech wie, że pamiętasz.", "duszekPomachal", 5, "Macha długo. Ktoś w oknie odmachuje. Od tego dnia, gdy brakuje ci sił, czujesz na karku ciepłą dłoń."]] },
  ] },
  paladynka: { nazwa: "Złamana przysięga", od: 20, towarzysz: 3, etapy: [
    { tekst: "Przysięgałam bronić obozu uciekinierów. Odeszłam, bo rozkaz był inny. Rozkazu nikt już nie pamięta. Oni pamiętają. Chcę tam wrócić, ale nie sama.", cele: [obrona("twierdza", "obóz uciekinierów")] },
    { tekst: "Nikt mnie nie wyklął. Stara kobieta podała mi chleb i powiedziała: „Spóźniłaś się”. Tylko tyle. Mogę złożyć nową przysięgę. Pomóż mi wybrać słowa.", wybor: [["„Nikogo nie zostawię”.", "paladynkaTarcza", 5, "Powtarza to trzy razy, coraz ciszej. Trzeciego razu nie słychać, ale tego dnia przestaje spać w zbroi."], ["„Zło nie zdąży”.", "paladynkaMiecz", 5, "Ostrze zapala się samo, białe i równe. „Teraz to ja się nie spóźnię” mówi."]] },
  ] },
  lotrzyca: { nazwa: "Ostatni dług", od: 20, towarzysz: 3, etapy: [
    { tekst: "Mam dług. Nie w złocie. Ktoś kiedyś wziął na siebie moją winę i siedzi za to w kuźni, przykuty do miecha. Zbierz mi kilka drobiazgów, a resztę zrobię sama.", cele: [zbierz("kuznia", 5, "Ogniwo łańcucha", "🪨")] },
    { tekst: "Wyszedł. Nie podziękował, tylko oddał mi nóż, który mu kiedyś ukradłam. Teraz jesteśmy kwita. Nie wiem, co się robi, gdy się jest kwita.", wybor: [["Zostaw ten nóż w ziemi.", "lotrzycaCzysta", 6, "Zakopuje go bez słowa. Potem, z przyzwyczajenia, kradnie ci jabłko. Potem je oddaje. Potem zjadacie je na pół."], ["Naostrz go. Przyda się.", "lotrzycaNoz", -6, "Ostrzy do rana. Ostrze ma teraz kolor starej krwi i nie wymaga drugiego ciosu."]] },
  ] },
});
// cecha: dodaje do pól towarzysza. premie: działają na gracza, gdy towarzysz idzie w drużynie.
const WYBORY_DRUZYNY = {
  wilkWataha: { kto: "wilk", ikona: "🌲", nazwa: "Przewodnik watahy", opis: "Atak +10%", cecha: { atak: 0.1 } }, wilkDom: { kto: "wilk", ikona: "🏠", nazwa: "Pół kroku za tobą", opis: "Twoja szansa na krytyk +5%", premie: { krytyk: 0.05 } },
  giermekRycerz: { kto: "giermek", ikona: "⚔️", nazwa: "Pasowany", opis: "Atak +12%", cecha: { atak: 0.12 } }, giermekMedyk: { kto: "giermek", ikona: "🩹", nazwa: "Ten z marginesu", opis: "Leczenie +1,8% życia", cecha: { leczenie: 0.018 } },
  duszekZostal: { kto: "duszek", ikona: "🌩️", nazwa: "Mała burza", opis: "Szansa na ogłuszenie +12%", cecha: { ogluszenie: 0.12 } }, duszekPomachal: { kto: "duszek", ikona: "🪟", nazwa: "Ciepła dłoń", opis: "Twoja energia +18", premie: { energia: 18 } },
  paladynkaTarcza: { kto: "paladynka", ikona: "🛡️", nazwa: "Nikogo nie zostawię", opis: "Leczenie +1,2%, twoje życie +6%", cecha: { leczenie: 0.012 }, premie: { zycieProc: 0.06 } }, paladynkaMiecz: { kto: "paladynka", ikona: "🌟", nazwa: "Zło nie zdąży", opis: "Atak +12%", cecha: { atak: 0.12 } },
  lotrzycaCzysta: { kto: "lotrzyca", ikona: "🍎", nazwa: "Kwita", opis: "Lepsze znaleziska +12%", premie: { zdobycz: 0.12 } }, lotrzycaNoz: { kto: "lotrzyca", ikona: "🔪", nazwa: "Stary nóż", opis: "Trucizna: +35% obrażeń", cecha: { zatrucie: 0.35 } },
};
const wyborTowarzysza = (id) => Object.entries(WYBORY_DRUZYNY).find(([d, w]) => w.kto === id && postac.decyzje[d])?.[1] || null;
ZRODLA_PREMII.push((dodaj) => { for (const id of postac.druzyna) { const w = wyborTowarzysza(id); if (w?.premie) dodaj(w.premie); } });
const dajacyWatek = (id) => NPC[id] || TOWARZYSZE[id];
const watekTowarzyszaCzeka = (id) => Boolean(WATKI[id]?.towarzysz && watekOtwarty(id) && (!watekPrzyjety(id) || watekGotowy(id)));
const ktosZDruzynyCzeka = () => Object.keys(TOWARZYSZE).find(watekTowarzyszaCzeka);
// Dopiski na kafelku w karczmie.
function kafelWatku(id) {
  const w = wyborTowarzysza(id), watek = WATKI[id];
  if (w) return [el("small", `${w.ikona} ${w.nazwa}: ${w.opis}`, "nagroda")];
  if (!watek?.towarzysz || !postac.towarzysze[id]) return [];
  if (watekTowarzyszaCzeka(id)) return [guzik(`${watekPrzyjety(id) ? "❓" : "❗"} Posłuchaj: ${watek.nazwa}`, () => { zamknijOkno(); rozmowaWatku({ id, nazwa: TOWARZYSZE[id].nazwa }); }, false, "glowny")];
  if (watekPrzyjety(id)) return [el("small", `📜 ${watek.nazwa}: ${etapWatku(id).cele.map((c2, i) => `${nazwaCelu(c2)} ${postac.watki[id].ile[i] || 0}/${c2.ile}`).join(", ")}`)];
  if (postac.watki[id]?.koniec) return [];
  return [el("small", `Ma historię do opowiedzenia, ale jeszcze ci nie ufa: potrzebny poziom towarzysza ${watek.towarzysz}, a twój ${watek.od}.`, "ciche")];
}
