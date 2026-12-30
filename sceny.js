// Pokazywanie opowieści: sceny z portretami, kolejka scen, Iskra lecąca obok bohatera, wspomnienia i okno „Niebo”.

BUDOWY.iskra = () => [["korpus", "", [0, 0.5, 0], (b2, s) => {
  s.dodaj(kula(0.2, 2), "#fff3b8");
  for (let i = 0; i < 10; i++) { const y = 1 - 2 * (i + 0.5) / 10, r = Math.sqrt(1 - y * y), a = i * 2.4, k = [Math.cos(a) * r, y, Math.sin(a) * r]; if (k[2] < 0.75) s.dodaj(new THREE.OctahedronGeometry(0.09), i % 2 ? "#ffd86a" : "#ffe9a0", k.map((v) => v * 0.25), [0, 0, 0], [0.8, 0.8, 0.8]); }
  for (const x of [-0.065, 0.065]) b2.dodaj(kula(0.026, 1), "#3a2a50", [x, 0.03, 0.185], [], [0.8, 1.3, 0.6]);
}]];
const OSOBY_SCEN = {
  Iskra: ["iskra", {}], "Sołtys Bogna": "soltys", "Przewoźnik Milan": "przewoznik", "Kowal Dobromir": "kowal", "Zielarka Mira": "zielarka", "Kupiec Jarema": "kupiec", "Karczmarka Jagna": "karczmarka", "Tropicielka Sawa": "tropicielka", "Budowniczy Gniewko": "budowniczy", "Wróżbita Ziemowit": "wrozbita",
  "Ocalona dziewczynka": ["czlowiek", { kobieta: true, szer: 4.6, szata: true, wlosy: "#a8703c", warkocz: true, tunika: "#8a4a5a", glowaR: 7 }], "Ten, który opowiada": () => WYGLADY.opowiadacz, Astra: () => WYGLADY.krolowaGwiazd, "Księga": () => WYGLADY.ksiazka, Wilk: () => WYGLADY.wilk, Giermek: () => WYGLADY.giermek, Duszek: () => WYGLADY.duszek, Paladynka: () => WYGLADY.paladynka, "Łotrzyca": () => WYGLADY.lotrzyca,
};
const wygladOsoby = (kto) => {
  const o = OSOBY_SCEN[kto];
  if (postac?.rywal?.imie === kto) return wygladBohatera(postac.rywal);
  if (o) return typeof o === "string" ? NPC[o].wyglad : typeof o === "function" ? o() : o;
  const id = Object.keys(PRZECIWNICY).find((x) => PRZECIWNICY[x].nazwa === kto);
  return id ? WYGLADY[id] : null;
};
// Portret to zdjęcie prawdziwego modelu, robione raz i zapamiętane.
const portrety = {};
let sztaluga = null;
// caly: pokazuje całą postać, a nie samą głowę.
function portret(kto, caly = false, kogo = postac) {
  if (kto !== "Ty" && portrety[kto]) return portrety[kto];
  const wyglad = kto === "Ty" ? null : wygladOsoby(kto);
  if (kto !== "Ty" && !wyglad) return null;
  const N = 220;
  if (!sztaluga) {
    const s = new THREE.Scene(), sw = new THREE.DirectionalLight("#fff0d8", 3), k = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
    sw.position.set(-2, 3, 4); s.add(sw, new THREE.HemisphereLight("#cfd8ff", "#4a3a50", 2)); s.background = new THREE.Color("#2a2140"); s.environment = scena.environment;
    sztaluga = { s, k, cel: new THREE.WebGLRenderTarget(N, N, { samples: 4 }) };
  }
  const { s, k, cel: plotno } = sztaluga, m = kto === "Ty" ? modelBohatera(kogo) : zbudujModel("portret-" + kto, wyglad, 1);
  ruszModel(m, { t: 1, idzie: 0, atak: -1, zamach: 0, pada: 0, przewrot: -1 });
  m.grupa.position.set(0, -300, 0); m.grupa.rotation.y = 0.35;
  s.add(m.grupa); m.grupa.updateMatrixWorld(true);
  const g = !caly && m.czesci.glowa, srodek = new THREE.Vector3(), pudlo = new THREE.Box3().setFromObject(g || m.grupa);
  pudlo.getCenter(srodek);
  // Długie włosy powiększają głowę, więc bohatera kadrujemy zawsze tak samo.
  if (kto === "Ty" && g) g.getWorldPosition(srodek);
  const r = kto === "Ty" && g ? 0.3 : Math.max(0.35, caly ? 0.85 : Math.min(g ? 1.5 : 2.6, pudlo.getSize(new THREE.Vector3()).length() * 0.5));
  k.position.set(srodek.x + r * 0.6, srodek.y + r * 0.35, srodek.z + r * 6.4); k.lookAt(srodek.x, srodek.y - r * 0.25, srodek.z); k.updateMatrixWorld();
  const mglaWojny = WSPOLNE.mglaZasieg.value;
  WSPOLNE.mglaZasieg.value = 0; // portret stoi poza mapą lochu, więc mgła wojny by go zaciemniła
  rysownik.setRenderTarget(plotno); rysownik.render(s, k);
  WSPOLNE.mglaZasieg.value = mglaWojny;
  const dane = new Uint8Array(N * N * 4);
  rysownik.readRenderTargetPixels(plotno, 0, 0, N, N, dane);
  rysownik.setRenderTarget(null);
  s.remove(m.grupa);
  const c1 = el("canvas"), p = c1.getContext("2d"), o = p.createImageData(c1.width = N, c1.height = N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = ((N - 1 - y) * N + x) * 4, j = (y * N + x) * 4; for (let q = 0; q < 3; q++) o.data[j + q] = 255 * Math.min(1, Math.pow(dane[i + q] / 255, 1 / 2.2)); o.data[j + 3] = 255; }
  p.putImageData(o, 0, 0);
  const url = c1.toDataURL();
  if (kto !== "Ty") portrety[kto] = url;
  return url;
}

