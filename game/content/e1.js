// Ort E1 Hafen und Inseltor – Bildungsplan 3.1.5.1 (1)–(4) · 3.1.1.1 (1) · 3.1.4.1 (1), (6), (7).
// Anmelden und sichere Passwörter, Regeln der Nutzungsordnung; Eingabe, Verarbeitung, Ausgabe;
// Schichten Hardware – Betriebssystem – Programme; Ordner und Speicherorte; Bedienkonzepte.
// Alle Namen sind erfunden. Quest-Typ "assign": wie in E8 (siehe content/e8.js).
// Quest-Typ "tresor" (js/west2.js): Passwort aus Bausteinen, known = Info, die Glitchi kennt;
//   goal = so viele Jahre muss der Tresor mindestens halten.
window.BITANIA = window.BITANIA || {};
window.BITANIA.e1 = {
  id: "e1",
  scene: "assets/west/e1-szene.webp", sceneAlt: "Lena winkt am Hafen, hinter ihr legt die Fähre an.",
  teaser: "Endlich! Lena kommt mit der Fähre auf Bitania an. Doch am Inseltor piept ein Computer: Anmeldung gesperrt! Und im Hafenlager hat Glitchi, der kleine Kobold, alle Dateien durcheinandergeworfen. Hilfst du Lena, sich anzumelden und ihren digitalen Arbeitsplatz einzurichten?",
  merksatz: "Ein sicheres Passwort ist lang, gemischt und geheim. Am Ende meldest du dich ab. Ein Computer arbeitet nach dem EVA-Prinzip: Eingabe, Verarbeitung, Ausgabe. Das Betriebssystem verbindet die Geräte mit deinen Programmen. Speichere jede Datei mit einem klaren Namen im passenden Ordner. Und wenn etwas schiefgeht: Strg + Z macht es rückgängig.",
  quests: [
    {
      id: "e1-q1", type: "tresor", title: "Der Passwort-Tresor",
      img: "assets/west/e1-tresor.webp", alt: "Eine große runde Tresortür, ein kleiner Roboter versucht, sie aufzuknacken. Lena schaut gelassen zu.",
      intro: "Glitchis Knack-Roboter probiert eine Million Passwörter pro Sekunde. Bau aus Bausteinen ein Passwort und schau, wie lange er bräuchte. Jedes Wort und jedes Zeichen macht es schwerer.",
      blocks: [
        { t: "Igel", kind: "wort" }, { t: "rakete", kind: "wort" }, { t: "Wolke", kind: "wort" }, { t: "möwe", kind: "wort" }, { t: "Fähre", kind: "wort" }, { t: "Lena", kind: "wort", known: true },
        { t: "7", kind: "zahl" }, { t: "42", kind: "zahl" }, { t: "903", kind: "zahl" }, { t: "2015", kind: "zahl", known: true }, { t: "123456", kind: "zahl", known: true },
        { t: "!", kind: "zeichen" }, { t: "#", kind: "zeichen" }, { t: "?", kind: "zeichen" }, { t: "&", kind: "zeichen" }
      ],
      rounds: [
        { task: "Der Tresor soll mindestens 1 Jahr lang halten.", goal: 1,
          hint: "Nimm mehr Bausteine. Mische Wörter, Zahlen und Zeichen.",
          explain: "Geschafft! Jeder weitere Baustein vervielfacht die Arbeit des Roboters. Darum sind lange Passwörter so viel sicherer als kurze." },
        { task: "Glitchi weiß, dass Lena so heißt und 2015 geboren ist. Bau ein Passwort, das mindestens 1000 Jahre hält.", goal: 1000,
          hint: "Ein Wort mehr hilft am meisten.",
          explain: "Name, Geburtsjahr und 123456 probiert jeder Knacker zuerst. Ein gutes Passwort hat nichts mit dir zu tun." },
        { task: "Profi-Auftrag: Mit höchstens sechs Bausteinen soll der Tresor eine Million Jahre halten.", goal: 1000000,
          hint: "Wörter bringen am meisten. Ein Zeichen dazu, und es wird noch schwerer.",
          explain: "Super! Merk dir so ein Passwort mit einer kleinen Geschichte: Der Igel fliegt mit der Rakete in die Wolke … Und verrate es niemandem außer deinen Eltern." }
      ]
    },
    {
      id: "e1-q2", type: "assign", pics: true, title: "Hafenordnung", unit: "Idee",
      intro: "Im Hafen gilt eine Nutzungsordnung, genau wie im Computerraum. Ist das eine gute oder eine schlechte Idee?",
      hint: "Überleg: Könnte jemand anderes an Lenas Konto kommen oder in ihrem Namen etwas tun?",
      fields: [{ key: "ok", label: "Gute oder schlechte Idee?", options: ["Gute Idee", "Schlechte Idee"] }],
      items: [
        { from: "Freundschaft", text: "Lenas beste Freundin fragt nach dem Passwort. Lena sagt es ihr.", ok: "Schlechte Idee",
          explain: "Ein Passwort ist wie eine Zahnbürste: Man teilt es mit niemandem, auch nicht mit der besten Freundin. Nur deine Eltern dürfen es kennen." },
        { from: "Computerraum", text: "Am Ende der Stunde meldet Lena sich ab.", ok: "Gute Idee",
          explain: "Wer sich nicht abmeldet, lässt sein Konto offen. Dann könnte der Nächste in deinem Namen etwas tun." },
        { from: "Computerraum", text: "Lena klebt einen Zettel mit ihrem Passwort unter die Tastatur.", ok: "Schlechte Idee",
          explain: "Unter der Tastatur sucht man zuerst. Merk dir dein Passwort lieber mit einem Satz." },
        { from: "Anmeldung", text: "Lena hat ihr Passwort vergessen. Sie fragt die Lehrkraft, ob es zurückgesetzt werden kann.", ok: "Gute Idee",
          explain: "Das ist genau richtig. Die Lehrkraft kann ein neues Passwort einrichten. Danach änderst du es in ein eigenes." },
        { from: "Anmeldung", text: "Bens Anmeldung klappt nicht. Er meldet sich einfach mit Lenas Konto an.", ok: "Schlechte Idee",
          explain: "Laut Nutzungsordnung arbeitet jeder nur mit dem eigenen Konto. Alles, was Ben tut, sähe sonst aus, als hätte Lena es getan." }
      ]
    },
    {
      id: "e1-q3", type: "assign", pics: true, title: "Geräte im Hafenbüro", unit: "Gerät",
      intro: "Ein Computer arbeitet nach dem EVA-Prinzip: Eingabe, Verarbeitung, Ausgabe. Dazu kommt ein Speicher. Was macht welches Gerät?",
      hint: "Kommt etwas in den Computer hinein (Eingabe), kommt etwas heraus (Ausgabe), wird gerechnet (Verarbeitung) oder aufgehoben (Speichern)?",
      fields: [{ key: "eva", label: "Was macht das Gerät?", options: ["Eingabe", "Verarbeitung", "Ausgabe", "Speichern"] }],
      items: [
        { from: "Tastatur", text: "Lena tippt ihren Namen.", eva: "Eingabe", explain: "Mit der Tastatur gibst du Buchstaben und Zahlen in den Computer ein." },
        { from: "Bildschirm", text: "Lena sieht die Karte von Bitania.", eva: "Ausgabe", explain: "Der Bildschirm zeigt dir, was der Computer ausgibt." },
        { from: "Prozessor", text: "Ein kleiner Chip im Gehäuse rechnet Milliarden Mal pro Sekunde.", eva: "Verarbeitung", explain: "Der Prozessor ist das Rechenwerk. Er verarbeitet alle Eingaben." },
        { from: "Maus", text: "Lena klickt auf das Inseltor.", eva: "Eingabe", explain: "Mit der Maus zeigst und klickst du. Das ist eine Eingabe." },
        { from: "Drucker", text: "Der Fahrplan der Fähre kommt auf Papier heraus.", eva: "Ausgabe", explain: "Der Drucker gibt etwas auf Papier aus." },
        { from: "Festplatte", text: "Lenas Fotos bleiben auch nach dem Ausschalten erhalten.", eva: "Speichern", explain: "Auf der Festplatte (oder SSD) werden Dateien dauerhaft gespeichert." },
        { from: "Mikrofon", text: "Lena spricht eine Nachricht auf.", eva: "Eingabe", explain: "Das Mikrofon nimmt Töne auf und gibt sie in den Computer ein." },
        { from: "Lautsprecher", text: "Die Möwen kreischen aus dem Computer.", eva: "Ausgabe", explain: "Lautsprecher und Kopfhörer geben Töne aus." },
        { from: "USB-Stick", text: "Lena nimmt ihr Referat mit nach Hause.", eva: "Speichern", explain: "Ein USB-Stick ist ein Speicher zum Mitnehmen." }
      ]
    },
    {
      id: "e1-q4", type: "assign", pics: true, title: "Wer macht was?", unit: "Teil",
      intro: "Ein Computer hat drei Schichten. Unten die Hardware: alles, was man anfassen kann. In der Mitte das Betriebssystem: Es verbindet die Hardware mit den Programmen. Oben die Programme, mit denen du arbeitest. Wohin gehört was?",
      hint: "Kann man es anfassen? Dann ist es Hardware. Brauchst du es für eine bestimmte Aufgabe, zum Beispiel Schreiben? Dann ist es ein Programm.",
      fields: [{ key: "layer", label: "Zu welcher Schicht gehört das?", options: ["Hardware", "Betriebssystem", "Programm"] }],
      items: [
        { from: "Bildschirm", text: "Er leuchtet und zeigt Bilder.", layer: "Hardware", explain: "Den Bildschirm kann man anfassen. Er gehört zur Hardware." },
        { from: "Windows, Linux oder iPadOS", text: "Startet beim Einschalten, zeigt den Desktop und verwaltet Ordner und Dateien.", layer: "Betriebssystem", explain: "Das Betriebssystem startet zuerst. Ohne es könnten Programme die Hardware nicht benutzen." },
        { from: "Textverarbeitung", text: "Damit schreibt Lena ihren Steckbrief.", layer: "Programm", explain: "Ein Programm erledigt eine bestimmte Aufgabe, hier: Texte schreiben und gestalten." },
        { from: "Tastatur", text: "Hat über hundert Tasten.", layer: "Hardware", explain: "Die Tastatur ist ein Gerät zum Anfassen, also Hardware." },
        { from: "Webbrowser", text: "Damit öffnet Lena Internetseiten.", layer: "Programm", explain: "Der Browser ist ein Programm für das Internet." },
        { from: "Im Hintergrund", text: "Merkt, welche Taste gedrückt wurde, und gibt das an das richtige Programm weiter.", layer: "Betriebssystem", explain: "Das Betriebssystem ist der Vermittler: Es bekommt die Signale der Hardware und reicht sie an die Programme weiter." },
        { from: "Prozessor", text: "Ein Chip im Inneren des Computers.", layer: "Hardware", explain: "Auch wenn man ihn nicht sieht: Der Prozessor ist ein Bauteil, also Hardware." },
        { from: "Malprogramm", text: "Damit malt Lena ein Bild von der Fähre.", layer: "Programm", explain: "Mit einem Malprogramm erledigst du eine bestimmte Aufgabe: Bilder malen." }
      ]
    },
    {
      id: "e1-q5", type: "assign", pics: true, title: "Ordnung im Hafenlager", unit: "Datei",
      intro: "Glitchi hat alle Dateien auf den Desktop gekippt. Lena hat für jedes Fach einen Ordner angelegt. In welchen Ordner kommt welche Datei?",
      hint: "Lies den Dateinamen genau. Die Endung hinter dem Punkt verrät, ob es ein Text (.odt, .pdf) oder ein Bild (.jpg, .png) ist.",
      fields: [{ key: "dir", label: "In welchen Ordner?", options: ["Deutsch", "Mathe", "IuM", "Bilder"] }],
      items: [
        { from: "Datei", text: "Gedicht_Herbst.odt", dir: "Deutsch", explain: "Ein Gedicht gehört in den Ordner Deutsch." },
        { from: "Datei", text: "Bruchrechnen_Uebung.odt", dir: "Mathe", explain: "Bruchrechnen ist Mathe." },
        { from: "Datei", text: "Klassenfoto_Ausflug.jpg", dir: "Bilder", explain: ".jpg ist ein Bild. Fotos sammelt Lena im Ordner Bilder." },
        { from: "Datei", text: "Passwort-Regeln.odt", dir: "IuM", explain: "Passwörter und Regeln am Computer sind Thema in IuM." },
        { from: "Datei", text: "Geometrie_Dreiecke.pdf", dir: "Mathe", explain: "Dreiecke gehören zur Geometrie, also zu Mathe." },
        { from: "Datei", text: "Lesetagebuch.odt", dir: "Deutsch", explain: "Das Lesetagebuch gehört zu Deutsch." },
        { from: "Datei", text: "Sonnenuntergang.png", dir: "Bilder", explain: ".png ist auch ein Bildformat." },
        { from: "Datei", text: "Tastaturtraining.txt", dir: "IuM", explain: "Tastaturtraining übst du für IuM." }
      ],
      outro: "Alles aufgeräumt! Tipp: Gib Dateien immer einen Namen, der sagt, was drin ist. „Gedicht_Herbst“ findest du wieder, „Dokument1“ nicht."
    },
    {
      id: "e1-q6", type: "assign", pics: true, title: "Kniffe für Profis", unit: "Fall",
      intro: "Lena lernt ein paar Kniffe, die in fast jedem Programm funktionieren. Welcher hilft hier?",
      hint: "Strg + Z macht rückgängig. Strg + C kopiert, Strg + V fügt ein. Ein Rechtsklick öffnet ein Menü mit Befehlen. Teilen gibt anderen Zugriff auf eine Datei.",
      fields: [{ key: "trick", label: "Welcher Kniff hilft?", options: ["Strg + Z", "Strg + C und Strg + V", "Rechtsklick", "Teilen"] }],
      items: [
        { from: "Oje!", text: "Lena hat aus Versehen einen ganzen Absatz gelöscht.", trick: "Strg + Z", explain: "Strg + Z macht den letzten Schritt rückgängig. Der Absatz ist wieder da!" },
        { from: "Zweimal dasselbe", text: "Lena will einen Satz aus einer Datei in eine andere bringen, ohne ihn neu zu tippen.", trick: "Strg + C und Strg + V", explain: "Markieren, Strg + C kopiert in die Zwischenablage, Strg + V fügt den Satz woanders wieder ein." },
        { from: "Umbenennen", text: "Lena will die Datei „Dokument1“ umbenennen und sucht den Befehl.", trick: "Rechtsklick", explain: "Ein Rechtsklick auf die Datei öffnet das Kontextmenü. Dort steht „Umbenennen“." },
        { from: "Gruppenarbeit", text: "Lena will ihre Datei in IServ mit ihrer Gruppe bearbeiten.", trick: "Teilen", explain: "Mit Teilen bestimmst du, wer die Datei sehen oder bearbeiten darf." },
        { from: "Verrutscht", text: "Ben hat ein Bild verschoben, und jetzt ist alles durcheinander.", trick: "Strg + Z", explain: "Auch Verschieben lässt sich mit Strg + Z rückgängig machen." },
        { from: "Was geht hier?", text: "Lena will wissen, was sie mit einem Ordner alles machen kann.", trick: "Rechtsklick", explain: "Das Kontextmenü zeigt alle Befehle, die für diesen Ordner gerade möglich sind." },
        { from: "Fünf Blätter", text: "Lena braucht dieselbe Überschrift auf fünf Arbeitsblättern.", trick: "Strg + C und Strg + V", explain: "Einmal schreiben, kopieren und viermal einfügen spart viel Tipparbeit." },
        { from: "Feedback", text: "Die Lehrerin soll Lenas Text lesen und Tipps hineinschreiben.", trick: "Teilen", explain: "Lena teilt die Datei mit der Lehrerin. So muss sie nichts herumschicken." }
      ],
      outro: "Das Inseltor öffnet sich! Lena ist angemeldet, die Dateien sind ordentlich, und sie kennt die wichtigsten Kniffe. Jetzt kann es richtig losgehen."
    }
  ]
};
