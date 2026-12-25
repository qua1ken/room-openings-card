# card-editor Specification

## Purpose

Erlaubt es, die Karte im Dashboard-Editor von Home Assistant ohne YAML auszuwählen, in der Vorschau zu sehen und zu konfigurieren.

## Requirements

### Requirement: Kartenauswahl
Die Karte SHALL in der Kartenauswahl von Home Assistant mit Name, Beschreibung, Vorschau und einem Link zur Dokumentation erscheinen.

#### Scenario: Karte hinzufügen
- **WHEN** der Benutzer eine Karte hinzufügt und nach „Room Openings“ sucht
- **THEN** erscheint die Karte mit Beschreibung und Vorschau

### Requirement: Vorschau mit vorhandenen Entitäten
Die Startkonfiguration SHALL eine vorhandene Entität verwenden, deren Geräteklasse zu Fenster, Tür oder Garagentor passt, und sie der passenden Elementart zuordnen. Gibt es keine, SHALL die Startkonfiguration trotzdem gültig sein.

#### Scenario: Türsensor vorhanden
- **WHEN** die einzige passende Entität ein `binary_sensor` mit der Geräteklasse `door` ist
- **THEN** enthält die Startkonfiguration diese Entität unter `doors`

#### Scenario: Keine passende Entität
- **WHEN** es keine passende Entität gibt
- **THEN** zeigt die Vorschau ein nicht verfügbares Fenster und keinen Fehler

### Requirement: Visuelle Konfiguration
Der Editor SHALL alle Einstellungen der Karte und ihrer Elemente ohne YAML anbieten. Elemente SHALL hinzugefügt, geändert und entfernt werden können. Die Auswahl der Entität MUST auf `binary_sensor` und `cover` begrenzt sein.

#### Scenario: Fenster hinzufügen
- **WHEN** der Benutzer im Editor ein Fenster mit einer Entität hinzufügt
- **THEN** zeigt die Vorschau das Fenster und die gespeicherte Konfiguration enthält es unter `windows`

#### Scenario: Vorhandene Einstellungen bleiben
- **WHEN** der Benutzer nur den Namen der Karte ändert
- **THEN** bleiben alle anderen Einstellungen unverändert

### Requirement: Einzelne Elemente ohne Liste im Editor
Ist ein Schlüssel als einzelnes Element statt als Liste konfiguriert, SHALL der Editor dessen Einstellungen nicht verlieren und auf den YAML-Editor verweisen.

#### Scenario: Kurzform
- **WHEN** eine Karte mit `windows` als einzelnem Element im Editor geöffnet wird
- **THEN** erscheint der YAML-Editor mit einem Hinweis, dass der visuelle Editor eine Liste braucht

### Requirement: Sprache des Editors
Die Beschriftungen des Editors SHALL auf Deutsch erscheinen, wenn Home Assistant auf Deutsch eingestellt ist, und sonst auf Englisch.

#### Scenario: Deutscher Editor
- **WHEN** Home Assistant auf Deutsch eingestellt ist
- **THEN** heißt das Feld für `windows` „Fenster“

### Requirement: Warnkarte im Editor
Die Warnkarte SHALL in der Kartenauswahl mit Name, Beschreibung, Vorschau und Link zur Dokumentation erscheinen. Ihr Editor SHALL alle Einstellungen ohne YAML anbieten, für die Öffnungen auf dieselbe Weise wie bei der Raumkarte.

#### Scenario: Warnkarte hinzufügen
- **WHEN** der Benutzer eine Karte hinzufügt und nach „Room Openings“ sucht
- **THEN** erscheinen die Raumkarte und die Warnkarte

#### Scenario: Zeiten einstellen
- **WHEN** der Benutzer im Editor „Warnen nach“ auf 10 Minuten stellt
- **THEN** enthält die gespeicherte Konfiguration `alert_after: 10`
