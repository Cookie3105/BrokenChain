// Interfaccia del gioco BrokenChain.
import { Arbitro } from "./engine/arbitro.js";
import { LIVELLI, missioneRed, mossaRed, mossaBlu } from "./engine/ia.js";
import {
  nuovoCodice, ospitaWebRTC, uniscitiWebRTC, serverLocaleDisponibile, ospitaLocale, uniscitiLocale,
} from "./net/trasporti.js";

const app = document.getElementById("app");
const statoRete = document.getElementById("stato-rete");

const g = {
  dati: null,
  locale: false,      // il server Python è raggiungibile
  modo: null,         // "online" | "locale" | "unpc"
  ruolo: null,        // ruolo di questo PC (in modalità unpc cambia a ogni passaggio)
  host: false,
  arbitro: null,
  trasporto: null,
  vista: null,
  viste: {},          // solo modalità unpc
  attivo: null,       // solo modalità unpc: chi sta giocando adesso
  errore: "",
  selezione: { turno: 0, prevenzione: null, monitora: null, risposta: null },
  sceltaRuolo: "red",
  livello: "intermedio",
  schermata: "menu",
  memoriaIA: {},
};

const ALTRO = { red: "blu", blu: "red" };
const NOME_RUOLO = { red: "Red Team", blu: "Blue Team" };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- Avvio ----------

async function avvio() {
  try {
    const [killchain, regole] = await Promise.all([
      fetch("data/killchain.json").then((r) => r.json()),
      fetch("data/regole.json").then((r) => r.json()),
    ]);
    g.dati = { killchain, regole };
  } catch {
    app.innerHTML = `<div class="pannello"><h2>Impossibile caricare i dati del gioco</h2>
      <p>Se hai aperto il file direttamente dal disco, avvia il server locale (<code>python host-server/server.py</code>) e apri l'indirizzo che stampa.</p></div>`;
    return;
  }
  g.locale = await serverLocaleDisponibile();
  menu();
}

// ---------- Menu e collegamento ----------

function reteInfo(testo) {
  const el = document.getElementById("rete-info");
  if (el) el.textContent = `${g.modo === "online" ? "Online" : "Rete locale"} · ${testo}`;
}

function imposta(tema, etichetta = "") {
  document.body.dataset.tema = tema;
  statoRete.innerHTML = etichetta;
}

function sceltaRuoloHtml(titolo) {
  return `
    <h3>${titolo}</h3>
    <div class="griglia">
      <button class="scelta ${g.sceltaRuolo === "red" ? "selezionata" : ""}" data-az="ruolo" data-v="red"><strong class="vincitore-red">Red Team</strong>Attacca: percorre la Kill Chain fino alla missione segreta.</button>
      <button class="scelta ${g.sceltaRuolo === "blu" ? "selezionata" : ""}" data-az="ruolo" data-v="blu"><strong class="vincitore-blu">Blue Team</strong>Difende con tre unità: SOC, CSIRT e Support Unit.</button>
    </div>`;
}

// Schermata iniziale: si sceglie tra giocare da soli o con un'altra persona.
function menu() {
  g.modo = null;
  g.arbitro = null;
  g.schermata = "menu";
  imposta("menu");
  app.innerHTML = `
    <div class="intro">
      <h1>Operazione Catena Spezzata</h1>
      <p class="tenue">Un attacco alla supply chain, fase per fase lungo la Cyber Kill Chain. Chi riesce a spezzare l'altro?</p>
    </div>
    <div class="griglia grandi">
      <button class="modalita modalita-solo" data-az="vai-solo">
        <span class="badge badge-solo">Single player</span>
        <strong>Allenati contro il computer</strong>
        Scegli il tuo ruolo e una difficoltà da Facile a Impossibile.
      </button>
      <button class="modalita modalita-multi" data-az="vai-multi">
        <span class="badge badge-multi">Multiplayer</span>
        <strong>Sfida un'altra persona</strong>
        Online da due PC, in rete locale o a turno sullo stesso schermo.
      </button>
    </div>
    ${g.errore ? `<p class="errore">${esc(g.errore)}</p>` : ""}`;
}

