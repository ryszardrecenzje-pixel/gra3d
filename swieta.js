// Święta zależne od prawdziwej pory roku: ozdoby na placu każdego miasta, codzienny upominek i peleryna.
// postac.swieta: { id: nazwa i rok, dni: ile razy odebrano upominek, dzien: ostatni odbiór }.

const SWIETA = {
  zima: { od: [12, 18], do: [1, 8], nazwa: "Święto Długiej Nocy", ikona: "🎄", podejdz: "Zajrzyj pod choinkę", barwy: ["#ff5a4a", "#ffd24a", "#5ac86a", "#6ab8ff"], stroj: "zimowa", gada: ["Wesołych świąt!", "Pod choinką coś jest dla ciebie.", "Dzieci lepią bałwana od rana.", "Najdłuższa noc, a najjaśniejszy plac!"] },
  wiosna: { od: [3, 18], do: [4, 7], nazwa: "Święto Pierwszych Kwiatów", ikona: "🌷", podejdz: "Weź upominek spod gaika", barwy: ["#ff9ad0", "#fff0a0", "#a8f0a0", "#c8a8ff"], stroj: "kwietna", gada: ["Zima przegnana!", "Zatańczysz wokół gaika?", "Pachnie całe miasto!", "Mam pisankę dla każdego."] },
  lato: { od: [6, 18], do: [7, 7], nazwa: "Noc Wianków", ikona: "🔥", podejdz: "Podejdź do ogniska", barwy: ["#ffb04a", "#ff7a3a", "#ffe08a", "#8affd0"], stroj: "wianki", gada: ["Skaczesz przez ogień?", "Puściłam wianek na wodę.", "Dziś nikt nie śpi!", "Podobno zakwitła paproć."] },
  jesien: { od: [9, 18], do: [10, 7], nazwa: "Dożynki", ikona: "🌾", podejdz: "Zajrzyj do kosza z plonami", barwy: ["#ffb03a", "#e0702a", "#c8a03a", "#ffe0a0"], stroj: "dozynkowa", gada: ["Plony zebrane!", "Spróbuj placka z dyni!", "Największa dynia jest moja.", "Zatańczmy, robota skończona!"] },
};
// { klucz, id, ...święto } albo null. Zima przechodzi przez Nowy Rok, więc rok bierze z początku.
function swieto(d = new Date()) {
  const n = (d.getMonth() + 1) * 100 + d.getDate();
  for (const [klucz, s] of Object.entries(SWIETA)) {
    const a = s.od[0] * 100 + s.od[1], b2 = s.do[0] * 100 + s.do[1], przezRok = a > b2;
    if (przezRok ? n >= a || n <= b2 : n >= a && n <= b2) return { klucz, id: `${klucz}${d.getFullYear() - (przezRok && n <= b2 ? 1 : 0)}`, ...s };
  }
  return null;
}

