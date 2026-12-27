// Logik-Tests für Inhalte und Engines (ohne Browser): node --test game/tests/
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

global.window = {};
for (const f of ["js/robot.js", "js/codes.js", "content/places.js", "content/e1.js", "content/e2.js", "content/e3.js", "content/e4.js", "content/e5.js", "content/e6.js", "content/e7.js", "content/e8.js", "content/e9.js", "content/e10.js", "js/net.js", "js/social.js", "js/stage.js", "js/west.js", "js/west2.js"]) {
  require(path.join(__dirname, "..", f));
}
const B = window.BITANIA;
const R = B.robot;

const s = ["schritt"], l = ["links"], r = ["rechts"];
const w = (n, body) => ["wiederhole", n, body];

// Bonus (freiwillig): Verzweigung "falls … sonst".
const f = (cond, yes, no) => ["falls", cond, yes, no];

function endState(map, dir, program) {
  const states = R.simulate(map, dir, program);
  return states[states.length - 1];
}

test("E7: jedes Level ist mit genau best Blöcken lösbar", () => {
  for (const q of B.e7.quests.filter((x) => x.type === "robot" && !x.optional)) {
    q.levels.forEach((lv, i) => {
      const m = R.parseMap(lv.map);
      const sol = lv.solution;
      const e = endState(m, lv.dir, sol);
      assert.ok(!e.crash, `${q.id} Level ${i + 1}: Musterlösung fährt gegen die Wand`);
      assert.deepEqual([e.x, e.y], [m.goal.x, m.goal.y], `${q.id} Level ${i + 1}: Ziel nicht erreicht`);
      assert.equal(R.countBlocks(sol), lv.best, `${q.id} Level ${i + 1}: best stimmt nicht`);
    });
  }
});

test("E7 Bonus: jedes Level ist mit falls lösbar, best stimmt, Pflicht bleibt ohne falls", () => {
  const q = B.e7.quests.find((x) => x.optional);
  assert.ok(q && q.stopAtGoal && q.palette.includes("falls"));
  q.levels.forEach((lv, i) => {
    assert.equal(R.countBlocks(lv.solution), lv.best, `Bonus Level ${i + 1}: best stimmt nicht`);
    for (const rows of lv.maps || [lv.map]) {
      const m = R.parseMap(rows);
      const st = R.simulate(m, lv.dir, lv.solution, { stopAtGoal: true });
      const e = st[st.length - 1];
      assert.ok(!e.crash, `Bonus Level ${i + 1}: Musterlösung fährt gegen die Wand`);
      assert.deepEqual([e.x, e.y], [m.goal.x, m.goal.y], `Bonus Level ${i + 1}: Ziel nicht erreicht`);
    }
  });
  // Ohne Verzweigung reicht ein festes Programm nicht für beide Felder von Level 2
  const lv = q.levels[1], fixed = [w(5, [s]), r, s, s];
  const ends = lv.maps.map((rows) => { const m = R.parseMap(rows); const st = R.simulate(m, lv.dir, fixed, { stopAtGoal: true }); const e = st[st.length - 1]; return !e.crash && e.x === m.goal.x && e.y === m.goal.y; });
  assert.deepEqual(ends, [true, false]);
  for (const p of B.e7.quests.filter((x) => !x.optional && x.palette)) assert.ok(!p.palette.includes("falls"));
});

test("Robo: falls prüft vorne, rechts und links von Robo aus", () => {
  const m = R.parseMap(["#####", "#.#.#", "#.S.#", "#####"]);
  const one = (side) => R.simulate(m, "N", [f(side, [s], [l])]).pop();
  assert.equal(one("vorne").d, "W"); // vorne (Norden) ist Kiste -> links drehen
  assert.equal(one("rechts").x, 2);  // rechts ist frei, aber "dann" macht schritt nach vorne -> Kiste
  assert.ok(one("rechts").crash);
  const st = R.simulate(m, "O", [f("links", [l, s], [r])]).pop(); // links (Norden) ist Kiste -> sonst: rechts
  assert.deepEqual([st.x, st.y, st.d], [2, 2, "S"]);
});

