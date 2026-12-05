# 1. Ricognizione

*Reconnaissance* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Capire chi lavora in Fin-Edu, quali servizi espone e quali fornitori usa.

## Cosa succede nello scenario

Il Red raccoglie gli indirizzi e-mail del personale dal sito pubblico e scansiona il portale e-learning, scoprendo che il portale invita a usare un browser datato e che GestioPro è il fornitore del gestionale.

## Pattern di attacco e tecniche

| Tipo | Riferimento |
|------|-------------|
| Pattern CAPEC | [CAPEC-169](https://capec.mitre.org/data/definitions/169.html) Footprinting |
| Pattern CAPEC | [CAPEC-300](https://capec.mitre.org/data/definitions/300.html) Port Scanning |
| Tecnica ATT&CK | [T1595](https://attack.mitre.org/techniques/T1595/) Active Scanning |
| Tecnica ATT&CK | [T1589](https://attack.mitre.org/techniques/T1589/) Gather Victim Identity Information |
| Tecnica ATT&CK | [T1046](https://attack.mitre.org/techniques/T1046/) Network Service Discovery |

**Strumenti usati in laboratorio:** Nmap, theHarvester, recon-ng.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Rilevamento scansioni** — *Suricata*. Regole che segnalano molte connessioni verso porte diverse dalla stessa sorgente.

### Prevention (CSIRT)

**Riduzione della superficie esposta** — *Firewall, inventario dei servizi*. Esporre solo i servizi necessari; non pubblicare elenchi del personale e dei fornitori.

### Response (Support Unit)

**Blocco e watchlist** — *Firewall, Wazuh*. Bloccare l'IP sorgente e metterlo sotto osservazione per le fasi successive.
