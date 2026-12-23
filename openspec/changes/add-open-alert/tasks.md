# Tasks

## 1. Hinweis

- [x] 1.1 Karte `room-openings-alert` mit Konfigurationsprüfung, Hinweis und Ausblenden; Tests für Vorgaben, Fehlermeldungen, Erscheinen nach Ablauf, Verschwinden, nicht verfügbare Sensoren und Bearbeitungsmodus bestehen
- [x] 1.2 Texte deutsch und englisch, Klick öffnet Details; Tests bestehen

## 2. Ton

- [x] 2.1 Warnton mit Wiederholung und gemeinsamem Stand über Seiten hinweg; Tests mit gestellter Uhr für 15/20/25 Minuten, zweites Fenster, erneutes Öffnen, Seitenwechsel, Vorgaben und Einstellungen je Öffnung bestehen
- [x] 2.2 Gesperrter Ton und unsichtbares Dashboard; Tests für Hinweistext und nachgeholten Ton bestehen
- [x] 2.3 Quittieren mit Speicherung auf dem Gerät; Tests für ausbleibenden Ton, Seitenwechsel, Neuladen, weiteres Fenster und erneutes Öffnen bestehen

## 3. Editor und Dokumentation

- [x] 3.1 Kartenauswahl, Startkonfiguration und Editor der Warnkarte; Tests bestehen
- [x] 3.2 Beide READMEs um Warnkarte, Optionen und Grenzen des Tons ergänzen; jede Option steht in beiden Tabellen

## 4. Gesamtprüfung

- [x] 4.1 In einer Home-Assistant-Testinstanz: Karte ist unsichtbar in Raster- und Abschnittsansicht aktiv, Hinweis erscheint; durch Screenshots belegt
- [x] 4.2 Version 0.1.1 und Release Notes vorbereiten; `npm test` besteht

## Workflow follow-up

- Release Notes zeigen und nach Freigabe 0.1.1 als Vorabversion veröffentlichen
- Warnkarte auf allen vier Seiten des Dashboards „Erdgeschoss“ einbauen
- Ton auf iPad und Handy vom Benutzer testen lassen, danach archivieren und 0.2.0 veröffentlichen
