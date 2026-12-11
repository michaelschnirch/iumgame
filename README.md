# iumgame – Bitania, Lenas Inselabenteuer

Gamifiziertes Lern-Adventure für **Informatik und Medienbildung (IuM), Klasse 5 und 6**
(Bildungsplan Gymnasium BW). Alle Einheiten E1–E10 werden zu Orten auf einer Insel;
wer Lena hilft, übt genau die Teilkompetenzen der Einheit.

- **Konzept:** [`docs/konzept/bitania-konzept.html`](docs/konzept/bitania-konzept.html)
  (im Browser öffnen) und als Artifact: https://claude.ai/artifact/UF9s4QbSUCS8Astp9XB28X
- **Entscheidungen:** [`docs/ENTSCHEIDUNGEN.md`](docs/ENTSCHEIDUNGEN.md)
- **Technik und Anmeldung:** [`docs/ARCHITEKTUR.md`](docs/ARCHITEKTUR.md)
- **Aufträge (Bauplan):** [`docs/auftraege/`](docs/auftraege/)
- **Arbeitsregeln für Claude:** [`CLAUDE.md`](CLAUDE.md)

## Ordner

| Ordner | Inhalt |
|---|---|
| `docs/` | Konzept, Entscheidungen, Architektur, Aufträge |
| `material/branding/` | Verbindliches IuM-Branding: Lena-Posen, Icons, Vorlagen (ODT/DOCX/PPTX), Generator-Skripte |
| `material/planung/` | Einheitenplanung 5/6, Planung Klasse 6 mit Prüfungen, Selbstlernmaterial, Linkliste |
| `material/teaser/` | Skripte und Produktionsplan der Teaser-Videos „Lena hat ein Problem“ (E1–E10) |
| `game/` | (folgt) Spiel: Frontend, Quest-Inhalte |
| `server/` | (folgt) Spielserver mit Anmeldung per OpenID Connect |

## Achtung: Das Repository ist öffentlich

Klassenarbeiten, Erwartungshorizonte und Lösungsblätter gehören **nicht** hierher,
solange das Repo öffentlich ist (Schülerinnen und Schüler könnten sie finden).
Ebenso keine Zugangsdaten, keine echten Schülerdaten und keine großen Videodateien.

## Lizenz

- **Programmcode** (`game/js`, `game/css`, später `server/`): GNU Affero General Public License v3.0 oder neuer
  (AGPL-3.0-or-later, siehe [`LICENSE`](LICENSE)). Jede Schule darf das Spiel nutzen, ändern und selbst
  betreiben; wer eine veränderte Fassung anderen als Web-Angebot bereitstellt, legt seine Änderungen offen.
- **Inhalte** (Quest-Texte in `game/content`, Bilder, `material/`, `docs/`): CC BY-NC-SA 4.0
  (https://creativecommons.org/licenses/by-nc-sa/4.0/deed.de). Bei Fremdmaterial gilt dessen Lizenz („Nach: …“).
