const KCAL_PER_G = { protein: 4, carbs: 4, fat: 9 };

export const DAY_TYPE_LABEL = {
  rest: 'Riposo',
  gym: 'Palestra',
  bike: 'Bici',
};

export function wattsPerKg(ftpW, weightKg) {
  const ftp = Number(ftpW);
  const weight = Number(weightKg);
  if (!Number.isFinite(ftp) || !Number.isFinite(weight) || weight <= 0) return null;
  return ftp / weight;
}

export function latestWeight(weightLog) {
  const entries = Array.isArray(weightLog) ? [...weightLog] : [];
  entries.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return entries.length ? entries[entries.length - 1] : null;
}

export function firstWeight(weightLog) {
  const entries = Array.isArray(weightLog) ? [...weightLog] : [];
  entries.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return entries.length ? entries[0] : null;
}

/** Share of the journey from start weight to target, clamped to 0–100. */
export function weightProgressPercent(startKg, currentKg, targetKg) {
  const start = Number(startKg);
  const current = Number(currentKg);
  const target = Number(targetKg);
  if (![start, current, target].every(Number.isFinite) || start === target) return 0;
  const raw = ((start - current) / (start - target)) * 100;
  return Math.max(0, Math.min(100, raw));
}

export function remainingKg(currentKg, targetKg) {
  const current = Number(currentKg);
  const target = Number(targetKg);
  if (!Number.isFinite(current) || !Number.isFinite(target)) return null;
  return current - target;
}

export function macroKcal(proteinG, carbsG, fatG) {
  return {
    protein: (Number(proteinG) || 0) * KCAL_PER_G.protein,
    carbs: (Number(carbsG) || 0) * KCAL_PER_G.carbs,
    fat: (Number(fatG) || 0) * KCAL_PER_G.fat,
  };
}

export function macroPercents(proteinG, carbsG, fatG) {
  const kcal = macroKcal(proteinG, carbsG, fatG);
  const total = kcal.protein + kcal.carbs + kcal.fat;
  if (total <= 0) return { protein: 0, carbs: 0, fat: 0, total: 0 };
  return {
    protein: (kcal.protein / total) * 100,
    carbs: (kcal.carbs / total) * 100,
    fat: (kcal.fat / total) * 100,
    total,
  };
}

export function mealTotals(meals) {
  const totals = { kcal: 0, proteinG: 0, carbsG: 0, netCarbsG: 0, fatG: 0 };
  for (const meal of meals || []) {
    totals.kcal += Number(meal.kcal) || 0;
    totals.proteinG += Number(meal.proteinG) || 0;
    totals.carbsG += Number(meal.carbsG) || 0;
    totals.netCarbsG += Number(meal.netCarbsG) || 0;
    totals.fatG += Number(meal.fatG) || 0;
  }
  return totals;
}

export function targetForDayType(targets, dayType) {
  if (!targets || !dayType) return targets?.rest || null;
  return targets[dayType] || targets.rest || null;
}

export function ratioToTarget(value, target) {
  const n = Number(value);
  const t = Number(target);
  if (!Number.isFinite(n) || !Number.isFinite(t) || t <= 0) return 0;
  return Math.max(0, (n / t) * 100);
}
