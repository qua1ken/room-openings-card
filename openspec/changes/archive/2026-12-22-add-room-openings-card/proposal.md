# Proposal

## Why

Die private Karte `raum-fenster-card` zeigt Fenster, Türen und Garagentore eines Raums und soll anderen Home-Assistant-Nutzern zur Verfügung stehen. Dafür ist sie bisher zu eng auf die eigene Umgebung zugeschnitten: nur deutsche Texte, nur `on`/`off`-Zustände, keine visuelle Konfiguration und CSS, das außerhalb der Karte wirkt.

## What Changes

- Neue, eigenständige Karte `custom:room-openings-card` auf Basis der bestehenden Karte. Aussehen und Konfigurationsschlüssel (`name`, `windows`, `doors`, `garage`, Farben, Icons, `title_size`) bleiben gleich.
- `cover`-Entitäten (`open`, `closed`, `opening`, `closing`) werden zusätzlich zu `binary_sensor` unterstützt.
- Die Styles sind auf die jeweilige Karte begrenzt.
- Texte auf Deutsch und Englisch, passend zur Sprache in Home Assistant.
- Fehlt bei mehreren Elementen ein `name`, wird der Name der Entität verwendet statt eines Fehlers.
- Visueller Editor und eine Vorschau mit passenden, vorhandenen Entitäten.
- Repository für die Installation über den Marketplace: `hacs.json`, MIT-Lizenz, README (Englisch und Deutsch), Tests, Prüfungen und automatische Releases.

Nicht enthalten: Aufnahme in die Standardliste (`hacs/default`), weitere Sprachen, Steuern von Garagentoren aus der Karte, Kartenvorschläge zu einzelnen Entitäten.

## Capabilities

### New Capabilities

- `room-openings-card`: Anzeige der Öffnungen eines Raums mit Zustand, Farbe, Dauer und Bedienung sowie die Konfiguration per YAML.
- `card-editor`: Visuelle Konfiguration und Vorschau der Karte im Dashboard-Editor.

### Modified Capabilities

Keine.

## Impact

- Neues Repository `room-openings-card`; `ha-dashboard-sync` ist nicht betroffen.
- Umstieg von der privaten Karte: in den Dashboards `type: custom:raum-fenster-card` durch `type: custom:room-openings-card` ersetzen. Beide Karten können gleichzeitig installiert sein.
- Keine Laufzeitabhängigkeiten. Für Tests wird Node.js mit `happy-dom` benötigt.
