// Boss weekendu: od piątku do niedzieli wszyscy zalogowani gracze ranią tego samego bossa i widzą jeden pasek życia.
// Każdy walczy sam, z własną kopią bossa na swoim poziomie. Walka daje od 0 do 100 ran: tyle procent życia kopii odebrał gracz.
// Firestore: weekendy/{poniedziałek} (suma, osob) i weekendy/{poniedziałek}/rany/{uid} (punkty). Bez imion. Oba wpisy zmieniają się naraz, a granic pilnują reguły z firestore.rules.
// konto.weekend: { id, punkty: wszystkie moje rany, czeka: jeszcze niewysłane, dzien, proby, dawny: poprzedni weekend z moim udziałem, odslony: { id: ile odsłon już nagrodzono } }.

// od, do: godziny od poniedziałku 0:00 czasu UTC (piątek 16:00 i niedziela 22:00). Ta sama pora dla wszystkich i te same liczby co w regułach.
const WEEKEND = { od: 112, do: 166, limit: 90, prob: 5, dziennie: 500, odPoziomu: 5, sila: 4, cios: 0.55 };
// Boss wstaje po każdej odsłonie silniejszy: suma ran, przy której pada, i nagroda dla każdego, kto dołożył choć jedną.
const ODSLONY = [[300, "weekendBarwa"], [1200, "weekendBron"], [4000, "weekendPlaszcz"], [12000, "weekendKorona"]];
Object.assign(STROJE, {
  weekendBarwa: { dzial: "barwa", nazwa: "Zmierzch", kolor: "#4a3560", weekend: 1 }, weekendBron: { dzial: "bron", nazwa: "Wspólny cios", kolor: "#ff9a5a", weekend: 2 },
  weekendPlaszcz: { dzial: "plaszcz", nazwa: "Tysiąca rąk", kolor: "#b0483a", weekend: 3 }, weekendKorona: { dzial: "plaszcz", nazwa: "Końca tygodnia", kolor: "#f0d890", weekend: 4 },
});
let stanWeekendu = { id: "", suma: 0, osob: 0, kiedy: 0 }, wysylkaWeekendu = null;

function poraWeekendu(teraz = Date.now()) {
  const g = 3600000, d = new Date(teraz), pon = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - (d.getUTCDay() + 6) % 7), start = pon + WEEKEND.od * g, koniec = pon + WEEKEND.do * g;
  return { id: new Date(pon).toISOString().slice(0, 10), nr: Math.round(pon / (7 * 24 * g)), start, koniec, trwa: teraz >= start && teraz < koniec, dzien: Math.floor((teraz - start) / (24 * g)) };
}
const bossWeekendu = () => { const l = Object.values(BOSSOWIE_SWIATA); return l[poraWeekendu().nr % l.length].id; };
function mojWeekend() {
  const { id } = poraWeekendu(), w = konto.weekend ||= { id, punkty: 0, czeka: 0, dzien: 0, proby: 0, dawny: "", odslony: {} };
  if (w.id < id) Object.assign(w, { dawny: w.punkty ? w.id : w.dawny, id, punkty: 0, czeka: 0, dzien: 0, proby: 0 });
  return w;
}
function probyWeekendu() { const w = mojWeekend(), { dzien } = poraWeekendu(); return Math.max(0, WEEKEND.prob - (w.dzien === dzien ? w.proby : 0)); }
function polaczWeekend(a, d) {
  if (!a || !d) return a || d;
  const odslony = { ...a.odslony };
  for (const id in d.odslony) odslony[id] = Math.max(odslony[id] || 0, d.odslony[id]);
  if (a.id !== d.id) return { ...(a.id > d.id ? a : d), odslony };
  const nowszy = a.dzien >= d.dzien ? a : d;
  return { ...a, punkty: Math.max(a.punkty, d.punkty), czeka: Math.max(a.czeka, d.czeka), dzien: nowszy.dzien, proby: a.dzien === d.dzien ? Math.max(a.proby, d.proby) : nowszy.proby, dawny: a.dawny > d.dawny ? a.dawny : d.dawny, odslony };
}

// ---------- Walka ----------

