# Automatische catalogus

De [matrix van stap 2](keyword-discovery.md) laat zichtbare namen in de editor bij RobotCode 2.9.0. De basis-CLI, optionele analyze en Robocop 9.6.1 leveren geen veilige inventaris van niet-geïmporteerde libraries. De lokale aanvulling gebruikt uitsluitend [statische bronnen](../developer/automatic-catalog.md).

De vergrendelde referentie van Robot Framework 7.5.1 bevat 329 publieke namen. BuiltIn 109, Collections 43, DateTime 8, Dialogs 5, Easter 1, OperatingSystem 56, Process 15, Screenshot 3, String 32, Telnet 20 en XML 37. Het verschil met de 43 namen uit examples/demo/Collections.json is leeg. De generator volgt overerving, module-exports en de selectie van Telnet inclusief verbindingsmethoden. Remote vraagt een server en heeft geen vaste set. Telnet en Dialogs vereisen afzonderlijk aantoonbare telnetlib en tkinter. BuiltIn blijft zichtbaar zonder voorstel.

De Python-proef controleert twee interpreters, een versiewissel, onleesbare JSON, verplichte initialisatie, ontbrekende omgeving en herstel zonder projectbestanden aan te maken. De marker bleef afwezig. De CLI en de grafiek delen de analyse. De historische meetset met expliciete bronnen blijft vast. Resterend risico is een wijziging binnen dezelfde versie vóór aankomst van het bestandsevent.
