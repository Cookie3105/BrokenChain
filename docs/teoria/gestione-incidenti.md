# Gestione degli incidenti: SOC, CSIRT, Support Unit

L'obiettivo finale del caso di studio è diviso in tre parti, ognuna affidata a un'unità.

| Unità | Obiettivo | Domanda guida | Metrica |
|-------|-----------|---------------|---------|
| **SOC** — Security Operations Center | **Detection** | Ci stanno attaccando? In che fase? | Tempo medio di rilevamento (MTTD) |
| **CSIRT** — Computer Security Incident Response Team | **Prevention** | Quale controllo spezza la catena prima che arrivi? | Fasi bloccate prima dell'impatto |
| **Support Unit** | **Response** | Come contengo, elimino e ripristino? | Tempo medio di contenimento (MTTR) |

!!! note "Perché il CSIRT è sulla Prevention"
    In molte organizzazioni il CSIRT è associato alla risposta. In questo caso di studio, come da
    impostazione del corso, il CSIRT ha il ruolo **proattivo**: analizza vulnerabilità e minacce,
    diffonde avvisi e decide i controlli preventivi. L'intervento operativo durante l'incidente è
    affidato alla Support Unit.

## Il ciclo di vita dell'incidente

La guida NIST SP 800-61 descrive il ciclo in quattro momenti: **preparazione**; **rilevamento e
analisi**; **contenimento, eradicazione e ripristino**; **attività post-incidente**. La revisione 3
(aprile 2025) lo riallinea alle funzioni del NIST Cybersecurity Framework 2.0 (Govern, Identify,
Protect, Detect, Respond, Recover). La corrispondenza con le nostre unità:

| Momento NIST | Unità |
|--------------|-------|
| Preparazione (Identify, Protect) | CSIRT |
| Rilevamento e analisi (Detect) | SOC |
| Contenimento, eradicazione, ripristino (Respond, Recover) | Support Unit |
| Attività post-incidente, lezioni apprese | Tutte e tre, coordinate dal CSIRT |

## Strumenti open source per ciascuna unità

| Unità | Strumenti |
|-------|-----------|
| SOC | Wazuh (SIEM/XDR), Suricata (IDS), Zeek (analisi di rete), Sysmon, regole Sigma |
| CSIRT | MISP (threat intelligence), OpenVAS/Greenbone (vulnerabilità), benchmark CIS |
| Support Unit | TheHive (gestione dei casi), Velociraptor (analisi forense), backup offline |

## Come lo usiamo in BrokenChain

Nel gioco il Blue ha tre azioni per turno, una per unità; il punteggio finale misura le tre metriche.
Il [report cronologico](../report/index.md) indica, per ogni evento, cosa ha fatto ciascuna unità.

## Fonti

- [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NIST Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework)
- [ENISA, CSIRT e capacità di risposta](https://www.enisa.europa.eu/topics/incident-response)
