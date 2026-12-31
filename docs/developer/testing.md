# Controles
Draai na setup `npm run verify`. Verwacht typecheck, lint, formatcontrole, build, Vitest, [Robot-proeven](fixtures.md) en Mocha in een aparte Extension Host. Herhaal een fout met `npm run test:unit`, `npm run test:robot` of `npm run test:integration`. De laatste gebruikt dist/extension.js. Controleer bij versieverschillen het getoonde extensiepad en voer doctor uit. Gebruik npm run format voor opmaak. De tests vereisen na setup geen downloads.

## Ctrl+.
Draai npm run test:unit -- fixes voor een vervallen diagnose, alleen-lezen en afwijzing. Controleer na de build met npm run test:integration de Quick Fix-suite. Deze gebruikt de publieke actielijst en voert de gekozen opdracht uit. Vergelijk de hele tekst na acceptatie en Undo, controleer de schijfversie en draai de uitkomst in een tijdelijke Robot-kopie. De resourceproef gebruikt een bovenliggende suite. Een gewijzigde aanroep moet ongewijzigd blijven bij uitvoering van de oude actie.

## Aanvullen in de editor

Voer na de build `$env:MATRIX='1'; npm run test:integration; Remove-Item Env:MATRIX` uit. De geïsoleerde host controleert suggesties vóór een diagnose, automatische suggesties, Ctrl+Space, Escape, selectie en één Undo. Resource en library worden met en zonder bestaande Settings getest; de hele tekst, RobotCode-heranalyse en een Robot-dry-run worden gecontroleerd. De raceproef controleert een tijdig gesloten lijst of een volledige bewerking met Undo wanneer de resource direct vóór acceptatie wordt verwijderd.

Houd het geïsoleerde testvenster tijdens deze proeven op de voorgrond; de focuscontroles falen wanneer het venster niet actief is. Ook bij proeven die geen wijziging verwachten wordt de focus vóór en na acceptatie gecontroleerd, zodat een niet-uitgevoerde opdracht geen vals positief resultaat geeft. Bij een mislukte Quick Fix-Undo schrijft de test `UNDO DIAGNOSTIEK` met documentversie, actieve editor, vensterfocus en eventuele documentevents. De test faalt ook wanneer een wijziging pas later zichtbaar wordt; herstel of verklaar de oorzaak voordat je vrijgeeft. Zie [meetbewijs](../research/robotcode-compatibility.md#aanvaard-risico-verwijderde-bron).

Gebruik na 0.5.0 ook de regressietest met npm run test:unit -- completion-provider. Die simuleert het verlengen van de prefix en een wijziging in Settings. Alleen de tweede bewerking mag de lijst sluiten. Vergelijk in het hostlog AUTO FOCUS en UNDO FOCUS vóór en na iedere opdracht. Verlies van focus maakt een run ongeschikt als vrijgavebewijs.
