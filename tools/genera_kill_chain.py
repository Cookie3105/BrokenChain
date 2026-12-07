"""Genera le pagine docs/kill-chain/ a partire dai dati del gioco.

Gioco e documentazione leggono gli stessi file (game/data/killchain.json, regole.json e
glossario.json): così non possono divergere. Lo script si ferma con un errore se una
tecnica, un pattern o una difesa usati nel gioco non hanno la loro descrizione.
Uso: python tools/genera_kill_chain.py
"""
import json
import sys
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
DATI = RADICE / "game" / "data"
USCITA = RADICE / "docs" / "kill-chain"
UNITA = ("detection", "prevention", "response")


def carica(nome):
    return json.loads((DATI / nome).read_text(encoding="utf-8"))


def url_tecnica(tid):
    return f"https://attack.mitre.org/techniques/{tid.replace('.', '/')}/"


def url_cve(cid):
    return f"https://nvd.nist.gov/vuln/detail/{cid}"


def url_pattern(pid):
    return f"https://capec.mitre.org/data/definitions/{pid.split('-')[1]}.html"


def scheda_tecnica(tid, glossario, livello="###"):
    t = glossario["tecniche"][tid]
    return [
        f"{livello} [{tid}]({url_tecnica(tid)}) {t['nome']}",
        "",
        f"*{t['nome_it']}* · Tattica ATT&CK: {t['tattica']}",
        "",
        t["descrizione"],
        "",
    ] + [f"**Vulnerabilità reale:** [{c['id']}]({url_cve(c['id'])}) (CVSS {c['cvss']}). {c['nota']}\n" for c in t.get("cve", [])]


def scheda_pattern(pid, glossario, livello="###"):
    p = glossario["pattern"][pid]
    return [
        f"{livello} [{pid}]({url_pattern(pid)}) {p['nome']}",
        "",
        f"*{p['nome_it']}* · Pattern CAPEC" if p["nome_it"] != p["nome"] else "Pattern CAPEC",
        "",
        p["descrizione"],
        "",
    ]


def voci_csf(c, glossario):
    return ", ".join(f"{k} {glossario['csf'][k]['nome']} ({glossario['csf'][k]['funzione']})" for k in c.get("csf", []))


def scheda_controllo(c, glossario):
    return [
        f"**{c['nome']}** — *{c['strumento']}*",
        "",
        c["descrizione"],
        "",
        f"*Nello scenario.* {c['dettaglio']}",
        "",
        f"*NIST CSF 2.0.* {voci_csf(c, glossario)}",
        "",
    ]


def verifica(kc, regole, glossario):
    """Elenca gli identificativi usati nel gioco che non hanno una descrizione."""
    mancanti = []
    tecniche = {t["id"] for f in kc["fasi"] for t in f["tecniche"]}
    tecniche |= {tid for f in kc["fasi"] for v in f.get("varianti", []) for tid in v["tecniche"]}
    tecniche |= {p["id"] for m in regole["missioni"] for p in m["passi"]}
    tecniche.add(regole["cancella_tracce"]["tecnica"]["id"])
    mancanti += [f"tecnica {t}" for t in sorted(tecniche) if t not in glossario["tecniche"]]
    pattern = {p["id"] for f in kc["fasi"] for p in f["pattern"]}
    mancanti += [f"pattern {p}" for p in sorted(pattern) if p not in glossario["pattern"]]
    for f in kc["fasi"]:
        for u in UNITA:
            mancanti += [f"difesa {c['nome']}" for c in f["controlli"][u] if not c.get("descrizione")]
    mancanti += [f"unità {u}" for u in UNITA if not kc["unita"][u].get("descrizione")]
    for f in kc["fasi"]:
        for u in UNITA:
            mancanti += [f"categoria CSF {k}" for c in f["controlli"][u] for k in c.get("csf", []) if k not in glossario["csf"]]
    return mancanti


