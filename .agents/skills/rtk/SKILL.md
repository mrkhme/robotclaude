---
name: rtk
description: Gebruik RTK voor compacte Git-overzichten en Go-testresultaten in myresume, of wanneer de gebruiker om RTK vraagt.
---

Voer opdrachten uit vanuit de projectmap. Gebruik bij voorkeur de lokale
`./tools/node_modules/.bin/rtk` (Windows: `rtk.exe`) als die bestaat.
Gebruik anders `rtk` op PATH. Ontbreekt RTK, gebruik dan de gewone opdracht.

- Bekijk de werkmap met `rtk git status`.
- Bekijk een samenvatting van wijzigingen met `rtk git diff`.
- Controleer tests met `rtk go test ./...` en controleer ook de exitcode.

Gebruik de oorspronkelijke opdracht zonder RTK wanneer exacte uitvoer
nodig is, bijvoorbeeld voor een volledige diff, foutdiagnose of JSON.
Gebruik RTK niet voor schrijfacties of om bevestigingen te omzeilen.
