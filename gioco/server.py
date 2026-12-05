#!/usr/bin/env python3
"""
Operazione Catena Spezzata - server di gioco (Red Team vs Blue Team).

Un PC fa da host e avvia questo file; entrambi i giocatori aprono il browser:
  - sul PC host:    http://localhost:8000
  - sull'altro PC:  http://<IP-del-PC-host>:8000   (l'indirizzo viene stampato all'avvio)

Solo libreria standard di Python 3.8+: nessuna installazione richiesta.
Il gioco e' una simulazione a carte: non esegue alcuna azione di rete reale.
"""
import json
import random
import secrets
import socket
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs

BASE = Path(__file__).resolve().parent
CARTE = json.loads((BASE / "carte.json").read_text(encoding="utf-8"))
R = CARTE["regole"]
ATT = {c["id"]: c for c in CARTE["attacco"]}
DIF = {c["id"]: c for c in CARTE["difesa"]}
VETTORI = {v["id"]: v for v in CARTE["vettori"]}
MISSIONI = {m["id"]: m for m in CARTE["missioni"]}
AZIENDE = CARTE["aziende"]


def crea_mazzo(carte):
    mazzo = [c["id"] for c in carte for _ in range(c.get("copie", 1))]
    random.shuffle(mazzo)
    return mazzo


