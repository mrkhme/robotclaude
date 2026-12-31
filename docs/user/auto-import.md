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

Open in 0.8.0 de ongewijzigde demo met [Collections ingesteld](configuration.md). Plak onder Create List de volgende regels.

```robotframework
    Log In As Customer
    Append To List    ${items}    ok
```

1. Wacht tot RobotCode beide namen onderstreept. Kies **Fix All Missing Imports** via Ctrl+. op een van de namen, Ctrl+Shift+P → **RobotClaude: Fix All Missing Imports** of rechtsklik in de editor → **RobotClaude** → **Fix All Missing Imports**.
2. De diff opent direct. Na de bestaande session.resource-regel verschijnen precies `Resource    ../resources/auth.resource` en `Library    Collections`. Controleer de volledige wijziging.
3. Klik onderaan op **Imports toepassen**. Toon indien nodig de statusbalk via Beeld → Uiterlijk. Beide onderstrepingen verdwijnen. Eén Ctrl+Z verwijdert de twee imports en behoudt je geplakte tekst. Annuleren, de diff sluiten of van tabblad wisselen laat de tekst intact.

Voeg voor een tweede proef ook `    Reset Account` en `    Unknown One` toe. Kies in Quick Pick de bron voor Reset Account of sla de naam over. Controleer de [gevolgen van je keuze](#gezamenlijke-bronkeuze). Met spatie wijzig je de selectie. Vink **Bronkeuzes herzien** aan en druk Enter om terug te gaan. De regels onder **Overgeslagen** dienen alleen ter informatie. Unknown One blijft met regelnummer vermeld en wordt niet aangepast. Enter opent de diff voor de bruikbare selectie. Escape annuleert.

Fix All gebruikt actuele RobotCode-meldingen en dezelfde ondersteunde cellen als de individuele actie. Bij gewijzigde bronnen of diagnoses start je opnieuw. Controleer zelf dynamische aanroepen en gebruik buiten deze statische analyse.
