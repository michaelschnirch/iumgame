// Ort E9 Datenpost – Bildungsplan 3.1.4.2 (1)–(8).
// Weg einer Nachricht durchs Netz, Client und Server; Speicherorte vergleichen;
// Selbstdarstellung, Challenges, Recht am eigenen Bild; Cybermobbing und Hassrede: erkennen, Hilfe holen, melden.
// Alle Namen sind erfunden.
//
// Quest-Typ "route": Paket von from nach to schicken. nodes: id, kind (client | router | server),
//   x, y, label; edges: Verbindungen; broken: kaputte Router; ask: Frage nach der Ankunft.
//   packets: Nachricht reist in so vielen Paketen auf getrennten Wegen; photo/photoAlt: das Foto zum Zusammensetzen;
//   arrive: Reihenfolge der Ankunft (Paketnummern).
// Quest-Typen "waage" und "wache": siehe js/social.js. Bei "wache" gilt: Hassbeispiele nur mild und erfunden, keine echten Schimpfwörter.
// Quest-Typ "assign": wie in E8 (siehe content/e8.js), hint = Tipp bei falscher Antwort,
//   also: { feld: ["…"] } = weitere gut begründete Antwort,
//   img/alt = Bild zur Situation (assets/e9/, Comic-Stil wie Lena, mit fal.ai erzeugt).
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
    merksatz: "Nachrichten reisen in kleinen Paketen über viele Router durchs Netz. Der Client fragt an, der Server speichert und liefert. Soziale Medien haben gute und schlechte Seiten: Wäg ab, bevor du mitmachst. Frag alle, die auf einem Foto zu sehen sind, bevor du es postest. Bei Hass und Cybermobbing: nicht mitmachen, Beweise sichern, melden und einem Erwachsenen Bescheid sagen.",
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
          },
          {
            w: 670, h: 400, from: "mail", to: "handy", packets: 3, arrive: [2, 3, 1],
            photo: "assets/e9/q1-katze.webp", photoAlt: "Das fertige Foto: Omas orange Katze schläft in einem Korb voller Wollknäuel.",
            text: "Oma schickt ein Foto von ihrer Katze zurück! Es ist groß, darum reist es in drei Paketen. Jeder Router schafft gerade nur eins. Finde für jedes Paket einen eigenen Weg.",
            intro: "Los geht es mit Paket 1. Tippe die Router an, bis es bei Lenas Handy ist. Lass Platz für die anderen!",
            explain: "Miau! Große Dateien werden im Netz in Pakete zerlegt. Jedes nimmt seinen Weg, und manche kommen früher an. Weil jedes Paket eine Nummer hat, setzt Lenas Handy das Foto richtig zusammen.",
            nodes: [{ id: "mail", kind: "server", x: 65, y: 200, label: "Mail-Server" }, r("a", 200, 70), r("b", 200, 200), r("c", 200, 330), r("d", 335, 70), r("e", 335, 200), r("f", 335, 330), r("g", 470, 70), r("h", 470, 200), r("i", 470, 330),
              { id: "handy", kind: "client", x: 600, y: 200, label: "Lenas Handy" }],
            edges: [["mail", "a"], ["mail", "b"], ["mail", "c"], ["a", "d"], ["a", "e"], ["b", "e"], ["b", "f"], ["c", "f"], ["d", "g"], ["e", "g"], ["e", "h"], ["f", "h"], ["f", "i"], ["g", "handy"], ["h", "handy"], ["i", "handy"]]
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
            explain: "Für eigene, private Dateien auf mehreren Geräten ist ein Cloud-Dienst praktisch. Mit der Schule hat das nichts zu tun, darum gehört es nicht auf IServ." },
          { from: "Kemal", img: "assets/e9/q2-7.webp", alt: "Ein Junge mit dunklen Locken und orangem Pulli schaut unsicher auf seinen Laptop.", text: "Kemal hält morgen in der Schule einen Vortrag. Er will die Folien sichern, falls sein Laptop streikt.", where: "IServ", also: { where: ["USB-Stick"] },
            explain: "Hier passen zwei Antworten: Auf IServ kommt Kemal an jedem Schulcomputer an die Folien. Ein USB-Stick klappt sogar ohne Internet. Am sichersten ist beides!" }
        ]
      },
      {
        id: "e9-q5", type: "waage", title: "Medien-Waage",
        intro: "Soll ich da mitmachen? Leg jede Karte auf die Waage: Spricht sie dafür oder dagegen? Zieh sie hinüber oder tippe erst die Karte und dann die Waagschale an.",
        rounds: [
          {
            who: "Ayla", img: "assets/e9/q5-1.webp", alt: "Ayla tanzt in ihrem Zimmer, vor ihr steht ein Handy auf einem Stativ.",
            wish: "Ich will meine Tanzvideos in einer App posten, damit alle sie sehen!",
            cards: [
              { t: "Ayla kann zeigen, was sie gut kann.", side: "pro", why: "Stimmt! Sich zeigen und Lob bekommen macht stolz." },
              { t: "Sie findet andere, die auch gern tanzen.", side: "pro", why: "Richtig. Im Netz findet man Leute mit dem gleichen Hobby." },
              { t: "Fremde können das Video speichern und weiterschicken.", side: "contra", w: 2, why: "Genau. Was einmal im Netz ist, hat Ayla nicht mehr in der Hand. Das wiegt schwer." },
              { t: "Es kommen vielleicht gemeine Kommentare.", side: "contra", why: "Ja. Wenn alle zuschauen, können auch alle kommentieren." },
              { t: "Sie filmt zwanzigmal, bis alles perfekt aussieht.", side: "contra", why: "Das ist Stress! Viele zeigen im Netz nur ihre beste Seite. Echt ist das nicht." }
            ],
            plans: [
              { t: "Nur Familie und Freundinnen sehen das Video. Vorher fragt Ayla ihre Eltern.", ok: true, why: "Guter Plan! So bekommt Ayla Lob, und Fremde bleiben draußen." },
              { t: "Öffentlich posten, denn mehr Likes sind besser.", ok: false, why: "Dann können auch Fremde das Video speichern. Likes machen das nicht wett. Such einen sichereren Plan." },
              { t: "Ayla tanzt beim Schulfest auf der Bühne.", ok: true, why: "Tolle Idee! Echter Applaus, und nichts davon bleibt für immer im Netz." }
            ],
            explain: "Es gab noch einen zweiten guten Plan. Oft gibt es mehr als nur Ja oder Nein."
          },
          {
            who: "Ben", img: "assets/e9/q5-2.webp", alt: "Ben sitzt am Schreibtisch und schaut genervt auf sein Handy, aus dem viele Sprechblasen kommen.",
            wish: "Unsere Fußballmannschaft macht eine Chatgruppe. Soll ich da rein?",
            cards: [
              { t: "Alle erfahren sofort, wenn das Training ausfällt.", side: "pro", w: 2, why: "Das ist wirklich nützlich. Eine Nachricht reicht für alle." },
              { t: "Wer krank ist, gehört trotzdem dazu.", side: "pro", why: "Schön! Ein Chat kann Freunde verbinden, auch wenn sie sich nicht sehen." },
              { t: "Abends kommen achtzig Nachrichten.", side: "contra", why: "Puh, das nervt. Und oft sind es nur Sticker." },
              { t: "Ständig aufs Handy zu schauen, lenkt von den Hausaufgaben ab.", side: "contra", why: "Stimmt. Nach jedem Pling muss sich Ben neu konzentrieren." }
            ],
            plans: [
              { t: "Alle müssen immer sofort antworten.", ok: false, why: "Das macht nur noch mehr Stress. Niemand muss immer erreichbar sein." },
              { t: "Die Gruppe macht Regeln: nur Wichtiges und ab 20 Uhr Ruhe.", ok: true, why: "Klasse! Mit Regeln bleibt das Gute, und der Stress wird kleiner." },
              { t: "Ben stellt die Gruppe stumm und schaut einmal am Tag hinein.", ok: true, why: "Schlau! So bestimmt Ben, wann er liest, und nicht das Handy." }
            ],
            explain: "Bei Ben sprechen gute Gründe für die Gruppe. Mit ein paar Regeln klappt es. Auch hier gab es zwei gute Pläne."
          },
          {
            who: "Paul", img: "assets/e9/q5-3.webp", alt: "Paul steht vor einer sehr hohen Mauer und schaut unsicher nach oben.",
            wish: "Alle machen gerade die Mauer-Challenge: hochklettern, filmen, posten. Soll ich mitmachen?",
            cards: [
              { t: "Etwas zusammen zu machen, bringt Spaß.", side: "pro", why: "Ja, gemeinsam etwas zu erleben ist schön. Das geht aber auch ohne Gefahr." },
              { t: "Das Video bekommt bestimmt viele Likes.", side: "pro", why: "Vielleicht. Für viele fühlt sich das gut an, aber nur kurz." },
              { t: "Paul kann herunterfallen und sich schwer verletzen.", side: "contra", w: 3, why: "Das wiegt am allerschwersten! Gesundheit geht vor." },
              { t: "Andere machen es ihm nach und verletzen sich auch.", side: "contra", w: 2, why: "Genau. Ein Video kann andere auf gefährliche Ideen bringen." }
            ],
            plans: [
              { t: "Nur ganz kurz mitmachen, dann passiert schon nichts.", ok: false, why: "Ein Sturz dauert nur eine Sekunde. Bei Gefahr gibt es kein Kurz." },
              { t: "Paul sagt Nein und erfindet eine ungefährliche Challenge.", ok: true, why: "Stark! Nein sagen braucht Mut. Und den Spaß gibt es trotzdem." },
              { t: "Paul filmt nur, wie die anderen klettern.", ok: false, why: "Dann verletzt sich vielleicht jemand anderes, und das Video lockt noch mehr Kinder an." }
            ],
            explain: "Hier lagen auf beiden Seiten zwei Karten. Trotzdem ist die Sache klar, denn es zählt das Gewicht der Gründe und nicht die Anzahl."
          }
        ],
        outro: "Super abgewogen! Soziale Medien sind nicht nur gut und nicht nur schlecht. Frag dich vor dem Mitmachen: Was habe ich davon? Was kann passieren? Gibt es einen besseren Weg?"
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
            explain: "Gefährliche Challenges können schwer verletzen. Wer so ein Video teilt, bringt andere auf die Idee mitzumachen. Nicht posten und einem Erwachsenen Bescheid sagen." },
          { from: "Lenas Selfie", img: "assets/e9/q3-8.webp", alt: "Lena und Mia machen zusammen ein Selfie.", text: "Ein Selfie von Lena und Mia. Mia hat gesagt: Klar, poste es! Aber Mias Eltern wissen noch nichts davon.", do: "Erst fragen",
            explain: "Super, dass Mia Ja gesagt hat! Bei Kindern reicht das aber nicht. Auch die Eltern müssen einverstanden sein. Also erst fragen, dann posten." }
        ]
      },
      {
        id: "e9-q6", type: "wache", title: "Hass oder Kritik?",
        intro: "Unter diesem Beitrag stehen auch Hass-Kommentare. Hassrede macht Menschen schlecht, weil sie zu einer Gruppe gehören. Tippe jeden Hass-Kommentar an. Kritik und andere Meinungen sind erlaubt!",
        rounds: [
          {
            post: { who: "Nela", text: "Mein selbst gebauter Drachen fliegt! Liebe Grüße von der Ostinsel 🪁", img: "assets/e9/q6-1.webp", alt: "Nela mit blonden Zöpfen steht am Strand und lässt einen bunten Fisch-Drachen steigen." },
            comments: [
              { who: "Fuchs8", t: "Wow, der Fisch ist richtig schön geworden!", hate: false, note: "Das ist ein Lob." },
              { who: "Möwe22", t: "Die von der Ostinsel können doch gar nichts. Haut ab!", hate: true, note: "Hier wird eine ganze Gruppe schlechtgemacht, nur weil sie von der Ostinsel kommt." },
              { who: "Tiger5", t: "Ich glaube, die Schnur ist zu kurz. Nimm eine längere.", hate: false, note: "Das ist Kritik an der Sache. Sie hilft Nela sogar." },
              { who: "Igel77", t: "Drachen finde ich langweilig.", hate: false, note: "Das ist nur eine Meinung über Drachen. Niemand wird beleidigt." },
              { who: "Hai4", t: "Leute von der Ostinsel braucht hier keiner.", hate: true, note: "Dieser Satz will Menschen ausschließen, nur wegen ihrer Herkunft." }
            ],
            ask: "Lena will Nela zur Seite stehen. Bau ihre Antwort!",
            slots: [
              { label: "Anfang", options: [
                { t: "Stopp, das ist gemein.", ok: true },
                { t: "Ihr seid doch selbst blöd!", ok: false, why: "Mit Beleidigungen wird der Streit nur größer. Bleib ruhig und klar." }] },
              { label: "Mitte", options: [
                { t: "Vielleicht habt ihr ja recht.", ok: false, why: "Damit gibst du dem Hass recht. Sag lieber deutlich, was falsch ist." },
                { t: "Es ist egal, von welcher Insel jemand kommt.", ok: true }] },
              { label: "Schluss", options: [
                { t: "Nela, dein Drachen ist toll!", ok: true },
                { t: "Nela, lösch lieber alles.", ok: false, why: "Nela hat nichts falsch gemacht. Sie soll sich nicht verstecken müssen." }] }
            ],
            send: "Antwort abschicken", sent: true,
            after: [{ who: "Tiger5", t: "Lena hat recht!" }, { who: "Fuchs8", t: "Nela, zeig uns mehr Drachen!" }],
            explain: "Eine ruhige Antwort gegen Hass heißt Gegenrede. Nela merkt: Ich bin nicht allein. Und andere trauen sich auch. Danach melden, damit die App den Hass löschen kann."
          },
          {
            post: { who: "Die Haie", text: "Wir haben das Turnier gewonnen! Unsere Mädchenmannschaft ist Inselmeister 🏆", img: "assets/e9/q6-2.webp", alt: "Fünf Mädchen in türkisen Trikots heben auf dem Fußballplatz einen goldenen Pokal hoch." },
            comments: [
              { who: "Krabbe3", t: "Das zweite Tor war aber Abseits.", hate: false, note: "Das ist Kritik am Spiel. Darüber darf man streiten." },
              { who: "Rabe19", t: "Mädchen können kein Fußball. Geht nach Hause!", hate: true, note: "Hier werden alle Mädchen schlechtgemacht, nur weil sie Mädchen sind." },
              { who: "Otter6", t: "Glückwunsch, starkes Finale!", hate: false, note: "Das ist ein Glückwunsch." },
              { who: "Biber2", t: "Ich schaue lieber Handball.", hate: false, note: "Das ist eine andere Meinung. Sie verletzt niemanden." },
              { who: "Wolf40", t: "War nur Spaß, aber Mädchen gehören nicht auf den Platz.", hate: true, note: "Auch mit „nur Spaß“ davor bleibt es Hass: Alle Mädchen sollen ausgeschlossen werden." }
            ],
            ask: "Bau eine Antwort, die den Haien hilft!",
            slots: [
              { label: "Anfang", options: [
                { t: "Haha, der war gut.", ok: false, why: "Wer mitlacht, macht den Hass stärker." },
                { t: "Das ist nicht lustig.", ok: true }] },
              { label: "Mitte", options: [
                { t: "Fußball ist für alle da.", ok: true },
                { t: "Jungs sind sowieso schlechter.", ok: false, why: "Jetzt machst du selbst eine ganze Gruppe schlecht. Das ist auch Hassrede." }] },
              { label: "Schluss", options: [
                { t: "Wartet nur, bis ich euch finde!", ok: false, why: "Das ist eine Drohung. Drohen ist nie okay und kann sogar strafbar sein." },
                { t: "Glückwunsch, ihr Haie!", ok: true }] }
            ],
            send: "Antwort abschicken", sent: true,
            after: [{ who: "Otter6", t: "Genau! Fußball ist für alle da." }, { who: "Krabbe3", t: "Abseits hin oder her: Ihr habt super gespielt." }],
            explain: "Gut gemacht! „War nur Spaß“ ist keine Ausrede. Über Abseits darf man streiten, aber Menschen darf man nicht ausschließen."
          },
          {
            post: { who: "Timo", text: "Mein erster Auftritt mit der Band. Das war der Hammer! 🥁", img: "assets/e9/q6-3.webp", alt: "Timo sitzt im Rollstuhl auf der Bühne und spielt Schlagzeug." },
            comments: [
              { who: "Luchs9", t: "Das Schlagzeug war etwas zu laut.", hate: false, note: "Das ist Kritik an der Musik. Die ist erlaubt." },
              { who: "Kobra1", t: "Leute im Rollstuhl haben auf der Bühne nichts verloren.", hate: true, note: "Hier sollen Menschen mit Behinderung ausgeschlossen werden. Das ist Hass." },
              { who: "Dachs5", t: "Wann spielt ihr wieder?", hate: false, note: "Das ist eine nette Frage." },
              { who: "Kobra1", t: "Warte nur, wir kriegen dich nach der Schule.", hate: true, note: "Achtung, das ist sogar eine Drohung! Da muss ein Erwachsener helfen." }
            ],
            ask: "Timo wird bedroht! Hier antwortet Lena dem Absender nicht. Was tut sie stattdessen?",
            slots: [
              { label: "Beweis", options: [
                { t: "Screenshot an alle Freunde schicken", ok: false, why: "Dann sehen noch mehr Leute den Hass. Zeig den Beweis nur Erwachsenen." },
                { t: "Screenshot machen und nur Erwachsenen zeigen", ok: true }] },
              { label: "Hilfe", options: [
                { t: "Noch heute einem Erwachsenen Bescheid sagen", ok: true },
                { t: "Abwarten, ob etwas passiert", ok: false, why: "Eine Drohung musst du ernst nehmen. Hol sofort Hilfe." }] },
              { label: "Timo", options: [
                { t: "Timo privat schreiben: „Ich halte zu dir“", ok: true },
                { t: "Timo sagen, er soll nicht mehr auftreten", ok: false, why: "Timo hat nichts falsch gemacht. Er soll weiter Musik machen können." }] }
            ],
            send: "So machen wir es", sent: false,
            after: [{ who: "Luchs9", t: "Timo, lass dich nicht ärgern. Ihr wart super!" }],
            explain: "Bei Drohungen musst du nicht selbst antworten. Beweis sichern, melden und sofort einem Erwachsenen Bescheid sagen. Hass und Drohungen können strafbar sein."
          }
        ],
        outro: "Du hast gut aufgepasst! Kritik an einer Sache ist erlaubt. Hass gegen Menschen ist es nicht. Hilfe bekommst du bei Erwachsenen, denen du vertraust, bei der Nummer gegen Kummer (116 111, kostenlos) oder online bei juuuport.de."
      },
      {
        id: "e9-q4", type: "assign", pics: true, title: "Was hilft?",
        intro: "In der Klassengruppe wird über Jonas gelästert, und jemand hat das Sturzfoto doch gepostet. Was hilft Jonas, und was macht es schlimmer?",
        hint: "Stell dir vor, du wärst Jonas. Würde dir das helfen?",
        fields: [{ key: "effect", label: "Hilft das Jonas?", options: ["Hilft", "Macht es schlimmer"] }],
        items: [
          { from: "Idee 1", text: "Einen Screenshot machen und ihn nur einem Erwachsenen zeigen.", effect: "Hilft",
            explain: "Screenshots sind Beweise. Zeig sie nur den Eltern oder einer Lehrkraft. Schick sie nicht herum, sonst sehen noch mehr Leute das Foto." },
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
        outro: "Danke, dass du Jonas hilfst! Wenn dir selbst so etwas passiert: Screenshot machen und nur Erwachsenen zeigen, blockieren und melden. Hilfe bekommst du auch bei der Nummer gegen Kummer (116 111, kostenlos) oder online bei juuuport.de."
      }
    ]
  };
})();