test("E7: Vorhersage-Aufgaben haben genau eine richtige Antwort", () => {
  for (const q of B.e7.quests.filter((x) => x.type === "predict")) {
    q.items.forEach((it, i) => {
      const m = R.parseMap(it.map);
      const e = endState(m, it.dir, it.program);
      assert.ok(!e.crash, `Aufgabe ${i + 1}: Programm fährt gegen die Wand`);
      const hits = Object.entries(m.marks).filter(([, p]) => p.x === e.x && p.y === e.y).map(([k]) => k);
      if (it.startOption && e.x === m.start.x && e.y === m.start.y) hits.push("Start");
      assert.equal(hits.length, 1, `Aufgabe ${i + 1}: ${hits.length} richtige Antworten`);
    });
  }
});

test("E7: nur erlaubte Befehle, keine verschachtelte Wiederholung", () => {
  const check = (prog, depth) => prog.forEach((c) => {
    assert.ok(["schritt", "links", "rechts", "wiederhole"].includes(c[0]), `Befehl ${c[0]}`);
    if (c[0] === "wiederhole") {
      assert.equal(depth, 0, "verschachtelte Wiederholung");
      assert.ok(Number.isInteger(c[1]) && c[1] > 1);
      check(c[2], depth + 1);
    }
  });
  B.e7.quests.filter((q) => q.type === "robot" && !q.optional).flatMap((q) => q.levels.map((lv) => lv.solution)).forEach((p) => check(p, 0));
  B.e7.quests.filter((x) => x.type === "predict").forEach((q) => q.items.forEach((it) => check(it.program, 0)));
});

test("E6: alle Wörter sind im jeweiligen Code darstellbar", () => {
  const tables = { morse: B.codes.MORSE, braille: B.codes.BRAILLE, code39: B.codes.C39 };
  let words = 0;
  for (const q of B.e6.quests) {
    for (const t of q.items) {
      if (!t.word) continue;
      words++;
      for (const ch of t.word) assert.ok(tables[t.code][ch], `${q.id}: ${ch} fehlt in ${t.code}`);
    }
  }
  assert.equal(words, 8);
});

test("E6: Code 39 hat 9 Elemente, davon genau 3 breit, ohne doppelte Muster", () => {
  const seen = new Set();
  for (const [ch, pat] of Object.entries(B.codes.C39)) {
    const str = Array.isArray(pat) ? pat.join("") : String(pat);
    assert.equal(str.length, 9, `${ch}: Länge`);
    assert.equal([...str].filter((c) => c === "1" || c === "w" || c === "W").length, 3, `${ch}: breite Elemente`);
    assert.ok(!seen.has(str), `${ch}: doppelt`);
    seen.add(str);
  }
});

test("Karte: jeder Ort ist eindeutig und spielbare Orte haben Inhalte", () => {
  const ids = B.places.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of B.places.filter((x) => x.status === "play")) assert.ok(B[p.id], `${p.id} ohne Inhalt`);
});

test("Quest-IDs passen zum Muster des Servers", () => {
  const pattern = /^e(10|[1-9])-q[1-9]$/;
  for (const unit of [B.e6, B.e7, B.e8, B.e9, B.e10]) for (const q of unit.quests) assert.match(q.id, pattern);
});

test("E1–E5, E8–E10: jede Einordnung hat genau eine passende Antwort und eine Erklärung", () => {
  for (const q of ["e1", "e2", "e3", "e4", "e5", "e8", "e9", "e10"].flatMap((u) => B[u].quests).filter((x) => x.type === "assign")) {
    for (const it of q.items) {
      for (const f of q.fields) assert.ok(f.options.includes(it[f.key]), `${q.id}: "${it[f.key]}" fehlt in ${f.key}`);
      assert.ok(it.explain && it.from && it.text);
    }
    for (const f of q.fields) {
      const used = new Set(q.items.map((it) => it[f.key]));
      assert.equal(used.size, f.options.length, `${q.id}: nicht jede Antwort in ${f.key} kommt vor`);
    }
  }
});

