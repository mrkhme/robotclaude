# Geen analyse?

Open een lokaal .robot-bestand binnen de projectmap. Kies Ctrl+Shift+P → **RobotClaude: Status**.

## Runtime controleren

- **Niet-vertrouwde werkruimte** · In beperkte modus start de kern niet. Gebruik de vertrouwde demo om de installatie te testen. Laat onbekende projecten in beperkte modus.
- **Runtime ontbreekt of is onvolledig** · Volg [de lokale inrichting](installation.md). Kies de map met de uitgepakte runtime van dezelfde build. Een eigen Python-installatie of de projectomgeving vervangt deze map niet.
- **Onjuiste versie, onverwachte inhoud of SHA-256-fout** · Gebruik een nieuwe, ongewijzigde kopie van het bijpassende pakket. Controleer de [hashes](../research/shared-core.md) en herhaal **RobotClaude: Runtime installeren**. Een mislukte installatie activeert geen nieuwe omgeving.
- **Proces beëindigd of geen antwoord** · Controleer of de testmap lokaal toegankelijk is. Herlaad het venster en vraag de status opnieuw op. Open bij een gewijzigde bron de lijst opnieuw en controleer de voorgestelde wijziging.
- **Terug naar 0.7.0** · Sluit het nieuwe testvenster en start `%USERPROFILE%\RobotClaude-Test\0.7.0-dcf4f9c\Start.cmd`. Dit herstelt de eerdere combinatie van VSIX, profiel en demo. De gedeelde CLI hoort bij 0.8.0.

## RobotCode controleren

- **Ontbreekt of uitgeschakeld** · Installeer of activeer d-biehl.robotcode in het testprofiel en herlaad het venster.
- **Inactief** · Controleer of rechtsonder Robot Framework staat en open `tests/demo.robot`.
- **Analyse nog niet bevestigd** · Een foutvrij bestand kan stil blijven. Voeg tijdelijk een ingesprongen regel met `Log In As Customer` toe. Wacht op de onderstreping, controleer de status opnieuw en herstel met Ctrl+Z. Controleer bij uitblijven de projectinterpreter en het uitvoerkanaal RobotCode.
- **Onbeproefd** · De combinatie is getest met RobotCode 2.9.0 in VS Code 1.151.1.

Verschilt het resultaat van de terminal? Sla wijzigingen op en vergelijk de hoofdmap, het wheel en de [effectieve catalogus](configuration.md). De terminal leest opgeslagen bestanden. Alleen de editor ziet onopgeslagen tekst en expliciete VS Code-instellingen.
