# Wijzigingen

## Unreleased

- 0.7.0 voegt Fix All Missing Imports toe met bronkeuze, volledige diff en één Undo. Het nieuwe submenu RobotClaude bevat ook Imports controleren.

- 0.6.0 voegt optionele importcontrole toe met meldingen, overzicht, preview en Undo. De instelling robotclaude.unusedImports.enabled staat standaard uit.

- Startpagina’s voor gebruikers en ontwikkelaars, OpenSpec-werkwijze en besluitformaat toegevoegd.
- Lokale build, testprofielen, Robot-voorbeeld en statuscommando toegevoegd.
- RobotClaude: Status meldt ontbrekende, inactieve, onbeproefde of waargenomen RobotCode-analyse.
- RobotClaude: Catalogus toont lokale resources, ingestelde libraries en uitsluitingsredenen.
- Ctrl+. voegt na bronkeuze één regel toe, bijvoorbeeld Resource    ../resources/auth.resource onder de bestaande import. Ondersteund zijn lokale .robot en .resource met statische aanroepen in Engelstalige, spatiegescheiden secties. Templates, pipes, BDD, dynamische namen en onzekere imports worden overgeslagen.
- Aanvullen biedt niet-geïmporteerde keywords met bronkeuze aan en voegt naam en import samen toe. Escape annuleert en één Undo herstelt beide; een juist verwijderde resource kan vóór verwerking van het bestandsevent nog worden geïmporteerd.
- Bij het verlengen van een keyword sluit RobotClaude de vernieuwde suggestielijst niet meer zelf.
- Lokale vergelijking met 36 zoekvragen en een testdubbel voor toestemming en foutafhandeling toegevoegd aan de ontwikkeltests.
