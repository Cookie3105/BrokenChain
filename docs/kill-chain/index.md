# Mappatura della Kill Chain

Ogni fase della Cyber Kill Chain di Lockheed Martin è collegata a un pattern di attacco CAPEC,
alle tecniche MITRE ATT&CK osservabili e a un controllo per ciascuna unità difensiva.
Il perché di questa scelta è spiegato in [Teoria › Cyber Kill Chain](../teoria/kill-chain.md).
Ogni attacco e ogni difesa ha una descrizione di due righe nelle
[schede di attacchi e difese](glossario.md).

```mermaid
flowchart LR
  F1["1. Ricognizione"]
  F2["2. Armamento"]
  F3["3. Consegna"]
  F4["4. Sfruttamento"]
  F5["5. Installazione"]
  F6["6. Comando e controllo"]
  F7["7. Azioni sull'obiettivo"]
  F1 --> F2 --> F3 --> F4 --> F5 --> F6 --> F7
```

| # | Fase | Pattern CAPEC | Tecniche ATT&CK | Detection (SOC) | Prevention (CSIRT) | Response (Support Unit) |
|---|------|---------------|-----------------|-----------------|--------------------|-------------------------|
| 1 | [Ricognizione](1-ricognizione.md) | CAPEC-169, CAPEC-300 | T1595, T1589, T1046 | Rilevamento scansioni | Riduzione della superficie esposta | Blocco e watchlist |
| 2 | [Armamento](2-armamento.md) | CAPEC-542 | T1587.001, T1588 | Threat intelligence | Vulnerability management | Aggiornamento firme |
| 3 | [Consegna](3-consegna.md) | CAPEC-98, CAPEC-163 | T1566.002, T1189 | Analisi delle e-mail | Filtro e autenticazione della posta | Quarantena |
| 4 | [Sfruttamento](4-sfruttamento.md) | CAPEC-98 | T1203, T1059 | Processi anomali | Patch management | Isolamento dell'host |
| 5 | [Installazione](5-installazione.md) | CAPEC-560 | T1053.005, T1078 | Nuove attività pianificate | EDR e privilegio minimo | Eradicazione |
| 6 | [Comando e controllo](6-comando-controllo.md) | — | T1071.001 | Rilevamento del beaconing | Filtro del traffico in uscita | Taglio del canale |
| 7 | [Azioni sull'obiettivo](7-azioni-obiettivo.md) | CAPEC-115, CAPEC-186 | T1199, T1190, T1195.002, T0831, T0826 | Monitoraggio OT e UEBA | Zero Trust e segmentazione IT/OT | Ripristino e comunicazione |

Fonti: [MITRE ATT&CK Enterprise e ICS (dati STIX)](https://github.com/mitre/cti) · [MITRE CAPEC 3.9](https://capec.mitre.org/) · [Lockheed Martin, Cyber Kill Chain](https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html) (consultate il 2026-12-05).
