// Faktury i materiały tworzone w kodzie: podłoże, liście, trawa na wietrze i wspólny materiał modeli.

const WSPOLNE = { czas: { value: 0 }, bohater: { value: new THREE.Vector3(0, 999, 0) }, droga: { value: new THREE.Color("#b89a6a") }, bruk: { value: new THREE.Color("#a8a29a") }, konceDrog: { value: Array.from({ length: 5 }, () => new THREE.Vector2()) }, zasiegTrawy: { value: 34 } };
const POWTORZENIE = 7; // tyle metrów ma jeden kafel faktury podłoża

// Gładki szum, który powtarza się co `okres` komórek, więc kafle łączą się bez szwu.
function szumKafla(okres, ziarno) {
  const los = losowanie(ziarno), t = Float32Array.from({ length: okres * okres }, los), w = (x, y) => t[((y % okres) + okres) % okres * okres + ((x % okres) + okres) % okres];
  return (u, v) => {
    const x = u * okres, y = v * okres, i = Math.floor(x), j = Math.floor(y), a = x - i, b2 = y - j, f = a * a * (3 - 2 * a), g = b2 * b2 * (3 - 2 * b2);
    return (w(i, j) * (1 - f) + w(i + 1, j) * f) * (1 - g) + (w(i, j + 1) * (1 - f) + w(i + 1, j + 1) * f) * g;
  };
}
// Jedna faktura, cztery wzory: czerwony kanał to trawa, zielony ziemia, niebieski bruk, przezroczystość to łagodne plamy.
function fakturaPodloza() {
  const N = 512, dane = new Uint8Array(N * N * 4), los = losowanie(41), s1 = szumKafla(8, 1), s2 = szumKafla(24, 2), s3 = szumKafla(80, 3);
  // Trawa: tysiące krótkich źdźbeł.
  const p = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  p.canvas.width = p.canvas.height = N;
  p.fillStyle = "#6a6a6a"; p.fillRect(0, 0, N, N); p.lineWidth = 1.6;
  for (let i = 0; i < 9000; i++) {
    const x = los() * N, y = los() * N, k = los() * 6.3, dl = 5 + los() * 13, j = 60 + Math.floor(los() * 150);
    p.strokeStyle = `rgba(${j},${j},${j},0.7)`;
    for (const ox of x < 20 ? [0, N] : x > N - 20 ? [0, -N] : [0]) for (const oy of y < 20 ? [0, N] : y > N - 20 ? [0, -N] : [0]) { p.beginPath(); p.moveTo(x + ox, y + oy); p.quadraticCurveTo(x + ox + Math.cos(k) * dl * 0.5 + 2, y + oy + Math.sin(k) * dl * 0.5, x + ox + Math.cos(k) * dl, y + oy + Math.sin(k) * dl); p.stroke(); }
  }
  const trawa = p.getImageData(0, 0, N, N).data;
  // Bruk: kamienie o przypadkowych kształtach, każdy trochę innej barwy.
  const ile = 13, kamienie = Array.from({ length: ile * ile }, () => [0.2 + los() * 0.6, 0.2 + los() * 0.6, 0.72 + los() * 0.28]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, i = (y * N + x) * 4, cx = Math.floor(u * ile), cy = Math.floor(v * ile);
    let d1 = 9, d2 = 9, jasny = 1, gx = 0, gy = 0;
    for (let a = -1; a <= 1; a++) for (let b2 = -1; b2 <= 1; b2++) {
      const k = kamienie[(cy + b2 + ile) % ile * ile + (cx + a + ile) % ile], dx = cx + a + k[0] - u * ile, dy = cy + b2 + k[1] - v * ile, d = Math.hypot(dx, dy);
      if (d < d1) { d2 = d1; d1 = d; jasny = k[2]; gx = dx; gy = dy; } else if (d < d2) d2 = d;
    }
    const szpara = ogranicz((d2 - d1) * 5, 0, 1), wypukly = 1 + (gx + gy) * 0.16, drobny = s3(u, v), sredni = s2(u, v), duzy = s1(u, v);
    dane[i] = trawa[i];
    dane[i + 1] = 255 * ogranicz(0.28 + drobny * 0.3 + sredni * 0.26 + (s3(u * 2, v * 2) > 0.8 ? 0.2 : 0), 0, 1);
    dane[i + 2] = 255 * ogranicz((0.25 + 0.75 * szpara) * jasny * wypukly * (0.8 + drobny * 0.25) * 0.86, 0, 1);
    dane[i + 3] = 255 * ogranicz(duzy * 0.55 + sredni * 0.3 + drobny * 0.15, 0, 1);
  }
  return gotowaFaktura(dane, N, true);
}
function gotowaFaktura(dane, N, powtarzaj) {
  const t = new THREE.DataTexture(dane, N, N, THREE.RGBAFormat);
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8;
  if (powtarzaj) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}
