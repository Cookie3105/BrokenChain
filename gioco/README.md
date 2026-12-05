# Operazione Catena Spezzata — il gioco

Gioco a carte Red Team vs Blue Team per due PC: uno fa da **host**, l'altro si collega.
È una simulazione: non esegue nessuna azione di rete reale, le carte rappresentano tecniche
MITRE ATT&CK e contromisure.

## Come si gioca su due PC

1. Serve Python 3.8 o superiore, solo sul PC host. Nessuna libreria da installare.
2. Sul PC host, dentro questa cartella:
   ```
   python server.py
   ```
   (porta diversa: `python server.py 9000`)
3. Il server stampa due indirizzi:
   - sul PC host si apre `http://localhost:8000`
   - sull'altro PC si apre `http://<IP-host>:8000`, per esempio `http://192.168.1.23:8000`
4. Ognuno sceglie la squadra (Red o Blue) e si gioca dal browser.

**Se l'altro PC non si collega:** i due PC devono essere sulla stessa rete (stesso Wi-Fi o hotspot),
e il firewall dell'host deve consentire Python sulla porta scelta (su Windows compare un avviso
la prima volta: va consentito sulle reti private). Le reti universitarie spesso isolano i dispositivi
tra loro: in quel caso usate l'hotspot del telefono, oppure una VPN mesh come Tailscale o ZeroTier
e collegatevi all'IP Tailscale/ZeroTier dell'host.

## Architettura

```
 PC HOST                                     PC CLIENT
 ┌──────────────────────────────┐            ┌──────────────┐
 │ server.py (HTTP, porta 8000) │◀── LAN ───▶│  browser     │
 │  - stato della partita       │   JSON     │  (Blue o Red)│
 │  - regole, mazzi, turni      │            └──────────────┘
 │ browser (Red o Blue)         │
 └──────────────────────────────┘
```

- Il **server è l'arbitro**: tiene mazzi, mani, turni e missione segreta. Ogni giocatore riceve
  solo ciò che gli spetta (il Blue non vede la missione del Red né la sua mano).
- I client sono pagine web che ogni secondo chiedono lo stato (`GET /api/stato`) e inviano le mosse
  (`POST /api/gioca`). Il polling è più semplice dei WebSocket e basta per un gioco a turni.
- Le carte stanno in `carte.json`: per bilanciare il gioco o aggiungere carte non serve toccare il codice.

| File | Contenuto |
|------|-----------|
| `server.py` | Server e regole del gioco |
| `carte.json` | Vettori, missioni, carte attacco e difesa, parametri |
| `static/index.html` | Interfaccia nel browser |
| `REGOLE.md` | Regolamento da leggere prima di giocare |

## Possibili estensioni

- Carte **Evento** pescate a ogni turno (es. "Patch Tuesday", "Dipendente in ferie", "Comunicato su siti falsi").
- Modalità con 4 giocatori (due Red e due Blue).
- Collegare ogni carta a uno screenshot del laboratorio come "prova" visibile al passaggio del mouse.
- Export del registro di partita per la relazione (timeline dell'attacco mappata su MITRE).
