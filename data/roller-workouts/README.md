# Piano rulli 6 settimane — FTP 262 W

Piano indoor su 6 settimane, 2 sedute a settimana (A soglia + B VO2max), calcolato su **FTP 262 W** (circa 3,2 W/kg). In ogni seduta: riscaldamento 12 minuti progressivo da 50% a 75% FTP (131→197 W), defaticamento 10 minuti da 60% a 45% FTP (157→118 W). I recuperi sono al 50% FTP (131 W). I target delle ripetute usano il valore centrale di ogni fascia. Cadenza consigliata: 85–95 rpm, potenza costante.

Se non chiudi l'ultima ripetuta, alla seduta successiva ripeti lo stesso step prima di salire.

## Calendario

| Settimana | Seduta A (soglia) | File | Durata | Seduta B (VO2max) | File | Durata |
|-----------|-------------------|------|--------|-------------------|------|--------|
| 1 | 3×10 min a 245 W (241–249), rec 5 min | `A1_soglia_3x10` | 62 min | 5×3 min a 294 W (288–300), rec 3 min | `B1_vo2max_5x3` | 49 min |
| 2 | identica alla settimana 1 | `A2_soglia_3x10` | 62 min | identica alla settimana 1 | `B2_vo2max_5x3` | 49 min |
| 3 | 3×12 min a 253 W (249–257), rec 5 min | `A3_soglia_3x12` | 68 min | 5×4 min a 294 W (288–300), rec 4 min | `B3_vo2max_5x4` | 58 min |
| 4 | identica alla settimana 3 | `A4_soglia_3x12` | 68 min | identica alla settimana 3 | `B4_vo2max_5x4` | 58 min |
| 5 | 2×20 min a 257 W (252–262), rec 8 min | `A5_soglia_2x20` | 70 min | 6×4 min a 299 W (293–305), rec 4 min | `B5_vo2max_6x4` | 66 min |
| 6 | identica alla settimana 5 | `A6_soglia_2x20` | 70 min | identica alla settimana 5 | `B6_vo2max_6x4` | 66 min |

Alla settimana 7 è previsto un retest (20 minuti a ritmo regolare, partendo da circa 255 W).

## Formati dei file

Non risulta una documentazione ufficiale pubblica del computerino/app UAU sui formati di allenamento strutturato accettati. Per questo ogni seduta è fornita in due formati:

- **`.zwo`** (Zwift Workout, XML) — i target sono in frazione della FTP. **Imposta la FTP a 262 W** prima di partire, altrimenti i watt non coincidono con il piano.
- **`.erg`** (CompuTrainer / Golden Cheetah) — i target sono già in **watt assoluti** calcolati su FTP 262 W. La riga `FTP = 262` è nel file; non dipende dalla FTP del dispositivo.

## Come importarli nel computerino UAU

1. Scarica i 12 file del formato che UAU ti lascia scegliere (se l'app parla di Zwift o di file `.zwo`, usa quelli e verifica che la FTP sia 262 W; se chiede `.erg` / watt / ERG, usa gli `.erg`).
2. Nell'app o sul computerino: apri la sezione allenamenti / workout / importazione, seleziona il file della seduta del giorno e avvialo in modalità ERG (il rullo regola la resistenza sul target).
3. Se UAU si collega via USB come memoria di massa, copia i file nella cartella degli allenamenti (spesso `plans`, `Workouts` o simile) e sincronizza il dispositivo.

Se un formato viene rifiutato, prova l'altro: tra `.zwo` e `.erg` si copre la stragrande maggioranza di app e ciclocomputer.
