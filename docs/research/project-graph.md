# Projectgraaf in 0.16.0

Op Windows met VS Code 1.151.1 heb ik de opdrachten in het geïsoleerde manifest van RobotCode 2.9.0 opnieuw gecontroleerd. De keywordboom, navigatie en documentatie blijven bij RobotCode. In de [proefomgeving](dependencies.md) bevestigden robotcode --version, robotcode analyze code --help en robocop list reports de beschikbare rapporten. De optionele analyzer rapporteert diagnoses in tekst, JSON, SARIF en CI-formaten. Robocop biedt onder meer JSON en SonarQube. Geen van deze ingangen exporteert alle directe projectimports als Mermaid in Markdown.

De editor vraagt de bestaande graph van de [gedeelde kern](shared-core.md) zonder selectie of richting op. Dezelfde aanvraag controleert vlak voor het schrijven de momentopname.
