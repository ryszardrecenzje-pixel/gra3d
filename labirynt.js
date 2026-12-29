// Piętra lochów jako labirynty: losowany plan sal i korytarzy, mgła wojny, mapa lochu, ukryte komnaty i mimiki.

const LABIRYNT = {
  sale: [[5, 6], [6, 7], [6, 8]], // ile sal ma piętro w każdej długości lochu
  oczko: 22, bok: 4,              // sale leżą w kratce 4 na 4, co 22 metry
  wzrok: 12.5,                    // tak daleko bohater rozgania mgłę
  ukryta: 0.45,                   // szansa na ukrytą komnatę na piętrze (jedno piętro w lochu ma ją zawsze)
  mimik: 0.5,                     // szansa, że skrzynia w ukrytej komnacie to mimik
  mimikZwykly: 0.2,               // tak samo dla każdej innej skrzyni w lochu
  naukaTla: 0.55,                 // wrogowie spoza straży przejścia uczą mniej, bo jest ich dużo
};
// Które wyprawy idą przez labirynt. Boss, ciche miejsce i osobne tryby mają zwykłą komnatę.
const wLabiryncie = (t, rodzaj) => !t.boss && rodzaj !== "kapliczka" && !OSOBLIWOSCI[rodzaj] && !["otchlan", "wyzwanie", "jaskinia", "tytan", "pojedynek", "tajny", "krater", "wieza", "weekend", "potyczka"].some((x) => wyprawa[x]);
const odlegloscOdcinka = (x, z, [x1, z1, x2, z2]) => { const dx = x2 - x1, dz = z2 - z1, dd = dx * dx + dz * dz, t = dd ? ogranicz(((x - x1) * dx + (z - z1) * dz) / dd, 0, 1) : 0; return Math.hypot(x - x1 - dx * t, z - z1 - dz * t); };

// ---------- Plan piętra ----------

