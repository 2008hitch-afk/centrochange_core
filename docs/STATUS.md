# Centro Change — Stato operativo

Ricognizione GitHub: 11/12/2026. **UAT verificato in sola lettura il 11/12/2026:** immagine `cc156-directors:b754557`, 303 file del manifest applicativo verificati; checkpoint Site e DB ripristinato su clone isolato l’11/12. Regole vigenti: [DECISIONS.md](DECISIONS.md). Priorità e criteri di completamento: [ROADMAP.md](ROADMAP.md). Codice candidato, CI, ambiente installato, accettazione Owner e produzione sono stati distinti.

## Versioni e integrazione

| Oggetto | Stato |
|---|---|
| main prodotto | `a5cd7982506f5ed557a88603b26763ec0af5b16c` |
| [#202](https://github.com/2008hitch-afk/centrochange_core/pull/202) | Draft non merged, `56b437c`, base comune con main `26d7dcc`; 31 commit avanti e 12 indietro rispetto a main |
| [#203](https://github.com/2008hitch-afk/centrochange_core/pull/203) | Draft non merged, `51ed781`, 74 commit sopra #202 |
| [#205](https://github.com/2008hitch-afk/centrochange_core/pull/205) | Draft non merged, `b7093a6`, 82 commit sopra #203; candidata integrata da verificare, 187 commit avanti e 12 indietro rispetto a main |
| [#204](https://github.com/2008hitch-afk/centrochange_core/pull/204) | Draft divergente `62985d2`, mergeable=false; contiene website_redirects /primo-incontro → /primo_incontro, assente in hooks.py di #205. Verificare anche configurazione proxy e routing effettivo; non integrare a forza |
| STAGING/UAT | Ultima SHA applicativa attestata: `b75455756cd3d182e0031aef27166e9a967a941a` (09/11); #205 HEAD aggiunge solo un commit a infra/audit_presentation_backend_readonly.py rispetto a questa SHA. Immagine e file manifest verificati il 11/12; il DB e la configurazione non sono coperti dalla verifica dei file |
| Produzione | Non attestabile da questa ricognizione |
| [#207](https://github.com/2008hitch-afk/centrochange_core/issues/207) / [#208](https://github.com/2008hitch-afk/centrochange_core/pull/208) | La candidata [#209](https://github.com/2008hitch-afk/centrochange_core/pull/209) integra la documentazione #208 e le decisioni main con #205; review e CI restano necessarie. Nessun merge su main implicito. |

I 12 commit esclusivi di main rispetto alla base comune 26d7dcc modificano soltanto sei documenti: README, CAPABILITY-EVALUATION-MATRIX, DECISIONS, ACTIVE-GOAL-ROUTER, FUNCTIONAL-COVERAGE-DETAIL.csv e FUNCTIONAL-COVERAGE-MATRIX. La candidata #209 li riconcilia con #205 e #208; la verifica indipendente e il merge sono distinti.

La lista delle PR aperte deve essere letta senza il limite predefinito delle query GitHub; classificare ogni PR, branch e Issue prima di chiuderli. Classificare prima di chiudere o rimuovere; nessuna cancellazione automatica di lavoro unico. Tracker operativo [#156](https://github.com/2008hitch-afk/centrochange_core/issues/156); verificare live mandato, HEAD e CI prima di agire.

## Ultime evidenze operative

- [#206 — intervento UAT 21/11](https://github.com/2008hitch-afk/centrochange_core/issues/206#issuecomment-7062700021): Basic Auth rimossa dal solo vhost UAT; login nativo Frappe mantenuto. Redis MISCONF per filesystem pieno, cache rigenerabili rimosse e persistenza ripristinata. Login/logout desktop/mobile Manager e Professional e navigazione Agenda/Pazienti/Disponibilità/Report riportati PASS. Quattro richieste slot HTTP 200, nessuna prenotazione effettuata. Spazio residuo circa 628 MB, filesystem 100% arrotondato: P0 aperto. Conteggi osservati 19 Patient, 18 Customer, 6 Practitioner, 36 appuntamenti, 10 ricevute, 35 fonti; non attribuire a tali numeri lo stato attuale del DB.
- Ricognizione server 11/12: root 96 GiB, 85 GiB occupati, 12 GiB disponibili (89% nell’ultima misura). Cinque scheduler storici rimossi. Rimangono 65 container (12 attivi), 658 volumi e 12 immagini. Ogni immagine ha almeno un container di riferimento. Monitor orario di capacità attivo con soglie 80/90%; 591 volumi scollegati classificati per struttura. I 56 con tabelle Frappe occupano 17.513.967.616 byte allocati, i 142 Site 937.472.000 byte, i 392 di log 7.307.264 byte, il volume vuoto 4.096 byte. Proprietà, retention e uso per rollback restano da accertare.
- Il checkpoint UAT dell’11/12 ha superato il [ripristino su clone](DEV-BACKUP-RUNBOOK.md). Sei componenti, 54 voci del Site (39 file), 924 tabelle e 211 istruzioni INSERT. L’SQL riesportato coincide dopo esclusione di righe vuote e commenti descrittivi. Il backend dell’immagine di rollback ha letto il Site e il DB ripristinati e caricato le cinque app. Il [clone CI su 13bf438](https://github.com/2008hitch-afk/centrochange_core/actions/runs/48850462424) ha verificato migrazione, scritture sintetiche e ritorno sullo stesso DB/Site a una build della revisione precedente: sei tabelle, un file e lettura agenda delle quattro prenotazioni per entrambi i direttori. Per il rilascio restano il ritorno al pacchetto UAT esatto, la continuità del servizio e la coerenza durante scritture concorrenti. Il checkpoint resta valido per l’istante di acquisizione. Due build indipendenti di b754557 hanno prodotto image config diverse tra loro e dal pacchetto installato. L’artefatto CI contiene le identità, senza i layer OCI.
- La candidata #209 corregge la visibilità delle ricevute e controlla i permessi sulle sedute nelle scritture. Le conferme email Pending storiche non sono riconciliate con la coda: l’attivazione del provider reale resta non autorizzata fino a verifica specifica. Le prove sintetiche non sostituiscono il collaudo UAT.
- [#205 — prova 09/11](https://github.com/2008hitch-afk/centrochange_core/pull/205#issuecomment-6740682965): CI 3/3 riportata sulla SHA installata, backup/restore clone e migrazione PASS, due Manager direttori con Practitioner; quattro prenotazioni su clone con ID unico, audit 48 PASS / 0 FAIL. Disponibilità autorizzata non attestata; HTTP 200 ricerca slot del 21/11 non prova presenza slot. Non dichiarare UAT completa.
- Archivi #184, accessi #191, UX integrata #197 risultano merged; non equivale a prova di installazione.

## Copertura funzionale

La colonna `Stato_consolidamento` del [CSV dei 110 requisiti](qa/FUNCTIONAL-COVERAGE-DETAIL.csv) conta 0 VERIFIED, 49 IMPLEMENTED_NOT_VERIFIED, 48 PARTIAL, 1 BLOCKED, 11 OUT_OF_SCOPE e 1 UNKNOWN. Sei requisiti dentro PARTIAL hanno superato la prova sul clone e attendono il gate di accettazione delle interfacce. Nessun requisito è stato accertato come MISSING. Per il contratto commercialista è bloccata la consegna del flusso completo.

La colonna storica `Stato` conserva i seguenti esiti per il perimetro originariamente provato.

| Gruppo | PASS | PARTIAL | NOT_TESTED | BLOCKED |
|---|---:|---:|---:|---:|
| Capability 01–40 | 18 | 17 | 4 | 3 |
| Finance/Admin 41–50 | 0 | 9 | 1 | 0 |
| Requisiti integrativi | 16 | 20 | 14 | 8 |
| Totale | 34 | 46 | 19 | 11 |

Gli 11 BLOCKED sono scope sostituiti, rinviati, esclusi o non autorizzati nella matrice; non 11 bug. Riconciliare puntualmente con DECISIONS (in particolare intestatario e blocchi insoluti); non promuovere gli esiti senza nuove prove. Finance/Admin non ha alcun PASS registrato nella matrice, pur essendo presenti implementazioni: priorità di collaudo, non riscrittura indiscriminata.

## Blocco di avanzamento

Il mandato Owner dell’11/12 autorizza il consolidamento #207 e un rilascio UAT subordinato a test, review indipendente, backup e rollback verificati. Non autorizza produzione, perdita di dati o invii reali. Lo stato di tali gate va verificato su Issue e PR live.
