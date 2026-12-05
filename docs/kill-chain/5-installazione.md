# 5. Installazione

*Installation* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Restare dentro anche dopo un riavvio e recuperare credenziali utili.

## Cosa succede nello scenario

Il Red crea un'attività pianificata per riaprire la sessione e trova sulla postazione le credenziali che Fin-Edu usa per collegarsi al gestionale di GestioPro.

## Pattern di attacco

### [CAPEC-560](https://capec.mitre.org/data/definitions/560.html) Use of Known Domain Credentials

*Uso di credenziali note* · Pattern CAPEC

L'attaccante usa credenziali valide ottenute in precedenza per autenticarsi come un utente legittimo. Non deve forzare nulla: entra con le chiavi di qualcun altro.

## Tecniche ATT&CK

### [T1053.005](https://attack.mitre.org/techniques/T1053/005/) Scheduled Task/Job: Scheduled Task

*Attività pianificata* · Tattica ATT&CK: Execution, Persistence, Privilege Escalation

L'attaccante crea un'attività pianificata di Windows che riavvia il suo programma all'accensione o a intervalli regolari. Così mantiene l'accesso anche dopo un riavvio o un cambio di utente.

### [T1078](https://attack.mitre.org/techniques/T1078/) Valid Accounts

*Account validi* · Tattica ATT&CK: Initial Access, Persistence, Privilege Escalation, Stealth

L'attaccante entra con credenziali vere rubate a un dipendente o a un fornitore. Per i sistemi è un accesso legittimo, quindi è difficile distinguerlo dal lavoro normale.

**Strumenti usati in laboratorio:** Metasploit (moduli di persistenza).

## Come si spezza la catena in questa fase

### Detection (SOC)

**Nuove attività pianificate** — *Sysmon, Wazuh (integrità dei file)*

Si sorvegliano attività pianificate, servizi e chiavi di avvio, cioè i punti in cui un malware si aggancia per sopravvivere ai riavvii. Il controllo d'integrità dei file segnala modifiche nei percorsi critici.

*Nello scenario.* Alert sulla creazione di attività pianificate e su modifiche a percorsi di avvio.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect)

### Prevention (CSIRT)

**EDR e privilegio minimo** — *EDR, gestore di password, MFA*

Un EDR osserva il comportamento delle postazioni e blocca le azioni tipiche dei malware; il privilegio minimo (RBAC) dà a ogni utente solo i permessi indispensabili. Con password manager e MFA, una credenziale rubata non basta più per entrare.

*Nello scenario.* Nessuna credenziale in chiaro sulle postazioni; MFA sugli accessi al fornitore.

*NIST CSF 2.0.* PR.AA Identità, autenticazione e controllo degli accessi (Protect), PR.PS Sicurezza delle piattaforme (Protect)

### Response (Support Unit)

**Eradicazione** — *Velociraptor*

Con strumenti forensi come Velociraptor si cercano gli stessi artefatti su tutte le macchine e si rimuove ogni forma di persistenza. Le credenziali esposte vengono cambiate, così l'accesso rubato non vale più.

*Nello scenario.* Trovare e rimuovere la persistenza su tutte le postazioni, ruotare le credenziali esposte.

*NIST CSF 2.0.* RS.MI Mitigazione dell'incidente (Respond)
