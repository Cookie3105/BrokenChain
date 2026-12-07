# Schede di attacchi e difese

Una scheda per ogni tipo di attacco e per ogni difesa che compare nel gioco, in due righe:
cosa fa e perché conta. Le stesse descrizioni appaiono sulle carte del gioco, così chi gioca
e chi legge la documentazione usa le stesse parole.

!!! info "Da dove vengono i dati"
    Tattiche e nomi delle tecniche sono presi dai dati STIX di MITRE ATT&CK (consultati il 2026-12-05).
    Nelle versioni più recenti la tattica TA0005 *Defense Evasion* si chiama **Stealth** ed è affiancata
    dalla nuova tattica *Defense Impairment* (TA0112): per questo T1070 e T1078 riportano «Stealth».

## Tecniche di attacco (MITRE ATT&CK)

### [T1589](https://attack.mitre.org/techniques/T1589/) Gather Victim Identity Information

*Raccolta di informazioni sulle identità* · Tattica ATT&CK: Reconnaissance

L'attaccante raccoglie nomi, ruoli e indirizzi e-mail del personale da fonti pubbliche come siti web, social network e vecchi data breach. È ricognizione passiva: non tocca i sistemi della vittima, quindi il SOC non la vede.

Nel gioco: fase 1 · Ricognizione.

### [T1596](https://attack.mitre.org/techniques/T1596/) Search Open Technical Databases

*Ricerca in database tecnici aperti* · Tattica ATT&CK: Reconnaissance

L'attaccante consulta database pubblici come Shodan, i registri dei certificati e il DNS per scoprire host, servizi e versioni esposti. Anche questa è ricognizione passiva: invisibile al SOC, ma meno precisa di una scansione.

Nel gioco: fase 1 · Ricognizione.

### [T1595](https://attack.mitre.org/techniques/T1595/) Active Scanning

*Scansione attiva* · Tattica ATT&CK: Reconnaissance

L'attaccante interroga direttamente i sistemi della vittima, inviando pacchetti a molti indirizzi e porte, per scoprire quali host sono accesi e cosa espongono. È ricognizione attiva: rapida e precisa, ma produce traffico che un IDS può notare.

Nel gioco: fase 1 · Ricognizione.

### [T1587.001](https://attack.mitre.org/techniques/T1587/001/) Develop Capabilities: Malware

*Sviluppo di malware* · Tattica ATT&CK: Resource Development

L'attaccante scrive o adatta il codice malevolo (payload, dropper, backdoor) su misura per la vittima. Un malware nuovo non ha firme note e sfugge più facilmente agli antivirus.

Nel gioco: fase 2 · Armamento.

### [T1588](https://attack.mitre.org/techniques/T1588/) Obtain Capabilities

*Acquisizione di strumenti* · Tattica ATT&CK: Resource Development

Invece di sviluppare tutto da sé, l'attaccante si procura strumenti già pronti: exploit pubblici, malware acquistati, framework come Metasploit. Riduce tempi e costi della preparazione.

Nel gioco: fase 2 · Armamento.

### [T1566.002](https://attack.mitre.org/techniques/T1566/002/) Phishing: Spearphishing Link

*Spear phishing con link* · Tattica ATT&CK: Initial Access

Un'e-mail scritta per una persona precisa, spesso con un tono urgente che spinge a reagire d'istinto senza ragionare, la convince a cliccare un link verso una pagina dell'attaccante. Non avendo allegati, supera più facilmente i filtri antivirus della posta.

Nel gioco: fase 3 · Consegna.

### [T1189](https://attack.mitre.org/techniques/T1189/) Drive-by Compromise

*Compromissione drive-by* · Tattica ATT&CK: Initial Access

La vittima viene compromessa solo visitando una pagina web che contiene codice malevolo, senza scaricare nulla di proposito. Di solito il codice sfrutta una vulnerabilità del browser o di un suo componente.

Nel gioco: fase 3 · Consegna.

