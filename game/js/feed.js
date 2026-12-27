// Quest-Typen für E8: "assign" (Beiträge einordnen) und "spot" (Fehler in einer Chatbot-Antwort finden).
(function () {
  const B = (window.BITANIA = window.BITANIA || {});

  B.feedQuest = function (P, q, h) {
    const { app, $, top, bindTop, lena, esc, finishQuest, go } = h;
    let ii = 0, mistakes = 0;
    const total = q.type === "assign" ? q.items.length : q.rounds.length;
    const starsFor = (m) => (m === 0 ? 3 : m <= Math.ceil(total / 3) ? 2 : 1);

    function frame(left, right) {
      app.innerHTML = top(P.id) + `<section class="quest feed">
        ${B.qpic ? B.qpic(q) : ""}<h1>${esc(q.title)}</h1><p class="sub">${q.type === "assign" ? (q.unit || "Beitrag") : "Frage"} ${ii + 1} von ${total}</p>
        <div class="play">
          <div class="field">${left}<p class="msg" id="msg" role="status" aria-live="polite">${ii === 0 ? esc(q.intro) : ""}</p></div>
          <div class="editor">${right}</div>
        </div></section>`;
      bindTop();
    }

    function say(html, pose, nextLabel) {
      $("#msg").innerHTML = `${lena(pose, "mini")}<span>${html}</span>${nextLabel ? `<button class="btn primary" type="button" id="next">${nextLabel}</button>` : ""}`;
      if (nextLabel) $("#next").addEventListener("click", next);
    }

    function next() {
      if (ii === total - 1) {
        finishQuest(P, q, starsFor(mistakes));
        if (q.outro) return outro();
        go(P.id);
      } else { ii++; render(); }
    }

    function outro() {
      app.innerHTML = top(P.id) + `<section class="quest feed"><h1>${esc(q.title)}</h1>
        <div class="field"><div class="talk">${lena("tipp")}<div class="bubble"><p>${esc(q.outro)}</p></div></div>
        <p class="row"><button class="btn primary" type="button" id="back">Zurück zum Ort</button></p></div></section>`;
      bindTop();
      $("#back").addEventListener("click", () => go(P.id));
    }

    // ---------- Einordnen ----------
    // also: { feld: ["zweite Antwort"] } lässt eine weitere gut begründete Antwort zu
    function assign() {
      const it = q.items[ii], picked = {};
      const fits = (key, o) => o === it[key] || ((it.also || {})[key] || []).includes(o);
      const pic = it.img || (q.pics ? `assets/items/${q.id}-${ii + 1}.webp` : "");
      const show = () => {
        const done = q.fields.every((f) => fits(f.key, picked[f.key]));
        frame(`<article class="post"><header><span class="avatar" aria-hidden="true">${esc(it.from.trim()[0] === "@" ? it.from.trim()[1] : it.from.trim()[0])}</span><b>${esc(it.from)}</b></header>${pic ? `<img class="snap" src="${esc(pic)}" alt="${esc(it.alt || "")}">` : ""}${it.demo ? `<div class="minidoc" aria-label="Beispiel">${it.demo}</div>` : ""}<p>${esc(it.text)}</p></article>`,
          q.fields.map((f) => `<div class="field-q"><h2 class="small">${esc(f.label)}</h2>
            <div class="row">${f.options.map((o) => {
              const state = picked[f.key] === o ? (fits(f.key, o) ? "ok" : "no") : "";
              return `<button type="button" class="chip ${state}" data-f="${f.key}" data-o="${esc(o)}" ${fits(f.key, picked[f.key]) ? "disabled" : ""} aria-pressed="${picked[f.key] === o}">${esc(o)}</button>`;
            }).join("")}</div></div>`).join(""));
        if (done) return say(esc(it.explain), "daumen", ii === total - 1 ? "Fertig" : "Weiter");
        const wrongField = q.fields.find((f) => picked[f.key] && !fits(f.key, picked[f.key]));
        if (wrongField) say(esc(q.hint || "Schau noch einmal genau hin. Wer schreibt hier, und was steht dabei?"), "denkt");
        app.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => {
          picked[b.dataset.f] = b.dataset.o;
          if (!fits(b.dataset.f, b.dataset.o)) { mistakes++; B.oops(); }
          show();
        }));
      };
      show();
    }

    // ---------- Fehler finden ----------
    function spot() {
      const r = q.rounds[ii], sel = new Set();
      const need = r.sentences.filter((s) => s.wrong).length;
      let checked = false;
      const show = () => {
        frame(`<div class="chat"><p class="me">${esc(r.question)}</p>
            <div class="bot"><b>Frag-Bot</b>${r.sentences.map((s, i) => {
              const cls = checked ? (s.wrong ? "bad" : sel.has(i) ? "miss" : "") : sel.has(i) ? "on" : "";
              return `<button type="button" class="sent ${cls}" data-s="${i}" aria-pressed="${sel.has(i)}" ${checked ? "disabled" : ""}>${esc(s.t)}</button>${checked && s.wrong ? `<small class="fix">Richtig ist: ${esc(s.fix)}</small>` : ""}`;
            }).join(" ")}</div></div>
            ${checked ? "" : `<div class="row"><span class="count">Markiert: ${sel.size} von ${need}</span><button class="btn primary" type="button" id="check">Prüfen</button></div>`}`,
          `<div class="lexicon"><h2 class="small">📖 Lexikon</h2><ul>${r.lexicon.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></div>`);
        if (checked) return say("Genau diese beiden Sätze waren falsch. Der Frag-Bot hat sie genauso sicher gesagt wie die richtigen.", "daumen", ii === total - 1 ? "Fertig" : "Weiter");
        app.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => {
          const i = +b.dataset.s;
          if (sel.has(i)) sel.delete(i); else sel.add(i);
          show();
        }));
        $("#check").addEventListener("click", () => {
          const wrongIdx = r.sentences.map((s, i) => (s.wrong ? i : -1)).filter((i) => i >= 0);
          const hits = wrongIdx.filter((i) => sel.has(i)).length, extra = [...sel].filter((i) => !r.sentences[i].wrong).length;
          if (hits === need && extra === 0) { checked = true; return show(); }
          mistakes++; B.oops();
          say(extra > 0
            ? "Mindestens ein markierter Satz steht so auch im Lexikon. Vergleiche Satz für Satz."
            : `Du hast ${hits} von ${need} falschen Sätzen gefunden. Vergleiche jeden Satz mit dem Lexikon.`, "denkt");
        });
      };
      show();
    }

    function render() { return q.type === "assign" ? assign() : spot(); }
    render();
  };
})();