// Zwraca to samo, co wpis w UKLADY, a do tego sale (każda ma x, z, r, sasiedzi) i ukrytą komnatę.
function planLabiryntu(los, ile, zUkryta, bok = LABIRYNT.bok) {
  const { oczko } = LABIRYNT, sale = [], zajete = new Map(), pola = [[Math.floor(los() * bok), bok - 1, -1]], odc = [], calkowita = (n) => Math.floor(los() * n);
  const dodajSale = (gx, gz) => { const s = { gx, gz, x: (gx - (bok - 1) / 2) * oczko + (los() - 0.5) * 3, z: (gz - (bok - 1) / 2) * oczko + (los() - 0.5) * 3, r: 5.6 + los() * 1.9, sasiedzi: [], nr: sale.length }; zajete.set(gx + "," + gz, s); sale.push(s); return s; };
  const polacz = (a, b2) => { a.sasiedzi.push(b2); b2.sasiedzi.push(a); };
  const wolneObok = (s) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => [s.gx + x, s.gz + z]).filter(([x, z]) => x >= 0 && z >= 0 && x < bok && z < bok && !zajete.has(x + "," + z));
  dodajSale(pola[0][0], pola[0][1]);
  // Droga rośnie zwykle od ostatniej sali, a czasem z boku, więc powstają zakręty i ślepe zaułki.
  while (sale.length < ile) {
    const mozliwe = sale.filter((s) => wolneObok(s).length && (s.nr || sale.length < 3)), s = los() < 0.5 && wolneObok(sale.at(-1)).length ? sale.at(-1) : mozliwe[calkowita(mozliwe.length)];
    if (!s) break;
    const w = wolneObok(s), n = dodajSale(...w[calkowita(w.length)]);
    polacz(s, n);
  }
  const start = sale[0], kroki = new Map([[start, 0]]), kolejka = [start];
  for (const s of kolejka) for (const n of s.sasiedzi) if (!kroki.has(n)) { kroki.set(n, kroki.get(s) + 1); kolejka.push(n); }
  const koniec = kolejka.at(-1), slepe = sale.filter((s) => s !== start && s !== koniec && s.sasiedzi.length === 1);
  koniec.r = 9; start.r = 6;
  // Jedna droga na skróty, żeby nie zawsze trzeba było wracać tą samą.
  if (los() < 0.6) { const pary = sale.flatMap((a) => sale.filter((b2) => b2.nr > a.nr && ![a, b2].includes(koniec) && !slepe.includes(a) && !slepe.includes(b2) && Math.abs(a.gx - b2.gx) + Math.abs(a.gz - b2.gz) === 1 && !a.sasiedzi.includes(b2)).map((b2) => [a, b2])); if (pary.length) polacz(...pary[calkowita(pary.length)]); }
  const srodek = (os) => (Math.min(...sale.map((s) => s[os])) + Math.max(...sale.map((s) => s[os]))) / 2, sx = srodek("x"), sz = srodek("z");
  for (const s of sale) { s.x -= sx; s.z -= sz; }
  for (const s of sale) {
    if (s !== start && s !== koniec && los() < 0.3) { const d = 1.5 + los() * 1.5, wzdluz = los() < 0.5; s.r = 5.4; odc.push(wzdluz ? [s.x - d, s.z, s.x + d, s.z, s.r] : [s.x, s.z - d, s.x, s.z + d, s.r]); s.r += 0.2; } else odc.push([s.x, s.z, s.x, s.z, s.r]);
  }
  for (const a of sale) for (const b2 of a.sasiedzi) if (b2.nr > a.nr) {
    const r = 2.6 + los() * 0.5, d = Math.hypot(b2.x - a.x, b2.z - a.z), w = los() < 0.68 ? (los() < 0.5 ? -1 : 1) * (3.2 + los() * 2) : 0, t = 0.4 + los() * 0.2, mx = a.x + (b2.x - a.x) * t - (b2.z - a.z) / d * w, mz = a.z + (b2.z - a.z) * t + (b2.x - a.x) / d * w;
    if (w) odc.push([a.x, a.z, mx, mz, r], [mx, mz, b2.x, b2.z, r]); else odc.push([a.x, a.z, b2.x, b2.z, r]);
  }
  // Miejsce w sali po przeciwnej stronie niż wejścia do niej.
  const wGlebi = (s, ile2, obrot = 0) => { let dx = 0, dz = 0; for (const n of s.sasiedzi) { const d = Math.hypot(n.x - s.x, n.z - s.z); dx -= (n.x - s.x) / d; dz -= (n.z - s.z) / d; } const a = (Math.hypot(dx, dz) < 0.2 ? los() * 6.3 : Math.atan2(dx, dz)) + obrot; return [s.x + Math.sin(a) * ile2, s.z + Math.cos(a) * ile2]; };
  const zwykle = sale.filter((s) => s !== start && s !== koniec), naSkrzynie = slepe[calkowita(slepe.length)] || zwykle.at(-1), naWydarzenie = zwykle.filter((s) => s !== naSkrzynie), wyd = naWydarzenie[calkowita(naWydarzenie.length)] || naSkrzynie;
  const u = { labirynt: true, odc, sale, start, koniec, slepe, naSkrzynie, we: [start.x, start.z], wy: wGlebi(koniec, 3.4), grupy: [[koniec.x, koniec.z]], skrzynia: wGlebi(naSkrzynie, naSkrzynie.r - 2.2), wydarzenie: wGlebi(wyd, wyd.r - 2.6, 0.5), nagroda: wGlebi(koniec, 6, 1.1), slupy: [], daleko: kroki.get(koniec), patrz: [start.sasiedzi[0].x, start.sasiedzi[0].z] };
  for (const s of zwykle) if (s.r > 6.2) for (let i = 0; i < 6; i++) { const a = los() * 6.3; if (s.sasiedzi.every((n) => Math.abs(roznicaKatow(a, Math.atan2(n.x - s.x, n.z - s.z))) > 0.9)) { const p = [s.x + Math.sin(a) * s.r * 0.5, s.z + Math.cos(a) * s.r * 0.5]; if ([u.skrzynia, u.wydarzenie].every(([x, z]) => Math.hypot(x - p[0], z - p[1]) > 3.4)) { u.slupy.push(p); break; } } }
  if (zUkryta) { u.ukryta = miejsceUkrytej(u, los); u.slupy = u.slupy.filter(([x, z]) => dalekoOdSkrytki(u, x, z)); }
  return u;
}
// Szuka ściany, za którą zmieści się dodatkowa komnata.
function miejsceUkrytej({ sale, odc }, los) {
  const rk = 4.4, rp = 1.7, start = Math.floor(los() * sale.length), obrot = los() * 6.3;
  for (let i = 0; i < sale.length; i++) for (let j = 0; j < 24; j++) {
    const nr = (start + i) % sale.length, s = sale[nr], a = obrot + j * Math.PI / 12, dx = Math.sin(a), dz = Math.cos(a);
    let brzeg = 3;
    while (odlegloscOdcinka(s.x + dx * brzeg, s.z + dz * brzeg, odc[nr]) < odc[nr][4]) brzeg += 0.05;
    const punkt = (d) => [s.x + dx * (brzeg + d), s.z + dz * (brzeg + d)], [cx, cz] = punkt(3.4 + rk), [px, pz] = punkt(1.6), [bx, bz] = punkt(0);
    if (odc.some((o, k) => odlegloscOdcinka(cx, cz, o) < o[4] + rk + 1.8 || k !== nr && (odlegloscOdcinka(px, pz, o) < o[4] + rp + 1.6 || odlegloscOdcinka(bx, bz, o) < o[4] + rp + 1.2))) continue;
    return { odc: [[cx, cz, cx, cz, rk], [...punkt(-1.4), cx, cz, rp]], sciana: { x: bx, z: bz, kat: a }, skrzynia: punkt(3.4 + rk + 1.7) };
  }
  return null;
}
// Liczba sal i ukryta komnata zależą od ziarna wyprawy, więc po powrocie piętro jest takie samo.
function planPietra() {
  const los = losKomnaty(21), [od, doIlu] = LABIRYNT.sale[wyprawa.rozmiar], pewne = [0, 1, 2, 3][wyprawa.ziarno % 4];
  los();
  const ile = od + Math.floor(los() * (doIlu - od + 1)) + dodatkowi() * LOCH_WSPOLNY.sale + dodatkoweSale(), zUkryta = wyprawa.komnata === pewne || los() < LABIRYNT.ukryta;
  // Przejście ma być przynajmniej trzy sale od wejścia i ma być choć jeden ślepy zaułek.
  for (let i = 0; ; i++) { const u = planLabiryntu(los, ile, zUkryta, LABIRYNT.bok + (dodatkowi() ? 1 : 0)); if (i > 11 || u.daleko > 2 && u.slepe.length && (!zUkryta || u.ukryta)) return u; }
}