// Kępka liści albo gałązka z igłami. Barwę daje dopiero wierzchołek.
function fakturaLisci(iglasta) {
  const N = 256, los = losowanie(iglasta ? 9 : 5), p = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  p.canvas.width = p.canvas.height = N;
  if (iglasta) for (let i = 0; i < 520; i++) {
    const y = 12 + los() * 236, szer = 100 * (1 - (y / N) ** 1.5) + 10, k = los() < 0.5 ? -1 : 1, j = 120 + Math.floor(los() * 135), x = 128 + k * los() * szer * 0.35;
    p.strokeStyle = `rgb(${j},${j},${j})`; p.lineWidth = 4; p.beginPath(); p.moveTo(x, y); p.lineTo(x + k * szer * (0.35 + los() * 0.35), y + 16 + los() * 14); p.stroke();
  } else for (let i = 0; i < 105; i++) {
    const a = los() * 6.3, d = Math.sqrt(los()) * 100, j = 130 + Math.floor(los() * 125);
    p.save(); p.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); p.rotate(los() * 6.3); p.fillStyle = `rgb(${j},${j},${j})`;
    p.beginPath(); p.moveTo(-17, 0); p.quadraticCurveTo(0, -13, 17, 0); p.quadraticCurveTo(0, 13, -17, 0); p.fill(); p.restore();
  }
  const dane = new Uint8Array(p.getImageData(0, 0, N, N).data);
  for (let i = 0; i < dane.length; i += 4) if (dane[i + 3] < 30) dane[i] = dane[i + 1] = dane[i + 2] = 170; // bez ciemnych obwódek
  return gotowaFaktura(dane, N, false);
}

// ---------- Dopiski do gotowych materiałów ----------

const SZUM_GLSL = `
float los3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float szum3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(los3(i),los3(i+vec3(1,0,0)),f.x),mix(los3(i+vec3(0,1,0)),los3(i+vec3(1,1,0)),f.x),f.y),mix(mix(los3(i+vec3(0,0,1)),los3(i+vec3(1,0,1)),f.x),mix(los3(i+vec3(0,1,1)),los3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// Rozrzedza to, co wysokie i stoi między kamerą a bohaterem, żeby nigdy go nie zasłaniało.
const ODSLON_GLSL = `
if (vSwiat.y > bohaterGry.y + 2.1) { vec3 os = bohaterGry + vec3(0., 1., 0.) - cameraPosition; float dl = length(os); os /= dl; float t = dot(vSwiat - cameraPosition, os); float d = length(vSwiat - cameraPosition - os * t);
  if (t > 0. && t < dl && d < 3.4) { float prog = smoothstep(3.4, 1.8, d) * .86; if (fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) < prog) discard; } }`;
const SWIAT_WIERZCHOLKA = `
vec4 wSwiecie = vec4(transformed, 1.);
#ifdef USE_INSTANCING
wSwiecie = instanceMatrix * wSwiecie;
#endif
vSwiat = (modelMatrix * wSwiecie).xyz;`;
function dopisz(material, nazwa, zmien) {
  material.onBeforeCompile = (s) => { Object.assign(s.uniforms, { czas: WSPOLNE.czas, bohaterGry: WSPOLNE.bohater, zasiegTrawy: WSPOLNE.zasiegTrawy }); zmien(s); };
  material.customProgramCacheKey = () => nazwa;
  return material;
}

// Wspólny materiał postaci, budynków i skał: gładki, z delikatną nierówną fakturą.
const materialBryl = (znika) => dopisz(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), "model" + znika, (s) => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSwiat; varying vec3 vLokalnie;").replace("#include <project_vertex>", `#include <project_vertex>${SWIAT_WIERZCHOLKA}\nvLokalnie = position;`);
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vSwiat; varying vec3 vLokalnie; uniform vec3 bohaterGry;${SZUM_GLSL}`)
    .replace("#include <color_fragment>", `#include <color_fragment>${znika ? ODSLON_GLSL : ""}\ndiffuseColor.rgb *= .81 + .38 * szum3(vLokalnie * 9.);`);
});
// Budynki i skały rozrzedzają się, gdy zasłaniają bohatera. Postacie i wrogowie nigdy.
const MATERIAL = materialBryl(true), MATERIAL_POSTACI = materialBryl(false);
const MATERIAL_TRAFIENIA = new THREE.MeshBasicMaterial({ color: "#ffffff" });
const MATERIAL_SWIATLA = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

