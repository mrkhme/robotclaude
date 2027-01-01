# Zelfstandig gebruik in een project-venv en een minimale editorclient

## Why

De [proef met 0.18.0](../../../docs/research/python-product.md) toont dat het wheel zelfstandig werkt. Na de uitbreiding van Fix All moet ook in een bestaand Robot Framework-project aantoonbaar zijn welke correcties zonder editor werken en wanneer RobotCode-invoer nodig is.

## What Changes

- Borg de publieke opdracht uit een lokaal wheel in een projectgebonden venv buiten de checkout, ook als die venv in de projectmap staat.
- Maak per doel duidelijk welke diagnose-invoer ontbreekt of vervallen is. Voorkom dat een onvolledig voorstel als volledig herstel wordt toegepast.
- Toets met dezelfde invoer dat Python alle beslissingen neemt en dat publieke editorgegevens veilig doorwerken in hetzelfde voorstel. Verplaats alleen aantoonbaar resterende beslislogica uit de client.

## Capabilities

### New Capabilities

Geen.

### Modified Capabilities

- `shared-analysis` krijgt toetsbare eisen voor de project-venv, expliciete diagnose-invoer en gelijkwaardige herstelvoorstellen met buffers.

## Impact

Volgt op [make-python-primary](../archive/2027-01-01-make-python-primary/proposal.md) en de pakketproef van [unify-import-fixes](../archive/2027-01-01-unify-import-fixes/proposal.md). Stap 12 levert de vier varianten, bronkeuze en verwijderregels. Deze change toetst hun gezamenlijke contract vóór publicatie. [ADR 007](../../../docs/decisions/ADR-007-python-product.md) geldt. [ADR 008](../../../docs/decisions/ADR-008-diagnose-invoer.md) is het bijbehorende voorstel.

[RobotCode 2.9.0](../../../docs/research/robotcode-overlap.md) levert editoracties en diagnoses. De optionele analyse en lint met Robocop dekken controles op onder meer definities en dubbelingen. De [interfaceproef](../../../docs/research/robotcode-interfaces.md) toont geen veilige automatische invoer van alle gewijzigde buffers. Hergebruik de publieke meldingen. Voeg geen analyzer, taalserver, pakketbeheer of publicatiestap toe.

Raakt de Python-CLI, het lokale protocol, de VS Code-client en hun tests. Documenteer installatie en beperkingen voor gebruikers en de reproduceerbare vergelijking voor ontwikkelaars.