def pagina_fase(fase, kc, glossario):
    aziende, unita = kc["aziende"], kc["unita"]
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
        "## Pattern di attacco",
        "",
    ]
    if fase["pattern"]:
        for p in fase["pattern"]:
            righe += scheda_pattern(p["id"], glossario)
    else:
        righe += ["Nessun pattern CAPEC specifico: la fase descrive un canale di comunicazione, "
                  "non lo sfruttamento di una debolezza.", ""]
    righe += ["## Tecniche ATT&CK", ""]
    for t in fase["tecniche"]:
        righe += scheda_tecnica(t["id"], glossario)
        if t.get("passiva"):
            righe += ["!!! note \"Ricognizione passiva\"",
                      "    Legge solo fonti pubbliche: non tocca i sistemi della vittima, quindi il SOC non può vederla.",
                      "    Nel gioco ha rumore zero ma riesce solo in parte dei tentativi; la ostacola solo ridurre le informazioni esposte.", ""]
    righe += [f"**Strumenti usati in laboratorio:** {', '.join(fase['strumenti'])}.", ""]
    if fase.get("varianti"):
        righe += ["## Varianti giocabili", "", "| Obiettivo | Azienda | Tecniche |", "|-----------|---------|----------|"]
        for v in fase["varianti"]:
            nomi = ", ".join(f"{tid} {glossario['tecniche'][tid]['nome_it']}" for tid in v["tecniche"])
            righe.append(f"| {v['nome']} | {aziende[v['azienda']]} | {nomi} |")
        righe += ["", "Le descrizioni di queste tecniche sono nelle [schede di attacchi e difese](glossario.md).", ""]
    righe += ["## Come si spezza la catena in questa fase", ""]
    for chiave in UNITA:
        u = unita[chiave]
        righe += [f"### {u['nome']} ({u['sigla']})", ""]
        for c in fase["controlli"][chiave]:
            righe += scheda_controllo(c, glossario)
    return "\n".join(righe)


def pagina_indice(kc):
    righe = [
        "# Mappatura della Kill Chain",
        "",
        "Ogni fase della Cyber Kill Chain di Lockheed Martin è collegata a un pattern di attacco CAPEC,",
        "alle tecniche MITRE ATT&CK osservabili e a un controllo per ciascuna unità difensiva.",
        "Il perché di questa scelta è spiegato in [Teoria › Cyber Kill Chain](../teoria/kill-chain.md).",
        "Ogni attacco e ogni difesa ha una descrizione di due righe nelle",
        "[schede di attacchi e difese](glossario.md).",
        "",
        "```mermaid",
        "flowchart LR",
    ]
    righe += [f"  F{f['numero']}[\"{f['numero']}. {f['nome']}\"]" for f in kc["fasi"]]
    righe.append("  " + " --> ".join(f"F{f['numero']}" for f in kc["fasi"]))
    righe += [
        "```",
        "",
        "| # | Fase | Pattern CAPEC | Tecniche ATT&CK | Detection (SOC) | Prevention (CSIRT) | Response (Support Unit) |",
        "|---|------|---------------|-----------------|-----------------|--------------------|-------------------------|",
    ]
    for f in kc["fasi"]:
        pattern = ", ".join(p["id"] for p in f["pattern"]) or "—"
        tecniche = ", ".join(t["id"] for t in f["tecniche"])
        c = f["controlli"]
        righe.append(
            f"| {f['numero']} | [{f['nome']}]({f['numero']}-{f['id']}.md) | {pattern} | {tecniche} | "
            f"{c['detection'][0]['nome']} | {c['prevention'][0]['nome']} | {c['response'][0]['nome']} |"
        )
    righe += ["", "Fonti: " + " · ".join(f"[{s['nome']}]({s['url']})" for s in kc["meta"]["fonti"])
              + f" (consultate il {kc['meta']['consultato']}).", ""]
    return "\n".join(righe)