// ---------- Scena ----------

let trwaScena = null; // { kwestie, i, po, pisze }
function pokazScene(kwestie, po = null) {
  trwaScena = { kwestie: [...kwestie], i: -1, po };
  okno = "scena";
  klawisze.clear(); myszAtakuje = false;
  element("scena").hidden = false; element("zaslona").hidden = true; element("hud").classList.add("przygaszony");
  dalejScena();
}
function dalejScena() {
  const s = trwaScena;
  if (!s) return;
  // Pierwsze naciśnięcie dokańcza zdanie, drugie przechodzi dalej.
  if (s.pisze) { clearInterval(s.pisze); s.pisze = 0; element("scena-tekst").textContent = s.kwestie[s.i][1]; return; }
  if (s.wybiera) return;
  const k = s.kwestie[++s.i];
  if (!k) return zamknijScene();
  if (k.epilog) { s.kwestie.push(...(k.epilog === true ? epilog() : k.epilog())); return dalejScena(); }
  if (k.wybor) return pokazWybor(k.wybor);
  const [kto, tekst] = k, obraz = kto ? portret(kto) : null, e = element("scena-tekst");
  element("scena-kto").textContent = kto === "Ty" ? (odlozonaPostac || postac).imie : kto;
  element("scena").classList.toggle("opis", !kto);
  element("scena-portret").hidden = !obraz; if (obraz) element("scena-portret").src = obraz;
  element("scena-wybor").replaceChildren(); element("scena-dalej").hidden = element("scena-pomin").hidden = false;
  if (ustawienia.bezPisania || matchMedia("(prefers-reduced-motion: reduce)").matches) { e.textContent = tekst; return; }
  let n = 0;
  e.textContent = "";
  s.pisze = setInterval(() => { n += 2; e.textContent = tekst.slice(0, n); if (n % 6 === 0) zagrajDzwiek("litera"); if (n >= tekst.length) { clearInterval(s.pisze); s.pisze = 0; } }, 28);
}
function pokazWybor(lista) {
  const s = trwaScena;
  s.wybiera = true;
  element("scena").classList.add("opis"); element("scena-kto").textContent = ""; element("scena-portret").hidden = true; element("scena-dalej").hidden = element("scena-pomin").hidden = true;
  element("scena-tekst").textContent = "Co robisz?";
  element("scena-wybor").replaceChildren(...lista.map(([tekst, skutek, dalej], i) => guzik(skutek ? `${i + 1}. ${tekst}` : tekst, () => { s.wybiera = false; skutek(); zagrajDzwiek("moneta"); s.kwestie.splice(s.i + 1, 0, ...(dalej || [])); przeliczPostac(); zapiszGre(); dalejScena(); }, !skutek, "glowny")));
}
// Pominięcie przeskakuje do najbliższego wyboru, bo wyboru nie da się pominąć.
function pominScene() {
  const s = trwaScena;
  if (!s || s.wybiera) return;
  if (s.pisze) { clearInterval(s.pisze); s.pisze = 0; }
  const n = s.kwestie.findIndex((k, i) => i > s.i && (k.wybor || k.epilog));
  if (n < 0) return zamknijScene();
  s.i = n - 1; dalejScena();
}
function zamknijScene() {
  const { po, pisze } = trwaScena;
  clearInterval(pisze); trwaScena = null; okno = null;
  element("scena").hidden = true; element("hud").classList.remove("przygaszony");
  zapiszGre();
  po?.();
}
function klawiszSceny(z) {
  z.preventDefault();
  if (z.repeat) return;
  const n = /^(Digit|Numpad)(\d)$/.exec(z.code);
  if (z.code === "Escape") pominScene();
  else if (n) element("scena-wybor").children[n[2] - 1]?.click();
  else if (["Space", "Enter", "KeyE"].includes(z.code)) { if (z.target.closest?.("#scena-wybor")) z.target.click(); else dalejScena(); }
}