// Przed popękaną ścianą nic nie stoi, żeby było ją widać i dało się do niej podejść.
const dalekoOdSkrytki = (u, x, z) => !u.ukryta || Math.hypot(x - u.ukryta.sciana.x, z - u.ukryta.sciana.z) > 4;

// ---------- Mieszkańcy piętra ----------

function zaludnijLabirynt(u, poziom, sila, poziomWrogow = poziom) {
  const m = skladPietra(), los = losKomnaty(23), slaby = m[0], sredni = m[1], silny = m[2] || m[1];
  for (const s of u.sale) {
    if (s === u.start || s === u.koniec) continue;
    const ile = 3 + (los() < 0.5 ? 1 : 0) + (wyprawa.rozmiar && los() < 0.5 ? 1 : 0) + dodatkowi(), zeSkarbem = s === u.naSkrzynie, rozstaw = ile > 5 ? 3 : 2.4;
    for (let i = 0; i < ile; i++) {
      const id = !i ? (zeSkarbem ? silny : sredni) : los() < 0.35 ? sredni : slaby, a = i * 6.28 / ile + los(), w = dodajWroga(id, s.x + Math.cos(a) * rozstaw, s.z + Math.sin(a) * rozstaw, poziomWrogow, { sila: sila * 0.9 });
      wypchnij(w, 0.8); w.domX = w.x; w.domZ = w.z; w.gromada = "sala" + s.nr; w.tlo = true; w.doswiadczenie *= LABIRYNT.naukaTla;
    }
    // W ślepych zaułkach zawsze coś leży.
    if (u.slepe.includes(s) && !zeSkarbem) { const g = { x: s.x, z: s.z }; polozLup(g, { zloto: Math.round((3 + poziom * 1.3) * 4) }); if (los() < 0.5) polozLup(g, { mikstura: 1 }); else polozLup(g, { material: SUROWCE_LOCHOW[wyprawa.loch], ile: 1 }); }
  }
}
const zyjeStraz = () => wrogowie.some((w) => !w.martwy && !w.tlo);

// ---------- Mgła wojny ----------

