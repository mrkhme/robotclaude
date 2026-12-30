# Lokaal pakket
Kies een nieuwe semantische versie met `npm version patch --no-git-tag-version` voor een reparatie of minor voor functies. Controleer CHANGELOG en draai npm run verify en npm run package. De ZIP-controle accepteert alleen twee VSIX-metadatabestanden, manifest, README en dist/extension.js. Bewaar dist/robotclaude.vsix per versie buiten de buildmap met commit en Get-FileHash.

Volg de [installatie](../user/installation.md). Sluit de host en draai met PACKAGED=1 npm run test:integration. Controleer het geïnstalleerde pad en versienummer. Installeer voor herstel de bewaarde vorige VSIX met --force in hetzelfde testprofiel. Publiceer niets.

## MVP-matrix

Test het exact te bewaren pakket met RobotCode in een schoon, geïsoleerd profiel en een kopie van de demo. Noteer broncommit, pakketversie, SHA-256, editor- en RobotCode-versies en interpreter. Leg per proef de begintoestand, gekozen bron, volledige verwachte en werkelijke tekst, diagnose vóór en na, dry-run en Undo vast.

| Bron | Route | Aanroep | Verwachte import |
| --- | --- | --- | --- |
| Resource | Plakken en Ctrl+. | `Log In As Customer` | `Resource    ../resources/auth.resource` |
| Library | Plakken en Ctrl+. | `Append To List    ${items}    ok` | `Library    Collections` |
| Resource | Aanvullen | `Log In As` → `Log In As Customer` | `Resource    ../resources/auth.resource` |
| Library | Aanvullen | `Append To` → `Append To List` | `Library    Collections` |

Controleer ook bronkeuze bij gelijke namen, reeds zichtbare en indirecte imports, onbekende of ongeldige invoer, Escape, verouderde lijsten, nieuwe Settings, commentaar, CRLF en ontbrekende RobotCode. Gebruik de volledige [acceptatiematrix](../../roadmap.md#acceptatie-van-de-mvp); deze tabel vervangt de overige scenario's niet. Vermeld mislukte of niet-uitgevoerde proeven expliciet en houd de vrijgave open bij onverklaarde Undo-fouten. Een hostrun vanuit de ontwikkelmap is geen bewijs voor het geïnstalleerde pakket.