// ---------- Kolejka ----------

// Sceny czekają na spokojną chwilę i są w zapisie, więc nic nie przepada po wyjściu z gry.
function zaplanujScene(id) {
  if (odlozonaPostac || !SCENY[id] || postac.widziane[id] || postac.kolejka.includes(id)) return;
  postac.kolejka.push(id);
}
let spokojOd = 0;
function ruszOpowiesc(dt) {
  if (odlozonaPostac || bohater.martwy || wyprawa?.wspolny && wyprawa.stan === "walka") return ruszIskre(dt);
  const [id] = postac.kolejka, boss = id?.startsWith("boss-");
  if (id) {
    if (boss && (!wyprawa || !wrogowie.some((w) => w.rodzaj === "boss" && !w.martwy))) { postac.kolejka.shift(); return; }
    spokojOd = boss || !wrogowie.some((w) => !w.martwy && w.stan === "goni") ? spokojOd + dt : 0;
    if (spokojOd > (boss ? 0.4 : 1.6)) { spokojOd = 0; postac.kolejka.shift(); postac.widziane[id] = 1; pokazScene(SCENY[id]()); }
  }
  ruszIskre(dt);
}

// ---------- Iskra ----------

let iskra = null, iskraMowiOd = 25;
const iskraJest = () => !odlozonaPostac && Boolean(postac.widziane.prolog) && (postac.decyzje.iskra !== "niebo" || Boolean(postac.ukonczone.korona && postac.widziane["kraina-glebia"] && (postac.decyzje.arksi !== "rozbita" || postac.widziane["kraina-wyspy"])));
function ruszIskre(dt) {
  if (!iskraJest()) { if (iskra) { scena.remove(iskra.model.grupa); iskra = null; } return; }
  const cx = bohater.x + Math.sin(bohater.kat + 2.3) * 1.15, cz = bohater.z + Math.cos(bohater.kat + 2.3) * 1.15;
  if (!iskra) { iskra = { model: zbudujModel("iskra", ["iskra", {}], 0.62), x: cx, z: cz, tekst: "", t: 0 }; scena.add(iskra.model.grupa); }
  if (Math.hypot(iskra.x - cx, iskra.z - cz) > 14) Object.assign(iskra, { x: cx, z: cz });
  // Gdy w pobliżu jest wspomnienie, Iskra ciągnie w jego stronę.
  const w = miejsce.wspomnienie, slyszy = w && odleglosc(w, bohater) < 45, kat = slyszy ? katDo(bohater, w) : 0, m = Math.min(1, dt * 4);
  iskra.x += ((slyszy ? bohater.x + Math.sin(kat) * 2 : cx) - iskra.x) * m; iskra.z += ((slyszy ? bohater.z + Math.cos(kat) * 2 : cz) - iskra.z) * m;
  const g = iskra.model.grupa, y = miejsce.wysokosc(iskra.x, iskra.z) + 1.5 + Math.sin(czasGry * 2.4) * 0.14;
  g.position.set(iskra.x, y, iskra.z); g.rotation.y = slyszy ? kat : widok.kat + Math.sin(czasGry * 0.7) * 0.6;
  if (Math.random() < dt * 9) czastka(iskra.x, y + 0.3, iskra.z, (Math.random() - 0.5) * 0.4, -0.2, (Math.random() - 0.5) * 0.4, "#ffd86a", 0.8, 0.4);
  if (slyszy && !w.zapowiedziane) { w.zapowiedziane = true; iskraMowi("Słyszysz? Ktoś tu powtarza swoje imię. Leć za mną!"); }
  iskra.t -= dt; iskraMowiOd -= dt;
  if (iskraMowiOd <= 0 && !postac.kolejka.length) { iskraMowiOd = 55 + Math.random() * 60; if (!bohater.wWalce) iskraMowi(losowy(GADANIE_ISKRY[jestNoc() && !wyprawa && Math.random() < 0.6 ? "noc" : wyprawa ? "loch" : wBezpiecznym() ? "miasto" : "dzicz"])); }
  if (bohater.zycie < maksZycie() * 0.25 && bohater.wWalce && !(iskra.ranyOd > czasGry)) { iskra.ranyOd = czasGry + 40; iskraMowi(losowy(GADANIE_ISKRY.rany)); }
}
const jestNoc = () => typeof pora === "function" && pora() === "noc";
function iskraMowi(tekst) { if (iskra) { iskra.tekst = tekst; iskra.t = 2.6 + tekst.length * 0.05; } }

