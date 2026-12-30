# Design

## Context

Lokaal gezien bij d-biehl.robotcode 2.9.0 en VS Code 1.151.1. De Python-bron noemt robotcode en KeywordNotFound. De editorweergave, timing en symbolendekking zijn onbewezen.

## Goals / Non-Goals

Bouw een kleine publieke koppeling en een reproduceerbare beslisproef. Geen imports uit private Python-modules, tweede language server of wijziging van RobotCode.

## Decisions

### Observatieprotocol

1. Open een tijdelijke kopie van tests/login.robot met twee ontbrekende keywords, één bekend BuiltIn-keyword en een aparte argumentfout. Noteer OS, host, extension-id, versie, Python, Robot Framework, taal-ID en relevante analyse-instellingen.
2. Lees extensions.getExtension en de initiële languages.getDiagnostics. Abonneer ook op onDidChangeDiagnostics. Vergelijk URI, source, code als waarde of object met value, range en de actuele keywordcel. Gebruik geen vertaalde fouttekst als sleutel. Test na typen, plakken en wisselen van editor.
3. Vraag via vscode.executeCodeActionProvider bestaande acties op. Test de diagnostiek eerst zonder RobotClaude-acties. Pas in de testfixture een bekende import toe, wacht gebeurtenisgestuurd met een begrensde timeout en controleer dat de andere fout blijft staan. Herhaal na Undo en met Collections.
4. Vraag vscode.executeWorkspaceSymbolProvider naar unieke en dubbele namen vóór openen, na openen, na hernoemen en na verwijderen. Vergelijk URI, type en naam met een referentielijst. Meet ook of vscode.executeCompletionItemProvider bij een gedeeltelijke naam aanvullende suggesties toelaat.
5. Probeer in de geïsoleerde host een testsuggestie met additionalTextEdits. Controleer accepteren, annuleren, wijziging tijdens de lijst, één Undo en coexistente RobotCode-suggesties. Een providerlijst alleen bewijst geen acceptatiegedrag.

### Beslismatrix

Leg meetwaarden en mislukte gevallen vast in docs/research/robotcode-compatibility.md. Hergebruik symbolen pas bij volledige dekking van de fixture inclusief gesloten bestanden, stabiele locatie en actuele wijzigingen. Anders lokale resource-index. Ontbreekt een betrouwbaar diagnosekenmerk, blokkeer 04 en onderzoek een expliciete opdracht op de cursorpositie. Als een gecombineerde edit niet betrouwbaar kan, blokkeer 05 en ontwerp een aparte selectieopdracht ter beoordeling. Verander de MVP niet stilzwijgend.

### Levensduur

Registreer geen harde extensionDependency die de statusfunctie bij ontbrekende RobotCode onmogelijk maakt. Onderscheid ontbrekend, inactief, actief met onbevestigde analyse en waargenomen analyse. Controleer aanwezigheid opnieuw bij gewijzigde extensies. Een schoon bestand bewijst geen defect. Ruim listeners en timers op bij deactivatie.

## Risks / Trade-offs

Trage initialisatie → log uitsluitend fasen en tijden van de fixture. Een verouderde range → controleer opnieuw in het actuele document. Dubbele providers → vergelijk met de uitgangsmeting.

## Migration Plan

Start met de lokaal aangetroffen versies en leg de ondergrens pas vast na tests. Bij regressie de betrokken route uitzetten en status beschikbaar houden.
