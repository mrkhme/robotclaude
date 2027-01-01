## Context

Het wheel vereist RF 7.5.1. De extensie vereist VS Code 1.149.0 en gebruikt RobotCode-diagnoses. RobotCode 2.9.0 declareert 1.131.0.

## Goals / Non-Goals

Meet CLI-gedrag, pakketconflicten en editoracties. Behoud de normale verificatie en de persoonlijke omgeving. Geen verruiming van ondersteuning.

## Decisions

Test de twee assen apart. Gebruik tijdelijke venvs met het lokale wheel en controleer afhankelijkheden apart. Gebruik een ontwikkelkopie met lagere editorgrens en een apart profiel per combinatie. Controleer geladen versies en hergebruik hosttests.

## Risks / Trade-offs

Een ontwikkelkopie bewijst geen VSIX-installatie. Een geslaagde CLI-proef garandeert geen volledige keywordcatalogus. Rapporteer beide beperkingen afzonderlijk.
