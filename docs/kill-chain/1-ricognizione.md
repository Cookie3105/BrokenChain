# 1. Ricognizione

*Reconnaissance* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Capire chi lavora in Fin-Edu, quali servizi espone e quali fornitori usa.

## Cosa succede nello scenario

Il Red raccoglie gli indirizzi e-mail del personale dal sito pubblico e consulta database aperti come Shodan senza toccare i sistemi di Fin-Edu (ricognizione passiva); per fare prima può anche scansionare il portale e-learning (ricognizione attiva). Scopre che il portale invita a usare un browser datato e che GestioPro è il fornitore del gestionale.

## Pattern di attacco

### [CAPEC-169](https://capec.mitre.org/data/definitions/169.html) Footprinting

*Profilazione del bersaglio* · Pattern CAPEC

L'attaccante raccoglie in modo sistematico informazioni su un'organizzazione (reti, sistemi, persone, fornitori) per costruirne un profilo. È la base su cui pianifica tutte le fasi successive.

### [CAPEC-300](https://capec.mitre.org/data/definitions/300.html) Port Scanning

*Scansione delle porte* · Pattern CAPEC

L'attaccante invia richieste alle porte di un host per capire quali sono aperte e quali servizi rispondono. Ogni porta aperta è una possibile via d'ingresso.

## Tecniche ATT&CK

### [T1589](https://attack.mitre.org/techniques/T1589/) Gather Victim Identity Information

*Raccolta di informazioni sulle identità* · Tattica ATT&CK: Reconnaissance

L'attaccante raccoglie nomi, ruoli e indirizzi e-mail del personale da fonti pubbliche come siti web, social network e vecchi data breach. È ricognizione passiva: non tocca i sistemi della vittima, quindi il SOC non la vede.

!!! note "Ricognizione passiva"
    Legge solo fonti pubbliche: non tocca i sistemi della vittima, quindi il SOC non può vederla.
    Nel gioco ha rumore zero ma riesce solo in parte dei tentativi; la ostacola solo ridurre le informazioni esposte.

### [T1596](https://attack.mitre.org/techniques/T1596/) Search Open Technical Databases

*Ricerca in database tecnici aperti* · Tattica ATT&CK: Reconnaissance

L'attaccante consulta database pubblici come Shodan, i registri dei certificati e il DNS per scoprire host, servizi e versioni esposti. Anche questa è ricognizione passiva: invisibile al SOC, ma meno precisa di una scansione.

!!! note "Ricognizione passiva"
    Legge solo fonti pubbliche: non tocca i sistemi della vittima, quindi il SOC non può vederla.
    Nel gioco ha rumore zero ma riesce solo in parte dei tentativi; la ostacola solo ridurre le informazioni esposte.

### [T1595](https://attack.mitre.org/techniques/T1595/) Active Scanning

*Scansione attiva* · Tattica ATT&CK: Reconnaissance

L'attaccante interroga direttamente i sistemi della vittima, inviando pacchetti a molti indirizzi e porte, per scoprire quali host sono accesi e cosa espongono. È ricognizione attiva: rapida e precisa, ma produce traffico che un IDS può notare.

**Strumenti usati in laboratorio:** theHarvester, recon-ng, Shodan, Nmap.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Rilevamento scansioni** — *Suricata*

Un IDS di rete come Suricata confronta il traffico con regole e soglie e segnala chi contatta molte porte o molti host in poco tempo. Trasforma la ricognizione, di solito silenziosa, in un'allerta.

*Nello scenario.* Regole che segnalano molte connessioni verso porte diverse dalla stessa sorgente.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect)

### Prevention (CSIRT)

**Riduzione della superficie esposta** — *Firewall, inventario dei servizi*

Meno servizi e informazioni sono visibili dall'esterno, meno appigli trova l'attaccante. Si chiudono le porte inutili, si tiene un inventario dei servizi e si evita di pubblicare dati sul personale.

*Nello scenario.* Esporre solo i servizi necessari; non pubblicare elenchi del personale e dei fornitori.

*NIST CSF 2.0.* ID.AM Gestione degli asset (Identify), PR.PS Sicurezza delle piattaforme (Protect)

### Response (Support Unit)

**Blocco e watchlist** — *Firewall, Wazuh*

L'indirizzo che ha eseguito la scansione viene bloccato sul firewall e inserito in una lista di osservazione. Se ricompare nelle fasi successive, il SOC lo riconosce subito.

*Nello scenario.* Bloccare l'IP sorgente e metterlo sotto osservazione per le fasi successive.

*NIST CSF 2.0.* RS.MI Mitigazione dell'incidente (Respond)
