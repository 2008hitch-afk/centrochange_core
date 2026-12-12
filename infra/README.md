# Centro Change DEV runtime

## Manutenzione UAT

L’UAT pre-consegna risponde sulla porta locale 8082. Sei container applicativi condividono il Site e usano MariaDB e due Redis. Il Compose di bootstrap DEV descrive un ambiente diverso. Le identità installate sono nella [baseline UAT](../docs/RUNTIME-BASELINE.md).

1. Confermare SHA sorgente, CI e review indipendente per la revisione autorizzata. Sul runner esterno conservare il pacchetto collaudato. Per #207, il deposito privato contiene i layer OCI, l’inventario, i digest e la procedura di import. Il piccolo artefatto CI `tested-images-<SHA>` contiene le identità. [Ricetta e verifica del deposito privato](https://github.com/2008hitch-afk/centrochange-uat-packages/blob/7ae44f1ddda53b4d5de5c845c724d385b86c5976/README.md).
   Il verificatore confronta i file applicativi con il commit di riferimento `1f88207c6a71c4bf0252b912fe83313337cab16f`. Conservare il tag `build-input/backend-1f88207` e usare un checkout che includa i tag.
2. Controllare spazio, accesso privato e assenza di accesso anonimo. Dopo l’import verificare piattaforma, label, digest e manifest con `python3 infra/deploy_candidate_dev.py --verify-only --image <riferimento> --expected-digest <digest-completo> --expected-source-sha <sha-completa>`. Conservare l’immagine di ritorno e verificare sul clone il passaggio fra le due immagini esatte sullo stesso storage, incluse scritture sintetiche dopo la migrazione.
3. Nella finestra autorizzata fermare ingressi e scrittori, controllare code e transazioni, acquisire il checkpoint coerente di DB, Site e configurazione e provarne il ripristino isolato. Conservare checkpoint e credenziali fuori dal repository. [Backup e ripristino](../docs/DEV-BACKUP-RUNBOOK.md).
4. Attivare l’immagine verificata sui sei servizi applicativi con gli stessi volumi, configurazione e reti. Eseguire la migrazione prevista una sola volta. Verificare integrità dati e permessi, manifest app, asset via HTTP, login e agenda, worker, scheduler, Redis e WebSocket prima di chiudere la finestra. Per il ritorno usare l’immagine precedente sullo stesso storage secondo la prova effettuata. Se la vecchia revisione conserva un difetto di autorizzazione, mantenerla a ingressi chiusi durante il recupero e risolvere la riservatezza prima della riapertura. Qualsiasi ripristino distruttivo dopo la riapertura richiede riconciliazione delle scritture intervenute.

Per la finestra #207 l’operatore custodisce il comando locale `$HOME/.local/state/cc207-release/switch.py` insieme alle specifiche dei servizi e alle ricevute. Le fasi sono `preflight`, `stage-closed`, `open`, `rollback-closed` e, dopo la verifica conclusiva, `collect-old`. L’apertura avviene solo dopo che il controllo privato di parità e di routing ha avuto esito positivo.

