// Quest-Typen für die Westinsel (Klasse 5):
//  - "search": Suchmaschinen-Index (E2). Im Index nachschlagen und alle Seiten antippen,
//    auf denen ALLE Suchwörter stehen.
//  - "format": Text gestalten (E3). Zeichenformate (fett, kursiv, unterstrichen) gelten für
//    ein Wort, Absatzformate (Überschrift, Aufzählung, zentriert) für die ganze Zeile.
//  - "chat": Klassenchat (E5). Nachrichten lesen und die passende Antwort wählen.
(function () {
  const B = (window.BITANIA = window.BITANIA || {});

  // ---------- Hilfsfunktionen (auch für Tests) ----------
  // Seiten, auf denen alle Suchwörter stehen
  B.searchHits = (pages, query) => pages.filter((p) => query.every((w) => p.words.includes(w))).map((p) => p.id);
  // Index: Wort -> Seiten-Nummern, alphabetisch
  B.searchIndex = (pages) => {
    const idx = {};
    pages.forEach((p) => p.words.forEach((w) => { (idx[w] = idx[w] || []).push(p.id); }));
    return Object.keys(idx).sort((a, b) => a.localeCompare(b, "de")).map((w) => [w, idx[w]]);
  };
  const CHAR = ["b", "i", "u"], PARA = ["h", "li", "c"];
  // Zeilen, die noch nicht wie gewünscht aussehen (Zeilennummern ab 0)
  B.formatDiff = (lines, cur) => lines.map((L, i) => {
    const c = cur[i];
    const paraOk = PARA.every((k) => !!c.p[k] === !!(L.g || {})[k]);
    const segOk = L.segs.every((s, j) => CHAR.every((k) => !!c.s[j][k] === !!(s.g || {})[k]));
    return paraOk && segOk ? -1 : i;
  }).filter((i) => i >= 0);
  B.formatStart = (lines) => lines.map((L) => ({ p: Object.assign({}, L.s || {}), s: L.segs.map((s) => Object.assign({}, s.s || {})) }));

  B.westQuest = function (P, q, h) {
    const { app, $, top, bindTop, lena, esc, finishQuest, go } = h;
    let ri = 0, mistakes = 0;
    const total = q.rounds.length;
    const unit = { search: "Suche", format: "Auftrag", chat: "Nachricht" }[q.type];

    function frame(left, right) {
      app.innerHTML = top(P.id) + `<section class="quest west west-${q.type}">
        ${B.qpic ? B.qpic(q) : ""}<h1>${esc(q.title)}</h1><p class="sub">${unit} ${ri + 1} von ${total}</p>
        <div class="play"><div class="field">${left}</div><div class="editor">${right}<p class="msg" id="msg" role="status" aria-live="polite"></p></div></div></section>`;
      bindTop();
    }
    function say(html, pose, withNext) {
      $("#msg").innerHTML = `${lena(pose, "mini")}<span>${html}</span>${withNext ? `<button class="btn primary" type="button" id="next">${ri === total - 1 ? "Fertig" : "Weiter"}</button>` : ""}`;
      if (withNext) $("#next").addEventListener("click", next);
    }
    function next() {
      if (ri < total - 1) { ri++; return render(); }
      finishQuest(P, q, mistakes === 0 ? 3 : mistakes <= Math.ceil(total / 2) ? 2 : 1);
      if (!q.outro) return go(P.id);
      app.innerHTML = top(P.id) + `<section class="quest west"><h1>${esc(q.title)}</h1>
        <div class="field"><div class="talk">${lena("daumen")}<div class="bubble"><p>${esc(q.outro)}</p></div></div>
        <p class="row"><button class="btn primary" type="button" id="back">Zurück zum Ort</button></p></div></section>`;
      bindTop();
      $("#back").addEventListener("click", () => go(P.id));
    }
    const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

    // ---------- Suchmaschinen-Index ----------
    function search() {
      const r = q.rounds[ri], sel = new Set(), hits = B.searchHits(q.pages, r.query);
      let solved = false;
      const show = (msg) => {
        const idx = B.searchIndex(q.pages);
        frame(`<div class="searchbox" aria-label="Suchanfrage"><span>🔎</span><b>${r.query.map((w) => esc(cap(w))).join(" ")}</b></div>
          <h2 class="small">Index der Suchmaschine</h2>
          <table class="index"><thead><tr><th>Wort</th><th>steht auf Seite</th></tr></thead><tbody>${idx.map(([w, ids]) =>
            `<tr class="${r.query.includes(w) ? "hit" : ""}"><td>${esc(cap(w))}</td><td>${ids.join(", ")}</td></tr>`).join("")}</tbody></table>`,
          `<h2 class="small">Welche Seiten findet die Suchmaschine?</h2>
          <div class="pages">${q.pages.map((p) => {
            const st = solved ? (hits.includes(p.id) ? "ok" : "") : sel.has(p.id) ? "on" : "";
            return `<button type="button" class="page ${st}" data-p="${p.id}" aria-pressed="${sel.has(p.id)}" ${solved ? "disabled" : ""}><span class="pn">${p.id}</span><b>${esc(p.title)}</b><small>${esc(p.site)}</small></button>`;
          }).join("")}</div>
          ${solved ? "" : `<div class="row"><span class="count">Markiert: ${sel.size}</span><button class="btn primary" type="button" id="check">Suchen</button></div>`}`);
        if (solved) return say(esc(r.explain), "daumen", true);
        say(msg || (ri === 0 ? esc(q.intro) : "Schlag jedes Suchwort im Index nach."), msg ? "denkt" : "tipp");
        app.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => {
          const id = +b.dataset.p;
          if (sel.has(id)) sel.delete(id); else sel.add(id);
          show();
        }));
        $("#check").addEventListener("click", () => {
          const extra = [...sel].filter((id) => !hits.includes(id)), miss = hits.filter((id) => !sel.has(id));
          if (!extra.length && !miss.length) { solved = true; return show(); }
          mistakes++; B.oops();
          show(extra.length
            ? `Auf Seite ${extra[0]} fehlt mindestens ein Suchwort. Die Suchmaschine zeigt nur Seiten, auf denen alle Wörter stehen.`
            : `Es fehlt noch ${miss.length === 1 ? "eine Seite" : miss.length + " Seiten"}. Schau bei jedem Suchwort im Index nach.`);
        });
      };
      show();
    }

    // ---------- Text gestalten ----------
    const TOOLS = [
      { k: "b", label: "<b>F</b>", name: "fett", kind: "c" },
      { k: "i", label: "<i>K</i>", name: "kursiv", kind: "c" },
      { k: "u", label: "<u>U</u>", name: "unterstrichen", kind: "c" },
      { k: "h", label: "Überschrift", name: "Überschrift", kind: "p" },
      { k: "li", label: "• Aufzählung", name: "Aufzählung", kind: "p" },
      { k: "c", label: "≡ zentriert", name: "zentriert", kind: "p" }
    ];
    function format() {
      const r = q.rounds[ri];
      let cur = B.formatStart(r.lines), selL = -1, selS = -1, solved = false;
      const undo = [];
      const show = (msg, pose) => {
        frame(`<p class="goal"><b>Auftrag:</b> ${esc(r.task)}</p>
          <div class="doc" aria-label="Dokument">${r.lines.map((L, i) => {
            const p = cur[i].p;
            const tag = p.h ? "h3" : "p";
            return `<${tag} class="dl${p.li ? " li" : ""}${p.c ? " ce" : ""}">${L.segs.map((s, j) => {
              const c = cur[i].s[j];
              const on = selL === i && selS === j;
              return `<button type="button" class="seg${c.b ? " fb" : ""}${c.i ? " fi" : ""}${c.u ? " fu" : ""}${on ? " sel" : ""}" data-l="${i}" data-s="${j}" aria-pressed="${on}" ${solved ? "disabled" : ""}>${esc(s.t)}</button>`;
            }).join("")}</${tag}>`;
          }).join("")}</div>`,
          `<h2 class="small">${selL < 0 ? "Tippe zuerst im Text auf ein Wort oder eine Zeile." : `Markiert: „${esc(r.lines[selL].segs[selS].t.trim())}“`}</h2>
          <div class="tools" role="toolbar" aria-label="Formatierung">${TOOLS.map((t) => {
            const v = selL >= 0 && (t.kind === "c" ? cur[selL].s[selS][t.k] : cur[selL].p[t.k]);
            return `<button type="button" class="tool${v ? " on" : ""}" data-t="${t.k}" aria-pressed="${!!v}" aria-label="${t.name}" ${selL < 0 || solved ? "disabled" : ""}>${t.label}</button>`;
          }).join("")}</div>
          <p class="note">F, K und U gelten für das markierte Wort. Überschrift, Aufzählung und zentriert gelten für die ganze Zeile.</p>
          ${solved ? "" : `<div class="row"><button class="btn" type="button" id="undo" ${undo.length ? "" : "disabled"}>↶ Rückgängig</button><button class="btn primary" type="button" id="check">Prüfen</button></div>`}`);
        if (solved) return say(esc(r.explain), "daumen", true);
        say(msg || (ri === 0 && !undo.length ? esc(q.intro) : "Prüfe, wenn alles so aussieht wie im Auftrag."), pose || "tipp");
        app.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => {
          selL = +b.dataset.l; selS = +b.dataset.s; show();
        }));
        app.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => {
          const t = TOOLS.find((x) => x.k === b.dataset.t);
          undo.push(JSON.stringify(cur));
          const o = t.kind === "c" ? cur[selL].s[selS] : cur[selL].p;
          o[t.k] = !o[t.k];
          show();
        }));
        $("#undo").addEventListener("click", () => { if (undo.length) cur = JSON.parse(undo.pop()); show("Rückgängig gemacht. Das geht auch mit Strg + Z.", "tipp"); });
        $("#check").addEventListener("click", () => {
          const d = B.formatDiff(r.lines, cur);
          if (!d.length) { solved = true; selL = -1; return show(); }
          mistakes++; B.oops();
          show(`Zeile ${d[0] + 1} sieht noch nicht so aus wie im Auftrag. ${r.hint ? esc(r.hint) : ""}`, "denkt");
        });
      };
      show();
    }

    // ---------- Klassenchat ----------
    const history = [];
    function chat() {
      const r = q.rounds[ri];
      r.msgs.forEach((m) => history.push(m));
      let tried = new Set(), solved = false;
      const bubbleHtml = (m) => m.from === "Lena"
        ? `<div class="cm me"><p>${esc(m.t)}</p></div>`
        : `<div class="cm"><b>${esc(m.from)}</b>${m.time ? `<small>${esc(m.time)}</small>` : ""}<p>${esc(m.t)}</p></div>`;
      const show = (msg, pose) => {
        frame(`<div class="chatwin"><header>💬 ${esc(q.group)}</header><div class="cms" id="cms">${history.map(bubbleHtml).join("")}</div></div>`,
          `<h2 class="small">${esc(r.ask)}</h2>
          <div class="answers">${r.options.map((o, i) => `<button type="button" class="ans ${tried.has(i) ? (o.ok ? "ok" : "no") : ""}" data-o="${i}" ${solved || tried.has(i) ? "disabled" : ""}>${esc(o.t)}</button>`).join("")}</div>`);
        const box = $("#cms");
        box.scrollTop = box.scrollHeight;
        if (solved) return say(msg, "daumen", true);
        say(msg || (ri === 0 && !tried.size ? esc(q.intro) : "Was schreibst oder tust du?"), pose || "tipp");
        app.querySelectorAll("[data-o]").forEach((b) => b.addEventListener("click", () => {
          const i = +b.dataset.o, o = r.options[i];
          tried.add(i);
          if (!o.ok) { mistakes++; B.oops(); return show(esc(o.explain), "denkt"); }
          solved = true;
          if (o.send !== false) history.push({ from: "Lena", t: o.msg || o.t });
          (r.after || []).forEach((m) => history.push(m));
          show(esc(o.explain));
        }));
      };
      show();
    }

    function render() { return q.type === "search" ? search() : q.type === "format" ? format() : chat(); }
    render();
  };
})();
