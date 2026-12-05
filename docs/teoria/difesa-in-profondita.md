# Difesa in profondità

La **difesa in profondità** mette più controlli indipendenti uno dietro l'altro, così che il cedimento
di uno non basti all'attaccante. È il corrispettivo difensivo della Kill Chain: a ogni fase il suo
controllo.

## I controlli chiave dello scenario

| Controllo | Cosa avrebbe fermato | Riferimento |
|-----------|----------------------|-------------|
| Patch management | Lo sfruttamento del browser (fase 4) e del gestionale (fase 7) | Mitigazioni ATT&CK M1051 *Update Software* |
| Backup 3-2-1 immutabili | Il ricatto del ransomware: tre copie, due supporti, una fuori sede e non modificabile | Tecnica T1490 *Inhibit System Recovery* |
| Zero Trust tra fornitore e cliente | Il salto da GestioPro a PetroNova: nessuna fiducia implicita, ogni accesso verificato | NIST SP 800-207 |
| Segmentazione IT/OT (modello Purdue) | L'arrivo dell'attaccante dalla rete aziendale all'impianto | Modello Purdue, IEC 62443 (zone e condotti) |
| Monitoraggio delle anomalie (UEBA) | Cryptomining silenzioso, accessi anomali del fornitore | Tecnica T1496 *Resource Hijacking* |

## Il modello Purdue in breve

Divide un impianto industriale in livelli, dal campo fisico (livello 0: sensori e attuatori) ai
controllori (1), alla supervisione (2), alle operazioni (3) fino alla rete aziendale (4-5). Tra la parte
IT e la parte OT si mette una **zona demilitarizzata industriale**: nessun sistema IT parla direttamente
con i controllori.

## Come lo usiamo in BrokenChain

- Nel gioco il Blue può attivare un solo controllo per turno e i controlli scadono: nessuna difesa da
  sola basta, e questo rende visibile il principio.
- La segmentazione Purdue è l'ultima barriera prima dell'impatto fisico su PetroNova; nel laboratorio
  l'impianto (ConPot) sta su una rete separata.

## Fonti

- [NIST SP 800-207, Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
- [MITRE ATT&CK Mitigations](https://attack.mitre.org/mitigations/enterprise/)
- [CISA, Stop Ransomware](https://www.cisa.gov/stopransomware)
