// L'arbitro gira solo sul PC host: riceve le mosse, risolve i turni
// e manda a ciascun giocatore soltanto la propria vista.

import { creaPartita, registraMossa, prontoPerRisolvere, risolviTurno, vistaPer } from "./engine.js";

export class Arbitro {
  // destinatari: { red: (vista) => void, blu: (vista) => void }
  // opzioni: { approccio: "grey" | "white" } scelto nella Fase 0 da chi ospita
  constructor(dati, destinatari, opzioni = {}) {
    this.dati = dati;
    this.destinatari = destinatari;
    this.opzioni = opzioni;
    this.stato = null;
  }

  vistaAttesa(ruolo) {
    const approccio = (this.dati.regole.approcci.find((a) => a.id === this.opzioni.approccio) || this.dati.regole.approcci[0]).nome;
    if (ruolo === "red") {
      return { ruolo, approccio, sceltaMissione: true, missioni: this.dati.regole.missioni };
    }
    return { ruolo, approccio, attesaMissione: true };
  }

  pubblica() {
    for (const ruolo of ["red", "blu"]) {
      const vista = this.stato ? vistaPer(this.dati, this.stato, ruolo) : this.vistaAttesa(ruolo);
      this.destinatari[ruolo](vista);
    }
  }

  // Ritorna un messaggio d'errore, oppure null se la mossa è stata accettata.
  ricevi(ruolo, messaggio) {
    if (messaggio.tipo === "missione") {
      if (ruolo !== "red" || this.stato) return "Mossa non valida.";
      this.stato = creaPartita(this.dati, { missione: messaggio.id, approccio: this.opzioni.approccio });
      this.pubblica();
      return null;
    }
    if (messaggio.tipo === "rivincita") {
      this.stato = null;
      this.pubblica();
      return null;
    }
    if (messaggio.tipo === "mossa") {
      if (!this.stato) return "La partita non è ancora iniziata.";
      const { stato, errore } = registraMossa(this.dati, this.stato, ruolo, messaggio.mossa);
      if (errore) return errore;
      this.stato = prontoPerRisolvere(stato) ? risolviTurno(this.dati, stato) : stato;
      this.pubblica();
      return null;
    }
    return "Messaggio sconosciuto.";
  }
}
