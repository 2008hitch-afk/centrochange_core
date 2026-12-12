# Runtime UAT Centro Change

La ricevuta di installazione della release multisede viene registrata nella [Issue #211](https://github.com/2008hitch-afk/centrochange_core/issues/211) dopo confronto tra immagine installata, albero di main, checkpoint, migrazione e smoke. La tabella documenta il punto di partenza verificato per quel cambio.

Finestra dell’11–12 dicembre 2026 UTC, ambiente pre-consegna. Il proxy inoltra il traffico UAT verso la porta locale 8082. Sei container applicativi, un Site `centrochange.local`, MariaDB e due Redis. [Stato operativo](STATUS.md) · [Misure e prove della finestra](https://github.com/2008hitch-afk/centrochange_core/issues/207#issuecomment-7622910619).

| Baseline di ritorno #207 | Valore |
|---|---|
| Revisione applicativa verificata | `79d5856c9efff3ccdddd061e5839defb14bbf0d7` |
| Merge prodotto su main | `a10286cd607cf21b5b7e6302d45e4682483a6624` |
| Albero Git comune alla candidata e al merge | `250f6ebe5a8ed5bf7ac94fbdc590fbf0a95dd6ab` |
| Base backend usata dal verificatore | `1f88207c6a71c4bf0252b912fe83313337cab16f` |
| Immagine | `cc207-uat-candidate:79d5856c9eff` |
| Manifest OCI linux/amd64 e ID Docker locale | `sha256:7b718e365bd94a382076c50f9ac12ac81dd3eb62313313efd73b0821ad3ffa8d` |
| Configurazione OCI | `sha256:f0a2771341aafadd72ce1e1346df04ef08763083eb3a02f371bfb44d857b6afd` |
| Distribuzione | Release privata `478990034`, inventario `sha256:fe2ed5de18c31fecdc35e8100ebd3ffd84170981499355a3f42e434f64735dca` |
| Backend | Frappe 16.50.0, ERPNext 16.50.0, Marley Healthcare 16.6.1, Builder 1.35.1, centrochange_core 0.0.1 |
| Frontend | React 19.3.1 |
| Servizi dati | MariaDB 11.8.8 e Redis 8.6.5 per cache e code |

Il checkpoint cifrato di finestra ha SHA-256 `3c9253f4cd837ab84a1ce7d689c1b9d546a1a1736485786752907dd63dff89d2` e ha superato il ripristino isolato. Confrontati prima e dopo la migrazione 179 tabelle, 2.479 righe, 734 grant, configurazione e file del Site. Cinque ID tecnici di righe figlie di Page sono stati rigenerati; verificati ordine, proprietà e riferimenti. Il ritorno sullo stesso storage alla precedente immagine `b754557`, indice `sha256:bc259cf1ba00bcca750dea1afe91b064f3c4ec5c92a2b7ef7f6e6e27dea52212`, è stato provato su clone con scritture successive alla migrazione. La vecchia revisione conserva il difetto di autorizzazione delle note: il suo uso di recupero è limitato a ingressi chiusi.

## Verifiche dopo un cambio release

1. Leggere l’ID immagine dei container frontend, backend, worker short/long, scheduler e WebSocket. Controllare etichetta sorgente, piattaforma, digest e versioni installate. La [ricetta di build](../infra/Dockerfile.single-stack-full) verifica i commit upstream e il [manifest](../infra/full-single-stack-manifest.json) della revisione scelta.
2. Confrontare i file installati con il manifest del commit rilasciato. Confrontare anche gli asset ricevuti via HTTP con la stessa revisione. Il 12 dicembre i 303 file del container backend corrispondevano alla revisione applicativa. I cinque asset Premium corrispondevano ai file Git. Il bundle `app.js` misura 460.019 byte, SHA-256 `320200892fc65aa5c5726bd6810639f0ce053aaf09ed66911d46809414519134`.
3. Controllare il ping HTTP, i processi worker e scheduler, entrambi i Redis e l’upgrade WebSocket. Registrare la revisione e le prove dei flussi funzionali nella [matrice](qa/FUNCTIONAL-COVERAGE-MATRIX.md).
4. Verificare spazio, checkpoint e ripristino isolato prima del rilascio. Il ritorno all’immagine precedente deve conservare le scritture effettuate dopo il cambio. [Manutenzione UAT](../infra/README.md) · [Backup e ripristino](DEV-BACKUP-RUNBOOK.md).
