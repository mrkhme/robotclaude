# Tasks

## 1. Onderzoek na MVP

- [x] 1.1 Controleer het MVP-vrijgaveverslag. Leg de lokale uitgangsmeting voor ten minste dertig vooraf gelabelde vragen vast met top-1, top-3 en nul treffers.
- [x] 1.2 Vergelijk een lokale provider en de editor-API op kosten, retentie, toestemming en beschikbaarheid. Documenteer de keuze of een expliciet stopbesluit vóór echte aanvragen.
- [x] 1.3 Maak een testdubbel zonder netwerkaanroepen en controleer dat de MVP zonder geïnstalleerde modelprovider blijft werken.

## 2. Toestemming en minimalisatie

- [x] 2.1 Maak de aparte opt-in-opdracht en test dat bij uitgeschakelde functie, onbetrouwbare workspace en lege resultaten geen verzoek ontstaat.
- [x] 2.2 Toon model, aanbieder, vraag en kandidaatnamen. Vergelijk de exacte preview met het ontvangen testverzoek en controleer op onbedoelde paden, code en argumentwaarden.
- [x] 2.3 Test weigeren en intrekken van toestemming. Controleer dat geen tweede verzoek zonder nieuwe toestemming kan vertrekken.
- [x] 2.4 Leg gegevensbeleid, beperkingen en uitschakelen vast in de gebruikershandleiding. Verifieer de beschreven stappen in een schoon testprofiel.

## 3. Uitvoer en terugval

- [x] 3.1 Valideer alleen toegestane tijdelijke ID’s. Test verzonnen of dubbele ID’s, overmatige lengte, instructies in namen en ongeldige uitvoer.
- [x] 3.2 Controleer bron en doel opnieuw en toon een diff. Test dat annuleren, verlopen context of een verwijderd keyword geen wijziging veroorzaakt.
- [x] 3.3 Simuleer timeout, limiet, providerfout en annulering. Controleer behoud van lokale resultaten en nul automatische retries.
- [x] 3.4 Controleer logs en projectbestanden met unieke testwaarden en bewijs dat geen prompt, antwoord of credential is opgeslagen.

## 4. Vrijgavebesluit

- [ ] 4.1 Test uitsluitend de afzonderlijk gekozen en toegestane provider met goedgekeurde testdata. Leg latency, kosten en aantallen correcte en foutieve suggesties naast de lokale basis. Herhaal vóór een eventuele proef de [RobotCode-vergelijking](../../../docs/research/plannen.md), lokale meting en testdubbel met de actuele kern. Controleer ook gewijzigde projectinstellingen, procesuitval en verlopen kandidaat-ID’s. Leg de uitkomst vast in `docs/research/ai-evaluation.md` en volg bij functionele oplevering de [oplevereisen](../../../AGENTS.md#definition-of-done).
- [x] 4.2 Controleer de vrijgavecriteria uit het ontwerp, rapporteer de beslissing en bewijs dat uitschakelen geen effect op beide MVP-routes heeft.

## 5. Documentatie en oplevering

- [x] 5.1 Bewaar de vergelijking en het doorgaan- of stopbesluit in docs/research/ai-evaluation.md. Controleer aantallen en kosten tegen de testset. Leg bij stoppen vast waarom productdocumentatie vervalt.
- [x] 5.2 Bij doorgaan, leg toestemming en uitschakelen vast in docs/user/ai.md en het providercontract in docs/developer/ai-integration.md. Controleer met de testdubbel dat de preview overeenkomt met het verzoek en annuleren niets verstuurt.
- [x] 5.3 Controleer README.md, beide startpagina’s, CHANGELOG.md onder Unreleased en relevante ADR’s. Volg alle gewijzigde links en noteer bewijs of gemotiveerde uitzonderingen bij de taken.

## Overdracht 31 december 2026

[MVP 0.5.1](../../../docs/research/mvp-0.5.1.md) is afzonderlijk bewaard. Zie [lokale uitkomsten en stopbesluit](../../../docs/research/ai-evaluation.md) voor de 36 vooraf gelabelde vragen, kosten, voorwaarden en herhaalstappen. Twee basistests en 23 proefgevallen groen. Een gevonden fout bij wijziging van het doel is hersteld door de beginsituatie te kopiëren. Na registratie van de instelling in de testuitbreiding slaagde npm run test:trial in een apart profiel met het originele pakket. De opdracht en dialoogkeuzes zijn onder testcontrole gesimuleerd. Bij de opslagproef waren er geen treffers.

2.4 is gedekt door de gebruikersgids met de huidige productgrens en de proef met standaard uitgeschakelde testoptie. 5.2 is niet van toepassing door het stopbesluit. Het contract en de bevestigingsproef staan in de onderzoeksnotitie. Geen nieuwe productiearchitectuur of gewijzigde ADR. De echte providerproef 4.1 blijft open. Eerst expliciete keuze van provider, model, gegevensbeleid, budget en toegestane testdata. Voer zonder dat besluit geen modelaanvraag uit en archiveer 06 niet.
Eindcontrole met offline npm op 31 december 2026 geslaagd. npm run verify gaf 173 unittests, negen dry-runs en 19 hostproeven inclusief beide MVP-routes. De productiecode in src bleef gelijk aan ade27e9 en de SHA-256 van de bewaarde VSIX is opnieuw bevestigd. Links en strikte validatie groen.