// Kratka: 0 nieodkryte, 1 odkryte, 2 widoczne teraz. Ta sama kratka trafia do karty graficznej (tekstury.js) i na mapę.
function przygotujMgle(u) {
  const stara = miejsce.mgla, rozmiar = 2 * (miejsce.granica + 7), n = Math.ceil(rozmiar / 1.1), krok = rozmiar / n;
  const mgla = miejsce.mgla = stara || { plan: u, n, krok, rozmiar, stan: new Uint8Array(n * n), wartosc: new Float32Array(n * n), dane: new Uint8Array(n * n), plotno: el("canvas"), zegar: 0 };
  // Każda kratka pamięta punkt podłogi, który trzeba zobaczyć, żeby ją odkryć. Dla muru to podłoga tuż przed nim.
  mgla.cele = new Float32Array(mgla.n * mgla.n * 2).fill(NaN);
  for (let j = 0; j < mgla.n; j++) for (let i = 0; i < mgla.n; i++) {
    const x = (i + 0.5) * mgla.krok - mgla.rozmiar / 2, z = (j + 0.5) * mgla.krok - mgla.rozmiar / 2, [w, [px, pz, r]] = wnetrze(x, z);
    if (w < -2.6) continue;
    const d = Math.hypot(x - px, z - pz), k = d > r - 1 ? (r - 1) / d : 1;
    mgla.cele.set([px + (x - px) * k, pz + (z - pz) * k], (j * mgla.n + i) * 2);
  }
  if (!stara) {
    mgla.plotno.width = mgla.plotno.height = mgla.n;
    mgla.tekstura = new THREE.DataTexture(mgla.dane, mgla.n, mgla.n, THREE.RedFormat);
    mgla.tekstura.magFilter = mgla.tekstura.minFilter = THREE.LinearFilter; mgla.tekstura.unpackAlignment = 1;
    miejsce.doZwolnienia.push({ dispose: () => { mgla.tekstura.dispose(); WSPOLNE.mglaWojny.value = BEZ_MGLY; WSPOLNE.mglaZasieg.value = 0; } });
    WSPOLNE.mglaWojny.value = mgla.tekstura; WSPOLNE.mglaZasieg.value = mgla.rozmiar;
  }
  odkrywaj();
}
const kratkaMgly = (x, z) => { const m = miejsce.mgla, i = Math.floor((x + m.rozmiar / 2) / m.krok), j = Math.floor((z + m.rozmiar / 2) / m.krok); return i < 0 || j < 0 || i >= m.n || j >= m.n ? 0 : m.stan[j * m.n + i]; };
const odkryte = (o) => !miejsce.mgla || kratkaMgly(o.x, o.z) > 0, widoczne = (o) => !miejsce.mgla || kratkaMgly(o.x, o.z) === 2;
function odkrywaj() {
  const m = miejsce.mgla, r = LABIRYNT.wzrok * (zasadaTygodnia("ciemnosc") ? 0.5 : 1) * (1 + premia("zwiad")) * wzrokPrzygody() * wzrokPochodni(), pol = m.rozmiar / 2, od = (p) => Math.max(0, Math.floor((p - r + pol) / m.krok)), doIlu = (p) => Math.min(m.n - 1, Math.ceil((p + r + pol) / m.krok));
  let nowe = false;
  for (let i = 0; i < m.stan.length; i++) if (m.stan[i] === 2) m.stan[i] = 1;
  // We wspólnym lochu mgłę rozgania cała drużyna.
  for (const kto of [bohater, ...osobyObok().filter((o) => Number.isFinite(o.x))]) for (let j = od(kto.z); j <= doIlu(kto.z); j++) for (let i = od(kto.x); i <= doIlu(kto.x); i++) {
    const k = j * m.n + i, x = m.cele[k * 2], z = m.cele[k * 2 + 1];
    if (m.stan[k] === 2 || Number.isNaN(x) || Math.hypot(x - kto.x, z - kto.z) > r || !widac(kto, { x, z })) continue;
    if (!m.stan[k]) nowe = true;
    m.stan[k] = 2;
  }
  for (const s of m.plan.sale) if (!s.odkryta && widoczne(s)) s.odkryta = true;
  if (nowe) { const p = m.plotno.getContext("2d"), o = p.createImageData(m.n, m.n); for (let i = 0; i < m.stan.length; i++) o.data[i * 4 + 3] = m.stan[i] ? 255 : 0; p.putImageData(o, 0, 0); }
}
function ruszMgle(dt) {
  const m = miejsce.mgla;
  if (!m) return;
  m.zegar -= dt;
  if (m.zegar <= 0) { m.zegar = 0.12; odkrywaj(); }
  const k = 1 - Math.exp(-dt * 5), cel2 = [0, 115, 255];
  for (let i = 0; i < m.stan.length; i++) if (m.stan[i] || m.wartosc[i] > 0) { m.wartosc[i] += (cel2[m.stan[i]] - m.wartosc[i]) * k; m.dane[i] = m.wartosc[i]; }
  m.tekstura.needsUpdate = true;
  const { ukryta } = m.plan;
  if (!ukryta || ukryta.otwarta) return;
  const d = odleglosc(ukryta.sciana, bohater);
  // Przeciąg i osypujący się kurz zdradzają ukryte przejście.
  if (d < 11 * (1 + premia("zwiad")) && widoczne(ukryta.sciana) && Math.random() < dt * 7) { const { x, z, kat } = ukryta.sciana, b2 = (Math.random() - 0.5) * 2.6; czastka(x + Math.cos(kat) * b2 - Math.sin(kat) * 0.3, 0.4 + Math.random() * 2.6, z - Math.sin(kat) * b2 - Math.cos(kat) * 0.3, -Math.sin(kat) * 1.1, 0.1, -Math.cos(kat) * 1.1, "#d8c8a0", 1.2, 0.6); }
  if (d < 7 && !ukryta.podpowiedz && widoczne(ukryta.sciana)) { ukryta.podpowiedz = true; iskraMowi("Czujesz ten przeciąg? Ta ściana jest popękana."); }
}

