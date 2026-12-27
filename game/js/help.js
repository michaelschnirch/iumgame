// „Lena erklärt“: Hilfe zu jeder Quest als Erklärfilm mit Vorlesen, Probierfrage und Material.
// Die Inhalte stehen in content/help.js. Das Fenster liegt neben #app, der Stand der Quest bleibt also erhalten.
// Es wird nichts gespeichert oder gesendet; Nachschauen kostet keine Sterne.
(function () {
  const B = (window.BITANIA = window.BITANIA || {});
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Kurze Prüfsumme (FNV-1a), damit eine Aufnahme genau zu ihrem Text gehört. Auch in tools/record-help.mjs benutzt.
  B.textKey = (s) => {
    let h = 0x811c9dc5;
    for (const ch of new TextEncoder().encode(s)) { h ^= ch; h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  };

  // ---------- Bilder ----------

  function robo(o) {
    const R = B.robot, m = R.parseMap(o.map);
    const states = R.simulate(m, o.dir, o.program);
    return { svg: R.boardSvg(m, o.dir, { label: "Feld mit Robo" }), states };
  }
  function tile(f, i) {
    const d = ` style="--i:${i}"`;
    if (typeof f === "string") return `<span class="fop"${d} aria-hidden="true">${esc(f)}</span>`;
    if (Array.isArray(f)) return `<span class="ftile ${f[2] || ""}"${d}><span class="fe" aria-hidden="true">${esc(f[0])}</span><span>${esc(f[1])}</span></span>`;
    let pic = "";
    if (f.morse) pic = `<span class="fmorse">${B.codes.MORSE[f.morse].split("").map((c) => `<i class="${c === "." ? "dit" : "dah"}"></i>`).join("")}</span>`;
    else if (f.braille) pic = B.codes.brailleCell(B.codes.BRAILLE[f.braille]);
    else if (f.c39) pic = B.codes.charBars(f.c39);
    else if (f.robo) pic = `<span class="frobo" data-robo="${esc(JSON.stringify(f.robo))}">${robo(f.robo).svg}</span>`;
    else if (f.prog) pic = `<span class="prog ro">${B.robot.programText(f.prog)}</span>`;
    return `<span class="ftile ${f.prog ? "bare" : ""}"${d}>${pic}${f.l ? `<span>${esc(f.l)}</span>` : ""}</span>`;
  }
  B.helpFig = (fig) => `<div class="fig">${fig.map(tile).join("")}</div>`;

  B.helpRoboEnd = (root) => root.querySelectorAll("[data-robo]").forEach((el) => {
    const { states } = robo(JSON.parse(el.dataset.robo)), svg = el.querySelector("svg");
    states.forEach((st) => { B.robot.placeRobo(svg, st, false); B.robot.trail(svg, st); });
  });
  // Robo fährt den Weg in einer Szene ab
  function animateRobo(root, quick) {
    if (quick) return B.helpRoboEnd(root);
    root.querySelectorAll("[data-robo]").forEach((el) => {
      const { states } = robo(JSON.parse(el.dataset.robo)), svg = el.querySelector("svg");
      let i = 1;
      const step = () => {
        if (!svg.isConnected || i >= states.length) return;
        B.robot.placeRobo(svg, states[i], true); B.robot.trail(svg, states[i]); i++;
        setTimeout(step, 900);
      };
      setTimeout(step, 900);
    });
  }

  // ---------- Erklärung als normaler Text (Übersicht und Ausdruck) ----------
  B.helpLinkList = (h) => {
    if (B.helpConfig && B.helpConfig.links === false) return "";
    const l = (h.more || []).map((k) => B.helpLinks[k]);
    return l.length ? `<ul class="hlinks">${l.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(x.kind)}</b> ${esc(x.t)} <small>${esc(x.by)} ↗</small></a></li>`).join("")}</ul>` : "";
  };

  if (typeof document === "undefined" || !document.createElement) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lena = (pose, cls) => `<img class="lena ${cls || ""}" src="assets/lena/${pose}.webp" alt="">`;

  // ---------- Vorlesen ----------
  // Zuerst Lenas aufgenommene Stimme, sonst die deutsche Stimme des Geräts. Gibt es keine, läuft der Film still weiter.
  B.speech = (function () {
    let token = 0, audio = null, btn = null;
    const label = (on) => { if (btn && btn.isConnected) { btn.textContent = on ? "■ Stopp" : "Vorlesen"; btn.setAttribute("aria-pressed", on); } };
    const canSpeak = () => {
      if (!("speechSynthesis" in window)) return false;
      const v = speechSynthesis.getVoices();
      return v.length > 0; 
    };
    const german = () => speechSynthesis.getVoices().find((v) => /^de([-_]|$)/i.test(v.lang));
    if ("speechSynthesis" in window) speechSynthesis.getVoices();
    function stop() {
      token++;
      if (audio) { audio.pause(); audio = null; }
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      label(false); btn = null;
    }
    // done(ok): ok = false, wenn nichts zu hören war
    function say(text, done) {
      stop();
      const my = token;
      const end = (ok) => { if (my === token && done) { const d = done; done = null; d(ok); } };
      const device = () => {
        if (my !== token) return;
        if (!canSpeak() || !german()) return end(false);
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "de-DE"; u.rate = 0.95; u.voice = german();
        u.onend = () => end(true); u.onerror = () => end(false);
        speechSynthesis.speak(u);
      };
      const file = (B.helpAudio || {})[B.textKey(text)];
      if (!file) return device();
      const a = (audio = new Audio("assets/audio/" + file));
      a.onended = () => end(true);
      let failed = false;
      const fail = () => { if (!failed && my === token) { failed = true; audio = null; device(); } };
      a.onerror = fail;
      a.play().catch(fail);
    }
    function toggle(text, b) {
      if (btn === b) return stop();
      stop();
      const my = b;
      btn = b;
      const over = (ok) => {
        if (btn !== my) return;
        label(false); btn = null;
        if (!ok && my.isConnected) my.textContent = "Keine deutsche Stimme auf diesem Gerät";
      };
      // say() ruft stop() auf und setzt btn zurück, darum danach noch einmal setzen
      say(text, (ok) => setTimeout(over, 0, ok));
      btn = b; label(true);
    }
    window.addEventListener("pagehide", stop);
    return { say, stop, toggle, recorded: (t) => !!(B.helpAudio || {})[B.textKey(t)] };
  })();

  // ---------- Hilfefenster (nur im Spiel, nicht auf erklaerungen.html) ----------
  if (document.querySelector("main.expl")) return;
  const fab = document.createElement("button");
  fab.type = "button"; fab.className = "hfab"; fab.hidden = true;
  fab.setAttribute("aria-haspopup", "dialog");
  fab.innerHTML = `${lena("tipp")}<span class="hfab-t">Lena erklärt</span>`;
  const dlg = document.createElement("dialog");
  dlg.className = "help"; dlg.setAttribute("aria-labelledby", "htitle");
  document.body.append(fab, dlg);

  let q = null, h = null, si = 0, tab = "film", playing = false, sound = true, silent = false, timer = 0, slips = 0;
  const TABS = [["film", "🎬 Erklärfilm"], ["check", "🧩 Probier mal"], ["more", "📚 Mehr dazu"]];

  function pause() { playing = false; clearTimeout(timer); B.speech.stop(); }

  // Eine Szene: Bild, Text, Bedienung. Läuft wie ein Film, lässt sich aber auch von Hand blättern.
  function film() {
    const s = h.scenes[si], last = si === h.scenes.length - 1;
    return `<div class="scene-card" data-pose="${si}">
        ${B.helpFig(s.fig)}
        <div class="hsay">${lena(["denkt", "tipp", "daumen"][si] || "tipp")}<p id="hline" aria-live="polite">${esc(s.t)}</p></div>
        <div class="hprog" aria-hidden="true">${h.scenes.map((_, i) => `<i class="${i < si ? "past" : i === si ? "now" : ""}"></i>`).join("")}</div>
      </div>
      <div class="row hctl">
        <button type="button" class="btn" data-h="prev" ${si === 0 ? "disabled" : ""}>← Zurück</button>
        <button type="button" class="btn primary" data-h="play">${playing ? "⏸ Pause" : last ? "↺ Noch einmal" : si === 0 ? "▶ Film abspielen" : "▶ Weiterspielen"}</button>
        <button type="button" class="btn" data-h="next">${last ? "Probieren →" : "Weiter →"}</button>
        <button type="button" class="btn ghost small" data-h="sound" aria-pressed="${sound}">${sound ? "🔊 Ton an" : "🔇 Ton aus"}</button>
      </div>${silent && sound ? `<p class="note">Dieses Gerät hat keine deutsche Stimme. Lies den Text einfach mit.</p>` : ""}`;
  }
  function check() {
    const c = h.check;
    return `<div class="hcheck"><h3>${esc(c.q)}</h3>${c.fig ? B.helpFig(c.fig) : ""}
      <div class="row">${c.o.map((o, i) => `<button type="button" class="chip" data-c="${i}">${esc(o)}</button>`).join("")}</div>
      <p class="msg" id="hmsg" role="status" aria-live="polite">${lena("denkt", "mini")}<span>Nur zum Üben. Hier gibt es keine Punkte.</span></p>
      <div class="row"><button type="button" class="btn small" data-h="readcheck">Vorlesen</button></div></div>`;
  }
  function more() {
    const links = B.helpLinkList(h);
    return `<h3>Schwierige Wörter</h3><dl class="hwords">${h.words.map(([w, d]) => `<div><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>
      <p><a class="btn small" href="erklaerungen.html#${q.id}" target="_blank" rel="noopener">🖨 Spickzettel zum Lesen und Drucken</a></p>
      ${links ? `<h3>Weiter forschen</h3><p class="note">Diese Seiten gehören nicht zu Bitania. Frag in der Schule zuerst deine Lehrkraft.</p>${links}` : ""}`;
  }

  function render(focus) {
    dlg.innerHTML = `<div class="hhead"><div><small>Lena erklärt</small><h2 id="htitle">${esc(h.title)}</h2></div>
        <button type="button" class="btn small" data-h="close" aria-label="Erklärung schließen">✕ Schließen</button></div>
      <div class="htabs" role="group" aria-label="Was möchtest du?">${TABS.map(([k, t]) => `<button type="button" class="chip ${tab === k ? "on" : ""}" data-tab="${k}" aria-pressed="${tab === k}">${t}</button>`).join("")}</div>
      <div class="hbody">${tab === "film" ? film() : tab === "check" ? check() : more()}</div>
      <div class="hfoot"><button type="button" class="btn wide" data-h="close">Zurück zur Aufgabe</button><small>Deine Aufgabe bleibt, wie sie ist. Nachschauen kostet keine Sterne.</small></div>`;
    if (tab === "film") animateRobo(dlg, reduce);
    const f = focus && dlg.querySelector(focus);
    if (f && !f.disabled) f.focus({ preventScroll: true });
  }

  // Szene abspielen: vorlesen (oder Lesezeit abwarten), dann weiter
  function playScene() {
    const t = h.scenes[si].t, my = si;
    const readTime = Math.max(4000, t.length * 75);
    const nextScene = () => {
      if (!playing || my !== si || !dlg.open) return;
      if (si === h.scenes.length - 1) { playing = false; return render("[data-h=play]"); }
      const a = document.activeElement, keep = a && dlg.contains(a) && a.dataset.h;
      si++; render(`[data-h=${keep || "play"}]`); playScene();
    };
    clearTimeout(timer);
    if (!sound) { timer = setTimeout(nextScene, readTime); return; }
    B.speech.say(t, (ok) => {
      if (!playing || my !== si) return;
      if (silent !== !ok) { silent = !ok; render("[data-h=play]"); }
      clearTimeout(timer); timer = setTimeout(nextScene, ok ? 700 : readTime);
    });
  }

  function open() {
    if (!h) return;
    si = 0; tab = "film"; offer(false); slips = 0;
    B.speech.stop();
    render();
    dlg.showModal();
    const p = dlg.querySelector("[data-h=play]"); if (p) p.focus();
  }
  function close() { pause(); if (dlg.open) dlg.close(); }

  dlg.addEventListener("close", () => { pause(); if (!fab.hidden) fab.focus({ preventScroll: true }); });
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) return close(); // Klick neben das Fenster
    const t = e.target.closest("[data-tab]");
    if (t) { pause(); tab = t.dataset.tab; return render(`[data-tab=${tab}]`); }
    const c = e.target.closest("[data-c]");
    if (c) {
      const i = +c.dataset.c, ok = i === h.check.a;
      B.speech.stop();
      dlg.querySelectorAll("[data-c]").forEach((b) => { if (ok) b.disabled = true; });
      c.classList.add(ok ? "ok" : "no"); if (!ok) c.disabled = true;
      dlg.querySelector("#hmsg").innerHTML = `${lena(ok ? "daumen" : "denkt", "mini")}<span>${ok ? "Genau! " + esc(h.check.why) : "Noch nicht. Überleg noch einmal oder schau den Film an."}</span>`;
      return;
    }
    const b = e.target.closest("[data-h]");
    if (!b) return;
    const act = b.dataset.h;
    if (act === "close") return close();
    if (act === "prev") { pause(); si--; return render(si ? "[data-h=prev]" : "[data-h=play]"); }
    if (act === "next") { pause(); if (si === h.scenes.length - 1) { tab = "check"; return render("[data-tab=check]"); } si++; return render("[data-h=next]"); }
    if (act === "sound") { sound = !sound; const was = playing; pause(); playing = was; render("[data-h=sound]"); if (was) playScene(); return; }
    if (act === "readcheck") return B.speech.toggle(`${h.check.q} ${h.check.o.map((o, i) => `Antwort ${i + 1}: ${o}.`).join(" ")}`, b);
    if (act === "play") {
      if (playing) { pause(); return render("[data-h=play]"); }
      if (si === h.scenes.length - 1) si = 0;
      playing = true; render("[data-h=play]"); playScene();
    }
  });
  fab.addEventListener("click", open);

  // Nach zwei Fehlern bietet Lena die Erklärung von sich aus an. Sie drängt sich nicht auf: nur der Knopf ändert sich.
  function offer(on) {
    fab.classList.toggle("offer", on);
    fab.querySelector(".hfab-t").textContent = on ? "Soll ich es dir erklären?" : "Lena erklärt";
  }
  B.oops = () => { slips++; if (slips === 2) offer(true); };
  B.helpUi = {
    enter(quest) {
      q = quest; h = B.help[q.id] || null; slips = 0; offer(false);
      fab.hidden = !h; document.body.classList.toggle("has-help", !!h);
    },
    leave() { if (dlg.open) close(); q = h = null; fab.hidden = true; document.body.classList.remove("has-help"); }
  };
})();
