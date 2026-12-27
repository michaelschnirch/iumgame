# Bauplan (Aufträge)

Jeder Auftrag = ein Branch + ein PR.

| Nr. | Auftrag | Ergebnis |
|---|---|---|
| 01 | Grundlage | Repo-Struktur, Konzept, Entscheidungen, Architektur, Material (dieser PR) |
| 02 | Spiel-Prototyp ohne Server | `game/`: Inselkarte, Quest-Engine, Ort E7 Roboterwerkstatt (3 Quests), Spielstand im Browser |
| 03 | Ort E6 Codes (erledigt, PR 3) | Lichtsignale (Morse), Tasträtsel (Braille), Lager-Scanner (Code 39) |
| 04 | Spielserver + OIDC (PR 4) | `server/`: Symfony-Grundgerüst wie Klassenfahrten-App, Mock-OIDC, Profile `iserv` und `generic`, Spielstand-API |
| 05 | Lehrkräfte-Ansicht (PR 5: Klasse, Orte, Fortschritt) | Klasse wählen, Orte freischalten, Fortschritt, Stolpersteine, Echte-Welt-Aufträge |
| 06 | Pilot Klasse 6 vorbereiten | IServ-SSO-Client, Deployment, Elterninfo, Löschkonzept |
| 07 | Orte E8–E10 (E8 in PR 7) | |
| 08 | Westinsel E1–E5 (erledigt) | Hafen, Suchturm, Druckerei, Markt, Plauderplatz mit 19 Quests; neue Quest-Typen `search`, `format`, `chat` in `game/js/west.js`. Die Mini-Apps vom Materialordner sind als eigene Quests nachgebaut (Quellen-Detektiv, Chat-Simulator), nicht eingebettet |
| 09 | Klassencode-Login | Rückfall ohne SSO, Login-Karten drucken |
| 10 | „Lena erklärt“ (Prototyp) | Zu allen 40 Quests: Erklärfilm in drei Szenen mit Vorlesen, Probierfrage, Material, Spickzettel zum Drucken. Lenas Stimme ist für alle Quests aufgenommen; ändert sich ein Text, springt die Gerätestimme ein |
| 11 | E9 Datenpost ausbauen | Nachricht in drei Paketen, neue Quests „Medien-Waage“ (soziale Medien abwägen) und „Hass oder Kritik?“ (Hassrede, Gegenrede, Melden), zwei gültige Speicherorte, Einverständnis der Eltern bei Fotos, Screenshots nur Erwachsenen zeigen |
