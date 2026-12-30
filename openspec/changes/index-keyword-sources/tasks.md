# Tasks

## 1. Bronnen

- [ ] 1.1 Controleer het besluit van 02 en leg de gekozen route voor resourceontdekking vast in het catalogusdocument.
- [ ] 1.2 Maak een referentieset met gewone, private, dynamische en dubbele namen. Vergelijk de verwachte namen met de Robot Framework-parser in de testomgeving.
- [ ] 1.3 Implementeer de gekozen resourceontdekking. Test gesloten bestanden, mapgrenzen, uitgesloten mappen en links naar externe locaties.
- [ ] 1.4 Maak Collections-JSON met de testinterpreter en controleer dat Append To List inclusief juiste importnaam beschikbaar is.
- [ ] 1.5 Voeg robotclaude.libraries en validatie toe. Test kapotte JSON, ontbrekende velden, verplichte constructorargumenten, dubbele configuratie en padontsnapping.
- [ ] 1.6 Documenteer een minimale configuratie en verifieer het voorbeeld zonder Python-proces vanuit de productie-extensie.

## 2. Zoeken en zichtbaarheid

- [ ] 2.1 Test hoofdletters, spaties, underscores, prefixen en typefouten met tabelgestuurde tests en controleer behoud van originele spelling.
- [ ] 2.2 Maak unieke bronverwijzingen en test stabiele volgorde bij twee gelijknamige resources en een library.
- [ ] 2.3 Bereken directe en indirecte zichtbaarheid. Controleer eigen definities, aliassen, reeds beschikbare en herhaald geïmporteerde bronnen.
- [ ] 2.4 Detecteer cycli en onbekende paden. Bewijs met een cyclische fixture dat de zoekactie eindigt zonder riskante kandidaat.
- [ ] 2.5 Leg de uitsluitingsredenen vast in de statusweergave en verifieer met een onoplosbare variabele in een pad.

## 3. Actualiteit en prestaties

- [ ] 3.1 Verwerk bestandsevents en gewijzigde configuratie. Test aanmaken, verplaatsen en verwijderen in twee workspacefolders.
- [ ] 3.2 Geef editorbuffers voorrang en test hernoemen zonder opslaan en sluiten met verwerpen.
- [ ] 3.3 Verwerp oudere resultaten bij omgekeerde voltooiing. Controleer met een vertraagde lezer dat de nieuwste versie wint.
- [ ] 3.4 Meet koude en warme zoekopdrachten bij 100 en 1.000 resources. Publiceer p50, p95 en bewijs dat een prefix geen nieuwe bestandsscan veroorzaakt.

## 4. Documentatie en oplevering

- [ ] 4.1 Beschrijf in docs/user/configuration.md het Collections-voorbeeld en herstel van een onjuist JSON-pad. Controleer beide uitkomsten via de catalogusstatus.
- [ ] 4.2 Teken in docs/developer/architecture.md de route van bron naar kandidaat en uitsluitingsreden. Reproduceer de indirecte import en cyclus met de testfixtures.
- [ ] 4.3 Controleer README.md, beide startpagina’s, CHANGELOG.md onder Unreleased en relevante ADR’s. Volg alle gewijzigde links en noteer bewijs of gemotiveerde uitzonderingen bij de taken.
