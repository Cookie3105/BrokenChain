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
  modo: null,         // "ia" | "online" | "locale" | "unpc"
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
  infoRete: "",
};

const ALTRO = { red: "blu", blu: "red" };
const NOME_RUOLO = { red: "Red Team", blu: "Blue Team" };
const SIGLA_RUOLO = { red: "RED_TEAM", blu: "BLUE_TEAM" };
const NOME_MODO = { ia: "Single player", online: "Online", locale: "Rete locale", unpc: "Stesso PC" };
const LIVELLO_NUM = { facile: 1, intermedio: 2, difficile: 3, impossibile: 4 };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const due = (n) => String(n).padStart(2, "0");
const segmenti = (pieni, totale, classe = "") =>
  `<span class="segmenti ${classe}" aria-hidden="true">${Array.from({ length: totale }, (_, i) => `<i class="${i < pieni ? "on" : ""}"></i>`).join("")}</span>`;
const sezione = (num, titolo, destra = "") =>
  `<div class="sez"><span class="sez-num">/${num}</span><span>${titolo}</span><span class="sez-riga"></span>${destra}</div>`;

// ---------- Orologio della barra ----------

function orologio() {
  const ora = new Date();
  document.getElementById("orologio").textContent = ora.toLocaleTimeString("it-IT", { hour12: false });
  const min = -ora.getTimezoneOffset();
  document.getElementById("fuso").textContent = `UTC${min >= 0 ? "+" : "-"}${Math.abs(min / 60)}`;
}
orologio();
setInterval(orologio, 1000);

// ---------- Avvio ----------

async function avvio() {
  try {
    const [killchain, regole] = await Promise.all([
      fetch("data/killchain.json").then((r) => r.json()),
      fetch("data/regole.json").then((r) => r.json()),
    ]);
    g.dati = { killchain, regole };
  } catch {
    app.innerHTML = `<div class="hud"><h2 class="display" style="font-size:48px">Dati non caricati</h2>
      <p class="tenue" style="margin-top:16px">Se hai aperto il file direttamente dal disco, avvia il server locale (<code>python host-server/server.py</code>) e apri l'indirizzo che stampa.</p></div>`;
    return;
  }
  g.locale = await serverLocaleDisponibile();
  menu();
}

// ---------- Barra di stato e temi ----------

function imposta(tema) {
  document.body.dataset.tema = tema;
  aggiornaStato();
}

function aggiornaStato(extra = "") {
  if (!g.modo) { statoRete.innerHTML = ""; return; }
  const parti = [`<strong>${esc(NOME_MODO[g.modo])}</strong>`];
  if (g.modo === "ia") parti.push(`IA ${esc(LIVELLI.find((l) => l.id === g.livello).nome)}`);
  if (g.infoRete) parti.push(esc(g.infoRete));
  if (extra) parti.push(esc(extra));
  statoRete.innerHTML = parti.join(" <span class=\"acc\">/</span> ");
}

function reteInfo(testo) {
  g.infoRete = testo;
  aggiornaStato();
}

// ---------- Menu iniziale ----------

