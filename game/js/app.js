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
  const placeDone = (p) => p.quests.every((q) => qs(q.id).done);

  // ---------- Vorlesen ----------
  function speak(text) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "de-DE"; u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch (e) { /* Vorlesen nicht verfügbar */ }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-say]");
    if (b) speak(b.closest("[data-text]").dataset.text);
  });
  const sayBtn = `<button class="say" type="button" data-say>Vorlesen</button>`;
  const bubble = (text, pose) => `<div class="talk">${lena(pose)}<div class="bubble" data-text="${esc(text)}"><p>${esc(text)}</p>${sayBtn}</div></div>`;

  // ---------- Router ----------
  function go(hash) { location.hash = hash; }
  window.addEventListener("hashchange", route);
  function route() {
    window.scrollTo(0, 0);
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
  function top(back) {
    const stamps = B.places.filter((p) => B[p.id] && placeDone(B[p.id])).length;
    return `<header class="bar">${back ? `<a class="btn ghost" href="#${back}">← Zurück</a>` : `<b class="logo">Bitania</b>`}
      <span class="who">${esc(state.player)} · Stempel ${stamps}/10<span id="unsaved" class="unsaved" ${unsaved.length ? "" : "hidden"}> · ⚠ noch nicht gespeichert</span></span>
      ${SERVER && me && me.teacher ? `<a class="btn ghost small" href="lehrkraft.html">Lehrkräfte</a>` : ""}
      <button class="btn ghost small" id="out" type="button">Abmelden</button></header>`;
  }
  function bindTop() {
    const o = $("#out");
    if (o) o.addEventListener("click", logout);
  }

  // ---------- Inselkarte ----------
  // Kleine Gebäude statt Pins. Ursprung = Fußpunkt des Gebäudes.
  const BUILDINGS = {
    e6: `<path d="M-13 0 L-8 -78 L8 -78 L13 0Z" fill="#fff" stroke="#14202b" stroke-opacity=".25" stroke-width="2"/>
      <path d="M-11 -30 L11 -30 L12 -16 L-12 -16Z" fill="#d8402b"/><path d="M-9.5 -58 L9.5 -58 L10.5 -44 L-10.5 -44Z" fill="#d8402b"/>
      <rect x="-10" y="-92" width="20" height="14" fill="#F5B921"/><path d="M-13 -92 L0 -106 L13 -92Z" fill="#1F4E79"/>
      <path class="beam" d="M10 -86 L46 -98 L46 -74Z" fill="#F5B921" opacity=".45"/>`,
    e7: `<rect x="-34" y="-40" width="68" height="40" rx="3" fill="#dfe8f1" stroke="#14202b" stroke-opacity=".25" stroke-width="2"/>
      <path d="M-38 -40 L-22 -56 L-6 -40 L10 -56 L26 -40 L38 -40 L38 -44 L-38 -44Z" fill="#52606d"/>
      <rect x="-12" y="-22" width="24" height="22" fill="#1F4E79"/>
      <g transform="translate(22,-20)" fill="#F28C28"><circle r="9"/><g stroke="#F28C28" stroke-width="5"><path d="M0 -13 V13 M-13 0 H13 M-9 -9 L9 9 M9 -9 L-9 9"/></g><circle r="4" fill="#dfe8f1"/></g>`,
    e8: `<rect x="-28" y="-30" width="56" height="30" fill="#c48a52" stroke="#14202b" stroke-opacity=".25" stroke-width="2"/>
      <path d="M-34 -30 h68 l-6 -14 h-56Z" fill="#d8402b"/><path d="M-22 -44 h10 l-4 14 h-10Z M-2 -44 h10 l2 14 h-10Z M18 -44 h10 l6 14 h-10Z" fill="#fff"/>
      <rect x="-20" y="-24" width="40" height="10" fill="#8a5a2e"/>
      <g transform="translate(-20,-62)"><rect x="-16" y="-12" width="32" height="20" rx="8" fill="#fff"/><path d="M-4 8 L-10 16 L4 8Z" fill="#fff"/><text y="3" text-anchor="middle" font-size="13" fill="#1F4E79">?!</text></g>
      <g transform="translate(20,-70)"><rect x="-16" y="-12" width="32" height="20" rx="8" fill="#F5B921"/><path d="M4 8 L10 16 L-4 8Z" fill="#F5B921"/><text y="3" text-anchor="middle" font-size="13" fill="#14202b">…</text></g>`
  };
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
      const isNext = next && next.id === p.id;
      const state = done ? "erledigt" : open ? (isNext ? (started ? "als Nächstes dran" : "hier starten") : "spielbar") : "noch gesperrt";
      const building = BUILDINGS[p.id];
      // Kennzeichen: Stempel mit Häkchen (erledigt), Schloss (gesperrt), sonst die Nummer.
      const mark = done
        ? `<g class="stamp-mk" transform="rotate(-12)"><circle r="15" fill="#fff" stroke="#2e8b57" stroke-width="3"/><circle r="11" fill="none" stroke="#2e8b57" stroke-width="1.5" stroke-dasharray="3 2"/><path d="M-6 0 L-1.5 5 L7 -5" fill="none" stroke="#2e8b57" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`
        : !open
          ? `<circle r="15" fill="#fff" stroke="${col}" stroke-width="3"/><g fill="${col}"><rect x="-6" y="-2" width="12" height="9" rx="2"/><path d="M-4 -2 v-3.5 a4 4 0 0 1 8 0 v3.5" fill="none" stroke="${col}" stroke-width="2.2"/></g>`
          : `<circle r="15" fill="#fff" stroke="${col}" stroke-width="3"/><text y="5" text-anchor="middle" font-size="13" fill="${col}">E${p.n}</text>`;
      const body = building
        ? `<ellipse cx="0" cy="2" rx="40" ry="8" fill="#000" opacity=".2"/><g class="bld">${building}</g><g transform="translate(${p.id === "e6" ? 24 : 40},-8)">${mark}</g>`
        : `<ellipse cx="3" cy="2" rx="22" ry="6" fill="#000" opacity=".2"/><g transform="translate(0,-16) scale(1.45)">${mark}</g>`;
      const flag = isNext
        ? `<g transform="translate(0,${building ? (p.id === "e6" ? -122 : -96) : -54})"><g class="startflag"><rect x="-58" y="-26" width="116" height="28" rx="14" fill="#F5B921" stroke="#14202b" stroke-opacity=".3" stroke-width="2"/><text y="-7" text-anchor="middle" font-size="15" fill="#14202b">${started ? "Weiter hier" : "Hier starten"}</text><path d="M-7 2 L0 11 L7 2Z" fill="#F5B921"/></g></g>`
        : "";
      return `<g class="pin ${cls}${isNext ? " next" : ""}" ${open ? `tabindex="0" role="link" data-go="${p.id}"` : ""} aria-label="E${p.n} ${esc(p.name)}, ${state}" transform="translate(${p.x},${p.y})">
        ${isNext ? `<ellipse class="halo" cx="0" cy="${building ? -40 : -16}" rx="${building ? 55 : 30}" ry="${building ? 55 : 30}" fill="#F5B921" opacity=".35"/>` : ""}
        ${body}
        <rect x="${-w / 2}" y="12" width="${w}" height="22" rx="11" fill="#14202b" opacity=".78"/>
        <text y="28" text-anchor="middle" font-size="14" fill="#fff" class="lbl">${esc(label)}</text>
        ${flag}</g>`;
    }).join("");

    const mobile = mobileMap.matches;
    app.innerHTML = top() + `<section class="mapwrap">
      ${bubble(next ? (started ? `Weiter geht's! Als Nächstes wartet ${next.name} auf dich.` : `Willkommen auf Bitania! Glitchi hat auf der Ostinsel alles durcheinandergebracht. Fang beim gelben Schild am ${next.name} an!`) : "Alle freigeschalteten Orte sind repariert. Super gemacht!", "winkt")}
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
    const vb = island === 6 ? "550 0 440 570" : island === 5 ? "60 40 500 560" : "0 0 1000 600";
    return `<svg viewBox="${vb}" role="img" aria-label="Inselkarte: Westinsel Klasse 5, Ostinsel Klasse 6">
      <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7fb5"/><stop offset="1" stop-color="#1F4E79"/></linearGradient></defs>
      <rect width="1000" height="600" fill="url(#sea)"/>
      <g fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"><path d="M40 80 q15 -10 30 0 t30 0"/><path d="M880 560 q15 -10 30 0 t30 0"/><path d="M520 60 q15 -10 30 0 t30 0"/><path d="M500 560 q15 -10 30 0 t30 0"/></g>
      <path d="M90 330 C70 200 170 110 300 110 C420 105 530 170 535 300 C540 430 460 560 300 565 C170 570 105 460 90 330Z" fill="#000" opacity=".18" transform="translate(10,14)"/>
      <path d="M585 260 C585 150 680 85 790 95 C900 105 965 190 955 300 C945 420 870 535 760 535 C650 535 585 380 585 260Z" fill="#000" opacity=".18" transform="translate(10,14)"/>
      <g class="west"><path d="M90 330 C70 200 170 110 300 110 C420 105 530 170 535 300 C540 430 460 560 300 565 C170 570 105 460 90 330Z" fill="#f4dfae"/>
      <path d="M115 330 C100 215 185 135 300 135 C405 132 505 190 508 300 C512 420 440 535 300 538 C185 540 128 445 115 330Z" fill="#8fca6b"/>
      <path d="M300 538 C440 535 512 420 508 300 C506 380 450 500 300 512 C200 515 140 450 120 380 C140 470 200 540 300 538Z" fill="#6db352"/></g>
      <path d="M585 260 C585 150 680 85 790 95 C900 105 965 190 955 300 C945 420 870 535 760 535 C650 535 585 380 585 260Z" fill="#f4dfae"/>
      <path d="M610 262 C612 170 690 118 790 122 C885 128 935 200 928 298 C920 405 855 508 760 508 C670 508 610 370 610 262Z" fill="#a3d17f"/>
      <path d="M760 508 C855 508 920 405 928 298 C920 380 860 480 762 484 C690 486 640 420 622 360 C640 440 690 508 760 508Z" fill="#6db352"/>
      <g><rect x="525" y="278" width="72" height="22" rx="4" fill="#9a6a3c"/><rect x="525" y="274" width="72" height="5" rx="2" fill="#c48a52"/></g>
      <g fill="#6db352" stroke="#000" stroke-opacity=".12" stroke-width="2"><circle cx="180" cy="200" r="16"/><circle cx="460" cy="250" r="15"/><circle cx="470" cy="450" r="14"/><circle cx="200" cy="350" r="13"/><circle cx="860" cy="170" r="15"/><circle cx="700" cy="330" r="14"/><circle cx="890" cy="400" r="13"/></g>
      <path d="M160 440 L235 245 L385 190 L430 370 L300 470 M300 470 Q420 330 560 289 L655 180 L790 210 L885 300 L820 435 L670 440" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
      ${island ? "" : `<text x="300" y="98" text-anchor="middle" class="isl">Westinsel · Klasse 5</text>
      <text x="820" y="62" text-anchor="middle" class="isl">Ostinsel · Klasse 6</text>`}
      ${pins}</svg>`;
  }

  // ---------- Ort ----------
  function place(P) {
    const meta = B.places.find((p) => p.id === P.id);
    const done = placeDone(P);
    app.innerHTML = top("karte") + `<section class="place">
      <h1>E${meta.n} ${esc(meta.name)}</h1><p class="sub">${esc(meta.unit)}</p>
      ${bubble(P.teaser, "denkt")}
      <div class="quests">${P.quests.map((q, i) => {
        const s = qs(q.id);
        const open = i === 0 || qs(P.quests[i - 1].id).done;
        return `<a class="qcard ${open ? "" : "locked"}" ${open ? `href="#${q.id}"` : `aria-disabled="true"`}>
          <span class="qn">${i + 1}</span><span><b>${esc(q.title)}</b><small>${open ? esc(q.intro) : "Erst die Quest davor lösen."}</small></span>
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
    if (q.type === "robot") return robotQuest(P, q);
    if (q.type === "predict") return predictQuest(P, q);
    if (q.type === "codes") return B.codesQuest(P, q, { app, $, top, bindTop, lena, esc, stars, finishQuest, go, reduce });
    if (q.type === "assign" || q.type === "spot") return B.feedQuest(P, q, { app, $, top, bindTop, lena, esc, finishQuest, go });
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
    let program = [], target = null, fails = 0, running = false;

    function render() {
      const L = q.levels[li], m = R.parseMap(L.map);
      app.innerHTML = top(P.id) + `<section class="quest">
        <h1>${esc(q.title)}</h1>
        <div class="dots">${q.levels.map((_, i) => `<button type="button" class="dot ${i === li ? "on" : ""} ${s.lv[i] !== undefined ? "ok" : ""}" data-l="${i}" ${i > 0 && s.lv[i - 1] === undefined ? "disabled" : ""}>Level ${i + 1}</button>`).join("")}</div>
        <div class="play">
          <div class="field">${R.boardSvg(m, L.dir)}<p class="msg" id="msg" role="status" aria-live="polite">${esc(q.intro)}</p></div>
          <div class="editor">
            <div class="pal" aria-label="Befehle">${q.palette.map((c) => `<button type="button" class="blk ${c}${c === "wiederhole" ? " loop" : ""}" data-add="${c}">${c === "wiederhole" ? "wiederhole n mal" : c}</button>`).join("")}</div>
            <div class="prog ${target === null ? "target" : ""}" id="prog"><div class="ph">Programm${q.palette.includes("wiederhole") ? " (tippe auf einen wiederhole-Block, um hineinzulegen)" : ""}</div>${progHtml()}</div>
            <div class="count">Blöcke: ${R.countBlocks(program)} · Lena schafft es mit ${L.best}</div>
            <div class="row"><button class="btn primary" id="run" type="button">▶ Start</button><button class="btn" id="clear" type="button">Alles löschen</button><button class="btn ghost" id="hint" type="button">Lena fragen</button></div>
          </div>
        </div></section>`;
      bindTop();
      bind(m, L);
    }

    function progHtml() {
      if (!program.length) return `<div class="empty">Noch leer. Tippe oben auf einen Befehl.</div>`;
      return program.map((c, i) => {
        if (c[0] === "wiederhole") {
          return `<div class="blk loop ${target === i ? "sel" : ""}" data-sel="${i}">
            <div class="lh"><b>wiederhole</b><button type="button" class="num" data-n="${i}" data-d="-1" aria-label="weniger">−</button><b>${c[1]}</b><button type="button" class="num" data-n="${i}" data-d="1" aria-label="mehr">+</button><b>mal</b><button type="button" class="x" data-del="${i}" aria-label="Block löschen">×</button></div>
            <div class="inner">${c[2].map((d, j) => `<div class="blk ${d[0]}">${d[0]}<button type="button" class="x" data-del="${i}.${j}" aria-label="löschen">×</button></div>`).join("") || `<div class="empty">hier hineinlegen</div>`}</div></div>`;
        }
        return `<div class="blk ${c[0]}">${c[0]}<button type="button" class="x" data-del="${i}" aria-label="löschen">×</button></div>`;
      }).join("");
    }

    function bind(m, L) {
      app.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => { li = +b.dataset.l; program = []; target = null; fails = 0; render(); }));
      app.querySelectorAll("[data-add]").forEach((b) => b.addEventListener("click", () => {
        if (running) return;
        const c = b.dataset.add;
        if (c === "wiederhole") { program.push(["wiederhole", 3, []]); target = program.length - 1; }
        else if (target !== null && program[target]) program[target][2].push([c]);
        else program.push([c]);
        render();
      }));
      app.querySelectorAll("[data-sel]").forEach((b) => b.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        target = target === +b.dataset.sel ? null : +b.dataset.sel; render();
      }));
      $("#prog").addEventListener("click", (e) => { if (e.target.id === "prog" || e.target.classList.contains("ph")) { target = null; render(); } });
      app.querySelectorAll("[data-n]").forEach((b) => b.addEventListener("click", () => {
        const c = program[+b.dataset.n]; c[1] = Math.min(12, Math.max(2, c[1] + +b.dataset.d)); render();
      }));
      app.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
        const [i, j] = b.dataset.del.split(".").map(Number);
        if (j === undefined) { program.splice(i, 1); if (target === i) target = null; else if (target > i) target--; }
        else program[i][2].splice(j, 1);
        render();
      }));
      $("#clear").addEventListener("click", () => { program = []; target = null; render(); });
      $("#hint").addEventListener("click", () => say(L.hint, "tipp"));
      $("#run").addEventListener("click", () => run(m, L));
    }

    function say(text, pose) {
      const msg = $("#msg");
      msg.innerHTML = `${lena(pose || "tipp", "mini")}<span>${esc(text)}</span>`;
    }

    function run(m, L) {
      if (running || !program.length) return;
      running = true;
      const svg = app.querySelector(".board");
      const states = R.simulate(m, L.dir, program);
      R.placeRobo(svg, states[0], false);
      svg.querySelector(".trail").innerHTML = "";
      let i = 1;
      const wait = reduce ? 120 : 420;
      app.querySelectorAll("button").forEach((b) => (b.disabled = true));
      const tick = () => {
        if (i < states.length) {
          const st = states[i++];
          if (st.crash) { svg.classList.add("bump"); return setTimeout(end, wait); }
          R.placeRobo(svg, st, true); R.trail(svg, st);
          return setTimeout(tick, wait);
        }
        end();
      };
      const end = () => {
        running = false;
        const last = states[states.length - 1];
        app.querySelectorAll("button").forEach((b) => (b.disabled = false));
        svg.classList.remove("bump");
        if (last.crash) { fails++; say(fails >= 2 ? "Bumm! Robo ist gegen eine Kiste gefahren. " + L.hint : "Bumm! Robo ist gegen eine Kiste gefahren. Schau, in welche Richtung er blickt.", "stopp"); return; }
        if (last.x === m.goal.x && last.y === m.goal.y) {
          const n = R.countBlocks(program);
          const st = n <= L.best ? 3 : n <= L.best + 3 ? 2 : 1;
          s.lv[li] = Math.max(s.lv[li] || 0, st);
          const isLast = li === q.levels.length - 1;
          if (isLast) finishQuest(P, q, Math.round(q.levels.reduce((a, _, k) => a + (s.lv[k] || 1), 0) / q.levels.length));
          save();
          $("#msg").innerHTML = `${lena("daumen", "mini")}<span>Geschafft! ${stars(st)} ${st < 3 ? "Lena schafft es mit weniger Blöcken. Versuch es noch einmal oder" : ""}</span>
            <button class="btn primary" type="button" id="next">${isLast ? "Zurück zum Ort" : "Nächstes Level"}</button>`;
          $("#next").addEventListener("click", () => { if (isLast) go(P.id); else { li++; program = []; target = null; fails = 0; render(); } });
          return;
        }
        fails++;
        say(fails >= 2 ? "Robo ist stehen geblieben, aber nicht an der Flagge. " + L.hint : "Robo ist stehen geblieben, aber nicht an der Flagge. Fehlen noch Befehle?", "denkt");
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