// ---------- Ukryta komnata i mimik ----------

// Gotowy pasek muru w miejscu przejścia: po bokach zwykły, pośrodku popękany i do rozbicia.
function murUkrytej(ukryta, b2, blok, los) {
  const { x, z, kat } = ukryta.sciana, luzny = new Bryla(), szpary = new Bryla(), g = new THREE.Group(), klocek = (gdzie, bok, w, szer, luz) => gdzie.dodaj(kostka(szer, 0.94, 1.4 + los() * 0.3), blok(), [x + Math.sin(kat) * 0.8 + Math.cos(kat) * bok, 0.4 + w * 0.9, z + Math.cos(kat) * 0.8 - Math.sin(kat) * bok], [(los() - 0.5) * luz, kat + (los() - 0.5) * luz, (los() - 0.5) * luz]);
  for (let w = 0; w < 4; w++) { for (const k of [-1, 1]) klocek(b2, k * 2.75, w, 2.1, 0.05); for (const bok of w % 2 ? [-1.15, 0, 1.15] : [-0.6, 0.6]) klocek(luzny, bok, w, w % 2 ? 1.05 : 1.6, 0.16); }
  for (const [bok, y, dl, o] of [[-0.2, 1.1, 1.1, 0.5], [0.25, 1.9, 1, -0.6], [-0.1, 2.6, 0.7, 0.35]]) szpary.dodaj(new THREE.BoxGeometry(0.05, dl, 0.04), "#120d0a", [x + Math.sin(kat) * 0.02 + Math.cos(kat) * bok, y, z + Math.cos(kat) * 0.02 - Math.sin(kat) * bok], [0, kat, o]);
  for (const [bryla, mat] of [[luzny, MATERIAL], [szpary, MATERIAL]]) { const s = bryla.siatka(), siatka = new THREE.Mesh(s, mat); siatka.castShadow = siatka.receiveShadow = true; miejsce.doZwolnienia.push(s); g.add(siatka); }
  miejsce.grupa.add(g); ukryta.mur = g;
}
function rozbijSciane() {
  const { ukryta } = miejsce.mgla.plan, { x, z } = ukryta.sciana;
  ukryta.otwarta = true;
  miejsce.grupa.remove(ukryta.mur);
  miejsce.odcinki = [...miejsce.odcinki, ...ukryta.odc]; miejsce.wezly = przygotujWezly({ odc: miejsce.odcinki });
  for (let i = 0; i < 3; i++) rozprysnij(x, 0.6 + i, z, "ziemia", 22, 5);
  wstrzasnij(0.35); zagrajDzwiek("mocny");
  przygotujMgle();
  if (!wyprawa.zabrane?.includes(wyprawa.komnata)) postawSkrzynie(...ukryta.skrzynia, { ukryta: true });
  oglos("Ukryta komnata!", "Tego miejsca nie ma na żadnej mapie.");
}
// Mimikiem może być każda skrzynia w lochu poza samouczkiem. Klucz i los wynikają z miejsca, więc u całej drużyny są takie same.
const kluczSkrzyni = (s) => (s.ukryta ? 0 : 1 + (Math.round(s.x) + 200) * 401 + Math.round(s.z) + 200);
const losMimika = (s) => losKomnaty(31 + kluczSkrzyni(s))();
const podstawaMimika = (s) => (wyprawa.krater ? 0 : s.ukryta ? LABIRYNT.mimik : LABIRYNT.mimikZwykly);
// Pełne rozbrajanie zeruje szansę przy każdej skrzyni.
const szansaMimika = (s) => podstawaMimika(s) * Math.max(0, 1 - premia("rozbrajanie") / LABIRYNT.mimik);
function otworzSkrzynie(s = skrzyniaObok()) {
  if (!s || s.otwarta) return;
  if (!miejsce.mimiki?.has(kluczSkrzyni(s)) && losMimika(s) < szansaMimika(s)) {
    if (!wyprawa.wspolny) return wypuscMimika(s, bohater);
    // O mimiku we wspólnym lochu rozstrzyga gospodarz. Gdy przez 2 sekundy nie odpowie, skrzynia otwiera się zwyczajnie.
    if (s.prosba === undefined) { s.prosba = czasGry; return zrobNaPietrze("mimik", kluczSkrzyni(s)); }
    if (czasGry - s.prosba < 2) return;
  }
  if (premia("rozbrajanie") > 0 && !wyprawa.krater) dziennik("Skrzynia sprawdzona. Żadnych zębów.", "#a8ffb8");
  s.otwarta = true; s.kat = 0;
  if (s.ukryta) zapamietajZabrane();
  zawartoscSkrzyni(s, s);
}
// Skarb ze skrzyni s wypada w miejscu o: przy skrzyni albo przy pokonanym mimiku.
function zawartoscSkrzyni(s, o) {
  if (s.ukryta) return skarbUkrytej(o);
  if (s.zagadka) return otworzSkarbiec(o);
  const w = { x: o.x, z: o.z + (o === s ? 1.6 : 0), id: "kamienGlosu", rodzaj: "elita", poziom: poziomNagrody(poziomWyprawy()), strefa: wyprawa.loch };
  if (wyprawa.krater) skrzyniaPoczatku(w); else wyrzucLupy(w);
  rozprysnij(o.x, 1, o.z, "swiatlo", 30); zagrajDzwiek("skrzynia");
}
// miejsce.mimiki: klucz skrzyni → { nr wroga, skrzynia }. Skrzyni nie ma, gdy ten gracz otworzył swoją wcześniej, więc nie dostaje skarbu drugi raz.
function zapiszMimika(klucz, nr, s) {
  const zamknieta = s && !s.otwarta ? s : null;
  (miejsce.mimiki ||= new Map()).set(klucz, { nr, skrzynia: zamknieta });
  if (!zamknieta) return;
  s.otwarta = true; miejsce.grupa.remove(s.model.grupa);
  for (const [k, lista] of miejsce.przeszkody) miejsce.przeszkody.set(k, lista.filter(([x, z]) => x !== s.x || z !== s.z));
  if (s.ukryta) zapamietajZabrane();
}
function skarbMimika(w) { const m = [...(miejsce.mimiki?.values() || [])].find((x) => x.nr === w.nr); if (m?.skrzynia) zawartoscSkrzyni(m.skrzynia, w); }
// Mimik jest jeden na całą drużynę, a skarb po nim dostaje każdy, kto nie otworzył swojej skrzyni wcześniej.
function wypuscMimika(s, kto) {
  const w = dodajWroga("mimik", s.x, s.z, poziomWyprawy(), { rodzaj: "elita", sila: miejsce.silaKomnaty });
  w.nr ||= ++nrWroga;
  w.nazwa = "Mimik"; w.tlo = true; w.kat = katDo(w, kto); w.model.grupa.rotation.y = w.kat; w.poSmierci = () => skarbMimika(w);
  zapiszMimika(kluczSkrzyni(s), w.nr, s);
  oglos("To mimik!", "Skrzynia miała zęby.");
  zagrajDzwiek("sztuczka"); wstrzasnij(0.4); rozprysnij(s.x, 1, s.z, "krew", 20);
  // Pierwsze ugryzienie jest z zaskoczenia, ale samo nie zabija.
  if (!wyprawa.wspolny) { w.atak = 0; zranBohatera(Math.min(w.sila * 1.6, bohater.zycie * 0.5), w, "ugryzienie mimika"); }
  rozzlosc(w, kto); w.cel = kto; w.przerwa = 0.9;
}
// Zapamiętane, żeby po ponownym wejściu na to piętro ukrytej skrzyni już nie było.
function zapamietajZabrane() { (wyprawa.zabrane ||= []).push(wyprawa.komnata); if (postac.trwa) { postac.trwa.zabrane = [...wyprawa.zabrane]; zapiszGre(); } }
function skarbUkrytej(o) {
  const { loch, rozmiar } = wyprawa, poziom = poziomNagrody(poziomWyprawy()), { ranga } = ROZMIARY[rozmiar], gdzie = { x: o.x, z: o.z };
  polozLup(gdzie, { sprzet: losowyLup(poziom, loch, Math.random() < 0.2 ? "epicki" : "rzadki", ranga) });
  for (let i = 0; i < 4; i++) polozLup(gdzie, { zloto: Math.round((3 + poziom * 1.3) * 4) });
  polozLup(gdzie, { mikstura: 1 }); polozLup(gdzie, { material: SUROWCE_LOCHOW[loch], ile: 2 });
  if (!wyprawa.koszmar && Math.random() < 0.12) znajdzMapeSkarbu("Na dnie skrzyni leży zwinięta mapa.");
  slup(o.x, o.z, "swiatlo", 1.2); zagrajDzwiek("skrzynia");
}

