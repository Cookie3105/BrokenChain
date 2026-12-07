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
  approccio: "grey",
  roe: localStorage.getItem("brokenchain-roe") === "1",   // regole di ingaggio accettate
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

// Scheda descrittiva di una tecnica ATT&CK (game/data/glossario.json).
const schedaTecnica = (id) => g.dati.glossario.tecniche[id] || { nome: id, nome_it: "", tattica: "", descrizione: "" };
const nomeTecnica = (id) => { const t = schedaTecnica(id); return t.nome_it || t.nome; };
const controlloDi = (fase, unita) => g.dati.killchain.fasi[fase - 1].controlli[unita][0];
const nomeApproccio = () => (g.dati.regole.approcci.find((a) => a.id === g.approccio) || g.dati.regole.approcci[0]).nome;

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
    const [killchain, regole, glossario] = await Promise.all([
      fetch("data/killchain.json").then((r) => r.json()),
      fetch("data/regole.json").then((r) => r.json()),
      fetch("data/glossario.json").then((r) => r.json()),
    ]);
    g.dati = { killchain, regole, glossario };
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
          <button class="btn btn-vuoto btn-grande" data-tutorial>Tutorial</button>
        </div>
        <p class="eroe-link">Prima partita? Il tutorial spiega tutto in dieci passi. <a href="../gioco/">Regolamento completo</a></p>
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

// Fase 0: regole di ingaggio e approccio dell'assessment, prima di ogni partita.
function fase0Html(multi) {
  const schede = g.dati.regole.approcci.map((a) => `
    <button class="scheda" data-az="approccio" data-v="${a.id}" aria-pressed="${g.approccio === a.id}">
      <span class="etichetta">Approccio · ${a.fasi_note ? "fase 1 già nota" : "si parte dalla fase 1"}</span>
      <span class="scheda-titolo" style="font-size:28px">${esc(a.nome)}</span>
      <span class="scheda-testo">${esc(a.descrizione)}</span>
    </button>`).join("");
  return `
    <section class="blocco">${sezione("00", "Fase 0 · Pianificazione e regole di ingaggio")}
      <p class="tenue" style="margin-bottom:16px;max-width:76ch">Prima di ogni assessment si concordano perimetro, regole e livello di conoscenza dell'attaccante.${multi ? " L'approccio lo decide chi crea la partita." : ""}</p>
      <div class="griglia-2">${schede}</div>
      <label class="consenso${g.roe ? " ok" : ""}">
        <input type="checkbox" id="roe" ${g.roe ? "checked" : ""}>
        <span><strong>Regola d'oro.</strong> Dichiaro che userò le tecniche di questo caso di studio solo in simulazione o nel laboratorio isolato e autorizzato, a fini didattici. Usarle fuori dal perimetro concordato è una violazione etica e un reato (art. 615-ter c.p., accesso abusivo a un sistema informatico).</span>
      </label>
    </section>`;
}

