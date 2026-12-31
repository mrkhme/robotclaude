# Tasks — Fix All Missing Imports

## 1. Preview en herstel bewijzen

- [x] 1.1 Test in de geïsoleerde VS Code-host met RobotCode en een onopgeslagen suite een alleen-lezen diff met twee imports. Controleer sluiten, annuleren, focus, doelwisseling, bevestigen en exact herstel met één Undo.
- [x] 1.2 Leg in docs/research/fix-all.md de versies, begintekst, diff en uitkomst vast. Beschrijf in docs/developer/fix-all.md hoe de hostproef herhaald wordt en controleer die stappen.

## 2. Gezamenlijk importplan

- [x] 2.1 Verzamel actuele diagnoses voor het hele document. Test normalisatie, herhaalde aanroepen, niet-ondersteunde cellen, onbekende namen met regelnummers en isolatie per projectmap.
- [x] 2.2 Combineer exacte bronnen. Test Start Session en Check Connection in beide volgordes met Collections, bestaande imports, cycli en onzekere paden. Verwacht geen dubbele of overbodige regels.
- [x] 2.3 Bereken conflicten na iedere keuze opnieuw. Test Reset Account met Log In As Customer bij kiezen, overslaan en herzien. Bewijs dat onafhankelijke imports beschikbaar blijven en bestaande aanroepen beschermd zijn.
- [x] 2.4 Vorm één invoegblok. Vergelijk volledige teksten met en zonder Settings, CRLF, commentaar en vervolgregels. Weiger dubbele Settings.
- [x] 2.5 Documenteer de beslisregels in docs/developer/fix-all.md en de gebruikersgevolgen in docs/user/auto-import.md. Controleer beide met het voorbeeld van auth.resource en admin.resource.

## 3. Editorintegratie

- [x] 3.1 Bouw Quick Pick met voorselectie en bronkeuze. Test directe preview bij volledige zekerheid, 18 van 20 oplosbaar, nul treffers, alles uitvinken, teruggaan en Escape.
- [x] 3.2 Koppel de diff aan hercontrole en één bewerking. Test gewijzigde diagnose, bronverwijdering, documentwijziging, ontbrekende RobotCode, alleen-lezen doel en annuleren. Controleer dat geen gedeeltelijke edit of opslag plaatsvindt.
- [x] 3.3 Registreer de drie ingangen. Controleer in de host Ctrl+. bij een ontbrekend keyword, het opdrachtenpalet en het submenu RobotClaude met Imports controleren aan en uit. Test .robot en .resource en controleer dat opslaan niets start.
- [x] 3.4 Doorloop docs/user/auto-import.md en docs/user/configuration.md met de demo en Collections. Beschrijf in docs/developer/fix-all.md de hosttests en controleer de verwachte diff en Undo.
- [x] 3.5 Controleer README.md, CHANGELOG.md, beide documentatiestartpagina’s en docs/decisions/ op gevolgen. Leg blijvende keuzes met alternatieven vast en controleer alle gewijzigde links en voorbeelden.

## 4. Integratiecontrole

- [x] 4.1 Draai npm run verify en npm run package. Test de geïnstalleerde VSIX in een schoon profiel met RobotCode, inclusief beide MVP-routes en importcontrole. Leg diagnoseherstel, dry-run van een volledig herstelde suite en resterende onbekende meldingen bij gedeeltelijk herstel vast in docs/research/fix-all.md.
- [x] 4.2 Vergelijk het bewijs met alle scenario’s, noteer beperkingen en voer npx --no-install openspec validate --all --strict uit.

## Overdracht

Previewproef geslaagd, zie docs/research/fix-all.md. 67 gerichte tests geslaagd. npm run verify geslaagd met 212 unittests, negen dry-runs en 25 hostproeven. Alle drie menu-ingangen in de ontwikkelhost bekeken, statusbalk en Ctrl+Z bediend. Na de focusaanpassing slaagde ook de afzonderlijke previewproef opnieuw. 23 pakketproeven en de statusproef zonder RobotCode groen. Zie docs/research/fix-all.md voor bewijs en de beperking bij vertraagde bestandsevents. Alle 13 scenario’s beoordeeld, lokale links en strikte validatie groen. Geen open implementatietaken.
