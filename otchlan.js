// Otchłań: loch bez końca, otwarty po pokonaniu smoka. Co 5 pięter boss, a po nim utrudnienie do wyboru.
// wyprawa.otchlan: { utrudnienia: [], doWyboru: null albo [id, id] }. postac.rekordOtchlani: najgłębsze piętro.

const OTCHLAN = { coIleBoss: 5, start: 16, coPietro: 2, skrot: 0.6, zdobycz: 0.15 }; // start i coPietro: poziom wrogów
const otchlanOtwarta = () => przeszedl("twierdza");
const pietro = () => wyprawa.komnata + 1;

// wplyw: kary postaci (rodzaje premii z zasady.js). zycie i atak: mnożniki wrogów.
const UTRUDNIENIA = {
  twardzi: { ikona: "🪨", nazwa: "Kamienne ciała", opis: "Wrogowie mają 20% więcej życia", zycie: 1.2 },
  silni: { ikona: "💢", nazwa: "Żądza krwi", opis: "Wrogowie biją o 15% mocniej", atak: 1.15 },
  mgla: { ikona: "🌫️", nazwa: "Gęsta mgła", opis: "Trafiasz o 7% rzadziej", wplyw: { celnosc: -0.07 } },
  zmeczenie: { ikona: "🥱", nazwa: "Zmęczenie", opis: "Masz o 15 mniej energii", wplyw: { energia: -15 } },
  kruchosc: { ikona: "💔", nazwa: "Kruchość", opis: "Masz o 10% mniej życia", wplyw: { zycieProc: -0.1 } },
  rdza: { ikona: "🟤", nazwa: "Rdza", opis: "Otrzymujesz o 7% więcej obrażeń", wplyw: { pancerz: -0.07 } },
};
// Po dobrym wyniku można ominąć najłatwiejsze piętra, ale z tyloma utrudnieniami, ilu bossów się minęło.
const pierwszePietro = () => Math.floor(postac.rekordOtchlani * OTCHLAN.skrot / OTCHLAN.coIleBoss) * OTCHLAN.coIleBoss + 1;
const lochPietra = (p) => { const lista = Object.keys(LOCHY); return lista[Math.floor((p - 1) / OTCHLAN.coIleBoss) * 5 % lista.length]; };
ZRODLA_PREMII.push((dodaj) => {
  for (const id of wyprawa?.otchlan?.utrudnienia || []) dodaj({ zdobycz: OTCHLAN.zdobycz, ...UTRUDNIENIA[id].wplyw });
  if (wyprawa?.wyzwanie) { dodaj(UTRUDNIENIA[wyprawa.wyzwanie.plan.utrudnienie].wplyw || {}); dodaj(ULATWIENIA[wyprawa.wyzwanie.plan.ulatwienie].wplyw); }
});

function wejdzDoOtchlani(od = 1) {
  zamknijOkno();
  zacznijWyprawe({ loch: lochPietra(od), rozmiar: 0, komnata: od - 1, otchlan: { utrudnienia: Array.from({ length: Math.floor((od - 1) / OTCHLAN.coIleBoss) }, () => losowy(Object.keys(UTRUDNIENIA))), doWyboru: null } });
  oglos("Otchłań", od > 1 ? `Schodzisz od razu na piętro ${od}.` : "Schody prowadzą w dół i nie widać ich końca.");
}
function trescOtchlani() {
  const p = pietro(), lochy = Object.keys(LOCHY), zwykli = lochy.flatMap(mieszkancy);
  if (p % OTCHLAN.coIleBoss === 0) return { boss: bossLochu(losowy(lochy)) };
  return { skrzynia: p % OTCHLAN.coIleBoss === 3, ids: Array.from({ length: Math.min(7, 3 + losuj(0, 1) + Math.floor(p / 12)) }, () => losowy(zwykli)) };
}
function koniecPietra() {
  const p = pietro();
  pietroDoRankingu(p);
  if (p > postac.rekordOtchlani) { postac.rekordOtchlani = p; if (p % 5 === 0) dziennik(`Nowy rekord Otchłani: piętro ${p}!`, "#ffd86a"); sprawdzOsiagniecia(); }
  if (p % OTCHLAN.coIleBoss) return;
  ulecz(maksZycie() * 0.5);
  postac.mikstury++;
  const lista = Object.keys(UTRUDNIENIA), pierwsze = losowy(lista);
  wyprawa.otchlan.doWyboru = [pierwsze, losowy(lista.filter((x) => x !== pierwsze))];
  zapiszGre();
  if (!automat) poCzasie(1.2, () => { if (wyprawa?.otchlan?.doWyboru) rozmowaUtrudnienia(); });
}
function nalozUtrudnienie(id) {
  wyprawa.otchlan.utrudnienia.push(id);
  wyprawa.otchlan.doWyboru = null;
  przeliczPostac();
  dziennik(`Otchłań nakłada na ciebie: ${UTRUDNIENIA[id].ikona} ${UTRUDNIENIA[id].nazwa}`, "#d0a8ff");
}
function rozmowaUtrudnienia() {
  pokazRozmowe(`Piętro ${pietro()} za tobą`, ["Znajdujesz miksturę i chwilę spokoju. Otchłań pozwala wybrać, czym utrudni ci dalszą drogę. Każde utrudnienie daje też lepsze znaleziska (+15%).", el("p", "Jeśli zamkniesz okno bez wyboru, Otchłań zdecyduje przy zejściu. Wyjść możesz z okna Mapa (M).", "ciche")],
    wyprawa.otchlan.doWyboru.map((id) => [`${UTRUDNIENIA[id].ikona} ${UTRUDNIENIA[id].nazwa}: ${UTRUDNIENIA[id].opis}`, () => { nalozUtrudnienie(id); zamknijOkno(); }]));
}
// Mnożniki siły wrogów z utrudnień w Otchłani i w wyzwaniu dnia.
const mnoznikWrogow = (pole) => (wyprawa?.otchlan?.utrudnienia || (wyprawa?.wyzwanie ? [wyprawa.wyzwanie.plan.utrudnienie] : [])).reduce((s, id) => s * (UTRUDNIENIA[id][pole] || 1), 1);
