# F5 en procesdiagnose

Sluit een bestaande testhost. Volg de [setup](development-environment.md) en kies met F5 de configuratie RobotClaude. De build maakt sourcemaps. De host opent `.vscode-test/dev/demo` met eigen profiel en extensies. Open `tests/demo.robot` en kies **RobotClaude: Status**. Verwacht de geladen versie, de toestand van RobotCode en bij een werkende installatie *Kern actief* met de herkomst van de librarylijst.

## Van editor naar kern

1. Zet een breakpoint bij de statusopdracht in `vscode/src/extension.ts`. Vraag de status opnieuw op. Controleer de actieve map en de aangeroepen methode in `vscode/src/bridge.ts`.
2. Vergelijk de velden in `vscode/src/contracts.ts` met het bericht in `vscode/src/process.ts`. Het antwoord uit `python/src/robotclaude/server.py` hoort bij hetzelfde aanvraagnummer en dezelfde revisie. Pauzeren tijdens de aanvraag kan de time-out laten verlopen. Start in dat geval de opdracht opnieuw.
3. Onderzoek invoer en uitkomst los van de editor met de [catalogusproef](fixtures.md#kandidaten-in-de-gedeelde-kern). Houd stdout van het kernproces vrij voor JSONL. Schrijf geen projecttekst naar logs.

## Bij een afwijking

Controleer de buildtaak en *Output → Log (Extension Host)*. Voer `npm run test:unit -- process runtime` uit voor versiecontrole, berichtlimiet, uitval en herstel. Bij wijzigingen in Python draai je achtereenvolgens `npm run wheel`, `npm run test:python`, `npm run runtime` en `npm run build`. Sluit daarna de vorige host en start met F5 een nieuwe sessie. De build bundelt het manifest van de runtime. Alleen voor TypeScript volstaan `npm run watch` en het herladen van de host. Zie [installatie en herstel](../user/installation.md) voor de apart geïnstalleerde VSIX.
