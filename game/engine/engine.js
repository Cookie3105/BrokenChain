// Motore del gioco BrokenChain: regole pure, senza interfaccia né rete.
// Lo stato vive solo sull'host; ogni giocatore riceve la propria vista con vistaPer().

export const RUOLI = ["red", "blu"];

export function creaPartita(dati, opzioni = {}) {
  const { killchain, regole } = dati;
  const missione = regole.missioni.find((m) => m.id === opzioni.missione) || regole.missioni[0];
  // Fase 0: l'approccio dell'assessment decide quanto il Red sa già all'inizio.
  const approccio = regole.approcci.find((a) => a.id === opzioni.approccio) || regole.approcci[0];
  const log = [];
  for (let f = 1; f <= approccio.fasi_note; f++) {
    log.push({ turno: 0, fase: f, nomeFase: killchain.fasi[f - 1].nome, tecnica: "—", esito: `Già nota (${approccio.nome})`, detection: "—", prevention: "—", response: "—" });
  }
  return {
    turno: 1,
    finita: false,
    vincitore: null,
    motivo: "",
    approccio: approccio.id,
    red: { progresso: approccio.fasi_note, passoMissione: 0, missione: missione.id, tracceUsi: regole.cancella_tracce.usi, impronta: 0 },
    blu: { controlli: [], allerte: [], rispostaPronta: 1 },
    mosse: { red: null, blu: null },
    esiti: { red: [], blu: [] },
    log,
    metriche: { primoTentativo: {}, primaConferma: {}, bloccate: 0, rollback: 0, intrusione: null, dwell: null, massimo: approccio.fasi_note },
    prossimoIdAllerta: 1,
  };
}

export function approccioDi(dati, stato) {
  return dati.regole.approcci.find((a) => a.id === stato.approccio) || dati.regole.approcci[0];
}

// ---------- Utilità sui dati ----------

export function faseCorrente(stato) {
  return Math.min(stato.red.progresso + 1, 7);
}

export function missioneDi(dati, stato) {
  return dati.regole.missioni.find((m) => m.id === stato.red.missione);
}

export function nomeFase(dati, numero) {
  return dati.killchain.fasi[numero - 1].nome;
}

// Le tecniche che il Red può giocare in questo momento.
export function tecnicheDisponibili(dati, stato) {
  const f = faseCorrente(stato);
  if (f < 7) {
    return dati.killchain.fasi[f - 1].tecniche.map((t) => ({
      id: t.id,
      nome: t.nome,
      fase: f,
      rumore: dati.regole.rumore[t.id] ?? 2,
      passiva: Boolean(t.passiva),
    }));
  }
  const passo = missioneDi(dati, stato).passi[stato.red.passoMissione];
  return [{ id: passo.id, nome: passo.nome, fase: 7, rumore: passo.rumore, testo: passo.testo }];
}

// ---------- Mosse ----------

export function validaMossa(dati, stato, ruolo, mossa) {
  if (stato.finita) return "La partita è finita.";
  if (!RUOLI.includes(ruolo)) return "Ruolo sconosciuto.";
  if (ruolo === "red") {
    if (mossa.tipo === "attendi") return null;
    if (mossa.tipo === "cancella") return stato.red.tracceUsi > 0 ? null : "Hai finito gli usi di Cancella le tracce.";
    if (mossa.tipo === "tecnica") {
      return tecnicheDisponibili(dati, stato).some((t) => t.id === mossa.id) ? null : "Tecnica non giocabile in questa fase.";
    }
    return "Mossa non valida.";
  }
  if (mossa.risposta && stato.turno < stato.blu.rispostaPronta) return "La Support Unit si sta ancora riorganizzando dopo l'ultimo intervento.";
  for (const chiave of ["prevenzione", "monitora", "risposta"]) {
    const v = mossa[chiave];
    if (v !== null && v !== undefined && !(Number.isInteger(v) && v >= 1 && v <= 7)) return "Fase non valida.";
  }
  return null;
}

export function registraMossa(dati, stato, ruolo, mossa) {
  const errore = validaMossa(dati, stato, ruolo, mossa);
  if (errore) return { stato, errore };
  const nuovo = structuredClone(stato);
  nuovo.mosse[ruolo] = mossa;
  return { stato: nuovo, errore: null };
}

export function prontoPerRisolvere(stato) {
  return !stato.finita && stato.mosse.red !== null && stato.mosse.blu !== null;
}

