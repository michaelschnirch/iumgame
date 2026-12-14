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

  function countBlocks(program) {
    return program.reduce((s, c) => s + 1 + (c[0] === "wiederhole" ? countBlocks(c[2]) : 0), 0);
  }

  // Liefert alle Zustände nacheinander; bricht bei Wand ab.
  function simulate(map, dir, program) {
    let st = { x: map.start.x, y: map.start.y, d: dir };
    const states = [Object.assign({}, st)];
    for (const op of flatten(program)) {
      if (op === "links") st = Object.assign({}, st, { d: DIRS[(DIRS.indexOf(st.d) + 3) % 4] });
      else if (op === "rechts") st = Object.assign({}, st, { d: DIRS[(DIRS.indexOf(st.d) + 1) % 4] });
      else {
        const [dx, dy] = STEP[st.d];
        const nx = st.x + dx, ny = st.y + dy;
        const c = map.cells[ny] && map.cells[ny][nx];
        if (!c || c === "#") { states.push(Object.assign({}, st, { crash: true })); return states; }
        st = Object.assign({}, st, { x: nx, y: ny });
      }
      states.push(Object.assign({}, st));
    }
    return states;
  }

  // ---------- Zeichnen ----------
  const S = 56;
  function boardSvg(map, dir, opts) {
    opts = opts || {};
    let g = "";
    map.cells.forEach((row, y) => row.forEach((c, x) => {
      const X = x * S, Y = y * S;
      if (c === "#") {
        g += `<g class="crate"><rect x="${X + 3}" y="${Y + 3}" width="${S - 6}" height="${S - 6}" rx="6"/><path d="M${X + 10} ${Y + 10} L${X + S - 10} ${Y + S - 10} M${X + S - 10} ${Y + 10} L${X + 10} ${Y + S - 10}"/></g>`;
      } else {
        g += `<rect class="floor${(x + y) % 2 ? " alt" : ""}" x="${X}" y="${Y}" width="${S}" height="${S}"/>`;
      }
    }));
    if (map.goal) {
      const X = map.goal.x * S, Y = map.goal.y * S;
      g += `<g class="flag"><line x1="${X + 20}" y1="${Y + 46}" x2="${X + 20}" y2="${Y + 10}"/><path d="M${X + 21} ${Y + 10} L${X + 44} ${Y + 18} L${X + 21} ${Y + 27}Z"/></g>`;
    }
    Object.keys(map.marks).forEach((k) => {
      const m = map.marks[k];
      g += `<g class="mark" data-k="${k}"><circle cx="${m.x * S + S / 2}" cy="${m.y * S + S / 2}" r="19"/><text x="${m.x * S + S / 2}" y="${m.y * S + S / 2 + 8}">${k}</text></g>`;
    });
    g += `<g class="trail"></g>`;
    g += robotSvg(map.start.x, map.start.y, dir);
    return `<svg class="board" viewBox="0 0 ${map.w * S} ${map.h * S}" role="img" aria-label="Spielfeld mit Robo">${g}</svg>`;
  }

  function robotSvg(x, y, d) {
    return `<g class="robo" style="transform:translate(${x * S}px,${y * S}px)"><g class="robo-turn" style="transform:rotate(${ANGLE[d]}deg)">
      <ellipse cx="28" cy="50" rx="16" ry="4" class="shadow"/>
      <rect x="12" y="16" width="32" height="30" rx="8" class="body"/>
      <rect x="16" y="22" width="24" height="12" rx="5" class="face"/>
      <circle cx="23" cy="28" r="3" class="eye"/><circle cx="33" cy="28" r="3" class="eye"/>
      <path d="M28 4 L36 14 L20 14Z" class="nose"/>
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
  function programText(program, depth) {
    depth = depth || 0;
    return program.map((c) => {
      if (c[0] === "wiederhole") return `<div class="blk loop ro"><b>wiederhole ${c[1]} mal</b><div class="inner">${programText(c[2], depth + 1)}</div></div>`;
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

  B.robot = { parseMap, simulate, countBlocks, flatten, boardSvg, placeRobo, trail, programText, flowSvg };
})();
