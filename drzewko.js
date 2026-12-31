// Rysunek drzewka umiejętności: pień, konary, gałązki, liście i pąki. Kto na kim rośnie, ustala galazki.js.
// Miejsca liczymy od ziemi w górę (y ujemne). Wąski ekran dostaje własne odległości, żeby kółka dało się trafić palcem.

const WYMIARY_DRZEWA = {
  szerokie: { w: 780, pien: 118, r: { pien: 29, konar: 31, korona: 29, galazka: 21, dzial: 27 }, konar: [150, -34], galazki: { moc: [96, -62], tempo: [96, 26], a: [180, -78], b: [190, 6] }, korona: [[78, -92], [0, -176], [118, -262]], dzial: [[95, -14], [185, -44], [270, -86], [335, -146]], rzad: 122, grubosc: 1, warsztat: { rzad: 190, dzial: [[112, -20], [205, -52], [290, -98], [345, -160]], napis: [225, 8] } },
  waskie: { w: 340, pien: 104, r: { pien: 24, konar: 23, korona: 23, galazka: 18, dzial: 21 }, konar: [66, -26], galazki: { moc: [42, -44], tempo: [48, 14], a: [84, -58], b: [84, -6] }, korona: [[48, -72], [0, -142], [66, -210]], dzial: [[48, -8], [98, -26], [142, -60], [128, -110]], rzad: 104, grubosc: 0.66, warsztat: { rzad: 158, dzial: [[58, -14], [106, -36], [146, -74], [128, -122]], napis: [60, 14] } },
};
const PREDKOSC_WZROSTU = 0.7;
let otwartaDroga = 0, wybranaUm = null, dawneDrzewo = null; // dawneDrzewo: { klucz, stan }, czyli co było widać przy poprzednim rysowaniu

