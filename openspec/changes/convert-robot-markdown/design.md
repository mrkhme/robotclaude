# Ontwerp voor één uitvoerbare suite

## Context

Zie [voorstel](proposal.md) en [scenario’s](specs/robot-markdown-conversion/spec.md). De diff in `src/preview.ts` gebruikt nu Robot-paden en een vaste titel. De gedeelde scan in `robotclaude/domain.py` herkent Markdown als onvolledige dekking. Behoud die waarschuwing.

Een verkennende parserproef met Robot Framework 7.5.1 en markdown-it-py 4.4.0 liet een import binnen HTML-commentaar in het Robot-model staan. Een ontbrekende afsluiting maakte uitleg tot testnaam. Een ingebedde `-->` brak de weergave. Dit bewijst nog geen correcte uitvoering in VS Code.

## Goals / Non-Goals

**Doel** is lokaal wisselen met controle op zowel exact tekstherstel als uitvoerbare betekenis. Beide controles zijn nodig omdat een foutieve omzetting toch omkeerbaar kan zijn.

**Buiten bereik** vallen losse `.md`-bestanden, resources, mapbewerkingen, hernoemen van verwijzingen in andere bestanden, profielen, gegenereerde stappenlijsten en uitbreiding van importproviders.

## Decisions

### 1. Bewaar de oorspronkelijke tekst in delen

Lees opgeslagen UTF-8 als bytes en vergelijk met de editor. Bewaar BOM, regeleinden, inspringing en laatste regel. Vermijd opnieuw formatteren vanuit een syntaxisboom. Gebruik voor CLI en extensie dezelfde Python-functie die bronbytes, pad, richting en opties ontvangt en resultaat of een fout met locatie teruggeeft. De extensie gebruikt haar eigen beheerde Python-omgeving. Als die ontbreekt, blijft de bron intact en krijgt de gebruiker hersteladvies. Een tweede converter in TypeScript zou twee implementaties vereisen.

Voeg pas binnen 8a een conversieaanvraag toe aan het versiegebonden JSONL-protocol. Gebruik de projectgrenzen van `Project` en lees de opgeslagen bron afzonderlijk als bytes, ook voor een .robot.md die de importcontrole overslaat. Geef het resultaat verliesvrij door, bijvoorbeeld als base64 binnen de berichtlimiet. Weiger een te groot antwoord vóór de diff. Voer geen projectcode uit. Laat de adapter bij ontbrekend vertrouwen, uitval of een verouderde revisie de bewerking blokkeren.

Laat `robotclaude convert <bestand>` vanaf de gekozen projectroot met een relatief pad dezelfde functie rechtstreeks aanroepen. Leid de richting af uit de extensie. Schrijf uitsluitend de exacte doelbytes naar de binaire standaarduitvoer met exitcode 0. Geef bij een fout exitcode 2, lege stdout en uitleg op stderr. Dit blijft een aparte opdracht. Behoud het schema en de exitcodes van `robotclaude check imports`.

- **Robot als origineel.** Omhul intacte code met `robotframework`-blokken. Gebruik een langere afsluiting dan mogelijke conflicterende regels. Markeer toegevoegde witruimte, koppen en omhulsels met versiegebonden HTML-commentaar. Verwijder bij terugkeer alleen aantoonbaar ongewijzigde toevoegingen. Bewaar gewijzigde presentatie als eigen Markdown op dezelfde positie.
- **Markdown als origineel.** Herken gesloten `robot`- en `robotframework`-blokken met backticks of tildes. Bewaar overige tekst, originele blokgrenzen en verwijderde inspringing in begrensde Robot-commentaarregels. Geef elke tekstregel een commentaarprefix, ook bij sectiekoppen. Herstel bij terugkeer de bestaande indeling vóór toepassing van nieuwe voorkeuren. Genereer geen tweede kop waar al een bewaarde kop staat.
- **Beide richtingen.** Leg vast welk formaat de oorspronkelijke indeling levert. Gebruik expliciete begin- en eindmarkeringen met versie en identificatie per deel. Bewaar de oorspronkelijke gegenereerde kop ter vergelijking. Behandel bestaande markerachtige tekst ondubbelzinnig als tekst of stop. Weiger onbekende versies, ontbrekende paren en onduidelijke toewijzing na edits. Gebruik altijd de actuele Robot-code. Een volledige verborgen reservekopie zou wijzigingen kunnen terugdraaien en een externe database reist niet mee via Git.
- **Controle.** Voer vóór de diff een inverse conversie in geheugen uit met dezelfde indeling en vergelijk bytes. Controleer daarnaast de volgorde en inhoud van uitvoerbare regels. Blokkeer onzekere constructies zoals geneste Markdown die Robot anders interpreteert, ontbrekende blokken en onveilig splitsen van vervolgregels. Toon reden en regelnummer.

