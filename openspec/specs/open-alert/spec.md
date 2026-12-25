# open-alert Specification

## Purpose

Macht auf dem Gerät, auf dem das Dashboard gerade zu sehen ist, mit Hinweis und Ton auf Fenster, Türen und Garagentore aufmerksam, die zu lange offen stehen.

## Requirements

### Requirement: Konfiguration der Warnung
Die Warnkarte SHALL mindestens ein Element unter `windows`, `doors` oder `garage` verlangen, in derselben Schreibweise wie die Raumkarte. `alert_after` und `repeat_after` SHALL Minuten angeben, ohne Angabe 15 und 5. Beide MUST Zahlen größer als 0 sein. Ungültige Konfigurationen MUST mit einer verständlichen Meldung abgelehnt werden.

#### Scenario: Ungültige Zeit
- **WHEN** `alert_after` 0 ist
- **THEN** wird die Konfiguration mit einer Meldung abgelehnt, die `alert_after` nennt

### Requirement: Einstellungen für Karte und Öffnung
`sound` und `repeat` SHALL Ton und Wiederholung einschalten und ohne Angabe ausgeschaltet sein. Sie und die Zeiten `alert_after` und `repeat_after` SHALL für die Karte und für einzelne Öffnungen gelten; die Angabe bei der Öffnung MUST Vorrang haben.

#### Scenario: Nur Fenster angegeben
- **WHEN** die Karte nur ein Fenster mit `entity` enthält
- **THEN** erscheint der Hinweis nach 15 Minuten und es erklingt kein Ton

#### Scenario: Ton nur für ein Fenster
- **WHEN** nur beim Fenster „Bad“ `sound` eingeschaltet ist
- **THEN** erklingt der Ton für „Bad“, aber für keine andere Öffnung

#### Scenario: Ausnahme von der Karte
- **WHEN** `sound` für die Karte ein- und bei der Tür „Flur“ ausgeschaltet ist
- **THEN** erklingt der Ton für alle Öffnungen außer „Flur“

#### Scenario: Eigene Zeit
- **WHEN** beim Fenster „Bad“ `alert_after` 30 ist und die Karte keine Zeit angibt
- **THEN** wird „Bad“ nach 30 Minuten gemeldet und jede andere Öffnung nach 15

### Requirement: Hinweis
Die Karte SHALL jede Öffnung, die mindestens die für sie geltenden `alert_after` Minuten ununterbrochen offen ist, mit Name und Dauer anzeigen. Gibt es keine solche Öffnung, SHALL die Karte unsichtbar sein und keinen Platz belegen. Im Bearbeitungsmodus SHALL sie immer sichtbar sein. Ein Klick auf eine Öffnung SHALL deren Detaildialog öffnen.

#### Scenario: Zeit erreicht
- **WHEN** das Fenster „Bad“ seit 15 Minuten offen und die Sprache Deutsch ist
- **THEN** erscheint ohne Zutun ein Hinweis mit „Bad“ und „seit 15 Min.“

#### Scenario: Fenster geschlossen
- **WHEN** die einzige gemeldete Öffnung geschlossen wird
- **THEN** verschwindet der Hinweis

#### Scenario: Nicht verfügbar
- **WHEN** der Sensor einer Öffnung nicht verfügbar ist
- **THEN** wird sie nicht gemeldet

### Requirement: Warnton
Erreicht eine Öffnung mit eingeschaltetem `sound` ihre Zeit `alert_after`, SHALL ein Ton erklingen, solange das Dashboard sichtbar ist. Nur mit eingeschaltetem `repeat` SHALL er sich alle `repeat_after` Minuten wiederholen, solange sie offen und nicht quittiert ist. Werden mehrere Öffnungen gleichzeitig fällig, SHALL nur ein Ton erklingen. Während das Dashboard bearbeitet wird, SHALL kein Ton erklingen.

#### Scenario: Wiederholung
- **WHEN** ein Fenster mit `sound`, `repeat` und den Standardzeiten 25 Minuten offen bleibt und nicht quittiert wird
- **THEN** erklingt der Ton nach 15, 20 und 25 Minuten

#### Scenario: Ohne Wiederholung
- **WHEN** nur `sound` eingeschaltet ist und das Fenster offen bleibt
- **THEN** erklingt der Ton genau einmal

#### Scenario: Zweites Fenster
- **WHEN** ein zweites Fenster die Zeit erreicht, während das erste schon gemeldet ist
- **THEN** erklingt für das zweite Fenster ein eigener Ton

#### Scenario: Geschlossen und wieder geöffnet
- **WHEN** ein gemeldetes Fenster geschlossen und wieder geöffnet wird
- **THEN** beginnt die Zeit von vorn

#### Scenario: Dashboard nicht sichtbar
- **WHEN** die Zeit erreicht wird, während das Dashboard im Hintergrund ist
- **THEN** erklingt der Ton erst, wenn es wieder sichtbar ist, und nur einmal

### Requirement: Quittieren
Ist eine gemeldete Öffnung mit eingeschaltetem Ton nicht quittiert, SHALL der Hinweis einen Knopf haben, der alle gerade gemeldeten Öffnungen quittiert. Für eine quittierte Öffnung MUST kein Ton mehr erklingen, auf keiner Seite und auch nicht nach dem Neuladen, bis sie geschlossen und wieder geöffnet wird. Der Hinweis SHALL sie weiter anzeigen, als quittiert erkennbar. Das Quittieren SHALL nur für das Gerät gelten, auf dem es geschieht.

#### Scenario: Quittiert
- **WHEN** der Benutzer die Warnung für „Bad“ quittiert und das Fenster offen bleibt
- **THEN** erklingt für „Bad“ kein weiterer Ton, der Hinweis bleibt aber sichtbar

#### Scenario: Weiteres Fenster nach dem Quittieren
- **WHEN** danach ein anderes Fenster die Zeit erreicht
- **THEN** erklingt dafür der Ton und der Knopf erscheint wieder

#### Scenario: Erneut geöffnet
- **WHEN** ein quittiertes Fenster geschlossen und wieder geöffnet wird und erneut zu lange offen ist
- **THEN** wird wieder gewarnt

### Requirement: Ton auf allen Seiten
Enthalten mehrere Seiten eines Dashboards die Karte, SHALL der Ton auf jeder dieser Seiten erklingen. Ein Seitenwechsel MUST NOT einen zusätzlichen Ton auslösen oder den Abstand der Wiederholung neu beginnen.

#### Scenario: Seitenwechsel zwischen zwei Tönen
- **WHEN** die Wiederholung eingeschaltet ist, der Ton auf der Startseite erklang und der Benutzer eine Minute später auf eine andere Seite mit der Karte wechselt
- **THEN** erklingt der nächste Ton dort nach weiteren 4 Minuten

### Requirement: Vom Browser gesperrter Ton
Lässt der Browser Ton erst nach einer Berührung zu, SHALL der Hinweis darauf aufmerksam machen. Nach der nächsten Berührung SHALL ein ausstehender Ton erklingen und der Zusatz verschwinden.

#### Scenario: Nach dem Neuladen
- **WHEN** ein Fenster gemeldet wird und der Browser den Ton sperrt
- **THEN** zeigt der Hinweis, dass eine Berührung den Ton einschaltet
- **AND** erklingt der Ton nach der Berührung

### Requirement: Sprache der Warnung
Die Texte der Karte SHALL bei deutscher Sprache in Home Assistant deutsch und sonst englisch sein.

#### Scenario: Englisch
- **WHEN** die Sprache `fr` ist
- **THEN** ist der Hinweis englisch
