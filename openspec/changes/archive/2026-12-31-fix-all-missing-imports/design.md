# Design — Fix All Missing Imports

## Context

De Quick Fix in `src/fixes.ts` controleert één diagnose en bronrevisie. `src/search.ts` bepaalt welke namen al zichtbaar zijn. `src/plan.ts` berekent één invoeging. Een reeks losse Quick Fixes zou de documentversie na de eerste keuze veranderen en meerdere Undo-stappen veroorzaken.

## Goals / Non-Goals

Behoud de bestaande syntaxgrenzen, lokale catalogus en individuele editoracties. Geen automatische actie bij opslaan, nieuwe standaardtoets, herschrijven van aanroepen, importverwijdering, modelverkeer of uitgebreid selectietabblad.

## Decisions

### Eén opdracht en één uitgangssituatie

Koppel de drie ingangen aan dezelfde opdracht. Gebruik voor Ctrl+. de bestaande diagnosecontrole, ook als die specifieke naam geen kandidaat heeft. Laat de opdracht alle actuele `robotcode / KeywordNotFound`-meldingen ophalen. Bewaar documentidentiteit, versie, tekst, diagnosebereiken en catalogusgeneratie. Groepeer ondersteunde cellen per genormaliseerde naam met alle regelnummers. Vermeld onzekere of niet-ondersteunde gevallen apart. Vermijd een tweede parser en een algemene herstelactie die bij opslaan kan starten.

### Beoordeel de combinatie

Bepaal eerst alle exacte kandidaten in de oorspronkelijke situatie. Groepeer per brontype en importpad of librarynaam. Bereken de zichtbare definities inclusief afhankelijkheden voor de gekozen set en vergelijk ze met de beginsituatie. Laat een directe import weg als een andere geselecteerde bron dezelfde definitie al levert. Gebruik de volgorde van eerste aanroep voor een stabiele diff.

Een eerste treffer kiezen zou een conflict kunnen verbergen. Toon bij Reset Account beide oorspronkelijke bronnen, ook als Log In As Customer auth.resource nodig heeft. Bij overslaan mag auth.resource die keuze niet alsnog invullen. Laat de gebruiker de keuze herzien of beide betrokken voorstellen weglaten. Behoud bijvoorbeeld Collections. Blokkeer ook combinaties die een bestaande binding onzeker maken. Herbereken na elke keuze.

### Selectie en bevestiging

Gebruik bij gemengde resultaten een Quick Pick met vooraf geselecteerde veilige imports en een vervolgstap per conflict. Houd eerdere keuzes vast bij teruggaan. Toon onopgeloste namen met regelnummers en redenen. Sla selectie alleen over bij een volledig eenduidig plan.

Maak met de bestaande opmaakregels één invoegblok in het geheugen. Losse invoegingen op dezelfde positie kunnen Settings verdubbelen. Toon de volledige oorspronkelijke en voorgestelde tekst als alleen-lezen diff, inclusief onopgeslagen tekst. Bied afzonderlijk bevestigen en annuleren aan. Sluiten ruimt de tijdelijke preview op.

### Opnieuw controleren

Keer na bevestiging terug naar het oorspronkelijke document. Controleer de doelidentiteit, versie, schrijfbaarheid, RobotCode, diagnoses, catalogus en bronrevisies opnieuw. Vergelijk de herberekende selectie en diff met het bevestigde voorstel. Breek af bij afwijking. Voer één editorbewerking uit zonder opslaan.

## Risks / Trade-offs

- Een diff verplaatst de focus. Toets in een geïsoleerde host dat sluiten, wisselen van doel en Undo veilig werken voordat de volledige interface wordt gebouwd.
- Bestandsevents kunnen achterlopen, zoals bij de MVP. Test verwijdering tijdens de preview en documenteer de grens van de hercontrole.
- Conservatieve conflictcontrole kan minder imports opleveren. Toon per betrokken bron de reden en laat onafhankelijke keuzes beschikbaar.

## Migration Plan

Geen instellingenmigratie. Controleer de bestaande routes met importcontrole aan en uit. Bij terugdraaien vervallen de nieuwe opdracht en menu-ingangen zonder wijzigingen aan gebruikersbestanden.
