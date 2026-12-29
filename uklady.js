// Kształty komnat i droga przez nie. Komnata to suma odcinków [x1, z1, x2, z2, promień]: odcinek bez długości to okrągła sala.

// we: gdzie staje bohater, wy: gdzie otwiera się portal, grupy: gdzie czekają wrogowie, skrzynia i wydarzenie: miejsca z boku.
// most: numery odcinków bez murów, zawieszonych nad przepaścią. slupy: kolumny, za którymi można się schować.
const UKLADY = {
  sala: { odc: [[0, 0, 0, 0, 21]], we: [0, 16], wy: [0, -15], grupy: [[0, -5]], skrzynia: [-13, -9], wydarzenie: [13, 2], slupy: [[-11, 7], [11, 7], [-11, -9], [11, -9]] },
  korytarz: { odc: [[0, 22, 0, 22, 8.5], [0, 22, 0, -20, 5.2], [0, 0, 0, 0, 8], [0, -22, 0, -22, 11]], we: [0, 24], wy: [0, -28], grupy: [[0, 1], [0, -20]], skrzynia: [-7, -24], wydarzenie: [6, 22], slupy: [[-6, -18], [6, -18]] },
  zakret: { odc: [[-15, 18, -15, 18, 9], [-15, 18, -15, -8, 5], [-15, -8, 13, -8, 5.5], [13, -8, 13, -8, 8], [13, -8, 13, -22, 5], [13, -24, 13, -24, 10]], we: [-15, 21], wy: [13, -29], grupy: [[-13, -7], [13, -21]], skrzynia: [19, -21], wydarzenie: [-20, 18], slupy: [[7, -20]] },
  mosty: { odc: [[0, 23, 0, 23, 8], [0, 0, 0, 0, 10], [0, -24, 0, -24, 11], [-23, 0, -23, 0, 7], [0, 16, 0, -14, 2.6], [-17, 0, 0, 0, 2.3]], most: [0, 1, 2, 3, 4, 5], we: [0, 25], wy: [0, -30], grupy: [[0, 0], [0, -23]], skrzynia: [-25, 0], wydarzenie: [5, 23], slupy: [[-5, -26], [5, -26]] },
  krzyz: { odc: [[0, 24, 0, -24, 5.5], [-22, 0, 22, 0, 5.5], [0, 0, 0, 0, 11], [0, -25, 0, -25, 9], [-23, 0, -23, 0, 7.5], [23, 0, 23, 0, 7.5]], we: [0, 25], wy: [0, -29], grupy: [[0, 0], [0, -23]], skrzynia: [-24, 0], wydarzenie: [24, 0], slupy: [[-6, 6], [6, 6], [-6, -6], [6, -6]] },
  krag: { odc: [[0, 0, 0, 0, 22]], duze: [[0, 0, 7]], we: [0, 17], wy: [0, -17], grupy: [[-14, 0], [12, -9]], skrzynia: [15, 5], wydarzenie: [-9, 13], slupy: [], wezly: [[14, 0], [-14, 0], [0, 14], [0, -14], [10, 10], [-10, 10], [10, -10], [-10, -10]] },
  blizniacze: { odc: [[-13, 14, -13, 14, 11], [13, -14, 13, -14, 12], [-13, 14, 13, 14, 4.2], [-13, 14, -13, -14, 4.2], [13, 14, 13, -14, 4.2], [-13, -14, 13, -14, 4.2]], we: [-15, 18], wy: [16, -20], grupy: [[-9, 9], [12, -13]], skrzynia: [-13, -14], wydarzenie: [13, 14], slupy: [[13, -9], [9, -18], [-17, 10]] },
  schody: { odc: [[0, 20, 0, 20, 10], [0, 20, -14, 2, 4.8], [-14, 2, -14, 2, 8.5], [-14, 2, 10, -14, 4.8], [10, -18, 10, -18, 12]], we: [0, 23], wy: [12, -24], grupy: [[-13, 2], [9, -17]], skrzynia: [-19, 3], wydarzenie: [6, 19], slupy: [[5, -20], [15, -17]] },
  arena: { odc: [[0, 0, 0, 0, 22]], we: [0, 17], wy: [0, -8], grupy: [[0, -4]], skrzynia: [-15, 0], wydarzenie: [14, 0], slupy: [[0, -14], [-13.3, -4.3], [13.3, -4.3], [-8.2, 11.3], [8.2, 11.3]] },
};
const UKLADY_WALKI = Object.keys(UKLADY).filter((id) => id !== "arena");

