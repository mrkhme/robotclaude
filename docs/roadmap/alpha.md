# Publicatie van de alpha

[Hoofdroadmap](../../roadmap.md) · [Insights](insights.md)

Begin met de zelfstandige Python-CLI. De eerste testgroep is klein, maar de pakketten op PyPI en de Marketplace zijn openbaar. Leg vóór elke publicatie vast welke bestanden en versie zijn goedgekeurd. Plan het resterende werk in OpenSpec. Het [versieonderzoek](../../openspec/changes/archive/2027-01-01-investigate-version-compatibility/tasks.md) is afgerond. Stap 15a vereist de definitieve kandidaat.

**Hervat bij 13a.** De [versieproef](../research/version-compatibility.md) liet bij installatie in dezelfde omgeving conflicten zien met RF 7.3.2 en 7.4.2. Het wheel vereist 7.5.1.

| Stap | Klaar | Onderdeel | Wanneer gereed |
| --- | :---: | --- | --- |
| 13a | ◐ | Installatie en compatibiliteit | De [zelfstandige venv-proef](../../docs/research/python-product.md) is geslaagd. Test nog via pipx. Bepaal de ondersteunde Python-versies en test projecten met RF 7.3.2, 7.4.2 en 7.5.1 naast de geïsoleerde kern. Controleer librarydetectie, keywordcatalogus en Markdown. Leg beperkingen vast en toon aan dat projectpakketten en lockfiles gelijk blijven. |
| 13b | ☐ | Naam en migratie | Kies de productnaam. Robot Framework Insights is kandidaat. Controleer naamgebruik, PyPI, GitHub en Marketplace. Leg pakketnaam, Python-module, CLI, uitgever, extensie-ID en instellingen vast. Test migratie van bestaande configuratie en documenteer de overstap vanaf RobotClaude. |
| 13c | ☐ | Licentie | Beslis over Apache-2.0 als opvolger van ISC. Controleer rechten op bijdragen en licenties van meegeleverde code, libraries en Python-runtime. Verifieer LICENSE, eventuele NOTICE en metadata in de distributies. |
| 13d | ☐ | Engels en lokalisatie | Maak CLI-help, meldingen, rapporten, opdrachten, menu’s en instellingen Engelstalig. Bereid vertalingen voor met een Engelse terugvaltaal. Test de tekst in CLI en editor en behoud machineleesbare uitvoer en bestaande configuratiesleutels of migreer ze expliciet. |
| 13e | ☐ | Publieke documentatie | Schrijf een Engelse README, Quick Start, demo, CLI-voorbeelden, compatibiliteitstabel, bekende beperkingen, changelog en bijdragehandleiding. Laat een tester installatie, gebruik, bijwerken en verwijderen volgen. Vermeld hoe de tester problemen veilig kan melden. |
| 13f | ☐ | Logo en presentatie | Werk na de naamkeuze het idee van een robothoofd met verbonden knooppunten uit. Controleer herkenbaarheid op klein formaat en op lichte en donkere achtergronden. Bereid iconen en schermafbeeldingen voor beide productpagina’s voor. |
| 13g | ☐ | Versies en releaseproces | Leg de koppeling vast tussen Python-alpha’s, numerieke VS Code-pre-releases en de meegeleverde kern. Pas versiecontroles en projectafspraken samen aan. Test de releaseworkflow met GitHub Actions, PyPI Trusted Publishing en een afzonderlijke goedkeuring voor publicatie. |
| 13h | ☐ | Python-pakketproef | Vul Engelse pakketmetadata, projectlinks en classifiers aan. Bouw wheel en bronpakket uit dezelfde commit, controleer de inhoud en test installatie uit beide. Oefen via TestPyPI in een schone omgeving. Bewaar de geteste bestanden, SHA-256 en testresultaten. |
| 13i | ☐ | PyPI-alpha | Publiceer na goedkeuring exact de geteste bestanden. Controleer projectpagina, alpha-aanduiding, versie en SHA-256 van beide downloads. |
| 14 | ☐ | Proef vanaf PyPI | Installeer de alpha met de gedocumenteerde opdracht in een schone omgeving zonder checkout. Test de CLI zonder editor en vergelijk daarna importcontrole, herstelvoorstellen en grafen met de lokale editor op dezelfde demo. Controleer bijwerken en verwijderen. |
| 15a | ☐ | Editorcompatibiliteit | Herhaal de [versiematrix](../../docs/research/version-compatibility.md) met de releasekandidaat. Controleer de gebruikte API’s en test dezelfde VSIX op VS Code 1.131.0 en 1.151.1 met RobotCode 2.7.0, 2.8.0 en 2.9.0. Pas minimumversie, pakketcontroles en status pas aan op basis van het bewijs. |
| 15b | ☐ | Marketplace en VSIX | Verifieer uitgeversaccount, extensie-ID, platform, Engelstalige productpagina en installatie van de runtime. Volg de [pakketprocedure](../../docs/developer/releasing.md) met de definitieve VSIX. Bewaar broncommit, hashes, testprofiel en herstartbare demo. |
| 15c | ☐ | Marketplace-pre-release | Publiceer na stap 14 en goedkeuring de geteste VSIX via het pre-releasekanaal. Installeer vanuit de Marketplace in een schoon profiel met RobotCode. Controleer status, Ctrl+., Ctrl+Space, Settings, Undo, herstart en verwijderen. |
| 15d | ☐ | Kleine testgroep | Bereid een korte uitnodiging met installatieopdrachten, demo en feedbackroute voor. Verzamel gebruikte versies, installatieproblemen en reproduceerbare bevindingen. Prioriteer fixes en beslis over de volgende alpha of bèta. |
