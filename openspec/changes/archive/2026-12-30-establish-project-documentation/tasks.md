# Tasks

## 1. Twee ingangen

- [x] 1.1 Maak README.md met huidige status en twee leesroutes. Volg beide vanaf de projectroot en controleer de verwijzing naar roadmap.md.
- [x] 1.2 Schrijf docs/user/getting-started.md met de huidige beschikbaarheid en het onderscheid tussen plakken en aanvullen. Controleer dat nog geen werkende installatie wordt beloofd.
- [x] 1.3 Schrijf docs/developer/getting-started.md met bestaande voorwaarden, npm ci en de lokale OpenSpec-CLI. Controleer in een schone kopie dat de lijst met changes zichtbaar is.

## 2. Onderhoud en besluiten

- [x] 2.1 Beschrijf in docs/developer/openspec-workflow.md hoe een nieuwe sessie de volgorde, open taken en blokkades achterhaalt. Test met 00 en de overgang naar 01 zonder op wijzigingsdatum te sorteren.
- [x] 2.2 Neem in dezelfde gids het publicatiemoment en de voorbeeldstructuur per doelgroep op. Controleer dat de documentatie van 01–06 aan een eigenaar uit design.md is toegewezen.
- [x] 2.3 Schrijf docs/decisions/README.md met ADR-velden en opvolging. Controleer het formaat op een voorbeeld zonder een onbewezen technische keuze als definitief op te nemen.
- [x] 2.4 Maak CHANGELOG.md met Unreleased en leg alleen uitgevoerde wijzigingen vast. Vergelijk met de actuele bestanden en controleer of deze change een eigen ADR vergt.

## 3. Overdracht

- [x] 3.1 Controleer alle lokale links, ankers en bestandsnamen in README en docs. Test ook de terugweg naar de roadmap en AGENTS.md.
- [x] 3.2 Controleer de Definition of Done, leg bewijs en uitzonderingen vast en voer npx --no-install openspec validate --all --strict uit. Controleer dat 01 de volgende stap is.

## Bewijs

Schone clone 9240a60 met npm ci en lokale list gaf zeven changes. Beide leesroutes, ADR-voorbeeld, verdeling 01–06 en relatieve links gecontroleerd. Strikte validatie 7/7. Geen runtime of architectuurkeuze, dus geen hosttest of eigen ADR. Volgende stap 01.