const waskieDrzewo = () => innerWidth / (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--wielkosc")) || 1) < 830;
// Gałązki ciosu są zwinięte w pąk, dopóki nie nauczysz się ciosu.
const widacUm = (u) => !u.ulepsza || mamUmiejetnosc(u.ulepsza) > 0 || mamUmiejetnosc(u) > 0;
function miejsceNaDrzewie(u, m) {
  const g = u.miejsce, { pien } = m, odPnia = (nr) => -52 - nr * (g.warsztat ? m.warsztat.rzad : pien);
  if (g.typ === "pien") return [0, odPnia(g.nr)];
  if (g.typ === "konar") return [g.bok * m.konar[0], odPnia(g.nr) + m.konar[1]];
  if (g.typ === "korona") { const [x, y] = m.korona[g.nr < 2 ? 0 : g.nr === 2 ? 1 : 2]; return [g.bok * x, odPnia(u.czubek) + y - (u.podKorona ? pien * 0.6 : 0)]; }
  if (g.typ === "dzial" && g.warsztat) { const [x, y] = m.warsztat.dzial[g.i]; return [g.bok * x, odPnia(g.nr) + y]; }
  if (g.typ === "dzial") { const [x, y] = m.dzial[g.i]; return [g.bok * x, -66 - g.nr * m.rzad + y]; }
  const [x, y] = miejsceNaDrzewie(u.ulepsza, m), [dx, dy] = m.galazki[g.id];
  return [x + g.bok * dx, y + dy];
}

const NS_SVG = "http://www.w3.org/2000/svg";
function czescRysunku(typ, cechy, klasaCss = "") {
  const e = document.createElementNS(NS_SVG, typ);
  for (const [k, w] of Object.entries(cechy)) e.setAttribute(k, w);
  if (klasaCss) e.setAttribute("class", klasaCss);
  return e;
}
const punktLuku = ([x0, y0], [x1, y1], [x2, y2], [x3, y3], t) => { const s = 1 - t, a = s * s * s, b2 = 3 * s * s * t, c2 = 3 * s * t * t, d = t * t * t; return [a * x0 + b2 * x1 + c2 * x2 + d * x3, a * y0 + b2 * y1 + c2 * y2 + d * y3]; };

// Jeden kawałek drewna: ciemny obrys, kora i światło z lewej. Żywy ma liście, suchy jest cienki i szary.
function galazDrzewa(warstwy, od, dokad, grubosc, cechy) {
  const [x0, y0] = od, [x1, y1] = dokad, dy = y1 - y0, prosto = Math.abs(x1 - x0) < 4, wygiecie = prosto ? (cechy.los() - 0.5) * 16 : 0;
  // Konar odchodzi najpierw wzdłuż rodzica, a potem łagodnie skręca ku górze.
  const p1 = prosto ? [x0 + wygiecie, y0 + dy * 0.35] : [x0 + (x1 - x0) * 0.45, y0 + dy * 0.1 + 6], p2 = prosto ? [x1 - wygiecie, y0 + dy * 0.7] : [x0 + (x1 - x0) * 0.8, y1 + Math.abs(dy) * 0.35 + 4], d = `M${od}C${p1} ${p2} ${dokad}`;
  const kawalek = (klasaCss, w, dx = 0) => { const p = czescRysunku("path", { d, "stroke-width": w, pathLength: 1, ...(dx ? { transform: `translate(${dx} ${dx * 0.4})` } : {}) }, klasaCss + (cechy.rosnie ? " rosnie" : "")); warstwy.drewno.append(p); };
  const stan = cechy.zywa ? "zywa" : cechy.otwarta ? "otwarta" : "sucha", w = grubosc * (cechy.zywa ? 1 : 0.72);
  kawalek("obrys", w + 4); kawalek("kora " + stan, w); if (cechy.zywa) kawalek("swiatlo", Math.max(1, w * 0.22), -w * 0.22);
  if (!cechy.zywa) return;
  const ile = Math.round(Math.hypot(x1 - x0, dy) / 11);
  for (let i = 1; i < ile; i++) {
    const t = i / ile, [x, y] = punktLuku(od, p1, p2, dokad, t), [xd, yd] = punktLuku(od, p1, p2, dokad, Math.min(1, t + 0.02)), kat = Math.atan2(yd - y, xd - x), bok = i % 2 ? 1 : -1, dl = (7 + cechy.los() * 6) * cechy.skala, odstep = w / 2 + 1;
    const lx = x + Math.cos(kat + bok * Math.PI / 2) * odstep, ly = y + Math.sin(kat + bok * Math.PI / 2) * odstep, obrot = (kat + bok * (0.7 + cechy.los() * 0.7)) * 180 / Math.PI;
    const l = czescRysunku("path", { d: `M0 0Q${dl * 0.5} ${-dl * 0.42} ${dl} 0Q${dl * 0.5} ${dl * 0.42} 0 0`, transform: `translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${obrot.toFixed(0)})`, fill: cechy.barwy[Math.floor(cechy.los() * cechy.barwy.length)] }, "lisc" + (cechy.rosnie ? " rosnie" : ""));
    if (cechy.rosnie) l.style.animationDelay = (PREDKOSC_WZROSTU * (0.3 + t * 0.7)).toFixed(2) + "s";
    warstwy.liscie.append(l);
  }
}

const opisUmiejetnosci = (u) => (u.slowa ? u.slowa + (u.maks > 1 ? " za poziom" : "") : u.cios ? opisCiosu(wzmocnijCios(u.id, ulepszonyCios(u))) : u.ulepsza ? `${u.opis}${u.maks > 1 ? " za poziom" : ""}.` : opisRodzajow(u.premie) + (u.maks > 1 ? " za poziom" : ""));
function kupUmiejetnosc(droga, u) {
  const numer = UMIEJETNOSCI[postac.klasa][droga].lista.indexOf(u);
  if (blokadaUmiejetnosci(droga, numer) || !rozwinUmiejetnosc(droga, numer, ileNaraz(postac.punktyUmiejetnosci))) return false;
  zagrajDzwiek("moneta"); poZmianie();
  return true;
}

// Opis wybranej umiejętności, przyklejony do dołu okna.
function wypelnijOpis(pole, droga, u) {
  const { lista } = UMIEJETNOSCI[postac.klasa][droga], ma = mamUmiejetnosc(u), pelna = ma >= maksUmiejetnosci(u), blokada = blokadaUmiejetnosci(droga, lista.indexOf(u)), dalej = lista.filter((x) => x.rodzice.includes(u) && !mamUmiejetnosc(x) && !x.ulepsza), galazek = u.galazki && !ma ? u.galazki.length : 0;
  const otwiera = [dalej.length ? "Otwiera: " + dalej.map((x) => { const p = poziomOtwarcia(x, u); return x.nazwa + (ma < p && p > 1 ? ` (od poziomu ${p})` : ""); }).join(", ") : "", galazek ? `Wyrosną z niej ${galazek} gałązki, które ją ulepszają` : ""].filter(Boolean).join(". ");
  const ile = Math.max(1, Math.min(ileNaraz(postac.punktyUmiejetnosci), maksUmiejetnosci(u) - ma));
  pole.replaceChildren(ikonaUmiejetnosci(u, postac.klasa, droga), el("div", "", "", [el("strong", `${u.nazwa} ${ma}/${maksUmiejetnosci(u)}`), u.cios && ma ? el("small", `Wzmocnienie ciosu: ${poziomCiosu(u.id)}/${maksWzmocnienia()}`, "stac") : null, u.ulepsza ? el("small", `Gałązka ciosu: ${u.ulepsza.nazwa}`) : null, el("span", opisUmiejetnosci(u)), otwiera ? el("small", otwiera, "stac") : null, blokada && !pelna ? el("small", blokada, "brak") : null, u.wybor && !ma && !blokada ? el("small", "Z tej pary możesz mieć tylko jedną", "ostrzezenie") : null]),
    el("div", "", "kup", [el("small", `Punkty: ${postac.punktyUmiejetnosci}`), u.cios && pelna ? guzikWzmocnienia(u.id) : guzik(pelna ? "Pełna" : ma ? `Rozwiń +${ile}` : "Naucz się", () => kupUmiejetnosc(droga, u), Boolean(blokada), "glowny")]));
}

function rysujDrzewo(droga) {
  const { lista } = UMIEJETNOSCI[postac.klasa][droga], waskie = waskieDrzewo(), m = WYMIARY_DRZEWA[waskie ? "waskie" : "szerokie"], los = losowanie(droga * 31 + 7), tlo = TLA_DROG[postac.klasa]?.[droga] || TLA_WSPOLNE[(droga - 4) % 4] || "zycie", [srodek, , blask] = TLA_IKON[tlo];
  const czubek = Math.max(0, ...lista.filter((u) => u.miejsce.typ === "pien").map((u) => u.miejsce.nr)), widoczne = lista.filter(widacUm), polecana = polecanaUmiejetnosc()?.u, gdzie = new Map(), klucz = postac.klasa + droga;
  for (const u of lista) { if (u.miejsce.typ === "korona") Object.assign(u, { czubek, podKorona: lista.some((x) => x.miejsce.typ === "konar" && x.miejsce.nr === czubek) }); } // konar na czubku pnia potrzebuje miejsca pod koroną
  for (const u of lista) gdzie.set(u, miejsceNaDrzewie(u, m));
  const gora = Math.min(...[...gdzie.values()].map((x) => x[1])) - 56, h = Math.round(56 - gora), mapuj = ([x, y]) => [Math.round(m.w / 2 + x), Math.round(y - gora)], ziemia = mapuj([0, 0]);
  // Rośnie tylko to, co zmieniło się od poprzedniego rysowania tej samej drogi.
  const stan = new Map(lista.map((u) => [u.id, !widacUm(u) ? 0 : mamUmiejetnosc(u) ? 3 : drogaOtwarta(u) ? 2 : 1])), dawny = dawneDrzewo?.klucz === klucz && !element("zaslona").hidden ? dawneDrzewo.stan : null, rosnie = (u) => Boolean(dawny) && stan.get(u.id) > (dawny.get(u.id) || 0);
  dawneDrzewo = { klucz, stan };

  const svg = czescRysunku("svg", { viewBox: `0 0 ${m.w} ${h}`, width: m.w, height: h, "aria-hidden": "true" }), warstwy = { korona: czescRysunku("g", {}, "tlo-listowia"), drewno: czescRysunku("g", {}, "drewno"), liscie: czescRysunku("g", {}) }, barwy = ["#4f9a4a", "#6fb85a", "#3d7f45", srodek, blask];
  svg.append(czescRysunku("ellipse", { cx: ziemia[0], cy: ziemia[1] + 22, rx: m.w * 0.46, ry: 26 }, "ziemia"), warstwy.korona, warstwy.drewno, warstwy.liscie);
  const cechy = (u, zywa) => ({ zywa, otwarta: stan.get(u.id) === 2, rosnie: rosnie(u), los, barwy, skala: waskie ? 0.8 : 1 }), gr = m.grubosc;
  // Korzenie i dół pnia.
  const dzialy = lista[0].miejsce.typ === "dzial", ma = lista.some(mamUmiejetnosc), dol = { zywa: true, los, barwy: [], skala: 1 };
  for (const [dx, dy] of [[-74, 20], [-40, 30], [42, 30], [78, 19]]) galazDrzewa({ drewno: warstwy.drewno, liscie: czescRysunku("g", {}) }, [ziemia[0], ziemia[1] - 8], [ziemia[0] + dx * gr, ziemia[1] + dy * gr], 13 * gr, dol);
  const wezelPnia = (nr) => mapuj([0, -34 - nr * m.rzad]);
  const pienDzialow = () => {
    const ileDzialow = new Set(lista.map((u) => u.dzial)).size;
    for (let i = 0; i < ileDzialow; i++) galazDrzewa(warstwy, i ? wezelPnia(i - 1) : ziemia, wezelPnia(i), (32 - i * 5) * gr, { ...cechy(lista.find((u) => u.miejsce.nr === i), true), barwy: ma ? barwy : ["#4f9a4a"], rosnie: false });
  };
  if (!dzialy) galazDrzewa(warstwy, ziemia, mapuj(gdzie.get(lista.find((u) => !u.rodzice.length))), 32 * gr, { ...dol, barwy });
  // Najpierw grube, potem cienkie, żeby cienkie nie chowały się pod pniem.
  const gruboscU = (u) => ({ pien: 29 - (u.miejsce.nr || 0) * 3.2, konar: 13, korona: 12, galazka: 6.5, dzial: 14 - (u.miejsce.i || 0) * 2.5 })[u.miejsce.typ] * gr;
  for (const u of [...widoczne].sort((x, y) => gruboscU(y) - gruboscU(x))) {
    // Gałąź wychodzi z tego rodzica, który jest już rozwinięty. Owoc wisi zawsze na bliższej gałązce.
    const zrodla = u.miejsce.typ === "korona" ? u.rodzice.filter(mamUmiejetnosc) : [], id = u.miejsce.id, rodzic = zrodla[0] || (u.wybor?.startsWith("owoc") ? u.rodzice[id === "a" ? 0 : u.rodzice.length - 1] : u.rodzice[0]), od = rodzic ? mapuj(gdzie.get(rodzic)) : dzialy ? wezelPnia(u.miejsce.nr) : null;
    if (od) galazDrzewa(warstwy, od, mapuj(gdzie.get(u)), Math.max(3, gruboscU(u)), cechy(u, mamUmiejetnosc(u) > 0));
  }
  if (dzialy) pienDzialow();
  const pole = el("div", "", "drzewo"); pole.style.width = m.w + "px"; pole.style.height = h + "px"; pole.style.setProperty("--blask", blask); pole.append(svg);
  const opis = el("div", "", "opis-um"); opis.setAttribute("aria-live", "polite");
  const otwarta = (u) => !blokadaUmiejetnosci(droga, lista.indexOf(u)), pokazUm = (u) => wypelnijOpis(opis, droga, u);
  if (!lista.includes(wybranaUm) || !widacUm(wybranaUm)) wybranaUm = lista.find((u) => widacUm(u) && otwarta(u)) || lista[0];
  const zaznacz = (u, k) => { wybranaUm = u; pole.querySelector(".wezel.wybrany")?.classList.remove("wybrany"); k.classList.add("wybrany"); pokazUm(u); };
  for (const u of widoczne) {
    const [x, y] = mapuj(gdzie.get(u)), r = m.r[u.miejsce.typ], n = mamUmiejetnosc(u), pelna = n >= maksUmiejetnosci(u), wolna = otwarta(u);
    if (n) for (let i = 0; i < 3; i++) warstwy.korona.append(czescRysunku("circle", { cx: x + (los() - 0.5) * r * 2, cy: y + (los() - 0.5) * r * 1.6, r: r * (1.3 + los() * 0.7), fill: i ? "#3f8a48" : srodek }, "listowie"));
    const k = el("button", "", `wezel ${u.miejsce.typ}${n ? " mam" : ""}${pelna ? " pelna" : ""}${wolna ? " wolna" : ""}${!n && !wolna ? " zamkniety" : ""}${u === wybranaUm ? " wybrany" : ""}${u === polecana ? " polecana" : ""}${rosnie(u) ? " rosnie" : ""}`, [ikonaUmiejetnosci(u, postac.klasa, droga), el("b", `${n}/${maksUmiejetnosci(u)}`), waskie || u.ulepsza ? null : el("span", u.nazwa)]);
    k.type = "button"; k.dataset.um = u.id; k.setAttribute("aria-label", `${u.nazwa}, poziom ${n} z ${maksUmiejetnosci(u)}`); k.style.cssText = `left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px`;
    k.onmouseenter = () => pokazUm(u); k.onmouseleave = () => pokazUm(wybranaUm); k.onfocus = () => zaznacz(u, k);
    // Myszą opis widać po najechaniu, więc klik od razu uczy. Palec najpierw wybiera, a uczy przycisk w opisie.
    k.onclick = (z) => { zaznacz(u, k); if (z.pointerType !== "touch" && kupUmiejetnosc(droga, u)) document.querySelector(`.wezel[data-um="${CSS.escape(u.id)}"]`)?.focus({ preventScroll: true }); };
    pole.append(k);
    // Zwinięte gałązki to pąki przy ciosie.
    if (u.galazki && !widacUm(u.galazki[0])) for (const kat of [-0.75, 0, 0.75]) { const a = kat + (u.miejsce.bok < 0 ? Math.PI : 0); warstwy.liscie.append(czescRysunku("circle", { cx: x + Math.cos(a) * (r + 7), cy: y + Math.sin(a) * (r + 7), r: waskie ? 3 : 4, fill: srodek }, "pak")); }
  }
  if (dzialy) for (const dzial of new Set(lista.map((u) => u.dzial))) { const u = lista.find((x) => x.dzial === dzial), [x, y] = mapuj([u.miejsce.bok * m.dzial[1][0], -66 - u.miejsce.nr * m.rzad + (waskie ? 34 : 38)]), t = el("em", dzial, "nazwa-dzialu"); t.style.left = x + "px"; t.style.top = y + "px"; pole.append(t); }
  for (const u of lista) if (u.miejsce.warsztat && u.miejsce.i === 0) { const [dx, dy] = m.warsztat.napis, [x, y] = mapuj([u.miejsce.bok * dx, -52 - u.miejsce.nr * m.warsztat.rzad + dy]), t = el("em", u.dzial, waskie ? "nazwa-dzialu waska" : "nazwa-dzialu"); t.style.left = x + "px"; t.style.top = y + "px"; pole.append(t); }
  pokazUm(wybranaUm);
  // Po otwarciu okna albo zmianie drogi pokaż miejsce, w którym drzewo teraz rośnie.
  if (!dawny) requestAnimationFrame(() => { const cel = pole.querySelector(".wezel.wybrany"), okienko = element("okno-tresc"); if (cel && pole.isConnected) okienko.scrollTop += cel.getBoundingClientRect().top - okienko.getBoundingClientRect().top - okienko.clientHeight * 0.45; });
  return el("div", "", "ogrod", [el("div", "", "przewijane", [pole]), opis]);
}

function rysujUmiejetnosci() {
  const drogi = UMIEJETNOSCI[postac.klasa], g = drogi[otwartaDroga];
  const polecana = polecanaUmiejetnosc();
  if (!wybranaUm && polecana?.droga === otwartaDroga) wybranaUm = polecana.u;
  const karty = el("div", "", "wybor", (widacCzesc("drogi") ? drogi : drogi.slice(0, 4)).map((d, i) => { const b2 = guzik(`${d.galaz} ${punktyWDrodze(i)}`, () => { otwartaDroga = i; wybranaUm = null; dawneDrzewo = null; odswiezOkno(true); }); b2.setAttribute("aria-pressed", i === otwartaDroga); return b2; }));
  const tresc = [el("p", `Punkty umiejętności: ${postac.punktyUmiejetnosci}. Każdy poziom daje ${ZASADY.punktyDrzewka + (przebudzony() ? 1 : 0)}.`, postac.punktyUmiejetnosci ? "nagroda" : "ciche"), kafelPolecanej(), widacCzesc("wzmacnianie") ? rzadKrokow() : null, karty, el("p", `${g.opis}. Drzewo rośnie od korzeni: nauczona umiejętność otwiera następne gałęzie.`, "ciche"), rysujDrzewo(otwartaDroga), zapowiedzCzesci()].filter(Boolean);
  if (otwartaDroga < 4 && widacCzesc("wzmacnianie")) {
    const ma = postac.mistrzostwo[otwartaDroga] || 0, pelna = drogaPelna(otwartaDroga), ile = ileNaraz(postac.punktyUmiejetnosci) || 1;
    tresc.push(el("div", "", "kafel" + (ma ? " mam" : ""), [el("strong", `♾️ Mistrzostwo drogi: ${ma}`), el("small", `Każdy poziom: ${opisRodzajow(premiaMistrzostwa(otwartaDroga))}. Bez końca.`), pelna ? guzik(`+${ile}`, () => { postac.mistrzostwo[otwartaDroga] = ma + ile; postac.punktyUmiejetnosci -= ile; poZmianie(); }, !postac.punktyUmiejetnosci) : el("small", `Do odblokowania rozwiń jeszcze: ${brakiDrogi(otwartaDroga).map((u) => u.nazwa).join(", ")}. Punktów: ${brakiDrogi(otwartaDroga).reduce((s, u) => s + u.maks - mamUmiejetnosc(u), 0)}.`, "brak")]));
  }
  if (widacCzesc("wzmacnianie")) tresc.push(...rysujWzmacnianie());
  if (!widacCzesc("klawisze")) return tresc;
  // Układanie ciosów pod cyframi.
  const ciosy = listaCiosow(), uklad = el("div", "", "uklad");
  for (let i = 0; i < 10; i++) {
    const s = el("select");
    s.append(new Option("(puste)", ""), ...ciosy.map((c1) => new Option(c1.nazwa, c1.id)));
    s.value = postac.pasek[i] || ""; s.setAttribute("aria-label", `Cios pod klawiszem ${nazwaKlawisza("Digit" + (i + 1) % 10)}`);
    s.onchange = () => { const inny = postac.pasek.indexOf(s.value); if (s.value && inny >= 0) postac.pasek[inny] = postac.pasek[i] || null; postac.pasek[i] = s.value || null; poZmianie(); };
    const wybrany = ciosy.find((c1) => c1.id === postac.pasek[i]);
    uklad.append(el("label", "", "", [el("kbd", String((i + 1) % 10)), wybrany ? ikonaUmiejetnosci(wybrany) : el("span", "", "ikona-um pusta"), s]));
  }
  return [...tresc, el("h3", "Ciosy pod cyframi"), uklad, ...(widacCzesc("polaczenia") ? rysujSploty() : [])];
}
