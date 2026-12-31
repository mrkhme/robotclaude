# Van suite naar import

Open de vertrouwde demo met [Start.cmd](getting-started.md). Kies via Ctrl+Shift+P **RobotClaude: Suiteafhankelijkheden**. Het diagram toont de actieve projectmap of vraagt welke map je wilt zien. Volg de pijlen van `tests/demo.robot` via `resources/session.resource` naar `resources/indirect.resource`. Een pijl betekent een directe import. Een import bewijst geen uitvoering.

## Twee suites vergelijken

Open voor de tweede proef de map `routes` naast de demo met hetzelfde testprofiel. Vertrouw alleen deze bekende proefmap. Bekijk het overzicht en kies daarna **RobotClaude: Impact van library** en **Collections**. Verwacht twee bekende suites.

- First.robot → links/Steps.resource → Common.resource → Collections
- Second.robot → rechts/Steps.resource → Common.resource → Collections

Klik op Common.resource om de paden naar de betrokken suites te markeren. Of gebruik **Bron markeren of import openen** en kies met Tab en Enter de gewenste actie. De knop **Open** springt naar de importregel. Na wijzigingen kies je **Ververs**. De analyse verwerkt ook onopgeslagen Robot-tekst.

Selecteer in Verkenner een map of meerdere bestanden in hetzelfde project en kies **RobotClaude: Impact op suites**. Dezelfde opdracht werkt vanuit de editor. Kies bij First.robot **Onderliggende imports** voor alleen de eerste route. De pijlen houden hun richting. Een suite met twee routes telt één keer.

## Lezen en bewaren

Rood met het woord cyclus betekent een terugpad. De grijze stippelrand rond de twee bestanden in los geeft aan dat geen suite de groep bereikt. Bij ontbrekende bronnen kan het bereik onzeker zijn. Schakel desgewenst [importcontrole](configuration.md#importcontrole-vanaf-060) in en ververs. Een oranje stippelpijl met **geen gebruik** hoort bij één importregel. Controleer ook initialisatie en externe gebruikers. Bij een cyclus blijft de pijl rood met de gebruikstekst erbij. Het diagram wijzigt geen imports.

Typ een deel van een pad in het filter en druk Enter. Met de mapknoppen klap je groepen in en uit. Gebruik de zoomknoppen en sleep de achtergrond of gebruik de pijltoetsen in het diagram. **Herstel** toont het hele project. Het aantal bekende suites hoort bij de analyse vóór het tekstfilter.

Kies opnieuw **Onderliggende imports** vanuit First.robot. Kies **Markdown opslaan** en een nieuw lokaal bestand met extensie .md. Controleer de eerste keten, legenda en eventuele beperkingen in het Mermaid-blok en de begeleidende tekst. Het bestand bevat de zichtbare selectie zonder zoom of schuifpositie. Controleer de relatieve namen vóór delen. Annuleren laat een bestaand bestand intact. Bij renderproblemen kun je de Mermaid-bron uitklappen.

Voor dezelfde catalogus als in de pakketproef kopieer je in je eigen proefmap Collections.json en pyproject.toml vanuit de demo naar een kopie van routes. Open die kopie als project. Met de importcontrole aan verwacht je **geen gebruik** bij Common.resource regel 2 en **onzeker** bij de twee cyclische imports. Zonder catalogus kan ook de library onzeker zijn. Bijzondere leestekens in diagramlabels verschijnen als een hekje met de hexadecimale tekencode.
