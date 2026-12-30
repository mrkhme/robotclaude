# Lokaal pakket
Kies een nieuwe semantische versie met `npm version patch --no-git-tag-version` voor een reparatie of minor voor functies. Controleer CHANGELOG en draai npm run verify en npm run package. De ZIP-controle accepteert alleen twee VSIX-metadatabestanden, manifest, README en dist/extension.js. Bewaar dist/robotclaude.vsix per versie buiten de buildmap met commit en Get-FileHash.

Volg de [installatie](../user/installation.md). Sluit de host en draai met PACKAGED=1 npm run test:integration. Controleer het geïnstalleerde pad en versienummer. Installeer voor herstel de bewaarde vorige VSIX met --force in hetzelfde testprofiel. Publiceer niets.
