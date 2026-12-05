# Operazione Catena Spezzata — Piano di lavoro e mappatura delle attività

Caso di studio didattico di sicurezza informatica. Tutto si svolge in un laboratorio
isolato (VM/container su rete host-only o NAT interna), con aziende, persone e dati
interamente fittizi. Nessun test su sistemi reali o di terzi.

---

## 0. Visione d'insieme

Il progetto ha **tre prodotti finali**, che si alimentano a vicenda:

| # | Deliverable | Cosa dimostra | Formato |
|---|-------------|---------------|---------|
| D1 | **Laboratorio tecnico** riproducibile | Che ogni meccanica del gioco corrisponde a qualcosa di reale e osservabile | VM/container + guida di setup + evidenze (screenshot, log) |
| D2 | **Serious Game** Red Team vs Blue Team | La logica dell'attacco a catena e della difesa in profondità, in forma giocabile | Mazzo di carte + gioco multiplayer host/client su due PC |
| D3 | **Case study scritto** | Analisi, mappatura MITRE ATT&CK / CVE, lezioni apprese | Relazione + diagramma kill chain + presentazione |

Il filo conduttore è la **catena di fiducia**:

```
FIN-EDU ACADEMY  ──fornitore/cliente──▶  GESTIOPRO ERP  ──fornitore/cliente──▶  PETRONOVA REFINING
(e-learning, IT)                         (ERP, IT)                              (impianto, OT/ICS)
```

---

## 1. Mappatura completa: cosa c'è nel gioco e da dove viene

### 1.1 Aziende (livelli della catena)

| Azienda | Ruolo nella catena | Ispirazione (rielaborata) | Asset critico |
|---------|--------------------|---------------------------|---------------|
| Fin-Edu Academy | Anello debole iniziale | Caso ransomware raccontato a lezione | Postazioni utenti, file share, backup |
| GestioPro ERP SpA | Fornitore software con accesso ai clienti | CVE-2020-6287 (RECON, SAP NetWeaver) | Dati gestionali, credenziali di integrazione |
| PetroNova Refining | Cliente finale con impianto industriale | Casi pubblici di impatto OT nel settore energetico | Rete OT, PLC/HMI simulati |

### 1.2 Vettori d'ingresso

| Vettore | Azienda | Tecniche MITRE ATT&CK | Contromisura principale (Blue) |
|---------|---------|------------------------|--------------------------------|
| Phishing + browser obsoleto | Fin-Edu | T1566 Phishing, T1189 Drive-by Compromise | Awareness, filtro mail, patch browser |
| Vulnerabilità applicativa nota | GestioPro | T1190 Exploit Public-Facing Application | Patch management, WAF, vulnerability scanning |
| Accesso ereditato dal fornitore | PetroNova | T1199 Trusted Relationship, T1195.002 Supply Chain Compromise | Zero-trust fornitore-cliente, accessi JIT, MFA |

### 1.3 Obiettivi finali (carte "Missione" del Red Team)

| Obiettivo | Azienda | Tecniche | Rischio/tempo nel gioco | Difesa chiave |
|-----------|---------|----------|-------------------------|---------------|
| Cryptomining silenzioso | Fin-Edu | T1496 Resource Hijacking | Basso rischio, punti lenti | Monitoraggio CPU/rete, EDR |
| Ransomware con backup cifrato | Fin-Edu | T1486 Data Encrypted for Impact, T1490 Inhibit System Recovery | Alto rischio, alto impatto | Backup isolati/immutabili (3-2-1) |
| Esfiltrazione dati via ERP | GestioPro | T1190 → T1005 Data from Local System → T1041 Exfiltration over C2 | Medio | DLP, egress filtering, logging |
| Impatto su impianto | PetroNova | ATT&CK for ICS T0831 Manipulation of Control, T0826 Loss of Availability | Molto alto, richiede la catena intera | Segmentazione IT/OT (Purdue), monitoraggio ICS |

### 1.4 Fasi della kill chain usate nel gioco

1. Ricognizione → 2. Accesso iniziale → 3. Esecuzione/Persistenza → 4. Movimento laterale / Pivot sulla catena → 5. Azione sull'obiettivo

Ogni carta del gioco riporta: fase, ID MITRE, eventuale CVE di riferimento (fonte NVD), contromisura che la blocca.

---

## 2. Fasi di lavoro (WBS)

Legenda stato: ☐ da fare · ◐ in corso · ☑ fatto. Stime in mezze giornate (½g).

### Fase A — Impostazione (½g)

| ID | Attività | Output | Stato |
|----|----------|--------|-------|
| A1 | Fissare perimetro e regole del lab (rete isolata, niente bridge verso LAN/Internet, snapshot) | Documento "Regole di ingaggio" di una pagina | ☐ |
| A2 | Scegliere hypervisor (VirtualBox/VMware) e Docker; verificare RAM/CPU disponibili | Tabella risorse | ☐ |
| A3 | Creare repo Git del progetto (lab, gioco, relazione) | Repo con cartelle `lab/`, `gioco/`, `docs/` | ☐ |
| A4 | Dividere i ruoli nel gruppo (chi cura Red, Blue, gioco, relazione) | Tabella ruoli | ☐ |

### Fase B — Laboratorio Fin-Edu (Giorno 1, 2×½g)

