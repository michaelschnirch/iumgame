# Bitania-Spielserver

Anmeldung per OpenID Connect (IServ oder ein anderer SSO-Anbieter) und Spielstand in PostgreSQL.
Technik wie die Klassenfahrten-App: PHP 8.4, Symfony 7.4 LTS, Doctrine, PostgreSQL 17,
`drenso/symfony-oidc-bundle`. Hintergrund: `../docs/ARCHITEKTUR.md`.

## Lokal starten (Docker)

```bash
cd server
docker compose up -d --build
docker compose exec php composer install
docker compose exec php bin/console doctrine:migrations:migrate --no-interaction
```

Dann im Browser: http://localhost:8000/spiel/ → „Mit IServ anmelden“ führt zur
**Mock-Anmeldung** mit erfundenen Testkonten (`docker/mock-oidc/users.json`):
`schueler1`, `schueler2`, `lehrer1` und `ohne-uuid` (Fehlerfall).

## Prüfen

```bash
docker compose exec php composer check   # Container, YAML, Code-Stil, PHPStan, PHPUnit
node --test ../game/tests/*.test.js       # Spiellogik (im Repo-Hauptordner: game/tests)
```

Die Tests brauchen die Datenbank und den Mock-Anmeldedienst (beides in `compose.yaml`).
In GitHub laufen sie bei jedem Pull Request automatisch (`.github/workflows/ci.yml`).

## Echter Betrieb an einer Schule

Server-Paket in `deploy/`, Anleitung in [`../docs/BETRIEB.md`](../docs/BETRIEB.md),
Datenschutz und Löschbefehle in [`../docs/DATENSCHUTZ.md`](../docs/DATENSCHUTZ.md).

## Einstellungen für eine Schule

Alles steht in `.env.local` (nie einchecken). Wichtig:

| Variable | Bedeutung |
|---|---|
| `OIDC_PROFILE` | `iserv` oder `generic` |
| `OIDC_ISSUER` | Adresse des Anbieters, z. B. `https://schule.example` bei IServ (muss exakt dem `issuer` der Discovery entsprechen) |
| `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` | aus dem SSO-Client, den die IServ-Admins anlegen |
| `OIDC_CLAIM_USER_ID`, `OIDC_CLAIM_GROUPS`, `OIDC_CLAIM_ROLES`, `OIDC_SCOPES` | nur bei `generic` |
| `APP_TEACHER_ROLES`, `APP_TEACHER_GROUPS` | wer als Lehrkraft gilt (kommagetrennt) |
| `APP_LOGIN_LABEL` | Text auf dem Anmelde-Button |
| `APP_RETENTION_DAYS` | Löschfrist für Konten ohne Anmeldung (Standard 365) |
| `TRUSTED_PROXIES` | IP des Reverse Proxys, falls einer davor steht |
| `APP_SECRET`, `DATABASE_URL` | wie bei jeder Symfony-App |

IServ-Client (Verwaltung › System › Single-Sign-On): Rücksprung-Adresse
`https://<spielserver>/login/check`, Scopes `openid profile iserv:uuid iserv:groups iserv:roles`.
