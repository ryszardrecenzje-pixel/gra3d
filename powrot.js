// Powrót do miasta: cztery sekundy ładowania mocy, które przerywa każdy cios potwora i każdy własny ruch.
// Aura (auraPowrotu) jest osobno, bo widać ją także u znajomych ze wspólnej gry.

const POWROT = { czas: 4, zloto: "#ffd23a", jasne: "#fff6c0", iskra: "#9ad8ff" };
let powrot = null; // { t, miejsce }

// Płomień aury: obły lej z poszarpaną koroną, która zwęża się ku górze.
KSZTALTY.plomien = () => {
  const g = new THREE.LatheGeometry([[0.62, 0], [0.92, 0.16], [1, 0.38], [0.86, 0.66], [0.55, 0.9], [0.24, 1.05]].map(([x, y]) => new THREE.Vector2(x, y)), 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.5) p.setY(i, y + (y - 0.5) * 0.9 * Math.abs(Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 3.5))); }
  return g;
};
// Szeroko rozstawione nogi, zaciśnięte pięści przy biodrach, drżenie, a na końcu wyprost z odchyloną głową.
RUCHY.ladowanie = (c1, p, t) => {
  const q = Math.min(1, p * 9), moc = p * p, d = Math.sin(t * 70) * (0.02 + 0.05 * moc) * q, k = miedzy(p, [[0, 0], [0.1, 0.4], [0.86, 0.3], [0.95, -0.35], [1, -0.35]]);
  rece(c1, 0.25 * q + d, 0.62 * q, 0.25 * q - d, -0.62 * q, -1.35 * q);
  c1.korpus.rotation.set(k, d * 0.6, 0); c1.glowa.rotation.x = -k * 0.7 - 0.25 * moc;
  c1.nogaL.rotation.set(-0.3 * q, 0, 0.32 * q); c1.nogaP.rotation.set(-0.3 * q, 0, -0.32 * q);
  if (c1.lydkaL) { c1.lydkaL.rotation.x = 0.55 * q; c1.lydkaP.rotation.x = 0.55 * q; }
  return { y: -0.1 * q + Math.max(0, p - 0.9) * 3 };
};

// b2: bohater albo znajomy, u: część ładowania 0–1. Zegar aury trzyma sama postać.
function auraPowrotu(b2, u, dt) {
  const a = b2.aura ||= { plomien: 0, piorun: 0.9, fala: 0, kamien: 0 }, { x, y, z } = b2, rzadko = ustawienia.prosto ? 1.8 : 1, sila = 0.35 + 0.65 * u;
  if ((a.plomien -= dt) <= 0) {
    a.plomien = 0.09 * rzadko;
    for (const [kolor, s, kr] of [[POWROT.zloto, 1, 0.24], [POWROT.jasne, 0.68, 0.16]]) {
      const r = (0.75 + 0.55 * u) * s * (0.92 + Math.random() * 0.16), w = (2.1 + 1.5 * u) * (0.88 + Math.random() * 0.24) * (0.75 + 0.25 * s);
      zjawa("plomien", kolor, { typ: "swiatlo", x, y, z, przy: b2, kat: Math.random() * 6.3, czas: 0.34, krycie: kr * sila, zanik: rozblysk, skala: [r, w, r], ruch: (o, v) => o.scale.set(r * (1 - v * 0.25), w * (0.8 + v * 0.45), r * (1 - v * 0.25)) });
    }
    const k = Math.random() * 6.3; czastka(x + Math.cos(k) * 1.1, y + 0.1, z + Math.sin(k) * 1.1, 0, 3 + 4 * u, 0, POWROT.zloto, 0.6, -1);
  }
  // Pioruny skaczą po ciele dopiero od jednej czwartej ładowania i coraz gęściej.
  if (u > 0.25 && (a.piorun -= dt) <= 0) {
    a.piorun = (0.42 - 0.3 * u) * rzadko * (0.7 + Math.random() * 0.6);
    const k = Math.random() * 6.3, m = k + 1.2 + Math.random() * 1.6, r = 0.75 + 0.35 * u;
    blyskawica(x + Math.cos(k) * r, y + 0.2 + Math.random() * 0.8, z + Math.sin(k) * r, x + Math.cos(m) * r, y + 1.3 + Math.random() * (0.8 + u), z + Math.sin(m) * r);
  }
  if ((a.fala -= dt) <= 0) { a.fala = 0.7 - 0.35 * u; pierscien(x, z, 1.8 + 2.4 * u, POWROT.zloto, 0.5); rozprysnij(x, y + 0.15, z, "dym", 5, 3 + 3 * u); }
  // Odłamki ziemi odrywają się od podłoża.
  if ((a.kamien -= dt) <= 0) {
    a.kamien = (0.24 - 0.14 * u) * rzadko;
    const k = Math.random() * 6.3, d = 0.9 + Math.random() * 1.7, s = 0.05 + Math.random() * 0.09, h = 0.9 + 1.8 * u;
    zjawa("glaz", "#8a7a66", { typ: "lita", x: x + Math.cos(k) * d, y, z: z + Math.sin(k) * d, skala: s, czas: 0.9, zar: 0.15, ruch: (o, v) => { o.position.y = y + h * v; o.rotation.set(v * 4, k + v * 3, 0); } });
  }
}
function wybuchPowrotu(b2) {
  slupSwiatla({ x: b2.x, y: b2.y, z: b2.z, za: 0 }, { kolor: POWROT.zloto, r: 2.2, czas: 0.7, wys: 16, jadro: "#ffffff" });
  pierscien(b2.x, b2.z, 7, POWROT.zloto, 0.6); rozprysnij(b2.x, b2.y + 1, b2.z, "krytyk", 24, 8);
}

