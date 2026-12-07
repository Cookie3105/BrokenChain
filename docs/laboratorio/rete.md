# Rete segmentata

Il laboratorio riproduce le tre aziende come **segmenti di rete separati**, collegati da un unico
firewall (OPNsense). I passaggi che il firewall permette tra un'azienda e l'altra sono la **catena di
fiducia**: rapporti commerciali reali che l'attaccante sfrutta. Le difese del Blue li restringono.
Nessun segmento ha un'uscita verso Internet o verso la rete di casa.

Requisiti: Windows con Oracle VirtualBox 7, circa 12 GB di RAM liberi con uno scenario attivo.
Docker gira **dentro** le VM Linux, quindi non servono Docker Desktop né Hyper-V.

## Schema

```mermaid
flowchart TB
    INT["Internet simulato<br/>10.10.99.0/24<br/>Kali .10"]
    FW{{"OPNsense<br/>firewall + Suricata"}}
    FE["Fin-Edu<br/>10.10.1.0/24<br/>postazione .10 · mail e sito .20"]
    GP["GestioPro<br/>10.10.2.0/24<br/>portale ERP .10"]
    PIT["PetroNova IT<br/>10.10.3.0/24<br/>jump host .10"]
    POT["PetroNova OT<br/>10.10.4.0/24<br/>PLC .10 · HMI .20 · processo .30"]
    SOC["SOC<br/>10.10.50.0/24<br/>PC Windows .1 · Wazuh .10"]
    INT --- FW
    FW --- FE
    FW --- GP
    FW --- PIT
    FW --- POT
    FW --- SOC
```

## Piano degli indirizzi

| Segmento | Rete VirtualBox | Interfaccia OPNsense | Rete | Gateway | Macchine |
|----------|-----------------|----------------------|------|---------|----------|
| SOC e gestione | host-only (PC Windows .1) | em0, LAN | 10.10.50.0/24 | 10.10.50.2 | Wazuh .10 |
| Internet simulato | interna `bc-internet` | em1, WAN | 10.10.99.0/24 | 10.10.99.1 | Kali .10 |
| Fin-Edu | interna `bc-finedu` | em2, FINEDU | 10.10.1.0/24 | 10.10.1.1 | postazione .10, mail e sito .20 |
| GestioPro | interna `bc-gestiopro` | em3, GESTIOPRO | 10.10.2.0/24 | 10.10.2.1 | portale ERP .10 |
| PetroNova IT | interna `bc-petronova-it` | em4, PNIT | 10.10.3.0/24 | 10.10.3.1 | jump host .10 |
| PetroNova OT | interna `bc-petronova-ot` | em5, PNOT | 10.10.4.0/24 | 10.10.4.1 | OpenPLC .10, HMI FUXA .20, simulatore .30 |

Le reti **interne** di VirtualBox non toccano il PC Windows: solo il firewall le collega tra loro.
L'unica rete **host-only** è quella del SOC, dove il PC fa da postazione dell'analista e apre le
console web di OPNsense e Wazuh. OPNsense non ha una rotta predefinita: un pacchetto verso Internet
non ha dove andare.

## Due profili di regole

Il laboratorio parte con la **catena aperta**, cioè le configurazioni deboli che il Red sfrutta.
La **catena spezzata** è lo stato dopo le difese del Blue. Si passa da una all'altra attivando o
disattivando le regole segnate in OPNsense.

| Da | A | Porta | Catena aperta | Catena spezzata | Controllo Blue |
|----|---|-------|---------------|-----------------|----------------|
| Internet | Fin-Edu mail e sito (.1.20) | 25, 80 | sì | sì | Filtro mail e awareness (la porta resta aperta, cambia il contenuto) |
| Internet | Portale GestioPro (.2.10) | 443 | sì | sì | Patch management, WAF |
| Internet | Jump host PetroNova (.3.10) | 22 | **sì** | no | Manutenzione accessibile solo dal fornitore, con MFA |
| Fin-Edu | Portale GestioPro (.2.10) | 443 | sì | sì | Fin-Edu è cliente: resta, sotto monitoraggio |
| GestioPro | Jump host PetroNova (.3.10) | 22 | sì | sì, con MFA e accesso a tempo | Zero-trust fornitore, accesso just-in-time |
| PetroNova IT | PLC (.4.10) | 502 Modbus | **sì** | no | Segmentazione IT/OT (modello Purdue) |
| PetroNova IT | HMI FUXA (.4.20) | 1881 | sì | sì, sola lettura | Segmentazione IT/OT |
| Tutti | Wazuh (.50.10) | 1514, 1515 | sì | sì | Unico flusso sempre attivo: i log |
| Tutti | Internet vero | tutte | no | no | Regola di ingaggio, non negoziabile |

