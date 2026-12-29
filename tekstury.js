// Faktury i materiały tworzone w kodzie: podłoże, liście, trawa na wietrze i wspólny materiał modeli.

const WSPOLNE = { czas: { value: 0 }, bohater: { value: new THREE.Vector3(0, 999, 0) }, droga: { value: new THREE.Color("#b89a6a") }, bruk: { value: new THREE.Color("#a8a29a") }, konceDrog: { value: Array.from({ length: 5 }, () => new THREE.Vector2()) }, zasiegTrawy: { value: 34 }, mglaWojny: { value: null }, mglaZasieg: { value: 0 } };
const BEZ_MGLY = WSPOLNE.mglaWojny.value = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat);
BEZ_MGLY.needsUpdate = true;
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
// Wypukłość powierzchni z samej jej wysokości, bez dodatkowych faktur.
const WYPUKLOSC_GLSL = `
vec3 wypukla(vec3 n, vec3 poz, float h) { vec3 sx = dFdx(poz), sy = dFdy(poz), r1 = cross(sy, n), r2 = cross(n, sx); float w = dot(sx, r1); return normalize(abs(w) * n - sign(w) * (dFdx(h) * r1 + dFdy(h) * r2)); }`;
// Rozrzedza to, co wysokie i stoi między kamerą a bohaterem, żeby nigdy go nie zasłaniało.
const ODSLON_GLSL = `
if (vSwiat.y > bohaterGry.y + 2.1) { vec3 os = bohaterGry + vec3(0., 1., 0.) - cameraPosition; float dl = length(os); os /= dl; float t = dot(vSwiat - cameraPosition, os); float d = length(vSwiat - cameraPosition - os * t);
  if (t > 0. && t < dl && d < 3.4) { float prog = smoothstep(3.4, 1.8, d) * .94; if (fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) < prog) discard; } }`;
const SWIAT_WIERZCHOLKA = `
vec4 wSwiecie = vec4(transformed, 1.);
#ifdef USE_INSTANCING
wSwiecie = instanceMatrix * wSwiecie;
#endif
vSwiat = (modelMatrix * wSwiecie).xyz;`;
// Mgła wojny z labirynt.js: nieodkryte miejsca toną w ciemnym dymie, a odkryte, ale niewidoczne teraz, są przygaszone.
const MGLA_GLSL = `
if (mglaZasieg > 0.) { float odk = texture2D(mglaWojny, vMgla / mglaZasieg + .5).r; vec2 q = vMgla * .16; float dym = sin(q.x + mglaCzas * .22 + sin(q.y * 1.3 - mglaCzas * .17) * 1.6) * sin(q.y * 1.1 + mglaCzas * .13 + sin(q.x * .9) * 1.4) * .5 + .5;
  vec3 kolorM = gl_FragColor.rgb; float jasnosc = dot(kolorM, vec3(.3, .59, .11)); kolorM = mix(mix(vec3(jasnosc), kolorM, .55) * .5, kolorM, smoothstep(.46, .95, odk));
  gl_FragColor.rgb = mix(vec3(.05, .046, .075) + dym * vec3(.03, .028, .05), kolorM, smoothstep(.03, .43, odk)); }`;
