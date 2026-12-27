// Muzyka tworzona na żywo z nut zapisanych w kodzie oraz odgłosy świata. Motywem przewodnim jest kołysanka o Królu z opowieści.

const SKALE = { dur: [0, 2, 4, 5, 7, 9, 11], mol: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], lid: [0, 2, 4, 6, 7, 9, 11] };
// Jedna liczba to stopień skali na jedną ósemkę, „-” przedłuża nutę, „.” to cisza. akordy: stopień na każdy takt.
const MELODIE = {
  kolysanka: { takt: 6, akordy: [0, 5, 0, 4, 2, 5, 4, 0], nuty: "4 - 5 4 - 2 | 0 - - - . . | 4 - 5 4 - 2 | 1 - - - . . | 2 - 3 4 - 5 | 7 - 6 4 - - | 3 - 2 1 - -1 | 0 - - - . ." },
  jarmark: { takt: 8, akordy: [0, 3, 4, 0, 5, 3, 4, 0], nuty: "0 2 4 - 5 4 2 - | 3 - 5 - 7 5 4 3 | 4 - 6 - 4 3 1 - | 2 - - 0 . . . . | 5 4 5 7 - 5 4 - | 3 4 5 - 3 2 1 - | 1 2 4 - 3 1 -1 - | 0 - - - . . . ." },
  droga: { takt: 8, akordy: [0, 5, 3, 4, 0, 2, 3, 4], nuty: "0 - - 2 4 - - - | 5 - 4 - 2 - - . | 3 - - 5 7 - 5 - | 4 - - - . . . . | 7 - - 6 4 - 2 - | 4 - 2 - 6 - - . | 5 - 4 - 3 - 2 - | 1 - - - . . . ." },
  podziemia: { takt: 8, akordy: [0, 0, 5, 4, 0, 0, 3, 4], nuty: "0 - - - . . . . | . . 2 - 1 - - - | 0 - - - . . . . | . . . . -1 - - - | 4 - - - . . 2 - | 1 - - - . . . . | 3 - - 2 - - 1 - | -1 - - - . . . ." },
  walka: { takt: 8, akordy: [0, 0, 5, 4, 0, 2, 3, 4], nuty: "0 . 0 2 - 1 0 - | 4 - 2 . 0 . . . | 5 . 5 7 - 5 4 - | 4 - - . 1 2 1 - | 7 - 6 4 - 2 0 - | 2 . 4 6 - 4 2 - | 3 4 5 - 7 5 3 - | 4 - 4 4 - . . ." },
  boss: { takt: 6, akordy: [0, 0, 5, 4, 3, 5, 4, 4], nuty: "0 - 0 2 - 4 | 5 - 4 2 - 0 | 5 - 5 7 - 9 | 8 - - 6 - 4 | 7 - 5 3 - 5 | 7 - 9 7 - 5 | 6 - 4 1 - 4 | 4 - - - . ." },
};
// Każda kraina gra te same nastroje w swojej tonacji i na swoich instrumentach. ton: dźwięk podstawowy (MIDI).
const BRZMIENIA = {
  poludnie: { ton: 62, skala: "dur", mrok: "dor", prowadzi: "flet", akord: "lutnia", tlo: "smyczki" },
  polnoc: { ton: 57, skala: "mol", mrok: "mol", prowadzi: "skrzypce", akord: "dzwonki", tlo: "smyczki" },
  zaswiaty: { ton: 59, skala: "dor", mrok: "mol", prowadzi: "flet", akord: "dzwonki", tlo: "chor" },
  gwiazdy: { ton: 64, skala: "lid", mrok: "mol", prowadzi: "dzwonki", akord: "lutnia", tlo: "chor" },
  glebia: { ton: 55, skala: "dor", mrok: "mol", prowadzi: "dzwonki", akord: "lutnia", tlo: "chor" },
};
// osemka: czas jednej ósemki w sekundach. glosy: co gra. kolejno: melodie na zmianę.
const NASTROJE_MUZYKI = {
  miasto: { osemka: 0.25, glosnosc: 0.8, melodie: ["jarmark", "jarmark", "kolysanka"], glosy: ["melodia", "arpeggio", "bas"], bebenek: true },
  dzicz: { osemka: 0.31, glosnosc: 0.8, melodie: ["droga", "kolysanka"], glosy: ["melodia", "arpeggio", "tlo", "bas"] },
  noc: { osemka: 0.4, glosnosc: 0.7, melodie: ["kolysanka", "droga"], glosy: ["melodia", "tlo"], mrok: true, przerwa: true },
  loch: { osemka: 0.36, glosnosc: 0.8, melodie: ["podziemia"], glosy: ["melodia", "tlo", "bas"], mrok: true, nizej: 12 },
  walka: { osemka: 0.19, glosnosc: 0.85, melodie: ["walka"], glosy: ["melodia", "tlo", "napor"], mrok: true, bebny: true },
  boss: { osemka: 0.185, glosnosc: 0.95, melodie: ["boss", "boss", "kolysanka"], glosy: ["melodia", "tlo", "napor"], mrok: true, bebny: true, prowadzi: "skrzypce" },
  scena: { osemka: 0.38, glosnosc: 0.55, melodie: ["kolysanka"], glosy: ["melodia", "tlo"], przerwa: true, prowadzi: "dzwonki" },
};
const nutyMelodii = (id) => (MELODIE[id].gotowe ||= (() => {
  const w = []; let i = 0;
  for (const z of MELODIE[id].nuty.replace(/\|/g, " ").trim().split(/\s+/)) { if (z === "-") { if (w.length) w.at(-1).ile++; } else if (z !== ".") w.push({ i, stopien: Number(z), ile: 1 }); i++; }
  return w;
})());
const wysokoscNuty = (ton, skala, stopien) => 440 * 2 ** ((ton + 12 * Math.floor(stopien / 7) + SKALE[skala][((stopien % 7) + 7) % 7] - 69) / 12);

