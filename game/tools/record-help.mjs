// Nimmt Lenas Stimme für „Lena erklärt“ auf (ElevenLabs-Stimme „Ava“ über fal.ai) und schreibt content/help-audio.js.
// Aufruf:  FAL_KEY=… node game/tools/record-help.mjs e1-q3 e7-q1 …   (oder: all)
// Sprechweise: lebhaft; Szenen mit "calm: true" in content/help.js (Mobbing, Fremde im Chat) ruhig und warm.
// Wer die Sprechweise ändert, zählt STYLE hoch: Dann werden die genannten Quests neu aufgenommen.
// Mit "say" kann eine Szene eine eigene Sprechfassung bekommen, wenn die Stimme ein Wort falsch ausspricht.
// Vorhandene Aufnahmen bleiben, nur neue oder geänderte Texte kosten etwas (rund 0,10 $ je 1000 Zeichen).
// Aufnahmen, deren Text es nicht mehr gibt, werden gelöscht. Der Schlüssel kommt nur aus der Umgebung, nie ins Repo.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
global.window = {};
require(path.join(root, "content/help.js")); require(path.join(root, "content/help-audio.js")); require(path.join(root, "js/help.js"));
const B = global.window.BITANIA, dir = path.join(root, "assets/audio"), out = Object.assign({}, B.helpAudio);
const VOICE = "AnvlJBAqSLDzEevYr9Ap", MODEL = "fal-ai/elevenlabs/tts/eleven-v3", STYLE = "v2";
const LIVELY = { tag: "[excited]", stability: 0.3 }, CALM = { tag: "[warmly]", stability: 0.5 };
const all = Object.keys(B.help), args = process.argv.slice(2), want = args[0] === "all" ? all : args;
if (!want.length || want.some((id) => !B.help[id])) { console.error("Quest angeben, z. B. e1-q3, oder all"); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const save = () => fs.writeFileSync(path.join(root, "content/help-audio.js"),
  `// Von tools/record-help.mjs erzeugt, nicht von Hand ändern. Schlüssel = Prüfsumme des Textes, Wert = Datei in assets/audio/.
// Ändert sich ein Text, passt der Schlüssel nicht mehr, und das Spiel nimmt automatisch die Computerstimme.
window.BITANIA = window.BITANIA || {};
window.BITANIA.helpAudio = ${JSON.stringify(out, null, 2)};
`);
const keys = new Set(all.flatMap((id) => B.help[id].scenes.map((s) => B.textKey(s.t))));
for (const k of Object.keys(out)) if (!keys.has(k)) { fs.rmSync(path.join(dir, out[k]), { force: true }); delete out[k]; }
const jobs = want.flatMap((id) => B.help[id].scenes.map((s, i) => ({ id, s, k: B.textKey(s.t), name: `${id}-${i + 1}-${B.textKey(s.t)}-${STYLE}.mp3` })))
  .filter((j) => out[j.k] !== j.name);
if (jobs.length && !process.env.FAL_KEY) { console.error("FAL_KEY fehlt"); process.exit(1); }
let chars = 0, failed = 0;
async function record({ id, s, k, name }) {
  const how = s.calm ? CALM : LIVELY, text = `${how.tag} ${s.say || s.t}`;
  const r = await fetch("https://fal.run/" + MODEL, { method: "POST", headers: { Authorization: "Key " + process.env.FAL_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ text, voice: VOICE, language_code: "de", stability: how.stability, output_format: "mp3_44100_64" }) });
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`);
  const mp3 = await fetch((await r.json()).audio.url);
  if (!mp3.ok) throw new Error(`Download ${mp3.status}`);
  fs.writeFileSync(path.join(dir, name), Buffer.from(await mp3.arrayBuffer()));
  if (out[k]) fs.rmSync(path.join(dir, out[k]), { force: true });
  out[k] = name; chars += text.length; console.log(name);
}
await Promise.all([1, 2, 3, 4].map(async () => {
  while (jobs.length) { const j = jobs.shift(); try { await record(j); } catch (e) { failed++; console.error(j.name, e.message); } }
}));
for (const k of Object.keys(out).sort((a, b) => out[a].localeCompare(out[b], "de", { numeric: true }))) { const v = out[k]; delete out[k]; out[k] = v; }
save(); console.log(`fertig, ${chars} Zeichen neu aufgenommen, ${failed} fehlgeschlagen`);
process.exit(failed ? 1 : 0);
