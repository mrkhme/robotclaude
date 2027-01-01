# Geplakte aanroep herstellen
Open tests/demo.robot in het [voorbeeldproject](installation.md) met RobotCode en de [beheerde kern](installation.md) actief. Plak na Create List op een nieuwe regel de vier spaties en de aanroep hieronder.

```robotframework
    Log In As Customer
```

Wacht op de onderstreping, plaats de cursor in de naam en druk Ctrl+. Kies **Import Resource · ../resources/auth.resource**. De aanroep blijft staan en bovenaan zie je nu

```robotframework
*** Settings ***
Resource    ../resources/session.resource
Resource    ../resources/auth.resource
```

Controleer dat de melding verdwijnt. Ctrl+Z verwijdert de import en behoudt de geplakte tekst. Verwijder die regel voor de volgende proef. Bij Reset Account kies je tussen admin.resource en auth.resource. Alleen je keuze wordt toegevoegd. Met [Collections ingesteld](configuration.md) kun je ook `    Append To List    ${items}    ok` proberen. Kies Import Library · Collections.

Typen, plakken, Escape en opslaan alleen voegen geen imports toe. Als er intussen iets veranderde, open het menu opnieuw. Controleer anders de [status](troubleshooting.md).

## Gezamenlijke bronkeuze

Als je zowel Log In As Customer als Reset Account plakt, kan auth.resource beide leveren. Ook admin.resource bevat Reset Account. Kies je admin.resource, dan valt auth.resource af om een dubbelzinnige aanroep te voorkomen. Log In As Customer blijft dan open. Kies auth.resource voor Reset Account om beide met één import te herstellen. Bij overslaan blijft Reset Account onopgelost. Een onafhankelijke import zoals Collections blijft beschikbaar.

## Fix All Missing Imports

Open de ongewijzigde demo met de [standaardcatalogus](configuration.md). Plak onder Create List de volgende regels.

```robotframework
    Log In As Customer
    Append To List    ${items}    ok
```

1. Wacht tot RobotCode beide namen onderstreept. Kies **Fix All Missing Imports** via Ctrl+. op een van de namen, Ctrl+Shift+P → **RobotClaude: Fix All Missing Imports** of rechtsklik in de editor → **RobotClaude** → **Fix All Missing Imports**.
2. De imports verschijnen direct. Na de bestaande session.resource-regel verschijnen precies `Resource    ../resources/auth.resource` en `Library    Collections`. Controleer de volledige wijziging.
3. Beide onderstrepingen verdwijnen. Eén Ctrl+Z verwijdert de twee imports en behoudt je geplakte tekst.

Voeg voor een tweede proef ook `    Reset Account` en `    Unknown One` toe. Kies in Quick Pick de bron voor Reset Account of sla de naam over. Controleer de [gevolgen van je keuze](#gezamenlijke-bronkeuze). De gekozen imports verschijnen direct. Unknown One blijft ongewijzigd. Escape annuleert tijdens de bronkeuze.

Heeft een verplaatste resource dezelfde bestandsnaam en een passende definitie, dan kan Fix All eerst het oude pad vervangen. Ontbrekende imports worden in dezelfde bewerking meegenomen.

Fix All gebruikt actuele RobotCode-meldingen en dezelfde ondersteunde cellen als de individuele actie. Bij gewijzigde bronnen of diagnoses start je opnieuw. Controleer zelf dynamische aanroepen en gebruik buiten deze statische analyse.

## Dekking en conflicten

Bij twee aanroepen van Login en één van Logout telt Login eenmaal. Levert auth beide namen en admin alleen Login, dan toont de keuzelijst 2/2 en 1/2. Kies je admin, dan maakt auth voor Logout ook Login zichtbaar. Herzie de keuze of laat de botsende toevoeging weg. Onafhankelijke imports blijven mogelijk. Escape annuleert alles.