### 2. Genereer alleen bij nieuwe opmaak

Voorgestelde booleans onder `robotclaude.markdown` met VS Code-scope `resource`. Elke naam is een eigen schakelaar. De diff blijft onderdeel van de bevestiging. Voeg voor 8b dezelfde sleutels toe onder `[tool.robotclaude.markdown]` in `pyproject.toml`. Laat de kern per optie eerst de standaard uit de tabel, dan de projectwaarde en alleen in de editor een expliciete VS Code-waarde toepassen. Behoud expliciet `false`. Meld afwijkingen en blokkeer ongeldige opties. Wijzig geen instellingen tijdens conversie.

| Optie | Standaard | Effect |
| --- | --- | --- |
| `generateTitle` | aan | Bestandsnaam zonder suite-extensie |
| `generateSectionHeadings` | aan | Kop per zichtbare sectie |
| `generateTestHeadings` | aan | Kop per zichtbare test of taak |
| `generateKeywordHeadings` | aan | Kop per zichtbaar keyword |
| `generateTableOfContents` | uit | Links naar gegenereerde zichtbare koppen |
| `hideSettings` | aan | Hele Settings-sectie |
| `hideVariables` | uit | Hele Variables-sectie |
| `hideKeywords` | uit | Hele Keywords-sectie |
| `hideTags` | uit | Tags inclusief vervolgregels |
| `hideSetupTeardown` | uit | Setup en teardown inclusief vervolgregels |
| `hideTechnicalHeaders` | aan | Robot-sectieregels zoals `*** Test Cases ***` |
| `hideDocumentation` | uit | Documentation en `[Documentation]` inclusief vervolgregels |

Een verborgen sectie heeft voorrang op detailopties. De instellingen voor detailregels blijven bewaard. Laat testnamen en stappen als code staan. Escape Markdown in gegenereerde koppen. Een leeg overzicht vervalt.

Zet HTML-commentaar op eigen regels buiten het volledige technische codeblok. Sluit commentaar vóór vrije tekst. Controleer op onveilige commentaarbegrenzers en adviseer bij een conflict de betreffende optie uit te schakelen. Verborgen broncode is voor iedereen leesbaar.

````markdown
<!--
```robotframework
*** Settings ***
Library    Collections
```
-->

De klant kan de bestelling volgen.
````

### 3. Vervang de suite vanuit de editor

Registreer één opdracht zonder gereserveerde toetscombinatie. Maak de bestaande diff geschikt voor twee extensies en een eigen titel. Toon beide paden en waarschuw dat externe verwijzingen naar het oude pad kunnen breken. Controleer direct vóór bevestigde toepassing bronbytes, documentversie, opties en doel op schijf en in open editors.

Beproef een gecombineerde VS Code WorkspaceEdit voor tekst en hernoemen zonder overschrijven. Een tweede permanente suite zou dubbele uitvoering riskeren. Veronderstel geen atomiciteit bij bestandsoperaties. Bewaar de beginsituatie tot verificatie, herstel bij fouten uitsluitend eigen ongewijzigde tussenresultaten en meld bij conflicten de locatie van veiliggestelde bronbytes. Bewijs één Undo inclusief schijfstatus in de geïsoleerde host vóór vrijgave. Stop bij onvoldoende garanties.

## Risks / Trade-offs

- Extra lege regels tussen blokken kunnen onder meer vervolgregels beïnvloeden → vergelijk het Robot-model plus dry-run aan beide kanten. Houd samenhangende regels bijeen.
- Afwijkende renderers → test de ingebouwde VS Code-preview. Beloof geen geheimhouding of identieke externe weergave.
- Suitepaden en regelnummers veranderen → vermeld gevolgen voor filters, bronverwijzingen en padgevoelige tests in de diff en handleiding.
- Verlies door automatisch formatteren bij opslaan → vergelijk na toepassing de echte bytes en test herstel bij afwijking.

## Migration Plan

Geen migratie van bestaande bestanden. Alleen de opdracht start conversie. Test de verpakte extensie in een schoon profiel. Bij terugtrekking eerst met de ondersteunende versie terugwisselen of de oorspronkelijke versie uit Git herstellen na veiligstellen van lokale wijzigingen.
