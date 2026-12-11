# Centro Change — Stato operativo

Ricognizione GitHub: 11/12/2026. **Server live non verificato direttamente.** Regole vigenti: [DECISIONS.md](DECISIONS.md). Priorità e criteri di completamento: [ROADMAP.md](ROADMAP.md). Codice candidato, CI, ambiente installato, accettazione Owner e produzione sono stati distinti.

## Versioni e integrazione

| Oggetto | Stato |
|---|---|
| main prodotto | `a5cd7982506f5ed557a88603b26763ec0af5b16c` |
| [#202](https://github.com/2008hitch-afk/centrochange_core/pull/202) | Draft non merged, `56b437c`, base comune con main `26d7dcc`; 31 commit avanti e 12 indietro rispetto a main |
| [#203](https://github.com/2008hitch-afk/centrochange_core/pull/203) | Draft non merged, `51ed781`, 74 commit sopra #202 |
| [#205](https://github.com/2008hitch-afk/centrochange_core/pull/205) | Draft non merged, `b7093a6`, 82 commit sopra #203; candidata integrata da verificare, 187 commit avanti e 12 indietro rispetto a main |
| [#204](https://github.com/2008hitch-afk/centrochange_core/pull/204) | Draft divergente `62985d2`, mergeable=false; contiene website_redirects /primo-incontro → /primo_incontro, assente in hooks.py di #205. Verificare anche configurazione proxy e routing effettivo; non integrare a forza |
| STAGING/UAT | Ultima SHA applicativa attestata: `b75455756cd3d182e0031aef27166e9a967a941a` (09/11); #205 HEAD aggiunge solo un commit a infra/audit_presentation_backend_readonly.py rispetto a questa SHA. Intervento 21/11 al proxy/runtime, SHA non riconfermata |
| Produzione | Non attestabile da questa ricognizione |
| [#207](https://github.com/2008hitch-afk/centrochange_core/issues/207) / [#208](https://github.com/2008hitch-afk/centrochange_core/pull/208) | Consolidamento documentale in branch dedicato; sette percorsi documentali sovrapposti alla catena #205. Riconciliare al merge, non ripristinare testi obsoleti |

I 12 commit esclusivi di main rispetto alla base comune 26d7dcc modificano soltanto sei documenti: README, CAPABILITY-EVALUATION-MATRIX, DECISIONS, ACTIVE-GOAL-ROUTER, FUNCTIONAL-COVERAGE-DETAIL.csv e FUNCTIONAL-COVERAGE-MATRIX. Nessuna divergenza di codice prodotto in quei 12 commit; la riconciliazione documentale resta necessaria.

125 branch, 17 PR aperte (12 etichettate storico/non candidata, 4 prodotto, 1 documentale), 43 Issue aperte nella ricerca GitHub del 11/12. Classificare prima di chiudere o rimuovere; nessuna cancellazione automatica di lavoro unico. Tracker operativo [#156](https://github.com/2008hitch-afk/centrochange_core/issues/156); verificare live mandato, HEAD e CI prima di agire.

## Ultime evidenze operative

- [#206 — intervento UAT 21/11](https://github.com/2008hitch-afk/centrochange_core/issues/206#issuecomment-7062700021): Basic Auth rimossa dal solo vhost UAT; login nativo Frappe mantenuto. Redis MISCONF per filesystem pieno, cache rigenerabili rimosse e persistenza ripristinata. Login/logout desktop/mobile Manager e Professional e navigazione Agenda/Pazienti/Disponibilità/Report riportati PASS. Quattro richieste slot HTTP 200, nessuna prenotazione effettuata. Spazio residuo circa 628 MB, filesystem 100% arrotondato: P0 aperto. Conteggi osservati 19 Patient, 18 Customer, 6 Practitioner, 36 appuntamenti, 10 ricevute, 35 fonti; non attribuire a tali numeri lo stato attuale del DB.
- [#205 — prova 09/11](https://github.com/2008hitch-afk/centrochange_core/pull/205#issuecomment-6740682965): CI 3/3 riportata sulla SHA installata, backup/restore clone e migrazione PASS, due Manager direttori con Practitioner; quattro prenotazioni su clone con ID unico, audit 48 PASS / 0 FAIL. Disponibilità autorizzata non attestata; HTTP 200 ricerca slot del 21/11 non prova presenza slot. Non dichiarare UAT completa.
- Archivi #184, accessi #191, UX integrata #197 risultano merged; non equivale a prova di installazione.

## Copertura funzionale

[CSV 110 requisiti](qa/FUNCTIONAL-COVERAGE-DETAIL.csv), ultimo stato registrato, non percentuale di completamento:

| Gruppo | PASS | PARTIAL | NOT_TESTED | BLOCKED |
|---|---:|---:|---:|---:|
| Capability 01–40 | 18 | 17 | 4 | 3 |
| Finance/Admin 41–50 | 0 | 9 | 1 | 0 |
| Requisiti integrativi | 16 | 20 | 14 | 8 |
| Totale | 34 | 46 | 19 | 11 |

Gli 11 BLOCKED sono scope sostituiti, rinviati, esclusi o non autorizzati nella matrice; non 11 bug. Riconciliare puntualmente con DECISIONS (in particolare intestatario e blocchi insoluti); non promuovere gli esiti senza nuove prove. Finance/Admin non ha alcun PASS registrato nella matrice, pur essendo presenti implementazioni: priorità di collaudo, non riscrittura indiscriminata.

## Blocco di avanzamento

Prima di sviluppo aggiuntivo: identificare release/runtime effettivi, risolvere rischio spazio disco in intervento autorizzato, consolidare le candidate e riconciliare decisioni, prove e requisiti in un unico baseline. Nessuna autorizzazione a merge, deploy, dati o nuovi GOAL deriva da questo stato.
