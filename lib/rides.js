export const CYCLOPOWER_URL = 'https://trainingpeaks.vercel.app';

export function parseISODate(iso) {
  const [year, month, day] = String(iso).split('-').map(Number);
  return { year, month, day, utc: new Date(Date.UTC(year, month - 1, day)) };
}

export function addDays(iso, days) {
  const { utc } = parseISODate(iso);
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

/** Monday of the ISO-like Italian week that contains `iso`. */
export function mondayOf(iso) {
  const { utc } = parseISODate(iso);
  const weekday = utc.getUTCDay();
  const delta = weekday === 0 ? -6 : 1 - weekday;
  utc.setUTCDate(utc.getUTCDate() + delta);
  return utc.toISOString().slice(0, 10);
}

export function ridesByDate(rides) {
  const map = {};
  for (const ride of rides || []) {
    if (!ride?.date) continue;
    if (!map[ride.date]) map[ride.date] = [];
    map[ride.date].push(ride);
  }
  return map;
}

export function ridesInRange(rides, startIso, endIso) {
  return (rides || []).filter((ride) => ride?.date && ride.date >= startIso && ride.date <= endIso);
}

export function summarizeRides(rides) {
  const totals = {
    count: 0,
    durationSec: 0,
    distanceKm: 0,
    elevationM: 0,
    tss: 0,
    workKj: 0,
  };
  for (const ride of rides || []) {
    totals.count += 1;
    totals.durationSec += Number(ride.durationSec) || 0;
    totals.distanceKm += Number(ride.distanceKm) || 0;
    totals.elevationM += Number(ride.elevationM) || 0;
    totals.tss += Number(ride.tss) || 0;
    totals.workKj += Number(ride.workKj) || 0;
  }
  totals.hours = totals.durationSec / 3600;
  return totals;
}

export function windowSummary(rides, asOf, days) {
  const end = asOf;
  const start = addDays(asOf, -(days - 1));
  return {
    start,
    end,
    ...summarizeRides(ridesInRange(rides, start, end)),
  };
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.round((total % 3600) / 60);
  if (hours <= 0) return `${minutes} min`;
  if (minutes === 60) return `${hours + 1} h`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${String(minutes).padStart(2, '0')} min`;
}

export function tsbLabel(tsb) {
  const value = Number(tsb);
  if (!Number.isFinite(value)) return 'n.d.';
  if (value >= 5) return 'fresco';
  if (value >= -10) return 'in equilibrio';
  if (value >= -30) return 'affaticato';
  return 'molto affaticato';
}

export function rideKcal(ride) {
  const kj = Number(ride?.workKj);
  if (!Number.isFinite(kj) || kj <= 0) return null;
  return Math.round(kj);
}

function workoutVolume(workout) {
  if (Number.isFinite(Number(workout?.totalVolume))) return Number(workout.totalVolume);
  let volume = 0;
  for (const exercise of workout?.exercises || []) {
    for (const set of exercise.sets || []) {
      volume += (Number(set.reps) || 0) * (Number(set.weight) || 0);
    }
  }
  return volume;
}

/**
 * Last `weekCount` Monday–Sunday weeks ending on the week of `asOf`.
 * Combines gym sessions, CycloPower rides and nutrition log days.
 */
export function buildWeeklyOverview({
  asOf,
  weekCount = 8,
  workouts = [],
  rides = [],
  nutritionDays = [],
  workloadByDate = {},
}) {
  const lastMonday = mondayOf(asOf);
  const weeks = [];

  for (let index = weekCount - 1; index >= 0; index -= 1) {
    const start = addDays(lastMonday, -7 * index);
    const end = addDays(start, 6);
    const days = [];

    let gymSessions = 0;
    let gymVolume = 0;
    let gymInol = 0;
    let nutritionLogged = 0;
    const weekRides = [];

    for (let offset = 0; offset < 7; offset += 1) {
      const date = addDays(start, offset);
      const gym = (workouts || []).filter((workout) => workout.date === date);
      const dayRides = (rides || []).filter((ride) => ride.date === date);
      const meals = (nutritionDays || []).filter((day) => day.date === date);
      const volume = gym.reduce((sum, workout) => sum + workoutVolume(workout), 0);
      const inol = gym.reduce((sum, workout) => sum + (Number(workloadByDate[workout.date]?.inol) || 0), 0);

      gymSessions += gym.length;
      gymVolume += volume;
      gymInol += inol;
      nutritionLogged += meals.length;
      weekRides.push(...dayRides);

      days.push({
        date,
        gym: gym.length > 0,
        bike: dayRides.length > 0,
        nutrition: meals.length > 0,
        gymVolume: volume,
        gymInol: inol,
        rides: dayRides,
      });
    }

    weeks.push({
      start,
      end,
      days,
      gymSessions,
      gymVolume,
      gymInol,
      nutritionLogged,
      bike: summarizeRides(weekRides),
    });
  }

  return weeks;
}
