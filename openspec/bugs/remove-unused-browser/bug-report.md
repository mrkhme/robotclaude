# Browser blijft staan bij immediate

## Symptoom en reproductie

In 0.17.0 op Windows x64 met VS Code 1.151.1 en RobotCode 2.9.0, zonder geïnstalleerd Browser-pakket, staat de importcontrole aan.

1. Kies `immediate` en vul in een testcase `New Brow` aan tot `New Browser`.
2. Controleer dat `Library    Browser` verschijnt en wacht een seconde.
3. Wis de aanroep.

Volgens [Laatste aanroep verdwijnt](../../specs/import-usage-review/spec.md) moet alleen de bijbehorende import verdwijnen. De regel blijft staan. De regressieproef op de oude kern kreeg geen `proof` voor de gebruikte import.
