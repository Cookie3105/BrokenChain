# Detection, Prevention, Response

| Unità | Compito | Strumenti open source | Metrica |
|-------|---------|-----------------------|---------|
| SOC (Detection) | Vedere l'attacco: log, correlazione, alert | Wazuh, Suricata, Zeek, Sysmon, Sigma | Tempo medio di rilevamento (MTTD) |
| CSIRT (Prevention) | Controlli che spezzano la catena in anticipo | Hardening, patch, MISP, OpenVAS | Fasi bloccate prima dell'impatto |
| Support Unit (Response) | Contenere, eradicare, ripristinare, comunicare | TheHive, Velociraptor, backup | Tempo medio di contenimento (MTTR) |

## Come lavorano insieme

Le tre unità coprono momenti diversi dello stesso attacco, e nessuna basta da sola:

- **Prima** dell'attacco il CSIRT riduce le occasioni: patch, filtri, configurazioni sicure, formazione.
  Un controllo preventivo copre una fase della Kill Chain, ma non è infallibile.
- **Durante** l'attacco il SOC lo vede: ogni tecnica fa rumore nei log, e più azioni rumorose di fila
  fanno scattare la correlazione del SIEM anche quando nessuna, da sola, era stata notata.
- **Dopo** il rilevamento la Support Unit risponde: contiene, elimina la presenza dell'attaccante,
  ripristina i sistemi e rispetta le scadenze di notifica (NIS2 e GDPR, vedi
  [Gestione degli incidenti](../teoria/gestione-incidenti.md)).

Nel gioco il Blue muove le tre unità a ogni turno, una per ciascun obiettivo. Quale controllo di ogni
unità ferma ogni fase è descritto nelle pagine della [Kill Chain](../kill-chain/index.md); il
collegamento tecnica per tecnica è nella [matrice di tracciabilità](../kill-chain/tracciabilita.md).

## I cinque controlli che spezzano la catena

| Controllo | Unità | Dove spezza la catena |
|-----------|-------|-----------------------|
| Patch management | CSIRT | Browser di Fin-Edu (fase 4) e gestionale di GestioPro (fase 7): avrebbe fermato tutto all'origine |
| Backup isolati e immutabili | CSIRT e Support Unit | Ransomware: è l'unica vera rete di salvataggio se il backup non sta sulla stessa share |
| Zero Trust tra fornitore e cliente | CSIRT | Il salto da GestioPro a PetroNova |
| Segmentazione IT/OT (modello Purdue) | CSIRT | L'arrivo all'impianto: l'ultima barriera prima dell'impatto fisico |
| Monitoraggio delle anomalie (UEBA) | SOC | Il cryptomining silenzioso e gli accessi anomali del fornitore |

Il perché di ciascuno è spiegato in [Teoria › Difesa in profondità](../teoria/difesa-in-profondita.md).
