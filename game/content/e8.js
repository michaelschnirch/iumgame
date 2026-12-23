// Ort E8 Gerüchteküche – Bildungsplan 3.1.2.2 (1)–(5), (8).
// Akteure und Motive im Netz, Interessenkonflikte, Fake News; automatisch erzeugte Inhalte;
// KI als Recherchehilfe: klingt sicher, kann aber Fehler machen.
// Alle Konten, Namen und Produkte sind erfunden.
//
// Quest-Typ "assign": Beiträge einordnen. fields = Fragen mit Antwortknöpfen, jedes item hat
//   für jedes Feld genau eine richtige Antwort (key = Feldname) und eine Erklärung (why).
// Quest-Typ "spot": In einer Chatbot-Antwort die falschen Sätze finden und im Lexikon prüfen.
window.BITANIA = window.BITANIA || {};
window.BITANIA.e8 = {
  id: "e8",
  teaser: "Lena scrollt durch ihr Handy. Ein Influencer schwört, dass ein Getränk schlauer macht. Ein Beitrag mit fünfzigtausend Likes sagt: Ab morgen fällt die Schule aus! Und ein Chatbot beantwortet ihre Hausaufgabe, ganz sicher und ganz schnell. Aber stimmt das alles? Wer will ihr hier eigentlich etwas erzählen, und warum?",
  merksatz: "Hinter jedem Beitrag steckt jemand mit einem Ziel: informieren, verkaufen, Aufmerksamkeit bekommen oder etwas teilen. Frag immer: Wer steckt dahinter, und warum? Auch Maschinen und Chatbots erzeugen Inhalte. Sie klingen oft sicher, können sich aber irren. Prüfe Wichtiges mit einer zweiten Quelle.",
  quests: [
    {
      id: "e8-q1", type: "assign", pics: true, title: "Wer steckt dahinter?",
      intro: "In Lenas Feed stehen sieben Beiträge. Finde für jeden heraus, wer ihn geschrieben hat und warum.",
      fields: [
        { key: "who", label: "Wer hat das gepostet?", options: ["Influencer", "Firma", "Redaktion", "Amt", "Privatperson", "Unbekanntes Konto"] },
        { key: "why", label: "Was will er oder sie?", options: ["Geld verdienen", "Informieren", "Aufmerksamkeit bekommen", "Etwas Schönes teilen"] }
      ],
      items: [
        { from: "@FitMitFinn · 230.000 Follower", text: "Mit dem Drink PowerBrain werdet ihr in einer Woche schlauer! 🧠 Mit meinem Code FINN10 spart ihr 10 Prozent.", who: "Influencer", why: "Geld verdienen",
          explain: "Finn bekommt Geld, wenn ihr mit seinem Code kauft. Das ist ein Interessenkonflikt: Er lobt das Getränk, weil er daran verdient. Dass ein Getränk schlau macht, ist nicht bewiesen." },
        { from: "Kinderzeitung · Redaktion", text: "Neue Radwege in der Stadt: Was sich für euren Schulweg ändert.", who: "Redaktion", why: "Informieren",
          explain: "Eine Redaktion prüft Informationen, bevor sie berichtet. Sie will euch informieren." },
        { from: "SuperSneaker · Anzeige", text: "Nur heute: alle Schuhe 50 Prozent billiger! Jetzt zuschlagen!", who: "Firma", why: "Geld verdienen",
          explain: "Das Wort „Anzeige“ verrät es: Das ist Werbung. Die Firma will Schuhe verkaufen. „Nur heute“ soll dich zum schnellen Kaufen drängen." },
        { from: "news_24_7_xx · Konto seit gestern · 0 Freunde", text: "ACHTUNG!!! Ab morgen ist an ALLEN Schulen schulfrei!!! Sofort teilen!!!", who: "Unbekanntes Konto", why: "Aufmerksamkeit bekommen",
          explain: "Neues Konto, keine Quelle, viele Ausrufezeichen und „Sofort teilen!“: typische Zeichen für eine Falschmeldung. Ob die Schule ausfällt, sagt dir die Schule selbst." },
        { from: "Mia aus der 6a", text: "Unser Kuchenbasar war super! Danke an alle, die gebacken haben. 🍰", who: "Privatperson", why: "Etwas Schönes teilen",
          explain: "Mia erzählt einfach, was sie erlebt hat. Sie will nichts verkaufen." },
        { from: "Stadtverwaltung · offizielles Konto", text: "Am Samstag bleibt das Hallenbad wegen einer Reparatur geschlossen.", who: "Amt", why: "Informieren",
          explain: "Ein Amt informiert über wichtige Dinge in der Stadt. Ob ein Konto echt ist, prüfst du auf der Internetseite der Stadt. Ein Haken am Namen reicht nicht: Den kann man auf manchen Plattformen kaufen." },
        { from: "ProZockt · Gaming-Kanal", text: "Werbung: Dieses Spiel ist das BESTE Spiel aller Zeiten! Der Hersteller hat es mir geschenkt. Wenn ihr das Spiel über meinen Link kauft, bekomme ich Geld.", who: "Influencer", why: "Geld verdienen",
          explain: "ProZockt verdient an Käufen über seinen Link. Deshalb hat er einen Grund, das Spiel zu loben. Am Hinweis „Werbung“ erkennst du, dass der Beitrag nicht unabhängig ist." }
      ]
    },
    {
      id: "e8-q2", type: "assign", pics: true, title: "Mensch oder Maschine?",
      intro: "Manche Inhalte macht ein Mensch, andere erzeugt ein Computerprogramm automatisch. Ordne zu!",
      fields: [
        { key: "maker", label: "Wer hat das gemacht?", options: ["Ein Mensch", "Eine Maschine"] }
      ],
      items: [
        { from: "Wetter-App", text: "Morgen 12 Grad, ab 15 Uhr Regen.", maker: "Eine Maschine",
          explain: "Ein Programm rechnet aus Messwerten automatisch eine Vorhersage aus. Niemand tippt das für jeden Ort einzeln." },
        { from: "Brief von Oma", text: "Liebe Lena, hier ein Foto von meinen Tomaten im Garten!", maker: "Ein Mensch",
          explain: "Oma hat selbst geschrieben und fotografiert." },
        { from: "Videoportal", text: "Das könnte dir auch gefallen: 10 lustige Katzenvideos", maker: "Eine Maschine",
          explain: "Ein Programm schaut, was du schon angesehen hast, und schlägt Ähnliches vor. So bleibst du länger auf der Seite." },
        { from: "Schülerzeitung", text: "Interview mit unserer Hausmeisterin: Was passiert nachts in der Schule?", maker: "Ein Mensch",
          explain: "Jemand aus der Schülerzeitung hat Fragen gestellt und die Antworten aufgeschrieben." },
        { from: "Video mit Untertiteln", text: "Die Untertitel laufen beim Sprechen automatisch mit.", maker: "Eine Maschine",
          explain: "Ein Programm erkennt die Sprache und schreibt mit. Dabei passieren manchmal lustige Fehler." },
        { from: "Bild im Netz", text: "Ein Hund im Astronautenanzug auf dem Mond, erstellt mit einer Bild-KI.", maker: "Eine Maschine",
          explain: "Eine KI hat das Bild aus einer Beschreibung erzeugt. Solche Bilder sehen echt aus, sind es aber nicht." },
        { from: "Plakat im Schulflur", text: "Die 6b hat ein Plakat für den Flohmarkt gemalt.", maker: "Ein Mensch",
          explain: "Die Klasse hat das Plakat selbst gestaltet." },
        { from: "Chatbot", text: "Antwort auf die Frage: „Was fressen Igel?“", maker: "Eine Maschine",
          explain: "Ein Chatbot setzt seine Antwort automatisch aus vielen Texten zusammen. Ob sie stimmt, weiß er selbst nicht. Das prüfst du in der nächsten Aufgabe." }
      ]
    },
    {
      id: "e8-q3", type: "spot", pic: "assets/quests/e8-q3.webp", title: "Frag-Bot prüfen",
      intro: "Lena fragt den Frag-Bot. Er antwortet schnell und klingt sehr sicher. Aber in jeder Antwort sind genau zwei Sätze falsch. Prüfe mit dem Lexikon und tippe die falschen Sätze an.",
      rounds: [
        { question: "Erzähl mir etwas über Igel.",
          lexicon: ["Igel sind Säugetiere.", "Igel fressen vor allem Käfer, Würmer, Schnecken und andere kleine Tiere.", "Im Winter halten Igel Winterschlaf.", "Igel sind nachts unterwegs.", "Igel sehen schlecht, aber sie riechen und hören sehr gut."],
          sentences: [
            { t: "Igel sind Säugetiere." },
            { t: "Sie fressen am liebsten Äpfel und Birnen.", wrong: true, fix: "Igel fressen vor allem kleine Tiere wie Käfer und Würmer." },
            { t: "Im Winter halten Igel Winterschlaf." },
            { t: "Igel sind vor allem nachts unterwegs." },
            { t: "Mit ihren großen Augen können Igel sehr gut sehen.", wrong: true, fix: "Igel sehen schlecht. Dafür riechen und hören sie sehr gut." }
          ] },
        { question: "Was ist Morsecode?",
          lexicon: ["Der Morsecode wurde um 1838 von Samuel Morse und Alfred Vail entwickelt.", "Morsezeichen bestehen aus kurzen Signalen, langen Signalen oder einer Mischung daraus. E ist ein kurzes Signal, T ein langes.", "Morsen kann man mit Licht, Ton oder Funk.", "SOS ist · · · – – – · · ·"],
          sentences: [
            { t: "Morsezeichen bestehen aus kurzen Signalen, langen Signalen oder einer Mischung daraus. E ist ein kurzes Signal, T ein langes." },
            { t: "Der Morsecode wurde im Jahr 1990 erfunden.", wrong: true, fix: "Der Morsecode ist viel älter: Er entstand um 1838." },
            { t: "Der Notruf SOS lautet · · · – – – · · ·" },
            { t: "Morsen funktioniert nur mit Licht.", wrong: true, fix: "Man kann auch mit Ton oder Funk morsen." },
            { t: "Samuel Morse war an der Erfindung beteiligt." }
          ] }
      ],
      outro: "Der Frag-Bot klang immer gleich sicher, egal ob der Satz stimmte. Ein Chatbot kann Fehler machen. Prüfe wichtige Antworten deshalb mit einer zweiten Quelle, zum Beispiel einem Lexikon oder einem Schulbuch."
    }
  ]
};