function dopisz(material, nazwa, zmien) {
  // Oszczędna grafika ma własne, krótsze programy: bez wzorów powierzchni i wypukłości.
  material.onBeforeCompile = (s) => { if (ustawienia.oszczednie) s.defines = { ...s.defines, OSZCZEDNIE: 1 }; Object.assign(s.uniforms, { czas: WSPOLNE.czas, bohaterGry: WSPOLNE.bohater, zasiegTrawy: WSPOLNE.zasiegTrawy, mglaWojny: WSPOLNE.mglaWojny, mglaZasieg: WSPOLNE.mglaZasieg, mglaCzas: WSPOLNE.czas }); zmien(s);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vMgla;").replace("#include <fog_vertex>", "#include <fog_vertex>\nvec4 wMgle = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwMgle = instanceMatrix * wMgle;\n#endif\nvMgla = (modelMatrix * wMgle).xz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vMgla; uniform sampler2D mglaWojny; uniform float mglaZasieg, mglaCzas;").replace("#include <fog_fragment>", "#include <fog_fragment>" + MGLA_GLSL); };
  material.customProgramCacheKey = () => nazwa + (ustawienia.oszczednie ? "-oszczednie" : "");
  return material;
}

// Wzory powierzchni: 0 kamień, 1 tkanina, 2 skóra, 3 skóra garbowana, 4 metal, 5 włosy i futro, 6 łuska, 7 drewno.
const WZORY_GLSL = `
#ifdef OSZCZEDNIE
float szum = .5, wys = 0.; diffuseColor.rgb *= .86 + .22 * los3(floor(vLokalnie * 14.));
#else
int wz = int(vCecha.z + .5); vec3 L = vLokalnie; float szum = szum3(L * 9.), wys = 0., jasno = .84 + .32 * szum, blisko = smoothstep(13., 4., length(vViewPosition));
if (wz == 0) { wys = szum * .022; jasno = .74 + .5 * szum; }
else if (wz == 1) { float fald = szum3(L * vec3(15., 5.5, 15.)); wys = fald * .02; jasno = .76 + .4 * fald; if (blisko > 0.) { float splot = sin((L.x + L.z) * 700.) * sin(L.y * 700.); jasno += splot * .07 * blisko; } }
else if (wz == 2) { wys = szum3(L * 60.) * .0012 * blisko; jasno = .93 + .12 * szum; }
else if (wz == 3) { float z = szum3(L * 34.); wys = z * .005; jasno = .68 + .34 * szum + .24 * z; }
else if (wz == 4) { float rysy = szum3(L * vec3(130., 12., 130.)); jasno = .72 + .26 * szum + .16 * rysy; wys = szum * .003; }
else if (wz == 5) { float pasma = szum3(L * vec3(75., 11., 75.)); wys = pasma * .008; jasno = .76 + .36 * pasma; }
else if (wz == 6) { vec2 q = vec2(atan(L.x, L.y + .25) * 5., L.z * 15. + L.y * 5.); q.x += step(1., mod(q.y, 2.)) * .5; vec2 f = fract(q) - vec2(.5, .15); float l = 1. - smoothstep(.2, .75, length(f)); wys = l * .01; jasno = .72 + .3 * l + .2 * szum; }
else { float slo = szum3(L * vec3(26., 3.5, 26.)); wys = slo * .007; jasno = .66 + .55 * slo; }
diffuseColor.rgb *= jasno;
#endif`;

// Wspólny materiał postaci, budynków i skał: gładki, z delikatną nierówną fakturą.
const materialBryl = (znika) => dopisz(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), "model" + znika, (s) => {
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 cecha; varying vec3 vCecha; varying vec3 vSwiat; varying vec3 vLokalnie;").replace("#include <project_vertex>", `#include <project_vertex>${SWIAT_WIERZCHOLKA}\nvLokalnie = position; vCecha = cecha;`);
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vCecha; varying vec3 vSwiat; varying vec3 vLokalnie; uniform vec3 bohaterGry;${SZUM_GLSL}${WYPUKLOSC_GLSL}`)
    .replace("#include <color_fragment>", `#include <color_fragment>${znika ? ODSLON_GLSL : ""}\n${WZORY_GLSL}`)
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(vCecha.y + (szum - .5) * .25, .12, 1.);")
    .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vCecha.x;")
    .replace("#include <normal_fragment_maps>", "#ifndef OSZCZEDNIE\nnormal = wypukla(normal, -vViewPosition, wys);\n#endif");
});
// Budynki i skały rozrzedzają się, gdy zasłaniają bohatera. Postacie i wrogowie nigdy.
const MATERIAL = materialBryl(true), MATERIAL_POSTACI = materialBryl(false);
// Trafiona postać na chwilę się rozjaśnia, ale nadal widać jej kształt i kolory.
const MATERIAL_TRAFIENIA = materialBryl(false);
MATERIAL_TRAFIENIA.emissive.set("#ff9a78"); MATERIAL_TRAFIENIA.emissiveIntensity = 0.55;
// Skamieniały wróg (Petryfikacja): własna szarość zagłusza kolory. Ten sam program co MATERIAL_POSTACI, więc nic się nie przycina.
const MATERIAL_KAMIENIA = materialBryl(false);
MATERIAL_KAMIENIA.color.set("#6a6e68"); MATERIAL_KAMIENIA.emissive.set("#8a8e86"); MATERIAL_KAMIENIA.emissiveIntensity = 0.42;
// Duch z lochu tygodnia.
const MATERIAL_DUCHA = materialBryl(false);
Object.assign(MATERIAL_DUCHA, { transparent: true, opacity: 0.42 }); MATERIAL_DUCHA.color.set("#9fd0ff"); MATERIAL_DUCHA.emissive.set("#4a90d8"); MATERIAL_DUCHA.emissiveIntensity = 0.5;
const MATERIAL_SWIATLA = dopisz(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), "swiatla", () => {});
// Kopie dla sklejonych wrogów (sklejModel w modele.js). Osobne, bo jeden materiał na zwykłej i sklejonej siatce przełączałby program przy każdym rysowaniu.
const MATERIALY_SKLEJONE = new Map([MATERIAL_POSTACI, MATERIAL_TRAFIENIA, MATERIAL_KAMIENIA].map((m) => { const k = materialBryl(false); k.color.copy(m.color); k.emissive.copy(m.emissive); k.emissiveIntensity = m.emissiveIntensity; return [m, k]; }));
MATERIALY_SKLEJONE.set(MATERIAL_SWIATLA, dopisz(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), "swiatla", () => {}));

