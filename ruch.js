// Ruch postaci i wrogów. Rytm kroków wynika z tego, jak szybko postać naprawdę się przesuwa, więc stopy się nie ślizgają.
// Każda klatka ma trzy etapy: zmierzChod (prędkość, skręt), poza (jak ułożyć ciało) i wygladzPoze (płynne przejście z poprzedniej pozy).

const LATAJACE = new Set(["nietoperz", "duch", "zywaKsiega", "wielkieOko"]), ZABY_I_PAJAKI = new Set(["pajak", "skorpion"]);
const UDO = 0.43, GOLEN = 0.49; // długości nogi człowieka, od biodra do kolana i do ziemi
const zblizaj = (stare, nowe, dt, tempo) => stare + (nowe - stare) * (1 - Math.exp(-dt * tempo));

function zmierzChod(model, r) {
  const g = model.grupa, s = model.chod ||= { t: NaN, x: 0, z: 0, kat: 0, v: 0, bok: 0, tyl: 1, skret: 0, rozped: 0, trafiony: 0, bylTrafiony: false, faza: model.faza + r.t * 10, poza: new Map() };
  const dt = r.t - s.t, x = g.position.x - s.x, z = g.position.z - s.z, droga = Math.hypot(x, z), kat = g.rotation.y;
  s.dt = dt > 0 && dt < 0.25 && droga < 4 ? dt : dt === 0 ? 0 : -1; // -1: pierwsza klatka albo przeskok, wtedy poza ustawia się od razu
  if (s.dt > 0) {
    const v = droga / dt / g.scale.y, stare = s.v;
    s.v = zblizaj(s.v, v, dt, 12);
    s.rozped = zblizaj(s.rozped, (s.v - stare) / dt, dt, 8);
    s.skret = zblizaj(s.skret, roznicaKatow(kat, s.kat) / dt, dt, 8);
    if (v > 0.6) { const k = roznicaKatow(Math.atan2(x, z), kat); s.tyl = Math.abs(k) > 1.9 ? -1 : 1; s.bok = zblizaj(s.bok, ogranicz(s.tyl < 0 ? roznicaKatow(k, Math.PI) : k, -0.95, 0.95), dt, 10); } else s.bok = zblizaj(s.bok, 0, dt, 6);
    s.trafiony = Math.max(0, s.trafiony - dt * 5);
  } else if (s.dt < 0) Object.assign(s, { v: r.idzie * 6, rozped: 0, skret: 0, bok: 0 });
  if (r.trafiony && !s.bylTrafiony) s.trafiony = 1;
  s.bylTrafiony = r.trafiony;
  Object.assign(s, { t: r.t, x: g.position.x, z: g.position.z, kat });
  // Im szybciej, tym częstszy i dłuższy krok. W biegu stopa krócej dotyka ziemi.
  s.ile = ogranicz(r.idzie * 1.6, 0, 1);
  s.pred = Math.max(s.v, r.idzie * 1.2);
  s.bieg = ogranicz((s.pred - 2) / 4, 0, 1);
  const rytm = Math.min(2.35, 0.72 + 0.21 * s.pred);
  if (s.dt > 0) s.faza += s.dt * rytm * Math.PI * 2 * s.tyl;
  s.wymach = Math.asin(Math.min(0.72, s.pred / rytm * (0.58 - 0.25 * s.bieg) / (2 * (UDO + GOLEN)))) * s.ile;
  return s;
}

// ---------- Człowiek ----------

