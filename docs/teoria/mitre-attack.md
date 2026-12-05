# MITRE ATT&CK

**MITRE ATT&CK** è una base di conoscenza pubblica dei comportamenti degli attaccanti osservati in
attacchi reali. Se CAPEC spiega *come si sfrutta una debolezza*, ATT&CK descrive *cosa fa
l'attaccante* prima, durante e dopo, in un linguaggio comune tra chi attacca e chi difende.

## Struttura

| Livello | Significato | Esempio |
|---------|-------------|---------|
| Tattica | Lo scopo dell'attaccante in quel momento ("perché") | Initial Access |
| Tecnica | Il modo in cui lo raggiunge ("come") | T1566 Phishing |
| Sotto-tecnica | Una variante precisa della tecnica | T1566.002 Spearphishing Link |
| Procedura | Come un gruppo reale l'ha messa in pratica | Campagne documentate nella scheda della tecnica |

Ogni tecnica ha anche le sezioni **Detection** e **Mitigations**, che usiamo per scegliere i controlli
di SOC e CSIRT.

## Due matrici

- **Enterprise**: sistemi IT (Windows, Linux, cloud, rete). Copre Fin-Edu e GestioPro.
- **ICS** (Industrial Control Systems): impianti e sistemi di controllo industriale. Copre PetroNova,
  con tecniche come T0831 *Manipulation of Control* e T0826 *Loss of Availability*.

## Come lo usiamo in BrokenChain

- Ogni carta del gioco e ogni evento del report riporta l'ID ATT&CK della tecnica: così ogni mossa è
  verificabile su una fonte pubblica.
- I nomi e gli ID sono stati presi direttamente dai dati ufficiali STIX di MITRE, non riscritti a memoria.
- Gli strumenti di emulazione open source (MITRE Caldera, Atomic Red Team) sono organizzati per ID
  ATT&CK, quindi le prove di laboratorio si collegano alla mappatura senza traduzioni.

## Fonti

- [MITRE ATT&CK](https://attack.mitre.org/)
- [Dati STIX di ATT&CK Enterprise e ICS](https://github.com/mitre/cti)