function serveConsenso() {
  if (g.roe) return false;
  g.errore = "Accetta le regole di ingaggio della Fase 0 prima di iniziare.";
  g.schermata === "multi" ? menuMulti() : menuSolo();
  document.getElementById("roe")?.closest(".consenso")?.scrollIntoView({ block: "center" });
  return true;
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

    ${fase0Html(false)}
    <section class="blocco">${sezione("01", "Il tuo ruolo")}${sceltaRuoloHtml()}</section>
    <section class="blocco">${sezione("02", "Difficoltà del computer")}<div class="griglia-4">${schede}</div></section>

    <section class="blocco hud" style="display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap">
      <div class="specifiche" style="margin:0;min-width:280px">
        <div><span>Ruolo</span><i></i><span class="${g.sceltaRuolo === "red" ? "c-red" : "c-blu"}">${SIGLA_RUOLO[g.sceltaRuolo]}</span></div>
        <div><span>Avversario</span><i></i><span>IA · ${esc(livello.nome)}</span></div>
        <div><span>Approccio</span><i></i><span>${esc(nomeApproccio())}</span></div>
        <div><span>Regole di ingaggio</span><i></i><span id="roe-stato" class="${g.roe ? "acc" : "c-red"}">${g.roe ? "Accettate" : "Da accettare"}</span></div>
      </div>
      <button class="btn btn-grande" data-az="ia">Avvia simulazione</button>
    </section>
    ${g.errore ? `<p class="errore blocco">${esc(g.errore)}</p>` : ""}`;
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

    ${fase0Html(true)}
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
  }, { approccio: g.approccio });
  g.trasporto.invia({ tipo: "benvenuto", ruolo: altro });
  g.arbitro.pubblica();
}

function schermataCentrale(etichetta, titolo, corpo = "") {
  app.innerHTML = `<section class="hud centrale"><span class="etichetta">${etichetta}</span><h1 class="display">${titolo}</h1>${corpo}</section>`;
}

async function ospita(modo) {
  if (serveConsenso()) return;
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
  if (serveConsenso()) return;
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
  if (serveConsenso()) return;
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
  }, { approccio: g.approccio });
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
  if (serveConsenso()) return;
  g.modo = "unpc";
  g.host = true;
  g.errore = "";
  g.infoRete = "";
  g.viste = {};
  imposta("multi");
  g.arbitro = new Arbitro(g.dati, {
    red: (v) => { g.viste.red = v; },
    blu: (v) => { g.viste.blu = v; },
  }, { approccio: g.approccio });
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
    return schermataCentrale(`// Blue Team · ${esc(v.approccio || "")}`, "Il Red sceglie<br>il bersaglio", `<p class="tenue">La missione resta segreta: dovrai dedurla dagli indizi.</p><p class="attesa">In attesa</p>`);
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
          <div><span>Rumore</span><i></i>${segmenti(rumore, 6, "rosso")}</div>
          <div><span>Impatto</span><i></i>${segmenti(m.impatto, 5, "rosso")}</div>
          <div><span>Proprietà violate</span><i></i><span>${esc(m.proprieta_violate.join(" · "))}</span></div>
          <div><span>Domini</span><i></i><span>${esc(m.domini.join(" → "))}</span></div>
        </span>
        <span class="passi-missione">${m.passi.map((p, j) => `<span><span class="etichetta">Fase 7 · passo ${j + 1}</span><span><strong>${esc(p.id)}</strong> ${esc(nomeTecnica(p.id))}</span></span>`).join("")}</span>
      </button>`;
  }).join("");
  app.innerHTML = `
    <p class="etichetta c-red">// Red Team · briefing</p>
    <h1 class="display" style="font-size:clamp(48px,6vw,88px);margin-top:8px">Scegli la<br>missione segreta</h1>
    <p class="tenue" style="margin-top:16px;max-width:60ch">Prima completi le fasi 1-6 della Kill Chain; la missione decide cosa fai nella fase 7. Il Blue non la conosce. Approccio: <span class="acc">${esc(v.approccio || "")}</span>.</p>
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

// Carta di una tecnica: ID, nome italiano e inglese, tattica, rumore e descrizione.
// Con finta = true è solo un esempio da guardare (tutorial).
function cartaTecnica(t, { disabilitata = false, finta = false } = {}) {
  const s = schedaTecnica(t.id);
  const apertura = finta
    ? `<div class="scheda tecnica finta">`
    : `<button class="scheda tecnica" data-az="tecnica" data-v="${esc(t.id)}" ${disabilitata ? "disabled" : ""}>`;
  return `${apertura}
      <span class="tec-id">${esc(t.id)}</span>
      <span class="tec-testa"><span class="nome">${esc(s.nome_it || t.nome)}</span><span class="tec-en">${esc(t.nome)}${s.tattica ? ` · ${esc(s.tattica)}` : ""}</span>${t.passiva ? `<span class="tag tag-passiva">Passiva · invisibile al SOC · riesce nel ${Math.round(g.dati.regole.ricognizione_passiva.successo * 100)}% dei casi</span>` : ""}</span>
      <span class="tec-rumore"><span class="etichetta">Rumore</span>${segmenti(t.rumore, 3, "rosso")}</span>
      ${t.testo ? `<span class="tec-scenario">Nello scenario: ${esc(t.testo)}.</span>` : ""}
      <span class="scheda-testo tec-desc">${esc(s.descrizione)}</span>
      ${(s.cve || []).map((c) => `<span class="tec-scenario" title="${esc(c.nota)}">Vulnerabilità reale: ${esc(c.id)} · CVSS ${c.cvss.toFixed(1)}</span>`).join("")}
    ${finta ? "</div>" : "</button>"}`;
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
  const carte = v.tecniche.map((t) => cartaTecnica(t, { disabilitata: v.hoGiocato })).join("");
  const { regole, glossario } = g.dati;
  const traccia = schedaTecnica(regole.cancella_tracce.tecnica.id);
  const righeLog = (v.esiti || []).map((e) => ({ t: `T${due(v.turno - 1)}`, html: esc(e) }));
  app.innerHTML = `
    ${strisciaStato(v, `<span class="etichetta">Missione segreta</span><strong style="font-size:13px">${esc(m.nome)}</strong>`)}
    <section class="blocco">${sezione("01", "Cyber Kill Chain", `<span class="etichetta">Fase ${due(v.fase)} di 07</span>`)}<div class="catena">${catena}</div></section>
    <section class="blocco colonne">
      <div class="hud">
        <div class="hud-titolo"><span class="etichetta">// Fase ${due(v.fase)} · ${esc(fase.nome_en)} · ${esc(v.approccio)}</span><span class="etichetta impronta" title="Rumore accumulato: alla soglia il SIEM correla le tue tracce e il Blue riceve un'allerta confermata">Impronta SIEM ${segmenti(Math.min(v.impronta, v.sogliaSiem), v.sogliaSiem, v.impronta >= v.sogliaSiem - 1 ? "rosso" : "")}</span></div>
        <h2 class="display" style="font-size:52px">${esc(fase.nome)}</h2>
        <p class="tenue" style="margin:12px 0 24px;max-width:60ch">${esc(fase.obiettivo_attaccante)} Più rumore significa più probabilità che il SOC ti noti.</p>
        <div class="lista-tecniche">${carte}</div>
        <div class="azioni" style="margin-top:24px">
          <button class="btn btn-vuoto" data-az="cancella" ${v.hoGiocato || v.tracceUsi < 1 ? "disabled" : ""}>Cancella le tracce · T1070 (${v.tracceUsi})</button>
          <button class="btn btn-piano" data-az="attendi" ${v.hoGiocato ? "disabled" : ""}>Resta fermo</button>
        </div>
        <dl class="note-mosse">
          <div><dt>Cancella le tracce · ${esc(regole.cancella_tracce.tecnica.id)} ${esc(traccia.nome)}</dt><dd>${esc(traccia.descrizione)} Nel gioco toglie al Blue l'ultima allerta confermata e abbassa l'impronta di ${regole.correlazione_siem.cancella_tracce}. Usi rimasti: ${v.tracceUsi}.</dd></div>
          <div><dt>${esc(glossario.azioni_red.attendi.nome)}</dt><dd>${esc(glossario.azioni_red.attendi.descrizione)}</dd></div>
          <div><dt>Impronta SIEM · ${Math.min(v.impronta, v.sogliaSiem)} / ${v.sogliaSiem}</dt><dd>Ogni tecnica attiva aggiunge il suo rumore; ogni turno l'impronta cala di ${regole.correlazione_siem.decadimento}. Se arriva a ${v.sogliaSiem}, il SIEM collega gli eventi e il Blue riceve un'allerta confermata sulla tua fase.</dd></div>
        </dl>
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

const UNITA_DI = { prevenzione: "prevention", monitora: "detection", risposta: "response" };

// Il controllo che l'unità attiverebbe sulla fase scelta, con la sua descrizione.
function dettaglioControllo(chiave, fase) {
  if (!fase) return `<div class="dettaglio"><p class="tenue">Nessuna fase scelta. Scegli una fase per vedere quale controllo entra in azione.</p></div>`;
  const c = controlloDi(fase, UNITA_DI[chiave]);
  const csf = (c.csf || []).map((k) => {
    const cat = g.dati.glossario.csf[k];
    return `<span class="tag tag-csf" title="${esc(cat ? `${cat.funzione}: ${cat.nome}` : k)}">${esc(k)} · ${esc(cat ? cat.funzione : "")}</span>`;
  }).join("");
  return `<div class="dettaglio">
      <p><strong>${esc(c.nome)}</strong> <span class="tenue">· ${esc(c.strumento)}</span></p>
      <p class="tenue">${esc(c.descrizione)}</p>
      ${csf ? `<p class="csf" aria-label="Categorie NIST CSF 2.0">${csf}</p>` : ""}
    </div>`;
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
  const unita = (chiave, sigla, nome, testo, disabilitato) => `
    <div class="unita">
      <div class="unita-testa"><strong>${nome}</strong><span class="etichetta">${sigla}</span></div>
      <p class="tenue" style="font-size:13px">${testo}</p>
      ${selettoreFasi(chiave, sel[chiave], disabilitato)}
      ${dettaglioControllo(chiave, sel[chiave])}
    </div>`;
  const allerte = v.allerte.slice().reverse().map((a) => {
    const sigla = a.gestita ? `<span class="sigla gest">GESTITA</span>` : a.tipo === "confermata" ? `<span class="sigla conf">CONFERMATA</span>` : `<span class="sigla vaga">DA VERIFICARE</span>`;
    const id = a.tecnica ? a.tecnica.split(" ")[0] : "";
    const dove = a.fase ? `Fase ${due(a.fase)} · <span title="${esc(schedaTecnica(id).descrizione)}">${esc(id)} ${esc(nomeTecnica(id))}</span> — ` : "";
    return { t: `T${due(a.turno)}`, html: `${sigla}${dove}${esc(a.testo)}` };
  });
  const esiti = (v.esiti || []).length ? `<div style="margin-bottom:24px">${esitiHtml(v)}</div>` : "";
  app.innerHTML = `
    ${strisciaStato(v, `<span class="etichetta">Controlli attivi</span><strong>${v.controlli.length} / ${v.massimoControlli}</strong>`)}
    <section class="blocco">${sezione("01", "Cyber Kill Chain", `<span class="etichetta">Posizione del Red: sconosciuta</span>`)}<div class="catena">${catena}</div></section>
    <section class="blocco colonne">
      <div class="hud">
        <div class="hud-titolo"><span class="etichetta">// Ordini del turno ${due(v.turno)} · ${esc(v.approccio)}</span><span class="etichetta">3 unità · NIST CSF 2.0</span></div>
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
    ${v.missione?.azienda === "petronova" ? impiantoHtml(vinceRed) : ""}
    <section class="blocco">${sezione("01", "Report cronologico")}<div class="hud report">${markdownInHtml(v.report)}</div></section>`;
}

// Il "momento forte" della missione sull'impianto: il dato diventa un valore fisico.
// Valori simulati (bar) di una colonna di distillazione fittizia.
function impiantoHtml(manipolato) {
  const limite = 12, valore = manipolato ? 18.4 : 9.6;
  return `<section class="blocco">${sezione("00", "Impianto PetroNova · colonna di distillazione")}
    <div class="hud" style="padding:16px">
      <p><span class="etichetta">Pressione</span> <strong>${valore.toFixed(1).replace(".", ",")} bar</strong> · limite di sicurezza ${limite} bar</p>
      <p>${segmenti(Math.round(valore), 20, manipolato ? "rosso" : "")}</p>
      <p class="tenue" style="max-width:60ch">${manipolato
        ? "Il controllore manipolato (ICS T0831) ha chiuso la valvola di sfogo e la pressione ha superato il limite. Il sistema di sicurezza dell'impianto ferma la colonna: è una perdita di disponibilità (T0826), e senza quel sistema il danno toccherebbe persone e ambiente."
        : "La catena è stata spezzata prima dell'impianto: il controllore non è stato raggiunto e la pressione resta nei limiti."}</p>
    </div></section>`;
}

// ---------- Tutorial ----------
// Una finestra di dialogo a passi, apribile in qualsiasi momento (anche durante una partita):
// la partita sotto continua a ricevere gli aggiornamenti, il tutorial non la tocca.

const dialogo = document.getElementById("tutorial");
const tut = { passo: 0, prova: 4 };

const inPartita = () => Boolean(g.modo && g.vista && !g.vista.finita);

function passiTutorial() {
  const { killchain, regole, glossario } = g.dati;
  const az = killchain.aziende;
  const pctRumore = Math.round(regole.rilevamento.probabilita_per_rumore * 100);
  const pctFalso = Math.round(regole.rilevamento.falso_positivo * 100);
  const pctBlocco = Math.round(regole.prevenzione.efficacia * 100);
  const traccia = schedaTecnica(regole.cancella_tracce.tecnica.id);
  const u = killchain.unita;
  const riquadro = (etichetta, titolo, testo) =>
    `<div class="hud tut-riquadro"><span class="etichetta">${etichetta}</span><strong>${titolo}</strong><p class="tenue">${testo}</p></div>`;
  const esempio = { id: "T1595", nome: "Active Scanning", rumore: regole.rumore.T1595 };

  return [
    {
      kicker: "Lo scenario",
      titolo: "Una catena<br>di fiducia",
      intro: "BrokenChain simula un attacco alla supply chain: l'attaccante non punta subito al bersaglio finale, ma passa dagli anelli più deboli della catena di aziende che si fidano l'una dell'altra.",
      corpo: `
        <div class="griglia-3">
          ${riquadro("Anello 01 · Punto d'ingresso", esc(az.finedu), "Scuola di formazione con personale amministrativo e un portale che chiede di usare un browser datato. Da qui entra l'attaccante.")}
          ${riquadro("Anello 02 · Fornitore", esc(az.gestiopro), "Fornisce il gestionale a Fin-Edu e a PetroNova. Ha una falla di autenticazione nota e mai corretta.")}
          ${riquadro("Anello 03 · Bersaglio", esc(az.petronova), "Raffineria con un impianto industriale (OT). È il bersaglio in cui un attacco fa più danni.")}
        </div>
        <div class="griglia-2 tut-spazio">
          ${riquadro("Red Team", "<span class=\"c-red\">Attacca</span>", "Percorre la Cyber Kill Chain senza farsi notare e completa una missione segreta.")}
          ${riquadro("Blue Team", "<span class=\"c-blu\">Difende</span>", "Coordina tre unità (SOC, CSIRT e Support Unit) e prova a spezzare la catena prima che sia troppo tardi.")}
        </div>`,
    },
    {
      kicker: "Fase 0 · prima di giocare",
      titolo: "Regole<br>di ingaggio",
      intro: "Un assessment serio comincia prima del primo attacco: si concordano perimetro, regole e quanto sa l'attaccante. Nel gioco la Fase 0 sta nella schermata di configurazione.",
      corpo: `
        <div class="griglia-2">
          ${regole.approcci.map((a) => riquadro(`Approccio · ${a.fasi_note ? "fase 1 già nota" : "si parte dalla fase 1"}`, esc(a.nome), esc(a.descrizione))).join("")}
        </div>
        <ul class="tut-elenco tut-spazio">
          <li><strong>Perimetro.</strong> Le tecniche si provano solo in simulazione o nel laboratorio isolato, su macchine di propria proprietà.</li>
          <li><strong>Regola d'oro.</strong> Per iniziare bisogna accettarla: fuori dal perimetro concordato un attacco è un reato (art. 615-ter c.p., accesso abusivo a un sistema informatico).</li>
          <li><strong>Approccio.</strong> Lo conoscono entrambe le squadre: anche il Blue sa da dove parte il Red.</li>
        </ul>`,
    },
    {
      kicker: "Come funziona un turno",
      titolo: "Mosse segrete,<br>turni simultanei",
      intro: `La partita dura al massimo ${regole.turni_massimi} turni. In ogni turno le due squadre scelgono la mossa in segreto e nello stesso momento; poi l'arbitro le risolve insieme.`,
      corpo: `
        <ol class="tut-flusso">
          <li><span class="sez-num">/01</span><strong>Scegli</strong><p class="tenue">Il Red sceglie una tecnica (o una mossa speciale). Il Blue dà un ordine a ciascuna delle tre unità.</p></li>
          <li><span class="sez-num">/02</span><strong>Risoluzione</strong><p class="tenue">L'arbitro, che gira nel browser di chi ospita, applica nell'ordine: difese preventive, attacco, allerte, risposta.</p></li>
          <li><span class="sez-num">/03</span><strong>Informazione parziale</strong><p class="tenue">Ognuno vede solo quello che vedrebbe nella realtà: il Blue non sa dove sia il Red, il Red non vede le difese finché non lo fermano.</p></li>
        </ol>
        <div class="hud tut-spazio">
          <div class="specifiche" style="margin:0">
            <div><span class="c-red">Vince il Red</span><i></i><span>se completa la missione segreta</span></div>
            <div><span class="c-blu">Vince il Blue</span><i></i><span>se il Red non ci riesce entro il turno ${regole.turni_massimi}</span></div>
          </div>
        </div>`,
    },
    {
      kicker: "La Cyber Kill Chain",
      titolo: "Sette fasi<br>in ordine",
      intro: "Il modello di Lockheed Martin divide un attacco in sette fasi. Il Red deve completarle una dopo l'altra; al Blue basta spezzare un anello al momento giusto.",
      corpo: `
        <div class="catena">${killchain.fasi.map((f) => `<div class="anello${f.numero === 1 ? " corrente" : ""}"><span class="n">/${due(f.numero)}</span><span class="nome">${esc(f.nome)}</span><span class="info">${esc(f.nome_en)}</span></div>`).join("")}</div>
        <div class="griglia-2 tut-spazio">
          ${riquadro("Fasi 01-06", "Una tecnica per fase", "In ogni fase il Red ha due o tre tecniche MITRE ATT&amp;CK tra cui scegliere. Una tecnica riuscita completa la fase.")}
          ${riquadro("Fase 07", "Due passi di missione", "Nelle azioni sull'obiettivo le tecniche dipendono dalla missione segreta: servono due passi riusciti per vincere.")}
        </div>`,
    },
    {
      kicker: "Red Team · le tecniche",
      titolo: "Leggere<br>una carta",
      intro: "All'inizio il Red sceglie una delle quattro missioni segrete. Poi, a ogni turno, gioca una carta tecnica della fase in cui si trova. Ogni carta spiega che cosa fa quell'attacco.",
      corpo: `
        <div class="tut-carta">
          ${cartaTecnica(esempio, { finta: true })}
          <dl class="tut-legenda">
            <div><dt>${esc(esempio.id)}</dt><dd>Identificativo della tecnica in MITRE ATT&amp;CK: lo trovi anche nel report e nella documentazione.</dd></div>
            <div><dt>Nome e tattica</dt><dd>Nome italiano, nome originale e tattica ATT&amp;CK, cioè lo scopo dell'attaccante in quel momento.</dd></div>
            <div><dt>Descrizione</dt><dd>Due righe su che cosa fa l'attacco e perché funziona.</dd></div>
            <div><dt>Rumore</dt><dd>Ogni punto dà il ${pctRumore}% di probabilità che il SOC noti un'anomalia, anche senza sapere dove. Più rumore, più rischio.</dd></div>
            <div><dt>Passiva</dt><dd>Nella ricognizione alcune tecniche leggono solo fonti pubbliche: rumore zero e invisibili al SOC, ma riescono solo nel ${Math.round(regole.ricognizione_passiva.successo * 100)}% dei casi. La scansione attiva è sicura ma si sente.</dd></div>
          </dl>
        </div>
        <div class="tut-spazio">${sezione("··", "Le quattro missioni segrete")}
          <div class="griglia-2">${regole.missioni.map((m) => riquadro(esc(az[m.azienda]), esc(m.nome), `${esc(m.descrizione)} Passi: ${m.passi.map((p) => `${esc(p.id)} ${esc(nomeTecnica(p.id))}`).join(", poi ")}.`)).join("")}</div>
        </div>`,
    },
    {
      kicker: "Red Team · mosse speciali",
      titolo: "Nascondersi<br>e aspettare",
      intro: "Oltre alle tecniche, il Red ha due mosse che non lo fanno avanzare ma possono salvargli la partita.",
      corpo: `
        <div class="griglia-3">
          ${riquadro(`Correlazione · soglia ${regole.correlazione_siem.soglia}`, "Impronta SIEM", `Il rumore delle tecniche attive si accumula e cala di ${regole.correlazione_siem.decadimento} a ogni turno. Alla soglia il SIEM collega gli eventi deboli e il Blue riceve un'allerta confermata sulla tua fase: conviene andare piano.`)}
          ${riquadro(`${esc(regole.cancella_tracce.tecnica.id)} · ${regole.cancella_tracce.usi} usi`, "Cancella le tracce", `${esc(traccia.descrizione)} Nel gioco toglie al Blue l'ultima allerta confermata e abbassa l'impronta di ${regole.correlazione_siem.cancella_tracce}.`)}
          ${riquadro("Nessun rumore", esc(glossario.azioni_red.attendi.nome), `${esc(glossario.azioni_red.attendi.descrizione)} Intanto l'impronta cala.`)}
        </div>
        <div class="tut-spazio">${sezione("··", "Che cosa può fermare il Red")}
          <ul class="tut-elenco">
            <li><strong>Un controllo del CSIRT</strong> sulla fase in cui si trova lo blocca con probabilità ${pctBlocco}%. Anche se lo supera, il SOC riceve un'allerta confermata.</li>
            <li><strong>Il SOC</strong> che sorveglia proprio quella fase vede la tecnica usata; il SIEM la vede comunque se l'impronta arriva alla soglia.</li>
            <li><strong>La Support Unit</strong> lo fa tornare indietro fino a ${regole.risposta.arretramento_massimo} fasi.</li>
          </ul>
        </div>`,
    },
    {
      kicker: "Blue Team · le unità",
      titolo: "Tre unità,<br>tre ordini",
      intro: "A ogni turno il Blue dà un ordine a ciascuna unità scegliendo una fase della Kill Chain, oppure nessuna. Sotto ogni unità compare il controllo che verrà usato, che cosa fa e a quale categoria del NIST Cybersecurity Framework 2.0 appartiene.",
      corpo: `
        <div class="griglia-3">
          ${riquadro(`${esc(u.prevention.sigla)} · ${esc(u.prevention.nome)} · CSF ${u.prevention.csf.join(", ")}`, "Prevenire", `${esc(u.prevention.descrizione)}<br><br><span class="acc">Nel gioco:</span> attiva un controllo su una fase per ${regole.prevenzione.durata_turni} turni; al massimo ${regole.prevenzione.massimo_attivi} insieme.`)}
          ${riquadro(`${esc(u.detection.sigla)} · ${esc(u.detection.nome)} · CSF ${u.detection.csf.join(", ")}`, "Vedere", `${esc(u.detection.descrizione)}<br><br><span class="acc">Nel gioco:</span> sorveglia una fase; se il Red agisce lì, l'allerta riporta fase e tecnica.`)}
          ${riquadro(`${esc(u.response.sigla)} · ${esc(u.response.nome)} · CSF ${u.response.csf.join(", ")}`, "Reagire", `${esc(u.response.descrizione)}<br><br><span class="acc">Nel gioco:</span> interviene su una fase in cui c'è un'allerta confermata.`)}
        </div>
        <div class="hud tut-spazio">
          <div class="unita-testa"><strong>Prova tu · CSIRT</strong><span class="etichetta">Scegli una fase</span></div>
          <p class="tenue" style="font-size:13px;margin:8px 0 12px">Funziona come nella partita: tocca una fase e leggi quale controllo preventivo verrebbe attivato.</p>
          <div class="selettore sette" role="group" aria-label="Fase per il CSIRT">${killchain.fasi.map((f) => `<button data-tut="prova" data-v="${f.numero}" aria-pressed="${tut.prova === f.numero}" title="${esc(f.nome)}">${due(f.numero)}</button>`).join("")}</div>
          <div id="tut-prova" style="margin-top:12px">${dettaglioControllo("prevenzione", tut.prova)}</div>
        </div>`,
    },
    {
      kicker: "Blue Team · le allerte",
      titolo: "Leggere<br>le allerte",
      intro: "Il Blue non vede il Red: vede solo le allerte del SOC, nel pannello a destra della partita. Capire quali sono affidabili è metà del lavoro.",
      corpo: `
        <aside class="hud terminale">
          <div class="hud-titolo"><span class="etichetta">// Allerte del SOC · esempio</span><span class="etichetta acc">● Live</span></div>
          <ol>
            <li><span class="t">T06</span><span><span class="sigla conf">CONFERMATA</span>Fase 05 · T1053.005 ${esc(nomeTecnica("T1053.005"))} — Correlazione SIEM: troppi eventi sospetti ravvicinati</span></li>
            <li><span class="t">T05</span><span><span class="sigla conf">CONFERMATA</span>Fase 04 · T1059 ${esc(nomeTecnica("T1059"))} — Rilevata dal monitoraggio del SOC</span></li>
            <li><span class="t">T04</span><span><span class="sigla vaga">DA VERIFICARE</span>Anomalia rilevata, origine incerta</span></li>
            <li><span class="t">T03</span><span><span class="sigla gest">GESTITA</span>Fase 03 · T1566.002 ${esc(nomeTecnica("T1566.002"))} — Il controllo è stato aggirato</span></li>
          </ol>
        </aside>
        <ul class="tut-elenco tut-spazio">
          <li><span class="sigla conf">CONFERMATA</span> Sai in che fase è passato il Red e con quale tecnica. Arriva dal monitoraggio, da un controllo o dalla correlazione del SIEM. È la prova che serve alla Support Unit.</li>
          <li><span class="sigla vaga">DA VERIFICARE</span> È successo qualcosa, ma non sai dove. A ogni turno c'è anche il ${pctFalso}% di probabilità di un falso positivo, identico a un'anomalia vera.</li>
          <li><span class="sigla gest">GESTITA</span> La Support Unit è già intervenuta su quella fase.</li>
          <li><strong>Il silenzio non significa sicurezza:</strong> una tecnica poco rumorosa può passare senza lasciare allerte.</li>
        </ul>`,
    },
    {
      kicker: "Blue Team · la risposta",
      titolo: "Colpire<br>al momento giusto",
      intro: "La Support Unit è l'unica che fa tornare indietro il Red, ma ha bisogno di una prova e dopo ogni intervento deve riorganizzarsi.",
      corpo: `
        <ol class="tut-flusso">
          <li><span class="sez-num">/01</span><strong>Serve una prova</strong><p class="tenue">Puoi intervenire solo su una fase con un'allerta confermata non ancora gestita, e solo se il Red l'ha davvero raggiunta.</p></li>
          <li><span class="sez-num">/02</span><strong>Il Red arretra</strong><p class="tenue">Il Red riparte dalla fase colpita, ma al massimo di ${regole.risposta.arretramento_massimo} fasi indietro. Nella fase 7 si annulla il suo ultimo passo.</p></li>
          <li><span class="sez-num">/03</span><strong>Riorganizzazione</strong><p class="tenue">Dopo un intervento riuscito la Support Unit resta ferma per ${regole.risposta.recupero_turni} ${regole.risposta.recupero_turni === 1 ? "turno" : "turni"}: eradicare, ruotare le credenziali e ripristinare richiede tempo. Le allerte della fase colpita diventano «gestite».</p></li>
        </ol>
        <div class="hud tut-spazio">
          <span class="etichetta acc">// Consiglio</span>
          <p style="margin-top:8px">Metti il CSIRT dove pensi che il Red arriverà, il SOC dove pensi che sia adesso e la Support Unit appena hai una prova. Più presto intervieni, meno strada il Red ha già fatto.</p>
        </div>`,
    },
    {
      kicker: "Fine partita",
      titolo: "Il report<br>cronologico",
      intro: "Ogni partita produce un report con la cronologia degli eventi della Kill Chain, le metriche delle tre unità e la valutazione del rischio. Puoi scaricarlo in Markdown o salvarlo in PDF e usarlo come traccia per la relazione.",
      corpo: `
        <div class="griglia-2">
          ${riquadro("Rischio = Probabilità × Impatto", "Quanto è grave", "La probabilità (1-5) dipende da quanta strada ha fatto il Red; l'impatto (1-5) dal bersaglio: manipolare l'impianto di PetroNova vale 5, il cryptomining 2. Il report mostra anche le proprietà violate (triade CIA e oltre) e i domini coinvolti.")}
          ${riquadro("SOC · dwell time", "Quanto è rimasto nascosto", "I turni tra la compromissione iniziale (fase 4 riuscita) e la prima allerta confermata. Nel mondo reale la mediana globale è di 14 giorni (Mandiant, M-Trends 2026).")}
        </div>
        <div class="tabella tut-spazio"><table>
          <thead><tr><th>Turno</th><th>Fase</th><th>Tecnica</th><th>Esito</th><th>Detection (SOC)</th><th>Prevention (CSIRT)</th><th>Response</th></tr></thead>
          <tbody>
            <tr><td>3</td><td>3. Consegna</td><td>T1566.002</td><td>Riuscita</td><td>Allerta confermata (controllo aggirato)</td><td>"Filtro e autenticazione della posta" aggirato</td><td>—</td></tr>
            <tr><td>4</td><td>4. Sfruttamento</td><td>T1059</td><td>Riuscita</td><td>Allerta confermata (fase monitorata)</td><td>—</td><td>—</td></tr>
            <tr><td>5</td><td>Attesa</td><td>—</td><td>Il Red resta fermo</td><td>—</td><td>—</td><td>Contenimento sulla fase 4: Red respinto</td></tr>
          </tbody>
        </table></div>
        <div class="hud tut-spazio tut-fine">
          <div>
            <span class="etichetta acc">// Pronto</span>
            <p style="margin-top:8px">${inPartita() ? "La tua partita è ancora in corso." : "Comincia contro il computer al livello Facile: è il modo più rapido per imparare."}</p>
            <p class="tenue" style="margin-top:8px">Tutte le descrizioni di attacchi e difese sono anche nelle <a href="../kill-chain/glossario/" target="_blank" rel="noopener">schede della documentazione</a>.</p>
          </div>
          <div class="azioni">
            ${inPartita()
              ? `<button class="btn" data-tut="chiudi">Torna alla partita</button>`
              : `<button class="btn" data-tut="gioca" data-v="red">Gioca come Red</button><button class="btn btn-vuoto" data-tut="gioca" data-v="blu">Gioca come Blue</button>`}
          </div>
        </div>`,
    },
  ];
}

function costruisciTutorial() {
  dialogo.innerHTML = `
    <div class="tut-testa">
      <span class="etichetta" id="tut-contatore"></span>
      <button class="tut-chiudi" data-tut="chiudi">Chiudi <span aria-hidden="true">✕</span></button>
    </div>
    <div class="tut-corpo" id="tut-corpo"></div>
    <div class="tut-piede">
      <div class="tut-passi" role="group" aria-label="Passi del tutorial"></div>
      <div class="azioni">
        <button class="btn btn-piano" data-tut="indietro">Indietro</button>
        <button class="btn" data-tut="avanti">Avanti</button>
      </div>
    </div>`;
}

function mostraPasso(i) {
  const passi = passiTutorial();
  tut.passo = Math.max(0, Math.min(passi.length - 1, i));
  const p = passi[tut.passo];
  const ultimo = tut.passo === passi.length - 1;
  dialogo.querySelector("#tut-contatore").textContent = `// Tutorial · passo ${due(tut.passo + 1)} / ${due(passi.length)}`;
  const corpo = dialogo.querySelector("#tut-corpo");
  corpo.innerHTML = `
    <p class="etichetta acc">${due(tut.passo + 1)} · ${p.kicker}</p>
    <h2 class="display" id="tutorial-titolo">${p.titolo}</h2>
    <p class="tut-intro">${p.intro}</p>
    <div class="tut-contenuto">${p.corpo}</div>`;
  corpo.scrollTop = 0;
  dialogo.querySelector(".tut-passi").innerHTML = passi.map((q, j) =>
    `<button data-tut="vai" data-v="${j}" aria-label="Passo ${j + 1}: ${esc(q.kicker)}" ${j === tut.passo ? 'aria-current="step"' : ""} class="${j < tut.passo ? "fatto" : ""}"></button>`).join("");
  dialogo.querySelector('[data-tut="indietro"]').disabled = tut.passo === 0;
  dialogo.querySelector('[data-tut="avanti"]').textContent = ultimo ? "Chiudi" : "Avanti";
}

function apriTutorial(passo = 0) {
  if (!g.dati) return;
  if (!dialogo.firstElementChild) costruisciTutorial();
  mostraPasso(passo);
  if (!dialogo.open) dialogo.showModal();
  dialogo.querySelector('[data-tut="avanti"]').focus();
}

function chiudiTutorial() {
  if (dialogo.open) dialogo.close();
}

dialogo.addEventListener("click", (e) => {
  // Clic sullo sfondo scuro fuori dal riquadro: chiude.
  if (e.target === dialogo) return chiudiTutorial();
  const b = e.target.closest("[data-tut]");
  if (!b || b.disabled) return;
  const az = b.dataset.tut;
  if (az === "chiudi") chiudiTutorial();
  else if (az === "indietro") mostraPasso(tut.passo - 1);
  else if (az === "avanti") tut.passo === passiTutorial().length - 1 ? chiudiTutorial() : mostraPasso(tut.passo + 1);
  else if (az === "vai") mostraPasso(Number(b.dataset.v));
  else if (az === "prova") {
    tut.prova = Number(b.dataset.v);
    b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    dialogo.querySelector("#tut-prova").innerHTML = dettaglioControllo("prevenzione", tut.prova);
  } else if (az === "gioca") {
    chiudiTutorial();
    g.sceltaRuolo = b.dataset.v;
    g.livello = "facile";
    g.errore = "";
    menuSolo();
  }
});

dialogo.addEventListener("keydown", (e) => {
  if (e.target.closest("input, textarea")) return;
  if (e.key === "ArrowRight") { e.preventDefault(); mostraPasso(tut.passo + 1); }
  if (e.key === "ArrowLeft") { e.preventDefault(); mostraPasso(tut.passo - 1); }
});

// ---------- Eventi ----------

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-tutorial]")) return apriTutorial(0);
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
  else if (az === "approccio") { g.approccio = v; g.schermata === "multi" ? menuMulti() : menuSolo(); }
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

// Fase 0: le regole di ingaggio accettate restano salvate in questo browser.
document.addEventListener("change", (e) => {
  if (e.target.id !== "roe") return;
  g.roe = e.target.checked;
  localStorage.setItem("brokenchain-roe", g.roe ? "1" : "0");
  e.target.closest(".consenso").classList.toggle("ok", g.roe);
  const stato = document.getElementById("roe-stato");
  if (stato) { stato.textContent = g.roe ? "Accettate" : "Da accettare"; stato.className = g.roe ? "acc" : "c-red"; }
  if (g.roe && g.errore.startsWith("Accetta le regole")) {
    g.errore = "";
    document.querySelectorAll("#app .errore").forEach((el) => el.remove());
  }
});

// Invio nel campo del codice = Unisciti
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (e.target.id === "codice-online") unisciti("online", e.target.value);
  if (e.target.id === "codice-locale") unisciti("locale", e.target.value);
});

avvio();
