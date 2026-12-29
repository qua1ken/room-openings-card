# Room Openings Card

[Deutsch](README.de.md)

A Home Assistant dashboard card that shows the windows, doors and garage doors of a room at a glance.

[![Card for an office with one closed and one open window](images/card.png)](https://qua1ken.github.io/room-openings-card/demo/)

**[Try the live demo](https://qua1ken.github.io/room-openings-card/demo/)**: open and close windows right in your browser, no Home Assistant needed.

- Shows whether each opening is open, closed or unavailable, and how long it has been open.
- The border shows the state of the whole room.
- Works with `binary_sensor` and `cover` entities.
- Click an opening to see its details.
- Can be set up in the visual editor or in YAML.
- English and German, following your Home Assistant language.

## Installation

Requires Home Assistant 2026.11 or newer.

1. Open **Settings → Marketplace** and select **Add from link** in the upper right.
2. Under **GitHub link**, enter `qua1ken/room-openings-card` and select **Add**.
3. Open **Room Openings Card** and select **Install**.
4. Reload your browser.

If you manage dashboard resources in YAML, add the resource shown in the install dialog yourself.

## Usage

Edit your dashboard, add a card and search for **Room Openings Card**. Or use YAML:

```yaml
type: custom:room-openings-card
name: Living room
windows:
  - entity: binary_sensor.living_room_window_left
    name: Left
  - entity: binary_sensor.living_room_window_right
    name: Right
doors:
  - entity: binary_sensor.patio_door
    name: Patio
```

With a single opening, the card becomes a compact row:

```yaml
type: custom:room-openings-card
name: Garage
garage:
  - entity: cover.garage_door
```

## Options

| Option | Description | Default |
| --- | --- | --- |
| `name` | **Required.** Name of the room | |
| `windows`, `doors`, `garage` | Openings of the room. **At least one is required.** | |
| `title_size` | Font size of the name | `14px` |
| `open_color` | Color when open | Error color of the theme |
| `closed_color` | Color when closed | Success color of the theme |
| `unavailable_color` | Color when unavailable | Disabled text color of the theme |

Each opening has these options:

| Option | Description | Default |
| --- | --- | --- |
| `entity` | **Required.** A `binary_sensor` or `cover` | |
| `name` | Name shown when the card has several openings | Name of the entity |
| `open_icon`, `closed_icon`, `unavailable_icon` | Icon for each state | Matches the kind of opening |

```yaml
type: custom:room-openings-card
name: Bedroom
title_size: 16px
open_color: orange
closed_color: var(--primary-color)
windows:
  - entity: binary_sensor.bedroom_window
    name: Window
  - entity: binary_sensor.bedroom_skylight
    name: Skylight
    open_icon: mdi:window-shutter-open
    closed_icon: mdi:window-shutter
```

## Alert for openings left open

The second card, **Room Openings Alert**, is installed along with the first. It stays invisible until something has been open for too long. Then it shows a notice and, if you turn it on, plays a sound on the device where the dashboard is open.

```yaml
type: custom:room-openings-alert
windows:
  - entity: binary_sensor.bathroom_window
    name: Bathroom
    sound: true
    repeat: true
doors:
  - entity: binary_sensor.front_door
    name: Front door
    alert_after: 5
```

| Option | Description | Default |
| --- | --- | --- |
| `windows`, `doors`, `garage` | As above, with `entity`, `name` and `open_icon`. **At least one item is required.** | |
| `alert_after` | Minutes until the alert | `15` |
| `sound` | Play a sound | `false` |
| `repeat` | Repeat the sound while the opening stays open | `false` |
| `repeat_after` | Minutes between repeats | `5` |

`alert_after`, `sound`, `repeat` and `repeat_after` apply to the whole card. Set them on a single opening to override the card. In the example, only the bathroom window plays a sound, and the front door is reported after 5 minutes.

- **Every page:** The alert only works on pages that contain the card, so add it to each page. Changing pages does not repeat the sound.
- **Acknowledge:** The button in the notice stops the sound until the opening has been closed and opened again. This applies to the current device only.
- **Sound needs a visible dashboard:** It does not play while the screen is off, the app is in the background or the dashboard is being edited.
- **Tap once after loading:** Many browsers only allow sound after you have touched the page. The notice tells you when that is needed. A muted iPhone or iPad stays silent.

## Good to know

- The duration counts from the last state change known to Home Assistant. It starts again after a restart of Home Assistant or when a sensor was unavailable in between.
- A garage door that is moving counts as open.
- The border shows the open color as soon as one opening is open, and the closed color only when all of them are closed.

## License

[MIT](LICENSE)
