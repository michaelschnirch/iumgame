// Ort E2 Suchturm – Bildungsplan 3.1.2.1 (1)–(4) · 3.1.2.2 (6), (7).
// Wie eine Suchmaschine mit ihrem Index arbeitet; Suchstrategien; Kindersuchmaschine;
// Prüfkriterien für Quellen und widersprüchliche Quellen. Die Ergebnisse (Igel-Steckbrief)
// gestaltet Lena danach in der Druckerei (E3). Alle Seiten, Namen und Kanäle sind erfunden.
//
// Quest-Typ "search" (js/west.js): pages = Seiten mit Nummer (id), Titel, Website und den Wörtern,
//   die im Index stehen (klein geschrieben). rounds = Suchanfragen; richtig sind alle Seiten,
//   auf denen alle Suchwörter stehen (wird ausgerechnet).
// Quest-Typ "assign": wie in E8 (siehe content/e8.js).
window.BITANIA = window.BITANIA || {};
window.BITANIA.e2 = {
  id: "e2",
  teaser: "Vom Suchturm aus sieht man die ganze Insel. Hier wohnt Bitanias Suchmaschine. Lena braucht Infos für einen Steckbrief über Igel. Doch Glitchi hat auf manche Seiten Unsinn geschrieben, und zwei Seiten behaupten genau das Gegenteil. Hilfst du Lena, gut zu suchen und gute Quellen zu finden?",
  merksatz: "Eine Suchmaschine durchsucht nicht das ganze Internet, sondern ihren Index: eine riesige Liste mit Wörtern und den Seiten, auf denen sie stehen. Nimm wenige, genaue Suchwörter. Eine Kindersuchmaschine zeigt geprüfte Seiten für Kinder. Prüfe jede Quelle: Wer hat sie geschrieben, wie aktuell ist sie, und steht es woanders genauso? Widersprechen sich zwei Quellen, frag eine dritte, verlässliche Quelle.",
  quests: [
    {
      id: "e2-q1", type: "search", title: "Der Index",
      intro: "Die Suchmaschine hat sich vorher alle Seiten angeschaut und die Wörter in einen Index geschrieben. Schlag die Suchwörter im Index nach und tippe alle Seiten an, die gefunden werden.",
      pages: [
        { id: 1, title: "Igel im Winter", site: "Kinderlexikon Wissenswelt", words: ["igel", "winterschlaf", "garten", "laub"] },
        { id: 2, title: "Igel richtig füttern", site: "Naturfreunde Kinderseite", words: ["igel", "futter", "garten"] },
        { id: 3, title: "Steckbrief: Der Igel", site: "Kinderlexikon Wissenswelt", words: ["igel", "säugetier", "stacheln", "futter", "winterschlaf"] },
        { id: 4, title: "Igel-Kuscheltier, nur 9,99 €", site: "Spielzeug-Shop", words: ["igel", "kaufen", "stacheln"] },
        { id: 5, title: "So schlafen Bären im Winter", site: "Tierkinder-Magazin", words: ["bär", "winterschlaf", "höhle", "säugetier"] },
        { id: 6, title: "Vögel im Garten füttern", site: "Naturfreunde Kinderseite", words: ["vögel", "futter", "garten"] }
      ],
      rounds: [
        { query: ["igel"], explain: "Das Wort Igel steht bei vier Seiten im Index. Sogar ein Shop ist dabei. Ein Suchwort allein bringt oft zu viele Treffer." },
        { query: ["igel", "winterschlaf"], explain: "Mit zwei Suchwörtern zeigt die Suchmaschine nur Seiten, auf denen beide Wörter stehen. Weniger Treffer, aber sie passen besser." },
        { query: ["winterschlaf"], explain: "Nur „Winterschlaf“: Jetzt kommen auch die Bären. Die Suchmaschine versteht nicht, was du meinst. Sie vergleicht nur Wörter." },
        { query: ["igel", "futter", "garten"], explain: "Nur eine Seite hat alle drei Wörter. Genau die braucht Lena, wenn sie wissen will, wie man Igel im Garten füttert." }
      ]
    },
    {
      id: "e2-q2", type: "assign", title: "Gute Suchwörter", unit: "Suche",
      intro: "Lena will etwas wissen und tippt etwas in die Suchmaschine. Sind das gute Suchwörter?",
      hint: "Gute Suchwörter sind wenige, genaue Wörter. Ganze Sätze mit „bitte“ und „danke“ braucht die Suchmaschine nicht.",
      fields: [{ key: "q", label: "Wie gut ist die Suche?", options: ["Gute Suchwörter", "Zu ungenau", "Zu viele Wörter"] }],
      items: [
        { from: "Lena will wissen: Wie lange schlafen Igel im Winter?", text: "🔎 Igel Winterschlaf Dauer", q: "Gute Suchwörter", explain: "Drei genaue Wörter, die zur Frage passen. So findet die Suchmaschine passende Seiten." },
        { from: "Lena will wissen: Was fressen Igel?", text: "🔎 Tiere", q: "Zu ungenau", explain: "Mit „Tiere“ findet Lena Millionen Seiten über alle möglichen Tiere. Besser: Igel Nahrung." },
        { from: "Lena will wissen: Was fressen Igel?", text: "🔎 Hallo liebe Suchmaschine, kannst du mir bitte sagen, was Igel am allerliebsten fressen? Danke!", q: "Zu viele Wörter", explain: "Die Suchmaschine sucht nach allen Wörtern, auch nach „Hallo“ und „Danke“. Das stört nur. Besser: Igel Nahrung." },
        { from: "Lena will wissen: Was fressen Igel?", text: "🔎 Igel Nahrung", q: "Gute Suchwörter", explain: "Kurz und genau. Genau so!" },
        { from: "Ben will wissen: Wie hoch ist die Zugspitze?", text: "🔎 Berg", q: "Zu ungenau", explain: "Welcher Berg? Besser: Zugspitze Höhe." },
        { from: "Ben will wissen: Wie hoch ist die Zugspitze?", text: "🔎 Ich möchte gern wissen, wie hoch der höchste Berg in Deutschland ist und wo genau er eigentlich liegt", q: "Zu viele Wörter", explain: "So viele Wörter stehen selten alle auf einer Seite. Besser: Zugspitze Höhe." },
        { from: "Mia will wissen: Was ist die Hauptstadt von Frankreich?", text: "🔎 Hauptstadt Frankreich", q: "Gute Suchwörter", explain: "Zwei Wörter, die genau zur Frage passen." },
        { from: "Mia will wissen: Wann ist das Freibad offen?", text: "🔎 Öffnungszeiten", q: "Zu ungenau", explain: "Öffnungszeiten von was? Besser: Freibad Öffnungszeiten und der Name der Stadt." }
      ]
    },
    {
      id: "e2-q3", type: "assign", title: "Quellen-Detektiv", unit: "Seite",
      intro: "Lena hat viele Seiten über Igel gefunden. Nicht jeder Seite kann sie trauen. Was macht sie mit der Seite?",
      hint: "Frag dich: Wer hat das geschrieben? Wie aktuell ist es? Will mir jemand etwas verkaufen? Steht es woanders genauso?",
      fields: [{ key: "use", label: "Was macht Lena mit der Seite?", options: ["Benutzen", "Nicht benutzen", "Weiter prüfen"] }],
      items: [
        { from: "Kinderlexikon Wissenswelt", text: "Artikel „Igel“. Die Autorin ist Biologin, die Seite wurde dieses Jahr aktualisiert, es gibt ein Impressum.", use: "Benutzen",
          explain: "Autorin bekannt, aktuell, Impressum vorhanden: Das sind gute Zeichen für eine verlässliche Quelle." },
        { from: "igel-fakten-krass.xyz", text: "IGEL KÖNNEN FLIEGEN!!! Kein Autor, kein Impressum, überall blinkt Werbung.", use: "Nicht benutzen",
          explain: "Niemand steht dafür ein, und die Behauptung ist offensichtlich falsch. Hier hat wohl Glitchi geschrieben." },
        { from: "Kindersuchmaschine", text: "Lena hat die Seite über eine Kindersuchmaschine gefunden. Dort prüft eine Redaktion die Seiten, bevor sie angezeigt werden.", use: "Benutzen",
          explain: "Kindersuchmaschinen zeigen nur geprüfte Seiten für Kinder. Bei großen Suchmaschinen wie Google musst du selbst viel mehr prüfen." },
        { from: "Zwei Seiten", text: "Seite A sagt: Igel halten drei Monate Winterschlaf. Seite B sagt: sechs Monate.", use: "Weiter prüfen",
          explain: "Wenn sich Quellen widersprechen, schaut Lena in einer dritten, verlässlichen Quelle nach, zum Beispiel im Lexikon oder in einem Buch aus der Bücherei. Übrigens: Meist dauert der Winterschlaf etwa von November bis März oder April, je nach Wetter." },
        { from: "Igelfutter-Shop", text: "„Nur mit unserem Spezialfutter bleiben Igel gesund! Jetzt bestellen!“", use: "Nicht benutzen",
          explain: "Der Shop will Futter verkaufen. Seine Behauptung ist Werbung, keine neutrale Information." },
        { from: "Forum", text: "Ein Nutzer schreibt: „Mein Opa sagt, Igel trinken gern Milch.“", use: "Nicht benutzen",
          explain: "Eine Meinung ohne Beleg. Und sie ist sogar falsch: Milch macht Igel krank. Wasser ist richtig." },
        { from: "Naturschutzverein", text: "Tipps zum Igelschutz, geschrieben von einer Tierärztin. Mit Impressum und Datum.", use: "Benutzen",
          explain: "Eine Fachfrau schreibt, und man sieht, wer hinter der Seite steckt." },
        { from: "Alte Seite", text: "Eine Seite über Igel in Deutschland. Letzte Änderung vor 17 Jahren.", use: "Weiter prüfen",
          explain: "Vieles stimmt vielleicht noch, aber Zahlen können veraltet sein. Lena vergleicht mit einer aktuellen Quelle." },
        { from: "Videokanal", text: "Ein unbekannter Kanal sagt etwas anderes als das Lexikon.", use: "Weiter prüfen",
          explain: "Wer hat recht? Lena prüft mit einer weiteren, verlässlichen Quelle, bevor sie etwas in ihren Steckbrief schreibt." }
      ],
      outro: "Lena hat ihre Igel-Infos zusammen und notiert bei jeder Info die Quelle. Jetzt geht es in die Druckerei: Dort wird aus den Notizen ein schöner Steckbrief."
    }
  ]
};
