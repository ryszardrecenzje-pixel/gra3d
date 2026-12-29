// Zbieractwo: zioła, rudy, kryształy, nocne kwiaty i łowienie ryb. Im więcej wprawy, tym większe zbiory.

Object.assign(MATERIALY, {
  ryba: { nazwa: "Ryba", ikona: "🐟", skad: "Ze stawów, na wędkę" },
  zlotaRyba: { nazwa: "Złota rybka", ikona: "🐠", skad: "Rzadko ze stawów, najczęściej w deszczu i nocą" },
  kwiatNocy: { nazwa: "Kwiat nocy", ikona: "🪻", skad: "Rośnie w dziczy, zakwita tylko po zmroku" },
});
const rysunekRyby = (c1, c2) => (o) => { elipsa(o, 10, 12, 7, 4.4, c1); wielokat(o, [[16, 12], [22, 7], [21, 12], [22, 17]], c2); wielokat(o, [[8, 8], [13, 4], [14, 9]], c2); punkt(o, 5, 10, "#17111d", 2, 2); kreska(o, 9, 9, 9, 15, 0.5, c2); };
Object.assign(MATERIALY_IKONY, {
  ryba: rysunekRyby("#7fa8c0", "#4f7a98"), zlotaRyba: rysunekRyby("#ffc83a", "#ff8a2c"),
  kwiatNocy: (o) => { kreska(o, 12, 22, 12, 12, 0.8, "#3a6a5a"); for (let i = 0; i < 6; i++) elipsa(o, 12 + Math.cos(i * 1.047) * 5, 9 + Math.sin(i * 1.047) * 5, 2.8, 2.8, i % 2 ? "#b48aff" : "#8a6aff"); elipsa(o, 12, 9, 2.4, 2.4, "#fff0b0"); },
});
Object.assign(ELIKSIRY, {
  glebin: { nazwa: "Eliksir głębin", kolor: "#3f9ac0", poziom: 4, premie: { zycieProc: 0.12 }, koszt: { ziele: 4, zlotaRyba: 1 } },
  nocy: { nazwa: "Eliksir nocy", kolor: "#7a5ad0", poziom: 6, premie: { obrazenia: 0.07, unik: 0.04 }, koszt: { ziele: 3, kwiatNocy: 3 } },
});
const ZBIORY = {
  ziele: { nazwa: "Zerwij zioła", ile: [1, 3], buduj: (b2, s, l, los) => { for (let i = 0; i < 9; i++) { const a = i * 0.7, d = 0.14 + los() * 0.2; b2.dodaj(obly([[0, 0, 0, 0.02], [Math.cos(a) * d, 0.35, Math.sin(a) * d, 0.035], [Math.cos(a) * d * 2, 0.5 + los() * 0.2, Math.sin(a) * d * 2, 0.002]], 5), i % 2 ? "#5a9a3a" : "#7ab84a"); } for (let i = 0; i < 4; i++) s.dodaj(kula(0.045, 0), "#f4f0ff", [Math.cos(i * 1.6) * 0.25, 0.55 + (i % 2) * 0.1, Math.sin(i * 1.6) * 0.25]); } },
  ruda: { nazwa: "Wydobądź rudę", ile: [2, 4], dzwiek: "kuznia", buduj: (b2, s) => { b2.dodaj(glaz(0.55, 3, 2), "#6a625c", [0, 0.25, 0]).dodaj(glaz(0.32, 5, 2), "#5a534e", [0.45, 0.12, 0.2]); for (let i = 0; i < 7; i++) b2.dodaj(glaz(0.1, i, 1), "#d88a4a", [Math.cos(i * 0.9) * 0.45, 0.25 + (i % 3) * 0.14, Math.sin(i * 0.9) * 0.45]); } },
  krysztal: { nazwa: "Odłup kryształ", ile: [1, 2], dzwiek: "kuznia", buduj: (b2, s) => { b2.dodaj(glaz(0.4, 7, 2), "#5a5470", [0, 0.1, 0]); for (const [x, z, h, r] of [[0, 0, 1, 0], [0.22, 0.1, 0.6, -0.35], [-0.2, 0.08, 0.7, 0.3], [0.05, -0.2, 0.5, 0.1]]) s.dodaj(new THREE.CylinderGeometry(0.03, 0.12, h, 6), "#7ac8f4", [x, h / 2, z], [0, 0, r]); } },
  kwiatNocy: { nazwa: "Zerwij kwiat nocy", ile: [1, 2], noc: true, buduj: (b2, s) => { b2.dodaj(obly([[0, 0, 0, 0.025], [0.04, 0.4, 0, 0.018]], 6), "#3a5a4a"); for (let i = 0; i < 6; i++) s.dodaj(kula(0.1), i % 2 ? "#b48aff" : "#8a6aff", [0.04 + Math.cos(i * 1.05) * 0.12, 0.45, Math.sin(i * 1.05) * 0.12], [0, 0, 0], [1, 0.4, 1]); s.dodaj(kula(0.06), "#fff0b0", [0.04, 0.5, 0]); } },
};
const progZbieractwa = () => 6 + postac.zbieractwo.poziom * 5;
function wprawaZbieracza(ile) {
  const z = postac.zbieractwo;
  z.wprawa += ile;
  while (z.wprawa >= progZbieractwa()) { z.wprawa -= progZbieractwa(); z.poziom++; oglos("Wprawa zbieracza", `Poziom ${z.poziom}: większe zbiory i szybsze ryby.`); }
}
const wDziczy = (x, z) => !(miejsce.wyspy && Math.hypot(x, z) > 184) && !wDomu(x, z, 3) && !wWiosce(x, z, 8) && Math.hypot(x, z) > SWIAT.miasto + 8 && Math.hypot(x, z) < SWIAT.granica - 10 && miejsce.strefy.every((s) => Math.hypot(x - s.x, z - s.z) > SWIAT.strefa + 4 && odlegloscOdDrogi(x, z, s) > 5) && miejsce.stawy.every((q) => Math.hypot(x - q.x, z - q.z) > q.r + 3) && wolneMiejsce(x, z, 1.4);
function dzikieMiejsce(los) {
  for (let i = 0; i < 200; i++) { const a = los() * 6.3, d = SWIAT.miasto + 10 + los() * (SWIAT.granica - SWIAT.miasto - 22), x = Math.cos(a) * d, z = Math.sin(a) * d; if (wDziczy(x, z)) return [x, z]; }
  return null;
}
function postawZbiory() {
  miejsce.zbiory = [];
  if (odlozonaPostac) return;
  const los = losowanie(miejsce.kraina.length * 311 + 3), rodzaje = ["ziele", "ziele", "ruda", "krysztal", "kwiatNocy"];
  const dodaj = (rodzaj, x, z) => {
    const b2 = new Bryla(), s = new Bryla(), nr = Math.floor(los() * 90);
    ZBIORY[rodzaj].buduj(b2, s, null, losowanie(nr));
    miejsce.zbiory.push({ rodzaj, x, z, od: 0, grupa: dodajBryle(b2, s, x, z, los() * 6.3) });
  };
  for (let i = 0; i < 42; i++) { const p = dzikieMiejsce(los); if (p) dodaj(rodzaje[i % rodzaje.length], ...p); }
  for (const s of miejsce.strefy) for (let i = 0; i < 4; i++) dodaj(["ziele", "ruda", "ruda", "krysztal"][i], ...wolnePoleStrefy(s, los, 0.4, 0.95));
}
const widacZbior = (z) => z.od <= 0 && (!ZBIORY[z.rodzaj].noc || pora() === "noc");
function zbierzPlon(z) {
  const r = ZBIORY[z.rodzaj], ile = losuj(...r.ile) + Math.floor(postac.zbieractwo.poziom / 4);
  z.od = 170; z.grupa.visible = false;
  dodajMaterial(z.rodzaj, ile); wprawaZbieracza(1); sezonowo("zbior");
  zagrajDzwiek(r.dzwiek || "moneta"); rozprysnij(z.x, miejsce.wysokosc(z.x, z.z) + 0.5, z.z, z.rodzaj === "ruda" ? "piasek" : "swiatlo", 12);
  napisNad(bohater, `${MATERIALY[z.rodzaj].ikona} ${MATERIALY[z.rodzaj].nazwa} ×${ile}`, "#d8ffb0", 16);
}
const stawObok = () => miejsce.stawy?.find((q) => { const d = Math.hypot(q.x - bohater.x, q.z - bohater.z); return d < q.r + 2.6; });
function plonObok() {
  if (miejsce.rodzaj !== "kraina" || lowienie) return null;
  const z = (miejsce.zbiory || []).find((x) => widacZbior(x) && odleglosc(x, bohater) < 2.2);
  if (z) return { opis: ZBIORY[z.rodzaj].nazwa, zrob: () => zbierzPlon(z) };
  return stawObok() && !siedziNa ? { opis: "Zarzuć wędkę", zrob: () => zacznijLowic(stawObok()) } : null;
}
function ruszZbiory(dt) {
  for (const z of miejsce.zbiory || []) { if (z.od > 0) z.od -= dt; z.grupa.visible = widacZbior(z) && odleglosc(z, bohater) < 70; }
}

