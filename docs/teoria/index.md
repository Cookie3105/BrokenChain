# Teoria

Questa sezione raccoglie i concetti che motivano ogni scelta del caso di studio. Ogni pagina chiude con
il paragrafo **Come lo usiamo in BrokenChain**, che collega la teoria a una decisione concreta.

| Argomento | Domanda a cui risponde |
|-----------|------------------------|
| [Pattern di attacco](pattern-di-attacco.md) | Con quale meccanismo si sfrutta una vulnerabilità? |
| [MITRE ATT&CK](mitre-attack.md) | Come si osserva e si descrive in modo standard ciò che fa l'attaccante? |
| [Cyber Kill Chain](kill-chain.md) | Perché un attacco si può interrompere fermando una sola fase? |
| [Difesa in profondità](difesa-in-profondita.md) | Perché servono più controlli diversi, e dove metterli? |
| [Gestione degli incidenti](gestione-incidenti.md) | Chi fa cosa tra SOC, CSIRT e Support Unit? |
| [Attacchi alla supply chain](supply-chain.md) | Perché l'attacco colpisce un ecosistema e non un'azienda? |

```mermaid
flowchart LR
  CVE[CVE<br/>vulnerabilità specifica] --> CWE[CWE<br/>tipo di debolezza]
  CWE --> CAPEC[CAPEC<br/>pattern di attacco]
  CAPEC --> ATTACK[ATT&CK<br/>tecnica osservata]
  ATTACK --> KC[Kill Chain<br/>fase dell'attacco]
  KC --> CTRL[Controllo<br/>SOC · CSIRT · Support Unit]
```

Il diagramma mostra il filo logico del progetto: da una vulnerabilità concreta si risale al tipo di
debolezza, al meccanismo con cui la si sfrutta, al comportamento osservabile, alla fase dell'attacco
in cui avviene e infine al controllo che la ferma.