### [T1203](https://attack.mitre.org/techniques/T1203/) Exploitation for Client Execution

*Sfruttamento di un programma dell'utente* · Tattica ATT&CK: Execution

L'attaccante sfrutta una vulnerabilità di un programma usato dalla vittima (browser, lettore PDF, suite d'ufficio) per far eseguire il proprio codice. È il passaggio da «la vittima ha aperto il link» a «l'attaccante controlla il PC».

**Vulnerabilità reale:** [CVE-2021-21220](https://nvd.nist.gov/vuln/detail/CVE-2021-21220) (CVSS 8.8). V8 di Google Chrome prima della 89.0.4389.128: una pagina HTML costruita ad arte corrompe la memoria. È nel catalogo CISA KEV ed esiste un modulo Metasploit per riprodurla in laboratorio.

Nel gioco: fase 4 · Sfruttamento.

### [T1059](https://attack.mitre.org/techniques/T1059/) Command and Scripting Interpreter

*Interprete di comandi e script* · Tattica ATT&CK: Execution

L'attaccante usa interpreti già presenti nel sistema, come PowerShell, cmd o bash, per lanciare comandi e script. Sono strumenti legittimi, quindi l'attività si confonde con quella degli amministratori.

Nel gioco: fase 4 · Sfruttamento.

### [T1053.005](https://attack.mitre.org/techniques/T1053/005/) Scheduled Task/Job: Scheduled Task

*Attività pianificata* · Tattica ATT&CK: Execution, Persistence, Privilege Escalation

L'attaccante crea un'attività pianificata di Windows che riavvia il suo programma all'accensione o a intervalli regolari. Così mantiene l'accesso anche dopo un riavvio o un cambio di utente.

Nel gioco: fase 5 · Installazione.

### [T1078](https://attack.mitre.org/techniques/T1078/) Valid Accounts

*Account validi* · Tattica ATT&CK: Initial Access, Persistence, Privilege Escalation, Stealth

L'attaccante entra con credenziali vere rubate a un dipendente o a un fornitore. Per i sistemi è un accesso legittimo, quindi è difficile distinguerlo dal lavoro normale.

Nel gioco: fase 5 · Installazione.

### [T1071.001](https://attack.mitre.org/techniques/T1071/001/) Application Layer Protocol: Web Protocols

*Comunicazione su protocolli web* · Tattica ATT&CK: Command and Control

Il malware riceve ordini e invia risposte al server dell'attaccante tramite HTTP o HTTPS, come la normale navigazione. Il canale di comando si nasconde così nel traffico web di tutti i giorni.

Nel gioco: fase 6 · Comando e controllo.

### [T1199](https://attack.mitre.org/techniques/T1199/) Trusted Relationship

*Relazione di fiducia* · Tattica ATT&CK: Initial Access

L'attaccante usa l'accesso che un fornitore o un partner ha già verso la vittima, come una VPN o un account di assistenza. Entra dalla porta di servizio invece di forzare quella principale.

Nel gioco: fase 7 · Azioni sull'obiettivo.

### [T1190](https://attack.mitre.org/techniques/T1190/) Exploit Public-Facing Application

*Sfruttamento di un'applicazione esposta* · Tattica ATT&CK: Initial Access

L'attaccante sfrutta una vulnerabilità di un'applicazione raggiungibile da Internet, come un portale o un gestionale web, per entrare nel sistema. Nello scenario è un bypass di autenticazione noto e mai corretto.

**Vulnerabilità reale:** [CVE-2020-6287](https://nvd.nist.gov/vuln/detail/CVE-2020-6287) (CVSS 10.0). «RECON», SAP NetWeaver AS Java: la procedura guidata LM Configuration Wizard non chiede l'autenticazione e permette di creare un amministratore. È il parallelo reale della falla del gestionale di GestioPro.

Nel gioco: fase 7 · Azioni sull'obiettivo, missione «Esfiltrazione dati via ERP».

### [T1195.002](https://attack.mitre.org/techniques/T1195/002/) Supply Chain Compromise: Compromise Software Supply Chain

*Compromissione della supply chain del software* · Tattica ATT&CK: Initial Access

L'attaccante modifica un software prima che arrivi ai clienti, per esempio inserendo codice in un aggiornamento ufficiale. I clienti installano il malware fidandosi del fornitore, come nel caso SolarWinds.

Nel gioco: fase 7 · Azioni sull'obiettivo, missione «Impatto sull'impianto di PetroNova».

### [T0831](https://attack.mitre.org/techniques/T0831/) Manipulation of Control

*Manipolazione del controllo* · Tattica ATT&CK: Impact (ICS)

L'attaccante invia comandi o valori non autorizzati ai controllori industriali e cambia il comportamento fisico dell'impianto, per esempio una valvola o una temperatura. Le conseguenze possono toccare la sicurezza delle persone.

Nel gioco: fase 7 · Azioni sull'obiettivo, missione «Impatto sull'impianto di PetroNova».

### [T0826](https://attack.mitre.org/techniques/T0826/) Loss of Availability

*Perdita di disponibilità* · Tattica ATT&CK: Impact (ICS)

L'attacco ferma o rende inutilizzabile il processo industriale e costringe a interrompere la produzione. Anche senza danni fisici, un impianto fermo costa moltissimo.

Nel gioco: fase 7 · Azioni sull'obiettivo.

### [T1005](https://attack.mitre.org/techniques/T1005/) Data from Local System

*Dati dal sistema locale* · Tattica ATT&CK: Collection

L'attaccante cerca e raccoglie file e database presenti sui sistemi compromessi, come anagrafiche clienti e documenti contabili. È la preparazione al furto vero e proprio.

Nel gioco: variante «Esfiltrazione dati via ERP».

### [T1041](https://attack.mitre.org/techniques/T1041/) Exfiltration Over C2 Channel

*Esfiltrazione sul canale di comando* · Tattica ATT&CK: Exfiltration

I dati rubati escono dalla rete attraverso lo stesso canale usato per comandare il malware. Non serve aprire nuove connessioni, quindi il furto si mescola al traffico già presente.

Nel gioco: variante «Esfiltrazione dati via ERP», missione «Esfiltrazione dati via ERP».

### [T1490](https://attack.mitre.org/techniques/T1490/) Inhibit System Recovery

*Blocco del ripristino* · Tattica ATT&CK: Impact

Prima di colpire, l'attaccante cancella o rende inutilizzabili backup, copie shadow e punti di ripristino. Così la vittima non può recuperare i dati da sola ed è spinta a pagare.

Nel gioco: variante «Ransomware con backup cifrato», missione «Ransomware con backup cifrato».

### [T1486](https://attack.mitre.org/techniques/T1486/) Data Encrypted for Impact

*Cifratura dei dati* · Tattica ATT&CK: Impact

È il cuore del ransomware: i file vengono cifrati, la chiave resta all'attaccante e viene chiesto un riscatto. Senza backup puliti e separati dalla rete, i dati sono persi.

Nel gioco: variante «Ransomware con backup cifrato», missione «Ransomware con backup cifrato».

### [T1496](https://attack.mitre.org/techniques/T1496/) Resource Hijacking

*Dirottamento delle risorse* · Tattica ATT&CK: Impact

L'attaccante usa di nascosto CPU, memoria o banda della vittima per i propri scopi, di solito per minare criptovaluta. Non ruba dati, ma rallenta i sistemi e fa salire i costi.

Nel gioco: variante «Cryptomining silenzioso», missione «Cryptomining silenzioso».

### [T1070](https://attack.mitre.org/techniques/T1070/) Indicator Removal

*Rimozione delle tracce* · Tattica ATT&CK: Stealth

L'attaccante cancella o altera log, file temporanei e altre tracce lasciate dalle sue azioni. Rende più difficile per il SOC accorgersi dell'intrusione e ricostruire l'accaduto.

Nel gioco: azione speciale «Cancella le tracce».

## Pattern di attacco (CAPEC)

### [CAPEC-169](https://capec.mitre.org/data/definitions/169.html) Footprinting

*Profilazione del bersaglio* · Pattern CAPEC

L'attaccante raccoglie in modo sistematico informazioni su un'organizzazione (reti, sistemi, persone, fornitori) per costruirne un profilo. È la base su cui pianifica tutte le fasi successive.

Nel gioco: fase 1.

### [CAPEC-300](https://capec.mitre.org/data/definitions/300.html) Port Scanning

*Scansione delle porte* · Pattern CAPEC

L'attaccante invia richieste alle porte di un host per capire quali sono aperte e quali servizi rispondono. Ogni porta aperta è una possibile via d'ingresso.

Nel gioco: fase 1.

### [CAPEC-542](https://capec.mitre.org/data/definitions/542.html) Targeted Malware

*Malware mirato* · Pattern CAPEC

Malware costruito per una vittima specifica, sfruttando ciò che si è scoperto nella ricognizione (software, versioni, abitudini). Proprio perché è unico, è difficile da riconoscere con le firme.

Nel gioco: fase 2.

### [CAPEC-98](https://capec.mitre.org/data/definitions/98.html) Phishing

Pattern CAPEC

L'attaccante si finge una fonte affidabile (banca, collega, servizio interno) per indurre la vittima a cliccare un link, aprire un allegato o consegnare credenziali. Colpisce le persone prima della tecnologia.

Nel gioco: fase 3, fase 4.

### [CAPEC-163](https://capec.mitre.org/data/definitions/163.html) Spear Phishing

*Spear phishing* · Pattern CAPEC

Variante mirata del phishing: il messaggio usa nome, ruolo e contesto reale della vittima e spesso fa leva sull'urgenza. È molto più credibile di un'e-mail di massa e quindi più efficace.

Nel gioco: fase 3.

### [CAPEC-560](https://capec.mitre.org/data/definitions/560.html) Use of Known Domain Credentials

*Uso di credenziali note* · Pattern CAPEC

L'attaccante usa credenziali valide ottenute in precedenza per autenticarsi come un utente legittimo. Non deve forzare nulla: entra con le chiavi di qualcun altro.

Nel gioco: fase 5.

### [CAPEC-115](https://capec.mitre.org/data/definitions/115.html) Authentication Bypass

*Aggiramento dell'autenticazione* · Pattern CAPEC

L'attaccante raggiunge funzioni protette senza superare davvero il login, sfruttando un difetto nella logica o nell'implementazione dell'autenticazione. Nello scenario è la falla mai corretta del gestionale di GestioPro.

Nel gioco: fase 7.

### [CAPEC-186](https://capec.mitre.org/data/definitions/186.html) Malicious Software Update

*Aggiornamento software malevolo* · Pattern CAPEC

L'attaccante fa arrivare codice malevolo attraverso il meccanismo di aggiornamento di un software legittimo. La vittima lo installa perché si fida del fornitore e del suo canale di distribuzione.

Nel gioco: fase 7.

## Mosse speciali del Red

### Cancella le tracce (T1070)

L'attaccante cancella o altera log, file temporanei e altre tracce lasciate dalle sue azioni. Rende più difficile per il SOC accorgersi dell'intrusione e ricostruire l'accaduto. Nel gioco toglie al Blue l'ultima allerta confermata non ancora gestita;
si può usare 2 volte per partita.

### Resta fermo

Il Red non agisce per un turno: non avanza lungo la catena ma non fa rumore. Serve ad aspettare che scada un controllo del CSIRT o che la Support Unit si sia già mossa.

## Difese (Blue Team)

### Detection · SOC

Il Security Operations Center sorveglia l'infrastruttura senza interruzioni: raccoglie log ed eventi in un SIEM, li correla e decide quali sono veri attacchi. Il suo valore si misura in quanto presto se ne accorge (MTTD).

Funzioni del NIST CSF 2.0 coperte: Detect.

#### Fase 1 · Rilevamento scansioni

*Suricata*

Un IDS di rete come Suricata confronta il traffico con regole e soglie e segnala chi contatta molte porte o molti host in poco tempo. Trasforma la ricognizione, di solito silenziosa, in un'allerta.

*Nello scenario.* Regole che segnalano molte connessioni verso porte diverse dalla stessa sorgente.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect)

#### Fase 2 · Threat intelligence

*MISP*

Le organizzazioni condividono gli indicatori di compromissione (hash di malware, domini, IP) delle campagne note su piattaforme come MISP. Importandoli si riconosce un attacco già visto altrove prima che colpisca.

*Nello scenario.* Condividere e importare indicatori (hash, domini) delle campagne note per riconoscerle subito.

*NIST CSF 2.0.* DE.AE Analisi degli eventi avversi (Detect)

#### Fase 3 · Analisi delle e-mail

*Wazuh, log del mail server*

Il SOC analizza i log del server di posta cercando mittenti che imitano domini interni, link verso domini appena registrati e invii anomali. Così il phishing viene notato anche quando supera i filtri.

*Nello scenario.* Alert su mittenti simili a domini interni e su link verso domini appena registrati.

*NIST CSF 2.0.* DE.AE Analisi degli eventi avversi (Detect)

#### Fase 4 · Processi anomali

*Sysmon, Wazuh*

Sysmon registra quali processi vengono avviati e da quale programma; Wazuh correla questi eventi e genera allerte. Un browser che lancia una shell è il segno tipico di uno sfruttamento riuscito.

*Nello scenario.* Alert quando il browser avvia una shell o un interprete di comandi.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect)

