// Dzień i noc, pogoda i to, co wychodzi po zmroku. Godzina jest częścią zapisu (postac.godzina).

const DOBA = 14 * 60 / 24; // sekund prawdziwego czasu na godzinę w grze (noc mija szybciej)
const NOC = { poduszka: 5, poziom: 2, sila: 1.25, coIle: [34, 60], maks: 4 };
const POGODY = {
  poludnie: { ladnie: 5, chmury: 2, deszcz: 2, burza: 1 }, polnoc: { ladnie: 3, chmury: 2, zamiec: 2 },
  zaswiaty: { ladnie: 3, mgla: 2 }, gwiazdy: { ladnie: 3, deszczGwiazd: 2 }, glebia: { ladnie: 4, mgla: 1 },
};
const OPIS_POGODY = { ladnie: "", chmury: "☁️", deszcz: "🌧️", burza: "⛈️", zamiec: "🌨️", mgla: "🌫️", deszczGwiazd: "🌠" };
const ZACHMURZENIE = { chmury: 0.45, deszcz: 0.75, burza: 1, zamiec: 0.8, mgla: 0.6 };
let pogoda = { rodzaj: "ladnie", zostalo: 150, chmury: 0, blysk: 0, grzmotOd: 8, nocni: 30, swiatloki: false };

const jasnosc = (h = postac.godzina) => smukle(5, 7.4, h) * (1 - smukle(19, 21.4, h));
const pora = () => (miejsce?.rodzaj !== "kraina" || jasnosc() > 0.25 ? "dzien" : "noc");
const opisPory = () => { const h = Math.floor(postac.godzina), m = Math.floor((postac.godzina % 1) * 6) * 10; return `${jasnosc() < 0.25 ? "🌙" : jasnosc() < 0.9 ? "🌅" : "☀️"}${OPIS_POGODY[pogoda.rodzaj]} ${h}:${String(m).padStart(2, "0")}`; };

// ---------- Światło ----------

