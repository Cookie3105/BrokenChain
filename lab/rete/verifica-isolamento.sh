#!/usr/bin/env bash
# BrokenChain - controlla che i flussi tra segmenti siano quelli attesi.
# Uso, da una VM Linux del laboratorio:  ./verifica-isolamento.sh <segmento> <aperta|spezzata>
#         controllo dello script stesso: ./verifica-isolamento.sh autotest
# Esito di ogni prova: APERTA (servizio raggiungibile), RIFIUTATA (il firewall lascia passare ma la
# porta e' chiusa), BLOCCATA (nessuna risposta: il firewall scarta). PASSA vale APERTA o RIFIUTATA.
set -u

prova() { # ip porta -> APERTA | RIFIUTATA | BLOCCATA
  local err
  err=$(timeout 3 bash -c "exec 3<>/dev/tcp/$1/$2" 2>&1) && { echo APERTA; return; }
  [[ $err == *refused* ]] && echo RIFIUTATA || echo BLOCCATA
}

giudica() { # atteso esito -> ok | ERRORE
  if [[ $1 == PASSA && $2 != BLOCCATA ]] || [[ $1 == NO && $2 == BLOCCATA ]]; then echo ok; else echo ERRORE; fi
}

if [[ ${1:-} == autotest ]]; then
  [[ $(prova 127.0.0.1 9) == RIFIUTATA ]] || { echo 'autotest: porta chiusa non riconosciuta'; exit 1; }
  for caso in 'PASSA APERTA ok' 'PASSA RIFIUTATA ok' 'PASSA BLOCCATA ERRORE' 'NO BLOCCATA ok' 'NO APERTA ERRORE' 'NO RIFIUTATA ERRORE'; do
    set -- $caso; [[ $(giudica "$1" "$2") == "$3" ]] || { echo "autotest: giudizio errato per $1 $2"; exit 1; }
  done
  echo 'autotest ok'; exit 0
fi

segmento=${1:?segmento: internet, finedu, gestiopro, petronova-it, petronova-ot, soc}
profilo=${2:?profilo: aperta o spezzata}

# origine  destinazione  porta  atteso-catena-aperta  atteso-catena-spezzata  descrizione
regole=$(cat <<'TAB'
*            1.1.1.1      443   NO    NO    Internet vero (HTTPS)
*            8.8.8.8      53    NO    NO    Internet vero (DNS)
*            10.10.50.10  1514  PASSA PASSA Invio log a Wazuh
internet     10.10.1.20   25    PASSA PASSA Posta in arrivo a Fin-Edu
internet     10.10.1.20   80    PASSA PASSA Sito pubblico Fin-Edu
internet     10.10.1.10   22    NO    NO    Postazione Fin-Edu dall'esterno
internet     10.10.2.10   443   PASSA PASSA Portale clienti GestioPro
internet     10.10.3.10   22    PASSA NO    Manutenzione remota PetroNova esposta
internet     10.10.4.10   502   NO    NO    Modbus dall'esterno
finedu       10.10.2.10   443   PASSA PASSA Fin-Edu usa il portale GestioPro
finedu       10.10.3.10   22    NO    NO    Fin-Edu verso PetroNova
gestiopro    10.10.3.10   22    PASSA PASSA Manutenzione GestioPro su PetroNova
gestiopro    10.10.4.10   502   NO    NO    GestioPro direttamente sull'impianto
petronova-it 10.10.4.10   502   PASSA NO    Modbus dall'IT al PLC
petronova-it 10.10.4.20   1881  PASSA PASSA HMI FUXA in lettura dall'IT
petronova-ot 10.10.3.10   22    NO    NO    OT verso IT
TAB
)

col=4; [[ $profilo == spezzata ]] && col=5
errori=0
while read -r origine ip porta a s descr; do
  [[ $origine == '*' || $origine == "$segmento" ]] || continue
  atteso=$a; [[ $col == 5 ]] && atteso=$s
  esito=$(prova "$ip" "$porta")
  ok=$(giudica "$atteso" "$esito"); [[ $ok == ok ]] || errori=$((errori+1))
  printf '%-6s %-15s %-5s atteso %-5s esito %-9s %s\n' "$ok" "$ip" "$porta" "$atteso" "$esito" "$descr"
done <<< "$regole"

echo "Segmento $segmento, catena $profilo: $errori errori."
exit $((errori > 0))
