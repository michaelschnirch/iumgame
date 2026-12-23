// Nimmt Lenas Stimme für „Lena erklärt“ auf (ElevenLabs-Stimme „Ava“ über fal.ai) und schreibt content/help-audio.js.
// Aufruf:  FAL_KEY=… node game/tools/record-help.mjs e1-q3 e7-q1 …   (oder: all)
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
const VOICE = "AnvlJBAqSLDzEevYr9Ap", MODEL = "fal-ai/elevenlabs/tts/eleven-v3";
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
let chars = 0;
for (const id of want) for (const [i, s] of B.help[id].scenes.entries()) {
  const k = B.textKey(s.t);
  if (out[k]) continue;
  if (!process.env.FAL_KEY) { console.error("FAL_KEY fehlt"); process.exit(1); }
  const r = await fetch("https://fal.run/" + MODEL, { method: "POST", headers: { Authorization: "Key " + process.env.FAL_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ text: s.t, voice: VOICE, language_code: "de", output_format: "mp3_44100_64" }) });
  if (!r.ok) { console.error(id, r.status, (await r.text()).slice(0, 200)); save(); process.exit(1); }
  const mp3 = await fetch((await r.json()).audio.url);
  const name = `${id}-${i + 1}-${k}.mp3`;
  fs.writeFileSync(path.join(dir, name), Buffer.from(await mp3.arrayBuffer()));
  out[k] = name; chars += s.t.length; console.log(name);
}
save(); console.log(`fertig, ${chars} Zeichen neu aufgenommen`);
