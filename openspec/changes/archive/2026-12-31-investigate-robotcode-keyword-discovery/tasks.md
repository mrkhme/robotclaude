# Bewijs voor keywordgegevens uit RobotCode

## 1. Uitgangspunt en bewijs

- [x] 1.1 Controleer het bewijs van stap 1 en vergelijk RobotCode 2.9.0 in editor, basis-CLI en optionele analyse en lint. Leg de afbakening vast in docs/research/keyword-discovery.md.
- [x] 1.2 Leg de vier bronsoorten, verwachte publieke namen en controles op onbedoelde uitvoering vast in een reproduceerbare fixture.

## 2. Proef en besluit

- [x] 2.1 Inspecteer de drie genoemde aanroepen en publieke toegangspunten op ondersteuning en uitvoering. Noteer bij elke afgewezen route de concrete bronlocatie en reden.
- [x] 2.2 Meet veilige routes in een schoon profiel met koude en warme aanvragen, een hernoeming zonder opslaan, verwijdering en herstart. Bewaar invoer, tijden en ontbrekende of verouderde resultaten.
- [x] 2.3 Herhaal de matrix met basis-CLI en veilige optionele routes en lever per bron het besluit voor stap 3. Verifieer dat geen proeflibrary geladen is.
- [x] 2.4 Beschrijf in docs/user/getting-started.md het verschil tussen een zichtbaar keyword en een geïnstalleerde maar ongebruikte library. Herhaal het voorbeeld in een geïsoleerd profiel.
- [x] 2.5 Leg in docs/developer/keyword-discovery.md de fixture en reproductiestappen vast. Controleer dat herhaling het resultaat uit docs/research/keyword-discovery.md oplevert.
- [x] 2.6 Controleer README, CHANGELOG, interne links en docs/decisions/ op gevolgen. Leg blijvende keuzes met alternatieven vast of motiveer waarom aanpassing vervalt.

## 3. Gezamenlijke controle

- [x] 3.1 Laat de proefmatrix opnieuw doorlopen en controleer alle conclusies tegen de vastgelegde waarnemingen. Een nieuwe VSIX en demo vervallen bij uitsluitend onderzoek.
- [x] 3.2 Controleer elk scenario tegen het bewijs, noteer risico’s en hervatstap en draai npx --no-install openspec validate --all --strict.

## Overdracht

[Matrix en grenzen](../../../../docs/research/keyword-discovery.md) en [herhaling](../../../../docs/developer/keyword-discovery.md). Twee profielen met herstart, volledige CLI-vergelijking, geen marker. Voor de vier scenario’s zijn bronbereik, timing, afwijzingen en besluit vastgelegd. Alleen onderzoek, dus geen productwijziging, pakket, nieuwe README- of CHANGELOG-functie. Volgende stap is automatische metadata binnen de beschreven grenzen.
