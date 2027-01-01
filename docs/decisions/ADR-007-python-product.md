# ADR 007 · RobotClaude als zelfstandig Python-product

**Aanvaard op 1 januari 2027.** De afspraak geldt vanaf nu. De [migratie](../../openspec/changes/archive/2027-01-01-make-python-primary/proposal.md) scheidt de bouw en deelt beslisregels via Project.request. De [vergelijking](../research/python-product.md) beschrijft de dekking en de vereiste publieke diagnoses.

## Vraag

[ADR 005](shared-core.md) en de [metingen](../research/shared-core.md) onderbouwen één lokale analyse. De [eerdere refactor](../../openspec/changes/archive/2026-12-31-share-python-core/proposal.md) beperkte de terminal tot controles. Hoe kan een gebruiker ook zonder VS Code alle zelfstandige functies uitvoeren?

## Besluit

Onderhoud één repository met twee afzonderlijk te bouwen distributies. Het wheel in `python/` levert de kern, publieke CLI en server. De client in `vscode/` levert de VSIX. Deel voorbeelden, integratietests, documentatie en planning. Houd voorlopig de bestaande gelijke versies en de gecontroleerde runtime aan.

Lever zelfstandige functies eerst via Python en de CLI. Gebruik dezelfde Python-functies achter het lokale proces voor editorverzoeken. De editor levert buffers, diagnoses en keuzes, toont resultaten en beheert bewerkingen en Undo. Python bepaalt de voorstellen, regels en exportinhoud. Hergebruik RobotCode volgens de [afbakening](../research/robotcode-overlap.md).

## Alternatieven en gevolgen

Twee repositories maken afzonderlijke releaseprocessen eenvoudiger, maar vragen nu extra afstemming bij protocolwijzigingen en gezamenlijke tests. Zonder productmappen blijven bouwgrenzen onduidelijk. Een los CLI-proces per editoractie herhaalt de opstartkosten en bemoeilijkt bufferbeheer.

De CLI moet buiten de checkout zonder editor werken. Test dezelfde invoer en keuzes via beide routes en verklaar afwijkende editorcontext. Controle blijft alleen-lezen. Alleen expliciete schrijfopdrachten mogen na hercontrole bestanden wijzigen. De server schrijft nooit zelfstandig naar suites. Nieuwe functies zonder CLI-proef blijven open.

[ADR 008](ADR-008-diagnose-invoer.md) werkt de grens voor publieke diagnose-invoer, de project-venv en de minimale editorclient uit.
