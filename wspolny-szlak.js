// Wspólne karawany, eskorty i obrony w krainie. Prowadzi ten, kto zaczął (podopieczny z cele.js), i kilka razy na sekundę wysyła, gdzie jest wóz i kto go napada.
// Pozostali mają kopię wozu (cudzySzlak) i własne kopie napastników z tym samym kluczem (w.kluczSzlaku), a rany przenosi zwykła wiadomość krainy (kluczWroga).

const SZLAK_DRUZYNY = { coIle: 300, zasieg: 45, cisza: 6000, premia: 0.25, pomoc: 0.7, zadanie: 0.35, sekund: 8 };
let cudzySzlak = null, zegarSzlaku = 0, prowadzeSzlak = false, nrNapastnika = 0;

const pomocnicySzlaku = () => (podopieczny && naDworzeRazem() ? osobyObok().filter((o) => !o.lezy && odleglosc(o, podopieczny) < SZLAK_DRUZYNY.zasieg).length : 0);
const obronaObok = () => podopieczny || (cudzySzlak?.miejsce === miejsce ? cudzySzlak : null);

// ---------- Prowadzący ----------

function nadajSzlak(teraz) {
  const p = podopieczny;
  if (!p) { if (prowadzeSzlak) koniecWspolnegoSzlaku(false); return; }
  if (teraz - zegarSzlaku < SZLAK_DRUZYNY.coIle || !naDworzeRazem()) return;
  zegarSzlaku = teraz; prowadzeSzlak = true;
  const l = napastnicy().slice(0, 14).map((w) => [w.kluczSzlaku ||= `s${wspolna.nr}-${++nrNapastnika}`, w.id, Math.round(w.x * 10), Math.round(w.z * 10), w.poziom]);
  rozeslij({ r: "sz", k: miejsce.kraina, co: p.c1.c2.co, typ: p.typ, wy: p.c1.c2.wyglad || "", n: p.nazwa, p: [p.x * 10, p.z * 10, p.kat * 10, p.zycie / p.maks * 1000].map(Math.round), l, szlak: p.poKoncu ? 1 : 0 });
}
function koniecWspolnegoSzlaku(udalo) {
  if (!prowadzeSzlak) return;
  prowadzeSzlak = false;
  if (wspolna?.stan === "gra") rozeslij({ r: "sz", koniec: udalo ? 1 : 2 });
}

// ---------- Pomocnik ----------

