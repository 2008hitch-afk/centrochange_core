# Runtime UAT Centro Change

Il 12 dicembre 2026 la UAT pre-consegna ha installato Finance sulla porta locale 8082. Sei servizi applicativi condividono un Site Frappe, un database gestionale e due Redis. [Stato operativo](STATUS.md) · [Registro di rilascio #215](https://github.com/2008hitch-afk/centrochange_core/issues/215).

| Identità installata | Valore |
|---|---|
| Sorgente | `27552a4696d85e87f49df5b8e730867f987a9071` |
| Merge applicativo su main | `503d003c3c0dae4cffc2a04dcc9eb9bc9a804cdb` |
| Albero Git comune alla candidata e al merge applicativo | `ef03b566a746c7db1f060fc7352530a862bdb630` |
| Immagine | `cc215-uat-candidate:27552a4696d8` |
| Manifest OCI linux/amd64 | `sha256:9898d4629e346a2ddeded11a973dd348ac9957a69bb7d7de3c736abef8899b45` |
| Configurazione OCI | `sha256:4e35dcaf11331dd4c516c31fd86a9b02a0a362507373273c89fd181a8dd39cbb` |
| Distribuzione | Release privata `479551543`, inventario `sha256:fef9a67ed5945ac14d8fa86a02c35996179396d6a0bae5bcce8837f1b3b77eac` |
| Backend | Frappe 16.50.0, ERPNext 16.50.0, Marley Healthcare 16.6.1, Builder 1.35.1, centrochange_core 0.0.1 |
| Frontend | React 19.3.1 |
| Servizi dati | MariaDB 11.8.8 e Redis 8.6.5 per cache e code |

Il checkpoint cifrato di finestra, SHA-256 `a3e0ee281d9bcea7cbaf6d98a539d15c8a9341c3cdf6475d30433891177eb34a`, è stato ripristinato su database isolato prima della migrazione UAT. Il confronto delle 185 tabelle funzionali ha conservato 6.328 righe, 734 grant e 1.885 definizioni native di permesso. La precedente immagine `2610daa` rimane il riferimento di recupero. Prima della riapertura, il checkpoint consente il ritorno coerente alla baseline. Dopo nuove scritture, tenere chiusi gli ingressi durante il recupero e conservare e riconciliare tutti i movimenti successivi. La vecchia versione interpreta diversamente le regole dei compensi.

## Verifiche dopo un cambio release

1. Leggere l’ID immagine dei container frontend, backend, worker short/long, scheduler e WebSocket. Controllare etichetta sorgente, piattaforma, digest e versioni installate. La [ricetta di build](../infra/Dockerfile.single-stack-full) verifica i commit upstream e il [manifest](../infra/full-single-stack-manifest.json) della revisione scelta.
2. Confrontare i file installati con il manifest del commit rilasciato. Confrontare anche gli asset ricevuti via HTTP con la stessa revisione. I cinque asset della release installata sono stati verificati via HTTPS. Il bundle `app.js` misura 490.118 byte e ha SHA-256 `84e351ee09a56a0cfadf59e9f4685dd021860c3796a0403ebceceb688a205df3`.
3. Controllare il ping HTTP, i processi worker e scheduler, entrambi i Redis e l’upgrade WebSocket. Registrare la revisione e le prove dei flussi funzionali nella [matrice](qa/FUNCTIONAL-COVERAGE-MATRIX.md).
4. Verificare spazio, checkpoint e ripristino isolato prima del rilascio. Il ritorno all’immagine precedente deve conservare le scritture effettuate dopo il cambio. [Manutenzione UAT](../infra/README.md) · [Backup e ripristino](DEV-BACKUP-RUNBOOK.md).
