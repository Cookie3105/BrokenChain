# 3. Consegna

*Delivery* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Far arrivare il link malevolo a un dipendente.

## Cosa succede nello scenario

Un'e-mail di spear phishing, che imita un avviso della segreteria didattica, porta un'impiegata dell'amministrazione sulla pagina malevola.

## Pattern di attacco e tecniche

| Tipo | Riferimento |
|------|-------------|
| Pattern CAPEC | [CAPEC-98](https://capec.mitre.org/data/definitions/98.html) Phishing |
| Pattern CAPEC | [CAPEC-163](https://capec.mitre.org/data/definitions/163.html) Spear Phishing |
| Tecnica ATT&CK | [T1566.002](https://attack.mitre.org/techniques/T1566/002/) Phishing: Spearphishing Link |
| Tecnica ATT&CK | [T1189](https://attack.mitre.org/techniques/T1189/) Drive-by Compromise |

**Strumenti usati in laboratorio:** GoPhish, MailHog, swaks.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Analisi delle e-mail** — *Wazuh, log del mail server*. Alert su mittenti simili a domini interni e su link verso domini appena registrati.

### Prevention (CSIRT)

**Filtro e autenticazione della posta** — *SPF, DKIM, DMARC, awareness*. Rifiutare le e-mail che falsificano il dominio e formare il personale a riconoscerle.

### Response (Support Unit)

**Quarantena** — *Mail server, TheHive*. Rimuovere l'e-mail da tutte le caselle, avvisare chi l'ha ricevuta, aprire un caso.
