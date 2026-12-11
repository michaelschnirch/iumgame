# Architektur

## Überblick

```
Browser der Kinder (Spiel, statisches JS)
        │  JSON-API (Spielstand)
        ▼
Spielserver (Symfony, PostgreSQL) ──OIDC──▶ Identitätsanbieter der Schule
   läuft beim Schulträger/KMZ               (IServ, oder ein anderer SSO-Anbieter)
```

- **Spiel (`game/`)**: Inselkarte und Quests als HTML/CSS/JavaScript ohne Build-Schritt.
  Quest-Inhalte liegen als einfache JavaScript-Datendateien in `game/content/`, damit Texte ohne Programmieren
  geändert werden können. Das Spiel läuft auch ohne Server (Spielstand dann nur im Browser),
  das ist der Prototyp-Modus.
- **Spielserver (`server/`)**: dieselbe Grundlage wie die Klassenfahrten-App
  (`michaelschnirch/klassenfahrten-app`): PHP 8.4, Symfony 7.4 LTS, Doctrine, PostgreSQL,
  FrankenPHP über Docker Compose, Anmeldung mit `drenso/symfony-oidc-bundle`
  (Authorization Code Flow mit PKCE, `state`, `nonce`). Die Klassenfahrten-App läuft damit
  bereits erfolgreich gegen den Schul-IServ.

## Anmeldung für mehrere SSO-Anbieter

Ziel: Jede Schule (über das KMZ) kann ihren eigenen Anbieter eintragen, ohne Codeänderung.

1. **OIDC-Discovery**: Der Server liest alles aus
   `OIDC_ISSUER/.well-known/openid-configuration`. Der `issuer` muss exakt passen
   (wie `IssuerCheckingWellKnownParser` in der Klassenfahrten-App).
2. **Claims-Mapper als Schnittstelle** (`ClaimsMapperInterface`), gewählt per
   `OIDC_PROFILE`:
   - `iserv`: übernimmt den getesteten `IservClaimsMapper` der Klassenfahrten-App
     (Scopes `openid profile iserv:uuid iserv:groups iserv:roles`, ohne `email`, weil das Spiel
     keine E-Mail braucht;
     Kennung `iserv:uuid`, Gruppen `iserv:groups[*].act`, Rollen `iserv:roles[].id`).
   - `generic`: für andere Anbieter; Claim-Namen per Umgebungsvariablen
     (`OIDC_CLAIM_USER_ID=sub`, `OIDC_CLAIM_GROUPS=groups`, `OIDC_CLAIM_ROLES=roles`,
     `OIDC_SCOPES=openid,profile`). Gruppen und Rollen dürfen Listen aus Texten oder aus
     Objekten mit `id`/`name` sein. Eine Diagnose-Seite (welche Claims ein Anbieter liefert,
     nur Namen, keine Werte) kommt mit Auftrag 06.
3. **Rollen-Zuordnung** wie in der Klassenfahrten-App: `APP_TEACHER_ROLES`,
   `APP_TEACHER_GROUPS` (Admin-Rollen folgen mit Auftrag 05). Leere Werte geben keine Rechte.
4. **Klassen**: Eine Lehrkraft wählt, welche ihrer Gruppen (z. B. `6b`) als Spielklasse gilt.
   Kinder landen über ihre Gruppenzugehörigkeit automatisch in der Klasse.
5. **Rückfall ohne SSO**: Klassencode + Tiername + Bildpasswort, von der Lehrkraft erzeugt und
   als Login-Karten gedruckt. Keine echten Namen im System.

## Daten (Datensparsamkeit)

| Tabelle | Felder | Hinweis |
|---|---|---|
| `player` | id, `subject_hash` (SHA-256 aus Issuer + User-ID), Vorname, Lehrkraft ja/nein, Gruppenliste (Kennung + Name), letzte Anmeldung | kein Nachname, keine E-Mail, keine Roh-Kennung des Anbieters |
| `school_class` | id, Gruppen-Kennung, Bezeichnung, Lehrkraft, freigeschaltete Orte | |
| `quest_progress` | player, quest_id, Sterne (1–3, werden nie schlechter), erstes Lösen | wird mit dem Spieler gelöscht |
| `answer_stat` | class, quest_id, aufgabe, gewählte Option, Anzahl | anonym gezählt, ohne Personenbezug |
| `real_task` | player, auftrag_id, abgehakt von, Datum | Echte-Welt-Aufträge |

Keine Freitexte, keine Fotos, kein Chat, kein Tracking, keine externen Schriften/CDNs.
Löschung aller Spielstände einer Klasse nach Ende von Klasse 6 (Befehl wie
`app:retention:run` der Klassenfahrten-App).

Gebaut sind bisher `player`, `quest_progress` (Auftrag 04) und `school_class` (Auftrag 05:
Gruppen-Kennung, Name, freigeschaltete Orte). `answer_stat` und `real_task` folgen später.

## Schnittstelle Spiel ↔ Server (Auftrag 04)

Das Spiel liegt auf dem Server unter `/spiel/` (`server/public/spiel` verweist auf `game/`).
Nur dort schaltet es in den Server-Betrieb; als Datei oder Vorschau bleibt es beim Spielnamen
und Speichern im Browser.

| Anfrage | Antwort |
|---|---|
| `GET /api/me` | angemeldet: Vorname, Lehrkraft ja/nein, Spielstand, Abmelde-Token; sonst 401 mit Login-Adresse und Button-Text |
| `PUT /api/progress/{questId}` mit `{"stars": 1..3}` | speichert das beste Ergebnis; braucht Kopfzeile `X-Requested-With: bitania` (Schutz gegen fremde Seiten) |
| `GET /login`, `/login/check` | Anmeldung beim Anbieter (Rücksprung-Adresse für den SSO-Client: `/login/check`) |
| `POST /logout` | Abmelden mit CSRF-Token |
| `GET /api/teacher/classes` | nur Lehrkräfte: eigene Gruppen, ob Spielklasse, freigeschaltete Orte, Anzahl Kinder |
| `GET /api/teacher/classes/{gruppe}` | nur Lehrkräfte dieser Gruppe: Vornamen und Sterne je Quest |
| `PUT /api/teacher/classes/{gruppe}` mit `{"unlocked": ["e6", "e7"]}` | Orte freischalten (legt die Spielklasse an) |

Rechte: Eine Lehrkraft sieht nur Gruppen, in denen sie laut letzter Anmeldung selbst Mitglied
ist. Kinder sehen nur ihren eigenen Spielstand. `/api/me` liefert `unlocked`: die Orte aller
Spielklassen des Kindes, oder `null` (keine Einschränkung, solange die Gruppe keine Spielklasse
ist). Die Lehrkräfte-Seite liegt unter `/spiel/lehrkraft.html`.

Im Server-Betrieb speichert das Spiel nichts im Browser (geteilte Schul-PCs).

## Was bewusst nicht gebaut wird

- Keine IServ-API, kein LDAP, kein Zugriff auf die IServ-Datenbank (wie Klassenfahrten-App).
- Keine Rangliste, keine KI-Dienste von Dritten.
