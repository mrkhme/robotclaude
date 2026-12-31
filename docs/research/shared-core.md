# Gedeelde kern · Windows x64

## 1 · Terugweg en referentie

Op 31 december 2026 opende `%USERPROFILE%\RobotClaude-Test\0.7.0-dcf4f9c\Start.cmd` demo.robot in een eigen venster. Bron `dcf4f9cc0b6738aa1d54e51485245af07cadcf15`, SHA-256 VSIX `0AF11A224ABACD9C63B76EBAFFDACFC8134F49807B2DDC33902397BE5147E2F6` gelijk aan [het pakketverslag](fix-all.md). Voor de matrix gebruikten we een kopie van de geïnstalleerde extensie en een schoon testprofiel met de standaard uitgeschakelde controle. VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1.

| Proef | Verwachting inclusief herstel |
| --- | --- |
| [Ctrl+.](../../test/host/fixes.cjs) en [completion](../../test/host/matrix.cjs) | Bij Log In As Customer precies `Resource    ../resources/auth.resource`, bij Append To List precies `Library    Collections`. Plakken behoudt de hele aanroep. Aanvullen vervangt alleen Log In As of Append To. De argumenten blijven staan. De ontbrekende naam verdwijnt, dry-run slaagt en Undo geeft de hele invoer terug. |
| [Importcontrole](../../test/host/usage.cjs) | Alleen auth op regel 3 krijgt ImportUnused. Run Keyword geeft ImportUnknown zonder verwijderactie. Bevestigen verwijdert uitsluitend de gekozen regel inclusief CRLF, Undo herstelt ook commentaar en regeleinden. |
| [Fix All](../../test/host/fixAll.cjs) | Nieuwe Settings met auth en Collections in één diff. Annuleren laat alles staan, één Undo herstelt beide wijzigingen. |

[Besluit en alternatieven](../decisions/shared-core.md).

Alle 23 pakketproeven slaagden inclusief de volledige tekstvergelijkingen en Undo. Create Keyword en de eigen Log-suggestie van RobotCode bleven beschikbaar. Bij verwijdering vlak vóór verwerking van het event volgde een volledige completion en Undo, conform ADR 002.

De [optionele RobotCode-analyse](robotcode-overlap.md) dekt de aanvullende importkeuze en beoordeling per importregel niet. De [nulmeting](performance.md) is met twee profielen herhaald. Herstel bij regressie de volledige oude combinatie. Volgende proef na deze referentie is de installatie van het wheel.

## 2 en 3 · Wheel en CLI

De PyPI-JSON-route voor robotframework-robotclaude antwoordde 404 en Get-Command vond geen bestaand robotclaude op PATH. Dat reserveert geen naam. De wheelbouw gebruikt flit_core 3.12.0 met hash en dezelfde vaste bouwtijd. Twee ongewijzigde builds hadden dezelfde SHA-256. Een verse venv .venv/clean8 installeerde het wheel met --no-index --no-deps. Help, versie 0.8.0 en beide CLI-vormen op examples/demo slaagden zonder Node of editor. Exit 0, complete true, lege findings en errors.

Na npm ci meldde de gerichte doctor het ontbrekende flit_core met hersteladvies. Setup, herhaling en doctor slaagden. De twaalf eerste Python-proeven dekten onder meer indirect gebruik, cycli, junction, een library met bijwerking, lege en ongeldige invoer, exit 0/1/2, gelijke JSON-bytes en ongewijzigde bestanden. Een Windows-opdracht met voorwaartse strepen in het npm-script faalde aanvankelijk en is hersteld. De editor gebruikt in deze tussenstap nog 0.7-logica. Volgende proef is het beheerde proces.

## 4 · Editor en beheerde runtime

