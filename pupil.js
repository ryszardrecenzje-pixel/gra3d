// Pupil: zwierzak, który chodzi za bohaterem, zbiera łupy, podgryza wrogów i rośnie.
// postac.pupil: { id, imie, poziom, dosw, um: { nos, pazury, serce }, mam: [id], schowany }. Poziom jest wspólny dla wszystkich pupili postaci.

const PUPIL = { od: 5, maks: 30, prog: (n) => 20 + n * 12, maksUm: 10 };
const PUPILE = {
  lis: { ikona: "🦊", nazwa: "Lisek", imie: "Rudek", skala: 0.62, kolor: "#ffb06a", premie: { zdobycz: 0.1 }, skad: `Znajdzie cię sam na ${PUPIL.od}. poziomie`, warunek: (p) => p.poziom >= PUPIL.od, wyglad: ["czworonog", { wilk: true, kolor: "#d8702a", brzuch: "#fff0e0", pysk: "#fff4ea", ogon: "#e88a3a", oczy: "#2a1a10" }] },
  nietoperz: { ikona: "🦇", nazwa: "Nietoperz", imie: "Nocka", skala: 0.6, kolor: "#c090ff", premie: { wampiryzm: 0.012 }, skad: "Pokonaj 400 wrogów", warunek: (p) => p.licznik.zabici >= 400, wyglad: "nietoperz" },
  pajak: { ikona: "🕷️", nazwa: "Pajączek", imie: "Osiem", skala: 0.42, kolor: "#b8f07a", premie: { zatrucie: 0.035 }, skad: "Ukończ trudną Pajęczą jaskinię", warunek: (p) => (p.rozmiary.jaskinia || 0) >= 2, wyglad: "pajak" },
  mimik: { ikona: "🧰", nazwa: "Skrzynek", imie: "Kłapek", skala: 0.5, kolor: "#ffd86a", premie: { zdobycz: 0.06, pancerz: 0.015 }, skad: "Pokonaj 5 mimików", warunek: (p) => (p.bestiariusz.mimik || 0) >= 5, wyglad: ["mimik", {}] },
  smoczek: { ikona: "🐲", nazwa: "Smoczątko", imie: "Iskierek", skala: 0.3, kolor: "#ff8a4a", premie: { obrazenia: 0.05 }, skad: "Ukończ Smoczą twierdzę", warunek: (p) => Boolean(p.ukonczone.twierdza || p.obieg), wyglad: ["smok", { kolor: "#3f8a6a", kolor2: "#d8ffb0", kolce: "#1f3a30", oczy: "#ffe45a", skrzydla: 1 }] },
  gwiezdny: { ikona: "🌠", nazwa: "Gwiezdny lis", imie: "Zorza", skala: 0.66, kolor: "#a8c8ff", premie: { krytyk: 0.03, energia: 8 }, skad: "Zdobądź 60 gwiazdek w bestiariuszu", warunek: () => gwiazdkiRazem() >= 60, wyglad: ["czworonog", { wilk: true, kolor: "#4a5ac0", brzuch: "#dfe8ff", pysk: "#dfe8ff", ogon: "#ffe89a", oczy: "#ffffff" }] },
};
const UM_PUPILA = {
  nos: { ikona: "👃", nazwa: "Czuły nos", opis: (n) => `Zbiera łupy z ${zasiegNosa(n)} m, lepsze znaleziska +${n}%` },
  pazury: { ikona: "🐾", nazwa: "Ostre pazury", opis: (n) => `Podgryza wrogów: ${15 + n * 5}% ataku co 2 sekundy` },
  serce: { ikona: "💗", nazwa: "Wierne serce", opis: (n) => `Jego premia jest o ${n * 10}% większa${n >= 5 ? `, a gdy masz mało życia, leczy ${10 + n}% (co 45 s)` : ". Od 5. stopnia leczy cię w potrzebie"}` },
};
const zasiegNosa = (n) => 7 + n;
const umPupila = (id) => postac.pupil?.um[id] || 0;
const wolnePupila = () => (postac.pupil ? postac.pupil.poziom - Object.values(postac.pupil.um).reduce((s, x) => s + x, 0) : 0);
const silaPupila = () => 1 + (postac.pupil.poziom - 1) * 0.04 + umPupila("serce") * 0.1;
const premiePupila = () => { const o = {}, { premie } = PUPILE[postac.pupil.id]; for (const id in premie) o[id] = premie[id] * silaPupila(); o.zdobycz = (o.zdobycz || 0) + umPupila("nos") * 0.01; if (!o.zdobycz) delete o.zdobycz; return o; };
ZRODLA_PREMII.push((dodaj) => { if (postac.pupil && !postac.pupil.schowany) dodaj(premiePupila()); });

