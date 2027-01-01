# Gezamenlijk herstel in het actieve bestand

## Context

In `python/src/robotclaude/actions.py` keert de batch direct terug na een geslaagde padcorrectie. In `vscode/src/fixAll.ts` is `repairAll` een alternatieve route. `vscode/src/selectImports.ts` toont alleen paden, terwijl `python/src/robotclaude/repair.py` al unieke namen telt. De kern signaleert conflicten die de normale keuzelijst nu niet uitlegt.

## Goals / Non-Goals

Behoud `robotclaude.fixAll` als Missing en behoud de losse Ctrl+.-acties. Geen nieuwe configuratie, netwerkverkeer, installatie of uitvoering van projectcode. De analyse blijft binnen de vertrouwde werkmap. Bestandspaden in dit plan verwijzen naar de situatie vóór de migratie. Gebruik daarna de overeenkomstige productmappen.

Gebruik het herstelcontract uit [make-python-primary](../archive/2027-01-01-make-python-primary/design.md). Laat `robotclaude fix imports <pad>` alle fasen plannen en beperk met `--missing`, `--broken` of `--unused` tot één variant. Hergebruik de gedeelde Python-functie voor de editor.

## Decisions

1. Gebruik één voorstel via `Project.request` met de gekozen opdracht, actuele buffers, RobotCode-diagnoses en bronkeuzes. Losse editoropdrachten achter elkaar zouden verouderde diagnoses en meerdere Undo-stappen geven. Beoordeel eerst padherstel op een tijdelijke versie van de Settings. Bepaal vervolgens welke aanroepen nog een import missen en toets als laatste het gebruik in de resulterende situatie. Beperk elke deelopdracht tot haar eigen wijzigingen.
2. Hergebruik de bestaande keuze per naam en per kapotte regel. Tel per kandidaat de unieke genormaliseerde namen uit dezelfde verzameling ondersteunde ontbrekende aanroepen, inclusief veilige indirecte treffers. Een hoge score bewijst geen intentie. Herbereken conflicten na een keuze en bied wijzigen of weglaten met uitleg. Een overgeslagen regel blijft beschermd in alle fasen.
3. Bevestig afwezigheid van een statisch pad binnen de projectgrens tegen bestandssysteem én buffers. Een ontbrekende catalogusvermelding, leesfout of afgewezen kandidaat bewijst geen verdwijning. Controleer libraries tegen de gekozen interpreter en volledige, toepasselijke keywordgegevens. Een onbekende installatie, dynamisch gebruik of onvolledige catalogus verhindert verwijdering. Gebruik geen library-import om dit te onderzoeken.
4. Kies standaard `robotclaude.unusedImports.enabled = true` en `robotclaude.unusedImports.autoRemove = off`. Ook na het verwijderen van de laatste aanroep of bij opslaan blijft de gemarkeerde import staan. Een handmatige Fix All mag ook bij uitgeschakelde achtergrondcontrole eenmalig de vereiste analyse uitvoeren.
5. Controleer vóór schrijven opnieuw documentversie, actieve editor, rechten, instellingen, diagnoses, broninhoud en afwezigheid van verwijderkandidaten. Pas alleen een identiek herberekend voorstel toe met één editorbewerking. Onderdruk aansluitende automatische opschoning van deze eigen wijziging.

## Risks / Trade-offs

- Een bron kan terugkomen tijdens de keuze. Laat dan het gehele voorstel vervallen.
- Een dynamisch pad kan relevant zijn voor andere imports. Bescherm afhankelijke regels en laat onafhankelijke correcties doorgaan. RobotCode beheert zijn eigen meldingen.
- Een statische resource kan bewust tijdelijk ontbreken. Beperk verwijderen tot Broken en All en behoud één Undo.

## Migration Plan

Geen datamigratie. Schrijf geen instellingen. Expliciete waarden behouden voorrang. Ook bestaande gebruikers zonder eigen waarden krijgen de nieuwe standaard. Met `off` blijft markering mogelijk en met `enabled: false` vervalt ook de achtergrondcontrole. Test de vier opdrachten met dezelfde demo als de bestaande Quick Fixes. Houd het vorige geïsoleerde pakket beschikbaar voor terugkeer.
