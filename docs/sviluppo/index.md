# Diario di sviluppo e decisioni

| Data | Decisione | Motivazione |
|------|-----------|-------------|
| 2026-12-05 | Ripartire da zero con struttura documentazione + gioco + report | Il materiale precedente non era organizzato attorno ai requisiti d'esame |
| 2026-12-05 | Sito con MkDocs Material su GitHub Pages | Open source, ricerca integrata, diagrammi Mermaid, pubblicazione automatica |
| 2026-12-05 | Cyber Kill Chain Lockheed Martin a 7 fasi come asse principale | Nata per mostrare che fermare una fase interrompe l'attacco; si mappa su MITRE ATT&CK |
| 2026-12-05 | Multiplayer WebRTC dal sito + server locale come riserva | Pages ospita solo file statici; il server locale copre reti senza Internet o con P2P bloccato |
| 2026-12-05 | Un solo file dati `game/data/killchain.json` per sito e gioco | Le pagine della Kill Chain sono generate da quel file (`tools/genera_kill_chain.py`): documentazione e gioco non possono divergere |
| 2026-12-05 | ID e nomi CAPEC e ATT&CK presi dai dati STIX ufficiali di MITRE | Evita errori di trascrizione e rende ogni riferimento verificabile |
| 2026-12-05 | Il CSIRT copre la Prevention, la Support Unit la Response | Impostazione del corso; motivata in Teoria › Gestione degli incidenti |
| 2026-12-05 | Il gioco gira tutto nel browser; l'host fa da arbitro | Funziona su GitHub Pages (solo file statici) e il Blue non riceve mai le informazioni nascoste del Red |
| 2026-12-05 | PeerJS incluso nella repository invece che da CDN | Il gioco non dipende da un CDN esterno; resta solo il server pubblico di PeerJS per far incontrare i due browser |
| 2026-12-05 | Server locale Python senza dipendenze, solo ripetitore di messaggi | Piano B per reti senza Internet o con peer-to-peer bloccato; nessuna installazione oltre a Python |
| 2026-12-05 | Controlli preventivi efficaci al 50%, Response che arretra il Red al massimo di 2 fasi, 16 turni | Con questi valori, nelle simulazioni (`tools/simula_bilanciamento.mjs`) il Red vince circa metà delle partite contro un Blue che ragiona e quasi sempre contro uno che gioca a caso |
| 2026-12-05 | Modalità single player contro il computer, 4 livelli per ciascun ruolo | Permette di provare il caso di studio da soli e mostra, con il livello Impossibile, quanto conta l'informazione nella difesa |
| 2026-12-05 | Il livello Impossibile bara in modo dichiarato | Senza informazioni nascoste il computer non riesce a essere molto più forte di un buon giocatore: le regole lasciano poche leve al Red |
| 2026-12-05 | Interfaccia del gioco rifatta in stile cyber-brutalista | Richiesta di Andrea su riferimenti visivi: griglia a 8px, pannelli HUD, due soli font (Anton e JetBrains Mono, licenza OFL, inclusi nella repo), verde lime per il single player e ciano per il multiplayer |
| 2026-12-05 | Una descrizione di due righe per ogni attacco e ogni difesa, in `game/data/glossario.json` e nei controlli di `killchain.json` | Servono per spiegare a voce ogni tecnica; un solo testo per carte del gioco e pagine della documentazione. Lo script di generazione si ferma se un ID usato nel gioco non ha la sua scheda |
| 2026-12-05 | Tutorial in dieci passi in una finestra sopra il gioco | Si apre in qualsiasi momento senza perdere la partita; usa gli stessi componenti dell'interfaccia (carta tecnica, selettore delle fasi, allerte) così si impara leggendo ciò che poi si vede in partita |
| 2026-12-05 | Tattiche ATT&CK prese dai dati STIX attuali | Nella versione corrente TA0005 si chiama *Stealth* (prima *Defense Evasion*): T1070 e T1078 la riportano così |
| 2026-12-05 | Documentazione con lo stesso stile del gioco | Richiesta di Andrea per uniformità: tema Material con palette, font (Anton e JetBrains Mono, inclusi nella repo), griglia e pannelli del gioco in `docs/assets/brokenchain.css`; la sezione «Gioco» diventa «Regole» per non confonderla con la scheda «Gioca» |
| 2026-12-05 | Migliorie prese dal prototipo «Kill Chain vs. Shield» di Andrea | Dal file HTML sono state tenute le idee che migliorano il realismo (Fase 0, approcci, ricognizione passiva, rischio, NIST CSF, NIS2) e corrette le imprecisioni elencate sotto |
| 2026-12-05 | Fase 0: regole di ingaggio da accettare e approccio Grey box o White box | Un test di sicurezza legittimo parte sempre da un perimetro e da un'autorizzazione scritta (art. 615-ter c.p.); in White box il Red conosce già l'architettura e parte dalla fase 2 |
| 2026-12-05 | Ricognizione passiva (T1589, T1596) separata da quella attiva (T1595); T1046 tolta dalla fase 1 | Il prototipo chiamava «passiva» la T1595, che è una scansione attiva. La passiva non produce eventi nel SOC ma riesce solo nel 50% dei casi. T1046 in ATT&CK appartiene a *Discovery*, cioè a dopo la compromissione |
| 2026-12-05 | Correlazione SIEM sull'impronta del Red (soglia 5, cala di 1 a turno) | Tante azioni rumorose ravvicinate fanno scattare una correlazione anche se nessuna è stata rilevata da sola: premia gli attacchi «low and slow», come nella realtà |
| 2026-12-05 | Support Unit: 2 turni di recupero tra una risposta e l'altra | Con 1 turno, in White box il Blue difficile bloccava sempre il Red intermedio in fase 2 (0% di vittorie del Red nelle simulazioni) |
| 2026-12-05 | Ogni controllo etichettato con le categorie NIST CSF 2.0 | Lega il caso di studio a un framework riconosciuto; il CSF 2.0 ha 6 funzioni, inclusa *Govern*, che il prototipo non citava |
| 2026-12-05 | Response della fase 7 con le scadenze NIS2 (24 h, 72 h, un mese) e GDPR (72 h) | Il D.Lgs. 138/2024 recepisce la NIS2 in Italia; la notifica è parte della risposta tanto quanto l'isolamento |
| 2026-12-05 | Rischio = Probabilità × Impatto (scala 5×5), proprietà violate e domini nel report e nelle missioni | Dal prototipo: rende il report utilizzabile come valutazione del rischio. La probabilità si ricava da quanto il Red è avanzato lungo la catena (5 se ha completato la missione) |
| 2026-12-05 | Dwell time nel report, con il riferimento a M-Trends 2026 (14 giorni di mediana nel 2025) | Il prototipo citava 191 giorni, un dato di circa dieci anni fa; la mediana attuale è molto più bassa |
| 2026-12-05 | Non ripresi dal prototipo: «Sistema 1 limbico-rettiliano 95%» e WPScan come armamento | Il primo è divulgazione senza base scientifica solida; WPScan è uno strumento di ricognizione (scansione attiva), non di armamento |
| 2026-12-07 | CVE reali nelle schede: CVE-2021-21220 (V8 di Chrome) per lo sfruttamento del browser, CVE-2020-6287 (SAP RECON) per il gestionale | L'idea chiedeva che ogni carta fosse tracciabile su NVD; la CVE del browser è nel catalogo CISA KEV e ha un modulo Metasploit, quindi si può riprodurre in laboratorio |
| 2026-12-07 | Matrice di tracciabilità e report di riferimento generati da `tools/genera_kill_chain.py` | Stessi dati del gioco: matrice e report non possono divergere dalle carte. La CI controlla anche `docs/report/` |
| 2026-12-07 | Pressione simulata dell'impianto a fine partita nella missione su PetroNova | È il "momento forte" dell'idea: l'attacco esce dallo schermo e tocca un valore fisico. Valori fittizi (limite 12 bar) |
| 2026-12-07 | Laboratorio su un solo PC Windows (16 GB) con VirtualBox, uno scenario alla volta | È il PC della presentazione; all'esame bastano evidenze registrate e una demo breve |
| 2026-12-07 | Cinque segmenti con reti interne VirtualBox e firewall OPNsense, SOC su host-only | La segmentazione deve vedersi; le reti interne non toccano il PC, quindi solo il firewall collega le aziende |
| 2026-12-07 | Docker dentro le VM Linux invece di Docker Desktop | Docker Desktop richiede Hyper-V/WSL2, che rallenta VirtualBox su Windows |
| 2026-12-07 | Due profili di regole: catena aperta e catena spezzata | La stessa rete mostra prima l'attacco e poi l'effetto delle difese del Blue |
| 2026-12-07 | Il vettore d'ingresso dipende dalle scoperte della ricognizione; il Blue lo scopre dagli alert | Risposte di Andrea al questionario di progetto (vedi Laboratorio › Progetto) |
