// Fa giocare le IA tra loro a tutti i livelli e stampa quante partite vince il Red.
// Uso: node tools/simula_ia.mjs [partite] [grey|white]
import fs from "fs";
const E = await import(new URL("../game/engine/engine.js", import.meta.url));
const IA = await import(new URL("../game/engine/ia.js", import.meta.url));
const leggi = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
const dati = { killchain: leggi("../game/data/killchain.json"), regole: leggi("../game/data/regole.json") };
const N = Number(process.argv[2] || 1000);
const approccio = process.argv[3] || "grey";   // grey | white (Fase 0)
const livelli = IA.LIVELLI.map((l) => l.id);

function partita(lr, lb) {
  let s = E.creaPartita(dati, { missione: IA.missioneRed(dati, lr), approccio });
  const mr = {}, mb = {};
  while (!s.finita) {
    // Le IA "impossibili" giocano per seconde e leggono la mossa dell'altro.
    const ordine = lr === "impossibile" ? ["blu", "red"] : ["red", "blu"];
    for (const ruolo of ordine) {
      const mossa = ruolo === "red" ? IA.mossaRed(dati, s, lr, mr) : IA.mossaBlu(dati, s, lb, mb);
      const r = E.registraMossa(dati, s, ruolo, mossa);
      if (r.errore) throw new Error(`${ruolo} ${ruolo === "red" ? lr : lb}: ${r.errore}`);
      s = r.stato;
    }
    s = E.risolviTurno(dati, s);
  }
  return s.vincitore;
}

console.log(`% vittorie del Red, approccio ${approccio} (righe: livello Red, colonne: livello Blue)`);
console.log("".padEnd(12) + livelli.map((l) => l.padStart(12)).join(""));
for (const lr of livelli) {
  const riga = livelli.map((lb) => {
    let v = 0;
    for (let i = 0; i < N; i++) if (partita(lr, lb) === "red") v++;
    return `${Math.round((100 * v) / N)}%`.padStart(12);
  });
  console.log(lr.padEnd(12) + riga.join(""));
}
