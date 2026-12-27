// „Lena erklärt“: eine kurze Erklärung zu jeder Quest. Reines Datenobjekt, Texte hier ändern.
//
// title    Überschrift der Erklärung
// scenes   drei Szenen für den Erklärfilm: t = Text (wird vorgelesen), fig = Bild dazu
//          fig ist eine Liste aus Kacheln [Emoji, Beschriftung, "ok" | "no" | ""] und Zeichen wie "→".
//          Besondere Bilder: { morse }, { braille }, { c39 }, { robo: { map, dir, program } }, { html }
// words    schwierige Wörter mit kurzer Erklärung
// check    eine Frage zum Ausprobieren: q, o = Antworten, a = Nummer der richtigen (ab 0), why
// more     Links aus B.helpLinks (weiter unten)
//
// Regel: Die Erklärung hilft beim Verstehen, nimmt aber keine Antwort der Quest vorweg.
// Beispiele und Fragen hier kommen deshalb in der Quest selbst nicht vor.
window.BITANIA = window.BITANIA || {};
// links: false blendet alle Links auf fremde Internetseiten aus.
window.BITANIA.helpConfig = { links: true };

// Am 23.12.2026 geprüft (alle erreichbar). grade: Angabe der Anbieter oder unsere Einschätzung.
window.BITANIA.helpLinks = {
  eva: { kind: "Übung", t: "Das EVA-Prinzip", by: "ZUM-Apps", url: "https://apps.zum.de/apps/24145" },
  schreiben: { kind: "Übung", t: "Einführung in die Textverarbeitung", by: "ZUM-Apps", url: "https://apps.zum.de/apps/21686" },
  suchen: { kind: "Lernmodul", t: "Suchen und Finden im Internet", by: "Internet-ABC", url: "https://www.internet-abc.de/lernmodul-internet-suche-suchmaschinen/" },
  suchfilm: { kind: "Video", t: "Die Suchmaschine (3 Min.)", by: "bpb", url: "https://www.bpb.de/mediathek/video/273248/einfach-internet-die-suchmaschine/" },
  fakefinder: { kind: "Lernspiel", t: "Fakefinder Kids", by: "SWR", url: "https://kids.swrfakefinder.de/" },
  tricks: { kind: "Lernmodul", t: "Fiese Tricks, Lügen und Betrug im Internet", by: "Internet-ABC", url: "https://www.internet-abc.de/lernmodul-online-sicherheit-scam/" },
  zeiten: { kind: "Lernmodul", t: "YouTube, Streaming und Bildschirmzeiten", by: "Internet-ABC", url: "https://www.internet-abc.de/lernmodul-youtube-streaming/" },
  vertrag: { kind: "Werkzeug", t: "Mediennutzungsvertrag mit den Eltern machen", by: "klicksafe und Internet-ABC", url: "https://www.mediennutzungsvertrag.de/" },
  werbung: { kind: "Lernmodul", t: "Werbung, Influencer und Gewinnspiele", by: "Internet-ABC", url: "https://www.internet-abc.de/lernmodul-online-werbung/" },
  influencer: { kind: "Video", t: "Wie Influencer ihr Geld verdienen (5 Min.)", by: "planet schule", url: "https://www.planet-schule.de/schwerpunkt/leben-in-der-digitalen-welt/erklaers-mir-wie-influencer-ihr-geld-verdienen-werbung-erkennen-film-100.html" },
  ingame: { kind: "Video", t: "Wie gefährlich sind In-Game-Käufe? (4 Min.)", by: "planet schule", url: "https://www.planet-schule.de/schwerpunkt/leben-in-der-digitalen-welt/erklaers-mir-wie-gefaehrlich-sind-in-game-kaeufe-film-100.html" },
  daten: { kind: "Lernmodul", t: "Datenschutz – das bleibt privat!", by: "Internet-ABC", url: "https://www.internet-abc.de/lernmodul-datenschutz/" },
  chatten: { kind: "Lernmodul", t: "Chatten und Texten", by: "Internet-ABC", url: "https://www.internet-abc.de/lernmodul-chatten-whatsapp/" },
  klassenchat: { kind: "Video", t: "Tipps gegen Stress im Klassenchat (3 Min.)", by: "planet schule", url: "https://www.planet-schule.de/schwerpunkt/leben-in-der-digitalen-welt/erklaers-mir-tipps-gegen-stress-im-klassenchat-film-100.html" },
  blinzeln: { kind: "Projekt", t: "Blinzelkommunikation", by: "inf-schule", url: "https://inf-schule.de/kids/datennetze/blinzelkommunikation" },
  algorithmen: { kind: "Projekt", t: "Algorithmen in meinem Alltag", by: "inf-schule", url: "https://inf-schule.de/kids/computerinalltag/einstieg-algorithmen-im-alltag" },
  maus: { kind: "Lernspiel", t: "Programmieren mit der Maus", by: "WDR", url: "https://programmieren.wdrmaus.de/" },
  kibilder: { kind: "Video", t: "So erkennst du KI-Bilder (4 Min.)", by: "planet schule", url: "https://www.planet-schule.de/schwerpunkt/leben-in-der-digitalen-welt/erklaers-mir-mensch-oder-maschine-so-erkennst-du-ki-bilder-film-100.html" },
  technik: { kind: "Lernmodul", t: "So funktioniert das Internet – die Technik", by: "Internet-ABC", url: "https://www.internet-abc.de/lernmodul-internet-technik-browser/" },
  bildrecht: { kind: "Video", t: "Wer hat das Recht, deine Bilder zu verbreiten? (3 Min.)", by: "planet schule", url: "https://www.planet-schule.de/schwerpunkt/recht-und-gesetz/erklaers-mir-wer-hat-das-recht-deine-bilder-zu-verbreiten-film-100.html" },
  hass: { kind: "Video", t: "Hass im Netz: So reagierst du richtig (4 Min.)", by: "planet schule", url: "https://www.planet-schule.de/schwerpunkt/leben-in-der-digitalen-welt/erklaers-mir-hass-im-netz-so-reagierst-du-richtig-auf-hate-speech-film-100.html" },
  mobbing: { kind: "Lernmodul", t: "Cybermobbing – kein Spaß!", by: "Internet-ABC", url: "https://www.internet-abc.de/lernmodul-cybermobbing/" },
  juuuport: { kind: "Hilfe", t: "Jugendliche beraten dich, kostenlos und vertraulich", by: "JUUUPORT", url: "https://www.juuuport.de/hilfe/beratung" },
  urheber: { kind: "Lernmodul", t: "Text und Bild – kopieren und weitergeben", by: "Internet-ABC", url: "https://www.internet-abc.de/lernmodul-text-bild-urheberrecht/" }
};

