# Bitania 3D (Entwurf)

Optionale, begehbare 3D-Ansicht der Inselkarte. Die Quests bleiben in der 2D-Oberfläche:
„Hineingehen“ öffnet `../index.html#e6` usw. Am bestehenden Spiel ändert dieser Ordner nichts.

- Öffnen: `game/3d/index.html` über einen Webserver (z. B. `python3 -m http.server` im Ordner `game/`,
  dann http://localhost:8000/3d/). Direkt per Doppelklick (file://) blockiert der Browser die Lena-Bilder.
- Daten: liest `content/places.js` (Orte, Status) und den Spielstand `bitania.v1` nur lesend.
- Bedienung: auf die Insel tippen = Lena läuft hin; ziehen = Kamera drehen; Mausrad/zwei Finger = Zoom;
  Pfeiltasten/WASD; Ortsliste unten (auch für Tastatur und Bildschirmleser).
- Leistung: Low-Poly, keine Schatten, Bäume als Instanzen, höchstens 1,5-fache Pixeldichte.
  `Sparmodus` (oder `?q=low`): halbe Auflösung, max. 30 Bilder/s, Wellen aus. Schaltet sich selbst ein,
  wenn es länger unter 24 Bildern/s läuft. `?fps` zeigt die Bildrate.
- Ohne WebGL erscheint ein Hinweis mit Link zur 2D-Karte.
- `vendor/` – gekürzter three.js-Build (MIT), Anleitung in `vendor/README.md`.
