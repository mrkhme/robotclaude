# Externe keywords ontdekken vóór installatie

## Context

De lokale catalogus bevat importeerbare bronnen. Referentiedata kan een andere versie beschrijven dan de gekozen omgeving.

## Goals / Non-Goals

Maak externe namen vindbaar in RobotClaude: Catalogus. Geen dependencybeheer, online zoekactie of aanvulling die automatisch een import invoegt.

## Decisions

Gebruik afzonderlijke, gecontroleerde offline gegevens met publiek keyword, distributienaam, importnaam, versie, herkomst en integriteitscontrole. Verifieer distributierechten vóór verpakking. Houd referenties buiten de kandidaten van Catalog.search voor bewerkingen. Een online register zou netwerkverkeer vereisen en bewijst evenmin lokale beschikbaarheid.

## Risks / Trade-offs

Herleid Browser tot robotframework-browser, SeleniumLibrary tot robotframework-seleniumlibrary en RequestsLibrary tot robotframework-requests. Controleer de koppeling per versie. Ontbrekende metadata betekent onbekend. Bij twijfel over licentie of herkomst blijft de betrokken distributie geblokkeerd.
