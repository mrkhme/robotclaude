# RobotClaude
Lokale hulp bij Robot Framework-imports naast RobotCode in VS Code Desktop. In ontwikkeling; de MVP is nog niet vrijgegeven. Na npm ci en npm run setup bouw je een lokaal proefpakket met npm run package. Zie de [ontwikkelomgeving](docs/developer/development-environment.md) voor netwerk en herstel.

- [Gebruiken](docs/user/getting-started.md)
- [Ontwikkelen](docs/developer/getting-started.md)
- [Roadmap](roadmap.md) en [wijzigingen](CHANGELOG.md)

RobotClaude: Status meldt ontbrekende, inactieve, onbeproefde of waargenomen RobotCode-analyse.

RobotClaude: Catalogus toont lokale resources, ingestelde libraries en uitsluitingsredenen.

Ctrl+. voegt na bronkeuze één regel toe, bijvoorbeeld Resource    ../resources/auth.resource onder de bestaande import. Ondersteund zijn lokale .robot en .resource met statische aanroepen in Engelstalige, spatiegescheiden secties. Templates, pipes, BDD, dynamische namen en onzekere imports worden overgeslagen.

Tijdens typen kun je ook een niet-geïmporteerd keyword kiezen. Typ in een keywordcel `Log In As` en kies **Log In As Customer · Resource · ../resources/auth.resource** uit de automatische suggesties of na Ctrl+Space. De naam en import worden samen toegevoegd; Escape verandert niets en Ctrl+Z herstelt beide. Zie [aanvullen](docs/user/autocomplete.md).

Resources moeten binnen dezelfde projectmap staan; libraries moeten vooraf in de [lokale catalogus](docs/user/configuration.md) zijn ingesteld. De extensie installeert geen libraries en gebruikt geen model. Als een resource direct vóór acceptatie wordt verwijderd, kan de import toch worden ingevoegd voordat VS Code de verwijdering verwerkt; Ctrl+Z herstelt de bewerking.
