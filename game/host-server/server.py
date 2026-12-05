"""Server locale di BrokenChain: alternativa al WebRTC quando la rete non lo permette.

Serve i file del gioco e fa da ripetitore di messaggi tra i due browser.
Le regole girano comunque nel browser dell'host: questo server non conosce la partita.

Uso (Python 3.8+, nessuna libreria esterna):
    python server.py            # porta 8000
    python server.py 9000       # porta a scelta
"""
import json
import socket
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

CARTELLA_GIOCO = Path(__file__).resolve().parent.parent
ATTESA_MASSIMA = 20  # secondi di long polling
MAX_MESSAGGI = 200   # per stanza e destinatario
MAX_CORPO = 64 * 1024

code = {}  # (stanza, destinatario) -> lista di {"n": int, "dato": ...}
contatore = 0
condizione = threading.Condition()


class Gestore(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(CARTELLA_GIOCO), **kwargs)

    def log_message(self, formato, *args):
        pass  # silenzioso: il polling genererebbe troppe righe

    def rispondi_json(self, stato, dati):
        corpo = json.dumps(dati).encode("utf-8")
        self.send_response(stato)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        url = urlparse(self.path)
        if url.path == "/api/ping":
            return self.rispondi_json(200, {"brokenchain": True})
        if url.path == "/api/relay":
            q = parse_qs(url.query)
            stanza = q.get("stanza", [""])[0][:12]
            per = q.get("per", [""])[0]
            try:
                dopo = int(q.get("dopo", ["0"])[0])
            except ValueError:
                dopo = 0
            if not stanza or per not in ("host", "ospite"):
                return self.rispondi_json(400, {"errore": "parametri non validi"})
            chiave = (stanza, per)
            limite = time.time() + ATTESA_MASSIMA
            with condizione:
                while True:
                    nuovi = [m for m in code.get(chiave, []) if m["n"] > dopo]
                    resto = limite - time.time()
                    if nuovi or resto <= 0:
                        break
                    condizione.wait(resto)
            return self.rispondi_json(200, {"messaggi": nuovi})
        return super().do_GET()

    def do_POST(self):
        global contatore
        if urlparse(self.path).path != "/api/relay":
            return self.rispondi_json(404, {"errore": "non trovato"})
        lunghezza = int(self.headers.get("Content-Length", 0))
        if lunghezza > MAX_CORPO:
            return self.rispondi_json(413, {"errore": "messaggio troppo grande"})
        try:
            corpo = json.loads(self.rfile.read(lunghezza))
            stanza, a = str(corpo["stanza"])[:12], corpo["a"]
            dato = corpo["dato"]
        except (ValueError, KeyError, TypeError):
            return self.rispondi_json(400, {"errore": "messaggio non valido"})
        if a not in ("host", "ospite"):
            return self.rispondi_json(400, {"errore": "destinatario non valido"})
        with condizione:
            contatore += 1
            coda = code.setdefault((stanza, a), [])
            coda.append({"n": contatore, "dato": dato})
            del coda[:-MAX_MESSAGGI]
            condizione.notify_all()
        return self.rispondi_json(200, {"ok": True})


def indirizzi_locali():
    trovati = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("10.255.255.255", 1))  # non invia nulla: serve solo a scegliere l'interfaccia
        trovati.add(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            trovati.add(info[4][0])
    except OSError:
        pass
    return sorted(ip for ip in trovati if not ip.startswith("127."))


def main():
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = ThreadingHTTPServer(("0.0.0.0", porta), Gestore)
    print("BrokenChain — server locale avviato\n")
    print(f"  Su questo PC (host):   http://localhost:{porta}")
    for ip in indirizzi_locali():
        print(f"  Sull'altro PC:         http://{ip}:{porta}")
    print("\nI due PC devono essere sulla stessa rete. Ctrl+C per fermare.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer fermato.")


if __name__ == "__main__":
    main()
