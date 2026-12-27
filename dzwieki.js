// Krótkie dźwięki tworzone w kodzie (Web Audio), bez plików.

// Każdy dźwięk to lista tonów i szumów. od, do: częstotliwość na początku i na końcu, czas i start w sekundach, sila: głośność.
const DZWIEKI = {
  strzal: [{ szum: 3200, czas: 0.08, sila: 0.35 }, { od: 700, do: 260, czas: 0.07, typ: "triangle", sila: 0.2 }],
  piorun: [{ szum: 5000, czas: 0.18, sila: 0.7 }, { od: 900, do: 80, czas: 0.2, typ: "sawtooth", sila: 0.25 }],
  unik: [{ szum: 1400, czas: 0.16, sila: 0.35 }],
  cios: [{ szum: 1800, czas: 0.07, sila: 0.5 }, { od: 190, do: 90, czas: 0.08, typ: "triangle", sila: 0.5 }],
  mocny: [{ szum: 700, czas: 0.14, sila: 0.7 }, { od: 130, do: 45, czas: 0.2, typ: "triangle", sila: 0.9 }],
  ogien: [{ szum: 900, czas: 0.25, sila: 0.6 }, { od: 160, do: 60, czas: 0.22, typ: "sawtooth", sila: 0.25 }],
  lod: [{ od: 1500, do: 700, czas: 0.16, typ: "sine", sila: 0.35 }, { od: 2100, do: 1200, czas: 0.12, start: 0.04, typ: "sine", sila: 0.25 }],
  mrok: [{ od: 240, do: 80, czas: 0.28, typ: "sawtooth", sila: 0.25 }, { szum: 400, czas: 0.2, sila: 0.3 }],
  trucizna: [{ od: 320, do: 210, czas: 0.1, typ: "sine", sila: 0.35 }, { od: 260, do: 170, czas: 0.1, start: 0.08, typ: "sine", sila: 0.35 }],
  leczenie: [{ od: 520, do: 660, czas: 0.14, typ: "sine", sila: 0.35 }, { od: 780, do: 880, czas: 0.18, start: 0.1, typ: "sine", sila: 0.3 }],
  tarcza: [{ od: 420, do: 480, czas: 0.22, typ: "triangle", sila: 0.4 }, { od: 840, do: 900, czas: 0.18, typ: "sine", sila: 0.2 }],
  // Kolejne sekundy powrotu do miasta: coraz wyższy pomruk.
  ...Object.fromEntries([1, 2, 3, 4].map((n) => ["moc" + n, [{ od: 50 + n * 25, do: 75 + n * 25, czas: 1.05, typ: "sawtooth", sila: 0.1 + n * 0.04 }, { od: 100 + n * 50, do: 150 + n * 50, czas: 1.05, typ: "triangle", sila: 0.12 }, { szum: 300 + n * 350, czas: 1, sila: 0.12 + n * 0.06 }]])),
  krytyk: [{ od: 880, do: 440, czas: 0.12, typ: "square", sila: 0.18 }],
  bol: [{ od: 150, do: 70, czas: 0.13, typ: "square", sila: 0.25 }],
  smierc: [{ od: 220, do: 50, czas: 0.3, typ: "sawtooth", sila: 0.25 }],
  sztuczka: [{ od: 90, do: 180, czas: 0.3, typ: "sawtooth", sila: 0.3 }, { od: 95, do: 175, czas: 0.3, typ: "sawtooth", sila: 0.2 }],
  awans: [523, 659, 784, 1047].map((f, i) => ({ od: f, do: f, czas: 0.16, start: i * 0.09, typ: "triangle", sila: 0.4 })),
  zwyciestwo: [392, 523, 659, 784].map((f, i) => ({ od: f, do: f, czas: 0.24, start: i * 0.13, typ: "triangle", sila: 0.4 })),
  porazka: [330, 262, 196].map((f, i) => ({ od: f, do: f * 0.97, czas: 0.3, start: i * 0.2, typ: "triangle", sila: 0.4 })),
  moneta: [{ od: 990, do: 990, czas: 0.06, typ: "square", sila: 0.12 }, { od: 1320, do: 1320, czas: 0.16, start: 0.06, typ: "square", sila: 0.12 }],
  grzmot: [{ szum: 260, czas: 1.3, sila: 0.9 }, { od: 70, do: 34, czas: 1.1, typ: "triangle", sila: 0.6 }, { szum: 2400, czas: 0.12, sila: 0.3 }],
  plusk: [{ szum: 1100, czas: 0.12, sila: 0.4 }, { od: 420, do: 180, czas: 0.14, typ: "sine", sila: 0.4 }],
  kuznia: [{ od: 1900, do: 1700, czas: 0.18, typ: "triangle", sila: 0.25 }, { szum: 3500, czas: 0.05, sila: 0.4 }],
  wsiada: [0, 0.13, 0.3, 0.43].map((t) => ({ od: 170, do: 80, czas: 0.07, start: t, typ: "triangle", sila: 0.45 })),
  litera: [{ od: 620, do: 600, czas: 0.02, typ: "sine", sila: 0.035 }],
  wspomnienie: [523, 659, 988, 1319].map((f, i) => ({ od: f, do: f, czas: 0.9 - i * 0.1, start: i * 0.16, typ: "sine", sila: 0.2 })),
  skrzynia: [{ szum: 500, czas: 0.12, sila: 0.4 }, { od: 660, do: 990, czas: 0.25, start: 0.1, typ: "triangle", sila: 0.35 }],
};
const PRZERWA_DZWIEKU = 60; // ten sam dźwięk najwyżej raz na tyle milisekund
let glosnik = null, szumDzwieku = null;
const ostatnioGrane = {};
const glosnosc = () => ustawienia.glosnosc ?? 0.5;

