// Ort E10 Festbühne – Bildungsplan 3.1.5.2 (1)–(6).
// Urheberrecht und Creative-Commons-Lizenzen, Quellenangaben (TULLU: Titel, Urheber, Lizenz, Link/Ort),
// Wirkungsabsicht von Medienprodukten. Die echte Aufgabe danach ist die praktische Prüfung.
// Alle Namen sind erfunden. Bilder in assets/e10/ im Comic-Stil, mit fal.ai FLUX erzeugt.
//
// Quest-Typ "assign": wie in E8/E9 (content/e8.js), img/alt = Bild zur Situation.
// Quest-Typ "build": Quellenangabe aus Bausteinen zusammensetzen. pieces = richtige Bausteine
//   in der richtigen Reihenfolge, extra = falsche Bausteine (werden gemischt), parts = Namen der Teile.
// Quest-Typ "pick": zwei Plakate, eins passt zur Absicht (good = 0 oder 1).
window.BITANIA = window.BITANIA || {};
window.BITANIA.e10 = {
  id: "e10",
  teaser: "Auf Bitania wird ein großes Inselfest gefeiert, und Lena soll das Plakat machen! Im Netz findet sie das perfekte Foto. Aber darf sie es einfach benutzen? Und ihr erster Plakatentwurf ist so grau, dass bestimmt niemand kommt. Glitchi kichert schon. Hilfst du Lena, ein Plakat zu machen, das wirkt und das sie auch zeigen darf?",
  merksatz: "Bilder, Musik und Texte gehören dem, der sie gemacht hat. Fremde Werke darfst du nur nutzen, wenn die Lizenz es erlaubt, zum Beispiel Creative Commons. Dann gibst du die Quelle an: Titel, Urheber, Lizenz und Fundort. Und bevor du gestaltest, frag dich: Was will ich erreichen? Farben, Bilder und Text sollen zu dieser Absicht passen.",
  quests: [
    {
      id: "e10-q1", type: "assign", title: "Bilderjagd mit Lizenz",
      intro: "Lena sucht Bilder für das Festplakat. Darf sie die Bilder benutzen? Schau dir bei jedem Bild an, wem es gehört und welche Lizenz es hat.",
      hint: "Lies die Lizenz genau. CC heißt Creative Commons: Benutzen ist erlaubt, aber mit Regeln. „Alle Rechte vorbehalten“ heißt: nur mit Erlaubnis.",
      fields: [{ key: "ok", label: "Darf Lena das Bild aufs Plakat nehmen?", options: ["Ja, mit Quellenangabe", "Ja, einfach so", "Nein"] }],
      items: [
        { from: "Sonnenblumen · Foto von Mila Sonne · Lizenz CC BY 4.0", img: "assets/e10/q1-1.webp", alt: "Ein Feld mit Sonnenblumen.", text: "BY heißt: Du darfst das Foto benutzen, wenn du sagst, von wem es ist.", ok: "Ja, mit Quellenangabe",
          explain: "CC BY erlaubt die Nutzung, wenn du die Fotografin nennst. Lena schreibt also klein unter das Bild, woher es kommt." },
        { from: "Leuchtturm · Foto von Ole Nord · gemeinfrei (CC0)", img: "assets/e10/q1-2.webp", alt: "Ein rot-weißer Leuchtturm am Meer.", text: "CC0 heißt: Der Fotograf hat das Bild für alle freigegeben.", ok: "Ja, einfach so",
          explain: "CC0 bedeutet: frei für alle, ohne Bedingungen. Eine Quellenangabe ist trotzdem fair, aber nicht Pflicht." },
        { from: "Feuerwerk · Bildersuche · © Fotostudio Blitz, alle Rechte vorbehalten", img: "assets/e10/q1-3.webp", alt: "Ein buntes Feuerwerk über dem Meer.", text: "Lena hat das Bild über eine Bildersuche im Internet gefunden.", ok: "Nein",
          explain: "„Alle Rechte vorbehalten“ heißt: Nur mit Erlaubnis des Fotostudios. Dass ein Bild in der Bildersuche auftaucht, heißt nicht, dass man es benutzen darf." },
        { from: "Inselfest · Zeichnung von Lena", img: "assets/e10/q1-4.webp", alt: "Eine bunte Kinderzeichnung von einem Fest auf einer Insel.", text: "Lena hat das Bild selbst gemalt.", ok: "Ja, einfach so",
          explain: "Wer ein Bild selbst macht, ist die Urheberin. Lena darf ihr eigenes Bild benutzen, wie sie will." },
        { from: "Berühmte Zeichentrickfigur · aus einem Kinofilm", img: "assets/items/e10-q1-5.webp", alt: "Lena schaut am Laptop begeistert auf eine Zeichentrickfigur aus einem Kinofilm.", text: "Lena findet ein Bild von ihrer Lieblingsfigur aus einem Kinofilm. Die würde super aufs Plakat passen!", ok: "Nein",
          explain: "Figuren aus Filmen gehören den Filmfirmen. Ohne Erlaubnis darf man sie nicht für eigene Plakate benutzen, auch nicht abgemalt." },
        { from: "Konfetti · Grafik von Ben Bunt · Lizenz CC BY-SA 4.0", img: "assets/e10/q1-6.webp", alt: "Bunte Konfetti, Luftschlangen und Luftballons.", text: "SA heißt: Wenn du die Grafik veränderst, musst du dein Werk unter derselben Lizenz teilen.", ok: "Ja, mit Quellenangabe",
          explain: "BY-SA erlaubt die Nutzung mit Namensnennung. Wer die Grafik verändert, gibt sein Werk auch wieder frei." },
        { from: "Festbühne · Foto von Aylin Licht · Lizenz CC BY-ND 4.0", img: "assets/e10/q1-7.webp", alt: "Eine Bühne mit Lichterketten.", text: "Lena will das Foto zerschneiden und bunt einfärben. ND heißt: keine Bearbeitung.", ok: "Nein",
          explain: "ND heißt „No Derivatives“, also keine Veränderungen. Unverändert dürfte Lena das Foto mit Quellenangabe zeigen, zerschneiden und einfärben aber nicht." }
      ]
    },
    {
      id: "e10-q2", type: "build", title: "Quellenangabe bauen",
      intro: "Unter jedes fremde Bild gehört eine Quellenangabe. Das Merkwort heißt TULLU: Titel, Urheber, Lizenz, Link zur Lizenz, Ursprungsort. Hier baust du die vier wichtigsten Teile: Titel, Urheber, Lizenz und Fundort. Tippe die Bausteine in der richtigen Reihenfolge an.",
      parts: ["Titel", "Urheber", "Lizenz", "Fundort"],
      rounds: [
        { img: "assets/e10/q1-1.webp", alt: "Ein Feld mit Sonnenblumen.",
          info: [["Titel", "Sonnenblumen"], ["Fotografin", "Mila Sonne"], ["Lizenz", "CC BY 4.0"], ["Gefunden auf", "Wikimedia Commons"]],
          pieces: ["„Sonnenblumen“", "von Mila Sonne", "CC BY 4.0", "Wikimedia Commons"], extra: ["Google", "aus dem Internet"] },
        { img: "assets/e10/q1-6.webp", alt: "Bunte Konfetti, Luftschlangen und Luftballons.",
          info: [["Titel", "Konfetti"], ["Grafiker", "Ben Bunt"], ["Lizenz", "CC BY-SA 4.0"], ["Gefunden auf", "Flickr"]],
          pieces: ["„Konfetti“", "von Ben Bunt", "CC BY-SA 4.0", "Flickr"], extra: ["von Lena", "alle Rechte vorbehalten"] },
        { img: "assets/e10/q1-2.webp", alt: "Ein rot-weißer Leuchtturm am Meer.",
          info: [["Titel", "Leuchtturm im Abendlicht"], ["Fotograf", "Ole Nord"], ["Lizenz", "CC0"], ["Gefunden auf", "Openverse"]],
          pieces: ["„Leuchtturm im Abendlicht“", "von Ole Nord", "CC0", "Openverse"], extra: ["Bildersuche", "Foto: Leuchtturm", "von Openverse"] }
      ]
    },
    {
      id: "e10-q3", type: "pick", pic: "assets/quests/e10-q3.webp", title: "Wirkung testen",
      intro: "Ein Plakat soll etwas bewirken. Lies die Absicht und wähle das Plakat, das dazu passt.",
      rounds: [
        { goal: "Alle Kinder sollen Lust bekommen, zum Inselfest zu kommen.", good: 0,
          posters: [
            { bg: "#F5B921", ink: "#14202b", title: "Inselfest!", lines: ["Samstag, 15 Uhr", "Musik · Spiele · Kuchen"], lena: "winkt", big: true },
            { bg: "#d9dde2", ink: "#6b7682", title: "Mitteilung", lines: ["Hiermit wird bekanntgegeben, dass am Samstag um 15 Uhr an der Festbühne eine Veranstaltung mit verschiedenen Angeboten stattfindet. Die Teilnahme ist möglich."] }
          ],
          explain: "Kräftige Farben, ein großes Bild und wenige Wörter machen Lust aufs Fest. Den langen grauen Text liest kaum jemand." },
        { goal: "Alle sollen sofort merken: Die Hängebrücke ist gesperrt. Es ist gefährlich!", good: 1,
          posters: [
            { bg: "#f6dce6", ink: "#8a5a74", title: "Ach übrigens …", lines: ["Die Brücke ist heute vielleicht nicht so gut.", "Liebe Grüße!"] },
            { bg: "#d8402b", ink: "#fff", title: "STOPP!", lines: ["Brücke gesperrt", "Bitte nicht betreten"], lena: "stopp", big: true }
          ],
          explain: "Bei einer Gefahr muss die Botschaft sofort auffallen: Rot, ein großes STOPP und klare Worte. Zartes Rosa wirkt freundlich, aber nicht wie eine Warnung." },
        { goal: "Die Klasse soll ruhig und genau erfahren: Die Bücherei hat neue Öffnungszeiten.", good: 1,
          posters: [
            { bg: "#7b2ff2", ink: "#F5B921", title: "MEGA-PARTY!!!", lines: ["Bücherei!!!", "Kommt alle!!!"], big: true },
            { bg: "#e7f0f8", ink: "#1F4E79", title: "Bücherei", lines: ["Neue Öffnungszeiten:", "Mo bis Do 8 bis 14 Uhr", "Fr 8 bis 12 Uhr"], lena: "liest" }
          ],
          explain: "Wer informieren will, braucht vor allem Klarheit: ruhige Farben und die Zeiten gut lesbar. Das Partyplakat macht Lärm, sagt aber nichts Genaues." }
      ],
      outro: "Das Plakat hängt, die Festbühne leuchtet, und ganz Bitania feiert! Sogar Glitchi ist gekommen. Er hat eine Aufgabe bekommen: Er darf die Lichterketten an- und ausknipsen, so oft er will. Und jetzt bist du dran: Gestalte selbst ein Medienprodukt mit einer klaren Absicht und mit Bildern, die du benutzen darfst."
    }
  ]
};
