# Twee producten in één repository

## Context

`robotclaude/cli.py` biedt check en convert. `src/process.ts` start `robotclaude.server`. Beide bereiken Project, maar `src/fixAll.ts` en `src/repair.ts` sturen herstel met editorinformatie en `src/diagram.ts` maakt Mermaid. De demo installeert al een wheel. `CLI.cmd` voert uitsluitend de importcontrole uit.

## Goals / Non-Goals

Lever een zelfstandig wheel zonder Node of VS Code als gebruiksvereiste en een apart verpakte desktopclient. Behoud RobotCode, vertrouwde mappen, bestandgrenzen, snelle reacties en de bestaande editorervaring. Geen splitsing van versiebeheer, publicatie of nieuwe analyse van Robot Framework.

## Decisions

1. Groepeer pyproject.toml, src/robotclaude en tests onder `python/`. Zet extensiemanifest, broncode en editortests onder `vscode/`. Deel `integration-tests/`, voorbeelden, scripts, docs en OpenSpec vanuit de hoofdmap. Laat de bestaande npm-opdrachten daar de bouw aansturen. Houd één versie en controleer de koppeling van wheel, runtime en VSIX.
2. CLI en server zijn twee ingangen van hetzelfde pakket. De CLI leest opgeslagen bestanden. De server ontvangt ook buffers en geeft voorstellen terug. Importkeuze, conflictcontrole, conversie, diagraminhoud en exportberekening hebben elk één Python-implementatie. Een CLI-proces per toetsaanslag zou de opstartkosten steeds herhalen.
3. Maak per functie een tabel met huidig gedrag, benodigde invoer, Python-functie, CLI-aanroep, editoractie en vergelijkingsproef. Neem ook aanvulsuggesties, referenties, impact en filters mee. Voorstel voor de commandonamen is `catalog`, `status`, `graph`, `suggest`, `references` en `fix imports`. Laat de help per opdracht de argumenten en voorbeelden geven. Alleen interacties zoals sneltoetsen, cursor, weergave en Undo zijn editorspecifiek.
4. Onderzoek eerst de openbare RobotCode-routes voor benodigde diagnoses op schijf. Test met dezelfde fixture als de editor en zonder projectcode te laden. Als een veilige route ontbreekt, documenteer ontbrekende invoer, laat de functie open en lever geen schijnbaar volledig resultaat. Gebruik geen private RPC of zelfgebouwde vervanging.
5. Laat `fix imports <pad>` standaard een voorstel tonen. Alleen expliciet `--apply` mag na hercontrole bestanden vervangen. Ondersteun `--dry-run` voor automatisering. Verwerk onduidelijke keuzes alleen met expliciete bronkeuze. Geef bestandsresultaten en fouten afzonderlijk terug. De editor gebruikt het voorstel en past zelf één herstelbare bewerking toe.
6. Voeg in het geïsoleerde testprofiel de eigen map `python\Scripts` vooraan toe aan het zoekpad van nieuwe terminals. Start in de demo. Controleer de gevonden executable ook na herstart. Behoud CLI.cmd voor bestaande proeven.

## Testverdeling

Migreer per scenario. Test bijvoorbeeld de Mermaid-inhoud uit `test/unit/dependencies.test.ts` in Python en behoud de controle van de VS Code-opdracht in de client. Test CLI-uitvoer en exitcodes vanuit Python, het procesprotocol aan beide kanten en de overeenstemming van CLI en editor met gedeelde fixtures. Vergelijk de gecontroleerde uitkomsten, ook bij fouten en grensgevallen. Het aantal tests alleen bewijst geen gelijkwaardige dekking.

## Risks / Trade-offs

- Verplaatste bestanden kunnen installatie, tests en pakketinhoud breken. Vergelijk vóór en na elke fase manifesten, ingangen en versiecontroles.
- Een gewisselde bron kan het voorstel ongeldig maken. Controleer inhoud en projectgrens opnieuw vóór schrijven, vervang per bestand atomair en rapporteer eventuele eerdere successen bij een fout.
- Verschillen in buffers, versies en instellingen beïnvloeden de uitkomst. Vergelijk gelijke invoer en test afwijkingen afzonderlijk.

## Migration Plan

Leg referentieresultaten vast, verplaats de producten, ontsluit bestaande mogelijkheden via de CLI en koppel vervolgens de editor aan diezelfde functies. Behoud de vorige testomgeving integraal als terugweg. Begin pas aan uitgebreid Fix All na geslaagde zelfstandige en gezamenlijke pakketproeven.
