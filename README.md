# La Sacra Gemma

Diario di allenamento, uscite in bici e piano alimentare.

Dashboard pubblica per tracciare gli allenamenti in palestra (volume, intensità, progressi), le uscite CycloPower (forma, TSS, storico) e la nutrizione Targeted Keto (peso, target e diario dei pasti).

## Come funziona

Un bot Grok chiede ogni giorno i dettagli dell'allenamento, aggiorna i dati e il mattino successivo fornisce un'analisi. I pasti, le pesate e le uscite in bici si registrano allo stesso modo.

I dati sono in `data/workouts.json`, `data/rides.json` e `data/nutrition.json`.

## Deploy

Automatico su Vercel da questo repository.