// Podłoże. naga: ile w tym miejscu gołej ziemi. Drogi i plac liczy karta graficzna, więc ich brzegi są gładkie.
const MATERIAL_TERENU = dopisz(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }), "teren", (s) => {
  Object.assign(s.uniforms, { wzor: { value: MATERIAL_TERENU.wzor ||= fakturaPodloza() }, barwaDrogi: WSPOLNE.droga, barwaBruku: WSPOLNE.bruk, konceDrog: WSPOLNE.konceDrog });
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float naga; varying float vNaga; varying vec2 vXZ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvNaga = naga; vXZ = position.xz;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vNaga; varying vec2 vXZ; uniform vec2 konceDrog[5]; uniform sampler2D wzor; uniform vec3 barwaDrogi, barwaBruku;").replace("#include <color_fragment>", `#include <color_fragment>
  vec4 a = texture2D(wzor, vXZ / ${POWTORZENIE.toFixed(1)}), d = texture2D(wzor, vXZ.yx / 31.7 + .3);
  vec3 baza = diffuseColor.rgb, kol = mix(baza * (.35 + 1.25 * a.r) * (.72 + .6 * d.a), baza * (.45 + 1.05 * a.g) * (.75 + .5 * d.a), vNaga);
  float odDrogi = 99.;
  for (int i = 0; i < 5; i++) { vec2 q = konceDrog[i]; odDrogi = min(odDrogi, length(vXZ - q * clamp(dot(vXZ, q) / max(dot(q, q), .01), 0., 1.))); }
  odDrogi += sin(vXZ.x * .35) * cos(vXZ.y * .41) * .7;
  float dr = smoothstep(.3, .62, 1. - smoothstep(.9, 3.7, odDrogi) + (d.a - .5) * .7 + (a.g - .5) * .5), br = smoothstep(.4, .56, 1. - smoothstep(15.5, 21., length(vXZ)) + (d.a - .5) * .35 + (a.b - .4) * .25);
  kol = mix(kol, barwaDrogi * (.42 + 1.05 * a.g) * (1. - .22 * smoothstep(.45, 0., abs(abs(odDrogi) - .95))) * (.8 + .4 * d.a), dr);
  diffuseColor.rgb = mix(kol, barwaBruku * (.12 + 1.15 * a.b) * (.78 + .45 * d.a), br);`);
});

const WIATR = (sila) => `
#ifdef USE_INSTANCING
vec2 przes = instanceMatrix[3].xz;
#else
vec2 przes = vec2(0.);
#endif
float podmuch = sin(czas * 1.3 + przes.x * .12 + przes.y * .09) * .6 + sin(czas * 2.7 + przes.x * .5 + position.x * 1.7 + position.y) * .4;
transformed.xz += vec2(podmuch, podmuch * .6) * ${sila};`;
const materialLisci = (iglasta) => dopisz(new THREE.MeshStandardMaterial({ vertexColors: true, map: fakturaLisci(iglasta), alphaTest: 0.38, side: THREE.DoubleSide, roughness: 0.9 }), "liscie", (s) => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float czas; varying vec3 vSwiat;").replace("#include <begin_vertex>", `#include <begin_vertex>${WIATR(".022 * position.y")}`).replace("#include <project_vertex>", `#include <project_vertex>${SWIAT_WIERZCHOLKA}`);
  // Liście świecą trochę od spodu i nie robią się czarne po ciemnej stronie.
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSwiat; uniform vec3 bohaterGry;").replace("#include <color_fragment>", `#include <color_fragment>${ODSLON_GLSL}`).replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .07;");
});
const MATERIALY_LISCI = {}, liscieZ = (iglasta) => (MATERIALY_LISCI[iglasta] ||= materialLisci(iglasta));
const MATERIAL_TRAWY = dopisz(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), "trawa", (s) => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float czas, zasiegTrawy; uniform vec3 bohaterGry;").replace("#include <begin_vertex>", `#include <begin_vertex>
  float daleko = distance(instanceMatrix[3].xz, bohaterGry.xz);
  transformed *= 1. - smoothstep(zasiegTrawy * .7, zasiegTrawy, daleko);${WIATR(".32 * position.y * position.y + 0.")}
  vec2 odBohatera = instanceMatrix[3].xz - bohaterGry.xz; transformed.xz += normalize(odBohatera + .001) * smoothstep(1.1, .2, daleko) * position.y * .8;`);
  s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;");
});
const MATERIAL_WODY = dopisz(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.86 }), "woda", (s) => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSwiat;").replace("#include <project_vertex>", `#include <project_vertex>${SWIAT_WIERZCHOLKA}`);
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vSwiat; uniform float czas;${SZUM_GLSL}`).replace("#include <normal_fragment_maps>", `
  float f1 = szum3(vec3(vSwiat.xz * 1.6 + czas * .35, czas * .5)), f2 = szum3(vec3(vSwiat.zx * 2.7 - czas * .3, czas * .7 + 9.));
  normal = normalize(normal + (viewMatrix * vec4(f1 - .5, 0., f2 - .5, 0.)).xyz * .5);
  diffuseColor.rgb *= .75 + .5 * f1; diffuseColor.rgb += smoothstep(.72, .95, f1 * .6 + f2 * .5) * .16;`);
});
