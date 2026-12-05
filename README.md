# BrokenChain — Operazione Catena Spezzata

Caso di studio didattico di Sicurezza Informatica: la simulazione di un attacco a una catena di
fornitura (tre aziende fittizie legate da un rapporto di fiducia) e della relativa manovra difensiva,
sotto forma di gioco **Red Team vs Blue Team**.

- **Pattern di attacco** (CAPEC) e **tecniche** (MITRE ATT&CK / ATT&CK for ICS)
- **Cyber Kill Chain** a 7 fasi, con i controlli che interrompono ogni fase
- Obiettivo difensivo in tre parti: **Detection (SOC)**, **Prevention (CSIRT)**, **Response (Support Unit)**
- **Report cronologico** degli eventi della Kill Chain
- **Schede** di due righe per ogni attacco e ogni difesa, e un **tutorial** in dieci passi dentro il gioco
- Strumenti open source (GitHub, Kali Linux) usati **solo in laboratorio isolato**

## Struttura

| Cartella | Contenuto |
|----------|-----------|
| `docs/` | Sito della documentazione (MkDocs Material) |
| `game/` | Gioco Red vs Blue: pagina statica, WebRTC e server locale opzionale |
| `lab/` | Configurazioni e script del laboratorio isolato |
| `.github/workflows/` | Build e pubblicazione su GitHub Pages |

## Sito in locale

```bash
pip install mkdocs-material
mkdocs serve
```

Il sito è poi disponibile su `http://127.0.0.1:8000`.

## Avvertenza

Progetto esclusivamente didattico. Aziende, persone e dati sono fittizi. Ogni tecnica offensiva va
riprodotta solo in un laboratorio isolato di propria proprietà. Vedi [DISCLAIMER.md](DISCLAIMER.md).

## Licenza

Codice sotto licenza MIT ([LICENSE](LICENSE)); testi e documentazione sotto
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it).
