// Avversari controllati dal computer, per il gioco in single player.
//
// Facile, Intermedio e Difficile vedono solo ciò che vedrebbe un giocatore umano
// (la propria vista). Impossibile bara: legge lo stato completo della partita,
// come un attaccante o un difensore che sapesse tutto dell'altro.

import { vistaPer } from "./engine.js";

export const LIVELLI = [
  { id: "facile", nome: "Facile", descrizione: "Gioca quasi a caso." },
  { id: "intermedio", nome: "Intermedio", descrizione: "Segue una strategia semplice e prevedibile." },
  { id: "difficile", nome: "Difficile", descrizione: "Ragiona sugli indizi e si adatta." },
  { id: "impossibile", nome: "Impossibile", descrizione: "Bara: vede le informazioni nascoste dell'avversario." },
];

const caso = (rng, n) => Math.floor(rng() * n);
const scegli = (rng, lista) => lista[caso(rng, lista.length)];
const fase = (n) => Math.max(1, Math.min(7, Math.round(n)));

// ---------- Red ----------

export function missioneRed(dati, livello, rng = Math.random) {
  const missioni = dati.regole.missioni;
  if (livello === "facile" || livello === "intermedio") return scegli(rng, missioni).id;
  // I livelli alti preferiscono le missioni con meno rumore totale nella fase 7.
  const rumore = (m) => m.passi.reduce((s, p) => s + p.rumore, 0);
  const minimo = Math.min(...missioni.map(rumore));
  return scegli(rng, missioni.filter((m) => rumore(m) === minimo)).id;
}

export function mossaRed(dati, stato, livello, memoria, rng = Math.random) {
  const v = vistaPer(dati, stato, "red");
  const piuSilenziosa = () => v.tecniche.slice().sort((a, b) => a.rumore - b.rumore)[0];

  if (livello === "facile") {
    if (rng() < 0.15) return { tipo: "attendi" };
    return { tipo: "tecnica", id: scegli(rng, v.tecniche).id };
  }

  if (livello === "intermedio") {
    return { tipo: "tecnica", id: piuSilenziosa().id };
  }

  const turniRestanti = v.turniMassimi - v.turno + 1;
  const passiRestanti = 7 - v.fase + missioneRestante(dati, stato);
  const margine = turniRestanti - passiRestanti;

  // Livelli alti: ricognizione passiva finché c'è tempo, poi scansione attiva;
  // se la prossima tecnica farebbe scattare la correlazione del SIEM, aspetta che l'impronta cali.
  const ragionata = () => {
    const attive = v.tecniche.filter((t) => !t.passiva);
    const scelta = margine >= 4 || !attive.length ? piuSilenziosa() : attive.sort((a, b) => a.rumore - b.rumore)[0];
    if (!scelta.passiva && v.impronta + scelta.rumore >= v.sogliaSiem && margine >= 3) return { tipo: "attendi" };
    return { tipo: "tecnica", id: scelta.id };
  };

  if (livello === "difficile") {
    // Dopo un blocco il Blue ha un'allerta confermata su questa fase e può farlo arretrare:
    // se c'è margine di tempo, cancella le tracce prima di riprovare.
    const bloccato = (v.esiti || []).some((e) => e.includes("bloccata"));
    if (bloccato && v.tracceUsi > 0 && margine >= 5) return { tipo: "cancella" };
    return ragionata();
  }

  // Impossibile: gioca dopo il Blue e ne legge la mossa, oltre a controlli e allerte.
  const blu = stato.mosse.blu || {};
  const rispostaInArrivo = blu.risposta && stato.blu.allerte.some(
    (a) => a.tipo === "confermata" && !a.rimossa && !a.gestita && a.fase === blu.risposta
      && (a.fase <= stato.red.progresso || (a.fase === 7 && stato.red.passoMissione > 0)),
  );
  if (rispostaInArrivo && v.tracceUsi > 0) return { tipo: "cancella" };
  return ragionata();
}

