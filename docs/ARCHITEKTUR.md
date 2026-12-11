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
  Quest-Inhalte liegen als JSON-Dateien in `game/content/`, damit Texte ohne Programmieren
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
     (Scopes `openid profile email iserv:uuid iserv:groups iserv:roles`;
     Kennung `iserv:uuid`, Gruppen `iserv:groups[*].act`, Rollen `iserv:roles[].id`).
   - `generic`: für andere Anbieter; Claim-Namen per Umgebungsvariablen
     (`OIDC_CLAIM_USER_ID=sub`, `OIDC_CLAIM_GROUPS=groups`, `OIDC_CLAIM_ROLES=roles`,
     `OIDC_SCOPES=openid profile`). Welche Claims ein Anbieter liefert, zeigt eine
     Diagnose-Seite wie in der Klassenfahrten-App (nur Claim-Namen, keine Werte).
3. **Rollen-Zuordnung** wie in der Klassenfahrten-App: `APP_TEACHER_ROLES`,
   `APP_TEACHER_GROUPS`, `APP_ADMIN_ROLES`, `APP_ADMIN_GROUPS`. Leere Werte geben keine Rechte.
4. **Klassen**: Eine Lehrkraft wählt, welche ihrer Gruppen (z. B. `6b`) als Spielklasse gilt.
   Kinder landen über ihre Gruppenzugehörigkeit automatisch in der Klasse.
5. **Rückfall ohne SSO**: Klassencode + Tiername + Bildpasswort, von der Lehrkraft erzeugt und
   als Login-Karten gedruckt. Keine echten Namen im System.

## Daten (Datensparsamkeit)

| Tabelle | Felder | Hinweis |
|---|---|---|
| `player` | id, externe Kennung (Hash aus Issuer + User-ID), Anzeigename (Vorname bzw. Tiername), letzte Anmeldung | kein Nachname, keine E-Mail bei Kindern |
| `school_class` | id, Gruppen-Kennung, Bezeichnung, Lehrkraft, freigeschaltete Orte | |
| `quest_progress` | player, quest_id, gelöst, Sterne, Datum | |
| `answer_stat` | class, quest_id, aufgabe, gewählte Option, Anzahl | anonym gezählt, ohne Personenbezug |
| `real_task` | player, auftrag_id, abgehakt von, Datum | Echte-Welt-Aufträge |

Keine Freitexte, keine Fotos, kein Chat, kein Tracking, keine externen Schriften/CDNs.
Löschung aller Spielstände einer Klasse nach Ende von Klasse 6 (Befehl wie
`app:retention:run` der Klassenfahrten-App).

## Was bewusst nicht gebaut wird

- Keine IServ-API, kein LDAP, kein Zugriff auf die IServ-Datenbank (wie Klassenfahrten-App).
- Keine Rangliste, keine KI-Dienste von Dritten.