window.BITANIA.help = {
  // ---------- E1 Hafen ----------
  "e1-q1": {
    title: "Warum ist ein langes Passwort besser?",
    scenes: [
      { t: "Stell dir ein Zahlenschloss vor. Hat es nur ein Rädchen, gibt es zehn Möglichkeiten. Die hat man schnell durchprobiert.", fig: [["🔓", "1 Rädchen", "no"], "=", ["🔟", "10 Versuche"]] },
      { t: "Mit jedem Rädchen dazu werden es zehnmal so viele. Bei vier Rädchen sind es schon zehntausend Möglichkeiten.", fig: [["🔒", "4 Rädchen"], "=", ["😮", "10.000 Versuche"]] },
      { t: "Ein Passwort ist wie so ein Schloss. Jeder Baustein mehr macht es viel schwerer. Nur was andere über dich wissen, hilft nicht: Das wird zuerst geraten.", fig: [["🧱🧱🧱🧱", "viele Bausteine", "ok"], "→", ["🏰", "sehr stark", "ok"]] }
    ],
    words: [["Passwort knacken", "Ein Programm probiert ganz schnell ein Passwort nach dem anderen aus."]],
    check: { q: "Ein Zahlenschloss hat zwei Rädchen. Wie viele Möglichkeiten gibt es?", o: ["20", "100", "1000"], a: 1, why: "Zehn mal zehn, also 100: von 00 bis 99." },
    more: ["daten"]
  },
  "e1-q2": {
    title: "Dein Konto gehört nur dir",
    scenes: [
      { t: "Dein Schulkonto ist wie dein Spind. Da sind deine Sachen drin, und dein Name steht dran.", fig: [["🗄️", "dein Spind"], "=", ["👤", "dein Konto"]] },
      { t: "Wer deinen Schlüssel hat, kommt hinein. Und alles, was er dort macht, sieht aus, als hättest du es getan.", fig: [["🔑", "Schlüssel weg", "no"], "→", ["😈", "macht Unsinn"], "→", ["😳", "dein Name steht da", "no"]] },
      { t: "Frag dich bei jeder Idee: Könnte danach jemand anderes an mein Konto? Wenn ja, ist sie schlecht.", fig: [["🤔", "Kommt jemand an mein Konto?"], "→", ["🚫", "ja: lieber nicht", "no"], ["👍", "nein: gut", "ok"]] }
    ],
    words: [["Nutzungsordnung", "Die Regeln für den Computerraum. Alle haben zugestimmt."], ["abmelden", "Du schließt dein Konto ab, wie eine Tür."]],
    check: { q: "Du musst kurz aus dem Raum, der Computer ist noch an. Was ist klug?", o: ["Einfach gehen, es ist ja nur kurz", "Den Bildschirm sperren", "Jemanden mit deinem Konto weiterarbeiten lassen"], a: 1, why: "Gesperrt kommt niemand an dein Konto. Mit deinem Passwort geht es danach weiter." },
    more: ["daten"]
  },
  "e1-q3": {
    title: "Rein, rechnen, raus: das EVA-Prinzip",
    scenes: [
      { t: "Denk an einen Taschenrechner. Du tippst zwei plus drei. Das ist die Eingabe: Etwas kommt hinein.", fig: [["👆", "2 + 3 tippen"], "→", ["📥", "Eingabe", "ok"]] },
      { t: "Drinnen rechnet ein Chip. Das ist die Verarbeitung. Man sieht sie nicht.", fig: [["📥", "Eingabe"], "→", ["⚙️", "Verarbeitung", "ok"]] },
      { t: "Dann steht da eine Fünf. Das ist die Ausgabe: Etwas kommt heraus. Und wenn etwas aufgehoben wird, auch wenn der Strom aus ist, heißt das Speichern.", fig: [["⚙️", "Verarbeitung"], "→", ["📤", "Ausgabe: 5", "ok"], "+", ["💾", "Speichern"]] }
    ],
    words: [["EVA", "Eingabe, Verarbeitung, Ausgabe. Immer in dieser Reihenfolge."]],
    check: { q: "Du scannst ein Blatt Papier mit dem Scanner ein. Was ist das?", o: ["Eingabe", "Verarbeitung", "Ausgabe"], a: 0, why: "Das Bild vom Blatt kommt in den Computer hinein." },
    more: ["eva"]
  },
  "e1-q4": {
    title: "Drei Schichten wie bei einer Torte",
    scenes: [
      { t: "Nimm ein Handy in die Hand. Alles, was du anfassen kannst, ist die Hardware. Das ist die unterste Schicht.", fig: [["📱", "Gerät zum Anfassen", "ok"], "=", ["🔩", "Hardware"]] },
      { t: "Ganz oben liegen die Programme. Auf dem Handy heißen sie Apps. Jede App kann eine bestimmte Sache, zum Beispiel Musik abspielen.", fig: [["🎵", "Musik-App"], ["🎮", "Spiel"], "=", ["🧩", "Programme", "ok"]] },
      { t: "Dazwischen sitzt das Betriebssystem. Es ist der Vermittler: Es startet zuerst und sagt der Hardware, was die Programme brauchen.", fig: [["🧩", "Programm"], "⇄", ["🤝", "Betriebssystem", "ok"], "⇄", ["🔩", "Hardware"]] }
    ],
    words: [["Hardware", "Alle Teile, die man anfassen kann, auch die im Inneren."], ["Betriebssystem", "Das Grundprogramm. Auf vielen Handys heißt es Android oder iOS."]],
    check: { q: "Du lädst eine Vokabel-App auf dein Tablet. Was kommt da dazu?", o: ["Hardware", "ein Betriebssystem", "ein Programm"], a: 2, why: "Eine App ist ein Programm für eine bestimmte Aufgabe." },
    more: ["eva"]
  },
  "e1-q5": {
    title: "Ordner sind wie Schubladen",
    scenes: [
      { t: "In einer Küche liegen Löffel nicht bei den Schuhen. Alles hat seine Schublade. Am Computer heißen die Schubladen Ordner.", fig: [["🥄", "Löffel"], "→", ["🗄️", "Besteck", "ok"]] },
      { t: "Ein Dateiname hat zwei Teile. Vorne steht, worum es geht. Hinter dem Punkt steht, was für eine Datei es ist.", fig: [["🏷️", "Referat_Wale"], "+", ["📄", ".odt = Text"]] },
      { t: "Frag dich also: Worum geht es? Und was für eine Datei ist es? Dann weißt du, in welche Schublade sie gehört.", fig: [["❓", "Worum geht es?"], "+", ["❓", "Text oder Bild?"], "→", ["📁", "richtiger Ordner", "ok"]] }
    ],
    words: [["Dateiendung", "Die Buchstaben nach dem Punkt, zum Beispiel .odt oder .jpg."], ["Desktop", "Der Startbildschirm. Er ist kein guter Lagerplatz."]],
    check: { q: "Welchen Dateinamen findest du in einem Jahr noch wieder?", o: ["neu2_fertig.odt", "Plakat_Regenwald.odt", "aaa.odt"], a: 1, why: "Der Name sagt, was drin ist." },
    more: []
  },
  "e1-q6": {
    title: "Vier Helfer für jeden Tag",
    scenes: [
      { say: "Die Buchstaben S, T, R, G stehen für Steuerung. Halte die Taste gedrückt und tippe dann den Buchstaben dazu. Steuerung und Z ist die Zurück-Taste für Fehler.", t: "Strg heißt Steuerung. Halte die Taste gedrückt und tippe dann den Buchstaben dazu. Strg und Z ist die Zurück-Taste für Fehler.", fig: [["⌨️", "Strg halten"], "+", ["🇿", "Z tippen"], "→", ["↩️", "ein Schritt zurück", "ok"]] },
      { say: "Steuerung und C macht eine Kopie. Die liegt unsichtbar in der Zwischenablage. Erst mit Steuerung und V legst du sie irgendwo ab.", t: "Strg und C macht eine Kopie. Die liegt unsichtbar in der Zwischenablage. Erst mit Strg und V legst du sie irgendwo ab.", fig: [["📄", "Strg + C"], "→", ["📋", "Zwischenablage"], "→", ["📄📄", "Strg + V", "ok"]] },
      { t: "Mit der rechten Maustaste fragst du: Was kann ich hier alles tun? Und mit Teilen lässt du andere an deine Datei.", fig: [["🖱️", "Rechtsklick"], "→", ["📜", "Menü"], "·", ["👥", "Teilen"]] }
    ],
    words: [["Zwischenablage", "Ein unsichtbarer Merkzettel. Er behält immer nur das zuletzt Kopierte."]],
    check: { q: "Du drückst Strg + C, aber auf dem Bildschirm ändert sich nichts. Warum?", o: ["Die Tastatur ist kaputt", "Die Kopie liegt jetzt in der Zwischenablage", "Der Text wurde gelöscht"], a: 1, why: "Kopieren sieht man nicht. Sichtbar wird es erst beim Einfügen mit Strg + V." },
    more: []
  },

  // ---------- E2 Suchturm ----------
  "e2-q1": {
    title: "Der Index: ein riesiges Stichwortverzeichnis",
    scenes: [
      { t: "Hinten in vielen Sachbüchern steht eine Liste mit Stichwörtern. Neben jedem Wort steht die Seite. So musst du nicht das ganze Buch lesen.", fig: [["📖", "Sachbuch"], "→", ["🔤", "Delfin: Seite 12, 30", "ok"]] },
      { t: "Eine Suchmaschine hat auch so eine Liste, nur riesengroß. Sie heißt Index. Die Suchmaschine hat sie vorher angelegt.", fig: [["🌐", "Internetseiten"], "→", ["🤖", "liest vorher"], "→", ["📇", "Index", "ok"]] },
      { t: "Suchst du zwei Wörter, schaut sie bei beiden nach. In unserem Spiel zählen nur Seiten, die bei beiden Wörtern stehen.", fig: [["🐬", "Delfin: 12, 30"], "+", ["🎵", "Gesang: 8, 30"], "→", ["✅", "Seite 30", "ok"]] }
    ],
    words: [["Index", "Liste mit Wörtern und den Seiten, auf denen sie stehen."], ["Treffer", "Eine Seite, die die Suchmaschine findet."]],
    check: { q: "Katze steht auf Seite 2 und 4. Milch steht auf Seite 4 und 6. Du suchst: Katze Milch. Was wird gefunden?", o: ["Seiten 2, 4 und 6", "Nur Seite 4", "Nichts"], a: 1, why: "Nur auf Seite 4 stehen beide Wörter. Echte Suchmaschinen sind nicht ganz so streng, aber die Idee ist dieselbe." },
    more: ["suchen", "suchfilm"]
  },
  "e2-q2": {
    title: "Von der Frage zum Suchwort",
    scenes: [
      { t: "Du willst wissen: Wie schnell kann ein Gepard rennen? Unterstreiche in Gedanken die wichtigen Wörter.", fig: [["❓", "Wie schnell rennt ein Gepard?"], "→", ["✏️", "wichtige Wörter"]] },
      { say: "Übrig bleiben zwei Wörter: der Gepard, und schnell. Noch genauer als schnell ist das Wort Geschwindigkeit.", t: "Übrig bleiben zwei: Gepard und schnell. Noch genauer als schnell ist das Wort Geschwindigkeit.", fig: [["🐆", "Gepard", "ok"], "+", ["💨", "Geschwindigkeit", "ok"]] },
      { t: "Prüfe dann: Ist klar, was ich meine? Nur Tier wäre zu wenig. Ein ganzer Brief wäre zu viel.", fig: [["🤏", "zu wenig", "no"], ["👌", "genau richtig", "ok"], ["📜", "zu viel", "no"]] }
    ],
    words: [["Suchwort", "Ein Wort, das genau zu deiner Frage passt."]],
    check: { q: "Du fragst dich: Wie alt wird eine Schildkröte? Welche Suche passt am besten?", o: ["Tier", "Schildkröte Alter", "Bitte sag mir, wie alt so eine Schildkröte wohl werden kann"], a: 1, why: "Zwei genaue Wörter: das Tier und das, was du wissen willst." },
    more: ["suchen", "suchfilm"]
  },
  "e2-q3": {
    title: "Vier Fragen an jede Internetseite",
    scenes: [
      { t: "Jeder kann eine Internetseite machen. Darum fragst du wie eine Detektivin: Wer hat das geschrieben? Kennt sich die Person aus?", fig: [["🕵️", "Wer?"], "→", ["👩‍⚕️", "Name und Beruf"]] },
      { t: "Zweite Frage: Wann? Alte Infos stimmen vielleicht nicht mehr. Dritte Frage: Warum? Will die Seite informieren oder will sie etwas verkaufen?", fig: [["📅", "Wann?"], "·", ["🎯", "Warum?"]] },
      { t: "Vierte Frage: Steht es woanders auch so? Wenn du unsicher bist, such eine zweite, verlässliche Quelle.", fig: [["📄", "Seite 1"], "=", ["📚", "Lexikon", "ok"], "→", ["👍", "stimmt wohl", "ok"]] }
    ],
    words: [["Impressum", "Hier steht, wer für die Seite verantwortlich ist."], ["Quelle", "Der Ort, von dem eine Information kommt."]],
    check: { q: "Auf einer Seite steht etwas Spannendes über Haie. Aber nirgends steht, wer es geschrieben hat. Was tust du?", o: ["Glauben, es klingt ja gut", "In einer zweiten Quelle nachsehen", "Schnell an alle schicken"], a: 1, why: "Ohne Namen weißt du nicht, ob sich jemand auskennt. Eine zweite Quelle hilft." },
    more: ["fakefinder", "tricks"]
  },

  // ---------- E3 Druckerei ----------
  "e3-q1": {
    title: "Ein Wort oder der ganze Absatz?",
    scenes: [
      { t: "Ein Absatz ist ein Stück Text. Er hört auf, wenn du die Eingabetaste drückst.", fig: [["📝", "Text Text Text"], "+", ["⏎", "Eingabetaste"], "=", ["¶", "ein Absatz", "ok"]] },
      { t: "Zeichenformate sind wie ein Textmarker. Du kannst damit genau ein Wort verändern. Der Rest bleibt, wie er ist.", fig: [["🖍️", "Textmarker"], "→", ["🔤", "nur ein Wort", "ok"]] },
      { t: "Absatzformate sind wie ein Bilderrahmen. Den kannst du nur um das ganze Bild legen, nicht um eine Ecke.", fig: [["🖼️", "Rahmen"], "→", ["¶", "ganzer Absatz", "ok"]] }
    ],
    words: [["Format", "So sieht ein Text aus, zum Beispiel seine Farbe oder seine Anordnung."]],
    check: { q: "Wann beginnt im Schreibprogramm ein neuer Absatz?", o: ["nach jedem Punkt", "wenn die Zeile voll ist", "wenn du die Eingabetaste drückst"], a: 2, why: "Ist eine Zeile voll, rutscht der Text nur weiter. Ein neuer Absatz kommt erst mit der Eingabetaste." },
    more: ["schreiben"]
  },
  "e3-q2": {
    title: "Erst markieren, dann formatieren",
    scenes: [
      { t: "Das Schreibprogramm kann nicht raten, welches Wort du meinst. Darum kommt zuerst immer das Markieren.", fig: [["👆", "1. antippen"], "→", ["🟦", "markiert", "ok"]] },
      { t: "Danach wählst du das Format. F steht für fett, K für kursiv und U für unterstrichen.", fig: [["🟦", "markiert"], "→", ["🅱️", "2. Format wählen"], "→", ["✨", "fertig", "ok"]] },
      { t: "Die Knöpfe sind wie Lichtschalter. Einmal drücken schaltet ein, noch einmal drücken schaltet wieder aus.", fig: [["💡", "einmal: an", "ok"], "→", ["⚫", "noch einmal: aus"]] }
    ],
    words: [["markieren", "Dem Programm zeigen, welcher Teil gemeint ist."], ["zentriert", "Der Text steht in der Mitte der Zeile."]],
    check: { q: "Du klickst auf „fett“, aber nichts passiert. Was hast du wohl vergessen?", o: ["das Wort zu markieren", "zu speichern", "den Drucker einzuschalten"], a: 0, why: "Erst markieren, dann formatieren." },
    more: ["schreiben"]
  },
  "e3-q3": {
    title: "Checkliste für ein gutes Blatt",
    scenes: [
      { t: "Ein gutes Blatt ist ruhig. Eine Schrift, wenige Farben und alles groß genug zum Lesen.", fig: [["🌈", "zu bunt", "no"], ["🔎", "zu klein", "no"], ["😌", "ruhig", "ok"]] },
      { t: "Die Form hilft beim Lesen. Mehrere Dinge hintereinander werden eine Aufzählung. Vergleichst du Dinge, nimm eine Tabelle.", fig: [["📋", "viele Dinge: Aufzählung"], "·", ["📊", "vergleichen: Tabelle"]] },
      { t: "Und zum Schluss: Fehlt etwas Wichtiges? Zum Beispiel, woher deine Infos kommen?", fig: [["🧐", "Fehlt etwas?"], "→", ["📚", "Woher weiß ich das?"]] }
    ],
    words: [["Fließtext", "Der normale Text in ganzen Sätzen."], ["Tabelle", "Infos in Zeilen und Spalten."]],
    check: { q: "Du willst drei Fahrräder nach Preis, Farbe und Gewicht vergleichen. Was nimmst du?", o: ["einen langen Satz", "eine Tabelle", "zehn Bilder"], a: 1, why: "In einer Tabelle stehen gleiche Angaben untereinander. So vergleichst du schnell." },
    more: ["schreiben"]
  },
  "e3-q4": {
    title: "Erst das Ziel, dann die Gestaltung",
    scenes: [
      { t: "Bevor du gestaltest, frag dich: Was soll passieren, wenn jemand mein Blatt sieht?", fig: [["🎯", "Was ist mein Ziel?"]] },
      { t: "Soll jemand etwas nachschlagen? Dann brauchst du Ordnung. Soll jemand Lust bekommen? Dann darf es bunt und kurz sein.", fig: [["🗂️", "nachschlagen: ordentlich"], "·", ["🎉", "Lust machen: bunt, kurz"]] },
      { t: "Mach den Test: Schau nur drei Sekunden hin. Weißt du dann, worum es geht?", fig: [["👀", "3 Sekunden"], "→", ["💡", "verstanden?", "ok"]] }
    ],
    words: [["Entwurf", "Eine erste Fassung. Man darf sie noch ändern."]],
    check: { q: "Eine Katze ist weggelaufen. Was ist auf dem Aushang am wichtigsten?", o: ["ein großes Foto und die Telefonnummer", "eine lange Geschichte über die Katze", "viele verschiedene Schriften"], a: 0, why: "Leute gehen vorbei und schauen nur kurz. Foto und Nummer müssen sofort zu sehen sein." },
    more: ["schreiben"]
  },

  // ---------- E4 Markt ----------
  "e4-q1": {
    title: "Tut mir das gut?",
    scenes: [
      { t: "Medien sind nicht gut oder schlecht. Es kommt darauf an, was sie mit dir machen.", fig: [["📱", "Handy, Spiel, Video"], "→", ["🤔", "Wie geht es mir damit?"]] },
      { t: "Frag dich drei Dinge. Kann ich aufhören, wenn ich will? Habe ich noch Zeit für Schlaf, Schule und Freunde? Bin ich danach gut gelaunt?", fig: [["🛑", "Aufhören?"], ["⚽", "Zeit für anderes?"], ["😊", "Gute Laune?"]] },
      { t: "Dreimal Ja ist prima. Ein Nein ist ein Zeichen, etwas zu ändern. Das passiert vielen, und man kann darüber reden.", fig: [["✅✅✅", "alles gut", "ok"], "·", ["⚠️", "ein Nein: ändern"]] }
    ],
    words: [["Medientagebuch", "Du schreibst auf, wann und wie lange du Medien nutzt."]],
    check: { q: "Du merkst: Ich spiele immer länger, als ich wollte. Was hilft?", o: ["heimlich weiterspielen", "vorher eine Zeit ausmachen und einen Wecker stellen", "nie wieder ein Handy anfassen"], a: 1, why: "Eine feste Zeit hilft beim Aufhören. Verbieten muss man sich das Spielen nicht." },
    more: ["zeiten", "vertrag"]
  },
  "e4-q2": {
    title: "Wer bekommt hier Geld?",
    scenes: [
      { t: "Werbung will, dass du etwas kaufst oder toll findest. Früher war sie leicht zu erkennen, zum Beispiel als Plakat.", fig: [["🪧", "Plakat"], "→", ["🛒", "Kauf mich!"]] },
      { t: "Heute steckt Werbung oft in Videos und Beiträgen. Dann sieht sie aus wie der Tipp von einem Freund.", fig: [["🤳", "netter Tipp?"], "+", ["💶", "Geld von der Firma"], "=", ["📢", "Werbung", "ok"]] },
      { t: "Such deshalb nach Hinweiswörtern. Und frag dich: Hat jemand etwas davon, wenn ich das kaufe?", fig: [["🔍", "Hinweiswort?"], "·", ["💰", "Wer verdient daran?"]] }
    ],
    words: [["Influencer", "Menschen, denen im Netz viele folgen. Viele verdienen Geld mit Werbung."], ["gesponsert", "Eine Firma hat dafür bezahlt."]],
    check: { q: "Ein Fußballstar zeigt sein neues Trikot. Darunter steht: bezahlte Partnerschaft. Was heißt das?", o: ["Er hat das Trikot selbst bezahlt", "Eine Firma bezahlt ihn dafür", "Das Trikot ist kostenlos"], a: 1, why: "Bezahlte Partnerschaft ist ein anderes Wort für Werbung." },
    more: ["influencer", "werbung"]
  },
  "e4-q3": {
    title: "Drei Fragen vor dem Klick auf „gratis“",
    scenes: [
      { t: "Eine App zu bauen kostet Geld. Wenn sie gratis ist, frag dich: Womit verdienen die Leute ihr Geld?", fig: [["🎁", "gratis?"], "→", ["🤔", "Wer bezahlt das?"]] },
      { t: "Erstens: Kostet es später doch etwas? Zweitens: Wollen sie viel über mich wissen? Dann bezahle ich mit meinen Daten.", fig: [["💶", "1. Geld später?"], "·", ["🪪", "2. meine Daten?"]] },
      { t: "Drittens: Bin ich alt genug? Viele Apps sind erst ab dreizehn. Und manchmal ist etwas wirklich einfach kostenlos.", fig: [["🎂", "3. alt genug?"], "·", ["👍", "alles klar", "ok"]] }
    ],
    words: [["Abo", "Du zahlst immer wieder, bis du kündigst."], ["Kleingedrucktes", "Kleiner Text, in dem oft das Wichtigste steht."]],
    check: { q: "In einem Gratis-Spiel gibt es Schatzkisten für echtes Geld. Was machst du am besten?", o: ["Schnell kaufen, sie sind nur heute da", "Erst mit den Eltern reden", "Die Kreditkarte heimlich nehmen"], a: 1, why: "Nur heute ist ein Trick, damit du nicht nachdenkst. Käufe besprichst du immer mit deinen Eltern." },
    more: ["ingame", "tricks"]
  },
  "e4-q4": {
    title: "Braucht die App das wirklich?",
    scenes: [
      { t: "Apps fragen, was sie dürfen. Das nennt man Berechtigung. Du kannst Ja sagen, aber auch Nein.", fig: [["📱", "Darf ich …?"], "→", ["✅", "Ja"], ["🚫", "Nein"]] },
      { t: "Frag dich: Braucht die App das für ihre Aufgabe? Eine Foto-App braucht die Kamera. Ein Wecker braucht deine Freundesliste nicht.", fig: [["📷", "Foto-App + Kamera", "ok"], ["⏰", "Wecker + Kontakte", "no"]] },
      { t: "Jedes unnötige Ja ist ein Puzzleteil über dich. Viele Teile zusammen ergeben ein Bild. Das wollen Werbefirmen kaufen.", fig: [["🧩", "wo"], "+", ["🧩", "wann"], "+", ["🧩", "was"], "=", ["🕵️", "dein Profil", "no"]] }
    ],
    words: [["Standort", "Der Ort, an dem dein Handy gerade ist."], ["Datenspur", "Alles, was du im Netz hinterlässt, oft ohne es zu merken."]],
    check: { q: "Eine Vokabel-App will wissen, wo du bist. Was tippst du?", o: ["Erlauben", "Ablehnen"], a: 1, why: "Vokabeln lernen geht überall. Dafür muss niemand wissen, wo du bist." },
    more: ["daten"]
  },

  // ---------- E5 Plauderplatz ----------
  "e5-q1": {
    title: "Die Chat-Ampel",
    scenes: [
      { t: "Im Chat siehst du nicht, wer wirklich schreibt. Ein Name und ein Bild sind schnell erfunden.", fig: [["🎭", "nettes Bild"], "≠", ["❓", "echte Person"]] },
      { t: "Grün heißt: Ich kenne die Person im echten Leben, und die Nachricht ist normal. Gelb heißt: Ich kenne sie, aber ich bin verwirrt.", fig: [["🟢", "bekannt und klar", "ok"], ["🟡", "bekannt, aber komisch"]] },
      { calm: true, t: "Rot heißt: Jemand Fremdes will etwas von mir, zum Beispiel Daten, Bilder oder ein Geheimnis. Dann hol dir Hilfe. Du bist nicht schuld.", fig: [["🔴", "fremd und will etwas", "no"], "→", ["🧑‍🏫", "Hilfe holen", "ok"]] }
    ],
    words: [["persönliche Daten", "Alles, was verrät, wer du bist und wo man dich findet."], ["blockieren", "Die Person kann dir dann nicht mehr schreiben."]],
    check: { q: "Ein Fremder schreibt: Das bleibt unser Geheimnis, ja? Welche Ampelfarbe ist das?", o: ["Grün", "Gelb", "Rot"], a: 2, why: "Wenn Fremde ein Geheimnis wollen, ist das ein Alarmzeichen." },
    more: ["chatten", "juuuport"]
  },
  "e5-q2": {
    title: "Warum gibt es im Chat so schnell Streit?",
    scenes: [
      { t: "Sag einmal laut: Na klar. Freundlich, dann genervt, dann traurig. Die Wörter sind gleich, aber es klingt ganz anders.", fig: [["😊", "Na klar!"], ["🙄", "Na klar …"], ["😢", "Na klar."]] },
      { t: "Im Chat fehlt der Klang. Die anderen sehen nur die Buchstaben und raten, wie du es meinst.", fig: [["🔇", "keine Stimme"], "+", ["🫥", "kein Gesicht"], "=", ["❓", "Rätsel"]] },
      { t: "Darum hilft: Kurz anhalten. Überlegen, wie es ankommt. Dann erst schreiben. Und bei echtem Streit lieber miteinander reden.", fig: [["✋", "Stopp"], "→", ["💭", "Denk"], "→", ["✍️", "Schreib", "ok"]] }
    ],
    words: [["Missverständnis", "Eine Person meint etwas anderes, als die andere versteht."]],
    check: { q: "Wer kann lesen, was du in eine Klassengruppe schreibst?", o: ["Nur die Person, die du meinst", "Alle in der Gruppe, und jeder, dem es weitergeschickt wird"], a: 1, why: "Darum gehört Privates nicht in die Gruppe." },
    more: ["klassenchat", "chatten"]
  },
  "e5-q3": {
    title: "Sag, was los ist, ohne zu verletzen",
    scenes: [
      { t: "Wenn du wütend bist, schreibst du schnell: Du bist so nervig! Dann ist die andere Person verletzt und schreibt etwas Fieses zurück.", fig: [["😡", "Du bist …!"], "→", ["💥", "Streit", "no"]] },
      { t: "Besser geht es in drei Schritten. Erstens: Was ist passiert? Zweitens: Wie geht es mir? Drittens: Was wünsche ich mir?", fig: [["1️⃣", "Was ist passiert?"], ["2️⃣", "Wie geht es mir?"], ["3️⃣", "Was wünsche ich mir?"]] },
      { t: "Zum Beispiel: Es ist gerade laut. Ich kann mich nicht konzentrieren. Könnt ihr bitte leiser sein? Das ist klar und trotzdem freundlich.", fig: [["💬", "klar"], "+", ["💛", "freundlich"], "=", ["🤝", "das klappt", "ok"]] }
    ],
    words: [["Ich-Botschaft", "Du erzählst, wie es dir geht, statt den anderen zu beschimpfen."]],
    check: { q: "Dein Bruder hat dein Buch genommen. Welcher Satz hilft am meisten?", o: ["Immer nimmst du alles!", "Ist mir egal.", "Ich brauche mein Buch heute. Gibst du es mir bitte zurück?"], a: 2, why: "Der Satz sagt, was los ist und was du möchtest, ohne Vorwurf." },
    more: ["klassenchat"]
  },
  "e5-q4": {
    title: "Was macht eine Regel gut?",
    scenes: [
      { t: "Spielregeln sind da, damit das Spiel allen Spaß macht. Bei Chatregeln ist es genauso.", fig: [["🎲", "Spielregeln"], "=", ["💬", "Chatregeln"]] },
      { t: "Prüfe jede Regel mit zwei Fragen. Ist sie fair für alle, auch für Stille und Langsame? Und schützt sie jemanden oder macht sie Druck?", fig: [["⚖️", "fair für alle?"], "·", ["🛡️", "schützt sie?", "ok"], ["😰", "macht sie Druck?", "no"]] },
      { t: "Eine gute Regel ist außerdem klar. Seid lieb ist schwammig. Wir lachen niemanden aus, versteht jeder.", fig: [["🌫️", "Seid lieb", "no"], "→", ["💎", "Wir lachen niemanden aus", "ok"]] }
    ],
    words: [["Vertrag", "Eine Abmachung, an die sich alle halten."]],
    check: { q: "Welche Regel ist klar und fair?", o: ["Alle müssen immer online sein", "Hausaufgaben-Fragen stellen wir bis 18 Uhr", "Man soll irgendwie nett sein"], a: 1, why: "Jeder weiß genau, was gilt, und niemand muss ständig aufs Handy schauen." },
    more: ["klassenchat"]
  },

  // ---------- E6 Leuchtturm ----------
  "e6-q1": {
    title: "Morsen: nur kurz und lang",
    scenes: [
      { t: "Beim Morsen gibt es nur zwei Zeichen: kurz und lang. Kurz schreibt man als Punkt, lang als Strich.", fig: [{ morse: "E", l: "kurz = E" }, "·", { morse: "T", l: "lang = T" }] },
      { t: "Jeder Buchstabe hat sein eigenes Muster. Zwischen zwei Buchstaben macht man eine kleine Pause.", fig: [{ morse: "S", l: "S" }, { morse: "O", l: "O" }, { morse: "S", l: "S" }] },
      { t: "So übersetzt du: Schau dir einen Buchstaben an. Zähle Punkte und Striche von links nach rechts. Such dann genau dieses Muster in der Tabelle.", fig: [["👀", "1. anschauen"], "→", ["🔢", "2. zählen"], "→", ["📋", "3. in der Tabelle suchen", "ok"]] }
    ],
    words: [["Code", "Eine Abmachung, wie man Zeichen in andere Zeichen übersetzt."], ["codieren", "In den Code übersetzen."], ["decodieren", "Aus dem Code zurückübersetzen."]],
    check: { q: "Kommt es auf die Reihenfolge von kurz und lang an?", fig: [{ morse: "D", l: "D" }, { morse: "U", l: "U" }], o: ["Nein, nur auf die Anzahl", "Ja, D und U haben die gleichen Teile, aber andersherum"], a: 1, why: "D ist lang, kurz, kurz. U ist kurz, kurz, lang. Lies immer von links nach rechts." },
    more: ["blinzeln"]
  },
  "e6-q2": {
    title: "Lesen mit den Fingern",
    scenes: [
      { t: "Die Brailleschrift ist für blinde und stark sehbehinderte Menschen. Die Punkte stehen ein bisschen hoch, so kann man sie fühlen.", fig: [["👆", "fühlen"], "→", { braille: "T", l: "T" }] },
      { t: "Jeder Buchstabe hat sechs Plätze, wie die Sechs auf einem Würfel. Auf jedem Platz ist ein Punkt oder keiner.", fig: [["🎲", "6 Plätze"], "→", { braille: "C", l: "C: 2 Punkte" }] },
      { t: "Achte auf zwei Dinge: Wie viele Punkte sind es, und wo sitzen sie? Zwei Punkte nebeneinander sind etwas anderes als zwei untereinander.", fig: [{ braille: "C", l: "C: nebeneinander" }, "≠", { braille: "B", l: "B: untereinander" }] }
    ],
    words: [["Braille", "Louis Braille war blind und hat die Schrift als Jugendlicher erfunden. Man spricht: Brai."]],
    check: { q: "Wo findest du Brailleschrift im Alltag?", o: ["auf vielen Medikamentenschachteln", "auf dem Fernsehbildschirm", "im Radio"], a: 0, why: "Fühl einmal auf einer Medikamentenschachtel nach. Auch an Aufzügen findest du sie oft." },
    more: ["blinzeln"]
  },
  "e6-q3": {
    title: "Striche, die der Computer liest",
    scenes: [
      { t: "Ein Scanner sieht keine Buchstaben. Er sieht nur dunkel und hell, breit und schmal.", fig: [["🔦", "Scanner"], "→", { c39: "8", l: "dunkel, hell, breit, schmal" }] },
      { t: "Schau, wo die breiten Teile liegen. Daran erkennst du das Zeichen. Achtung: Auch eine Lücke kann breit sein.", fig: [{ c39: "8", l: "8" }, "≠", { c39: "9", l: "9" }] },
      { t: "Vorne und hinten steht immer das gleiche Zeichen, der Stern. Er sagt dem Scanner: Hier geht es los, hier ist Schluss.", fig: [{ c39: "*", l: "Start" }, ["📦", "die Nachricht"], { c39: "*", l: "Stopp" }] }
    ],
    words: [["Strichcode", "Man sagt auch Barcode. Im Supermarkt gibt es eine andere Sorte als im Lager, aber die Idee ist gleich."]],
    check: { q: "Warum benutzt man an der Kasse Strichcodes und nicht nur Schrift?", o: ["Weil es hübscher aussieht", "Weil der Computer sie schnell und fast ohne Fehler liest", "Damit niemand den Preis kennt"], a: 1, why: "Für uns ist Schrift leichter, für den Scanner sind es Striche." },
    more: ["blinzeln"]
  },

  // ---------- E7 Werkstatt ----------
  "e7-q1": {
    title: "Rechts und links aus Robos Sicht",
    scenes: [
      { t: "Robo denkt nicht mit. Er macht genau das, was da steht, einen Befehl nach dem anderen.", fig: [{ prog: [["schritt"], ["rechts"], ["schritt"]] }, "→", ["🤖", "macht genau das"]] },
      { t: "Bei schritt fährt er ein Feld nach vorne. Bei links oder rechts dreht er sich nur auf der Stelle.", fig: [{ robo: { map: ["....", "S...", "...."], dir: "O", program: [["schritt"], ["rechts"], ["schritt"]] }, l: "schritt, rechts, schritt" }] },
      { t: "Rechts heißt: rechts von Robo aus. Stell dich in Gedanken hinter ihn, oder dreh deinen Kopf mit.", fig: [{ robo: { map: ["...", ".S.", "..."], dir: "S", program: [["links"], ["schritt"]] }, l: "Robo schaut nach unten und dreht sich nach links" }] }
    ],
    words: [["Algorithmus", "Eine genaue Anleitung, Schritt für Schritt. Auch ein Kochrezept ist so etwas."]],
    check: { q: "Robo schaut nach unten, also zu dir. Er bekommt den Befehl rechts. Wohin schaut er danach?", fig: [{ robo: { map: ["...", ".S.", "..."], dir: "S", program: [] }, l: "" }], o: ["zur rechten Seite des Bildschirms", "zur linken Seite des Bildschirms"], a: 1, why: "Wer dich ansieht, hat rechts dort, wo bei dir links ist. Probier es mit einem Freund aus." },
    more: ["algorithmen", "maus"]
  },
  "e7-q2": {
    title: "Wiederholen statt abschreiben",
    scenes: [
      { t: "Stell dir vor, du sollst zehnmal hüpfen. Du sagst nicht hüpf, hüpf, hüpf. Du sagst: Hüpf zehnmal.", fig: [["🦘🦘🦘🦘", "viermal schreiben", "no"], "→", ["🔁", "4 mal hüpfen", "ok"]] },
      { t: "Das kann Robo auch. Alles, was im Kasten von wiederhole liegt, macht er so oft, wie die Zahl sagt.", fig: [{ prog: [["wiederhole", 4, [["schritt"]]]] }, "=", { prog: [["schritt"], ["schritt"], ["schritt"], ["schritt"]] }] },
      { t: "Such also zuerst das Muster: Was kommt immer wieder? Das kommt in den Kasten. Was nur einmal vorkommt, bleibt draußen.", fig: [["🔍", "Muster finden"], "→", ["📥", "in den Kasten"], "→", ["🔢", "wie oft?", "ok"]] }
    ],
    words: [["Schleife", "So nennt man eine Wiederholung in einem Programm."]],
    check: { q: "Wie viele Schritte macht Robo hier insgesamt?", fig: [{ prog: [["wiederhole", 5, [["schritt"], ["links"]]]] }], o: ["1", "5", "10"], a: 1, why: "In jeder Runde ist ein Schritt. Fünf Runden, also fünf Schritte. Drehen zählt nicht als Schritt." },
    more: ["maus", "algorithmen"]
  },
  "e7-q3": {
    title: "Programme lesen wie ein Detektiv",
    scenes: [
      { t: "Lies nicht alles auf einmal. Nimm den ersten Befehl, führe ihn mit dem Finger aus, und dann erst den nächsten.", fig: [["☝️", "Finger auf Robo"], "→", ["1️⃣", "ein Befehl"], "→", ["2️⃣", "nächster Befehl"]] },
      { t: "Merk dir nach jedem Befehl zwei Dinge: Wo steht Robo, und wohin schaut er?", fig: [["📍", "Wo steht er?"], "+", ["👀", "Wohin schaut er?"]] },
      { t: "Bei einer Wiederholung führst du den ganzen Kasten aus. Dann fängst du im Kasten wieder oben an, bis die Zahl erreicht ist.", fig: [{ prog: [["wiederhole", 2, [["schritt"], ["rechts"]]]] }, "=", { prog: [["schritt"], ["rechts"], ["schritt"], ["rechts"]] }] }
    ],
    words: [["Flussdiagramm", "Ein gezeichnetes Programm. Man folgt den Pfeilen."]],
    check: { q: "Wohin schaut Robo am Ende?", fig: [{ robo: { map: ["...", ".S.", "..."], dir: "N", program: [] }, l: "Start: Blick nach oben" }, { prog: [["wiederhole", 2, [["rechts"]]]] }], o: ["nach oben", "nach rechts", "nach unten"], a: 2, why: "Zweimal rechts ist eine halbe Drehung. Erst schaut er nach rechts, dann nach unten." },
    more: ["algorithmen", "maus"]
  },
  "e7-q4": {
    title: "Falls und sonst",
    scenes: [
      { t: "Du triffst jeden Tag solche Entscheidungen. Falls es regnet, nimmst du den Schirm. Sonst lässt du ihn zu Hause.", fig: [["🌧️", "falls Regen"], "→", ["☂️", "Schirm"], "·", ["☀️", "sonst"], "→", ["🕶️", "kein Schirm"]] },
      { t: "Robo schaut nach, ob die Bedingung stimmt. Stimmt sie, macht er den ersten Teil. Stimmt sie nicht, macht er den Teil bei sonst. Nie beides.", fig: [["❓", "Bedingung"], "→", ["✅", "stimmt: oben", "ok"], ["❌", "stimmt nicht: sonst"]] },
      { t: "Eine Prüfung reicht nur für einen Moment. Damit Robo immer wieder prüft, gehört falls in eine Wiederholung.", fig: [["🔁", "wiederhole"], "+", ["❓", "falls … sonst"], "=", ["🤖", "entscheidet jedes Mal neu", "ok"]] }
    ],
    words: [["Bedingung", "Etwas, das stimmt oder nicht stimmt."], ["Verzweigung", "Der Weg teilt sich: der eine Teil oder der andere."]],
    check: { q: "Falls die Ampel grün ist: gehen. Sonst: warten. Die Ampel ist rot. Was passiert?", o: ["gehen", "warten", "erst gehen, dann warten"], a: 1, why: "Die Bedingung stimmt nicht, also gilt der Teil bei sonst." },
    more: ["maus"]
  },

  // ---------- E8 Gerüchteküche ----------
  "e8-q1": {
    title: "Wer schreibt das, und was hat er davon?",
    scenes: [
      { t: "Auf dem Pausenhof weißt du, wer dir etwas erzählt. Im Netz musst du erst nachsehen: Wie heißt das Konto, und was steht dabei?", fig: [["👤", "Name"], "+", ["🏷️", "Hinweise"], "→", ["🔎", "Wer ist das?"]] },
      { t: "Dann frag: Was hat die Person davon? Geld, Klicks, Freude, oder will sie dir einfach etwas mitteilen?", fig: [["💶", "Geld?"], ["👏", "Klicks?"], ["ℹ️", "mitteilen?"], ["💛", "Freude?"]] },
      { t: "Wenn jemand etwas lobt und daran verdient, sei vorsichtig. Das heißt nicht, dass alles gelogen ist. Aber frag noch jemand anderen.", fig: [["🍕", "Beste Pizza!"], "+", ["👨‍🍳", "sagt der Pizzabäcker"], "=", ["🤨", "vorsichtig sein"]] }
    ],
    words: [["Interessenkonflikt", "Jemand soll ehrlich sein, hat aber selbst etwas davon."], ["Redaktion", "Ein Team, das Nachrichten prüft und schreibt."], ["Amt", "Eine Stelle der Stadt oder des Staates."]],
    check: { q: "Eine Bäckerei schreibt: Bei uns gibt es die besten Brötchen der Stadt! Was will sie?", o: ["Brötchen verkaufen", "einen neutralen Test veröffentlichen", "ihr Rezept verraten"], a: 0, why: "Die Bäckerei verdient daran. Ob die Brötchen wirklich die besten sind, sagen dir andere besser." },
    more: ["fakefinder", "influencer"]
  },
  "e8-q2": {
    title: "Mensch oder Maschine?",
    scenes: [
      { t: "Maschinen sind gut, wenn etwas sehr oft nach dem gleichen Plan gemacht wird. Zum Beispiel tausend Ansagen am Bahnhof.", fig: [["🔁", "tausendmal gleich"], "→", ["🤖", "Maschine", "ok"]] },
      { t: "Menschen erzählen, was sie selbst erlebt haben. Sie haben Gefühle und stellen neugierige Fragen.", fig: [["💭", "erlebt, gefühlt, gefragt"], "→", ["🧑", "Mensch", "ok"]] },
      { t: "Eine KI kann neue Texte und Bilder erzeugen, die aussehen wie von Menschen. Sie hat dafür sehr viele Beispiele ausgewertet. Erlebt hat sie nichts.", fig: [["📚", "viele Beispiele"], "→", ["🧠", "KI"], "→", ["🖼️", "neues Bild"]] }
    ],
    words: [["KI", "Künstliche Intelligenz: Programme, die aus vielen Beispielen lernen."], ["automatisch", "Von allein, ohne dass jemand jedes Mal mitmacht."]],
    check: { q: "Im Auto sagt eine Stimme: In 200 Metern rechts abbiegen. Wer hat diese Ansage für dich zusammengesetzt?", o: ["ein Mensch, der gerade zuschaut", "ein Programm"], a: 1, why: "Das Navi berechnet den Weg und setzt die Ansage automatisch zusammen." },
    more: ["kibilder", "fakefinder"]
  },
  "e8-q3": {
    title: "Warum irrt sich ein Chatbot?",
    scenes: [
      { t: "Ein Chatbot baut Sätze Wort für Wort. Er nimmt, was in vielen Texten oft zusammen vorkam. Das klingt gut, muss aber nicht stimmen.", fig: [["💬", "Der Himmel ist …"], "→", ["🎲", "blau? grau?"], "→", ["🗣️", "blau"]] },
      { t: "Er merkt nicht, wenn er Unsinn redet. Darum klingt ein falscher Satz genauso sicher wie ein richtiger.", fig: [["😎", "richtiger Satz"], "=", ["😎", "falscher Satz", "no"]] },
      { t: "So prüfst du: Nimm nur einen Satz. Such dazu die passende Zeile im Lexikon. Passt es zusammen? Dann kommt der nächste Satz.", fig: [["1️⃣", "ein Satz"], "↔", ["📖", "Lexikon"], "→", ["✅", "passt", "ok"], ["❌", "passt nicht", "no"]] }
    ],
    words: [["Chatbot", "Ein Programm, das auf Fragen antwortet, als würde es sich unterhalten."]],
    check: { q: "Ein Chatbot nennt dir das Geburtsjahr einer Sängerin. Du brauchst es für dein Referat. Was tust du?", o: ["Übernehmen, er klang ganz sicher", "In einer zweiten Quelle nachsehen", "Noch einmal denselben Chatbot fragen"], a: 1, why: "Sicher klingen ist kein Beweis. Und der gleiche Chatbot kann denselben Fehler noch einmal machen." },
    more: ["fakefinder"]
  },

  // ---------- E9 Datenpost ----------
  "e9-q1": {
    title: "Wie kommt eine Seite zu dir?",
    scenes: [
      { t: "Im Restaurant bestellst du, und die Küche liefert. Im Netz ist es auch so: Ein Gerät fragt, das heißt Client. Ein anderes liefert, das heißt Server.", fig: [["🙋", "bestellt"], "→", ["👩‍🍳", "liefert"], "·", ["💻", "Client"], "⇄", ["🗄️", "Server"]] },
      { t: "Die Nachricht wird in kleine Pakete geteilt. Auf jedem steht die Adresse. Am Ziel werden sie wieder zusammengesetzt.", fig: [["🖼️", "ein Foto"], "→", ["📦📦📦", "viele Pakete"], "→", ["🖼️", "wieder ein Foto", "ok"]] },
      { t: "Router sind wie Straßenkreuzungen. Sie schicken jedes Paket ein Stück weiter. Ist eine Kreuzung gesperrt, fährt man eben außen herum.", fig: [["🚧", "gesperrt", "no"], "→", ["↪️", "Umweg", "ok"], "→", ["🏁", "Ziel"]] }
    ],
    words: [["Router", "Ein Gerät, das Pakete an die richtige Stelle weiterschickt."], ["Server", "Ein Computer, der Daten aufhebt und auf Anfrage liefert."], ["Client", "Das Gerät, das etwas anfragt."]],
    check: { q: "Du schaust ein Video im Internet. Wo ist das Video gespeichert?", o: ["auf einem Server", "in einem Router", "im Bildschirm"], a: 0, why: "Der Server hebt das Video auf und schickt es dir, wenn dein Gerät danach fragt." },
    more: ["technik"]
  },
  "e9-q2": {
    title: "Welcher Speicherort passt?",
    scenes: [
      { t: "Eine Datei muss irgendwo liegen. Auf einem Stick hast du sie in der Hosentasche. Auf einem Server kommst du über das Internet dran.", fig: [["🔌", "Stick: bei dir"], "·", ["🌐", "Server: übers Internet"]] },
      { t: "Der Server kann der Schule gehören oder einer Firma. Einen Speicher bei einer Firma im Internet nennt man meistens Cloud.", fig: [["🏫", "Schulserver"], "·", ["🏢", "Cloud: Server einer Firma"]] },
      { t: "Stell drei Fragen: Gibt es dort Internet? Wer soll an die Datei kommen? Und sind Daten von anderen Menschen drin?", fig: [["📶", "Internet?"], ["👥", "Wer soll dran?"], ["🪪", "Daten von anderen?"]] }
    ],
    words: [["Cloud", "Englisch für Wolke. In Wirklichkeit sind es Computer in großen Hallen."], ["Sicherheitskopie", "Eine zweite Kopie an einem anderen Ort."]],
    check: { q: "Warum speichert man wichtige Dateien an zwei Orten?", o: ["Weil sie dann schneller laden", "Falls ein Speicher kaputtgeht oder verloren wird"], a: 1, why: "Geht ein Ort verloren, hast du immer noch die zweite Kopie." },
    more: ["technik", "daten"]
  },
  "e9-q3": {
    title: "Mein Bild gehört mir",
    scenes: [
      { t: "Wer auf einem Foto zu erkennen ist, darf mitbestimmen, ob es ins Netz kommt. Das gilt auch, wenn du selbst fotografiert hast.", fig: [["📸", "du fotografierst"], "≠", ["🙋", "die Person entscheidet", "ok"]] },
      { t: "Schau also zuerst: Ist jemand zu erkennen? Wenn ja, musst du fragen. Bei Kindern müssen auch die Eltern einverstanden sein.", fig: [["👀", "Ist jemand zu erkennen?"], "→", ["💬", "erst fragen"], "+", ["👨‍👩‍👧", "Eltern"]] },
      { calm: true, t: "Manche Bilder sind tabu, auch wenn jemand Ja sagt. Nämlich alles, was peinlich ist, jemandem schadet oder gefährlich ist.", fig: [["😳", "peinlich"], ["🩹", "schadet"], ["⚠️", "gefährlich"], "→", ["🚫", "nicht posten", "no"]] }
    ],
    words: [["posten", "Etwas ins Netz stellen, wo andere es sehen."], ["Recht am eigenen Bild", "Du bestimmst mit, wer Fotos von dir zeigen darf."]],
    check: { q: "Mia hat erst Ja gesagt. Jetzt will sie doch nicht, dass ihr Foto im Netz steht. Was ist fair?", o: ["Pech gehabt, Ja ist Ja", "Das Foto löschen", "Mia einen Smiley schicken"], a: 1, why: "Meinungen dürfen sich ändern. Wenn Mia sich nicht wohlfühlt, kommt das Foto weg." },
    more: ["bildrecht"]
  },
  "e9-q4": {
    title: "Vom Streit zum Cybermobbing",
    scenes: [
      { calm: true, t: "Streit gibt es überall. Cybermobbing ist etwas anderes: Eine Person wird im Netz immer wieder fertiggemacht, oft von mehreren.", fig: [["🙎↔️🙎", "Streit"], "≠", ["👥👥→🙍", "Cybermobbing", "no"]] },
      { calm: true, t: "Es hört nach der Schule nicht auf, denn das Handy ist immer dabei. Und viele schauen zu. Gerade die Zuschauer können viel verändern.", fig: [["📱", "Tag und Nacht"], "+", ["👀", "viele Zuschauer"], "→", ["💪", "Du kannst etwas tun", "ok"]] },
      { calm: true, t: "Frag dich: Wird es für die Person dadurch leichter oder schwerer? Und du musst das nicht allein schaffen. Hilfe holen ist mutig, nicht petzen.", fig: [["🤔", "leichter oder schwerer?"], "→", ["🧑‍🏫", "Hilfe holen", "ok"]] }
    ],
    words: [["Cybermobbing", "Jemanden über längere Zeit im Netz beleidigen, bedrohen oder bloßstellen."], ["Beweis", "Etwas, das zeigt, was wirklich passiert ist. Nur Erwachsenen zeigen, nicht weiterschicken."]],
    check: { q: "Zwei Freunde streiten sich einmal im Chat und vertragen sich am nächsten Tag. Ist das Cybermobbing?", o: ["Ja, jeder Streit im Netz", "Nein, das ist ein Streit"], a: 1, why: "Mobbing passiert immer wieder, und eine Person ist unterlegen. Bist du unsicher, sprich trotzdem mit jemandem darüber." },
    more: ["mobbing", "juuuport"]
  },

  "e9-q5": {
    title: "Abwägen, bevor du mitmachst",
    scenes: [
      { t: "Soziale Medien sind Apps, in denen Leute etwas zeigen, schreiben und bewerten. Das kann verbinden und Spaß machen. Es kann aber auch Stress machen.", fig: [["📱", "soziale Medien"], "→", ["😀", "verbinden", "ok"], ["😫", "stressen", "no"]] },
      { t: "Im Netz siehst du meist nur die schönsten Momente. Das Chaos daneben zeigt fast niemand. Vergleich dich also nicht mit perfekten Bildern!", fig: [["🤳✨", "im Netz"], "≠", ["🧦🗑️", "in echt"]] },
      { t: "Stell dir eine Waage vor. Nicht die Zahl der Gründe zählt, sondern ihr Gewicht. Ein einziger schwerer Grund kann viele leichte schlagen.", fig: [["🪶🪶🪶", "drei leichte Gründe"], "⚖️", ["🪨", "ein schwerer Grund"]] }
    ],
    words: [["Soziale Medien", "Apps und Seiten, auf denen man Bilder, Videos und Texte teilt und bewertet."], ["Challenge", "Eine Aufgabe zum Nachmachen aus dem Netz. Manche sind lustig, manche gefährlich."], ["Gruppendruck", "Wenn man nur mitmacht, weil alle anderen es tun."]],
    check: { q: "Emma will ein Online-Spiel laden. Dafür: Es ist bunt, und die Musik ist toll. Dagegen: Es verlangt Adresse und Telefonnummer. Was wiegt schwerer?", o: ["Die zwei Gründe dafür", "Der eine Grund dagegen"], a: 1, why: "Persönliche Daten wiegen schwerer als bunte Farben. Es kommt auf das Gewicht an, nicht auf die Anzahl." },
    more: ["influencer", "klassenchat"]
  },
  "e9-q6": {
    title: "Hassrede erkennen",
    scenes: [
      { calm: true, t: "Du musst nicht alles gut finden. Sagst du etwas über eine Sache, ist das Kritik oder eine Meinung. Zum Beispiel: Die Suppe ist mir zu salzig.", fig: [["🍲", "über eine Sache"], "→", ["💬", "Kritik ist erlaubt", "ok"]] },
      { calm: true, t: "Hassrede ist anders. Sie trifft Menschen, weil sie zu einer Gruppe gehören. Etwa wegen Herkunft, Religion, Geschlecht oder einer Behinderung.", fig: [["👥", "gegen eine Gruppe"], "→", ["⚠️", "Hassrede", "no"]] },
      { calm: true, t: "Eine ruhige Antwort hilft den Menschen, die getroffen werden. Das nennt man Gegenrede. Hast du Angst oder wird jemand bedroht? Dann hol sofort Hilfe.", fig: [["🗣️", "Gegenrede", "ok"], "oder", ["🧑‍🏫", "Hilfe holen", "ok"]] }
    ],
    words: [["Hassrede", "Worte, die Menschen schlechtmachen, weil sie zu einer Gruppe gehören. Auf Englisch: Hate Speech."], ["Gegenrede", "Eine ruhige Antwort, die zeigt: Hass ist nicht in Ordnung."], ["Melden", "Der App Bescheid geben, damit sie einen Beitrag prüft und löscht."]],
    check: { q: "Jemand schreibt: „Dein Kuchen ist mir zu süß.“ Was ist das?", o: ["Hassrede", "Kritik an einer Sache"], a: 1, why: "Es geht um den Kuchen, nicht um einen Menschen oder eine Gruppe. Das darf man sagen." },
    more: ["hass", "juuuport"]
  },

  // ---------- E10 Festbühne ----------
  "e10-q1": {
    title: "Wem gehört ein Bild?",
    scenes: [
      { t: "Du malst ein Bild. Dann bist du die Urheberin oder der Urheber. Niemand darf es einfach nehmen, auch nicht aus dem Internet.", fig: [["🎨", "selbst gemacht"], "→", ["👩‍🎨", "Urheberin"], "→", ["🔒", "geschützt"]] },
      { t: "Manche Leute erlauben die Nutzung mit einer Lizenz. Das ist wie ein Schild am Bild: Du darfst es nehmen, aber beachte diese Regeln.", fig: [["🖼️", "Bild"], "+", ["🪧", "Lizenz: die Regeln", "ok"]] },
      { t: "Bei Creative Commons stehen die Regeln als Buchstaben da. BY heißt: Nenne meinen Namen. ND: Nichts verändern. NC: Kein Geld damit verdienen. Null heißt: keine Bedingungen.", fig: [["🙋", "BY: Name nennen"], ["✂️", "ND: nicht verändern"], ["💶", "NC: kein Geld verdienen"], ["0️⃣", "keine Bedingungen"]] }
    ],
    words: [["Urheber", "Die Person, die etwas gemacht hat: ein Bild, ein Lied, einen Text."], ["Lizenz", "Die Erlaubnis mit Regeln, ein Werk zu nutzen."]],
    check: { q: "Auf einem Foto steht CC BY-NC. Die Klasse will Postkarten damit drucken und verkaufen. Geht das?", o: ["Ja, wenn der Name dabeisteht", "Nein, NC erlaubt kein Geldverdienen"], a: 1, why: "NC heißt nicht kommerziell. Verschenken mit Namen wäre möglich, verkaufen nicht." },
    more: ["urheber"]
  },
  "e10-q2": {
    title: "Eine Quellenangabe ist wie ein Steckbrief",
    scenes: [
      { t: "Unter einem fremden Bild steht, woher es kommt. So ist es fair, und andere können das Bild auch finden.", fig: [["🖼️", "fremdes Bild"], "+", ["🏷️", "Quellenangabe", "ok"]] },
      { t: "Vier Fragen helfen dir, in dieser Reihenfolge. Wie heißt das Bild? Wer hat es gemacht? Welche Regeln gelten? Wo habe ich es gefunden?", fig: [["1️⃣", "Wie heißt es?"], ["2️⃣", "Von wem?"], ["3️⃣", "Welche Lizenz?"], ["4️⃣", "Wo gefunden?"]] },
      { t: "Vorsicht bei der Bildersuche. Sie zeigt dir nur den Weg zum Bild. Der Fundort ist die Seite, auf der das Bild wirklich liegt.", fig: [["🔎", "Suchmaschine", "no"], "→", ["🌐", "die Seite dahinter", "ok"]] }
    ],
    words: [["TULLU", "Merkwort: Titel, Urheber, Lizenz, Link zur Lizenz, Ursprungsort."]],
    check: { q: "Du hast ein Foto über eine Suchmaschine gefunden. Was gibst du als Fundort an?", o: ["den Namen der Suchmaschine", "die Internetseite, auf der das Foto liegt", "nichts"], a: 1, why: "Ein Kinoplakat an der Ampel verrät dir das Kino, aber der Film läuft nicht an der Ampel. Geh immer zur echten Seite." },
    more: ["urheber"]
  },
  "e10-q3": {
    title: "Farben, Bilder und Wörter wirken",
    scenes: [
      { t: "Ein Plakat redet, auch ohne Stimme. Es kann rufen, flüstern oder erklären.", fig: [["📣", "ruft"], ["🤫", "flüstert"], ["🧑‍🏫", "erklärt"]] },
      { t: "Überleg zuerst: Was sollen die Leute fühlen, und was sollen sie tun? Dann such Farben und Wörter, die dazu passen.", fig: [["💛", "Was fühlen?"], "+", ["🏃", "Was tun?"], "→", ["🎨", "passend gestalten", "ok"]] },
      { t: "Farben haben eine Wirkung. Kräftige Farben fallen auf, ruhige Farben helfen beim Lesen. Denk an Verkehrsschilder.", fig: [["🟥", "auffallen"], "·", ["🟦", "ruhig lesen"]] }
    ],
    words: [["Absicht", "Das, was du erreichen willst."], ["Zielgruppe", "Die Leute, für die du etwas machst."]],
    check: { q: "Ein Plakat soll Kinder zum Händewaschen bringen. Was passt am besten?", o: ["ein langer Text über Bakterien", "ein lustiges Bild mit Seifenblasen und drei Wörtern", "ein schwarzes Blatt"], a: 1, why: "Kinder schauen im Vorbeigehen. Ein Bild und wenige Wörter reichen." },
    more: ["urheber"]
  }
};
