const pptxgen = require("pptxgenjs");
const fs = require("fs");
const SK = process.argv[2], ICONS = process.argv[3], LENA = process.argv[4], OUT = process.argv[5];
const { applyTheme } = require(SK + "/scripts/apply_theme.js");
const THEME = { name: "IuM Grimmelshausen", headFontFace: "Arial", bodyFontFace: "Arial",
  colors: { dk1: "1A1A1A", lt1: "FFFFFF", dk2: "1F4E79", lt2: "DEEAF6", accent1: "1F4E79", accent2: "F2B705",
    accent3: "8B1718", accent4: "2E6B30", accent5: "5B2C83", accent6: "595959", hlink: "1F4E79", folHlink: "5B2C83" } };
const b64 = p => "image/png;base64," + fs.readFileSync(p).toString("base64");
const dim = p => { const b = fs.readFileSync(p); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
const lena = (pose, h) => { const p = `${LENA}/Lena_${pose}.png`, d = dim(p); return { data: b64(p), h, w: h * d.w / d.h }; };

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.theme = { headFontFace: "Arial", bodyFontFace: "Arial" };
pres.author = "Michael Schnirch"; pres.title = "IuM Vorlage Präsentation";
const C = pres.SchemeColor;
const FOOT = "IuM 6  ·  E10 Medienprodukte  ·  Grimmelshausen-Gymnasium Offenburg  ·  CC BY-NC-SA 4.0";
const footer = (dark) => [
  { text: { text: FOOT, options: { x: 0.5, y: 5.25, w: 8.2, h: 0.25, fontSize: 9, color: dark ? C.background2 : C.accent6, margin: 0 } } },
];
const num = (dark) => ({ x: 9.0, y: 5.25, w: 0.5, h: 0.25, fontSize: 9, color: dark ? C.background2 : C.accent6, align: "right" });

const titlePh = { x: 0.5, y: 0.35, w: 9.0, h: 0.75, fontSize: 30, bold: true, color: C.text2, valign: "middle", margin: 0, align: "left" };

pres.defineSlideMaster({ title: "IuM Titel", background: { color: "1F4E79" },
  objects: [ ...footer(true),
    { image: Object.assign({ x: 7.3, y: 0.75 }, lena("winkt", 4.3)) },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 1.5, w: 6.6, h: 1.6, fontSize: 40, bold: true, color: C.background1, valign: "bottom", margin: 0, align: "left" }, text: "Titel der Stunde" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.5, y: 3.25, w: 6.6, h: 0.9, fontSize: 20, color: C.background2, valign: "top", margin: 0, align: "left" }, text: "Einheit · Klasse" } } ],
  slideNumber: num(true) });

pres.defineSlideMaster({ title: "IuM Abschnitt", background: { color: "DEEAF6" },
  objects: [ ...footer(false),
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 1.9, w: 7.0, h: 1.2, fontSize: 36, bold: true, color: C.text2, valign: "middle", margin: 0, align: "left" }, text: "Abschnitt" } } ],
  slideNumber: num(false) });

pres.defineSlideMaster({ title: "IuM Inhalt", background: { color: "FFFFFF" },
  objects: [ ...footer(false),
    { placeholder: { options: Object.assign({ name: "title", type: "title" }, titlePh), text: "Folientitel" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.5, y: 1.3, w: 9.0, h: 3.7, fontSize: 22, color: C.text1, valign: "top", margin: 0, paraSpaceAfter: 8 }, text: "Text" } } ],
  slideNumber: num(false) });

pres.defineSlideMaster({ title: "IuM Text und Bild", background: { color: "FFFFFF" },
  objects: [ ...footer(false),
    { placeholder: { options: Object.assign({ name: "title", type: "title" }, titlePh), text: "Folientitel" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.5, y: 1.3, w: 4.5, h: 3.7, fontSize: 22, color: C.text1, valign: "top", margin: 0, paraSpaceAfter: 8 }, text: "Text" } },
    { placeholder: { options: { name: "bild", type: "pic", x: 5.3, y: 1.3, w: 4.2, h: 3.2, color: C.text1 }, text: "Bild" } },
    { placeholder: { options: { name: "quelle", type: "body", x: 5.3, y: 4.55, w: 4.2, h: 0.35, fontSize: 10, color: C.accent6, margin: 0 }, text: "Bildquelle: Urheber, Lizenz, Link" } } ],
  slideNumber: num(false) });

pres.defineSlideMaster({ title: "IuM Nur Titel", background: { color: "FFFFFF" },
  objects: [ ...footer(false), { placeholder: { options: Object.assign({ name: "title", type: "title" }, titlePh), text: "Folientitel" } } ],
  slideNumber: num(false) });

