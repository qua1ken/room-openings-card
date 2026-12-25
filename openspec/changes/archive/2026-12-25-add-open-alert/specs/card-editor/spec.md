# Spec Delta

## ADDED Requirements

### Requirement: Warnkarte im Editor
Die Warnkarte SHALL in der Kartenauswahl mit Name, Beschreibung, Vorschau und Link zur Dokumentation erscheinen. Ihr Editor SHALL alle Einstellungen ohne YAML anbieten, für die Öffnungen auf dieselbe Weise wie bei der Raumkarte.

#### Scenario: Warnkarte hinzufügen
- **WHEN** der Benutzer eine Karte hinzufügt und nach „Room Openings“ sucht
- **THEN** erscheinen die Raumkarte und die Warnkarte

#### Scenario: Zeiten einstellen
- **WHEN** der Benutzer im Editor „Warnen nach“ auf 10 Minuten stellt
- **THEN** enthält die gespeicherte Konfiguration `alert_after: 10`
