# Fase 0: pianificazione e regole di ingaggio

Ogni attività offensiva del caso di studio, nel gioco come in laboratorio, parte da una **Fase 0**
concordata prima di iniziare: perimetro, regole, approccio e condizioni di arresto. È la stessa logica
di un penetration test reale, dove nulla si fa senza un'autorizzazione scritta che dica cosa si può
toccare.

## Regola d'oro

Le tecniche si provano **solo** in simulazione o nel laboratorio isolato descritto qui, su macchine di
propria proprietà. Fuori dal perimetro concordato un attacco è un reato: l'art. 615-ter del codice
penale punisce l'accesso abusivo a un sistema informatico o telematico. Nel gioco questa regola va
accettata prima della prima partita.

## Perimetro del laboratorio

1. Tutte le macchine stanno su una rete **host-only** (per esempio `10.0.5.0/24`) senza uscita verso
   Internet o la LAN.
2. Ogni macchina ha uno **snapshot pulito** da ripristinare dopo ogni prova.
3. Nessun test su sistemi reali o di terzi, nemmeno «solo una scansione».
4. Malware e ransomware sono **simulati** con script didattici su file fittizi.
5. Condizione di arresto: se una macchina esce dal perimetro (traffico verso Internet, IP inattesi) la
   prova si interrompe e si ripristina lo snapshot.

## Approccio dell'assessment

| Approccio | Cosa sa chi attacca | Quando si usa |
|-----------|---------------------|---------------|
| Black box | Solo il nome del bersaglio | Simula un attaccante esterno qualsiasi; costa più tempo in ricognizione |
| Grey box | Alcune informazioni (utenti, parte dell'architettura) | Compromesso tra realismo e tempo; è l'approccio predefinito del gioco |
| White box | Architettura, software e configurazioni | Massima copertura in poco tempo; nel gioco la ricognizione è già fatta |

## Ricognizione passiva e attiva

La ricognizione **passiva** (OSINT, Shodan, registri dei certificati, DNS) legge solo fonti pubbliche e
non tocca i sistemi del bersaglio: per questo il SOC non può vederla. Quella **attiva** (Nmap, scanner di
vulnerabilità) interroga direttamente i sistemi ed è visibile a un IDS come Suricata. In laboratorio la
ricognizione attiva si fa solo verso le macchine della rete host-only.

## Guide

- [Progetto del laboratorio](progetto.md): architettura, budget di memoria e i tre vettori d'ingresso.
- [Rete segmentata](rete.md): segmenti, firewall OPNsense, regole della catena di fiducia e verifica dell'isolamento.

!!! note "In preparazione"
    SOC (Wazuh e Suricata), impianto PetroNova (OpenPLC e HMI), ERP GestioPro e scenario Fin-Edu.