function sprawdzSzlak(d) {
  if (d.koniec === 1 || d.koniec === 2) return { r: "sz", koniec: d.koniec };
  const wy = d.wy === "" || ["woz", "dziecko", "duch"].includes(d.wy) || typeof d.wy === "string" && Object.hasOwn(WYGLADY, d.wy);
  if (typeof d.k !== "string" || !Object.hasOwn(KRAINY, d.k) || typeof d.co !== "string" || !Object.hasOwn(LOCHY, d.co) || !["eskorta", "obrona"].includes(d.typ) || !wy || d.typ === "eskorta" && !d.wy || !Array.isArray(d.p) || d.p.length !== 4 || !d.p.every((x) => Number.isFinite(x) && Math.abs(x) < 1e5) || !Array.isArray(d.l)) return null;
  const n = czystyTekst(d.n).slice(0, 40) || "Podróżni";
  return { r: "sz", k: d.k, co: d.co, typ: d.typ, wy: d.wy, n, p: d.p, szlak: d.szlak ? 1 : 0, l: d.l.slice(0, 14).filter((x) => Array.isArray(x) && typeof x[0] === "string" && /^s[0-3]-\d{1,6}$/.test(x[0]) && typeof x[1] === "string" && Object.hasOwn(PRZECIWNICY, x[1]) && Object.hasOwn(WYGLADY, x[1]) && x.slice(2, 5).every((y) => Number.isFinite(y) && Math.abs(y) < 1e4)).map((x) => x.slice(0, 5)) };
}
function przyjmijSzlak(nr, d) {
  const o = wspolna.osoby.get(nr);
  if (!o || !bohater) return;
  if (d.koniec) { if (cudzySzlak?.nr === nr) zakonczCudzySzlak(d.koniec === 1); return; }
  if (miejsce.rodzaj !== "kraina" || d.k !== miejsce.kraina || podopieczny || odlozonaPostac || cudzySzlak && cudzySzlak.nr !== nr) return;
  const [x, z, kat, zycie] = d.p.map((y) => y / 10);
  if (!cudzySzlak) {
    const c1 = celSzlaku({ typ: d.typ, wyglad: d.wy, kto: d.n, nazwa: d.n }, { ...miejsce.strefy[0], id: d.co }, x, z);
    cudzySzlak = { obiekt: true, obcySzlak: true, nr, kto: o.imie, nazwa: d.n, typ: d.typ, co: d.co, szlak: d.szlak, c1, miejsce, x, z, y: c1.y, kat, r: 0.9, skala: 1.2, zycie: 1, maks: 1, pomagam: 0, poznani: new Set(), model: { set visible(v) { c1.grupa.visible = v; } } };
    oglos(d.typ === "obrona" ? "🆘 Wspólna obrona" : "🐎 Wspólna eskorta", `${o.imie} potrzebuje pomocy: ${d.n.toLowerCase()}. Miejsce jest na mapie, a nagrodę dostanie każdy.`); zagrajDzwiek("awans");
  }
  const s = cudzySzlak;
  Object.assign(s, { dokadX: x, dokadZ: z, dokadKat: kat, zycie: Math.max(0.01, zycie / 100), slychac: performance.now() });
  if (odleglosc(s, bohater) > WSPOLNA_KRAINA.zasieg) return;
  for (const [klucz, id, wx, wz, poziom] of d.l) {
    if (s.poznani.has(klucz)) continue;
    s.poznani.add(klucz);
    const w = dodajWroga(id, wx / 10, wz / 10, ogranicz(Math.round(poziom), 1, 9999), { strefa: s.co });
    Object.assign(w, { kluczSzlaku: klucz, domX: s.x, domZ: s.z }); w.y = miejsce.wysokosc(w.x, w.z); rozprysnij(w.x, w.y + 0.6, w.z, "dym", 14); rozzlosc(w, bohater);
    if (odleglosc(w, bohater) > 16 || s.poznani.size % 3 !== 1) w.cel = s;
  }
}
function zakonczCudzySzlak(udalo) {
  const s = cudzySzlak;
  cudzySzlak = null;
  if (s.miejsce !== miejsce) return;
  for (const w of [...wrogowie]) if (w.cel === s) w.cel = bohater;
  for (const w of [...wrogowie]) if (w.kluczSzlaku && s.poznani.has(w.kluczSzlaku) && !w.martwy) usunWroga(w);
  pozegnajScenke(s.c1, udalo);
  if (!udalo) return void (s.pomagam && dziennik(`${s.nazwa}: tym razem się nie udało.`, "#ff9a8a"));
  slup(s.x, s.z, "swiatlo", 1.4); zagrajDzwiek("zwyciestwo");
  if (s.pomagam < SZLAK_DRUZYNY.sekund || bohater.martwy) return dziennik(`${s.kto} dowodzi: ${s.nazwa.toLowerCase()} bezpieczne. Nagrodę dostają ci, którzy byli obok.`, "#a8e4ff");
  if (!s.szlak) odnotuj(s.typ, s.co); else if (s.nazwa === NAZWA_BRAMY) zaliczOblezenie();
  nagrodzSzlak(s, s.szlak ? SZLAK_DRUZYNY.pomoc * (s.typ === "obrona" ? 0.55 : 1) : SZLAK_DRUZYNY.zadanie, "🤝 Wspólna obrona udana!"); if (s.szlak) rozwinOsade(1);
}
function ruszCudzySzlak(dt) {
  const s = cudzySzlak;
  if (!s) return;
  if (s.miejsce !== miejsce || podopieczny || !wspolna?.osoby.has(s.nr) || performance.now() - s.slychac > SZLAK_DRUZYNY.cisza) return zakonczCudzySzlak(false);
  const m = 1 - Math.exp(-dt * 6), dx = (s.dokadX - s.x) * m, dz = (s.dokadZ - s.z) * m, idzie = Math.hypot(dx, dz) / Math.max(dt, 0.001) > 0.6;
  s.x += dx; s.z += dz; s.y = miejsce.wysokosc(s.x, s.z); s.kat = s.dokadKat;
  if (odleglosc(s, bohater) < SZLAK_DRUZYNY.zasieg && !bohater.martwy) s.pomagam += dt;
  s.c1.x = s.x; s.c1.z = s.z; s.c1.grupa.position.set(s.x, s.y, s.z);
  if (s.c1.model) { s.c1.model.grupa.rotation.y = s.kat; if (s.c1.c2.wyglad !== "woz") ruszModel(s.c1.model, { t: czasGry, idzie: idzie ? 0.6 : 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 }); }
}
