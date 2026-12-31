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
