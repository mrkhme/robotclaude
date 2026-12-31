# RobotClaude

[Download 0.9.1 voor Windows x64](https://github.com/mrkhme/robotclaude/releases/download/v0.9.1/RobotClaude-0.9.1-windows-x64.zip) · [Installatie en demo](INSTALLATIE.md)

Lokale hulp bij Robot Framework-imports naast RobotCode in VS Code Desktop. Versie 0.9.1 voor Windows x64 en VS Code vanaf 1.149.0. Gebruik een vertrouwde map met RobotCode 2.9.0 en de meegeleverde runtime. Na npm ci en npm run setup bouw je het pakket met npm run package. Zie de [ontwikkelomgeving](docs/developer/development-environment.md) voor netwerk en herstel.

- [Eén suite wisselen tussen Robot en Markdown](docs/user/robot-markdown.md)
- [Suiteafhankelijkheden, impact en Markdown-export](docs/user/dependencies.md)
- [Gebruiken](docs/user/getting-started.md)
- [Ontwikkelen](docs/developer/getting-started.md)
- [Roadmap](roadmap.md) en [wijzigingen](CHANGELOG.md)

Met [robotclaude check imports .](docs/user/cli.md) controleer je opgeslagen bestanden zonder editor. De CLI en de extensie gebruiken één lokaal Python-wheel met gedeelde instellingen uit pyproject.toml. De editor verwerkt ook onopgeslagen tekst. De beheerde interpreter staat los van je eigen Robot Framework-omgeving.

RobotClaude: Status toont de kern en de herkomst van libraries en meldt ontbrekende, inactieve, onbeproefde of waargenomen RobotCode-analyse.

RobotClaude: Catalogus toont lokale resources, ingestelde libraries en uitsluitingsredenen.

De individuele importactie via Ctrl+. voegt na bronkeuze één regel toe, bijvoorbeeld Resource    ../resources/auth.resource onder de bestaande import. Ondersteund zijn lokale .robot en .resource met statische aanroepen in Engelstalige, spatiegescheiden secties. Templates, pipes, BDD, dynamische namen en onzekere imports worden overgeslagen.

Tijdens typen kun je ook een niet-geïmporteerd keyword kiezen. Typ in een keywordcel `Log In As` en kies **Log In As Customer · Resource · ../resources/auth.resource** uit de automatische suggesties of na Ctrl+Space. De naam en import worden samen toegevoegd; Escape verandert niets en Ctrl+Z herstelt beide. Zie [aanvullen](docs/user/autocomplete.md).

Resources moeten binnen dezelfde projectmap staan; libraries moeten vooraf in de [lokale catalogus](docs/user/configuration.md) zijn ingesteld. De extensie installeert geen libraries en gebruikt geen model. Als een resource direct vóór acceptatie wordt verwijderd, kan de import toch worden ingevoegd voordat VS Code de verwijdering verwerkt; Ctrl+Z herstelt de bewerking.
De [lokale vergelijking van 36 zoekvragen](docs/research/ai-evaluation.md) is een ontwikkelproef buiten de VSIX. Er is geen modelprovider gekozen.

De [optionele importcontrole](docs/user/configuration.md#importcontrole-vanaf-060) staat standaard uit. Zet `robotclaude.unusedImports.enabled` aan voor meldingen en **RobotClaude: Imports controleren**. Alleen na preview en bevestiging kan één import verdwijnen. Controleer altijd initialisatie en gebruik buiten de projectmap.

[Fix All Missing Imports](docs/user/auto-import.md#fix-all-missing-imports) herstelt meerdere imports in het actieve bestand. Open Ctrl+., het opdrachtenpalet of het submenu RobotClaude. Beoordeel de diff, bevestig via de statusbalk en herstel zo nodig met één Ctrl+Z.