function pozaCzlowieka(model, r, s) {
  const c1 = model.czesci, w = model.wyglad, t = r.t + model.faza, { faza: p, bieg, ile } = s, A = s.wymach * (w.szata ? 0.5 : 1), wSzacie = w.szata ? 0.25 : 1, stoi = 1 - ile, a = r.atak, gotow = r.walka ? stoi : 0;
  const oddech = Math.sin(t * 1.7), ciezar = Math.sin(t * 0.43) * stoi * (1 - gotow);
  // Nogi: udo waha się jak wahadło, a kolano zgina się, gdy stopa wraca do przodu.
  for (const [udo, lydka, f, k] of [[c1.nogaL, c1.lydkaL, p, 1], [c1.nogaP, c1.lydkaP, p + Math.PI, -1]]) {
    const luz = Math.max(0, k * ciezar);
    udo.rotation.order = "YXZ";
    udo.rotation.set(Math.sin(f) * A - 0.16 * bieg * ile * wSzacie - luz * 0.14 + gotow * (k > 0 ? -0.42 : 0.12), s.bok * ile + gotow * k * 0.25, k * (0.035 + stoi * 0.03 + gotow * 0.07));
    lydka.rotation.set(0.06 + (Math.max(0, -Math.cos(f + 0.35)) * (0.72 + 0.95 * bieg * wSzacie) + Math.max(0, Math.cos(f)) * 0.14) * ile + luz * 0.26 + gotow * (k > 0 ? 0.5 : 0.38), 0, 0);
  }
  // Tułów pochyla się w biegu i przy ruszaniu, a barki idą przeciwnie do bioder.
  const pochyl = 0.02 + bieg * 0.17 * ile * s.tyl * wSzacie + ogranicz(s.rozped * 0.007, -0.12, 0.14) + gotow * 0.13 + oddech * 0.012 + (w.garb || 0) * 0.12;
  c1.korpus.position.y = c1.korpus.userData.baza.y + oddech * 0.004;
  c1.korpus.rotation.set(pochyl, -Math.sin(p) * (0.1 + 0.13 * bieg) * ile + gotow * 0.22, -ciezar * 0.03);
  c1.glowa.rotation.set(-pochyl * 0.55, -c1.korpus.rotation.y * 0.8 + (r.patrz === undefined ? Math.sin(t * 0.6) * Math.sin(t * 0.23) * 0.45 * stoi : ogranicz(r.patrz, -1, 1)), ciezar * 0.03);
  // Ręce: przeciwnie do nóg, w biegu mocno zgięte w łokciach.
  for (const [reka, przed, f, k] of [[c1.rekaL, c1.przedramieL, p + Math.PI, 1], [c1.rekaP, c1.przedramieP, p, -1]]) {
    const wahniecie = Math.sin(f) * A * (0.62 + 0.25 * bieg);
    reka.rotation.set(wahniecie - 0.06 - gotow * 0.4 + bieg * ile * 0.12, 0, k * (0.1 + oddech * 0.012 + gotow * 0.14));
    przed.rotation.set(-0.22 - ile * (0.12 + bieg * 0.95) - Math.max(0, -wahniecie) * 0.55 - gotow * 0.8, 0, 0);
  }
  if (c1.bron) c1.bron.rotation.set(0.6 + bieg * ile * 0.35 + gotow * 0.25, 0, 0);
  if (c1.luk) c1.luk.rotation.set(0.6 + gotow * 0.3, 0, 0);
  if (r.ogluszony) { c1.glowa.rotation.set(0.4, Math.sin(t * 5) * 0.5, Math.sin(t * 4) * 0.3); c1.korpus.rotation.x += 0.18; c1.korpus.rotation.z += Math.sin(t * 2.5) * 0.12; }
  if (r.oslona) { c1.rekaL.rotation.set(-1.15, 0, -0.3); c1.przedramieL.rotation.x = -0.75; c1.korpus.rotation.y = -0.25; c1.lydkaL.rotation.x += 0.2; c1.lydkaP.rotation.x += 0.25; } // chowa się za tarczą
  if (r.zamach > 0) {
    // Wróg zbiera się do ciosu: odchyla się, skręca i drży tuż przed uderzeniem.
    const q = 1 - (1 - r.zamach) ** 2, drzy = Math.sin(t * 55) * 0.03 * Math.max(0, r.zamach - 0.6);
    c1.korpus.rotation.x -= q * 0.24; c1.korpus.rotation.y = -0.5 * q + drzy;
    c1.rekaP.rotation.set(-2.5 * q + drzy, 0, -0.35 * q); c1.przedramieP.rotation.x = -1.1 * q;
    if (!c1.bron) { c1.rekaL.rotation.set(-2.3 * q, 0, 0.35 * q); c1.przedramieL.rotation.x = -0.9 * q; }
    c1.lydkaL.rotation.x += 0.35 * q; c1.lydkaP.rotation.x += 0.45 * q; c1.nogaL.rotation.x -= 0.25 * q;
  } else if (a >= 0) pozaAtaku(c1, r, a, ile);
}
// Kusza leży w prawej dłoni i celuje przed siebie, a lewa ją podpiera. q: odrzut.
function zKuszy(c1, q = 0) {
  c1.rekaP.rotation.set(-1.05 - q * 0.2, 0, 0.12); c1.przedramieP.rotation.x = -0.5 - q * 0.25; c1.bron.rotation.x = 1.5 + q * 0.2;
  c1.rekaL.rotation.set(-1.25, 0, -0.35); c1.przedramieL.rotation.x = -0.35;
}
// Zwykły atak trafia, gdy mija 35% ruchu: najpierw krótki zamach, potem szybkie cięcie i powolny powrót.
function pozaAtaku(c1, r, a, ile) {
  const lewa = r.ktory % 2 && c1.druga && !c1.druga.userData.tarcza, tarcza = c1.druga?.userData.tarcza;
  if (r.rodzaj === "strzal") {
    const n = miedzy(a, [[0, 0], [0.32, 1], [0.4, 0], [1, 0]]);
    c1.rekaL.rotation.set(-1.5, 0, 0.05); c1.rekaP.rotation.set(-1.45, -0.25 - n * 0.35, miedzy(a, [[0, 0], [0.36, 0], [0.5, -0.35], [1, 0]]));
    c1.przedramieL.rotation.x = 0; c1.przedramieP.rotation.x = -0.7 - n * 1.4;
    if (c1.luk) c1.luk.rotation.x = 1.5; else if (c1.bron) zKuszy(c1, miedzy(a, [[0, 0], [0.36, 0], [0.42, 1], [1, 0]]));
    c1.korpus.rotation.x = 0.02; c1.korpus.rotation.y = -0.4; c1.glowa.rotation.y = 0.35;
  } else if (r.rodzaj === "czar") {
    c1.rekaP.rotation.set(miedzy(a, [[0, -0.4], [0.2, -0.9], [0.36, -1.6], [0.6, -1.5], [1, -0.4]]), 0, miedzy(a, [[0, -0.1], [0.2, -0.6], [0.36, 0.05], [1, -0.1]]));
    c1.przedramieP.rotation.x = miedzy(a, [[0, -0.4], [0.2, -1.7], [0.36, -0.08], [0.6, -0.15], [1, -0.4]]);
    c1.rekaL.rotation.set(miedzy(a, [[0, -0.2], [0.2, -1.1], [0.4, -0.5], [1, -0.2]]), 0, 0.4); c1.przedramieL.rotation.x = -1;
    c1.korpus.rotation.y = miedzy(a, [[0, 0], [0.2, -0.45], [0.38, 0.4], [0.6, 0.35], [1, 0]]); c1.korpus.rotation.x = miedzy(a, [[0, 0], [0.2, -0.1], [0.38, 0.2], [1, 0.03]]);
    if (c1.bron) c1.bron.rotation.x = miedzy(a, [[0, 0.6], [0.2, 0.2], [0.38, 1.1], [1, 0.6]]);
  } else if (r.rodzaj === "wir") {
    c1.rekaP.rotation.set(-1.5, 0, -1.1); c1.rekaL.rotation.set(-1.5, 0, 1.1); c1.przedramieP.rotation.x = c1.przedramieL.rotation.x = -0.15;
    if (c1.bron) c1.bron.rotation.x = 1.4;
    c1.nogaL.rotation.x -= 0.3; c1.lydkaL.rotation.x += 0.4; c1.lydkaP.rotation.x += 0.3;
  } else {
    const k = lewa ? -1 : 1, reka = lewa ? c1.rekaL : c1.rekaP, przed = lewa ? c1.przedramieL : c1.przedramieP, inna = lewa ? c1.rekaP : c1.rekaL, innePrzed = lewa ? c1.przedramieP : c1.przedramieL, bron = lewa ? c1.druga : c1.bron, rodzaj = lewa ? 0 : [0, 1, 2][r.ktory % 3];
    if (rodzaj === 1) { // z powrotem, od lewej do prawej
      c1.korpus.rotation.y = miedzy(a, [[0, 0.2], [0.2, 0.6], [0.42, -0.5], [0.62, -0.42], [1, 0]]);
      reka.rotation.set(miedzy(a, [[0, -0.6], [0.2, -1.5], [0.42, -1.3], [0.62, -0.9], [1, -0.15]]), 0, miedzy(a, [[0, 0.2], [0.2, 0.75], [0.42, -0.95], [0.62, -0.8], [1, -0.1]]));
      przed.rotation.x = miedzy(a, [[0, -0.8], [0.2, -1.7], [0.42, -0.1], [0.62, -0.2], [1, -0.4]]);
    } else if (rodzaj === 2) { // znad głowy
      c1.korpus.rotation.y = miedzy(a, [[0, 0], [0.2, -0.25], [0.42, 0.25], [1, 0]]); c1.korpus.rotation.x = miedzy(a, [[0, 0], [0.2, -0.22], [0.42, 0.42], [0.62, 0.36], [1, 0.03]]);
      reka.rotation.set(miedzy(a, [[0, -0.6], [0.2, -2.9], [0.42, -0.75], [0.62, -0.55], [1, -0.12]]), 0, -0.1); przed.rotation.x = miedzy(a, [[0, -0.6], [0.2, -1.25], [0.42, -0.1], [1, -0.4]]);
    } else { // ukośnie od ramienia
      c1.korpus.rotation.y = k * miedzy(a, [[0, 0], [0.2, -0.6], [0.42, 0.6], [0.62, 0.5], [1, 0]]); c1.korpus.rotation.x = miedzy(a, [[0, 0], [0.2, -0.06], [0.42, 0.22], [1, 0.03]]);
      reka.rotation.set(miedzy(a, [[0, -0.5], [0.2, -2.4], [0.42, -0.85], [0.62, -0.5], [1, -0.12]]), 0, k * miedzy(a, [[0, -0.1], [0.2, -0.75], [0.42, 0.45], [0.62, 0.4], [1, -0.1]]));
      przed.rotation.x = miedzy(a, [[0, -0.6], [0.2, -1.4], [0.42, -0.1], [0.62, -0.2], [1, -0.4]]);
    }
    if (bron && !bron.userData.tarcza) bron.rotation.x = miedzy(a, [[0, 0.6], [0.2, 0.05], [0.42, 1.15], [0.62, 1.05], [1, 0.6]]);
    inna.rotation.set(tarcza ? -0.7 : miedzy(a, [[0, 0], [0.2, -0.5], [0.42, 0.45], [1, 0]]), 0, k * 0.4); innePrzed.rotation.x = tarcza ? -1.2 : -0.8;
    c1.glowa.rotation.y = -c1.korpus.rotation.y * 0.85;
  }
  // Kto stoi, ten robi krok w stronę ciosu. W biegu nogi biegną dalej.
  if (ile < 0.4 && r.rodzaj !== "wir") { const q = miedzy(a, [[0, 0.2], [0.2, 0.3], [0.4, 1], [0.65, 0.9], [1, 0]]) * (r.rodzaj === "ciecie" ? 1 : 0.6); c1.nogaL.rotation.x = -0.62 * q; c1.lydkaL.rotation.x = 0.1 + 0.62 * q; c1.nogaP.rotation.x = 0.42 * q; c1.lydkaP.rotation.x = 0.1 + 0.18 * q; }
}
// Jak nisko muszą zejść biodra, żeby stopa, na której stoi postać, dotykała ziemi.
const opuscBiodra = (c1) => { const h = (u, l) => UDO * Math.cos(u.rotation.x) * Math.cos(u.rotation.z) + GOLEN * Math.cos(u.rotation.x + l.rotation.x); return Math.min(0, Math.max(h(c1.nogaL, c1.lydkaL), h(c1.nogaP, c1.lydkaP)) - UDO - GOLEN); };

