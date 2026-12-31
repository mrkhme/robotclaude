# Robot en Markdown wisselen

Maak in een vertrouwde lokale proefmap `tests/login.robot` met deze inhoud. Controleer eerst dat `tests/login.robot.md` vrij is.

```robotframework
*** Settings ***
Library    Collections

*** Test Cases ***
Login
    ${rollen}=    Create List
    Append To List    ${rollen}    klant
```

1. Sla op. Kies met Ctrl+Shift+P **RobotClaude: Robot en Markdown wisselen** of gebruik het submenu RobotClaude in de editor. Met Ctrl+K Ctrl+S kun je zelf een toets koppelen aan `robotclaude.convert`.
2. Vergelijk de paden en tekst in de alleen-lezen diff. Sluiten of **Annuleren** laat de bron staan. Controleer ook externe verwijzingen, filters en regelnummers. Die kunnen veranderen en worden niet bijgewerkt.
3. Kies onderaan **Bestand wisselen**. Controleer dat alleen `login.robot.md` resteert. Gebruik direct Ctrl+Z om de wisseling terug te draaien. Open zo nodig de oorspronkelijke suite opnieuw. Herhaal de wisseling om door te gaan.
4. Open de Markdown-preview met Ctrl+Shift+V. Verwacht de test en de stappen. De import van Collections staat standaard alleen in de bron. Zie [voorkeuren](configuration.md#markdown-vanaf-090).
5. Voeg in de bron onder `# login` op een eigen regel “De klant krijgt toegang.” toe, buiten de codeblokken en HTML-commentaren. Sla op en wissel terug. De uitleg staat in Robot-commentaar. Pas de logica alleen in de Robot-code aan. Wissel nogmaals en controleer dat de uitleg eenmaal verschijnt.

Gebruik UTF-8 en Engelse secties met spaties of tabs. Behoud alle herstelmarkeringen en gesloten codeblokken. Bij een fout controleer je het genoemde regelnummer, de doelnaam en schrijfrechten. Bewaar beide versies bij een herstelconflict en vergelijk ze met de gemelde reservekopie. Bij ontbrekende runtime volg je [installatie](installation.md). De importhulp blijft bedoeld voor gewone Robot-bestanden. Markdown beperkt de dekking van de importcontrole.

De [terminalopdracht](cli.md) toont dezelfde omzetting met de projectinstellingen.