// ---------- Risoluzione del turno ----------

export function risolviTurno(dati, statoIniziale, rng = Math.random) {
  const s = structuredClone(statoIniziale);
  const { regole } = dati;
  const red = s.mosse.red;
  const blu = s.mosse.blu;
  const t = s.turno;
  const esitiRed = [];
  const esitiBlu = [];
  const evento = { turno: t, fase: null, nomeFase: "", tecnica: "", esito: "", detection: "—", prevention: "—", response: "—" };

  // 1. Prevention (CSIRT): i controlli scaduti escono, il nuovo entra subito.
  s.blu.controlli = s.blu.controlli.filter((c) => c.scade >= t);
  if (blu.prevenzione) {
    const nome = dati.killchain.fasi[blu.prevenzione - 1].controlli.prevention[0].nome;
    s.blu.controlli = s.blu.controlli.filter((c) => c.fase !== blu.prevenzione);
    if (s.blu.controlli.length >= regole.prevenzione.massimo_attivi) s.blu.controlli.shift();
    s.blu.controlli.push({ fase: blu.prevenzione, nome, scade: t + regole.prevenzione.durata_turni - 1 });
    esitiBlu.push(`CSIRT: attivato "${nome}" sulla fase ${blu.prevenzione} fino al turno ${t + regole.prevenzione.durata_turni - 1}.`);
  }

  const nuovaAllerta = (dati_allerta) => {
    const a = { id: s.prossimoIdAllerta++, turno: t, ...dati_allerta };
    s.blu.allerte.push(a);
    if (a.tipo === "confermata" && s.metriche.primaConferma[a.fase] === undefined) s.metriche.primaConferma[a.fase] = t;
    // Dwell time: dalla compromissione iniziale (fase 4 riuscita) alla prima allerta confermata.
    if (a.tipo === "confermata" && s.metriche.intrusione !== null && s.metriche.dwell === null) s.metriche.dwell = t - s.metriche.intrusione;
    return a;
  };
  const siem = regole.correlazione_siem;
  let confermataOra = false;

  // 2. Azione del Red.
  if (red.tipo === "tecnica") {
    const tec = tecnicheDisponibili(dati, s).find((x) => x.id === red.id);
    const f = tec.fase;
    evento.fase = f;
    evento.nomeFase = nomeFase(dati, f);
    evento.tecnica = `${tec.id} ${tec.nome}`;
    if (s.metriche.primoTentativo[f] === undefined) s.metriche.primoTentativo[f] = t;
    const controllo = s.blu.controlli.find((c) => c.fase === f);
    if (tec.passiva) {
      // Ricognizione passiva: legge solo fonti pubbliche, quindi non tocca i sistemi
      // della vittima. Il SOC non la vede; la ostacola solo un'esposizione ridotta.
      if (controllo && rng() < regole.prevenzione.efficacia) {
        s.metriche.bloccate++;
        evento.esito = "Nessuna informazione utile";
        evento.prevention = `Ostacolata da "${controllo.nome}"`;
        esitiRed.push(`${tec.id}: le fonti pubbliche non rivelano niente di utile. Il Blue ha ridotto le informazioni esposte.`);
      } else if (rng() < regole.ricognizione_passiva.successo) {
        evento.esito = "Riuscita";
        s.red.progresso++;
        esitiRed.push(`${tec.id} riuscita senza toccare i sistemi della vittima: fase ${f} (${nomeFase(dati, f)}) completata.`);
      } else {
        evento.esito = "Informazioni incomplete";
        esitiRed.push(`${tec.id}: le fonti aperte non bastano ancora. Riprova o passa alla scansione attiva.`);
      }
      evento.detection = "Invisibile al SOC (ricognizione passiva)";
    } else if (controllo && rng() < regole.prevenzione.efficacia) {
      // Nessun controllo è perfetto: blocca con una certa efficacia (difesa in profondità).
      s.metriche.bloccate++;
      evento.esito = "Bloccata";
      evento.prevention = `Bloccata da "${controllo.nome}"`;
      evento.detection = "Allerta confermata";
      nuovaAllerta({ tipo: "confermata", fase: f, tecnica: evento.tecnica, testo: `Tentativo bloccato da "${controllo.nome}"` });
      confermataOra = true;
      esitiRed.push(`${tec.id} bloccata: c'è un controllo attivo sulla fase ${f}. Il Blue ti ha visto.`);
    } else {
      evento.esito = "Riuscita";
      if (f < 7) {
        s.red.progresso++;
        if (f === 4 && s.metriche.intrusione === null) s.metriche.intrusione = t;
        esitiRed.push(`${tec.id} riuscita: fase ${f} (${nomeFase(dati, f)}) completata.`);
      } else {
        s.red.passoMissione++;
        esitiRed.push(`${tec.id} riuscita: ${tec.testo}.`);
      }
      if (blu.monitora === f) {
        evento.detection = "Allerta confermata (fase monitorata)";
        nuovaAllerta({ tipo: "confermata", fase: f, tecnica: evento.tecnica, testo: "Rilevata dal monitoraggio del SOC" });
        confermataOra = true;
      } else if (controllo) {
        evento.detection = "Allerta confermata (controllo aggirato)";
        evento.prevention = `"${controllo.nome}" aggirato`;
        nuovaAllerta({ tipo: "confermata", fase: f, tecnica: evento.tecnica, testo: `Il controllo "${controllo.nome}" è stato aggirato` });
        confermataOra = true;
      } else if (rng() < tec.rumore * regole.rilevamento.probabilita_per_rumore) {
        evento.detection = "Anomalia generica";
        nuovaAllerta({ tipo: "vaga", testo: "Anomalia rilevata, origine incerta" });
      } else {
        evento.detection = "Non rilevata";
      }
    }
    // Correlazione SIEM: tanti eventi deboli e ravvicinati diventano un indicatore certo.
    if (!tec.passiva) {
      s.red.impronta += tec.rumore;
      if (s.red.impronta >= siem.soglia) {
        s.red.impronta = 0;
        if (!confermataOra) {
          nuovaAllerta({ tipo: "confermata", fase: f, tecnica: evento.tecnica, testo: "Correlazione SIEM: troppi eventi sospetti ravvicinati" });
          evento.detection = "Allerta confermata (correlazione SIEM)";
        }
        esitiRed.push("Il SIEM ha messo insieme le tue tracce: il Blue sa in che fase sei.");
      }
    }
  } else if (red.tipo === "cancella") {
    s.red.tracceUsi--;
    s.red.impronta = Math.max(0, s.red.impronta - siem.cancella_tracce);
    evento.tecnica = `${regole.cancella_tracce.tecnica.id} ${regole.cancella_tracce.tecnica.nome}`;
    evento.nomeFase = "Evasione";
    const confermate = s.blu.allerte.filter((a) => a.tipo === "confermata" && !a.rimossa && !a.gestita);
    if (confermate.length) {
      confermate[confermate.length - 1].rimossa = true;
      evento.esito = "Log cancellati";
      esitiRed.push("Hai cancellato le tracce dell'ultima allerta confermata del Blue.");
    } else {
      evento.esito = "Nessuna traccia da cancellare";
      esitiRed.push("Non c'era nessuna allerta confermata da cancellare.");
    }
  } else {
    evento.nomeFase = "Attesa";
    evento.esito = "Il Red resta fermo";
    esitiRed.push("Sei rimasto fermo per non farti notare.");
  }

  // 3. Falsi positivi: il SOC non sa distinguerli dalle anomalie vere.
  if (rng() < regole.rilevamento.falso_positivo) nuovaAllerta({ tipo: "vaga", falso: true, testo: "Anomalia rilevata, origine incerta" });

  // 4. Response (Support Unit): funziona solo su una fase con un'allerta confermata
  //    che il Red ha effettivamente raggiunto.
  if (blu.risposta) {
    const k = blu.risposta;
    const prova = s.blu.allerte.find((a) => a.tipo === "confermata" && !a.rimossa && !a.gestita && a.fase === k);
    const raggiunta = k <= s.red.progresso || (k === 7 && s.red.passoMissione > 0);
    if (prova && raggiunta && !(red.tipo === "tecnica" && evento.fase === 7 && s.red.passoMissione >= missioneDi(dati, s).passi.length)) {
      // L'eradicazione riporta il Red alla fase colpita, ma al massimo di due fasi:
      // se l'attaccante è già andato avanti ha lasciato altri punti d'appoggio.
      if (k === 7) {
        // Nell'azione finale si annulla solo l'ultimo passo riuscito.
        s.red.passoMissione = Math.max(0, s.red.passoMissione - 1);
      } else {
        const indietro = Math.max(k - 1, s.red.progresso - regole.risposta.arretramento_massimo);
        s.red.progresso = Math.min(s.red.progresso, indietro);
        s.red.passoMissione = 0;
      }
      s.blu.rispostaPronta = t + 1 + regole.risposta.recupero_turni;
      s.metriche.rollback++;
      s.blu.allerte.forEach((a) => { if (a.tipo === "confermata" && a.fase >= k) a.gestita = true; });
      const ripartenza = s.red.progresso + 1;
      esitiBlu.push(`Support Unit: contenimento ed eradicazione sulla fase ${k} (${nomeFase(dati, k)}). Riorganizzazione fino al turno ${s.blu.rispostaPronta - 1}.`);
      esitiRed.push(k === 7
        ? "La Support Unit ha annullato il tuo ultimo passo verso l'obiettivo."
        : `La Support Unit ti ha scoperto: riparti dalla fase ${ripartenza} (${nomeFase(dati, ripartenza)}).`);
      evento.response = `Contenimento sulla fase ${k}: Red respinto`;
    } else if (prova) {
      esitiBlu.push(`Support Unit: sulla fase ${k} non c'è più nessuna presenza attiva da contenere.`);
      evento.response = `Intervento sulla fase ${k} a vuoto`;
    } else {
      esitiBlu.push(`Support Unit: nessuna allerta confermata sulla fase ${k}, intervento senza bersaglio.`);
      evento.response = `Intervento sulla fase ${k} senza prove`;
    }
  }
  if (blu.monitora) esitiBlu.push(`SOC: monitoraggio mirato sulla fase ${blu.monitora} (${nomeFase(dati, blu.monitora)}).`);

  // I log invecchiano: senza nuovi eventi la correlazione perde forza.
  s.red.impronta = Math.max(0, s.red.impronta - siem.decadimento);
  s.metriche.massimo = Math.max(s.metriche.massimo, s.red.progresso + s.red.passoMissione);

  s.log.push(evento);
  s.esiti = { red: esitiRed, blu: esitiBlu };
  s.mosse = { red: null, blu: null };

  // 5. Fine partita.
  const missione = missioneDi(dati, s);
  if (s.red.progresso >= 6 && s.red.passoMissione >= missione.passi.length) {
    s.finita = true;
    s.vincitore = "red";
    s.motivo = `Missione completata: ${missione.nome}.`;
  } else if (t >= regole.turni_massimi) {
    s.finita = true;
    s.vincitore = "blu";
    s.motivo = `Il Red non ha completato la missione entro ${regole.turni_massimi} turni: la catena è stata spezzata.`;
  } else {
    s.turno = t + 1;
  }
  return s;
}

