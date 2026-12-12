# Runtime UAT Centro Change

Finestra del 12 dicembre 2026, riapertura alle 09:11 UTC. Il proxy serve il gestionale pre-consegna dalla porta locale 8082. Sei container applicativi, un Site Frappe, un database gestionale e due Redis. [Stato operativo](STATUS.md) · [Ricevuta di rilascio](https://github.com/2008hitch-afk/centrochange_core/issues/211#issuecomment-7648954968).

| Identità installata | Valore |
|---|---|
| Sorgente verificata | `2610daa777817490e57059c78a0b8f7955690c9e` |
| Merge applicativo su main | `7836e66c9a8c4ba62bef20f7cff48cdbbc9a5f04` |
| Albero Git comune alla candidata e al merge applicativo | `432ec64f569ec14a1858dad1ace006bf05e629d4` |
| Immagine | `cc211-uat-candidate:2610daa77781` |
| Manifest OCI linux/amd64 e ID Docker locale | `sha256:a609269adf45950e97455667702a6a4f6e70ab7be72d0e1dc9496e3d3bd1386f` |
| Configurazione OCI | `sha256:9cca6fe64ab76fd7bdd05b6ad771270601b9fc424546871c2cae9f131f0ad6c7` |
| Distribuzione | Release privata `479316184`, inventario `sha256:f7f3a6f2f742433349a5ffcf11946e5320097428861a30598ce25d46a812f072` |
| Backend | Frappe 16.50.0, ERPNext 16.50.0, Marley Healthcare 16.6.1, Builder 1.35.1, centrochange_core 0.0.1 |
| Frontend | React 19.3.1 |
| Servizi dati | MariaDB 11.8.8 e Redis 8.6.5 per cache e code |

Il checkpoint cifrato di finestra ha SHA-256 `6286ea8d25bfbca7ad39f2021b53fca2422fa614bec81e86f799fc477c3405e4`. È stato ripristinato su database isolato. Confrontate 183 tabelle funzionali, 734 grant e 1.885 definizioni di permesso. Il catalogo ha acquisito sei righe previste e la seduta da 44 € ha ricevuto il colore verde. La prova separata di rollback ha ripristinato il checkpoint precedente (`3c9253f4…`) sul clone ed è tornata alla sorgente `79d5856`, manifest `sha256:7b718e365bd94a382076c50f9ac12ac81dd3eb62313313efd73b0821ad3ffa8d`, conservando le scritture successive alla migrazione nello stesso database e nei file del Site.

## Verifiche dopo un cambio release

1. Leggere l’ID immagine dei container frontend, backend, worker short/long, scheduler e WebSocket. Controllare etichetta sorgente, piattaforma, digest e versioni installate. La [ricetta di build](../infra/Dockerfile.single-stack-full) verifica i commit upstream e il [manifest](../infra/full-single-stack-manifest.json) della revisione scelta.
2. Confrontare i file installati con il manifest del commit rilasciato. Confrontare anche gli asset ricevuti via HTTP con la stessa revisione. I cinque asset della release installata sono stati verificati via HTTPS. Il bundle `app.js` misura 479.081 byte e ha SHA-256 `99f9e1169a725c6a40042005354716477e3d7bac8c2bdfdab3e092dcbb8a0542`.
3. Controllare il ping HTTP, i processi worker e scheduler, entrambi i Redis e l’upgrade WebSocket. Registrare la revisione e le prove dei flussi funzionali nella [matrice](qa/FUNCTIONAL-COVERAGE-MATRIX.md).
4. Verificare spazio, checkpoint e ripristino isolato prima del rilascio. Il ritorno all’immagine precedente deve conservare le scritture effettuate dopo il cambio. [Manutenzione UAT](../infra/README.md) · [Backup e ripristino](DEV-BACKUP-RUNBOOK.md).
