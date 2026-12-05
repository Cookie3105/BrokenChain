# Pattern di attacco (CAPEC)

Un **pattern di attacco** descrive il *meccanismo* con cui un attaccante sfrutta una debolezza, in modo
indipendente dal prodotto colpito. "SQL injection" è un pattern; "la falla X nel software Y versione Z"
è una vulnerabilità specifica.

## Tre cataloghi, tre livelli

| Catalogo | Cosa descrive | Esempio |
|----------|---------------|---------|
| **CVE** (Common Vulnerabilities and Exposures) | Una vulnerabilità specifica in un prodotto | CVE-2020-6287, SAP NetWeaver AS Java |
| **CWE** (Common Weakness Enumeration) | Il tipo di errore di progettazione o di codice | CWE-306, Missing Authentication for Critical Function |
| **CAPEC** (Common Attack Pattern Enumeration and Classification) | Il modo in cui l'attaccante sfrutta quel tipo di errore | CAPEC-115, Authentication Bypass |

I tre cataloghi sono mantenuti da MITRE e si collegano tra loro: ogni pattern CAPEC elenca le CWE che
sfrutta, e il National Vulnerability Database (NVD) assegna a ogni CVE una o più CWE e un punteggio CVSS.

## Com'è fatto un pattern CAPEC

I pattern sono organizzati per livello di astrazione: **Meta** (molto generale), **Standard** e
**Detailed** (legato a una tecnologia precisa). Ogni scheda riporta prerequisiti, passi tipici
dell'attacco, competenze richieste, conseguenze e **mitigazioni**: è proprio quest'ultima parte che
alimenta le scelte del CSIRT.

## Esempio: la falla "RECON" di SAP

CVE-2020-6287 (luglio 2020, CVSS 10.0) permetteva a chiunque raggiungesse via rete il componente
*LM Configuration Wizard* di SAP NetWeaver AS Java di creare un utente amministratore **senza
autenticarsi**. La debolezza è CWE-306; il pattern che la sfrutta è CAPEC-115 *Authentication Bypass*;
il comportamento osservabile è ATT&CK T1190 *Exploit Public-Facing Application*.

## Come lo usiamo in BrokenChain

- La falla del gestionale fittizio GestioPro è modellata su RECON: un bypass di autenticazione noto,
  pubblico e mai corretto.
- Ogni fase della [Kill Chain](../kill-chain/index.md) riporta il pattern CAPEC corrispondente, quando
  esiste. Alcune fasi (Comando e controllo) descrivono un canale e non lo sfruttamento di una
  debolezza: lì nessun pattern è indicato, e lo diciamo esplicitamente.
- Le mitigazioni dei pattern sono la base dei controlli di **Prevention**.

## Fonti

- [MITRE CAPEC](https://capec.mitre.org/) e [dati STIX di CAPEC](https://github.com/mitre/cti/tree/master/capec)
- [MITRE CWE](https://cwe.mitre.org/)
- [NVD, CVE-2020-6287](https://nvd.nist.gov/vuln/detail/CVE-2020-6287)
