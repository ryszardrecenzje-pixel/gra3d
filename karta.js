// Karta postaci w oknie Postać: żywy bohater obok statystyk, jego imię, klasa i poziom oraz obrazek do pokazania znajomym.
// Bohatera rysuje ten sam rysownik co grę: w rogu płótna, tuż przed klatką gry, a potem kopiujemy ten kawałek na kartę.

const KARTA = { w: 270, h: 330, obrazek: [1080, 1350], coIle: 7 }; // coIle: co ile sekund bohater sam zadaje cios
let karta = null; // { plotno, klucz, model, czas, kat, atak, ktory, doCiosu, ciagnie }
let scenaKarty = null; // { s, k, tlo: klasa, dla której jest tło }

const barwyKarty = () => TLA_IKON[TLA_DROG[postac.klasa]?.[0]] || TLA_IKON.stal;
function przygotujSceneKarty() {
  if (!scenaKarty) {
    const s = new THREE.Scene(), glowne = new THREE.DirectionalLight("#fff0d8", 3), tylne = new THREE.DirectionalLight("#a8b8ff", 2.2), podest = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.16, 40), new THREE.MeshStandardMaterial({ color: "#3a3150", roughness: 0.6, metalness: 0.3 })), obrecz = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.025, 8, 60), new THREE.MeshBasicMaterial({ color: "#ffd86a" }));
    glowne.position.set(-2, 3, 4); tylne.position.set(2.5, 2.5, -3); podest.position.y = -300.08; obrecz.position.y = -300; obrecz.rotation.x = Math.PI / 2;
    s.add(glowne, tylne, new THREE.HemisphereLight("#cfd8ff", "#4a3a50", 1.6), podest, obrecz); s.environment = scena.environment;
    scenaKarty = { s, k: new THREE.PerspectiveCamera(26, 1, 0.1, 60), obrecz, klasa: "" };
  }
  if (scenaKarty.klasa !== postac.klasa) {
    const [srodek, brzeg, blask] = barwyKarty(), c1 = el("canvas"), p = c1.getContext("2d"); c1.width = c1.height = 256;
    const g = p.createRadialGradient(128, 110, 10, 128, 128, 180); g.addColorStop(0, srodek); g.addColorStop(0.55, brzeg); g.addColorStop(1, "#0e0a16"); p.fillStyle = g; p.fillRect(0, 0, 256, 256);
    scenaKarty.s.background?.dispose(); scenaKarty.s.background = new THREE.CanvasTexture(c1); scenaKarty.s.background.colorSpace = THREE.SRGBColorSpace;
    scenaKarty.obrecz.material.color.set(blask); scenaKarty.klasa = postac.klasa;
  }
  return scenaKarty;
}
function modelKarty() {
  const klucz = JSON.stringify(wygladBohatera(postac)), { s } = przygotujSceneKarty();
  if (karta.klucz === klucz) return karta.model;
  if (karta.model) s.remove(karta.model.grupa);
  Object.assign(karta, { klucz, model: modelBohatera(postac) });
  karta.model.grupa.position.set(0, -300, 0); s.add(karta.model.grupa);
  return karta.model;
}
// Rysuje bohatera w lewym dolnym rogu płótna gry i przenosi go na podane płótno.
function zdjecieKarty(cel1, x, y, w, h) {
  const m = modelKarty(), { s, k } = scenaKarty, z = rysownik.domElement, gestosc = rysownik.getPixelRatio(), skala = Math.min(1, z.width / w, z.height / h), pw = Math.floor(w * skala), ph = Math.floor(h * skala), mgla = WSPOLNE.mglaZasieg.value, pelne = rysownik.getSize(new THREE.Vector2());
  ruszModel(m, { t: karta.czas, idzie: 0, atak: karta.atak, rodzaj: karta.rodzaj, ktory: karta.ktory, walka: karta.atak >= 0, zamach: 0, pada: 0, przewrot: -1 });
  m.grupa.rotation.y = karta.kat;
  k.aspect = w / h; k.position.set(0, -298.65, Math.max(5.1, 4.1 / k.aspect)); k.lookAt(0, -299.05, 0); k.updateProjectionMatrix(); k.updateMatrixWorld();
  WSPOLNE.mglaZasieg.value = 0; // karta nie leży na mapie lochu, więc mgła wojny jej nie dotyczy
  rysownik.setScissorTest(true); rysownik.setViewport(0, 0, pw / gestosc, ph / gestosc); rysownik.setScissor(0, 0, pw / gestosc, ph / gestosc);
  rysownik.render(s, k);
  rysownik.setScissorTest(false); rysownik.setViewport(0, 0, pelne.x, pelne.y);
  WSPOLNE.mglaZasieg.value = mgla;
  cel1.drawImage(z, 0, z.height - ph, pw, ph, x, y, w, h);
}
// Co klatkę, przed narysowaniem gry.
function ruszKarte(dt) {
  if (okno !== "postac" || !karta?.plotno.isConnected) return;
  const c1 = karta;
  c1.czas += dt; c1.doCiosu -= dt;
  if (c1.atak >= 0 && (c1.atak += dt / 0.55) >= 1) c1.atak = -1;
  if (!c1.ciagnie && !c1.obrocona) c1.kat = 0.3 + Math.sin(c1.czas * 0.5) * 0.35;
  if (c1.doCiosu <= 0) ciosKarty();
  zdjecieKarty(c1.plotno.getContext("2d"), 0, 0, c1.plotno.width, c1.plotno.height);
}
function ciosKarty() { Object.assign(karta, { atak: 0, ktory: karta.ktory + 1, doCiosu: KARTA.coIle, rodzaj: klasa().zasieg > 5 ? (klasa().strzala ? "strzal" : "czar") : "ciecie" }); }

