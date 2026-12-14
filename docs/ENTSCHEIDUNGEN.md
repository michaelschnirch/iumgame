# Entscheidungen

| Nr. | Datum | Entscheidung | Quelle |
|---|---|---|---|
| E1 | 11.12.2026 | Name und Welt: **Bitania – Lenas Inselabenteuer**, Gegenspieler Kobold Glitchi; Westinsel Klasse 5 (E1–E5), Ostinsel Klasse 6 (E6–E10). | Michael |
| E2 | 11.12.2026 | Hosting: Ein Server für eine kleine Web-App ist verfügbar (Schulträger/KMZ). Termin, bis wann er stehen muss: siehe Fahrplan unten. | Michael |
| E3 | 11.12.2026 | Anmeldung: wie bei der Klassenfahrten-App per **OpenID Connect gegen IServ** (dort erfolgreich mit dem Schul-IServ getestet). Weil das Spiel über das KMZ auch anderen Schulen angeboten werden soll, muss die Anmeldung **auch für andere SSO-Anbieter** einrichtbar sein. | Michael |
| E4 | 11.12.2026 | Pilot: **Michaels Klasse 6** testet den Prototyp. Folge: Der Prototyp beginnt mit Orten der **Ostinsel** (E6/E7), nicht mit E1/E2 wie im Konzept vorgeschlagen. | Michael / Claude |
| E5 | 11.12.2026 | Arbeitsort: alles in diesem Repository (Material, Konzept, Code), damit Michael von überall weiterarbeiten kann. | Michael |
| E7 | 11.12.2026 | Repo bleibt **öffentlich**, damit andere Schulen (KMZ) es nutzen können. Deshalb nie KA, Lösungen, Zugangsdaten oder Echtdaten ins Repo. | Michael |
| E8 | 11.12.2026 | Lizenzen: Code **AGPL-3.0-or-later**, Inhalte **CC BY-NC-SA 4.0**. | Claude (Vorschlag, Michael gefragt) |
| E9 | 11.12.2026 | Pilot: IuM in Michaels Klasse 6 startet am **1.2.2027**. Server mit IServ-Login muss bis **Mitte Januar 2027** stehen (Test mit IServ-SSO-Client vorher). | Michael |
| E6 | 11.12.2026 | Technikstack wie Klassenfahrten-App (Symfony 7.4 LTS, FrankenPHP, PostgreSQL, `drenso/symfony-oidc-bundle`), damit Betrieb und Login-Erfahrung übertragbar sind. Spiel-Frontend als statisches JavaScript ohne Build-Zwang. | Claude (Vorschlag) |
| E10 | 14.12.2026 | E7 bekommt eine **freiwillige Bonus-Quest für Profis** mit Verzweigung (`falls … sonst`, Bedingungen vorne/rechts/links frei). Die Pflicht-Quests bleiben bei Anweisungen und fester Wiederholung (Bildungsplan). Bonus-Quests (`optional: true`) zählen nicht für den Stempel. | Michael |

## Offen


## Fahrplan (Stand 11.12.2026)

1. Prototyp im Browser ohne Server: Inselkarte + Ort E7 Roboterwerkstatt + Ort E6 Codes, Spielstand lokal.
2. Spielserver mit OIDC-Login (Mock-OIDC lokal, dann IServ-Testclient), Spielstand auf dem Server, Lehrkräfte-Ansicht.
3. Pilot in Michaels Klasse 6.
4. Restliche Orte; Westinsel rechtzeitig vor dem Start der nächsten Klasse 5.
