# Cyber Kill Chain

La **Cyber Kill Chain** è stata proposta nel 2011 da Hutchins, Cloppert e Amin di Lockheed Martin. L'idea
centrale: un'intrusione mirata è una sequenza di fasi che dipendono l'una dall'altra, quindi **basta
interromperne una per fermare l'attacco**. Il difensore non deve vincere ovunque; l'attaccante sì.

## Le sette fasi

| # | Fase | Cosa fa l'attaccante |
|---|------|----------------------|
| 1 | Ricognizione | Raccoglie informazioni su persone, sistemi e fornitori |
| 2 | Armamento | Prepara il payload adatto alla vittima |
| 3 | Consegna | Fa arrivare il payload (e-mail, sito web, supporto rimovibile) |
| 4 | Sfruttamento | Esegue codice sfruttando una vulnerabilità o l'utente |
| 5 | Installazione | Si assicura la persistenza sul sistema |
| 6 | Comando e controllo | Apre un canale per guidare la macchina da remoto |
| 7 | Azioni sull'obiettivo | Ruba, cifra, distrugge o si sposta verso il bersaglio vero |

## La matrice delle contromisure

Lo stesso articolo propone di pianificare la difesa con una matrice *fase × azione*. Le azioni sono sei:

| Azione | Significato | Unità di BrokenChain |
|--------|-------------|----------------------|
| Detect | Accorgersi che la fase è in corso | SOC |
| Deny | Impedire che la fase riesca | CSIRT |
| Disrupt | Interrompere la fase mentre avviene | Support Unit |
| Degrade | Rallentarla o renderla meno efficace | CSIRT, Support Unit |
| Deceive | Ingannare l'attaccante (es. honeypot) | SOC |
| Destroy | Neutralizzare la capacità offensiva | Fuori dal perimetro del progetto |

## Limiti del modello

- È nata per intrusioni da Internet verso una rete; descrive poco ciò che succede **dopo** il primo
  accesso (movimento laterale, escalation).
- Le fasi 1 e 2 avvengono quasi tutte dal lato dell'attaccante: il difensore le vede poco.
- Per questo è stata estesa dalla **Unified Kill Chain** (Pols, 2017), che aggiunge le fasi interne
  raggruppate in *In*, *Through* e *Out*.

## Come lo usiamo in BrokenChain

- Le sette fasi sono l'asse del sito, del gioco e del report: semplici da presentare e riconosciute da
  tutti.
- Il limite sul "dopo il primo accesso" è proprio ciò che lo scenario mette in scena: la fase 7 di
  Fin-Edu diventa l'ingresso in GestioPro, e la fase 7 di GestioPro l'ingresso in PetroNova. È una
  **catena di kill chain**, che mostriamo esplicitamente nella fase
  [Azioni sull'obiettivo](../kill-chain/7-azioni-obiettivo.md).
- Ogni fase ha un controllo di Detection, Prevention e Response, ricavato dalla matrice delle contromisure.

## Fonti

- [Lockheed Martin, The Cyber Kill Chain](https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html)
- Hutchins, Cloppert, Amin, *Intelligence-Driven Computer Network Defense Informed by Analysis of
  Adversary Campaigns and Intrusion Kill Chains*, 2011
- [P. Pols, The Unified Kill Chain](https://www.unifiedkillchain.com/)