function ruszNaWeekend() {
  const w = mojWeekend(), p = poraWeekendu();
  if (!p.trwa || !chmura.gracz || !probyWeekendu()) return rozmowaWeekendu();
  if (w.dzien !== p.dzien) { w.dzien = p.dzien; w.proby = 0; }
  w.proby++; zapiszKonto();
  zamknijOkno();
  zacznijWyprawe({ loch: Object.keys(LOCHY)[p.nr % 5], rozmiar: 0, ziarno: 500 + p.nr, weekend: { id: p.id, czas: 0, rany: 0 } });
  for (const x of wrogowie) x.sila *= WEEKEND.cios; // dużo życia, ale ciosy zwykłego bossa: liczy się, ile się zada
  oglos(`🌘 ${PRZECIWNICY[bossWeekendu()].nazwa}`, `Masz ${WEEKEND.limit} sekund. Odbierz tyle życia, ile zdołasz.`);
}
function ruszWeekend(dt) {
  const t = wyprawa?.weekend;
  if (!t || wyprawa.stan !== "walka" || bohater.martwy) return;
  t.czas += dt;
  const w = wrogowie.find((x) => x.rodzaj === "boss");
  if (w) t.rany = Math.max(t.rany, w.martwy ? 100 : Math.min(99, Math.floor((1 - w.zycie / w.maks) * 100 + 0.001)));
  if (t.czas < WEEKEND.limit) return;
  zaliczWeekend(); wrocDoKrainy(); rozmowaWeekendu(`Czas minął. Zadane rany: ${t.rany}.`);
}
// Raz na walkę: po czasie, po porażce albo po pokonaniu kopii.
function zaliczWeekend(pokonany = false) {
  const t = wyprawa?.weekend, k = mojWeekend();
  if (!t || t.zaliczone) return;
  if (pokonany) t.rany = 100;
  t.zaliczone = true;
  if (!t.rany || t.id !== k.id) return;
  k.punkty += t.rany; k.czeka += t.rany; zapiszKonto();
  if (!bohater.martwy) { dajDoswiadczenie(progPoziomu() * 0.0008 * t.rany); postac.zloto += Math.round(t.rany * (1 + postac.poziom * 0.4)); }
  dziennik(`🌘 Rany zadane wspólnemu bossowi: ${t.rany}.`, "#ffd86a");
  wyslijRany().catch(() => {});
}

// ---------- Serwer ----------

const adresWeekendu = (id) => "weekendy/" + id, adresRan = (id) => `${adresWeekendu(id)}/rany/${chmura.gracz.uid}`;
const poleLiczby = (d, pole) => Number(d?.fields?.[pole]?.integerValue) || 0, brakNull = (b2) => { if (b2.rodzaj === "spor") return null; throw b2; };
async function pobierzWeekend(id = poraWeekendu().id) {
  const d = await zapytajBaze(adresWeekendu(id)).catch(brakNull), s = { id, suma: poleLiczby(d, "suma"), osob: poleLiczby(d, "osob"), kiedy: Date.now(), czas: d?.updateTime };
  if (id === poraWeekendu().id) stanWeekendu = s;
  return s;
}
// Jedna wysyłka naraz. Suma i własny wpis idą w jednym zapisie, a gdy ktoś był szybszy, próbuje od nowa.
function wyslijRany() { return (wysylkaWeekendu ||= wyslijRanyTeraz().finally(() => { wysylkaWeekendu = null; })); }
async function wyslijRanyTeraz() {
  const k = mojWeekend(), p = poraWeekendu(), { id } = k;
  if (!k.czeka || !chmura.gracz || p.id !== id || Date.now() < p.start) return;
  for (let i = 0; i < 5; i++) {
    const [moje, wspolne] = await Promise.all([zapytajBaze(adresRan(id)).catch(brakNull), pobierzWeekend(id)]);
    const ile = k.czeka, dawne = poleLiczby(moje, "punkty"), nowe = Math.min(dawne + ile, WEEKEND.dziennie * (p.dzien + 1));
    if (nowe <= dawne) { k.czeka = 0; return zapiszKonto(); }
    const nazwa = ADRES_CHMURY.split("/v1/")[1], liczba1 = (x) => ({ integerValue: String(x) }), warunek = (d) => ({ currentDocument: d ? { updateTime: d } : { exists: false } });
    const writes = [{ update: { name: nazwa + adresRan(id), fields: { punkty: liczba1(nowe) } }, ...warunek(moje?.updateTime) }, { update: { name: nazwa + adresWeekendu(id), fields: { suma: liczba1(wspolne.suma + nowe - dawne), osob: liczba1(wspolne.osob + (moje ? 0 : 1)) } }, ...warunek(wspolne.czas) }];
    try { await zapytajBaze(":commit", { method: "POST", body: JSON.stringify({ writes }) }); } catch (b2) {
      if (b2.rodzaj !== "spor") throw b2;
      await new Promise((r) => setTimeout(r, 200 + Math.random() * 600)); continue;
    }
    k.czeka = Math.max(0, k.czeka - ile); k.punkty = Math.max(k.punkty, nowe); zapiszKonto();
    stanWeekendu = { ...stanWeekendu, suma: wspolne.suma + nowe - dawne, osob: wspolne.osob + (moje ? 0 : 1), kiedy: Date.now() };
    return;
  }
}
const ileOdslon = (suma) => ODSLONY.filter(([prog]) => suma >= prog).length;
// Nagrody za bieżący i poprzedni weekend, dla każdego, kto dołożył choć jedną ranę.
async function odbierzWeekend() {
  const k = mojWeekend();
  for (const [id, udzial] of [[k.id, k.punkty > k.czeka], [k.dawny, true]]) {
    if (!id || !udzial || (k.odslony[id] || 0) >= ODSLONY.length || id === k.dawny && k.odebranyDawny === id) continue;
    const ile = ileOdslon((id === stanWeekendu.id ? stanWeekendu : await pobierzWeekend(id)).suma);
    for (let i = k.odslony[id] || 0; i < ile; i++) dajStroj(ODSLONY[i][1]);
    k.odslony = { ...Object.fromEntries(Object.entries(k.odslony).filter(([x]) => x === k.id || x === k.dawny)), [id]: Math.max(ile, k.odslony[id] || 0) };
    if (id === k.dawny) k.odebranyDawny = id;
    zapiszKonto();
  }
}
async function usunRany() {
  const k = konto.weekend, { id, trwa } = poraWeekendu();
  for (const x of k ? [k.dawny, k.id] : []) if (x && !(x === id && trwa)) await zapytajBaze(adresRan(x), { method: "DELETE" });
}

