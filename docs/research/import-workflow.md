# Importherstel in 0.17.0

De [vergelijking met RobotCode 2.9.0](import-actions.md) en [proef met de optionele CLI](project-graph.md) blijven van toepassing. De code actions van RobotCode bieden geen opruimactie voor ongebruikte imports. RobotCode verzorgt zichtbare keywords en diagnoses. RobotClaude gebruikt zijn eigen statische index voor ontbrekende bronnen en de [offline referenties](external-keywords.md).

De oude demo met Collections.json en het zoekcommando dateert van vóór de huidige pakketproef. De oorspronkelijke suite gebruikt Check Connection via session.resource. Een verwijdering van die indirecte import zou de suite breken. De regressieproef vergelijkt beide situaties. Bij twijfel blijft automatisch verwijderen uit. Het overzicht en een handmatige actie op enkelregelige imports blijven beschikbaar.

Bij een uniek verplaatst bestand controleert de kern bestandsnaam, definitie en importconflicten. De editor controleert het actuele plan opnieuw voor het vervangen van de padcel. Andere ontbrekende imports kunnen een tweede opdracht vereisen.

Een eerste hostproef accepteerde een voorstel terwijl tijdens de selectie een bestand verdween. De proef wacht nu aantoonbaar op de extra bron. Na een bronkeuze leest de kern de schijf opnieuw, ook als de editor nog geen bestandsevent doorgaf. Een kerntest verwijdert één van twee bronnen zonder bestandsevent en controleert dat de stempel verandert.

In de uitgebreide demo gebruikt orders.robot zowel Place Order uit orders.resource als Check Order Number uit de onderliggende checks.resource. Bij de eerste proef blokkeerde de tweede naam de padwijziging. De controle neemt nu ook de onderliggende bronnen van het verplaatste bestand mee. De conflicttest met een overschreven Log blijft gelden.

Bij één herhaling verscheen geen import na het accepteren van de volledig uitgeschreven naam Deep Login. De provider had die naam wel gemeld. Het is onbekend of het suggestievenster de keuze verwerkte. De host controleert de provider bij de volledige naam en accepteert daarna vanuit de prefix Deep Log zodra die suggestie daadwerkelijk beschikbaar is. Undo moet de prefix en de oorspronkelijke Settings samen herstellen.

## Pakketproef

Broncommit `0c294f250c81503448a063055008467ac53e77db`. De map `%USERPROFILE%\RobotClaude-Test\0.17.0-0c294f2` bevat het eigen profiel, de interpreter voor RobotCode, de beheerde runtime, de demo en de pakketten. De [startinstructie](../user/getting-started.md) gebruikt Start.cmd.

| Bestand | SHA-256 |
| --- | --- |
| RobotClaude-0.17.0.vsix | `9D4D5D6AD34B26315092482A7C605AFF183800E47B727808C96404F7EA208FE4` |
| robotframework_robotclaude-0.17.0-py3-none-any.whl | `A76678ABC7F1B08B9C0AE51D35B0A3DB3B3AA2D980AA385CBD5A5EA7544801A2` |
| runtime-0.17.0.zip | `C756BC617579301ECC2FBC4C73673F7ECAD4A867184BEB0D578D2231112F86D6` |
| RobotClaude-0.17.0-windows-x64.zip | `818149D75B1D581C4B79B15A22DDE83786C5AED393692ECCADDE9FE831457D2A` |

Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. De laatste npm run verify slaagde met 66 Python-tests, 43 unit-tests, de Robot Framework-proef en 47 hosttests. De vier workshoptests slaagden ook bij uitvoering. De pakketcontrole vergeleek de geïnstalleerde bundel met de build. De dry-run omvatte vijf tests. De uitgepakte distributie doorstond de controle van alle bestandscontrolesommen. De CLI op de demo gaf complete true, zonder fouten of bevindingen.

De geïnstalleerde VSIX slaagde voor 46 hosttests met RobotCode en één statusproef zonder RobotCode. Een afzonderlijk profiel zonder runtime en zonder RobotCode gaf installatieadvies. De routes-proef bevestigde beide suites en de losse cyclus. Start.cmd opende tweemaal demo.robot in het eigen profiel en beide vensters sloten normaal. Voor en na herstart slaagden Quick Fix en aanvullen met auth.resource en Collections inclusief Undo, herstel van het pad in orders.robot en de drie suggesties Return Order, Connect To Database en Open Connection. CLI.cmd gaf na herstart opnieuw code 0.

De [prestatiegrenzen](performance.md) zijn gehaald zonder time-outs. Start en p95 in ms, per route eerst resource en dan library. Geheugen omvat de host en de Python-kern.

| Project | Start | Fix R | Fix L | Aanvullen R | Aanvullen L | Fix All | Controle | MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Klein | 7265 | 15,7 | 20,6 | 18,3 | 18,3 | 20,5 | 402,5 | 290 |
| Groot | 9104 | 16,6 | 19,9 | 28,5 | 25,1 | 138,3 | 550,5 | 298 |

De oudere testprofielen zijn behouden. Er is niets gepubliceerd. De externe bibliotheken zijn uitsluitend via statische metadata getest. Bij een al afgesloten Undo-groep kan het herstellen van de aanroep een tweede Ctrl+Z vragen.
