// Ort E5 Plauderplatz – Bildungsplan 3.1.4.1 (2)–(5).
// Analog und digital kommunizieren (im Chat fehlen Stimme und Gesicht); sicher chatten;
// Regeln für gelingende Kommunikation und Folgen von Missbrauch; Chat-Vertrag der Klasse.
// Danach geht es in Klasse 6 weiter mit E9 (Cybermobbing, soziale Medien). Alle Namen sind erfunden.
//
// Quest-Typ "chat" (js/west.js): group = Name der Gruppe; rounds = Szenen mit msgs (neue Nachrichten),
//   ask (Frage), options (t = Antwort, ok = passt, explain = Rückmeldung, send: false = wird nicht
//   als Nachricht gezeigt, msg = was im Chat erscheint, falls anders als t) und after (Nachrichten nach der richtigen Antwort).
// Quest-Typ "assign": wie in E8 (siehe content/e8.js).
// Quest-Typ "rewrite" (js/west2.js): slots mit Bausteinen, v = Wirkung (minus = verletzend), vague = weicht aus;
//   geschafft, wenn nichts ausweicht und die Summe mindestens goal ist.
window.BITANIA = window.BITANIA || {};
window.BITANIA.e5 = {
  id: "e5",
  scene: "assets/west/e5-szene.webp", sceneAlt: "Kinder sitzen am Brunnen auf dem Plauderplatz und chatten.",
  teaser: "Am Plauderplatz treffen sich alle Kinder der Insel, und natürlich gibt es auch eine Klassengruppe im Chat. Doch seit Glitchi mitliest, gibt es Missverständnisse, Streit und sogar eine komische Nachricht von einem Fremden. Hilfst du Lena, dass sich im Chat wieder alle wohlfühlen?",
  merksatz: "Im Chat fehlen Stimme, Gesicht und Tonfall. Darum wird schnell etwas falsch verstanden. Schreib freundlich, frag nach und klär Streit lieber persönlich. Gib Fremden keine persönlichen Daten und triff dich nie allein mit jemandem aus dem Netz. Beleidigen und Bloßstellen tut weh und kann sogar strafbar sein. Gemeinsame Regeln helfen allen.",
  quests: [
    {
      id: "e5-q1", type: "assign", pics: true, title: "Sicher chatten", unit: "Nachricht",
      intro: "Auf Lenas Handy kommen Nachrichten an. Manche sind von Freunden, manche von Fremden. Was macht Lena?",
      hint: "Kennst du die Person wirklich? Will sie persönliche Daten, Fotos oder ein Treffen? Oder könnte es ein Missverständnis sein?",
      fields: [{ key: "do", label: "Was macht Lena?", options: ["Antworten", "Nachfragen", "Nicht antworten, Erwachsenen zeigen"] }],
      items: [
        { from: "Unbekannt: Sunny_11", text: "Hi! Ich bin auch 11. Auf welche Schule gehst du und wo wohnst du?", do: "Nicht antworten, Erwachsenen zeigen",
          explain: "Im Netz kann sich jeder als Kind ausgeben. Schule und Adresse sind persönliche Daten. Die bekommt kein Fremder." },
        { from: "Mia aus der 5b", text: "Hast du die Mathe-Hausaufgaben aufgeschrieben?", do: "Antworten",
          explain: "Mia kennst du aus der Klasse. Hier kannst du ganz normal helfen." },
        { from: "Unbekannt: CoolerTyp", text: "Schick mir mal ein Foto von dir. Aber sag deinen Eltern nichts.", do: "Nicht antworten, Erwachsenen zeigen",
          explain: "„Sag deinen Eltern nichts“ ist ein Alarmzeichen. Zeig die Nachricht sofort einem Erwachsenen und blockiere die Person." },
        { from: "Ben aus der 5b", text: "Du bist voll gemein!!!", do: "Nachfragen",
          explain: "Vielleicht hat Ben deinen Witz falsch verstanden. Im Chat fehlt der Tonfall. Frag nach, was los ist, am besten persönlich." },
        { from: "Oma", text: "Kommst du am Sonntag zum Kuchenessen? 🍰", do: "Antworten",
          explain: "Oma freut sich bestimmt über eine Antwort." },
        { from: "Unbekannt: Gewinn-Service", text: "Glückwunsch! Du hast ein Handy gewonnen! Klick schnell auf diesen Link.", do: "Nicht antworten, Erwachsenen zeigen",
          explain: "Solche Links führen oft zu Abofallen oder Viren. Nicht klicken und nicht antworten. Zeig die Nachricht einem Erwachsenen, danach könnt ihr sie löschen." },
        { from: "Ayla aus der 5b", text: "Lena hat geschrieben, dass sie traurig ist. Ayla antwortet: 😂", do: "Nachfragen",
          explain: "Vielleicht hat Ayla aus Versehen das falsche Emoji erwischt. Frag nach: „Wie meinst du das?“" },
        { from: "Unbekannt: Max2014", text: "Lass uns morgen treffen, nur wir zwei. Ich kenn einen coolen Ort.", do: "Nicht antworten, Erwachsenen zeigen",
          explain: "Triff dich nie allein mit jemandem, den du nur aus dem Netz kennst. Erzähl es sofort deinen Eltern." }
      ]
    },
    {
      id: "e5-q2", type: "chat", pic: "assets/quests/e5-q2.webp", title: "Stress in der 5b",
      group: "Klasse 5b 🐬",
      intro: "Das ist die Klassengruppe der 5b. Lies die Nachrichten und entscheide, was Lena schreibt oder tut.",
      rounds: [
        {
          msgs: [
            { from: "Mia", time: "15:02", t: "Wer kommt morgen nach der Schule mit Eis essen? 🍦" },
            { from: "Ben", time: "15:03", t: "Ich!" },
            { from: "Mia", time: "15:05", t: "Lena, du auch?" }
          ],
          ask: "Lena muss morgen zum Zahnarzt. Was schreibt sie?",
          options: [
            { t: "Nö.", explain: "Im Gespräch würde Mia an deinem Gesicht sehen, dass du gern mitkämst. Im Chat wirkt „Nö.“ schnell unfreundlich." },
            { t: "Ich kann leider nicht, ich muss zum Zahnarzt 😕 Nächstes Mal gern!", ok: true, explain: "Freundlich und klar. Mia weiß jetzt, warum du nicht kannst, und dass du sie trotzdem magst." },
            { t: "Eis ist eh langweilig.", explain: "Das verletzt Mia, und es stimmt nicht einmal. Schreib, was du wirklich meinst." }
          ]
        },
        {
          msgs: [
            { from: "Lena", time: "17:40", t: "Ich habe unser Plakat fertig gemalt!" },
            { from: "Ayla", time: "17:41", t: "Na toll, Lena." }
          ],
          ask: "Meint Ayla das nett oder gemein? Lena ist unsicher. Was tut sie?",
          options: [
            { t: "Zurückschreiben: Du bist so fies!", explain: "Vielleicht hat Ayla es gar nicht gemein gemeint. Im Chat sieht man kein Lächeln und hört keine Stimme." },
            { t: "Nachfragen: Wie meinst du das? 🙂", msg: "Wie meinst du das? 🙂", ok: true, explain: "Nachfragen hilft gegen Missverständnisse. Und wenn es doch Streit gibt, klärt ihr ihn besser persönlich in der Pause." },
            { t: "Wortlos die Gruppe verlassen.", send: false, explain: "Dann bleibt das Missverständnis bestehen, und alle wundern sich." }
          ],
          after: [{ from: "Ayla", time: "17:43", t: "Ich meinte wirklich toll! Dein Plakat ist super 😊 Sorry, klang komisch." }]
        },
        {
          msgs: [
            { from: "Ben", time: "22:47", t: "Hat jemand die Englisch-Hausaufgaben?" },
            { from: "Ben", time: "22:48", t: "???" },
            { from: "Ben", time: "22:51", t: "HALLO???" }
          ],
          ask: "Es ist kurz vor elf Uhr nachts. Was macht Lena?",
          options: [
            { t: "Sofort antworten, sonst ist Ben sauer.", send: false, explain: "Niemand muss nachts antworten. Nachts ist Schlafenszeit, und das Handy darf Pause machen." },
            { t: "Morgen früh antworten.", ok: true, send: false, explain: "Genau. Viele Klassen machen eine Regel: Ab 20 Uhr ist Chat-Pause. Dann klingelt nachts kein Handy." },
            { t: "BEN, NERV NICHT!!!", explain: "Großbuchstaben wirken wie Schreien. Das gibt nur Streit." }
          ]
        },
        {
          msgs: [
            { from: "Jonas", time: "13:15", t: "Guckt mal, Paul beim Sport 😂😂 [Foto: Paul liegt auf dem Hallenboden]" },
            { from: "Emma", time: "13:16", t: "😂😂😂" },
            { from: "Kemal", time: "13:16", t: "Peinlich!" }
          ],
          ask: "Was macht Lena?",
          options: [
            { t: "Auch ein 😂 schicken.", explain: "Auch ein Emoji macht mit. Für Paul fühlt es sich an, als würden alle über ihn lachen." },
            { t: "Schreiben: Das ist nicht fair. Jonas, lösch das bitte. Und Paul privat schreiben: Ich halte zu dir.", msg: "Das ist nicht fair. Jonas, lösch das bitte.", ok: true, explain: "Mutig! Du stellst dich auf Pauls Seite. Wenn das Foto nicht verschwindet, sagt Lena einer Lehrkraft Bescheid. Ohne Erlaubnis darf niemand so ein Foto posten." },
            { t: "Das Foto in eine andere Gruppe weiterschicken.", send: false, explain: "Dann sehen es noch mehr Leute, und Lena macht beim Bloßstellen mit." }
          ],
          after: [{ from: "Jonas", time: "13:20", t: "Ok sorry, hab's gelöscht." }]
        }
      ]
    },
    {
      id: "e5-q3", type: "rewrite", pic: "assets/quests/e5-q3.webp", title: "Nachricht entschärfen",
      intro: "Glitchi hat fiese Nachrichten vorgeschrieben. Bau sie in jeder Zeile aus Bausteinen um. Das Thermometer zeigt, wie die Nachricht ankommt. Wichtig: Es muss trotzdem klar sein, worum es geht.",
      rounds: [
        { to: "Ben (privat)", who: "Ben", goal: 4,
          orig: "Du hast schon WIEDER das Plakat vergessen!!! Typisch du 🙄",
          task: "Ben hat das Gruppenplakat zu Hause liegen lassen. Lena ist sauer. Sag klar, was los ist, ohne Ben zu verletzen.",
          slots: [
            { label: "Anfang", options: [{ t: "Hey Ben,", v: 1 }, { t: "BEN!!!", v: -2 }, { t: "Hallo Ben,", v: 1 }] },
            { label: "Was ist los?", options: [{ t: "das Plakat fehlt heute.", v: 1 }, { t: "du hast schon WIEDER alles vergessen!!!", v: -2 }, { t: "ach, egal.", v: 0, vague: true, why: "„Egal“ stimmt ja nicht. Ben weiß dann nicht, dass das Plakat fehlt, und morgen fehlt es wieder." }] },
            { label: "Bitte", options: [{ t: "Kannst du es morgen mitbringen?", v: 2 }, { t: "Typisch du 🙄", v: -2 }, { t: "Du bist echt nutzlos.", v: -3 }] },
            { label: "Schluss", options: [{ t: "Danke! 🙂", v: 1 }, { t: "😡", v: -2 }, { t: "Bis morgen!", v: 1 }] }
          ],
          explain: "Klar in der Sache, freundlich im Ton. Ben weiß, was er tun soll, und fühlt sich nicht angegriffen." },
        { to: "Mia (privat)", who: "Mia", goal: 4,
          orig: "Warum antwortest du nicht??? Bist du sauer oder was",
          task: "Mia hat seit gestern nicht geantwortet. Lena macht sich Sorgen. Bau eine Nachricht, die nicht drängelt.",
          slots: [
            { label: "Anfang", options: [{ t: "Hi Mia,", v: 1 }, { t: "Hallo???", v: -2 }, { t: "MIA!!!!", v: -2 }] },
            { label: "Was ist los?", options: [{ t: "ich hab dir gestern geschrieben.", v: 1 }, { t: "du ignorierst mich!", v: -2 }, { t: "schon gut.", v: 0, vague: true, why: "Dann weiß Mia gar nicht, was du von ihr möchtest." }] },
            { label: "Frage", options: [{ t: "Ist alles okay bei dir?", v: 2 }, { t: "Antworte SOFORT!", v: -3 }, { t: "Meld dich, wenn du Zeit hast.", v: 2 }] },
            { label: "Schluss", options: [{ t: "🙂", v: 1 }, { t: "😤", v: -2 }, { t: "Sonst bin ich sauer.", v: -2 }] }
          ],
          explain: "Niemand muss sofort antworten. Vielleicht hatte Mia einfach keine Zeit. So eine Nachricht beantwortet man gern." },
        { to: "Klasse 5b 🐬", who: "die Klasse", goal: 4,
          orig: "Wer nicht zu meinem Geburtstag kommt, ist raus!!!",
          task: "Ben lädt die Klasse zum Geburtstag ein, aber seine Nachricht klingt wie eine Drohung. Hilf ihm.",
          slots: [
            { label: "Anfang", options: [{ t: "Hallo zusammen,", v: 1 }, { t: "Hört her!", v: -1 }, { t: "Hi Leute 🎉", v: 1 }] },
            { label: "Was ist los?", options: [{ t: "ich feiere am Samstag Geburtstag.", v: 1 }, { t: "wer nicht kommt, ist raus!", v: -3 }, { t: "vielleicht mach ich was.", v: 0, vague: true, why: "Jetzt weiß niemand, ob und wann gefeiert wird." }] },
            { label: "Einladung", options: [{ t: "Ich freue mich über alle, die kommen!", v: 2 }, { t: "Ihr MÜSST kommen.", v: -2 }, { t: "Wer nicht kommt, ist nicht mein Freund.", v: -3 }] },
            { label: "Schluss", options: [{ t: "Sagt mir bis Mittwoch Bescheid 🎂", v: 1 }, { t: "😠", v: -2 }, { t: "Bis Samstag!", v: 1 }] }
          ],
          explain: "Eine Einladung soll Lust machen, nicht Druck. Wer nicht kann, darf das ohne Angst sagen." }
      ]
    },
    {
      id: "e5-q4", type: "assign", pics: true, title: "Unser Chat-Vertrag", unit: "Regel",
      intro: "Die 5b schreibt Regeln für ihren Klassenchat. Ist das eine gute Regel für den Chat-Vertrag?",
      hint: "Eine gute Regel sorgt dafür, dass sich alle im Chat wohlfühlen und niemand verletzt wird.",
      fields: [{ key: "rule", label: "Gehört das in den Chat-Vertrag?", options: ["Gute Regel", "Schlechte Regel"] }],
      items: [
        { from: "Regel", text: "Wir schreiben freundlich und beleidigen niemanden.", rule: "Gute Regel",
          explain: "Die wichtigste Regel. Beleidigungen und Drohungen tun weh und können sogar strafbar sein." },
        { from: "Regel", text: "Wer nicht sofort antwortet, fliegt aus der Gruppe.", rule: "Schlechte Regel",
          explain: "Jeder darf sich Zeit lassen. Niemand muss ständig aufs Handy schauen." },
        { from: "Regel", text: "Fotos von anderen schicken wir nur, wenn sie es erlaubt haben.", rule: "Gute Regel",
          explain: "Jeder bestimmt selbst über Fotos von sich. Mehr dazu lernst du in Klasse 6." },
        { from: "Regel", text: "Ab 20 Uhr ist Chat-Pause.", rule: "Gute Regel",
          explain: "So hat jeder abends Ruhe, und nachts klingelt kein Handy." },
        { from: "Regel", text: "Geheimnisse, die jemand erzählt hat, dürfen alle weitererzählen.", rule: "Schlechte Regel",
          explain: "Wer ein Geheimnis verrät, verletzt das Vertrauen. Was privat ist, bleibt privat." },
        { from: "Regel", text: "Streit klären wir persönlich, nicht im Chat.", rule: "Gute Regel",
          explain: "Im Gespräch seht ihr euch und hört die Stimme. Da klärt sich vieles schneller." },
        { from: "Regel", text: "Jeder darf so viele Sticker schicken, wie er will, auch hundert hintereinander.", rule: "Schlechte Regel",
          explain: "Dann gehen wichtige Nachrichten unter, und das Handy brummt ständig. Besser: Sticker sparsam." },
        { from: "Regel", text: "Wenn jemand im Chat fertiggemacht wird, sagen wir einem Erwachsenen Bescheid.", rule: "Gute Regel",
          explain: "Hilfe holen ist kein Petzen. Es schützt die Person, die fertiggemacht wird." }
      ],
      outro: "Der Plauderplatz ist wieder ein fröhlicher Ort! Jetzt seid ihr dran: Schreibt in der Klasse euren eigenen Chat-Vertrag. Und in Klasse 6 geht es über die Brücke auf die Ostinsel."
    }
  ]
};
