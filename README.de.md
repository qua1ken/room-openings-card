# Room Openings Card

[English](README.md)

Eine Dashboard-Karte für Home Assistant, die Fenster, Türen und Garagentore eines Raums auf einen Blick zeigt.

[![Karte für ein Büro mit einem geschlossenen und einem offenen Fenster](images/card.png)](https://qua1ken.github.io/room-openings-card/demo/)

**[Live-Demo ausprobieren](https://qua1ken.github.io/room-openings-card/demo/)**: Fenster direkt im Browser öffnen und schließen, ganz ohne Home Assistant.

- Zeigt für jede Öffnung, ob sie offen, geschlossen oder nicht verfügbar ist und wie lange sie schon offen steht.
- Der Rahmen zeigt den Zustand des ganzen Raums.
- Funktioniert mit `binary_sensor`- und `cover`-Entitäten.
- Ein Klick auf eine Öffnung zeigt ihre Details.
- Lässt sich im visuellen Editor oder per YAML einrichten.
- Deutsch und Englisch, passend zur Sprache in Home Assistant.

## Installation

Benötigt Home Assistant 2026.11 oder neuer.

1. **Einstellungen → Marketplace** öffnen und oben rechts **Add from link** wählen.
2. Unter **GitHub link** `qua1ken/room-openings-card` eintragen und **Add** wählen.
3. **Room Openings Card** öffnen und **Install** wählen.
4. Den Browser neu laden.

Wer Dashboard-Ressourcen in YAML verwaltet, trägt die im Installationsdialog gezeigte Ressource selbst ein.

## Verwendung

Dashboard bearbeiten, Karte hinzufügen und nach **Room Openings Card** suchen. Oder per YAML:

```yaml
type: custom:room-openings-card
name: Wohnzimmer
windows:
  - entity: binary_sensor.wohnzimmer_fenster_links
    name: Links
  - entity: binary_sensor.wohnzimmer_fenster_rechts
    name: Rechts
doors:
  - entity: binary_sensor.terrassentuer
    name: Terrasse
```

Bei nur einer Öffnung wird die Karte zu einer kompakten Zeile:

```yaml
type: custom:room-openings-card
name: Garage
garage:
  - entity: cover.garagentor
```

## Optionen

| Option | Beschreibung | Vorgabe |
| --- | --- | --- |
| `name` | **Erforderlich.** Name des Raums | |
| `windows`, `doors`, `garage` | Fenster, Türen und Garagentore. **Mindestens eine Angabe ist erforderlich.** | |
| `title_size` | Schriftgröße des Namens | `14px` |
| `open_color` | Farbe für offen | Fehlerfarbe des Themes |
| `closed_color` | Farbe für geschlossen | Erfolgsfarbe des Themes |
| `unavailable_color` | Farbe für nicht verfügbar | Farbe für deaktivierten Text |

Jede Öffnung hat diese Optionen:

| Option | Beschreibung | Vorgabe |
| --- | --- | --- |
| `entity` | **Erforderlich.** Ein `binary_sensor` oder `cover` | |
| `name` | Name, wenn die Karte mehrere Öffnungen zeigt | Name der Entität |
| `open_icon`, `closed_icon`, `unavailable_icon` | Icon je Zustand | Passend zur Art der Öffnung |

```yaml
type: custom:room-openings-card
name: Schlafzimmer
title_size: 16px
open_color: orange
closed_color: var(--primary-color)
windows:
  - entity: binary_sensor.schlafzimmer_fenster
    name: Fenster
  - entity: binary_sensor.schlafzimmer_dachfenster
    name: Dachfenster
    open_icon: mdi:window-shutter-open
    closed_icon: mdi:window-shutter
```

## Warnung bei zu lange offenen Fenstern

Die zweite Karte, **Room Openings Alert**, wird mit der ersten installiert. Sie bleibt unsichtbar, bis etwas zu lange offen ist. Dann zeigt sie einen Hinweis und spielt auf Wunsch einen Ton ab, und zwar auf dem Gerät, auf dem das Dashboard offen ist.

```yaml
type: custom:room-openings-alert
windows:
  - entity: binary_sensor.bad_fenster
    name: Bad
    sound: true
    repeat: true
doors:
  - entity: binary_sensor.haustuer
    name: Haustür
    alert_after: 5
```

| Option | Beschreibung | Vorgabe |
| --- | --- | --- |
| `windows`, `doors`, `garage` | Wie oben, mit `entity`, `name` und `open_icon`. **Mindestens eine Angabe ist erforderlich.** | |
| `alert_after` | Minuten bis zur Warnung | `15` |
| `sound` | Ton abspielen | `false` |
| `repeat` | Ton wiederholen, solange die Öffnung offen bleibt | `false` |
| `repeat_after` | Minuten zwischen den Wiederholungen | `5` |

`alert_after`, `sound`, `repeat` und `repeat_after` gelten für die ganze Karte. Bei einer einzelnen Öffnung angegeben, haben sie dort Vorrang. Im Beispiel gibt nur das Badfenster einen Ton, und die Haustür wird schon nach 5 Minuten gemeldet.

- **Jede Seite:** Die Warnung funktioniert nur auf Seiten mit dieser Karte. Füge sie deshalb auf jeder Seite ein. Ein Seitenwechsel wiederholt den Ton nicht.
- **Quittieren:** Der Knopf im Hinweis schaltet den Ton ab, bis die Öffnung geschlossen und wieder geöffnet wurde. Das gilt nur für das jeweilige Gerät.
- **Ton nur bei sichtbarem Dashboard:** Bei ausgeschaltetem Bildschirm, mit der App im Hintergrund und beim Bearbeiten des Dashboards erklingt er nicht.
- **Nach dem Laden einmal tippen:** Viele Browser erlauben Ton erst nach einer Berührung. Der Hinweis zeigt, wenn das nötig ist. Ein stummgeschaltetes iPhone oder iPad bleibt stumm.

## Gut zu wissen

- Die Dauer zählt ab der letzten Zustandsänderung, die Home Assistant kennt. Nach einem Neustart von Home Assistant oder wenn ein Sensor zwischendurch nicht verfügbar war, beginnt sie neu.
- Ein Garagentor in Bewegung gilt als offen.
- Der Rahmen hat die Farbe für offen, sobald eine Öffnung offen ist, und die Farbe für geschlossen nur, wenn alle geschlossen sind.

## Lizenz

[MIT](LICENSE)
