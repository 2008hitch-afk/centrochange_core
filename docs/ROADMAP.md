# Centro Change — Roadmap operativa

Questa è la lista prioritaria di risultati mancanti o non attestati. Lo stato verificato è in [STATUS.md](STATUS.md); le regole del prodotto in [DECISIONS.md](DECISIONS.md); gli esiti puntuali nella [matrice CSV](qa/FUNCTIONAL-COVERAGE-DETAIL.csv). Non è un'autorizzazione a sviluppare o rilasciare. Non riscrivere moduli esistenti senza ricognizione.

| Priorità | Risultato da ottenere | Criteri di completamento | Traccia |
|---|---|---|---|
| P0 | Runtime identificato e stabile | SHA immagine/app/asset, configurazione proxy, DB, worker, Redis, spazio e backup verificati; ripetere il restore verificato per il checkpoint di rilascio, provare su clone la sequenza migrazione/rollback e verificare accesso UAT desktop/mobile | [#206](https://github.com/2008hitch-afk/centrochange_core/issues/206) |
| P0 | Un'unica candidata prodotto | La candidata #209 integra main, #202, #203, #204, #205 e #208. Completare CI e review indipendente, conservare il pacchetto provato, confrontare manifest e identità OCI, integrare e verificare lo smoke UAT | [#156](https://github.com/2008hitch-afk/centrochange_core/issues/156) |
| P0 | Repository ordinato | Decisioni correnti, STATUS e ROADMAP unici; riconciliare CSV, Factory, link; chiudere PR obsolete soltanto dopo verifica del contenuto unico; classificare branch e Issue, preservando lavoro pertinente; rimuovere file obsoleti dopo scansione riferimenti; niente archivio storico operativo | [#207](https://github.com/2008hitch-afk/centrochange_core/issues/207) |
| P1 | Accessi e operatività end-to-end | Manager, direttori, Professional, commercialista: ACL, dati assegnati, account attivi, onboarding, revoca, ricerca, agenda, chiusura, recupero, note riservate, responsive e test negativi | #156, #203, #205; CSV |
| P1 | Percorso paziente e incassi | Nuovo Patient/intestatario self/existing/new, anti-doppione, TS, colloquio gratuito, seduta separata, pagamenti totali/parziali/multi-seduta, insoluti non bloccanti, storno e riconciliazione da definire; zero posting indesiderati. ACT-030: definire se e quando è richiesto un sollecito non bloccante. Il reminder di chiusura ha già un flusso separato | #202–205; CSV |
| P1 | Prenotazione pubblica utilizzabile | Orari reali autorizzati di Marco/Francesca, catalogo 20 min/0 e 45 min/44, quattro combinazioni sede/online, slot effettivi, una prenotazione, ID unico nelle agende, alias, conferme e Guest limitato | [#201](https://github.com/2008hitch-afk/centrochange_core/issues/201), #202/#204/#205 |
| P1 | Conferme email affidabili | Riconciliare i Pending storici con Email Queue, gestire esito vuoto e fallimenti successivi, verificare replay idempotente su clone prima di abilitare qualsiasi provider reale | #202, #207 |
| P1 | Contratto commercialisti | Software destinatario, campi, formato, periodicità, anagrafiche/mapping, movimenti, rettifiche, validazione, gestione errori e responsabilità condivise; nessun connettore prima del contratto | CSV 041–050 |
| P1 | Finance/Admin verificato | Fatture, incassi e rettifiche, import banca e riconciliazione, passivi XML, compensi e soglie, coda amministrativa, report/export segregati; SdI/TS simulati e gate reali distinti. Collaudo e accettazione Owner per scope, senza introdurre fiscalità reale non autorizzata | CSV 041–050 |
| P2 | Release readiness e consegna | Regressioni integrate, sicurezza/privacy, backup/DR e rollback, prestazioni, configurazione produzione, dati/account reali autorizzati, walkthrough cliente, handover e supporto | [Preparazione #24](https://github.com/2008hitch-afk/centrochange_core/issues/24), [go-live #25](https://github.com/2008hitch-afk/centrochange_core/issues/25), [continuità #26](https://github.com/2008hitch-afk/centrochange_core/issues/26) |

Per il collaudo Premium del [tracker funzionale](https://github.com/2008hitch-afk/centrochange_core/issues/156), verificare il brand su login, logout, errori, stati vuoti, stampe e download. Provare gli ingressi diretti e la destinazione dei link per ogni ruolo. Registrare revisione, ruolo, viewport e risultato. I requisiti sulla navigazione e sulla sessione sono CC-EXT-001 e CC-EXT-002.

## Scope da non trasformare in backlog bloccante

Analytics cliniche Patient Progress, sito branded completo distinto dal primo colloquio, POS/feed banca automatico, dunning avanzato, OCR/spese avanzate e cash-flow/budget avanzato non sono richieste di consegna immediata secondo il CSV. Le righe di scope sostituito/escluso/rinviato/non autorizzato non sono bug da correggere per automatismo. Eventuali nuovi requisiti richiedono decisione esplicita.

## Regola di completamento

Un risultato è chiuso soltanto quando il requisito vigente, la versione candidata, i test pertinenti, l'accettazione necessaria e lo stato di rilascio sono coerenti. Per ciascun GOAL autorizzato aggiornare soltanto la riga pertinente, STATUS e prove CSV; non appendere cronologie. Le attività di prodotto possono partire soltanto entro il mandato applicabile.
