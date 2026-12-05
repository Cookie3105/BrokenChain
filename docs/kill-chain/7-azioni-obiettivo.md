# 7. Azioni sull'obiettivo

*Actions on Objectives* · Azienda coinvolta: **PetroNova Refining**

**Obiettivo dell'attaccante.** Risalire la catena di fornitura fino all'impianto di PetroNova e manipolarlo.

## Cosa succede nello scenario

Con le credenziali rubate il Red entra nel gestionale di GestioPro, sfrutta una falla di autenticazione nota e mai corretta, inserisce codice nell'aggiornamento distribuito ai clienti e, dentro PetroNova, altera i valori di un controllore simulato.

## Pattern di attacco e tecniche

| Tipo | Riferimento |
|------|-------------|
| Pattern CAPEC | [CAPEC-115](https://capec.mitre.org/data/definitions/115.html) Authentication Bypass |
| Pattern CAPEC | [CAPEC-186](https://capec.mitre.org/data/definitions/186.html) Malicious Software Update |
| Tecnica ATT&CK | [T1199](https://attack.mitre.org/techniques/T1199/) Trusted Relationship |
| Tecnica ATT&CK | [T1190](https://attack.mitre.org/techniques/T1190/) Exploit Public-Facing Application |
| Tecnica ATT&CK | [T1195.002](https://attack.mitre.org/techniques/T1195/002/) Supply Chain Compromise: Compromise Software Supply Chain |
| Tecnica ATT&CK | [T0831](https://attack.mitre.org/techniques/T0831/) Manipulation of Control (ICS) |
| Tecnica ATT&CK | [T0826](https://attack.mitre.org/techniques/T0826/) Loss of Availability (ICS) |

**Strumenti usati in laboratorio:** Metasploit, Metasploitable 2, ConPot.

## Varianti giocabili

| Obiettivo | Azienda | Tecniche |
|-----------|---------|----------|
| Ransomware con backup cifrato | Fin-Edu Academy | T1486, T1490 |
| Cryptomining silenzioso | Fin-Edu Academy | T1496 |
| Esfiltrazione dati via ERP | GestioPro ERP SpA | T1005, T1041 |

## Come si spezza la catena in questa fase

### Detection (SOC)

**Monitoraggio OT e UEBA** — *Zeek (Modbus), Wazuh*. Alert su comandi di scrittura verso i controllori da host non autorizzati e su accessi anomali del fornitore.

### Prevention (CSIRT)

**Zero Trust e segmentazione IT/OT** — *Modello Purdue, MFA, accessi just-in-time, backup 3-2-1 immutabili*. Il fornitore non ha accesso diretto alla rete OT; gli aggiornamenti sono firmati e verificati.

### Response (Support Unit)

**Ripristino e comunicazione** — *TheHive, backup offline*. Riportare l'impianto in uno stato sicuro, ripristinare da backup puliti, notificare clienti e autorità, raccogliere le lezioni apprese.
