# Projectbrede imports

De SHA-256 van de bewaarde VSIX van 0.9.0 komt overeen met [de pakketproef](dependencies.md). De [RobotCode-vergelijking](robotcode-overlap.md) voor 2.9.0 toont config en profiles in de basis-CLI, diagnoses in analyze en dubbele imports in Robocop 9.6.1. De editor levert zichtbare aanvullingen en diagnoses. Geen van die proeven leverde de ontbrekende projectbrede bronkeuze met bewerking en Undo. Gebruik RobotCode voor de diagnose en laat de kern uitsluitend aanvullend zoeken.

## Nulmeting op 0.9.1

Alle zes [hostgevallen](../developer/project-imports.md) slaagden. Voor beide aanroepers leverde KeywordNotFound de verwachte Quick Fix. Ctrl+Space en Fix All gaven dezelfde relatieve import, telkens met één Undo. Met ResourceNotFound voor oud.resource of LibraryNotFound voor MissingDeepLibrary bleef KeywordNotFound bestaan. Geen van de drie routes voegde iets toe. De catalogus wees de onbekende afhankelijkheid in het doel aan. De diepte was dus geen blokkade.

De [kerntests](../../python_tests/test_domain_catalog.py) onderscheiden onzekerheid in het doel van een onveilige kandidaat. De veilige a.robot blijft beschikbaar naast bad.resource met Library:missing. De test dekt ook private tags, ongeldige syntax, gewijzigde buffers, Tasks, Test Cases en verplaatsing. De bestaande tests beschermen indirecte zichtbaarheid, cycli en mapgrenzen. Resterend risico is een bestandsevent dat pas na acceptatie arriveert.

Ook met een gedeelde tussenmap blijft het pad relatief. Vanuit web/team/tests/login/api/case.robot leveren de drie kernroutes voor web/team/shared/n1/n2/auth.robot exact ../../../shared/n1/n2/auth.robot.