def dove_nel_gioco(kc, regole):
    """Per ogni tecnica: dove compare nel gioco."""
    fasi = kc["fasi"]
    dove = {}
    for f in fasi:
        for t in f["tecniche"]:
            dove.setdefault(t["id"], []).append(f"fase {f['numero']} · {f['nome']}")
        for v in f.get("varianti", []):
            for tid in v["tecniche"]:
                dove.setdefault(tid, []).append(f"variante «{v['nome']}»")
    for m in regole["missioni"]:
        for p in m["passi"]:
            voce = f"missione «{m['nome']}»"
            if voce not in dove.setdefault(p["id"], []):
                dove[p["id"]].append(voce)
    dove.setdefault(regole["cancella_tracce"]["tecnica"]["id"], []).append("azione speciale «Cancella le tracce»")
    return dove


def pagina_glossario(kc, regole, glossario):
    fasi = kc["fasi"]
    dove = dove_nel_gioco(kc, regole)
    cancella = regole["cancella_tracce"]["tecnica"]["id"]

    righe = [
        "# Schede di attacchi e difese",
        "",
        "Una scheda per ogni tipo di attacco e per ogni difesa che compare nel gioco, in due righe:",
        "cosa fa e perché conta. Le stesse descrizioni appaiono sulle carte del gioco, così chi gioca",
        "e chi legge la documentazione usa le stesse parole.",
        "",
        "!!! info \"Da dove vengono i dati\"",
        f"    Tattiche e nomi delle tecniche sono presi dai dati STIX di MITRE ATT&CK (consultati il {glossario['meta']['consultato']}).",
        "    Nelle versioni più recenti la tattica TA0005 *Defense Evasion* si chiama **Stealth** ed è affiancata",
        "    dalla nuova tattica *Defense Impairment* (TA0112): per questo T1070 e T1078 riportano «Stealth».",
        "",
        "## Tecniche di attacco (MITRE ATT&CK)",
        "",
    ]
    for tid in glossario["tecniche"]:
        righe += scheda_tecnica(tid, glossario)
        if tid in dove:
            righe += [f"Nel gioco: {', '.join(dove[tid])}.", ""]
    righe += ["## Pattern di attacco (CAPEC)", ""]
    for pid in glossario["pattern"]:
        righe += scheda_pattern(pid, glossario)
        usate = [f"fase {f['numero']}" for f in fasi if any(p["id"] == pid for p in f["pattern"])]
        righe += [f"Nel gioco: {', '.join(usate)}.", ""]
    righe += ["## Mosse speciali del Red", ""]
    t = glossario["tecniche"][cancella]
    righe += [
        f"### Cancella le tracce ({cancella})",
        "",
        f"{t['descrizione']} Nel gioco toglie al Blue l'ultima allerta confermata non ancora gestita;",
        f"si può usare {regole['cancella_tracce']['usi']} volte per partita.",
        "",
    ]
    for chiave, azione in glossario["azioni_red"].items():
        righe += [f"### {azione['nome']}", "", azione["descrizione"], ""]
    righe += ["## Difese (Blue Team)", ""]
    for chiave in UNITA:
        u = kc["unita"][chiave]
        righe += [f"### {u['nome']} · {u['sigla']}", "", u["descrizione"], "",
                  f"Funzioni del NIST CSF 2.0 coperte: {', '.join(u['csf'])}.", ""]
        for f in fasi:
            for c in f["controlli"][chiave]:
                righe += [f"#### Fase {f['numero']} · {c['nome']}", "", f"*{c['strumento']}*", "",
                          c["descrizione"], "", f"*Nello scenario.* {c['dettaglio']}", "",
                          f"*NIST CSF 2.0.* {voci_csf(c, glossario)}", ""]
    return "\n".join(righe)


