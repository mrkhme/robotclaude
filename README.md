# 🤖 RobotClaude

**Typ het keyword. Kies de bron. RobotClaude regelt de import.**

Werk je met Robot Framework en RobotCode in VS Code? Met RobotClaude voeg je ontbrekende imports toe vanuit je test en controleer je ongebruikte imports in de terminal. Alles draait lokaal, zonder account of API-sleutel.

**[⬇️ Download 0.9.1 voor Windows x64](https://github.com/mrkhme/robotclaude/releases/download/v0.9.1/RobotClaude-0.9.1-windows-x64.zip)** · [Installatie](INSTALLATIE.md) · [CLI](#cli) · [Changelog](CHANGELOG.md)

De [lokale versie 0.20.0](docs/user/getting-started.md) levert een zelfstandig Python-wheel en een VS Code-client. De download hierboven hoort bij de eerdere publieke versie.

## 🚀 Snel aan de slag in VS Code

Pak de ZIP uit. Gebruik VS Code Desktop vanaf 1.149.0 met RobotCode 2.9.0 en een eigen Python-interpreter met Robot Framework voor RobotCode.

1. Open de map `demo` in VS Code. Vertrouw de map als je de inhoud kent.
2. Open het opdrachtenpalet met **Ctrl+Shift+P**. Kies **Extensions: Install from VSIX...** en selecteer `RobotClaude-0.9.1.vsix`.
3. Open `tests/demo.robot`. Kies **RobotClaude: Runtime installeren**, selecteer de uitgepakte map `runtime` en bevestig met **Installeren**.
4. Kies **Developer: Reload Window**. Controleer via **RobotClaude: Status** of je **Kern actief** ziet.

### Probeer je eerste import

Plak deze stap onder `Create List` met vier spaties voor de naam.

```robotframework
    Log In As Customer
```

Zet de cursor op het onderstreepte keyword, druk op **Ctrl+.** en kies **Import Resource · ../resources/auth.resource**. Bovenaan je suite staat nu de extra regel voor `auth.resource`.

```robotframework
*** Settings ***
Resource    ../resources/session.resource
Resource    ../resources/auth.resource
```

Druk op **Ctrl+Z** om de import terug te draaien. Kort het keyword in tot `Log In As` en druk op **Ctrl+Space**. Kies dezelfde bron om de naam én de import in één keer toe te voegen.

## ✨ Wat kun je nog meer?

| Je wilt… | Probeer dit |
| --- | --- |
| Meerdere imports tegelijk herstellen | Kies Fix All Imports voor alle fasen of [Fix All Missing Imports](docs/user/auto-import.md#fix-all-missing-imports). Eenduidige imports verschijnen direct. Eén Ctrl+Z herstelt alle wijzigingen. |
| Mogelijk ongebruikte imports vinden | De [importcontrole](docs/user/configuration.md#importcontrole-vanaf-060) staat standaard aan. Kies **RobotClaude: Imports controleren**. |
| Imports van één suite volgen | Rechtsklik in de lokale versie 0.20.0 op de suite en kies [Create dependency graph](docs/user/dependencies.md) → **Keywords** → **2 Up to 2 steps**. |
| Een suite als Markdown bekijken | [Wissel tussen Robot en Markdown](docs/user/robot-markdown.md) in de editor of gebruik `robotclaude convert`. |

De [importsuggesties](docs/user/autocomplete.md) gebruiken resources uit je projectmap en libraries uit je [lokale catalogus](docs/user/configuration.md). Ze werken met statische aanroepen in Engelstalige, spatiegescheiden `.robot`- en `.resource`-bestanden. Templates, pipes, BDD en dynamische namen worden overgeslagen.

<a id="cli"></a>

## 💻 CLI in PowerShell

In de lokale demo van 0.20.0 toont de geïntegreerde terminal met `robotclaude` alle [CLI-opdrachten](docs/user/cli.md). Probeer `robotclaude graph . --dependencies tests/demo.robot --level keywords --depth 2` voor de importpaden van één suite of `robotclaude references "Open Brow"` voor librarybronnen. Importherstel schrijft alleen met **--apply**. Voor ontbrekende aanroepen zijn actuele RobotCode-diagnoses nodig.

Gebruik je de publieke ZIP van 0.9.1? Open PowerShell in de uitgepakte map naast de VSIX. Met de meegeleverde runtime kun je de demo direct controleren, ook zonder VS Code of eigen Python-installatie.

```powershell
.\runtime\python.exe -I -m robotclaude.cli check imports .\demo --format json
$LASTEXITCODE
```

De ongewijzigde demo geeft `"complete": true`, een lege lijst `findings` en exitcode `0`.

### Installeer de CLI in een eigen omgeving

Voor de lokale versie volg je [installeren in een project-venv](docs/user/cli.md#in-een-project-venv). De editor gebruikt een eigen runtime.

Voor de publieke versie gebruik je Python 3.13 en het wheel uit dezelfde ZIP. Voer deze opdrachten uit in dezelfde map.

```powershell
python -m venv .cli
.\.cli\Scripts\python.exe -m pip install --no-index --no-deps .\robotframework_robotclaude-0.9.1-py3-none-any.whl
.\.cli\Scripts\robotclaude.exe check imports .\demo --format json
```

Met de omgeving op je PATH voer je in je eigen projectmap `robotclaude check imports .` uit. De CLI leest opgeslagen bestanden en de catalogus in `pyproject.toml`. Je bestanden blijven ongewijzigd.

| Exitcode | Betekenis |
| --- | --- |
| `0` | Volledige controle zonder bevindingen. |
| `1` | Minstens één import lijkt ongebruikt. Controleer ook initialisatie en gebruik buiten de map voordat je iets verwijdert. |
| `2` | De controle is onvolledig of het gebruik is onzeker. Bekijk de gemelde redenen. |

## 📚 Verder lezen

- [CLI en conversie](docs/user/cli.md) · [CLI in CI](docs/developer/testing.md#cli-in-ci) · [Problemen oplossen](docs/user/troubleshooting.md)
- [Zelf bouwen](docs/developer/getting-started.md) · [Ontwikkelomgeving](docs/developer/development-environment.md) · [Roadmap](roadmap.md)
- Lokale ontwikkeling vanaf 0.10.0 ondersteunt [imports uit diepe mappen en geldige .robot-resources](docs/user/getting-started.md#projectbrede-imports).
- Vanaf de lokale versie 0.11.0 werkt [Collections zonder configuratie](docs/user/getting-started.md#automatische-catalogus).
- Vanaf de lokale versie 0.12.0 kun je [ontbrekende resourcepaden herstellen](docs/user/getting-started.md#een-verdwenen-resource-herstellen).
- In 0.15.0 verschijnen externe keywords tijdens typen. Ook bij een ontbrekende library voegt de keuze de import toe zonder het pakket te installeren.
- In 0.14.0 kun je [automatisch opruimen](docs/user/getting-started.md#automatisch-opruimen) na de laatste aanroep of bij opslaan. Dit staat standaard uit.
- Vanaf de lokale versie 0.13.0 vind je [externe keywords](docs/user/getting-started.md#externe-keywords) vóór installatie.