#### Fase 5 · Nuove attività pianificate

*Sysmon, Wazuh (integrità dei file)*

Si sorvegliano attività pianificate, servizi e chiavi di avvio, cioè i punti in cui un malware si aggancia per sopravvivere ai riavvii. Il controllo d'integrità dei file segnala modifiche nei percorsi critici.

*Nello scenario.* Alert sulla creazione di attività pianificate e su modifiche a percorsi di avvio.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect)

#### Fase 6 · Rilevamento del beaconing

*Zeek, RITA*

Zeek registra le connessioni di rete e RITA cerca quelle che si ripetono a intervalli regolari verso lo stesso host esterno. Questa regolarità, detta beaconing, è la firma di un malware che chiede ordini.

*Nello scenario.* Connessioni regolari e ripetute verso lo stesso host esterno sono il segno tipico di un canale C2.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect)

#### Fase 7 · Monitoraggio OT e UEBA

*Zeek (Modbus), Wazuh*

Si analizza il traffico industriale (per esempio Modbus) per trovare comandi di scrittura verso i controllori da host non autorizzati. L'UEBA confronta il comportamento di utenti e fornitori con le loro abitudini e segnala gli accessi anomali.

*Nello scenario.* Alert su comandi di scrittura verso i controllori da host non autorizzati e su accessi anomali del fornitore.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect), DE.AE Analisi degli eventi avversi (Detect)

