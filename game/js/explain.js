// Seite „Lena erklärt“: alle Erklärungen auf einen Blick, zum Lesen, Vorlesen und Drucken (Spickzettel).
// Ohne Lösungen, darf also jedes Kind öffnen. Adresse: erklaerungen.html#e1-q3 zeigt eine Quest, #e1 einen Ort.
(function () {
  const B = window.BITANIA, app = document.getElementById("app");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const card = (q) => {
    const h = B.help[q.id], text = h.title + " " + h.scenes.map((s) => s.t).join(" ");
    return `<article class="xq" id="${q.id}" data-text="${esc(text)}"><p class="note" style="margin:0">${esc(q.title)}</p><h3>${esc(h.title)}</h3>
      <ol>${h.scenes.map((s) => `<li>${esc(s.t)}${B.helpFig(s.fig)}</li>`).join("")}</ol>
      <dl class="hwords">${h.words.map(([w, d]) => `<div><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>
      <h4>Probier mal</h4><p>${esc(h.check.q)}</p>${h.check.fig ? B.helpFig(h.check.fig) : ""}<ul>${h.check.o.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
      <details class="noprint"><summary>Antwort zeigen</summary><p><b>${esc(h.check.o[h.check.a])}.</b> ${esc(h.check.why)}</p></details>
      <div class="row noprint"><button class="btn small" type="button" data-say>Vorlesen</button><button class="btn small" type="button" data-print="${q.id}">🖨 Drucken</button></div>
      ${B.helpLinkList(h)}</article>`;
  };
  app.innerHTML = `<section><h1>Lena erklärt</h1><p class="sub noprint">Etwas nicht verstanden? Hier steht zu jeder Aufgabe eine kurze Erklärung. Lösungen stehen hier nicht.</p>
    <nav class="tocs" aria-label="Orte">${B.places.map((p) => `<a href="#${p.id}">E${p.n} ${esc(p.short)}</a>`).join("")}</nav>
    ${B.places.map((p) => `<div class="unit" id="${p.id}"><h2>E${p.n} ${esc(p.name)}</h2><p class="sub">${esc(p.unit)} <button class="btn small noprint" type="button" data-print="${p.id}">🖨 Ganzen Ort drucken</button></p>${B[p.id].quests.map(card).join("")}</div>`).join("")}</section>`;
  // Robo-Bilder: gleich den Endstand mit Spur zeigen, wie auf Papier
  B.helpRoboEnd(app);

  app.addEventListener("click", (e) => {
    const s = e.target.closest("[data-say]");
    if (s) return B.speech.toggle(s.closest("[data-text]").dataset.text, s);
    const b = e.target.closest("[data-print]");
    if (!b) return;
    const el = document.getElementById(b.dataset.print);
    document.querySelectorAll(".pick,.has-pick").forEach((x) => x.classList.remove("pick", "has-pick"));
    (el.matches(".unit") ? el.querySelectorAll(".xq") : [el]).forEach((x) => x.classList.add("pick"));
    el.closest(".unit").classList.add("has-pick");
    document.body.classList.add("one");
    window.print();
  });
  window.addEventListener("afterprint", () => document.body.classList.remove("one"));
  const go = () => { const el = location.hash && document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); };
  window.addEventListener("load", go);
})();
