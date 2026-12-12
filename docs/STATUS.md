# Centro Change — Stato operativo

## Adeguamenti cliente

La [Issue #211](https://github.com/2008hitch-afk/centrochange_core/issues/211) coordina la candidata multisede, i collaudi e la ricevuta di rilascio. Il punto di partenza verificato è `f7f4d39` su main e `79d5856` in UAT. Il collaudo comprende prenotazioni con e senza assegnazione esplicita, tariffe 39/44, filtri, apertura e sovrapposizioni tra sedi, slot a minuti non tondi e indirizzo Guest. Gli esiti per SHA, la review e l’identità installata sono tracciati nella stessa Issue. L’accettazione finale dell’interfaccia spetta all’Owner.

Sul clone Frappe/MariaDB della revisione `e8926c3` sono passate le prove native su ruoli, note, assegnazioni, collisioni tra sedi, tariffe 39/44 e conservazione dello storico. La stessa fase ha verificato incassi, pacchetti e protezione dalla doppia fatturazione. Il collaudo separato del primo incontro ha verificato nel Patient l’indirizzo facoltativo e il genere vuoto. Su un clone diagnostico temporaneo con Frappe reale, Chromium ha completato login, agenda, nuova seduta, catalogo, sedi e conferma Guest mobile. Il collaudo ha usato sorgenti e asset montati sulla precedente immagine. Il runner esterno verifica separatamente il pacchetto completo. Gli esiti delle esecuzioni successive sono associati alla SHA nella [PR #212](https://github.com/2008hitch-afk/centrochange_core/pull/212). [Prova di dominio](https://github.com/2008hitch-afk/centrochange_core/actions/runs/48950659432/job/150556903206) · [Primo incontro](https://github.com/2008hitch-afk/centrochange_core/actions/runs/48950664977).

## Baseline pre-consegna

La [baseline UAT](RUNTIME-BASELINE.md) identifica la revisione applicativa, l’immagine effettivamente servita e gli asset Premium React. Il [rapporto #207](https://github.com/2008hitch-afk/centrochange_core/issues/207#issuecomment-7622910619) raccoglie le misure e le verifiche di rilascio. Il tracker di prodotto resta [#156](https://github.com/2008hitch-afk/centrochange_core/issues/156).

La [PR #209](https://github.com/2008hitch-afk/centrochange_core/pull/209) integra la catena #202 → #203 → #205, l’alias pubblico di #204, le ultime decisioni Owner e la pulizia documentale #208. Le cinque PR assorbite sono chiuse. La review indipendente ha respinto la revisione `b6a9266` sul controllo di accesso alle note riservate, dopo che dieci job CI erano passati. La correzione `79d5856c9efff3ccdddd061e5839defb14bbf0d7` lega il permesso all’autore registrato e al contesto clinico attivo. I dieci job CI della correttiva sono passati, compresa la verifica delle note su Frappe 16.50. Gli asset Premium sono identici fra le due revisioni. Sul clone ripristinato dal checkpoint UAT, la migrazione sulla correttiva e il ritorno al pacchetto b754557 hanno preservato i grant e consentito di rileggere il documento e il file sintetici scritti dopo la migrazione. [Collaudo CI](https://github.com/2008hitch-afk/centrochange_core/actions/runs/48898351627) · [Review tecnica indipendente](https://github.com/2008hitch-afk/centrochange_core/pull/209#issuecomment-7638168787).

Il 12 dicembre 2026 la UAT è stata riaperta con la correttiva verificata. Il merge applicativo `a10286c` e la revisione installata `79d5856` hanno lo stesso albero. Sul vhost HTTPS, Manager e Professional hanno effettuato login Frappe, aperto Agenda e Disponibilità e chiuso entrambe le sessioni. Verificati anche isolamento dell’endpoint Manager, due ingressi Guest e quattro richieste di disponibilità senza prenotazione, cinque asset serviti, heartbeat dei due worker, scheduler, Redis e WebSocket. La [matrice](qa/FUNCTIONAL-COVERAGE-DETAIL.csv) riporta i perimetri e i casi ancora da collaudare.

Un solo Site e un solo database gestionale attivi. Ritirati demo 8101, vecchio DEV e 56 datadir MariaDB scollegati. Per i 54 datadir con contenuto unico esiste una copia cifrata verificata anche su MariaDB isolato. Con entrambe le immagini presenti, il filesystem è passato dall’88% al 60%. Monitor orario con soglie 80/90% e rotazione log attivi. [Misure, recupero e risorse conservate](https://github.com/2008hitch-afk/centrochange_core/issues/207#issuecomment-7622910619).

## Copertura funzionale

La colonna `Stato_consolidamento` del [CSV dei 110 requisiti](qa/FUNCTIONAL-COVERAGE-DETAIL.csv) conta 0 VERIFIED, 47 IMPLEMENTED_NOT_VERIFIED, 50 PARTIAL, 1 BLOCKED, 11 OUT_OF_SCOPE e 1 UNKNOWN. Sei requisiti dentro PARTIAL hanno superato la prova sul clone e attendono il gate di accettazione delle interfacce. Nessun requisito è stato accertato come MISSING. Per il contratto commercialista è bloccata la consegna del flusso completo.

La colonna storica `Stato` conserva i seguenti esiti per il perimetro originariamente provato.

| Gruppo | PASS | PARTIAL | NOT_TESTED | BLOCKED |
|---|---:|---:|---:|---:|
| Capability 01–40 | 18 | 17 | 4 | 3 |
| Finance/Admin 41–50 | 0 | 9 | 1 | 0 |
| Requisiti integrativi | 16 | 20 | 14 | 8 |
| Totale | 34 | 46 | 19 | 11 |

Gli 11 BLOCKED sono scope sostituiti, rinviati, esclusi o non autorizzati nella matrice; non 11 bug. Riconciliare puntualmente con DECISIONS (in particolare intestatario e blocchi insoluti); non promuovere gli esiti senza nuove prove. Finance/Admin non ha alcun PASS registrato nella matrice, pur essendo presenti implementazioni: priorità di collaudo, non riscrittura indiscriminata.

## Consegna

Le priorità di collaudo sono nella [roadmap](ROADMAP.md). L’Owner mantiene l’accettazione funzionale finale. La finestra autorizzata per #207 riguarda esclusivamente l’UAT pre-consegna. Le integrazioni fiscali e i provider reali richiedono i rispettivi gate.
