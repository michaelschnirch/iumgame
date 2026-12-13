// Orte der Insel. Reines Datenobjekt: Texte hier ändern, ohne Programmcode anzufassen.
// short: kurzes Schild auf der Karte (der volle Name steht in der Ortsansicht).
// status: "play" = spielbar, "soon" = sichtbar, aber noch nicht gebaut, "locked" = gesperrt.
window.BITANIA = window.BITANIA || {};
window.BITANIA.places = [
  { id: "e1", short: "Hafen", n: 1, island: 5, x: 160, y: 440, name: "Hafen und Inseltor", unit: "Mein digitaler Arbeitsplatz", status: "locked" },
  { id: "e2", short: "Suchturm", n: 2, island: 5, x: 235, y: 245, name: "Suchturm", unit: "Suchen, finden, prüfen", status: "locked" },
  { id: "e3", short: "Druckerei", n: 3, island: 5, x: 385, y: 190, name: "Druckerei Buchstabensalat", unit: "Texte verarbeiten und gestalten", status: "locked" },
  { id: "e4", short: "Markt", n: 4, island: 5, x: 430, y: 370, name: "Markt der tausend Angebote", unit: "Meine Medienwelt", status: "locked" },
  { id: "e5", short: "Plauderplatz", n: 5, island: 5, x: 300, y: 470, name: "Plauderplatz", unit: "Der Klassenchat", status: "locked" },
  { id: "e6", short: "Leuchtturm", n: 6, island: 6, x: 655, y: 180, name: "Leuchtturm und Hafenlager", unit: "Codes überall", status: "play" },
  { id: "e7", short: "Werkstatt", n: 7, island: 6, x: 790, y: 210, name: "Roboterwerkstatt", unit: "Erste Schritte in der Programmierung", status: "play" },
  { id: "e8", short: "Gerüchteküche", n: 8, island: 6, x: 885, y: 300, name: "Gerüchteküche", unit: "Wer steckt dahinter? und KI", status: "play" },
  { id: "e9", short: "Datenpost", n: 9, island: 6, x: 820, y: 435, name: "Datenpost", unit: "Internet und soziale Medien", status: "locked" },
  { id: "e10", short: "Festbühne", n: 10, island: 6, x: 670, y: 440, name: "Festbühne", unit: "Medienprojekt und Urheberrecht", status: "locked" }
];
