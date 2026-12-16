// Ort E2 Suchturm – Bildungsplan 3.1.2.1 (1)–(4) · 3.1.2.2 (6), (7).
// Wie eine Suchmaschine mit ihrem Index arbeitet; Suchstrategien; Kindersuchmaschine;
// Prüfkriterien für Quellen und widersprüchliche Quellen. Die Ergebnisse (Igel-Steckbrief)
// gestaltet Lena danach in der Druckerei (E3). Alle Seiten, Namen und Kanäle sind erfunden.
//
// Quest-Typ "search" (js/west.js): pages = Seiten mit Nummer (id), Titel, Website und den Wörtern,
//   die im Index stehen (klein geschrieben). rounds = Suchanfragen; richtig sind alle Seiten,
//   auf denen alle Suchwörter stehen (wird ausgerechnet).
// Quest-Typ "assign": wie in E8 (siehe content/e8.js).
// Quest-Typ "lupe" (js/west2.js): Seite aus Teilen; clue = Hinweis (good: gutes Zeichen oder Warnzeichen),
//   verdict = richtiges Urteil aus verdicts.
window.BITANIA = window.BITANIA || {};
window.BITANIA.e2 = {
  id: "e2",
  scene: "assets/west/e2-szene.webp", sceneAlt: "Lena steht mit einer Lupe vor dem Suchturm und zeigt hinauf zum großen Fernrohr.",
  teaser: "Vom Suchturm aus sieht man die ganze Insel. Hier wohnt Bitanias Suchmaschine. Lena braucht Infos für einen Steckbrief über Igel. Doch Glitchi hat auf manche Seiten Unsinn geschrieben, und zwei Seiten behaupten genau das Gegenteil. Hilfst du Lena, gut zu suchen und gute Quellen zu finden?",
  merksatz: "Eine Suchmaschine durchsucht nicht das ganze Internet, sondern ihren Index: eine riesige Liste mit Wörtern und den Seiten, auf denen sie stehen. Nimm wenige, genaue Suchwörter. Eine Kindersuchmaschine zeigt geprüfte Seiten für Kinder. Prüfe jede Quelle: Wer hat sie geschrieben, wie aktuell ist sie, und steht es woanders genauso? Widersprechen sich zwei Quellen, frag eine dritte, verlässliche Quelle.",
  quests: [
    {
      id: "e2-q1", type: "search", pic: "assets/quests/e2-q1.webp", title: "Der Index",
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
      id: "e2-q2", type: "assign", pics: true, title: "Gute Suchwörter", unit: "Suche",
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
      id: "e2-q3", type: "lupe", pic: "assets/quests/e2-q3.webp", title: "Detektiv mit Lupe",
      intro: "Lena hat drei Seiten über Igel gefunden. Nimm die Lupe und tippe auf alles, was dir etwas über die Seite verrät: Wer hat sie geschrieben? Wann? Will jemand etwas verkaufen? Dann urteilst du.",
      verdicts: ["Benutzen", "Nicht benutzen", "Weiter prüfen"],
      rounds: [
        { url: "wissenswelt-kinderlexikon.de/igel", verdict: "Benutzen",
          parts: [
            { kind: "meta", t: "🧒 Gefunden mit einer Kindersuchmaschine", clue: { good: true, note: "Über eine Kindersuchmaschine gefunden: Dort prüft eine Redaktion die Seiten." } },
            { kind: "h", t: "Der Igel" },
            { kind: "meta", t: "Von Dr. Mia Stachel, Biologin", clue: { good: true, note: "Die Autorin ist genannt, und sie ist Fachfrau." } },
            { kind: "meta", t: "Zuletzt aktualisiert: März 2026", clue: { good: true, note: "Die Seite ist aktuell." } },
            { kind: "p", t: "Igel sind Säugetiere. Sie fressen Käfer, Würmer und Schnecken." },
            { kind: "p", t: "Meist von November bis März halten sie Winterschlaf." },
            { kind: "src", t: "Quellen: Naturkundemuseum, Buch „Tiere im Garten“", clue: { good: true, note: "Die Seite sagt, woher ihr Wissen stammt." } },
            { kind: "foot", t: "Impressum · Kontakt", clue: { good: true, note: "Mit Impressum: Man sieht, wer hinter der Seite steckt." } }
          ],
          explain: "Lauter gute Zeichen: Fachautorin, aktuell, Quellen und Impressum. Diese Seite kann Lena für ihren Steckbrief benutzen." },
        { url: "igel-fakten-krass.xyz", verdict: "Nicht benutzen",
          parts: [
            { kind: "ad", t: "🎰 GEWINNE JETZT EIN HANDY! Hier klicken!", clue: { good: false, note: "Blinkende Werbung mit Gewinnspiel: Die Seite will vor allem Klicks." } },
            { kind: "h", t: "KRASS!!! IGEL KÖNNEN FLIEGEN!!!", clue: { good: false, note: "Viele Ausrufezeichen und eine unglaubliche Behauptung." } },
            { kind: "meta", t: "von xX_IgelKing_Xx", clue: { good: false, note: "Kein echter Name: Niemand weiß, wer das geschrieben hat." } },
            { kind: "p", t: "Das verschweigen dir alle! Igel fliegen nachts heimlich über die Gärten." },
            { kind: "p", t: "Teile das sofort mit allen deinen Freunden!!!", clue: { good: false, note: "„Sofort teilen!“: So verbreiten sich Falschmeldungen." } },
            { kind: "foot", t: "© irgendwann", clue: { good: false, note: "Kein Impressum und kein Datum." } }
          ],
          explain: "Nur Warnzeichen. Hier hat wohl Glitchi geschrieben. Diese Seite benutzt Lena nicht und teilt sie auch nicht." },
        { url: "tierforum-online.net/igel-winterschlaf", verdict: "Weiter prüfen",
          parts: [
            { kind: "h", t: "Wie lange schlafen Igel im Winter?" },
            { kind: "meta", t: "Beitrag von Gartenfreund58 · 14.11.2009", clue: { good: false, note: "Der Beitrag ist schon sehr alt." } },
            { kind: "p", t: "Ich glaube, Igel schlafen so ungefähr sechs Wochen.", clue: { good: false, note: "„Ich glaube“: eine Vermutung, kein geprüftes Wissen." } },
            { kind: "p", t: "Antwort von Lisa_K: Im Lexikon steht aber etwas ganz anderes!", clue: { good: false, note: "Zwei Quellen widersprechen sich." } },
            { kind: "p", t: "Antwort von Tom: Mein Igel im Garten war ganz lange weg." },
            { kind: "foot", t: "Impressum · Forenregeln", clue: { good: true, note: "Das Forum hat ein Impressum." } }
          ],
          explain: "Ein Forum ist kein Lexikon, und hier widersprechen sich die Angaben. Lena prüft mit einer dritten, verlässlichen Quelle, zum Beispiel mit einem Buch aus der Bücherei." }
      ],
      outro: "Lena hat ihre Igel-Infos zusammen und notiert bei jeder Info die Quelle. Jetzt geht es in die Druckerei: Dort wird aus den Notizen ein schöner Steckbrief."
    }
  ]
};
