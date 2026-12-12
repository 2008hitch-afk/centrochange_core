# Centro Change — Stato operativo

## Collaudo Owner della Premium

Il collaudo diretto della [#220](https://github.com/2008hitch-afk/centrochange_core/issues/220) ha aperto la [#222](https://github.com/2008hitch-afk/centrochange_core/issues/222). Qui sono registrati i difetti riprodotti, le correzioni, la review indipendente e la ricevuta UAT. L’accettazione visiva spetta all’Owner.

## Ciclo economico

La release italiana di riferimento `ff2b168` è stata collaudata sul Site UAT unico. La [scheda di rilascio qualità Premium #220](https://github.com/2008hitch-afk/centrochange_core/issues/220) registra la revisione installata, i test per ruolo e il confronto con questa baseline. La localizzazione Italia di ERPNext gestisce i documenti in euro. La configurazione della società sintetica comprende identificativi fiscali, indirizzo, regime, modello imposte e metodo Contanti. Nel profilo di collaudo la lingua è italiana. [Identità e rollback](RUNTIME-BASELINE.md) · [Correzione alla stampa](https://github.com/2008hitch-afk/centrochange_core/pull/218).

Nel percorso **Pazienti → Cerca per nome o codice → TEST Fattura Italia Cumulativa → Pagamenti** si consultano le quattro sedute da 44, 44, 39 e 39 euro. Il collaudo Premium su HTTPS ha registrato un incasso e una fattura cumulativa da 166 €, verificato il residuo zero e la variazione della dashboard. Sono state provate anche una fattura da 44 € pagata in due tranche e una nota di credito da 39 €. Il PDF e le schermate dimostrative sono allegati privati alla fattura. [Ricevuta UAT](https://github.com/2008hitch-afk/centrochange_core/issues/215#issuecomment-7655955726).

Gli altri flussi Finance conservano le prove di #215 su clone. [Collaudo nativo originale](https://github.com/2008hitch-afk/centrochange_core/actions/runs/48984477751/job/150664757482) · [Schermate sintetiche](evidence/finance-215).

La configurazione di prova non autorizza emissioni o invii reali. Dati societari effettivi, imposte, bollo, modello definitivo e condizioni dei professionisti richiedono validazione. [Roadmap](ROADMAP.md) · [Esempio fattura #214](https://github.com/2008hitch-afk/centrochange_core/issues/214).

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
