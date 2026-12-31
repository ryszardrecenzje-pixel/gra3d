// Oblężenia: o stałych porach z zegara potwory atakują miasto albo osadę, a gracz broni zapory przy bramie razem ze strażą.
// Korzysta z obrony z cele.js (podopieczny z polem poKoncu), więc znajomi z krainy pomagają tak samo jak przy karawanach (wspolny-szlak.js).
// postac.oblezenie: klucz ostatniego odpartego. miejsce.oblezenie: { klucz, x, z, c1, co }.

const OBLEZENIE = { coIle: 40, trwa: 12, zapowiedz: 2, odPoziomu: 8, fale: 5, straz: 3, zycie: 3.2, nagroda: 1.7, reputacja: 8 }; // czasy w minutach
const NAZWA_BRAMY = "Brama"; // po tej nazwie scenki.js poznaje zaporę, także u znajomych
KLOCKI.palisada = (b2) => {
  for (let i = 0; i < 7; i++) { const x = -0.93 + i * 0.31, w = 2 + (i * 5 % 3) * 0.14; b2.dodaj(kloc(0.15, w, 9), i % 2 ? "#7a5438" : "#86603f", [x, w / 2, 0]).dodaj(new THREE.ConeGeometry(0.15, 0.4, 9), "#d0ab78", [x, w + 0.19, 0]); }
  for (const y of [0.6, 1.5]) b2.dodaj(kloc(0.07, 2.1, 7), "#5c4230", [0, y, 0.17], [0, 0, Math.PI / 2]);
};
KLOCKI.choragiew = (b2) => { b2.dodaj(kloc(0.05, 3.6, 8), "#5c4230", [0, 1.8, 0]).dodaj(kula(0.1), "#e0b850", [0, 3.65, 0]).dodaj(plyta([[0, 0], [1.05, -0.12], [0.8, -0.45], [1.05, -0.8], [0, -0.92]], 0.03), "#a83a32", [0.04, 3.5, 0]).dodaj(plyta([[0.2, -0.3], [0.45, -0.18], [0.7, -0.3], [0.45, -0.66]], 0.05), "#e0b850", [0.04, 3.5, 0]); };
MIEJSCA_SCENEK.brama = (m) => {
  // Symetryczna z obu stron, a przejście zostaje pośrodku drogi.
  for (const k of [-1, 1]) {
    m.postaw("palisada", k * 2.6, -0.2, k * 0.12); m.postaw("palisada", k * 4.6, 0.25, k * 0.32); m.postaw("choragiew", k * 1.45, -0.1, 0); m.postaw("pochodnia", k * 1.5, 1, 0);
    m.postaw("zasiek", k * 2.3, -2.6, k * 0.3); m.postaw("zasiek", k * 4.4, -2.1, k * 0.5); m.zapora(k * 2.7, -0.2, 0.9); m.zapora(k * 4.6, 0.25, 0.9);
  }
  m.model("barrel_large", 0.5, 3.4, 1.4, 0, "drewno"); m.model("crates_stacked", 0.55, -3.5, 1.5, 0.4, "drewno"); m.model("bucket_arrows", 3.2, -2.3, 1.1, 0, "drewno"); m.ogien(-1.4, 3.2);
  m.straz(1.9, 1.5, 0.2); m.straz(-2.1, 2.1, -0.3);
};
OBRONY[NAZWA_BRAMY] = "brama";