function zacznijPowrot() {
  const b2 = bohater;
  if (powrot) return przerwijPowrot("");
  if (b2.martwy || lowienie || wyprawa?.krater) return;
  if (!wyprawa && !miejsce.pokoje && Math.hypot(b2.x, b2.z) < SWIAT.miasto) return dziennik("Jesteś już w mieście.", "#ffd8a0");
  zsiadz();
  b2.atak = -1; b2.aura = null; powrot = { t: 0, sekunda: 0, miejsce };
  if (wyprawa) dziennik(wyprawa.wyzwanie ? "Powrót zakończy wyzwanie. Rusz się, żeby go przerwać." : "Powrót porzuci tę wyprawę. Rusz się, żeby go przerwać.", "#ffd8a0");
}
function przerwijPowrot(powod) {
  if (!powrot) return;
  powrot = null;
  if (bohater?.pokaz?.ruch === "ladowanie") bohater.pokaz = null;
  if (powod) { napisNad(bohater, powod, "#ff9a8a", 17); rozprysnij(bohater.x, bohater.y + 1, bohater.z, "dym", 10, 3); }
}
// Woła to krokGry po ruchu bohatera, więc widać już, czy zaatakował, skoczył albo zginął. rusza: czy gracz się porusza.
function ruszPowrot(dt, rusza) {
  if (!powrot) return;
  const b2 = bohater;
  if (powrot.miejsce !== miejsce || b2.martwy) return przerwijPowrot("");
  if (rusza || b2.atak >= 0 || b2.przewrot >= 0 || siedziNa || lowienie) return przerwijPowrot("Powrót przerwany");
  const u = Math.min(1, (powrot.t += dt) / POWROT.czas);
  b2.pokaz = { ruch: "ladowanie", czas: POWROT.czas, uderzenie: 0.5, u };
  if (powrot.t >= powrot.sekunda && powrot.sekunda < POWROT.czas) zagrajDzwiek("moc" + ++powrot.sekunda);
  auraPowrotu(b2, u, dt);
  wstrzasnij(0.03 + 0.16 * u * u);
  if (u < 1) return;
  powrot = null; b2.pokaz = null;
  wrocDoMiasta();
}
function wrocDoMiasta() {
  if (automat) { automat = false; autoAtak = true; dziennik("🎯 W mieście został sam automatyczny atak.", "#a8d8ff"); } // inaczej automat od razu wybiegłby z miasta
  if (wyprawa?.wyzwanie || wyprawa?.pojedynek || wyprawa?.potyczka) wrocDoKrainy(); else wejdzDoKrainy(postac.kraina);
  if (miejsce.rodzaj !== "kraina") return;
  wybuchPowrotu(bohater); wstrzasnij(0.5); zagrajDzwiek("piorun");
}
function rysujPowrot(p) {
  if (!powrot) return;
  const e = naEkran(bohater.x, bohater.y + 3.4, bohater.z), szer = 150 * wielkosc();
  if (!e) return;
  podpis(p, `Powrót do miasta ${(POWROT.czas - powrot.t).toFixed(1).replace(".", ",")} s`, e[0], e[1] - 8, POWROT.jasne, 15);
  p.fillStyle = "#17131fd0"; p.fillRect(e[0] - szer / 2 - 2, e[1] - 2, szer + 4, 12); p.fillStyle = POWROT.zloto; p.fillRect(e[0] - szer / 2, e[1], szer * powrot.t / POWROT.czas, 8);
}