PRZECIWNICY.mimik = { slabosc: ["ogien", "ostrze"], odpornosc: ["trucizna"], ciezki: true, rozmiar: 1.2, nazwa: "Mimik", zycie: 48, atak: [6, 9], doswiadczenie: 30, lupy: { skora: [1, 2] } };
WYGLADY.mimik = ["mimik", {}];
BUDOWY.mimik = () => {
  const zeby = (b2, y, z, dol) => { for (let i = 0; i < 7; i++) b2.dodaj(stozek(0.055, 0.2), KOSC, [-0.42 + i * 0.14, y, z], [dol ? 0 : Math.PI, 0, 0]); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) b2.dodaj(stozek(0.05, 0.17), KOSC, [k * 0.48, y, z - 0.16 - i * 0.16], [dol ? 0 : Math.PI, 0, 0]); };
  return [
    ["korpus", "", [0, 0.16, 0], (b2) => {
      b2.dodaj(kostka(1.1, 0.5, 0.7), DREWNO, [0, 0.25, 0]).dodaj(kostka(0.98, 0.06, 0.58), "#4a0f1a", [0, 0.5, 0]);
      for (const x of [-0.45, 0.45]) b2.dodaj(kostka(0.1, 0.52, 0.74), ZLOTO, [x, 0.26, 0]);
      zeby(b2, 0.6, 0.31, true);
      b2.dodaj(obly([[0, 0.5, -0.1, 0.13], [0.05, 0.6, 0.28, 0.12], [0.12, 0.38, 0.52, 0.1], [0.16, 0.12, 0.66, 0.05], [0.14, 0.02, 0.8, 0.004]], 10, 0.5), "#c03a55");
      for (const [x, z] of [[-0.42, 0.24], [0.42, 0.24], [-0.42, -0.24], [0.42, -0.24]]) b2.dodaj(obly([[x, 0.06, z, 0.1], [x * 1.25, -0.06, z * 1.3, 0.08], [x * 1.3, -0.15, z * 1.6, 0.05]], 8), "#6a4028");
    }],
    ["wieko", "korpus", [0, 0.5, -0.35], (b2, s) => {
      b2.dodaj(walec(0.36, 0.36, 1.1, 8), "#9a6a3e", [0, 0.02, 0.35], [0, 0, Math.PI / 2]);
      zeby(b2, -0.06, 0.66, false);
      for (const k of [-1, 1]) { b2.dodaj(kula(0.12), "#e8e0c8", [k * 0.22, 0.3, 0.52]); s.dodaj(kula(0.07), "#ffb020", [k * 0.22, 0.32, 0.6]); }
    }],
  ];
};