// Jak głęboko punkt leży wewnątrz komnaty (ujemnie: za murem) i który odcinek jest najbliżej.
function wnetrze(x, z) {
  let najlepiej = -1e9, gdzie = null;
  for (const o of miejsce.odcinki) {
    const [x1, z1, x2, z2, r] = o, dx = x2 - x1, dz = z2 - z1, dd = dx * dx + dz * dz, t = dd ? ogranicz(((x - x1) * dx + (z - z1) * dz) / dd, 0, 1) : 0;
    const px = x1 + dx * t, pz = z1 + dz * t, w = r - Math.hypot(x - px, z - pz);
    if (w > najlepiej) { najlepiej = w; gdzie = [px, pz, r]; }
  }
  return [najlepiej, gdzie];
}
function pilnujMurow(o, r) {
  const [ile, [px, pz, pr]] = wnetrze(o.x, o.z), brak = Math.min(r, pr * 0.8) - ile;
  if (brak <= 0) return;
  const d = Math.hypot(o.x - px, o.z - pz) || 1;
  o.x -= (o.x - px) / d * brak; o.z -= (o.z - pz) / d * brak;
}

// ---------- Droga ----------

// Czy między punktami nie ma muru ani wielkiej przeszkody.
function widac(a, b2) {
  if (!miejsce.odcinki) return true;
  const d = odleglosc(a, b2), n = Math.ceil(d / 1.3);
  for (let i = 1; i < n; i++) { const x = a.x + (b2.x - a.x) * i / n, z = a.z + (b2.z - a.z) * i / n; if (wnetrze(x, z)[0] < 0.7 || miejsce.duze.some(([q, w, r]) => Math.hypot(x - q, z - w) < r + 0.5)) return false; }
  return true;
}
function przygotujWezly(u) {
  const punkty = [...(u.wezly || [])];
  for (const [x1, z1, x2, z2] of u.odc) for (const p of [[x1, z1], [x2, z2]]) if (!punkty.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.5) && !(u.duze || []).some(([a, b2, r]) => Math.hypot(a - p[0], b2 - p[1]) < r + 0.5)) punkty.push(p);
  const w = punkty.map(([x, z]) => ({ x, z, obok: [] }));
  for (const a of w) for (const b2 of w) if (a !== b2 && widac(a, b2)) a.obok.push([b2, odleglosc(a, b2)]);
  return w;
}
// Najbliższy punkt pośredni na drodze do celu. Zapamiętany na chwilę, bo liczenie trasy trochę trwa.
// Na punkcie pośrednim może coś stać (broniony kryształ), więc wtedy wystarczy podejść obok.
const minal = (kto, w) => odleglosc(kto, w) <= (wolneMiejsce(w.x, w.z, 0.5) ? 1.2 : 2.6);
// Dijkstra na kilku węzłach: droga od punktu do każdego z nich.
function kosztyDrogi(cel) {
  const w = miejsce.wezly, koszt = new Map(w.map((x) => [x, widac(cel, x) ? odleglosc(cel, x) : Infinity])), czekaja = new Set(w);
  while (czekaja.size) {
    let x = null;
    for (const y of czekaja) if (!x || koszt.get(y) < koszt.get(x)) x = y;
    czekaja.delete(x);
    for (const [y, d] of x.obok) if (koszt.get(x) + d < koszt.get(y)) koszt.set(y, koszt.get(x) + d);
  }
  return koszt;
}
function naDrodze(kto, cel) {
  if (miejsce.wyspy) return drogaWyspami(kto, cel);
  const t = kto.trasa, uparty = kto.uparty > czasGry; // uparty: utknął, więc idzie pewną drogą przez środki sal i jej nie zmienia
  if (uparty && t && t.pewna && !minal(kto, t.przez) && miejsce.wezly.includes(t.przez)) return t.przez;
  if (!miejsce.odcinki || miejsce.odcinki.length === 1 && !miejsce.duze.length || widac(kto, cel)) { kto.trasa = null; return cel; }
  if (t && t.do > czasGry && !minal(kto, t.przez)) return t.przez;
  const w = miejsce.wezly, koszt = kosztyDrogi(cel);
  // Z miniętego punktu idzie tylko do bliższych celu, nigdy z powrotem.
  const tu = Math.min(...w.filter((x) => minal(kto, x)).map((x) => koszt.get(x)));
  let przez = null, wynik = Infinity;
  for (const x of w) { const d = odleglosc(kto, x) * (uparty ? 3 : 1) + koszt.get(x); if (d < wynik && koszt.get(x) < tu && !minal(kto, x) && widac(kto, x)) { wynik = d; przez = x; } }
  if (!przez) return cel;
  kto.trasa = { przez, do: czasGry + 0.5, pewna: uparty };
  return przez;
}

