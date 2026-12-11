# Centro Change — Stato operativo

Verifica GitHub: 11/12/2026. **Server live non verificato.** Requisiti e decisioni vigenti: [DECISIONS.md](DECISIONS.md). Non confondere codice candidato, CI, ambiente installato, accettazione Owner e produzione.

## Release e attività

| Oggetto | Stato verificato / fonte |
|---|---|
| main prodotto | `a5cd7982506f5ed557a88603b26763ec0af5b16c` |
| [#202](https://github.com/2008hitch-afk/centrochange_core/pull/202) | Draft aperta, non merged; `56b437c`, primo colloquio |
| [#203](https://github.com/2008hitch-afk/centrochange_core/pull/203) | Draft aperta, non merged; `51ed781`, incassi e anagrafiche |
| [#204](https://github.com/2008hitch-afk/centrochange_core/pull/204) | Draft aperta, non merged; `62985d2`, alias pubblico |
| [#205](https://github.com/2008hitch-afk/centrochange_core/pull/205) | Draft aperta, non merged; `b7093a6`, dataset e direttori |
| STAGING | Ultima attestazione Codex: `b75455756cd3d182e0031aef27166e9a967a941a`, 09/11; non verificato direttamente oggi |
| Produzione | Non attestabile da questa ricognizione |
| [#207](https://github.com/2008hitch-afk/centrochange_core/issues/207) / [#208](https://github.com/2008hitch-afk/centrochange_core/pull/208) | Manutenzione documentale autorizzata, branch dedicato; no merge/deploy |

Tracker operativo: [#156](https://github.com/2008hitch-afk/centrochange_core/issues/156). Verificare sempre live HEAD/CI/mandati prima di agire; una PR aperta non conferisce autorizzazione.

## Ultime evidenze pertinenti

- PR #184 (Archivi), #191 (Accessi) e #197 (UX integrata) risultano integrate. L'integrazione non prova installazione.
- Report STAGING #205: 4 professionisti demo + 2 direttori sintetici, 18 pazienti, 17 Customer, 35 appuntamenti, 10 ricevute; audit 48 PASS / 0 FAIL riportato. Su clone, 4 combinazioni prenotazione e agende con ID unico; su STAGING zero slot in assenza di disponibilità autorizzata. [Evidenza 09/11](https://github.com/2008hitch-afk/centrochange_core/pull/205#issuecomment-6740682965).
- Matrice CSV: 110 requisiti, 18 colonne; ultimo riepilogo consolidato 34 PASS / 46 PARTIAL / 19 NOT_TESTED / 11 BLOCKED, non percentuale di completamento. Le implementazioni successive vanno riconciliate senza promozioni automatiche. [Tracciabilità](qa/FUNCTIONAL-COVERAGE-DETAIL.csv).

## Punti aperti

1. Identificare in sola lettura la release realmente in esecuzione, spazio disco, backup e configurazione accessi. Non dedurre la situazione attuale da prove di novembre.
2. Verificare la conformità di #203/#205 alle decisioni correnti (provisioning account, intestatario fiscale, incassi e direttori); CI esatta, review, UAT e gate di integrazione. Non ripetere lavori senza ricognizione.
3. Configurazione reale e autorizzata di servizi e disponibilità direttori; verificare alias e percorso pubblico/seconda seduta. Nessun orario inventato.
4. Definire contratto di scambio dati con commercialisti; verificare flussi contabili, riconciliazione, compensi e SdI/TS prima dell'uso reale.
5. Concludere pulizia documentale #207 senza mutare prodotto o ambienti. Conservare file richiesti da Factory e prove ancora necessarie; nessun archivio cronologico nel percorso operativo.

Le attività sopra sono lacune/priorità, non autorizzazioni ad avviare nuovi GOAL o rilasci.