const SIMBOLI_LIVELLO = { facile: "●○○○", intermedio: "●●○○", difficile: "●●●○", impossibile: "●●●●" };

function menuSolo() {
  g.schermata = "solo";
  imposta("solo", `<span class="badge badge-solo">Single player</span>`);
  const livelli = LIVELLI.map((l) => `
    <button class="scelta livello livello-${l.id} ${g.livello === l.id ? "selezionata" : ""}" data-az="livello" data-v="${l.id}">
      <span class="pallini">${SIMBOLI_LIVELLO[l.id]}</span>
      <strong>${esc(l.nome)}</strong>${esc(l.descrizione)}
    </button>`).join("");
  app.innerHTML = `
    <button class="indietro" data-az="menu">← Menu</button>
    <div class="pannello">
      <h2>Single player · contro il computer</h2>
      ${sceltaRuoloHtml("1. Il tuo ruolo")}
      <h3 style="margin-top:20px">2. Difficoltà del computer</h3>
      <div class="griglia quattro">${livelli}</div>
      <div class="riga" style="margin-top:20px">
        <button class="primario grande" data-az="ia">Gioca come ${NOME_RUOLO[g.sceltaRuolo]} · ${esc(LIVELLI.find((l) => l.id === g.livello).nome)}</button>
      </div>
    </div>`;
}

function menuMulti() {
  g.schermata = "multi";
  imposta("multi", `<span class="badge badge-multi">Multiplayer</span>`);
  const locale = g.locale
    ? `<p>Il server locale è attivo su questo indirizzo.</p>
       <div class="riga"><button data-az="ospita-locale" class="primario">Crea partita</button></div>
       <div class="riga" style="margin-top:10px"><input class="codice" id="codice-locale" maxlength="6" placeholder="CODICE"><button data-az="unisciti-locale">Unisciti</button></div>`
    : `<p class="tenue">Per giocare senza Internet, sul PC host avvia <code>python game/host-server/server.py</code> e aprite entrambi l'indirizzo che stampa.</p>`;
  app.innerHTML = `
    <button class="indietro" data-az="menu">← Menu</button>
    <div class="pannello">
      <h2>Multiplayer · due giocatori</h2>
      ${sceltaRuoloHtml("Il tuo ruolo, se crei tu la partita")}
      <p class="tenue" style="margin-top:10px">Chi si unisce con il codice riceve automaticamente l'altro ruolo.</p>
    </div>
    <div class="griglia">
      <div class="pannello">
        <h3>Online, due PC</h3>
        <p>Peer-to-peer con WebRTC: basta aprire questa pagina su entrambi i PC.</p>
        <div class="riga"><button data-az="ospita-online" class="primario">Crea partita</button></div>
        <div class="riga" style="margin-top:10px"><input class="codice" id="codice-online" maxlength="6" placeholder="CODICE"><button data-az="unisciti-online">Unisciti</button></div>
      </div>
      <div class="pannello">
        <h3>Rete locale, due PC</h3>
        ${locale}
      </div>
      <div class="pannello">
        <h3>Stesso PC, a turno</h3>
        <p>Si gioca davanti allo stesso schermo; tra un turno e l'altro compare una schermata di passaggio.</p>
        <button data-az="unpc">Inizia</button>
      </div>
    </div>
    ${g.errore ? `<p class="errore">${esc(g.errore)}</p>` : ""}`;
}

function iniziaArbitroHost() {
  const altro = ALTRO[g.ruolo];
  g.arbitro = new Arbitro(g.dati, {
    [g.ruolo]: (v) => mostraVista(v),
    [altro]: (v) => g.trasporto.invia({ tipo: "vista", vista: v }),
  });
  g.trasporto.invia({ tipo: "benvenuto", ruolo: altro });
  g.arbitro.pubblica();
}

