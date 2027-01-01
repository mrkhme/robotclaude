# Van importregels naar een deelbaar diagram

## Context

Zie [voorstel](proposal.md) en [ADR 007](../../../../docs/decisions/ADR-007-python-product.md). Vandaag selecteert de editor alleen de workspacefolder. Python kent start-ID’s maar levert één Markdown-vorm. De gebruikscontrole verzamelt namen in verzamelingen en verliest daarbij het aantal aanroepplaatsen.

## Goals / Non-Goals

Behoud één projectmomentopname voor analyse en uitvoer. De selectie bepaalt wat zichtbaar is. Bereikbaarheid, cycli en importcontrole blijven gebaseerd op het project. Een pijllabel beschrijft broncode en bewijst geen uitvoering of relatie tussen externe systemen.

## Decisions

1. **Start bij de bestaande CLI.** Behoud de projectmap als veilige grens en breid `--dependencies` uit met recursieve projectrelatieve mappen naast bestaande ID’s. Zonder selectie gelden alle projectbestanden. Gebruik `--level folders|files|keywords`, `--depth -1|0|1|2|3`, `--format markdown|mmd|json`, `--no-group-by-folder`, herhaalbare `--exclude-library` en `--exclude-resource` en een positieve `--max-keywords-per-edge`. Behoud `--usage` en bestaande JSON-velden. Standaard Files, -1 en Markdown. Alleen expliciete shellomleiding bewaart CLI-uitvoer. Voorbeeld:

   ```powershell
   robotclaude graph . --dependencies tests/shopping --level keywords --depth 2 --format mmd
   ```

2. **Meet afstand op bestanden.** Begin een breedtezoektocht met alle startpunten op nul. Bewaar directe relaties tussen zichtbare knopen. Pas daarna naamfilters voor libraries en projectrelatieve globpatronen voor resources toe. Behoud volledige ID’s intern. Groepeer op het einde zodat een mapgrens nooit de afstand wijzigt. Voeg in Folders parallelle verbindingen samen en behoud aantoonbare waarschuwingen zonder alle imports als ongebruikt te bestempelen.

3. **Tel per aanroepplaats.** Gebruik de statische Robot-parser en bestaande naamnormalisatie. Koppel alleen ondubbelzinnige aanroepen in het importerende bestand aan de juiste directe import, ook bij een expliciete alias. Schrijf een indirect zichtbaar keyword niet toe aan een tussenbestand dat het zelf niet aanroept. Sorteer op aantal en naam voordat de limiet geldt. Houd de bestaande gebruikscontrole onafhankelijk van ontbrekende labels.

4. **Eén Mermaid-inhoud.** Python maakt veilige labels, stabiele knoop-ID’s, stijlen en de diagramtekst. Gebruik een onzichtbare integriteitsmarkering in MD en een Mermaid-commentaarregel met dezelfde functie in MMD. Test beide in een renderer. De client vraagt vlak voor schrijven opnieuw validatie en bewaakt onopgeslagen doelen en padveiligheid.

5. **Bediening.** De Explorer levert de aangeklikte URI en het editormenu het actieve bestand. Via het palet gebruikt de client het project van de actieve editor of de enige beschikbare projectmap. Bij ambiguïteit volgt de instructie uit de specificatie. Twee opeenvolgende keuzelijsten vervangen geneste menu’s uitsluitend in het palet. Houd interne menuopdrachten daar verborgen.

6. **Naamgeving.** Gebruik bijvoorbeeld `tests-shopping-checkout-keywords-depth-2.mmd`. Leid de scope af uit het relatieve pad. Onderscheid botsende namen met een stabiele korte afleiding van type en pad. Controleer de doelidentiteit ook bij verversen. Prefix bij timestamp met lokale tijd in `YYYY-MM-DD_HHmmss` en kies bij botsing een vrije volgnaam. Behoud expliciet ingestelde uitvoermappen, ook de lege waarde voor de projectroot.

## Risks / Trade-offs

- Veel labels → tel alleen in Keywords en test een groot project, gelijke namen en lange cyclische ketens.
- Onveilige tekst → behandel ook keywordnamen als onbetrouwbare labels. Laat geen Mermaid-directives of links door.
- Onvolledige analyse → meld beperkingen naast het diagram. Laat bekende imports staan.

## Migration Plan

Documenteer het vervallen van de omgekeerde analyse en het nieuwe uitvoerpad. Behoud bestaande dependency-graph.md en gebruikersbestanden. Lever wheel, runtime en extensie als geteste combinatie. Bij terugkeer naar de vorige versie blijft de nieuwe uitvoermap ongemoeid.
