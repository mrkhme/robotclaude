# Herstel van directe verwijdering

De aanvuller kent de [offline namen](../../../docs/research/external-keywords.md). De gebruikscontrole kende alleen lokale bronnen. Daarnaast blokkeerde de parsermelding voor een lege test de vergelijking na het wissen van de enige stap.

De editor geeft de directe modus door via src/review.ts en src/contracts.ts. Bij die vergelijking voegt robotclaude/domain.py via robotclaude/references.py alleen de gecontroleerde namen van rechtstreeks geïmporteerde, afwezige pakketten toe. De revisie telt mee voor de context. robotclaude/usage.py accepteert bij deze vergelijking een lege testcase en controleert nog steeds onderliggende fouten. CLI en opslagacties houden hun bestaande bronregels.

[Kerntest](../../../python/tests/test_removal.py) en [hostproef](../../../integration-tests/host/automatic.cjs) toetsen gebruik, resterende aanroepen, twijfel, verwijderen en herstel. De bestaande specificatie blijft geldig. De lokale OpenSpec-CLI kent geen bugfix-schema. Dit dossier hoort bij het [pakketverslag](../../../docs/research/auto-remove.md).
