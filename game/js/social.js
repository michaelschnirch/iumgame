// Quest-Typen für E9 (soziale Medien):
//  - "waage":  Argumente auf eine Waage legen (Ziehen oder Antippen), abwägen, dann einen guten Plan wählen.
//              rounds: who, img, alt, wish, cards {t, side: "pro" | "contra", w: Gewicht 1–3, why}, plans {t, ok, why}, explain
//  - "wache":  Kommentare bewachen: Hassrede markieren, Antwort aus Bausteinen bauen, Hass melden.
//              rounds: post {who, text, img, alt}, comments {who, t, hate, note}, ask, slots {label, options {t, ok, why}},
//              send, sent (die Antwort erscheint als Kommentar von Lena), after {who, t}, explain
(function () {
  const B = (window.BITANIA = window.BITANIA || {});

  // Neigung der Waage in Grad: Es zählt das Gewicht der Argumente, nicht ihre Anzahl. Minus = links (dafür) schwerer.
  B.waageTilt = (cards) => {
    const s = cards.reduce((a, c) => a + (c.side === "contra" ? 1 : -1) * (c.w || 1), 0);
    return Math.max(-12, Math.min(12, s * 4));
  };

  B.socialQuest = function (P, q, h) {
    const { app, $, top, bindTop, lena, esc, finishQuest, go } = h;
    let ri = 0, mistakes = 0;
    const total = q.rounds.length;

    function frame(left, right) {
      app.innerHTML = top(P.id) + `<section class="quest social so-${q.type}">
        <h1>${esc(q.title)}</h1><p class="sub">Beitrag ${ri + 1} von ${total}</p>
        <div class="play"><div class="field">${left}</div><div class="editor">${right}<p class="msg" id="msg" role="status" aria-live="polite"></p></div></div></section>`;
      bindTop();
    }
    function say(html, pose, withNext) {
      $("#msg").innerHTML = `${lena(pose, "mini")}<span>${html}</span>${withNext ? `<button class="btn primary" type="button" id="next">${ri === total - 1 ? "Fertig" : "Weiter"}</button>` : ""}`;
      if (withNext) $("#next").addEventListener("click", next);
    }
    // Rückmeldung ins Bild holen (der Lena-Knopf unten rechts darf sie nicht verdecken)
    const reveal = (el, block) => el && el.scrollIntoView({ block: block || "nearest" });
    function next() {
      if (ri < total - 1) { ri++; return render(); }
      finishQuest(P, q, mistakes === 0 ? 3 : mistakes <= total ? 2 : 1);
      if (!q.outro) return go(P.id);
      app.innerHTML = top(P.id) + `<section class="quest"><h1>${esc(q.title)}</h1>
        <div class="field"><div class="talk">${lena("daumen")}<div class="bubble"><p>${esc(q.outro)}</p></div></div>
        <p class="row"><button class="btn primary" type="button" id="back">Zurück zum Ort</button></p></div></section>`;
      bindTop();
      $("#back").addEventListener("click", () => go(P.id));
    }
    const postBox = (who, text, img, alt) => `<article class="post"><header><span class="avatar" aria-hidden="true">${esc(who[0])}</span><b>${esc(who)}</b></header>
      <img class="snap" src="${esc(img)}" alt="${esc(alt)}"><p>${esc(text)}</p></article>`;

    // ---------- Medien-Waage ----------
    function waage() {
      const r = q.rounds[ri], order = B.shuffle ? B.shuffle(r.cards.map((c, i) => i)) : r.cards.map((c, i) => i);
      const placed = [], tried = new Set();
      let sel = null, plan = null, lastTilt = 0;

      const drop = (i, side) => {
        const c = r.cards[i];
        sel = null;
        if (c.side !== side) { mistakes++; B.oops(); sel = i; return show(`Überleg noch einmal: Ist das gut für ${esc(r.who)} oder ein Problem?`, "denkt"); }
        placed.push(i);
        show(esc(c.why), side === "pro" ? "daumen" : "denkt");
      };
      const show = (msg, pose) => {
        const all = placed.length === r.cards.length, tilt = B.waageTilt(placed.map((i) => r.cards[i]));
        const pan = (side, label) => `<button type="button" class="pan ${side} ${sel !== null ? "ready" : ""}" data-side="${side}" style="--dy:${(side === "pro" ? -tilt : tilt) * 2.2}px" aria-label="${label}, Waagschale">
          <b>${side === "pro" ? "👍" : "👎"} ${label}</b>${placed.filter((i) => r.cards[i].side === side).map((i) => `<span class="wt w${r.cards[i].w || 1}">${esc(r.cards[i].t)}</span>`).join("")}</button>`;
        frame(postBox(r.who, r.wish, r.img, r.alt),
          `<div class="waage"><div class="beamrow" aria-hidden="true"><span class="beam" style="transform:rotate(${lastTilt}deg)"></span><span class="post9"></span></div>
            <div class="pans">${pan("pro", "Dafür")}${pan("contra", "Dagegen")}</div></div>
          ${all ? `<h2 class="small">Was ist ein guter Plan für ${esc(r.who)}?</h2><div class="answers">${r.plans.map((p, k) => `<button type="button" class="ans ${plan === k ? "ok" : tried.has(k) ? "no" : ""}" data-plan="${k}" ${plan !== null || tried.has(k) ? "disabled" : ""}>${esc(p.t)}</button>`).join("")}</div>`
            : `<div class="wcards">${order.filter((i) => !placed.includes(i)).map((i) => `<button type="button" class="wcard ${sel === i ? "on" : ""}" data-card="${i}" aria-pressed="${sel === i}">${esc(r.cards[i].t)}</button>`).join("")}</div>`}`);
        const beam = app.querySelector(".beam");
        requestAnimationFrame(() => { beam.style.transform = `rotate(${tilt}deg)`; });
        lastTilt = tilt;
        if (plan !== null) { say(`${esc(r.plans[plan].why)} ${esc(r.explain)}`, "daumen", true); return reveal($("#msg")); }
        const verdict = tilt > 0 ? "Die Waage neigt sich zu „Dagegen“." : tilt < 0 ? "Die Waage neigt sich zu „Dafür“." : "Die Waage steht fast gerade.";
        say((msg ? msg + (all ? " " : "") : ri === 0 && !placed.length && sel === null ? esc(q.intro) : sel !== null ? "Und jetzt tippe auf die passende Waagschale." : "") + (all && !tried.size ? `<b>${verdict}</b> Jetzt such einen Plan aus.` : "") || "Leg jede Karte auf eine Waagschale.", pose || "tipp");
        if (msg) reveal($("#msg"));
        app.querySelectorAll("[data-side]").forEach((b) => b.addEventListener("click", () => {
          if (sel === null) return all ? null : say("Wähle zuerst unten eine Karte aus.", "tipp");
          drop(sel, b.dataset.side);
        }));
        app.querySelectorAll("[data-card]").forEach((b) => dragCard(b));
        app.querySelectorAll("[data-plan]").forEach((b) => b.addEventListener("click", () => {
          const k = +b.dataset.plan;
          tried.add(k);
          if (r.plans[k].ok) { plan = k; return show(); }
          mistakes++; B.oops(); show(esc(r.plans[k].why), "stopp");
        }));
      };
      // Antippen wählt eine Karte aus, Ziehen legt sie direkt auf eine Schale
      const dragCard = (el) => {
        const i = +el.dataset.card;
        let start = null, moved = false;
        el.addEventListener("pointerdown", (e) => { start = [e.clientX, e.clientY]; moved = false; el.setPointerCapture(e.pointerId); });
        el.addEventListener("pointermove", (e) => {
          if (!start) return;
          const dx = e.clientX - start[0], dy = e.clientY - start[1];
          if (!moved && Math.hypot(dx, dy) < 8) return;
          moved = true; el.classList.add("drag"); el.style.transform = `translate(${dx}px,${dy}px)`;
        });
        const end = (e) => {
          if (!start) return;
          start = null; el.classList.remove("drag"); el.style.transform = "";
          if (!moved || e.type === "pointercancel") return;
          el.style.visibility = "hidden";
          const hit = document.elementFromPoint(e.clientX, e.clientY), pan = hit && hit.closest("[data-side]");
          el.style.visibility = "";
          if (pan) drop(i, pan.dataset.side);
        };
        el.addEventListener("pointerup", end);
        el.addEventListener("pointercancel", end);
        el.addEventListener("click", () => { if (moved) { moved = false; return; } sel = sel === i ? null : i; show(); });
      };
      show();
    }

    // ---------- Hass oder Kritik? ----------
    function wache() {
      const r = q.rounds[ri], found = new Set(), checked = new Set(), picked = {}, reported = new Set();
      const hate = r.comments.map((c, i) => (c.hate ? i : -1)).filter((i) => i >= 0);
      let phase = "find";
      const show = (msg, pose) => {
        const row = (c, i) => {
          if (reported.has(i)) return `<div class="wc gone">🚩 Kommentar gemeldet und ausgeblendet</div>`;
          const bad = found.has(i), ok = checked.has(i), can = phase === "find" ? !bad && !ok : phase === "report" && bad;
          return `<button type="button" class="wc ${bad ? "bad" : ok ? "fine" : ""}" data-w="${i}" ${can ? "" : "disabled"}><b>${esc(c.who)}</b> ${esc(c.t)}${bad ? `<small>${phase === "report" ? "⋮ Antippen zum Melden" : "⚠ " + esc(c.note)}</small>` : ok ? `<small>✓ ${esc(c.note)}</small>` : ""}</button>`;
        };
        const answered = phase === "report" || phase === "done";
        const own = answered && r.sent ? `<div class="wc me"><b>Lena</b> ${esc(r.slots.map((s, i) => s.options[picked[i]].t).join(" "))}</div>` : "";
        const more = answered ? r.after.map((c, i) => `<div class="wc new" style="--i:${i}"><b>${esc(c.who)}</b> ${esc(c.t)}</div>`).join("") : "";
        frame(postBox(r.post.who, r.post.text, r.post.img, r.post.alt),
          `<h2 class="small">💬 Kommentare${phase === "find" ? ` · ${found.size} von ${hate.length} Hass-Kommentaren gefunden` : ""}</h2><div class="wcs">${r.comments.map(row).join("")}${own}${more}</div>
          ${phase === "answer" ? `<p class="goal">${esc(r.ask)}</p>${r.slots.map((s, i) => `<h2 class="small">${esc(s.label)}</h2><div class="row">${s.options.map((o, k) => `<button type="button" class="chip ${picked[i] === k ? "on" : ""}" data-s="${i}" data-k="${k}" aria-pressed="${picked[i] === k}">${esc(o.t)}</button>`).join("")}</div>`).join("")}
            <div class="row"><button class="btn primary" type="button" id="send">${esc(r.send)}</button></div>` : ""}`);
        if (phase === "done") say(esc(r.explain), "daumen", true);
        else say(msg || (phase === "find" ? (ri === 0 && !found.size && !checked.size ? esc(q.intro) : "Tippe auf jeden Kommentar, der Hassrede ist.") : phase === "answer" ? "Wähle in jeder Zeile einen Baustein." : "Jetzt melde die Hass-Kommentare. Tippe sie nacheinander an."), pose || "tipp");
        if (phase === "done" || (phase === "answer" && msg)) reveal($("#msg"));
        if (phase === "report" && !reported.size) reveal(app.querySelector(".wc.bad"), "center");
        app.querySelectorAll("[data-w]").forEach((b) => b.addEventListener("click", () => {
          const i = +b.dataset.w, c = r.comments[i];
          if (phase === "report") {
            reported.add(i);
            if (reported.size === hate.length) { phase = "done"; return show(); }
            return show("Gemeldet! Da ist noch einer.", "tipp");
          }
          if (!c.hate) { checked.add(i); mistakes++; B.oops(); return show(`Das ist keine Hassrede. ${esc(c.note)}`, "denkt"); }
          found.add(i);
          if (found.size === hate.length) { phase = "answer"; return show(`Alle gefunden! ${esc(c.note)}`, "daumen"); }
          show(esc(c.note), "stopp");
        }));
        app.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { picked[+b.dataset.s] = +b.dataset.k; show(); }));
        const s = $("#send"); if (s) s.addEventListener("click", () => {
          if (Object.keys(picked).length < r.slots.length) return show("Es fehlt noch ein Baustein.", "denkt");
          const k = r.slots.findIndex((x, i) => !x.options[picked[i]].ok);
          if (k >= 0) { mistakes++; B.oops(); return show(esc(r.slots[k].options[picked[k]].why), "stopp"); }
          phase = "report"; show(`${r.sent ? "Schau, andere machen mit!" : "Gut gemacht."} Jetzt melde noch die Hass-Kommentare. Tippe sie an.`, "daumen");
        });
      };
      show();
    }

    function render() { return ({ waage, wache })[q.type](); }
    render();
  };
})();