const K1 = new THREE.Color(), K2 = new THREE.Color(), KSIEZYC = new THREE.Color("#9fb8ff"), ZORZA = new THREE.Color("#ff9a5a"), SZARY = new THREE.Color("#8b97a3"), NOCNE_NIEBO = { poludnie: "#101a38", polnoc: "#141f3e", zaswiaty: "#1e1440", gwiazdy: "#0b0c22", glebia: "#082436" };
function oswietlSwiat() {
  if (miejsce.rodzaj !== "kraina") return;
  const k = KLIMATY[miejsce.kraina], h = wGrze ? postac.godzina : 11, d = jasnosc(h), c1 = pogoda.chmury, blysk = pogoda.blysk > 0 ? 1.6 : 0;
  const zorza = Math.max(0, 1 - Math.abs(h - 6.4) / 1.5, 1 - Math.abs(h - 19.8) / 1.5) * (1 - c1 * 0.7);
  K1.set(k.niebo).lerp(SZARY, c1 * 0.6).lerp(K2.set(NOCNE_NIEBO[miejsce.kraina]), 1 - d).lerp(ZORZA, zorza * 0.35);
  scena.background.copy(K1); scena.fog.color.copy(K1);
  const mgla = 1 - c1 * (pogoda.rodzaj === "mgla" || pogoda.rodzaj === "zamiec" ? 0.5 : 0.22);
  const blizej = ustawienia.oszczednie ? 0.55 : 1;
  scena.fog.near = k.mgla[0] * mgla * blizej; scena.fog.far = k.mgla[1] * mgla * blizej;
  niebo.color.set(k.swiatlo[0]).lerp(KSIEZYC, (1 - d) * 0.7); niebo.groundColor.set(k.swiatlo[1]).lerp(K2.set("#141a30"), (1 - d) * 0.6);
  niebo.intensity = k.swiatlo[2] * (0.52 + 0.48 * d) + blysk;
  slonce.color.set(k.slonce[0]).lerp(ZORZA, zorza * 0.75).lerp(KSIEZYC, 1 - d);
  slonce.intensity = k.slonce[1] * d * (1 - c1 * 0.6) + 0.85 * (1 - d) + blysk;
  // Światło wędruje po niebie: słońce ze wschodu na zachód, a w nocy księżyc wraca.
  const u = h > 6 && h < 20.5 ? (h - 6) / 14.5 : ((h <= 6 ? h + 24 : h) - 20.5) / 9.5, kat = (h > 6 && h < 20.5 ? u : 1 - u) * Math.PI;
  pogoda.slonce = [-Math.cos(kat) * 25, 17 + Math.sin(kat) * 17, 14];
  lampaBohatera.intensity = 15 * (1 - d);
  if (miejsce.poswiata) miejsce.poswiata.material.opacity = 0.5 * (1 - d);
  if (miejsce.gwiazdki) miejsce.gwiazdki.visible = d < 0.5;
  for (const m of [MATERIAL_POSTACI, MATERIAL_TRAFIENIA, MATERIAL_KAMIENIA, MATERIAL_DUCHA, MATERIAL_WODY, ...MATERIALY_SKLEJONE.values()]) m.envMapIntensity = (m === MATERIAL_WODY ? 0.3 : 0.75) * (0.25 + 0.75 * d);
}
// Blask pochodni i okien na ziemi. Nocą rozjaśnia się sam, bez dodatkowych lamp, więc nic nie zwalnia.
const CIEPLO = new THREE.Color("#c89a6a");
function dodajPoswiate(los) {
  const punkty = miejsce.blaski || [];
  if (!punkty.length) return;
  const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = new THREE.MeshBasicMaterial({ map: okragla(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const o = new THREE.InstancedMesh(g, m, punkty.length), p = new THREE.Object3D();
  punkty.forEach(([x, z, r, kolor], i) => {
    const y = miejsce.wysokosc(x, z), nx = miejsce.wysokosc(x + 1, z) - miejsce.wysokosc(x - 1, z), nz = miejsce.wysokosc(x, z + 1) - miejsce.wysokosc(x, z - 1);
    p.position.set(x, y + 0.12, z); p.rotation.set(Math.atan(nz / 2), 0, -Math.atan(nx / 2)); p.scale.set(r * 2, 1, r * 2); p.updateMatrix();
    o.setMatrixAt(i, p.matrix); o.setColorAt(i, barwa(kolor).multiply(CIEPLO));
  });
  o.frustumCulled = false;
  miejsce.poswiata = o; miejsce.doZwolnienia.push(g); miejsce.grupa.add(o);
  if (!KLIMATY[miejsce.kraina].gwiazdy) miejsce.grupa.add(miejsce.gwiazdki = niebieskieGwiazdy(los));
}

// ---------- Opady ----------

let deszcz = null;
function ustawDeszcz(jest) {
  if (!jest) { if (deszcz) { scena.remove(deszcz); deszcz.geometry.dispose(); deszcz.material.dispose(); deszcz = null; } return; }
  if (deszcz) return;
  const n = 520, p = new Float32Array(n * 6), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 44, y = Math.random() * 16, z = (Math.random() - 0.5) * 44; p.set([x, y, z, x - 0.06, y + 0.7, z], i * 6); }
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  deszcz = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#c8dcec", transparent: true, opacity: 0.42, depthWrite: false }));
  deszcz.frustumCulled = false;
  scena.add(deszcz);
}
function ruszDeszcz(dt) {
  if (!deszcz) return;
  const p = deszcz.geometry.attributes.position.array;
  for (let i = 0; i < p.length; i += 6) { let y = p[i + 1] - 24 * dt; if (y < 0) y += 16; p[i + 1] = y; p[i + 4] = y + 0.7; }
  deszcz.geometry.attributes.position.needsUpdate = true;
  deszcz.position.set(bohater.x, bohater.y - 1, bohater.z);
  if (Math.random() < dt * 14) { const x = bohater.x + (Math.random() - 0.5) * 18, z = bohater.z + (Math.random() - 0.5) * 18; czastka(x, miejsce.wysokosc(x, z) + 0.05, z, 0, 1.2, 0, "#a8c8e0", 0.25, 6); }
}
function ustawPogode(rodzaj) {
  pogoda.rodzaj = rodzaj; pogoda.zostalo = 110 + Math.random() * 130;
  pogoda.swiatloki = null;
  ustawDeszcz(["deszcz", "burza"].includes(rodzaj));
}
function losujPogode() {
  const p = POGODY[miejsce.kraina], suma = Object.values(p).reduce((a, x) => a + x, 0);
  let l = Math.random() * suma;
  ustawPogode(Object.keys(p).find((id) => (l -= p[id]) < 0) || "ladnie");
}
function ruszPogode(dt) {
  if (miejsce.rodzaj !== "kraina") return ustawDeszcz(false);
  if (odlozonaPostac) return;
  postac.godzina = (postac.godzina + dt / DOBA * (jasnosc() < 0.25 ? 1.4 : 1)) % 24;
  if ((pogoda.zostalo -= dt) <= 0) losujPogode();
  pogoda.chmury += ((ZACHMURZENIE[pogoda.rodzaj] || 0) - pogoda.chmury) * Math.min(1, dt * 0.25);
  const noc = jasnosc() < 0.25, drobinki = pogoda.rodzaj === "zamiec" ? ["#ffffff", 9, 4] : pogoda.rodzaj === "deszczGwiazd" ? ["#ffe8a0", -5, 7] : noc && miejsce.kraina === "poludnie" ? ["#d8ff6a", 0.35, -0.12] : KLIMATY[miejsce.kraina].drobinki, klucz = drobinki.join();
  if (pogoda.swiatloki !== klucz) { pogoda.swiatloki = klucz; ustawDrobinki(drobinki); }
  ruszDeszcz(dt);
  pogoda.blysk -= dt;
  if (pogoda.rodzaj === "burza" && (pogoda.grzmotOd -= dt) <= 0) {
    pogoda.grzmotOd = 7 + Math.random() * 12;
    if (!ustawienia.spokojnie) pogoda.blysk = 0.13;
    const a = Math.random() * 6.3, x = bohater.x + Math.cos(a) * 17, z = bohater.z + Math.sin(a) * 17;
    blyskawica(x, 20, z, x, miejsce.wysokosc(x, z), z);
    zagrajDzwiek("grzmot");
  }
  ruszNocnych(dt, noc);
  oswietlSwiat();
}
function przespij(h) {
  postac.godzina = h;
  bohater.zycie = maksZycie(); bohater.energia = maksEnergia();
  ustawPogode("ladnie"); pogoda.chmury = 0;
  zapiszGre();
}

// ---------- Nocni wrogowie ----------

// Silniejsi o 2 poziomy, za to z lepszym łupem. O świcie znikają.
function uczynNocnym(w) {
  w.nocny = true; w.nazwa = "🌙 " + w.nazwa; w.sila *= NOC.sila; w.zycie = w.maks = Math.round(w.maks * NOC.sila); w.doswiadczenie *= 1.7;
}
const krolNocy = () => wrogowie.filter((w) => w.nocny && w.patrol && !w.martwy);
function ruszNocnych(dt, noc) {
  if (!noc) { for (const w of krolNocy()) if (w.stan !== "goni" || jasnosc() > 0.6) { rozprysnij(w.x, w.y + 0.8, w.z, "dym", 14); usunWroga(w); } return; }
  if (postac.poziom < NOC.poduszka || podopieczny || lowienie || wBezpiecznym() || bohater.wWalce || bohater.martwy || (pogoda.nocni -= dt) > 0) return;
  pogoda.nocni = NOC.coIle[0] + Math.random() * (NOC.coIle[1] - NOC.coIle[0]);
  if (krolNocy().length >= NOC.maks) return;
  const s = miejsce.strefy.reduce((a, x) => (odleglosc(x, bohater) < odleglosc(a, bohater) ? x : a)), m = mieszkancy(s.id), od = Math.random() * 6.3, poziom = ogranicz(postac.poziom, 1, s.poziom + 1) + NOC.poziom;
  if (Math.hypot(bohater.x, bohater.z) < SWIAT.miasto + 14) return;
  for (let i = 0; i < 2 + (postac.poziom > 20 ? 1 : 0); i++) {
    const a = od + i * 0.25, x = bohater.x + Math.cos(a) * 17, z = bohater.z + Math.sin(a) * 17;
    if (!wolneMiejsce(x, z, 1)) continue;
    const w = dodajWroga(m[Math.min(i, m.length - 1)], x, z, poziom, { strefa: s.id });
    uczynNocnym(w); w.patrol = true; w.domX = bohater.x; w.domZ = bohater.z;
    rozprysnij(x, w.y + 0.8, z, "mrok", 16); rozzlosc(w, bohater);
  }
  napisNad(bohater, "Coś wyszło z ciemności…", "#c8b0ff", 16);
}