test("E8: Frag-Bot hat in jeder Antwort genau zwei falsche Sätze mit Korrektur", () => {
  const q = B.e8.quests.find((x) => x.type === "spot");
  for (const r of q.rounds) {
    const wrong = r.sentences.filter((s) => s.wrong);
    assert.equal(wrong.length, 2);
    for (const s of wrong) assert.ok(s.fix);
    assert.ok(r.lexicon.length >= 3);
  }
});

test("E9: jedes Paket hat einen Weg um die kaputten Router herum", () => {
  const N = B.net;
  for (const q of B.e9.quests.filter((x) => x.type === "route")) {
    q.levels.forEach((lv, i) => {
      const ids = lv.nodes.map((n) => n.id);
      assert.equal(new Set(ids).size, ids.length, `${q.id} Paket ${i + 1}: doppelte Knoten`);
      for (const e of lv.edges) for (const id of e) assert.ok(ids.includes(id), `${q.id} Paket ${i + 1}: unbekannter Knoten ${id}`);
      for (const id of lv.broken || []) assert.equal(lv.nodes.find((n) => n.id === id).kind, "router", "nur Router gehen kaputt");
      assert.ok(N.shortest(lv) > 0, `${q.id} Paket ${i + 1}: kein Weg`);
      for (const n of lv.nodes) if (n.kind !== "router") assert.ok(n.label, "Client und Server brauchen ein Schild");
      for (const n of lv.nodes) assert.ok(n.x >= 30 && n.x <= (lv.w || 600) - 30 && n.y >= 30 && n.y <= (lv.h || 360) - 30, `${n.id} liegt am Rand`);
      if (lv.ask) assert.ok(lv.ask.options.includes(lv.ask.answer) && lv.ask.explain);
      else assert.ok(lv.explain);
    });
  }
});

test("E9: Kaputte Router machen den Weg länger oder sperren ihn nicht ganz", () => {
  const N = B.net;
  const lv = B.e9.quests[0].levels[1];
  assert.ok(N.shortest(lv) >= N.shortest(Object.assign({}, lv, { broken: [] })));
  // Paket 3 muss über den Mail-Server laufen
  const l3 = B.e9.quests[0].levels[2];
  assert.equal(N.shortest(Object.assign({}, l3, { broken: (l3.broken || []).concat([]) })), 6);
  assert.ok(N.validPath(l3, ["handy", "a", "c", "mail", "g", "h", "oma"]));
  assert.ok(!N.validPath(l3, ["handy", "b", "c", "mail", "g", "h", "oma"]), "kaputter Router darf nicht gehen");
});

test("E9: Foto in drei Paketen hat getrennte Wege, und ein unbedachter Weg blockiert", () => {
  const lv = B.e9.quests[0].levels[3];
  const ways = B.net.splitPaths(lv, lv.packets);
  assert.equal(ways.length, 3);
  const used = ways.flatMap((p) => p.slice(1, -1));
  assert.equal(new Set(used).size, used.length, "kein Router doppelt");
  for (const p of ways) assert.ok(B.net.validPath(lv, p));
  assert.equal(B.net.splitPaths(lv, 4), null);
  assert.equal(B.net.splitPaths(Object.assign({}, lv, { broken: ["a", "e", "h"] }), 2), null, "über Kreuz blockiert");
  assert.deepEqual([...lv.arrive].sort(), [1, 2, 3]);
  assert.notDeepEqual(lv.arrive, [1, 2, 3], "sonst gibt es nichts zu sortieren");
  assert.ok(require("node:fs").existsSync(path.join(__dirname, "..", lv.photo)) && lv.photoAlt);
});

