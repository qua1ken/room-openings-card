# Tasks

## 1. Projektgerüst

- [x] 1.1 `package.json` (Version `0.0.1`, `happy-dom` als Entwicklungsabhängigkeit, Skript `test`), `.gitignore`, `LICENSE` (MIT, qua1ken) und `hacs.json` anlegen; `npm install` läuft durch
- [x] 1.2 Bestehende Karte als `dist/room-openings-card.js` übernehmen, Element und Klasse umbenennen; ein Test lädt die Datei und findet `room-openings-card` als registriertes Element

## 2. Anzeige

- [x] 2.1 Rendern in den Shadow Root, `title_size` als CSS-Variable; Test: zwei Karten mit verschiedener `title_size` behalten ihre Werte, außerhalb entstehen keine Styles
- [x] 2.2 Zustandstabelle für `binary_sensor` und `cover`; Tests für jeden Zustand aus der Spezifikation, fehlende Entität und Rahmenfarbe
- [x] 2.3 Namen aus der Entität als Ersatz, englische Konfigurationsfehler; Tests für alle Szenarien zu Konfiguration, Anordnung und Namen
- [x] 2.4 Deutsche und englische Texte für Zustand und Dauer; Tests für `de`, `de-CH`, `en`, `fr` und die Dauergrenzen (unter 1 Minute, Minuten, Stunden, Tage)
- [x] 2.5 Nur bei relevanten Änderungen rendern; Tests: fremde Zustandsänderung rendert nicht, eigene schon, Timer aktualisiert die Dauer und endet beim Entfernen der Karte
- [x] 2.6 Tests für Detaildialog, Beschriftung für Screenreader sowie eigene Farben und Icons

## 3. Editor und Vorschau

- [x] 3.1 `getStubConfig` mit Auswahl nach Geräteklasse; Tests für Fenster, Tür, Garagentor (`binary_sensor` und `cover`) und ohne passende Entität
- [x] 3.2 Eintrag in der Kartenauswahl mit Name, Beschreibung, Vorschau und Dokumentationslink; Test prüft den Eintrag
- [x] 3.3 `getConfigForm` mit allen Einstellungen, deutschen und englischen Beschriftungen und Ablehnung der Kurzform; Tests für Schema, Beschriftungen und `assertConfig`

## 4. Test in Home Assistant

- [x] 4.1 Karte in Home Assistant einbinden (über den Marketplace); der User bestätigt Aussehen und Umstieg bestehender Karten. Ein Garagentor als `cover` konnte der User nicht testen; mit seinem Einverständnis nur durch automatische Tests geprüft
- [x] 4.2 Editor in Home Assistant prüfen (hinzufügen, ändern, entfernen, übrige Einstellungen bleiben); bei Problemen `getConfigElement` umsetzen, bis der User die Szenarien aus `card-editor` bestätigt

## 5. Repository

- [x] 5.1 `README.md` (Englisch) und `README.de.md` mit Screenshot, Installation über den Marketplace, allen Optionen, Beispielen und Hinweis zur Dauer; jedes YAML-Beispiel wird im Test von der Karte akzeptiert
- [x] 5.2 Workflows für Tests, HACS-Prüfung (`category: plugin`) und Release nach dem Vorbild von Dashboard Sync; YAML ist gültig und die Versionslogik mit `0.0.1` und `0.1.0` lokal geprüft
- [x] 5.3 Dateien und Git-Verlauf auf private Daten prüfen (Hostname, Name, E-Mail, eigene Entitäten); Suche ergibt keine Treffer

## Workflow follow-up

- Der User legt das leere GitHub-Repository `qua1ken/room-openings-card` an und hinterlegt einen Deploy Key.
- Nach Freigabe durch den User: pushen, Beschreibung und Topics setzen, Vorabversion `0.0.1` über den Marketplace testen.
- Change archivieren; Release `0.1.0` erst nach ausdrücklicher Freigabe.
