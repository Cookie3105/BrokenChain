# Il gioco Red vs Blue

[Apri il gioco](../gioca/){ .md-button .md-button--primary }

!!! tip "Prima partita"
    Nel gioco il pulsante **Tutorial** (in alto a destra, oppure nella schermata iniziale) apre una guida
    in dieci passi: scenario, Fase 0, turni, Kill Chain, carte del Red, unità e allerte del Blue, risposta e report.
    Si può aprire anche durante una partita: la partita resta dov'era.

Il **Red Team** percorre le 7 fasi della Cyber Kill Chain fino alla sua missione segreta. Il **Blue Team**
non vede dove si trova il Red: vede solo le allerte, e ogni turno muove tre unità, una per ciascun
obiettivo del caso di studio.

## Fase 0: pianificazione e regole di ingaggio

Prima di ogni partita, come prima di ogni assessment reale, si fissano le regole:

- **Regola d'oro.** Per iniziare bisogna accettare che le tecniche si provano solo in simulazione o nel
  [laboratorio isolato](../laboratorio/index.md). Fuori dal perimetro concordato un attacco è un reato
  (art. 615-ter c.p., accesso abusivo a un sistema informatico). L'accettazione resta salvata nel browser.
- **Approccio dell'assessment**, deciso da chi crea la partita e noto a entrambe le squadre:

| Approccio | Cosa sa il Red | Effetto nel gioco |
|-----------|----------------|-------------------|
| Grey box | Chi è il bersaglio, ma non servizi, persone e fornitori | Si parte dalla ricognizione |
| White box | Architettura e software, come con una documentazione completa | La ricognizione è già fatta: si parte dall'armamento |

## Preparazione

Il Red sceglie in segreto la missione, cioè cosa farà nella fase 7. Ogni missione ha un **impatto**
(da 1 a 5) che dipende dal bersaglio, le **proprietà violate** (triade CIA e pilastri della Cyber
Social Security) e i **domini** in cui si propagano gli effetti.

| Missione | Azienda | Passi della fase 7 | Impatto | Proprietà violate | Domini |
|----------|---------|--------------------|---------|-------------------|--------|
| Impatto sull'impianto | PetroNova Refining | T1195.002 → T0831 | 5 | Integrità, Disponibilità, Resilienza sistemica | Cyber → Fisico |
| Esfiltrazione dati via ERP | GestioPro ERP SpA | T1190 → T1041 | 4 | Confidenzialità, Integrità dell'informazione | Cyber → Informativo |
| Ransomware con backup cifrato | Fin-Edu Academy | T1490 → T1486 | 4 | Disponibilità, Integrità, Resilienza sistemica | Cyber → Informativo → Cognitivo |
| Cryptomining silenzioso | Fin-Edu Academy | T1496 → T1496 | 2 | Disponibilità | Cyber |

## Il turno

Le due squadre scelgono in segreto e in contemporanea; poi il turno si risolve.

**Red Team**, una sola azione:

- **Gioca una tecnica** della fase in cui si trova. Ogni tecnica ha un *rumore* da 0 a 3: più rumore,
  più probabilità che il SOC se ne accorga anche senza guardare.
- **Cancella le tracce** (T1070, 2 usi): elimina l'ultima allerta confermata del Blue e abbassa l'impronta.
- **Resta fermo**: non avanza, ma l'impronta cala.

**Ricognizione passiva e attiva.** Nella fase 1 due tecniche (T1589 e T1596) leggono solo fonti
pubbliche: non toccano i sistemi della vittima, quindi hanno rumore zero e il SOC non può vederle, ma
riescono solo nella metà dei tentativi. La scansione attiva (T1595) riesce sempre se non viene bloccata,
però si sente.

**Impronta e correlazione SIEM.** Il rumore delle tecniche attive si somma in un'impronta che cala di 1
a ogni turno. Quando arriva a 5 il SIEM collega gli eventi deboli e ravvicinati: il Blue riceve
un'allerta confermata sulla fase del Red e l'impronta si azzera. È il motivo per cui un attaccante
esperto procede «basso e lento».

Ogni carta tecnica mostra l'identificativo ATT&CK, il nome in italiano e in inglese, la tattica e una
descrizione di due righe di che cosa fa l'attacco. Allo stesso modo, quando il Blue sceglie una fase per
un'unità, sotto compare il controllo che verrà usato con la sua descrizione. Tutte le descrizioni sono
raccolte nelle [schede di attacchi e difese](../kill-chain/glossario.md).

**Blue Team**, tre azioni:

| Unità | Azione | Effetto |
|-------|--------|---------|
| Prevention (CSIRT) | Attiva un controllo su una fase | Dura 3 turni, massimo 2 attivi. Blocca la tecnica del Red con probabilità 50%; se viene aggirato, genera comunque un'allerta confermata |
| Detection (SOC) | Monitora una fase | Se il Red agisce in quella fase, l'allerta è confermata e indica fase e tecnica |
| Response (Support Unit) | Interviene su una fase | Funziona solo se c'è un'allerta confermata su quella fase e il Red l'ha raggiunta: lo fa arretrare (al massimo di 2 fasi; nella fase 7 annulla l'ultimo passo). Dopo un intervento riuscito l'unità resta ferma 2 turni: eradicare, ruotare le credenziali e ripristinare richiede tempo |

