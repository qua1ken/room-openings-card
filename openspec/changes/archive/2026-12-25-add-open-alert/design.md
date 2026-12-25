# Design

## Context

Eine JavaScript-Datei ohne Build und ohne Laufzeitabhängigkeiten. Home Assistant entfernt Karten einer verlassenen Seite aus dem DOM; das Modul selbst bleibt bis zum Neuladen geladen. Erstes Zielgerät ist ein iPad Air 2 (höchstens iPadOS 15) im Dauerbetrieb, daneben Handys.

## Goals / Non-Goals

**Goals:**
- Eine Datei, eine Installation, bestehende Karte unverändert.
- Lauffähig in Safari 15.

**Non-Goals:**
- Rückkehr zu einer Startseite nach Untätigkeit. Sie hat nichts mit Öffnungen zu tun und wird eine eigene Karte.
- Ton bei ausgeschaltetem Bildschirm oder App im Hintergrund. Dafür sind Automationen mit Mitteilungen da.
- Eigene Tondateien, Lautstärkeregler, Stummschalten einzelner Meldungen.
- Abstimmung zwischen mehreren Geräten: Jedes offene Dashboard gibt den Ton selbst aus.

## Decisions

**Eigene Karte statt Option der Raumkarte.** Die Warnung betrifft mehrere Räume und gehört auf jede Seite, auch wo keine Fenster stehen. Eine Option je Raumkarte ergäbe dort nichts und auf der Fensterseite mehrere Tonquellen.

**Ton und Wiederholung getrennt schaltbar und ohne Angabe aus.** Ein Ton soll bewusst gewählt werden. `repeat` ist ein eigener Schalter, damit der Abstand eine Vorgabe haben kann, ohne die Wiederholung einzuschalten. Die Reihenfolge ist Öffnung, Karte, Vorgabe.

**Karte auf jeder Seite statt seitenübergreifendem Hintergrunddienst.** Ein Dienst, den nur die Startseite einrichtet, wüsste nach dem Neuladen einer Unterseite nichts. Der Preis ist die wiederholte Entitätsliste.

**Unsichtbar weiterlaufen.** `connectedWhileHidden = true` hält die Karte im DOM. Sie setzt `hidden` und meldet `card-visibility-changed`, wie die eingebauten Karten. `preview` hält sie beim Bearbeiten sichtbar.

**Gemeinsamer Stand im Modul.** Zeitpunkt des letzten Tons je Entität und Öffnungszeitpunkt (`last_changed`) liegen in einer Map auf Modulebene, ebenso das Audio. So überstehen sie Seitenwechsel. Nach dem Neuladen erklingt der Ton für schon gemeldete Öffnungen einmal neu; das ist gewollt einfach.

**Quittierungen im `localStorage`.** Gespeichert wird je Entität der Öffnungszeitpunkt (`last_changed`). Ein erneutes Öffnen ergibt einen anderen Wert und hebt die Quittierung von selbst auf; veraltete Einträge entfernt die Karte. Ohne Speicherzugriff gilt die Quittierung bis zum Neuladen. Geräteübergreifend ginge es nur mit einem Helfer in Home Assistant, den jeder Benutzer anlegen müsste.

**Ton über die Web Audio API.** Zwei kurze, erzeugte Töne. Keine Datei, kein Nachladen, und nach einer Freigabe sind weitere Töne ohne Berührung möglich. Ein `<audio>`-Element braucht auf iOS eher je Wiedergabe eine Freigabe. Bei jeder Berührung wird ein angehaltener AudioContext fortgesetzt. Als abgespielt gilt ein Ton nur, wenn der Kontext läuft und die Seite sichtbar ist.

**Prüfung alle 10 Sekunden** und bei Zustandsänderung, Sichtbarkeitswechsel und Berührung. Verglichen werden Uhrzeiten, damit gedrosselte Timer nichts verschieben.

**Kein `color-mix` in der neuen Karte**, da Safari 15 es nicht kennt.

## Risks / Trade-offs

- [iPadOS sperrt Ton trotz früherer Berührung, etwa nach Bildschirmsperre] → Hinweis im Dashboard; Test auf dem iPad vor dem normalen Release.
- [Stummschaltung des iPads schaltet auch Web Audio stumm] → in der README nennen.
- [Neustart von Home Assistant ändert `last_changed`] → Die Zeit beginnt neu, eine Quittierung verfällt.
- [Falsche Uhr am Gerät verschiebt die Dauer] → wie bei der Raumkarte hingenommen.

## Migration Plan

Vorabversion 0.1.1 zum Testen, danach 0.2.0. Zurück geht es durch Installieren von 0.1.0; Dashboards mit der Warnkarte zeigen dann dort einen Kartenfehler, bis sie entfernt ist.
