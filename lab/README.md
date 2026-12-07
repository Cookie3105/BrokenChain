# Laboratorio

Configurazioni e script del laboratorio isolato. Leggere prima le regole di ingaggio in
`docs/laboratorio/index.md` e il [DISCLAIMER](../DISCLAIMER.md).

| Cartella | Contenuto |
|----------|-----------|
| `rete/crea-lab.ps1` | Crea in VirtualBox (Windows) la rete SOC, la VM OPNsense e collega le VM ai segmenti |
| `rete/verifica-isolamento.sh` | Controlla da una VM Linux che i flussi tra segmenti siano quelli attesi |

Guida passo passo: `docs/laboratorio/rete.md`.
