# Proposal — Mogelijk ongebruikte imports onderzoeken

[Roadmap](../../../../roadmap.md) · Na de MVP · 5

## Why

Ongebruikte imports maken Robot-bestanden moeilijker te begrijpen en te onderhouden. Een import zonder gevonden keywordgebruik is niet noodzakelijk overbodig: indirect gebruik of initialisatie kan belangrijk zijn. Ontwikkelaars hebben daarom inzicht nodig zonder dat RobotClaude stilzwijgend imports verwijdert.

## What Changes

- Onderzoek Resource- en Library-imports met een analyse over de workspacefolder. Toon meldingen bij importregels en een overzicht op verzoek.
- Onderscheid imports waarvoor geen gebruik is gevonden van imports waarvan het gebruik niet kan worden vastgesteld. Leg uit waarom een analyse onzeker is.
- Bied voor een import zonder gevonden gebruik een afzonderlijke, expliciete verwijderactie met preview en Undo. De actie wijzigt alleen de gekozen import in het actieve bestand; bij onzekere analyse is zij niet beschikbaar.
- Waarschuw dat geen gevonden gebruik geen bewijs is dat verwijderen veilig is: initialisatie en gebruik buiten de workspace zijn mogelijk niet vast te stellen. Verwijder nooit automatisch en vereis geen markering in de Robot-code of configuratie.
- Onderzoek vóór definitieve specificatie en implementatie welke Robot-syntax, indirecte afhankelijkheden, variabelen, dynamische aanroepen en library-effecten betrouwbaar kunnen worden beoordeeld. Onvoldoende onderbouwde gevallen mogen niet als zeker ongebruikt worden gepresenteerd.

Sorteren, dubbele imports, herstel van paden en automatische bulkacties vallen buiten dit voorstel.

## Capabilities

### New Capabilities

- `import-usage-review`: Inzicht in mogelijk ongebruikte Resource- en Library-imports en een expliciete verwijderactie met zichtbare beperkingen.

### Modified Capabilities

Geen. De bestaande mogelijkheden voor het vinden en toevoegen van imports blijven ongewijzigd.

## Impact

Dit is een uitbreiding na de MVP en wordt niet uitgevoerd vóór afronding en beoordeling van stap 05. De bestaande catalogus en importgraaf uit 03 en importbewerking uit 04 zijn relevante voorgangers, maar bewijzen op zichzelf geen volledig gebruik of veilige verwijdering. De analyse en verwijderbewerking vereisen daarom aanvullend ontwerp en verificatie; de huidige parser verzamelt definities en importidentiteiten, niet alle vormen van gebruik.

Gebruikersdocumentatie moet meldingen, preview, Undo en onzekerheden uitleggen. Ontwikkelaarsdocumentatie moet de analysegrenzen, fixtures en proeven met RobotCode en Robot Framework beschrijven. Controleer bij verdere uitwerking ook README, CHANGELOG en relevante architectuurbesluiten.

## Open punten

- Welke gebruiksvormen en afhankelijkheden kunnen aantoonbaar worden herkend, en wanneer moet de uitkomst onzeker zijn?
- Hoe worden wijziging of verdwijning van bronnen tussen analyse en verwijdering afgehandeld?
- Hoe voorkomen meldingen en het overzicht verwarring met diagnostiek van RobotCode?
- Hoe worden initialisatie en mogelijk gebruik buiten de workspace begrijpelijk vermeld, zonder volledige zekerheid te suggereren?