// ---------- Wspomnienia ----------

// W każdej strefie krainy leży jedno. Miejsce zależy od strefy i jest takie samo dla wszystkich.
function postawWspomnienia() {
  miejsce.wspomnienia = [];
  if (odlozonaPostac) return;
  for (const s of miejsce.strefy) {
    if (postac.wspomnienia.includes(s.id) || LOCHY[s.id].dodatek) continue;
    const los = losowanie(LOCHY[s.id].poziom * 97 + 41);
    for (let i = 0; i < 80; i++) {
      const a = los() * 6.3, d = SWIAT.strefa * (0.75 + los() * 0.35), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d;
      if (Math.hypot(x, z) < SWIAT.miasto + 14 || Math.hypot(x, z) > SWIAT.granica - 8 || !wolneMiejsce(x, z, 1.5) || gniazda.some((g) => Math.hypot(g.x - x, g.z - z) < 5)) continue;
      const m = zbudujModel("wspomnienie", ["wspomnienie", {}], 1), y = miejsce.wysokosc(x, z);
      m.grupa.position.set(x, y, z); miejsce.grupa.add(m.grupa);
      miejsce.wspomnienia.push({ id: s.id, x, z, y, model: m });
      break;
    }
  }
}
BUDOWY.wspomnienie = () => [["korpus", "", [0, 0, 0], (b2, s) => { s.dodaj(new THREE.OctahedronGeometry(0.28), "#fff6d0", [0, 0.9, 0], [], [0.7, 1.4, 0.7]).dodaj(kolko(0.5, 0.025, Math.PI * 2, 24), "#a8d8ff", [0, 0.9, 0], [1.2, 0, 0]).dodaj(kolko(0.62, 0.02, Math.PI * 2, 24), "#ffd86a", [0, 0.9, 0], [1.9, 0.5, 0]); for (const [x, z] of [[0.5, 0.2], [-0.4, 0.4], [0.1, -0.5]]) b2.dodaj(glaz(0.2, 1, 2), "#6d6880", [x, 0.05, z]); }]];
function ruszWspomnienia() {
  let blisko = null;
  for (const w of miejsce.wspomnienia || []) { const d = odleglosc(w, bohater); w.model.grupa.visible = d < 60; if (d < 60) { w.model.grupa.rotation.y = czasGry * 0.8; w.model.grupa.position.y = w.y + Math.sin(czasGry * 1.6) * 0.12; } if (!blisko || d < odleglosc(blisko, bohater)) blisko = w; }
  miejsce.wspomnienie = blisko;
}
function zbierzWspomnienie(w) {
  const [kto, tekst] = WSPOMNIENIA[w.id];
  postac.wspomnienia.push(w.id);
  miejsce.grupa.remove(w.model.grupa); miejsce.wspomnienia = miejsce.wspomnienia.filter((x) => x !== w); miejsce.wspomnienie = null;
  slup(w.x, w.z, "swiatlo", 1.2); unoszace(w.x, w.y, w.z, "swiatlo", 40, 1.2); zagrajDzwiek("wspomnienie");
  postac.punkty += 2;
  const n = postac.wspomnienia.length, ostatnie = !niedokonczoneWspomnienia() && IMIONA_NIEBA.includes(w.id);
  pokazScene([["", `Światło układa się w szept: „${kto}”.`], ["", tekst], ["Iskra", ostatnie ? "To już wszyscy. Siedemnaście imion. Pamiętam je. Ty też? Razem to już prawie… niebo." : n === 1 ? "Teraz już nie zginie. My pamiętamy. Zobacz w górę, zapaliła się mała gwiazda! Znajdziesz ją w oknie „Niebo”." : losowy(["Teraz już nie zginie.", "Pamiętamy. To wystarczy.", "Słyszysz, jak ucichło? To ulga.", "Następna gwiazda. Widzisz ją?"])]], () => dziennik("Wspomnienie: +2 punkty statystyk", "#ffe08a"));
  sprawdzOsiagniecia();
}

