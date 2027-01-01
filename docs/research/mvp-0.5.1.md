# Lokale pakketproef 0.5.1

31 december 2026, Windows x64, VS Code 1.151.1 (Node 24.22.3), RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. Geen publicatie.

- Broncommit `ade27e961bd5b6f381aba464510de10a0673a0d0`
- Bestand `%USERPROFILE%\RobotClaude-Test\0.5.1-ade27e9\RobotClaude-0.5.1.vsix`
- SHA-256 `1AA8227EBED0F4475B30FEDDEEC0F75B4614A16FFF46EEDC47D6DFEFC148194F`
- Interpreter `%USERPROFILE%\Workspace\robotclaude\.venv\Scripts\python.exe`

De VSIX bevat de twee verplichte metadatabestanden, manifest, README en de bundel. De geïnstalleerde JavaScript-bundel is bytegelijk aan de productiebuild. De extensie start geen Python en bevat geen modelclient. De Python-processen horen bij RobotCode en de testcontrole.

## Tekstvergelijking

De tests vergelijken de volledige werkelijke tekst met de verwachte tekenreeks. Hieronder staan de volledige verwachte regels. Vervang IMPORT en AANROEP door de tabelwaarden, zonder afsluitend regeleinde. De begintekst mist de regel IMPORT en gebruikt de invoer uit de tabel. De twee tests met Ctrl+. bevatten Start Session en Check Connection. De twee tests met aanvullen laten deze twee regels weg.

```robotframework
*** Settings ***
Resource    ../resources/session.resource
IMPORT

*** Test Cases ***
Customer Session
    Start Session
    Check Connection
    ${items}=    Create List
    AANROEP
```

De naam van de testcase bij aanvullen is Example. Zonder bestaande Settings ontbreken de eerste vier regels vooraf en voegt de planner alleen de sectiekop, IMPORT en een lege regel toe.

| Route | Invoer | AANROEP | IMPORT |
| --- | --- | --- | --- |
| Ctrl+. | `Log In As Customer` | `Log In As Customer` | `Resource    ../resources/auth.resource` |
| Ctrl+. | `Append To List    ${items}    ok` | `Append To List    ${items}    ok` | `Library    Collections` |
| Ctrl+Space | `Log In As` | `Log In As Customer` | `Resource    ../resources/auth.resource` |
| Ctrl+Space | `Append To    ${items}    ok` | `Append To List    ${items}    ok` | `Library    Collections` |

Zie [Quick Fix](../../integration-tests/host/fixes.cjs), [suggestielijst](../../integration-tests/host/matrix.cjs) en [herhaalprocedure](../developer/releasing.md).

## Uitkomsten

Alle vier tabelrijen gaven exact de verwachte tekst. Zowel met als zonder vooraf bestaande Settings slaagde aanvullen voor beide brontypen. In ieder geval verdween de oorspronkelijke robotcode / KeywordNotFound, slaagde de dry-run op de resultaatkopie en herstelde één Undo de complete begintekst. De Quick Fix liet de aanroep en het opgeslagen bestand ongemoeid. Escape liet de prefix staan. De voorbeeldsuite uit de bewaarde demomap slaagde ook afzonderlijk.

- Na herstel van een formatcontrole slaagde npm run verify met offline npm en PIP_NO_INDEX, 148 unittests, negen Robot-dry-runs en 19 hosttests. De unitproeven omvatten CRLF, kopcommentaar, ongeldige secties, indirecte imports en verouderde aanvragen.
- De productiebuild slaagde met offline npm. De host rapporteerde het geïnstalleerde pad buiten de repository en alle 17 matrixproeven slaagden. Dezelfde installatie meldde in een aparte run met uitgeschakelde RobotCode correct dat de integratie ontbrak. Er is geen systeemwijde netwerkblokkade ingesteld. De host gebruikte lokale installaties, uitgeschakelde updates en DNS-beperking voor externe hosts.
- Automatische aanvulling, bronlabels bij Reset Account, behoud van RobotCode-suggesties, onbekende aanroep, geweigerde oude actie, gewijzigde Settings en onopgeslagen bron zijn getest. De warme p95 bedroeg in de eerste pakketproef 22,83 ms zonder en 20,56 ms met RobotClaude-aanvulling. Het verschil bewijst geen snelheidswinst.

## Beperkingen

Bij 0.5.0 waren er mislukte Undo-proeven, waaronder één zonder vensterfocus en zonder documentevent. De oorzaak van elke historische mislukking is niet achteraf vast te stellen. In 0.5.1 slaagden de ontwikkelmatrix, de volledige verificatie en de pakketmatrix met bevestigde focus vóór en na iedere Quick Fix-Undo en automatische acceptatie. Een regressietest bewaakt dat verder typen op dezelfde positie de nieuwe lijst niet sluit. Ctrl+Space blijft beschikbaar wanneer automatische suggesties uitstaan.

Bij verwijdering van een resource vlak vóór verwerking van het bestandsevent kan een volledige bewerking nog naar het verdwenen bestand verwijzen. Dit gebeurde in de pakketproef. Eén Undo herstelde alles. Na verwerking van het event werd er niets ingevoegd. Zie [ADR 002](../decisions/ADR-002-bronnen.md).

Een tweede onafhankelijke pakketmatrix met een nieuwe fixturekopie slaagde opnieuw met 17/17. Alle vier Quick Fix-Undo’s en automatische acceptatie hadden opnieuw focus voor en na de handeling. De p95 was 20,74 ms zonder en 21,22 ms met RobotClaude-aanvulling. De verwijderingsrace gaf weer een complete bewerking met herstel in één Undo. Dit bewijs geldt voor de genoemde testomgeving en versie.
