// L'arbitro gira solo sul PC host: riceve le mosse, risolve i turni
// e manda a ciascun giocatore soltanto la propria vista.

import { creaPartita, registraMossa, prontoPerRisolvere, risolviTurno, vistaPer } from "./engine.js";

export class Arbitro {
  // destinatari: { red: (vista) => void, blu: (vista) => void }
  constructor(dati, destinatari) {
    this.dati = dati;
    this.destinatari = destinatari;
    this.stato = null;
  }

  vistaAttesa(ruolo) {
    if (ruolo === "red") {
      return { ruolo, sceltaMissione: true, missioni: this.dati.regole.missioni };
    }
    return { ruolo, attesaMissione: true };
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
      this.stato = creaPartita(this.dati, { missione: messaggio.id });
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
