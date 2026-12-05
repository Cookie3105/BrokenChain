# 5. Installazione

*Installation* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Restare dentro anche dopo un riavvio e recuperare credenziali utili.

## Cosa succede nello scenario

Il Red crea un'attività pianificata per riaprire la sessione e trova sulla postazione le credenziali che Fin-Edu usa per collegarsi al gestionale di GestioPro.

## Pattern di attacco e tecniche

| Tipo | Riferimento |
|------|-------------|
| Pattern CAPEC | [CAPEC-560](https://capec.mitre.org/data/definitions/560.html) Use of Known Domain Credentials |
| Tecnica ATT&CK | [T1053.005](https://attack.mitre.org/techniques/T1053/005/) Scheduled Task/Job: Scheduled Task |
| Tecnica ATT&CK | [T1078](https://attack.mitre.org/techniques/T1078/) Valid Accounts |

**Strumenti usati in laboratorio:** Metasploit (moduli di persistenza).

## Come si spezza la catena in questa fase

### Detection (SOC)

**Nuove attività pianificate** — *Sysmon, Wazuh (integrità dei file)*. Alert sulla creazione di attività pianificate e su modifiche a percorsi di avvio.

### Prevention (CSIRT)

**EDR e privilegio minimo** — *EDR, gestore di password, MFA*. Nessuna credenziale in chiaro sulle postazioni; MFA sugli accessi al fornitore.

### Response (Support Unit)

**Eradicazione** — *Velociraptor*. Trovare e rimuovere la persistenza su tutte le postazioni, ruotare le credenziali esposte.
