# ADR 008 · Diagnose-invoer en minimale VS Code-client

**Voorstel van 1 januari 2027.** [ADR 007](ADR-007-python-product.md) blijft gelden. De [pakketproef van 0.18.0](../research/python-product.md#pakketproef-0180) toont dat de twee producten al afzonderlijk werken. De vier gecombineerde importopdrachten zijn nog gepland in [unify-import-fixes](../../openspec/changes/archive/2027-01-01-unify-import-fixes/proposal.md).

## Welke grens geldt voor de CLI?

**Voorgesteld besluit** Laat de VS Code-client publieke diagnoses van de bestaande RobotCode-extensie als invoer doorgeven. Maak elke zelfstandige RobotClaude-bewerking eerst beschikbaar via de eigen Python-CLI. Een terminalgebruiker levert vereiste RobotCode-meldingen expliciet aan. Beide routes gebruiken dezelfde Python-functies om te bepalen wat mag veranderen.

Daarmee kan het wheel zonder VS Code een voorstel berekenen en toepassen. Het zelfstandig verzamelen van alle benodigde diagnoses blijft een beperking. Wie eist dat ook de editor uitsluitend via de RobotCode CLI diagnoses krijgt, kan met de onderzochte interfaces geen actueel herstel van onopgeslagen bestanden garanderen.

## Verantwoordelijkheden

| Onderdeel | Verantwoordelijkheid |
| --- | --- |
| RobotCode 2.9.0 | Levert taalondersteuning en diagnoses. Navigatie, bestaande aanvullingen en Create Keyword blijven daar. |
| Wheel `robotframework-robotclaude` in `python/` | Beheert projecttoestand, catalogus, importregels, bronkeuzes, conflicten, gebruik en wijzigingsvoorstellen. Ook conversie, referentieoverzichten en exportinhoud ontstaan in Python. |
| `robotclaude` in hetzelfde wheel | Leest opgeslagen bestanden, opties en aangeleverde meldingen. Toont keuzes, redenen en uitvoer per bestand. Alleen een expliciete schrijfopdracht mag na hercontrole schrijven. |
| Lokaal Python-proces | Houdt per vertrouwde werkmap een project bij. Verwerkt editorverzoeken met actuele buffers en retourneert voorstellen. Schrijft zelf geen suites en start geen tweede taalserver. |
| VSIX in `vscode/` | Beheert runtime, proces en instellingen per map. Leest buffers en publieke diagnoses, toont acties, Quick Pick en diff, geeft keuzes door en verzorgt bewerking en Undo. |

Behoud één repository, afzonderlijke builds en de gecontroleerde runtime. Houd `Project.check` alleen-lezen voor importcontrole. Laat CLI en lokaal proces voor herstel beide [Project.request](../../python/src/robotclaude/domain.py) gebruiken. Een editoractie hoeft geen terminalproces te starten. Bij uitval van de kern vervalt het voorstel. TypeScript berekent geen vervangend resultaat.

## Van melding naar wijziging

1. **Leg de invoer vast.** De [CLI](../user/cli.md) leest voor `--diagnostics` een projectstempel en meldingen per projectrelatief bestand onder `files`. De aanroeper bewaakt de herkomst en verzamelt ze bij dezelfde opgeslagen toestand en interpreter als `robotclaude status`. De stempel detecteert latere wijzigingen. Hij bewijst geen herkomst. De editor leest via `vscode.languages.getDiagnostics` en levert ook de onopgeslagen suite en relevante resourcebuffers. Buffers binnen dezelfde map gaan voor op schijf.
2. **Toets de melding.** Gebruik bron `robotcode`, code `KeywordNotFound` of `ResourceNotFound` en een nulgebaseerd UTF-16-bereik met exclusief einde. De client mag meldingen selecteren en transporteren. Python toetst het bereik aan de actuele aanroep of Resource-regel en controleert de bronnen. Tekst van een foutbericht, het aantal meldingen en een vaste wachttijd bewijzen geen actualiteit.
3. **Maak één voorstel per doel.** Breid het bestaande `batch`-verzoek uit met de variant en combineer keuzes per naam en per kapotte regel. Python geeft de projectstempel, kandidaten met dekking, conflicten, redenen voor behoud en de resulterende tekstbewerking terug. Geef bij een keuze de selectie opnieuw aan Python door. Laat beide gebruikersinterfaces dezelfde uitkomst tonen.
4. **Controleer vlak voor toepassing.** Herlees bronnen, instellingen, keuzes en diagnoses en bereken het voorstel opnieuw. Controleer ook dat verdwenen bestanden nog ontbreken. De editor bewaakt daarnaast actief document, versie, schrijfrechten en vertrouwen. Bij annulering, gewijzigde invoer of een afwijkend voorstel vervalt de hele bewerking voor dat doel. Pas een geldig voorstel toe met één editorbewerking of via `--apply` op het gevraagde bestand. Behoud commentaar en regeleinden.

Ontbreekt vereiste diagnostiek, meld dan in de CLI welke invoer ontbreekt en laat het betrokken bestand intact. Een ongeldige of verlopen diagnose-invoer is een fout. Zonder diagnose blijven zelfstandige acties mogelijk, waaronder [uniek gelijknamig padherstel](../../openspec/specs/keyword-imports/spec.md) met passende aanroep en controle op ongebruikte imports. Een lege lijst bewijst geen ongebruik. Aanvullen tijdens typen blijft onafhankelijk van diagnoses.

## Toepassing bij stap 12

De [bestaande change](../../openspec/changes/archive/2027-01-01-unify-import-fixes/design.md) blijft eigenaar van de vier varianten. Vervang daar de vroege terugkeer na padherstel en de aparte editorroute via `repairAll` door één berekening op tijdelijke Settings. Beoordeel na padherstel opnieuw welke gemelde aanroepen nog imports missen. Toets gebruik pas op de resulterende toestand. Voer geen tussenstappen uit in het document.

| Gepland bij `robotclaude fix imports <pad>` | Editor | Toegestane wijziging |
| --- | --- | --- |
| `--missing` | Fix All Missing Imports (`robotclaude.fixAll`) | Herstel passende paden en vul ontbrekende imports aan. Verwijder niets. |
| `--broken` | Fix All Broken Imports | Herstel kapotte regels en verwijder uitsluitend bewezen onvervangbare regels volgens de verwijdercriteria. |
| `--unused` | Fix All Unused Imports | Verwijder uitsluitend aantoonbaar ongebruikte geldige imports. |
| Zonder filter | Fix All Imports | Combineer de drie fasen in één voorstel met één Undo in de editor. |

Een verdwenen statische resource zonder vervanging mag bij Broken en All verdwijnen terwijl onbekende aanroepen blijven staan. Bij een ontbrekende library moeten volledige gegevens ook indirect gebruik uitsluiten. Bescherm overgeslagen en dynamische regels. Een leesfout of ontbrekende catalogusvermelding bewijst geen afwezigheid.

Bij twee keer Login en één keer Logout kan Python voor auth 2/2 en voor admin 1/2 teruggeven. De gebruiker kiest. Als admin voor Login botst met auth voor Logout, verklaart Python de botsing en berekent na herziening of overslaan welke onafhankelijke wijzigingen overblijven. De client telt en rangschikt zelf geen treffers.

## Alternatieven en gevolgen

De [interfaceproef](../research/robotcode-interfaces.md) en [vergelijking inclusief analyze en lint](../research/robotcode-overlap.md) begrenzen de keuze.

- **RobotCode CLI per verzoek.** De optionele analyzer zag alleen opgeslagen wijzigingen. De drie processen kostten 1835, 677 en 745 ms. Dit zijn losse metingen, geen p95. Exitcode 1 kon bruikbare JSON opleveren, maar die JSON mist het RobotClaude-contract voor stempel en bereiken. Start de analyzer ook niet automatisch als terugval in de terminal.
- **Rechtstreeks gebruik van CodeAnalyzer.** De proef kon buffers verwerken, maar een gewijzigde resource bleef aanvankelijk onzichtbaar. Er is geen aangetoond publiek contract voor synchronisatie en voltooiing. Beide analyseroutes kunnen libraries of variabelenbestanden laden. Een timeout voorkomt uitvoering van projectcode niet.
- **Publieke editorinvoer.** Deze route hergebruikt de aanwezige taalserver. Meldingen kunnen achterlopen. Als een resourcebuffer inmiddels het keyword levert, vervalt de voorgestelde import, ook als de oude melding nog zichtbaar is. Bij twijfel blijft de afhankelijke wijziging achterwege.

Heroverweeg automatische verzameling pas bij bewijs voor veilige analyse zonder projectcode, een ondersteund contract voor actuele invoer en passende responstijden. Voor editorgebruik omvat dat ook meerdere gewijzigde buffers. Installeer geen analysecomponent in de projectomgeving.

## Toetsing bij uitvoering

De [vervolgchange van stap 12a](../../openspec/changes/enforce-python-client-boundary/proposal.md) borgt na stap 12 het gebruik vanuit een project-venv en de vergelijking met de client.

Volg de [open taken](../../openspec/changes/archive/2027-01-01-unify-import-fixes/tasks.md) vanaf 1.1. Controleer de RobotCode-afbakening opnieuw. Rond de Python- en CLI-proef van 3.5 af vóór integratie van de keuzelijst uit 2.2 en de opdrachten uit 4.1.

- Test in `python/tests/` de vier resultaten op dezelfde fixture, ontbrekende en verouderde invoer, ambigue keuzes en onzeker gebruik. Draai het geïnstalleerde wheel buiten de checkout zonder editor. Vergelijk de standaardvoorstellen met `--apply` op kopieën.
- Test het protocol aan beide kanten. Vergelijk in `integration-tests/` bij gelijke bestanden, interpreter, instellingen, diagnoses en keuzes ook de redenen, conflicten en uiteindelijke tekst. Vergelijk een gewijzigde resourcebuffer met een CLI-kopie waarin diezelfde tekst is opgeslagen.
- Test in de geïsoleerde host een late diagnose, een teruggekeerde bron tijdens Quick Pick, annuleren en één Undo naar de exacte onopgeslagen tekst. Controleer dat Auto Save geen tweede verwijdering veroorzaakt. Meet de [p95-grenzen](../research/performance.md) van 60 ms per bron en 250 ms voor Fix All.

Dit voorstel verandert de roadmap, standaardinstellingen en gepubliceerde CLI niet. Het voegt geen tweede implementatietraject toe.
