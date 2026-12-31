# ADR 002 · Bronkeuze en editorcontract
Aanvaard op 2026-12-30. Kunnen we de publieke symbolen hergebruiken? [De proef](../research/robotcode-compatibility.md) mist gesloten bestanden en toont oude locaties. Gebruik een eigen lokale index met bestandsbewaking en editorbuffers. Dat kost geheugen en vraagt expliciete invalidatie. Gebruik voor herstel de publieke RobotCode-diagnose in plaats van fouttekst en voor aanvullen één completion met extra edit. Bij gemelde bronwijziging moet de open lijst sluiten. Herhaal de acceptatieproef met de productieprovider vóór vrijgave.

Voor een resource die vlak vóór acceptatie is verwijderd maar waarvan het bestandsevent nog niet is verwerkt, is het risico van een volledige bewerking met een ontbrekende import aanvaard. Eén Undo moet die bewerking herstellen. Andere verouderde contexten en gedeeltelijke bewerkingen blijven een vrijgaveblokkade; zie het [meetbewijs](../research/robotcode-compatibility.md#aanvaard-risico-verwijderde-bron).

## Vervolg vanaf 0.8.0

[ADR 005](shared-core.md) verplaatst de aanvullende index naar de gedeelde Python-kern. De editor blijft verantwoordelijk voor buffers, actuele RobotCode-diagnoses en toepassing. De uitzondering voor het late bestandsevent blijft begrensd tot de hierboven beschreven situatie.
