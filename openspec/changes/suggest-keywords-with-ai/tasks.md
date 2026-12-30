# Tasks

## 1. Onderzoek na MVP

- [ ] 1.1 Controleer het MVP-vrijgaveverslag. Leg de lokale uitgangsmeting voor ten minste dertig vooraf gelabelde vragen vast met top-1, top-3 en nul treffers.
- [ ] 1.2 Vergelijk een lokale provider en de editor-API op kosten, retentie, toestemming en beschikbaarheid. Documenteer de keuze of een expliciet stopbesluit vóór echte aanvragen.
- [ ] 1.3 Maak een testdubbel zonder netwerkaanroepen en controleer dat de MVP zonder geïnstalleerde modelprovider blijft werken.

## 2. Toestemming en minimalisatie

- [ ] 2.1 Maak de aparte opt-in-opdracht en test dat bij uitgeschakelde functie, onbetrouwbare workspace en lege resultaten geen verzoek ontstaat.
- [ ] 2.2 Toon model, aanbieder, vraag en kandidaatnamen. Vergelijk de exacte preview met het ontvangen testverzoek en controleer op onbedoelde paden, code en argumentwaarden.
- [ ] 2.3 Test weigeren en intrekken van toestemming. Controleer dat geen tweede verzoek zonder nieuwe toestemming kan vertrekken.
- [ ] 2.4 Leg gegevensbeleid, beperkingen en uitschakelen vast in de gebruikershandleiding. Verifieer de beschreven stappen in een schoon testprofiel.

## 3. Uitvoer en terugval

- [ ] 3.1 Valideer alleen toegestane tijdelijke ID’s. Test verzonnen of dubbele ID’s, overmatige lengte, instructies in namen en ongeldige uitvoer.
- [ ] 3.2 Controleer bron en doel opnieuw en toon een diff. Test dat annuleren, verlopen context of een verwijderd keyword geen wijziging veroorzaakt.
- [ ] 3.3 Simuleer timeout, limiet, providerfout en annulering. Controleer behoud van lokale resultaten en nul automatische retries.
- [ ] 3.4 Controleer logs en projectbestanden met unieke testwaarden en bewijs dat geen prompt, antwoord of credential is opgeslagen.

## 4. Vrijgavebesluit

- [ ] 4.1 Test uitsluitend de afzonderlijk gekozen en toegestane provider met goedgekeurde testdata. Leg latency, kosten en aantallen correcte en foutieve suggesties naast de lokale basis.
- [ ] 4.2 Controleer de vrijgavecriteria uit het ontwerp, rapporteer de beslissing en bewijs dat uitschakelen geen effect op beide MVP-routes heeft.

## 5. Documentatie en oplevering

- [ ] 5.1 Bewaar de vergelijking en het doorgaan- of stopbesluit in docs/research/ai-evaluation.md. Controleer aantallen en kosten tegen de testset. Leg bij stoppen vast waarom productdocumentatie vervalt.
- [ ] 5.2 Bij doorgaan, leg toestemming en uitschakelen vast in docs/user/ai.md en het providercontract in docs/developer/ai-integration.md. Controleer met de testdubbel dat de preview overeenkomt met het verzoek en annuleren niets verstuurt.
- [ ] 5.3 Controleer README.md, beide startpagina’s, CHANGELOG.md onder Unreleased en relevante ADR’s. Volg alle gewijzigde links en noteer bewijs of gemotiveerde uitzonderingen bij de taken.
