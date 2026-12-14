// Orte der Insel. Reines Datenobjekt: Texte hier ändern, ohne Programmcode anzufassen.
// x, y, r: Mitte und Radius des Gebäudes im Kartenbild (assets/karte.webp, Koordinaten 1024 x 576).
// short: kurzes Schild auf der Karte (der volle Name steht in der Ortsansicht).
// status: "play" = spielbar, "soon" = sichtbar, aber noch nicht gebaut, "locked" = gesperrt.
window.BITANIA = window.BITANIA || {};
window.BITANIA.places = [
  { id: "e1", short: "Hafen", n: 1, island: 5, x: 135, y: 345, r: 50, name: "Hafen und Inseltor", unit: "Mein digitaler Arbeitsplatz", status: "locked" },
  { id: "e2", short: "Suchturm", n: 2, island: 5, x: 155, y: 55, r: 42, name: "Suchturm", unit: "Suchen, finden, prüfen", status: "locked" },
  { id: "e3", short: "Druckerei", n: 3, island: 5, x: 395, y: 215, r: 45, name: "Druckerei Buchstabensalat", unit: "Texte verarbeiten und gestalten", status: "locked" },
  { id: "e4", short: "Markt", n: 4, island: 5, x: 380, y: 320, r: 50, name: "Markt der tausend Angebote", unit: "Meine Medienwelt", status: "locked" },
  { id: "e5", short: "Plauderplatz", n: 5, island: 5, x: 278, y: 225, r: 40, name: "Plauderplatz", unit: "Der Klassenchat", status: "locked" },
  { id: "e6", short: "Leuchtturm", n: 6, island: 6, x: 688, y: 75, r: 50, name: "Leuchtturm und Hafenlager", unit: "Codes überall", status: "play" },
  { id: "e7", short: "Werkstatt", n: 7, island: 6, x: 850, y: 170, r: 48, name: "Roboterwerkstatt", unit: "Erste Schritte in der Programmierung", status: "play" },
  { id: "e8", short: "Gerüchteküche", n: 8, island: 6, x: 900, y: 282, r: 42, name: "Gerüchteküche", unit: "Wer steckt dahinter? und KI", status: "play" },
  { id: "e9", short: "Datenpost", n: 9, island: 6, x: 745, y: 320, r: 48, name: "Datenpost", unit: "Internet und soziale Medien", status: "locked" },
  { id: "e10", short: "Festbühne", n: 10, island: 6, x: 905, y: 398, r: 52, name: "Festbühne", unit: "Medienprojekt und Urheberrecht", status: "locked" }
];
