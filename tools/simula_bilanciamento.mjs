// Simula migliaia di partite per controllare il bilanciamento di game/data/regole.json.
// Uso: node tools/simula_bilanciamento.mjs
import fs from 'fs';
const E = await import(new URL('../game/engine/engine.js', import.meta.url));
const dati = { killchain: JSON.parse(fs.readFileSync(new URL('../game/data/killchain.json', import.meta.url))), regole: JSON.parse(fs.readFileSync(new URL('../game/data/regole.json', import.meta.url))) };
const pick = a => a[Math.floor(Math.random()*a.length)];
function gioca(missione, bluSmart, redSmart) {
  let s = E.creaPartita(dati, { missione });
  let guard=0;
  while (!s.finita && guard++<100) {
    const vr = E.vistaPer(dati, s, 'red'), vb = E.vistaPer(dati, s, 'blu');
    let mr = { tipo: 'tecnica', id: (redSmart? vr.tecniche.slice().sort((a,b)=>a.rumore-b.rumore)[0] : pick(vr.tecniche)).id };
    let mb;
    if (bluSmart) {
      const conf = vb.allerte.filter(a=>a.tipo==='confermata' && !a.gestita);
      const maxF = conf.length ? Math.max(...conf.map(a=>a.fase)) : 0;
      // guess red phase: estimate by turn
      const guess = Math.min(7, Math.max(1, maxF ? maxF+1 : Math.ceil(s.turno*0.8)));
      mb = { prevenzione: Math.min(7, guess+1), monitora: guess, risposta: (vb.rispostaPronta && conf.length) ? Math.max(...conf.map(a=>a.fase)) : null };
    } else mb = { prevenzione: 1+Math.floor(Math.random()*7), monitora: 1+Math.floor(Math.random()*7), risposta: (vb.rispostaPronta && Math.random()<0.5)?1+Math.floor(Math.random()*7):null };
    s = E.registraMossa(dati, s, 'red', mr).stato;
    s = E.registraMossa(dati, s, 'blu', mb).stato;
    s = E.risolviTurno(dati, s);
  }
  return s;
}
for (const m of ['impianto','esfiltrazione','ransomware','mining'])
  for (const [bs,label] of [[false,'blu casuale'],[true,'blu ragiona']]) {
    let w=0, N=2000; for (let i=0;i<N;i++) if (gioca(m,bs,true).vincitore==='red') w++;
    console.log(m, label, 'red vince', (100*w/N).toFixed(0)+'%');
  }
