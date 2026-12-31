## ADDED Requirements

### Requirement: Bereik van de projectindex
De catalogus MUST in Quick Fix, aanvullen en Fix All dezelfde geldige bronnen op elke diepte binnen de toegestane projectmap aanbieden.

#### Scenario: Twee verschillende importeurs
- **WHEN** tests/login.robot en other/sub/caller.resource een publiek keyword uit de gesloten resource/n1/s1/login.resource nodig hebben
- **THEN** de acties gebruiken respectievelijk ../resource/n1/s1/login.resource en ../../resource/n1/s1/login.resource

#### Scenario: Inhoud bepaalt de rol
- **WHEN** helpers/a.robot geldig is als resource en helpers/b.robot een Test Cases- of Tasks-sectie bevat
- **THEN** alleen a.robot komt in aanmerking als importbron en b.robot kan zelf imports ontvangen

#### Scenario: Gewijzigde bron
- **WHEN** de editor een onopgeslagen hernoeming in a.robot of een verplaatsing naar een diepere map heeft verwerkt
- **THEN** alleen de actuele naam en locatie zijn bruikbaar binnen dezelfde workspacefolder

### Requirement: Verklaarbare uitsluiting
De catalogus MUST onzekerheid beperken tot de voorstellen waarvan de veiligheid daardoor niet vaststaat.

#### Scenario: Onafhankelijke bron
- **WHEN** een ongebruikte kandidaat een onbekende library importeert en een andere kandidaat onafhankelijk en veilig is
- **THEN** de tweede blijft beschikbaar en de catalogus vermeldt de geblokkeerde bron en dependency

#### Scenario: Onzekerheid in het doel
- **WHEN** een oud importpad of onbekende library in het actieve document de zichtbaarheid van een naam onzeker maakt
- **THEN** de catalogus noemt de oorzaak en voor die naam volgt geen onbewezen toevoeging