test("assign: zweite Antworten (also) sind gültige, andere Optionen", () => {
  for (const u of B.places.map((p) => B[p.id]).filter(Boolean)) for (const q of u.quests.filter((x) => x.type === "assign")) for (const it of q.items) for (const [key, list] of Object.entries(it.also || {})) {
    const field = q.fields.find((f) => f.key === key);
    assert.ok(field, `${q.id}: Feld ${key} fehlt`);
    for (const o of list) assert.ok(field.options.includes(o) && o !== it[key], `${q.id}: ${o}`);
  }
});

test("E9 Medien-Waage: beide Seiten, begründete Karten und Pläne, Gewicht schlägt Anzahl", () => {
  const q = B.e9.quests.find((x) => x.type === "waage");
  for (const r of q.rounds) {
    for (const side of ["pro", "contra"]) assert.ok(r.cards.some((c) => c.side === side), `${r.who}: ${side} fehlt`);
    for (const c of r.cards) assert.ok(c.why && ["pro", "contra"].includes(c.side));
    for (const p of r.plans) assert.ok(p.why);
    assert.ok(r.plans.some((p) => p.ok) && r.plans.some((p) => !p.ok), r.who);
  }
  const paul = q.rounds.find((r) => r.who === "Paul").cards;
  assert.equal(paul.filter((c) => c.side === "pro").length, paul.filter((c) => c.side === "contra").length);
  assert.ok(B.waageTilt(paul) > 0, "Waage neigt sich zu Dagegen");
  assert.equal(B.waageTilt([]), 0);
  // Was die Schlusserklärung behauptet, muss stimmen
  for (const who of ["Ayla", "Ben"]) assert.equal(q.rounds.find((r) => r.who === who).plans.filter((p) => p.ok).length, 2);
});

test("E9 Hass oder Kritik?: beide Arten je Beitrag, Bausteine haben genau eine gute Wahl", () => {
  const q = B.e9.quests.find((x) => x.type === "wache");
  for (const r of q.rounds) {
    assert.equal(r.comments.filter((c) => c.hate).length, 2);
    assert.ok(r.comments.filter((c) => !c.hate).length >= 2);
    for (const c of r.comments) assert.ok(c.note);
    for (const s of r.slots) {
      assert.equal(s.options.filter((o) => o.ok).length, 1, `${r.post.who}: ${s.label}`);
      for (const o of s.options) assert.ok(o.ok || o.why);
    }
  }
});

test("E9/E10: jedes Bild gibt es wirklich und hat einen Alternativtext", () => {
  const fs = require("node:fs");
  for (const q of [...B.e9.quests, ...B.e10.quests]) for (const x of q.items || q.rounds || []) {
    const it = x.post || x;
    if (!it.img) continue;
    assert.ok(fs.existsSync(path.join(__dirname, "..", it.img)), `${it.img} fehlt`);
    assert.ok(it.alt, `${it.img} ohne alt`);
  }
});

test("E10: Quellenangaben folgen TULLU, falsche Bausteine sind wirklich anders", () => {
  for (const q of B.e10.quests.filter((x) => x.type === "build")) {
    for (const r of q.rounds) {
      assert.equal(r.pieces.length, q.parts.length);
      assert.equal(r.info.length, q.parts.length);
      for (const e of r.extra) assert.ok(!r.pieces.includes(e), `${e} ist doppelt`);
      assert.equal(new Set(r.pieces.concat(r.extra)).size, r.pieces.length + r.extra.length);
      // Jeder richtige Baustein steht so oder als Teil im Infokärtchen
      r.pieces.forEach((p, i) => assert.ok(p.includes(r.info[i][1]), `${p} passt nicht zu ${r.info[i][1]}`));
    }
  }
});

test("E3/E10: jedes Plakat-Paar hat genau ein passendes Plakat", () => {
  for (const q of [...B.e3.quests, ...B.e10.quests].filter((x) => x.type === "pick")) {
    for (const r of q.rounds) {
      assert.equal(r.posters.length, 2);
      assert.ok(r.good === 0 || r.good === 1);
      assert.ok(r.goal && r.explain);
    }
  }
});

