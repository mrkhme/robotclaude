# project-documentation Specification

## Purpose

Gebruikers en ontwikkelaars kunnen vanuit het project de juiste instructies voor de beschikbare versie vinden en controleren.

## Requirements

### Requirement: Ingang per doelgroep

De README MUST aparte, werkende verwijzingen bieden naar de gebruikers- en ontwikkelaarshandleiding.

#### Scenario: Eerste bezoek vóór de MVP
- **WHEN** een gebruiker de installatie-instructies zoekt voordat een installeerbare versie bestaat
- **THEN** de handleiding vermeldt de ontwikkelstatus en verwijst voor toekomstige functies naar de roadmap

#### Scenario: Nieuwe ontwikkelaar
- **WHEN** een ontwikkelaar vanuit de README de ontwikkelaarsroute volgt
- **THEN** de startpagina onderscheidt beschikbare stappen van geplande tooling en verwijst naar projectafspraken en uitvoeringsvolgorde

### Requirement: Controleerbare uitleg

Elke opgeleverde gebruikersfunctie MUST een controleerbaar voorbeeld en bijbehorende instructies voor reproductie door een ontwikkelaar hebben.

#### Scenario: Nieuwe editorfunctie
- **WHEN** een editorfunctie wordt vrijgegeven
- **THEN** de gebruiker vindt de vereisten, handeling, verwachte uitkomst en een herstelstap en de ontwikkelaar vindt de fixture en verificatiemethode

#### Scenario: Alleen ontwikkelwerk
- **WHEN** een wijziging uitsluitend ontwikkelaars raakt
- **THEN** de ontwikkelaarsroute beschrijft de gewijzigde werkwijze en de change verklaart waarom de gebruikersroute gelijk blijft

### Requirement: Herleidbare oplevering

De projectdocumentatie MUST wijzigingen onderscheiden van plannen en relevante besluiten herleidbaar maken.

#### Scenario: Onuitgebrachte wijziging
- **WHEN** een wijziging is uitgevoerd maar nog niet uitgebracht
- **THEN** de wijziging staat onder Unreleased en een geplande vervolgfunctie wordt niet als beschikbaar beschreven

#### Scenario: Architectuurkeuze
- **WHEN** een blijvende ontwerpkeuze op onderzoek berust
- **THEN** het besluit benoemt alternatieven, gevolgen en een vindbare verwijzing naar het bewijs
