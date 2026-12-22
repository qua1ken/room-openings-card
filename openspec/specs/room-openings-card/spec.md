# room-openings-card Specification

## Purpose

Zeigt auf einen Blick, welche Fenster, Türen und Garagentore eines Raums offen, geschlossen oder nicht verfügbar sind und wie lange sie schon offen stehen.

## Requirements

### Requirement: Konfiguration der Öffnungen
Die Karte SHALL einen `name` sowie mindestens ein Element unter `windows`, `doors` oder `garage` verlangen. Jeder dieser Schlüssel MUST ein einzelnes Element oder eine Liste annehmen, und jedes Element MUST eine `entity` haben. Ungültige Konfigurationen MUST mit einer verständlichen Meldung abgelehnt werden.

#### Scenario: Einzelnes Element ohne Liste
- **WHEN** `windows` ein einzelnes Element mit `entity` enthält
- **THEN** zeigt die Karte dieses Fenster an

#### Scenario: Keine Öffnung angegeben
- **WHEN** weder `windows` noch `doors` noch `garage` ein Element enthalten
- **THEN** wird die Konfiguration mit einer Meldung abgelehnt, die die drei Schlüssel nennt

#### Scenario: Element ohne Entität
- **WHEN** einem Element die `entity` fehlt
- **THEN** wird die Konfiguration mit einer Meldung abgelehnt, die `entity` nennt

### Requirement: Darstellung nach Anzahl der Elemente
Die Karte SHALL bei genau einem Element eine kompakte Zeile mit dem Namen der Karte zeigen. Bei mehreren Elementen SHALL sie den Namen als Titel und darunter alle Elemente nebeneinander zeigen, in der Reihenfolge Fenster, Türen, Garage.

#### Scenario: Ein Element
- **WHEN** nur ein Fenster konfiguriert ist
- **THEN** erscheint eine kompakte Zeile mit dem `name` der Karte

#### Scenario: Mehrere Elemente
- **WHEN** eine Tür und zwei Fenster konfiguriert sind
- **THEN** erscheinen unter dem Titel zuerst die beiden Fenster und dann die Tür

### Requirement: Namen der Elemente
Bei mehreren Elementen SHALL die Karte den `name` des Elements anzeigen und ohne diesen den Anzeigenamen der Entität. Ist auch dieser nicht bekannt, SHALL sie die Entitäts-ID anzeigen.

#### Scenario: Name fehlt
- **WHEN** ein Element keinen `name` hat und seine Entität „Küche links“ heißt
- **THEN** zeigt die Karte „Küche links“

#### Scenario: Entität unbekannt
- **WHEN** ein Element keinen `name` hat und seine Entität nicht existiert
- **THEN** zeigt die Karte die Entitäts-ID

### Requirement: Zustände der Öffnungen
Die Karte SHALL `on`, `open`, `opening` und `closing` als offen und `off` und `closed` als geschlossen anzeigen. Jeder andere Zustand und eine fehlende Entität SHALL als nicht verfügbar gelten. Das MUST für alle Elementarten gleich gelten.

#### Scenario: Garagentor als Cover
- **WHEN** ein Garagentor eine `cover`-Entität mit dem Zustand `closed` ist
- **THEN** wird es als geschlossen angezeigt

#### Scenario: Garagentor bewegt sich
- **WHEN** ein `cover` den Zustand `opening` oder `closing` hat
- **THEN** wird es als offen angezeigt

#### Scenario: Entität nicht verfügbar
- **WHEN** eine Entität `unavailable` oder `unknown` ist oder nicht existiert
- **THEN** wird das Element als nicht verfügbar angezeigt

### Requirement: Farben und Icons
Die Karte SHALL jedes Element je nach Zustand und Art mit eigener Farbe und eigenem Icon zeigen. `open_color`, `closed_color` und `unavailable_color` der Karte sowie `open_icon`, `closed_icon` und `unavailable_icon` eines Elements SHALL die Vorgaben ersetzen.

#### Scenario: Vorgaben
- **WHEN** ein Fenster offen ist und keine Farben oder Icons konfiguriert sind
- **THEN** erscheint es in der Fehlerfarbe des Themes mit dem Icon eines offenen Fensters

#### Scenario: Eigenes Icon
- **WHEN** ein Element `open_icon` hat und offen ist
- **THEN** wird dieses Icon angezeigt

### Requirement: Gesamtzustand des Raums
Der Rahmen der Karte SHALL die Farbe für offen haben, sobald ein Element offen ist, und die Farbe für geschlossen nur, wenn alle Elemente geschlossen sind. Sonst SHALL er die Farbe für nicht verfügbar haben.

#### Scenario: Ein Fenster offen, eines nicht verfügbar
- **WHEN** ein Element offen und ein anderes nicht verfügbar ist
- **THEN** hat der Rahmen die Farbe für offen

#### Scenario: Rest geschlossen, eines nicht verfügbar
- **WHEN** ein Element nicht verfügbar ist und alle anderen geschlossen sind
- **THEN** hat der Rahmen die Farbe für nicht verfügbar

### Requirement: Dauer seit dem Öffnen
Die Karte SHALL bei offenen Elementen anzeigen, wie lange der aktuelle Zustand besteht, und die Angabe ohne Zutun mindestens jede Minute aktualisieren. Bei geschlossenen und nicht verfügbaren Elementen SHALL keine Dauer erscheinen.

#### Scenario: Unter einer Stunde
- **WHEN** ein Fenster seit 12 Minuten offen ist und die Sprache Deutsch ist
- **THEN** zeigt die Karte „seit 12 Min.“

#### Scenario: Über einen Tag
- **WHEN** ein Fenster seit 26 Stunden offen ist und die Sprache Deutsch ist
- **THEN** zeigt die Karte „seit 1 T. 2 Std.“

#### Scenario: Geschlossen
- **WHEN** ein Fenster geschlossen ist
- **THEN** zeigt die Karte keine Dauer

### Requirement: Sprache
Die Karte SHALL ihre Texte auf Deutsch zeigen, wenn der Benutzer in Home Assistant eine deutsche Sprache eingestellt hat, und sonst auf Englisch. Konfigurationsfehler SHALL sie auf Englisch melden.

#### Scenario: Deutsch
- **WHEN** die Sprache `de` oder `de-CH` ist
- **THEN** sind Zustände und Dauer deutsch

#### Scenario: Nicht unterstützte Sprache
- **WHEN** die Sprache `fr` ist
- **THEN** sind Zustände und Dauer englisch

### Requirement: Details und Barrierefreiheit
Jedes Element SHALL per Klick und Tastatur den Detaildialog seiner Entität öffnen. Es MUST für Screenreader Name, Zustand und gegebenenfalls Dauer nennen.

#### Scenario: Klick
- **WHEN** der Benutzer auf ein Element klickt
- **THEN** öffnet Home Assistant den Detaildialog dieser Entität

#### Scenario: Screenreader
- **WHEN** ein Fenster „Links“ seit 5 Minuten offen und die Sprache Deutsch ist
- **THEN** lautet seine Beschriftung „Links: offen seit 5 Min.“

### Requirement: Unabhängigkeit mehrerer Karten
Die Gestaltung einer Karte SHALL weder andere Karten noch andere Teile des Dashboards beeinflussen.

#### Scenario: Unterschiedliche Titelgrößen
- **WHEN** zwei Karten in derselben Ansicht verschiedene `title_size` haben
- **THEN** zeigt jede Karte ihre eigene Titelgröße