async function ospita(modo) {
  g.modo = modo;
  imposta("multi", `<span class="badge badge-multi">Multiplayer</span> <span id="rete-info">${modo === "online" ? "Online" : "Rete locale"}</span>`);
  g.host = true;
  g.ruolo = g.sceltaRuolo;
  g.errore = "";
  const codice = nuovoCodice();
  app.innerHTML = `<div class="pannello"><p class="tenue">Preparazione della partita…</p></div>`;
  try {
    g.trasporto = modo === "online" ? await ospitaWebRTC(codice, () => {}) : ospitaLocale(codice);
  } catch (e) {
    g.errore = e.message;
    return menuMulti();
  }
  g.trasporto.suMessaggio((m) => {
    if (m.tipo === "ciao" && !g.arbitro) {
      reteInfo("Avversario collegato");
      iniziaArbitroHost();
    } else if (m.tipo === "ciao" && g.arbitro) {
      g.trasporto.invia({ tipo: "benvenuto", ruolo: ALTRO[g.ruolo] });
      g.arbitro.pubblica();
    } else if (m.tipo === "azione" && g.arbitro) {
      const errore = g.arbitro.ricevi(ALTRO[g.ruolo], m.azione);
      if (errore) g.trasporto.invia({ tipo: "errore", testo: errore });
    }
  });
  g.trasporto.suChiusura(() => reteInfo("Avversario disconnesso"));
  reteInfo("In attesa dell'avversario");
  app.innerHTML = `
    <div class="pannello" style="text-align:center">
      <h2>Partita creata</h2>
      <p>Giochi come <strong>${NOME_RUOLO[g.ruolo]}</strong>. Comunica questo codice all'altro giocatore:</p>
      <p class="codice-grande">${codice}</p>
      <p class="tenue">${modo === "online" ? "Sull'altro PC apre questa stessa pagina, sceglie Online › Unisciti e inserisce il codice." : "Sull'altro PC apre l'indirizzo del server, sceglie Rete locale › Unisciti e inserisce il codice."}</p>
    </div>`;
}

async function unisciti(modo, codice) {
  codice = (codice || "").trim().toUpperCase();
  if (codice.length !== 6) { g.errore = "Il codice ha 6 caratteri."; return menuMulti(); }
  g.modo = modo;
  imposta("multi", `<span class="badge badge-multi">Multiplayer</span> <span id="rete-info">${modo === "online" ? "Online" : "Rete locale"}</span>`);
  g.host = false;
  g.errore = "";
  app.innerHTML = `<div class="pannello"><p class="tenue">Collegamento alla partita ${esc(codice)}…</p></div>`;
  try {
    g.trasporto = modo === "online" ? await uniscitiWebRTC(codice) : uniscitiLocale(codice);
  } catch (e) {
    g.errore = e.message;
    return menuMulti();
  }
  let benvenuto = false;
  g.trasporto.suMessaggio((m) => {
    if (m.tipo === "benvenuto") {
      benvenuto = true;
      g.ruolo = m.ruolo;
      reteInfo(`Collegato · ${NOME_RUOLO[g.ruolo]}`);
    } else if (m.tipo === "vista") {
      mostraVista(m.vista);
    } else if (m.tipo === "errore") {
      g.errore = m.testo;
      if (g.vista) mostraVista(g.vista);
    }
  });
  g.trasporto.suChiusura(() => reteInfo("Host disconnesso"));
  // In rete locale l'host potrebbe non essere ancora in ascolto: si riprova finché risponde.
  const saluta = () => { if (!benvenuto) { g.trasporto.invia({ tipo: "ciao" }); setTimeout(saluta, 2000); } };
  saluta();
}

function avviaIA() {
  g.modo = "ia";
  g.host = true;
  g.ruolo = g.sceltaRuolo;
  g.errore = "";
  g.memoriaIA = {};
  const ruoloIA = ALTRO[g.ruolo];
  const nomeLivello = LIVELLI.find((l) => l.id === g.livello).nome;
  imposta("solo", `<span class="badge badge-solo">Single player</span> ${NOME_RUOLO[g.ruolo]} contro il computer · <strong>${esc(nomeLivello)}</strong>`);
  g.arbitro = new Arbitro(g.dati, {
    [g.ruolo]: (v) => mostraVista(v),
    [ruoloIA]: () => programmaIA(ruoloIA),
  });
  g.arbitro.pubblica();
}

