// Lösungsseite für Lehrkräfte: zeigt zu jeder Quest die richtigen Antworten, direkt aus den Inhalten erzeugt.
// Die Lösungen stehen ohnehin in den Inhaltsdateien (das Spiel läuft auch ohne Server);
// im Spiel selbst sehen nur Lehrkräfte den Knopf „Lösung“ (Server-Betrieb) bzw. wer die Lehrkraft-Vorschau einschaltet.
(function () {
  const B = window.BITANIA, R = B.robot;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const li = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  const table = (head, rows) => `<div class="scroll"><table class="sol"><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

  // Weg für ein Datenpaket (Breitensuche), Knoten-Namen lesbar
  function route(lv) {
    const broken = new Set(lv.broken || []), prev = { [lv.from]: null }, queue = [lv.from];
    while (queue.length) {
      const id = queue.shift();
      if (id === lv.to) break;
      for (const n of B.net.neighbours(lv, id)) if (!(n in prev) && !broken.has(n)) { prev[n] = id; queue.push(n); }
    }
    const path = [];
    for (let id = lv.to; id; id = prev[id]) path.unshift(id);
    return named(lv, path);
  }
  function named(lv, path) {
    const name = (id) => (lv.nodes.find((n) => n.id === id) || {}).label || "Router " + id;
    return path.map(name).join(" → ");
  }
  function predicted(it) {
    const m = R.parseMap(it.map), st = R.simulate(m, it.dir, it.program), e = st[st.length - 1];
    return Object.keys(m.marks).find((k) => m.marks[k].x === e.x && m.marks[k].y === e.y) || "wieder am Start";
  }
  const FMT = { b: "fett", i: "kursiv", u: "unterstrichen", h: "Überschrift", li: "Aufzählung", c: "zentriert" };

  const solve = {
    assign: (q) => table(["Karte"].concat(q.fields.map((f) => f.label)), q.items.map((it) => [`<b>${esc(it.from)}</b><br>${esc(it.text)}`].concat(q.fields.map((f) => `<b>${esc([it[f.key]].concat((it.also || {})[f.key] || []).join(" oder "))}</b>`)))),
    spot: (q) => q.rounds.map((r) => `<p><b>${esc(r.question)}</b></p>${li(r.sentences.filter((s) => s.wrong).map((s) => `Falsch: „${esc(s.t)}“ · richtig: ${esc(s.fix)}`))}`).join(""),
    build: (q) => li(q.rounds.map((r) => esc(r.pieces.join(", ")))),
    pick: (q) => li(q.rounds.map((r) => `${esc(r.goal)} → <b>Plakat ${"AB"[r.good]}</b> („${esc(r.posters[r.good].title)}“)`)),
    route: (q) => li(q.levels.map((lv, i) => `Auftrag ${i + 1}: ${lv.packets ? "zum Beispiel " + B.net.splitPaths(lv, lv.packets).map((p, k) => `<b>Paket ${k + 1}</b> ${esc(named(lv, p))}`).join("; ") + "; danach das Foto in der Reihenfolge 1, 2, 3 zusammensetzen" : esc(route(lv))}${lv.ask ? ` · Frage: <b>${esc(lv.ask.answer)}</b>` : ""}`)),
    codes: (q) => li(q.items.map((it) => it.kind === "match" ? `${esc(it.title)}: ${it.rows.map((r) => `${esc(r.text)} → <b>${esc(r.answer)}</b>`).join("; ")}` : `${it.kind === "encode" ? "Codieren" : "Lesen"} (${esc(it.code)}): <b>${esc(it.word)}</b>`)),
    robot: (q) => `<div class="robsol">${q.levels.map((lv, i) => `<figure><figcaption>Level ${i + 1} · ${lv.best} Blöcke</figcaption>${(lv.maps || [lv.map]).map((mp) => R.boardSvg(R.parseMap(mp), lv.dir)).join("")}<div class="prog ro">${lv.solution ? R.programText(lv.solution) : "–"}</div></figure>`).join("")}</div>`,
    predict: (q) => li(q.items.map((it, i) => `Aufgabe ${i + 1}: Robo landet auf <b>${esc(predicted(it) === "wieder am Start" ? "dem Startfeld" : "Feld " + predicted(it))}</b>`)),
    search: (q) => li(q.rounds.map((r) => `„${esc(r.query.join(" "))}“ → Seiten <b>${B.searchHits(q.pages, r.query).join(", ")}</b>`)),
    format: (q) => q.rounds.map((r, k) => `<p><b>Auftrag ${k + 1}:</b> ${esc(r.task)}</p>${li(r.lines.map((L) => {
      const p = Object.keys(L.g || {}).filter((x) => L.g[x]).map((x) => FMT[x]);
      const c = L.segs.filter((s) => Object.keys(s.g).some((x) => s.g[x])).map((s) => `„${esc(s.t.trim())}“ ${Object.keys(s.g).filter((x) => s.g[x]).map((x) => FMT[x]).join(", ")}`);
      const off = L.segs.filter((s) => Object.keys(s.s).some((x) => s.s[x] && !s.g[x])).map((s) => `„${esc(s.t.trim())}“ ohne ${Object.keys(s.s).filter((x) => s.s[x] && !s.g[x]).map((x) => FMT[x]).join(", ")}`);
      return `${esc(L.segs.map((s) => s.t).join(""))}: ${[...p, ...c, ...off].join("; ") || "nichts ändern"}`;
    }))}`).join(""),
    chat: (q) => li(q.rounds.map((r) => `${esc(r.ask)} → <b>${esc(r.options.find((o) => o.ok).t)}</b>`)),
    tresor: (q) => {
      const free = q.blocks.filter((b) => !b.known).sort((a, b) => B.tresorBits([b]) - B.tresorBits([a]));
      return li(q.rounds.map((r) => {
        const pick = [];
        for (const b of free) { if (B.tresorSeconds(pick) >= r.goal * B.YEAR || pick.length >= 6) break; pick.push(b); }
        return `${esc(r.task)} Zum Beispiel: <b>${esc(pick.map((b) => b.t).join(""))}</b> (${esc(B.humanTime(B.tresorSeconds(pick)))})`;
      })) + `<p class="note">Bekannte Infos (${esc(q.blocks.filter((b) => b.known).map((b) => b.t).join(", "))}) sind immer falsch.</p>`;
    },
    lupe: (q) => q.rounds.map((r) => `<p><b>${esc(r.url)}</b> → Urteil: <b>${esc(r.verdict)}</b></p>${li(r.parts.filter((p) => p.clue).map((p) => `${p.clue.good ? "✓" : "⚠"} ${esc(p.t)}: ${esc(p.clue.note)}`))}`).join(""),
    fehler: (q) => q.rounds.map((r, k) => `<p><b>Blatt ${k + 1}</b></p>${li(r.parts.filter((p) => p.bad).map((p) => esc(p.note)))}`).join(""),
    trail: (q) => li(q.stations.map((s) => `${esc(s.title)}: <b>${esc(s.options.find((o) => !o.leak).t)}</b>`)),
    rewrite: (q) => li(q.rounds.map((r) => `${esc(r.orig)} → <b>${esc(r.slots.map((s) => { const g = s.options.filter((o) => o.v > 0 && !o.vague).map((o) => o.t); return g.length > 1 ? `(${g.join(" oder ")})` : g[0]; }).join(" "))}</b>`)),
    waage: (q) => q.rounds.map((r) => `<p><b>${esc(r.who)}:</b> ${esc(r.wish)}</p>${table(["Dafür", "Dagegen"], [["pro", "contra"].map((s) => li(r.cards.filter((c) => c.side === s).map((c) => esc(c.t) + (c.w > 1 ? ` <b>(wiegt ${c.w}-fach)</b>` : ""))))])}<p>Gute Pläne: <b>${r.plans.filter((p) => p.ok).map((p) => esc(p.t)).join("</b> oder <b>")}</b></p>`).join(""),
    wache: (q) => q.rounds.map((r) => `<p><b>Beitrag von ${esc(r.post.who)}</b></p>${li(r.comments.map((c) => `${c.hate ? "⚠ <b>Hassrede:</b>" : "✓ erlaubt:"} „${esc(c.t)}“ ${esc(c.note)}`))}<p>${esc(r.ask)} <b>${r.slots.map((s) => esc(s.options.find((o) => o.ok).t)).join(" · ")}</b></p>`).join("")
  };

  const app = document.getElementById("app");
  app.innerHTML = `<section class="card"><h1>Lösungen</h1>
    <p class="sub">Alle Quests mit den richtigen Antworten. Diese Seite ist für Lehrkräfte gedacht. Bitte nicht an Kinder weitergeben.</p>
    <nav class="scroll tocs">${B.places.filter((p) => B[p.id]).map((p) => `<a href="#${p.id}">E${p.n}</a>`).join("")}</nav>
    <label class="tswitch"><input type="checkbox" id="tmode"> Knopf „Lösung“ im Spiel zeigen (nur in diesem Browser, ohne Spielserver)</label></section>
    ${B.places.filter((p) => B[p.id]).map((p) => `<section class="card" id="${p.id}"><h2>E${p.n} ${esc(p.name)}</h2>
      ${B[p.id].quests.map((q, i) => `<article id="${q.id}" class="solq"><h3>${q.optional ? "Bonus" : i + 1}. ${esc(q.title)}</h3>${solve[q.type] ? solve[q.type](q) : "<p>–</p>"}</article>`).join("")}</section>`).join("")}`;
  const t = document.getElementById("tmode");
  try { t.checked = localStorage.getItem("bitania.teacherPreview") === "1"; } catch (e) { t.disabled = true; }
  t.addEventListener("change", () => { try { localStorage.setItem("bitania.teacherPreview", t.checked ? "1" : "0"); } catch (e) { /* ohne Speicher */ } });
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
})();