### Prevention · CSIRT

Nel caso di studio il CSIRT è l'unità che mette in campo i controlli preventivi: patch, configurazioni sicure, filtri, formazione. Ogni controllo attivo su una fase rende più difficile all'attaccante superarla.

Funzioni del NIST CSF 2.0 coperte: Govern, Identify, Protect.

#### Fase 1 · Riduzione della superficie esposta

*Firewall, inventario dei servizi*

Meno servizi e informazioni sono visibili dall'esterno, meno appigli trova l'attaccante. Si chiudono le porte inutili, si tiene un inventario dei servizi e si evita di pubblicare dati sul personale.

*Nello scenario.* Esporre solo i servizi necessari; non pubblicare elenchi del personale e dei fornitori.

*NIST CSF 2.0.* ID.AM Gestione degli asset (Identify), PR.PS Sicurezza delle piattaforme (Protect)

#### Fase 2 · Vulnerability management

*OpenVAS*

È il ciclo continuo di scansione, classificazione e correzione delle vulnerabilità dei sistemi. Se il software bersaglio è aggiornato, l'arma preparata dall'attaccante non trova più nulla da sfruttare.

*Nello scenario.* Se il browser è aggiornato, il payload preparato non ha più un bersaglio.

*NIST CSF 2.0.* ID.RA Valutazione del rischio (Identify)