// ---------- Zwierzęta i potwory ----------

function pozaStwora(model, r, s) {
  const c1 = model.czesci, t = r.t + model.faza, { faza: p, bieg, ile } = s, lata = LATAJACE.has(model.rodzaj), pajak = ZABY_I_PAJAKI.has(model.rodzaj), a = r.atak, czworo = !!c1.nogaTL, y = c1.korpus.userData.baza.y;
  const galop = czworo ? ogranicz(bieg * 1.6 - 0.4, 0, 1) : 0, A = pajak || lata ? 0 : Math.max(s.wymach, 0.18 * ile) * (czworo ? 1 : 0.85);
  c1.korpus.position.y = y + (lata ? Math.sin(t * 2.4) * 0.12 : Math.abs(Math.sin(p)) * 0.05 * ile + Math.sin(t * 2) * 0.012 + galop * Math.sin(p + 0.6) * 0.06);
  c1.korpus.rotation.set((model.wyglad.garb || 0) * 0.12 + (lata ? bieg * 0.35 * ile : galop * Math.sin(p) * 0.1 + (czworo ? 0 : ile * 0.08)), czworo ? Math.sin(p) * 0.04 * ile : -Math.sin(p) * 0.12 * ile, lata ? 0 : Math.sin(p) * (czworo ? 0.025 : 0.06) * ile);
  if (c1.glowa) c1.glowa.rotation.set(r.ogluszony ? 0.4 : -c1.korpus.rotation.x * 0.7 + Math.sin(t * 1.3) * 0.04, r.ogluszony ? Math.sin(t * 5) * 0.5 : Math.sin(t * 0.7) * Math.sin(t * 0.31) * 0.35 * (1 - ile), r.ogluszony ? Math.sin(t * 4) * 0.3 : 0);
  if (c1.nogaL) {
    if (pajak) { const k = Math.sin(p * 2) * 0.24 * ile; c1.nogaL.rotation.set(k * 0.5, k, Math.max(0, Math.cos(p * 2)) * 0.06 * ile); c1.nogaP.rotation.set(-k * 0.5, -k, -Math.max(0, -Math.cos(p * 2)) * 0.06 * ile); } else {
      // Stęp: nogi na przemian po przekątnej. Galop: przednia para razem, potem tylna.
      const noga = (n, od, wGalopie) => n && n.rotation.set(Math.sin(p + od + (wGalopie - od) * galop) * A, 0, 0);
      noga(c1.nogaL, 0, 0); noga(c1.nogaP, Math.PI, 0.55); noga(c1.nogaTL, Math.PI, 2.5); noga(c1.nogaTP, 0, 2);
    }
  }
  if (model.rodzaj === "mimik") c1.wieko.rotation.x = -0.25 - ile * 0.25 * Math.abs(Math.sin(p)) - (r.zamach > 0 ? r.zamach * 1.1 : a >= 0 ? Math.max(0, 1 - Math.abs(a - 0.2) * 4) : 0) - Math.abs(Math.sin(t * 3)) * 0.12;
  if (c1.skrzydloL) { const m = lata ? Math.sin(t * (model.rodzaj === "zywaKsiega" ? 8 : 13)) * 0.6 : Math.sin(t * 2.2) * 0.16 + 0.1; c1.skrzydloL.rotation.z = m; c1.skrzydloP.rotation.z = -m; }
  if (c1.rekaL) { c1.rekaL.rotation.set(-Math.sin(p) * A * 0.8 - 0.12, 0, 0.1); c1.rekaP.rotation.set(Math.sin(p) * A * 0.8 - 0.12, 0, -0.1); }
  if (c1.bron) c1.bron.rotation.set(0.6 + ile * 0.3, 0, 0);
  s.wprzod = 0;
  if (r.zamach > 0) {
    const q = 1 - (1 - r.zamach) ** 2;
    c1.korpus.rotation.x -= q * 0.3; c1.korpus.rotation.z += Math.sin(t * 50) * 0.02 * q;
    if (c1.rekaP) c1.rekaP.rotation.x = -2.6 * q; else s.wprzod = -0.28 * q;
    if (c1.rekaL && !c1.bron) c1.rekaL.rotation.x = -2.6 * q;
  } else if (a >= 0) {
    const f = miedzy(a, [[0, 0], [0.2, -0.4], [0.38, 1], [0.55, 0.8], [1, 0]]), strona = r.ktory % 2 ? -1 : 1;
    if (r.rodzaj === "czar") { if (c1.rekaP) { c1.rekaP.rotation.set(-1.2 - f * 0.9, 0, 0); c1.rekaL?.rotation.set(-0.9 - f, 0, 0.3); } c1.korpus.rotation.x += f * 0.15; } else {
      c1.korpus.rotation.y = strona * f * 0.45; c1.korpus.rotation.x += f * 0.24;
      if (c1.rekaP) (r.ktory % 2 && c1.druga && !c1.druga.userData.tarcza ? c1.rekaL : c1.rekaP).rotation.set(miedzy(a, [[0, -1], [0.2, -2.6], [0.4, -0.7], [1, -0.12]]), 0, 0); else s.wprzod = f * 0.45;
    }
  }
}