| ID | Attività | Output | Stato |
|----|----------|--------|-------|
| B1 | Rete host-only + VM attaccante (Kali) + VM "postazione utente" con browser datato + VM mail interna (MailHog) | Diagramma di rete del lab | ☐ |
| B2 | Scenario phishing simulato con GoPhish/SET verso caselle fittizie interne | Evidenze campagna (dashboard, log) | ☐ |
| B3 | Scenario foothold sulla postazione (applicazione volutamente vulnerabile, es. DVWA) | Screenshot + note tecniche | ☐ |
| B4 | Dimostrazione cryptojacking con XMRig puntato a pool **locale fittizio** | Grafico CPU prima/dopo | ☐ |
| B5 | Dimostrazione ransomware **simulata** (script didattico che cifra file fittizi su share di test, incluso il "backup" sulla stessa share) | Prima/dopo della share | ☐ |
| B6 | Lato Blue: cosa si vede nei log, quale controllo avrebbe fermato ogni passo | Tabella "attacco ↔ rilevazione" | ☐ |

### Fase C — Pivot su GestioPro (Giorno 2, 2×½g)

| ID | Attività | Output | Stato |
|----|----------|--------|-------|
| C1 | VM "ERP fittizio" (es. Metasploitable con DB MySQL) raggiungibile solo dal lab | VM + descrizione | ☐ |
| C2 | Scenario di sfruttamento di vulnerabilità nota sull'applicazione del lab | Evidenze | ☐ |
| C3 | Scenario esfiltrazione di dati fittizi verso la VM attaccante | Evidenze + traffico catturato (Wireshark) | ☐ |
| C4 | Scheda di parallelo con CVE-2020-6287 (RECON): descrizione, CVSS, prodotti colpiti, patch, fonti NVD/vendor | Scheda di 1 pagina | ☐ |
| C5 | Lato Blue: patch management, WAF, regole di egress | Tabella contromisure | ☐ |

### Fase D — PetroNova e OT (Giorno 3, 2×½g)

| ID | Attività | Output | Stato |
|----|----------|--------|-------|
| D1 | ConPot in Docker con template Modbus/S7comm | Container avviato, porte solo sulla rete del lab | ☐ |
| D2 | Ricognizione e interazione con l'honeypot dal lab; raccolta log ConPot | Log + screenshot | ☐ |
| D3 | Mappatura su ATT&CK for ICS (T0831, T0826 e tecniche di accesso correlate) | Tabella ICS | ☐ |
| D4 | Modello Purdue: dove si sarebbe dovuta spezzare la catena | Diagramma IT/OT | ☐ |

### Fase E — Serious Game (Giorno 3-4, 3×½g)

| ID | Attività | Output | Stato |
|----|----------|--------|-------|
| E1 | Regole del gioco (vedi `gioco/REGOLE.md`) | Regolamento | ◐ bozza pronta |
| E2 | Mazzo di carte: vettori, tecniche, missioni, difese, eventi | `gioco/carte.json` + versione stampabile | ◐ bozza pronta |
| E3 | Prototipo multiplayer host/client (due PC in LAN) | `gioco/server.py` | ◐ prototipo pronto |
| E4 | Playtest: almeno 3 partite, bilanciamento valori | Note di playtest | ☐ |
| E5 | Collegare ogni carta a evidenza del lab (screenshot nel tooltip o appendice) | Carte "documentate" | ☐ |

### Fase F — Documentazione finale (Giorno 4, 2×½g)

| ID | Attività | Output | Stato |
|----|----------|--------|-------|
| F1 | Diagramma kill chain completo (tre aziende, tre ingressi, quattro obiettivi) | Diagramma | ☐ |
| F2 | Matrice di tracciabilità carta ↔ MITRE ↔ CVE ↔ evidenza lab ↔ contromisura | Tabella | ☐ |
| F3 | Relazione: introduzione, casi reali di ispirazione, architettura lab, scenari, difese, gioco, conclusioni | Documento | ☐ |
| F4 | Presentazione + demo dal vivo del gioco su due PC | Slide + demo | ☐ |

---

## 3. Milestone

| Milestone | Quando | Criterio di completamento |
|-----------|--------|---------------------------|
| M0 Lab pronto | Fine fase A | Tutte le VM si vedono tra loro e **non** escono su Internet |
| M1 Catena Fin-Edu | Fine giorno 1 | B2–B6 documentati |
| M2 Catena GestioPro | Fine giorno 2 | C1–C5 documentati |
| M3 OT | Fine giorno 3 | ConPot + mappatura ICS |
| M4 Gioco giocabile | Giorno 3-4 | Una partita completa su due PC |
| M5 Consegna | Fine giorno 4 | Relazione, matrice, slide |

---

## 4. Struttura della relazione finale (indice proposto)

1. Introduzione: perché un attacco colpisce un ecosistema e non un'azienda
2. Casi reali di ispirazione (rielaborati) e supply chain (SolarWinds, Kaseya)
3. Lo scenario fittizio: tre aziende e la catena di fiducia
4. Architettura del laboratorio e regole di ingaggio
5. Scenari d'attacco per azienda, con mappatura MITRE ATT&CK / ICS
6. Difesa in profondità: cosa avrebbe spezzato la catena
7. Il Serious Game: regole, carte, architettura multiplayer
8. Risultati dei playtest
9. Conclusioni e lezioni apprese
10. Appendici: matrice di tracciabilità, schede CVE, guida di setup del lab