// ---------- Ryby ----------

// lowienie: { etap: "czeka" | "bierze" | "holuje", ... }. Przytrzymanie ataku podnosi pole, puszczenie je opuszcza.
let lowienie = null;
function zacznijLowic(staw) {
  if (bohater.wWalce) return;
  zsiadz();
  bohater.kat = katDo(bohater, staw);
  const a = katDo(staw, bohater), d = staw.r * 0.55, x = staw.x + Math.sin(a) * d, z = staw.z + Math.cos(a) * d, s = new Bryla(), b2 = new Bryla();
  b2.dodaj(kula(0.12), "#d8402e", [0, 0.06, 0]).dodaj(kula(0.1), "#f4f0e8", [0, -0.02, 0]);
  lowienie = { staw, etap: "czeka", czas: 1.5 + Math.random() * 3.5, x, z, splawik: dodajBryle(b2, s, x, z), zlota: Math.random() < 0.09 + (["deszcz", "burza"].includes(pogoda.rodzaj) ? 0.1 : 0) + (pora() === "noc" ? 0.06 : 0) };
  lowienie.y = staw.poziom; lowienie.splawik.position.y = staw.poziom;
  zagrajDzwiek("plusk"); element("lowienie").hidden = false;
  klawisze.delete("Space");
}
function koniecLowienia(tekst) {
  if (!lowienie) return;
  miejsce?.grupa.remove(lowienie.splawik); lowienie = null;
  element("lowienie").hidden = true; klawisze.delete("Space"); myszAtakuje = false;
  if (tekst) napisNad(bohater, tekst, "#a8e4ff", 17);
}
function ruszLowienie(dt, ciagnie, rusza) {
  const l = lowienie;
  if (!l) return;
  if (bohater.wWalce || bohater.martwy || rusza) return koniecLowienia("");
  l.czas -= dt;
  const pole = element("lowienie"), y = l.y + Math.sin(czasGry * 2.5) * 0.04 - (l.etap === "bierze" ? 0.16 : l.etap === "holuje" ? 0.1 + Math.sin(czasGry * 17) * 0.05 : 0);
  l.splawik.position.y = y;
  if (l.etap === "czeka") {
    pole.dataset.etap = "czeka"; ustaw(element("lowienie-tekst"), "tekst", "Czekaj na branie…");
    if (l.czas <= 0) { l.etap = "bierze"; l.czas = 1.4; zagrajDzwiek("plusk"); rozprysnij(l.x, l.y + 0.1, l.z, "lod", 12, 2); }
  } else if (l.etap === "bierze") {
    pole.dataset.etap = "bierze"; ustaw(element("lowienie-tekst"), "tekst", "Bierze! Naciśnij atak!");
    if (ciagnie || automat) Object.assign(l, { etap: "holuje", ryba: 0.5, celRyby: 0.7, pole: 0.35, v: 0, postep: 0.35, szer: Math.min(0.42, 0.26 + postac.zbieractwo.poziom * 0.012) });
    else if (l.czas <= 0) koniecLowienia("Uciekła…");
  } else {
    pole.dataset.etap = "holuje"; ustaw(element("lowienie-tekst"), "tekst", "Trzymaj rybę w zielonym polu");
    if (l.czas <= 0) { l.celRyby = Math.random(); l.czas = (l.zlota ? 0.5 : 0.9) + Math.random() * 0.8; }
    l.ryba += (l.celRyby - l.ryba) * Math.min(1, dt * (l.zlota ? 3 : 2));
    l.v += ((automat ? l.ryba > l.pole + l.szer / 2 : ciagnie) ? 2.6 : -2.2) * dt; l.v *= 1 - dt * 1.5;
    l.pole += l.v * dt;
    if (l.pole < 0 || l.pole > 1 - l.szer) { l.pole = ogranicz(l.pole, 0, 1 - l.szer); l.v = 0; }
    const trafia = l.ryba >= l.pole && l.ryba <= l.pole + l.szer;
    l.postep += (trafia ? 0.3 : -0.2) * dt;
    if (trafia && Math.random() < dt * 6) rozprysnij(l.x, l.y + 0.1, l.z, "lod", 3, 2);
    pole.style.setProperty("--ryba", l.ryba.toFixed(3)); pole.style.setProperty("--pole", l.pole.toFixed(3)); pole.style.setProperty("--szer", l.szer.toFixed(3)); pole.style.setProperty("--postep", ogranicz(l.postep, 0, 1).toFixed(3));
    if (l.postep <= 0) return koniecLowienia("Zerwała się!");
    if (l.postep >= 1) {
      const co = l.zlota ? "zlotaRyba" : "ryba", cm = losuj(12, 45) + postac.zbieractwo.poziom * 2 + (l.zlota ? 20 : 0), rekord = cm > (postac.licznik.ryba || 0);
      dodajMaterial(co, 1); wprawaZbieracza(l.zlota ? 5 : 2); postac.licznik.ryby = (postac.licznik.ryby || 0) + 1; sezonowo("ryba");
      if (rekord) postac.licznik.ryba = cm;
      zagrajDzwiek("skrzynia"); koniecLowienia(`${MATERIALY[co].ikona} ${MATERIALY[co].nazwa}, ${cm} cm${rekord ? ", rekord!" : ""}`);
      if (Math.random() < 0.08) { zagrajDzwiek("wspomnienie"); znajdzMapeSkarbu("W brzuchu ryby była zwinięta mapa!"); }
      sprawdzOsiagniecia();
    }
  }
}
