# Regolamento — Operazione Catena Spezzata

## Obiettivo

- **Red Team** vince se completa la propria missione segreta.
- **Blue Team** vince se il rilevamento arriva a **10**, oppure se si arriva alla fine del **turno 15** senza che il Red abbia completato la missione.

## Preparazione

1. Il Red sceglie un **vettore d'ingresso** (dove entra nella catena) e una **missione** (o la pesca a caso).
   La missione resta segreta al Blue fino alla fine.
2. Lungo la catena si va solo avanti: Fin-Edu → GestioPro → PetroNova.
3. Il Red riceve 6 carte attacco, il Blue 5 carte difesa.

| Vettore | Entra in | Note |
|---------|----------|------|
| Phishing + browser obsoleto | Fin-Edu | Il percorso più lungo verso le missioni "alte" |
| Vulnerabilità applicativa nota | GestioPro | Più rumoroso del phishing |
| Accesso ereditato dal fornitore | PetroNova | Breve ma molto rumoroso (rumore 3) |

| Missione | Bersaglio | Carta finale |
|----------|-----------|--------------|
| Cryptomining silenzioso | Fin-Edu | Miner silenzioso (T1496), rumore 1 |
| Ransomware con backup cifrato | Fin-Edu | Cifratura + backup (T1486 + T1490), rumore 3 |
| Esfiltrazione dati via ERP | GestioPro | Esfiltrazione dati (T1041), rumore 2 |
| Impatto sull'impianto | PetroNova | Manipolazione del controllo (ICS T0831), rumore 3 |

## Il turno

Entrambe le squadre scelgono **in segreto e in contemporanea** una di queste azioni:
- **Gioca** una carta
- **Scarta e pesca**: butta una carta, a fine turno ne pesca un'altra
- **Passa**

Poi il server risolve il turno:
1. La difesa del Blue entra in funzione subito e resta attiva per **3 turni** (Threat hunting invece dà subito +1 di rilevamento).
2. Se la tecnica del Red ha lo stesso **tag** di una difesa attiva, viene **bloccata**: rilevamento +2.
3. Altrimenti la tecnica riesce e il rilevamento sale del suo **rumore**.
4. Si pescano carte fino a riempire la mano.

## La kill chain del Red

Le carte vanno giocate in quest'ordine (l'interfaccia segnala le carte non giocabili):

1. **Accesso iniziale**: deve corrispondere al vettore scelto.
2. **Persistenza**: Task pianificato (T1053) o Account validi (T1078).
3. **Pivot** (una volta per ogni azienda da attraversare): Phishing interno (T1534), Relazione di fiducia (T1199), Servizi remoti (T1021).
4. **Azione finale**: solo la carta della propria missione, nell'azienda bersaglio.

**Cancella le tracce** (T1070) si gioca quando si vuole e abbassa il rilevamento di 2, ma se il Blue ha i log centralizzati attivi viene bloccata.

## Difese del Blue (tag → cosa blocca)

| Difesa | Tag | Blocca |
|--------|-----|--------|
| Filtro mail + awareness | mail | Phishing mirato, Phishing interno |
| Aggiornamento browser | browser | Drive-by |
| Patch management | patch | Exploit ERP |
| Zero-trust fornitori + MFA | trust | Accesso del fornitore, Relazione di fiducia |
| EDR sulle postazioni | endpoint | Task pianificato |
| Revisione account privilegiati | identity | Account validi |
| Segmentazione IT/OT (Purdue) | segmentation | Servizi remoti, Manipolazione del controllo |
| Backup isolati e immutabili | backup | Ransomware |
| Filtro traffico in uscita / DLP | egress | Esfiltrazione |
| Monitoraggio anomalie (UEBA) | monitoring | Miner |
| Log centralizzati (SIEM) | logging | Cancella le tracce |
| Threat hunting | — | Non blocca, +1 rilevamento |

## Il messaggio didattico

- Il Blue non sa dove il Red vuole arrivare: deve leggere la posizione nella catena e **anticipare**.
- Nessuna difesa da sola basta: le difese scadono, e ogni turno se ne può attivare una sola (**difesa in profondità**).
- Le missioni più dannose (ransomware, impianto) sono anche le più rumorose: chi difende bene **vede arrivare** l'attacco.