// Il computer muove poco dopo ogni aggiornamento, così l'interfaccia resta leggibile.
function programmaIA(ruoloIA) {
  setTimeout(() => {
    if (g.modo !== "ia") return;
    const stato = g.arbitro.stato;
    if (!stato) {
      g.memoriaIA = {};
      if (ruoloIA === "red") g.arbitro.ricevi("red", { tipo: "missione", id: missioneRed(g.dati, g.livello) });
      return;
    }
    if (stato.finita || stato.mosse[ruoloIA] !== null) return;
    // Il Red "Impossibile" bara: aspetta la mossa del Blue e la legge prima di decidere.
    if (ruoloIA === "red" && g.livello === "impossibile" && stato.mosse.blu === null) return;
    const mossa = ruoloIA === "red"
      ? mossaRed(g.dati, stato, g.livello, g.memoriaIA)
      : mossaBlu(g.dati, stato, g.livello, g.memoriaIA);
    const errore = g.arbitro.ricevi(ruoloIA, { tipo: "mossa", mossa });
    if (errore) console.error("Mossa del computer rifiutata:", errore, mossa);
  }, 450);
}

function avviaUnPc() {
  imposta("multi", `<span class="badge badge-multi">Multiplayer</span> Stesso PC`);
  g.modo = "unpc";
  g.host = true;
  g.errore = "";
  g.viste = {};
  g.arbitro = new Arbitro(g.dati, {
    red: (v) => { g.viste.red = v; },
    blu: (v) => { g.viste.blu = v; },
  });
  g.arbitro.pubblica();
  g.attivo = null;
  prossimoUnPc();
}

function prossimoUnPc() {
  const { red, blu } = g.viste;
  let turnoDi;
  if (red.sceltaMissione) turnoDi = "red";
  else if (red.finita) { g.ruolo = "red"; return mostraVista(red); }
  else if (!red.hoGiocato) turnoDi = "red";
  else turnoDi = "blu";
  if (g.attivo === turnoDi) { g.ruolo = turnoDi; return mostraVista(g.viste[turnoDi]); }
  g.attivo = turnoDi;
  g.ruolo = turnoDi;
  app.innerHTML = `
    <div class="pannello schermo-passaggio">
      <h2>Tocca al <span class="${turnoDi === "red" ? "vincitore-red" : "vincitore-blu"}">${NOME_RUOLO[turnoDi]}</span></h2>
      <p>L'altro giocatore non deve guardare lo schermo.</p>
      <button class="primario" data-az="mostra-turno">Sono pronto</button>
    </div>`;
}

function inviaAzione(azione) {
  g.errore = "";
  if (g.host) {
    const errore = g.arbitro.ricevi(g.ruolo, azione);
    if (errore) { g.errore = errore; mostraVista(g.vista); }
    if (g.modo === "unpc") prossimoUnPc();
  } else {
    g.trasporto.invia({ tipo: "azione", azione });
  }
}

// ---------- Viste ----------

function mostraVista(v) {
  g.vista = v;
  if (v.sceltaMissione) return renderMissione(v);
  if (v.attesaMissione) {
    app.innerHTML = `<div class="pannello schermo-passaggio"><h2>Il Red Team sta scegliendo la missione</h2><p class="tenue">Il Blue non sa quale sia: dovrà dedurlo dagli indizi.</p></div>`;
    return;
  }
  if (v.finita) return renderFine(v);
  if (v.ruolo === "red") return renderRed(v);
  return renderBlu(v);
}

function renderMissione(v) {
  app.innerHTML = `
    <div class="pannello ruolo-red">
      <h2 class="vincitore-red">Red Team · scegli la missione segreta</h2>
      <p>Prima dovrai completare le fasi 1-6 della Kill Chain; la missione decide cosa fai nella fase 7.</p>
      <div class="griglia">
        ${v.missioni.map((m) => `
          <button class="scelta" data-az="missione" data-v="${esc(m.id)}">
            <strong>${esc(m.nome)}</strong>
            <span class="tenue">${esc(g.dati.killchain.aziende[m.azienda])}</span><br>
            ${esc(m.descrizione)}<br>
            <span class="tenue">${m.passi.map((p) => esc(p.id)).join(" → ")}</span>
          </button>`).join("")}
      </div>
    </div>`;
}

