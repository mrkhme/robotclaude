# Automatische catalogus buiten het project

## Context

Project._config en sources.py behandelen nu expliciete Libdoc 4-bronnen. Stap 2 begrenst welke aanvullende gegevens beschikbaar zijn.

## Goals / Non-Goals

Gebruik één bronbeleid in Project.check en Project.request. Het formaat van interne opslag blijft vrij. Geen automatische installatie of import van onderzochte code.

## Decisions

Gebruik gecontroleerde standaardmetadata en lees uitsluitend veilige gegevens bij de gekozen omgeving. Een pakketnaam alleen levert geen keywordlijst. Behoud de huidige voorrang van editorinstellingen en projectconfiguratie. Vul ontbrekende identiteiten aan zonder een foutieve expliciete keuze stilzwijgend te vervangen.

## Risks / Trade-offs

Bewaar afgeleide gegevens buiten de werkmap per gebruiker, omgeving, pakketversie en gegevensformaat. Controleer wijzigingen vóór hergebruik. Vernieuw als geheel en verwerp resultaten van een vorige generatie. Bij twijfel vervalt de afhankelijke suggestie. Een lege cache moet zonder projectwijziging herstelbaar zijn.
