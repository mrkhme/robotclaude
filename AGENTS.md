# RobotClaude | Werkwijze voor agents

## Start van elke sessie

1. Lees [roadmap.md](roadmap.md) en volg de genummerde tabel onder Uitvoeringsvolgorde. De datumvolgorde van OpenSpec geeft geen prioriteit aan.
2. Controleer de werkmap en behoud wijzigingen van de gebruiker. Gebruik `npx --no-install openspec list --json` en `npx --no-install openspec status --change <naam> --json`. Controleer zo nodig ook het archief. De planningsstatus bewijst geen implementatie.
3. Lees voorstel, ontwerp, scenario’s en taken van de gekozen change. Controleer voorgangers en bewijs. Hervat de eerste open taak binnen de opdracht. Meld een blokkade en de ontbrekende beslissing als een voorganger niet geslaagd is.
4. Gebruik de projectlokale OpenSpec-skill die past bij verkennen, voorstellen, bijstellen, uitvoeren of archiveren. Start uitvoering alleen bij een uitvoeringsopdracht. Houd 06 buiten de MVP.
5. Laat voor een volgende chat in de change de actuele taken, testresultaten, open risico’s en eerstvolgende stap achter. Noteer alleen uitgevoerd werk als afgerond.

## Projectgrenzen

- Werk bij voorkeur in het Nederlands. RobotClaude is een VS Code-desktopextensie voor Robot Framework die naast RobotCode werkt. Beide MVP-routes gebruiken dezelfde lokale bronnen en importregels.
- Installeer projectspecifieke Node-pakketten in deze repo, Python-afhankelijkheden in `.venv` en skills in `.agents/skills`. Wijzig geen globale configuratie of persoonlijk VS Code-profiel. Gebruik de lokale CLI en de scripts die daadwerkelijk in package.json staan.
- Geen modelverkeer voor de MVP. Houd ontwikkelhulpmiddelen buiten de VSIX. Behoud gebruikerswerk, opmaak en Undo. Test met geïsoleerde fixtures.

## Aanwezige skills

- **RTK** · Lees `.agents/skills/rtk/SKILL.md`. Gebruik waar nuttig `rtk git status` en `rtk git diff` voor compacte overzichten. Geef een lokaal uitvoerbaar bestand voorrang, gebruik anders een al aanwezige RTK op PATH of gewone Git. Gebruik de oorspronkelijke opdracht voor JSON, exacte diffs, foutanalyse en schrijfacties. De Go-voorbeelden in de skill horen bij een ander project.
- **Ponytail** · Lees `.agents/skills/ponytail/SKILL.md` bij implementatie, ontwerpkeuzes en reviews. Kies de eenvoudigste volledige oplossing. Gebruik desgewenst de lokale ponytail-review, ponytail-audit of andere passende variant. Behoud tests, foutafhandeling, documentatie en acceptatiecriteria.
- Beide skills zijn lokaal toegevoegd. Controleer aanwezigheid na een clone. Ponytail en de gegenereerde OpenSpec-skills vallen onder .gitignore. Herstel ze volgens de projectinstructies zodra die beschikbaar zijn. Installeer niets globaal als een skill ontbreekt.

## Parallel werken

De gebruiker staat parallel werk met meerdere agents of subagents toe wanneer de omgeving dit ondersteunt en het tijd of kwaliteit oplevert. De hoofdagent kan bijvoorbeeld onafhankelijke fixturetests en documentatiereview verdelen. Werk zelf verder als opsplitsen geen voordeel heeft.

- Geef iedere agent een concrete taak, eigen bestanden, grenzen en een toetsbaar resultaat. Deel geen gelijktijdige schrijfrechten op dezelfde bestanden. Wacht op gedeelde ontwerpbesluiten voordat afhankelijk werk begint.
- Eén coördinator bewaakt de volgorde, beheert gedeelde bestanden zoals tasks.md en de lockfile, beoordeelt de bijdragen en voert de gezamenlijke controles uit. Hanteer voor iedere agent dezelfde projectafspraken en bevoegdheden.

## Definition of Done

- [ ] De afgesproken wijziging werkt binnen de scope. Relevante tests en acceptatiescenario’s zijn uitgevoerd en het resultaat is vastgelegd.
- [ ] Gebruikers kunnen de stappen in `docs/user/` volgen. Ontwikkelaars kunnen de wijziging met `docs/developer/` reproduceren, testen en onderzoeken.
- [ ] README, CHANGELOG, voorbeelden en interne links zijn gecontroleerd en waar nodig bijgewerkt.
- [ ] Blijvende architectuurbesluiten staan met alternatieven en gevolgen in `docs/decisions/`. Onderzoeksbewijs staat in `docs/research/`.
- [ ] De OpenSpec-taken weerspiegelen de werkelijke status. Motiveer wat niet van toepassing is. Laat niet-uitgevoerde controles zichtbaar open. Voer `npx --no-install openspec validate --all --strict` uit.
- [ ] Controleer bij archivering de koppelingen in roadmap.md en de teruglinks vanuit de gearchiveerde change.
