# RobotCode-adapter
Draai npm run build en npm run test:integration na setup. De test kopieert examples/demo naar een unieke run-map en voegt tests/login.robot, library.robot en prefix.robot toe. Vergelijk DIAG, ACTIONS, WORKSPACE_SYMBOLS, INPUT en WIDGET met de [metingen](../research/robotcode-compatibility.md). Bij een timeout controleer je het RobotCode-log in .vscode-test/dev/data/logs. Zet in PowerShell $env:NO_RC='1' voor de statusproef zonder RobotCode en verwijder daarna Env:NO_RC.

De adapter leest bestaande meldingen en luistert naar veranderingen. URI, celgrenzen, bron en code moeten overeenkomen. De status meldt alleen waargenomen analyse. De tijdelijke completionprovider leeft uitsluitend in test/host/probe.cjs.
