# Wiedervorlage – Version 2 (2.0.0)

## Neu

| Funktion | Bedienung |
|---|---|
| Wiedervorlage-Schnellwahl | Heute (später) · Morgen · +2 Tage · +3 Tage · Ende der Woche · 1–4 Wochen · unbekannt · **oder am** (eigenes Datum) |
| Frist getrennt | Feld **Frist bis (optional)** – unabhängig von der Wiedervorlage; Verschieben ändert die Frist nie |
| Fristmeldungen | **Frist nähert sich!** (1–3 Tage, gelb) · **Frist läuft heute ab!** (rot) · **Frist abgelaufen!** (rot) · sonst neutral „Frist Mo 30.11.“ |
| Erstelldatum | an jeder Aufgabe „erstellt 10.11.“; im Bearbeitungsfenster mit Uhrzeit |
| Wichtigkeit | normal · ★ wichtig · ★★ sehr wichtig (Sortierung: ★★ vor ★ vor normal; nahe Fristen weiterhin zuerst) |
| Aufwand | Kästchen **L** (leicht) · **M** (mittel) · **S** (schwer); optional, erneutes Klicken entfernt |
| Eigene Reihenfolge | Aufgabe am Griff ⋮⋮ links ziehen (Maus oder Finger); oben = als Nächstes tun. Tastatur: Zeile markieren, **Alt + ↑/↓** |

## Regeln der eigenen Reihenfolge

- Selbst platzierte Aufgaben stehen im jeweiligen Bereich oben; alle übrigen folgen darunter automatisch sortiert (Frist → Wichtigkeit → Wiedervorlage).
- Neue Aufgaben erscheinen daher unterhalb der selbst platzierten. Fristmeldungen bleiben in jedem Fall an der Aufgabe sichtbar.
- Verschieben (+1 Tag usw.), Ändern der Wiedervorlage oder Erledigen hebt die eigene Position der Aufgabe auf.
- **Automatisch sortieren** (rechts in der Bereichsüberschrift) hebt alle eigenen Positionen des Bereichs auf.
- Reihenfolge, Sterne und Aufwand werden mit dem iPhone synchronisiert.

## Kompatibilität

Bestehende Daten bleiben erhalten; bisher als „wichtig“ markierte Aufgaben gelten als ★. Ältere Sicherungsdateien lassen sich weiterhin laden.

## Version 2.1: Liste als PDF

- Knopf **PDF / Drucken** in der Leiste unter der Schnelleingabe (Taste **P**).
- **Tagesliste:** alle Aufgaben unter „Heute & überfällig“ mit Kästchen zum Abhaken, Fristmeldung, Erstelldatum, Sternen, Aufwand, je Aufgabe Schreiblinien und unten ein Notizbereich.
- **Gesamtliste:** alle offenen Aufgaben nach Bereichen (Heute & überfällig, Nächste 7 Tage, Später, Wiedervorlage unbekannt), mehrseitig mit Seitenzahlen.
- Wählbar: Patientenkürzel drucken, Notizen dieses Geräts drucken, 0–2 Schreiblinien je Aufgabe. Die Auswahl wird gemerkt.
- **Öffnen und drucken** öffnet die PDF in einem neuen Tab (Chrome-PDF-Ansicht → Drucken); **PDF herunterladen** speichert die Datei `Wiedervorlage_Tagesliste_JJJJ-MM-TT.pdf`.
- Die PDF wird vollständig im Browser erzeugt (auch offline); es werden keine Daten übertragen.
- Die PDF ist **nicht verschlüsselt**. Mit Patientenkürzeln nur auf dem Dienstgerät speichern, Ausdrucke nach Gebrauch vernichten.
- Beispiele mit fiktiven Daten: `docs/Beispiel_Tagesliste_fiktiv.pdf`, `docs/Beispiel_Gesamtliste_fiktiv.pdf`.