test("Mischen verliert keine Bausteine", () => {
  const a = ["a", "b", "c", "d"];
  let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  assert.deepEqual(B.shuffle(a, rnd).slice().sort(), a);
});

// ---------- Westinsel (Klasse 5) ----------
test("E2: jede Suche findet mindestens eine, aber nicht alle Seiten", () => {
  for (const q of B.e2.quests.filter((x) => x.type === "search")) {
    const ids = q.pages.map((p) => p.id);
    assert.equal(new Set(ids).size, ids.length, "Seitennummern doppelt");
    for (const r of q.rounds) {
      const hits = B.searchHits(q.pages, r.query);
      assert.ok(hits.length > 0 && hits.length < q.pages.length, `${r.query.join(" ")}: ${hits.length} Treffer`);
      for (const w of r.query) assert.ok(B.searchIndex(q.pages).some(([x]) => x === w), `${w} fehlt im Index`);
      assert.ok(r.explain);
    }
  }
  // Mehr Suchwörter heißt weniger (oder gleich viele) Treffer
  const q = B.e2.quests[0];
  assert.deepEqual(B.searchHits(q.pages, ["igel", "winterschlaf"]), [1, 3]);
  assert.deepEqual(B.searchHits(q.pages, ["igel", "futter", "garten"]), [2]);
});

test("E3: jeder Gestaltungsauftrag ist am Anfang noch nicht erfüllt und mit dem Ziel lösbar", () => {
  for (const q of B.e3.quests.filter((x) => x.type === "format")) {
    for (const r of q.rounds) {
      assert.ok(B.formatDiff(r.lines, B.formatStart(r.lines)).length > 0, `${r.task}: schon fertig`);
      const goal = r.lines.map((L) => ({ p: Object.assign({}, L.g), s: L.segs.map((x) => Object.assign({}, x.g)) }));
      assert.deepEqual(B.formatDiff(r.lines, goal), []);
      assert.ok(r.task && r.explain);
    }
  }
});

test("E5: jede Chat-Szene hat genau eine passende Antwort, alle mit Rückmeldung", () => {
  for (const q of B.e5.quests.filter((x) => x.type === "chat")) {
    assert.ok(q.group);
    for (const r of q.rounds) {
      assert.equal(r.options.filter((o) => o.ok).length, 1, r.ask);
      for (const o of r.options) assert.ok(o.t && o.explain);
      assert.ok(r.msgs.length > 0);
    }
  }
});

test("Westinsel: alle Orte E1–E5 sind spielbar und nutzen nur bekannte Quest-Typen", () => {
  const known = ["assign", "spot", "build", "pick", "route", "codes", "robot", "predict", "search", "format", "chat", "tresor", "lupe", "fehler", "trail", "rewrite", "waage", "wache"];
  for (const id of ["e1", "e2", "e3", "e4", "e5"]) {
    assert.equal(B.places.find((p) => p.id === id).status, "play");
    assert.ok(B[id].teaser && B[id].merksatz);
    for (const q of B[id].quests) assert.ok(known.includes(q.type), `${q.id}: ${q.type}`);
  }
});

const W = (t) => ["e1", "e2", "e3", "e4", "e5"].flatMap((u) => B[u].quests).filter((q) => q.type === t);

test("E1 Tresor: jeder Auftrag ist mit höchstens sechs Bausteinen ohne bekannte Infos lösbar", () => {
  for (const q of W("tresor")) {
    const free = q.blocks.filter((b) => !b.known);
    // bestes Passwort: Bausteine mit den meisten Bits zuerst
    const best = free.slice().sort((a, b) => B.tresorBits([b]) - B.tresorBits([a])).slice(0, 6);
    for (const r of q.rounds) assert.ok(B.tresorSeconds(best) >= r.goal * B.YEAR, r.task);
    assert.ok(q.blocks.some((b) => b.known), "es gibt Glitchi-Fallen");
    // ein einzelnes Wort hält nicht einmal einen Tag
    assert.ok(B.tresorSeconds([free[0]]) < 86400);
  }
});

