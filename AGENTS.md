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

## Git en OpenSpec per mijlpaal

De gebruiker wil dat de coördinator tijdens projectwerk zelfstandig samenhangende resultaten commit en pusht en afgeronde changes synchroniseert en archiveert. Dit geldt ook bij overdracht aan een nieuwe chat. Volg een afwijkende opdracht van de gebruiker. Alleen de coördinator schrijft naar Git en synchroniseert of archiveert OpenSpec.

### Begin en hervatten

Controleer `git status -sb`, de staged diff, de huidige branch en de upstream. Haal de actuele stand op met `git fetch` voor de gekoppelde remote. Is de branch alleen achter en de werkmap schoon, gebruik dan `git merge --ff-only "@{u}"`. Controleer bij hervatten ook of een afgeronde change nog op synchronisatie, archivering of push wacht. Laat andermans wijzigingen en eerder gestagede bestanden intact.

### Commit en push

1. Kies één zelfstandig te beoordelen resultaat per commit, bijvoorbeeld een werkende provider met tests en uitleg, een afzonderlijke bugfix of een afgerond voorstel. Groepeer samenhangende taken. Splits onafhankelijke wijzigingen. Gebruik geen tijdschema, lege commits of losse tussenstanden die de build breken.
2. Werk de bijbehorende taken en bewijsvoering bij. Voer gerichte controles uit en valideer OpenSpec bij wijzigingen aan specs of plannen. Gebruik de volledige beschikbare verificatie vóór afronding van de change. Als een controle faalt, herstel het probleem of laat het betrokken werk open.
3. Stage alleen eigen, bedoelde bestanden of hunks. Controleer `git diff --cached --check` en de volledige `git diff --cached`, inclusief eventuele geheimen of gegenereerde uitvoer. Volg [.github/commit-instructions.md](.github/commit-instructions.md). Beschrijf het effect in het Nederlands.
4. Push na elke afgeronde, gecontroleerde taakgroep en bij sessieoverdracht als er nog gecontroleerde eigen commits klaarstaan. Controleer eerst met fetch en `git log --oneline "@{u}..HEAD"` wat meegaat. Push alleen de huidige branch naar de bijbehorende upstream. Controleer daarna via fetch en `git rev-list --left-right --count "HEAD...@{u}"` dat beide tellingen nul zijn.
5. Bij ontbrekende upstream, onbekende uitgaande commits, uiteenlopende historie, branchbeveiliging of mislukte push, bewaar het werk lokaal en meld de precieze blokkade. Geen force-push, impliciete rebase of omzeiling van controles. Rapporteer commit-ID’s, pushstatus en open werk bij de overdracht.

### Afsluiten van één OpenSpec-change

1. Controleer na elke taakgroep de voortgang. Sluit alleen de betreffende change af zodra alle taken, acceptatiescenario’s en toepasselijke controles uit de Definition of Done gereed zijn. Laat plannen en gedeeltelijke implementaties actief.
2. Gebruik de projectlokale archiefworkflow met de expliciete changenaam. De standaardkeuze van de gebruiker is synchroniseren en daarna archiveren. Vergelijk de delta’s met `openspec/specs/`, gebruik waar nodig `openspec-sync-specs` binnen de archiefworkflow en verifieer de uitkomst. Archiveer een reeds gesynchroniseerde change zonder dubbele toepassing. Bij conflicten of ontbrekend bewijs blijft de change open.
3. Werk na verplaatsing de roadmaplinks en teruglinks bij. Controleer de gewijzigde hoofdstructuur, de archiefmap en alle verwijzingen. Voer `npx --no-install openspec validate --all --strict` opnieuw uit. Commit de bijgewerkte hoofdspecificaties, archiefverplaatsing en links samen als `chore(openspec): archiveer <naam>` en push volgens bovenstaande stappen. Meld de volgende stap in de roadmap.

## Definition of Done

- [ ] De afgesproken wijziging werkt binnen de scope. Relevante tests en acceptatiescenario’s zijn uitgevoerd en het resultaat is vastgelegd.
- [ ] Gebruikers kunnen de stappen in `docs/user/` volgen. Ontwikkelaars kunnen de wijziging met `docs/developer/` reproduceren, testen en onderzoeken.
- [ ] README, CHANGELOG, voorbeelden en interne links zijn gecontroleerd en waar nodig bijgewerkt.
- [ ] Blijvende architectuurbesluiten staan met alternatieven en gevolgen in `docs/decisions/`. Onderzoeksbewijs staat in `docs/research/`.
- [ ] De OpenSpec-taken weerspiegelen de werkelijke status. Motiveer wat niet van toepassing is. Laat niet-uitgevoerde controles zichtbaar open. Voer `npx --no-install openspec validate --all --strict` uit.
- [ ] Controleer bij archivering de koppelingen in roadmap.md en de teruglinks vanuit de gearchiveerde change.