function poraOblezenia(kraina, teraz = Date.now()) {
  const m = 60000, od = Object.keys(KRAINY).indexOf(kraina) * 8 + 5, okres = OBLEZENIE.coIle * m, n = Math.floor((teraz - od * m) / okres), start = n * okres + od * m, trwa = teraz < start + OBLEZENIE.trwa * m, nr = trwa ? n : n + 1, s = trwa ? start : start + okres;
  return { klucz: `${kraina}-${nr}`, nr, start: s, koniec: s + OBLEZENIE.trwa * m, trwa, co: nr % 2 ? "wioska" : "miasto" };
}
const nazwaBronionego = (co, kraina = miejsce.kraina) => (co === "wioska" ? WIOSKI[kraina] : MIASTA[kraina]);
// Zależy tylko od zegara i krainy, więc u wszystkich znajomych jest to samo miejsce.
function miejsceOblezenia(p) {
  const o = wioska();
  if (p.co === "wioska" && o) return wOsadzie(o, 0, o.r + 7);
  return naDrodzeDo(miejsce.strefy[p.nr % miejsce.strefy.length], SWIAT.miasto + 11);
}
function usunOblezenie() { const o = miejsce.oblezenie; if (o && podopieczny?.c1 !== o.c1) usunCel(o.c1); miejsce.oblezenie = null; }
let zapowiedziane = "";
// Raz na sekundę.
function pilnujOblezenia() {
  if (miejsce.rodzaj !== "kraina" || odlozonaPostac || postac.poziom < OBLEZENIE.odPoziomu) return;
  const p = poraOblezenia(miejsce.kraina), o = miejsce.oblezenie, gdzie = nazwaBronionego(p.co);
  if (podopieczny) return;
  if (cudzySzlak && o) return usunOblezenie(); // znajomy zaczął: jego zapora stoi w tym samym miejscu
  if (o && (o.klucz !== p.klucz || !p.trwa)) { usunOblezenie(); dziennik("Oblężenie minęło. Straż odparła je sama, choć z trudem.", "#ffd8a0"); return; }
  if (postac.oblezenie === p.klucz) return;
  if (!p.trwa) { if (p.start - Date.now() < OBLEZENIE.zapowiedz * 60000 && zapowiedziane !== p.klucz) { zapowiedziane = p.klucz; dziennik(`⚔️ Zwiadowcy ostrzegają: za ${OBLEZENIE.zapowiedz} minuty oblężenie. Cel: ${gdzie}.`, "#ffb08a"); } return; }
  if (o || cudzySzlak) return;
  const [x, z] = miejsceOblezenia(p), c1 = celSzlaku({ typ: "obrona", kto: NAZWA_BRAMY, nazwa: `Oblężenie: ${gdzie}` }, strefaSzlaku(x, z), x, z);
  miejsce.oblezenie = { klucz: p.klucz, x, z, c1, co: p.co };
  oglos(`⚔️ Oblężenie: ${gdzie}`, `Potwory idą na bramę. Masz ${Math.max(1, Math.ceil((p.koniec - Date.now()) / 60000))} min, żeby stanąć do obrony. Miejsce jest na mapie.`); zagrajDzwiek("sztuczka");
}
function oblezenieObok() {
  const o = miejsce.oblezenie;
  if (!o || podopieczny || odleglosc(o, bohater) > 5) return null;
  return { opis: `⚔️ Stań do obrony: ${nazwaBronionego(o.co)}`, zrob: zacznijOblezenie };
}
function zacznijOblezenie() {
  const o = miejsce.oblezenie;
  if (!o || podopieczny) return;
  const { c1, klucz, co } = o, [cx, cz] = co === "wioska" && wioska() ? [wioska().x, wioska().z] : [0, 0];
  miejsce.oblezenie = null; zsiadz();
  nowyPodopieczny(c1, zycieObiektu(c1.strefa) * OBLEZENIE.zycie);
  Object.assign(podopieczny, { nazwa: NAZWA_BRAMY, typ: "obrona", czas: 2.5, r: 1.8, fale: OBLEZENIE.fale, oblezenie: co, zewnatrz: Math.atan2(c1.x - cx, c1.z - cz), nowaFala: falaOblezenia, poKoncu: (udalo, p) => {
    rozejdzStraz();
    if (!udalo) return oglos("Brama padła", "Mieszkańcy zamknęli się w domach. Dopóki trwa oblężenie, można spróbować jeszcze raz.");
    zaliczOblezenie(klucz);
    for (let i = 0; i < 2; i++) polozLup(c1, { sprzet: losowyLup(postac.poziom, null, "rzadki") });
    polozLup(c1, { material: "esencja", ile: 4 });
    if (co === "wioska") rozwinOsade(PUNKTY_OSADY.karawana);
    nagrodzSzlak(p, OBLEZENIE.nagroda, `⚔️ ${nazwaBronionego(co)} ocalało!`);
    if (odmieniec()) zaplanujScene("odmieniec-oblezenie");
  } });
  wezwijStraz(podopieczny);
  oglos("⚔️ Do bramy!", `Nadciąga ${OBLEZENIE.fale} fal. Nie daj im rozbić zapory.`);
}
// Także dla tego, kto pomógł znajomemu (zakonczCudzySzlak).
function zaliczOblezenie(klucz = poraOblezenia(miejsce.kraina).klucz) {
  postac.oblezenie = klucz; postac.licznik.oblezenia = (postac.licznik.oblezenia || 0) + 1;
  zmienReputacje(OBLEZENIE.reputacja); dajStroj("obroncy"); sprawdzOsiagniecia();
}
// Napastnicy idą tylko od strony dziczy. Ostatnią falę prowadzi dowódca.
function falaOblezenia(p) {
  const s = p.c1.strefa, m = mieszkancy(s.id), ostatnia = p.fala === p.fale, ile = Math.min(12, 3 + p.fala + pomocnicySzlaku() * 2);
  zagrajDzwiek("sztuczka");
  for (let i = 0; i < ile + (p.fala > 2 ? 1 : 0); i++) {
    const wodz = i === ile, a = p.zewnatrz + (Math.random() - 0.5) * 1.7, d = 15 + Math.random() * 5;
    const w = dodajWroga(m[wodz ? 1 : i % 4 === 3 ? 1 : 0], p.x + Math.sin(a) * d, p.z + Math.cos(a) * d, s.poziom, { strefa: s.id, ...(wodz ? { rodzaj: "elita", sila: ostatnia ? 1.35 : 1 } : {}) });
    if (wodz && ostatnia) { w.nazwa = "Dowódca oblężenia"; w.model.grupa.scale.multiplyScalar(1.15); }
    wypchnij(w, 0.7); w.y = miejsce.wysokosc(w.x, w.z); w.domX = p.x; w.domZ = p.z; w.napad = w.oblega = true; rozprysnij(w.x, w.y + 0.6, w.z, "dym", 14); rozzlosc(w, bohater);
    if (i % 3 !== 1) w.cel = p;
  }
}

