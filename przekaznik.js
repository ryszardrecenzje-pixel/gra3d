// Zapasowa droga wspólnej gry: gdy sieć nie przepuszcza połączenia bezpośredniego, wiadomości idą przez Realtime Database w Firebase.
// Łącze stąd udaje łącze WebRTC (pewny.send, szybki.send, pc.close), więc wspolna.js używa obu tak samo.
// W bazie: wspolne/{kod}/gospodarz i od, a dla każdego gościa goscie/{uid}: jest oraz doG (do gospodarza) i odG (od gospodarza).
// W środku p to kolejka wiadomości pewnych (odbiorca kasuje przeczytane), a s ostatnie położenie każdej osoby. Reguły: database.rules.json.
// Darmowy limit to około 360 MB pobrań dziennie i 100 osób naraz, dlatego położenia wysyłamy rzadziej i tylko wtedy, gdy coś się zmieniło.

const PRZEKAZNIK = { adres: "https://rpg-game-ec1a7-default-rtdb.europe-west1.firebasedatabase.app", coIle: 125, bezZmian: 4000, biblioteka: ["database", "sha384-bxthWBFbDQRHfmrJ6yGiBoCxx6xSawwY/otNj98pv8kztfxUB2XflWe0n88/0qIv"] };
let bazaPrzekaznika = null;

async function otworzPrzekaznik() {
  if (!firebase.database) await wczytajBiblioteke(...PRZEKAZNIK.biblioteka);
  bazaPrzekaznika ||= firebase.app().database(PRZEKAZNIK.adres);
  bazaPrzekaznika.goOnline();
  return bazaPrzekaznika;
}
// Połączenia są liczone, więc poza wspólną grą zamykamy swoje.
function zamknijPrzekaznik(kod = "") {
  if (!bazaPrzekaznika) return;
  if (kod) bazaPrzekaznika.ref("wspolne/" + kod).remove().catch(() => { /* skasuje się po rozłączeniu */ });
  setTimeout(() => { if (!wspolna) bazaPrzekaznika.goOffline(); }, 1500);
}
// Gospodarz: pokój powstaje dopiero dla pierwszego gościa, który go potrzebuje, i znika sam, gdy gospodarz się rozłączy.
async function przygotujPrzekaznik(kod, uid) {
  const baza = await otworzPrzekaznik(), pokoj = baza.ref("wspolne/" + kod);
  await pokoj.update({ gospodarz: chmura.gracz.uid, od: firebase.database.ServerValue.TIMESTAMP });
  await pokoj.onDisconnect().remove(); // dopiero teraz, bo reguły pozwalają kasować tylko własny, istniejący pokój
  await pokoj.child("goscie/" + uid).remove(); // resztki poprzedniej próby
}
async function laczePrzekaznika(kod, uid, nr, gospodarz) {
  const baza = await otworzPrzekaznik(), wpis = baza.ref(`wspolne/${kod}/goscie/${uid}`), [moje, cudze] = gospodarz ? ["odG", "doG"] : ["doG", "odG"];
  if (!gospodarz) { await wpis.set({ jest: true }); await wpis.onDisconnect().remove(); }
  const l = { uid, nr, zapas: true, otwarte: true, slychac: performance.now(), ile: 0, sekunda: 0 }, nasluch = [], ostatnie = {};
  const sluchaj = (skad, co, zrob) => { const r = wpis.child(skad); r.on(co, zrob, () => rozlacz(l)); nasluch.push(() => r.off(co, zrob)); };
  l.pewny = { readyState: "open", bufferedAmount: 0, send: (tekst) => { wpis.child(moje + "/p").push(tekst).catch(() => { /* łącze już zamknięte */ }); } };
  l.szybki = { readyState: "open", bufferedAmount: 0, send(tekst, kto) {
    const o = ostatnie[kto] ||= { t: -1e9, tekst: "", n: 0 }, teraz = performance.now(), minelo = teraz - o.t;
    if (minelo < PRZEKAZNIK.coIle || (tekst === o.tekst && minelo < PRZEKAZNIK.bezZmian)) return;
    Object.assign(o, { t: teraz, tekst, n: o.n ^ 1 });
    // Baza nie zgłasza zapisu tej samej wartości, a cisza oznacza rozłączenie. Spacja na końcu odróżnia kolejne zapisy.
    wpis.child(`${moje}/s/${kto}`).set(tekst + (o.n ? " " : "")).catch(() => { /* łącze już zamknięte */ });
  } };
  let zamkniete = false, byl = false;
  l.pc = { close() { if (zamkniete) return; zamkniete = true; for (const x of nasluch) x(); l.pewny.readyState = l.szybki.readyState = "closed"; wpis.remove().catch(() => { /* zniknie razem z pokojem */ }); } };
  l.sluchaj = () => {
    sluchaj(cudze + "/p", "child_added", (z) => { const tekst = z.val(); z.ref.remove().catch(() => { /* łącze już zamknięte */ }); odbierz(l, tekst); });
    for (const co of ["child_added", "child_changed"]) sluchaj(cudze + "/s", co, (z) => odbierz(l, z.val()));
    // Wpis znika, gdy druga strona zamknie grę albo straci połączenie. Chwila zwłoki pozwala najpierw odczytać pożegnanie.
    sluchaj("jest", "value", (z) => { if (z.val()) byl = true; else if (byl) setTimeout(() => { if (!zamkniete) rozlacz(l); }, 400); });
  };
  return l;
}
