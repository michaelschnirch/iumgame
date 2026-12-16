// Ort E7 Roboterwerkstatt – Bildungsplan 3.1.3.1 (1)–(6).
// Pflicht-Quests 1–3: nur Anweisungen (schritt, links, rechts) und Schleife mit fester Anzahl, keine Verzweigungen.
// Quest 4 ist ein freiwilliger Bonus für Profis (optional: true, zählt nicht für den Stempel).
// Nur dort gibt es "falls … sonst" (Entscheidung Michael, 14.12.2026). Bedingungen: vorne/rechts/links frei.
// maps statt map: ein Programm steuert zwei Felder gleichzeitig. stopAtGoal: Robo hält an der Flagge an.
//
// Kartenzeichen: "#" Kiste/Wand, "." Boden, "S" Start, "Z" Ziel, "A"/"B"/"C" Antwortfelder (Quest 3).
// dir: Blickrichtung am Start: "N", "O", "S", "W".
// best: kürzeste Lösung in Blöcken (ein "wiederhole"-Block zählt 1, sein Inhalt zählt mit).
// solution: eine Musterlösung mit genau best Blöcken (für die Lösungsseite der Lehrkräfte und die Tests).
window.BITANIA = window.BITANIA || {};
window.BITANIA.e7 = {
  id: "e7",
  teaser: "Lena hat einen kleinen Roboter geschenkt bekommen. Er soll durch ein Labyrinth zum Ziel fahren. Doch der Roboter macht genau das, was sie sagt, und nicht das, was sie meint. Er knallt gegen die Wand. Und für den langen Gang muss Lena zwanzigmal „schritt“ schreiben. Das muss doch einfacher gehen!",
  merksatz: "Ein Algorithmus ist eine eindeutige Folge von Anweisungen, die Schritt für Schritt ausgeführt wird. Wiederholen sich Anweisungen, schreibt man sie mit „wiederhole n mal“ nur einmal auf.",
  quests: [
    {
      id: "e7-q1", type: "robot", title: "Präzise Befehle",
      intro: "Robo versteht nur drei Befehle: schritt, links und rechts. Bring ihn zur Flagge!",
      palette: ["schritt", "links", "rechts"],
      levels: [
        { map: ["#######", "#S...Z#", "#######"], dir: "O", best: 4, solution: [["schritt"], ["schritt"], ["schritt"], ["schritt"]],
          hint: "Zähle die Felder bis zur Flagge. Für jedes Feld braucht Robo einen „schritt“." },
        { map: ["#######", "#S..###", "###.###", "###..Z#", "#######"], dir: "O", best: 8, solution: [["schritt"], ["schritt"], ["rechts"], ["schritt"], ["schritt"], ["links"], ["schritt"], ["schritt"]],
          hint: "„rechts“ dreht Robo nur auf der Stelle. Danach muss er erst wieder einen Schritt machen." },
        { map: ["######", "#S...#", "####.#", "#Z...#", "######"], dir: "O", best: 10, solution: [["schritt"], ["schritt"], ["schritt"], ["rechts"], ["schritt"], ["schritt"], ["rechts"], ["schritt"], ["schritt"], ["schritt"]],
          hint: "Schau, wohin Robo blickt, bevor du drehst. Rechts und links sind von Robo aus gesehen!" }
      ]
    },
    {
      id: "e7-q2", type: "robot", title: "Der lange Gang",
      intro: "Jetzt gibt es einen neuen Befehl: „wiederhole n mal“. Was darin steht, macht Robo mehrmals. Schaffst du es mit wenigen Blöcken?",
      palette: ["schritt", "links", "rechts", "wiederhole"],
      levels: [
        { map: ["############", "#S........Z#", "############"], dir: "O", best: 2, solution: [["wiederhole", 9, [["schritt"]]]],
          hint: "Neun Schritte geradeaus. Lege „wiederhole“ ein, stelle die Zahl ein und packe einen „schritt“ hinein." },
        { map: ["#######", "#S.####", "##..###", "###..##", "####.Z#", "#######"], dir: "O", best: 6, solution: [["wiederhole", 3, [["schritt"], ["rechts"], ["schritt"], ["links"]]], ["schritt"]],
          hint: "Die Treppe hat ein Muster: schritt, rechts, schritt, links. Wie oft kommt es vor?" },
        { map: ["######", "#S...#", "#Z##.#", "#.##.#", "#....#", "######"], dir: "O", best: 7, solution: [["wiederhole", 3, [["schritt"], ["schritt"], ["schritt"], ["rechts"]]], ["schritt"], ["schritt"]],
          hint: "Drei Schritte, dann rechts drehen. Das wiederholt sich. Am Ende fehlt nur noch ein kurzes Stück." }
      ]
    },
    {
      id: "e7-q3", type: "predict", title: "Was macht dieses Programm?",
      intro: "Lena hat Programme geschrieben, aber nicht ausprobiert. Wo landet Robo? Erst überlegen, dann tippen!",
      items: [
        { map: ["#######", "#.....#", "#C.A..#", "#..B..#", "#.....#", "#S....#", "#######"], dir: "N",
          program: [["wiederhole", 3, [["schritt"]]], ["rechts"], ["schritt"], ["schritt"]],
          note: "Tipp: Fahre mit dem Finger auf dem Bildschirm mit." },
        { map: ["#######", "#S....#", "#.....#", "#..C..#", "#.....#", "#A...B#", "#######"], dir: "S", startOption: true,
          program: [["wiederhole", 4, [["schritt"], ["links"]]]],
          note: "Achtung, hier gibt es eine Überraschung." },
        { map: ["#######", "#.....#", "#B...C#", "#.....#", "#.....#", "#..S.A#", "#######"], dir: "N", flow: true,
          program: [["schritt"], ["wiederhole", 2, [["links"], ["schritt"], ["rechts"], ["schritt"]]]],
          note: "Dieses Programm ist als Flussdiagramm gezeichnet. Folge den Pfeilen." }
      ]
    },
    {
      id: "e7-q4", type: "robot", title: "Robo entscheidet selbst", optional: true, stopAtGoal: true, maxN: 20,
      intro: "Für Profis: Mit „falls … sonst“ prüft Robo, ob vor ihm frei ist, und entscheidet dann selbst. An der Flagge hält er von allein an.",
      palette: ["schritt", "links", "rechts", "wiederhole", "falls"],
      levels: [
        { map: ["#######", "#S....#", "#####.#", "#Z....#", "#######"], dir: "O", best: 4, solution: [["wiederhole", 12, [["falls", "vorne", [["schritt"]], [["rechts"]]]]]],
          hint: "Lege „falls“ in „wiederhole“. Ist vorne frei, macht Robo einen Schritt. Sonst dreht er sich nach rechts. Wie oft muss das passieren?" },
        { maps: [["########", "#S.....#", "######.#", "######Z#", "########"], ["######", "#S..##", "###.##", "###.##", "#Z..##", "######"]],
          dir: "O", best: 4, solution: [["wiederhole", 12, [["falls", "vorne", [["schritt"]], [["rechts"]]]]]],
          hint: "Ein Programm für beide Felder! Zähle nicht die Schritte, sondern lass Robo prüfen: Ist vorne frei? Nimm lieber eine große Zahl bei „wiederhole“." },
        { map: ["########", "#S..####", "###.####", "###...##", "#####.##", "#####.Z#", "########"], dir: "O", best: 6, solution: [["wiederhole", 16, [["falls", "vorne", [["schritt"]], [["falls", "rechts", [["rechts"]], [["links"]]]]]]]],
          hint: "Manchmal muss Robo rechts, manchmal links abbiegen. Lege in das „sonst“-Fach ein zweites „falls“: Ist rechts frei? Dann rechts, sonst links." }
      ]
    }
  ]
};
