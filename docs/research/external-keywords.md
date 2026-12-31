# Externe referenties

Na [padherstel](resource-repair.md) geldt de [RobotCode-matrix](keyword-discovery.md) voor 2.9.0. Zichtbare aanvullingen, navigatie en documentatie blijven bij de editor. De basis-CLI, optionele analyze en Robocop 9.6.1 geven geen offline zoeklijst voor afwezige pakketten. De proef gebruikt geen online register in de extensie.

De statische controle van de gepubliceerde wheels levert de volgende versies. De [generator](../../scripts/references.py) controleert de SHA-256-waarden van PyPI en kopieert de distributielicentie. De referenties zijn afgeleide lijsten van publieke namen zonder implementatie of documentatietekst.

| Import | Distributie en versie | Namen | Licentie in wheel |
| --- | --- | ---: | --- |
| Browser | [robotframework-browser 19.3.1](https://pypi.org/project/robotframework-browser/19.3.1/) | 144 | Apache 2.0, LICENSE |
| SeleniumLibrary | [robotframework-seleniumlibrary 6.7.1](https://pypi.org/project/robotframework-seleniumlibrary/6.7.1/) | 182 | Apache 2.0, LICENSE.txt |
| RequestsLibrary | [robotframework-requests 0.9.7](https://pypi.org/project/robotframework-requests/0.9.7/) | 26 | MIT, LICENSE.md |

De licenties staan herdistributie toe met behoud van de voorwaarden. De JSON-bestanden bevatten de meegeleverde licentieteksten inclusief de MIT-vermelding. De twee Apache-wheels bevatten geen afzonderlijke NOTICE. De drie bestanden zijn afzonderlijk gecontroleerd. Dynamisch toegevoegde namen en een werkende installatie zijn hiermee niet aangetoond. [Herhaalstappen](../developer/external-keywords.md).

De tweede generatie gaf byte-identieke bestanden. De geïsoleerde host toonde New Browser als afwezig zonder actie voor de drie importroutes. De gezamenlijke SHA-256 van beide lockfiles, de demo en de pakketmetadata bleef vóór en na de hostproef 31a7edc6d0d3ef6532be80f122317f5e7024889784c135397e155bb6d454cc10. De runtime zonder interpreter toonde onbekend. De kerntests controleren twee treffers voor Open Browser, de voorrang van lokale metadata en isolatie bij een afwijkende versie of beschadigde JSON.