Tutto il resto è bloccato: OPNsense scarta il traffico che nessuna regola permette.

## Passi

### 1. Reti e firewall

In PowerShell, dalla cartella `lab\rete` del repository:

```powershell
.\crea-lab.ps1 -Azione reti
.\crea-lab.ps1 -Azione opnsense -Iso C:\percorso\OPNsense-dvd-amd64.iso
```

La ISO si scarica da [opnsense.org](https://opnsense.org/download/) (immagine *dvd*, architettura
*amd64*). Lo script crea la VM `bc-opnsense` con sei schede di rete, già collegate ai segmenti nell'ordine
della tabella. Se Windows blocca lo script: `Set-ExecutionPolicy -Scope Process Bypass`.

### 2. OPNsense

1. Avvia `bc-opnsense`, accedi come `installer` (password `opnsense`) e installa sul disco. Poi togli la ISO.
2. Dalla console: opzione **1** per assegnare le interfacce (LAN `em0`, WAN `em1`, poi `em2`-`em5` come
   opzionali), opzione **2** per dare a LAN l'indirizzo `10.10.50.2/24` e a WAN `10.10.99.1/24`, senza
   gateway a monte.
3. Dal PC apri `https://10.10.50.2`. Rinomina le interfacce opzionali (FINEDU, GESTIOPRO, PNIT, PNOT),
   abilitale e assegna a ognuna, come indirizzo, il gateway della tabella.
4. Su WAN togli la spunta **Block private networks**: qui la "Internet" usa indirizzi privati.
5. Scrivi le regole della tabella sull'interfaccia da cui parte il traffico. Le regole che valgono solo
   per la catena aperta (in grassetto) hanno la descrizione che inizia con `APERTA:`: per passare alla
   catena spezzata basta disattivarle.
6. **Services → Intrusion Detection**: abilita Suricata in modalità IDS sulle interfacce WAN, GESTIOPRO
   e PNOT, con le regole ET Open. Invia i log a Wazuh (System → Settings → Logging → Remote, verso
   `10.10.50.10`).
7. Fai lo **snapshot** `rete-pulita` della VM.

!!! note "Aggiornamenti e regole di Suricata"
    OPNsense ha bisogno di Internet una volta sola, per gli aggiornamenti e per scaricare le regole ET Open.
    Fallo **prima** di accendere qualsiasi altra macchina del laboratorio: aggiungi alla VM spenta una
    settima scheda NAT, scarica, spegni, togli la scheda e solo dopo fai lo snapshot.

### 3. Kali e le altre macchine

Importa l'immagine VirtualBox ufficiale di Kali, poi collegala al segmento giusto (VM spenta):

```powershell
.\crea-lab.ps1 -Azione collega -Vm "nome-della-vm-kali" -Segmento internet
```

Dentro Kali imposta l'indirizzo fisso `10.10.99.10/24` con gateway `10.10.99.1`. Le altre macchine si
collegano allo stesso modo al loro segmento nei passi successivi del laboratorio.

!!! warning "Immagini e aggiornamenti"
    Le immagini Docker e i pacchetti si scaricano **prima** di collegare una VM al laboratorio, con una
    scheda NAT temporanea. Il comando `collega` spegne tutte le altre schede: dopo, la VM non esce più.

## Verifica dell'isolamento

Da ogni VM Linux del laboratorio:

```bash
./verifica-isolamento.sh internet aperta    # segmento e profilo
```

Lo script prova ogni flusso della tabella che parte da quel segmento e dice se il firewall si comporta
come previsto. Una porta **rifiutata** conta come passata: vuol dire che il firewall l'ha lasciata
passare e che il servizio non è ancora acceso. Una porta **bloccata** (nessuna risposta) è il firewall
che scarta. Le prove verso Internet vero devono essere sempre bloccate: se una passa, il laboratorio si
ferma e si ripristina lo snapshot (regola 5 delle [regole di ingaggio](index.md)).

Prima di usarlo si può controllare lo script stesso con `./verifica-isolamento.sh autotest`.

Le prove verso macchine non ancora create risultano bloccate anche quando la regola c'è: vanno ripetute
alla fine di ogni passo del laboratorio, quando le macchine di quel segmento esistono.
