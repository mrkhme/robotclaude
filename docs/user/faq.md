# Veelgestelde vragen

## Wanneer gebruik ik Ctrl+. of Ctrl+Space?

Gebruik **Ctrl+.** bij een [onderstreepte volledige aanroep](auto-import.md). Gebruik **Ctrl+Space** voor [aanvullen tijdens het typen](autocomplete.md). Bij beide routes kies je zelf de importbron.

## Waarom krijg ik geen importsuggestie?

- Controleer de [status van RobotCode](troubleshooting.md) en open een lokaal `.robot`- of `.resource`-bestand binnen de projectmap.
- Typ in een ingesprongen aanroep onder een test, task of eigen keyword. Zet de cursor aan het einde van de gedeeltelijke naam. Eén spatie hoort bij de naam, twee of meer beginnen de volgende cel. Een eenvoudige toekenning zoals `${result}=    ` mag ervoor staan.
- In een argument, commentaar, lege cel, declaratie of Settings verschijnt geen importkeuze. Templates, tabs, pipe-syntax en dynamische namen vallen buiten deze versie.
- Controleer of `robotclaude.completion.enabled` aan staat. Gebruik **Ctrl+Space** als VS Code de lijst niet automatisch toont en controleer de VS Code-instelling `editor.quickSuggestions`.
- Open via **Ctrl+Shift+P** het commando **RobotClaude: Catalogus**. Controleer [de libraryinstelling en het JSON-pad](configuration.md). Een onoplosbare import kan de keuze blokkeren. Als het keyword al bereikbaar is, ook via een andere resource, kan RobotCode het zelf aanvullen.

## Waarom staat dezelfde naam er twee keer?

Bij `Reset Account` leveren zowel `admin.resource` als `auth.resource` een implementatie. Kijk naar het pad naast de naam. Alleen de gekozen bron wordt toegevoegd. Is de invoer of bron intussen gewijzigd, open de lijst dan opnieuw.

## Kan ik alleen de Quick Fix gebruiken?

Ja. Zet `robotclaude.completion.enabled` in de werkruimte op `false`. De Quick Fix en de eigen suggesties van RobotCode blijven beschikbaar. Zet de instelling weer op `true` om importsuggesties te herstellen.

## Wat gebeurt er als ik annuleer?

Escape sluit de lijst zonder import. Na acceptatie herstelt één Ctrl+Z de naam en Settings samen. Bij een direct daarvoor verwijderde resource kan nog een import naar het ontbrekende bestand ontstaan; controleer de import en draai de bewerking zo nodig terug.

## Waarom verschilt de CLI van de editor?

De [CLI](cli.md) leest opgeslagen bestanden in de opgegeven map. Sla wijzigingen op, controleer de projectroot en vergelijk `robotclaude --version` met **RobotClaude: Status**. Staat daar VS Code als bron van libraries, verwijder dan de expliciete instelling als je de projectwaarde wilt gebruiken. Een lege lijst schakelt de catalogus voor libraries uit. De editor toont importmeldingen pas na het aanzetten van de [controle](configuration.md).
