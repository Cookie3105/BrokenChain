# Progetto del laboratorio e dei tre vettori d'ingresso

Decisioni prese il 7 dicembre 2026 con un questionario di progetto. Le voci **[default]** sono scelte
proposte e non ancora discusse: si possono cambiare.

## 1. Requisiti fissati

| # | Requisito | Fonte |
|---|-----------|-------|
| R1 | Tutto gira su un PC: 16 GB RAM, i7-12700H, circa 700 GB liberi | Questionario, domanda 1 |
| R2 | All'esame si mostrano evidenze registrate più una demo breve dal vivo | Questionario, domanda 2 |
| R3 | La segmentazione di rete deve essere visibile | Questionario, domanda 3 |
| R4 | Il vettore dipende da come va la ricognizione; il vettore cambia anche le tecniche delle fasi successive | Questionario, domanda 4 |
| R5 | Il Blue non conosce il vettore: lo scopre dagli alert del SOC | Questionario, domanda 5 |
| R6 | ERP volutamente vulnerabile, ma relativamente realistico | Questionario, domanda 6 |
| R7 | Impianto PetroNova visivo: si deve vedere cosa succede al processo | Questionario, domanda 7 |
| R8 | Tutti e tre i vettori, anche in versione leggera | Questionario, domanda 8 |
| R9 | Repository pubblico: si pubblicano guide, configurazioni difensive ed evidenze, non script offensivi pronti all'uso | **[default]** questionario, domanda 28 |
| R10 | Ransomware e cryptomining restano simulazioni didattiche su file fittizi | **[default]** questionario, domanda 29 |

## 2. Architettura di rete

Un firewall OPNsense fa da router tra cinque segmenti host-only. Nessun segmento esce su Internet.
Le regole del firewall rappresentano la **catena di fiducia**: ogni passaggio permesso tra aziende
è un rapporto commerciale reale, e ogni difesa del Blue corrisponde a una regola o a un controllo.

Segmenti: Internet simulato (Kali), Fin-Edu, GestioPro, PetroNova IT, PetroNova OT e SOC, tutti
collegati solo da OPNsense. Schema e indirizzi nella guida [Rete segmentata](rete.md).

Flussi permessi di partenza (la "fiducia" da sfruttare e poi da restringere):

| Da | A | Perché esiste | Controllo Blue che lo restringe |
|----|---|---------------|---------------------------------|
| Fin-Edu | Portale clienti GestioPro | Fin-Edu usa l'ERP come cliente | Accesso solo da IP noti, MFA |
| GestioPro | Jump host PetroNova | Manutenzione remota del fornitore | Accesso just-in-time, MFA, sessioni registrate |
| PetroNova IT | PetroNova OT | Lettura dati di processo | Segmentazione Purdue: solo lettura, solo dallo storico |
| Tutti | SOC | Invio log | Unico flusso sempre attivo |

## 3. Macchine e budget di memoria

Gli scenari si avviano uno alla volta, per stare nei 16 GB (circa 4 GB restano al sistema host).