// ---------- Viste per giocatore ----------

export function vistaPer(dati, stato, ruolo) {
  const base = {
    ruolo,
    turno: stato.turno,
    turniMassimi: dati.regole.turni_massimi,
    finita: stato.finita,
    vincitore: stato.vincitore,
    motivo: stato.motivo,
    approccio: approccioDi(dati, stato).nome,
    fasiNote: approccioDi(dati, stato).fasi_note,   // l'approccio è concordato nella Fase 0: lo conoscono entrambi
    hoGiocato: stato.mosse[ruolo] !== null,
    avversarioHaGiocato: stato.mosse[ruolo === "red" ? "blu" : "red"] !== null,
    esiti: stato.esiti[ruolo],
  };
  if (stato.finita) {
    base.report = generaReport(dati, stato);
    base.missione = missioneDi(dati, stato);
  }
  if (ruolo === "red") {
    return {
      ...base,
      fase: faseCorrente(stato),
      progresso: stato.red.progresso,
      passoMissione: stato.red.passoMissione,
      missione: missioneDi(dati, stato),
      tracceUsi: stato.red.tracceUsi,
      impronta: stato.red.impronta,
      sogliaSiem: dati.regole.correlazione_siem.soglia,
      tecniche: stato.finita ? [] : tecnicheDisponibili(dati, stato),
    };
  }
  return {
    ...base,
    controlli: stato.blu.controlli.filter((c) => c.scade >= stato.turno || stato.finita),
    massimoControlli: dati.regole.prevenzione.massimo_attivi,
    rispostaPronta: stato.turno >= stato.blu.rispostaPronta,
    allerte: stato.blu.allerte
      .filter((a) => !a.rimossa)
      .map(({ falso, ...resto }) => resto),
  };
}

