// Ort E6 Leuchtturm und Hafenlager – Bildungsplan 3.1.2.2 (9)–(11).
// Quest-Typ "codes": eine Folge von Aufgaben.
//   decode: Code lesen, Buchstabe für Buchstabe auswählen (code: morse | braille | code39)
//   encode: selbst codieren (code: morse | braille)
//   match:  Situation dem passenden Code zuordnen
window.BITANIA = window.BITANIA || {};
window.BITANIA.e6 = {
  id: "e6",
  teaser: "Lena will ihrer Freundin Mia eine geheime Nachricht schicken. Mia wohnt gegenüber, aber Lenas Handy ist leer. Nur eine Taschenlampe hat sie noch. Und warum piept es an der Supermarktkasse, wenn die Kassiererin nur ein paar Striche scannt? Überall stecken Nachrichten ohne Worte!",
  merksatz: "Ein Code legt fest, wie Zeichen in andere Zeichen übersetzt werden. Morsecode überträgt Nachrichten mit Licht oder Ton über weite Entfernungen, Brailleschrift können blinde Menschen mit den Fingern lesen, und Strichcodes wie Code 39 kann ein Computer blitzschnell lesen.",
  quests: [
    {
      id: "e6-q1", type: "codes", pic: "assets/quests/e6-q1.webp", title: "Lichtsignale",
      intro: "Mia blinkt vom Leuchtturm zurück. Kurz ist ein Punkt, lang ist ein Strich. Übersetze mit der Morsetabelle!",
      items: [
        { kind: "decode", code: "morse", word: "MIA", note: "Wer blinkt da? Lies die Zeichen von links nach rechts." },
        { kind: "decode", code: "morse", word: "HALLO" },
        { kind: "encode", code: "morse", word: "JA", note: "Jetzt antwortet Lena. Baue das Wort JA aus kurz und lang." }
      ]
    },
    {
      id: "e6-q2", type: "codes", pic: "assets/quests/e6-q2.webp", title: "Tasträtsel",
      intro: "An der Tür vom Hafenlager hängt ein Schild in Brailleschrift. Jede Zelle hat sechs Plätze für Punkte. Vergleiche mit der Tabelle!",
      items: [
        { kind: "decode", code: "braille", word: "EIS" },
        { kind: "decode", code: "braille", word: "LAGER", note: "Das steht auf der Tür." },
        { kind: "encode", code: "braille", word: "LENA", note: "Schreib Lenas Namen in Braille. Tippe die Punkte an." }
      ]
    },
    {
      id: "e6-q3", type: "codes", pic: "assets/quests/e6-q3.webp", title: "Lager-Scanner",
      intro: "Glitchi hat die Etiketten im Lager vertauscht. Der Scanner liest Code 39: Jedes Zeichen besteht aus 5 Strichen und 4 Lücken, drei davon sind breit. Vorne und hinten steht ein Stern als Start- und Stoppzeichen.",
      items: [
        { kind: "decode", code: "code39", word: "K12", note: "Welche drei Zeichen stehen zwischen den Sternen?" },
        { kind: "decode", code: "code39", word: "A7" },
        { kind: "match", title: "Welcher Code passt?", options: ["Morsecode", "Brailleschrift", "Strichcode"],
          rows: [
            { text: "Ein Schiff in Seenot funkt nachts um Hilfe.", answer: "Morsecode", why: "Morsecode geht mit Licht oder Funk über weite Strecken." },
            { text: "Ein blinder Junge liest ein Buch.", answer: "Brailleschrift", why: "Braillepunkte kann man mit den Fingern ertasten." },
            { text: "Die Kasse erkennt in einer Sekunde den Preis der Milch.", answer: "Strichcode", why: "Strichcodes kann ein Computer mit dem Scanner sofort lesen." },
            { text: "Lena blinkt Mia mit der Taschenlampe an.", answer: "Morsecode", why: "Kurz und lang blinken ist Morsecode." }
          ] }
      ]
    }
  ]
};