| Componente | Tipo | RAM | Sempre accesa |
|------------|------|-----|---------------|
| OPNsense con Suricata | VM | 1 GB | Sì |
| Kali Linux | VM | 3 GB | Sì |
| Wazuh single-node (heap dell'indexer ridotto a 1 GB) | Docker in una VM Linux | 4-5 GB | Sì |
| Postazione Fin-Edu (Linux desktop leggero, agente Wazuh) | VM | 1,5 GB | Scenario 1 |
| Servizi Fin-Edu (MailHog, GoPhish, file share) | Docker | 0,5 GB | Scenario 1 |
| ERP GestioPro con database | Docker | 1 GB | Scenario 2 |
| Jump host, OpenPLC, FUXA, simulatore di processo | Docker | 1 GB | Scenario 3 |

Totale con uno scenario attivo: circa 11-12 GB. Le stime vanno verificate al primo avvio.
Hypervisor: Oracle VirtualBox su Windows, con Docker dentro una VM Linux "servizi" per ogni segmento,
così ogni container vive nel suo segmento e il traffico passa davvero dal firewall.

## 4. I tre vettori d'ingresso

### 4.1 La ricognizione decide il vettore (gioco)

La fase 1 non è più fissa su Fin-Edu. Il Red gioca carte di ricognizione e ogni carta produce
**scoperte**. Le scoperte sbloccano i vettori:

| Scoperta | Come si ottiene | Sblocca |
|----------|-----------------|---------|
| Elenco e-mail del personale Fin-Edu | Ricognizione passiva (sito, OSINT) | Vettore A: phishing più browser obsoleto |
| Versione esposta del portale ERP | Ricognizione attiva (scansione) | Vettore B: applicazione vulnerabile |
| Rapporto di manutenzione GestioPro → PetroNova | OSINT (casi di studio pubblicati, offerte di lavoro) | Vettore C: accesso del fornitore |

Regole proposte:
- La ricognizione passiva non genera alert; quella attiva sì (Suricata vede la scansione). Questo è il primo indizio per il Blue.
- Le difese di Prevention della fase 1 (riduzione dell'esposizione, banner senza versione) riducono le scoperte possibili.
- Il vettore C richiede di aver prima ottenuto una credenziale del fornitore: è il più corto ma ha bisogno di una scoperta in più.

### 4.2 Cosa cambia per vettore (gioco)

| | Vettore A: Fin-Edu | Vettore B: GestioPro | Vettore C: PetroNova |
|---|---|---|---|
| Accesso iniziale | T1566 Phishing, T1189/T1203 browser (CVE-2021-21220) | T1190 Exploit Public-Facing Application | T1199 Trusted Relationship, T1078 Valid Accounts |
| Catena da percorrere | Fin-Edu → GestioPro → PetroNova | GestioPro → PetroNova | Solo PetroNova |
| Rumore iniziale | Basso | Medio | Alto (login anomalo del fornitore) |
| Tecniche fasi 3-5 | Esecuzione utente, persistenza sulla postazione | Web shell, account di servizio ERP | Sessione remota sul jump host |
| Missioni raggiungibili | Tutte | Esfiltrazione ERP, impianto | Impianto |
| Primo alert tipico per il SOC | Mail sospetta, processo anomalo del browser | Richieste anomale al portale (Suricata) | Login del fornitore fuori orario (Wazuh) |

### 4.3 Il Blue scopre il vettore dagli alert

Il Blue non vede più la posizione del Red nella catena. Vede una **coda di alert** con nome della
regola, segmento e gravità, presi dalle regole reali di Wazuh e Suricata usate in laboratorio.
Alcuni alert sono falsi positivi. Il Blue può spendere un'azione per **indagare** un alert: se è vero,
scopre la fase e il segmento del Red. Così il MTTD (tempo medio di rilevamento) diventa misurabile
in partita e finisce nel report cronologico.

### 4.4 Cosa si vede in laboratorio per ogni vettore (versione leggera)

| Vettore | Scenario di laboratorio | Evidenza registrata | Cosa vede il SOC |
|---------|-------------------------|---------------------|------------------|
| A | Campagna simulata con GoPhish verso caselle fittizie su MailHog; postazione con browser datato documentata con scheda CVE | Dashboard GoPhish, mail ricevuta, scheda CVE | Log della mail, alert Wazuh sulla postazione |
| B | ERP open source in una versione vecchia con vulnerabilità pubblica nota (da scegliere: vedi 4.5), esfiltrazione di dati fittizi | Prima/dopo, cattura di rete | Alert Suricata sulle richieste, alert di egress |
| C | Account di manutenzione del fornitore sul jump host senza MFA, poi accesso alla rete OT | Log di accesso, sessione sul jump host | Login anomalo, traffico Modbus da sorgente inattesa |

### 4.5 ERP "relativamente realistico"

Proposta: usare un ERP open source vero (per esempio Dolibarr o Odoo) in una versione vecchia con una
vulnerabilità pubblicata su NVD e presente in letteratura, popolato con dati fittizi di GestioPro.
È più realistico di DVWA perché ha l'aspetto e i dati di un gestionale vero. La scheda di parallelo
con SAP RECON (CVE-2020-6287) resta: stesso pattern, prodotto diverso. La versione e la CVE precise
le scelgo nel prossimo passo, verificando su NVD che siano riproducibili in un container isolato.

## 5. Impianto PetroNova visivo

- **Simulatore di processo** (piccolo script Python): colonna di distillazione con pressione,
  temperatura e valvola di sfogo. Gli stessi valori del gioco: limite 12 bar, scenario Red fino a 18,4.
- **OpenPLC**: il PLC legge la pressione dal simulatore e comanda la valvola, via Modbus.
- **FUXA**: HMI web con il disegno della colonna, il manometro, la valvola e lo storico.
- **Sistema di sicurezza (SIS)** separato: se la pressione supera la soglia apre lo sfogo e porta
  l'impianto in stato sicuro. È la difesa "ultima" e mostra perché nel mondo reale il SIS va isolato.
- In demo si vede la differenza tra rete segmentata (il comando dal segmento IT non arriva) e non
  segmentata (il valore cambia sull'HMI e il SIS interviene).

## 6. Evidenze e collegamento con il gioco [default]

- Per ogni tecnica: uno screenshot e l'estratto del log o dell'alert corrispondente.
- Le evidenze compaiono sia nel sito sia nelle carte del gioco, al passaggio del mouse.
- La matrice di tracciabilità copre tutte le tecniche dei tre vettori; le altre restano "teoriche".
- Il report cronologico usa i tempi reali registrati in laboratorio.
- Per la demo dal vivo: avvio dello scenario 3 (impianto), che è il più visivo e leggero.

## 7. Struttura nel repository

```
lab/
  README.md              guida rapida e regole di ingaggio
  rete/                  configurazione OPNsense esportata, schema di rete
  fin-edu/               docker-compose e configurazioni dei servizi
  gestiopro/             docker-compose dell'ERP e dati fittizi
  petronova/             docker-compose di jump host, OpenPLC, FUXA, simulatore
  soc/                   Wazuh, regole personalizzate, decoder
  evidenze/              screenshot e log per tecnica (nomi = ID MITRE)
docs/laboratorio/        guide di setup pubblicate su Pages
```

## 8. Ordine di lavoro proposto

1. Rete segmentata ([guida](rete.md)): OPNsense, cinque segmenti, Kali e regole di base. Verifica che nulla esca su Internet.
2. SOC: Wazuh e Suricata, con log da tutti i segmenti.
3. Scenario 3 PetroNova (il più visivo, serve per la demo): simulatore, OpenPLC, FUXA, SIS.
4. Scenario 2 GestioPro: scelta dell'ERP e della CVE, dati fittizi.
5. Scenario 1 Fin-Edu: GoPhish, MailHog, postazione.
6. Gioco: ricognizione che sblocca i vettori, coda di alert per il Blue, evidenze nelle carte.
7. Evidenze, matrice completa, report cronologico.

## 9. Fuori perimetro

- Riproduzione dal vivo dell'exploit del browser: resta scheda CVE e documentazione.
- Stack Blue completo (TheHive, MISP, Zeek): citati nella teoria, non installati.
- Malware reali, miner reali, connessioni verso Internet.

## 10. Assunzioni da verificare

| Assunzione | Confidenza |
|------------|------------|
| Wazuh con heap ridotto sta in 4-5 GB | MEDIA: da misurare al primo avvio |
| Uno scenario alla volta basta per le evidenze | ALTA |
| Esiste una versione di ERP open source con CVE pubblica e riproducibile in container | MEDIA |
| VirtualBox su Windows senza Hyper-V: Docker solo dentro le VM Linux | ALTA: deciso, niente Docker Desktop |

Fonti: [Wazuh, deployment su Docker](https://documentation.wazuh.com/4.12/deployment-options/docker/prerequisites.html),
[FUXA](https://github.com/frangoteam/FUXA).