// Posadzki lochów. Numer na liście plus 2 to wartość „naga”, a pierwsza wolna liczba za listą to skały za murami.
const RODZAJE_POSADZEK = ["bruk", "plyty", "skala", "deski", "lod", "mech", "piasek", "blachy"];
const POSADZKI_GLSL = `
  float losP(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  // Zwraca barwę, a przez out: wysokość, ile jest posadzki (reszta to goła ziemia) i chropowatość.
  vec3 posadzka(int rodzaj, vec4 a, vec4 d, vec3 baza, vec3 B, out float h, out float cala, out float chrop) {
    float fw = fwidth(vXZ.x) + fwidth(vXZ.y); cala = 1.; chrop = 1.;
    if (rodzaj == 0) { h = a.b * .07; cala = 0.; return B * (.12 + 1.15 * a.b) * (.78 + .45 * d.a); }
    if (rodzaj == 1) { vec2 q = vXZ / 1.35; q.x += .5 * mod(floor(q.y), 2.); vec2 id = floor(q), f = abs(fract(q) - .5); float r = losP(id), szpara = smoothstep(.0, .035 + fw * .5, .5 - max(f.x, f.y) - .008 - a.g * .012);
      float pek = r > .62 ? smoothstep(.0, .03 + fw * .1, abs(texture2D(wzor, vXZ / 11. + r * 7.).a - .5)) : 1.;
      h = szpara * .05 + r * .02 + a.g * .012 + pek * .015; cala = 0.; return B * (.62 + .42 * r) * (.55 + .75 * a.g) * (.8 + .4 * d.a) * mix(.22, 1., szpara) * mix(.5, 1., pek); }
    if (rodzaj == 2) { float n = texture2D(wzor, vXZ / 17.).a, zyla = smoothstep(.0, .05, abs(n - .5)); h = n * .45 + a.g * .07; return B * (.3 + .75 * a.g) * (.45 + .9 * n) * mix(.62, 1., zyla); }
    if (rodzaj == 3) { float x = vXZ.x / .46, id = floor(x), z = vXZ.y / 3.4 + losP(vec2(id, 3.)) * 5., id2 = floor(z), r = losP(vec2(id, id2)); float sz = smoothstep(.0, .05 + fw, .5 - abs(fract(x) - .5)) * smoothstep(.0, .012 + fw * .2, .5 - abs(fract(z) - .5)); float sloj = texture2D(wzor, vec2(vXZ.x * .9 + r * 5., vXZ.y * .05 + r)).g;
      h = sz * .03 + sloj * .02; chrop = .8; return mix(B, vec3(.3, .17, .09), .45) * (.55 + .5 * r) * (.45 + 1.1 * sloj) * mix(.2, 1., sz) * (.8 + .4 * d.a); }
    if (rodzaj == 4) { float n = texture2D(wzor, vXZ / 13.).a, m = texture2D(wzor, vXZ.yx / 7. + .4).a, rysa = 1. - smoothstep(.0, .012 + fw * .1, min(abs(n - .5), abs(m - .53) + .004)); float snieg = smoothstep(.66, .84, d.a + a.g * .2); h = snieg * (.05 + a.g * .04); chrop = mix(.22, .95, snieg);
      return mix(mix(B * vec3(.42, .62, .8), B * vec3(.7, .92, 1.05), n) + rysa * vec3(.22, .28, .3), vec3(.62, .68, .74) * (.75 + .4 * a.g), snieg); }
    if (rodzaj == 5) { float zielen = smoothstep(.4, .6, d.a + (a.g - .5) * .3); h = mix(a.g * .05, a.r * .05 + .03, zielen); return mix(B * vec3(.95, .74, .5) * (.4 + a.g), B * vec3(.72, 1.08, .5) * (.25 + 1.25 * a.r), zielen); }
    if (rodzaj == 6) { float fala = sin(vXZ.x * 3.1 + vXZ.y * 1.1 + d.a * 14.) * .5 + .5; h = fala * .035 + a.g * .012; return B * (.72 + .2 * fala + .25 * a.g) * (.8 + .35 * d.a); }
    if (rodzaj == 7) { vec2 q = vXZ / 2.4, id = floor(q), f = abs(fract(q) - .5); float r = losP(id), sz = smoothstep(.0, .02 + fw * .4, .5 - max(f.x, f.y)), nit = 1. - smoothstep(.016, .024 + fw * .3, length(f - .42)), rdza = smoothstep(.5, .7, d.a + (a.g - .5) * .4); h = sz * .04 + nit * .03 + a.g * .006 * rdza; chrop = mix(.5, .95, rdza);
      return mix(B * (.6 + .35 * r) * (.82 + .25 * a.g), vec3(.2, .09, .04) * (.5 + a.g), rdza * .6) * mix(.2, 1., sz) * (1. + nit * .5); }
    float n = texture2D(wzor, vXZ / 19.).a; h = n * .5 + a.g * .06; return baza * .42 * (.35 + .7 * a.g) * (.4 + n);
  }`;

