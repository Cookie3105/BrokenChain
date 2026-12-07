# 4. Sfruttamento

*Exploitation* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Eseguire codice sulla postazione della vittima.

## Cosa succede nello scenario

L'impiegata apre il link: il browser non aggiornato viene sfruttato e il Red ottiene l'esecuzione di codice sulla sua postazione.

## Pattern di attacco

### [CAPEC-98](https://capec.mitre.org/data/definitions/98.html) Phishing

Pattern CAPEC

L'attaccante si finge una fonte affidabile (banca, collega, servizio interno) per indurre la vittima a cliccare un link, aprire un allegato o consegnare credenziali. Colpisce le persone prima della tecnologia.

## Tecniche ATT&CK

### [T1203](https://attack.mitre.org/techniques/T1203/) Exploitation for Client Execution

*Sfruttamento di un programma dell'utente* · Tattica ATT&CK: Execution

L'attaccante sfrutta una vulnerabilità di un programma usato dalla vittima (browser, lettore PDF, suite d'ufficio) per far eseguire il proprio codice. È il passaggio da «la vittima ha aperto il link» a «l'attaccante controlla il PC».

**Vulnerabilità reale:** [CVE-2021-21220](https://nvd.nist.gov/vuln/detail/CVE-2021-21220) (CVSS 8.8). V8 di Google Chrome prima della 89.0.4389.128: una pagina HTML costruita ad arte corrompe la memoria. È nel catalogo CISA KEV ed esiste un modulo Metasploit per riprodurla in laboratorio.

### [T1059](https://attack.mitre.org/techniques/T1059/) Command and Scripting Interpreter

*Interprete di comandi e script* · Tattica ATT&CK: Execution

L'attaccante usa interpreti già presenti nel sistema, come PowerShell, cmd o bash, per lanciare comandi e script. Sono strumenti legittimi, quindi l'attività si confonde con quella degli amministratori.

**Strumenti usati in laboratorio:** Metasploit, DVWA.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Processi anomali** — *Sysmon, Wazuh*

Sysmon registra quali processi vengono avviati e da quale programma; Wazuh correla questi eventi e genera allerte. Un browser che lancia una shell è il segno tipico di uno sfruttamento riuscito.

*Nello scenario.* Alert quando il browser avvia una shell o un interprete di comandi.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect)

### Prevention (CSIRT)

**Patch management** — *Aggiornamenti automatici, OpenVAS*

Consiste nell'installare con regolarità e in tempi brevi gli aggiornamenti di sicurezza di sistemi e applicazioni. Chiude le vulnerabilità note prima che qualcuno le sfrutti.

*Nello scenario.* Il browser aggiornato chiude la vulnerabilità sfruttata: è il controllo che avrebbe fermato tutto all'origine.

*NIST CSF 2.0.* PR.PS Sicurezza delle piattaforme (Protect)

### Response (Support Unit)

**Isolamento dell'host** — *Wazuh active response*

La postazione compromessa viene scollegata dalla rete ma resta accesa, per conservare le prove in memoria. L'attaccante perde il controllo della macchina e non può usarla per raggiungere altri sistemi.

*Nello scenario.* Staccare la postazione dalla rete mantenendo le prove per l'analisi.

*NIST CSF 2.0.* RS.MI Mitigazione dell'incidente (Respond)