// Przeglądarka pozwala na dźwięk dopiero po pierwszym kliknięciu lub klawiszu.
function obudzDzwiek() {
  if (ustawienia.cisza || typeof AudioContext === "undefined") return;
  glosnik ||= new AudioContext();
  if (glosnik.state === "suspended") glosnik.resume();
}

function zagrajDzwiek(nazwa) {
  const teraz = performance.now();
  if (ustawienia.cisza || !glosnosc() || glosnik?.state !== "running" || teraz - (ostatnioGrane[nazwa] || -1000) < PRZERWA_DZWIEKU) return;
  ostatnioGrane[nazwa] = teraz;
  for (const czesc of DZWIEKI[nazwa]) zagrajCzesc(czesc);
}

function zagrajCzesc({ od, do: koniec, szum, czas, start = 0, typ, sila }) {
  const t = glosnik.currentTime + start, wzmocnienie = glosnik.createGain();
  let zrodlo;
  if (szum) {
    if (!szumDzwieku) {
      szumDzwieku = glosnik.createBuffer(1, glosnik.sampleRate / 2, glosnik.sampleRate);
      const probki = szumDzwieku.getChannelData(0);
      for (let i = 0; i < probki.length; i++) probki[i] = Math.random() * 2 - 1;
    }
    zrodlo = glosnik.createBufferSource();
    zrodlo.buffer = szumDzwieku;
    const filtr = glosnik.createBiquadFilter();
    filtr.type = "lowpass";
    filtr.frequency.value = szum;
    zrodlo.connect(filtr).connect(wzmocnienie);
  } else {
    zrodlo = glosnik.createOscillator();
    zrodlo.type = typ;
    zrodlo.frequency.setValueAtTime(od, t);
    zrodlo.frequency.exponentialRampToValueAtTime(koniec, t + czas);
    zrodlo.connect(wzmocnienie);
  }
  wzmocnienie.gain.setValueAtTime(sila * glosnosc() * 0.4, t);
  wzmocnienie.gain.exponentialRampToValueAtTime(0.001, t + czas);
  wzmocnienie.connect(glosnik.destination);
  zrodlo.start(t);
  zrodlo.stop(t + czas);
}