const wierszeKarty = () => [["Atak", liczba(silaAtaku())], ["Życie", liczba(maksZycie())], ["Krytyk", procent(szansaKrytyka())], ["Pancerz", procent(pancerz())]];
function rysujKarte() {
  if (!karta) {
    const plotno = el("canvas", "", "karta-plotno"), gestosc = Math.min(2, window.devicePixelRatio || 1);
    plotno.width = Math.round(KARTA.w * gestosc); plotno.height = Math.round(KARTA.h * gestosc); plotno.setAttribute("role", "img");
    karta = { plotno, klucz: "", model: null, czas: 0, kat: 0.3, atak: -1, ktory: 0, doCiosu: 1.2 };
    // Przeciąganie obraca postać, a krótkie dotknięcie pokazuje cios.
    plotno.onpointerdown = (z) => { karta.ciagnie = { x: z.clientX, kat: karta.kat, ruszony: false }; plotno.setPointerCapture?.(z.pointerId); };
    plotno.onpointermove = (z) => { const c1 = karta.ciagnie; if (!c1 || !c1.ruszony && Math.abs(z.clientX - c1.x) < 6) return; c1.ruszony = karta.obrocona = true; karta.kat = c1.kat + (z.clientX - c1.x) * 0.012; };
    plotno.onpointerup = plotno.onpointercancel = (z) => { if (karta.ciagnie && !karta.ciagnie.ruszony && z.type === "pointerup") ciosKarty(); karta.ciagnie = null; };
  }
  karta.plotno.setAttribute("aria-label", `${postac.imie}, ${nazwaKlasy(postac).toLowerCase()}, poziom ${postac.poziom}`);
  const sprzet1 = el("div", "", "karta-sprzet", Object.keys(MIEJSCA).map((m) => { const p = postac.ekwipunek[m]; if (!p) return el("span", "", "rzecz pusta"); const o = el("span", "", "rzecz j-" + p.jakosc, [ikonaSprzetu(p.typ, m, p.jakosc), p.hart ? el("em", "+" + p.hart) : null]); podpowiedz(o, () => [kartaRzeczy(p)]); return o; }));
  const k = el("aside", "", "karta-bohatera", [karta.plotno, el("b", String(postac.poziom), "karta-poziom"), el("strong", postac.imie, "karta-imie"), el("span", `${KLASY[postac.klasa].ikona} ${nazwaKlasy(postac)}, poziom ${postac.poziom}`, "karta-klasa"), el("dl", "", "karta-liczby", wierszeKarty().map(([n, w]) => el("div", "", "", [el("dt", n), el("dd", w)]))), sprzet1, guzik("📣 Pokaż znajomym", pokazKarte, false, "glowny")]);
  k.style.setProperty("--blask", barwyKarty()[2]);
  return k;
}