function visualeCatena() {
  return `
  <div class="hud visuale" aria-hidden="true">
    <svg viewBox="0 0 560 440" preserveAspectRatio="xMidYMid meet" font-family="JetBrains Mono, monospace">
      <defs>
        <pattern id="punti" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#3a4228"/></pattern>
      </defs>
      <rect width="560" height="440" fill="url(#punti)"/>
      <text x="24" y="36" font-size="12" fill="#eef1e4">&gt;RENDERING_CHAIN...</text>
      <text x="24" y="54" font-size="12" fill="#d4ff3a">87%</text>
      <g stroke="#d4ff3a" stroke-width="2" fill="none">
        <path d="M150 128 L252 196"/>
        <path d="M352 244 L392 270" />
        <path d="M418 288 L438 302" stroke-dasharray="4 6"/>
      </g>
      <g fill="#d4ff3a">
        <rect x="392" y="262" width="14" height="14"/><rect x="408" y="278" width="10" height="10"/>
        <rect x="378" y="284" width="8" height="8"/><rect x="420" y="258" width="8" height="8" opacity=".6"/>
        <rect x="400" y="300" width="6" height="6" opacity=".6"/>
      </g>
      <g>
        <rect x="40" y="84" width="150" height="76" fill="#0e100b" stroke="#eef1e4"/>
        <text x="52" y="104" font-size="10" fill="#868c76" letter-spacing="1.5">NODE_01</text>
        <text x="52" y="128" font-size="18" font-weight="700" fill="#eef1e4">FIN-EDU</text>
        <text x="52" y="148" font-size="10" fill="#868c76">E-LEARNING · IT</text>
      </g>
      <g>
        <rect x="230" y="194" width="150" height="76" fill="#0e100b" stroke="#eef1e4"/>
        <text x="242" y="214" font-size="10" fill="#868c76" letter-spacing="1.5">NODE_02</text>
        <text x="242" y="238" font-size="18" font-weight="700" fill="#eef1e4">GESTIOPRO</text>
        <text x="242" y="258" font-size="10" fill="#868c76">ERP · FORNITORE</text>
      </g>
      <g>
        <rect x="380" y="304" width="150" height="76" fill="#0e100b" stroke="#ff4b3a" stroke-width="2"/>
        <text x="392" y="324" font-size="10" fill="#ff4b3a" letter-spacing="1.5">NODE_03 · TARGET</text>
        <text x="392" y="348" font-size="18" font-weight="700" fill="#eef1e4">PETRONOVA</text>
        <text x="392" y="368" font-size="10" fill="#868c76">IMPIANTO · OT/ICS</text>
      </g>
      <g stroke="#d4ff3a" stroke-width="1.5">
        <path d="M494 40 h16 M502 32 v16"/><path d="M60 380 h16 M68 372 v16"/><path d="M300 60 h12 M306 54 v12"/>
      </g>
      <text x="536" y="420" font-size="12" fill="#eef1e4" text-anchor="end">//SCN_01</text>
    </svg>
    <div class="coordinate nota" style="right:24px;top:24px">FASI_07<br>TURNI_16<br>MISSIONI_04</div>
    <div class="codice-barre"></div>
  </div>`;
}

function menu() {
  g.modo = null;
  g.arbitro = null;
  g.infoRete = "";
  g.schermata = "menu";
  imposta("menu");
  const { regole, killchain } = g.dati;
  app.innerHTML = `
    <section class="blocco eroe">
      <div>
        <p class="etichetta">&gt; Simulazione Red Team vs Blue Team</p>
        <h1 class="display" style="margin-top:16px">Catena<br>Spezzata</h1>
        <p class="eroe-sotto">Non si attacca un'azienda.<br>Si attacca una catena.</p>
        <p class="eroe-testo">Un attacco alla supply chain che passa da una scuola, al suo fornitore, fino a un impianto industriale. Percorri la Cyber Kill Chain come attaccante, oppure spezzala come difensore.</p>
        <div class="azioni">
          <button class="btn btn-grande" data-az="vai-solo">Gioca ora</button>
          <a class="btn btn-piano" href="../gioco/">Leggi le regole</a>
        </div>
      </div>
      ${visualeCatena()}
    </section>

    <section class="blocco">
      ${sezione("02", "Scegli la modalità")}
      <div class="griglia-2">
        <button class="hud modalita" data-az="vai-solo">
          <span class="tag tag-pieno">Mode://Solo</span>
          <span class="display">Contro<br>la macchina</span>
          <span class="scheda-testo">Ti alleni da solo: scegli il ruolo e un avversario controllato dal computer.</span>
          <span class="specifiche">
            <div><span>Giocatori</span><i></i><span>1</span></div>
            <div><span>Avversario</span><i></i><span>IA · 4 livelli</span></div>
            <div><span>Connessione</span><i></i><span>Nessuna</span></div>
          </span>
          <span class="btn">Single player</span>
        </button>
        <button class="hud modalita multi" data-az="vai-multi">
          <span class="tag tag-pieno">Mode://Link</span>
          <span class="display">Uno<br>contro uno</span>
          <span class="scheda-testo">Sfidi un'altra persona: da due PC online o in rete locale, oppure a turno sullo stesso schermo.</span>
          <span class="specifiche">
            <div><span>Giocatori</span><i></i><span>2</span></div>
            <div><span>Collegamento</span><i></i><span>WebRTC · LAN · stesso PC</span></div>
            <div><span>Arbitro</span><i></i><span>Browser dell'host</span></div>
          </span>
          <span class="btn">Multiplayer</span>
        </button>
      </div>
    </section>

    <section class="blocco">
      ${sezione("03", "Parametri della simulazione")}
      <div class="griglia-4">
        <div class="hud stat"><strong>${due(killchain.fasi.length)}</strong><span class="etichetta">Fasi della Kill Chain</span></div>
        <div class="hud stat"><strong>${due(regole.missioni.length)}</strong><span class="etichetta">Missioni del Red</span></div>
        <div class="hud stat"><strong>${due(regole.turni_massimi)}</strong><span class="etichetta">Turni per spezzare la catena</span></div>
        <div class="hud stat"><strong>03</strong><span class="etichetta">Unità Blue: SOC · CSIRT · Support</span></div>
      </div>
    </section>
    ${g.errore ? `<p class="errore blocco">${esc(g.errore)}</p>` : ""}`;
}