// ---------- Złożenie całości ----------

// Każdy staw dochodzi do nowej pozy w kilka setnych sekundy, więc nic nie przeskakuje.
function wygladzPoze(model, s, tempo) {
  const k = s.dt < 0 ? 1 : 1 - Math.exp(-s.dt * tempo);
  for (const nazwa in model.czesci) {
    const o = model.czesci[nazwa].rotation, z = s.poza.get(nazwa);
    if (!z) { s.poza.set(nazwa, [o.x, o.y, o.z]); continue; }
    z[0] += (o.x - z[0]) * k; z[1] += (o.y - z[1]) * k; z[2] += (o.z - z[2]) * k;
    o.x = z[0]; o.y = z[1]; o.z = z[2];
  }
}
// ruch: { t: czas, idzie: 0..1, atak: 0..1 albo -1, rodzaj: "ciecie" | "strzal" | "czar", ktory, zamach: 0..1, ogluszony, trafiony, walka, oslona: czy podnosi tarczę, patrz: kąt głowy, pada: 0..1, przewrot: 0..1 albo -1 }
function ruszModel(model, r) {
  const c1 = model.czesci, s = zmierzChod(model, r), czlowiek = !!(c1.lydkaL && c1.przedramieL && c1.glowa), srodek = model.srodek, t = r.t + model.faza, { bieg, ile } = s;
  (czlowiek ? pozaCzlowieka : pozaStwora)(model, r, s);
  if (c1.ogon) c1.ogon.rotation.set(0, Math.sin(t * 3.2) * 0.3 - ogranicz(s.skret * 0.08, -0.4, 0.4), 0);
  if (c1.plaszcz) c1.plaszcz.rotation.x = 0.08 + ile * (0.14 + bieg * 0.42) + Math.sin(t * (3 + bieg * 6)) * (0.03 + bieg * 0.05);
  if (s.trafiony > 0) { const q = s.trafiony * s.trafiony; c1.korpus.rotation.x -= 0.3 * q; c1.korpus.rotation.y += 0.2 * q; if (c1.glowa) c1.glowa.rotation.x -= 0.25 * q; }
  let przes = r.pokaz && c1.rekaP && c1.nogaP ? wykonajRuch(r.pokaz, model, r) : null;
  const turla = r.przewrot >= 0, pada = r.pada > 0 ? Math.min(1, r.pada * 2.2) : 0;
  if (turla && czlowiek) {
    // Zwija się w kłębek i rozwija przy wstawaniu.
    const q = miedzy(r.przewrot, [[0, 0.15], [0.25, 1], [0.7, 1], [1, 0.1]]);
    c1.nogaL.rotation.set(-1.75 * q, 0, 0.08); c1.nogaP.rotation.set(-1.45 * q, 0, -0.08); c1.lydkaL.rotation.x = 2 * q; c1.lydkaP.rotation.x = 1.75 * q;
    c1.korpus.rotation.set(0.85 * q, 0, 0); c1.glowa.rotation.set(0.6 * q, 0, 0);
    c1.rekaL.rotation.set(-1.1 * q, 0, 0.25); c1.rekaP.rotation.set(-1.1 * q, 0, -0.25); c1.przedramieL.rotation.x = c1.przedramieP.rotation.x = -1.3 * q;
  } else if (pada && czlowiek) {
    // Najpierw uginają się kolana, potem ciało bezwładnie leci na plecy.
    const q = miedzy(pada, [[0, 0], [0.4, 1], [1, 0.25]]);
    c1.nogaL.rotation.set(-0.7 * q, 0, 0.12); c1.nogaP.rotation.set(-0.4 * q, 0, -0.2); c1.lydkaL.rotation.x = 1.3 * q; c1.lydkaP.rotation.x = 0.9 * q;
    c1.korpus.rotation.set(0.35 * q - 0.1 * pada, 0.2 * pada, 0); c1.glowa.rotation.set(0.4 * q, 0.5 * pada, 0);
    c1.rekaL.rotation.set(-0.5 * q, 0, 0.3 + pada * 0.9); c1.rekaP.rotation.set(-0.3 * q, 0, -0.3 - pada * 0.6); c1.przedramieL.rotation.x = -0.4; c1.przedramieP.rotation.x = -0.7;
  }
  // Tarcza zawsze stoi pionowo przed ciałem, niezależnie od ułożenia ręki.
  if (czlowiek && c1.druga?.userData.tarcza) c1.druga.rotation.x = turla || pada ? 0 : -(c1.rekaL.rotation.x + c1.przedramieL.rotation.x) * 0.85;
  wygladzPoze(model, s, r.pokaz || turla ? 34 : r.atak >= 0 ? 30 : 17);
  if (c1.spodnica) { const k = Math.max(Math.abs(c1.nogaL.rotation.x), Math.abs(c1.nogaP.rotation.x)); c1.spodnica.scale.set(1 + k * 0.1, 1, 1 + Math.min(1.1, k) * 0.85); }
  // Położenie całego ciała: przysiad, przechył na zakręcie, podskok w biegu.
  const przechyl = ogranicz(-s.skret * 0.028 * (0.3 + bieg), -0.2, 0.2) * ile;
  srodek.rotation.order = "XYZ";
  srodek.rotation.set(0, czlowiek ? Math.sin(s.faza) * 0.07 * ile : 0, LATAJACE.has(model.rodzaj) ? przechyl * 2 : przechyl);
  srodek.position.set(0, czlowiek && !pada ? opuscBiodra(c1) + bieg * ile * 0.07 * Math.sin(s.faza) ** 2 : 0, s.wprzod || 0);
  if (r.rodzaj === "wir" && r.atak >= 0) srodek.rotation.y = miedzy(r.atak, [[0, 0], [1, 1]]) * Math.PI * 4;
  if (przes && !turla) {
    if (przes.y !== undefined) srodek.position.y = przes.y > 0 ? przes.y : Math.min(przes.y, srodek.position.y);
    srodek.position.z = przes.z || 0; srodek.rotation.set(przes.rx || 0, przes.ry || 0, 0, "YXZ");
    if (przes.rx) { srodek.position.y += 0.9 * (1 - Math.cos(przes.rx)); srodek.position.z -= 0.9 * Math.sin(przes.rx); }
  }
  if (turla) {
    // Obrót wokół środka ciała, a nie wokół stóp.
    const k = r.przewrot * Math.PI * 2, h = czlowiek ? 0.85 : 0.5, nisko = h - (czlowiek ? 0.24 : 0.1) * Math.sin(r.przewrot * Math.PI);
    srodek.rotation.set(k, 0, 0); srodek.position.set(0, nisko - h * Math.cos(k), -h * Math.sin(k));
  }
  if (pada) {
    const q = czlowiek ? miedzy(pada, [[0, 0], [0.3, 0.08], [0.85, 1.04], [1, 1]]) : pada * pada;
    if (c1.nogaTL) { srodek.rotation.set(0, 0, (model.faza > 3 ? 1 : -1) * q * 1.5); c1.nogaL.rotation.x -= 0.4 * q; c1.nogaTL.rotation.x += 0.4 * q; } // zwierzę pada na bok
    else srodek.rotation.set(-q * Math.PI / 2, 0, czlowiek ? 0 : q * 0.25);
    srodek.position.y = 0.15 * q - (czlowiek ? Math.sin(pada ** 0.8 * Math.PI) * 0.34 : 0) - Math.max(0, r.pada - 0.6) * 1.8;
  }
}
