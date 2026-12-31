# Padherstel in de editor

Na [de automatische catalogus](automatic-catalog.md) is de [RobotCode-vergelijking](keyword-discovery.md) opnieuw naast de editorproef gelegd. RobotCode 2.9.0 levert de diagnoses. De basis-CLI heeft geen analyseopdracht. Analyze en Robocop 9.6.1 bieden geen gezamenlijke selectie met buffercontrole en Undo.

In de [host](../developer/resource-repair.md) was de bron robotcode. In beide bestandstypen markeerde ResourceNotFound op regel 2 precies oud.resource (UTF-16, nulgebaseerd 12 tot 24). Op regels 6–9 begon KeywordNotFound bij 4 en eindigde bij 16, 15, 16 en 16. DataError op Log besloeg op regel 10 posities 4 tot 7. Vóór de wijziging was er geen actie die het pad op basis van die vier aanroepen verving.

Na de wijziging toonde authentication.resource 4/4 en beide deelbronnen 2/4. De Quick Fix behield commentaar en CRLF. De argumentfout leverde geen padactie op. De gecombineerde diff kon worden geannuleerd en verliep bij een gewijzigde bron. De geaccepteerde combinatie behield het tweede overgeslagen pad en kon in één keer worden hersteld. Statische dekking garandeert geen semantische gelijkwaardigheid. Controleer de gekozen implementatie.
