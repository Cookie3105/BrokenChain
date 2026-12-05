# Il gioco Red vs Blue

Il Red Team avanza lungo le 7 fasi della Kill Chain; il Blue Team gestisce tre unità:
**Prevention (CSIRT)** piazza controlli, **Detection (SOC)** indaga sugli alert,
**Response (Support Unit)** contiene ed eradica.

## Giocare su due PC

| Modo | Quando usarlo |
|------|---------------|
| WebRTC dal sito | Entrambi i PC aprono il sito; l'host crea una stanza e passa il codice all'altro |
| Server locale | Rete senza Internet o che blocca il peer-to-peer: l'host avvia `python game/host-server/server.py` e l'altro PC apre l'indirizzo mostrato |
| Un solo PC | Ultima riserva: si gioca a turno sullo stesso schermo |

[Apri il gioco](../gioca/){ .md-button .md-button--primary }

!!! note "In preparazione"
