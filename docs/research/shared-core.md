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
