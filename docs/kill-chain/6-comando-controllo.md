# 6. Comando e controllo

*Command and Control* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Guidare da remoto le macchine compromesse senza farsi notare.

## Cosa succede nello scenario

La postazione contatta a intervalli regolari il server del Red via HTTPS, mescolandosi al traffico web normale.

## Pattern di attacco e tecniche

| Tipo | Riferimento |
|------|-------------|
| Pattern CAPEC | Nessun pattern specifico: la fase descrive un canale, non lo sfruttamento di una debolezza |
| Tecnica ATT&CK | [T1071.001](https://attack.mitre.org/techniques/T1071/001/) Application Layer Protocol: Web Protocols |

**Strumenti usati in laboratorio:** Sliver, Metasploit.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Rilevamento del beaconing** — *Zeek, RITA*. Connessioni regolari e ripetute verso lo stesso host esterno sono il segno tipico di un canale C2.

### Prevention (CSIRT)

**Filtro del traffico in uscita** — *Firewall, DNS filtering*. Le postazioni escono solo tramite proxy e verso destinazioni consentite.

### Response (Support Unit)

**Taglio del canale** — *Firewall, DNS sinkhole*. Bloccare dominio e IP del C2 su tutta la rete.
