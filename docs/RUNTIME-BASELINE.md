# Runtime UAT Centro Change

Rilevazione dell’11 dicembre 2026. Il frontend UAT risponde sul loopback 8082 del server condiviso. Il reverse proxy inoltra le richieste al Site `centrochange.local`. I sei container applicativi `cc156-clean-uat-*` usano la stessa immagine. MariaDB e i due Redis sono servizi separati. [Stato operativo](STATUS.md) · [Evidenza di verifica](https://github.com/2008hitch-afk/centrochange_core/issues/207#issuecomment-7622910619).

| Identità installata | Valore |
|---|---|
| Revisione del pacchetto (label `centrochange.source`) | `b75455756cd3d182e0031aef27166e9a967a941a` |
| Base backend di provenienza (label `centrochange.backend_installed_source`) | `1f88207c6a71c4bf0252b912fe83313337cab16f` |
| Immagine | `cc156-directors:b754557` |
| Indice OCI locale | `sha256:bc259cf1ba00bcca750dea1afe91b064f3c4ec5c92a2b7ef7f6e6e27dea52212` |
| Manifest linux/amd64 | `sha256:bb302e88aab8e1a5d775753cd8bb5310d52a01c600f0e1a4634fba9149edad32` |
| Configurazione immagine | `sha256:998a39e96c625e5bde28e7862bbd7ffdba4a42899e7161b80a02bbafc71eb079` |
| Backend | Frappe 16.50.0, ERPNext 16.50.0, Marley Healthcare 16.6.1, Builder 1.35.1, centrochange_core 0.0.1 |
| Frontend | React 19.3.1 nel lockfile della revisione installata |
| Servizi dati | MariaDB 11.8.8, Redis 8.6.5 per cache e code |

## Verifiche dopo un cambio release

1. Leggere l’ID immagine dei container frontend, backend, worker short/long, scheduler e WebSocket. Controllare etichetta sorgente, piattaforma, digest e versioni installate. La [ricetta di build](../infra/Dockerfile.single-stack-full) verifica i commit upstream e il [manifest](../infra/full-single-stack-manifest.json) della revisione scelta.
2. Confrontare i file installati con il manifest del commit rilasciato. Confrontare anche gli asset ricevuti via HTTP con la stessa revisione. Nella verifica dell’11 dicembre corrispondevano tutti i 303 file applicativi e i cinque asset HTTP. Il bundle `app.js` misurava 461.751 byte, SHA-256 `4108456733ec94ff91c92b2c271f05ee5058eb7f921a2a1eaa0fb080c8741eac`.
3. Controllare il ping HTTP, i processi worker e scheduler, entrambi i Redis e l’upgrade WebSocket. Registrare la revisione e le prove dei flussi funzionali nella [matrice](qa/FUNCTIONAL-COVERAGE-MATRIX.md).
4. Verificare spazio, checkpoint e ripristino isolato prima del rilascio. Il ritorno all’immagine precedente deve conservare le scritture effettuate dopo il cambio. [Manutenzione UAT](../infra/README.md) · [Backup e ripristino](DEV-BACKUP-RUNBOOK.md).
