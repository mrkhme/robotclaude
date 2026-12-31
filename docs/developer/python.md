# Python voor de testomgeving

Gebruik Windows x64 met curl.exe en tar.exe. Vanuit de projectroot herstelt `npm run setup` ook Python. Voor alleen dit onderdeel gebruik je `node scripts/python.cjs setup`. Bij de eerste installatie moeten api.nuget.org, pypi.org en files.pythonhosted.org bereikbaar zijn.

De testmachine had alleen een Windows Store-alias. Daarom haalt het script CPython 3.13.17 uit het NuGet-pakket python voor x64 en controleert vóór uitpakken de SHA-256 uit het script. De runtime staat in `.tools/python-3.13.17/tools`. Alleen de virtuele omgeving `.venv` krijgt de zestien vastgezette wheels uit [requirements.lock](../../requirements.lock), inclusief Robot Framework 7.5.1 en RobotCode 2.9.0. Pip controleert bij installatie de SHA-256 van iedere download. De tests kunnen daarna zonder downloads draaien.

## Controleren en herstellen

Voer `node scripts/python.cjs doctor` uit. Verwacht het pad van `.venv/Scripts/python.exe`, de drie versies en OK. De controle vergelijkt alle pakketversies uit de lock met de lokale installatie. Controleer afhankelijkheden met `.venv\Scripts\python.exe -I -m pip check` en de opdrachtregel met `.venv\Scripts\robotcode.exe --version`.

Bij ontbrekende pakketten volstaat opnieuw setup draaien. Bij een onverwachte hash zet je het genoemde archief apart en controleer je de herkomst voordat je opnieuw downloadt. Verplaats na een verhuizing van de projectmap de oude `.venv` naar een reservepad en maak deze met setup opnieuw aan. Een virtuele omgeving bevat absolute paden.

## Wheel vanaf 0.8.0

`npm run wheel` gebruikt de vastgezette flit_core 3.12.0, controleert versies en wheel-inhoud en installeert het lokale resultaat zonder index opnieuw in .venv. De kern gebruikt alleen de standaardbibliotheek van Python 3.13. De console-ingang in pyproject.toml levert robotclaude.exe. Draai na iedere kernwijziging opnieuw de wheelbouw en `npm run test:python`. Dit test de geïnstalleerde code met geïsoleerd zoekpad. RobotCode en Robot Framework in .venv zijn voor integratietests.

Voor de extensie haalt de ontwikkelbuild ook de gecontroleerde Windows-zip bij python.org op. Gebruik na een Python-wijziging `npm run wheel`, `npm run runtime` en `npm run build` in deze volgorde. De actieve testinstallatie in .vscode-test/dev verandert pas na controle. Voer de [pakketproef](releasing.md) in een nieuw profiel uit.