test("E2 Lupe: jede Seite hat mehrere Hinweise und ein gültiges Urteil", () => {
  for (const q of W("lupe")) for (const r of q.rounds) {
    assert.ok(q.verdicts.includes(r.verdict));
    assert.ok(r.parts.filter((p) => p.clue).length >= 3);
    assert.ok(r.parts.some((p) => !p.clue), "es gibt auch Stellen ohne Hinweis");
  }
  assert.deepEqual(new Set(W("lupe")[0].rounds.map((r) => r.verdict)).size, 3);
});

test("E3 Fehlerbild: jedes Blatt hat Fehler mit Erklärung und auch richtige Stellen", () => {
  for (const q of W("fehler")) for (const r of q.rounds) {
    const bad = r.parts.filter((p) => p.bad);
    assert.ok(bad.length >= 3);
    for (const p of bad) assert.ok(p.note && p.good && p.bad !== p.good);
    assert.ok(r.parts.some((p) => !p.bad));
  }
});

test("E4 Datenspuren: jede Station hat eine Spur-Antwort und eine sichere Antwort", () => {
  for (const q of W("trail")) {
    for (const st of q.stations) {
      assert.equal(st.options.filter((o) => o.leak).length, 1, st.title);
      assert.ok(st.options.some((o) => !o.leak));
      for (const o of st.options) if (o.leak) assert.ok(o.leak.fact && o.leak.ad);
    }
    assert.ok(q.dealer.after1 && q.dealer.after2);
  }
});

test("E5 Entschärfen: freundliche Bausteine erreichen das Ziel, Ausweichen zählt nicht", () => {
  for (const q of W("rewrite")) for (const r of q.rounds) {
    const best = {};
    r.slots.forEach((s, i) => { let k = -1; s.options.forEach((o, j) => { if (!o.vague && (k < 0 || o.v > s.options[k].v)) k = j; }); best[i] = k; });
    assert.ok(B.rewriteScore(r, best) >= r.goal, r.orig);
    const worst = {};
    r.slots.forEach((s, i) => { worst[i] = s.options.reduce((k, o, j) => (o.v < s.options[k].v ? j : k), 0); });
    assert.ok(B.rewriteScore(r, worst) < 0);
    assert.ok(r.slots.some((s) => s.options.some((o) => o.vague && o.why)));
  }
});

test("Westinsel: jedes Bild gibt es wirklich und hat einen Alternativtext", () => {
  const fs = require("node:fs");
  const imgs = [];
  for (const u of ["e1", "e2", "e3", "e4", "e5"]) {
    imgs.push([B[u].scene, B[u].sceneAlt]);
    for (const q of B[u].quests) {
      if (q.img) imgs.push([q.img, q.alt]);
      for (const st of q.stations || []) imgs.push([st.img, st.alt]);
      if (q.dealer) imgs.push([q.dealer.img, q.dealer.alt]);
    }
  }
  for (const [img, alt] of imgs) {
    assert.ok(img && fs.existsSync(path.join(__dirname, "..", img)), `${img} fehlt`);
    assert.ok(alt, `${img} ohne alt`);
  }
});