function catenaHtml(contenuto) {
  return `<div class="catena">${g.dati.killchain.fasi.map((f) => contenuto(f)).join("")}</div>`;
}

function intestazione(v) {
  return `<div class="riga" style="justify-content:space-between">
      <h2 class="${v.ruolo === "red" ? "vincitore-red" : "vincitore-blu"}">${NOME_RUOLO[v.ruolo]}</h2>
      <span class="tenue">Turno ${v.turno} di ${v.turniMassimi}</span>
    </div>`;
}

function esitiHtml(v) {
  if (!v.esiti || !v.esiti.length) return "";
  return `<div class="pannello esiti"><h3>Ultimo turno</h3><ul class="elenco">${v.esiti.map((e) => `<li>${esc(e)}</li>`).join("")}</ul></div>`;
}

function attesaHtml(v) {
  return v.hoGiocato
    ? `<div class="pannello"><p>Mossa inviata. In attesa del ${NOME_RUOLO[ALTRO[v.ruolo]]}${g.modo === "ia" ? " (computer)" : ""}…</p></div>`
    : "";
}

function renderRed(v) {
  const missione = v.missione;
  const catena = catenaHtml((f) => {
    const classe = f.numero <= v.progresso ? "fatto" : f.numero === v.fase ? "corrente" : "";
    const extra = f.numero === 7 ? `<span class="segni">${v.passoMissione}/${missione.passi.length} passi</span>` : "";
    return `<div class="anello ${classe}"><span class="num">${f.numero}</span>${esc(f.nome)}${extra}</div>`;
  });
  const carte = v.tecniche.map((t) => `
    <button class="scelta" data-az="tecnica" data-v="${esc(t.id)}" ${v.hoGiocato ? "disabled" : ""}>
      <strong>${esc(t.id)} · ${esc(t.nome)}</strong>
      ${t.testo ? `${esc(t.testo)}<br>` : ""}
      Rumore <span class="rumore">${"●".repeat(t.rumore)}${"○".repeat(3 - t.rumore)}</span>
    </button>`).join("");
  app.innerHTML = `
    <div class="ruolo-red">
      <div class="pannello">
        ${intestazione(v)}
        ${catena}
        <p class="tenue">Missione segreta: <strong>${esc(missione.nome)}</strong> (${esc(g.dati.killchain.aziende[missione.azienda])})</p>
      </div>
      ${esitiHtml(v)}
      ${attesaHtml(v)}
      <div class="pannello">
        <h3>Fase ${v.fase} · ${esc(g.dati.killchain.fasi[v.fase - 1].nome)}: scegli la tecnica</h3>
        <p class="tenue">${esc(g.dati.killchain.fasi[v.fase - 1].obiettivo_attaccante)} Più rumore significa più probabilità che il SOC ti noti.</p>
        <div class="griglia">${carte}</div>
        <div class="riga" style="margin-top:14px">
          <button data-az="cancella" ${v.hoGiocato || v.tracceUsi < 1 ? "disabled" : ""}>Cancella le tracce · T1070 (${v.tracceUsi} rimasti)</button>
          <button data-az="attendi" ${v.hoGiocato ? "disabled" : ""}>Resta fermo</button>
        </div>
        ${g.errore ? `<p class="errore">${esc(g.errore)}</p>` : ""}
      </div>
    </div>`;
}

function opzioniFasi(valore, nessuna) {
  return `<option value="">${nessuna}</option>` + g.dati.killchain.fasi
    .map((f) => `<option value="${f.numero}" ${valore === f.numero ? "selected" : ""}>${f.numero}. ${esc(f.nome)}</option>`).join("");
}

