# Van plan naar overdracht

Volg de genummerde volgorde in de [roadmap](../../roadmap.md) en controleer de actuele Git-status, upstream, het archief en de actieve plannen. Gebruik de projectlokale CLI. Onderstaand voorbeeld inspecteert het eerste diagramvoorstel zonder implementatie te starten.

```powershell
npx --no-install openspec list --json
npx --no-install openspec status --change map-suite-dependencies --json
```

Lees voorstel, ontwerp, scenario’s en taken. Vergelijk de voorgangers met het bewijs uit `docs/research/`. Zo vereisen de [plannen voor 8 en 11](../research/plannen.md) de geteste combinatie van item 12. De lokale proef van 06 heeft een afzonderlijk [stopbesluit](../research/ai-evaluation.md).

## Bij uitvoering

1. Gebruik de lokale apply-skill voor de gekozen change. Vergelijk de ondersteunde [RobotCode-versies](robotcode-integration.md) inclusief optionele CLI-onderdelen. Leg de resterende behoefte vast.
2. Houd aanvullende analyseregels in de [gedeelde kern](architecture.md). Beschrijf de procesgrens, configuratie en eventuele gevolgen voor het CLI-contract. Werk gewijzigde hoofdvereisten bij via een delta.
3. Lever uitleg in dezelfde commit als de functie. Geef gebruikers vereisten, begintekst, handeling, resultaat en herstel. Geef ontwikkelaars fixturepad, opdracht, uitkomst en diagnose. Bewaar metingen met versies en verwijs naar de [besluiten](../decisions/README.md).
4. Noteer in `tasks.md` alleen bewezen taken als voltooid. Vermeld tests, risico’s en hervatstap. Controleer de [Definition of Done](../../AGENTS.md#definition-of-done), inclusief bij functionele wijzigingen de herstart via `Start.cmd` en de CLI op de demo.

Synchroniseer en archiveer alleen volledig getoetste changes via de lokale archiefworkflow. Herstel de links in beide richtingen. Draai `npx --no-install openspec validate --all --strict` en controleer na commit en push de upstream volgens AGENTS.
