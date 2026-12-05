# 2. Armamento

*Weaponization* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Preparare un payload adatto alla vittima: una pagina che sfrutta il browser obsoleto.

## Cosa succede nello scenario

Il Red prepara una pagina web che sfrutta una vulnerabilità nota del browser datato e un payload che apre una sessione verso il suo server.

## Pattern di attacco e tecniche

| Tipo | Riferimento |
|------|-------------|
| Pattern CAPEC | [CAPEC-542](https://capec.mitre.org/data/definitions/542.html) Targeted Malware |
| Tecnica ATT&CK | [T1587.001](https://attack.mitre.org/techniques/T1587/001/) Develop Capabilities: Malware |
| Tecnica ATT&CK | [T1588](https://attack.mitre.org/techniques/T1588/) Obtain Capabilities |

**Strumenti usati in laboratorio:** msfvenom, Metasploit, Social-Engineer Toolkit.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Threat intelligence** — *MISP*. Condividere e importare indicatori (hash, domini) delle campagne note per riconoscerle subito.

### Prevention (CSIRT)

**Vulnerability management** — *OpenVAS*. Se il browser è aggiornato, il payload preparato non ha più un bersaglio.

### Response (Support Unit)

**Aggiornamento firme** — *Wazuh, Suricata*. Caricare le nuove firme e gli IoC ricevuti nei sistemi di rilevamento.
