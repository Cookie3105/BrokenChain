# 4. Sfruttamento

*Exploitation* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Eseguire codice sulla postazione della vittima.

## Cosa succede nello scenario

L'impiegata apre il link: il browser non aggiornato viene sfruttato e il Red ottiene l'esecuzione di codice sulla sua postazione.

## Pattern di attacco e tecniche

| Tipo | Riferimento |
|------|-------------|
| Pattern CAPEC | [CAPEC-98](https://capec.mitre.org/data/definitions/98.html) Phishing |
| Tecnica ATT&CK | [T1203](https://attack.mitre.org/techniques/T1203/) Exploitation for Client Execution |
| Tecnica ATT&CK | [T1059](https://attack.mitre.org/techniques/T1059/) Command and Scripting Interpreter |

**Strumenti usati in laboratorio:** Metasploit, DVWA.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Processi anomali** — *Sysmon, Wazuh*. Alert quando il browser avvia una shell o un interprete di comandi.

### Prevention (CSIRT)

**Patch management** — *Aggiornamenti automatici, OpenVAS*. Il browser aggiornato chiude la vulnerabilità sfruttata: è il controllo che avrebbe fermato tutto all'origine.

### Response (Support Unit)

**Isolamento dell'host** — *Wazuh active response*. Staccare la postazione dalla rete mantenendo le prove per l'analisi.
