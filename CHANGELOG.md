# Wijzigingen

## Nog niet uitgebracht

- Diagrammen tonen namen zoals `demo` en `indirect` zonder typevoorvoegsel. Suites krijgen een dubbele zijrand.

## 0.20.0 · lokaal

- Kies voor een project, map of bestand [Folders, Files of Keywords](docs/user/dependencies.md) en bepaal hoeveel importstappen je wilt volgen. Exporteer Mermaid in Markdown of als zelfstandig MMD-bestand. De [CLI](docs/user/cli.md) biedt ook JSON.
- **Incompatibele wijziging** · `--impact` vervalt. Volg imports met `--dependencies` of laat de selectie weg voor het hele project. Er is geen omgekeerde zoekopdracht meer.
- **Incompatibele wijziging** · De Explorer en het editormenu gebruiken de gekozen map of het bestand. Kies voor het hele project **Create dependency graph** in het opdrachtenpalet en druk tweemaal Enter. Het standaardpad is nu `.graphs/project-files-depth-all.md`. Bestaande uitvoermappen blijven ingesteld en `dependency-graph.md` blijft staan.

## 0.19.1 · lokaal

- De CLI weigert een gecombineerde wijziging als noodzakelijke diagnose-invoer ontbreekt of een bereik niet bij de aanroep past. Gebruik [de project-venv](docs/user/cli.md#in-een-project-venv) voor zelfstandig gebruik. De VS Code-client behoudt de eigen runtime.

## 0.19.0 · lokaal

- Fix All Imports combineert padherstel, aanvullen en opruimen met één Undo. Missing, Broken en Unused voeren gerichte stappen uit. Quick Pick toont dekking en conflicten.
- Zonder filter beoordeelt `robotclaude fix imports` nu ook verwijderingen. Gebruik `--missing` voor padherstel en aanvullen zonder verwijdering. Schrijven vereist `--apply`.

- De [importcontrole](docs/user/configuration.md#importcontrole-vanaf-060) markeert ongebruikte imports standaard (`robotclaude.unusedImports.enabled: true`). Automatisch verwijderen blijft standaard uit (`robotclaude.unusedImports.autoRemove: off`). Expliciete instellingen blijven gelden, ook een eerder gekozen opslagmodus of `immediate`.
- Gebruik **Fix All Imports** voor gezamenlijk herstel met één Undo of kies afzonderlijk Missing, Broken of Unused. De bronkeuze toont dekking en legt conflicten uit. De CLI biedt dezelfde varianten met `robotclaude fix imports` en de opties `--missing`, `--broken` en `--unused`. Alleen `--apply` schrijft.

## 0.18.0 · lokaal

- Gebruik het Python-wheel zelfstandig voor status, catalogus, aanvullingen, referenties, impact en Mermaid. De CLI en de editor delen de berekeningen.
- Bekijk importvoorstellen met fix imports. Alleen --apply schrijft na hercontrole. Voor acties die RobotCode-diagnoses vereisen, lever je die expliciet aan.
- Open een terminal in het nieuwe demoprofiel en typ robotclaude voor hulp. De globale PATH blijft gelijk.

## 0.17.1 · lokaal

- Met importcontrole en `immediate` verdwijnt ook `Library    Browser` na de laatste aanroep uit de offline catalogus. Een lege testcase na het wissen blokkeert dit niet meer.

## 0.17.0 · lokaal

- Fix All verwerkt gedeeltelijke resultaten zonder slotvraag en herstelt eenduidig verplaatste resources. Andere voorstellen blijven beschikbaar naast een ontbrekende import.
- Ctrl+. kan een onzekere enkelregelige import verwijderen. De uitzondering werkt ook achter de import. Direct opruimen sluit waar mogelijk aan op de Undo van de laatste verwijdering.
- DatabaseLibrary en SSHLibrary verschijnen tijdens typen. De uitgebreidere demo gebruikt de ingebouwde catalogus.
- De Markdown-preview toont alleen het diagram. De stippelrand vervangt de tekst over bereikbaarheid.

## 0.16.0 · lokaal

- **Incompatibele wijziging** · Gebruik **Create dependency graph** in plaats van de vier opdrachten voor suiteafhankelijkheden, impact en onderliggende imports. Pas eigen sneltoetsen aan naar `robotclaude.createDependencyGraph`.
- De opdracht schrijft het hele project naar `dependency-graph.md` en opent het in VS Code. De interactieve viewer en aparte export vervallen. Kies eventueel een [uitvoermap](docs/user/configuration.md#projectdiagram).

## 0.15.0 · lokaal

- Quick Fix voor verwijderen en Fix All passen de keuze direct toe. Behoud twee keer Undo bij automatisch opruimen na een handmatige verwijdering.
- Een oud pad elders verstoort de controle op gebruikte bronnen niet meer. Uitzonderingen worden vlak voor verwijderen opnieuw getoetst.
- De demo gebruikt de standaardcatalogus. Externe keywords staan in IntelliSense met importstatus. Expliciet kiezen voegt naam en import toe, ook als installatie ontbreekt.

## 0.14.0 · lokaal

- Optioneel ongebruikte imports verwijderen na de laatste aanroep, bij handmatig opslaan of bij Auto Save. Eén Undo herstelt de bewerking. De uitzondering per import geldt ook voor CLI en diagram.

## 0.13.0 · lokaal

- Zoek offline naar externe keywords van Browser, SeleniumLibrary en RequestsLibrary. De catalogus toont herkomst en lokale beschikbaarheid.

## 0.12.0 · lokaal

- Ctrl+. en Fix All herstellen ontbrekende Resource-paden op basis van nog onbekende aanroepen. Meerdere gekozen bronnen verschijnen samen in de diff.

## 0.11.0 · lokaal

- De catalogus herkent de standaardkeywords van Robot Framework 7.5.1 zonder JSON. Kies RobotClaude: Catalogus vernieuwen na een omgevingswijziging.

## 0.10.0 · lokaal

- De importacties herkennen ook geldige resources met extensie .robot. De runtime bevat de statische Robot Framework-parser.

## 0.9.1 · 31 december 2026

- RobotClaude kan nu ook op VS Code 1.149 worden geïnstalleerd. Gebruik de VSIX en runtime uit [hetzelfde pakket](INSTALLATIE.md).

## 0.9.0 · 31 december 2026

- 0.9.0 voegt [omkeerbare suiteconversie](docs/user/robot-markdown.md) en `robotclaude convert` toe. De editor toont de diff en wisselt na bevestiging ook de bestandsnaam.
- Het [lokale diagram](docs/user/dependencies.md) toont directe imports, impact, cycli, bereik en optionele gebruiksmeldingen. Filter de weergave en bewaar deze als Markdown.

- 0.8.0 deelt de lokale Python-kern tussen editor en `robotclaude check imports`. Het wheel robotframework-robotclaude biedt tekst, JSON en exitcodes voor CI. Gebruik [pyproject.toml](docs/user/configuration.md) voor een gezamenlijke catalogus.
- **Migratie vereist**. Installeer naast de VSIX de [bijpassende runtime](docs/user/installation.md) in het testprofiel. De extensie start alleen een kern in een vertrouwde map. De combinatie voor 0.7.0 blijft apart beschikbaar.

- 0.7.0 voegt Fix All Missing Imports toe met bronkeuze, volledige diff en één Undo. Het nieuwe submenu RobotClaude bevat ook Imports controleren.

- 0.6.0 voegt optionele importcontrole toe met meldingen, overzicht, preview en Undo. De instelling robotclaude.unusedImports.enabled staat standaard uit.

- Startpagina’s voor gebruikers en ontwikkelaars, OpenSpec-werkwijze en besluitformaat toegevoegd.
- Lokale build, testprofielen, Robot-voorbeeld en statuscommando toegevoegd.
- RobotClaude: Status meldt ontbrekende, inactieve, onbeproefde of waargenomen RobotCode-analyse.
- RobotClaude: Catalogus toont lokale resources, ingestelde libraries en uitsluitingsredenen.
- Ctrl+. voegt na bronkeuze één regel toe, bijvoorbeeld Resource    ../resources/auth.resource onder de bestaande import. Ondersteund zijn lokale .robot en .resource met statische aanroepen in Engelstalige, spatiegescheiden secties. Templates, pipes, BDD, dynamische namen en onzekere imports worden overgeslagen.
- Aanvullen biedt niet-geïmporteerde keywords met bronkeuze aan en voegt naam en import samen toe. Escape annuleert en één Undo herstelt beide; een juist verwijderde resource kan vóór verwerking van het bestandsevent nog worden geïmporteerd.
- Bij het verlengen van een keyword sluit RobotClaude de vernieuwde suggestielijst niet meer zelf.
- Lokale vergelijking met 36 zoekvragen en een testdubbel voor toestemming en foutafhandeling toegevoegd aan de ontwikkeltests.
