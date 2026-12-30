# Design

## Context

De twee routes hebben dezelfde bronidentiteit nodig. De proef uit 02 bepaalt of publieke symbolen voldoende zijn voor ontdekking. Robot Framework kan ook indirect keywords beschikbaar maken.

## Goals / Non-Goals

Bied exacte en prefixzoekopdrachten voor een begrensde subset. Houd zoeken onafhankelijk van editoracties, modelproviders en uitvoering van de Python-omgeving.

## Decisions

### Bronnen

Scan per workspacefolder via workspace.findFiles. Negeer .git, .venv, node_modules, .vscode-test, .tools en builduitvoer. Controleer ook na padnormalisatie en het volgen van links of de bron binnen de map blijft. Gebruik geopende buffers boven schijfinhoud. Hergebruik bewezen publieke symbolen voor ontdekking of lees statisch alleen niet-ingesprongen definities in *** Keywords *** van .resource. Negeer commentaar, lege regels, private keywords en onzekere of dynamische definities. Leg een referentieset naast de Robot Framework-parser in de testomgeving.

Voorgestelde instelling per workspacefolder, standaard een lege lijst.

```json
{
  "robotclaude.libraries": [
    { "name": "Collections", "libdoc": "catalog/Collections.json" }
  ]
}
```

Valideer het ondersteunde Libdoc-formaat op een versiegebonden fixture, unieke module-identiteit, verplichte initialisatieargumenten en keywordvelden. Maak de fixture vooraf met de lokale testinterpreter en robot.libdoc. Lees in productie alleen lokale metadata. Wijs URL’s, padontsnappingen en incompatibele versies af. Leg een configuratiefout uit per bron. Beschrijf hoe een ontwikkelaar metadata opnieuw genereert na een upgrade.

### Kandidaten en bereikbaarheid

Bewaar per kandidaat een lokale ID, oorspronkelijke naam, genormaliseerde naam, bronsoort, canonieke bron, weergavelabel, definitielocatie indien bekend en bronrevisie. Vergelijk hoofdletterongevoelig zonder spaties en underscores. Bewaar de originele naam voor weergave. Sorteer op exacte match, naam, soort en bronpad. Houd verschillende bronnen apart. Het toekomstige AI-voorstel kan tijdelijke verwijzingen afleiden uit deze gegevens zonder directe toegang tot bestanden.

Bouw per document de graaf van statische imports. Volg Resource-paden relatief ten opzichte van de importerende bron. Bewaar bezochte knopen. Sluit eigen definities, reeds zichtbare namen, aliassen van dezelfde library, indirecte imports en terugpaden uit. Geef bij onoplosbare paden, conflicterende importidentiteiten of onzekere bereikbaarheid de status onbekend met reden. Bied dan geen betreffende import aan. Een bestaande diagnose is geen bewijs dat elke bron veilig is.

### Actualiteit

Start asynchroon. Werk alleen gewijzigde bestanden en afhankelijke documenten bij. Voeg snelle gebeurtenissen samen. Verwerk onopgeslagen tekst, sluiten zonder opslaan, wijzigingen in configuratie, aanmaken, hernoemen en verwijderen. Publiceer consistente generaties en verwerp laat binnenkomende oudere resultaten. Geen volledige scan per toetsaanslag. Meet koude start en warme p50/p95 bij 100 en 1.000 gegenereerde resources en rapporteer machine en dataset.

## Risks / Trade-offs

Gemiste syntax → vergelijk met parserfixtures en sluit twijfelgevallen uit. Verouderde JSON → vermeld herkomst en controleer de echte testlibrary. Grote grafen → memoïsatie en annulering.

## Migration Plan

Lever eerst een in-memory index met twee bronsoorten. Herstart of herindexering herstelt de toestand zonder opgeslagen persoonsgegevens of databasemigratie.
