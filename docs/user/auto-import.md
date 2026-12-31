# Geplakte aanroep herstellen
Open tests/demo.robot in het [voorbeeldproject](installation.md) met RobotCode actief. Plak na Create List op een nieuwe regel de vier spaties en de aanroep hieronder.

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
