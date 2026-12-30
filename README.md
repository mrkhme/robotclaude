# RobotClaude
Lokale hulp bij Robot Framework-imports naast RobotCode in VS Code Desktop. In ontwikkeling. Testpakket met statuscommando. Na npm ci en npm run setup bouw je het met npm run package. Zie de [ontwikkelomgeving](docs/developer/development-environment.md) voor netwerk en herstel.

- [Gebruiken](docs/user/getting-started.md)
- [Ontwikkelen](docs/developer/getting-started.md)
- [Roadmap](roadmap.md) en [wijzigingen](CHANGELOG.md)

RobotClaude: Status meldt ontbrekende, inactieve, onbeproefde of waargenomen RobotCode-analyse.

RobotClaude: Catalogus toont lokale resources, ingestelde libraries en uitsluitingsredenen.

Ctrl+. voegt na bronkeuze één regel toe, bijvoorbeeld Resource    ../resources/auth.resource onder de bestaande import. Ondersteund zijn lokale .robot en .resource met statische aanroepen in Engelstalige, spatiegescheiden secties. Templates, pipes, BDD, dynamische namen en onzekere imports worden overgeslagen.