// Wołane przy budowie krainy, po miejskim placu. Nie używa losowości krainy, żeby niczego w niej nie przesunąć.
function ozdobNaSwieto(strefy) {
  const s = miejsce.swieto = swieto();
  if (!s) return;
  const przyDrodze = (a, ile) => strefy.some((q) => Math.abs(roznicaKatow(a, katStrefy(q))) < ile), b2 = new Bryla(), sw = new Bryla();
  // Najszersza przerwa między drogami i mieszkańcami, z dala od miejsca, w którym pojawia się bohater.
  const kat = Array.from({ length: 48 }, (_, i) => i * Math.PI / 24).filter((a) => Math.abs(roznicaKatow(a, 0)) > 0.8 && wolneMiejsce(Math.sin(a) * 6.8, Math.cos(a) * 6.8, 1.3)).map((a) => [Math.min(...strefy.map((q) => Math.abs(roznicaKatow(a, katStrefy(q)))), ...Object.values(NPC).map((n) => Math.abs(roznicaKatow(a, n.kat)))), a]).sort((x, y) => y[0] - x[0])[0]?.[1];
  if (kat !== undefined) { const x = Math.sin(kat) * 6.8, z = Math.cos(kat) * 6.8; OZDOBA_SWIETA[s.klucz](b2, sw, x, z); dodajPrzeszkode(x, z, 1.1); miejsce.blaski?.push([x, z, 5, s.barwy[1]]); miejsce.ozdobaSwieta = { x, z }; }
  // Sznury lampek między słupkami dookoła placu.
  const slupki = Array.from({ length: 16 }, (_, i) => i * Math.PI / 8 + 0.1).filter((a) => !przyDrodze(a, 0.13) && wolneMiejsce(Math.sin(a) * 12.6, Math.cos(a) * 12.6, 0.4));
  slupki.forEach((a, i) => {
    const x = Math.sin(a) * 12.6, z = Math.cos(a) * 12.6, n = slupki[(i + 1) % slupki.length], luk = ((n - a) % 6.2832 + 6.2832) % 6.2832;
    b2.dodaj(walec(0.05, 0.07, 3.6, 6), "#5c4230", [x, 1.8, z]); dodajPrzeszkode(x, z, 0.2);
    if (luk > 1.3) return;
    const ile = Math.max(4, Math.round(luk * 9));
    for (let k = 1; k < ile; k++) { const t = k / ile, x2 = x + (Math.sin(n) * 12.6 - x) * t, z2 = z + (Math.cos(n) * 12.6 - z) * t; sw.dodaj(kula(0.085, 0), s.barwy[(i + k) % 4], [x2, 3.5 - Math.sin(t * Math.PI) * 0.55, z2]); }
  });
  dodajBryle(b2, sw, 0, 0);
}
const OZDOBA_SWIETA = {
  zima: (b2, sw, x, z) => {
    b2.dodaj(walec(0.2, 0.26, 0.9, 8), "#5a3b26", [x, 0.45, z]);
    for (const [y, r, h] of [[1.5, 1.35, 1.7], [2.5, 1.05, 1.5], [3.4, 0.72, 1.3]]) b2.dodaj(stozek(r, h), "#2f6a3f", [x, y, z]);
    for (let i = 0; i < 26; i++) { const t = i / 26, a = i * 2.4, r = 1.25 * (1 - t) + 0.12; sw.dodaj(kula(0.085, 0), SWIETA.zima.barwy[i % 4], [x + Math.sin(a) * r, 1 + t * 2.9, z + Math.cos(a) * r]); }
    sw.dodaj(new THREE.OctahedronGeometry(0.24), "#ffe08a", [x, 4.25, z]);
    [["#c83a3a", 1.2, 0.5], ["#3a6fb8", 0.9, -1], ["#d8a032", -1.1, 0.8]].forEach(([k, dx, dz], i) => b2.dodaj(kostka(0.45, 0.4 + i * 0.06, 0.45), k, [x + dx, 0.22, z + dz], [0, i, 0]).dodaj(kostka(0.47, 0.42 + i * 0.06, 0.08), "#f4ead8", [x + dx, 0.22, z + dz], [0, i, 0]));
  },
  wiosna: (b2, sw, x, z) => {
    b2.dodaj(walec(0.08, 0.11, 4.6, 8), "#e8dcc0", [x, 2.3, z]).dodaj(kolko(0.7, 0.13), "#6aa84a", [x, 4, z], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = i * 0.5236; sw.dodaj(kula(0.11, 0), SWIETA.wiosna.barwy[i % 4], [x + Math.sin(a) * 0.72, 4.05, z + Math.cos(a) * 0.72]); if (i % 2) b2.dodaj(kostka(0.07, 3.3, 0.02), SWIETA.wiosna.barwy[(i >> 1) % 4], [x + Math.sin(a) * 1.05, 2.3, z + Math.cos(a) * 1.05], [0.22 * Math.cos(a), a, -0.22 * Math.sin(a)]); }
    for (let i = 0; i < 6; i++) b2.dodaj(kula(0.17), SWIETA.wiosna.barwy[i % 4], [x + Math.sin(i * 1.05) * 1.2, 0.18, z + Math.cos(i * 1.05) * 1.2], [], [0.8, 1.15, 0.8]);
  },
  lato: (b2, sw, x, z) => {
    for (let i = 0; i < 10; i++) { const a = i * 0.628; b2.dodaj(glaz(0.26, i, 2), "#8a847c", [x + Math.sin(a) * 1.05, 0.1, z + Math.cos(a) * 1.05]); if (i % 2) b2.dodaj(walec(0.08, 0.1, 1.9, 6), "#5a3b26", [x + Math.sin(a) * 0.35, 0.85, z + Math.cos(a) * 0.35], [-0.35 * Math.cos(a), 0, 0.35 * Math.sin(a)]); }
    for (const [dx, dz, k] of [[0, 0, 1.6], [0.3, 0.2, 1.1], [-0.28, 0.1, 1], [0.05, -0.3, 0.9]]) sw.dodaj(stozek(0.36 * k, 1.7 * k), k > 1.3 ? "#ffd06a" : "#ff8a3a", [x + dx, 0.75 * k + 0.2, z + dz]);
  },
  jesien: (b2, sw, x, z) => {
    b2.dodaj(walec(0.75, 0.85, 1.1, 14), "#d8b45a", [x, 0.55, z]).dodaj(walec(0.5, 0.72, 0.7, 14), "#e0c070", [x, 1.4, z]).dodaj(kolko(0.5, 0.12), "#c88a2a", [x, 2.15, z]);
    [[1.2, 0.3, 0.38], [0.7, -1.1, 0.3], [-1.1, 0.7, 0.44], [-0.9, -0.9, 0.26]].forEach(([dx, dz, r]) => b2.dodaj(kula(r), "#e07a2a", [x + dx, r * 0.75, z + dz], [], [1.15, 0.85, 1.15]).dodaj(walec(0.04, 0.05, 0.2, 5), "#5a7a3a", [x + dx, r * 1.55, z + dz]));
    for (let i = 0; i < 8; i++) sw.dodaj(kula(0.07, 0), SWIETA.jesien.barwy[i % 4], [x + Math.sin(i * 0.785) * 0.5, 2.15 + Math.cos(i * 0.785) * 0.5, z + 0.14]);
  },
};
const daneSwieta = (s) => (postac.swieta?.id === s.id ? postac.swieta : (postac.swieta = { id: s.id, dni: 0, dzien: "" }));
const upominekCzeka = () => Boolean(miejsce?.ozdobaSwieta && !odlozonaPostac && daneSwieta(miejsce.swieto).dzien !== dzisiaj());
function swietoObok() {
  if (!miejsce.ozdobaSwieta || odleglosc(miejsce.ozdobaSwieta, bohater) > 3 || !upominekCzeka()) return null;
  return { opis: `${miejsce.swieto.ikona} ${miejsce.swieto.podejdz}`, zrob: odbierzUpominek };
}
function odbierzUpominek() {
  const s = miejsce.swieto, d = daneSwieta(s);
  if (d.dzien === dzisiaj()) return;
  d.dzien = dzisiaj(); d.dni++;
  const zloto = 100 + postac.poziom * 25, [id, ile] = [["esencja", 4], ["klejnot", 3], ["krysztal", 8], ["kwiatNocy", 4], ["serce", 1]][(d.dni - 1) % 5];
  postac.zloto += zloto; postac.mikstury += 2; dodajMaterial(id, ile);
  rozprysnij(miejsce.ozdobaSwieta.x, 1.6, miejsce.ozdobaSwieta.z, "swiatlo", 40); zagrajDzwiek("skrzynia");
  const nowy = d.dni >= 3 && dajStroj(s.stroj);
  oglos(`${s.ikona} ${s.nazwa}`, nowy ? `Nowa peleryna: ${STROJE[s.stroj].nazwa}!` : `${liczba(zloto)} zł, 2 mikstury, ${MATERIALY[id].nazwa} ×${ile}${d.dni < 3 ? `. Peleryna za ${3 - d.dni} dni.` : ""}`);
  zapiszGre();
}