Ogni controllo è collegato alle categorie del **NIST Cybersecurity Framework 2.0**: il CSIRT copre
Govern, Identify e Protect, il SOC Detect, la Support Unit Respond e Recover. Le categorie compaiono
nel gioco sotto il controllo scelto e nelle [schede di attacchi e difese](../kill-chain/glossario.md).

Senza monitoraggio mirato il SOC riceve solo **anomalie generiche**, senza fase, e alcune sono
**falsi positivi**: il Blue deve ragionare su quante ne arrivano e quando.

## Fine della partita

- Vince il **Red** se completa tutti i passi della missione.
- Vince il **Blue** se al termine del turno 16 il Red non ci è riuscito: la catena è stata spezzata.

Alla fine entrambi vedono il **report cronologico**: ogni turno con fase, tecnica ATT&CK, esito e cosa
hanno fatto SOC, CSIRT e Support Unit, più le metriche del Blue. Si scarica in Markdown o si salva in PDF.
Il report contiene anche:

- la **valutazione del rischio** come *Probabilità × Impatto* (scala 5 × 5): la probabilità dipende da
  quanti passi ha completato il Red, l'impatto dalla missione;
- il **dwell time**: i turni tra la compromissione iniziale (fase 4 riuscita) e la prima allerta
  confermata. Per confronto, nel 2025 la mediana globale reale è stata di 14 giorni
  ([Mandiant M-Trends 2026](https://www.helpnetsecurity.com/2026/03/24/mandiant-m-trends-2026/)).

## Giocare contro il computer

Dalla schermata iniziale si sceglie **Single player**, poi il proprio ruolo (Red o Blue) e la difficoltà del computer. Le schermate del single player hanno l'accento verde lime, quelle del multiplayer ciano.

| Livello | Come gioca il computer |
|---------|------------------------|
| Facile | Quasi a caso |
| Intermedio | Strategia semplice: il Red gioca sempre la tecnica più silenziosa; il Blue stima la posizione del Red dal turno, dall'approccio e dall'ultima allerta |
| Difficile | Ragiona sugli indizi: il Blue aggiorna una stima della posizione del Red con allerte confermate, anomalie e propri interventi; il Red sceglie la missione meno rumorosa, usa la ricognizione passiva finché ha tempo, si ferma quando l'impronta sta per far scattare il SIEM e cancella le tracce dopo un blocco |
| Impossibile | Bara: il Blue conosce la posizione esatta del Red; il Red legge la mossa del Blue prima di decidere e cancella le tracce quando sta per arrivare la Support Unit |

I livelli da Facile a Difficile vedono solo ciò che vedrebbe un giocatore umano. Impossibile lo
dichiara apertamente: serve a mostrare quanto pesa l'**asimmetria informativa** tra attaccante e
difensore.

Percentuale di partite vinte dal Red quando il computer gioca contro se stesso (1000 partite per casella,
`node tools/simula_ia.mjs 1000 grey`, approccio Grey box):

| Red ↓ / Blue → | Facile | Intermedio | Difficile | Impossibile |
|----------------|--------|------------|-----------|-------------|
| Facile | 68% | 43% | 9% | 1% |
| Intermedio | 87% | 59% | 31% | 6% |
| Difficile | 83% | 65% | 30% | 6% |
| Impossibile | 89% | 54% | 31% | 12% |

Con l'approccio White box (`node tools/simula_ia.mjs 1000 white`) il Red parte una fase avanti e vince
qualche partita in più: per esempio Intermedio contro Intermedio passa dal 59% al 65%.

## Giocare su due PC

| Modo | Come |
|------|------|
| **Online (WebRTC)** | Entrambi aprono la pagina del gioco. Uno sceglie il ruolo e *Crea partita*, l'altro inserisce il codice in *Unisciti*. I browser si parlano direttamente; serve Internet solo per farli incontrare |
| **Rete locale** | Se la rete blocca il peer-to-peer o non c'è Internet: sul PC host `python game/host-server/server.py` (Python 3.8+, nessuna libreria). Entrambi aprono l'indirizzo che stampa e usano *Rete locale* |
| **Un solo PC, due giocatori** | Si gioca a turno sullo stesso schermo; tra un turno e l'altro compare una schermata di passaggio |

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

I parametri sono stati scelti simulando migliaia di partite (`node tools/simula_bilanciamento.mjs`):
contro un Blue che ragiona sulle allerte il Red vince circa 6 partite su 10 con ogni missione; contro
un Blue che sceglie a caso ne vince 9 su 10. Il messaggio è quello del caso di studio: la difesa funziona se le tre unità
lavorano insieme sulle informazioni che hanno.