#### Fase 3 · Filtro e autenticazione della posta

*SPF, DKIM, DMARC, awareness*

SPF, DKIM e DMARC permettono al server di posta di verificare che un'e-mail arrivi davvero dal dominio dichiarato e di scartare i falsi. La formazione insegna a fermarsi davanti a un messaggio urgente e a verificarlo, invece di reagire d'istinto.

*Nello scenario.* Rifiutare le e-mail che falsificano il dominio e formare il personale a riconoscerle.

*NIST CSF 2.0.* PR.PS Sicurezza delle piattaforme (Protect), PR.AT Consapevolezza e formazione (Protect)

#### Fase 4 · Patch management

*Aggiornamenti automatici, OpenVAS*

Consiste nell'installare con regolarità e in tempi brevi gli aggiornamenti di sicurezza di sistemi e applicazioni. Chiude le vulnerabilità note prima che qualcuno le sfrutti.

*Nello scenario.* Il browser aggiornato chiude la vulnerabilità sfruttata: è il controllo che avrebbe fermato tutto all'origine.

*NIST CSF 2.0.* PR.PS Sicurezza delle piattaforme (Protect)

#### Fase 5 · EDR e privilegio minimo

*EDR, gestore di password, MFA*

Un EDR osserva il comportamento delle postazioni e blocca le azioni tipiche dei malware; il privilegio minimo (RBAC) dà a ogni utente solo i permessi indispensabili. Con password manager e MFA, una credenziale rubata non basta più per entrare.

