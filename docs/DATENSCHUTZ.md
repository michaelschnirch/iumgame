# Datenschutz und Löschkonzept

Stand: 14.12.2026. Gilt für den Spielserver in `server/`. Verantwortlich im Sinne der DSGVO ist die
**Schule**, die das Spiel einsetzt. Betreibt ein anderer (z. B. KMZ oder Schulträger) den Server,
braucht es einen Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO). Die schulische
Datenschutzbeauftragte bzw. der Datenschutzbeauftragte sollte vor dem Einsatz draufschauen.

Dieses Dokument ist eine technische Grundlage, keine Rechtsberatung.

## Welche Daten verarbeitet werden

| Daten | Woher | Wozu | Gespeichert |
|---|---|---|---|
| Kennung des IServ-Kontos | IServ (`iserv:uuid`) | Spielstand dem richtigen Kind zuordnen | nur als nicht umkehrbarer Prüfwert (SHA-256 aus IServ-Adresse und Kennung) |
| Vorname | IServ (`given_name`, sonst erstes Wort von `name`) | Anzeige im Spiel und in der Lehrkräfte-Ansicht | ja |
| Nachname, E-Mail, Benutzername | IServ | – | **nein**, wird verworfen |
| Gruppen (Schlüssel und Name) | IServ (`iserv:groups`) | Lehrkraft sieht nur Kinder ihrer eigenen Gruppen | ja, wie beim letzten Login |
| Rolle Lehrkraft ja/nein | IServ (`iserv:roles`) | Zugang zur Lehrkräfte-Ansicht | ja (nur ja/nein) |
| Zeitpunkt der letzten Anmeldung | Server | Löschfrist | ja |
| Gelöste Quests mit Sternen (0–3) und Zeitpunkt | Spiel | Fortschritt, Lehrkräfte-Ansicht | ja |
| Freigeschaltete Orte je Klasse | Lehrkraft | Unterricht steuern | ja |

**Nicht** gespeichert: Texte von Kindern (das Spiel hat keine Freitextfelder und keinen Chat),
falsche Antworten, Klickverläufe, Spielzeiten, Geräteinformationen. Es gibt kein Tracking,
keine Werbung und keine Inhalte von fremden Servern (Schriften, Bilder, Skripte liegen alle auf
dem Spielserver).

**Cookie:** nur ein technisch notwendiges Sitzungs-Cookie für die Anmeldung.

**Server-Protokolle:** Der Webserver schreibt Fehlermeldungen ins Docker-Protokoll. Ein
Zugriffsprotokoll mit IP-Adressen ist in der Standardeinstellung nicht eingeschaltet.

**Ohne Server** (Vorschau, Datei im Browser): Spielstand und gewählter Spielname liegen nur im
Browser des Geräts (`localStorage`), nichts wird übertragen.

## Wer was sieht

- Ein Kind sieht nur den eigenen Spielstand.
- Eine Lehrkraft sieht Vorname und Sterne der Kinder **nur in Gruppen, in denen sie selbst Mitglied ist**.
- Es gibt keine Rangliste und keinen Vergleich zwischen Kindern im Spiel.

## Löschkonzept

| Was | Wann | Wie |
|---|---|---|
| Alle Kinder mit Spielständen, alle Klassen-Einstellungen | **am Ende jedes Schuljahres** (Sommerferien) | `bin/console app:cleanup --all-children` |
| Konten (auch Lehrkräfte) ohne Anmeldung | nach **365 Tagen** (einstellbar: `APP_RETENTION_DAYS`) | automatisch jede Nacht: `bin/console app:cleanup` |
| Eine ganze Klasse | wenn die Klasse das Spiel nicht mehr nutzt | `bin/console app:cleanup --group=<Gruppenschlüssel>` |
| Ein einzelnes Kind | auf Wunsch (Widerspruch, Auskunft mit Löschung) | `bin/console app:cleanup --group=<Gruppenschlüssel> --name=<Vorname>` |
| Datensicherungen | nach **14 Tagen** | `backup.sh` löscht ältere Dateien selbst |

Jeder Befehl kann mit `--dry-run` zuerst zeigen, wie viel er löschen würde. Mit dem Konto
werden immer auch alle Spielstände gelöscht. Gibt es zwei Kinder mit gleichem Vornamen in einer
Gruppe, löscht `--name` nichts und meldet das (dann die ganze Gruppe oder per Datenbank).

Der Gruppenschlüssel ist bei IServ der Account-Name der Gruppe (z. B. `klasse.6a`), wie ihn die IServ-Gruppenverwaltung zeigt.
Befehle laufen auf dem Server mit `docker compose exec php …` (siehe [BETRIEB.md](BETRIEB.md)).

Meldet sich ein gelöschtes Kind wieder an, beginnt es mit leerem Spielstand.

## Rechte der Betroffenen

Auskunft: Die Lehrkräfte-Ansicht zeigt alle gespeicherten Spielstände eines Kindes. Weitere Daten
als die oben genannten gibt es nicht. Löschung: siehe Löschkonzept. Ansprechpartner ist die Schule.
