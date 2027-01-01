# Importgebruik

31 december 2026, Windows, Python 3.13.17 in .venv, Robot Framework 7.5.1. Tien lokale uitvoeringen in een tijdelijke map met python -m robot --output NONE --log NONE --report NONE suite.robot.

De suite importeerde shared.resource en maakte een lijst met Create List. De resource importeerde leaf.resource en Collections. Leaf logde een tekst en leaf.resource definieerde ook de variabele `${NAME}`. Per rij verwijderde ik beide imports uit shared.resource en draaide de suite opnieuw.

| Laatste stap | Met imports | Zonder |
| --- | --- | --- |
| Leaf | geslaagd | mislukt |
| Log met `${NAME}` | geslaagd | mislukt |
| Run Keyword met Leaf | geslaagd | mislukt |
| Append To List met de lijst en x | geslaagd | mislukt |
| Log met ok | geslaagd | geslaagd |

Een zoekactie in alleen shared.resource zou de eerste vier afhankelijkheden missen. Een dry-run alleen bewijst evenmin dat library-initialisatie onbelangrijk is.

## Geïsoleerde proef van 0.6.0

Windows x64, VS Code 1.151.1, RobotCode 2.9.0, Python 3.13.17 en Robot Framework 7.5.1. Broncommit `c6374bfc604372ef9031e74a1e80ff0692404246`. Het pakket staat buiten Git in `%USERPROFILE%\RobotClaude-Test\0.6.0-c6374bf\RobotClaude-0.6.0.vsix`. SHA-256 `D0AB64D5EDAED11B1EC60DBA5AE10B54BA6E7EF5177CC5603DA96B4AF5A13069`. De geïnstalleerde bundel is bytegelijk aan de productiebuild. De bewaarde 0.5.1 heeft nog de [oorspronkelijke hash](mvp-0.5.1.md).

Na herstel van de statusmock en opmaak slaagden de unittests. De eerste volledige hostreeks strandde op het wachten op ImportUnused. De precieze oorzaak is niet vastgesteld. De scan neemt nu alleen gewijzigde buffers aanvullend op de gevonden bestanden mee en vergelijkt ook de schijfinhoud. De herhaling van npm run verify slaagde met 195 unittests, negen Robot-dry-runs en 20 hosttests. De bewaarde demo slaagde ook afzonderlijk.

De [hostproef](../../integration-tests/host/usage.cjs) controleert de volledige tekst inclusief commentaar en CRLF. Annuleren, uitschakelen en een bronwijziging tijdens de preview lieten de tekst intact. Een dynamische aanroep gaf een onzekere uitkomst zonder actie. Na bevestiging verdween alleen de gekozen Resource- of Library-regel. Eén Undo herstelde telkens de begintekst. De oorspronkelijke suite op schijf bleef gelijk. Zie de [handmatige proef](../user/configuration.md#importcontrole-vanaf-060).

De geïnstalleerde pakketmatrix slaagde met 18/18 inclusief alle vier MVP-combinaties, importcontrole en Undo. De afzonderlijke statusproef zonder RobotCode slaagde ook. De eerder beschreven race bij aanvullen gaf een volledige bewerking met herstel via één Undo. Er is geen meting op grote werkruimten en geen garantie over externe gebruikers of initialisatie. De schakelaar staat standaard uit.