*Nello scenario.* Nessuna credenziale in chiaro sulle postazioni; MFA sugli accessi al fornitore.

*NIST CSF 2.0.* PR.AA Identità, autenticazione e controllo degli accessi (Protect), PR.PS Sicurezza delle piattaforme (Protect)

#### Fase 6 · Filtro del traffico in uscita

*Firewall, DNS filtering*

Le postazioni escono verso Internet solo tramite proxy e verso destinazioni consentite, mentre il filtro DNS blocca i domini malevoli. Un malware che non raggiunge il suo server resta senza ordini.

*Nello scenario.* Le postazioni escono solo tramite proxy e verso destinazioni consentite.

*NIST CSF 2.0.* PR.IR Resilienza dell'infrastruttura (Protect)

#### Fase 7 · Zero Trust e segmentazione IT/OT

*Modello Purdue, MFA, accessi just-in-time, valutazione dei fornitori, backup 3-2-1 immutabili*

Zero Trust significa non fidarsi di un accesso solo perché arriva da un fornitore o dalla rete interna: ogni richiesta viene verificata. I fornitori vengono valutati e ricevono solo gli accessi indispensabili, la rete dell'impianto è separata da quella d'ufficio secondo il modello Purdue, gli aggiornamenti sono firmati e i backup restano offline.

*Nello scenario.* Il fornitore non ha accesso diretto alla rete OT; gli aggiornamenti sono firmati e verificati.

*NIST CSF 2.0.* GV.SC Gestione del rischio della supply chain (Govern), PR.AA Identità, autenticazione e controllo degli accessi (Protect), PR.IR Resilienza dell'infrastruttura (Protect)

### Response · Support Unit