class Partita:
    def __init__(self):
        self.lock = threading.Lock()
        self.reset()

    def reset(self):
        self.token = {}            # token -> ruolo
        self.fase = "lobby"        # lobby -> setup -> gioco -> fine
        self.turno = 0
        self.rilevamento = 0
        self.vettore = None
        self.missione = None
        self.azienda = None        # posizione del Red nella catena (None = fuori)
        self.persistenza = False
        self.difese_attive = {}    # tag -> turni rimanenti
        self.mazzo = {"red": crea_mazzo(CARTE["attacco"]), "blue": crea_mazzo(CARTE["difesa"])}
        self.scarti = {"red": [], "blue": []}
        self.mano = {"red": [], "blue": []}
        self.mosse = {"red": None, "blue": None}
        self.log = []
        self.vincitore = None
        self.motivo = ""

    # ---------- utilita' ----------
    def pesca(self, ruolo):
        limite = R["mano_red"] if ruolo == "red" else R["mano_blue"]
        while len(self.mano[ruolo]) < limite:
            if not self.mazzo[ruolo]:
                self.mazzo[ruolo] = self.scarti[ruolo]
                self.scarti[ruolo] = []
                random.shuffle(self.mazzo[ruolo])
                if not self.mazzo[ruolo]:
                    break
            self.mano[ruolo].append(self.mazzo[ruolo].pop())

    def scrivi(self, testo, segreto=False):
        self.log.append({"turno": self.turno, "testo": testo, "segreto": segreto})

    def giocabile(self, cid):
        """Ritorna None se la carta di attacco e' giocabile ora, altrimenti il motivo."""
        c = ATT[cid]
        f = c["fase"]
        if f == "qualsiasi":
            return None
        if f == "accesso":
            if self.azienda is not None:
                return "Hai gia' un punto d'appoggio."
            if c["vettore"] != self.vettore:
                return "Questa carta non corrisponde al vettore scelto."
            return None
        if self.azienda is None:
            return "Serve prima l'accesso iniziale."
        if f == "persistenza":
            return "Persistenza gia' ottenuta." if self.persistenza else None
        if not self.persistenza:
            return "Serve prima la persistenza."
        obiettivo = MISSIONI[self.missione]["azienda"]
        if f == "pivot":
            return None if self.azienda < obiettivo else "Sei gia' nell'azienda bersaglio."
        if f == "azione":
            if self.azienda != obiettivo:
                return "Non sei ancora nell'azienda bersaglio."
            if cid != MISSIONI[self.missione]["carta"]:
                return "Questa azione non corrisponde alla tua missione."
            return None
        return "Carta sconosciuta."

    # ---------- azioni dei giocatori ----------
    def unisciti(self, ruolo):
        if ruolo not in ("red", "blue"):
            raise ValueError("Ruolo non valido.")
        if ruolo in self.token.values():
            raise ValueError("Ruolo gia' occupato.")
        t = secrets.token_hex(8)
        self.token[t] = ruolo
        self.scrivi(f"{'Red Team' if ruolo == 'red' else 'Blue Team'} si e' collegato.")
        if len(self.token) == 2:
            self.fase = "setup"
            self.scrivi("Entrambe le squadre ci sono. Il Red Team sceglie vettore e missione.")
        return t

    def setup(self, ruolo, vettore, missione):
        if ruolo != "red" or self.fase != "setup":
            raise ValueError("Non e' il momento del setup.")
        if vettore not in VETTORI:
            raise ValueError("Vettore non valido.")
        if missione == "casuale":
            missione = random.choice(list(MISSIONI))
        if missione not in MISSIONI:
            raise ValueError("Missione non valida.")
        if VETTORI[vettore]["azienda"] > MISSIONI[missione]["azienda"]:
            raise ValueError("Da questo ingresso non si puo' tornare indietro nella catena: scegli un'altra combinazione.")
        self.vettore, self.missione = vettore, missione
        self.pesca("red")
        self.pesca("blue")
        self.fase = "gioco"
        self.turno = 1
        self.scrivi(f"Vettore d'ingresso scelto: {VETTORI[vettore]['nome']} ({AZIENDE[VETTORI[vettore]['azienda']]}).")
        self.scrivi(f"Missione segreta: {MISSIONI[missione]['nome']}.", segreto=True)
        self.scrivi("Turno 1. Le squadre giocano una carta in segreto.")

    def gioca(self, ruolo, azione, indice):
        if self.fase != "gioco":
            raise ValueError("La partita non e' in corso.")
        if self.mosse[ruolo] is not None:
            raise ValueError("Hai gia' giocato in questo turno.")
        if azione in ("gioca", "scarta"):
            if not (0 <= indice < len(self.mano[ruolo])):
                raise ValueError("Carta non valida.")
            cid = self.mano[ruolo][indice]
            if azione == "gioca" and ruolo == "red":
                motivo = self.giocabile(cid)
                if motivo:
                    raise ValueError(motivo)
            self.mosse[ruolo] = (azione, cid)
        elif azione == "passa":
            self.mosse[ruolo] = ("passa", None)
        else:
            raise ValueError("Azione non valida.")
        if all(self.mosse.values()):
            self.risolvi()

    # ---------- risoluzione del turno ----------
    def risolvi(self):
        for ruolo, (azione, cid) in self.mosse.items():
            if cid is not None:
                self.mano[ruolo].remove(cid)
                self.scarti[ruolo].append(cid)
                if azione == "scarta":
                    self.scrivi(f"{'Red' if ruolo == 'red' else 'Blue'} scarta una carta.")

        # 1) Blue: la difesa entra in funzione subito
        b_az, b_cid = self.mosse["blue"]
        if b_az == "gioca":
            d = DIF[b_cid]
            if d["tag"] == "hunt":
                self.rilevamento += 1
                self.scrivi("Blue: Threat hunting. Rilevamento +1.")
            else:
                self.difese_attive[d["tag"]] = R["durata_difesa"]
                self.scrivi(f"Blue attiva: {d['nome']} ({d['mitigazione']}) per {R['durata_difesa']} turni.")

        # 2) Red: la tecnica viene confrontata con le difese attive
        r_az, r_cid = self.mosse["red"]
        if r_az == "gioca":
            a = ATT[r_cid]
            if a["tag"] in self.difese_attive:
                self.rilevamento += R["rilevamento_su_blocco"]
                self.scrivi(f"BLOCCATO: {a['nome']} ({a['mitre']}). Rilevamento +{R['rilevamento_su_blocco']}.")
            else:
                self.rilevamento = max(0, self.rilevamento + a["rumore"])
                self.applica(a)
        elif r_az == "passa":
            self.scrivi("Red resta in attesa.")

        # 3) fine turno
        for tag in list(self.difese_attive):
            self.difese_attive[tag] -= 1
            if self.difese_attive[tag] <= 0:
                del self.difese_attive[tag]
        self.mosse = {"red": None, "blue": None}
        if self.vincitore is None and self.rilevamento >= R["soglia_rilevamento"]:
            self.chiudi("blue", "L'attacco e' stato rilevato e contenuto.")
        if self.vincitore is None and self.turno >= R["turni_max"]:
            self.chiudi("blue", "Tempo scaduto: l'attaccante non ha completato la missione.")
        if self.vincitore is None:
            self.turno += 1
            self.pesca("red")
            self.pesca("blue")
            self.scrivi(f"Turno {self.turno}.")

    def applica(self, a):
        f = a["fase"]
        if f == "accesso":
            self.azienda = VETTORI[self.vettore]["azienda"]
            self.scrivi(f"Red ottiene l'accesso iniziale a {AZIENDE[self.azienda]} con {a['nome']} ({a['mitre']}).")
        elif f == "persistenza":
            self.persistenza = True
            self.scrivi(f"Red ottiene persistenza con {a['nome']} ({a['mitre']}).")
        elif f == "pivot":
            self.azienda += 1
            self.scrivi(f"Red si sposta lungo la catena fino a {AZIENDE[self.azienda]} con {a['nome']} ({a['mitre']}).")
        elif f == "azione":
            self.scrivi(f"Red completa l'azione finale: {a['nome']} ({a['mitre']}).")
            self.chiudi("red", f"Missione compiuta: {MISSIONI[self.missione]['nome']}.")
        elif f == "qualsiasi":
            self.scrivi(f"Red usa {a['nome']} ({a['mitre']}). Rilevamento ridotto.")

    def chiudi(self, vincitore, motivo):
        self.fase = "fine"
        self.vincitore = vincitore
        self.motivo = motivo
        self.scrivi(f"FINE PARTITA. Vince il {'Red' if vincitore == 'red' else 'Blue'} Team. {motivo}")
        if self.missione:
            self.scrivi(f"La missione del Red era: {MISSIONI[self.missione]['nome']}.")

    # ---------- vista per ciascun giocatore ----------
    def vista(self, ruolo):
        rivela = ruolo == "red" or self.fase == "fine"
        mano = []
        for i, cid in enumerate(self.mano.get(ruolo, [])):
            c = dict(ATT[cid] if ruolo == "red" else DIF[cid])
            c["indice"] = i
            if ruolo == "red" and self.fase == "gioco":
                c["blocco"] = self.giocabile(cid)
            mano.append(c)
        return {
            "ruolo": ruolo,
            "fase": self.fase,
            "turno": self.turno,
            "turni_max": R["turni_max"],
            "rilevamento": self.rilevamento,
            "soglia": R["soglia_rilevamento"],
            "aziende": AZIENDE,
            "azienda": self.azienda,
            "persistenza": self.persistenza,
            "vettore": VETTORI[self.vettore]["nome"] if self.vettore else None,
            "missione": (MISSIONI[self.missione] if self.missione and rivela else None),
            "difese_attive": [{"tag": t, "turni": n, "nome": next(d["nome"] for d in CARTE["difesa"] if d["tag"] == t)}
                              for t, n in self.difese_attive.items()],
            "mano": mano,
            "ho_giocato": self.mosse.get(ruolo) is not None,
            "avversario_ha_giocato": self.mosse.get("blue" if ruolo == "red" else "red") is not None,
            "collegati": sorted(self.token.values()),
            "vincitore": self.vincitore,
            "motivo": self.motivo,
            "log": [l["testo"] for l in self.log if rivela or not l["segreto"]][-40:],
            "vettori": CARTE["vettori"],
            "missioni": CARTE["missioni"],
        }