function sceltaRuoloHtml() {
  const scheda = (r, tag, titolo, testo) => `
    <button class="scheda" data-az="ruolo" data-v="${r}" aria-pressed="${g.sceltaRuolo === r}">
      <span class="tag ${r === "red" ? "c-red" : "c-blu"}">${tag}</span>
      <span class="scheda-titolo ${r === "red" ? "c-red" : "c-blu"}">${titolo}</span>
      <span class="scheda-testo">${testo}</span>
    </button>`;
  return `<div class="griglia-2">
    ${scheda("red", "Attaccante", "Red Team", "Percorri le 7 fasi della Kill Chain senza farti notare e completa la missione segreta.")}
    ${scheda("blu", "Difensore", "Blue Team", "Coordina SOC, CSIRT e Support Unit: vedi solo le allerte e devi dedurre dove si trova il Red.")}
  </div>`;
}

function menuSolo() {
  g.schermata = "solo";
  imposta("solo");
  const livello = LIVELLI.find((l) => l.id === g.livello);
  const schede = LIVELLI.map((l) => `
    <button class="scheda" data-az="livello" data-v="${l.id}" aria-pressed="${g.livello === l.id}">
      <span class="etichetta">Threat_lvl ${due(LIVELLO_NUM[l.id])}</span>
      ${segmenti(LIVELLO_NUM[l.id], 4, l.id === "impossibile" ? "rosso" : "")}
      <span class="scheda-titolo" style="font-size:30px;margin-top:8px">${esc(l.nome)}</span>
      <span class="scheda-testo">${esc(l.descrizione)}</span>
    </button>`).join("");
  app.innerHTML = `
    <nav class="briciole"><button data-az="menu">← Menu</button><span>/</span><span>Single player</span></nav>
    <h1 class="display" style="font-size:clamp(48px,6vw,88px)">Configura la<br>simulazione</h1>

    <section class="blocco">${sezione("01", "Il tuo ruolo")}${sceltaRuoloHtml()}</section>
    <section class="blocco">${sezione("02", "Difficoltà del computer")}<div class="griglia-4">${schede}</div></section>

    <section class="blocco hud" style="display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap">
      <div class="specifiche" style="margin:0;min-width:280px">
        <div><span>Ruolo</span><i></i><span class="${g.sceltaRuolo === "red" ? "c-red" : "c-blu"}">${SIGLA_RUOLO[g.sceltaRuolo]}</span></div>
        <div><span>Avversario</span><i></i><span>IA · ${esc(livello.nome)}</span></div>
      </div>
      <button class="btn btn-grande" data-az="ia">Avvia simulazione</button>
    </section>`;
}

