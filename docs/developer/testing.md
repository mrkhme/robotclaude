# Controles
Draai na setup `npm run verify`. Verwacht typecheck, lint, formatcontrole, build, Vitest, [Robot-proeven](fixtures.md) en Mocha in een aparte Extension Host. Herhaal een fout met `npm run test:unit`, `npm run test:robot` of `npm run test:integration`. De laatste gebruikt dist/extension.js. Controleer bij versieverschillen het getoonde extensiepad en voer doctor uit. Gebruik npm run format voor opmaak. De tests vereisen na setup geen downloads.

## Ctrl+.
Draai npm run test:unit -- fixes voor een vervallen diagnose, alleen-lezen en afwijzing. Controleer na de build met npm run test:integration de Quick Fix-suite. Deze gebruikt de publieke actielijst en voert de gekozen opdracht uit. Vergelijk de hele tekst na acceptatie en Undo, controleer de schijfversie en draai de uitkomst in een tijdelijke Robot-kopie. De resourceproef gebruikt een bovenliggende suite. Een gewijzigde aanroep moet ongewijzigd blijven bij uitvoering van de oude actie.
