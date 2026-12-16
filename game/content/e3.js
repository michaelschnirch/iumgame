// Ort E3 Druckerei Buchstabensalat – Bildungsplan 3.1.5.1 (3), (5)–(9).
// Zeichen- und Absatzformate, Aufzählung, Tabelle als Objektart, Rückgängig (Bedienkonzept aus E1);
// Gestaltungsziel: Form passt zu Inhalt und Wirkung. Der Steckbrief knüpft an die Recherche in E2 an.
//
// Quest-Typ "format" (js/west.js): rounds mit task (Auftrag), lines (Zeilen) und explain.
//   Eine Zeile besteht aus Stücken (segs). s = so sieht es am Anfang aus, g = so soll es am Ende sein.
//   Zeichenformate je Stück: b fett, i kursiv, u unterstrichen. Absatzformate je Zeile: h Überschrift,
//   li Aufzählung, c zentriert. Was nicht angegeben ist, ist aus.
// Quest-Typen "assign" (content/e8.js) und "pick" (content/e10.js).
// Quest-Typ "fehler" (js/west2.js): parts mit good (richtig, HTML) und bei Fehlern bad (verpfuscht) und note.
window.BITANIA = window.BITANIA || {};
(function () {
  const t = (text, g, s) => ({ t: text, g: g || {}, s: s || {} });
  const line = (segs, g, s) => ({ segs: Array.isArray(segs) ? segs : [t(segs)], g: g || {}, s: s || {} });

  window.BITANIA.e3 = {
    id: "e3",
    scene: "assets/west/e3-szene.webp", sceneAlt: "In der Druckerei fliegen Blätter herum, die Druckerin rauft sich die Haare, Glitchi versteckt sich.",
    teaser: "In der Druckerei soll Lenas Igel-Steckbrief gedruckt werden. Aber Glitchi hat im Schreibprogramm herumgedrückt: Alles ist klein, durcheinander und schief. Die Druckerin rauft sich die Haare. Hilfst du Lena, den Text so zu gestalten, dass man ihn gern liest?",
    merksatz: "Zeichenformate wie fett, kursiv oder die Schriftgröße gelten für einzelne Buchstaben und Wörter. Absatzformate wie Überschrift, Aufzählung oder zentriert gelten für den ganzen Absatz. Eine Tabelle ordnet Infos in Zeilen und Spalten. Gestalte so, dass die Form zum Inhalt und zum Ziel passt: lieber wenig, aber einheitlich.",
    quests: [
      {
        id: "e3-q1", type: "assign", title: "Zeichen oder Absatz?", unit: "Format",
        intro: "Im Schreibprogramm gibt es zwei Arten von Formaten. Zeichenformate ändern einzelne Buchstaben oder Wörter. Absatzformate ändern den ganzen Absatz. Was ist was?",
        hint: "Kannst du es für ein einzelnes Wort mitten im Satz einstellen? Dann ist es ein Zeichenformat.",
        fields: [{ key: "kind", label: "Was ist das?", options: ["Zeichenformat", "Absatzformat"] }],
        items: [
          { from: "Format", text: "fett", demo: '<p>Der Igel hat <b>Stacheln</b>.</p><p>Er frisst Käfer.</p>', kind: "Zeichenformat", explain: "Ein einzelnes Wort kann fett sein, der Rest nicht. Fett ist ein Zeichenformat." },
          { from: "Format", text: "zentriert", demo: '<p style="text-align:center">Der Igel hat Stacheln.</p><p>Er frisst Käfer.</p>', kind: "Absatzformat", explain: "Zentriert wird immer die ganze Zeile bis zum nächsten Absatz." },
          { from: "Format", text: "kursiv", demo: '<p>Der Igel hat <i>Stacheln</i>.</p><p>Er frisst Käfer.</p>', kind: "Zeichenformat", explain: "Kursiv geht auch für ein einzelnes Wort." },
          { from: "Format", text: "Aufzählung mit Punkten", demo: '<ul><li>Der Igel hat Stacheln.</li><li>Er frisst Käfer.</li></ul>', kind: "Absatzformat", explain: "Jeder Absatz bekommt einen eigenen Aufzählungspunkt." },
          { from: "Format", text: "Schriftfarbe", demo: '<p>Der Igel hat <span style="color:#c0392b">Stacheln</span>.</p><p>Er frisst Käfer.</p>', kind: "Zeichenformat", explain: "Du kannst einen einzelnen Buchstaben rot färben. Das ist ein Zeichenformat." },
          { from: "Format", text: "Zeilenabstand", demo: '<p style="line-height:2.2">Der Igel hat Stacheln. Er frisst gern Käfer und Würmer und schläft im Winter.</p>', kind: "Absatzformat", explain: "Der Abstand zwischen den Zeilen gilt für den ganzen Absatz." },
          { from: "Format", text: "Schriftgröße", demo: '<p>Der Igel hat <span style="font-size:1.6em">Stacheln</span>.</p><p>Er frisst Käfer.</p>', kind: "Zeichenformat", explain: "Auch die Größe lässt sich für einzelne Zeichen ändern." },
          { from: "Format", text: "Überschrift", demo: '<h3>Der Igel</h3><p>Er hat Stacheln und frisst Käfer.</p>', kind: "Absatzformat", explain: "Eine Überschrift ist ein ganzer Absatz mit einer eigenen Vorlage." },
          { from: "Format", text: "unterstrichen", demo: '<p>Der Igel hat <u>Stacheln</u>.</p><p>Er frisst Käfer.</p>', kind: "Zeichenformat", explain: "Unterstreichen kannst du einzelne Wörter." }
        ]
      },
      {
        id: "e3-q2", type: "format", pic: "assets/quests/e3-q2.webp", title: "Steckbrief retten",
        intro: "Tippe im Text auf ein Wort und dann auf ein Format. Mit Rückgängig machst du einen Schritt zurück, genau wie mit Strg + Z.",
        rounds: [
          {
            task: "Mach die erste Zeile zur Überschrift. Schreib das Wort „Stacheln“ fett.",
            lines: [
              line("Der Igel", { h: true }),
              line([t("Ein Igel hat etwa 7000 "), t("Stacheln", { b: true }), t(".")]),
              line("Er ist vor allem nachts unterwegs.")
            ],
            explain: "Die Überschrift gilt für die ganze Zeile, also ein Absatzformat. Fett gilt nur für das eine Wort, also ein Zeichenformat."
          },
          {
            task: "Mach aus den drei Futter-Zeilen eine Aufzählung. Die Überschrift bleibt.",
            lines: [
              line("Was frisst der Igel?", { h: true }, { h: true }),
              line("Käfer", { li: true }),
              line("Regenwürmer", { li: true }),
              line("Schnecken", { li: true })
            ],
            hint: "Jede Futter-Zeile braucht einen eigenen Aufzählungspunkt.",
            explain: "Eine Aufzählung macht Listen übersichtlich. Jeder Punkt ist ein eigener Absatz."
          },
          {
            task: "Glitchi hat ein Wort unterstrichen. Mach das weg. Zentriere die Überschrift und schreib den Namen der Quelle kursiv.",
            lines: [
              line("Steckbrief: Igel", { h: true, c: true }, { h: true }),
              line([t("Igel sind "), t("Säugetiere", {}, { u: true }), t(".")]),
              line([t("Quelle: "), t("Kinderlexikon Wissenswelt", { i: true })])
            ],
            hint: "Tippe das unterstrichene Wort an und dann noch einmal auf U.",
            explain: "Jetzt passt alles. Die Quelle gehört immer unter den Steckbrief, das hast du am Suchturm gelernt."
          }
        ]
      },
      {
        id: "e3-q3", type: "fehler", pic: "assets/quests/e3-q3.webp", title: "Fehlerbild an der Druckpresse",
        intro: "Glitchi hat Lenas Blätter verpfuscht, bevor sie in die Druckpresse kommen. Finde alle Gestaltungsfehler und tippe sie an. Achtung: Nicht alles ist falsch!",
        rounds: [
          { parts: [
              { bad: '<h3><span style="color:#d8402b;font-family:serif">D</span><span style="color:#F28C28;font-family:cursive">e</span><span style="color:#2e8b57">r</span> <span style="color:#7b2ff2;font-family:monospace">I</span><span style="color:#2f7fb5;font-family:fantasy">g</span><span style="color:#e83e8c">e</span><span style="color:#F5B921;font-family:cursive">l</span></h3>', good: '<h3>Der Igel</h3>',
                note: "Überschrift in einer Farbe und einer Schrift. Regenbogenschrift ist schwer zu lesen." },
              { bad: '<p style="font-size:10px;font-family:cursive;line-height:1">Der Igel ist ein Säugetier und lebt in Gärten, Hecken und Wäldern.</p>', good: '<p>Der Igel ist ein Säugetier und lebt in Gärten, Hecken und Wäldern.</p>',
                note: "Fließtext in normaler Schrift und lesbarer Größe." },
              { good: '<p>Er ist vor allem nachts unterwegs.</p>' },
              { bad: '<p>Er frisst: Käfer, Würmer, Schnecken, Raupen, Spinnen</p>', good: '<p>Er frisst:</p><ul><li>Käfer</li><li>Würmer</li><li>Schnecken</li><li>Raupen und Spinnen</li></ul>',
                note: "Die Futterliste als Aufzählung: So sieht man alles auf einen Blick." },
              { bad: '<p>Ein Igel ist etwa 25 cm lang und wird etwa 4 Jahre alt, ein Hamster ist etwa 15 cm lang und wird etwa 2 Jahre alt, eine Maus ist etwa 9 cm lang und wird etwa 1 Jahr alt.</p>',
                good: '<table class="ftab"><tr><th>Tier</th><th>Länge</th><th>Alter</th></tr><tr><td>Igel</td><td>etwa 25 cm</td><td>etwa 4 Jahre</td></tr><tr><td>Hamster</td><td>etwa 15 cm</td><td>etwa 2 Jahre</td></tr><tr><td>Maus</td><td>etwa 9 cm</td><td>etwa 1 Jahr</td></tr></table>',
                note: "Der Tiervergleich als Tabelle: Tiere in den Zeilen, Länge und Alter in den Spalten." },
              { good: '<p>Steckbrief von Lena, Klasse 5b</p>' },
              { bad: '<p class="src" style="text-align:right">Quelle:</p>', good: '<p class="src">Quelle: Kinderlexikon Wissenswelt</p>',
                note: "Die Quelle fehlte. Ohne Quelle weiß niemand, woher die Infos stammen." }
            ],
            explain: "Alle fünf Fehler repariert! Eine Schrift, eine Farbe für Überschriften, Aufzählung, Tabelle und Quelle: So sieht ein guter Steckbrief aus." },
          { parts: [
              { good: '<h3>Igel-Ausstellung der 5b</h3>' },
              { bad: '<p>KOMMT ALLE ZU UNSERER AUSSTELLUNG, ES WIRD SUPER, WIR HABEN SEHR VIELE PLAKATE GEMACHT!!!</p>', good: '<p>Kommt alle zu unserer Ausstellung! Wir zeigen unsere Plakate.</p>',
                note: "Alles in Großbuchstaben wirkt wie Schreien und ist schwer zu lesen." },
              { bad: '<p style="color:#f3ead0">Freitag, 10 Uhr, Raum 104</p>', good: '<p><b>Freitag, 10 Uhr, Raum 104</b></p>',
                note: "Hellgelb auf Weiß kann man kaum lesen. Das Wichtigste, Tag, Zeit und Ort, gehört fett und gut sichtbar hin." },
              { bad: '<p style="font-size:30px;letter-spacing:4px">🦔🦔🦔🦔🦔🦔🦔🦔🦔🦔</p>', good: '<p style="font-size:30px">🦔</p>',
                note: "Ein Bild reicht. Zu viele Bilder lenken nur ab." },
              { good: '<p>Es gibt Kuchen!</p>' }
            ],
            explain: "Jetzt ist die Einladung klar: ruhige Schrift, die wichtigen Infos fett und ein Bild statt zehn." }
        ]
      },
      {
        id: "e3-q4", type: "pick", pic: "assets/quests/e3-q4.webp", title: "Was wirkt?",
        intro: "Zum Schluss hängt die Druckerin zwei Entwürfe auf. Lies, was das Blatt bewirken soll, und wähle den passenden Entwurf.",
        rounds: [
          { goal: "Der Steckbrief soll die wichtigsten Igel-Infos übersichtlich zeigen.", good: 0,
            posters: [
              { bg: "#ffffff", ink: "#1F4E79", title: "Der Igel", lines: ["• Säugetier", "• frisst Käfer und Würmer", "• hält Winterschlaf", "Quelle: Kinderlexikon Wissenswelt"], lena: "lupe" },
              { bg: "#ff4fd8", ink: "#fff200", title: "der IGEL!!!", lines: ["der igel ist ein säugetier und frisst käfer und würmer und schnecken und hält winterschlaf und hat stacheln und ist nachts unterwegs"] }
            ],
            explain: "Eine klare Überschrift, eine Aufzählung und gut lesbare Farben: So findet man die Infos schnell. Gelb auf Pink und ein Textblock ohne Punkt sind anstrengend zu lesen." },
          { goal: "Den Stundenplan soll man mit einem Blick lesen können.", good: 1,
            posters: [
              { bg: "#eef2f6", ink: "#52606d", title: "Mein Stundenplan", lines: ["Am Montag habe ich zuerst Mathe und danach Deutsch, dann kommt IuM und am Dienstag ist zuerst Englisch und dann Sport und dann Bio …"] },
              { bg: "#e7f0f8", ink: "#1F4E79", title: "Stundenplan", lines: ["Mo: Mathe · Deutsch · IuM", "Di: Englisch · Sport · Bio", "Mi: Deutsch · Musik · Mathe"], big: true }
            ],
            explain: "Jeder Tag hat eine eigene Zeile. Das ist fast schon eine Tabelle. Im Fließtext muss man lange suchen." },
          { goal: "Die Einladung soll neugierig auf die Igel-Ausstellung der 5b machen.", good: 0,
            posters: [
              { bg: "#F5B921", ink: "#14202b", title: "Igel-Ausstellung!", lines: ["Freitag, 10 Uhr, Raum 104", "Kommt vorbei!"], lena: "winkt", big: true },
              { bg: "#d9dde2", ink: "#6b7682", title: "Hinweis", lines: ["Es wird darauf hingewiesen, dass am Freitag um 10 Uhr in Raum 104 eine Ausstellung zum Thema Igel durch die Klasse 5b stattfindet."] }
            ],
            explain: "Kräftige Farbe, große Überschrift, wenige Wörter: Das macht neugierig. Der graue Hinweis klingt wie ein Amtsschreiben." }
        ],
        outro: "Die Druckmaschine rattert, und Lenas Steckbrief kommt perfekt heraus. Die Druckerin hängt ihn ins Schaufenster. Jetzt gestaltest du deinen eigenen Steckbrief in der Textverarbeitung!"
      }
    ]
  };
})();
