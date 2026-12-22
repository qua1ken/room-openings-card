# Design

## Context

Ausgangspunkt ist die private Karte `raum-fenster-card` (eine JavaScript-Datei, rund 200 Zeilen, ohne Abhängigkeiten). Motivation: siehe proposal.md.

Randbedingungen:

- Der Marketplace sucht `.js`-Dateien zuerst in `dist/`; eine davon muss wie das Repository heißen.
- Home Assistant setzt `hass` bei jeder Zustandsänderung im ganzen System, also sehr oft.
- Home Assistant bietet mit `getConfigForm` ein eingebautes Formular mit denselben Selektoren wie Blueprints. Der Objekt-Selektor kann mit `fields` und `multiple` Listen von Objekten bearbeiten. Dass er auch in `getConfigForm` funktioniert, ist nicht ausdrücklich dokumentiert.

## Goals / Non-Goals

**Goals:**

- Bestehende Konfigurationen funktionieren nach dem Ändern von `type` unverändert.
- Eine lesbare Datei, die direkt ausgeliefert wird.

**Non-Goals:**

- Kein Framework, kein Bundler, kein TypeScript.
- Kein Alias für den alten Kartennamen.

## Decisions

**Eine Quelldatei ohne Build.** `dist/room-openings-card.js` ist Quelle und Auslieferung zugleich. Lit mit Bundler wäre bei größeren Karten üblich, bringt hier aber nur Build-Schritt und Abhängigkeiten.

**Shadow DOM.** Die Karte rendert in einen eigenen Shadow Root; damit wirken ihre Styles nicht nach außen. `title_size` wird als CSS-Variable gesetzt statt in das Stylesheet eingefügt. Alternative Klassenpräfixe würden die `title_size`-Kollision nicht lösen.

**Zustände unabhängig von der Domain zuordnen.** Eine gemeinsame Tabelle (`on`/`open`/`opening`/`closing` → offen, `off`/`closed` → geschlossen) statt Sonderfällen für `cover`. Ein Tor in Bewegung gilt als offen, weil es nicht sicher geschlossen ist.

**Dauer aus `last_changed`.** Wie bisher, ohne Abfrage des Verlaufs. Die Dauer beginnt daher auch bei `opening` → `open` und nach einem Neustart von Home Assistant neu. Das steht in der README.

**Nur bei relevanten Änderungen rendern.** Beim Setzen von `hass` vergleicht die Karte die Zustandsobjekte ihrer Entitäten und die Sprache mit dem letzten Stand. Der 30-Sekunden-Timer aktualisiert die Dauer.

**Höhe nach Inhalt.** In Abschnittsansichten meldet die Karte `rows: "auto"` statt fester Zeilen. Bisher war die kompakte Karte mit etwa 70 px höher als ihre eine Zeile (56 px) und konnte in die Karte darunter ragen.

**Editor mit `getConfigForm`.** Schema: `name`, dann je ein Objekt-Selektor mit `multiple` für `windows`, `doors` und `garage` (Felder `entity`, `name`, `open_icon`, `closed_icon`, `unavailable_icon`), dann ein einklappbarer Bereich mit Farben und Titelgröße. `assertConfig` lehnt die Kurzform ohne Liste ab, sodass der YAML-Editor erscheint. Funktioniert der Objekt-Selektor im Formular nicht, wird stattdessen `getConfigElement` mit einem kleinen eigenen Editor umgesetzt; die Spezifikation bleibt gleich.

**Sprache.** Zwei Textobjekte (`de`, `en`) in derselben Datei, gewählt über `hass.locale.language`, ersatzweise `hass.language`. `getConfigForm` bekommt kein `hass`; dort wird die Sprache aus dem Element `home-assistant` gelesen, ersatzweise aus `document.documentElement.lang`. Konfigurationsfehler sind immer englisch, weil `setConfig` vor `hass` aufgerufen wird.

**Tests mit `node --test` und `happy-dom`.** Die Tests laden die ausgelieferte Datei in ein simuliertes DOM. Aussehen und Editor werden zusätzlich in einem echten Home Assistant geprüft.

**Versionen wie bei Dashboard Sync.** Die Version steht in `package.json`. Ein Workflow veröffentlicht jede neue Version auf `main`: `x.y.0` als normales Release, sonst als Vorabversion; Tags ohne `v`. Der erste Teststand ist `0.0.1`.

**Mindestversion 2026.11.0 in `hacs.json`.** Ab dieser Version gibt es den Marketplace; ältere Versionen werden nicht getestet.

**Sprache des Repositorys.** `README.md` ist englisch, `README.de.md` deutsch, damit die Karte international nutzbar ist. OpenSpec-Dokumente bleiben deutsch.

## Risks / Trade-offs

- [Objekt-Selektor im Formular verliert unbekannte Schlüssel oder funktioniert nicht] → Früh in Home Assistant testen; Ausweichlösung ist der eigene Editor.
- [`happy-dom` bildet Browser und Home Assistant nur teilweise nach] → Manueller Test vor der Veröffentlichung.
- [Shadow DOM bricht eigene CSS-Anpassungen an der alten Karte] → Betrifft nur die private Karte; im Umstiegshinweis erwähnen.

## Migration Plan

1. Neue Datei zum Testen nach `config/www/` kopieren und als Ressource (JavaScript-Modul) eintragen.
2. In einem Dashboard `type` auf `custom:room-openings-card` ändern und vergleichen.
3. Nach der Veröffentlichung über den Marketplace installieren, Testressource und alte Karte entfernen.

Zurück geht es jederzeit durch Zurücksetzen von `type`, solange die alte Karte installiert ist.
