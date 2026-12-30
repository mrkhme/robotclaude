# Lokale bronnen
Open examples/demo als projectmap of gebruik de geïsoleerde kopie uit [installatie](installation.md). Voeg in de werkruimte-instellingen (JSON) deze eigenschap toe.

```json
{
  "robotclaude.libraries": [
    {"name":"Collections","libdoc":"Collections.json"}
  ]
}
```

Open tests/demo.robot en kies RobotClaude: Catalogus. Verwacht Collections en resources/auth.resource. Bij een onleesbaar pad herstel je Collections.json ten opzichte van de projectmap. Verwijder de instelling om alleen resources te gebruiken. De extensie voert geen Python uit en installeert niets. Gebruik de interpreter waarin de module beschikbaar is.

Alleen lokale Libdoc 4 JSON met module-identiteit, inits zonder vereiste argumenten en keywords met tags is ondersteund. Resources gebruiken gewone Engelstalige koppen en statische paden met /. Onbekende imports kunnen voorstellen blokkeren. Controleer de reden via het cataloguscommando.
