// Ostatni cios: po pokonaniu bossa czas zwalnia, a kamera okrąża pokonanego. Tylko w grze solo, bez walki automatycznej i gdy gracz tego nie wyłączył.

const UJECIE = { trwa: 2.1, tempo: 0.2 };
let ujecie = null;
function ostatniCios(w) {
  if (ustawienia.bezUjec || graWspolnie() || automat || okno || ujecie || odleglosc(w, bohater) > 24) return;
  ujecie = { t: 0, x: w.x, y: w.y, z: w.z, r: 4 + 2.2 * (w.skala || 1), kat: Math.atan2(bohater.x - w.x, bohater.z - w.z) + 0.7 }; bohater.nietykalny = Math.max(bohater.nietykalny, 1.5); document.body.classList.add("ujecie");
}
function koniecUjecia() { ujecie = null; document.body.classList.remove("ujecie"); }
// Prowadzi kamerę wokół pokonanego. Czas liczy prawdziwymi sekundami, bo gra w tym czasie zwalnia.
function kameraUjecia(dt) {
  const u = ujecie; if (!u) return false;
  if ((u.t += dt / UJECIE.trwa) >= 1 || okno || bohater.martwy) { koniecUjecia(); return false; }
  const a = u.kat + u.t * 1.5, r = u.r * (1.15 - 0.3 * u.t), x = u.x + Math.sin(a) * r, z = u.z + Math.cos(a) * r;
  kamera.position.set(x, Math.max(u.y + r * 0.45, miejsce.wysokosc(x, z) + 1), z); kamera.lookAt(u.x, u.y + r * 0.2, u.z); return true;
}
