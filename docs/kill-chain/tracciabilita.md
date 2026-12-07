# Matrice di tracciabilità

Ogni tecnica del gioco collegata alla fase della Kill Chain, alla vulnerabilità reale (fonte NVD)
quando c'è, ai controlli che la fermano e agli strumenti del laboratorio. È generata dagli stessi
dati del gioco, quindi è sempre allineata alle carte.

| Tecnica | Dove nel gioco | CVE (NVD) | Prevention (CSIRT) | Detection (SOC) | Strumenti di laboratorio |
|---------|----------------|-----------|--------------------|-----------------|--------------------------|
| [T1589](https://attack.mitre.org/techniques/T1589/) Raccolta di informazioni sulle identità | fase 1 · Ricognizione | — | Riduzione della superficie esposta | Rilevamento scansioni | theHarvester, recon-ng, Shodan, Nmap |
| [T1596](https://attack.mitre.org/techniques/T1596/) Ricerca in database tecnici aperti | fase 1 · Ricognizione | — | Riduzione della superficie esposta | Rilevamento scansioni | theHarvester, recon-ng, Shodan, Nmap |
| [T1595](https://attack.mitre.org/techniques/T1595/) Scansione attiva | fase 1 · Ricognizione | — | Riduzione della superficie esposta | Rilevamento scansioni | theHarvester, recon-ng, Shodan, Nmap |
| [T1587.001](https://attack.mitre.org/techniques/T1587/001/) Sviluppo di malware | fase 2 · Armamento | — | Vulnerability management | Threat intelligence | msfvenom, Metasploit, Social-Engineer Toolkit |
| [T1588](https://attack.mitre.org/techniques/T1588/) Acquisizione di strumenti | fase 2 · Armamento | — | Vulnerability management | Threat intelligence | msfvenom, Metasploit, Social-Engineer Toolkit |
| [T1566.002](https://attack.mitre.org/techniques/T1566/002/) Spear phishing con link | fase 3 · Consegna | — | Filtro e autenticazione della posta | Analisi delle e-mail | GoPhish, MailHog, swaks |
| [T1189](https://attack.mitre.org/techniques/T1189/) Compromissione drive-by | fase 3 · Consegna | — | Filtro e autenticazione della posta | Analisi delle e-mail | GoPhish, MailHog, swaks |
| [T1203](https://attack.mitre.org/techniques/T1203/) Sfruttamento di un programma dell'utente | fase 4 · Sfruttamento | [CVE-2021-21220](https://nvd.nist.gov/vuln/detail/CVE-2021-21220) (8.8) | Patch management | Processi anomali | Metasploit, DVWA |
| [T1059](https://attack.mitre.org/techniques/T1059/) Interprete di comandi e script | fase 4 · Sfruttamento | — | Patch management | Processi anomali | Metasploit, DVWA |
| [T1053.005](https://attack.mitre.org/techniques/T1053/005/) Attività pianificata | fase 5 · Installazione | — | EDR e privilegio minimo | Nuove attività pianificate | Metasploit (moduli di persistenza) |
| [T1078](https://attack.mitre.org/techniques/T1078/) Account validi | fase 5 · Installazione | — | EDR e privilegio minimo | Nuove attività pianificate | Metasploit (moduli di persistenza) |
| [T1071.001](https://attack.mitre.org/techniques/T1071/001/) Comunicazione su protocolli web | fase 6 · Comando e controllo | — | Filtro del traffico in uscita | Rilevamento del beaconing | Sliver, Metasploit |
| [T1199](https://attack.mitre.org/techniques/T1199/) Relazione di fiducia | fase 7 · Azioni sull'obiettivo | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T1190](https://attack.mitre.org/techniques/T1190/) Sfruttamento di un'applicazione esposta | fase 7 · Azioni sull'obiettivo; missione «Esfiltrazione dati via ERP» | [CVE-2020-6287](https://nvd.nist.gov/vuln/detail/CVE-2020-6287) (10.0) | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T1195.002](https://attack.mitre.org/techniques/T1195/002/) Compromissione della supply chain del software | fase 7 · Azioni sull'obiettivo; missione «Impatto sull'impianto di PetroNova» | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T0831](https://attack.mitre.org/techniques/T0831/) Manipolazione del controllo | fase 7 · Azioni sull'obiettivo; missione «Impatto sull'impianto di PetroNova» | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T0826](https://attack.mitre.org/techniques/T0826/) Perdita di disponibilità | fase 7 · Azioni sull'obiettivo | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T1005](https://attack.mitre.org/techniques/T1005/) Dati dal sistema locale | variante «Esfiltrazione dati via ERP» | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T1041](https://attack.mitre.org/techniques/T1041/) Esfiltrazione sul canale di comando | variante «Esfiltrazione dati via ERP»; missione «Esfiltrazione dati via ERP» | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T1490](https://attack.mitre.org/techniques/T1490/) Blocco del ripristino | variante «Ransomware con backup cifrato»; missione «Ransomware con backup cifrato» | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T1486](https://attack.mitre.org/techniques/T1486/) Cifratura dei dati | variante «Ransomware con backup cifrato»; missione «Ransomware con backup cifrato» | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T1496](https://attack.mitre.org/techniques/T1496/) Dirottamento delle risorse | variante «Cryptomining silenzioso»; missione «Cryptomining silenzioso» | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |
| [T1070](https://attack.mitre.org/techniques/T1070/) Rimozione delle tracce | azione speciale «Cancella le tracce» | — | Zero Trust e segmentazione IT/OT | Monitoraggio OT e UEBA | Metasploit, Metasploitable 2, ConPot |

Le evidenze del laboratorio (screenshot e log) si aggiungeranno quando il laboratorio sarà pronto.
