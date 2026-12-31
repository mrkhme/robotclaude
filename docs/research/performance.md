# Nulmeting voor de gedeelde kern

31 december 2026, Windows, VS Code 1.151.1 en RobotCode 2.9.0, geïnstalleerde [0.7.0](fix-all.md). Zie de [meetprocedure](../developer/testing.md#prestatieproef-met-geïnstalleerde-extensies).

## Grenzen vóór migratie

De hoogste p95 in de eerste run over beide formaten was 30,8 ms voor de vier aanbiedingsroutes en 143,4 ms voor de diff. Voor procescommunicatie en variatie in de andere providers is voor de lijsten circa 30 ms extra beschikbaar en voor de diff circa 100 ms. De achtergrondcontrole heeft meer ruimte vanwege schijfvariatie. De koude start omvat ook RobotCode. Houd daarvoor circa drie seconden extra aan en reserveer voor Python en variatie in de host circa 160 MiB extra. Deze grenzen gelden op dezelfde testmachine.

| Meting | Klein | Groot |
| --- | ---: | ---: |
| Koude start | 12 s | 12 s |
| Quick Fix per bron, p95 | 60 ms | 60 ms |
| Completion per bron, p95 | 60 ms | 60 ms |
| Fix All, p95 | 250 ms | 250 ms |
| Importcontrole, p95 | 600 ms | 950 ms |
| Extension Host en RobotClaude-kern samen na de proef | 400 MiB | 480 MiB |

Sta geen time-outs of ontbrekende resultaten toe. Behoud bij overschrijding de combinatie in `%USERPROFILE%\RobotClaude-Test\0.7.0-dcf4f9c\Start.cmd`. Los de oorzaak op en herhaal vóór omschakelen.

## Metingen

Twee onafhankelijke meetprofielen. Per route mediaan / p95 in ms, telkens dertig geslaagde warme vragen. Voor de tijd van de koude start is de hele eerste reeks van openen tot aanbieden gemeten. Het geheugen is een momentopname na de laatste route, afgerond in MiB, geen piek. Het omvat de Extension Host met andere extensies plus het eigen kernproces. De zelfstandige taalservers van Python en RobotCode blijven buiten de telling. In de eerste run matchte de procesfilter ook het pad naar de projectinterpreter. Die 4 en 8 MiB zijn weggelaten omdat 0.7.0 geen eigen Python-proces heeft. De tweede run controleert de aangescherpte filter op het kerncommando.

| 0.7.0 | Klein 1 | Klein 2 | Groot 1 | Groot 2 |
| --- | ---: | ---: | ---: | ---: |
| Koude start (ms) | 7465 | 8363 | 8506 | 8602 |
| Quick Fix resource | 8,9 / 14,4 | 11 / 13,5 | 10,8 / 19,5 | 10,1 / 17,2 |
| Quick Fix Collections | 8,4 / 16,1 | 10,9 / 23,1 | 10,5 / 30,6 | 9,8 / 16,9 |
| Completion resource | 18 / 30,8 | 12,3 / 20,2 | 18 / 27,5 | 13,5 / 16,9 |
| Completion Collections | 13,3 / 23,7 | 11,1 / 12,3 | 14,5 / 20,9 | 13,2 / 21,5 |
| Fix All | 127,6 / 143,4 | 135,3 / 180,6 | 113,8 / 134,8 | 112,4 / 149,8 |
| Importcontrole | 413,5 / 432,4 | 411,7 / 427,6 | 589,8 / 707,9 | 583,7 / 682,6 |
| Geheugen (MiB) | 239 | 239 | 304 | 307 |
| Time-outs | 0 | 0 | 0 | 0 |

Beide runs bleven binnen de grenzen. De cijfers meten de gecombineerde ervaring met RobotCode en de overige providers. Een snellere of tragere provider is daarmee nog niet afzonderlijk aanwijsbaar.
