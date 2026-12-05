// Trasporti di rete. Tutti espongono la stessa interfaccia:
//   invia(messaggio), suMessaggio(callback), suChiusura(callback), chiudi()
// L'host è sempre l'arbitro: tiene lo stato e manda a ogni giocatore la sua vista.

const PREFISSO = "brokenchain-";

export function nuovoCodice() {
  const alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let c = "";
  for (let i = 0; i < 6; i++) c += alfabeto[Math.floor(Math.random() * alfabeto.length)];
  return c;
}

function creaCanale() {
  const ascoltatori = { messaggio: [], chiusura: [] };
  return {
    ascoltatori,
    suMessaggio: (cb) => ascoltatori.messaggio.push(cb),
    suChiusura: (cb) => ascoltatori.chiusura.push(cb),
    emetti: (tipo, dato) => ascoltatori[tipo].forEach((cb) => cb(dato)),
  };
}

// ---------- WebRTC peer-to-peer con PeerJS ----------
// Il server pubblico di PeerJS serve solo a far incontrare i due browser;
// dopo, i messaggi viaggiano direttamente tra i due PC.

function caricaPeerJS() {
  if (window.Peer) return Promise.resolve(window.Peer);
  return new Promise((ok, ko) => {
    const s = document.createElement("script");
    s.src = new URL("../vendor/peerjs.min.js", import.meta.url).href;
    s.onload = () => ok(window.Peer);
    s.onerror = () => ko(new Error("Impossibile caricare PeerJS."));
    document.head.appendChild(s);
  });
}

function avvolgiConnessione(conn, canale) {
  conn.on("data", (d) => canale.emetti("messaggio", d));
  conn.on("close", () => canale.emetti("chiusura"));
  conn.on("error", () => canale.emetti("chiusura"));
}

export async function ospitaWebRTC(codice, quandoConnesso) {
  const Peer = await caricaPeerJS();
  const canale = creaCanale();
  let conn = null;
  const peer = new Peer(PREFISSO + codice);
  await new Promise((ok, ko) => {
    peer.on("open", ok);
    peer.on("error", (e) => ko(new Error(spiegaErrorePeer(e))));
  });
  peer.on("connection", (c) => {
    if (conn) { c.close(); return; }
    conn = c;
    avvolgiConnessione(c, canale);
    c.on("open", () => quandoConnesso());
  });
  return {
    invia: (m) => conn && conn.open && conn.send(m),
    suMessaggio: canale.suMessaggio,
    suChiusura: canale.suChiusura,
    chiudi: () => peer.destroy(),
  };
}

export async function uniscitiWebRTC(codice) {
  const Peer = await caricaPeerJS();
  const canale = creaCanale();
  const peer = new Peer();
  await new Promise((ok, ko) => {
    peer.on("open", ok);
    peer.on("error", (e) => ko(new Error(spiegaErrorePeer(e))));
  });
  const conn = peer.connect(PREFISSO + codice.toUpperCase(), { reliable: true });
  await new Promise((ok, ko) => {
    const timer = setTimeout(() => ko(new Error("Nessuna risposta dall'host. Controlla il codice o prova la rete locale.")), 15000);
    conn.on("open", () => { clearTimeout(timer); ok(); });
    peer.on("error", (e) => { clearTimeout(timer); ko(new Error(spiegaErrorePeer(e))); });
  });
  avvolgiConnessione(conn, canale);
  return {
    invia: (m) => conn.open && conn.send(m),
    suMessaggio: canale.suMessaggio,
    suChiusura: canale.suChiusura,
    chiudi: () => peer.destroy(),
  };
}

function spiegaErrorePeer(e) {
  const tipo = e && e.type;
  if (tipo === "peer-unavailable") return "Nessuna partita con questo codice.";
  if (tipo === "unavailable-id") return "Codice già in uso, riprova.";
  if (tipo === "network" || tipo === "server-error" || tipo === "socket-error") {
    return "Rete non raggiungibile per il peer-to-peer. Usa la modalità rete locale.";
  }
  return `Errore di connessione (${tipo || "sconosciuto"}).`;
}

// ---------- Rete locale tramite il server Python dell'host ----------

export async function serverLocaleDisponibile() {
  try {
    const r = await fetch("/api/ping", { cache: "no-store" });
    return r.ok && (await r.json()).brokenchain === true;
  } catch {
    return false;
  }
}

function trasportoLocale(stanza, io, altro) {
  const canale = creaCanale();
  let attivo = true;
  let dopo = 0;
  (async function ascolta() {
    while (attivo) {
      try {
        const r = await fetch(`/api/relay?stanza=${stanza}&per=${io}&dopo=${dopo}`, { cache: "no-store" });
        if (!r.ok) throw new Error(String(r.status));
        const { messaggi } = await r.json();
        for (const m of messaggi) {
          dopo = m.n;
          canale.emetti("messaggio", m.dato);
        }
      } catch {
        if (!attivo) return;
        await new Promise((ok) => setTimeout(ok, 1500));
      }
    }
  })();
  return {
    invia: (m) =>
      fetch("/api/relay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stanza, a: altro, dato: m }),
      }),
    suMessaggio: canale.suMessaggio,
    suChiusura: canale.suChiusura,
    chiudi: () => { attivo = false; },
  };
}

export function ospitaLocale(codice) {
  return trasportoLocale(codice, "host", "ospite");
}

export function uniscitiLocale(codice) {
  return trasportoLocale(codice.toUpperCase(), "ospite", "host");
}