De [embeddable distributie](https://www.python.org/downloads/release/python-31317/) voor Windows x64 heeft een geldige PSF-handtekening, LICENSE.txt en SHA-256 9e35319bffedab8b36ad44d8f377cb4f1733bcec257a0b6d04d94f01486ddb38. De build voegt het ISC-wheel en een begrensd zoekpad toe. De drie gerichte Vitest-proeven met echte interpreter en gesimuleerde dialoog dekten weigering, Workspace Trust, beschadiging, upgrade, herstel, zoekpad, versie, tijdlimiet, invoerlimiet, twee mappen, bufferherstel, procesuitval en herstart. De 24 inventarisregels van profiel, projectomgeving, demo en PATH bleven tijdens de installatieproef gelijk.

Bij de eerste hostproef na Undo bleef een oude buffer in Python staan. De adapter bewaart nu de verzonden revisie tot hij null kan sturen. Status en importcontrole slaagden daarna beide, inclusief preview, bronwijziging, annuleren, CRLF en Undo. Annulering van providerresultaten wordt opnieuw beproefd bij de omschakeling. Herhaal de ontbrekende runtime en het herstel met de geïnstalleerde VSIX.

De geïnstalleerde kandidaat meldde zonder runtime de herstelopdracht. Na inrichting in het testprofiel was de kern actief, ook bij uitgeschakelde RobotCode. De status gaf toen de ontbrekende RobotCode apart aan. De definitieve profielproef volgt bij stap 7.

## 5 · Overgang en verwijdering van TypeScript-analyse

De 25 hostproeven met de nieuwe routes slaagden. De eerste benchmark miste een aanvulling na het aanmaken van een suite. Bij een gewijzigde maprevisie vraagt de adapter één keer opnieuw analyse voor een nog ongewijzigd open doel. Na die wijziging is de ontwikkelbundel in het tijdelijke kandidaatprofiel getest. De [meetgrenzen](performance.md) bleven gelijk. Per cel mediaan / p95 van dertig warme aanvragen in ms.

| Route | Klein | Groot |
| --- | --- | --- |
| Quick Fix resource | 11,2 / 17,3 | 9,9 / 24,9 |
| Quick Fix Collections | 7,9 / 17,8 | 10,3 / 16,5 |
| Completion resource | 16,9 / 28,6 | 15,1 / 30,2 |
| Completion Collections | 13,1 / 16,9 | 13,4 / 19,9 |
| Fix All | 131,8 / 148,8 | 123,6 / 149,4 |
| Importcontrole | 376,5 / 384,8 | 525,4 / 554,2 |

Koud 6691 en 8232 ms. Host plus kern 258 en 268 MiB. Geen time-outs. Eén completion op de grote fixture duurde 302,7 ms. De p95 bleef binnen de grens. Na de vergelijking zijn tien vervangen TypeScript-modules en de bijbehorende oude domeintests verwijderd. De gevallen staan in python_tests, de editorproeven in test. Er waren geen productieafhankelijkheden in npm om te verwijderen.

De eerste verify na opschoning stopte op opmaak van fixAll.test.ts. Na formatteren slaagden 32 Python-tests, 38 Vitest-tests, negen dry-runs en 25 hostproeven. Ook de afzonderlijke hostproef met testdubbel slaagde. Bij review zijn nog twee randgevallen gerepareerd. Een BOM midden in de invoer mag geen verkeerd bereik opleveren en een uitgesloten doel mag een tweede aanvraag in hetzelfde proces niet afbreken. De gerichte Python- en procesproeven zijn herhaald. Geen modelverkeer. Volgende stap is de documentatie en daarna de volledige pakketproef.

## 6 · Plannen en handleidingen

De [inventaris](plannen.md) motiveert per voorstel, ontwerp, scenario, takenlijst en hoofdspecificatie de aanpassingen en behouden voorwaarden. Alle zes overige changes zijn afzonderlijk strikt gevalideerd. 06 wacht op een afzonderlijk providerbesluit. Conversie en diagrammen blijven open. De historische metingen en gearchiveerde changes zijn behouden.

In een schone kopie zonder node_modules, .venv, .tools of testprofiel slaagden npm ci, setup, doctor, de 32 Python-proeven en de JSON-demo. De gepinde ontwikkeltools gaven bij npm ci zeven meldingen van matige ernst. Ze gaan niet mee in de VSIX. De lokale links en ankers zijn gecontroleerd. De aparte preview- en vergelijkingsproeven slaagden. De vergelijking corrigeerde eerst het pad naar de CLI in de ontwikkel-venv. Daarna gaf een extra Resource op regel 3 vóór opslaan alleen een editorwaarschuwing, na opslaan ook de overeenkomstige CLI-bevinding, en na Undo en opslaan de oorspronkelijke bytes en exit 0. De definitieve profielproef blijft de laatste controle.