// ---------- Budowa ----------

// uklad: nazwa z UKLADY albo gotowy plan z labirynt.js.
function zbudujKomnate(id, ziarno, uklad = "sala") {
  usunMiejsce();
  const u = UKLADY[uklad] || uklad, ukryte = u.ukryta?.odc || [], wszystkie = [...u.odc, ...ukryte], wiecej = u.labirynt ? 2.2 : 1, m = MOTYWY[id], los = losowanie(ziarno * 71 + LOCHY[id].poziom * 13 + 3), grupa = new THREE.Group(), podloga = new THREE.Color(LOCHY[id].podloga), nadPrzepascia = (i) => u.most?.includes(i);
  const zasieg = Math.max(...wszystkie.map(([x1, z1, x2, z2, r]) => Math.max(Math.hypot(x1, z1), Math.hypot(x2, z2)) + r));
  miejsce = { rodzaj: "loch", loch: id, uklad: u.labirynt ? "labirynt" : uklad, plan: u, odcinki: wszystkie, duze: u.duze || [], kraina: krainaLochu(id), grupa, strefy: [], przeszkody: new Map(), kolumny: [], wysokosc: () => 0, granica: zasieg, doZwolnienia: [], bramy: [], npc: [] };
  const ciemne = podloga.clone().multiplyScalar(0.16).getStyle();
  ustawKlimat({ niebo: ciemne, mgla: [28, 68], swiatlo: [barwa(LOCHY[id].podloga, "#ffffff", 0.55).getStyle(), "#3a3044", 1.15], slonce: [barwa(m.pochodnie, "#ffffff", 0.55).getStyle(), 1.7] }, true);
  const b2 = new Bryla(), kamien = barwa(podloga, "#2a2634", 0.35), blok = () => kamien.clone().multiplyScalar(0.8 + los() * 0.4).getStyle();
  WSPOLNE.konceDrog.value.forEach((v) => v.set(0, 0));
  WSPOLNE.bruk.value.copy(podloga).multiplyScalar(1.25);
  // Posadzka z kół i prostokątów. Bruk pośrodku i goła ziemia przy ścianach liczą się same z położenia.
  const ziemia = podloga.clone().multiplyScalar(0.75), poz = [], trojkat = (...p) => poz.push(...p.flatMap(([x, z]) => [x, 0, z]));
  for (const [i, [x1, z1, x2, z2, r0]] of wszystkie.entries()) {
    const r = r0 + (nadPrzepascia(i) ? 0.35 : 1.6), n = 40, dl = Math.hypot(x2 - x1, z2 - z1);
    for (const [x, z] of dl ? [[x1, z1], [x2, z2]] : [[x1, z1]]) for (let k = 0; k < n; k++) { const a = k * 2 * Math.PI / n, c1 = (k + 1) * 2 * Math.PI / n; trojkat([x, z], [x + Math.sin(a) * r, z + Math.cos(a) * r], [x + Math.sin(c1) * r, z + Math.cos(c1) * r]); }
    if (dl) { const nx = (z2 - z1) / dl * r, nz = -(x2 - x1) / dl * r; trojkat([x1 + nx, z1 + nz], [x2 - nx, z2 - nz], [x2 + nx, z2 + nz]); trojkat([x1 + nx, z1 + nz], [x1 - nx, z1 - nz], [x2 - nx, z2 - nz]); }
  }
  const naPosadzce = poz.length / 3;
  // Skaliste podłoże za murami, żeby poza komnatą nie było pustego tła.
  if (!u.most) for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24, c1 = (k + 1) * Math.PI / 24, r = zasieg + 70; poz.push(0, -0.12, 0, Math.sin(a) * r, -0.12, Math.cos(a) * r, Math.sin(c1) * r, -0.12, Math.cos(c1) * r); }
  const p = new THREE.BufferGeometry(), n = poz.length / 3;
  p.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3));
  p.setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [0, 1, 0]).flat(), 3));
  p.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(n * 2).fill(0), 2));
  p.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [ziemia.r, ziemia.g, ziemia.b]).flat(), 3));
  p.setAttribute("naga", new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => 2 + (i < naPosadzce ? RODZAJE_POSADZEK.indexOf(m.posadzka || "bruk") : RODZAJE_POSADZEK.length)), 1)); // od 2 w górę: rodzaj posadzki
  const posadzka = new THREE.Mesh(p, MATERIAL_TERENU);
  posadzka.receiveShadow = true;
  miejsce.doZwolnienia.push(p);
  grupa.add(posadzka);
  // Mury idą po obrysie całej komnaty, a mosty mają tylko kamienny brzeg.
  const naObrysie = (x, z, i) => wszystkie.every((o, j) => { if (j === i) return true; const [x1, z1, x2, z2, r] = o, dx = x2 - x1, dz = z2 - z1, dd = dx * dx + dz * dz, t = dd ? ogranicz(((x - x1) * dx + (z - z1) * dz) / dd, 0, 1) : 0; return Math.hypot(x - x1 - dx * t, z - z1 - dz * t) > r + 0.45; });
  wszystkie.forEach(([x1, z1, x2, z2, r], i) => {
    const dl = Math.hypot(x2 - x1, z2 - z1), kat = Math.atan2(x2 - x1, z2 - z1), punkty = [], kr = nadPrzepascia(i) ? 1.5 : 3;
    const luk = (x, z, od, ile) => { const ilosc = Math.max(1, Math.round(ile * (r + 0.9) / kr)); for (let k = 0; k < ilosc; k++) { const a = od + ile * (k + 0.5) / ilosc; punkty.push([x + Math.sin(a) * (r + 0.5), z + Math.cos(a) * (r + 0.5), a]); } };
    if (!dl) luk(x1, z1, 0, Math.PI * 2);
    else {
      luk(x2, z2, kat - Math.PI / 2, Math.PI); luk(x1, z1, kat + Math.PI / 2, Math.PI);
      const ilosc = Math.max(1, Math.round(dl / kr));
      for (const bok of [-1, 1]) for (let k = 0; k < ilosc; k++) { const t = (k + 0.5) / ilosc, a = kat + bok * Math.PI / 2; punkty.push([x1 + (x2 - x1) * t + Math.sin(a) * (r + 0.5), z1 + (z2 - z1) * t + Math.cos(a) * (r + 0.5), a]); }
    }
    for (const [x, z, a] of punkty) {
      if (!naObrysie(x, z, i) || u.ukryta && i < u.odc.length && Math.hypot(x - u.ukryta.sciana.x, z - u.ukryta.sciana.z) < 3.4) continue;
      if (nadPrzepascia(i)) { b2.dodaj(kostka(1.45 + los() * 0.2, 0.7, 0.6), blok(), [x, 0.05, z], [0, a + (los() - 0.5) * 0.12, 0]).dodaj(glaz(0.7 + los() * 0.7, i, 2), blok(), [x, -1 - los() * 1.4, z], [los(), a, 0], [1.1, 1.7, 1]); continue; }
      const wiersze = 4 + (los() < 0.5 ? 1 : 0);
      for (let w = 0; w < wiersze; w++) if (w < 3 || los() > 0.35) b2.dodaj(kostka(kr + 0.35 + los() * 0.3, 0.94, 1.3 + los() * 0.5), blok(), [x + Math.sin(a) * 0.4, 0.4 + w * 0.9, z + Math.cos(a) * 0.4], [0, a + (los() - 0.5) * 0.06, 0]);
      if (los() < 0.7) { const q = 0.12 + los() ** 2 * 0.5, w = 0.9 + los() * 1.6; b2.dodaj(glaz(q, i, 2), blok(), [x - Math.sin(a) * w, q * 0.25, z - Math.cos(a) * w], [0, los() * 6, 0]); }
    }
  });
  if (u.most && !u.bezWody) { const plynna = m.kaluze && barwa(m.kaluze), goraca = plynna && plynna.r > plynna.b; woda(0, 0, zasieg + 26, m.kaluze ? barwa(m.kaluze, "#3a0a04", goraca ? 0.45 : 0.2).getStyle() : barwa(podloga, "#000000", 0.55).getStyle(), -4.5, Boolean(goraca)); for (let i = 0; i < 70; i++) { const a = los() * 6.3, d = Math.sqrt(los()) * (zasieg + 20), x = Math.cos(a) * d, z = Math.sin(a) * d; if (wnetrze(x, z)[0] < -3) b2.dodaj(glaz(0.6 + los() * 1.8, i, 3), blok(), [x, -4.5, z], [0, los() * 6, 0], [1.2, 0.35, 1]); } }
  for (const [x, z, r] of miejsce.duze) {
    // Zwalona wieża pośrodku komnaty.
    for (let w = 0; w < 6; w++) for (let k = 0; k < 13; k++) { const a = (k + (w % 2) * 0.5) * 0.4833; if (w < 3 || los() > (w - 2) * 0.24) b2.dodaj(kostka(r * 0.5, 0.94, 1.5), blok(), [x + Math.sin(a) * (r - 0.7), 0.4 + w * 0.9, z + Math.cos(a) * (r - 0.7)], [0, a, 0]); }
    b2.dodaj(glaz(r * 0.8, 3, 4), blok(), [x, 0.8, z], [], [1, 0.55, 1]);
    dodajPrzeszkode(x, z, r);
  }
  if (u.ukryta) murUkrytej(u.ukryta, b2, blok, los);
  for (const [x, z] of u.slupy) postawKolumne(b2, x, z, los, blok);
  if (!u.most) for (let i = 0; i < 90; i++) { const a = los() * 6.3, d = Math.sqrt(los()) * (zasieg + 14), x = Math.cos(a) * d, z = Math.sin(a) * d; if (wnetrze(x, z)[0] < -3) b2.dodaj(glaz(0.5 + los() * 1.3, i, 3), blok(), [x, 0, z], [0, los() * 6, 0], [1.2, 0.6, 1]); }
  dodajBryle(b2, null, 0, 0);
  // Pochodnie przy ścianach i ozdoby z dala od ścieżek.
  const ozdoby = paczkaOzdob(), wazne = [u.we, u.wy, u.skrzynia, u.wydarzenie, ...u.grupy], wolno = (x, z, r) => wnetrze(x, z)[0] > r && dalekoOdSkrytki(u, x, z) && wolneMiejsce(x, z, r) && wazne.every(([a, c1]) => Math.hypot(a - x, c1 - z) > 3.6);
  let pochodni = 0;
  for (let i = 0; i < 400 * wiecej ** 2 && pochodni < 9 * wiecej; i++) { const a = los() * 6.3, d = Math.sqrt(los()) * zasieg, x = Math.sin(a) * d, z = Math.cos(a) * d, w = wnetrze(x, z)[0]; if (w > 0.9 && w < 1.9 && wolno(x, z, 0.5) && (miejsce.pochodnie || []).every(([q, y]) => Math.hypot(q - x, y - z) > 9)) { pochodnia(ozdoby, "k", x, z, m.pochodnie); (miejsce.pochodnie ||= []).push([x, z]); pochodni++; } }
  for (const [rodzaj, ile, kolor] of m.ozdoby) for (let i = 0; i < Math.ceil(ile / 3 * wiecej ** 2); i++) {
    const a = los() * 6.3, d = Math.sqrt(los()) * zasieg, x = Math.cos(a) * d, z = Math.sin(a) * d, w = wnetrze(x, z)[0];
    if (w > 1.2 && w < 5 && wolno(x, z, 1.4)) ozdoby.dodaj("k", rodzaj, x, z, 0.7 + los() * 0.5, los() * 6.3, kolor);
  }
  if (!u.most) rozstawSprzety(id, ozdoby, los, zasieg, wolno);
  if (m.kaluze && !u.most) for (let i = 0; i < 4; i++) { const a = los() * 6.3, d = los() * zasieg, x = Math.cos(a) * d, z = Math.sin(a) * d; if (wolno(x, z, 2.6)) kaluza(x, z, 1 + los() * 1.4, m.kaluze); }
  ozdoby.gotowe(grupa);
  scena.add(grupa);
  // Dopiero teraz ukryta komnata znika z planu: nie da się do niej wejść ani jej zobaczyć, dopóki stoi mur.
  miejsce.odcinki = u.odc; miejsce.wezly = przygotujWezly(u);
  return u;
}
// Kolumna zasłania przed wielkimi ciosami bossów i zatrzymuje pociski.
function postawKolumne(b2, x, z, los, blok) {
  b2.dodaj(kostka(2.1, 0.5, 2.1), blok(), [x, 0.2, z]);
  b2.dodaj(toczony([[0, 0.4], [0.98, 0.44], [0.98, 0.6], [0.84, 0.74], [0.8, 1], [0.79, 2.6], [0.72, 4.5], [0.86, 4.72], [0.92, 4.9], [0, 4.92]], 40, 0.045), blok(), [x, 0, z], [0, los() * 6, 0]);
  b2.dodaj(kostka(2, 0.4, 2), blok(), [x, 5.1, z], [0, los() * 0.2, 0]);
  dodajPrzeszkode(x, z, 0.95);
  miejsce.kolumny.push({ x, z, r: 0.95 });
}
