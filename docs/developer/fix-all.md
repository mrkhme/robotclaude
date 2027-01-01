# Gezamenlijk herstel testen

Voer na `npm ci`, `npm run setup` en `npm run doctor` vanuit de projectmap `npm run test:preview` uit. Laat het geïsoleerde VS Code-venster op de voorgrond. De proef bundelt alleen de resterende conversiepreview voor de testhost. Fix All past de selectie sinds 0.15.0 direct toe. De tijdelijke suite staat in een nieuwe kopie van de demo.

Controleer de ene geslaagde Preview-test tegen de [verwachte tekst en uitkomsten](../research/fix-all.md). De test bedient de statusbalkopdrachten rechtstreeks en controleert beide kanten van de diff.

## Beslisregels

Voer na de [Python-build](python.md) de volgende proef uit vanuit de projectroot.

```powershell
.venv/Scripts/python.exe -I -m unittest discover -s python/tests -p test_domain_batch.py -v
```

Controleer de vijf gevallen in [test_domain_batch.py](../../python/tests/test_domain_batch.py). De editor geeft actuele bereiken van RobotCode en bronkeuzes via `vscode/src/bridge.ts` door. In `python/src/robotclaude/actions.py` controleert de kern ieder bereik tegen de cel en bepaalt het voorstel. `python/src/robotclaude/edits.py` bewaakt de invoegpositie en opmaak.

Vergelijk Reset Account met Log In As Customer. De analyse groepeert exacte cellen op genormaliseerde naam en bewaart alle regelnummers. Ze toetst elke gekozen bron inclusief indirecte definities aan de oorspronkelijke aanroepen en geweigerde keuzes. Bij admin.resource valt auth.resource af. Bij auth.resource volstaat één regel voor beide aanroepen. Start Session dekt Check Connection ook bij omgekeerde aanroepvolgorde. De test vergelijkt de volledige tekst inclusief commentaar en regeleinden.

## Editor en pakket

Voer `npm run build` en `npm run test:integration -- --grep "Fix All"` uit. De tests gebruiken de geregistreerde codeactie, opdracht en menugegevens uit het geladen manifest. Controleer de zichtbare ingangen handmatig met de [demostappen](../user/auto-import.md#fix-all-missing-imports). Verwacht dezelfde twee extra regels en herstel met één Undo, ook met de importcontrole aan. De gedeeltelijke proef houdt twee onbekende namen over. De resourceproef selecteert auth.resource via de tweede Quick Pick-optie. Na verwijdering van een bron en verwerking van het bestandsevent moet de selectie vervallen.

Volg de [pakketprocedure](releasing.md) met een nieuw profiel, de VSIX en de bijpassende beheerde runtime. Vergelijk met het [bewaarde resultaat van 0.7.0](../research/fix-all.md). Controleer de [beslissing over de preview](../decisions/ADR-004-fix-all.md).

## Conflictproef

Maak auth.resource met Login en Logout en admin.resource met Login. Roep Login, Log_In, Logout en Append To List aan. Controleer bij Fix All Missing Imports de scores 1/3 en 2/3, kies admin en controleer dat Login en beide paden verschijnen. Herzie naar auth of behoud admin en Collections zonder auth. Eén Undo herstelt de suite. Zie python/tests/test_domain_batch.py voor dezelfde telling zonder Collections.
