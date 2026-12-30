// „Pochwal się”: obrazek z bohaterem, wynikiem i adresem gry. Zdjęcie robi się z tego, co właśnie widać, bez paneli gry.

const POCHWALA = { adres: "https://ryszardrecenzje-pixel.github.io/gra3d/", bok: 1080, widac: 20 };
let zegarPochwaly = 0;

function obrazPochwaly({ tytul, opis }) {
  const N = POCHWALA.bok, k = el("canvas"), p = k.getContext("2d"), z = rysownik.domElement;
  k.width = k.height = N;
  narysujKlatke(0);
  const bok = Math.min(z.width, z.height);
  p.imageSmoothingQuality = "high";
  p.drawImage(z, (z.width - bok) / 2, (z.height - bok) / 2, bok, bok, 0, 0, N, N);
  const cien = p.createLinearGradient(0, N * 0.5, 0, N * 0.8);
  cien.addColorStop(0, "#17131f00"); cien.addColorStop(1, "#17131ff0"); p.fillStyle = cien; p.fillRect(0, N * 0.5, N, N * 0.5);
  const napis = (tekst, y, rozmiar, kolor, gruby = "") => {
    do p.font = `${gruby} ${rozmiar}px "Segoe UI", system-ui, sans-serif`; while (p.measureText(tekst).width > N - 100 && --rozmiar > 18);
    p.fillStyle = kolor; p.fillText(tekst, 50, y);
  };
  napis(tytul, N - 196, 66, "#ffd86a", "bold"); napis(opis, N - 134, 38, "#ffffff");
  napis(`${postac.imie}, ${nazwaKlasy(postac).toLowerCase()}, poziom ${postac.poziom}`, N - 84, 34, "#d8d0f0"); napis("RPG Rozwój 3D · " + POCHWALA.adres.replace("https://", ""), N - 34, 28, "#a89cc8");
  return k;
}
function pochwalSie(co) {
  element("pochwal").hidden = true;
  if (okno) zamknijOkno();
  pokazObrazek("Pochwal się", obrazPochwaly(co), `${co.tytul} ${co.opis}.`, "rpg-rozwoj-3d.jpg");
}
// Okno z gotowym obrazkiem: wysłanie, zapisanie i link do gry.
function pokazObrazek(tytul, plotno, opis, nazwaPliku) {
  const obraz = el("img", "", "pochwala"), tekst = `${opis} Zagraj ze mną:`, stan = el("p", "", "ciche");
  obraz.src = plotno.toDataURL("image/jpeg", 0.88); obraz.alt = opis;
  let plik = null;
  plotno.toBlob((b2) => { if (b2) plik = new File([b2], nazwaPliku, { type: "image/jpeg" }); }, "image/jpeg", 0.88);
  const wyslij = guzik("📤 Wyślij znajomym", async () => {
    const d = { text: tekst, url: POCHWALA.adres };
    try { await navigator.share(plik && navigator.canShare?.({ files: [plik] }) ? { files: [plik], text: `${tekst} ${POCHWALA.adres}` } : d); } catch (e) { if (e.name !== "AbortError") stan.textContent = "Nie udało się wysłać. Zapisz obrazek i wyślij go samodzielnie."; }
  }, !navigator.share, "glowny");
  const zapisz = guzik("💾 Zapisz obrazek", () => { const a = el("a"); a.href = obraz.src; a.download = nazwaPliku; a.click(); }), link = guzik("🔗 Skopiuj link", () => (navigator.clipboard ? navigator.clipboard.writeText(POCHWALA.adres) : Promise.reject()).then(() => { stan.textContent = "Skopiowano link do gry."; }, () => { stan.textContent = POCHWALA.adres; }));
  pokazRozmowe(tytul, [obraz, el("div", "", "rzad", [navigator.share ? wyslij : null, zapisz, link].filter(Boolean)), stan], []);
}
// Mały przycisk po rzadkim łupie albo bossie świata. Sam znika.
function zaproponujPochwale(co) {
  if (odlozonaPostac || automat) return;
  const b2 = element("pochwal");
  b2.textContent = "📣 Pochwal się"; b2.onclick = () => pochwalSie(co); b2.hidden = false; zegarPochwaly = POCHWALA.widac;
}
function ruszPochwale(dt) { if (zegarPochwaly > 0 && (zegarPochwaly -= dt) <= 0) element("pochwal").hidden = true; }

// ---------- Nagroda za wspólną grę ----------

// Ta sama peleryna dla każdego, kto był w ukończonym wspólnym lochu: i dla zapraszającego, i dla nowego gracza.
STROJE.kompanow = { dzial: "plaszcz", nazwa: "Dobrych kompanów", kolor: "#3a9a6a", kompani: true };