// --- Beispielfolien ---
let s = pres.addSlide({ masterName: "IuM Titel" });
s.addText("Titel der Stunde", { placeholder: "title" });
s.addText("E10 Medienprodukte · Klasse 6", { placeholder: "body" });

s = pres.addSlide({ masterName: "IuM Abschnitt" });
s.addText("Abschnitt: Neues Thema", { placeholder: "title" });
s.addImage(Object.assign({ x: 7.6, y: 1.0, objectName: "Lena" }, lena("denkt", 3.9)));

s = pres.addSlide({ masterName: "IuM Inhalt" });
s.addText("Folientitel in 30 pt", { placeholder: "title" });
s.addText([
  { text: "Höchstens fünf Zeilen pro Folie", options: { bullet: true, breakLine: true } },
  { text: "Schrift mindestens 22 pt, damit es hinten im Raum lesbar ist", options: { bullet: true, breakLine: true } },
  { text: "Fachbegriffe blau und fett, z. B. Algorithmus", options: { bullet: true } },
], { placeholder: "body" });

s = pres.addSlide({ masterName: "IuM Text und Bild" });
s.addText("Text und Bild", { placeholder: "title" });
s.addText([{ text: "Links der Text, rechts ein Bild", options: { bullet: true, breakLine: true } }, { text: "Unter jedes Bild gehört die Quelle", options: { bullet: true } }], { placeholder: "body" });
s.addText("Bildquelle: Urheber, Titel, Lizenz (z. B. CC BY 4.0), Link", { placeholder: "quelle" });

// Merke-Folie
s = pres.addSlide({ masterName: "IuM Nur Titel" });
s.addText("Merke", { placeholder: "title" });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.35, w: 7.0, h: 2.6, fill: { color: C.background2 }, line: { color: C.text2, width: 1.5 }, rectRadius: 0.1, objectName: "Merkkasten" });
s.addImage({ data: b64(`${ICONS}/merke.png`), x: 0.75, y: 1.6, w: 0.6, h: 0.6, objectName: "Icon Merke" });
s.addText("Ein Algorithmus ist eine eindeutige Schritt-für-Schritt-Anleitung, die ein Problem löst.", { x: 1.55, y: 1.55, w: 5.7, h: 2.2, fontSize: 24, color: C.text1, valign: "top", margin: 0, isTextBox: true });
s.addImage(Object.assign({ x: 7.95, y: 1.0, objectName: "Lena" }, lena("tipp", 3.9)));

// Aufgabe-Folie
s = pres.addSlide({ masterName: "IuM Nur Titel" });
s.addText("Aufgabe", { placeholder: "title" });
const rows = [["partner", "Arbeitet zu zweit.", "Lest den Text auf dem Arbeitsblatt."], ["schreiben", "Notiert drei Merkmale.", "Nutzt die Tabelle in Aufgabe 2."], ["sprechen", "Stellt euer Ergebnis vor.", "Eine Person spricht, die andere zeigt."]];
rows.forEach((r, i) => {
  const y = 1.35 + i * 1.15;
  s.addImage({ data: b64(`${ICONS}/${r[0]}.png`), x: 0.5, y, w: 0.75, h: 0.75, objectName: "Icon " + r[0] });
  s.addText([{ text: r[1], options: { bold: true, color: C.text2, breakLine: true } }, { text: r[2], options: { color: C.text1, fontSize: 18 } }],
    { x: 1.45, y: y - 0.05, w: 6.0, h: 0.9, fontSize: 22, valign: "middle", margin: 0, isTextBox: true });
});
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.7, y: 1.35, w: 1.8, h: 0.9, fill: { color: C.accent2 }, line: { color: C.accent2 }, rectRadius: 0.1, objectName: "Zeit" });
s.addText("10 Min.", { x: 7.7, y: 1.35, w: 1.8, h: 0.9, fontSize: 26, bold: true, color: C.text1, align: "center", valign: "middle", margin: 0, isTextBox: true });

// Quellen-Folie
s = pres.addSlide({ masterName: "IuM Inhalt" });
s.addText("Quellen", { placeholder: "title" });
s.addText([
  { text: "Folie 4: Foto „Titel“ von Urheber, CC BY 4.0, Link", options: { breakLine: true } },
  { text: "Lena und Icons: eigene Gestaltung (KI-gestützt)", options: { breakLine: true } },
  { text: "Diese Präsentation: CC BY-NC-SA 4.0, Michael Schnirch" },
], { placeholder: "body", fontSize: 18 });

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
})();
