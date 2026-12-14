// Robo-Engine: Karte lesen, Programm ausführen, Quests "robot" und "predict" darstellen.
(function () {
  const B = (window.BITANIA = window.BITANIA || {});
  const DIRS = ["N", "O", "S", "W"];
  const STEP = { N: [0, -1], O: [1, 0], S: [0, 1], W: [-1, 0] };
  const ANGLE = { N: 0, O: 90, S: 180, W: 270 };

  function parseMap(rows) {
    const cells = rows.map((r) => r.split(""));
    let start = null, goal = null;
    const marks = {};
    cells.forEach((row, y) => row.forEach((c, x) => {
      if (c === "S") start = { x, y };
      if (c === "Z") goal = { x, y };
      if ("ABC".includes(c)) marks[c] = { x, y };
    }));
    return { cells, w: cells[0].length, h: cells.length, start, goal, marks };
  }

  // Programm: Liste von Befehlen ["schritt"], ["links"], ["rechts"], ["wiederhole", n, [..]]
  function flatten(program) {
    const out = [];
    program.forEach((cmd) => {
      if (cmd[0] === "wiederhole") for (let i = 0; i < cmd[1]; i++) out.push(...flatten(cmd[2]));
      else out.push(cmd[0]);
    });
    return out;
  }

  // Ein "falls"-Block zählt 1, seine beiden Zweige zählen mit.
  function countBlocks(program) {
    return program.reduce((s, c) => s + 1 + (c[0] === "wiederhole" ? countBlocks(c[2]) : c[0] === "falls" ? countBlocks(c[2]) + countBlocks(c[3]) : 0), 0);
  }

  const turn = (d, k) => DIRS[(DIRS.indexOf(d) + k + 4) % 4];
  const free = (map, st, side) => {
    const d = side === "rechts" ? turn(st.d, 1) : side === "links" ? turn(st.d, -1) : st.d;
    const [dx, dy] = STEP[d];
    const c = map.cells[st.y + dy] && map.cells[st.y + dy][st.x + dx];
    return !!c && c !== "#";
  };

  // Führt das Programm aus und liefert alle Zustände nacheinander; bricht bei Wand ab.
  // ["falls", "vorne"|"links"|"rechts", dann, sonst] prüft, ob das Feld in dieser Richtung frei ist.
  // opts.stopAtGoal: Robo hält an, sobald er auf der Flagge steht (Bonus-Level).
  function simulate(map, dir, program, opts) {
    opts = opts || {};
    let st = { x: map.start.x, y: map.start.y, d: dir };
    const states = [Object.assign({}, st)];
    let stop = false, budget = 400;
    const atGoal = () => opts.stopAtGoal && map.goal && st.x === map.goal.x && st.y === map.goal.y;
    const exec = (list) => {
      for (const c of list) {
        if (stop) return;
        if (c[0] === "wiederhole") { for (let i = 0; i < c[1] && !stop; i++) exec(c[2]); continue; }
        if (c[0] === "falls") { exec(free(map, st, c[1]) ? c[2] : c[3]); continue; }
        if (--budget < 0) { stop = true; return; }
        if (c[0] === "links" || c[0] === "rechts") st = Object.assign({}, st, { d: turn(st.d, c[0] === "rechts" ? 1 : -1) });
        else {
          if (!free(map, st, "vorne")) { states.push(Object.assign({}, st, { crash: true })); stop = true; return; }
          const [dx, dy] = STEP[st.d];
          st = Object.assign({}, st, { x: st.x + dx, y: st.y + dy });
        }
        states.push(Object.assign({}, st));
        if (atGoal()) { stop = true; return; }
      }
    };
    exec(program);
    return states;
  }

  // ---------- Zeichnen ----------
  const S = 56;
  let uid = 0;
  function boardSvg(map, dir, opts) {
    opts = opts || {};
    const u = "b" + (++uid);
    let g = `<defs>
      <linearGradient id="${u}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a066"/><stop offset="1" stop-color="#a86b37"/></linearGradient>
      <linearGradient id="${u}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset="1" stop-color="#b9c6d4"/></linearGradient>
      <radialGradient id="${u}e" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff7c2"/><stop offset=".55" stop-color="#F5B921"/><stop offset="1" stop-color="#F5B92100"/></radialGradient>
      <pattern id="${u}c" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><rect width="4" height="4" fill="#14202b"/><rect x="4" y="4" width="4" height="4" fill="#14202b"/></pattern>
    </defs>`;
    map.cells.forEach((row, y) => row.forEach((c, x) => {
      const X = x * S, Y = y * S;
      g += `<rect class="floor${(x + y) % 2 ? " alt" : ""}" x="${X}" y="${Y}" width="${S}" height="${S}"/>`;
      if (c === "#") {
        g += `<g class="crate"><rect x="${X + 3}" y="${Y + 6}" width="${S - 6}" height="${S - 6}" rx="4" class="sh"/>
          <rect x="${X + 3}" y="${Y + 3}" width="${S - 6}" height="${S - 6}" rx="4" fill="url(#${u}w)"/>
          <path class="pl" d="M${X + 3} ${Y + 20} H${X + S - 3} M${X + 3} ${Y + 36} H${X + S - 3}"/>
          <path class="br" d="M${X + 9} ${Y + 9} L${X + S - 9} ${Y + S - 9}"/>
          <rect x="${X + 3}" y="${Y + 3}" width="${S - 6}" height="${S - 6}" rx="4" class="fr"/>
          <g class="nail"><circle cx="${X + 9}" cy="${Y + 9}" r="1.8"/><circle cx="${X + S - 9}" cy="${Y + 9}" r="1.8"/><circle cx="${X + 9}" cy="${Y + S - 9}" r="1.8"/><circle cx="${X + S - 9}" cy="${Y + S - 9}" r="1.8"/></g></g>`;
      }
    }));
    if (map.goal) {
      const X = map.goal.x * S, Y = map.goal.y * S;
      g += `<g class="flag"><ellipse cx="${X + 28}" cy="${Y + 47}" rx="14" ry="4" class="sh"/><rect x="${X + 16}" y="${Y + 42}" width="12" height="5" rx="2" class="base"/>
        <line x1="${X + 22}" y1="${Y + 44}" x2="${X + 22}" y2="${Y + 8}"/><circle cx="${X + 22}" cy="${Y + 7}" r="3" class="knob"/>
        <path d="M${X + 23} ${Y + 10} Q${X + 34} ${Y + 6} ${X + 46} ${Y + 12} L${X + 46} ${Y + 28} Q${X + 34} ${Y + 22} ${X + 23} ${Y + 26}Z" fill="url(#${u}c)" stroke="#14202b" stroke-width="1.5"/></g>`;
    }
    Object.keys(map.marks).forEach((k) => {
      const m = map.marks[k];
      g += `<g class="mark" data-k="${k}"><circle cx="${m.x * S + S / 2}" cy="${m.y * S + S / 2}" r="19"/><text x="${m.x * S + S / 2}" y="${m.y * S + S / 2 + 8}">${k}</text></g>`;
    });
    g += `<g class="trail"></g>`;
    g += robotSvg(map.start.x, map.start.y, dir, u);
    return `<svg class="board" viewBox="0 0 ${map.w * S} ${map.h * S}" role="img" aria-label="${opts.label || "Spielfeld mit Robo"}">${g}</svg>`;
  }

  // Robo schaut im Ruhezustand nach oben (Norden) und wird um die Feldmitte gedreht.
  function robotSvg(x, y, d, u) {
    return `<g class="robo" style="transform:translate(${x * S}px,${y * S}px)"><g class="robo-turn" style="transform:rotate(${ANGLE[d]}deg)">
      <ellipse cx="29" cy="30" rx="21" ry="21" class="shadow"/>
      <rect x="9" y="12" width="8" height="34" rx="4" class="track"/><rect x="39" y="12" width="8" height="34" rx="4" class="track"/>
      <path d="M10 17 H16 M10 24 H16 M10 31 H16 M10 38 H16 M40 17 H46 M40 24 H46 M40 31 H46 M40 38 H46" class="tread"/>
      <rect x="14" y="16" width="28" height="28" rx="9" fill="url(#${u}m)" class="body"/>
      <rect x="21" y="34" width="14" height="5" rx="2.5" class="panel"/>
      <rect x="17" y="9" width="22" height="16" rx="7" class="head"/>
      <rect x="20" y="12" width="16" height="8" rx="4" class="visor"/>
      <circle cx="24" cy="16" r="5" fill="url(#${u}e)"/><circle cx="32" cy="16" r="5" fill="url(#${u}e)"/>
      <circle cx="24" cy="16" r="1.8" class="eye"/><circle cx="32" cy="16" r="1.8" class="eye"/>
      <line x1="28" y1="9" x2="28" y2="3" class="ant"/><circle cx="28" cy="3" r="2.6" class="antb"/>
    </g></g>`;
  }

  function placeRobo(svg, st, animate) {
    const r = svg.querySelector(".robo"), t = svg.querySelector(".robo-turn");
    r.style.transition = t.style.transition = animate ? "" : "none";
    r.style.transform = `translate(${st.x * S}px,${st.y * S}px)`;
    // Drehwinkel fortlaufend halten, damit Robo nicht "zurückwirbelt"
    const prev = +(t.dataset.a || ANGLE[st.d]);
    let target = ANGLE[st.d];
    while (target - prev > 180) target -= 360;
    while (target - prev < -180) target += 360;
    t.dataset.a = target;
    t.style.transform = `rotate(${target}deg)`;
  }

  function trail(svg, st) {
    const tr = svg.querySelector(".trail");
    tr.insertAdjacentHTML("beforeend", `<circle cx="${st.x * S + S / 2}" cy="${st.y * S + S / 2}" r="5"/>`);
  }

  // ---------- Programm-Darstellung ----------
  const LABEL = { schritt: "schritt", links: "links", rechts: "rechts" };
  const COND = { vorne: "vorne frei", links: "links frei", rechts: "rechts frei" };
  function programText(program, depth) {
    depth = depth || 0;
    return program.map((c) => {
      if (c[0] === "wiederhole") return `<div class="blk loop ro"><b>wiederhole ${c[1]} mal</b><div class="inner">${programText(c[2], depth + 1)}</div></div>`;
      if (c[0] === "falls") return `<div class="blk if ro"><b>falls ${COND[c[1]]}</b><div class="inner">${programText(c[2], depth + 1)}</div><b>sonst</b><div class="inner">${programText(c[3], depth + 1)}</div></div>`;
      return `<div class="blk ro ${c[0]}">${LABEL[c[0]]}</div>`;
    }).join("");
  }

  function flowSvg(program) {
    // Einfaches Flussdiagramm: Start, Befehle, Wiederholung mit Rückpfeil, Ende.
    const rows = [];
    rows.push({ t: "Start", k: "term" });
    program.forEach((c) => {
      if (c[0] === "wiederhole") {
        rows.push({ t: `${c[1]}-mal wiederholen`, k: "loop", len: c[2].length });
        c[2].forEach((d) => rows.push({ t: d[0], k: "cmd", inLoop: true }));
      } else rows.push({ t: c[0], k: "cmd" });
    });
    rows.push({ t: "Ende", k: "term" });
    const H = 46, gap = 20, W = 220;
    let s = "", y = 10;
    let loopTop = null, loopEnd = null;
    rows.forEach((r, i) => {
      const cls = r.k;
      if (r.k === "loop") { loopTop = y; s += `<path class="fl-${cls}" d="M60 ${y} L${W - 20} ${y} L${W} ${y + H / 2} L${W - 20} ${y + H} L60 ${y + H} L40 ${y + H / 2}Z"/>`; }
      else s += `<rect class="fl-${cls}" x="40" y="${y}" width="${W - 40}" height="${H}" rx="${r.k === "term" ? 23 : 8}"/>`;
      s += `<text x="${(W + 40) / 2}" y="${y + H / 2 + 6}">${r.t}</text>`;
      if (r.inLoop) loopEnd = y + H;
      if (i < rows.length - 1) s += `<line class="fl-arrow" x1="${(W + 40) / 2}" y1="${y + H}" x2="${(W + 40) / 2}" y2="${y + H + gap - 2}" marker-end="url(#ah)"/>`;
      y += H + gap;
    });
    if (loopTop !== null && loopEnd !== null) {
      s += `<path class="fl-back" d="M40 ${loopEnd - H / 2} L14 ${loopEnd - H / 2} L14 ${loopTop + H / 2} L38 ${loopTop + H / 2}" marker-end="url(#ah)"/>`;
      s += `<text class="fl-small" x="4" y="${(loopTop + loopEnd) / 2}" transform="rotate(-90 10 ${(loopTop + loopEnd) / 2})">noch einmal</text>`;
    }
    return `<svg class="flow" viewBox="0 0 ${W + 10} ${y}" role="img" aria-label="Flussdiagramm"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z"/></marker></defs>${s}</svg>`;
  }

  B.robot = { parseMap, simulate, countBlocks, flatten, boardSvg, placeRobo, trail, programText, flowSvg, COND };
})();
