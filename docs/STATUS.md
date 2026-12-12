# Centro Change — Stato operativo

## Ciclo economico

La [Issue #215](https://github.com/2008hitch-afk/centrochange_core/issues/215) registra la ricevuta definitiva di CI, revisione e installazione Finance. Le prove native verificano quattro sedute per 166 €, riscossione in momenti diversi, documenti passivi e prospetti. I parametri fiscali definitivi e il modello cliente rimangono in [#214](https://github.com/2008hitch-afk/centrochange_core/issues/214).

## Baseline di ritorno per la release Finance

Il 12 dicembre 2026 alle 09:11 UTC è stata riaperta la UAT sulla sorgente `2610daa`, integrata nella [PR #212](https://github.com/2008hitch-afk/centrochange_core/pull/212). L'ambiente serve Premium React da un solo Site e un solo database. Sono attivi i sei servizi applicativi, MariaDB e i due Redis. La [baseline](RUNTIME-BASELINE.md) identifica immagine, checkpoint e ritorno verificato a `79d5856`. [Review indipendente sulla candidata](https://github.com/2008hitch-afk/centrochange_core/pull/212#issuecomment-7648371397) · [Ricevuta di rilascio e smoke HTTPS](https://github.com/2008hitch-afk/centrochange_core/issues/211#issuecomment-7648954968).

Direttori e segreteria possono assegnare i pazienti tra professionisti e sedi. L'agenda unica usa le tariffe a colori, la disponibilità e i filtri di sede. Sedi e catalogo si configurano dal gestionale. Il primo incontro pubblico raccoglie l'indirizzo facoltativo e offre quattro combinazioni da 20 minuti gratuite. La prova su Frappe/MariaDB con Chromium ha esercitato le prenotazioni, le assegnazioni, le note, i conflitti e la conservazione di prezzi e storico. [Collaudo integrato](https://github.com/2008hitch-afk/centrochange_core/actions/runs/48952984015/job/150564443420) · [Prova Guest](https://github.com/2008hitch-afk/centrochange_core/actions/runs/48952988332).

Nello smoke HTTPS, Manager e professionista sono entrati e usciti dal gestionale. Agenda, catalogo, sedi, limiti di accesso e quattro selezioni Guest hanno risposto come previsto. La settimana UAT scelta era vuota. I colori delle schede popolate e il weekend responsive sono visibili negli [screenshot del clone sintetico](https://github.com/2008hitch-afk/centrochange_core/actions/runs/48952984015/artifacts/16607629598). L’Owner deve confermare i dati della seconda sede, la durata iniziale di 45 minuti del servizio da 39 € e l'accettazione funzionale finale. [Roadmap](ROADMAP.md).

## Copertura funzionale

La [matrice dei 110 requisiti](qa/FUNCTIONAL-COVERAGE-MATRIX.md) distingue prove storiche, collaudo tecnico #211 e accettazione Owner. Il [dettaglio per requisito](qa/FUNCTIONAL-COVERAGE-DETAIL.csv) identifica revisione, ambiente e lacuna residua. Il contratto con il commercialista resta da definire.

La colonna storica `Stato` conserva i seguenti esiti per il perimetro originariamente provato.

| Gruppo | PASS | PARTIAL | NOT_TESTED | BLOCKED |
|---|---:|---:|---:|---:|
| Capability 01–40 | 18 | 17 | 4 | 3 |
| Finance/Admin 41–50 | 0 | 9 | 1 | 0 |
| Requisiti integrativi | 16 | 20 | 14 | 8 |
| Totale | 34 | 46 | 19 | 11 |

Gli 11 BLOCKED sono scope sostituiti, rinviati, esclusi o non autorizzati nella matrice; non 11 bug. Riconciliare puntualmente con DECISIONS (in particolare intestatario e blocchi insoluti); non promuovere gli esiti senza nuove prove. Finance/Admin non ha alcun PASS registrato nella matrice, pur essendo presenti implementazioni: priorità di collaudo, non riscrittura indiscriminata.

## Consegna

Le priorità di collaudo sono nella [roadmap](ROADMAP.md). L’Owner mantiene l’accettazione funzionale finale. La release verificata è installata in UAT pre-consegna. Le integrazioni fiscali e i provider reali richiedono i rispettivi gate.
