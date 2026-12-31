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
