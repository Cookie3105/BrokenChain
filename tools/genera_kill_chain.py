"""Genera le pagine docs/kill-chain/ a partire da game/data/killchain.json.

Gioco e documentazione leggono lo stesso file: così non possono divergere.
Uso: python tools/genera_kill_chain.py
"""
import json
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
DATI = RADICE / "game" / "data" / "killchain.json"
USCITA = RADICE / "docs" / "kill-chain"


def link_tecnica(t):
    return f"[{t['id']}](https://attack.mitre.org/techniques/{t['id'].replace('.', '/')}/) {t['nome']}"


def link_pattern(p):
    numero = p["id"].split("-")[1]
    return f"[{p['id']}](https://capec.mitre.org/data/definitions/{numero}.html) {p['nome']}"


def pagina_fase(fase, dati):
    aziende, unita = dati["aziende"], dati["unita"]
    righe = [
        f"# {fase['numero']}. {fase['nome']}",
        "",
        f"*{fase['nome_en']}* · Azienda coinvolta: **{aziende[fase['evento']['azienda']]}**",
        "",
        f"**Obiettivo dell'attaccante.** {fase['obiettivo_attaccante']}",
        "",
        "## Cosa succede nello scenario",
        "",
        fase["evento"]["descrizione"],
        "",
        "## Pattern di attacco e tecniche",
        "",
        "| Tipo | Riferimento |",
        "|------|-------------|",
    ]
    if fase["pattern"]:
        righe += [f"| Pattern CAPEC | {link_pattern(p)} |" for p in fase["pattern"]]
    else:
        righe.append("| Pattern CAPEC | Nessun pattern specifico: la fase descrive un canale, non lo sfruttamento di una debolezza |")
    righe += [f"| Tecnica ATT&CK | {link_tecnica(t)} |" for t in fase["tecniche"]]
    righe += ["", f"**Strumenti usati in laboratorio:** {', '.join(fase['strumenti'])}.", ""]
    if fase.get("varianti"):
        righe += ["## Varianti giocabili", "", "| Obiettivo | Azienda | Tecniche |", "|-----------|---------|----------|"]
        righe += [f"| {v['nome']} | {aziende[v['azienda']]} | {', '.join(v['tecniche'])} |" for v in fase["varianti"]]
        righe.append("")
    righe += ["## Come si spezza la catena in questa fase", ""]
    for chiave in ("detection", "prevention", "response"):
        u = unita[chiave]
        righe += [f"### {u['nome']} ({u['sigla']})", ""]
        for c in fase["controlli"][chiave]:
            righe += [f"**{c['nome']}** — *{c['strumento']}*. {c['dettaglio']}", ""]
    return "\n".join(righe)


def pagina_indice(dati):
    righe = [
        "# Mappatura della Kill Chain",
        "",
        "Ogni fase della Cyber Kill Chain di Lockheed Martin è collegata a un pattern di attacco CAPEC,",
        "alle tecniche MITRE ATT&CK osservabili e a un controllo per ciascuna unità difensiva.",
        "Il perché di questa scelta è spiegato in [Teoria › Cyber Kill Chain](../teoria/kill-chain.md).",
        "",
        "```mermaid",
        "flowchart LR",
    ]
    nodi = [f"  F{f['numero']}[\"{f['numero']}. {f['nome']}\"]" for f in dati["fasi"]]
    righe += nodi
    righe.append("  " + " --> ".join(f"F{f['numero']}" for f in dati["fasi"]))
    righe += [
        "```",
        "",
        "| # | Fase | Pattern CAPEC | Tecniche ATT&CK | Detection (SOC) | Prevention (CSIRT) | Response (Support Unit) |",
        "|---|------|---------------|-----------------|-----------------|--------------------|-------------------------|",
    ]
    for f in dati["fasi"]:
        pattern = ", ".join(p["id"] for p in f["pattern"]) or "—"
        tecniche = ", ".join(t["id"] for t in f["tecniche"])
        c = f["controlli"]
        righe.append(
            f"| {f['numero']} | [{f['nome']}]({f['numero']}-{f['id']}.md) | {pattern} | {tecniche} | "
            f"{c['detection'][0]['nome']} | {c['prevention'][0]['nome']} | {c['response'][0]['nome']} |"
        )
    righe += ["", "Fonti: " + " · ".join(f"[{s['nome']}]({s['url']})" for s in dati["meta"]["fonti"])
              + f" (consultate il {dati['meta']['consultato']}).", ""]
    return "\n".join(righe)


def main():
    dati = json.loads(DATI.read_text(encoding="utf-8"))
    USCITA.mkdir(parents=True, exist_ok=True)
    (USCITA / "index.md").write_text(pagina_indice(dati), encoding="utf-8")
    for fase in dati["fasi"]:
        (USCITA / f"{fase['numero']}-{fase['id']}.md").write_text(pagina_fase(fase, dati), encoding="utf-8")
    print(f"Generate {len(dati['fasi']) + 1} pagine in {USCITA}")


if __name__ == "__main__":
    main()
