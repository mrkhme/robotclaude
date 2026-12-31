## MODIFIED Requirements

### Requirement: Gezamenlijke bronkeuze
RobotClaude MUST uitsluitend exacte, veilige bronnen uit dezelfde projectmap voorstellen en de gevolgen van de volledige selectie beoordelen.

#### Scenario: Alles eenduidig
- **WHEN** alle ontbrekende aanroepen samen eenduidig oplosbaar zijn met lokale resources en geconfigureerde libraries
- **THEN** worden de imports direct ingevoegd zonder Quick Pick of bevestiging

#### Scenario: Herhaling en indirecte import
- **WHEN** Start Session tweemaal voorkomt en session.resource ook Check Connection via indirect.resource levert
- **THEN** alleen session.resource verschijnt eenmaal als nieuwe import en bestaande imports blijven staan

#### Scenario: Meerdere bronnen
- **WHEN** Reset Account in admin.resource en auth.resource voorkomt
- **THEN** Quick Pick laat de gebruiker expliciet een bron kiezen of overslaan zonder tweede bevestiging

#### Scenario: Onbedoelde bronkeuze
- **WHEN** Log In As Customer ook auth.resource vereist terwijl Reset Account is overgeslagen of aan admin.resource is toegewezen
- **THEN** de gebruiker ziet waarom beide keuzes botsen en kan ze herzien of de betrokken imports weglaten zonder onafhankelijke voorstellen te verliezen

#### Scenario: Bestaande aanroep in gevaar
- **WHEN** een voorgestelde combinatie een bestaande aanroep dubbelzinnig maakt of de bron ervan onzeker maakt
- **THEN** RobotClaude sluit die combinatie uit en vermeldt de reden

#### Scenario: Gedeeltelijk herstel
- **WHEN** achttien van twintig aanroepen oplosbaar zijn en twee geen bekende bron hebben
- **THEN** de editor verwerkt de bruikbare imports direct zonder de onbekende tekst te wijzigen

#### Scenario: Geen bruikbaar voorstel
- **WHEN** er geen veilige imports zijn of de gebruiker alles deselecteert
- **THEN** blijft de tekst intact zonder generieke waarschuwing

#### Scenario: Verplaatste bron
- **WHEN** één ontbrekend pad eenduidig bij een verplaatste resource met passende aanroep hoort
- **THEN** Fix All herstelt de padcel ook zonder diagnose
