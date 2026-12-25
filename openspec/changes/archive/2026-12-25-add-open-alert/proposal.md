# Proposal

## Why

Die Karte zeigt, wie lange ein Fenster offen steht, macht aber nicht darauf aufmerksam. Auf einem Wanddisplay soll ein zu lange offenes Fenster auffallen, mit Ton und Hinweis auf dem Gerät, auf dem das Dashboard gerade offen ist.

## What Changes

- Neue Karte `custom:room-openings-alert` in derselben Datei wie die bestehende. Sie ist unsichtbar, solange keine Öffnung zu lange offen ist, und zeigt sonst einen Hinweis.
- Hinweis ab einer einstellbaren Zeit (Standard 15 Minuten).
- Warnton und seine Wiederholung (Standard alle 5 Minuten) sind ohne Angabe ausgeschaltet. Beides lässt sich für die ganze Karte oder einzelne Öffnungen einschalten, die Zeiten ebenso.
- Quittieren per Knopf im Hinweis: Für diese Öffnung kommt kein Ton mehr, bis sie geschlossen und wieder geöffnet wird.
- Der Ton kommt auf jeder Dashboard-Seite, die die Karte enthält; Seitenwechsel lösen ihn nicht zusätzlich aus.
- Die bestehende Karte `room-openings-card` ändert sich nicht.

## Capabilities

### New Capabilities
- `open-alert`: Hinweis und Warnton für Öffnungen, die zu lange offen sind.

### Modified Capabilities
- `card-editor`: Kartenauswahl und visuelle Konfiguration gelten auch für die neue Karte.

## Impact

- `dist/room-openings-card.js`, `tests/`, beide READMEs, `package.json`, `release-notes/`.
- Keine neuen Abhängigkeiten, keine Audiodatei, kein zusätzlicher Eintrag bei den Dashboard-Ressourcen.
