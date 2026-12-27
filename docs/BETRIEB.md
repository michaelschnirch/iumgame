# Betrieb: Bitania auf einem Schulserver

Diese Anleitung bringt das Spiel mit IServ-Anmeldung auf einen eigenen Server.
Zeitbedarf beim ersten Mal: etwa eine Stunde, plus Wartezeit auf den IServ-Client.

## Was man braucht

- Einen Linux-Server mit **Docker** (Docker Engine mit Compose-Plugin), 1 CPU, 1 GB RAM, 5 GB Platte reichen für eine Schule.
- Eine **Adresse** (Subdomain), z. B. `bitania.meine-schule.de`, deren DNS-Eintrag auf den Server zeigt.
- Offene Ports **80 und 443** (für das HTTPS-Zertifikat von Let's Encrypt).
  Steht der Server hinter einem Reverse Proxy des Schulträgers, siehe [Hinter einem Reverse Proxy](#hinter-einem-reverse-proxy).
- Einen **SSO-Client in IServ** (legt ein IServ-Admin an, siehe unten).

## 1. SSO-Client in IServ anlegen

Das macht ein IServ-Admin der Schule unter **Verwaltung › System › Single-Sign-On**:

| Feld | Wert |
|---|---|
| Name | Bitania |
| Rücksprung-Adresse (Redirect URI) | `https://bitania.meine-schule.de/login/check` |
| Scopes | `openid profile iserv:uuid iserv:groups iserv:roles` |
| Vertrauenswürdig | ja, wenn die Kinder nicht jedes Mal zustimmen sollen (Entscheidung der Schule) |

IServ zeigt danach **Client-ID** und **Client-Geheimnis**. Beides kommt in die `.env` (Schritt 3)
und gehört nicht in E-Mails oder ins Repository.

Welche Daten das Spiel aus IServ bekommt und was davon gespeichert wird: [DATENSCHUTZ.md](DATENSCHUTZ.md).

## 2. Code holen

```bash
sudo mkdir -p /opt && cd /opt
sudo git clone https://github.com/michaelschnirch/iumgame.git
cd iumgame/server/deploy
```

## 3. Einstellungen

```bash
cp env.example .env
chmod 600 .env
openssl rand -hex 32   # zweimal ausführen: einmal für APP_SECRET, einmal für POSTGRES_PASSWORD
nano .env
```

Mindestens ausfüllen: `SERVER_NAME`, `APP_SECRET`, `POSTGRES_PASSWORD`, `OIDC_ISSUER`
(die IServ-Adresse, z. B. `https://meine-schule.de`), `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`.
Wer als Lehrkraft gilt, steht in `APP_TEACHER_ROLES` (IServ-Rolle) oder `APP_TEACHER_GROUPS` (IServ-Gruppe).

## 4. Starten

```bash
docker compose up -d --build
docker compose logs -f php     # beim ersten Start: Zertifikat und Datenbank werden eingerichtet
```

Danach im Browser: `https://bitania.meine-schule.de/spiel/` → „Mit IServ anmelden“.

**Erster Test:** mit einem Lehrkraft-Konto anmelden. Oben erscheint dann „Lehrkräfte“.
Dort die eigene Klasse wählen und die Orte freischalten. Danach mit einem Testschüler-Konto anmelden.

## 5. Regelmäßige Aufgaben (cron auf dem Server)

```cron
# Datensicherung jede Nacht, 14 Tage aufbewahren
30 2 * * * /opt/iumgame/server/deploy/backup.sh /var/backups/bitania
# Löschkonzept: Konten ohne Anmeldung seit APP_RETENTION_DAYS Tagen löschen
45 2 * * * cd /opt/iumgame/server/deploy && docker compose exec -T php bin/console app:cleanup --no-interaction
```

Am **Schuljahresende** (Löschkonzept, [DATENSCHUTZ.md](DATENSCHUTZ.md)):

```bash
docker compose exec php bin/console app:cleanup --all-children --dry-run   # erst ansehen
docker compose exec php bin/console app:cleanup --all-children
```

Weitere Löschbefehle (eine Klasse, ein Kind) stehen in DATENSCHUTZ.md.

## Aktualisieren

```bash
cd /opt/iumgame && git pull
cd server/deploy && docker compose up -d --build
```

Datenbank-Änderungen werden beim Start automatisch eingespielt.

## Datensicherung zurückspielen

```bash
cd /opt/iumgame/server/deploy
docker compose stop php
docker compose exec -T database psql -U bitania -d postgres -c "DROP DATABASE bitania WITH (FORCE)" -c "CREATE DATABASE bitania OWNER bitania"
gunzip -c /var/backups/bitania/bitania-JJJJ-MM-TT.sql.gz | docker compose exec -T database psql -U bitania -d bitania
docker compose start php
```

## Hinter einem Reverse Proxy

Wenn ein Proxy des Schulträgers HTTPS übernimmt:

- In `.env`: `SERVER_NAME=:80` und `TRUSTED_PROXIES=<IP des Proxys>`.
- In `compose.yaml` nur Port 80 freigeben (oder einen anderen, auf den der Proxy zeigt).
- Der Proxy muss `X-Forwarded-Proto: https` und `X-Forwarded-Host` mitschicken, sonst stimmt die
  Rücksprung-Adresse für IServ nicht.

## Fehlersuche

| Problem | Ursache meist |
|---|---|
| Anmeldung endet mit „Anmeldung fehlgeschlagen“ | Rücksprung-Adresse in IServ stimmt nicht exakt, oder `OIDC_ISSUER` weicht von der IServ-Adresse ab (mit/ohne `www`, Schrägstrich am Ende). |
| Lehrkraft sieht keinen Button „Lehrkräfte“ | `APP_TEACHER_ROLES` / `APP_TEACHER_GROUPS` passen nicht zu den IServ-Rollen oder -Gruppen. |
| Kein Zertifikat | DNS zeigt noch nicht auf den Server, oder Port 80/443 ist zu. |
| Container startet nicht: „APP_SECRET is not set“ | `.env` nicht ausgefüllt. |
