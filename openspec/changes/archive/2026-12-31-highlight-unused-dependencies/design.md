# Ontwerp · Suiteafhankelijkheden

## Context

De bestaande controle uit punt 5 staat standaard uit. Een binnenkomende import kan zelf uit een onbereikbare resource komen.

## Goals / Non-Goals

Houd bestandsbereik en gebruik per regel gescheiden. De weergave biedt geen verwijderactie.

## Decisions

Bepaal bereikbaarheid vanaf alle suites vóór filtering. Markeer onbereikbare resources grijs met een stippelrand. Alleen inkomende pijlen tellen zou een losse cyclus missen. Bij relevante hiaten krijgt de uitkomst het label onzeker.

Hergebruik in Python bij ingeschakelde controle de bevindingen van `robotclaude/usage.py` voor dezelfde projectrevisie, catalogus, relatieve bestandsnaam, importidentiteit en regel. Vergelijk bij gelijke opgeslagen invoer met `Project.check()` en corrigeer voor de regelnummers vanaf één in CLI-JSON. De editor stuurt de expliciete bibliotheekinstelling mee als deze de projectwaarde overschrijft. Zonder ingeschakelde controle vervallen uitsluitend de gebruiksmarkeringen. Gebruik oranje stippelpijlen voor geen gevonden gebruik en tekst voor onzekerheid. Behoud bij samenloop de rode cycluspijl en voeg de gebruiksstatus als tekst toe.

## Risks / Trade-offs

Externe suites en initialisatie kunnen relevant blijven. Vermeld dit in de legenda. Wis oude gebruiksmarkeringen bij uitschakelen of bronwijzigingen.
