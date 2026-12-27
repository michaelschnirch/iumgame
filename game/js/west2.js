// Weitere Quest-Typen für die Westinsel (Klasse 5), mehr Bewegung statt Antwortknöpfe:
//  - "tresor":  Passwort aus Bausteinen bauen, ein Knack-Roboter zeigt, wie lange er bräuchte (E1)
//  - "lupe":    Webseite mit der Lupe absuchen, Hinweise sammeln, dann urteilen (E2)
//  - "fehler":  Fehlerbild: Gestaltungsfehler im Steckbrief finden und reparieren (E3)
//  - "trail":   Datenspuren-Spaziergang über den Markt, danach zeigt der Datenhändler das Profil (E4)
//  - "rewrite": Fiese Nachricht aus Bausteinen freundlich umbauen, Wirkungs-Thermometer (E5)
(function () {
  const B = (window.BITANIA = window.BITANIA || {});

  // ---------- Hilfsfunktionen (auch für Tests) ----------
  // Bits je Baustein: Wort aus einem Wörterbuch (~10.000 Wörter) 13, Ziffer 3,3, Sonderzeichen 5,
  // bekannte Infos über Lena (Name, Geburtsjahr, 123456) 0: Die probiert der Roboter zuerst.
  B.ROBOT_RATE = 1e6; // Versuche pro Sekunde
  B.tresorBits = (blocks) => blocks.reduce((a, b) => a + (b.known ? 0 : b.kind === "wort" ? 13 : b.kind === "zahl" ? 3.3 * b.t.length : 5), 0);
  B.tresorSeconds = (blocks) => (blocks.length ? Math.pow(2, B.tresorBits(blocks)) / B.ROBOT_RATE : 0);
  B.humanTime = (s) => {
    if (s < 1) return "sofort";
    const units = [[60, "Sekunden"], [60, "Minuten"], [24, "Stunden"], [365, "Tage"], [1e3, "Jahre"], [1e3, "tausend Jahre"], [Infinity, "Millionen Jahre"]];
    let v = s;
    for (const [n, name] of units) { if (v < n) return `${Math.max(1, Math.round(v))} ${name}`; v /= n; }
    return "ewig";
  };
  B.YEAR = 365 * 24 * 3600;
  // Thermometer beim Umschreiben: Summe der Werte der gewählten Bausteine
  B.rewriteScore = (r, picked) => r.slots.reduce((a, s, i) => a + (picked[i] === undefined ? 0 : s.options[picked[i]].v), 0);

  B.west2Quest = function (P, q, h) {
    const { app, $, top, bindTop, lena, esc, finishQuest, go } = h;
    let ri = 0, mistakes = 0;
    const total = (q.rounds || [0]).length;
    const unit = { tresor: "Auftrag", lupe: "Seite", fehler: "Blatt", trail: "Runde", rewrite: "Nachricht" }[q.type];

    function frame(left, right, wide) {
      app.innerHTML = top(P.id) + `<section class="quest west w2-${q.type}">
        ${B.qpic ? B.qpic(q) : ""}<h1>${esc(q.title)}</h1><p class="sub">${unit} ${ri + 1} von ${total}</p>
        <div class="play${wide ? " wide" : ""}"><div class="field">${left}</div><div class="editor">${right}<p class="msg" id="msg" role="status" aria-live="polite"></p></div></div></section>`;
      bindTop();
    }
    function say(html, pose, withNext, label) {
      $("#msg").innerHTML = `${lena(pose, "mini")}<span>${html}</span>${withNext ? `<button class="btn primary" type="button" id="next">${label || (ri === total - 1 ? "Fertig" : "Weiter")}</button>` : ""}`;
      if (withNext) $("#next").addEventListener("click", typeof withNext === "function" ? withNext : next);
    }
    function next() {
      if (ri < total - 1) { ri++; return render(); }
      finishQuest(P, q, mistakes === 0 ? 3 : mistakes <= Math.max(2, total) ? 2 : 1);
      if (!q.outro) return go(P.id);
      app.innerHTML = top(P.id) + `<section class="quest west"><h1>${esc(q.title)}</h1>
        <div class="field"><div class="talk">${lena("daumen")}<div class="bubble"><p>${esc(q.outro)}</p></div></div>
        <p class="row"><button class="btn primary" type="button" id="back">Zurück zum Ort</button></p></div></section>`;
      bindTop();
      $("#back").addEventListener("click", () => go(P.id));
    }

    // ---------- Passwort-Tresor ----------
    function tresor() {
      const r = q.rounds[ri];
      const got = [];
      let solved = false;
      const show = (msg, pose) => {
        const secs = B.tresorSeconds(got), pw = got.map((b) => b.t).join("");
        const pct = Math.min(100, got.length ? (Math.log10(secs + 1) / Math.log10(B.YEAR * 1e6)) * 100 : 0);
        const col = secs >= r.goal * B.YEAR ? "#2e8b57" : secs >= 3600 * 24 ? "#F28C28" : "#d8402b";
        frame(`<figure class="vault"><img src="${esc(q.img)}" alt="${esc(q.alt)}"></figure>
          <div class="pwbox" aria-label="Passwort">${pw ? got.map((b, i) => `<button type="button" class="pwb ${b.kind}" data-rm="${i}" aria-label="${esc(b.t)} entfernen" ${solved ? "disabled" : ""}>${esc(b.t)}</button>`).join("") : `<span class="ph">Tippe Bausteine an</span>`}</div>
          <div class="meter"><div class="bar" style="width:${pct}%;background:${col}"></div></div>
          <p class="crack">🤖 Der Knack-Roboter bräuchte: <b>${got.length ? esc(B.humanTime(secs)) : "–"}</b></p>`,
          `<p class="goal"><b>Auftrag:</b> ${esc(r.task)}</p>
          ${["wort", "zahl", "zeichen"].map((k) => `<h2 class="small">${{ wort: "Wörter", zahl: "Zahlen", zeichen: "Zeichen" }[k]}</h2>
            <div class="row blocks">${q.blocks.filter((b) => b.kind === k).map((b) => `<button type="button" class="pwb ${b.kind}" data-add="${esc(b.t)}" ${solved || got.length >= 6 || (r.ban && b.known) ? "disabled" : ""}>${esc(b.t)}</button>`).join("")}</div>`).join("")}
          ${solved ? "" : `<div class="row"><button class="btn" type="button" id="clear">Alles weg</button><button class="btn primary" type="button" id="check">Tresor schließen</button></div>`}`);
        if (solved) return say(esc(r.explain), "daumen", true);
        say(msg || (ri === 0 && !got.length ? esc(q.intro) : "Höchstens sechs Bausteine. Tippe einen Baustein im Passwort an, um ihn wieder wegzunehmen."), pose || "tipp");
        app.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => { got.push(q.blocks.find((x) => x.t === b.dataset.add)); show(); }));
        app.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => { got.splice(+b.dataset.rm, 1); show(); }));
        $("#clear").addEventListener("click", () => { got.length = 0; show(); });
        $("#check").addEventListener("click", () => {
          if (!got.length) return show("Das Passwort ist noch leer.", "denkt");
          const known = got.find((b) => b.known);
          if (known) { mistakes++; B.oops(); return show(`Glitchi kennt „${esc(known.t)}“. So etwas probiert der Roboter als Erstes. Nimm es wieder heraus.`, "stopp"); }
          if (B.tresorSeconds(got) < r.goal * B.YEAR) { mistakes++; B.oops(); return show(`Der Roboter knackt das in ${esc(B.humanTime(B.tresorSeconds(got)))}. ${esc(r.hint)}`, "denkt"); }
          solved = true; show();
        });
      };
      show();
    }

    // ---------- Detektiv mit Lupe ----------
    function lupe() {
      const r = q.rounds[ri];
      const found = new Set();
      const clues = r.parts.map((p, i) => (p.clue ? i : -1)).filter((i) => i >= 0);
      let judged = false, verdictTried = new Set();
      const show = (msg, pose) => {
        const all = found.size === clues.length;
        frame(`<div class="browser"><div class="bbar"><span class="dots">● ● ●</span><span class="url">🔒 ${esc(r.url)}</span></div>
            <div class="bpage ${all ? "done" : ""}">${r.parts.map((p, i) => `<button type="button" class="bp ${p.kind}${found.has(i) ? (r.parts[i].clue.good ? " cg" : " cb") : ""}" data-i="${i}" ${judged ? "disabled" : ""}>${esc(p.t)}</button>`).join("")}</div></div>`,
          `<div class="dbogen"><h2 class="small">🔍 Detektivbogen · ${found.size} von ${clues.length} Hinweisen</h2>
            <ul>${clues.map((i) => found.has(i) ? `<li class="${r.parts[i].clue.good ? "g" : "b"}">${r.parts[i].clue.good ? "✓" : "⚠"} ${esc(r.parts[i].clue.note)}</li>` : `<li class="open">?</li>`).join("")}</ul></div>
          ${all ? `<h2 class="small">Dein Urteil: Was macht Lena mit dieser Seite?</h2><div class="answers">${q.verdicts.map((v, k) => `<button type="button" class="ans ${verdictTried.has(k) ? (v === r.verdict ? "ok" : "no") : ""}" data-v="${k}" ${judged || verdictTried.has(k) ? "disabled" : ""}>${esc(v)}</button>`).join("")}</div>` : ""}`);
        if (judged) return say(esc(r.explain), "daumen", true);
        say(msg || (ri === 0 && !found.size ? esc(q.intro) : all ? "Alle Hinweise gefunden. Jetzt urteile!" : "Tippe mit der Lupe auf alles, was dir etwas über die Seite verrät."), pose || "lupe");
        app.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => {
          const i = +b.dataset.i;
          if (!r.parts[i].clue) return show("Hier ist nichts Verdächtiges. Such weiter: Wer schreibt? Wann? Wer bezahlt?", "denkt");
          found.add(i); show();
        }));
        app.querySelectorAll("[data-v]").forEach((b) => b.addEventListener("click", () => {
          const k = +b.dataset.v;
          verdictTried.add(k);
          if (q.verdicts[k] === r.verdict) { judged = true; return show(); }
          mistakes++; B.oops(); show("Schau noch einmal auf deinen Detektivbogen. Was überwiegt, ✓ oder ⚠?", "denkt");
        }));
      };
      show();
    }

    // ---------- Fehlerbild ----------
    function fehler() {
      const r = q.rounds[ri];
      const fixed = new Set();
      const faults = r.parts.filter((p) => p.bad).length;
      const show = (msg, pose) => {
        const done = fixed.size === faults;
        frame(`<div class="doc fdoc ${done ? "done" : ""}">${r.parts.map((p, i) => `<div class="fp${fixed.has(i) ? " fixed" : ""}" data-i="${i}" role="button" tabindex="${done ? -1 : 0}">${fixed.has(i) || !p.bad ? p.good : p.bad}</div>`).join("")}</div>`,
          `<h2 class="small">Gefundene Fehler: ${fixed.size} von ${faults}</h2>
          <ol class="flist">${r.parts.map((p, i) => (fixed.has(i) ? `<li>${esc(p.note)}</li>` : "")).join("")}</ol>`);
        if (done) return say(esc(r.explain), "daumen", true);
        say(msg || (ri === 0 && !fixed.size ? esc(q.intro) : "Tippe auf die Stelle, die Glitchi verpfuscht hat."), pose || "lupe");
        app.querySelectorAll(".fp").forEach((el) => {
          const act = () => {
            const i = +el.dataset.i;
            if (fixed.has(i)) return;
            if (!r.parts[i].bad) { mistakes++; B.oops(); return show("Das sieht in Ordnung aus. Such weiter!", "denkt"); }
            fixed.add(i); show(`Repariert: ${esc(r.parts[i].note)}`, "tipp");
          };
          el.addEventListener("click", act);
          el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
        });
      };
      show();
    }

    // ---------- Datenspuren-Spaziergang ----------
    // Runde 1: Glitchis Handy sagt überall Ja. Runde 2: Das Kind entscheidet selbst.
    function trail() {
      const auto = ri === 0;
      let si = 0;
      const chosen = [];
      const leaks = () => chosen.map((c, k) => q.stations[k].options[c].leak).filter(Boolean);
      const path = () => `<ol class="tpath">${q.stations.map((s, k) => `<li class="${k < si ? "past" : k === si ? "here" : ""}"><img src="${esc(s.img)}" alt=""><span>${esc(s.title)}</span>${k < si && q.stations[k].options[chosen[k]].leak ? `<i class="foot">👣</i>` : ""}</li>`).join("")}</ol>`;
      const step = (msg, pose) => {
        if (si >= q.stations.length) return dealer();
        const s = q.stations[si];
        frame(`${path()}<figure class="tstation"><img src="${esc(s.img)}" alt="${esc(s.alt)}"><figcaption>${esc(s.text)}</figcaption></figure>`,
          `<h2 class="small">${auto ? "Glitchis Handy entscheidet:" : "Was machst du?"}</h2>
          <div class="answers">${s.options.map((o, k) => `<button type="button" class="ans" data-o="${k}" ${auto && !o.leak ? "disabled" : ""}>${esc(o.t)}</button>`).join("")}</div>
          <h2 class="small">Datenspuren bisher</h2><ul class="leaks">${leaks().map((l) => `<li>👣 ${esc(l.fact)}</li>`).join("") || `<li class="none">noch keine</li>`}</ul>`);
        say(msg || (auto ? (si === 0 ? esc(q.intro) : "Glitchis Handy sagt wieder Ja. Tippe auf die Antwort.") : si === 0 ? esc(q.intro2) : "Wie entscheidest du hier?"), pose || (auto ? "denkt" : "tipp"));
        app.querySelectorAll("[data-o]").forEach((b) => b.addEventListener("click", () => {
          const k = +b.dataset.o, o = s.options[k];
          chosen.push(k);
          if (!auto && o.leak) { mistakes++; B.oops(); }
          si++;
          step(auto ? `👣 Neue Spur: ${esc(o.leak.fact)}` : esc(o.explain), o.leak ? "stopp" : "daumen");
        }));
      };
      const dealer = () => {
        const L = leaks();
        frame(`<figure class="tstation"><img src="${esc(q.dealer.img)}" alt="${esc(q.dealer.alt)}"><figcaption>${esc(q.dealer.name)}: ${L.length ? "„Ich weiß jetzt eine Menge über dich!“" : "„Mist, über dich weiß ich ja gar nichts!“"}</figcaption></figure>`,
          `<h2 class="small">Lenas Profil beim Datenhändler</h2>
          <ul class="leaks">${L.map((l) => `<li>👣 ${esc(l.fact)}</li>`).join("") || `<li class="none">leer</li>`}</ul>
          <h2 class="small">Diese Werbung bekommt Lena jetzt</h2>
          <div class="ads">${L.map((l) => `<span class="ad">${esc(l.ad)}</span>`).join("") || `<span class="ad none">nur allgemeine Werbung</span>`}</div>`);
        if (auto) return say(esc(q.dealer.after1), "denkt", true, "Noch mal, diesmal entscheidest du");
        say(L.length ? `${esc(q.dealer.after2)} Diesmal ${L.length === 1 ? "ist eine Spur" : `sind ${L.length} Spuren`} übrig geblieben.` : esc(q.dealer.after2), L.length ? "tipp" : "daumen", true);
      };
      step();
    }

    // ---------- Nachricht entschärfen ----------
    function rewrite() {
      const r = q.rounds[ri];
      const picked = {};
      let solved = false;
      const show = (msg, pose) => {
        const score = B.rewriteScore(r, picked), max = r.slots.reduce((a, s) => a + Math.max(...s.options.map((o) => o.v)), 0);
        const pct = Math.max(0, Math.min(100, ((score + max) / (2 * max)) * 100));
        const face = score >= r.goal ? "😊" : score >= 0 ? "😐" : "😢";
        const text = r.slots.map((s, i) => (picked[i] === undefined ? "…" : s.options[picked[i]].t)).join(" ");
        frame(`<div class="chatwin"><header>💬 ${esc(r.to)}</header><div class="cms">
            <div class="cm me orig"><small>Glitchis Entwurf</small><p>${esc(r.orig)}</p></div>
            <div class="cm me"><small>Dein Umbau</small><p>${esc(text)}</p></div></div></div>
          <div class="thermo" aria-hidden="true"><span>😠</span><div class="tbar"><div style="width:${pct}%"></div></div><span>😊</span></div>
          <p class="react">So fühlt sich ${esc(r.who)} beim Lesen: <span class="face">${face}</span></p>`,
          `<p class="goal">${esc(r.task)}</p>${r.slots.map((s, i) => `<h2 class="small">${esc(s.label)}</h2><div class="row">${s.options.map((o, k) => `<button type="button" class="chip ${picked[i] === k ? "on" : ""}" data-s="${i}" data-k="${k}" aria-pressed="${picked[i] === k}" ${solved ? "disabled" : ""}>${esc(o.t)}</button>`).join("")}</div>`).join("")}
          ${solved ? "" : `<div class="row"><button class="btn primary" type="button" id="send">Abschicken</button></div>`}`);
        if (solved) return say(esc(r.explain), "daumen", true);
        say(msg || (ri === 0 && !Object.keys(picked).length ? esc(q.intro) : "Wähle in jeder Zeile einen Baustein."), pose || "tipp");
        app.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { picked[+b.dataset.s] = +b.dataset.k; show(); }));
        $("#send").addEventListener("click", () => {
          if (Object.keys(picked).length < r.slots.length) return show("Es fehlt noch ein Baustein.", "denkt");
          const vague = r.slots.find((s, i) => s.options[picked[i]].vague);
          if (vague) { mistakes++; B.oops(); return show(esc(vague.options[picked[r.slots.indexOf(vague)]].why || "Freundlich ist gut, aber jetzt fehlt, worum es eigentlich geht."), "denkt"); }
          if (B.rewriteScore(r, picked) < r.goal) { mistakes++; B.oops(); return show(`${esc(r.who)} fühlt sich noch angegriffen. Welcher Baustein klingt am fiesesten?`, "denkt"); }
          solved = true; show();
        });
      };
      show();
    }

    function render() { return ({ tresor, lupe, fehler, trail, rewrite })[q.type](); }
    if (q.type === "trail") q.rounds = q.rounds || [{}, {}];
    render();
  };
})();
