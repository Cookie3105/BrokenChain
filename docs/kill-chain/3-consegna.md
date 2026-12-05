# 3. Consegna

*Delivery* · Azienda coinvolta: **Fin-Edu Academy**

**Obiettivo dell'attaccante.** Far arrivare il link malevolo a un dipendente.

## Cosa succede nello scenario

Un'e-mail di spear phishing, che imita un avviso della segreteria didattica, porta un'impiegata dell'amministrazione sulla pagina malevola.

## Pattern di attacco

### [CAPEC-98](https://capec.mitre.org/data/definitions/98.html) Phishing

Pattern CAPEC

L'attaccante si finge una fonte affidabile (banca, collega, servizio interno) per indurre la vittima a cliccare un link, aprire un allegato o consegnare credenziali. Colpisce le persone prima della tecnologia.

### [CAPEC-163](https://capec.mitre.org/data/definitions/163.html) Spear Phishing

*Spear phishing* · Pattern CAPEC

Variante mirata del phishing: il messaggio è personalizzato con nome, ruolo e contesto reale della vittima. È molto più credibile di un'e-mail di massa e quindi più efficace.

## Tecniche ATT&CK

### [T1566.002](https://attack.mitre.org/techniques/T1566/002/) Phishing: Spearphishing Link

*Spear phishing con link* · Tattica ATT&CK: Initial Access

Un'e-mail scritta per una persona precisa la convince a cliccare un link verso una pagina controllata dall'attaccante. Non avendo allegati, supera più facilmente i filtri antivirus della posta.

### [T1189](https://attack.mitre.org/techniques/T1189/) Drive-by Compromise

*Compromissione drive-by* · Tattica ATT&CK: Initial Access

La vittima viene compromessa solo visitando una pagina web che contiene codice malevolo, senza scaricare nulla di proposito. Di solito il codice sfrutta una vulnerabilità del browser o di un suo componente.

**Strumenti usati in laboratorio:** GoPhish, MailHog, swaks.

## Come si spezza la catena in questa fase

### Detection (SOC)

**Analisi delle e-mail** — *Wazuh, log del mail server*

Il SOC analizza i log del server di posta cercando mittenti che imitano domini interni, link verso domini appena registrati e invii anomali. Così il phishing viene notato anche quando supera i filtri.

*Nello scenario.* Alert su mittenti simili a domini interni e su link verso domini appena registrati.

### Prevention (CSIRT)

**Filtro e autenticazione della posta** — *SPF, DKIM, DMARC, awareness*

SPF, DKIM e DMARC permettono al server di posta di verificare che un'e-mail arrivi davvero dal dominio dichiarato e di scartare i falsi. La formazione del personale aggiunge l'ultima barriera: la persona che riconosce il messaggio sospetto.

*Nello scenario.* Rifiutare le e-mail che falsificano il dominio e formare il personale a riconoscerle.

### Response (Support Unit)

**Quarantena** — *Mail server, TheHive*

L'e-mail malevola viene tolta da tutte le caselle che l'hanno ricevuta e chi l'ha aperta viene avvisato. Si apre un caso che segue l'incidente fino alla chiusura.

*Nello scenario.* Rimuovere l'e-mail da tutte le caselle, avvisare chi l'ha ricevuta, aprire un caso.