// ---------- Instrumenty ----------

let szumMuzyki = null;
const bufor = () => (szumMuzyki ||= (() => { const b2 = glosnik.createBuffer(1, glosnik.sampleRate * 2, glosnik.sampleRate), d = b2.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b2; })());
function ton(cel, typ, f, t, czas, { sila, atak = 0.01, filtr = 0, rozstroj = 0, drganie = 0, opada = 0 }) {
  const o = glosnik.createOscillator(), g = glosnik.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t); o.detune.value = rozstroj;
  if (opada) o.frequency.exponentialRampToValueAtTime(opada, t + czas);
  if (drganie) { const l = glosnik.createOscillator(), lg = glosnik.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(drganie, t + 0.35); l.connect(lg).connect(o.detune); l.start(t); l.stop(t + czas + 0.1); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(sila, t + atak); g.gain.exponentialRampToValueAtTime(0.0005, t + czas);
  let z = o;
  if (filtr) { const q = glosnik.createBiquadFilter(); q.type = "lowpass"; q.frequency.value = filtr; z = o.connect(q); }
  z.connect(g).connect(cel);
  o.start(t); o.stop(t + czas + 0.05);
}
function puk(cel, t, czas, sila, od, typ = "lowpass") {
  const z = glosnik.createBufferSource(), f = glosnik.createBiquadFilter(), g = glosnik.createGain();
  z.buffer = bufor(); f.type = typ; f.frequency.value = od;
  g.gain.setValueAtTime(sila, t); g.gain.exponentialRampToValueAtTime(0.0005, t + czas);
  z.connect(f).connect(g).connect(cel); z.start(t, Math.random()); z.stop(t + czas);
}
const INSTRUMENTY = {
  lutnia: (c1, f, t, d, s) => { ton(c1, "triangle", f, t, Math.max(0.5, d * 1.3), { sila: s * 0.5, atak: 0.005, filtr: 2600 }); ton(c1, "sawtooth", f, t, 0.22, { sila: s * 0.12, atak: 0.004, filtr: 1800 }); },
  flet: (c1, f, t, d, s) => { ton(c1, "sine", f, t, d + 0.18, { sila: s * 0.42, atak: 0.06, drganie: 11 }); ton(c1, "triangle", f * 2, t, d + 0.05, { sila: s * 0.05, atak: 0.07 }); },
  skrzypce: (c1, f, t, d, s) => { for (const q of [-6, 6]) ton(c1, "sawtooth", f, t, d + 0.22, { sila: s * 0.15, atak: 0.07, filtr: 2100, rozstroj: q, drganie: 14 }); },
  dzwonki: (c1, f, t, d, s) => { ton(c1, "sine", f, t, 1.5, { sila: s * 0.3, atak: 0.004 }); ton(c1, "sine", f * 2.76, t, 0.7, { sila: s * 0.07, atak: 0.003 }); },
  smyczki: (c1, f, t, d, s) => { for (const q of [-9, 0, 8]) ton(c1, "sawtooth", f, t, d * 1.12, { sila: s * 0.055, atak: d * 0.3, filtr: 900, rozstroj: q }); },
  chor: (c1, f, t, d, s) => { for (const q of [-12, 11]) ton(c1, "triangle", f, t, d * 1.15, { sila: s * 0.11, atak: d * 0.35, filtr: 1300, rozstroj: q, drganie: 8 }); },
};

