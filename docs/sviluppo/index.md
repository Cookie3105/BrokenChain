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
