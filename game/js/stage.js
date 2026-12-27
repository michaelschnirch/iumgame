// Quest-Typen für E10: "build" (Quellenangabe aus Bausteinen bauen) und "pick" (passendes Plakat wählen).
(function () {
  const B = (window.BITANIA = window.BITANIA || {});

  // Bausteine mischen (Fisher-Yates); rnd austauschbar für Tests.
  B.shuffle = function (list, rnd) {
    const a = list.slice(), r = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  B.stageQuest = function (P, q, h) {
    const { app, $, top, bindTop, lena, esc, finishQuest, go } = h;
    let ri = 0, mistakes = 0;
    const total = q.rounds.length;

    function frame(left, right) {
      app.innerHTML = top(P.id) + `<section class="quest stage">
        ${B.qpic ? B.qpic(q) : ""}<h1>${esc(q.title)}</h1><p class="sub">${q.type === "build" ? "Bild" : "Plakat-Paar"} ${ri + 1} von ${total}</p>
        <div class="play"><div class="field">${left}</div><div class="editor">${right}<p class="msg" id="msg" role="status" aria-live="polite"></p></div></div></section>`;
      bindTop();
    }

    function say(html, pose, withNext) {
      $("#msg").innerHTML = `${lena(pose, "mini")}<span>${html}</span>${withNext ? `<button class="btn primary" type="button" id="next">${ri === total - 1 ? "Fertig" : "Weiter"}</button>` : ""}`;
      if (withNext) $("#next").addEventListener("click", next);
    }

    function next() {
      if (ri < total - 1) { ri++; return q.type === "build" ? build() : pick(); }
      finishQuest(P, q, mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
      if (!q.outro) return go(P.id);
      app.innerHTML = top(P.id) + `<section class="quest stage"><h1>${esc(q.title)}</h1>
        <div class="field"><div class="talk">${lena("daumen")}<div class="bubble"><p>${esc(q.outro)}</p></div></div>
        <p class="row"><button class="btn primary" type="button" id="back">Zurück zum Ort</button></p></div></section>`;
      bindTop();
      $("#back").addEventListener("click", () => go(P.id));
    }

    // ---------- Quellenangabe bauen ----------
    function build() {
      const r = q.rounds[ri];
      const pool = B.shuffle(r.pieces.concat(r.extra || []));
      const got = [];
      const show = (wrong) => {
        const done = got.length === r.pieces.length;
        frame(`<figure class="credit-pic"><img src="${esc(r.img)}" alt="${esc(r.alt)}">
            <figcaption class="credit ${done ? "ok" : ""}">${got.length ? got.map(esc).join(", ") : `<span class="ph">Hier entsteht die Quellenangabe</span>`}</figcaption></figure>
          <dl class="info">${r.info.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`,
          `<h2 class="small">${done ? "Fertig!" : `Als Nächstes: ${esc(q.parts[got.length])}`}</h2>
          <div class="row pieces">${pool.map((p) => `<button type="button" class="chip ${got.includes(p) ? "ok" : wrong === p ? "no" : ""}" data-p="${esc(p)}" ${got.includes(p) || done ? "disabled" : ""}>${esc(p)}</button>`).join("")}</div>`);
        if (done) return say("Genau so: Titel, Urheber, Lizenz, Fundort. Diese Zeile steht klein unter dem Bild.", "daumen", true);
        if (wrong) say(r.pieces.includes(wrong) ? `Der Baustein gehört dazu, aber noch nicht jetzt. Zuerst kommt: ${esc(q.parts[got.length])}.` : "Dieser Baustein gehört nicht in eine Quellenangabe. Schau auf das Infokärtchen.", "denkt");
        else say(ri === 0 && !got.length ? esc(q.intro) : "Weiter so!", "tipp");
        app.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => {
          const p = b.dataset.p;
          if (p === r.pieces[got.length]) { got.push(p); return show(); }
          mistakes++; B.oops(); show(p);
        }));
      };
      show();
    }

    // ---------- Plakat wählen ----------
    const poster = (p, i) => `<button type="button" class="poster${p.big ? " big" : ""}" data-i="${i}" style="background:${esc(p.bg)};color:${esc(p.ink)}" aria-label="Plakat ${i === 0 ? "A" : "B"}: ${esc(p.title)}. ${esc(p.lines.join(". "))}">
      <span class="ptag">${i === 0 ? "A" : "B"}</span><b>${esc(p.title)}</b>${p.lines.map((l) => `<span>${esc(l)}</span>`).join("")}
      ${p.lena ? `<img src="assets/lena/${esc(p.lena)}.webp" alt="">` : ""}</button>`;

    function pick() {
      const r = q.rounds[ri];
      let solved = false;
      frame(`<p class="goal"><b>Absicht:</b> ${esc(r.goal)}</p><div class="posters">${r.posters.map(poster).join("")}</div>`, "");
      say(ri === 0 ? esc(q.intro) : "Welches Plakat passt zur Absicht?", "tipp");
      app.querySelectorAll(".poster").forEach((b) => b.addEventListener("click", () => {
        if (solved) return;
        if (+b.dataset.i === r.good) {
          solved = true; b.classList.add("ok");
          app.querySelectorAll(".poster").forEach((x) => { x.disabled = true; });
          return say(esc(r.explain), "daumen", true);
        }
        mistakes++; B.oops(); b.classList.add("no"); b.disabled = true;
        say("Passt das wirklich zur Absicht? Überleg, was die Leute fühlen und tun sollen.", "denkt");
      }));
    }

    q.type === "build" ? build() : pick();
  };
})();