function renderBlu(v) {
  if (g.selezione.turno !== v.turno) g.selezione = { turno: v.turno, prevenzione: null, monitora: null, risposta: null };
  const sel = g.selezione;
  const catena = catenaHtml((f) => {
    const controllo = v.controlli.find((c) => c.fase === f.numero);
    const allerte = v.allerte.filter((a) => a.tipo === "confermata" && a.fase === f.numero && !a.gestita).length;
    const segni = [controllo ? `difesa fino al t.${controllo.scade}` : "", allerte ? `${allerte} ${allerte === 1 ? "allerta" : "allerte"}` : ""].filter(Boolean).join(" · ");
    return `<div class="anello ${controllo ? "protetto" : ""}"><span class="num">${f.numero}</span>${esc(f.nome)}<span class="segni">${segni}</span></div>`;
  });
  const allerte = v.allerte.slice().reverse().map((a) => {
    const tipo = a.gestita ? "gestita" : a.tipo;
    const etichetta = a.gestita ? "gestita" : a.tipo === "confermata" ? "confermata" : "da verificare";
    const dove = a.fase ? `Fase ${a.fase} · ${esc(a.tecnica)} — ` : "";
    return `<li><span class="etichetta ${tipo}">${etichetta}</span>Turno ${a.turno}: ${dove}${esc(a.testo)}</li>`;
  }).join("") || `<li class="tenue">Nessuna allerta finora.</li>`;
  const controlloPrev = sel.prevenzione ? g.dati.killchain.fasi[sel.prevenzione - 1].controlli.prevention[0] : null;
  app.innerHTML = `
    <div class="pannello">
      ${intestazione(v)}
      ${catena}
      <p class="tenue">Non vedi dove si trova il Red: vedi solo controlli attivi e allerte. Controlli attivi: ${v.controlli.length} su ${v.massimoControlli}.</p>
    </div>
    ${esitiHtml(v)}
    ${attesaHtml(v)}
    <div class="colonne">
      <div class="pannello">
        <h3>Le tre unità di questo turno</h3>
        <p><strong>Prevention · CSIRT</strong><br><span class="tenue">Attiva un controllo su una fase per ${g.dati.regole.prevenzione.durata_turni} turni. Blocca il Red con probabilità ${Math.round(g.dati.regole.prevenzione.efficacia * 100)}%.</span></p>
        <select data-sel="prevenzione" ${v.hoGiocato ? "disabled" : ""}>${opzioniFasi(sel.prevenzione, "Nessun nuovo controllo")}</select>
        ${controlloPrev ? `<p class="tenue" style="margin-top:6px">${esc(controlloPrev.nome)} · ${esc(controlloPrev.strumento)}</p>` : ""}
        <p style="margin-top:14px"><strong>Detection · SOC</strong><br><span class="tenue">Monitora una fase: se il Red agisce lì, l'allerta è confermata.</span></p>
        <select data-sel="monitora" ${v.hoGiocato ? "disabled" : ""}>${opzioniFasi(sel.monitora, "Monitoraggio generico")}</select>
        <p style="margin-top:14px"><strong>Response · Support Unit</strong><br><span class="tenue">Contieni ed eradica su una fase con un'allerta confermata.${v.rispostaPronta ? "" : " Ora si sta riorganizzando."}</span></p>
        <select data-sel="risposta" ${v.hoGiocato || !v.rispostaPronta ? "disabled" : ""}>${opzioniFasi(sel.risposta, "Nessun intervento")}</select>
        <div class="riga" style="margin-top:16px"><button class="primario" data-az="blu-conferma" ${v.hoGiocato ? "disabled" : ""}>Conferma le mosse</button></div>
        ${g.errore ? `<p class="errore">${esc(g.errore)}</p>` : ""}
      </div>
      <div class="pannello">
        <h3>Allerte del SOC</h3>
        <ul class="elenco">${allerte}</ul>
      </div>
    </div>`;
}

