# RobotClaude | Roadmap

**Nu verkennen we het [projectmodel van Insights](docs/roadmap/insights.md#projectmodel).** De eerste vraag is of één model van de broncode zowel importherstel als het volledige verloop van een testcase kan verklaren. Begin met [Normalize Order](docs/roadmap/insights.md#eerste-proef).

[Zes diagrammen](docs/roadmap/insights.md#zes-weergaven) · [Viewer](docs/roadmap/insights.md#een-webinterface) · [AI en Copilot](docs/roadmap/insights.md#ai-en-copilot) · [Alpha](docs/roadmap/alpha.md) · [Overige ideeën](docs/roadmap/ideeen.md) · [Historie](docs/roadmap/mijlpalen.md)

RobotClaude is een zelfstandig Python-product voor Robot Framework. De CLI en VS Code delen de lokale analyse. Importherstel blijft beschikbaar in beide. De kern werkt zonder model, API-sleutel of account en vult RobotCode aan.

## Uitvoeringsvolgorde

De kolom **Volgorde** bepaalt de prioriteit. Bestaande stap- en itemnummers blijven vaste verwijzingen. Controleer bij hervatten [AGENTS.md](AGENTS.md), Git, de actieve taken en het archief.

### Vervolg na 0.14.0

| Volgorde | Onderdeel | Stand | Eerstvolgende stap |
| --- | --- | --- | --- |
| 1 | [Insights](docs/roadmap/insights.md) | Verkenning | Werk het projectmodel en de bijbehorende regressietests uit. De [subroadmap](docs/roadmap/insights.md#volgorde) beschrijft het vervolg. |
| 2 | [Python-alpha](docs/roadmap/alpha.md) · stap 13, item 19 | Deels gereed | Hervat bij 13a met pipx en de compatibiliteitsproef. |
| 3 | [Installatie vanaf PyPI](docs/roadmap/alpha.md) · stap 14, item 20 | Open | Vergelijk de gepubliceerde CLI en de editor in een schone omgeving. |
| 4 | [Marketplace](docs/roadmap/alpha.md) · stap 15, item 21 | Open | Test het pakket en verzamel na goedkeuring feedback op de pre-release. |
| 5 | [Keyword Explorer](openspec/changes/add-keyword-explorer/proposal.md) · stap 16, items 4 en 22 | [0 van 7 taken](openspec/changes/add-keyword-explorer/tasks.md) | Vergelijk met RobotCode. Lever eerst `robotclaude keywords`, daarna importkeuzes per bestand in de zijbalk. |

De verkenning geeft nog geen opdracht tot implementatie. De plek van de bouw van Insights ten opzichte van de alpha staat nog open. De laatste lokaal geteste versie is [0.20.0](docs/research/project-graph.md#pakketproef-0200). De alpha is nog niet gepubliceerd.

## Na de MVP

- [Overige ideeën](docs/roadmap/ideeen.md) voor imports, instellingen, keywords, Markdown en beveiliging hebben nog geen prioriteit.
- [Proef 06](openspec/changes/suggest-keywords-with-ai/tasks.md) voor het rangschikken van keywords staat los van Insights. De [lokale vergelijking](docs/research/ai-evaluation.md) is afgerond. Herhaal de meting vóór een providerproef, na een apart besluit over provider, kosten en testdata.

## Afgeronde mijlpalen

[Alle mijlpalen en de oorspronkelijke MVP](docs/roadmap/mijlpalen.md) · [Huidige gebruikershandleiding](docs/user/getting-started.md)

- <a name="importreeks-na-090"></a>[Importreeks na 0.9.0](docs/roadmap/mijlpalen.md#importreeks-na-090)
- <a name="gedeelde-kern-en-testomgeving"></a>[Gedeelde kern en testomgeving](docs/roadmap/mijlpalen.md#gedeelde-kern-en-testomgeving)
- <a name="uitzonderingen-en-verwijderen-bij-importcontrole"></a>[Uitzonderingen en verwijderen bij importcontrole](docs/roadmap/mijlpalen.md#uitzonderingen-en-verwijderen-bij-importcontrole)
- <a name="acceptatie-van-de-mvp"></a>[Acceptatie van de MVP](docs/roadmap/mijlpalen.md#acceptatie-van-de-mvp)

## Projectafspraken

Gebruik de projectlokale OpenSpec-CLI via `npx --no-install openspec`. Houd ontwikkelskills in `.agents/skills/` en houd runtime-AI daarvan gescheiden. Leg beslissingen en bewijs bij de betreffende change vast. Vink taken alleen af na uitvoering. Wijzig bestaande hoofdscenario's uitsluitend via de OpenSpec-workflow.
