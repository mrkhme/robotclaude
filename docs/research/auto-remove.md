# Automatisch verwijderen in 0.14.0

Zie de [vergelijking met RobotCode](robotcode-overlap.md) en [keuze voor expliciete toestemming](../decisions/ADR-003-importcontrole.md).

De kern controleert de syntaxis en eenduidige herkomst van aanroepen. De editor vergelijkt bij direct opruimen de vorige en huidige analyse, inclusief andere bronnen en catalogus. Een tweede lezing controleert de actualiteit vóór de bewerking. De wachttijd bij typen is 650 ms. Bij opslaan vervalt de actie na 1000 ms. De analyse kent geen gebruikers buiten de werkmap of effecten van initialisatie.

De [Python-proef](../../python_tests/test_removal.py) vergelijkt buffers, indirect gebruik, ambiguïteit, onvolledige invoer, diagram en CLI. De [hostproef](../../test/host/automatic.cjs) controleert de laatste aanroep, gewijzigde bronset, intrekken van toestemming, CRLF, gezamenlijk herstel, Redo en beide opslagredenen op schijf. [Gesimuleerde tijd](../../test/unit/automatic.test.ts) dekt de time-out en mapisolatie.
