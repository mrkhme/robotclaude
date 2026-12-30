# Van plan naar overdracht
Volg de tabel in de [roadmap](../../roadmap.md). Vergelijk Git, archief en actieve lijst. Controleer met `npx --no-install openspec status --change NAAM --json` de plannen en lees voorstel, ontwerp, scenario’s en taken. Controleer voorgangerbewijs en blokkades. Zo volgt 01 op de getoetste documentatie van 00, ongeacht wijzigingsdatum.

Gebruik de lokale apply-skill bij uitvoering. Publiceer uitleg in dezelfde commit als de functie. 01 beheert installatie en tooling, 02 compatibiliteit, 03 configuratie en architectuur, 04 herstel, 05 aanvullen en FAQ, 06 uitsluitend goedgekeurde AI of onderzoeksresultaten. Vermeld voor gebruikers vereisten, begintekst, handeling, resultaat en herstel. Geef ontwikkelaars fixturepad, opdracht, uitkomst en diagnose. Bewaar metingen met versies in docs/research en [besluiten](../decisions/README.md) apart.

Controleer links en de Definition of Done in [AGENTS](../../AGENTS.md). Noteer tests, risico’s en eerstvolgende taak in tasks.md. Synchroniseer en archiveer alleen volledig getoetste changes via de archiefskill. Herstel links, draai `npx --no-install openspec validate --all --strict` en commit en push volgens AGENTS.
