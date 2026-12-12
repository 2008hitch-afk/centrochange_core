# Centro Change — Stato operativo

## Ciclo economico

Il 12 dicembre 2026 alle 14:58 UTC è stata riaperta la UAT pre-consegna su `27552a4`. Il merge applicativo `503d003` ha lo stesso albero. Il Site conserva le funzionalità multisede e la prenotazione pubblica del rilascio precedente. [Identità e rollback](RUNTIME-BASELINE.md) · [PR #216](https://github.com/2008hitch-afk/centrochange_core/pull/216) · [Ricevuta Finance](https://github.com/2008hitch-afk/centrochange_core/issues/215).

Sono disponibili incassi cumulativi e parziali, fatture attive, note di credito, condizioni economiche dei professionisti, prospetti personali, fatture ricevute e dashboard. Il clone ha verificato incasso e fattura da 166 €, annullamenti, GL, replay, compensi storici esatti e ambigui e deduplicazione tra manuale, XML, PDF e PEC sintetica. Il conto condiviso delle spese resta distinto dalle sedi. [Prove native e browser](https://github.com/2008hitch-afk/centrochange_core/actions/runs/48984477751/job/150664757482) · [Screenshot](evidence/finance-215) · [Review AI](https://github.com/2008hitch-afk/centrochange_core/pull/216#issuecomment-7653129614).

Su HTTPS il Manager ha aperto Finanza, il professionista ha consultato i propri compensi e la protezione contabile ha risposto 403 per le impostazioni direzionali. Verificati quattro percorsi Guest, cinque asset e nove servizi. Le prove contabili che creano documenti sono state eseguite sul clone. In UAT è configurata una sede con società e centro di costo e un metodo con conto. Prima di generare la fattura di prova occorre configurare identificativo fiscale, regime e indirizzo della società, modello imposte di prova e metodo di pagamento predefinito. Il modello definitivo e il walkthrough Owner restano aperti. [Roadmap](ROADMAP.md) · [Esempio fattura #214](https://github.com/2008hitch-afk/centrochange_core/issues/214).

## Copertura funzionale

La [matrice dei 110 requisiti](qa/FUNCTIONAL-COVERAGE-MATRIX.md) distingue prove storiche, collaudo tecnico #211 e accettazione Owner. Il [dettaglio per requisito](qa/FUNCTIONAL-COVERAGE-DETAIL.csv) identifica revisione, ambiente e lacuna residua. Il contratto con il commercialista resta da definire.

La colonna storica `Stato` conserva i seguenti esiti per il perimetro originariamente provato.

| Gruppo | PASS | PARTIAL | NOT_TESTED | BLOCKED |
|---|---:|---:|---:|---:|
| Capability 01–40 | 18 | 17 | 4 | 3 |
| Finance/Admin 41–50 | 0 | 9 | 1 | 0 |
| Requisiti integrativi | 16 | 20 | 14 | 8 |
| Totale | 34 | 46 | 19 | 11 |

Questi conteggi fotografano il collaudo storico. La colonna del consolidamento nella matrice distingue i nuovi riscontri Finance, gli scenari che attendono validazione Owner e le integrazioni rinviate.

## Consegna

Le priorità di collaudo sono nella [roadmap](ROADMAP.md). L’Owner mantiene l’accettazione funzionale finale. La release verificata è installata in UAT pre-consegna. Le integrazioni fiscali e i provider reali richiedono i rispettivi gate.
