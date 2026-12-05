# Piano rulli 6 settimane — FTP 262 W

Piano indoor su 6 settimane, 2 sedute a settimana (A coppia/forza a 55 rpm + B VO2max), calcolato su **FTP 262 W** (circa 3,2 W/kg). La seduta A è un lavoro di coppia a bassa cadenza, ispirato al video GCN Italia «Coppia Massima»: progressione 4×5 → 4×6 → 3×8 → scarico → 3×10 → 3×10, a 55 rpm (fascia 50–60). Separare la seduta A dalla palestra (squat e stacco) di 6–12 ore. La seduta B è invariata.

In ogni seduta: riscaldamento 12 minuti progressivo da 50% a 75% FTP (131→197 W), defaticamento 10 minuti da 60% a 45% FTP (157→118 W). I recuperi sono al 50% FTP (131 W) e non seguono l'ultima ripetuta. I target delle ripetute usano il valore centrale di ogni fascia. Sulla seduta A la cadenza di lavoro è 55 rpm; sulla seduta B resta 85–95 rpm, potenza costante.

Se non chiudi l'ultima ripetuta, alla seduta successiva ripeti lo stesso step prima di salire.

## Calendario

| Settimana | Seduta A (coppia/forza, 55 rpm) | File | Durata | Seduta B (VO2max) | File | Durata |
|-----------|----------------------------------|------|--------|-------------------|------|--------|
| 1 | 4×5 min a 245 W (240–250), rec 5 min | `A1_coppia_4x5` | 57 min | 5×3 min a 294 W (288–300), rec 3 min | `B1_vo2max_5x3` | 49 min |
| 2 | 4×6 min a 250 W (245–255), rec 5 min | `A2_coppia_4x6` | 61 min | identica alla settimana 1 | `B2_vo2max_5x3` | 49 min |
| 3 | 3×8 min a 250 W (245–255), rec 5 min | `A3_coppia_3x8` | 56 min | 5×4 min a 294 W (288–300), rec 4 min | `B3_vo2max_5x4` | 58 min |
| 4 | scarico: 3×5 min a 240 W (235–245), rec 5 min | `A4_coppia_scarico_3x5` | 47 min | identica alla settimana 3 | `B4_vo2max_5x4` | 58 min |
| 5 | 3×10 min a 250 W (245–255), rec 5 min | `A5_coppia_3x10` | 62 min | 6×4 min a 299 W (293–305), rec 4 min | `B5_vo2max_6x4` | 66 min |
| 6 | 3×10 min a 257 W (252–262), rec 5 min | `A6_coppia_3x10` | 62 min | identica alla settimana 5 | `B6_vo2max_6x4` | 66 min |

Alla settimana 7 è previsto un retest (20 minuti a ritmo regolare, partendo da circa 255 W).

## Formati dei file e cartelle

Il computerino è un **Wahoo**. Ogni seduta (nomi base `A1_coppia_4x5` … `B6_vo2max_6x4`, FTP 262 W) è disponibile in quattro formati:

| Cartella | Formato | Per chi |
|----------|---------|---------|
| `wahoo-mrc/` | `.mrc` (% FTP) | **ELEMNT, BOLT 1/2, ROAM 1/2** (e versioni precedenti alla v3) |
| `wahoo-fit/` | `.fit` workout (watt, intervalli) | **ELEMNT ACE, BOLT 3, ROAM 3** |
| questa cartella | `.zwo` (frazione di FTP) | Zwift e app compatibili: imposta la FTP a 262 W |
| questa cartella | `.erg` (watt assoluti) | CompuTrainer, Golden Cheetah e app compatibili |

Nei file `.mrc` i target sono in % FTP: **imposta la FTP a 262 W sul Wahoo** (app Wahoo > profilo/zone di potenza), altrimenti i watt non coincidono col piano. La descrizione della seduta A riporta la cadenza, per esempio «A1 Coppia 4x5 55rpm». Nei `.zwo` gli intervalli di coppia hanno `Cadence="55"` e un testo «55 rpm». Nei `.fit` i target di potenza sono in watt assoluti (intervalli di lavoro con fascia, es. A1 240–250 W; recuperi 126–136 W) e non dipendono dalla FTP impostata: il nome e le note dello step di lavoro sono «55 rpm» e, come secondo target, la cadenza 50–60 rpm (il formato FIT ha un solo target primario, la potenza). Nei `.fit` riscaldamento (4 gradini da 3 minuti, circa 142→191 W) e defaticamento (2 gradini da 5 minuti, circa 147 e 128 W) sono a gradini, perché il formato FIT non ha rampe; i `.mrc`, `.zwo` e `.erg` usano rampe continue. Il Wahoo usa il centro di ogni fascia come potenza target in modalità ERG.

## Come importarli nel Wahoo

**ELEMNT, BOLT 1/2, ROAM 1/2 → file `.mrc`** (metodo non ufficiale ma molto usato)

1. Accendi il computerino e collegalo al computer con un cavo USB dati (deve essere acceso, non solo in carica). Si presenta come un telefono Android (MTP); su Mac serve un'app MTP come Android File Transfer.
2. Apri la memoria del dispositivo e copia i file di `wahoo-mrc/` nella cartella `plans`.
3. Scollega il cavo. Sul Wahoo vai in **Planned Workouts** e premi **Sync**: compare "SYNCED ALL" e gli allenamenti sono nell'elenco (ognuno col suo nome, es. "A1 Coppia 4x5 55rpm").
4. Seleziona la seduta, collega il rullo smart e avvia in modalità ERG.

**ELEMNT ACE, BOLT 3, ROAM 3 → file `.fit`**

1. Nell'app Wahoo sul telefono attiva l'accesso USB nelle impostazioni del dispositivo (è disattivato di default).
2. Collega il computerino al computer via USB (acceso) e copia i file di `wahoo-fit/` nella cartella degli allenamenti pianificati (`plans`).
3. Scollega il cavo, poi **Planned Workouts > Sync** sul dispositivo e scegli la seduta.

Per `.zwo` / `.erg` (altre app o piattaforme) basta importarli dove richiesto; se un formato viene rifiutato, usa quello giusto per il tuo modello dalla tabella sopra.