Il seed di presentazione è riservato ai cloni sintetici autorizzati e con invii disattivati. Sul Site UAT già popolato lasciare disattivato `cc_presentation_seed`. Per validare la ricetta usare [verifica dataset](verify_presentation_dataset.py); per leggere il grafo backend e i confini professionista/Guest sul clone usare [audit dati](audit_presentation_backend_readonly.py) e [QA accessi](qa_professional_public_readonly.py). Distinguere le quattro anagrafiche del seed dai due direttori aggiunti; conservare le associazioni e gli ID storici. Le regole correnti su account, agende, route e disponibilità sono in [DECISIONS](../docs/DECISIONS.md). Le ricevute pregresse restano verificabili nella [revisione collaudata](https://github.com/2008hitch-afk/centrochange_core/tree/b6a92663c85c7ca6c0857be6fbd54084da5e0ea2/docs/uat).

Il monitor orario [centrochange-capacity](cron/centrochange-capacity) legge lo spazio su root come utente `nobody`. Sul server con cron, installare con `sudo install -o root -g root -m 0644 infra/cron/centrochange-capacity /etc/cron.d/centrochange-capacity`. Leggere gli eventi con `journalctl -t centrochange-capacity`. Soglie operative 80% (warning) e 90% (critical). Per ritirare il monitor rimuovere soltanto quel file cron.

Alla segnalazione rilevare `df -h /`, `docker system df` e riferimenti di container spenti e attivi prima di pianificare build locali o backup. Con monitor attivo, log dei container già limitati a 10 MiB × 3 e rotazione host, restano da classificare i volumi persistenti. La cron di host esistente per le immagini seleziona quelle inutilizzate da Docker e create più di 24 ore prima. Prima di ritirare l’ultimo riferimento all’immagine di rollback, conservarla in un deposito verificato o mantenere il container precedente. La gestione dei job condivisi richiede di conoscere gli altri progetti serviti dall’host.


Per un rilascio autorizzato dell'alias `/primo-incontro`, verificare anche la cache website Frappe: un precedente 404 può mantenere una risposta negativa. Nel clone sintetico eseguire la regressione `infra/audit11_clone.py`, che verifica invalidazione e redirect. Prima del rollout UAT documentare nel piano la pulizia mirata della route tramite `frappe.website.utils.clear_cache('primo-incontro')`, la sua verifica e il rollback; non eseguirla come operazione autonoma fuori dal gate di rilascio.

La recipe della candidata usa `Dockerfile.single-stack-full`, `compose.single-stack-full.yaml` e `verify_full_single_stack.py`. I gate correnti sono in [STATUS](../docs/STATUS.md) e nella [Issue di consolidamento](https://github.com/2008hitch-afk/centrochange_core/issues/207).

Questo Compose project è il bootstrap DEV di WP-00 / issue #21. È isolato dagli altri progetti. La [baseline UAT](../docs/RUNTIME-BASELINE.md) identifica i servizi che rispondono al cliente. La [prova WP-00](../docs/evidence/WP-00-2026-10-04.md) documenta il bootstrap isolato.

Il build recupera Builder e Marley/Healthcare ai tag dichiarati nel Dockerfile e verifica i commit esatti. Gli asset includono Frappe, ERPNext, Builder, Healthcare e Centro Change. `socketio_port=9000` viene impostato prima del build Marley; gli asset compilati sono copiati nella directory `assets` che l'entrypoint ufficiale espone nel volume sites.

Su un site nuovo il configuratore installa ERPNext/Builder, imposta `cc_synthetic_dev=1`, esegue il wizard nativo con la company `Centro Change SYNTHETIC DEV` (Italy/EUR, anno fiscale 2026), installa Healthcare e Centro Change, migra e abilita lo scheduler. Il helper è importabile dall'image prima dell'installazione dell'app sul site. Non è whitelisted.

Il setup verifica flag DEV, identità Administrator, company, valuta, paese e presenza del piano contabile. Non promuove automaticamente un site preesistente a DEV sintetico. Se un volume precedente non ha il flag, il configuratore si arresta: usare un ambiente fresco e isolato dopo aver verificato che gli eventuali volumi da eliminare contengano esclusivamente dati DEV sintetici.

Non usare questi input per produzione.

## Acceptance ripetibile

Con lo stack già avviato, eseguire dall'host con accesso Docker:

```sh
python3 infra/runtime_acceptance.py --env-file /percorso/esterno/runtime.env --snapshot /tmp/cc-baseline-a.json
```

Il harness verifica ping, login Administrator, Desk, asset HTTP Frappe/ERPNext/Healthcare/Builder, upgrade WebSocket, scheduler abilitato, due worker e job completati su short/long. Verifica anche il rifiuto RPC del helper e il rifiuto di setup sotto Guest/senza flag DEV (solo modifiche in memoria della sessione bench). Esegue `centrochange_core.dev_bootstrap.smoke`: Patient, Practitioner, Appointment e Appointment Type sintetici sono inseriti tramite il nativo e annullati con rollback; il conteggio dei tre master operativi deve tornare a zero. Usare solo il site fresco sintetico: il harness rifiuta fixture preesistenti sui tre DocType.

Per destroy/recreate, usare `docker compose -f infra/compose.yaml --env-file … down --volumes` **solo dopo aver verificato che i volumi `centrochange-dev-*` contengano esclusivamente i dati DEV sintetici di questo test**, riavviare la stessa recipe e ripetere il harness su `/tmp/cc-baseline-b.json`. `cmp /tmp/cc-baseline-a.json /tmp/cc-baseline-b.json` deve passare. Lo snapshot normalizza app installate, setup, country/currency company, inventario DocType/module e conteggi sintetici; non afferma uguaglianza byte-per-byte di DB o image.

In una sessione precedente all'aggiunta del gruppo Docker, `sg docker -c '…'` carica il gruppo aggiornato senza sudo. Credenziali, cookie, configurazioni site e log grezzi restano fuori Git. Risultati e limiti della validazione corrente sono nell'evidenza WP-00 collegata sopra.
