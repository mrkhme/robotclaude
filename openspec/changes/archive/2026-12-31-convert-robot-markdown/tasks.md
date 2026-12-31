# Taken voor 8a en 8b

Zie de voortgang en resterende controles onderaan.

## 1. Bewijs de technische voorwaarden

- [x] 1.0 Controleer de oplevering van item 12 en vergelijk conversie in RobotCode-editor en CLI inclusief optionele onderdelen. Leg versies, overlap en ontbrekend gedrag vast in `docs/research/robot-markdown.md`. Dupliceer geen bestaande functionaliteit.

- [x] 1.1 Test hernoemen en tekstwijziging in beide richtingen in de geïsoleerde VS Code-host met `login.robot`. Controleer schijf, actieve editor, één Undo, bestaand doel en een geforceerde schrijffout. Leg de uitkomst vast in `docs/research/robot-markdown.md`. Blokkeer afhankelijke bestandsbewerkingen als herstel faalt.
- [x] 1.2 Vergelijk met de vastgelegde Python-omgeving Robot-model en dry-run van fixtures met Collections, relatief Resource-pad, tags, documentatie en vervolgregels. Controleer verborgen Settings ook in VS Code-preview. Beschrijf de reproduceerbare proef in `docs/developer/robot-markdown.md`.
- [x] 1.3 Leg de bewezen aanpak, alternatieven en gevolgen vast in `docs/decisions/robot-markdown.md` en koppel het bewijs. Controleer dat beide conversierichtingen en foutpaden gedekt zijn.

## 2. Bouw de lokale conversie

- [x] 2.1 Implementeer tekstbehoud en inverse controle in de gedeelde Python-kern. Test bytegelijkheid vanuit beide formaten inclusief BOM, CRLF, LF, Unicode, tabs, lege regels en ontbrekende laatste newline. Leg de testopdracht vast in `docs/developer/robot-markdown.md`. Test `robotclaude convert tests/login.robot` vanuit de projectroot via het geïnstalleerde wheel. Controleer binaire stdout, fouten op stderr, exitcodes, een pad buiten de map en ongewijzigde bestanden.
- [x] 2.2 Test herstel zonder externe staat met meerdere blokken, beide soorten begrenzers, tabellen, Python, afbeeldingen, commentaar en gewijzigde koppen. Controleer na drie wisselingen dat bewerkte tekst en testercode elk eenmaal aanwezig zijn.
- [x] 2.3 Blokkeer beschadigde markeringen, ongesloten blokken, onzekere syntax en verlies. Controleer per negatieve fixture de reden en locatie. Documenteer markeringen en grenzen in `docs/developer/robot-markdown.md` met een herstelvoorbeeld.

## 3. Maak de presentatie instelbaar

- [x] 3.1 Registreer alle twaalf opties uit het ontwerp in `package.json`. Test elke schakelaar apart, standaardwaarden, mapvoorrang en combinaties van verborgen secties en koppen. Vergelijk de configuratie uit `[tool.robotclaude.markdown]` per optie met een expliciete editorwaarde, inclusief `false` en ongeldige typen.
- [x] 3.2 Test in de Markdown-preview zichtbare stappen, verborgen technische regels, inhoudsopgave en speciale tekens. Bewijs dat `-->` in verborgen code blokkeert en dat `[Documentation]` uitsluitend Robot-code blijft. Herhaal de modelvergelijking uit 1.2 met gegenereerde bestanden.
- [x] 3.3 Beschrijf in `docs/user/configuration.md` elke optie, voorrang en zichtbaarheid van broncode. Controleer het voorbeeld met alleen `hideSettings` gewijzigd. Voeg de testmatrix toe aan `docs/developer/robot-markdown.md`.

## 4. Koppel de opdracht aan VS Code

- [x] 4.1 Test palet, submenu en zelf toegewezen sneltoets met beide extensies. Controleer diff, annuleren en sluiten. Voer de bestaande Fix All-previewtests opnieuw uit. Toets de nieuwe JSONL-aanvraag met de CLI-bytes uit 2.1. Test onbetrouwbare mappen, overschrijding van de berichtlimiet, annulering en herstart tussen preview en bevestiging.
- [x] 4.2 Pas de bewezen bestandsbewerking toe. Test gewijzigde bron, onopgeslagen editor, gewijzigde opties, laat doelconflict, fout, herstel en Undo via `npm run test:integration`. Controleer dat andere bestanden intact blijven.
- [x] 4.3 Laat `docs/user/robot-markdown.md` de wisseling van `login.robot` met eigen uitleg en terug demonstreren. Herhaal de stappen inclusief Undo. Beschrijf padwijziging en beperkingen van importhulp. Controleer README, CHANGELOG, voorbeelden en interne links. Neem het alleen-lezen CLI-voorbeeld op in `docs/user/cli.md`.

## 5. Verifieer het geheel

- [x] 5.1 Draai `npm run verify`, `npm run package` en `npx --no-install openspec validate --all --strict`. Controleer pakketinhoud en documenteer resultaten en resterende risico’s in `docs/research/robot-markdown.md`.
- [x] 5.2 Test de VSIX met RobotCode in een schoon profiel. Controleer alle scenario’s, één gevonden suite per wisseling, preview, dry-run en herstel. Noteer versies, pakket-hash en bewijs per scenario in hetzelfde onderzoeksverslag.
- [x] 5.3 Lever de versiegebonden testomgeving met `Start.cmd` volgens [AGENTS.md](../../../../AGENTS.md#definition-of-done). Herstart de demo na afsluiten, vergelijk CLI en editor op identieke uitvoer en fouten en test uitval van de beheerde Python-omgeving. Herhaal de stappen uit `docs/user/getting-started.md` en vermeld het volledige startpad bij overdracht.

## Voortgang 0.9.0

De [pakketproef](../../../../docs/research/robot-markdown.md) beschrijft de bediening, CLI-pariteit, dry-run, uitval en herstel. Zie [het pakket](../../../../docs/research/dependencies.md#pakketproef-090) voor hashes, herstart en prestatiecontrole. Externe gelijktijdige schrijvers blijven een risico. De volgende uitbreidingen 8c en 8d vallen buiten deze change.