// ---------- Report cronologico ----------

export function calcolaMetriche(stato) {
  const ritardi = Object.keys(stato.metriche.primaConferma).map(
    (f) => stato.metriche.primaConferma[f] - (stato.metriche.primoTentativo[f] ?? stato.metriche.primaConferma[f]),
  );
  const mttd = ritardi.length ? ritardi.reduce((a, b) => a + b, 0) / ritardi.length : null;
  return {
    fasiRilevate: Object.keys(stato.metriche.primaConferma).length,
    mttd,
    bloccate: stato.metriche.bloccate,
    rollback: stato.metriche.rollback,
    intrusione: stato.metriche.intrusione,
    dwell: stato.metriche.dwell,
  };
}

// Rischio = Probabilità × Impatto, su scala 1-5 × 1-5.
// La probabilità è dimostrata dalla partita (quanta strada ha fatto il Red),
// l'impatto dipende dal bersaglio della missione.
export function valutaRischio(dati, stato) {
  const m = missioneDi(dati, stato);
  const totale = 6 + m.passi.length;
  const massimo = stato.metriche.massimo ?? 0;
  const probabilita = stato.vincitore === "red" ? 5 : Math.max(1, Math.min(5, Math.ceil((5 * massimo) / totale)));
  const valore = probabilita * m.impatto;
  const livello = dati.regole.rischio.livelli.find(([soglia]) => valore <= soglia)[1];
  return { probabilita, impatto: m.impatto, valore, livello, massimo, totale };
}

