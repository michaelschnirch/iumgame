# Spiel (Prototyp)

`index.html` im Browser öffnen genügt, kein Server und kein Build nötig.
Für Tests mit lokalem Webserver: `python3 -m http.server` in diesem Ordner, dann http://localhost:8000.

- `content/` – Spielinhalte als reine Datenobjekte (Orte, Levels, Texte, Hinweise). Hier Texte ändern.
- `js/robot.js` – Robo-Engine für E7 (Karte lesen, Programm mit `wiederhole` und `falls` ausführen, zeichnen)
- `js/codes.js` – Codes für E6 (Morse, Braille, Code 39) und Quest-Typ `codes`
- `js/feed.js` – Quest-Typen `assign` (einordnen) und `spot` (Fehler finden) für E8 und E9
- `js/stage.js` – Quest-Typen `build` (Quellenangabe bauen) und `pick` (passendes Plakat wählen) für E10
- `js/west.js` – Quest-Typen der Westinsel (Klasse 5): `search` (Suchmaschinen-Index, E2), `format` (Text gestalten, E3), `chat` (Klassenchat, E5)
- `js/west2.js` – weitere Westinsel-Typen: `tresor` (E1), `lupe` (E2), `fehler` (E3), `trail` (E4), `rewrite` (E5)
- `loesungen.html`, `js/solutions.js` – Lösungsseite für Lehrkräfte, aus den Inhalten erzeugt. Im Spiel zeigt der Knopf „Lösung“ im Server-Betrieb nur bei Lehrkräften; ohne Server schaltet man ihn auf der Lösungsseite ein
- `assets/west/` – Comic-Bilder der Westinsel (fal.ai FLUX dev)
- `js/net.js` – Quest-Typ `route` für E9: Datenpaket über Router schicken, kaputte Router umgehen
- `js/app.js` – Ablauf: Anmeldung, Inselkarte, Ort, Quests, Spielstand
- `css/bitania.css` – Gestaltung im IuM-Branding
- `assets/lena/` – Lena-Posen (verkleinert aus `material/branding/Lena/`)
- `assets/karte.webp` – gemalte Inselkarte (Datei 2048 x 1152 für scharfe Darstellung, mit ElevenLabs gpt-image-2.5 erzeugt). Die Orte liegen in `content/places.js` als `x`, `y`, `r` in Koordinaten 1024 x 576 (halbe Pixelgröße). Ein neues Bild im selben 16:9-Format kann die Datei ersetzen; danach die Koordinaten prüfen.

Spielstand im Prototyp: nur im Browser (`localStorage`, Schlüssel `bitania.v1`).
Die IServ-Anmeldung kommt mit dem Spielserver (Auftrag 04).

## Neues Level für die Roboterwerkstatt

In `content/e7.js` ein Objekt in `levels` ergänzen:

```js
{ map: ["#######", "#S...Z#", "#######"], dir: "O", best: 4, hint: "…" }
```

`#` Kiste, `.` Boden, `S` Start, `Z` Ziel; `dir` = Startrichtung N/O/S/W;
`best` = kürzeste Lösung in Blöcken.