// Okno „Niebo”: każde imię to gwiazda.
const GWIAZDY_NIEBA = [[80, 210], [140, 150], [215, 175], [265, 110], [330, 60], [400, 95], [455, 50], [520, 90], [575, 150], [640, 120], [690, 190], [630, 245], [560, 225], [480, 200], [410, 240], [330, 215], [365, 160], [110, 258], [235, 264], [505, 264], [640, 262], [718, 128], [668, 48], [590, 26], [505, 34]]; // cztery przedostatnie to imiona z Głębi, odbite w wodzie, a cztery ostatnie to imiona z Podniebnych Wysp
function rysujNiebo() {
  const m = el("canvas", "", "niebo"), p = m.getContext("2d"), ids = Object.keys(WSPOMNIENIA), los = losowanie(5);
  m.width = 1520; m.height = 600; p.scale(2, 2);
  const tlo = p.createLinearGradient(0, 0, 0, 300); tlo.addColorStop(0, "#0d0b22"); tlo.addColorStop(1, "#2b2350"); p.fillStyle = tlo; p.fillRect(0, 0, 760, 300);
  for (let i = 0; i < 160; i++) { p.fillStyle = `rgba(255,255,255,${0.1 + los() * 0.35})`; p.fillRect(los() * 760, los() * 300, 1.2, 1.2); }
  p.lineWidth = 1; ids.forEach((id, i) => { if (!i || !postac.wspomnienia.includes(id) || !postac.wspomnienia.includes(ids[i - 1])) return; p.strokeStyle = "#ffe9a070"; p.beginPath(); p.moveTo(...GWIAZDY_NIEBA[i - 1]); p.lineTo(...GWIAZDY_NIEBA[i]); p.stroke(); });
  ids.forEach((id, i) => { const [x, y] = GWIAZDY_NIEBA[i], jest = postac.wspomnienia.includes(id); if (jest) { const g = p.createRadialGradient(x, y, 0, x, y, 17); g.addColorStop(0, "#fffbe0"); g.addColorStop(0.2, "#ffe08a"); g.addColorStop(1, "#ffe08a00"); p.fillStyle = g; p.beginPath(); p.arc(x, y, 17, 0, 7); p.fill(); p.textAlign = "center"; podpis(p, WSPOMNIENIA[id][0], x, y + 27, "#fff3c8", 11, 400); } else { p.strokeStyle = "#8a80b0"; p.beginPath(); p.arc(x, y, 3.5, 0, 7); p.stroke(); } });
  const brak = ids.filter((id) => !postac.wspomnienia.includes(id));
  return [el("p", `Zapalone imiona: ${postac.wspomnienia.length} z ${ids.length}. Każde daje 2 punkty statystyk, a wszystkie razem coś jeszcze.`), m,
    brak.length ? el("p", `Wciąż ktoś woła: ${brak.filter((id) => krainaOtwarta(krainaLochu(id))).map((id) => LOCHY[id].nazwa).join(", ") || "daleko, w krainach, których jeszcze nie znasz"}. Szukaj na obrzeżach strefy. Gdy podejdziesz, Iskra poleci w dobrą stronę.`, "ciche") : el("p", "Nikt już nie woła. Wszyscy są zapamiętani.", "nagroda"),
    ...postac.wspomnienia.map((id) => el("details", "", "kafel", [el("summary", WSPOMNIENIA[id][0]), el("p", WSPOMNIENIA[id][1])]))];
}
