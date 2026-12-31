// Obóz: budynki ulepszane za złoto i surowce. Tu też zaczyna się Nowa gra plus i wybiera znamiona.
// postac.oboz: poziomy budynków. postac.obieg: ile razy zaczęto od nowa. postac.progObiegu: poziom, od którego zaczynają się wtedy wrogowie.

const OBOZ = { maks: 8, zloto: 120, surowiec: 4, odPoludnia: 3, odPolnocy: 6 }; // od tych poziomów potrzeba też surowców z lochów Południa i Północy
const BUDYNKI_OBOZU = {
  ognisko: { ikona: "🔥", nazwa: "Ognisko", opis: "życie +2%", premie: { zycieProc: 0.02 }, koszt: "skora", poludnie: "kosc", polnoc: "zywica" },
  kuznia: { ikona: "⚒️", nazwa: "Kuźnia", opis: "wytwarzanie tańsze o 2%, szansa na arcydzieło +1,5%", premie: { tansze: 0.02, arcydzielo: 0.015 }, daje: "ruda", koszt: "ruda", poludnie: "zar", polnoc: "lod" },
  zielarnia: { ikona: "🌿", nazwa: "Zielarnia", opis: "po każdym lochu mikstury życia (jedna i kolejna co 3 poziomy)", daje: "ziele", koszt: "ziele", poludnie: "perla", polnoc: "zywica" },
  koszary: { ikona: "🛡️", nazwa: "Koszary", opis: "towarzysze silniejsi o 5%", daje: "skora", koszt: "skora", poludnie: "jedwab", polnoc: "lod" },
  biblioteka: { ikona: "📚", nazwa: "Czytelnia", opis: "doświadczenie +3%", daje: "krysztal", koszt: "krysztal", poludnie: "perla", polnoc: "atrament" },
  skarbiec: { ikona: "💰", nazwa: "Skarbiec", opis: "złoto z wrogów +5%, plecak większy o 2 miejsca", koszt: "ruda", poludnie: "luska", polnoc: "szept" },
};
const ZNAMIONA = {
  ostrze: { ikona: "⚔️", nazwa: "Znamię ostrza", premie: { obrazenia: 0.12 } },
  serce: { ikona: "❤️", nazwa: "Znamię serca", premie: { zycieProc: 0.12 } },
  skala: { ikona: "🪨", nazwa: "Znamię skały", premie: { pancerz: 0.05 } },
  oko: { ikona: "🎯", nazwa: "Znamię oka", premie: { krytyk: 0.08 } },
  krew: { ikona: "🩸", nazwa: "Znamię krwi", premie: { wampiryzm: 0.04 } },
  iskra: { ikona: "⚡", nazwa: "Znamię iskry", premie: { energia: 20 } },
  los: { ikona: "🍀", nazwa: "Znamię losu", premie: { zdobycz: 0.25 } },
};
const OBIEG = { najmniej: 45, rozstaw: 0.45, zostaje: 0.5 }; // rozstaw: o tyle poziomów rosną kolejne lochy w nowym obiegu, licząc od dawnej różnicy

const poziomBudynku = (id) => postac.oboz[id] || 0;
const silaZKoszar = () => 1 + 0.05 * poziomBudynku("koszary");
const naukaZObozu = () => (1 + 0.03 * poziomBudynku("biblioteka")) * (postac.dom.wypoczety > 0 ? 1 + naukaDomu() : 1); // także po odpoczynku we własnym domu
const zlotoZObozu = () => 1 + 0.05 * poziomBudynku("skarbiec");
const miejscaWPlecaku = () => 40 + 2 * poziomBudynku("skarbiec");
ZRODLA_PREMII.push((dodaj) => { for (const [id, x] of Object.entries(BUDYNKI_OBOZU)) if (x.premie) dodaj(x.premie, poziomBudynku(id)); for (const id of postac.znamiona) dodaj(ZNAMIONA[id].premie); });

// Co raz otwarte, zostaje otwarte po rozpoczęciu od nowa.
const przeszedl = (id) => Boolean(postac.ukonczone[id] || postac.obieg);
// Lochy dodatku są zawsze o kilka poziomów nad graczem.
const poziomLochu = (id) => (LOCHY[id].dodatek ? (postac?.poziom || 1) + LOCHY[id].dodatek : postac?.obieg ? postac.progObiegu + Math.round(LOCHY[id].poziom * OBIEG.rozstaw) : LOCHY[id].poziom);
const wolneZnamiona = () => postac.obieg - postac.znamiona.length;

