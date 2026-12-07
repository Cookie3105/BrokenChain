# Le tre aziende

| Azienda | Ruolo nella catena | Ispirazione reale | Asset critico |
|---------|--------------------|-------------------|---------------|
| Fin-Edu Academy | Anello debole, e-learning bancario | Ransomware raccontato a lezione | Postazioni, file share, backup |
| GestioPro ERP SpA | Fornitore del gestionale | CVE-2020-6287 (SAP RECON) | Dati ERP, credenziali di integrazione |
| PetroNova Refining | Cliente con impianto industriale | Impatto OT nel settore energetico | Rete OT, PLC e HMI simulati |

## La catena di fiducia

```mermaid
flowchart LR
  A[Fin-Edu Academy] -->|usa il gestionale di| B[GestioPro ERP]
  B -->|fornisce e aggiorna il software di| C[PetroNova Refining]
```

Le tre aziende non si attaccano a vicenda: si fidano. Fin-Edu ha credenziali per collegarsi al
gestionale di GestioPro, e GestioPro distribuisce aggiornamenti a PetroNova. L'attaccante non deve
forzare tre porte: gli basta la più debole, poi usa la fiducia già concessa per passare alle altre. È
la stessa dinamica degli attacchi reali alla supply chain, come SolarWinds e Kaseya, descritti in
[Teoria › Attacchi alla supply chain](../teoria/supply-chain.md).

## L'attacco di riferimento in breve

1. Il Red raccoglie da fonti pubbliche le e-mail del personale di Fin-Edu e scopre che il portale
   chiede di usare un browser datato.
2. Un'e-mail di spear phishing porta un'impiegata su una pagina che sfrutta il browser non aggiornato
   (parallelo reale: [CVE-2021-21220](https://nvd.nist.gov/vuln/detail/CVE-2021-21220)).
3. Sulla postazione il Red trova le credenziali con cui Fin-Edu accede al gestionale di GestioPro.
4. Nel gestionale sfrutta una falla di autenticazione nota e mai corretta (parallelo reale:
   [CVE-2020-6287](https://nvd.nist.gov/vuln/detail/CVE-2020-6287), SAP RECON).
5. Da qui sceglie la missione: cryptomining o ransomware su Fin-Edu, furto di dati da GestioPro, oppure
   codice nell'aggiornamento per PetroNova, fino a manipolare un controllore dell'impianto.

La cronologia completa, fase per fase e con i controlli che l'avrebbero fermata, è nel
[report cronologico](../report/index.md).
