# Centro Change — Copertura funzionale

La [matrice CSV](FUNCTIONAL-COVERAGE-DETAIL.csv) è il registro puntuale dei 110 requisiti: ID, scope, interfaccia, API, backend, fonte dati, ruoli, prove, stato tecnico, Issue, gap e Owner. [DECISIONS.md](../DECISIONS.md) contiene le regole vigenti; [STATUS.md](../STATUS.md) contiene lo stato consolidato e le lacune correnti.

## Come leggere la matrice

Scope (APPROVATO, RINVIATO, ESCLUSO, NON_AUTORIZZATO, DA_VALIDARE) e stato tecnico (PASS, PARTIAL, FAIL, NOT_TESTED, BLOCKED) sono dimensioni separate. PASS vale solo per la prova esatta, non per l'intero prodotto. BLOCKED può indicare scope differito o dipendenza, non necessariamente bug. Owner acceptance è distinta da CI, clone, DEV/STAGING, merge e produzione.

Se le note del CSV non riflettono una decisione vigente, seguire DECISIONS e la fonte Owner, aprire riconciliazione puntuale e mantenere l'esito della prova fino a nuovo collaudo. Non attribuire nuovi PASS in un refactor documentale.

## Aree da verificare

| Area | Oggetto |
|---|---|
| Login / navigazione | Sessione, ruoli, redirect, ricerca, centro attivo |
| Agenda | Prenotazione, spostamento, cancellazione, conflitti, filtri |
| Pazienti | Anagrafica, intestatario, TS, assegnazioni, storico, note e pacchetti |
| Professionisti | Account, lifecycle, ACL, profilo, disponibilità |
| Servizi | Catalogo, prezzo, durata, snapshot, disponibilità |
| Chiusura giornata | Esito, pagamento, recupero, 48h, notifiche |
| Report / dashboard | Aggregazioni, scope, export e stampa |
| Archivi | Ricerca, paginazione, dettagli e documenti autorizzati |
| Accessi / audit | Permessi, segregazione, registro modifiche |
| Primo colloquio | Guest, modalità, direttori, slot, idempotenza, seduta separata |
| Finanza | Incassi, fatture attive/passive, banca, riconciliazione |
| Compensi / fiscalità | Soglie, coda amministrativa, SdI/TS, commercialista |
| Qualità trasversale | Privacy, accessi diretti, responsive, errori, persistenza, backup, upgrade |

Per ogni area autorizzata: ricognizione codice/mandato → confronto requisito e test → correzione end-to-end → prova positiva e negativa per ruolo, regressioni API/browser e integrità dati → CI/review indipendente → gate e accettazione Owner dove richiesti. Aggiornare solo gli ID effettivamente verificati con SHA, ambiente, prova e limitazioni. Non dedurre ordine o permessi di sviluppo dalla tabella.
