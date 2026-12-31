// Gra jako aplikacja: ikona na ekranie telefonu lub komputera i granie bez internetu. Pliki zapamiętuje sw.js.
// Działa tylko na stronie internetowej. Gra otwarta z dysku (file://) i tak nie potrzebuje sieci.

const naStronie = !naItch && (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname));
let zaproszenie = null, bezSieci = false; // zaproszenie: zdarzenie przeglądarki, które pozwala pokazać okno instalacji
const jakoAplikacja = () => matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone === true;
const naIphonie = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;

function panelAplikacji() {
  if (naItch) return el("p", "Grasz w przeglądarce na itch.io. Bez logowania zapis zostaje tylko w tej przeglądarce.", "ciche");
  if (!naStronie) return el("p", "Tę kopię gry masz na dysku, więc działa bez internetu.", "ciche");
  const stan = el("p", bezSieci ? "Gra jest zapamiętana i uruchomi się także bez internetu. Bez sieci nie działa tylko logowanie, chmura i ranking." : "Gra zapamiętuje się w tle. Za chwilę zadziała także bez internetu.", "ciche");
  if (jakoAplikacja()) return stan;
  if (zaproszenie) return el("div", "", "", [guzik("📲 Zainstaluj grę", async () => { const z = zaproszenie; zaproszenie = null; z.prompt(); await z.userChoice.catch(() => null); if (okno) odswiezOkno(); pokazInstalacje(); }, false, "glowny"), stan]);
  return el("div", "", "", [el("p", naIphonie ? "Żeby mieć ikonę gry na ekranie: w Safari stuknij „Udostępnij”, a potem „Do ekranu początkowego”." : "Żeby mieć ikonę gry na ekranie: otwórz menu przeglądarki i wybierz „Zainstaluj aplikację” albo „Dodaj do ekranu głównego”."), stan]);
}
// Mały przycisk na ekranie wyboru postaci, tylko gdy przeglądarka pozwala zainstalować grę od razu.
function pokazInstalacje() {
  document.getElementById("instalacja")?.remove();
  if (!zaproszenie || jakoAplikacja() || wGrze) return;
  const b2 = guzik("📲 Zainstaluj grę na tym urządzeniu", async () => { const z = zaproszenie; zaproszenie = null; b2.remove(); z.prompt(); });
  b2.id = "instalacja"; element("klasy").before(b2);
}
// Karta potrafi być otwarta całymi dniami, więc gra sama pyta o nową wersję. Na ekranie wyboru postaci odświeża się od razu, a w trakcie gry pokazuje przycisk w menu.
let ostatniePytanie = 0, nowaWersja = 0;
async function sprawdzWersje() {
  if (!naStronie || document.hidden || Date.now() - ostatniePytanie < 60000) return;
  ostatniePytanie = Date.now();
  try {
    // Dopisek w adresie omija schowek sw.js, który oddałby zapamiętaną starą stronę.
    const odp = await fetch(location.pathname + "?wersja=" + Date.now(), { cache: "no-store" }), nr = Number(/data-wersja="(\d+)"/.exec(odp.ok ? await odp.text() : "")?.[1]);
    if (!(nr > WERSJA) || nr === nowaWersja) return;
    nowaWersja = nr;
    // Znak w pamięci karty chroni przed odświeżaniem w kółko, gdyby serwer dalej podawał starą stronę.
    if (!wGrze && sessionStorage.getItem("rozwoj3d-odswiezone") !== String(nr)) { sessionStorage.setItem("rozwoj3d-odswiezone", nr); return location.reload(); }
    element("przycisk-wersja").hidden = false;
    if (wGrze) dziennik("Jest nowa wersja gry. Kliknij 🔄 w menu, żeby ją wczytać. Postęp się zapisze.", "#ffd86a");
  } catch { /* brak sieci: spróbuje później */ }
}
function wczytajNowaWersje() { if (wGrze) zapiszGre(); location.reload(); }
function przygotujAplikacje() {
  if (!naStronie || !("serviceWorker" in navigator)) return;
  const opis = el("link"); opis.rel = "manifest"; opis.href = "manifest.webmanifest"; document.head.append(opis);
  addEventListener("beforeinstallprompt", (z) => { z.preventDefault(); zaproszenie = z; pokazInstalacje(); });
  const zapamietaj = async () => {
    try {
      await navigator.serviceWorker.register("sw.js");
      const { active } = await navigator.serviceWorker.ready, adresy = [...document.querySelectorAll("script[src], link[href]")].map((e) => e.src || e.href).filter((a) => a.startsWith(location.origin));
      navigator.serviceWorker.addEventListener("message", (z) => { if (z.data?.gotowe === String(WERSJA)) bezSieci = true; });
      if (!angielski) adresy.push(new URL("slownik-en.js?v=" + WERSJA, location.href).href); // żeby język dało się zmienić także bez internetu
      active.postMessage({ wersja: String(WERSJA), adresy });
    } catch { /* tryb prywatny albo brak miejsca: gra działa dalej, tylko nie bez sieci */ }
  };
  addEventListener("load", () => { sprawdzWersje(); element("przycisk-wersja").onclick = wczytajNowaWersje; });
  document.addEventListener("visibilitychange", sprawdzWersje); setInterval(sprawdzWersje, 5 * 60000);
  if (document.readyState === "complete") zapamietaj(); else addEventListener("load", zapamietaj);
}
przygotujAplikacje();