test("Karten- und Kopfbilder: jede Datei gibt es wirklich, keine Einordnen-Quest bleibt ohne Bilder", () => {
  const fs = require("node:fs");
  const has = (p) => fs.existsSync(path.join(__dirname, "..", p));
  for (const u of ["e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "e10"]) {
    for (const q of B[u].quests) {
      if (q.pic) assert.ok(has(q.pic), `${q.pic} fehlt`);
      if (q.type !== "assign") continue;
      q.items.forEach((it, i) => {
        const pic = it.img || (q.pics ? `assets/items/${q.id}-${i + 1}.webp` : "");
        assert.ok(pic || it.demo, `${q.id} Karte ${i + 1} hat weder Bild noch Beispiel`);
        if (pic) assert.ok(has(pic), `${pic} fehlt`);
      });
    }
  }
});

// ---------- „Lena erklärt“ ----------
require(path.join(__dirname, "..", "content/help.js"));
require(path.join(__dirname, "..", "content/help-audio.js"));
require(path.join(__dirname, "..", "js/help.js"));
const fs = require("node:fs");
const allQuests = B.places.flatMap((p) => B[p.id].quests);

test("Hilfe: jede Quest hat genau eine vollständige Erklärung", () => {
  assert.deepEqual(Object.keys(B.help).sort(), allQuests.map((q) => q.id).sort());
  for (const [id, h] of Object.entries(B.help)) {
    assert.ok(h.title && h.words.length >= 1, id);
    assert.equal(h.scenes.length, 3, id);
    for (const s of h.scenes) {
      assert.ok(s.t.length >= 50 && s.t.length <= 260, `${id}: Szene zu kurz oder zu lang (${s.t.length})`);
      assert.ok(s.fig.length, id);
    }
    assert.ok(h.check.o.length >= 2 && h.check.o[h.check.a] && h.check.why, id);
    assert.equal(new Set(h.check.o).size, h.check.o.length, id);
  }
});

test("Hilfe: Sätze sind kurz (höchstens 20 Wörter)", () => {
  for (const [id, h] of Object.entries(B.help)) for (const s of h.scenes)
    for (const sentence of s.t.split(/[.!?:]\s/)) assert.ok(sentence.split(/\s+/).length <= 20, `${id}: ${sentence}`);
});

test("Hilfe: Bilder lassen sich zeichnen, Links sind bekannt und verschlüsselt", () => {
  for (const [id, h] of Object.entries(B.help)) {
    for (const f of h.scenes.map((s) => s.fig).concat(h.check.fig ? [h.check.fig] : [])) assert.doesNotMatch(B.helpFig(f), /undefined|NaN/, id);
    for (const k of h.more) assert.match((B.helpLinks[k] || {}).url || "", /^https:\/\//, `${id}: ${k}`);
  }
  for (const k of Object.keys(B.helpLinks)) assert.ok(Object.values(B.help).some((h) => h.more.includes(k)), `Link ${k} wird nicht benutzt`);
});

test("Hilfe: Robo stößt in den Beispielen nirgends an, und die Probierfragen stimmen", () => {
  const each = (o, fn) => o.fig.forEach((f) => f.robo && fn(f.robo));
  for (const h of Object.values(B.help)) h.scenes.concat(h.check.fig ? [h.check] : []).forEach((s) => each(s, (r) => {
    assert.ok(!R.simulate(R.parseMap(r.map), r.dir, r.program).some((st) => st.crash), h.title);
  }));
  const last = (dir, prog) => { const st = R.simulate(R.parseMap(["...", ".S.", "..."]), dir, prog); return st[st.length - 1].d; };
  assert.equal(last("S", [["rechts"]]), "W");
  assert.equal(last("N", [["wiederhole", 2, [["rechts"]]]]), "S");
});

test("Hilfe: verrät keine Karte der Quest wörtlich", () => {
  for (const q of allQuests.filter((x) => x.type === "assign")) {
    const h = B.help[q.id], text = JSON.stringify([h.scenes.map((s) => s.t), h.check]);
    for (const it of q.items) assert.ok(!text.includes(it.text) || it.text.length < 12, `${q.id}: ${it.text}`);
  }
});

test("Hilfe: Aufnahmen passen zu Texten und Dateien", () => {
  const keys = new Set(Object.values(B.help).flatMap((h) => h.scenes.map((s) => B.textKey(s.t))));
  const dir = path.join(__dirname, "../assets/audio");
  for (const [k, f] of Object.entries(B.helpAudio)) {
    assert.ok(keys.has(k), `Aufnahme ohne Text: ${f} (game/tools/record-help.mjs neu ausführen)`);
    assert.ok(fs.statSync(path.join(dir, f)).size > 5000, f);
  }
  assert.deepEqual(fs.readdirSync(dir).sort(), Object.values(B.helpAudio).sort());
});
