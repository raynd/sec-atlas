---
title: Eine Sicherungskopie testen
description: Prüfe, ob die wiederhergestellten Daten vollständig und aktuell sind.
---

## Beispiel: die fehlende Adressänderung

Die Sicherung von gestern lässt sich öffnen, aber die Apotheke hat heute Morgen ihre Adresse geändert.
Mit den alten Daten könnte die Lieferung am falschen Gebäude ankommen.

Stelle in einer getrennten Testumgebung einen fiktiven Datensatz wieder her und vergleiche ihn
mit der letzten freigegebenen Änderung. Notiere die Dauer der Wiederherstellung und welche Änderungen fehlen.
Das prüft [Integrität und Verfügbarkeit](../cia-triad/), nicht den gesamten Notfallplan.

Quelle: [NIST SP 800-53 Rev. 5, CP-9 und CP-10](https://doi.org/10.6028/NIST.SP.800-53r5).
