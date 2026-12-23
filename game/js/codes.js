// Codes für E6: Morse, Braille, Code 39 – Tabellen, Zeichnen und der Quest-Typ "codes".
(function () {
  const B = (window.BITANIA = window.BITANIA || {});

  const MORSE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--.." };
  // Braille: Punktnummern 1–6 (links oben 1, 2, 3 nach unten; rechts 4, 5, 6)
  const BRAILLE = { A: "1", B: "12", C: "14", D: "145", E: "15", F: "124", G: "1245", H: "125", I: "24", J: "245", K: "13", L: "123", M: "134", N: "1345", O: "135", P: "1234", Q: "12345", R: "1235", S: "234", T: "2345", U: "136", V: "1236", W: "2456", X: "1346", Y: "13456", Z: "1356" };
  // Code 39: 9 Elemente (Strich, Lücke, Strich, …), 1 = breit. Genau drei breite Elemente je Zeichen.
  const C39 = { "0": "000110100", "1": "100100001", "2": "001100001", "3": "101100000", "4": "000110001", "5": "100110000", "6": "001110000", "7": "000100101", "8": "100100100", "9": "001100100", A: "100001001", B: "001001001", C: "101001000", D: "000011001", E: "100011000", F: "001011000", G: "000001101", H: "100001100", I: "001001100", J: "000011100", K: "100000011", L: "001000011", M: "101000010", N: "000010011", O: "100010010", P: "001010010", Q: "000000111", R: "100000110", S: "001000110", T: "000010110", U: "110000001", V: "011000001", W: "111000000", X: "010010001", Y: "110010000", Z: "011010000", "*": "010010100" };
  const C39_KEYS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "K", "L", "M", "P"];

  // ---------- Zeichnen ----------
  const morseSym = (code) => code.split("").map((c) => `<i class="${c === "." ? "dit" : "dah"}"></i>`).join("");

  function brailleCell(dots, opts) {
    opts = opts || {};
    const pos = { 1: [14, 14], 2: [14, 34], 3: [14, 54], 4: [38, 14], 5: [38, 34], 6: [38, 54] };
    const s = Object.keys(pos).map((d) => {
      const on = dots.includes(d);
      const [x, y] = pos[d];
      return opts.edit
        ? `<circle class="bd ${on ? "on" : ""}" cx="${x}" cy="${y}" r="8" data-dot="${d}" tabindex="0" role="checkbox" aria-checked="${on}" aria-label="Punkt ${d}"/>`
        : `<circle class="bd ${on ? "on" : ""}" cx="${x}" cy="${y}" r="${on ? 7 : 3}"/>`;
    }).join("");
    return `<svg class="bcell ${opts.cls || ""}" viewBox="0 0 52 68" ${opts.edit ? "" : 'aria-hidden="true"'}>${s}</svg>`;
  }

  // Liefert Strichcode als SVG; seg = Index des hervorgehobenen Zeichens (ohne Sterne)
  function code39Svg(text, seg, small) {
    const N = 2, W = 5, G = 2; // schmal, breit, Zeichenlücke
    const chars = ("*" + text + "*").split("");
    let x = 6, s = "", marks = "";
    chars.forEach((ch, ci) => {
      const start = x;
      C39[ch].split("").forEach((b, i) => {
        const w = b === "1" ? W : N;
        if (i % 2 === 0) s += `<rect x="${x}" y="6" width="${w}" height="${small ? 40 : 70}"/>`;
        x += w;
      });
      const inner = ci > 0 && ci < chars.length - 1;
      if (!small) marks += `<rect class="seg ${inner && ci - 1 === seg ? "cur" : ""}" x="${start - 1}" y="2" width="${x - start + 2}" height="78" rx="3"/>
        <text x="${(start + x) / 2}" y="96">${inner ? ci : "*"}</text>`;
      x += G;
    });
    return `<svg class="c39 ${small ? "small" : ""}" viewBox="0 0 ${x + 4} ${small ? 52 : 104}" aria-hidden="true">${marks}<g class="bars">${s}</g></svg>`;
  }

  function refTable(code) {
    if (code === "morse") return `<div class="ref morse-ref">${Object.keys(MORSE).map((k) => `<span><b>${k}</b>${morseSym(MORSE[k])}</span>`).join("")}</div>`;
    if (code === "braille") return `<div class="ref braille-ref">${Object.keys(BRAILLE).map((k) => `<span><b>${k}</b>${brailleCell(BRAILLE[k], { cls: "mini" })}</span>`).join("")}</div>`;
    if (code === "code39") return refTableC39();
    // Übersicht für die Zuordnung: ein Beispiel je Code
    return `<div class="ref legend"><span><b>Morsecode</b>${morseSym(MORSE.S)}</span><span><b>Brailleschrift</b>${brailleCell(BRAILLE.L, { cls: "mini" })}</span><span><b>Strichcode</b>${charBars("K")}</span></div>`;
  }
  // Für die Tabelle nur das einzelne Zeichen ohne Sterne zeigen
  function charBars(ch) {
    let x = 2, s = "";
    C39[ch].split("").forEach((b, i) => { const w = b === "1" ? 5 : 2; if (i % 2 === 0) s += `<rect x="${x}" y="2" width="${w}" height="34"/>`; x += w; });
    return `<svg class="c39 small" viewBox="0 0 ${x + 2} 38" aria-hidden="true"><g class="bars">${s}</g></svg>`;
  }
  function refTableC39() {
    return `<div class="ref c39-ref">${C39_KEYS.map((k) => `<span><b>${k}</b>${charBars(k)}</span>`).join("")}</div>`;
  }

  // ---------- Quest-Typ "codes" ----------
  B.codesQuest = function (P, q, h) {
    const { app, $, top, bindTop, lena, esc, stars, finishQuest, go, reduce } = h;
    let ii = 0, mistakes = 0;

    function frame(inner, it) {
      app.innerHTML = top(P.id) + `<section class="quest codes">
        ${B.qpic ? B.qpic(q) : ""}<h1>${esc(q.title)}</h1><p class="sub">Aufgabe ${ii + 1} von ${q.items.length}</p>
        <div class="play">
          <div class="field">${inner}<p class="msg" id="msg" role="status" aria-live="polite">${esc(ii === 0 ? q.intro : "")} ${esc(it.note || "")}</p></div>
          <div class="editor"><h2 class="small">${it.kind === "match" ? "Zur Erinnerung" : "Tabelle"}</h2>${refTable(it.code)}</div>
        </div></section>`;
      bindTop();
    }

    function say(text, pose, ok) {
      $("#msg").innerHTML = `${lena(pose, "mini")}<span>${esc(text)}</span>${ok ? `<button class="btn primary" type="button" id="next">${ii === q.items.length - 1 ? "Fertig" : "Weiter"}</button>` : ""}`;
      if (ok) $("#next").addEventListener("click", next);
    }

    function next() {
      if (ii === q.items.length - 1) {
        finishQuest(P, q, mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
        go(P.id);
      } else { ii++; render(); }
    }

    function render() {
      const it = q.items[ii];
      if (it.kind === "decode") return decode(it);
      if (it.kind === "encode") return it.code === "morse" ? encodeMorse(it) : encodeBraille(it);
      if (it.kind === "match") return match(it);
    }

    // Lesen: Buchstabe für Buchstabe
    function decode(it) {
      const word = it.word, got = [];
      const keys = it.code === "code39" ? C39_KEYS : Object.keys(MORSE);
      const show = () => {
        const pos = got.length;
        let disp = "";
        if (it.code === "morse") disp = `<div class="lamp-row"><svg class="lamp" viewBox="0 0 60 80" aria-hidden="true"><rect x="18" y="40" width="24" height="36" rx="4" fill="#fff" stroke="#1F4E79" stroke-width="3"/><circle id="bulb" cx="30" cy="26" r="18"/></svg><button class="btn small" id="blink" type="button">Nochmal blinken</button></div>
          <div class="sym-row">${word.split("").map((c, i) => `<div class="sym ${i === pos ? "cur" : ""}">${morseSym(MORSE[c])}<b>${got[i] || "?"}</b></div>`).join("")}</div>`;
        else if (it.code === "braille") disp = `<div class="sym-row">${word.split("").map((c, i) => `<div class="sym ${i === pos ? "cur" : ""}">${brailleCell(BRAILLE[c])}<b>${got[i] || "?"}</b></div>`).join("")}</div>`;
        else disp = `<div class="scan">${code39Svg(word, pos)}</div><div class="sym-row">${word.split("").map((c, i) => `<div class="sym ${i === pos ? "cur" : ""}"><b>${got[i] || "?"}</b></div>`).join("")}</div>`;
        const done = pos === word.length;
        frame(disp + (done ? "" : `<p class="ask">Zeichen ${pos + 1}: ${it.code === "code39" ? "Welches Zeichen" : "Welcher Buchstabe"} ist das?</p><div class="keys">${keys.map((k) => `<button type="button" class="key" data-k="${k}">${k}</button>`).join("")}</div>`), it);
        if (done) return say(`Richtig! Das Wort heißt ${word}.`, "daumen", true);
        app.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => {
          if (b.dataset.k === word[pos]) { got.push(word[pos]); show(); }
          else {
            mistakes++; B.oops();
            b.classList.add("wrong");
            say(it.code === "morse" ? "Nicht ganz. Zähle Punkte und Striche genau und vergleiche mit der Tabelle." : it.code === "braille" ? "Nicht ganz. Achte darauf, welche der sechs Plätze einen Punkt haben." : "Nicht ganz. Vergleiche, wo die breiten Striche liegen.", "denkt");
          }
        }));
        if (it.code === "morse") { $("#blink").addEventListener("click", () => blink(word)); if (pos === 0) blink(word); }
      };
      show();
    }

    function blink(word) {
      const bulb = document.getElementById("bulb");
      if (!bulb || reduce) return;
      const seq = [];
      word.split("").forEach((c) => { MORSE[c].split("").forEach((s) => { seq.push([1, s === "." ? 250 : 700]); seq.push([0, 250]); }); seq.push([0, 500]); });
      let i = 0;
      const step = () => {
        const b = document.getElementById("bulb");
        if (!b || i >= seq.length) { if (b) b.classList.remove("on"); return; }
        b.classList.toggle("on", seq[i][0] === 1);
        setTimeout(step, seq[i++][1]);
      };
      step();
    }

    // Morse selbst schreiben
    function encodeMorse(it) {
      const word = it.word;
      let letters = [""];
      const show = () => {
        frame(`<p class="ask">Lena antwortet: <b>${esc(word)}</b></p>
          <div class="sym-row">${letters.map((l, i) => `<div class="sym ${i === letters.length - 1 ? "cur" : ""}">${morseSym(l) || "&nbsp;"}<b>${i + 1}</b></div>`).join("")}</div>
          <div class="row"><button class="btn big" type="button" id="dit">kurz ·</button><button class="btn big" type="button" id="dah">lang –</button>
          <button class="btn" type="button" id="nextL">nächster Buchstabe</button><button class="btn ghost" type="button" id="undo">zurück</button>
          <button class="btn primary" type="button" id="send">Senden</button></div>`, it);
        $("#dit").addEventListener("click", () => { letters[letters.length - 1] += "."; show(); });
        $("#dah").addEventListener("click", () => { letters[letters.length - 1] += "-"; show(); });
        $("#nextL").addEventListener("click", () => { if (letters[letters.length - 1]) letters.push(""); show(); });
        $("#undo").addEventListener("click", () => {
          const l = letters[letters.length - 1];
          if (l) letters[letters.length - 1] = l.slice(0, -1); else if (letters.length > 1) letters.pop();
          show();
        });
        $("#send").addEventListener("click", () => {
          const sent = letters.filter(Boolean);
          const target = word.split("").map((c) => MORSE[c]);
          if (sent.join(" ") === target.join(" ")) return say("Mia hat es verstanden! Sie blinkt zurück: OK.", "daumen", true);
          mistakes++; B.oops();
          const wrongAt = target.findIndex((t, i) => sent[i] !== t);
          say(wrongAt >= 0 ? `Buchstabe ${wrongAt + 1} stimmt noch nicht. Schau in der Tabelle bei ${word[wrongAt]} nach.` : "Da ist ein Buchstabe zu viel.", "denkt");
        });
      };
      show();
    }

    // Braille selbst setzen
    function encodeBraille(it) {
      const word = it.word;
      const cells = word.split("").map(() => "");
      const show = () => {
        frame(`<p class="ask">Schreibe <b>${esc(word)}</b>. Tippe die Punkte an.</p>
          <div class="sym-row">${cells.map((c, i) => `<div class="sym edit" data-c="${i}">${brailleCell(c, { edit: true })}<b>${word[i]}</b></div>`).join("")}</div>
          <div class="row"><button class="btn primary" type="button" id="check">Prüfen</button></div>`, it);
        const toggle = (el) => {
          const i = +el.closest("[data-c]").dataset.c, d = el.dataset.dot;
          cells[i] = cells[i].includes(d) ? cells[i].replace(d, "") : (cells[i] + d).split("").sort().join("");
          show();
          const again = app.querySelector(`[data-c="${i}"] [data-dot="${d}"]`);
          if (again) again.focus();
        };
        app.querySelectorAll("[data-dot]").forEach((c) => {
          c.addEventListener("click", () => toggle(c));
          c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(c); } });
        });
        $("#check").addEventListener("click", () => {
          const wrong = cells.findIndex((c, i) => c !== BRAILLE[word[i]]);
          if (wrong < 0) return say("Perfekt! So kann jemand mit den Fingern LENA lesen.", "daumen", true);
          mistakes++; B.oops();
          app.querySelector(`[data-c="${wrong}"]`).classList.add("wrong");
          say(`Beim ${wrong + 1}. Zeichen (${word[wrong]}) stimmt etwas nicht. Vergleiche mit der Tabelle.`, "denkt");
        });
      };
      show();
    }

    // Zuordnen
    function match(it) {
      const picked = {};
      const show = () => {
        frame(`<h2>${esc(it.title)}</h2><div class="match">${it.rows.map((r, i) => `<div class="mrow ${picked[i] ? (picked[i] === r.answer ? "ok" : "no") : ""}"><p>${esc(r.text)}</p>
          <div class="row">${it.options.map((o) => `<button type="button" class="chip ${picked[i] === o ? "on" : ""}" data-r="${i}" data-o="${esc(o)}" ${picked[i] === r.answer ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>
          ${picked[i] === r.answer ? `<small>${esc(r.why)}</small>` : ""}</div>`).join("")}</div>`, it);
        if (it.rows.every((r, i) => picked[i] === r.answer)) return say("Alles richtig zugeordnet!", "daumen", true);
        app.querySelectorAll("[data-r]").forEach((b) => b.addEventListener("click", () => {
          const i = +b.dataset.r;
          picked[i] = b.dataset.o;
          if (picked[i] !== it.rows[i].answer) { mistakes++; B.oops(); }
          show();
        }));
      };
      show();
    }

    render();
  };

  B.codes = { MORSE, BRAILLE, C39, code39Svg, brailleCell, charBars };
})();
