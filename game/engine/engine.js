// Motore del gioco BrokenChain: regole pure, senza interfaccia né rete.
// Lo stato vive solo sull'host; ogni giocatore riceve la propria vista con vistaPer().

export const RUOLI = ["red", "blu"];

export function creaPartita(dati, opzioni = {}) {
  const { killchain, regole } = dati;
  const missione = regole.missioni.find((m) => m.id === opzioni.missione) || regole.missioni[0];
  return {
    turno: 1,
    finita: false,
    vincitore: null,
    motivo: "",
    red: { progresso: 0, passoMissione: 0, missione: missione.id, tracceUsi: regole.cancella_tracce.usi },
    blu: { controlli: [], allerte: [], rispostaPronta: 1 },
    mosse: { red: null, blu: null },
    esiti: { red: [], blu: [] },
    log: [],
    metriche: { primoTentativo: {}, primaConferma: {}, bloccate: 0, rollback: 0 },
    prossimoIdAllerta: 1,
  };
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
    return a;
  };

  // 2. Azione del Red.
  if (red.tipo === "tecnica") {
    const tec = tecnicheDisponibili(dati, s).find((x) => x.id === red.id);
    const f = tec.fase;
    evento.fase = f;
    evento.nomeFase = nomeFase(dati, f);
    evento.tecnica = `${tec.id} ${tec.nome}`;
    if (s.metriche.primoTentativo[f] === undefined) s.metriche.primoTentativo[f] = t;
    const controllo = s.blu.controlli.find((c) => c.fase === f);
    // Nessun controllo è perfetto: blocca con una certa efficacia (difesa in profondità).
    if (controllo && rng() < regole.prevenzione.efficacia) {
      s.metriche.bloccate++;
      evento.esito = "Bloccata";
      evento.prevention = `Bloccata da "${controllo.nome}"`;
      evento.detection = "Allerta confermata";
      nuovaAllerta({ tipo: "confermata", fase: f, tecnica: evento.tecnica, testo: `Tentativo bloccato da "${controllo.nome}"` });
      esitiRed.push(`${tec.id} bloccata: c'è un controllo attivo sulla fase ${f}. Il Blue ti ha visto.`);
    } else {
      evento.esito = "Riuscita";
      if (f < 7) {
        s.red.progresso++;
        esitiRed.push(`${tec.id} riuscita: fase ${f} (${nomeFase(dati, f)}) completata.`);
      } else {
        s.red.passoMissione++;
        esitiRed.push(`${tec.id} riuscita: ${tec.testo}.`);
      }
      if (blu.monitora === f) {
        evento.detection = "Allerta confermata (fase monitorata)";
        nuovaAllerta({ tipo: "confermata", fase: f, tecnica: evento.tecnica, testo: "Rilevata dal monitoraggio del SOC" });
      } else if (controllo) {
        evento.detection = "Allerta confermata (controllo aggirato)";
        evento.prevention = `"${controllo.nome}" aggirato`;
        nuovaAllerta({ tipo: "confermata", fase: f, tecnica: evento.tecnica, testo: `Il controllo "${controllo.nome}" è stato aggirato` });
      } else if (rng() < tec.rumore * regole.rilevamento.probabilita_per_rumore) {
        evento.detection = "Anomalia generica";
        nuovaAllerta({ tipo: "vaga", testo: "Anomalia rilevata, origine incerta" });
      } else {
        evento.detection = "Non rilevata";
      }
    }
  } else if (red.tipo === "cancella") {
    s.red.tracceUsi--;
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
  };
}

export function generaReport(dati, stato) {
  const m = missioneDi(dati, stato);
  const met = calcolaMetriche(stato);
  const righe = [
    "# BrokenChain — Report cronologico della partita",
    "",
    `**Esito:** vince ${stato.vincitore === "red" ? "il Red Team" : "il Blue Team"}. ${stato.motivo}`,
    "",
    `**Missione del Red:** ${m.nome} (${dati.killchain.aziende[m.azienda]}).`,
    "",
    "## Metriche del Blue Team",
    "",
    "| Unità | Metrica | Valore |",
    "|-------|---------|--------|",
    `| SOC (Detection) | Fasi con almeno un'allerta confermata | ${met.fasiRilevate} |`,
    `| SOC (Detection) | Ritardo medio di rilevamento (turni) | ${met.mttd === null ? "—" : met.mttd.toFixed(1)} |`,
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
