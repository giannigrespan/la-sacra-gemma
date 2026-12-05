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

## Formati dei file e cartelle

Il computerino è un **Wahoo**. Ogni seduta (stessi nomi base `A1_soglia_3x10` … `B6_vo2max_6x4`, FTP 262 W) è disponibile in quattro formati:

| Cartella | Formato | Per chi |
|----------|---------|---------|
| `wahoo-mrc/` | `.mrc` (% FTP) | **ELEMNT, BOLT 1/2, ROAM 1/2** (e versioni precedenti alla v3) |
| `wahoo-fit/` | `.fit` workout (watt, intervalli) | **ELEMNT ACE, BOLT 3, ROAM 3** |
| questa cartella | `.zwo` (frazione di FTP) | Zwift e app compatibili: imposta la FTP a 262 W |
| questa cartella | `.erg` (watt assoluti) | CompuTrainer, Golden Cheetah e app compatibili |

Nei file `.mrc` i target sono in % FTP: **imposta la FTP a 262 W sul Wahoo** (app Wahoo > profilo/zone di potenza), altrimenti i watt non coincidono col piano. Nei `.fit` i target sono in watt assoluti (intervalli di lavoro con fascia, es. A1 241–249 W; recuperi 126–136 W): non dipendono dalla FTP impostata. Nei `.fit` riscaldamento (4 gradini da 3 minuti, circa 142→191 W) e defaticamento (2 gradini da 5 minuti, circa 147 e 128 W) sono a gradini, perché il formato FIT non ha rampe; i `.mrc`, `.zwo` e `.erg` usano rampe continue. Il Wahoo usa il centro di ogni fascia come potenza target in modalità ERG.

## Come importarli nel Wahoo

**ELEMNT, BOLT 1/2, ROAM 1/2 → file `.mrc`** (metodo non ufficiale ma molto usato)

1. Accendi il computerino e collegalo al computer con un cavo USB dati (deve essere acceso, non solo in carica). Si presenta come un telefono Android (MTP); su Mac serve un'app MTP come Android File Transfer.
2. Apri la memoria del dispositivo e copia i file di `wahoo-mrc/` nella cartella `plans`.
3. Scollega il cavo. Sul Wahoo vai in **Planned Workouts** e premi **Sync**: compare "SYNCED ALL" e gli allenamenti sono nell'elenco (ognuno col suo nome, es. "A1 Soglia 3x10").
4. Seleziona la seduta, collega il rullo smart e avvia in modalità ERG.

**ELEMNT ACE, BOLT 3, ROAM 3 → file `.fit`**

1. Nell'app Wahoo sul telefono attiva l'accesso USB nelle impostazioni del dispositivo (è disattivato di default).
2. Collega il computerino al computer via USB (acceso) e copia i file di `wahoo-fit/` nella cartella degli allenamenti pianificati (`plans`).
3. Scollega il cavo, poi **Planned Workouts > Sync** sul dispositivo e scegli la seduta.

Per `.zwo` / `.erg` (altre app o piattaforme) basta importarli dove richiesto; se un formato viene rifiutato, usa quello giusto per il tuo modello dalla tabella sopra.
