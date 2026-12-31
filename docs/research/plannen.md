# Plancontrole bij de gedeelde kern

31 december 2026. De inventaris van `npx --no-install openspec list --json` omvatte item 12 en de zes wijzigingen hieronder. Alle vier de artefacten per wijziging waren aanwezig. Conversie en diagrammen blijven voorstellen. De CLI biedt hiervoor nog geen opdracht. Historische proeven en het archief zijn ongewijzigd.

## RobotCode en afbakening

Naast de [proef met RobotCode 2.9.0](robotcode-overlap.md) zijn de opdrachten onder `contributes.commands` in het geïsoleerde extensiemanifest bekeken. De lijst bevat onder andere de keywordboom, documentatieviewer, bronlocaties en notebooks. De taalserver bevat ook verwijzingen en navigatie. Laat bestaande navigatie, zichtbare aanvullingen, documentatie, opmaak en individuele diagnoses daar. De proef vond geen opdracht voor een bytegetrouwe wisseling van een suite met toelichting, een projectbrede Mermaid-weergave met impact of de voorgestelde begrensde rangschikking op intentie.

In de aparte proefomgeving met analyze en lint zijn ook de volgende opdrachten gecontroleerd.

```powershell
.venv/overlap/Scripts/robotcode.exe --help
.venv/overlap/Scripts/robotcode.exe analyze --help
.venv/overlap/Scripts/robotcode.exe analyze code --help
.venv/overlap/Scripts/robocop.exe list reports
.venv/overlap/Scripts/robocop.exe list formatters
```

De algemene analysehulp noemt dependency graphs. De geregistreerde subopdrachten waren alleen `code` en `cache`. Bij `code` ontbrak een diagramoptie. De optie `--collect-unused` gaat over definities van keywords en variabelen. De rapporten en formatters van Robocop 9.6.1 boden geen van de beoogde diagrammen of een omkeerbare omzetting met behoud van vrije tekst. Dit is een eerste vergelijking. Beproef vóór elke implementatie de dan ondersteunde versies en publieke ingangen op vertrouwde fixtures. Bij dekking volgt hergebruik of een verwijzing.

## Plannen bij oplevering van 0.8.0

Elke cel benoemt de wijziging in het betreffende artefact. De [architectuur](../decisions/shared-core.md) bepaalt de grens tussen de beheerde kern en VS Code. De kern berekent, de editor beheert de bediening en bewerkingen.

| Voorstel en voorganger | Ontwerp | Scenario’s | Taken |
| --- | --- | --- | --- |
| [06](../../openspec/changes/suggest-keywords-with-ai/proposal.md) na 05. Behoud [stopbesluit](ai-evaluation.md) en geen koppeling in de CLI. | Kandidaat en plan uit de actuele kern, toestemming en tijdelijke ID’s in de editor. | Onderscheid weigering van ontbrekende analyse. Verwerp verouderde koppelingen. | Historische 15 taken behouden. Alleen 4.1 blijft open met aparte providerkeuze, toegestane gegevens en herhaling van de lokale controle. |
| [8a en 8b](../../openspec/changes/archive/2026-12-31-convert-robot-markdown/proposal.md) na 12. Voorgestelde CLI levert uitsluitend doelbytes. | Zelfde conversiefunctie, projectopties onder tool.robotclaude.markdown en expliciete editorwaarden per optie. | Leg uitval, fouten en verschillende voorkeuren vast. | 16 open. Vergelijk bytes, instellingen, procesuitval en herstel. 8c en 8d blijven afzonderlijk. |
| [11a](../../openspec/changes/archive/2026-12-31-map-suite-dependencies/proposal.md) na 12 met bestaande catalogus en importcontrole. | Deel Project en de directe importregels. Maak een eigen aanvraag voor de volledige graaf. | Sta de beheerde kern toe en sluit projectcode en laden van onderzochte libraries uit. | 8 open. Test onder meer mapgrenzen, buffers, uitval en regressies. |
| [11b](../../openspec/changes/archive/2026-12-31-trace-import-impact/proposal.md) na 11a. | Keuze in de editor, omgekeerde index en bereik in beide richtingen in Python. | Geen oude of mapoverschrijdende selectie. | 8 open. Test bufferwijziging en verlopen startpunten. |
| [11c](../../openspec/changes/archive/2026-12-31-highlight-unused-dependencies/proposal.md) na 11a en 11b met bestaande importcontrole. | Hanteer één bronrevisie voor graaf en bevindingen uit robotclaude/usage.py. | Trek oude markeringen in bij configuratie- en bronwijzigingen. | 8 open. Vergelijk regelnummers met de CLI na opslaan en controleer de uitgeschakelde toestand. |
| [11d](../../openspec/changes/archive/2026-12-31-explore-dependency-diagrams/proposal.md) na 11a–11c. | Laat de webview uitsluitend via de editor de bestaande analyseresultaten gebruiken. | Geen navigatie of export bij vervallen revisie. | 8 open. Test herstart tussen interacties en behoud van impact en bereikbaarheid bij filtering. |

Elk van de vier diagramplannen heeft een nieuwe taak 1.0 voor de RobotCode-proef en een aangevulde pakketproef met herstart. De zes plannen zijn elk afzonderlijk gecontroleerd met `npx --no-install openspec validate <naam> --strict`. De historische afvinkingen in 06 gelden alleen voor het oorspronkelijke lokale experiment. Controle van de gemigreerde testdubbel valt onder 5.5 van item 12.

## Hoofdspecificaties

| Specificatie vóór synchronisatie | Besluit |
| --- | --- |
| [development-environment](../../openspec/specs/development-environment/spec.md) | Ongewijzigd. De runtime blijft een apart pakket. Status en pakketcontrole blijven vereist zonder ontwikkelmap. |
| [import-usage-review](../../openspec/specs/import-usage-review/spec.md) | Ongewijzigd. De schakelaar, onzekerheid, bevestiging en Undo blijven editorvereisten. De zelfstandige CLI krijgt een eigen contract. |
| [keyword-catalog](../../openspec/specs/keyword-catalog/spec.md) | Delta van item 12. Vervang uitsluitend het algemene verbod op Python in het Library-scenario door gebruik van de vertrouwde kern zonder projectcode of laden van de onderzochte library. |
| [keyword-completion](../../openspec/specs/keyword-completion/spec.md) | Ongewijzigd. De invoerpositie, bronkeuze, actualiteit en gecombineerde Undo gelden ook na de migratie. |
| [keyword-imports](../../openspec/specs/keyword-imports/spec.md) | Ongewijzigd. Quick Fix en Fix All behouden hun controles en expliciete toepassing. |
| [project-documentation](../../openspec/specs/project-documentation/spec.md) | Ongewijzigd. Dezelfde eisen aan voorbeelden, herleidbaarheid en doelgroep gelden voor CLI en installatie. |
| [robotcode-compatibility](../../openspec/specs/robotcode-compatibility/spec.md) | Ongewijzigd. Status, actuele diagnose en eigen acties van RobotCode blijven vereist naast de runtimecontrole. |

Item 12 zelf levert via OpenSpec ook de nieuwe specificaties `shared-analysis` en `import-check-cli`. Voorstel en ontwerp blijven de basis voor de migratie. De taken houden bewijs en voortgang bij. De drie delta’s zijn de enige benodigde wijzigingen van de hoofdstructuur. Synchroniseer ze uitsluitend via de archiefprocedure na volledige verificatie.
