# Overige ideeën

[Hoofdroadmap](../../roadmap.md) · [Insights](insights.md)

Deze ideeën hebben nog geen volgorde. Zie [de planning](../../roadmap.md#uitvoeringsvolgorde) voor items 4 en 19–22. De geplande Keyword Explorer toont importkeuzes voor het actieve bestand. Vergelijk een eventuele projectbrede zoekfunctie eerst met RobotCode.

## Imports en instellingen

| Item | Onderwerp | Wat staat nog open? |
| --- | --- | --- |
| 1b | Optioneel uitgebreid overzicht voor Fix All | Beoordeel met de bestaande Fix All-acties of grote suites een apart selectietabblad nodig hebben. Werk in een eigen change filteren, bronkeuzes en behoud van de Quick Pick-selectie uit. |
| 2 | Ontbrekende imports automatisch toevoegen bij opslaan of na een typestop | Alleen opt-in. Eerst aantonen dat onvolledige invoer en conflicten nooit tot ongewenste imports leiden. |
| 3 | Robot-syntax en librarydetectie | Kies per extra syntaxvorm eigen fixtures. Onderzoek eventueel MQ naast de [bestaande catalogus](../../docs/user/configuration.md). |
| 5 | Imports organiseren | Bewaak indirect gebruik, initialisatie en importvolgorde. Padherstel, afhankelijkheden en verwijderen zijn al opgeleverd. |
| 6 | Sneltoets voor Quick Fix | [Ctrl+.](../../docs/user/auto-import.md) werkt al. Controleer hoe gebruikers de toets aanpassen en leg conflicten uit. |
| 25 | Configuratie herstructureren | Groepeer de [instellingen](../../docs/user/configuration.md) per functie en maak namen, standaardwaarden en toelichtingen consistent. Onderzoek hoe bestaande gebruikers hun instellingen bij een herindeling behouden. |

**Later apart beslissen over installatie en synchronisatie.** De [vijf importstappen](mijlpalen.md#importreeks-na-090) laten dependencies, lockfiles en Python-omgevingen intact. Onderzoek voor een eventuele vervolgchange hoe de gebruiker interpreter, pakketbeheerder en configuratie kiest, ook bij meerdere omgevingen of zonder projectmanifest. Onderzoek bijvoorbeeld of de gebruiker libraries uit PyPI kan kiezen, de wijzigingen in `pyproject.toml` kan controleren en daarna met uv kan synchroniseren. Veronderstel geen `.venv`, uv of `pyproject.toml`. Beslis vooraf over de projectafspraken, toestemming, netwerkverkeer, initialisatie en herstel bij fouten.

## Keywords en Markdown

| Item | Onderwerp | Wat staat nog open? |
| --- | --- | --- |
| 7 | Imperatieven voor keywordnamen | Onderzoek een configureerbare lijst met suggesties zoals Open, Verifieer en Sluit via een sneltoets en een afzonderlijk instelbare melding bij namen die niet aan de conventie voldoen. |
| 9 | [Dynamische named arguments](#dynamische-named-arguments) | Onderzoek hoe ondersteunde keys van `&{kwargs}` betrouwbaar en contextbewust als `key=` kunnen worden voorgesteld, aanvullend op RobotCode. |
| 8c | Mappen inclusief submappen converteren | Eigen vervolg na 8a en 8b. Onderzoek selectie via de VS Code Explorer, richting per opdracht, recursie, conflicten, gezamenlijke preview en herstel bij gedeeltelijke fouten. |
| 8d | Editorhulp in `.robot.md` | Eigen vervolg na 8a en 8b. Onderzoek met RobotCode hoe importcontrole, Quick Fix, Fix All en IntelliSense binnen Robot-blokken werken zonder omliggende Markdown te wijzigen. |

### Dynamische named arguments

Bij een keyword met `[Arguments]    &{gegevens}` kan statische analyse van bijvoorbeeld `${gegevens}[bsn]`, `${gegevens}[werkgever]` en `${gegevens}[contracturen]` bij de aanroep de suggesties `bsn=`, `werkgever=` en `contracturen=` opleveren. Zo hoeft een tester de implementatie of documentatie niet eerst te raadplegen.

Onderzoek ook dictionary-operaties zoals `Get From Dictionary`, dictionary unpacking en keys die aan onderliggende keywords worden doorgegeven. Bepaal of verplichte en optionele keys, standaardwaarden, datatypes en documentatie betrouwbaar kunnen worden afgeleid of via een optioneel expliciet dictionary-schema kunnen worden opgegeven. Onderzoek argumentvalidatie en waarschuwingen voor onbekende keys alleen waar die betrouwbaar vast te stellen zijn.

## Beveiliging en afhankelijkheden

| Item | Onderwerp | Wat staat nog open? |
| --- | --- | --- |
| 16 | Onveilig opgeslagen inloggegevens herkennen | Onderzoek lokale controles op bijvoorbeeld wachtwoorden, tokens en sleutels in broncode, configuratie en testdata. Meld locatie en risico zonder geheime waarden in uitvoer, logs of AI-context op te nemen. |
| 17 | Ongebruikte libraries in `pyproject.toml` | Vergelijk gedeclareerde pakketten en libraryconfiguratie met directe en indirecte imports. Houd rekening met afwijkende importnamen, dynamisch gebruik en ontwikkelhulpmiddelen. Meld vermoedens met onderbouwing en laat het manifest intact. Vergelijk met [robotframework-find-unused](https://github.com/Lakitna/robotframework-find-unused). |
