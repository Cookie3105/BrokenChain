# Attacchi alla supply chain

Un attacco alla **supply chain** colpisce un fornitore fidato per arrivare ai suoi clienti. Il fornitore
ha già accessi, credenziali e canali di aggiornamento verso i clienti: l'attaccante li eredita.

## Due casi reali

| Caso | Quando | Cosa è successo |
|------|--------|-----------------|
| **SolarWinds Orion** | Scoperto a dicembre 2020 | Codice malevolo (SUNBURST) inserito negli aggiornamenti ufficiali del software di monitoraggio, distribuiti a migliaia di clienti, tra cui enti governativi |
| **Kaseya VSA** | Luglio 2021 | Una vulnerabilità nel software di gestione remota usato dai fornitori di servizi IT ha permesso di distribuire ransomware ai clienti di quei fornitori |

## Le tecniche corrispondenti

- ATT&CK T1199 *Trusted Relationship*: usare l'accesso legittimo di un fornitore.
- ATT&CK T1195.002 *Compromise Software Supply Chain*: alterare il software prima che arrivi al cliente.
- CAPEC-186 *Malicious Software Update*: il pattern dell'aggiornamento malevolo.

## Come lo usiamo in BrokenChain

Lo scenario ricalca questa dinamica su tre aziende fittizie: Fin-Edu (cliente) → GestioPro (fornitore
del gestionale) → PetroNova (cliente con impianto). Il messaggio didattico è che la sicurezza di
un'azienda dipende anche da quella dei suoi fornitori, e che il controllo decisivo è il **Zero Trust**
verso il fornitore, insieme alla verifica della firma degli aggiornamenti.

## Fonti

- [CISA, Advisory AA20-352A (SolarWinds)](https://www.cisa.gov/news-events/cybersecurity-advisories/aa20-352a)
- [CISA, Kaseya VSA Supply-Chain Ransomware Attack](https://www.cisa.gov/news-events/alerts/2021/07/02/kaseya-vsa-supply-chain-ransomware-attack)
- [MITRE ATT&CK T1195.002](https://attack.mitre.org/techniques/T1195/002/)
