# BrokenChain — Operazione Catena Spezzata { .bc-nascosto }

<div class="bc-eroe" markdown>
<p class="bc-etichetta">&gt; Caso di studio · Sicurezza Informatica · Red Team vs Blue Team</p>
<p class="bc-display">Catena<br>Spezzata</p>
<p class="bc-sotto">Non si attacca un'azienda.<br>Si attacca una catena.</p>

<div class="bc-azioni" markdown>
[Gioca ora](gioca/){ .md-button .md-button--primary }
[Regole del gioco](gioco/index.md){ .md-button }
[Schede di attacchi e difese](kill-chain/glossario.md){ .md-button }
</div>
</div>

> *Non serve un hacker geniale. Basta una mail aperta, un browser non aggiornato e un backup nel posto sbagliato.*

Un attacco informatico non colpisce mai un'azienda sola: colpisce un **ecosistema**. Questo caso di
studio simula un attacco che parte da una scuola di formazione, risale il fornitore del gestionale e
arriva a un impianto industriale, e mostra in quale fase e con quale controllo la catena si poteva spezzare.

```mermaid
flowchart LR
  A[Fin-Edu Academy<br/>e-learning] -->|fornitore/cliente| B[GestioPro ERP<br/>gestionale]
  B -->|fornitore/cliente| C[PetroNova Refining<br/>impianto OT]
```

## Cosa trovi in questo sito

| Sezione | Contenuto |
|---------|-----------|
| [Scenario](scenario/index.md) | Le tre aziende fittizie e i casi reali che le ispirano |
| [Teoria](teoria/index.md) | Pattern di attacco, MITRE ATT&CK, Kill Chain, difesa in profondità |
| [Kill Chain](kill-chain/index.md) | Ogni fase con pattern, tecnica, strumenti e controlli |
| [Difesa](difesa/index.md) | Detection (SOC), Prevention (CSIRT), Response (Support Unit) |
| [Laboratorio](laboratorio/index.md) | Fase 0: regole di ingaggio, perimetro e approccio dell'assessment |
| [Gioco](gioco/index.md) | Red Team vs Blue Team, giocabile da due PC · [gioca subito](gioca/) |
| [Report](report/index.md) | Ordine cronologico degli eventi della Kill Chain |
| [Sviluppo](sviluppo/index.md) | Diario del progetto e registro delle decisioni |

!!! warning "Solo a scopo didattico"
    Aziende, persone e dati sono fittizi. Ogni prova tecnica si svolge in un laboratorio isolato.
