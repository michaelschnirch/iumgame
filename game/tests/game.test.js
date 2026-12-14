// Logik-Tests für Inhalte und Engines (ohne Browser): node --test game/tests/
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

global.window = {};
for (const f of ["js/robot.js", "js/codes.js", "content/places.js", "content/e6.js", "content/e7.js", "content/e8.js"]) {
  require(path.join(__dirname, "..", f));
}
const B = window.BITANIA;
const R = B.robot;

const s = ["schritt"], l = ["links"], r = ["rechts"];
const w = (n, body) => ["wiederhole", n, body];

// Musterlösungen mit genau "best" Blöcken (Bildungsplan: nur Anweisungen und feste Wiederholung).
const SOLUTIONS = {
  "e7-q1": [[s, s, s, s], [s, s, r, s, s, l, s, s], [s, s, s, r, s, s, r, s, s, s]],
  "e7-q2": [[w(9, [s])], [w(3, [s, r, s, l]), s], [w(3, [s, s, s, r]), s, s]],
};

function endState(map, dir, program) {
  const states = R.simulate(map, dir, program);
  return states[states.length - 1];
}

test("E7: jedes Level ist mit genau best Blöcken lösbar", () => {
  for (const q of B.e7.quests.filter((x) => x.type === "robot")) {
    q.levels.forEach((lv, i) => {
      const m = R.parseMap(lv.map);
      const sol = SOLUTIONS[q.id][i];
      const e = endState(m, lv.dir, sol);
      assert.ok(!e.crash, `${q.id} Level ${i + 1}: Musterlösung fährt gegen die Wand`);
      assert.deepEqual([e.x, e.y], [m.goal.x, m.goal.y], `${q.id} Level ${i + 1}: Ziel nicht erreicht`);
      assert.equal(R.countBlocks(sol), lv.best, `${q.id} Level ${i + 1}: best stimmt nicht`);
    });
  }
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
  Object.values(SOLUTIONS).flat().forEach((p) => check(p, 0));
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
  for (const unit of [B.e6, B.e7, B.e8]) for (const q of unit.quests) assert.match(q.id, pattern);
});

test("E8: jede Einordnung hat genau eine passende Antwort und eine Erklärung", () => {
  for (const q of B.e8.quests.filter((x) => x.type === "assign")) {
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
