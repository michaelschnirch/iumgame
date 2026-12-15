// Ort E3 Druckerei Buchstabensalat – Bildungsplan 3.1.5.1 (3), (5)–(9).
// Zeichen- und Absatzformate, Aufzählung, Tabelle als Objektart, Rückgängig (Bedienkonzept aus E1);
// Gestaltungsziel: Form passt zu Inhalt und Wirkung. Der Steckbrief knüpft an die Recherche in E2 an.
//
// Quest-Typ "format" (js/west.js): rounds mit task (Auftrag), lines (Zeilen) und explain.
//   Eine Zeile besteht aus Stücken (segs). s = so sieht es am Anfang aus, g = so soll es am Ende sein.
//   Zeichenformate je Stück: b fett, i kursiv, u unterstrichen. Absatzformate je Zeile: h Überschrift,
//   li Aufzählung, c zentriert. Was nicht angegeben ist, ist aus.
// Quest-Typen "assign" (content/e8.js) und "pick" (content/e10.js).
window.BITANIA = window.BITANIA || {};
(function () {
  const t = (text, g, s) => ({ t: text, g: g || {}, s: s || {} });
  const line = (segs, g, s) => ({ segs: Array.isArray(segs) ? segs : [t(segs)], g: g || {}, s: s || {} });

  window.BITANIA.e3 = {
    id: "e3",
    teaser: "In der Druckerei soll Lenas Igel-Steckbrief gedruckt werden. Aber Glitchi hat im Schreibprogramm herumgedrückt: Alles ist klein, durcheinander und schief. Die Druckerin rauft sich die Haare. Hilfst du Lena, den Text so zu gestalten, dass man ihn gern liest?",
    merksatz: "Zeichenformate wie fett, kursiv oder die Schriftgröße gelten für einzelne Buchstaben und Wörter. Absatzformate wie Überschrift, Aufzählung oder zentriert gelten für den ganzen Absatz. Eine Tabelle ordnet Infos in Zeilen und Spalten. Gestalte so, dass die Form zum Inhalt und zum Ziel passt: lieber wenig, aber einheitlich.",
    quests: [
      {
        id: "e3-q1", type: "assign", title: "Zeichen oder Absatz?", unit: "Format",
        intro: "Im Schreibprogramm gibt es zwei Arten von Formaten. Zeichenformate ändern einzelne Buchstaben oder Wörter. Absatzformate ändern den ganzen Absatz. Was ist was?",
        hint: "Kannst du es für ein einzelnes Wort mitten im Satz einstellen? Dann ist es ein Zeichenformat.",
        fields: [{ key: "kind", label: "Was ist das?", options: ["Zeichenformat", "Absatzformat"] }],
        items: [
          { from: "Format", text: "fett", kind: "Zeichenformat", explain: "Ein einzelnes Wort kann fett sein, der Rest nicht. Fett ist ein Zeichenformat." },
          { from: "Format", text: "zentriert", kind: "Absatzformat", explain: "Zentriert wird immer die ganze Zeile bis zum nächsten Absatz." },
          { from: "Format", text: "kursiv", kind: "Zeichenformat", explain: "Kursiv geht auch für ein einzelnes Wort." },
          { from: "Format", text: "Aufzählung mit Punkten", kind: "Absatzformat", explain: "Jeder Absatz bekommt einen eigenen Aufzählungspunkt." },
          { from: "Format", text: "Schriftfarbe", kind: "Zeichenformat", explain: "Du kannst einen einzelnen Buchstaben rot färben. Das ist ein Zeichenformat." },
          { from: "Format", text: "Zeilenabstand", kind: "Absatzformat", explain: "Der Abstand zwischen den Zeilen gilt für den ganzen Absatz." },
          { from: "Format", text: "Schriftgröße", kind: "Zeichenformat", explain: "Auch die Größe lässt sich für einzelne Zeichen ändern." },
          { from: "Format", text: "Überschrift", kind: "Absatzformat", explain: "Eine Überschrift ist ein ganzer Absatz mit einer eigenen Vorlage." },
          { from: "Format", text: "unterstrichen", kind: "Zeichenformat", explain: "Unterstreichen kannst du einzelne Wörter." }
        ]
      },
      {
        id: "e3-q2", type: "format", title: "Steckbrief retten",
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
        id: "e3-q3", type: "assign", title: "Welche Form passt?", unit: "Beispiel",
        intro: "Manche Infos passen am besten in eine Tabelle, manche in eine Aufzählung, manche in einen normalen Text. Was passt hier?",
        hint: "Gibt es Zeilen und Spalten, also mehrere Dinge mit denselben Eigenschaften? Dann passt eine Tabelle. Ist es eine einfache Liste? Dann eine Aufzählung.",
        fields: [{ key: "form", label: "Welche Form passt am besten?", options: ["Tabelle", "Aufzählung", "Fließtext"] }],
        items: [
          { from: "Stundenplan", text: "Welches Fach in welcher Stunde, von Montag bis Freitag.", form: "Tabelle", explain: "Tage in den Spalten, Stunden in den Zeilen: Ein Stundenplan ist die klassische Tabelle." },
          { from: "Einkaufszettel", text: "Mehl, Eier, Milch, Äpfel.", form: "Aufzählung", explain: "Eine einfache Liste ohne weitere Angaben passt in eine Aufzählung." },
          { from: "Ferienerlebnis", text: "Lena erzählt, wie sie in den Ferien ein Igelbaby gefunden hat.", form: "Fließtext", explain: "Eine Geschichte schreibt man in ganzen Sätzen als Fließtext." },
          { from: "Tiervergleich", text: "Igel, Hamster und Maus: jeweils Größe, Futter und Lebensdauer.", form: "Tabelle", explain: "Drei Tiere mit denselben drei Eigenschaften: In einer Tabelle kann man sie sofort vergleichen." },
          { from: "Packliste", text: "Was Lena auf die Klassenfahrt mitnimmt.", form: "Aufzählung", explain: "Eine Packliste ist eine Aufzählung zum Abhaken." },
          { from: "Brief an Oma", text: "Lena erzählt Oma von der neuen Schule.", form: "Fließtext", explain: "Ein Brief besteht aus ganzen Sätzen." },
          { from: "Bundesjugendspiele", text: "Name, Weitsprung, Wurf und Sprint für alle Kinder der Klasse.", form: "Tabelle", explain: "Viele Kinder mit denselben Disziplinen: eine Tabelle mit einer Zeile pro Kind." },
          { from: "Regeln im Computerraum", text: "Fünf kurze Regeln, die an der Tür hängen.", form: "Aufzählung", explain: "Kurze Regeln stehen am besten untereinander als Aufzählung." }
        ]
      },
      {
        id: "e3-q4", type: "pick", title: "Was wirkt?",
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
