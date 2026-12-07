# 7. Azioni sull'obiettivo

*Actions on Objectives* · Azienda coinvolta: **PetroNova Refining**

**Obiettivo dell'attaccante.** Risalire la catena di fornitura fino all'impianto di PetroNova e manipolarlo.

## Cosa succede nello scenario

Con le credenziali rubate il Red entra nel gestionale di GestioPro, sfrutta una falla di autenticazione nota e mai corretta, inserisce codice nell'aggiornamento distribuito ai clienti e, dentro PetroNova, altera i valori di un controllore simulato.

## Pattern di attacco

### [CAPEC-115](https://capec.mitre.org/data/definitions/115.html) Authentication Bypass

*Aggiramento dell'autenticazione* · Pattern CAPEC

L'attaccante raggiunge funzioni protette senza superare davvero il login, sfruttando un difetto nella logica o nell'implementazione dell'autenticazione. Nello scenario è la falla mai corretta del gestionale di GestioPro.

### [CAPEC-186](https://capec.mitre.org/data/definitions/186.html) Malicious Software Update

*Aggiornamento software malevolo* · Pattern CAPEC

L'attaccante fa arrivare codice malevolo attraverso il meccanismo di aggiornamento di un software legittimo. La vittima lo installa perché si fida del fornitore e del suo canale di distribuzione.

## Tecniche ATT&CK

### [T1199](https://attack.mitre.org/techniques/T1199/) Trusted Relationship

*Relazione di fiducia* · Tattica ATT&CK: Initial Access

L'attaccante usa l'accesso che un fornitore o un partner ha già verso la vittima, come una VPN o un account di assistenza. Entra dalla porta di servizio invece di forzare quella principale.

### [T1190](https://attack.mitre.org/techniques/T1190/) Exploit Public-Facing Application

*Sfruttamento di un'applicazione esposta* · Tattica ATT&CK: Initial Access

L'attaccante sfrutta una vulnerabilità di un'applicazione raggiungibile da Internet, come un portale o un gestionale web, per entrare nel sistema. Nello scenario è un bypass di autenticazione noto e mai corretto.

**Vulnerabilità reale:** [CVE-2020-6287](https://nvd.nist.gov/vuln/detail/CVE-2020-6287) (CVSS 10.0). «RECON», SAP NetWeaver AS Java: la procedura guidata LM Configuration Wizard non chiede l'autenticazione e permette di creare un amministratore. È il parallelo reale della falla del gestionale di GestioPro.

### [T1195.002](https://attack.mitre.org/techniques/T1195/002/) Supply Chain Compromise: Compromise Software Supply Chain

*Compromissione della supply chain del software* · Tattica ATT&CK: Initial Access

L'attaccante modifica un software prima che arrivi ai clienti, per esempio inserendo codice in un aggiornamento ufficiale. I clienti installano il malware fidandosi del fornitore, come nel caso SolarWinds.

### [T0831](https://attack.mitre.org/techniques/T0831/) Manipulation of Control

*Manipolazione del controllo* · Tattica ATT&CK: Impact (ICS)

L'attaccante invia comandi o valori non autorizzati ai controllori industriali e cambia il comportamento fisico dell'impianto, per esempio una valvola o una temperatura. Le conseguenze possono toccare la sicurezza delle persone.

### [T0826](https://attack.mitre.org/techniques/T0826/) Loss of Availability

*Perdita di disponibilità* · Tattica ATT&CK: Impact (ICS)

L'attacco ferma o rende inutilizzabile il processo industriale e costringe a interrompere la produzione. Anche senza danni fisici, un impianto fermo costa moltissimo.

**Strumenti usati in laboratorio:** Metasploit, Metasploitable 2, ConPot.

## Varianti giocabili

| Obiettivo | Azienda | Tecniche |
|-----------|---------|----------|
| Ransomware con backup cifrato | Fin-Edu Academy | T1486 Cifratura dei dati, T1490 Blocco del ripristino |
| Cryptomining silenzioso | Fin-Edu Academy | T1496 Dirottamento delle risorse |
| Esfiltrazione dati via ERP | GestioPro ERP SpA | T1005 Dati dal sistema locale, T1041 Esfiltrazione sul canale di comando |

Le descrizioni di queste tecniche sono nelle [schede di attacchi e difese](glossario.md).

## Come si spezza la catena in questa fase

### Detection (SOC)

**Monitoraggio OT e UEBA** — *Zeek (Modbus), Wazuh*

Si analizza il traffico industriale (per esempio Modbus) per trovare comandi di scrittura verso i controllori da host non autorizzati. L'UEBA confronta il comportamento di utenti e fornitori con le loro abitudini e segnala gli accessi anomali.

*Nello scenario.* Alert su comandi di scrittura verso i controllori da host non autorizzati e su accessi anomali del fornitore.

*NIST CSF 2.0.* DE.CM Monitoraggio continuo (Detect), DE.AE Analisi degli eventi avversi (Detect)

### Prevention (CSIRT)

**Zero Trust e segmentazione IT/OT** — *Modello Purdue, MFA, accessi just-in-time, valutazione dei fornitori, backup 3-2-1 immutabili*

Zero Trust significa non fidarsi di un accesso solo perché arriva da un fornitore o dalla rete interna: ogni richiesta viene verificata. I fornitori vengono valutati e ricevono solo gli accessi indispensabili, la rete dell'impianto è separata da quella d'ufficio secondo il modello Purdue, gli aggiornamenti sono firmati e i backup restano offline.

*Nello scenario.* Il fornitore non ha accesso diretto alla rete OT; gli aggiornamenti sono firmati e verificati.

*NIST CSF 2.0.* GV.SC Gestione del rischio della supply chain (Govern), PR.AA Identità, autenticazione e controllo degli accessi (Protect), PR.IR Resilienza dell'infrastruttura (Protect)

### Response (Support Unit)

**Ripristino e comunicazione** — *TheHive, backup offline, notifiche NIS2 e GDPR*

Si riporta l'impianto in uno stato sicuro, si ripristinano i sistemi da backup puliti e si raccolgono le lezioni apprese. PetroNova è un soggetto NIS2: invia a CSIRT Italia il pre-allarme entro 24 ore, la notifica entro 72 ore e la relazione finale entro un mese; se sono coinvolti dati personali avvisa anche il Garante entro 72 ore (GDPR).

*Nello scenario.* Riportare l'impianto in uno stato sicuro, ripristinare da backup puliti, notificare clienti e autorità, raccogliere le lezioni apprese.

*NIST CSF 2.0.* RC.RP Esecuzione del piano di ripristino (Recover), RS.CO Segnalazione e comunicazione (Respond), RC.CO Comunicazione del ripristino (Recover)
