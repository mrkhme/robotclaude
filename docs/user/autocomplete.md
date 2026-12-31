# Tijdens het typen een import toevoegen

Open `tests/demo.robot` in het [testprofiel](installation.md) met RobotCode en de [beheerde kern](installation.md) actief. Begin met de oorspronkelijke suite en laat de regel met `Create List` staan. Je kunt de suggestielijst openen voordat er een foutmelding is.

## Een resource kiezen

1. Typ onder `Create List` op een nieuwe regel vier spaties en `Log In As`. Laat de cursor direct achter de **s** staan.
2. Druk **Ctrl+Space** als de lijst niet vanzelf opent. Sluit de lijst eerst met **Escape**. De getypte tekst blijft staan en Settings blijft gelijk.
3. Druk opnieuw **Ctrl+Space**. Kies **Log In As Customer** met de bron **Resource · ../resources/auth.resource** en druk op **Enter**.
4. Controleer de volledige aanroep en de twee imports bovenaan.

```robotframework
*** Settings ***
Resource    ../resources/session.resource
Resource    ../resources/auth.resource
```

Druk één keer op **Ctrl+Z**. De tweede import verdwijnt en de regel eindigt weer op `Log In As`. Verwijder die regel voor de volgende oefening.

Wordt een resource direct vóór het kiezen verwijderd, dan kan de editor nog een import naar dat ontbrekende bestand invoegen voordat hij het bestandsevent verwerkt. Controleer de import en gebruik zo nodig Ctrl+Z.

## Een library kiezen

[Configureer Collections](configuration.md). Typ onder `Create List` de volgende regel.

```robotframework
    Append To    ${items}    ok
```

Zet de cursor direct achter `To`, vóór de vier spaties. Druk op **Ctrl+Space** en kies **Append To List** uit **Library · Collections**. Onder de bestaande Resource-regel verschijnt `Library    Collections`. De argumenten blijven staan.

```robotframework
    Append To List    ${items}    ok
```

Met **Ctrl+Z** herstel je de afgekorte naam en de oorspronkelijke Settings tegelijk. De library moet ook beschikbaar zijn in de interpreter van het project. Verwijder de oefenregel. Zie de [veelgestelde vragen](faq.md) als de bron ontbreekt.
