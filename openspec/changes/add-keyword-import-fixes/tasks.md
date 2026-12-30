# Tasks

## 1. Actie en bronkeuze

- [x] 1.1 Controleer de besluiten uit 02 en de catalogusproeven uit 03. Leg de ondersteunde documentselectie vast in de providertest.
- [x] 1.2 Herken de actuele keywordcel bij een foutbereik. Test toekenning, argumenten, lege regels, controleregels en niet-ondersteunde syntax.
- [x] 1.3 Maak Quick Fixes per exacte kandidaat. Controleer labels, twee gelijknamige bronnen, nul treffers en behoud van RobotCode-acties.
- [x] 1.4 Documenteer Ctrl+. met een geplakte aanroep. Verifieer dat typen, plakken, annuleren en opslaan zonder selectie nooit Settings aanpassen.

## 2. Gedeeld importplan

- [x] 2.1 Normaliseer relatieve Resource-paden. Test Windows-paden, spaties, dieper geneste doelen en onveilige scheidingstekens.
- [x] 2.2 Maak de Library-invoeging en controleer dat de importnaam wordt gebruikt zonder JSON-pad of constructorargumenten.
- [x] 2.3 Test invoegen met bestaande Settings, vervolgtekst en commentaren tegen volledige verwachte bestanden met LF en CRLF.
- [x] 2.4 Maak ontbrekende Settings aan. Vergelijk BOM, kopcommentaar, lege regels en laatste newline met referentiebestanden.
- [x] 2.5 Weiger dubbele secties, onduidelijke structuur, bestaande indirecte imports en onschrijfbare doelen. Controleer nul tekstwijzigingen.

## 3. Toepassing

- [x] 3.1 Controleer documentversie, diagnose en bron opnieuw bij uitvoering. Simuleer een wijziging terwijl het menu openstaat en verifieer dat de actie vervalt.
- [x] 3.2 Pas één edit toe en test dubbele uitvoering, een geweigerde edit en één Undo zonder opslaan of wijzigingen elders.
- [x] 3.3 Voer Ctrl+. uit voor een resource en Collections in de geïsoleerde host. Controleer opnieuw de bedoelde diagnose en dry-run op een testkopie van de resultaattekst.
- [x] 3.4 Herhaal met een .resource als doel en laat een bovenliggende suite slagen. Leg beperkingen en de verwachte diff vast in README.

## 4. Documentatie en oplevering

- [x] 4.1 Toon in docs/user/auto-import.md een geplakte aanroep vóór en na Ctrl+., een bronconflict en Undo. Controleer het volledige resultaat met de voorbeeldsuite.
- [x] 4.2 Beschrijf in docs/developer/architecture.md de controles voor de edit en in docs/developer/testing.md de regressieproef. Voer die uit met een verouderde diagnose en controleer dat het document gelijk blijft.
- [x] 4.3 Controleer README.md, beide startpagina’s, CHANGELOG.md onder Unreleased en relevante ADR’s. Volg alle gewijzigde links en noteer bewijs of gemotiveerde uitzonderingen bij de taken.

## Bewijs

ADR-002 bevestigd. Verify groen met 123 unitproeven, negen Robot-dry-runs en acht hosttests. Publieke Ctrl+.-actielijst met Create Keyword en opdracht getest voor beide bronnen, conflict, losse resource met bovenliggende suite, herhaling, ongewijzigde schijf, Undo en verlopen actie. Vier resultaatteksten via Robot-dry-run. Extra unitcontrole van verlopen generatie en revisie groen. Links OK. Geen nieuwe architectuurkeuze. Volgende stap 05.
