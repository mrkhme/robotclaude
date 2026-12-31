## ADDED Requirements

### Requirement: Aantoonbare dekking van keywordgegevens
De compatibiliteitsdocumentatie MUST per ondersteunde RobotCode-versie en bronsoort vermelden welke gegevens via een publieke interface bruikbaar zijn en welke beperkingen gelden.

#### Scenario: Onderscheid per bron
- **WHEN** de vergelijking voor RobotCode 2.9.0 wordt geraadpleegd
- **THEN** staan eigen documentkeywords, zichtbare imports, gesloten resources en een geïnstalleerde maar nergens geïmporteerde library apart vermeld
- **AND** zijn editor, basis-CLI, optionele analyse en lint onderscheiden met versies, invoer, waarnemingen en herhaalstappen

#### Scenario: Actualiteit
- **WHEN** een openbaar toegankelijke route als bruikbaar wordt aangemerkt
- **THEN** het bewijs toont naam, herkomst, dekking, responstijd en gedrag na wijzigingen en herstart voor die route

#### Scenario: Onveilige of interne route
- **WHEN** een route uitsluitend intern bereikbaar is, librarycode kan laden of onvoldoende onderzocht is
- **THEN** de matrix noemt de beperking en geeft die route niet vrij voor productgebruik

#### Scenario: Geen geschikte interface
- **WHEN** geen onderzochte route de benodigde gegevens veilig levert
- **THEN** het besluit benoemt de ontbrekende gegevens en de grens voor statische aanvulling zonder RobotCode-functionaliteit te dupliceren
