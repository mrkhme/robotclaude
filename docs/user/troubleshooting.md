# Geen analyse?
Open een .robot-bestand in de voorbeeldmap en kies Ctrl+Shift+P → RobotClaude: Status. De eerste melding bevestigt de geladen extensie en geeft de RobotCode-versie.

- Ontbreekt of uitgeschakeld — installeer of activeer d-biehl.robotcode in het testprofiel en herlaad het venster.
- Inactief — controleer of rechtsonder Robot Framework staat en open tests/demo.robot.
- Analyse nog niet bevestigd — een foutvrij bestand kan stil blijven. Voeg tijdelijk een ingesprongen regel met Log In As Customer toe. Wacht op de onderstreping, controleer de status opnieuw en herstel met Ctrl+Z. Controleer bij uitblijven de interpreter uit [installatie](installation.md) en het uitvoerkanaal RobotCode.
- Onbeproefd — de combinatie is alleen getest met RobotCode 2.9.0 in VS Code 1.151.1.
