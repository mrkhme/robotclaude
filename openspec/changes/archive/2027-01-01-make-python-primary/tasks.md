# Migratie naar een zelfstandig Python-product

## 1. Inventaris en bewijs

- [x] 1.1 Controleer de eerdere pakketproef en voer npm ci, npm run setup en npm run doctor uit. Vul docs/research/python-product.md met alle opdrachten, providers, CLI-routes en functies uit het ontwerp. Noteer per functie invoer, huidige eigenaar, beoogde CLI en verwachte uitvoer.
- [x] 1.2 Herhaal de RobotCode 2.9.0-proef voor editor en optionele CLI-onderdelen analyze en lint. Bewijs in docs/research/robotcode-overlap.md welke publieke invoer voor ontbrekende keywords en resources veilig beschikbaar is. Houd afhankelijke taken open bij onvoldoende dekking.
- [x] 1.3 Leg referentie-uitvoer, exitcodes, editorbewerkingen, pakketinhoud en timings van dezelfde fixtures vast in docs/research/python-product.md.
- [x] 1.4 Inventariseer per scenario in test/unit en test/host de functionele controles, clientcontroles en protocoltests. Leg in docs/research/python-product.md de oorspronkelijke test en de benodigde dekking vast.

## 2. Productmappen en bouw

- [x] 2.1 Verplaats Python-bronnen, manifest en tests naar python/. Pas pakketbouw en importpaden aan. Test het wheel buiten de checkout in een schone omgeving zonder editor of Node.
- [x] 2.2 Verplaats extensie, manifest en editortests naar vscode/ en gezamenlijke proeven naar integration-tests/. Controleer lockfile, rootcommando’s, CI, testhost, runtime, VSIX-inhoud en versiegelijkheid na een nieuwe installatie.
- [x] 2.3 Werk AGENTS.md, docs/developer/architecture.md en docs/developer/releasing.md bij met de werkelijke paden en reproduceerbare afzonderlijke bouwstappen.

## 3. CLI en kern per functie

Voer 3.6 bij elke functie uit vóór verwijdering van bestaande controles.

- [x] 3.1 Test gelijke hulp en exitcode 0 zonder argumenten en met --help. Test --version, ongeldige invoer, bestaande check imports met tekst en JSON en conversie in beide richtingen op ongewijzigde bronnen.
- [x] 3.2 Ontsluit catalogus, status, suggesties en referenties. Test bronpaden, bereik, conflicten en onvolledige invoer zonder editor.
- [x] 3.3 Lever projectgraaf, impact, filters en Markdown met Mermaid vanuit Python. Vergelijk de uitvoer met de referentiedemo en controleer cycli en verborgen suites.
- [x] 3.4 Bied bestaande importvoorstellen, bronkeuze, padherstel en afzonderlijke verwijdering aan via de CLI. Test standaardvoorstel, --dry-run en --apply op geïsoleerde kopieën met onzekere en gewijzigde bronnen, schrijfproblemen, bestandgrenzen, Unicode en CRLF.
- [x] 3.5 Documenteer argumenten, voorbeelden, stdout, stderr, exitcodes en gevolgen per opdracht in docs/user/cli.md en fixtures en reproduceerbare proeven in docs/developer/testing.md.

- [x] 3.6 Migreer functionele controles naar python/tests en test CLI-uitvoer en exitcodes zonder VS Code. Koppel in docs/research/python-product.md elk oud scenario aan de vervangende test en het geslaagde resultaat voor dezelfde invoer, verwachte uitkomst, fouten en grensgevallen. Verwijder pas daarna de overeenkomstige TypeScript-controle.

## 4. Dunne editorclient

- [x] 4.1 Koppel elke geïnventariseerde functie aan dezelfde Python-implementatie via het lokale proces. Verwijder dubbele beslisregels en exportlogica. Controleer het protocol en foutgedrag bij een onjuiste runtime en een onvertrouwde map.
- [x] 4.2 Vergelijk alle resultaten uit stap 1 op gelijke opgeslagen invoer in integration-tests/. Test apart lokale buffers, gewijzigde diagnoses, annuleren, selecties, één Undo en herstel na procesuitval. Leg verschillen en prestatiegrenzen vast.
- [x] 4.3 Richt scripts/demo.ps1 en het geïsoleerde terminalprofiel in. Test Get-Command robotclaude, hulp, versie en check imports . in de geïntegreerde terminal vóór en na herstart. Beschrijf startpad en uitkomsten in docs/user/getting-started.md en docs/developer/releasing.md.

- [x] 4.4 Behoud in vscode/tests de controles voor menu’s, instellingen, Quick Picks, buffers, runtime en Undo. Test het procesprotocol aan beide kanten. Controleer de inventaris uit 1.4 op ontbrekende scenario’s en documenteer de verdeling en testcommando’s in docs/developer/testing.md.

## 5. Gezamenlijke acceptatie

- [x] 5.1 Controleer README, CHANGELOG, ADR 007, voorbeelden, verwijzingen en de aansluiting van unify-import-fixes. Controleer dat elk zelfstandig onderdeel aantoonbaar via de CLI werkt.
- [x] 5.2 Bouw met npm run wheel, npm run runtime en npm run build. Draai npm run test:python, npm run verify en npx --no-install openspec validate --all --strict. Vergelijk met docs/research/performance.md.
- [x] 5.3 Voer npm run package en pwsh -NoProfile -File scripts/demo.ps1 uit vanaf een schone broncommit. Bewaar de geïsoleerde versie onder %USERPROFILE%\RobotClaude-Test\<versie>-<commit>\. Test pakket en CLI op dezelfde demo, Stop en herstart met Start.cmd. Leg broncommit, SHA-256 van wheel, runtime en VSIX, bevindingen en exacte startinstructie vast.

## Overdracht

Alle 20 taken uitgevoerd. Zie [pakketproef en testverdeling](../../../../docs/research/python-product.md), [diagnosegrens](../../../../docs/research/robotcode-overlap.md) en [startstappen](../../../../docs/user/getting-started.md). Automatische diagnoseverzameling via analyze blijft uitgesloten. Bij ontbrekende publieke diagnoses meldt de CLI de beperking. De eerste time-out na Undo is beschreven bij de geslaagde herhaling. Publiceren valt buiten deze change. Vervolg met unify-import-fixes.
