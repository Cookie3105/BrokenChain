# Il gioco Red vs Blue

[Apri il gioco](../gioca/){ .md-button .md-button--primary }

Il **Red Team** percorre le 7 fasi della Cyber Kill Chain fino alla sua missione segreta. Il **Blue Team**
non vede dove si trova il Red: vede solo le allerte, e ogni turno muove tre unità, una per ciascun
obiettivo del caso di studio.

## Preparazione

Il Red sceglie in segreto la missione, cioè cosa farà nella fase 7.

| Missione | Azienda | Passi della fase 7 |
|----------|---------|--------------------|
| Impatto sull'impianto | PetroNova Refining | T1195.002 → T0831 |
| Esfiltrazione dati via ERP | GestioPro ERP SpA | T1190 → T1041 |
| Ransomware con backup cifrato | Fin-Edu Academy | T1490 → T1486 |
| Cryptomining silenzioso | Fin-Edu Academy | T1496 → T1496 |

## Il turno

Le due squadre scelgono in segreto e in contemporanea; poi il turno si risolve.

**Red Team**, una sola azione:

- **Gioca una tecnica** della fase in cui si trova. Ogni tecnica ha un *rumore* da 1 a 3: più rumore,
  più probabilità che il SOC se ne accorga anche senza guardare.
- **Cancella le tracce** (T1070, 2 usi): elimina l'ultima allerta confermata del Blue.
- **Resta fermo**.

**Blue Team**, tre azioni:

| Unità | Azione | Effetto |
|-------|--------|---------|
| Prevention (CSIRT) | Attiva un controllo su una fase | Dura 3 turni, massimo 2 attivi. Blocca la tecnica del Red con probabilità 50%; se viene aggirato, genera comunque un'allerta confermata |
| Detection (SOC) | Monitora una fase | Se il Red agisce in quella fase, l'allerta è confermata e indica fase e tecnica |
| Response (Support Unit) | Interviene su una fase | Funziona solo se c'è un'allerta confermata su quella fase e il Red l'ha raggiunta: lo fa arretrare (al massimo di 2 fasi; nella fase 7 annulla l'ultimo passo). Dopo un intervento riuscito l'unità salta un turno |

Senza monitoraggio mirato il SOC riceve solo **anomalie generiche**, senza fase, e alcune sono
**falsi positivi**: il Blue deve ragionare su quante ne arrivano e quando.

## Fine della partita

- Vince il **Red** se completa tutti i passi della missione.
- Vince il **Blue** se al termine del turno 16 il Red non ci è riuscito: la catena è stata spezzata.

Alla fine entrambi vedono il **report cronologico**: ogni turno con fase, tecnica ATT&CK, esito e cosa
hanno fatto SOC, CSIRT e Support Unit, più le metriche del Blue. Si scarica in Markdown o si salva in PDF.

## Giocare su due PC

| Modo | Come |
|------|------|
| **Online (WebRTC)** | Entrambi aprono la pagina del gioco. Uno sceglie il ruolo e *Crea partita*, l'altro inserisce il codice in *Unisciti*. I browser si parlano direttamente; serve Internet solo per farli incontrare |
| **Rete locale** | Se la rete blocca il peer-to-peer o non c'è Internet: sul PC host `python game/host-server/server.py` (Python 3.8+, nessuna libreria). Entrambi aprono l'indirizzo che stampa e usano *Rete locale* |
| **Un solo PC** | Si gioca a turno sullo stesso schermo; tra un turno e l'altro compare una schermata di passaggio |

!!! tip "Se l'altro PC non si collega in rete locale"
    I due PC devono stare sulla stessa rete (stesso Wi-Fi o hotspot del telefono) e il firewall dell'host
    deve consentire Python sulla porta scelta. Le reti universitarie spesso isolano i dispositivi tra loro:
    in quel caso l'hotspot del telefono è la soluzione più rapida.

## Architettura

```mermaid
flowchart LR
  subgraph Host[PC host]
    A[Arbitro<br/>regole e stato] --> UI1[Interfaccia<br/>del suo ruolo]
  end
  subgraph Ospite[PC ospite]
    UI2[Interfaccia<br/>dell'altro ruolo]
  end
  A <-->|WebRTC oppure<br/>server locale| UI2
```

L'arbitro gira solo nel browser dell'host e manda a ciascun giocatore **solo la sua vista**: il Blue non
riceve mai la posizione o la missione del Red. Le tecniche e i controlli vengono dallo stesso file
`game/data/killchain.json` che genera le pagine della [Kill Chain](../kill-chain/index.md); i parametri
di bilanciamento stanno in `game/data/regole.json`.

## Bilanciamento

I parametri sono stati scelti simulando migliaia di partite: contro un Blue che ragiona sulle allerte
il Red vince circa una partita su due con ogni missione; contro un Blue che sceglie a caso vince più
di 9 volte su 10. Il messaggio è quello del caso di studio: la difesa funziona se le tre unità
lavorano insieme sulle informazioni che hanno.