// ---------- Obrazek dla znajomych ----------

function obrazKarty() {
  const [W, H] = KARTA.obrazek, c1 = el("canvas"), p = c1.getContext("2d"), [srodek, brzeg, blask] = barwyKarty();
  c1.width = W; c1.height = H;
  p.fillStyle = brzeg; p.fillRect(0, 0, W, H); p.imageSmoothingQuality = "high";
  const dawne = { kat: karta.kat, atak: karta.atak }; Object.assign(karta, { kat: 0.4, atak: -1 });
  zdjecieKarty(p, 0, 0, W, 930);
  Object.assign(karta, dawne);
  let g = p.createLinearGradient(0, 850, 0, 930); g.addColorStop(0, "#17131f00"); g.addColorStop(1, "#17131f"); p.fillStyle = g; p.fillRect(0, 850, W, 81); p.fillStyle = "#17131f"; p.fillRect(0, 930, W, H - 930);
  const napis = (tekst, x, y, rozmiar, kolor, gruby = "", wys = "center", szer = W - 120) => { p.textAlign = wys; do p.font = `${gruby} ${rozmiar}px ${gruby ? "Georgia, serif" : '"Segoe UI", system-ui, sans-serif'}`; while (p.measureText(tekst).width > szer && --rozmiar > 16); p.fillStyle = kolor; p.fillText(tekst, x, y); };
  napis(postac.imie, W / 2, 955, 84, "#ffd86a", "bold");
  napis(`${nazwaKlasy(postac)}, poziom ${postac.poziom}`, W / 2, 1008, 40, "#ffffff");
  wierszeKarty().forEach(([n, w], i) => { const x = W / 8 + i * W / 4; napis(w, x, 1082, 50, "#ffffff", "bold", "center", W / 4 - 20); napis(n, x, 1118, 28, "#b0a8c4", "", "center", W / 4 - 20); });
  // Sprzęt: ramka w kolorze jakości.
  Object.keys(MIEJSCA).forEach((m, i) => {
    const r = postac.ekwipunek[m], x = 76 + i * 118, y = 1145;
    p.fillStyle = "#2a2338"; p.beginPath(); p.roundRect(x, y, 102, 102, 14); p.fill(); p.lineWidth = 4; p.strokeStyle = r ? BARWY_JAKOSCI[r.jakosc] || "#8a84a0" : "#3a3350"; p.stroke();
    if (r) { p.drawImage(ikonaSprzetu(r.typ, m, r.jakosc), x + 11, y + 11, 80, 80); if (r.hart) napis("+" + r.hart, x + 94, y + 94, 26, "#ffd86a", "", "right", 60); }
  });
  napis("RPG Rozwój 3D · " + POCHWALA.adres.replace("https://", ""), W / 2, H - 52, 28, "#a89cc8");
  p.strokeStyle = blask; p.lineWidth = 10; p.beginPath(); p.roundRect(14, 14, W - 28, H - 28, 34); p.stroke(); p.strokeStyle = srodek; p.lineWidth = 3; p.beginPath(); p.roundRect(26, 26, W - 52, H - 52, 26); p.stroke();
  return c1;
}
function pokazKarte() { pokazObrazek("Karta postaci", obrazKarty(), `${postac.imie}, ${nazwaKlasy(postac).toLowerCase()}, poziom ${postac.poziom}.`, "karta-postaci.jpg"); }