// ---------- Okno u wróżbity ----------

const kiedyWeekend = (t) => new Date(t).toLocaleString("pl-PL", { weekday: "long", hour: "2-digit", minute: "2-digit" });
function kafleWeekendu() {
  const p = poraWeekendu(), k = mojWeekend(), nazwa = PRZECIWNICY[bossWeekendu()].nazwa, proby = probyWeekendu();
  const wstep = [el("p", `Od piątku do niedzieli wszyscy gracze walczą z jednym bossem i mają wspólny pasek jego życia. Walczysz sam na sam, ${WEEKEND.limit} sekund, a zadane rany dodają się do ran pozostałych. Nic nie tracisz, gdy padniesz.`)];
  if (postac.poziom < WEEKEND.odPoziomu) return [...wstep, el("p", `🔒 Od ${WEEKEND.odPoziomu}. poziomu.`, "ostrzezenie")];
  if (location.protocol === "file:" || !chmura.gracz) return [...wstep, el("p", "Pasek życia jest wspólny, więc trzeba się zalogować przez Google na ekranie wyboru postaci (w grze otwartej ze strony internetowej).", "ostrzezenie")];
  const pasek = el("div", "", "weekend", [el("p", "Sprawdzam, ile życia zostało…", "ciche")]);
  const rysuj = () => {
    const { suma, osob } = stanWeekendu, o = ileOdslon(suma), od = o ? ODSLONY[o - 1][0] : 0, cel1 = ODSLONY[o]?.[0], zostalo = cel1 ? cel1 - suma : 0, tor = el("div", "", "miernik zycie", [el("i"), el("span", cel1 ? `${liczba(zostalo)} z ${liczba(cel1 - od)}` : "Pokonany na dobre!")]);
    tor.style.setProperty("--u", cel1 ? zostalo / (cel1 - od) : 0);
    pasek.replaceChildren(el("strong", `🌘 ${nazwa}${cel1 ? `, odsłona ${o + 1} z ${ODSLONY.length}` : ""}`), tor, el("p", `Razem: ${liczba(suma)} ran, walczących: ${liczba(osob)}. Twoje rany: ${liczba(k.punkty)}${k.czeka ? ` (${k.czeka} czeka na wysłanie)` : ""}.`));
  };
  (async () => {
    try { await wyslijRany(); if (stanWeekendu.id !== p.id || Date.now() - stanWeekendu.kiedy > 5000) await pobierzWeekend(); await odbierzWeekend(); rysuj(); } catch (b2) { pasek.replaceChildren(el("p", b2.rodzaj === "reguly" ? "Boss weekendu ruszy wkrótce: serwer jeszcze go nie zna." : b2 instanceof BladChmury ? "Nie udało się połączyć z serwerem. Rany zaczekają na wysłanie." : "Nie udało się odczytać paska życia.", "ostrzezenie")); }
  })();
  return [...wstep, pasek, el("p", p.trwa ? `Boss odejdzie: ${kiedyWeekend(p.koniec)}. Próby na dziś: ${proby} z ${WEEKEND.prob}.` : Date.now() < p.start ? `Boss przyjdzie: ${kiedyWeekend(p.start)}.` : `Ten weekend już za nami. Następny boss: ${kiedyWeekend(p.start + 7 * 24 * 3600000)}.`, "nagroda"),
    el("ul", "", "cele", ODSLONY.map(([prog, id], i) => el("li", `Odsłona ${i + 1} (${liczba(prog)} ran): ${DZIALY_STROJU[STROJE[id].dzial].toLowerCase()}, „${STROJE[id].nazwa}”${maStroj(id) ? " ✓" : ""}`))),
    el("p", "Nagrodę dostaje każdy, kto dołożył choć jedną ranę. Można po nią zajrzeć także w następnym tygodniu.", "ciche"),
    guzik("Walcz z bossem weekendu", ruszNaWeekend, !p.trwa || !proby, "glowny")];
}
function rozmowaWeekendu(wiesc) { dzialWrozbity = "weekend"; if (wiesc) dziennik(wiesc, "#ffd86a"); rozmowaWrozbita(); }
