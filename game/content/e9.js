// Ort E9 Datenpost – Bildungsplan 3.1.4.2 (1)–(8).
// Weg einer Nachricht durchs Netz, Client und Server; Speicherorte vergleichen;
// Selbstdarstellung, Challenges, Recht am eigenen Bild; Cybermobbing: Hilfe holen und melden.
// Alle Namen sind erfunden.
//
// Quest-Typ "route": Paket von from nach to schicken. nodes: id, kind (client | router | server),
//   x, y, label; edges: Verbindungen; broken: kaputte Router; ask: Frage nach der Ankunft.
// Quest-Typ "assign": wie in E8 (siehe content/e8.js), hint = Tipp bei falscher Antwort,
//   img/alt = Bild zur Situation (assets/e9/, Comic-Stil wie Lena, mit fal.ai FLUX erzeugt).
window.BITANIA = window.BITANIA || {};
(function () {
  const r = (id, x, y) => ({ id, kind: "router", x, y });
  const net1 = {
    w: 640, h: 360, from: "lena", to: "srv",
    nodes: [{ id: "lena", kind: "client", x: 60, y: 180, label: "Lenas Laptop" }, r("r1", 180, 80), r("r2", 180, 280), r("r3", 320, 80), r("r4", 320, 280), r("r5", 450, 150), r("r6", 450, 290),
      { id: "srv", kind: "server", x: 555, y: 190, label: "Schülerzeitung" }],
    edges: [["lena", "r1"], ["lena", "r2"], ["r1", "r3"], ["r1", "r4"], ["r2", "r4"], ["r3", "r5"], ["r4", "r5"], ["r4", "r6"], ["r5", "srv"], ["r6", "srv"]]
  };

  window.BITANIA.e9 = {
    id: "e9",
    teaser: "Lena will Oma ein Foto schicken, aber es kommt nicht an. Glitchi hat in der Datenpost Router lahmgelegt! Und dann taucht in der Klassengruppe ein Foto von Jonas auf, das niemand hätte posten dürfen. Hilfst du Lena, die Post wieder ins Rollen zu bringen und das Richtige zu tun?",
    merksatz: "Nachrichten reisen in kleinen Paketen über viele Router durchs Netz. Fällt einer aus, nehmen sie einen anderen Weg. Der Client fragt an, der Server speichert und liefert. Bevor du ein Foto postest, frag alle, die darauf zu sehen sind. Wird jemand im Netz fertiggemacht: nicht mitmachen, Beweise sichern, melden und einem Erwachsenen Bescheid sagen.",
    quests: [
      {
        id: "e9-q1", type: "route", title: "Paket-Reise",
        intro: "Tippe nacheinander die Router an, über die das Paket reisen soll. Fang bei Lenas Gerät an.",
        levels: [
          Object.assign({}, net1, {
            text: "Lena will die Seite der Schülerzeitung lesen. Ihr Laptop schickt eine Anfrage an den Server. Bring das Paket hin!",
            ask: { q: "Welches Gerät ist hier der Client? Er fragt etwas an.", options: ["Lenas Laptop", "Ein Router", "Schülerzeitung"], answer: "Lenas Laptop",
              explain: "Lenas Laptop ist der Client: Er fragt die Seite an. Der Server der Schülerzeitung speichert die Seite und schickt sie zurück. Die Router geben die Pakete nur weiter." }
          }),
          Object.assign({}, net1, {
            broken: ["r5"],
            text: "Glitchi hat einen Router lahmgelegt! Lena fragt noch einmal nach der Seite. Finde einen anderen Weg.",
            explain: "Im Internet gibt es viele Wege. Fällt ein Router aus, nehmen die Pakete einfach einen anderen. Darum funktioniert das Netz auch, wenn irgendwo etwas kaputt ist."
          }),
          {
            w: 670, h: 380, from: "handy", to: "oma", broken: ["b", "f"],
            text: "Jetzt das Foto für Oma! Es reist erst zum Mail-Server und von dort weiter zu Omas Tablet. Zwei Router sind kaputt.",
            nodes: [{ id: "handy", kind: "client", x: 70, y: 190, label: "Lenas Handy" }, r("a", 160, 90), r("b", 160, 290), r("c", 245, 190),
              { id: "mail", kind: "server", x: 340, y: 190, label: "Mail-Server" }, r("f", 440, 90), r("g", 440, 290), r("h", 530, 190),
              { id: "oma", kind: "client", x: 610, y: 190, label: "Omas Tablet" }],
            edges: [["handy", "a"], ["handy", "b"], ["a", "c"], ["b", "c"], ["c", "mail"], ["mail", "f"], ["mail", "g"], ["f", "h"], ["g", "h"], ["h", "oma"]],
            ask: { q: "Welches Gerät ist hier der Server?", options: ["Lenas Handy", "Mail-Server", "Omas Tablet"], answer: "Mail-Server",
              explain: "Der Mail-Server nimmt Lenas Foto an und hebt es auf, bis Omas Tablet danach fragt. Lenas Handy und Omas Tablet sind Clients." }
          }
        ]
      },
      {
        id: "e9-q2", type: "assign", title: "Wohin damit?",
        intro: "USB-Stick, IServ oder ein Cloud-Dienst? Jeder Speicherort hat Vor- und Nachteile. Such für jede Situation den passenden aus.",
        hint: "Überleg: Gibt es dort Internet? Wer soll an die Datei kommen? Und wem gehören die Daten?",
        fields: [{ key: "where", label: "Wo speicherst du?", options: ["USB-Stick", "IServ", "Cloud-Dienst"] }],
        items: [
          { from: "Ben", img: "assets/e9/q2-1.webp", alt: "Ein Junge steckt einen USB-Stick in den Fernseher der Ferienwohnung.", text: "Ben will in der Ferienwohnung Urlaubsfotos am Fernseher zeigen. Dort gibt es kein Internet.", where: "USB-Stick",
            explain: "Ein USB-Stick funktioniert ohne Internet. Aber Vorsicht: Er geht leicht verloren, und dann sind die Daten weg. Mach immer eine Sicherheitskopie." },
          { from: "Gruppe 3", img: "assets/e9/q2-2.webp", alt: "Vier Kinder arbeiten zusammen an einem Laptop.", text: "Vier Kinder schreiben zusammen an einem Plakattext, auch nachmittags von zu Hause. Die Lehrerin soll reinschauen können.", where: "IServ",
            explain: "Auf IServ kommt die ganze Gruppe an die Datei, auch von zu Hause, und die Lehrerin auch. Die Daten liegen auf dem Server der Schule." },
          { from: "Mia", img: "assets/e9/q2-3.webp", alt: "Ein Mädchen gibt am Laptop ihre Hausaufgabe ab.", text: "Mia soll ihre Hausaufgabe bei Frau Kaya abgeben.", where: "IServ",
            explain: "Hausaufgaben gibst du über IServ ab. Dafür ist der Schulserver da, und die Lehrkraft findet sie dort sofort." },
          { from: "Paul", img: "assets/e9/q2-4.webp", alt: "Ein Junge mit Handy, Fotos fliegen in eine Wolke.", text: "Paul will die Fotos auf seinem Handy automatisch sichern lassen, falls es kaputtgeht. Seine Eltern haben dafür ein Konto bei einem Anbieter eingerichtet.", where: "Cloud-Dienst",
            explain: "Ein Cloud-Dienst sichert private Fotos automatisch im Internet. Die Daten liegen dann auf Servern einer Firma. Deshalb sollten Eltern den Anbieter auswählen." },
          { from: "Lena", img: "assets/e9/q2-5.webp", alt: "Lena tippt am Schulcomputer eine Liste, jemand zeigt auf den Bildschirm.", text: "Lena hilft der Lehrerin mit einer Liste: Namen und Geburtstage aller Kinder der Klasse.", where: "IServ",
            explain: "Namen und Geburtstage anderer Kinder sind persönliche Daten. Die gehören auf den Schulserver, nicht zu einer privaten Firma im Internet und nicht auf einen Stick, der verloren gehen kann." },
          { from: "Emma", img: "assets/e9/q2-6.webp", alt: "Ein Mädchen mit Tablet auf dem Sofa, Musiknoten schweben durch eine Wolke.", text: "Emma will zu Hause ihre eigene Musik und Fotos zwischen Handy und Tablet abgleichen.", where: "Cloud-Dienst",
            explain: "Für eigene, private Dateien auf mehreren Geräten ist ein Cloud-Dienst praktisch. Mit der Schule hat das nichts zu tun, darum gehört es nicht auf IServ." }
        ]
      },
      {
        id: "e9-q3", type: "assign", title: "Foto ohne Frage?",
        intro: "Jeder Mensch darf selbst bestimmen, ob ein Foto von ihm ins Netz kommt. Das nennt man Recht am eigenen Bild. Was machst du mit diesen Fotos?",
        hint: "Wer ist auf dem Foto zu erkennen? Und könnte das Foto jemandem schaden?",
        fields: [{ key: "do", label: "Was machst du damit?", options: ["Posten ist okay", "Erst fragen", "Nicht posten"] }],
        items: [
          { from: "Lenas Handy", img: "assets/e9/q3-1.webp", alt: "Sonnenuntergang über einem See.", text: "Ein Sonnenuntergang am See. Kein Mensch ist zu sehen.", do: "Posten ist okay",
            explain: "Auf dem Foto ist niemand zu erkennen. Das Foto hast du selbst gemacht, also darfst du es teilen." },
          { from: "Klassenausflug", img: "assets/e9/q3-2.webp", alt: "Gruppenfoto von sechs Kindern vor einem See mit Burg.", text: "Ein Gruppenfoto vom Ausflug. Alle sind gut zu erkennen.", do: "Erst fragen",
            explain: "Jedes Kind auf dem Foto hat das Recht am eigenen Bild. Frag alle, bevor du es postest. Sagt eins nein, bleibt das Foto privat." },
          { from: "Sportstunde", img: "assets/e9/q3-3.webp", alt: "Ein Junge ist in der Turnhalle hingefallen, ein Kind fotografiert ihn.", text: "Jonas rutscht beim Sport aus und fällt hin. Alle lachen. Jemand hat ein Foto gemacht.", do: "Nicht posten",
            explain: "Dieses Foto würde Jonas bloßstellen. So etwas kann der Anfang von Cybermobbing sein. Nicht posten und nicht weiterschicken!" },
          { from: "Lenas Zimmer", img: "assets/e9/q3-4.webp", alt: "Ein gemalter grüner Drache an der Wand.", text: "Ein Foto von Lenas selbst gemaltem Drachenbild.", do: "Posten ist okay",
            explain: "Lena hat das Bild gemalt und das Foto gemacht. Es zeigt keine Person. Sie darf es zeigen." },
          { from: "Konzert", img: "assets/e9/q3-5.webp", alt: "Ein Mädchen singt auf der Schulbühne.", text: "Ayla singt beim Schulkonzert und sieht toll aus. Du willst das Foto posten.", do: "Erst fragen",
            explain: "Auch ein schönes Foto zeigt Ayla. Ob es ins Netz kommt, entscheidet sie selbst. Also erst fragen." },
          { from: "Familienalbum", img: "assets/e9/q3-6.webp", alt: "Eine leere Badewanne mit Quietscheente.", text: "Ein lustiges Foto von deinem kleinen Bruder in der Badewanne.", do: "Nicht posten",
            explain: "Nacktfotos von Kindern gehören nie ins Netz, auch nicht lustige aus der Familie. Einmal im Netz, kannst du ein Foto kaum zurückholen." },
          { from: "Video-Challenge", img: "assets/e9/q3-7.webp", alt: "Ein Junge schaut erschrocken auf ein Handy mit Warnzeichen.", text: "Ein Video, wie Kinder bei einer gefährlichen Mutprobe aus dem Internet mitmachen.", do: "Nicht posten",
            explain: "Gefährliche Challenges können schwer verletzen. Wer so ein Video teilt, bringt andere auf die Idee mitzumachen. Nicht posten und einem Erwachsenen Bescheid sagen." }
        ]
      },
      {
        id: "e9-q4", type: "assign", pics: true, title: "Was hilft?",
        intro: "In der Klassengruppe wird über Jonas gelästert, und jemand hat das Sturzfoto doch gepostet. Was hilft Jonas, und was macht es schlimmer?",
        hint: "Stell dir vor, du wärst Jonas. Würde dir das helfen?",
        fields: [{ key: "effect", label: "Hilft das Jonas?", options: ["Hilft", "Macht es schlimmer"] }],
        items: [
          { from: "Idee 1", text: "Einen Screenshot von den Nachrichten machen.", effect: "Hilft",
            explain: "Screenshots sind Beweise. Damit können Erwachsene und die Schule später zeigen, was passiert ist." },
          { from: "Idee 2", text: "Das Foto weiterschicken, weil es so lustig ist.", effect: "Macht es schlimmer",
            explain: "Wer weiterschickt, macht beim Mobbing mit. Das Foto erreicht dann noch mehr Leute." },
          { from: "Idee 3", text: "Den Eltern oder einer Lehrkraft davon erzählen.", effect: "Hilft",
            explain: "Erwachsene können eingreifen. Das ist kein Petzen, sondern Hilfe holen. Du kannst auch anonym bei der Nummer gegen Kummer anrufen: 116 111." },
          { from: "Idee 4", text: "Ein Lach-Emoji unter das Foto setzen.", effect: "Macht es schlimmer",
            explain: "Auch ein Emoji zeigt: Ich finde das gut. Für Jonas fühlt es sich an, als würden alle über ihn lachen." },
          { from: "Idee 5", text: "Den Beitrag in der App melden.", effect: "Hilft",
            explain: "Gemeldete Beiträge kann der Anbieter löschen. Melden geht meist mit ein paar Klicks über die drei Punkte am Beitrag." },
          { from: "Idee 6", text: "Zurück beleidigen, damit die anderen aufhören.", effect: "Macht es schlimmer",
            explain: "Zurückbeleidigen heizt den Streit nur an. Besser: nicht antworten, Beweise sichern und Hilfe holen." },
          { from: "Idee 7", text: "Jonas schreiben: Ich halte zu dir.", effect: "Hilft",
            explain: "Wer gemobbt wird, fühlt sich oft allein. Eine Nachricht von dir kann viel bedeuten." },
          { from: "Idee 8", text: "Wegschauen. Das geht mich nichts an.", effect: "Macht es schlimmer",
            explain: "Wenn alle schweigen, geht das Mobbing weiter. Schon eine Person, die etwas tut, kann viel ändern." }
        ],
        outro: "Danke, dass du Jonas hilfst! Wenn dir selbst so etwas passiert: Screenshot machen, blockieren, melden und einem Erwachsenen erzählen. Hilfe bekommst du auch bei der Nummer gegen Kummer (116 111, kostenlos) oder online bei juuuport.de."
      }
    ]
  };
})();