function menuMulti() {
  g.schermata = "multi";
  imposta("multi");
  const locale = g.locale
    ? `<p class="scheda-testo">Server locale attivo su questo indirizzo.</p>
       <button class="btn" data-az="ospita-locale">Crea partita</button>
       <div class="campo"><input id="codice-locale" maxlength="6" placeholder="Codice" aria-label="Codice della partita in rete locale"><button class="btn btn-vuoto" data-az="unisciti-locale">Unisciti</button></div>`
    : `<p class="scheda-testo">Senza Internet: sul PC host avvia <code>python game/host-server/server.py</code> e aprite entrambi l'indirizzo che stampa.</p>
       <span class="tag tenue">Server non rilevato</span>`;
  app.innerHTML = `
    <nav class="briciole"><button data-az="menu">← Menu</button><span>/</span><span>Multiplayer</span></nav>
    <h1 class="display" style="font-size:clamp(48px,6vw,88px)">Collega<br>due giocatori</h1>

    <section class="blocco">${sezione("01", "Il tuo ruolo, se crei la partita")}${sceltaRuoloHtml()}
      <p class="tenue" style="margin-top:16px">Chi si unisce con il codice riceve automaticamente l'altro ruolo.</p>
    </section>

    <section class="blocco">
      ${sezione("02", "Collegamento")}
      <div class="griglia-3">
        <div class="hud" style="display:grid;gap:16px;align-content:start">
          <span class="etichetta">// Link_01</span>
          <span class="scheda-titolo">Online</span>
          <p class="scheda-testo">Peer-to-peer con WebRTC: basta aprire questa pagina su entrambi i PC.</p>
          <button class="btn" data-az="ospita-online">Crea partita</button>
          <div class="campo"><input id="codice-online" maxlength="6" placeholder="Codice" aria-label="Codice della partita online"><button class="btn btn-vuoto" data-az="unisciti-online">Unisciti</button></div>
        </div>
        <div class="hud" style="display:grid;gap:16px;align-content:start">
          <span class="etichetta">// Link_02</span>
          <span class="scheda-titolo">Rete locale</span>
          ${locale}
        </div>
        <div class="hud" style="display:grid;gap:16px;align-content:start">
          <span class="etichetta">// Link_03</span>
          <span class="scheda-titolo">Stesso PC</span>
          <p class="scheda-testo">A turno davanti allo stesso schermo. Tra un turno e l'altro una schermata nasconde le mosse.</p>
          <button class="btn" data-az="unpc">Inizia</button>
        </div>
      </div>
    </section>
    ${g.errore ? `<p class="errore blocco">${esc(g.errore)}</p>` : ""}`;
}

// ---------- Collegamento in rete ----------

function iniziaArbitroHost() {
  const altro = ALTRO[g.ruolo];
  g.arbitro = new Arbitro(g.dati, {
    [g.ruolo]: (v) => mostraVista(v),
    [altro]: (v) => g.trasporto.invia({ tipo: "vista", vista: v }),
  });
  g.trasporto.invia({ tipo: "benvenuto", ruolo: altro });
  g.arbitro.pubblica();
}

function schermataCentrale(etichetta, titolo, corpo = "") {
  app.innerHTML = `<section class="hud centrale"><span class="etichetta">${etichetta}</span><h1 class="display">${titolo}</h1>${corpo}</section>`;
}

async function ospita(modo) {
  g.modo = modo;
  g.host = true;
  g.ruolo = g.sceltaRuolo;
  g.errore = "";
  g.infoRete = "";
  imposta("multi");
  const codice = nuovoCodice();
  schermataCentrale("// Inizializzazione", "Apertura<br>canale", `<p class="attesa">Preparazione della partita</p>`);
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
  const istruzioni = modo === "online"
    ? "Sull'altro PC: apri questa pagina › Multiplayer › Online › inserisci il codice."
    : "Sull'altro PC: apri l'indirizzo del server › Multiplayer › Rete locale › inserisci il codice.";
  schermataCentrale(
    `// Partita creata · giochi come ${SIGLA_RUOLO[g.ruolo]}`,
    "Codice di<br>accesso",
    `<div class="codice-caselle">${[...codice].map((c) => `<span>${c}</span>`).join("")}</div>
     <p class="tenue">${istruzioni}</p>
     <p class="attesa">In attesa dell'avversario</p>`,
  );
}

