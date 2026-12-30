# Tasks

## 1. Actie en bronkeuze

- [ ] 1.1 Controleer de besluiten uit 02 en de catalogusproeven uit 03. Leg de ondersteunde documentselectie vast in de providertest.
- [ ] 1.2 Herken de actuele keywordcel bij een foutbereik. Test toekenning, argumenten, lege regels, controleregels en niet-ondersteunde syntax.
- [ ] 1.3 Maak Quick Fixes per exacte kandidaat. Controleer labels, twee gelijknamige bronnen, nul treffers en behoud van RobotCode-acties.
- [ ] 1.4 Documenteer Ctrl+. met een geplakte aanroep. Verifieer dat typen, plakken, annuleren en opslaan zonder selectie nooit Settings aanpassen.

## 2. Gedeeld importplan

- [ ] 2.1 Normaliseer relatieve Resource-paden. Test Windows-paden, spaties, dieper geneste doelen en onveilige scheidingstekens.
- [ ] 2.2 Maak de Library-invoeging en controleer dat de importnaam wordt gebruikt zonder JSON-pad of constructorargumenten.
- [ ] 2.3 Test invoegen met bestaande Settings, vervolgtekst en commentaren tegen volledige verwachte bestanden met LF en CRLF.
- [ ] 2.4 Maak ontbrekende Settings aan. Vergelijk BOM, kopcommentaar, lege regels en laatste newline met referentiebestanden.
- [ ] 2.5 Weiger dubbele secties, onduidelijke structuur, bestaande indirecte imports en onschrijfbare doelen. Controleer nul tekstwijzigingen.

## 3. Toepassing

- [ ] 3.1 Controleer documentversie, diagnose en bron opnieuw bij uitvoering. Simuleer een wijziging terwijl het menu openstaat en verifieer dat de actie vervalt.
- [ ] 3.2 Pas één edit toe en test dubbele uitvoering, een geweigerde edit en één Undo zonder opslaan of wijzigingen elders.
- [ ] 3.3 Voer Ctrl+. uit voor een resource en Collections in de geïsoleerde host. Controleer opnieuw de bedoelde diagnose en dry-run op een testkopie van de resultaattekst.
- [ ] 3.4 Herhaal met een .resource als doel en laat een bovenliggende suite slagen. Leg beperkingen en de verwachte diff vast in README.

## 4. Documentatie en oplevering

- [ ] 4.1 Toon in docs/user/auto-import.md een geplakte aanroep vóór en na Ctrl+., een bronconflict en Undo. Controleer het volledige resultaat met de voorbeeldsuite.
- [ ] 4.2 Beschrijf in docs/developer/architecture.md de controles voor de edit en in docs/developer/testing.md de regressieproef. Voer die uit met een verouderde diagnose en controleer dat het document gelijk blijft.
- [ ] 4.3 Controleer README.md, beide startpagina’s, CHANGELOG.md onder Unreleased en relevante ADR’s. Volg alle gewijzigde links en noteer bewijs of gemotiveerde uitzonderingen bij de taken.
