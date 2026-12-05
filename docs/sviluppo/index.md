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
| 2026-12-05 | Tutorial in nove passi in una finestra sopra il gioco | Si apre in qualsiasi momento senza perdere la partita; usa gli stessi componenti dell'interfaccia (carta tecnica, selettore delle fasi, allerte) così si impara leggendo ciò che poi si vede in partita |
| 2026-12-05 | Tattiche ATT&CK prese dai dati STIX attuali | Nella versione corrente TA0005 si chiama *Stealth* (prima *Defense Evasion*): T1070 e T1078 la riportano così |
