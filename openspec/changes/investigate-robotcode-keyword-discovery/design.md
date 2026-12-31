# Bewijs voor keywordgegevens uit RobotCode

## Context

De meegeleverde keywords_treeview.py biedt getDocumentKeywords, getDocumentImports en getLibraryDocumentation. De laatste gebruikt de imports manager. De eerdere symbolenproef miste gesloten bestanden.

## Goals / Non-Goals

Bepaal per gegevenssoort het bereik van publiek hergebruik. Geen koppeling aan private RPC, intern cacheformaat of modeltool.

## Decisions

Gebruik een schoon profiel met vaste invoer en bekende verwachte namen. Inspecteer eerst op code-uitvoering. Sla onveilige routes gemotiveerd over. Vergelijk per toegestane route koude start en herhaalde aanvragen, opgeslagen en gewijzigde namen, gesloten bestanden en herstart. Houd editorresultaten en CLI-bereik apart.

## Risks / Trade-offs

Een ontbrekend optioneel pakket kan een onjuist negatief resultaat geven. Noteer basisinstallatie en extras afzonderlijk. Classificeer als publiek bruikbaar, onvoldoende dekking, onveilig of onbewezen. Alleen aantoonbaar ontbrekend gedrag komt voor veilige statische aanvulling in aanmerking.