async function unisciti(modo, codice) {
  codice = (codice || "").trim().toUpperCase();
  if (codice.length !== 6) { g.errore = "Il codice ha 6 caratteri."; return menuMulti(); }
  g.modo = modo;
  g.host = false;
  g.errore = "";
  g.infoRete = "";
  imposta("multi");
  schermataCentrale("// Collegamento", "Ricerca<br>host", `<p class="attesa">Partita ${esc(codice)}</p>`);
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
      reteInfo(`Collegato come ${NOME_RUOLO[g.ruolo]}`);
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

// ---------- Single player ----------

function avviaIA() {
  g.modo = "ia";
  g.host = true;
  g.ruolo = g.sceltaRuolo;
  g.errore = "";
  g.infoRete = "";
  g.memoriaIA = {};
  imposta("solo");
  const ruoloIA = ALTRO[g.ruolo];
  g.arbitro = new Arbitro(g.dati, {
    [g.ruolo]: (v) => mostraVista(v),
    [ruoloIA]: () => programmaIA(ruoloIA),
  });
  g.arbitro.pubblica();
}

// Il computer muove poco dopo ogni aggiornamento, così l'interfaccia resta leggibile.
function programmaIA(ruoloIA) {
  setTimeout(() => {
    if (g.modo !== "ia" || !g.arbitro) return;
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

// ---------- Stesso PC ----------

function avviaUnPc() {
  g.modo = "unpc";
  g.host = true;
  g.errore = "";
  g.infoRete = "";
  g.viste = {};
  imposta("multi");
  g.arbitro = new Arbitro(g.dati, {
    red: (v) => { g.viste.red = v; },
    blu: (v) => { g.viste.blu = v; },
  });
  g.arbitro.pubblica();
  g.attivo = null;
  prossimoUnPc();
}

function prossimoUnPc() {
  const { red } = g.viste;
  let turnoDi;
  if (red.sceltaMissione) turnoDi = "red";
  else if (red.finita) { g.ruolo = "red"; return mostraVista(red); }
  else if (!red.hoGiocato) turnoDi = "red";
  else turnoDi = "blu";
  if (g.attivo === turnoDi) { g.ruolo = turnoDi; return mostraVista(g.viste[turnoDi]); }
  g.attivo = turnoDi;
  g.ruolo = turnoDi;
  schermataCentrale(
    "// Cambio operatore",
    `Tocca al<br><span class="${turnoDi === "red" ? "c-red" : "c-blu"}">${NOME_RUOLO[turnoDi]}</span>`,
    `<p class="tenue">L'altro giocatore non deve guardare lo schermo.</p>
     <button class="btn btn-grande" data-az="mostra-turno">Sono pronto</button>`,
  );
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

// ---------- Viste di gioco ----------

function mostraVista(v) {
  g.vista = v;
  if (v.sceltaMissione) return renderMissione(v);
  if (v.attesaMissione) {
    return schermataCentrale("// Blue Team", "Il Red sceglie<br>il bersaglio", `<p class="tenue">La missione resta segreta: dovrai dedurla dagli indizi.</p><p class="attesa">In attesa</p>`);
  }
  if (v.finita) return renderFine(v);
  if (v.ruolo === "red") return renderRed(v);
  return renderBlu(v);
}

function renderMissione(v) {
  const aziende = g.dati.killchain.aziende;
  const schede = v.missioni.map((m, i) => {
    const rumore = m.passi.reduce((s, p) => s + p.rumore, 0);
    return `
      <button class="scheda" data-az="missione" data-v="${esc(m.id)}">
        <span class="etichetta">Target_${due(i + 1)} · ${esc(aziende[m.azienda])}</span>
        <span class="scheda-titolo" style="font-size:28px">${esc(m.nome)}</span>
        <span class="scheda-testo">${esc(m.descrizione)}</span>
        <span class="specifiche">
          <div><span>Fase 7</span><i></i><span>${m.passi.map((p) => esc(p.id)).join(" → ")}</span></div>
          <div><span>Rumore</span><i></i>${segmenti(rumore, 6, "rosso")}</div>
        </span>
      </button>`;
  }).join("");
  app.innerHTML = `
    <p class="etichetta c-red">// Red Team · briefing</p>
    <h1 class="display" style="font-size:clamp(48px,6vw,88px);margin-top:8px">Scegli la<br>missione segreta</h1>
    <p class="tenue" style="margin-top:16px;max-width:60ch">Prima completi le fasi 1-6 della Kill Chain; la missione decide cosa fai nella fase 7. Il Blue non la conosce.</p>
    <section class="blocco">${sezione("01", "Bersagli disponibili")}<div class="griglia-2">${schede}</div></section>`;
}

function strisciaStato(v, quarta) {
  const pct = Math.round((v.turno / v.turniMassimi) * 100);
  const stato = v.hoGiocato ? `<span class="attesa">In attesa</span>` : `<strong class="acc">Tua mossa</strong>`;
  return `
    <div class="striscia">
      <div><span class="etichetta">Turno</span><strong>${due(v.turno)} / ${due(v.turniMassimi)}</strong><div class="barra-turni"><i style="width:${pct}%"></i></div></div>
      <div><span class="etichetta">Operatore</span><strong class="${v.ruolo === "red" ? "c-red" : "c-blu"}">${SIGLA_RUOLO[v.ruolo]}</strong></div>
      <div>${quarta}</div>
      <div><span class="etichetta">Stato</span>${stato}</div>
    </div>`;
}

function terminale(titolo, righe, vuoto) {
  const elenco = righe.length
    ? `<ol>${righe.map((r) => `<li><span class="t">${esc(r.t)}</span><span>${r.html}</span></li>`).join("")}</ol>`
    : `<p class="vuoto">${vuoto}</p>`;
  return `<aside class="hud terminale"><div class="hud-titolo"><span class="etichetta">${titolo}</span><span class="etichetta acc">● Live</span></div>${elenco}</aside>`;
}

function esitiHtml(v) {
  if (!v.esiti || !v.esiti.length) return "";
  return `<div class="esiti">${v.esiti.map((e) => `<p>${esc(e)}</p>`).join("")}</div>`;
}

function renderRed(v) {
  const { killchain } = g.dati;
  const m = v.missione;
  const fase = killchain.fasi[v.fase - 1];
  const catena = killchain.fasi.map((f) => {
    const fatto = f.numero <= v.progresso;
    const corrente = f.numero === v.fase;
    let info = fatto ? "Completata" : corrente ? "In corso" : "Bloccata";
    if (f.numero === 7) info = `${v.passoMissione}/${m.passi.length} passi`;
    return `<div class="anello ${fatto ? "fatto" : corrente ? "corrente" : ""}"><span class="n">/${due(f.numero)}</span><span class="nome">${esc(f.nome)}</span><span class="info">${info}</span></div>`;
  }).join("");
  const carte = v.tecniche.map((t) => `
    <button class="scheda tecnica" data-az="tecnica" data-v="${esc(t.id)}" ${v.hoGiocato ? "disabled" : ""}>
      <span class="id">${esc(t.id)}</span>
      <span class="nome">${esc(t.nome)}</span>
      ${t.testo ? `<span class="scheda-testo">${esc(t.testo)}</span>` : ""}
      <span class="piede-scheda"><span>Rumore</span>${segmenti(t.rumore, 3, "rosso")}</span>
    </button>`).join("");
  const righeLog = (v.esiti || []).map((e) => ({ t: `T${due(v.turno - 1)}`, html: esc(e) }));
  app.innerHTML = `
    ${strisciaStato(v, `<span class="etichetta">Missione segreta</span><strong style="font-size:13px">${esc(m.nome)}</strong>`)}
    <section class="blocco">${sezione("01", "Cyber Kill Chain", `<span class="etichetta">Fase ${due(v.fase)} di 07</span>`)}<div class="catena">${catena}</div></section>
    <section class="blocco colonne">
      <div class="hud">
        <div class="hud-titolo"><span class="etichetta">// Fase ${due(v.fase)} · ${esc(fase.nome_en)}</span><span class="etichetta">Tracce: ${v.tracceUsi}</span></div>
        <h2 class="display" style="font-size:52px">${esc(fase.nome)}</h2>
        <p class="tenue" style="margin:12px 0 24px;max-width:60ch">${esc(fase.obiettivo_attaccante)} Più rumore significa più probabilità che il SOC ti noti.</p>
        <div class="griglia-${Math.min(3, v.tecniche.length) === 1 ? "2" : Math.min(3, v.tecniche.length)}">${carte}</div>
        <div class="azioni" style="margin-top:24px">
          <button class="btn btn-vuoto" data-az="cancella" ${v.hoGiocato || v.tracceUsi < 1 ? "disabled" : ""}>Cancella le tracce · T1070 (${v.tracceUsi})</button>
          <button class="btn btn-piano" data-az="attendi" ${v.hoGiocato ? "disabled" : ""}>Resta fermo</button>
        </div>
        ${g.errore ? `<p class="errore" style="margin-top:16px">${esc(g.errore)}</p>` : ""}
      </div>
      ${terminale("// Registro operazioni", righeLog, "> Nessuna operazione ancora. Inizia dalla ricognizione.")}
    </section>`;
}

function selettoreFasi(chiave, valore, disabilitato) {
  const bottoni = g.dati.killchain.fasi.map((f) =>
    `<button data-sel="${chiave}" data-v="${f.numero}" aria-pressed="${valore === f.numero}" title="${esc(f.nome)}" ${disabilitato ? "disabled" : ""}>${due(f.numero)}</button>`).join("");
  return `<div class="selettore" role="group"><button data-sel="${chiave}" data-v="" aria-pressed="${valore === null}" ${disabilitato ? "disabled" : ""}>Nessuna</button>${bottoni}</div>`;
}

function renderBlu(v) {
  if (g.selezione.turno !== v.turno) g.selezione = { turno: v.turno, prevenzione: null, monitora: null, risposta: null };
  const sel = g.selezione;
  const { killchain, regole } = g.dati;
  const catena = killchain.fasi.map((f) => {
    const controllo = v.controlli.find((c) => c.fase === f.numero);
    const allerte = v.allerte.filter((a) => a.tipo === "confermata" && a.fase === f.numero && !a.gestita).length;
    const info = [
      controllo ? `Difesa → T${due(controllo.scade)}` : "",
      allerte ? `<span class="allarme">${allerte} ${allerte === 1 ? "allerta" : "allerte"}</span>` : "",
    ].filter(Boolean).join("<br>") || "—";
    return `<div class="anello ${controllo ? "difesa" : ""}"><span class="n">/${due(f.numero)}</span><span class="nome">${esc(f.nome)}</span><span class="info">${info}</span></div>`;
  }).join("");
  const dettaglio = (chiave, valore) => {
    if (!valore) return "&nbsp;";
    const f = killchain.fasi[valore - 1];
    if (chiave === "prevenzione") return `${esc(f.controlli.prevention[0].nome)} · ${esc(f.controlli.prevention[0].strumento)}`;
    if (chiave === "monitora") return `${esc(f.controlli.detection[0].nome)} · ${esc(f.controlli.detection[0].strumento)}`;
    return `${esc(f.controlli.response[0].nome)} · ${esc(f.controlli.response[0].strumento)}`;
  };
  const unita = (chiave, sigla, nome, testo, disabilitato) => `
    <div class="unita">
      <div class="unita-testa"><strong>${nome}</strong><span class="etichetta">${sigla}</span></div>
      <p class="tenue" style="font-size:13px">${testo}</p>
      ${selettoreFasi(chiave, sel[chiave], disabilitato)}
      <p class="dettaglio">${dettaglio(chiave, sel[chiave])}</p>
    </div>`;
  const allerte = v.allerte.slice().reverse().map((a) => {
    const sigla = a.gestita ? `<span class="sigla gest">GESTITA</span>` : a.tipo === "confermata" ? `<span class="sigla conf">CONFERMATA</span>` : `<span class="sigla vaga">DA VERIFICARE</span>`;
    const dove = a.fase ? `Fase ${due(a.fase)} · ${esc(a.tecnica)} — ` : "";
    return { t: `T${due(a.turno)}`, html: `${sigla}${dove}${esc(a.testo)}` };
  });
  const esiti = (v.esiti || []).length ? `<div style="margin-bottom:24px">${esitiHtml(v)}</div>` : "";
  app.innerHTML = `
    ${strisciaStato(v, `<span class="etichetta">Controlli attivi</span><strong>${v.controlli.length} / ${v.massimoControlli}</strong>`)}
    <section class="blocco">${sezione("01", "Cyber Kill Chain", `<span class="etichetta">Posizione del Red: sconosciuta</span>`)}<div class="catena">${catena}</div></section>
    <section class="blocco colonne">
      <div class="hud">
        <div class="hud-titolo"><span class="etichetta">// Ordini del turno ${due(v.turno)}</span><span class="etichetta">3 unità</span></div>
        ${esiti}
        ${unita("prevenzione", "CSIRT", "Prevention", `Attiva un controllo su una fase per ${regole.prevenzione.durata_turni} turni. Blocca il Red con probabilità ${Math.round(regole.prevenzione.efficacia * 100)}%.`, v.hoGiocato)}
        ${unita("monitora", "SOC", "Detection", "Monitora una fase: se il Red agisce lì, l'allerta è confermata con fase e tecnica.", v.hoGiocato)}
        ${unita("risposta", "Support Unit", "Response", `Contieni ed eradica su una fase con un'allerta confermata.${v.rispostaPronta ? "" : " <span class=\"c-red\">Unità in riorganizzazione questo turno.</span>"}`, v.hoGiocato || !v.rispostaPronta)}
        <div class="azioni" style="margin-top:8px"><button class="btn btn-grande" data-az="blu-conferma" ${v.hoGiocato ? "disabled" : ""}>Trasmetti ordini</button></div>
        ${g.errore ? `<p class="errore" style="margin-top:16px">${esc(g.errore)}</p>` : ""}
      </div>
      ${terminale("// Allerte del SOC", allerte, "> Nessuna allerta. Il silenzio non significa sicurezza.")}
    </section>`;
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
    html += `<div class="tabella"><table><thead><tr>${celle(testa).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${corpo.map((r) => `<tr>${celle(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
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
  const solo = g.modo === "ia";
  const vinceRed = v.vincitore === "red";
  let titolo = vinceRed ? "Access<br>granted" : "Catena<br>spezzata";
  let sotto = "";
  if (solo) {
    titolo = v.vincitore === g.ruolo ? "Hai vinto_" : "Sconfitta_";
    sotto = v.vincitore === g.ruolo
      ? (vinceRed ? "Access granted: missione completata" : "Catena spezzata: il Red è stato fermato")
      : "Vince il computer";
  }
  const etichetta = solo
    ? `// Single player · ${SIGLA_RUOLO[g.ruolo]} contro IA ${esc(LIVELLI.find((l) => l.id === g.livello).nome)}`
    : `// Vince il ${NOME_RUOLO[v.vincitore]}`;
  app.innerHTML = `
    <section class="hud centrale esito ${vinceRed ? "vince-red" : "vince-blu"}">
      <span class="etichetta">${etichetta}</span>
      <h1 class="display">${titolo}</h1>
      ${sotto ? `<p class="sottotitolo-esito">${sotto}</p>` : ""}
      <p class="tenue" style="max-width:60ch">${esc(v.motivo)}</p>
      <div class="azioni" style="justify-content:center">
        ${g.host ? `<button class="btn" data-az="rivincita">Rivincita</button>` : ""}
        ${solo ? `<button class="btn btn-vuoto" data-az="vai-solo">Cambia difficoltà</button>` : ""}
        <button class="btn btn-piano" data-az="scarica">Scarica report .md</button>
        <button class="btn btn-piano" data-az="stampa">Salva in PDF</button>
        <button class="btn btn-piano" data-az="menu">Menu</button>
      </div>
    </section>
    <section class="blocco">${sezione("01", "Report cronologico")}<div class="hud report">${markdownInHtml(v.report)}</div></section>`;
}

// ---------- Eventi ----------

document.addEventListener("click", (e) => {
  const sel = e.target.closest("[data-sel]");
  if (sel && !sel.disabled && app.contains(sel)) {
    g.selezione[sel.dataset.sel] = sel.dataset.v ? Number(sel.dataset.v) : null;
    return renderBlu(g.vista);
  }
  const b = e.target.closest("[data-az]");
  if (!b || b.disabled || !g.dati) return;
  const az = b.dataset.az;
  const v = b.dataset.v;
  if (az === "menu") {
    e.preventDefault();
    if (g.trasporto) g.trasporto.chiudi();
    g.trasporto = null;
    g.errore = "";
    return menu();
  }
  if (az === "ruolo") { g.sceltaRuolo = v; g.schermata === "solo" ? menuSolo() : menuMulti(); }
  else if (az === "vai-solo") { g.errore = ""; g.modo = null; g.arbitro = null; menuSolo(); }
  else if (az === "vai-multi") { g.errore = ""; menuMulti(); }
  else if (az === "livello") { g.livello = v; menuSolo(); }
  else if (az === "ospita-online") ospita("online");
  else if (az === "ospita-locale") ospita("locale");
  else if (az === "unisciti-online") unisciti("online", document.getElementById("codice-online").value);
  else if (az === "unisciti-locale") unisciti("locale", document.getElementById("codice-locale").value);
  else if (az === "unpc") avviaUnPc();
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

// Invio nel campo del codice = Unisciti
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (e.target.id === "codice-online") unisciti("online", e.target.value);
  if (e.target.id === "codice-locale") unisciti("locale", e.target.value);
});

avvio();
