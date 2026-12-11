# Centro Change Core

Gestionale verticale Centro Change (HC-0005), basato su Frappe Framework, ERPNext e Marley Healthcare, con applicazione custom `centrochange_core` e frontend Premium React. Il backend nativo rimane fonte autorevole dei dati; l'app custom implementa le regole del centro. Nessuna modifica diretta al core upstream.

## Dove trovare le informazioni

| Informazione | Fonte |
|---|---|
| Regole per Codex e agenti | [AGENTS.md](AGENTS.md) |
| Architettura e responsabilità dei componenti | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Decisioni tecniche e Owner | [docs/DECISIONS.md](docs/DECISIONS.md) e decisioni HC-0005 collegate |
| Requisiti e tracciabilità | [matrice CSV](docs/qa/FUNCTIONAL-COVERAGE-DETAIL.csv), [matrice capability](docs/CAPABILITY-EVALUATION-MATRIX.md) |
| Stato e lavoro autorizzato | [STATUS.md](docs/STATUS.md) + Issue/PR/CI live pertinenti |
| Cosa manca e priorità | [ROADMAP.md](docs/ROADMAP.md) |
| Metodo e sicurezza | [SOP v1.1](SOP-v1.1.md), [SECURITY.md](SECURITY.md), [adozione Factory](docs/factory/ADOPTION-2026-11-03.md) |
| Esecuzione, backup e verifiche DEV | [infra/README.md](infra/README.md), [runtime baseline](docs/RUNTIME-BASELINE.md), [backup runbook](docs/DEV-BACKUP-RUNBOOK.md) |
| Interfaccia e direzione visuale | [Token React](docs/ui/premium-react/DESIGN-TOKENS.md), [catalogo componenti](docs/ui/premium-react/COMPONENT-CATALOG.md), [architettura](ARCHITECTURE.md) |

Verificare le decisioni vigenti e lo stato live di Issue, PR, HEAD e CI. Main, candidato, DEV/STAGING installato, accettazione Owner e produzione sono stati distinti. Non inferire lo stato del server dal repository.

## Struttura tecnica

- `app/centrochange_core/`: app Frappe, DocType, sicurezza, scheduling, operatività, finance, API e asset.
- `frontend/premium/`: frontend React e test browser.
- `infra/`: immagini pinned, Docker Compose, script di verifica e backup.
- `tests/`: test backend; `.github/workflows/`: CI.
- `docs/`: requisiti, decisioni, runbook, audit ed evidenze.
- `factory/`, `scripts/`, `.agents/skills/`: metodo EMPV e strumenti per gli agenti.

Le superfici storicamente implementate includono `/centrochange`, `/finanza` e `/primo_incontro`. Verificare routing, configurazione, versione installata e permessi effettivi prima di dichiarare una funzione utilizzabile.

## Sviluppo e verifiche

Consultare [infra/README.md](infra/README.md) per prerequisiti e bootstrap. `infra/compose.yaml` definisce l'ambiente DEV, `infra/compose.dev.yaml` l'overlay di sviluppo. Le release riproducibili usano immagini costruite da commit, senza overlay. Le configurazioni locali restano fuori Git.

Esempi di verifiche documentate (solo in ambiente DEV sintetico autorizzato, con accesso Docker e prerequisiti del runbook):

```sh
python3 infra/runtime_acceptance.py --env-file /percorso/esterno/runtime.env --snapshot /tmp/cc-runtime.json
python3 infra/image_acceptance.py --source-ref <SHA-verificata>
python3 infra/integrated_acceptance.py --env-file /percorso/esterno/runtime.env --output-dir /tmp/cc-integrated
python3 infra/dev_backup.py --destination /tmp/cc-dev-backups
```

Nessun dato reale, secret, credenziale, backup o dump DB in Git. Le prove DEV e le simulazioni SdI/TS non autorizzano produzione né trasmissioni fiscali reali. Consultare AGENTS, SOP e mandato specifico prima di eseguire operazioni.
