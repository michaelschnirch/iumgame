// Quest-Typ "route" für E9: Ein Datenpaket Knoten für Knoten durchs Netz schicken.
// Kaputte Router (Glitchi) muss man umgehen. Am Ende kann eine Frage kommen (z. B. Client oder Server?).
(function () {
  const B = (window.BITANIA = window.BITANIA || {});

  // ---------- Logik (ohne Browser testbar) ----------
  const neighbours = (lv, id) => lv.edges.filter((e) => e.includes(id)).map((e) => (e[0] === id ? e[1] : e[0]));

  // Kürzester Weg (Anzahl Sprünge) von from nach to, ohne kaputte Knoten. -1 = kein Weg.
  function shortest(lv) {
    const broken = new Set(lv.broken || []);
    const dist = { [lv.from]: 0 }, queue = [lv.from];
    while (queue.length) {
      const id = queue.shift();
      if (id === lv.to) return dist[id];
      for (const n of neighbours(lv, id)) if (!(n in dist) && !broken.has(n)) { dist[n] = dist[id] + 1; queue.push(n); }
    }
    return -1;
  }

  // Ist path ein gültiger Weg (Nachbarn, nichts doppelt, nichts kaputt, von from nach to)?
  function validPath(lv, path) {
    const broken = new Set(lv.broken || []);
    if (path[0] !== lv.from || path[path.length - 1] !== lv.to) return false;
    if (new Set(path).size !== path.length) return false;
    return path.every((id, i) => !broken.has(id) && (i === 0 || neighbours(lv, path[i - 1]).includes(id)));
  }

  B.net = { neighbours, shortest, validPath };

  // ---------- Zeichnen ----------
  const ICON = {
    client: `<rect x="-20" y="-15" width="40" height="26" rx="4" fill="#fff" stroke="#1F4E79" stroke-width="3"/><rect x="-14" y="-10" width="28" height="16" fill="#cfe2f3"/><rect x="-26" y="11" width="52" height="6" rx="3" fill="#1F4E79"/>`,
    router: `<circle r="20" fill="#fff" stroke="#1F4E79" stroke-width="3"/><g stroke="#1F4E79" stroke-width="3" stroke-linecap="round" fill="none"><path d="M-10 -4 H10 M5 -9 L10 -4 L5 1"/><path d="M10 5 H-10 M-5 0 L-10 5 L-5 10"/></g>`,
    server: `<rect x="-17" y="-24" width="34" height="46" rx="4" fill="#fff" stroke="#1F4E79" stroke-width="3"/><g fill="#1F4E79"><rect x="-11" y="-17" width="22" height="5" rx="2"/><rect x="-11" y="-7" width="22" height="5" rx="2"/><rect x="-11" y="3" width="22" height="5" rx="2"/></g><circle cx="8" cy="15" r="2.5" fill="#2e8b57"/>`
  };
  const BROKEN = `<g class="glitch"><circle r="24" fill="#d8402b" opacity=".15"/><path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="#d8402b" stroke-width="5" stroke-linecap="round"/></g>`;

  B.routeQuest = function (P, q, h) {
    const { app, $, top, bindTop, lena, esc, finishQuest, go, reduce } = h;
    let li = 0, mistakes = 0;

    function level() {
      const lv = q.levels[li];
      const broken = new Set(lv.broken || []);
      const node = (id) => lv.nodes.find((n) => n.id === id);
      let path = [lv.from], sent = false;

      const draw = () => {
        const last = path[path.length - 1];
        const next = sent || last === lv.to ? [] : neighbours(lv, last).filter((n) => !path.includes(n) && !broken.has(n));
        const onPath = (a, b) => path.some((id, i) => i > 0 && ((path[i - 1] === a && id === b) || (path[i - 1] === b && id === a)));
        const edges = lv.edges.map(([a, b]) => {
          const A = node(a), Bn = node(b), cls = onPath(a, b) ? "on" : broken.has(a) || broken.has(b) ? "dead" : "";
          return `<line class="${cls}" x1="${A.x}" y1="${A.y}" x2="${Bn.x}" y2="${Bn.y}"/>`;
        }).join("");
        const nodes = lv.nodes.map((n) => {
          const can = next.includes(n.id), inPath = path.includes(n.id);
          const cls = [n.kind, can ? "can" : "", inPath ? "in" : "", broken.has(n.id) ? "broken" : ""].join(" ");
          const lab = n.label ? `<text y="${n.kind === "server" ? 42 : 38}" text-anchor="middle">${esc(n.label)}</text>` : "";
          return `<g class="nd ${cls}" transform="translate(${n.x},${n.y})" ${can || broken.has(n.id) ? `tabindex="0" role="button" data-n="${n.id}"` : ""} aria-label="${esc(n.label || "Router")}${broken.has(n.id) ? ", kaputt" : can ? ", hierhin schicken" : ""}">
            ${can ? `<circle class="hit" r="38"/><circle class="ring" r="28"/>` : ""}${ICON[n.kind]}${broken.has(n.id) ? BROKEN : ""}${lab}</g>`;
        }).join("");
        return `<svg class="net" viewBox="0 0 ${lv.w || 600} ${lv.h || 360}" role="img" aria-label="Netz mit Routern">${edges}${nodes}<circle id="pkt" r="9" cx="${node(lv.from).x}" cy="${node(lv.from).y}" style="opacity:0"/></svg>`;
      };

      const render = (msg) => {
        const last = path[path.length - 1];
        app.innerHTML = top(P.id) + `<section class="quest route">
          ${B.qpic ? B.qpic(q) : ""}<h1>${esc(q.title)}</h1><p class="sub">Paket ${li + 1} von ${q.levels.length}</p>
          <div class="field"><p class="task">${esc(lv.text)}</p>${draw()}
            <div class="row">${sent ? "" : `<button class="btn" type="button" id="undo" ${path.length < 2 ? "disabled" : ""}>Schritt zurück</button>
              <button class="btn primary" type="button" id="send" ${last === lv.to ? "" : "disabled"}>Paket losschicken</button>`}</div>
            <p class="msg" id="msg" role="status" aria-live="polite"></p></div></section>`;
        bindTop();
        if (msg) say(msg[0], msg[1]);
        else if (!sent) say(li === 0 && path.length === 1 ? esc(q.intro) : last === lv.to ? "Der Weg steht. Schick das Paket los!" : "Tippe den nächsten Knoten an. Er muss mit dem letzten verbunden sein.", "tipp");
        app.querySelectorAll("[data-n]").forEach((g) => {
          const pick = () => {
            const id = g.dataset.n;
            if (broken.has(id)) { mistakes++; B.oops(); return render(["Dieser Router ist kaputt. Glitchi hat ihn lahmgelegt. Such einen anderen Weg!", "stopp"]); }
            path.push(id); render();
          };
          g.addEventListener("click", pick);
          g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
        });
        const u = $("#undo"); if (u) u.addEventListener("click", () => { path.pop(); render(); });
        const s = $("#send"); if (s) s.addEventListener("click", send);
      };

      function send() {
        sent = true;
        const extra = path.length - 1 - shortest(lv);
        mistakes += Math.max(0, extra);
        render(["Das Paket ist unterwegs …", "laptop"]);
        const pts = path.map(node), pkt = $("#pkt");
        pkt.style.opacity = 1;
        const done = () => arrived(extra);
        if (reduce) { pkt.setAttribute("cx", pts[pts.length - 1].x); pkt.setAttribute("cy", pts[pts.length - 1].y); return done(); }
        let seg = 0, t0 = null;
        const step = (t) => {
          if (!t0) t0 = t;
          const k = Math.min(1, (t - t0) / 450), a = pts[seg], b = pts[seg + 1];
          pkt.setAttribute("cx", a.x + (b.x - a.x) * k); pkt.setAttribute("cy", a.y + (b.y - a.y) * k);
          if (k < 1) return requestAnimationFrame(step);
          seg++; t0 = null;
          if (seg < pts.length - 1) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
      }

      function arrived(extra) {
        const head = extra > 0 ? `Angekommen! Es ginge auch mit ${extra === 1 ? "einem Umweg" : extra + " Umwegen"} weniger. ` : "Angekommen, und zwar auf dem kürzesten Weg! ";
        if (!lv.ask) return say(head + esc(lv.explain), "daumen", true);
        say(head + esc(lv.ask.q) + `<span class="row">${lv.ask.options.map((o) => `<button type="button" class="chip" data-a="${esc(o)}">${esc(o)}</button>`).join("")}</span>`, "denkt");
        app.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => {
          if (b.dataset.a !== lv.ask.answer) { mistakes++; B.oops(); b.classList.add("no"); b.disabled = true; return; }
          say(esc(lv.ask.explain), "daumen", true);
        }));
      }

      function say(html, pose, withNext) {
        const last = li === q.levels.length - 1;
        $("#msg").innerHTML = `${lena(pose, "mini")}<span>${html}</span>${withNext ? `<button class="btn primary" type="button" id="next">${last ? "Fertig" : "Nächstes Paket"}</button>` : ""}`;
        if (withNext) $("#next").addEventListener("click", () => {
          if (!last) { li++; return level(); }
          finishQuest(P, q, mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
          go(P.id);
        });
      }

      render();
    }

    level();
  };
})();
