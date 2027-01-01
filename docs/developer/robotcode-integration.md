# RobotCode-adapter

RobotCode levert diagnoses, acties zoals *Create Keyword* en suggesties voor zichtbare definities. Controleer bij een nieuwe versie zowel de [editorproef](../research/robotcode-compatibility.md) als de [basis-CLI en optionele analyse](../research/robotcode-overlap.md). Gebruik die analyse uitsluitend op vertrouwde fixtures. `--collect-unused` onderzoekt definities. De aanvullende controle van RobotClaude beoordeelt het gebruik per importregel zonder projectcode te laden.

## Herstel en aanvullen

De editor leest bestaande meldingen en luistert naar veranderingen. Voor herstel moeten URI, bron `robotcode`, code `KeywordNotFound` en het exacte bereik van de aanroep kloppen. De [adapter](../../vscode/src/bridge.ts) koppelt elke aanvraag aan de juiste map en revisie. De kern controleert de cel en berekent de import. De editor toetst de actualiteit vóór toepassing. Aanvullen met import kan al vóór een diagnose. De status onderscheidt een actieve extensie, waargenomen analyse en beschikbaarheid van de eigen kern.

## Reproduceren

Draai na [setup](development-environment.md) `npm run build` en `npm run test:integration`. De [hostproef](../../integration-tests/host/probe.cjs) gebruikt een unieke kopie van de demo met `tests/login.robot`, `tests/library.robot` en `tests/prefix.robot`. Vergelijk DIAG, ACTIONS, WORKSPACE_SYMBOLS, INPUT en WIDGET met de historische editorproef. Controleer of de gekozen import alleen de betreffende diagnose oplost. De tijdelijke completionprovider uit de proef blijft buiten het pakket. Bij een time-out controleer je het RobotCode-log in `.vscode-test/dev/data/logs` en de [procesdiagnose](debugging.md).

Voer in een schone PowerShell zonder ingestelde testvariabelen ook de statusproef met uitgeschakelde RobotCode uit.

```powershell
$env:NO_RC = '1'
try {
    npm run test:integration
} finally {
    Remove-Item Env:NO_RC
}
```

Verwacht een geladen RobotClaude en de melding dat RobotCode ontbreekt of is uitgeschakeld. Controleer dat geen importactie wordt aangeboden.
