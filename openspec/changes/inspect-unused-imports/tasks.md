# Taken

## 1. Analyse
- [x] 1.1 Leg de Robot-proef vast in docs/research/import-usage.md en motiveer de grenzen in docs/decisions/ADR-003-importcontrole.md. Controleer indirect gebruik en variabelen.
- [x] 1.2 Implementeer lokale analyse en toets directe, indirecte en onzekere gevallen met npm run test:unit -- usage.

## 2. Editor
- [x] 2.1 Voeg instelling, meldingen en overzicht toe. Controleer aan en uit naast RobotCode in een geïsoleerd profiel.
- [x] 2.2 Test preview, afbreken, gewijzigde context, bevestiging en exacte Undo in de host met een Robot-dry-run.
- [x] 2.3 Beschrijf het voorbeeld in docs/user/configuration.md en reproductie in docs/developer/testing.md. Controleer README, CHANGELOG, roadmap, ADR en links.

## 3. Integratie
- [x] 3.1 Voer npm run verify, strikte validatie en de geïsoleerde pakketmatrix uit. Vergelijk de bewaarde MVP-hash en noteer uitkomsten.

Analyse · Tien Robot-uitvoeringen en 22 unittests. De editor en pakketcontrole volgen.
Editor · npm run verify groen met 195 unittests, negen dry-runs en 20 hosttests. De statusmock is uitgebreid. Na een timeout in de volledige reeks zijn schone buffers van verwijderde bestanden uitgesloten. De herhaling slaagde. 131 interne verwijzingen gecontroleerd. Volgende stap is de geïnstalleerde pakketmatrix.
Afronding · Zie docs/research/import-usage.md voor pakket 0.6.0, SHA-256, 18/18 en de statusproef zonder RobotCode. MVP-hash gelijk. Alle scenario’s gecontroleerd. Initialisatie, externe gebruikers en de tijd tussen controle en bewerking blijven beperkingen. Geen open implementatietaak.