function sprawdzPupile() {
  if (odlozonaPostac) return;
  for (const [id, x] of Object.entries(PUPILE)) {
    if (postac.pupil?.mam.includes(id) || !postac.pupil && id !== "lis" || !x.warunek(postac)) continue;
    if (!postac.pupil) postac.pupil = { id, imie: x.imie, poziom: 1, dosw: 0, um: { nos: 0, pazury: 0, serce: 0 }, mam: [id], schowany: false }; else postac.pupil.mam.push(id);
    przeliczPostac(); zapiszGre(); zagrajDzwiek("zwyciestwo");
    oglos(`${x.ikona} ${x.nazwa} idzie z tobą!`, `Zbiera łupy i pomaga w walce. Opiekujesz się nim w oknie „Pupil” (${nazwaKlawisza("KeyP")}).`);
    return;
  }
}
function naukaPupila(w) {
  const p = postac.pupil;
  if (!p || p.schowany || p.poziom >= PUPIL.maks) return;
  p.dosw += { boss: 25, elita: 5 }[w.rodzaj] || 1;
  while (p.poziom < PUPIL.maks && p.dosw >= PUPIL.prog(p.poziom)) {
    p.dosw -= PUPIL.prog(p.poziom); p.poziom++; przeliczPostac();
    dziennik(`${PUPILE[p.id].ikona} ${p.imie} ma już ${p.poziom}. poziom! Masz punkt na jego umiejętności.`, "#ffd86a");
    if (pupil) rozprysnij(pupil.x, pupil.y + 0.5, pupil.z, "swiatlo", 20);
    if (pupil && p.poziom % 5 === 0) usunPupila(); // odrodzi się trochę większy
  }
}

// ---------- W świecie ----------

let pupil = null;
function usunPupila() { if (pupil) scena.remove(pupil.model.grupa); pupil = null; }
function ruszPupila(dt) {
  const p = postac.pupil;
  if (!p || p.schowany || !bohater || bohater.martwy) return usunPupila();
  const x = PUPILE[p.id];
  if (!pupil || pupil.id !== p.id || pupil.miejsce !== miejsce) {
    usunPupila();
    pupil = { id: p.id, miejsce, x: bohater.x - 1, z: bohater.z + 1, y: 0, r: 0.3, kat: 0, idzie: 0, atak: -1, ktory: 0, przerwa: 0, leczyOd: 0, model: zbudujModel("pupil-" + p.id, typeof x.wyglad === "string" ? WYGLADY[x.wyglad] : x.wyglad, x.skala * (1 + p.poziom * 0.012)) };
    scena.add(pupil.model.grupa);
  }
  const s = pupil, dom = { x: bohater.x - Math.sin(bohater.kat - 0.7) * 1.7, z: bohater.z - Math.cos(bohater.kat - 0.7) * 1.7 };
  s.przerwa -= dt; s.leczyOd -= dt;
  if (odleglosc(s, bohater) > 22) { s.x = dom.x; s.z = dom.z; }
  if (umPupila("serce") >= 5 && s.leczyOd <= 0 && bohater.zycie < maksZycie() * 0.35) { s.leczyOd = 45; ulecz(maksZycie() * (0.1 + umPupila("serce") * 0.01)); napisNad(s, "♥", "#ff9ac0", 24); }
  let cel1 = null, tempo = 7, robi = "";
  const wrog = bohater.wWalce > 0 && najblizszy(9, s), lup = !wrog && lupy.filter((l) => l.t > 0.7 && !(l.sprzet && plecakPelny()) && odleglosc(l, bohater) < zasiegNosa(umPupila("nos")) && (!miejsce.odcinki || widac(s, l))).sort((a, b2) => odleglosc(a, s) - odleglosc(b2, s))[0];
  if (wrog && (wrog.stan === "goni" || wrog.rodzaj === "boss") && !wrog.zlodziej) { cel1 = wrog; robi = "wrog"; } else if (lup) { cel1 = lup; tempo = 10; robi = "lup"; } else if (odleglosc(s, dom) > 1.1) { cel1 = dom; tempo = Math.min(14, 3 + odleglosc(s, dom) * 1.6); }
  let idzie = 0;
  if (cel1 && odleglosc(s, cel1) > (robi === "wrog" ? cel1.r + 0.8 : robi === "lup" ? 0.7 : 0.4)) { idzDo(s, cel1, Math.min(tempo * dt, odleglosc(s, cel1))); idzie = 1; }
  else if (robi === "wrog" && s.przerwa <= 0) { s.kat = katDo(s, cel1); s.atak = 0; s.ktory++; s.przerwa = 2; zran(cel1, silaAtaku() * (0.15 + 0.05 * umPupila("pazury")), x.kolor); }
  else if (robi === "lup") { rozprysnij(s.x, s.y + 0.4, s.z, "swiatlo", 6, 3); cel1.x = bohater.x; cel1.z = bohater.z; }
  wypchnij(s, s.r);
  s.y = miejsce.wysokosc(s.x, s.z);
  if (s.atak >= 0 && (s.atak += dt / 0.45) >= 1) s.atak = -1;
  s.idzie += (idzie - s.idzie) * Math.min(1, dt * 10);
  const g = s.model.grupa;
  g.position.set(s.x, s.y, s.z); g.rotation.y += roznicaKatow(s.kat, g.rotation.y) * Math.min(1, dt * 10);
  ruszModel(s.model, { t: czasGry, idzie: s.idzie, atak: s.atak, rodzaj: "ciecie", ktory: s.ktory, trafiony: false, walka: robi === "wrog", zamach: 0, pada: 0, przewrot: -1 });
}