function markdownInHtml(md) {
  const righe = md.split("\n");
  let html = "";
  let tabella = [];
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const chiudiTabella = () => {
    if (!tabella.length) return;
    const celle = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    const [testa, , ...corpo] = tabella;
    html += `<div class="tabella-scorre"><table><thead><tr>${celle(testa).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${corpo.map((r) => `<tr>${celle(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    tabella = [];
  };
  for (const r of righe) {
    if (r.startsWith("|")) { tabella.push(r); continue; }
    chiudiTabella();
    if (r.startsWith("## ")) html += `<h3>${inline(r.slice(3))}</h3>`;
    else if (r.startsWith("# ")) html += `<h2>${inline(r.slice(2))}</h2>`;
    else if (r.trim()) html += `<p>${inline(r)}</p>`;
  }
  chiudiTabella();
  return html;
}

function renderFine(v) {
  const classe = v.vincitore === "red" ? "vincitore-red" : "vincitore-blu";
  const solo = g.modo === "ia";
  const titolo = solo
    ? (v.vincitore === g.ruolo ? "Hai vinto!" : "Ha vinto il computer")
    : `Vince il ${NOME_RUOLO[v.vincitore]}`;
  const livello = solo ? LIVELLI.find((l) => l.id === g.livello).nome : "";
  app.innerHTML = `
    <div class="pannello" style="text-align:center">
      ${solo ? `<p class="tenue">Single player · ${NOME_RUOLO[g.ruolo]} contro il computer (${esc(livello)})</p>` : ""}
      <h2 class="${classe}">${titolo}</h2>
      <p>${esc(v.motivo)}</p>
      <div class="riga no-stampa" style="justify-content:center">
        <button data-az="scarica">Scarica il report (.md)</button>
        <button data-az="stampa">Stampa o salva in PDF</button>
        ${g.host ? `<button class="primario" data-az="rivincita">Rivincita</button>` : ""}
        ${solo ? `<button data-az="vai-solo">Cambia difficoltà</button>` : ""}
        <button data-az="menu">Menu</button>
      </div>
    </div>
    <div class="pannello">${markdownInHtml(v.report)}</div>`;
}

// ---------- Eventi ----------

app.addEventListener("click", (e) => {
  const b = e.target.closest("[data-az]");
  if (!b || b.disabled) return;
  const az = b.dataset.az;
  const v = b.dataset.v;
  if (az === "ruolo") { g.sceltaRuolo = v; g.schermata === "solo" ? menuSolo() : menuMulti(); }
  else if (az === "vai-solo") { g.errore = ""; menuSolo(); }
  else if (az === "vai-multi") { g.errore = ""; menuMulti(); }
  else if (az === "livello") { g.livello = v; menuSolo(); }
  else if (az === "ospita-online") ospita("online");
  else if (az === "ospita-locale") ospita("locale");
  else if (az === "unisciti-online") unisciti("online", document.getElementById("codice-online").value);
  else if (az === "unisciti-locale") unisciti("locale", document.getElementById("codice-locale").value);
  else if (az === "unpc") avviaUnPc();
  else if (az === "menu") { if (g.trasporto) g.trasporto.chiudi(); g.trasporto = null; menu(); }
  else if (az === "ia") avviaIA();
  else if (az === "mostra-turno") mostraVista(g.viste[g.attivo]);
  else if (az === "missione") inviaAzione({ tipo: "missione", id: v });
  else if (az === "tecnica") inviaAzione({ tipo: "mossa", mossa: { tipo: "tecnica", id: v } });
  else if (az === "cancella") inviaAzione({ tipo: "mossa", mossa: { tipo: "cancella" } });
  else if (az === "attendi") inviaAzione({ tipo: "mossa", mossa: { tipo: "attendi" } });
  else if (az === "blu-conferma") {
    const { prevenzione, monitora, risposta } = g.selezione;
    inviaAzione({ tipo: "mossa", mossa: { prevenzione, monitora, risposta } });
  } else if (az === "scarica") {
    const blob = new Blob([g.vista.report], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `brokenchain-report-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  } else if (az === "stampa") window.print();
  else if (az === "rivincita") {
    g.attivo = null;
    inviaAzione({ tipo: "rivincita" });
  }
});

app.addEventListener("change", (e) => {
  const s = e.target.closest("[data-sel]");
  if (!s) return;
  g.selezione[s.dataset.sel] = s.value ? Number(s.value) : null;
  if (s.dataset.sel === "prevenzione") renderBlu(g.vista);
});

avvio();
