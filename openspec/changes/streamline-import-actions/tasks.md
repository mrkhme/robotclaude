# Taken

## 1. Importcontrole

- [ ] 1.1 Leg de vergelijking met RobotCode 2.9.0 in editor en optionele CLI vast in docs/research/import-actions.md en reproduceer het oude pad in de demo.
- [ ] 1.2 Begrens onzekerheid in robotclaude/usage.py. Test het bovenliggende pad, een kapotte onderliggende keten en de uitzondering in Python, CLI en diagram. Licht toe in docs/user/cli.md.
- [ ] 1.3 Verwijder de bevestiging in src/review.ts en controleer herhaalde markeringen, actuele verwijderacties en twee keer Undo in de host. Actualiseer docs/user/configuration.md en ADR-003.

## 2. Gezamenlijke actie

- [ ] 2.1 Pas Fix All en gecombineerd padherstel direct toe. Test bronkeuze, annulering, verlopen gegevens en Undo in test/host. Werk docs/user/auto-import.md en ADR-004 bij.

## 3. Catalogus

- [ ] 3.1 Verbind de referenties aan de catalogus en IntelliSense. Controleer in de kern en host dat New Browser alleen na expliciete keuze de Library-regel toevoegt. Verwijder het zoekmenu en beschrijf status en beperkingen in docs/user/getting-started.md.
- [ ] 3.2 Laat scripts/demo.ps1 de standaardcatalogus gebruiken. Controleer Collections zonder JSON in test/host/demo.cjs. Werk docs/developer/testing.md, README, CHANGELOG en links bij.

## 4. Integratie

- [ ] 4.1 Synchroniseer versies, bouw wheel en runtime en controleer npm run verify en strikte OpenSpec-validatie.
- [ ] 4.2 Test de geïnstalleerde VSIX met en zonder RobotCode, CLI, prestaties en herstart via Start.cmd. Leg hashes en uitslagen vast in docs/research/import-actions.md.