def pagina_tracciabilita(kc, regole, glossario):
    dove = dove_nel_gioco(kc, regole)
    # fase della Kill Chain di ogni tecnica: le tecniche delle missioni e delle varianti stanno nella 7
    fase_di = {t["id"]: f for f in kc["fasi"] for t in f["tecniche"]}
    ultima = kc["fasi"][-1]
    righe = [
        "# Matrice di tracciabilità",
        "",
        "Ogni tecnica del gioco collegata alla fase della Kill Chain, alla vulnerabilità reale (fonte NVD)",
        "quando c'è, ai controlli che la fermano e agli strumenti del laboratorio. È generata dagli stessi",
        "dati del gioco, quindi è sempre allineata alle carte.",
        "",
        "| Tecnica | Dove nel gioco | CVE (NVD) | Prevention (CSIRT) | Detection (SOC) | Strumenti di laboratorio |",
        "|---------|----------------|-----------|--------------------|-----------------|--------------------------|",
    ]
    for tid, t in glossario["tecniche"].items():
        if tid not in dove:
            continue
        f = fase_di.get(tid, ultima)
        cve = ", ".join(f"[{c['id']}]({url_cve(c['id'])}) ({c['cvss']})" for c in t.get("cve", [])) or "—"
        c = f["controlli"]
        righe.append(
            f"| [{tid}]({url_tecnica(tid)}) {t['nome_it']} | {'; '.join(dove[tid])} | {cve} | "
            f"{c['prevention'][0]['nome']} | {c['detection'][0]['nome']} | {', '.join(f['strumenti'])} |"
        )
    righe += ["", "Le evidenze del laboratorio (screenshot e log) si aggiungeranno quando il laboratorio sarà pronto.", ""]
    return "\n".join(righe)


def pagina_report(kc):
    unita = kc["unita"]
    righe = [
        "# Report cronologico",
        "",
        "Il report riporta gli eventi dell'attacco di riferimento in ordine di tempo, con fase della Kill Chain,",
        "tecnica ATT&CK e, per ciascuna unità difensiva, il controllo che avrebbe spezzato la catena in quel punto.",
        "Il gioco genera un report con lo stesso formato alla fine di ogni partita.",
        "",
        f"| # | Fase | Azienda | Evento | Tecniche | {unita['detection']['sigla']} (Detection) "
        f"| {unita['prevention']['sigla']} (Prevention) | {unita['response']['sigla']} (Response) |",
        "|---|------|---------|--------|----------|---|---|---|",
    ]
    for f in kc["fasi"]:
        c = f["controlli"]
        righe.append(
            f"| {f['numero']} | [{f['nome']}](../kill-chain/{f['numero']}-{f['id']}.md) | {kc['aziende'][f['evento']['azienda']]} "
            f"| {f['evento']['descrizione']} | {', '.join(t['id'] for t in f['tecniche'])} "
            f"| {c['detection'][0]['nome']} | {c['prevention'][0]['nome']} | {c['response'][0]['nome']} |"
        )
    righe += ["", "Nella fase 7 la riga descrive la missione più lunga, l'impatto sull'impianto di PetroNova;",
              "le altre missioni sono nella pagina della [fase 7](../kill-chain/7-azioni-obiettivo.md).", ""]
    return "\n".join(righe)


def main():
    kc, regole, glossario = carica("killchain.json"), carica("regole.json"), carica("glossario.json")
    mancanti = verifica(kc, regole, glossario)
    if mancanti:
        sys.exit("Descrizioni mancanti: " + ", ".join(mancanti))
    USCITA.mkdir(parents=True, exist_ok=True)
    (USCITA / "index.md").write_text(pagina_indice(kc), encoding="utf-8")
    (USCITA / "glossario.md").write_text(pagina_glossario(kc, regole, glossario), encoding="utf-8")
    (USCITA / "tracciabilita.md").write_text(pagina_tracciabilita(kc, regole, glossario), encoding="utf-8")
    (RADICE / "docs" / "report" / "index.md").write_text(pagina_report(kc), encoding="utf-8")
    for fase in kc["fasi"]:
        (USCITA / f"{fase['numero']}-{fase['id']}.md").write_text(pagina_fase(fase, kc, glossario), encoding="utf-8")
    print(f"Generate {len(kc['fasi']) + 4} pagine in {USCITA}")


if __name__ == "__main__":
    main()
