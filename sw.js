// Pracuje w tle strony: zapamiętuje pliki gry, żeby uruchamiała się bez internetu.
// Z siecią strona główna zawsze pochodzi z serwera, więc nowa wersja pojawia się od razu. Cała wersja zapisuje się naraz albo wcale.

const PRZEDROSTEK = "rpg3d-pliki-"; // pod tym samym adresem działa też gra 2D, więc ruszamy tylko własne schowki
const STRONA = self.registration.scope;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (z) => z.waitUntil(self.clients.claim()));

async function zapiszWersje(wersja, adresy) {
  const nazwa = PRZEDROSTEK + wersja, schowek = await caches.open(nazwa);
  if (!(await schowek.match(STRONA))) {
    const strona = await fetch(STRONA, { cache: "no-store" });
    if (!strona.ok || !(await strona.clone().text()).includes(`data-wersja="${wersja}"`)) return false; // właśnie wchodzi nowa wersja
    await schowek.addAll(adresy);
    await schowek.put(STRONA, strona); // na końcu: znak, że komplet jest gotowy
  }
  for (const n of await caches.keys()) if (n.startsWith(PRZEDROSTEK) && n !== nazwa) await caches.delete(n);
  return true;
}
self.addEventListener("message", (z) => {
  const { wersja, adresy } = z.data || {};
  if (!/^\d+$/.test(wersja) || !Array.isArray(adresy)) return;
  z.waitUntil(zapiszWersje(wersja, adresy.filter((a) => String(a).startsWith(STRONA))).then((udane) => { if (udane) z.source?.postMessage({ gotowe: wersja }); }, () => {}));
});

const zeSchowka = async (co, opcje) => {
  for (const n of await caches.keys()) if (n.startsWith(PRZEDROSTEK)) { const o = await (await caches.open(n)).match(co, opcje); if (o) return o; }
  return null;
};
self.addEventListener("fetch", (z) => {
  const { request: q } = z;
  if (q.method !== "GET" || !q.url.startsWith(STRONA)) return;
  // no-cache: serwer pozwala trzymać stronę 10 minut, więc bez tego po wydaniu widać byłoby starą wersję.
  if (q.mode === "navigate") z.respondWith(fetch(q, { cache: "no-cache" }).catch(async () => (await zeSchowka(STRONA)) || Response.error()));
  else z.respondWith(zeSchowka(q).then((o) => o || fetch(q)));
});
