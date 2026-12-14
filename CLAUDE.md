# CLAUDE.md – iumgame (Bitania)

Arbeitsanweisung für Claude in diesem Repository.

## Projekt

Lern-Adventure „Bitania – Lenas Inselabenteuer“ für IuM Klasse 5/6 (Bildungsplan BW).
Konzept: `docs/konzept/bitania-konzept.html`, Entscheidungen: `docs/ENTSCHEIDUNGEN.md`,
Technik: `docs/ARCHITEKTUR.md`. Auftraggeber ist Michael (Lehrkraft, KMZ), fachlich und
technisch versiert, kein hauptberuflicher Programmierer: Änderungen verständlich erklären.

## Regeln

1. **Branches und PRs.** Nicht direkt auf `main` arbeiten. Branch-Präfix `feature/`, `fix/`,
   `docs/`, `chore/`. Kleine, nachvollziehbare Commits. Kein Force-Push, keine
   Historie umschreiben. `main` nur nach Freigabe durch Michael mergen.
2. **Öffentliches Repo.** Keine Klassenarbeiten, Erwartungshorizonte, Lösungsblätter,
   Zugangsdaten, Tokens, signierten Links oder echten Personendaten. Keine Videos
   (zu groß für Git); Videos verlinken.
3. **Keine erfundenen Schnittstellen.** IServ-Claims nur so verwenden, wie sie in der
   Klassenfahrten-App (`michaelschnirch/klassenfahrten-app`, `src/Iserv/IservClaimsMapper.php`)
   nachgewiesen sind. Andere SSO-Anbieter nur über den generischen OIDC-Weg.
4. **Bildungsplan treu.** Inhalte jeder Quest folgen `material/planung/IuM_5_6_Einheitenplanung.md`.
   E7: Pflicht-Quests nur Anweisungen und Schleife mit fester Anzahl, keine Verzweigungen. Befehle wie in
   der Klassenarbeit Kl. 6: `schritt`, `links`, `rechts`, `wiederhole n mal`. Ausnahme: freiwillige
   Bonus-Quest (`optional: true`) mit `falls … sonst` für Profis (Entscheidung E10).
5. **Datensparsam.** Keine Freitexte von Kindern speichern, kein Chat, kein Tracking,
   keine externen CDNs oder Schriften im Spiel (alles selbst ausliefern).
6. **Ehrlich testen.** Nur berichten, was wirklich gelaufen ist.
7. **Sprache.** Oberfläche und Spieltexte Deutsch, kindgerecht (Klasse 5/6), kurze Sätze.
   Code, Bezeichner und Commit-Nachrichten Englisch.

## Branding

Leitfarbe Dunkelblau `#1F4E79`, Hintergrund hell `#F4F7FB`, Akzent Warn-Orange `#F28C28`,
Lena-Gelb `#F5B921`. Lena-Posen: `material/branding/Lena/`. Lizenzzeile CC BY-NC-SA 4.0.