export function generaReport(dati, stato) {
  const m = missioneDi(dati, stato);
  const met = calcolaMetriche(stato);
  const r = valutaRischio(dati, stato);
  const approccio = approccioDi(dati, stato);
  const dwell = met.intrusione === null
    ? "— (il Red non ha superato lo sfruttamento)"
    : met.dwell === null ? `mai rilevato (almeno ${stato.turno - met.intrusione + 1} turni)` : `${met.dwell} turni`;
  const righe = [
    "# BrokenChain — Report cronologico della partita",
    "",
    `**Esito:** vince ${stato.vincitore === "red" ? "il Red Team" : "il Blue Team"}. ${stato.motivo}`,
    "",
    `**Missione del Red:** ${m.nome} (${dati.killchain.aziende[m.azienda]}).`,
    "",
    `**Approccio dell'assessment:** ${approccio.nome}. ${approccio.descrizione}`,
    "",
    "## Valutazione del rischio",
    "",
    "| Voce | Valore | Motivazione |",
    "|------|--------|-------------|",
    `| Probabilità | ${r.probabilita} / 5 | Il Red ha completato al massimo ${r.massimo} passi su ${r.totale} (6 fasi più ${m.passi.length} passi della missione) |`,
    `| Impatto | ${r.impatto} / 5 | ${m.impatto_motivo} |`,
    `| **Rischio = P × I** | **${r.valore} / 25 · ${r.livello}** | Proprietà violate: ${m.proprieta_violate.join(", ")}. Domini coinvolti: ${m.domini.join(" → ")} |`,
    "",
    "## Metriche del Blue Team",
    "",
    "| Unità | Metrica | Valore |",
    "|-------|---------|--------|",
    `| SOC (Detection) | Fasi con almeno un'allerta confermata | ${met.fasiRilevate} |`,
    `| SOC (Detection) | Ritardo medio di rilevamento (turni) | ${met.mttd === null ? "—" : met.mttd.toFixed(1)} |`,
    `| SOC (Detection) | Dwell time: dalla compromissione iniziale alla prima allerta confermata | ${dwell} |`,
    `| CSIRT (Prevention) | Tecniche bloccate | ${met.bloccate} |`,
    `| Support Unit (Response) | Contenimenti riusciti | ${met.rollback} |`,
    "",
    "## Cronologia degli eventi",
    "",
    "| Turno | Fase | Tecnica | Esito | Detection (SOC) | Prevention (CSIRT) | Response (Support Unit) |",
    "|-------|------|---------|-------|-----------------|--------------------|-------------------------|",
    ...stato.log.map(
      (e) => `| ${e.turno} | ${e.fase ? `${e.fase}. ` : ""}${e.nomeFase} | ${e.tecnica || "—"} | ${e.esito} | ${e.detection} | ${e.prevention} | ${e.response} |`,
    ),
    "",
    "Tecniche secondo MITRE ATT&CK; fasi secondo la Cyber Kill Chain di Lockheed Martin.",
    "",
  ];
  return righe.join("\n");
}
