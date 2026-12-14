// Lehrkräfte-Ansicht: eigene Gruppe als Spielklasse nutzen, Orte freischalten, Sterne ansehen.
// Läuft nur auf dem Spielserver (braucht /api/teacher/…).
(function () {
  const B = window.BITANIA;
  const API = "../api/";
  const app = document.getElementById("app");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const built = B.places.filter((p) => B[p.id] && B[p.id].quests);
  let groups = [], current = null, detail = null, note = "";

  async function api(path, opts) {
    const r = await fetch(API + path, Object.assign({ credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } }, opts || {}));
    let data = null;
    try { data = await r.json(); } catch (e) { /* keine JSON-Antwort */ }
    return { status: r.status, ok: r.ok, data: data || {} };
  }

  function message(text, link) {
    app.innerHTML = `<section class="card"><p>${esc(text)}</p>${link ? `<p><a class="btn primary" href="${esc(link.href)}">${esc(link.text)}</a></p>` : ""}</section>`;
  }

  async function start() {
    let r;
    try { r = await api("teacher/classes"); } catch (e) { return message("Der Spielserver ist gerade nicht erreichbar."); }
    if (r.status === 401) return message("Bitte melden Sie sich zuerst an.", { href: "../login", text: "Anmelden" });
    if (r.status === 403) return message("Diese Seite ist nur für Lehrkräfte.", { href: "./", text: "Zum Spiel" });
    if (!r.ok) return message("Die Daten konnten nicht geladen werden.");
    groups = r.data.groups || [];
    if (!groups.length) return message("Ihr Konto ist in keiner Gruppe. Klassen entstehen aus den Gruppen Ihres Schulkontos.");
    current = current || (groups.find((g) => g.active) || groups.find((g) => g.children > 0) || groups[0]).key;
    await load();
  }

  async function load() {
    const r = await api("teacher/classes/" + encodeURIComponent(current));
    if (!r.ok) return message("Die Klasse konnte nicht geladen werden.");
    detail = r.data;
    render();
  }

  function starsCell(n) {
    return n ? `<td class="st" title="${n} von 3 Sternen"><span aria-hidden="true">${"★".repeat(n)}${"☆".repeat(3 - n)}</span><span class="sr">${n} Sterne</span></td>` : `<td class="st none">–</td>`;
  }

  function render() {
    const places = built.filter((p) => !detail.active || detail.unlocked.includes(p.id));
    const quests = places.flatMap((p) => B[p.id].quests.map((q, i) => ({ id: q.id, label: q.optional ? `E${p.n} Bonus` : `E${p.n}.${i + 1}`, title: q.title, optional: !!q.optional })));
    const required = quests.filter((q) => !q.optional);
    const seen = {};
    const names = detail.children.map((c) => { seen[c.name] = (seen[c.name] || 0) + 1; return seen[c.name] > 1 ? `${c.name} (${seen[c.name]})` : c.name; });

    app.innerHTML = `
      <section class="card">
        <h1>Meine Klassen</h1>
        <label class="pick">Gruppe
          <select id="group">${groups.map((g) => `<option value="${esc(g.key)}" ${g.key === current ? "selected" : ""}>${esc(g.name)}${g.active ? " ✓" : ""} (${g.children} Kinder)</option>`).join("")}</select>
        </label>
      </section>
      <section class="card">
        <h2>Freigeschaltete Orte</h2>
        <p class="sub">${detail.active
          ? "Die Kinder dieser Gruppe sehen nur die angekreuzten Orte."
          : "Diese Gruppe ist noch keine Spielklasse. Bis Sie speichern, sehen die Kinder alle fertigen Orte."}</p>
        <fieldset class="places"><legend class="sr">Orte</legend>
          ${B.places.map((p) => {
            const ok = built.includes(p);
            const on = detail.active ? detail.unlocked.includes(p.id) : ok;
            return `<label class="${ok ? "" : "off"}"><input type="checkbox" value="${p.id}" ${on ? "checked" : ""} ${ok ? "" : "disabled"}> E${p.n} ${esc(p.name)}${ok ? "" : " (noch nicht gebaut)"}</label>`;
          }).join("")}
        </fieldset>
        <p><button class="btn primary" id="save" type="button">Speichern</button> <span id="note" role="status" aria-live="polite">${esc(note)}</span></p>
      </section>
      <section class="card">
        <h2>Fortschritt</h2>
        ${detail.children.length === 0
          ? `<p class="sub">Noch hat sich kein Kind dieser Gruppe angemeldet. Kinder erscheinen hier nach ihrer ersten Anmeldung.</p>`
          : `<div class="tablewrap"><table class="prog-table">
              <thead><tr><th scope="col">Name</th>${quests.map((q) => `<th scope="col" title="${esc(q.title)}">${esc(q.label)}<br><small>${esc(q.title)}</small></th>`).join("")}<th scope="col">Gelöst</th></tr></thead>
              <tbody>${detail.children.map((c, i) => {
                const done = required.filter((q) => c.progress[q.id]).length;
                return `<tr><th scope="row">${esc(names[i])}</th>${quests.map((q) => starsCell(c.progress[q.id] || 0)).join("")}<td>${done}/${required.length}</td></tr>`;
              }).join("")}</tbody>
            </table></div>
            <p class="sub">Sterne: wie gut eine Aufgabe gelöst wurde (3 = auf Anhieb). Es werden nur Vornamen gespeichert.</p>`}
      </section>`;

    document.getElementById("group").addEventListener("change", (e) => { current = e.target.value; note = ""; load(); });
    document.getElementById("save").addEventListener("click", save);
  }

  async function save() {
    const unlocked = [...app.querySelectorAll(".places input:checked")].map((i) => i.value);
    const r = await api("teacher/classes/" + encodeURIComponent(current), {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Requested-With": "bitania", Accept: "application/json" },
      body: JSON.stringify({ unlocked })
    });
    note = r.ok ? "Gespeichert." : (r.data.error || "Speichern hat nicht geklappt.");
    if (r.ok) {
      const g = groups.find((x) => x.key === current);
      if (g) { g.active = true; g.unlocked = r.data.unlocked; }
    }
    await load();
  }

  start();
})();