function kosztBudynku(id) {
  const n = poziomBudynku(id) + 1, { koszt, poludnie, polnoc } = BUDYNKI_OBOZU[id];
  return { zloto: OBOZ.zloto * n ** 2, [koszt]: OBOZ.surowiec * n, ...(n >= OBOZ.odPoludnia ? { [poludnie]: n } : {}), ...(n >= OBOZ.odPolnocy ? { [polnoc]: n - 2 } : {}) };
}
// Po każdym ukończonym lochu obóz przynosi surowce.
function plonyObozu() {
  let sa = false;
  for (const [id, { daje }] of Object.entries(BUDYNKI_OBOZU)) if (daje && poziomBudynku(id)) { dodajMaterial(daje, poziomBudynku(id) * 2); sa = true; }
  if (poziomBudynku("zielarnia")) postac.mikstury += 1 + Math.floor(poziomBudynku("zielarnia") / 3);
  if (sa) dziennik("Obóz przysyła zapasy.", "#8fe08a");
}
function zacznijNowyObieg() {
  if (!postac.ukonczone.tron) return;
  postac.obieg++;
  Object.assign(postac, { progObiegu: Math.max(OBIEG.najmniej, postac.poziom), dawnePunkty: postac.dawnePunkty + punktyZLochow(), ukonczone: {}, rozmiary: {}, zadanie: 0, postep: {}, zlecenie: null, decyzje: {}, rozdzialy: {}, poscigi: {}, widziane: { prolog: 1 }, kolejka: [], watki: {}, reputacja: 0, frakcja: null, wyczyny: {}, zloto: Math.floor(postac.zloto * OBIEG.zostaje) });
  for (const id of Object.keys(postac.materialy)) postac.materialy[id] = Math.floor(postac.materialy[id] * OBIEG.zostaje);
  sprawdzDruzyne();
  zamknijOkno();
  wejdzDoKrainy("poludnie");
  oglos(`Nowa gra +${postac.obieg}`, "Świat zaczyna się od nowa, ale ty pamiętasz wszystko. Wybierz znamię u budowniczego.");
}

let pewnyObieg = false;
function rozmowaOboz() {
  const po = () => { pewnyObieg = false; przeliczPostac(); zapiszGre(); zagrajDzwiek("mocny"); rozmowaOboz(); }, wolne = wolneZnamiona(), ile = (id) => postac.znamiona.filter((x) => x === id).length;
  const budynki = Object.entries(BUDYNKI_OBOZU).map(([id, x]) => {
    const n = poziomBudynku(id), koszt = n < OBOZ.maks ? kosztBudynku(id) : null;
    return kafelPrzepisu(`${x.ikona} ${x.nazwa}, poziom ${n} z ${OBOZ.maks}`, [`Każdy poziom: ${x.opis}`, x.daje ? `Po ukończonym lochu: ${MATERIALY[x.daje].nazwa} ×${Math.max(1, n) * 2}` : koszt ? "" : "Rozbudowany w pełni"].filter(Boolean), koszt, 1, koszt ? [guzik(n ? "Rozbuduj" : "Zbuduj", () => { zaplac(koszt); postac.oboz[id] = n + 1; po(); }, !maMaterialy(koszt))] : [], n > 0);
  });
  const znamiona = postac.obieg ? [el("h3", `Znamiona (do wyboru: ${wolne})`), el("div", "", "kafle", Object.entries(ZNAMIONA).map(([id, z]) => kafelPrzepisu(`${z.ikona} ${z.nazwa}${ile(id) > 1 ? ` ×${ile(id)}` : ""}`, opisRodzajow(z.premie), null, 1, wolne > 0 ? [guzik("Wybierz", () => { postac.znamiona.push(id); po(); })] : [], ile(id) > 0)))] : [];
  pokazRozmowe("Budowniczy Gniewko", ["„Daj mi drewno i trochę złota, a będziesz mieć do czego wracać.”", el("h3", "Obóz"), el("div", "", "kafle", budynki), ...znamiona, el("h3", postac.obieg ? `Trwa Nowa gra +${postac.obieg}` : "Nowa gra plus"),
    el("p", `${postac.ukonczone.tron ? "Droga jest otwarta." : `Otworzy się po ukończeniu lochu „${LOCHY.tron.nazwa}”.`} Opowieść i lochy zaczynasz od początku, z wrogami od twojego poziomu wzwyż. Zostają poziom, umiejętności, sprzęt, rzemiosło, drużyna i obóz oraz połowa złota i materiałów. Za każdy raz wybierasz jedno znamię.`)],
    [[pewnyObieg ? "Na pewno? Kliknij jeszcze raz" : `Zacznij Nową grę +${postac.obieg + 1}`, () => { if (pewnyObieg) { pewnyObieg = false; return zacznijNowyObieg(); } pewnyObieg = true; rozmowaOboz(); pewnyObieg = true; }, !postac.ukonczone.tron]]);
}
