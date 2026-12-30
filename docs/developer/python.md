# Python voor de testomgeving

Gebruik Windows x64 met curl.exe en tar.exe. Vanuit de projectroot herstelt `npm run setup` ook Python. Voor alleen dit onderdeel gebruik je `node scripts/python.cjs setup`. Bij de eerste installatie moeten api.nuget.org, pypi.org en files.pythonhosted.org bereikbaar zijn.

De testmachine had alleen een Windows Store-alias. Daarom haalt het script CPython 3.13.17 uit het NuGet-pakket python voor x64 en controleert vóór uitpakken de SHA-256 uit het script. De runtime staat in `.tools/python-3.13.17/tools`. Alleen de virtuele omgeving `.venv` krijgt de vijftien vastgezette wheels uit [requirements.lock](../../requirements.lock), inclusief Robot Framework 7.5.1 en RobotCode 2.9.0. Pip controleert bij installatie de SHA-256 van iedere download. De tests kunnen daarna zonder downloads draaien.

## Controleren en herstellen

Voer `node scripts/python.cjs doctor` uit. Verwacht het pad van `.venv/Scripts/python.exe`, de drie versies en OK. De controle vergelijkt alle pakketversies uit de lock met de lokale installatie. Controleer afhankelijkheden met `.venv\Scripts\python.exe -I -m pip check` en de opdrachtregel met `.venv\Scripts\robotcode.exe --version`.

Bij ontbrekende pakketten volstaat opnieuw setup draaien. Bij een onverwachte hash zet je het genoemde archief apart en controleer je de herkomst voordat je opnieuw downloadt. Verplaats na een verhuizing van de projectmap de oude `.venv` naar een reservepad en maak deze met setup opnieuw aan. Een virtuele omgeving bevat absolute paden.