// ---------- Granie ----------

// Układa jeden takt utworu od chwili t. Wszystko zależy od numeru taktu, więc nic się nie rozjeżdża.
function zagrajTakt(cel, kraina, nastroj, nr, t) {
  const b2 = BRZMIENIA[kraina], n = NASTROJE_MUZYKI[nastroj], obieg = Math.floor(nr / 8), m = MELODIE[n.melodie[obieg % n.melodie.length]], id = n.melodie[obieg % n.melodie.length], skala = n.mrok ? b2.mrok : b2.skala, { osemka } = n, takt = m.takt, ktory = nr % 8, akord = m.akordy[ktory], dl = takt * osemka, ma = (g) => n.glosy.includes(g);
  const f = (stopien, oktawa = 0) => wysokoscNuty(b2.ton + oktawa * 12 - (n.nizej || 0), skala, stopien);
  // Co drugi obieg w spokojnych utworach melodia milknie, żeby można było posłuchać świata.
  if (ma("melodia") && !(n.przerwa && obieg % 2)) for (const q of nutyMelodii(id)) if (Math.floor(q.i / takt) === ktory) INSTRUMENTY[n.prowadzi || b2.prowadzi](cel, f(q.stopien, obieg % 4 === 3 && !n.nizej ? 1 : 0), t + (q.i % takt) * osemka, q.ile * osemka, 0.8);
  if (ma("arpeggio")) (takt === 6 ? [0, 2, 4, 7, 4, 2] : [0, 4, 2, 4, 7, 4, 2, 4]).forEach((q, i) => INSTRUMENTY[b2.akord](cel, f(akord + q, -1), t + i * osemka, osemka, i % (takt / 2) ? 0.3 : 0.42));
  if (ma("tlo")) for (const q of [0, 2, 4]) INSTRUMENTY[b2.tlo](cel, f(akord + q, n.nizej ? 0 : -1), t, dl, n.bebny ? 0.75 : 1);
  if (ma("bas")) for (const i of [0, takt / 2]) ton(cel, "triangle", f(akord, -2 + (n.nizej ? 1 : 0)), t + i * osemka, dl * 0.5, { sila: 0.24, atak: 0.02, filtr: 500 });
  if (ma("napor")) for (let i = 0; i < takt; i++) ton(cel, "sawtooth", f(akord + (i % takt === takt - 1 ? 4 : 0), -2), t + i * osemka, osemka * 0.85, { sila: i % (takt / 2) ? 0.13 : 0.21, atak: 0.008, filtr: 520 });
  if (n.bebenek) { puk(cel, t, 0.16, 0.16, 240); puk(cel, t + dl / 2, 0.09, 0.09, 900); if (ktory % 2) puk(cel, t + dl * 0.875, 0.06, 0.05, 2600); }
  if (n.bebny) {
    const mocne = takt === 6 ? [0, 3] : [0, 3, 6];
    for (const i of mocne) { ton(cel, "sine", 120, t + i * osemka, 0.3, { sila: 0.55, atak: 0.004, opada: 42 }); puk(cel, t + i * osemka, 0.1, 0.13, 500); }
    for (let i = 0; i < takt; i++) puk(cel, t + i * osemka, 0.045, i % 2 ? 0.035 : 0.055, 5200, "highpass");
    if (ktory === 7) for (let i = 0; i < 4; i++) ton(cel, "sine", 170 - i * 22, t + dl - (4 - i) * osemka * 0.5, 0.18, { sila: 0.4, atak: 0.004, opada: 60 });
  }
  return dl;
}

