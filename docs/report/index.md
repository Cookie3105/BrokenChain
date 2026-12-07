# Report cronologico

Il report riporta gli eventi dell'attacco di riferimento in ordine di tempo, con fase della Kill Chain,
tecnica ATT&CK e, per ciascuna unità difensiva, il controllo che avrebbe spezzato la catena in quel punto.
Il gioco genera un report con lo stesso formato alla fine di ogni partita.

| # | Fase | Azienda | Evento | Tecniche | SOC (Detection) | CSIRT (Prevention) | Support Unit (Response) |
|---|------|---------|--------|----------|---|---|---|
| 1 | [Ricognizione](../kill-chain/1-ricognizione.md) | Fin-Edu Academy | Il Red raccoglie gli indirizzi e-mail del personale dal sito pubblico e consulta database aperti come Shodan senza toccare i sistemi di Fin-Edu (ricognizione passiva); per fare prima può anche scansionare il portale e-learning (ricognizione attiva). Scopre che il portale invita a usare un browser datato e che GestioPro è il fornitore del gestionale. | T1589, T1596, T1595 | Rilevamento scansioni | Riduzione della superficie esposta | Blocco e watchlist |
| 2 | [Armamento](../kill-chain/2-armamento.md) | Fin-Edu Academy | Il Red prepara una pagina web che sfrutta una vulnerabilità nota del browser datato e un payload che apre una sessione verso il suo server. | T1587.001, T1588 | Threat intelligence | Vulnerability management | Aggiornamento firme |
| 3 | [Consegna](../kill-chain/3-consegna.md) | Fin-Edu Academy | Un'e-mail di spear phishing, che imita un avviso della segreteria didattica, porta un'impiegata dell'amministrazione sulla pagina malevola. | T1566.002, T1189 | Analisi delle e-mail | Filtro e autenticazione della posta | Quarantena |
| 4 | [Sfruttamento](../kill-chain/4-sfruttamento.md) | Fin-Edu Academy | L'impiegata apre il link: il browser non aggiornato viene sfruttato e il Red ottiene l'esecuzione di codice sulla sua postazione. | T1203, T1059 | Processi anomali | Patch management | Isolamento dell'host |
| 5 | [Installazione](../kill-chain/5-installazione.md) | Fin-Edu Academy | Il Red crea un'attività pianificata per riaprire la sessione e trova sulla postazione le credenziali che Fin-Edu usa per collegarsi al gestionale di GestioPro. | T1053.005, T1078 | Nuove attività pianificate | EDR e privilegio minimo | Eradicazione |
| 6 | [Comando e controllo](../kill-chain/6-comando-controllo.md) | Fin-Edu Academy | La postazione contatta a intervalli regolari il server del Red via HTTPS, mescolandosi al traffico web normale. | T1071.001 | Rilevamento del beaconing | Filtro del traffico in uscita | Taglio del canale |
| 7 | [Azioni sull'obiettivo](../kill-chain/7-azioni-obiettivo.md) | PetroNova Refining | Con le credenziali rubate il Red entra nel gestionale di GestioPro, sfrutta una falla di autenticazione nota e mai corretta, inserisce codice nell'aggiornamento distribuito ai clienti e, dentro PetroNova, altera i valori di un controllore simulato. | T1199, T1190, T1195.002, T0831, T0826 | Monitoraggio OT e UEBA | Zero Trust e segmentazione IT/OT | Ripristino e comunicazione |

Nella fase 7 la riga descrive la missione più lunga, l'impatto sull'impianto di PetroNova;
le altre missioni sono nella pagina della [fase 7](../kill-chain/7-azioni-obiettivo.md).
