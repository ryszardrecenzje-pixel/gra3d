// Pole na hasło obok „Jedno życie”. Imię siostry Iskry odblokowuje darmowy dodatek dla wszystkich postaci gracza (konto.dodatek).

let wpisaneHaslo = "";
function poleHasla() {
  const p = el("input", "", "haslo"); p.type = "text"; p.maxLength = 20; p.autocomplete = "off"; p.spellcheck = false; p.value = wpisaneHaslo;
  p.placeholder = dodatekOtwarty() ? "🔥 Lód i ogień" : "Czyjeś imię…"; p.setAttribute("aria-label", "Hasło"); p.title = dodatekOtwarty() ? "Dodatek jest otwarty. Zapytaj przewoźnika Milana o trasę, której nie ma na mapie." : "Podobno niektóre imiona otwierają drogi";
  p.onkeydown = (e) => e.stopPropagation();
  p.oninput = () => { wpisaneHaslo = p.value; if (sprawdzHaslo(p.value)) p.blur(); };
  return p;
}
// Zwraca true, gdy imię się zgadza.
function sprawdzHaslo(tekst) {
  if (tekst.trim().toLowerCase() !== "arksi") return false;
  wpisaneHaslo = "";
  odblokujDodatek();
  zapraszamyDoPiekla();
  return true;
}
function odblokujDodatek() {
  if (dodatekOtwarty()) return;
  konto.dodatek = Date.now(); zapiszKonto();
  Object.assign(OSIAGNIECIA, OSIAGNIECIA_DODATKU); wpiszDodatekDoSpisow();
}
function zapraszamyDoPiekla() {
  document.querySelector(".pieklo")?.remove();
  const o = el("div", "", "pieklo", [el("div", "", "zar-pieklo"), el("strong", "Zapraszamy do piekła"), el("p", "Dodatek „Lód i ogień” jest otwarty dla wszystkich twoich postaci."), el("p", "Przewoźnik Milan zna trasę, której nie ma na mapie."), el("small", "Dotknij albo naciśnij klawisz, żeby wrócić")]);
  o.setAttribute("role", "status");
  const zamknij = () => { removeEventListener("keydown", zamknij, true); o.classList.add("gasnie"); setTimeout(() => o.remove(), 700); rysujWybor(); };
  document.body.append(o); obudzDzwiek(); zagrajDzwiek("grzmot"); setTimeout(() => zagrajDzwiek("ogien"), 700);
  setTimeout(() => { o.onclick = zamknij; addEventListener("keydown", zamknij, true); }, 900);
}