// ---------- Straż ----------

let straznicy = [];
function wezwijStraz(p) {
  rozejdzStraz();
  const ile = p.straz ? p.straz.length : OBLEZENIE.straz + (postac.decyzje.odmieniec === "dom" ? 2 : 0);
  for (let i = 0; i < ile; i++) {
    const a = p.zewnatrz + Math.PI + (i - (ile - 1) / 2) * 0.5, x = p.x + Math.sin(a) * 4, z = p.z + Math.cos(a) * 4, s = { x, z, y: miejsce.wysokosc(x, z), domX: x, domZ: z, r: 0.45, kat: p.zewnatrz, atak: -1, ktory: i, idzie: 0, przerwa: i * 0.3, miejsce, model: p.straz ? zbudujModel("warta-" + i + p.straz[i][1].tunika, p.straz[i], p.straz[i] === DOMOWIK.wyglad ? 0.55 : 1.1) : zbudujModel("obronca", ["czlowiek", { ...STRAZNIK[1], bron: "wlocznia", glowa: "helm", czapka: "#8a8f9c" }], 1.06) };
    scena.add(s.model.grupa); straznicy.push(s);
  }
}
function rozejdzStraz() { for (const s of straznicy) { scena.remove(s.model.grupa); rozprysnij(s.x, s.y + 0.8, s.z, "dym", 8); } straznicy = []; }
function ruszStraz(dt) {
  if (!straznicy.length) return;
  if (!podopieczny?.oblezenie || straznicy[0].miejsce !== miejsce) return rozejdzStraz();
  const lista = napastnicy();
  for (const s of straznicy) {
    let idzie = 0;
    const w = lista.filter((x) => odleglosc(x, podopieczny) < 13).sort((x, y) => odleglosc(x, s) - odleglosc(y, s))[0], dom = { x: s.domX, z: s.domZ };
    s.przerwa -= dt;
    if (w) {
      if (odleglosc(s, w) > w.r + 1.5) { idzie = 1; idzDo(s, w, 5 * dt); }
      else if (s.przerwa <= 0) { s.kat = katDo(s, w); s.atak = 0; s.ktory++; s.przerwa = 1.3; zran(w, w.maks * (w.rodzaj === "elita" ? 0.02 : 0.08), "#c8d8ff", false, true); }
    } else if (odleglosc(s, dom) > 0.8) { idzie = 0.7; idzDo(s, dom, 3.5 * dt); } else s.kat = podopieczny.zewnatrz;
    wypchnij(s, s.r); s.y = miejsce.wysokosc(s.x, s.z);
    if (s.atak >= 0 && (s.atak += dt / 0.45) >= 1) s.atak = -1;
    s.idzie += (idzie - s.idzie) * Math.min(1, dt * 10);
    s.model.grupa.position.set(s.x, s.y, s.z); s.model.grupa.rotation.y += roznicaKatow(s.kat, s.model.grupa.rotation.y) * Math.min(1, dt * 12);
    ruszModel(s.model, { t: czasGry, idzie: s.idzie, atak: s.atak, rodzaj: "ciecie", ktory: s.ktory, walka: !!w, zamach: 0, pada: 0, przewrot: -1 });
  }
}
STROJE.obroncy = { dzial: "plaszcz", nazwa: "Obrońcy bram", kolor: "#a83a32", oblezenie: true };
OSIAGNIECIA.obronca = { ikona: "🏰", nazwa: "Nie przejdą", opis: "Odeprzyj 5 oblężeń", warunek: (p) => (p.licznik.oblezenia || 0) >= 5 };
SPOTKANIA.oblezenie = [() => Boolean(miejsce.oblezenie), "Trwa oblężenie. Podejdź do zapory zaznaczonej na mapie i stań do obrony. Straż walczy razem z tobą, a nagroda jest większa niż za karawanę."];
