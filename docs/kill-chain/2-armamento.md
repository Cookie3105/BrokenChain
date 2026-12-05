# 2. Armamento

*Weaponization* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Preparare un payload adatto alla vittima: una pagina che sfrutta il browser obsoleto.

## Cosa succede nello scenario

Il Red prepara una pagina web che sfrutta una vulnerabilità nota del browser datato e un payload che apre una sessione verso il suo server.

## Pattern di attacco

### [CAPEC-542](https://capec.mitre.org/data/definitions/542.html) Targeted Malware

*Malware mirato* · Pattern CAPEC

Malware costruito per una vittima specifica, sfruttando ciò che si è scoperto nella ricognizione (software, versioni, abitudini). Proprio perché è unico, è difficile da riconoscere con le firme.

## Tecniche ATT&CK

### [T1587.001](https://attack.mitre.org/techniques/T1587/001/) Develop Capabilities: Malware

*Sviluppo di malware* · Tattica ATT&CK: Resource Development

L'attaccante scrive o adatta il codice malevolo (payload, dropper, backdoor) su misura per la vittima. Un malware nuovo non ha firme note e sfugge più facilmente agli antivirus.

### [T1588](https://attack.mitre.org/techniques/T1588/) Obtain Capabilities

*Acquisizione di strumenti* · Tattica ATT&CK: Resource Development

Invece di sviluppare tutto da sé, l'attaccante si procura strumenti già pronti: exploit pubblici, malware acquistati, framework come Metasploit. Riduce tempi e costi della preparazione.

**Strumenti usati in laboratorio:** msfvenom, Metasploit, Social-Engineer Toolkit.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Threat intelligence** — *MISP*

Le organizzazioni condividono gli indicatori di compromissione (hash di malware, domini, IP) delle campagne note su piattaforme come MISP. Importandoli si riconosce un attacco già visto altrove prima che colpisca.

*Nello scenario.* Condividere e importare indicatori (hash, domini) delle campagne note per riconoscerle subito.

*NIST CSF 2.0.* DE.AE Analisi degli eventi avversi (Detect)

### Prevention (CSIRT)

**Vulnerability management** — *OpenVAS*

È il ciclo continuo di scansione, classificazione e correzione delle vulnerabilità dei sistemi. Se il software bersaglio è aggiornato, l'arma preparata dall'attaccante non trova più nulla da sfruttare.

*Nello scenario.* Se il browser è aggiornato, il payload preparato non ha più un bersaglio.

*NIST CSF 2.0.* ID.RA Valutazione del rischio (Identify)

### Response (Support Unit)

**Aggiornamento firme** — *Wazuh, Suricata*

Gli indicatori ricevuti diventano nuove regole per IDS e SIEM, così il prossimo tentativo viene riconosciuto in automatico. È il modo in cui la difesa impara dalle informazioni raccolte.

*Nello scenario.* Caricare le nuove firme e gli IoC ricevuti nei sistemi di rilevamento.

*NIST CSF 2.0.* ID.IM Miglioramento (Identify)
