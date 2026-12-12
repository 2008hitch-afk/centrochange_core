# Runtime UAT Centro Change

La [scheda di rilascio #222](https://github.com/2008hitch-afk/centrochange_core/issues/222) registra la versione consegnata dopo il collaudo Owner. La precedente [ricevuta #220](https://github.com/2008hitch-afk/centrochange_core/issues/220) identifica la baseline applicativa `68ea62e`. La tabella seguente documenta la baseline italiana utilizzata per il confronto e il rollback.


Il 12 dicembre 2026 la UAT pre-consegna ha installato Finance sulla porta locale 8082. Sei servizi applicativi condividono un Site Frappe, un database gestionale e due Redis. [Stato operativo](STATUS.md) · [Registro di rilascio #215](https://github.com/2008hitch-afk/centrochange_core/issues/215).

| Identità installata | Valore |
|---|---|
| Sorgente | `ff2b168808ee67920e95d7f281a9634c6f2089d6` |
| Merge applicativo su main | `713591545cb957fa9d81d883ff7c54337cb52e91` |
| Albero Git comune alla candidata e al merge applicativo | `77b6ba9b8dcfefd262a290cb335e370d0ee4a4ca` |
| Immagine | `cc-it-uat:ff2b168808ee` |
| Manifest OCI linux/amd64 | `sha256:8697ad174a070f307cd995d94b045ae5e72cfcede4c4e9b78166655e3c12cc9b` |
| Configurazione OCI | `sha256:851b6e7736c18159c7a97c4578faa931c6b58506252ee608011f08e7f920642b` |
| Distribuzione | Release privata `479641689`, basata sulla release privata Finance `479551543`. SHA-256 del pacchetto incrementale `a0eedc084df9ce6ccadf416536c4e2076e62033a7f7bc751351c3efa70a91498`. |
| Backend | Frappe 16.50.0, ERPNext 16.50.0, Marley Healthcare 16.6.1, Builder 1.35.1, centrochange_core 0.0.1 |
| Frontend | React 19.3.1 |
| Servizi dati | MariaDB 11.8.8 e Redis 8.6.5 per cache e code |

Il checkpoint cifrato preintervento `38c90cc20379b683f4baa0f06ba93ba62e6f3cc88105f5a8f7b9610223a8ee74` è stato acquisito a scritture ferme e ripristinato su database isolato. Confrontati 929 tabelle e 39 file del Site. Il rollback applicativo conserva i volumi e i documenti creati dopo il checkpoint. Sul clone è stato provato il ritorno al Print Format della sorgente `27552a4` e il ripristino del formato finale sulla stessa fattura. I dati del collaudo UAT sono marcati TEST. [Ricevuta e verifiche](https://github.com/2008hitch-afk/centrochange_core/issues/215#issuecomment-7655955726).

## Verifiche dopo un cambio release

1. Leggere l’ID immagine dei container frontend, backend, worker short/long, scheduler e WebSocket. Controllare etichetta sorgente, piattaforma, digest e versioni installate. La [ricetta di build](../infra/Dockerfile.single-stack-full) verifica i commit upstream e il [manifest](../infra/full-single-stack-manifest.json) della revisione scelta.
2. Confrontare i file installati con il manifest del commit rilasciato. Confrontare anche gli asset ricevuti via HTTP con la stessa revisione. I cinque asset della release installata sono stati verificati via HTTPS. Il bundle `app.js` misura 490.118 byte e ha SHA-256 `84e351ee09a56a0cfadf59e9f4685dd021860c3796a0403ebceceb688a205df3`.
3. Controllare il ping HTTP, i processi worker e scheduler, entrambi i Redis e l’upgrade WebSocket. Registrare la revisione e le prove dei flussi funzionali nella [matrice](qa/FUNCTIONAL-COVERAGE-MATRIX.md).
4. Verificare spazio, checkpoint e ripristino isolato prima del rilascio. Il ritorno all’immagine precedente deve conservare le scritture effettuate dopo il cambio. [Manutenzione UAT](../infra/README.md) · [Backup e ripristino](DEV-BACKUP-RUNBOOK.md).