La Support Unit interviene quando l'attacco è in corso: contiene la minaccia, elimina la presenza dell'attaccante, ripristina i sistemi e comunica con clienti e autorità. Segue il ciclo di gestione degli incidenti della NIST SP 800-61.

Funzioni del NIST CSF 2.0 coperte: Respond, Recover.

#### Fase 1 · Blocco e watchlist

*Firewall, Wazuh*

L'indirizzo che ha eseguito la scansione viene bloccato sul firewall e inserito in una lista di osservazione. Se ricompare nelle fasi successive, il SOC lo riconosce subito.

*Nello scenario.* Bloccare l'IP sorgente e metterlo sotto osservazione per le fasi successive.

*NIST CSF 2.0.* RS.MI Mitigazione dell'incidente (Respond)

#### Fase 2 · Aggiornamento firme

*Wazuh, Suricata*

Gli indicatori ricevuti diventano nuove regole per IDS e SIEM, così il prossimo tentativo viene riconosciuto in automatico. È il modo in cui la difesa impara dalle informazioni raccolte.

*Nello scenario.* Caricare le nuove firme e gli IoC ricevuti nei sistemi di rilevamento.

*NIST CSF 2.0.* ID.IM Miglioramento (Identify)

#### Fase 3 · Quarantena

*Mail server, TheHive*

L'e-mail malevola viene tolta da tutte le caselle che l'hanno ricevuta e chi l'ha aperta viene avvisato. Si apre un caso che segue l'incidente fino alla chiusura.

*Nello scenario.* Rimuovere l'e-mail da tutte le caselle, avvisare chi l'ha ricevuta, aprire un caso.

*NIST CSF 2.0.* RS.MI Mitigazione dell'incidente (Respond)

#### Fase 4 · Isolamento dell'host

*Wazuh active response*

La postazione compromessa viene scollegata dalla rete ma resta accesa, per conservare le prove in memoria. L'attaccante perde il controllo della macchina e non può usarla per raggiungere altri sistemi.

*Nello scenario.* Staccare la postazione dalla rete mantenendo le prove per l'analisi.

*NIST CSF 2.0.* RS.MI Mitigazione dell'incidente (Respond)

#### Fase 5 · Eradicazione

*Velociraptor*

Con strumenti forensi come Velociraptor si cercano gli stessi artefatti su tutte le macchine e si rimuove ogni forma di persistenza. Le credenziali esposte vengono cambiate, così l'accesso rubato non vale più.

*Nello scenario.* Trovare e rimuovere la persistenza su tutte le postazioni, ruotare le credenziali esposte.

*NIST CSF 2.0.* RS.MI Mitigazione dell'incidente (Respond)

#### Fase 6 · Taglio del canale

*Firewall, DNS sinkhole*

Dominio e IP del server di comando vengono bloccati su firewall e DNS di tutta la rete, per esempio con un sinkhole. L'attaccante perde il contatto con tutte le macchine compromesse nello stesso momento.

*Nello scenario.* Bloccare dominio e IP del C2 su tutta la rete.

*NIST CSF 2.0.* RS.MI Mitigazione dell'incidente (Respond)

#### Fase 7 · Ripristino e comunicazione

*TheHive, backup offline, notifiche NIS2 e GDPR*

Si riporta l'impianto in uno stato sicuro, si ripristinano i sistemi da backup puliti e si raccolgono le lezioni apprese. PetroNova è un soggetto NIS2: invia a CSIRT Italia il pre-allarme entro 24 ore, la notifica entro 72 ore e la relazione finale entro un mese; se sono coinvolti dati personali avvisa anche il Garante entro 72 ore (GDPR).

*Nello scenario.* Riportare l'impianto in uno stato sicuro, ripristinare da backup puliti, notificare clienti e autorità, raccogliere le lezioni apprese.

*NIST CSF 2.0.* RC.RP Esecuzione del piano di ripristino (Recover), RS.CO Segnalazione e comunicazione (Respond), RC.CO Comunicazione del ripristino (Recover)
