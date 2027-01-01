# Lokale vergelijking van keywordzoekopdrachten

**Besluit op 31 december 2026** — stop vóór een echte modelaanvraag. De [lokale MVP](mvp-0.5.1.md) werkt zonder model. Voor meerwaarde, kosten en gegevensverwerking van een echte aanbieder ontbreekt bewijs. De onderzoeksopdracht is uitsluitend onderdeel van de testhost en wordt niet als productfunctie vrijgegeven.

## Nulmeting

De [36 vooraf gelabelde vragen](../../vscode/tests/experiment/questions.json) zijn synthetisch. Er zijn zes vragen per groep voor letterlijke namen, synoniemen, Nederlandse omschrijvingen, typefouten, gelijknamige bronnen en ontbrekende matches. Dit is geen goedkeuring voor overdracht. De referentie vereist de juiste naam én bron.

De lokale zoekfunctie vergelijkt verzamelingen van woorden uit vraag en naam zonder hoofdletterverschil. De score is tweemaal het aantal gedeelde woorden gedeeld door de som van de twee aantallen woorden. Alleen positieve scores tellen mee. De kandidaat-ID bepaalt de volgorde bij gelijke scores. Maximaal twintig resultaten uit 48 kandidaten uit de demo en Collections.

| Meting | Lokale uitkomst |
| --- | --- |
| Juiste eerste resultaat | 19 van 30 |
| Juiste resultaat in eerste drie | 22 van 30 |
| Verkeerde eerste keuze bij een bestaande match | 5 van 30 |
| Geen resultaat ondanks een bestaande match | 6 van 30 |
| Toch een voorstel bij afwezigheid van een match | 3 van 6 |
| Geen resultaten over de hele set | 9 van 36 |
| Warme zoektijd p50 en p95 | 0,0333 en 0,0633 ms |
| Echte aanvragen en providerkosten | 0 aanvragen, € 0 |

Gemeten op Windows x64 met Node 26.13.1 en i9-14900HX. De 720 tijdmetingen omvatten twintig herhalingen na opwarming en alleen het rangschikken. De testdubbel retourneert de eerste vijf aangeboden ID’s in dezelfde volgorde. Dat test het contract en kan de top drie niet verbeteren. Er is geen modelkwaliteit, modelvertraging of prijs per verzoek gemeten.

## Beslispunten

| Onderwerp | Lokaal model | Model via VS Code |
| --- | --- | --- |
| Beschikbaarheid | Geen model, runtime of hardwareprofiel gekozen | Geen specifiek model, account of toegangsrecht gekozen |
| Kosten | Vooraf hardware, rekentijd en licentie beoordelen | Vooraf quota, prijs en budget per aanbieder vaststellen |
| Retentie | Lokale opslag, logging en eventuele netwerktoegang controleren | Verwerkingslocatie, bewaartermijn en hergebruik vooraf laten goedkeuren |
| Toestemming | Afzonderlijke opt-in en bevestiging per verzoek | Dezelfde controles plus eventuele hosttoestemming |

Beide routes blijven uit. Een nieuw besluit vereist expliciete keuze en goedgekeurde testgegevens. Vergelijk op dezelfde vragen. Vereist zijn meer dan 22 juiste top-3-resultaten, hoogstens drie verkeerde voorstellen bij de zes negatieve vragen, geen ongeautoriseerde overdracht en geen autonome edits. Vermeld dan ook de werkelijke kosten en wachttijd.

## Reproductie en privacy

Voer na setup `npm run test:unit -- baseline trial --reporter=verbose` uit. Volg voor de host [de pakketprocedure](../developer/releasing.md) en voer vóór het instellen van MATRIX in het aparte profiel `npm run test:trial` uit. De test registreert tijdelijk robotclaude.test.rank, voert de vaste invoer en antwoorden in en verwijdert de opdracht weer. Er is geen model nodig. Alleen de testuitbreiding kent robotclaude.experimentalRanking. De test schakelt de optie in en weer uit. Bij weigering of intrekking volgt geen nieuw verzoek.

De lokale resultaten verschijnen in de teststroom vóór de keuze. De gesimuleerde bevestiging ontvangt exact dezelfde JSON als de testdubbel met aanbieder, model, vraag, tijdelijke ID’s en namen. Namen en eigen tekst kunnen gevoelig zijn. Paden, argumenten, brontekst en credentials horen niet in de aanvraag. Het antwoord moet binnen tien seconden passen in 512 tekens en maximaal vijf unieke bekende ID’s bevatten. Bij fouten blijft het lokale resultaat beschikbaar zonder nieuwe poging. Voor een edit controleert de opdracht de bron en het document opnieuw en vergelijkt de afzonderlijk bevestigde voor- en natekst met het actuele importplan.

In de hostproef zijn acht projectbestanden en 54 logbestanden nagekeken op unieke testwaarden voor vraag, antwoord en een fictief geheim. Geen treffers op het meetmoment. De proef gebruikt gesimuleerde dialoogkeuzes, geen echte aanbieder of authenticatie. Door het stopbesluit vervallen producthandleidingen voor een AI-functie. De [gebruikersgids](../user/getting-started.md) beschrijft de grens van de huidige testversie.