// Podłoże. naga: ile w tym miejscu gołej ziemi. Drogi i plac liczy karta graficzna, więc ich brzegi są gładkie.
const MATERIAL_TERENU = dopisz(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }), "teren", (s) => {
  Object.assign(s.uniforms, { wzor: { value: MATERIAL_TERENU.wzor ||= fakturaPodloza() }, barwaDrogi: WSPOLNE.droga, barwaBruku: WSPOLNE.bruk, konceDrog: WSPOLNE.konceDrog });
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float naga; varying float vNaga; varying vec2 vXZ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvNaga = naga; vXZ = position.xz;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying float vNaga; varying vec2 vXZ; uniform vec2 konceDrog[5];${WYPUKLOSC_GLSL} float wysTeren, gladkosc = 1.; uniform sampler2D wzor; uniform vec3 barwaDrogi, barwaBruku;${POSADZKI_GLSL}`).replace("#include <color_fragment>", `#include <color_fragment>
  vec4 a = texture2D(wzor, vXZ / ${POWTORZENIE.toFixed(1)}), d = texture2D(wzor, vXZ.yx / 31.7 + .3);
  vec3 baza = diffuseColor.rgb, kol = mix(mix(baza, baza * vec3(1.22, 1.02, .72), smoothstep(.45, .75, d.a)) * (.3 + 1.2 * a.r) * (.66 + .6 * d.a), baza * (.45 + 1.05 * a.g) * (.75 + .5 * d.a), min(vNaga, 1.));
  float odDrogi = 99.;
  for (int i = 0; i < 5; i++) { vec2 q = konceDrog[i]; odDrogi = min(odDrogi, length(vXZ - q * clamp(dot(vXZ, q) / max(dot(q, q), .01), 0., 1.))); }
  odDrogi += sin(vXZ.x * .35) * cos(vXZ.y * .41) * .7;
  float dr = smoothstep(.3, .62, 1. - smoothstep(.9, 3.7, odDrogi) + (d.a - .5) * .7 + (a.g - .5) * .5), br = smoothstep(.4, .56, (vNaga > 1.5 ? .72 : 1. - smoothstep(15.5, 21., length(vXZ))) + (d.a - .5) * (vNaga > 1.5 ? .75 : .35) + (a.b - .4) * .25);
  kol = mix(kol, barwaDrogi * (.42 + 1.05 * a.g) * (1. - .22 * smoothstep(.45, 0., abs(abs(odDrogi) - .95))) * (.8 + .4 * d.a), dr);
  diffuseColor.rgb = mix(kol, barwaBruku * (.12 + 1.15 * a.b) * (.78 + .45 * d.a), br);
  wysTeren = mix(mix(a.r * .02, a.g * .045, max(min(vNaga, 1.), dr)), a.b * .07, br);
  if (vNaga > 1.5) { float h, cala, chrop; vec3 pos = posadzka(int(vNaga - 1.5), a, d, baza, barwaBruku, h, cala, chrop); float ile = max(cala, br); vec3 ziemia = baza * (.45 + 1.05 * a.g) * (.75 + .5 * d.a); diffuseColor.rgb = mix(ziemia, pos, ile); wysTeren = mix(a.g * .045, h, ile); gladkosc = mix(1., chrop, ile); }`).replace("#include <roughnessmap_fragment>", "float roughnessFactor = roughness * gladkosc;").replace("#include <normal_fragment_maps>", "normal = wypukla(normal, -vViewPosition, wysTeren);");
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

// ---------- Odbicia ----------

// Małe niebo z ziemią i słońcem, które odbija się w stali, wodzie i mokrym kamieniu.
const odbiciaNieba = {};
function ustawOdbicia(niebo, ziemia, slonce) {
  const klucz = niebo + ziemia + slonce;
  if (!odbiciaNieba[klucz]) {
    const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 24), p = g.attributes.position, kolory = [], n = barwa(niebo), z = barwa(ziemia).multiplyScalar(0.45), h = barwa(niebo, "#ffffff", 0.55), c1 = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10; if (y > 0) c1.copy(h).lerp(n, Math.min(1, y * 2.2)); else c1.copy(h).lerp(z, Math.min(1, -y * 7)); kolory.push(c1.r, c1.g, c1.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(kolory, 3));
    s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const tarcza = new THREE.Mesh(new THREE.SphereGeometry(1.5, 12, 8), new THREE.MeshBasicMaterial({ color: barwa(slonce).multiplyScalar(9) }));
    tarcza.position.set(-4, 7, 4.5); s.add(tarcza);
    const pmrem = new THREE.PMREMGenerator(rysownik);
    odbiciaNieba[klucz] = pmrem.fromScene(s, 0.03).texture;
    pmrem.dispose();
  }
  for (const m of [MATERIAL_POSTACI, MATERIAL_TRAFIENIA, MATERIAL_KAMIENIA, MATERIAL_DUCHA, MATERIAL_WODY, ...[...MATERIALY_SKLEJONE.values()].filter((x) => x.isMeshStandardMaterial)]) { if (!m.envMap) m.needsUpdate = true; m.envMap = odbiciaNieba[klucz]; m.envMapIntensity = m === MATERIAL_WODY ? 0.3 : 0.75; }
}
