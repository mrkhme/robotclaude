# Design

## Context

Dit is een afzonderlijk toekomstontwerp. In de MVP zijn alleen deterministische kandidaten en een herbruikbare importplanner nodig. De naam RobotClaude legt geen modelleverancier vast.

De lokale testdubbel blijft buiten de VSIX. Gebruik bij hervatten de kandidaten van de actuele kernrevisie per vertrouwde map. Laat de Python-kern de keywordcel, zichtbaarheid en het importplan opnieuw beoordelen via dezelfde aanvraagroute als bij handmatige import. Alleen de editor beheert de toestemmingsdialoog, tijdelijke ID’s, controle van de documentversie en eventuele bewerking. Een procesherstart of configuratiewijziging maakt eerdere koppelingen ongeldig. Bij ontbrekende runtime blijft de status met hersteladvies beschikbaar en vervalt de aanvraag.

## Goals / Non-Goals

Meet of beschrijvingen tot betere keuzes leiden. Voorkom dat een model de bron van waarheid wordt of bestanden kan aanpassen.

## Decisions

### Stapsgewijze toelating

Begin met een lokale zoekopdracht en een vaste testset met synoniemen, typefouten, Nederlandse intenties, gelijknamige bronnen en vragen zonder goede match. Meet top-1, top-3, foutieve aanbevelingen en wachttijd. Test de modelgrens eerst met een lokale testdubbel. Voor een echte provider is een aparte beslissing nodig over beschikbaarheid, gegevensverwerking, toestemming, budget en ondersteunde modellen. Onderzoek een lokaal model en de publieke VS Code Language Model API onder dezelfde criteria. Geen providerselectie op basis van de productnaam.

### Gegevensstroom

1. Alleen een expliciete opdracht in een vertrouwde werkruimte opent een invoerveld. Zoek lokaal maximaal twintig kandidaten. Bij nul resultaten geen modelverzoek. Laat lokale resultaten altijd eerst zien.
2. Maak per aanvraag tijdelijke ID’s. Toon de exacte gebruikersvraag en de lijst met ID en keywordnaam plus provider en model. Waarschuw dat namen of eigen tekst gevoelige informatie kunnen bevatten. Bied annuleren en lokaal verdergaan. Geen automatisch meegestuurde paden, argumentwaarden, documentatie, broncode of chatgeschiedenis.
3. Vraag uitsluitend een gerangschikte lijst van maximaal vijf unieke bekende ID’s of een lege lijst. Verwerk namen als data, sta geen tools toe en valideer lengte, schema, duplicaten en lidmaatschap. Verwerp het hele antwoord bij afwijking. Geen uitvoering van tekst of URL’s.
4. Koppel lokaal terug aan het actuele document en de bronrevisie. Toon originele naam, bron en diff. Laat de gebruiker afzonderlijk bevestigen. Laat de lokale planner alle controles herhalen. Een gewijzigde keywordnaam vereist ook een zichtbare tekstwijziging in de preview.
5. Stop bij annulering, gewijzigde context of een voorgestelde timeout van tien seconden. Geen automatische retry of andere provider. Wis tijdelijke koppelingen na gebruik. Gebruik bij vereiste credentials alleen een geschikte secret store of authenticatie van de gekozen host.

### Vrijgave

Vergelijk op dezelfde geanonimiseerde fixture minimaal dertig vooraf beoordeelde zoekvragen. Geef alleen vrij bij betere top-3 dan de lokale basis, geen toename van verkeerde voorstellen bij nul treffers, nul ongeautoriseerde gegevensoverdrachten en nul autonome edits. Rapporteer absolute aantallen, tijd en kosten. Bij onvoldoende resultaat blijft deze uitbreiding uitgeschakeld.

## Risks / Trade-offs

Keywordnamen kunnen bedrijfsinformatie bevatten → exacte preview en toestemming. Promptinjectie via namen → uitsluitend ID’s, geen tools. Externe retentie → licht providerbeleid toe vóór ingebruikname.

## Migration Plan

Experiment standaard uit. Verwijder de adapter of schakel de functie uit zonder enige verandering aan de MVP. Bewaar geen gespreksgeschiedenis.