function missioneRestante(dati, stato) {
  const m = dati.regole.missioni.find((x) => x.id === stato.red.missione);
  return m.passi.length - stato.red.passoMissione;
}

// ---------- Blue ----------

export function mossaBlu(dati, stato, livello, memoria, rng = Math.random) {
  const v = vistaPer(dati, stato, "blu");
  const confermate = v.allerte.filter((a) => a.tipo === "confermata" && !a.gestita);
  const risposta = (k) => (v.rispostaPronta && k ? k : null);

  if (livello === "facile") {
    return {
      prevenzione: rng() < 0.6 ? 1 + caso(rng, 7) : null,
      monitora: 1 + caso(rng, 7),
      risposta: risposta(rng() < 0.3 && confermate.length ? scegli(rng, confermate).fase : null),
    };
  }

  if (livello === "intermedio") {
    // Stima la posizione del Red dal turno e dall'ultima allerta confermata.
    const massima = confermate.length ? Math.max(...confermate.map((a) => a.fase)) : 0;
    const stima = fase(massima ? massima + 1 : Math.ceil(v.turno * 0.8) + (v.fasiNote || 0));
    return {
      prevenzione: fase(stima + 1),
      monitora: stima,
      risposta: risposta(confermate.length ? massima : null),
    };
  }

  if (livello === "difficile") {
    // Tiene una stima della posizione del Red aggiornata con tutti gli indizi:
    // allerte confermate (posizione certa), anomalie generiche (probabile avanzamento),
    // propri interventi riusciti (il Red è arretrato).
    if (memoria.ultimoNoto === undefined) memoria.ultimoNoto = { fase: 1 + (v.fasiNote || 0), turno: 1 };
    const recente = confermate.slice().sort((a, b) => b.turno - a.turno || b.fase - a.fase)[0];
    if (recente && recente.turno >= memoria.ultimoNoto.turno) memoria.ultimoNoto = { fase: recente.fase, turno: recente.turno };
    if ((v.esiti || []).some((e) => e.startsWith("Support Unit: contenimento"))) {
      memoria.ultimoNoto = { fase: Math.max(1, memoria.ultimoNoto.fase - 2), turno: v.turno - 1 };
    }
    const anomalieDopo = v.allerte.filter((a) => a.tipo === "vaga" && a.turno > memoria.ultimoNoto.turno).length;
    const trascorsi = v.turno - memoria.ultimoNoto.turno;
    const stima = fase(memoria.ultimoNoto.fase + Math.min(trascorsi, 0.6 * trascorsi + 0.5 * anomalieDopo));
    // Le difese si concentrano dove il Red deve passare per forza prima dell'impatto.
    const giaProtette = v.controlli.map((c) => c.fase);
    let prev = fase(stima + 1);
    if (giaProtette.includes(prev)) prev = fase(stima);
    if (giaProtette.includes(prev)) prev = null;
    const bersaglio = recente && recente.turno >= v.turno - 2 ? recente.fase : null;
    return { prevenzione: prev, monitora: stima, risposta: risposta(bersaglio) };
  }

  // Impossibile: conosce la posizione esatta del Red.
  const f = Math.min(stato.red.progresso + 1, 7);
  const raggiunte = confermate.filter((a) => a.fase <= stato.red.progresso || (a.fase === 7 && stato.red.passoMissione > 0));
  const migliore = raggiunte.length ? Math.max(...raggiunte.map((a) => a.fase)) : null;
  // Interviene solo se il Red è ormai vicino all'allerta: resta un piccolo margine per vincere.
  const giaCoperta = v.controlli.some((c) => c.fase >= f);
  return { prevenzione: giaCoperta ? null : fase(f + 1), monitora: f, risposta: risposta(migliore && migliore >= f - 1 && rng() < 0.8 ? migliore : null) };
}