let grane = null, poglos = null, wyjscieMuzyki = null; // grane: { kraina, nastroj, takt, nastepny, g }
const glosnoscMuzyki = () => ustawienia.muzyka ?? 0.5;
function przygotujMuzyke() {
  if (wyjscieMuzyki) return;
  wyjscieMuzyki = glosnik.createGain();
  const kompresor = glosnik.createDynamicsCompressor();
  poglos = glosnik.createConvolver();
  const n = glosnik.sampleRate * 2, odp = glosnik.createBuffer(2, n, glosnik.sampleRate);
  for (let k = 0; k < 2; k++) { const d = odp.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  poglos.buffer = odp;
  const mokro = glosnik.createGain(); mokro.gain.value = 0.16;
  wyjscieMuzyki.connect(kompresor); wyjscieMuzyki.connect(poglos).connect(mokro).connect(kompresor); kompresor.connect(glosnik.destination);
}
let nastrojOd = 0;
function wybierzNastroj() {
  if (!wGrze || !bohater || !miejsce) return ["poludnie", "scena"];
  const { kraina } = miejsce, kr = kraina || krainaLochu(wyprawa.loch);
  if (okno === "scena") return [kr, "scena"];
  if (bossObok()) return [kr, "boss"];
  if (!bohater.martwy && bohater.wWalce > 0.5) nastrojOd = 5;
  if (nastrojOd > 0) return [kr, "walka"];
  return [kr, wyprawa ? "loch" : wBezpiecznym() ? "miasto" : pora() === "noc" ? "noc" : "dzicz"];
}
function ruszMuzyke(dt) {
  nastrojOd -= dt;
  if (ustawienia.cisza || glosnik?.state !== "running") return;
  przygotujMuzyke();
  const teraz = glosnik.currentTime;
  if (wyjscieMuzyki._ile !== glosnoscMuzyki()) { wyjscieMuzyki._ile = glosnoscMuzyki(); wyjscieMuzyki.gain.setTargetAtTime(glosnoscMuzyki() * 0.85, teraz, 0.1); }
  ruszOdglosy(dt);
  if (!glosnoscMuzyki()) return;
  const [kraina, nastroj] = wybierzNastroj();
  if (!grane || grane.kraina !== kraina || grane.nastroj !== nastroj) {
    if (grane) { const { g } = grane; g.gain.cancelScheduledValues(teraz); g.gain.setTargetAtTime(0, teraz, nastroj === "boss" ? 0.15 : 0.5); setTimeout(() => g.disconnect(), 4000); }
    const g = glosnik.createGain();
    g.gain.setValueAtTime(0, teraz); g.gain.setTargetAtTime(NASTROJE_MUZYKI[nastroj].glosnosc, teraz + 0.2, 0.5); g.connect(wyjscieMuzyki);
    grane = { kraina, nastroj, takt: 0, nastepny: teraz + 0.35, g };
  }
  // Po powrocie do karty nie nadrabiamy zaległych taktów.
  if (grane.nastepny < teraz) grane.nastepny = teraz + 0.05;
  if (grane.nastepny < teraz + 0.4) grane.nastepny += zagrajTakt(grane.g, kraina, nastroj, grane.takt++, grane.nastepny);
}

// ---------- Odgłosy świata ----------

let odglosy = null, ptakOd = 3;
function ruszOdglosy(dt) {
  const naDworze = wGrze && miejsce?.rodzaj === "kraina", teraz = glosnik.currentTime;
  if (!odglosy) {
    const petla2 = (typ, f) => { const z = glosnik.createBufferSource(), q = glosnik.createBiquadFilter(), g = glosnik.createGain(); z.buffer = bufor(); z.loop = true; q.type = typ; q.frequency.value = f; g.gain.value = 0; z.connect(q).connect(g).connect(glosnik.destination); z.start(); return g; };
    odglosy = { wiatr: petla2("lowpass", 320), deszcz: petla2("bandpass", 2600), ogien: petla2("lowpass", 140) };
  }
  const v = glosnosc() * 0.5, mokro = naDworze && ["deszcz", "burza"].includes(pogoda.rodzaj), wieje = naDworze ? (pogoda.rodzaj === "zamiec" ? 0.42 : miejsce.kraina === "polnoc" ? 0.16 : 0.07) * (0.7 + 0.3 * Math.sin(teraz * 0.37)) : wGrze && wyprawa ? 0.05 : 0;
  odglosy.wiatr.gain.setTargetAtTime(wieje * v, teraz, 0.6); odglosy.deszcz.gain.setTargetAtTime(mokro ? 0.17 * v : 0, teraz, 0.8); odglosy.ogien.gain.setTargetAtTime(wGrze && wyprawa ? 0.16 * v : 0, teraz, 0.8);
  if (!naDworze || mokro || okno || (ptakOd -= dt) > 0) return;
  const noc = pora() === "noc", s = 0.055 * v * 2;
  ptakOd = noc ? 0.7 + Math.random() * 1.6 : 1.5 + Math.random() * 5;
  if (noc && miejsce.kraina !== "polnoc") { for (let i = 0; i < 4; i++) ton(glosnik.destination, "sine", 4300, teraz + i * 0.07, 0.05, { sila: s * 0.3, atak: 0.01 }); return; }
  if (miejsce.kraina !== "poludnie" || noc) return;
  const f = 2100 + Math.random() * 1700, ile = 2 + Math.floor(Math.random() * 5);
  for (let i = 0; i < ile; i++) ton(glosnik.destination, "sine", f * (1 + (i % 2) * 0.18), teraz + i * 0.11, 0.09, { sila: s, atak: 0.015, opada: f * (0.85 + Math.random() * 0.4) });
}
