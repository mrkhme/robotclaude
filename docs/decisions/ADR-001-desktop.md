# ADR 001 · Geïsoleerde desktoptest
Aanvaard op 2026-12-30. Hoe houden we de proef reproduceerbaar? Een gedeeld editorprofiel beïnvloedt de gebruiker en een gedownloade tweede editor kan afwijken. Gebruik de geïnstalleerde VS Code met aparte data en extensies, plus een eigen Python-runtime. Dat kost schijfruimte en beperkt de proef tot Windows x64. De hosttest mat VS Code 1.151.1 en Node 24.22.3. Zie [reproductie](../developer/testing.md).

## Vervolg vanaf 0.8.0

[ADR 005](shared-core.md) onderscheidt de ontwikkelomgeving, de interpreter voor RobotCode en de beheerde runtime van RobotClaude. De geïsoleerde host blijft nodig. Bewaar bij oplevering de geteste extensie en runtime samen in een herstartbaar profiel.