// ---------- Okno ----------

function rysujPupila() {
  const p = postac.pupil;
  if (!p) return [el("p", `Na ${PUPIL.od}. poziomie ktoś mały zacznie za tobą chodzić. Pupil zbiera łupy, podgryza wrogów i rośnie razem z tobą.`), kafleP()];
  const x = PUPILE[p.id], imie = el("input"), wolne = wolnePupila();
  imie.type = "text"; imie.maxLength = 14; imie.value = p.imie; imie.onchange = () => { p.imie = imie.value.trim() || x.imie; imie.value = p.imie; zapiszGre(); };
  return [el("label", "", "przelacznik", [el("span", "Imię pupila"), imie]), el("p", `${x.ikona} ${x.nazwa}, poziom ${p.poziom}${p.poziom < PUPIL.maks ? `, do następnego: ${PUPIL.prog(p.poziom) - p.dosw} (wróg 1, herszt 5, boss 25)` : ", najwyższy"}. Daje ci: ${opisRodzajow(premiePupila())}.`),
    el("div", "", "rzad", [guzik(p.schowany ? "Zawołaj pupila" : "Niech odpocznie", () => { p.schowany = !p.schowany; poZmianie(); })]),
    el("h3", `Umiejętności (punkty: ${wolne})`), el("div", "", "kafle", Object.entries(UM_PUPILA).map(([id, u]) => kafelPrzepisu(`${u.ikona} ${u.nazwa} ${p.um[id]}/${PUPIL.maksUm}`, [u.opis(p.um[id]), p.um[id] < PUPIL.maksUm ? `Następny: ${u.opis(p.um[id] + 1)}` : ""], null, 0, [guzik("Ulepsz", () => { p.um[id]++; zagrajDzwiek("moneta"); poZmianie(); }, !wolne || p.um[id] >= PUPIL.maksUm)]))),
    wolne ? null : el("div", "", "rzad", [guzik("Rozdaj punkty od nowa", () => { p.um = { nos: 0, pazury: 0, serce: 0 }; poZmianie(); }, p.poziom < 2)]), el("h3", "Pupile"), kafleP()];
}
const kafleP = () => el("div", "", "kafle", Object.entries(PUPILE).map(([id, x]) => {
  const mam = postac.pupil?.mam.includes(id), ten = postac.pupil?.id === id;
  return el("div", "", "kafel" + (ten ? " mam" : ""), [el("strong", `${x.ikona} ${mam ? x.nazwa : "???"}`), el("small", mam ? `Premia: ${opisRodzajow(x.premie)} (rośnie z poziomem)` : x.skad), mam && !ten ? guzik("Weź ze sobą", () => { if (postac.pupil.imie === PUPILE[postac.pupil.id].imie) postac.pupil.imie = x.imie; postac.pupil.id = id; poZmianie(); }) : null].filter(Boolean));
}));
