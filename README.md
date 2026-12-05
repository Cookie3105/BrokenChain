# BrokenChain — Operazione Catena Spezzata

Caso di studio didattico di sicurezza informatica: un laboratorio isolato con aziende,
persone e dati fittizi, accompagnato da un gioco a carte Red Team vs Blue Team basato
su tecniche MITRE ATT&CK e relative contromisure.

## Contenuto

- [`piano-di-lavoro.md`](piano-di-lavoro.md): piano di lavoro del progetto e mappatura delle attività.
- [`gioco/`](gioco/): il gioco "Operazione Catena Spezzata".
  - [`gioco/README.md`](gioco/README.md): come avviarlo e giocare su due PC.
  - [`gioco/REGOLE.md`](gioco/REGOLE.md): regole del gioco.
  - `gioco/carte.json`: mazzo delle carte.
  - `gioco/server.py`: server Python (nessuna dipendenza esterna).
  - `gioco/static/index.html`: interfaccia web.

## Avvio rapido del gioco

```
cd gioco
python server.py
```

Poi apri `http://localhost:8000` nel browser. Tutti i dettagli sono in [`gioco/README.md`](gioco/README.md).