PARTITA = Partita()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def risposta(self, codice, dati, tipo="application/json"):
        corpo = dati if isinstance(dati, bytes) else json.dumps(dati).encode("utf-8")
        self.send_response(codice)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(corpo)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        url = urlparse(self.path)
        if url.path in ("/", "/index.html"):
            return self.risposta(200, (BASE / "static" / "index.html").read_bytes(), "text/html; charset=utf-8")
        if url.path == "/api/stato":
            t = parse_qs(url.query).get("token", [""])[0]
            with PARTITA.lock:
                ruolo = PARTITA.token.get(t)
                if not ruolo:
                    return self.risposta(200, {"fase": PARTITA.fase, "collegati": sorted(PARTITA.token.values()), "ruolo": None})
                return self.risposta(200, PARTITA.vista(ruolo))
        self.risposta(404, {"errore": "Non trovato"})

    def do_POST(self):
        try:
            n = int(self.headers.get("Content-Length", 0))
            dati = json.loads(self.rfile.read(n) or b"{}")
        except (ValueError, json.JSONDecodeError):
            return self.risposta(400, {"errore": "Richiesta non valida"})
        percorso = urlparse(self.path).path
        try:
            with PARTITA.lock:
                if percorso == "/api/unisciti":
                    return self.risposta(200, {"token": PARTITA.unisciti(dati.get("ruolo"))})
                if percorso == "/api/nuova":
                    PARTITA.reset()
                    return self.risposta(200, {"ok": True})
                ruolo = PARTITA.token.get(dati.get("token", ""))
                if not ruolo:
                    return self.risposta(403, {"errore": "Sessione non valida: ricarica la pagina."})
                if percorso == "/api/setup":
                    PARTITA.setup(ruolo, dati.get("vettore"), dati.get("missione"))
                elif percorso == "/api/gioca":
                    PARTITA.gioca(ruolo, dati.get("azione"), int(dati.get("indice", -1)))
                else:
                    return self.risposta(404, {"errore": "Non trovato"})
                return self.risposta(200, PARTITA.vista(ruolo))
        except ValueError as e:
            return self.risposta(400, {"errore": str(e)})


def ip_locale():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))  # nessun pacchetto viene inviato
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


if __name__ == "__main__":
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = ThreadingHTTPServer(("0.0.0.0", porta), Handler)
    print("=== Operazione Catena Spezzata ===")
    print(f"Su questo PC:      http://localhost:{porta}")
    print(f"Dall'altro PC:     http://{ip_locale()}:{porta}")
    print("Ctrl+C per chiudere.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer chiuso.")
