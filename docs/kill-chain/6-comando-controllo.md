# 6. Comando e controllo

*Command and Control* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Guidare da remoto le macchine compromesse senza farsi notare.

## Cosa succede nello scenario

La postazione contatta a intervalli regolari il server del Red via HTTPS, mescolandosi al traffico web normale.

## Pattern di attacco

Nessun pattern CAPEC specifico: la fase descrive un canale di comunicazione, non lo sfruttamento di una debolezza.

## Tecniche ATT&CK

### [T1071.001](https://attack.mitre.org/techniques/T1071/001/) Application Layer Protocol: Web Protocols

*Comunicazione su protocolli web* · Tattica ATT&CK: Command and Control

Il malware riceve ordini e invia risposte al server dell'attaccante tramite HTTP o HTTPS, come la normale navigazione. Il canale di comando si nasconde così nel traffico web di tutti i giorni.

**Strumenti usati in laboratorio:** Sliver, Metasploit.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Rilevamento del beaconing** — *Zeek, RITA*

Zeek registra le connessioni di rete e RITA cerca quelle che si ripetono a intervalli regolari verso lo stesso host esterno. Questa regolarità, detta beaconing, è la firma di un malware che chiede ordini.

*Nello scenario.* Connessioni regolari e ripetute verso lo stesso host esterno sono il segno tipico di un canale C2.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect)

### Prevention (CSIRT)

**Filtro del traffico in uscita** — *Firewall, DNS filtering*

Le postazioni escono verso Internet solo tramite proxy e verso destinazioni consentite, mentre il filtro DNS blocca i domini malevoli. Un malware che non raggiunge il suo server resta senza ordini.

*Nello scenario.* Le postazioni escono solo tramite proxy e verso destinazioni consentite.

*NIST CSF 2.0.* PR.IR Resilienza dell'infrastruttura (Protect)

### Response (Support Unit)

**Taglio del canale** — *Firewall, DNS sinkhole*

Dominio e IP del server di comando vengono bloccati su firewall e DNS di tutta la rete, per esempio con un sinkhole. L'attaccante perde il contatto con tutte le macchine compromesse nello stesso momento.

*Nello scenario.* Bloccare dominio e IP del C2 su tutta la rete.

*NIST CSF 2.0.* RS.MI Mitigazione dell'incidente (Respond)
