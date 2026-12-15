// Ort E4 Markt der tausend Angebote – Bildungsplan 3.1.1.1 (2)–(6) · 3.1.1.2 (1)–(3).
// Mediennutzung: Faszination und Warnzeichen; Werbung erkennen (auch Influencing);
// Abofallen, „Gratis“ mit Daten bezahlen, Altersgrenzen; Datenspuren und App-Berechtigungen,
// personalisierte Werbung. Alle Apps, Firmen und Namen sind erfunden.
// Quest-Typ "assign": wie in E8 (siehe content/e8.js).
window.BITANIA = window.BITANIA || {};
window.BITANIA.e4 = {
  id: "e4",
  teaser: "Auf dem Markt ist es laut und bunt. Überall blinkt es: Gratis! Nur heute! Jetzt klicken! Glitchi verteilt Handys mit Apps, die angeblich nichts kosten. Lena merkt: Hier stimmt etwas nicht. Hilfst du ihr, Werbung zu erkennen, Kostenfallen zu umgehen und ihre Daten zu schützen?",
  merksatz: "Medien machen Spaß. Achte aber auf Warnzeichen, zum Beispiel wenn du nicht mehr aufhören kannst oder deswegen Streit entsteht. Werbung erkennst du an Wörtern wie „Anzeige“, „Werbung“ oder „gesponsert“, auch bei Influencern. „Gratis“ heißt oft: Du bezahlst mit deinen Daten. Lies, ab welchem Alter eine App erlaubt ist. Gib einer App nur frei, was sie wirklich braucht.",
  quests: [
    {
      id: "e4-q1", type: "assign", title: "Mediencheck", unit: "Eintrag",
      intro: "Lena hat mit ihren Freunden eine Woche lang ein Medientagebuch geführt. Ist alles im grünen Bereich, oder gibt es ein Warnzeichen?",
      hint: "Warnzeichen sind zum Beispiel: Man kann nicht aufhören, schläft schlecht, trifft keine Freunde mehr oder bekommt schlechte Laune ohne Handy.",
      fields: [{ key: "ok", label: "Wie siehst du das?", options: ["Alles im grünen Bereich", "Warnzeichen"] }],
      items: [
        { from: "Ben", text: "Ben spielt am Samstag eine Stunde mit seinem Bruder ein Rennspiel. Danach gehen sie Fußball spielen.", ok: "Alles im grünen Bereich",
          explain: "Ben spielt gern, hört aber auf und macht danach etwas anderes. So macht Spielen Spaß." },
        { from: "Mia", text: "Mia schaut nachts im Bett immer wieder aufs Handy. Morgens ist sie todmüde.", ok: "Warnzeichen",
          explain: "Das Licht und die Nachrichten halten wach. Ein Tipp: Das Handy schläft nachts außerhalb des Zimmers." },
        { from: "Ayla", text: "Ayla telefoniert per Video mit ihrer Cousine, die weit weg wohnt.", ok: "Alles im grünen Bereich",
          explain: "So bleibt Ayla mit ihrer Familie in Kontakt. Das ist eine tolle Seite von Medien." },
        { from: "Paul", text: "Paul soll für das Abendessen aufhören zu spielen. Er wird richtig wütend und schreit.", ok: "Warnzeichen",
          explain: "Wenn Aufhören kaum noch geht und man deswegen wütend wird, ist das ein Warnzeichen. Feste Medienzeiten helfen, zum Beispiel ein Mediennutzungsvertrag mit den Eltern." },
        { from: "Emma", text: "Emma hat schlechte Laune, wenn ihr Video nicht genug Likes bekommt.", ok: "Warnzeichen",
          explain: "Likes sagen nichts darüber, wie toll du bist. Wenn sie deine Laune bestimmen, ist es Zeit für eine Pause." },
        { from: "Lena", text: "Lena schaut mit Oma eine Tierdoku über Igel.", ok: "Alles im grünen Bereich",
          explain: "Gemeinsam etwas schauen und darüber reden ist eine gute Mediennutzung." },
        { from: "Jonas", text: "Jonas trifft sich nicht mehr mit Freunden, weil er nur noch zocken will.", ok: "Warnzeichen",
          explain: "Wenn Freunde, Sport und Hobbys wegfallen, ist das ein ernstes Warnzeichen. Sprich mit einem Erwachsenen darüber." },
        { from: "Kemal", text: "Kemal hört abends zum Einschlafen ein Hörspiel. Es geht nach 30 Minuten von selbst aus.", ok: "Alles im grünen Bereich",
          explain: "Ein Hörspiel mit Ausschaltzeit ist eine entspannte Sache." }
      ]
    },
    {
      id: "e4-q2", type: "assign", title: "Ist das Werbung?",
      intro: "Auf dem Markt und im Handy: Überall wird Lena etwas angeboten. Ist das Werbung?",
      hint: "Achte auf Wörter wie Anzeige, Werbung, gesponsert oder Produktplatzierung. Und frag dich: Will hier jemand, dass ich etwas kaufe?",
      fields: [{ key: "ad", label: "Ist das Werbung?", options: ["Werbung", "Keine Werbung"] }],
      items: [
        { from: "@LilliLacht · 80.000 Follower", text: "Anzeige: Ich packe die neuen Glitzer-Stifte aus. Die sind sooo toll!", ad: "Werbung",
          explain: "Das Wort „Anzeige“ zeigt: Lilli bekommt Geld oder Geschenke dafür. Sie muss das kennzeichnen." },
        { from: "@SkaterSam · 120.000 Follower", text: "Meine neuen Schuhe von FlitzFuß sind der Hammer! Die habe ich übrigens geschenkt bekommen.", ad: "Werbung",
          explain: "Geschenkt von der Firma: Das ist Werbung, auch ohne das Wort „Anzeige“. Eigentlich müsste Sam es kennzeichnen. Das nennt man Schleichwerbung." },
        { from: "Kindernachrichten", text: "Heute im Bericht: Warum gibt es im Herbst so viele Stürme?", ad: "Keine Werbung",
          explain: "Hier informiert eine Redaktion. Niemand will dir etwas verkaufen." },
        { from: "Spiel-App", text: "Nur heute! 500 Diamanten für 4,99 €. Jetzt kaufen!", ad: "Werbung",
          explain: "Das ist ein Kaufangebot im Spiel. „Nur heute“ soll dich zum schnellen Kauf drängen." },
        { from: "Lenas Freundin", text: "Ich habe ein spannendes Buch über Drachen gelesen. Willst du es ausleihen?", ad: "Keine Werbung",
          explain: "Eine Freundin gibt einen Tipp und verdient nichts daran." },
        { from: "Videoportal", text: "Im Video trinkt die Moderatorin auffällig oft aus einer Flasche BlubberCola. Unten steht: „unterstützt durch Produktplatzierung“.", ad: "Werbung",
          explain: "Produktplatzierung heißt: Die Firma hat bezahlt, damit ihr Getränk im Video zu sehen ist." },
        { from: "Wetter-App", text: "Morgen: Sonne und 18 Grad.", ad: "Keine Werbung",
          explain: "Eine reine Information ohne Kaufangebot." },
        { from: "Gesponsert", text: "Der Beitrag „Die besten Turnschuhe für die Schule“ ist mit „gesponsert“ markiert.", ad: "Werbung",
          explain: "Gesponsert heißt: Eine Firma hat dafür bezahlt, dass du den Beitrag siehst." }
      ]
    },
    {
      id: "e4-q3", type: "assign", title: "Wirklich gratis?", unit: "Angebot",
      intro: "Am Marktstand gibt es lauter Apps und Angebote, die angeblich nichts kosten. Lies das Kleingedruckte. Was steckt dahinter?",
      hint: "Lies genau: Steht irgendwo ein Preis? Will jemand deine Daten? Steht ein Mindestalter dabei?",
      fields: [{ key: "trap", label: "Was steckt dahinter?", options: ["Kostenfalle", "Du zahlst mit Daten", "Nicht für dein Alter", "In Ordnung"] }],
      items: [
        { from: "Klingelton-Angebot", text: "Gratis-Klingelton! Gib einfach deine Handynummer ein. Ganz klein steht darunter: 4,99 € pro Woche.", trap: "Kostenfalle",
          explain: "Das ist eine Abofalle: Mit deiner Nummer schließt du ein Abo ab, das jede Woche Geld kostet." },
        { from: "Spiel „Drachenburg“", text: "7 Tage kostenlos testen! Danach 9,99 € im Monat, wenn du nicht kündigst.", trap: "Kostenfalle",
          explain: "Wer das Kündigen vergisst, zahlt jeden Monat. Frag immer deine Eltern, bevor du so etwas anklickst." },
        { from: "Taschenlampen-App", text: "Kostenlos! Die App möchte Zugriff auf deine Kontakte, deinen Standort und deine Fotos.", trap: "Du zahlst mit Daten",
          explain: "Eine Taschenlampe braucht nur das Licht. Wer so viel will, sammelt Daten und verdient damit Geld." },
        { from: "Gewinnspiel", text: "Gewinne ein neues Handy! Gib nur deinen Namen, deine Adresse und deinen Geburtstag ein.", trap: "Du zahlst mit Daten",
          explain: "Oft gibt es gar keinen Gewinn. Die Daten werden gesammelt und weiterverkauft, zum Beispiel für Werbung." },
        { from: "Messenger „ChatPlus“", text: "Lena ist 10. In den Nutzungsbedingungen steht: Mindestalter 13 Jahre.", trap: "Nicht für dein Alter",
          explain: "Die Nutzungsbedingungen (AGB) sagen, ab wann man eine App nutzen darf. Mit 10 ist ChatPlus noch nicht erlaubt." },
        { from: "Video-App „ClipClap“", text: "Ben ist 11. Bei der Anmeldung soll er bestätigen, dass er mindestens 13 ist.", trap: "Nicht für dein Alter",
          explain: "Wer beim Alter schummelt, verstößt gegen die Regeln, und die App ist dann nicht für Kinder eingestellt." },
        { from: "Lern-App der Schule", text: "Kein Konto nötig, keine Werbung, von der Schule empfohlen.", trap: "In Ordnung",
          explain: "Keine Daten, keine Werbung, kein Preis: Hier ist alles in Ordnung." },
        { from: "Malprogramm", text: "Kostenlos, ohne Anmeldung, ohne Werbung. Läuft nur auf deinem Gerät.", trap: "In Ordnung",
          explain: "Es gibt auch wirklich kostenlose Programme, zum Beispiel von Vereinen oder Schulen." }
      ]
    },
    {
      id: "e4-q4", type: "assign", title: "Datenspuren", unit: "Anfrage",
      intro: "Apps fragen, was sie benutzen dürfen: Standort, Kamera, Kontakte und mehr. Jede Freigabe hinterlässt Datenspuren. Was würdest du erlauben?",
      hint: "Frag dich: Braucht die App das wirklich, um zu funktionieren?",
      fields: [{ key: "allow", label: "Erlauben oder ablehnen?", options: ["Erlauben", "Ablehnen"] }],
      items: [
        { from: "Karten-App", text: "Möchte deinen Standort, während du sie benutzt, um dir den Weg zum Schwimmbad zu zeigen.", allow: "Erlauben",
          explain: "Ohne Standort kann die Karte den Weg nicht zeigen. „Nur während der Nutzung“ ist die beste Einstellung." },
        { from: "Taschenlampen-App", text: "Möchte deinen Standort.", allow: "Ablehnen",
          explain: "Eine Taschenlampe muss nicht wissen, wo du bist." },
        { from: "Kamera-App", text: "Möchte die Kamera benutzen.", allow: "Erlauben",
          explain: "Für Fotos braucht die App die Kamera. Das passt." },
        { from: "Puzzlespiel", text: "Möchte auf alle deine Kontakte zugreifen.", allow: "Ablehnen",
          explain: "Ein Puzzle braucht keine Telefonnummern deiner Freunde. Das sind auch nicht deine Daten, sondern ihre." },
        { from: "Sprachnachrichten-App", text: "Möchte das Mikrofon benutzen, damit du Sprachnachrichten aufnehmen kannst.", allow: "Erlauben",
          explain: "Ohne Mikrofon keine Sprachnachricht. Das passt." },
        { from: "Video-App", text: "Möchte dir personalisierte Werbung zeigen. Dafür merkt sie sich, welche Videos du schaust.", allow: "Ablehnen",
          explain: "Aus deinen Videos schließt die App auf deine Interessen und zeigt dir passende Werbung. Das kannst du ablehnen. Die App funktioniert trotzdem." },
        { from: "Quiz-App", text: "Möchte Zugriff auf alle deine Fotos.", allow: "Ablehnen",
          explain: "Für ein Quiz braucht die App keine Fotos. Dort sind oft auch andere Menschen zu sehen." },
        { from: "Wetter-App", text: "Möchte immer deinen genauen Standort, auch wenn du sie gar nicht benutzt.", allow: "Ablehnen",
          explain: "Für das Wetter reicht der ungefähre Ort, und nur, wenn du die App öffnest. Ständige Ortung verrät, wo du wohnst und zur Schule gehst." }
      ],
      outro: "Lena hat alle Fallen erkannt, und Glitchis Gratis-Handys bleiben liegen. Prüf doch zu Hause mit deinen Eltern, was die Apps auf deinem Gerät alles dürfen."
    }
  ]
};
