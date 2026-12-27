// Bitania – Spielablauf: Anmeldung, Inselkarte, Ort, Quests.
// Zwei Betriebsarten:
//  - Server (Seite liegt unter /spiel/): Anmeldung per IServ/SSO, Spielstand auf dem Schulserver.
//    Im Browser wird nichts dauerhaft gespeichert (wichtig an geteilten Schul-PCs).
//  - Ohne Server (Datei, Vorschau): Spielname wählen, Spielstand nur in diesem Browser.
(function () {
  const B = window.BITANIA;
  const R = B.robot;
  const KEY = "bitania.v1";
  const $ = (s) => document.querySelector(s);
  const app = $("#app");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lena = (pose, cls) => `<img class="lena ${cls || ""}" src="assets/lena/${pose}.webp" alt="Lena">`;
  // Kopfbild einer Quest (q.pic), rein schmückend: Der Text daneben sagt dasselbe.
  B.qpic = (q) => (q.pic ? `<img class="qpic" src="${esc(q.pic)}" alt="">` : "");
  const stars = (n) => `<span class="stars" aria-label="${n} von 3 Sternen">${"★".repeat(n)}${"☆".repeat(3 - n)}</span>`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Spielstand ----------
  const SERVER = /\/spiel(\/|\/index\.html)?$/.test(location.pathname);
  const API = "../api/";
  let me = null;        // Antwort von /api/me (nur im Server-Betrieb)
  let unsaved = [];     // Ergebnisse, die der Server noch nicht bestätigt hat
  let state = SERVER ? { player: null, q: {} } : load();
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { player: null, q: {} }; }
    catch (e) { return { player: null, q: {} }; }
  }
  function save() {
    if (SERVER) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ohne Speicher weiterspielen */ }
  }
  function questById(id) {
    const unit = B[id.split("-")[0]];
    return unit && unit.quests ? unit.quests.find((q) => q.id === id) : null;
  }
  // Im Server-Betrieb steht der Lösungslink nicht im Fuß; Lehrkräfte finden ihn oben in der Leiste.
  if (SERVER) { const l = document.getElementById("sollink"); if (l) l.remove(); }
  async function boot() {
    app.innerHTML = `<section class="login"><div class="login-card">${lena("winkt", "big")}<div><h1>Bitania</h1><p class="sub">Einen Moment …</p></div></div></section>`;
    try {
      const r = await fetch(API + "me", { credentials: "same-origin", headers: { Accept: "application/json" }, cache: "no-store" });
      me = await r.json();
    } catch (e) {
      me = { offline: true };
    }
    state = { player: me && me.loggedIn ? me.name : null, q: {} };
    if (me && me.loggedIn) {
      Object.keys(me.progress || {}).forEach((id) => {
        const q = questById(id);
        if (!q) return;
        const s = qs(id), n = me.progress[id].stars;
        s.done = true; s.stars = n;
        (q.levels || []).forEach((_, i) => { s.lv[i] = n; });
      });
      // Die Lehrkraft schaltet Orte frei; alles andere bleibt auf der Karte gesperrt.
      if (Array.isArray(me.unlocked)) {
        B.places.forEach((p) => { if (p.status === "play" && !me.unlocked.includes(p.id)) p.status = "locked"; });
      }
    }
    route();
  }
  async function sendProgress(id, n) {
    try {
      const r = await fetch(API + "progress/" + encodeURIComponent(id), {
        method: "PUT", credentials: "same-origin",
        headers: { "Content-Type": "application/json", "X-Requested-With": "bitania" },
        body: JSON.stringify({ stars: n })
      });
      if (r.status === 401) { me = { loggedIn: false, loginUrl: "../login", loginLabel: "Neu anmelden" }; return false; }
      return r.ok;
    } catch (e) { return false; }
  }
  async function syncProgress() {
    const todo = unsaved; unsaved = [];
    for (const [id, n] of todo) if (!(await sendProgress(id, n))) unsaved.push([id, n]);
    const w = $("#unsaved");
    if (w) w.hidden = unsaved.length === 0;
  }
  function logout() {
    if (!SERVER || !me || !me.loggedIn) { state.player = null; save(); go(""); route(); return; }
    const f = document.createElement("form");
    f.method = "post"; f.action = me.logoutUrl;
    f.innerHTML = `<input type="hidden" name="_csrf_token" value="${esc(me.logoutToken)}">`;
    document.body.appendChild(f); f.submit();
  }
  const qs = (id) => (state.q[id] = state.q[id] || { lv: {}, done: false, stars: 0 });
  // Bonus-Quests (optional: true) sind freiwillig und zählen nicht für den Stempel.
  const placeDone = (p) => p.quests.every((q) => q.optional || qs(q.id).done);

  // ---------- Vorlesen ----------
  // Sprechen und Anhalten: js/help.js (B.speech)
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-say]");
    if (b) B.speech.toggle(b.closest("[data-text]").dataset.text, b);
  });
  const sayBtn = `<button class="say" type="button" data-say>Vorlesen</button>`;
  const bubble = (text, pose) => `<div class="talk">${lena(pose)}<div class="bubble" data-text="${esc(text)}"><p>${esc(text)}</p>${sayBtn}</div></div>`;

  // ---------- Router ----------
  function go(hash) { location.hash = hash; }
  window.addEventListener("hashchange", route);
  function route() {
    window.scrollTo(0, 0);
    B.speech.stop();
    B.helpUi.leave();
    const h = location.hash.slice(1);
    if (!state.player) return login();
    if (!h || h === "karte") return map();
    const m = h.match(/^(e\d+)(?:-(q\d))?$/);
    const open = (id) => B.places.some((p) => p.id === id && p.status === "play");
    if (m && B[m[1]] && open(m[1])) return m[2] ? quest(B[m[1]], B[m[1]].id + "-" + m[2]) : place(B[m[1]]);
    map();
  }

  // ---------- Anmeldung ----------
  const ANIMALS = ["Fuchs", "Eule", "Otter", "Luchs", "Igel", "Dachs", "Biber", "Falke", "Panda", "Koala", "Wal", "Gecko"];
  function login() {
    if (SERVER) return serverLogin();
    app.innerHTML = `<section class="login">
      <div class="login-card">
        ${lena("winkt", "big")}
        <div>
          <h1>Bitania</h1>
          <p class="sub">Lenas Inselabenteuer</p>
          <button class="btn primary wide" id="sso" type="button">Mit IServ anmelden</button>
          <p class="proto">Prototyp: Die IServ-Anmeldung kommt mit dem Spielserver. Wähle bis dahin einen Spielnamen. Dein Spielstand bleibt nur in diesem Browser.</p>
          <div class="animals">${ANIMALS.map((a) => `<button class="chip" type="button" data-a="${a}">${a}</button>`).join("")}</div>
        </div>
      </div></section>`;
    $("#sso").addEventListener("click", () => $(".animals").classList.add("pulse"));
    app.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => {
      state.player = b.dataset.a + "-" + String(Math.floor(Math.random() * 90) + 10);
      save(); go("karte"); route();
    }));
  }

  function serverLogin() {
    const offline = !me || me.offline || !me.loginUrl;
    app.innerHTML = `<section class="login">
      <div class="login-card">
        ${lena(offline ? "denkt" : "winkt", "big")}
        <div>
          <h1>Bitania</h1>
          <p class="sub">Lenas Inselabenteuer</p>
          ${offline
            ? `<p>Der Spielserver ist gerade nicht erreichbar. Versuche es gleich noch einmal.</p><button class="btn primary wide" id="retry" type="button">Noch einmal versuchen</button>`
            : `<a class="btn primary wide" href="${esc(me.loginUrl)}">${esc(me.loginLabel || "Anmelden")}</a>
               <p class="proto">Melde dich mit deinem Schulkonto an. Dann wird dein Spielstand gespeichert.</p>`}
        </div>
      </div></section>`;
    const r = $("#retry");
    if (r) r.addEventListener("click", boot);
  }

  // ---------- Kopfzeile ----------
  // Lösungen: im Server-Betrieb nur für Lehrkräfte, ohne Server nur mit eingeschalteter Lehrkraft-Vorschau (loesungen.html).
  const teacherMode = () => {
    if (SERVER) return !!(me && me.teacher);
    try { return localStorage.getItem("bitania.teacherPreview") === "1"; } catch (e) { return false; }
  };
  function top(back) {
    const qm = location.hash.match(/^#(e\d+-q\d)$/);
    const sol = teacherMode() ? `<a class="btn ghost small" href="loesungen.html#${qm ? qm[1] : (location.hash.slice(1) || "")}" target="_blank" rel="noopener">Lösung</a>` : "";
    const stamps = B.places.filter((p) => B[p.id] && placeDone(B[p.id])).length;
    return `<header class="bar">${back ? `<a class="btn ghost" href="#${back}">← Zurück</a>` : `<b class="logo">Bitania</b>`}
      <span class="who">${esc(state.player)} · Stempel ${stamps}/10<span id="unsaved" class="unsaved" ${unsaved.length ? "" : "hidden"}> · ⚠ noch nicht gespeichert</span></span>
      ${sol}${SERVER && me && me.teacher ? `<a class="btn ghost small" href="lehrkraft.html">Lehrkräfte</a>` : ""}
      <button class="btn ghost small" id="out" type="button">Abmelden</button></header>`;
  }
  function bindTop() {
    const o = $("#out");
    if (o) o.addEventListener("click", logout);
  }

  // ---------- Inselkarte ----------
  // Hintergrund ist das gemalte Kartenbild (assets/karte.webp, Datei 2048 x 1152, Koordinaten 1024 x 576).
  // Darüber liegen nur klickbare Flächen, Schilder, Stempel, Schlösser und das Startschild.
  const MAP_W = 1024, MAP_H = 576;

  const mobileMap = matchMedia("(max-width: 700px)");
  let mapIsland = null;
  mobileMap.addEventListener("change", () => { if (/^(#|#karte)?$/.test(location.hash)) route(); });

  function map() {
    const playable = B.places.filter((p) => p.status === "play" && B[p.id]);
    const next = playable.find((p) => !placeDone(B[p.id]));
    const started = playable.some((p) => B[p.id].quests.some((q) => qs(q.id).done));
    if (!mapIsland) mapIsland = next ? next.island : 6;

    const pins = B.places.map((p) => {
      const done = B[p.id] && placeDone(B[p.id]);
      const open = p.status === "play";
      const cls = done ? "done" : p.status;
      const col = p.island === 5 ? "#1F4E79" : "#2f8a7d";
      const label = p.short || p.name;
      const w = label.length * 8.6 + 20;
      const r = p.r || 45;
      const isNext = next && next.id === p.id;
      const state = done ? "erledigt" : open ? (isNext ? (started ? "als Nächstes dran" : "hier starten") : "spielbar") : "noch gesperrt";
      // Kennzeichen: Stempel mit Häkchen (erledigt), Schloss (gesperrt), sonst die Nummer.
      const mark = done
        ? `<g class="stamp-mk" transform="rotate(-12)"><circle r="15" fill="#fff" stroke="#2e8b57" stroke-width="3"/><circle r="11" fill="none" stroke="#2e8b57" stroke-width="1.5" stroke-dasharray="3 2"/><path d="M-6 0 L-1.5 5 L7 -5" fill="none" stroke="#2e8b57" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`
        : !open
          ? `<circle r="15" fill="#fff" stroke="${col}" stroke-width="3"/><g fill="${col}"><rect x="-6" y="-2" width="12" height="9" rx="2"/><path d="M-4 -2 v-3.5 a4 4 0 0 1 8 0 v3.5" fill="none" stroke="${col}" stroke-width="2.2"/></g>`
          : `<circle r="15" fill="#fff" stroke="${col}" stroke-width="3"/><text y="5" text-anchor="middle" font-size="13" fill="${col}">E${p.n}</text>`;
      const k = Math.round(r * 0.72);
      // Startschild über dem Gebäude, bei Gebäuden am oberen Bildrand rechts daneben.
      const top = p.y - r - 34 > 0;
      const flagText = started ? "Weiter hier" : "Hier starten";
      const flag = !isNext ? "" : top
        ? `<g transform="translate(0,${-r - 4})"><g class="startflag"><rect x="-58" y="-26" width="116" height="28" rx="14" fill="#F5B921" stroke="#14202b" stroke-opacity=".3" stroke-width="2"/><text y="-7" text-anchor="middle" font-size="15" fill="#14202b">${flagText}</text><path d="M-7 2 L0 11 L7 2Z" fill="#F5B921"/></g></g>`
        : `<g transform="translate(${r + 4},0)"><g class="startflag side"><rect x="12" y="-14" width="116" height="28" rx="14" fill="#F5B921" stroke="#14202b" stroke-opacity=".3" stroke-width="2"/><text x="70" y="5" text-anchor="middle" font-size="15" fill="#14202b">${flagText}</text><path d="M13 -7 L2 0 L13 7Z" fill="#F5B921"/></g></g>`;
      return `<g class="pin ${cls}${isNext ? " next" : ""}" ${open ? `tabindex="0" role="link" data-go="${p.id}"` : ""} aria-label="E${p.n} ${esc(p.name)}, ${state}" transform="translate(${p.x},${p.y})">
        ${isNext ? `<circle class="halo" r="${r + 6}" fill="#F5B921" opacity=".3"/>` : ""}
        <circle class="hit" r="${r}"/>
        ${!open && !done ? `<circle r="${r}" fill="#14202b" opacity=".22"/>` : ""}
        <g transform="translate(${k},${-k})">${mark}</g>
        <rect x="${-w / 2}" y="${r - 12}" width="${w}" height="22" rx="11" fill="#14202b" opacity=".8"/>
        <text y="${r + 4}" text-anchor="middle" font-size="14" fill="#fff" class="lbl">${esc(label)}</text>
        ${flag}</g>`;
    }).join("");

    const mobile = mobileMap.matches;
    app.innerHTML = top() + `<section class="mapwrap">
      ${bubble(next ? (started ? `Weiter geht's! Als Nächstes wartet ${next.name} auf dich.` : `Willkommen auf Bitania! Glitchi, der kleine Kobold, hat auf der ${next.island === 5 ? "Westinsel" : "Ostinsel"} alles durcheinandergebracht. Fang beim gelben Schild an: ${next.name}!`) : "Alle freigeschalteten Orte sind repariert. Super gemacht!", "winkt")}
      ${mobile ? `<div class="isl-switch" role="group" aria-label="Insel wählen">
        <button type="button" class="chip ${mapIsland === 6 ? "on" : ""}" data-isl="6" aria-pressed="${mapIsland === 6}">Ostinsel · Kl. 6</button>
        <button type="button" class="chip ${mapIsland === 5 ? "on" : ""}" data-isl="5" aria-pressed="${mapIsland === 5}">Westinsel · Kl. 5</button></div>` : ""}
      <div class="map${mobile ? " one" : ""}">${islandSvg(pins, mobile ? mapIsland : 0)}</div>
    </section>`;
    bindTop();
    app.querySelectorAll("[data-isl]").forEach((b) => b.addEventListener("click", () => { mapIsland = +b.dataset.isl; map(); }));
    app.querySelectorAll("[data-go]").forEach((g) => {
      g.addEventListener("click", () => go(g.dataset.go));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(g.dataset.go); } });
    });
  }

  function islandSvg(pins, island) {
    // Handy: nur eine Insel. Ostinsel rechts der Brückenmitte, Westinsel links davon.
    const vb = island === 6 ? `560 0 ${MAP_W - 560} ${MAP_H}` : island === 5 ? `0 0 560 ${MAP_H}` : `0 0 ${MAP_W} ${MAP_H}`;
    return `<svg viewBox="${vb}" role="img" aria-label="Inselkarte: Westinsel Klasse 5, Ostinsel Klasse 6">
      <image href="assets/karte.webp" width="${MAP_W}" height="${MAP_H}" preserveAspectRatio="xMidYMid slice"/>
      ${island ? "" : `<g class="isl"><rect x="170" y="532" width="220" height="32" rx="16"/><text x="280" y="555" text-anchor="middle">Westinsel · Klasse 5</text>
      <rect x="690" y="532" width="220" height="32" rx="16"/><text x="800" y="555" text-anchor="middle">Ostinsel · Klasse 6</text></g>`}
      ${pins}</svg>`;
  }

  // ---------- Ort ----------
  function place(P) {
    const meta = B.places.find((p) => p.id === P.id);
    const done = placeDone(P);
    app.innerHTML = top("karte") + `<section class="place">
      <h1>E${meta.n} ${esc(meta.name)}</h1><p class="sub">${esc(meta.unit)}</p>
      ${P.scene ? `<img class="scene" src="${esc(P.scene)}" alt="${esc(P.sceneAlt || "")}">` : ""}
      ${bubble(P.teaser, "denkt")}
      <div class="quests">${P.quests.map((q, i) => {
        const s = qs(q.id);
        const open = q.optional ? done : i === 0 || qs(P.quests[i - 1].id).done;
        return `<a class="qcard ${open ? "" : "locked"}${q.optional ? " bonus" : ""}" ${open ? `href="#${q.id}"` : `aria-disabled="true"`}>
          <span class="qn">${q.optional ? "★" : i + 1}</span><span><b>${q.optional ? "Bonus: " : ""}${esc(q.title)}</b><small>${open ? esc(q.intro) : q.optional ? "Freiwillig für Profis. Erst alle anderen Quests lösen." : "Erst die Quest davor lösen."}</small></span>
          ${s.done ? stars(s.stars) : open ? `<span class="go">Los</span>` : ""}</a>`;
      }).join("")}</div>
      ${done ? `<div class="merke" data-text="${esc(P.merksatz)}"><div class="stamp">Repariert!</div><div><h2>Merke</h2><p>${esc(P.merksatz)}</p>${sayBtn}</div>${lena("daumen")}</div>` : ""}
    </section>`;
    bindTop();
  }

  // ---------- Quests ----------
  function quest(P, id) {
    const q = P.quests.find((x) => x.id === id);
    if (!q) return place(P);
    B.helpUi.enter(q);
    if (q.type === "robot") return robotQuest(P, q);
    if (q.type === "predict") return predictQuest(P, q);
    if (q.type === "codes") return B.codesQuest(P, q, { app, $, top, bindTop, lena, esc, stars, finishQuest, go, reduce });
    if (q.type === "assign" || q.type === "spot") return B.feedQuest(P, q, { app, $, top, bindTop, lena, esc, finishQuest, go });
    if (q.type === "build" || q.type === "pick") return B.stageQuest(P, q, { app, $, top, bindTop, lena, esc, finishQuest, go });
    if (q.type === "search" || q.type === "format" || q.type === "chat") return B.westQuest(P, q, { app, $, top, bindTop, lena, esc, finishQuest, go });
    if (["tresor", "lupe", "fehler", "trail", "rewrite"].includes(q.type)) return B.west2Quest(P, q, { app, $, top, bindTop, lena, esc, finishQuest, go });
    if (q.type === "waage" || q.type === "wache") return B.socialQuest(P, q, { app, $, top, bindTop, lena, esc, finishQuest, go });
    if (q.type === "route") return B.routeQuest(P, q, { app, $, top, bindTop, lena, esc, finishQuest, go, reduce });
  }

  function finishQuest(P, q, starsN) {
    const s = qs(q.id);
    s.done = true; s.stars = Math.max(s.stars, starsN); save();
    if (SERVER && me && me.loggedIn) { unsaved.push([q.id, s.stars]); syncProgress(); }
  }

  // Quest-Typ "robot": Programm aus Blöcken bauen und ausführen
  function robotQuest(P, q) {
    const s = qs(q.id);
    let li = 0;
    while (li < q.levels.length - 1 && s.lv[li] !== undefined) li++;
    let program = [], target = "", fails = 0, running = false;

    function render() {
      const L = q.levels[li], m = (L.maps || [L.map]).map(R.parseMap);
      app.innerHTML = top(P.id) + `<section class="quest">
        <h1>${esc(q.title)}</h1>
        <div class="dots">${q.levels.map((_, i) => `<button type="button" class="dot ${i === li ? "on" : ""} ${s.lv[i] !== undefined ? "ok" : ""}" data-l="${i}" ${i > 0 && s.lv[i - 1] === undefined ? "disabled" : ""}>Level ${i + 1}</button>`).join("")}</div>
        <div class="play">
          <div class="field">${m.length > 1 ? `<div class="boards">${m.map((x, k) => `<figure>${R.boardSvg(x, L.dir, { label: `Spielfeld ${"AB"[k]} mit Robo` })}<figcaption>Feld ${"AB"[k]}</figcaption></figure>`).join("")}</div>` : R.boardSvg(m[0], L.dir)}<p class="msg" id="msg" role="status" aria-live="polite">${esc(q.intro)}</p></div>
          <div class="editor">
            <div class="pal" aria-label="Befehle">${q.palette.map((c) => `<button type="button" class="blk ${c}${c === "wiederhole" ? " loop" : c === "falls" ? " if" : ""}" data-add="${c}">${c === "wiederhole" ? "wiederhole n mal" : c === "falls" ? "falls … sonst" : c}</button>`).join("")}</div>
            <div class="prog ${target === "" ? "target" : ""}" id="prog"><div class="ph">Programm${q.palette.includes("falls") ? " (tippe in ein Fach von wiederhole, dann oder sonst, um dort hineinzulegen)" : q.palette.includes("wiederhole") ? " (tippe in das Fach von wiederhole, um hineinzulegen; tippe auf den Rand, um wieder unten anzuhängen)" : ""}</div>${progHtml()}</div>
            <div class="count">Blöcke: ${R.countBlocks(program)} · Lena schafft es mit ${L.best}</div>
            <div class="row"><button class="btn primary" id="run" type="button">▶ Start</button><button class="btn" id="clear" type="button">Alles löschen</button><button class="btn ghost" id="hint" type="button">Lena fragen</button></div>
          </div>
        </div></section>`;
      bindTop();
      bind(m, L);
    }

    // Programm als Baum. Ein "Behälter" ist eine Liste von Blöcken; sein Pfad ist z. B. "" (Hauptprogramm),
    // "0.2" (Inhalt von wiederhole an Stelle 0), "1.2"/"1.3" (dann/sonst von falls an Stelle 1).
    const listAt = (path) => {
      if (!path) return program;
      const k = path.split(".").map(Number);
      let l = program;
      for (let i = 0; i < k.length; i += 2) l = l[k[i]][k[i + 1]];
      return l;
    };
    const join = (path, ...k) => (path ? path + "." : "") + k.join(".");
    const maxN = q.maxN || 12;
    const CONDS = ["vorne", "rechts", "links"];

    function listHtml(list, path) {
      const sel = target === path ? " sel" : "";
      const items = list.map((c, i) => blockHtml(c, join(path, i))).join("");
      if (!path) return items || `<div class="empty">Noch leer. Tippe oben auf einen Befehl.</div>`;
      return `<div class="inner${sel}" data-sel="${path}">${items || `<div class="empty">hier hineinlegen</div>`}</div>`;
    }

    function blockHtml(c, bp) {
      const x = `<button type="button" class="x" data-del="${bp}" aria-label="Block löschen">×</button>`;
      if (c[0] === "wiederhole") {
        return `<div class="blk loop">
          <div class="lh"><b>wiederhole</b><button type="button" class="num" data-n="${bp}" data-d="-1" aria-label="weniger">−</button><b>${c[1]}</b><button type="button" class="num" data-n="${bp}" data-d="1" aria-label="mehr">+</button><b>mal</b>${x}</div>
          ${listHtml(c[2], join(bp, 2))}</div>`;
      }
      if (c[0] === "falls") {
        return `<div class="blk if">
          <div class="lh"><b>falls</b><button type="button" class="cond" data-c="${bp}" aria-label="Bedingung wechseln: ${R.COND[c[1]]}">${R.COND[c[1]]} ⟳</button>${x}</div>
          ${listHtml(c[2], join(bp, 2))}<div class="lh"><b>sonst</b></div>${listHtml(c[3], join(bp, 3))}</div>`;
      }
      return `<div class="blk ${c[0]}">${c[0]}${x}</div>`;
    }
    const progHtml = () => listHtml(program, "");

    function bind(m, L) {
      app.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => { li = +b.dataset.l; program = []; target = ""; fails = 0; render(); }));
      app.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => {
        if (running) return;
        const c = b.dataset.add, list = listAt(target), i = list.length;
        if (c === "wiederhole") { list.push(["wiederhole", 3, []]); target = join(target, i, 2); }
        else if (c === "falls") { list.push(["falls", "vorne", [], []]); target = join(target, i, 2); }
        else list.push([c]);
        render();
      }));
      app.querySelectorAll("[data-sel]").forEach((b) => b.addEventListener("click", (e) => {
        if (e.target.closest("button") || e.target.closest("[data-sel]") !== b) return;
        target = target === b.dataset.sel ? "" : b.dataset.sel; render();
      }));
      $("#prog").addEventListener("click", (e) => { if (e.target.id === "prog" || e.target.classList.contains("ph")) { target = ""; render(); } });
      const blockAt = (bp) => { const k = bp.split("."); const i = +k.pop(); return [listAt(k.join(".")), i, k.join(".")]; };
      app.querySelectorAll("[data-n]").forEach((b) => b.addEventListener("click", () => {
        const [l, i] = blockAt(b.dataset.n); l[i][1] = Math.min(maxN, Math.max(2, l[i][1] + +b.dataset.d)); render();
      }));
      app.querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => {
        const [l, i] = blockAt(b.dataset.c); l[i][1] = CONDS[(CONDS.indexOf(l[i][1]) + 1) % CONDS.length]; render();
      }));
      app.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
        const bp = b.dataset.del, [l, i, parent] = blockAt(bp);
        l.splice(i, 1);
        // Auswahl zurücksetzen, wenn sie im gelöschten Block lag oder sich Stellen verschoben haben
        if (target === bp || target.startsWith(bp + ".") || (target.startsWith(parent) && target !== parent)) target = parent;
        render();
      }));
      $("#clear").addEventListener("click", () => { program = []; target = ""; render(); });
      $("#hint").addEventListener("click", () => say(L.hint, "tipp"));
      $("#run").addEventListener("click", () => run(m, L));
    }

    function say(text, pose) {
      const msg = $("#msg");
      msg.innerHTML = `${lena(pose || "tipp", "mini")}<span>${esc(text)}</span>`;
    }

    function run(ms, L) {
      if (running || !program.length) return;
      running = true;
      const svgs = [...app.querySelectorAll(".board")];
      const runs = ms.map((m) => R.simulate(m, L.dir, program, { stopAtGoal: !!q.stopAtGoal }));
      svgs.forEach((svg, k) => { R.placeRobo(svg, runs[k][0], false); svg.querySelector(".trail").innerHTML = ""; });
      let i = 1;
      const wait = reduce ? 120 : 420;
      const longest = Math.max(...runs.map((r) => r.length));
      app.querySelectorAll("button").forEach((b) => (b.disabled = true));
      const tick = () => {
        if (i < longest) {
          let crash = false;
          runs.forEach((states, k) => {
            const st = states[i];
            if (!st) return;
            if (st.crash) { svgs[k].classList.add("bump"); crash = true; return; }
            R.placeRobo(svgs[k], st, true); R.trail(svgs[k], st);
          });
          i++;
          return setTimeout(crash ? end : tick, wait);
        }
        end();
      };
      const end = () => {
        running = false;
        const lasts = runs.map((r) => r[r.length - 1]);
        app.querySelectorAll("button").forEach((b) => (b.disabled = false));
        svgs.forEach((svg) => svg.classList.remove("bump"));
        const where = ms.length > 1 ? (k) => ` (Feld ${"AB"[k]})` : () => "";
        const ck = lasts.findIndex((l) => l.crash);
        if (ck >= 0) { fails++; B.oops(); say(fails >= 2 ? `Bumm! Robo ist gegen eine Kiste gefahren${where(ck)}. ` + L.hint : `Bumm! Robo ist gegen eine Kiste gefahren${where(ck)}. Schau, in welche Richtung er blickt.`, "stopp"); return; }
        const miss = lasts.findIndex((l, k) => l.x !== ms[k].goal.x || l.y !== ms[k].goal.y);
        if (miss < 0) {
          const n = R.countBlocks(program);
          const st = n <= L.best ? 3 : n <= L.best + 3 ? 2 : 1;
          s.lv[li] = Math.max(s.lv[li] || 0, st);
          const isLast = li === q.levels.length - 1;
          if (isLast) finishQuest(P, q, Math.round(q.levels.reduce((a, _, k) => a + (s.lv[k] || 1), 0) / q.levels.length));
          save();
          $("#msg").innerHTML = `${lena("daumen", "mini")}<span>Geschafft! ${stars(st)} ${st < 3 ? "Lena schafft es mit weniger Blöcken. Versuch es noch einmal oder" : ""}</span>
            <button class="btn primary" type="button" id="next">${isLast ? "Zurück zum Ort" : "Nächstes Level"}</button>`;
          $("#next").addEventListener("click", () => { if (isLast) go(P.id); else { li++; program = []; target = ""; fails = 0; render(); } });
          return;
        }
        fails++; B.oops();
        say(fails >= 2 ? `Robo ist stehen geblieben, aber nicht an der Flagge${where(miss)}. ` + L.hint : `Robo ist stehen geblieben, aber nicht an der Flagge${where(miss)}. Fehlen noch Befehle?`, "denkt");
      };
      setTimeout(tick, 150);
    }
    render();
  }

  // Quest-Typ "predict": Programm lesen und vorhersagen, wo Robo landet
  function predictQuest(P, q) {
    let ii = 0, right = 0;
    function render() {
      const it = q.items[ii], m = R.parseMap(it.map);
      const opts = Object.keys(m.marks).sort();
      if (it.startOption) opts.push("Start");
      app.innerHTML = top(P.id) + `<section class="quest">
        <h1>${esc(q.title)}</h1>
        <p class="sub">Aufgabe ${ii + 1} von ${q.items.length}</p>
        <div class="play">
          <div class="field">${R.boardSvg(m, it.dir)}<p class="msg" id="msg" role="status" aria-live="polite">${esc(q.intro)} ${esc(it.note || "")}</p></div>
          <div class="editor">
            <div class="prog ro">${it.flow ? R.flowSvg(it.program) : R.programText(it.program)}</div>
            <p><b>Wo landet Robo?</b></p>
            <div class="row">${opts.map((o) => `<button class="btn big" type="button" data-o="${o}">${o === "Start" ? "Wieder am Start" : "Feld " + o}</button>`).join("")}</div>
          </div>
        </div></section>`;
      bindTop();
      app.querySelectorAll("[data-o]").forEach((b) => b.addEventListener("click", () => answer(m, it, b.dataset.o)));
    }
    function answer(m, it, o) {
      const states = R.simulate(m, it.dir, it.program);
      const e = states[states.length - 1];
      const correct = Object.keys(m.marks).find((k) => m.marks[k].x === e.x && m.marks[k].y === e.y) || (e.x === m.start.x && e.y === m.start.y ? "Start" : null);
      const ok = o === correct;
      if (ok) right++;
      app.querySelectorAll("[data-o]").forEach((b) => (b.disabled = true));
      const svg = app.querySelector(".board");
      let i = 1;
      const tick = () => {
        if (i < states.length) { const st = states[i++]; R.placeRobo(svg, st, true); R.trail(svg, st); return setTimeout(tick, reduce ? 100 : 380); }
        const last = ii === q.items.length - 1;
        $("#msg").innerHTML = `${lena(ok ? "daumen" : "denkt", "mini")}<span>${ok ? "Richtig vorhergesagt!" : `Robo landet ${correct === "Start" ? "wieder am Start" : "auf Feld " + correct}. Schau dir seinen Weg an.`}</span>
          <button class="btn primary" type="button" id="next">${last ? "Fertig" : "Nächste Aufgabe"}</button>`;
        $("#next").addEventListener("click", () => {
          if (last) { finishQuest(P, q, Math.max(1, right)); go(P.id); }
          else { ii++; render(); }
        });
      };
      setTimeout(tick, 150);
    }
    render();
  }

  if (SERVER) boot(); else route();
})();
