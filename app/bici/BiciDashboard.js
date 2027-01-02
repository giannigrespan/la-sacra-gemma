'use client';

import { useState } from 'react';
import ridesData from '../../data/rides.json';
import workoutsData from '../../data/workouts.json';
import maxesData from '../../data/maxes.json';
import nutritionData from '../../data/nutrition.json';
import { latestWeight, wattsPerKg } from '../../lib/nutrition';
import {
  CYCLOPOWER_URL,
  addDays,
  buildWeeklyOverview,
  formatDuration,
  parseISODate,
  tsbLabel,
  windowSummary,
} from '../../lib/rides';
import { buildWorkloadReport } from '../../lib/workload';
import SiteNav from '../SiteNav';

const WEEKDAYS = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const WEEKDAYS_SHORT = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const MONTHS = [
  'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre',
];
const MONTHS_SHORT = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

const FILTERS = [
  { id: 'all', label: 'Tutti' },
  { id: '30d', label: 'Ultimi 30 giorni' },
  { id: 'analysis', label: 'Con analisi' },
];

const workloadReport = buildWorkloadReport(workoutsData.workouts, maxesData);

function formatLongDate(iso) {
  const { year, month, day, utc } = parseISODate(iso);
  const weekday = WEEKDAYS[utc.getUTCDay()];
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${day} ${MONTHS[month - 1]} ${year}`;
}

function formatShortDate(iso) {
  const { day, month } = parseISODate(iso);
  return `${String(day).padStart(2, '0')} ${MONTHS_SHORT[month - 1]}`;
}

function formatWeekRange(start, end) {
  return `${formatShortDate(start)} – ${formatShortDate(end)}`;
}

function formatNumber(value, digits = 1) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  const sign = n < 0 ? '-' : '';
  const factor = 10 ** digits;
  const rounded = Math.round(Math.abs(n) * factor) / factor;
  const [whole, frac] = rounded.toFixed(digits).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (!frac || /^0+$/.test(frac)) return `${sign}${grouped}`;
  return `${sign}${grouped},${frac.replace(/0+$/, '')}`;
}

function formatSigned(value, digits = 1) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  if (n > 0) return `+${formatNumber(n, digits)}`;
  return formatNumber(n, digits);
}

function formatHours(hours) {
  return `${formatNumber(hours, 1)} h`;
}

function RideCard({ ride }) {
  const hr = ride.avgHr
    ? `${formatNumber(ride.avgHr, 0)}${ride.maxHr ? ` / ${formatNumber(ride.maxHr, 0)}` : ''} bpm`
    : 'FC n.d.';

  return (
    <article className="ride-card">
      <div className="ride-card-head">
        <div>
          <p className="session-kicker">{formatLongDate(ride.date)}</p>
          <h3>{ride.name}</h3>
        </div>
        <p className="ride-tss">
          <span className="volume-num">{ride.tss != null ? formatNumber(ride.tss, 0) : '—'}</span>
          <span className="volume-unit">TSS</span>
        </p>
      </div>

      <ul className="ride-metrics">
        <li><span>Durata</span><strong>{formatDuration(ride.durationSec)}</strong></li>
        <li><span>Distanza</span><strong>{formatNumber(ride.distanceKm, 1)} km</strong></li>
        <li><span>Dislivello</span><strong>{formatNumber(ride.elevationM, 0)} m</strong></li>
        <li><span>AP / NP</span><strong>{formatNumber(ride.avgPower, 0)} / {formatNumber(ride.np, 0)} W</strong></li>
        <li><span>IF</span><strong>{ride.if != null ? formatNumber(ride.if, 2) : '—'}</strong></li>
        <li><span>Lavoro</span><strong>{ride.workKj != null ? `${formatNumber(ride.workKj, 0)} kJ` : '—'}</strong></li>
        <li><span>FC</span><strong>{hr}</strong></li>
        <li><span>Cadenza</span><strong>{ride.avgCadence != null ? `${formatNumber(ride.avgCadence, 0)} rpm` : '—'}</strong></li>
      </ul>

      {ride.verdict ? <p className="ride-verdict">{ride.verdict}</p> : null}
      {!ride.verdict && ride.hasCoachAnalysis ? (
        <p className="ride-verdict is-muted">Analisi coach salvata su CycloPower.</p>
      ) : null}

      <a className="ride-link" href={CYCLOPOWER_URL} rel="noreferrer" target="_blank">
        Apri analisi su CycloPower
      </a>
    </article>
  );
}

function WeekCard({ week }) {
  return (
    <article className="week-card">
      <div className="week-card-head">
        <h3>{formatWeekRange(week.start, week.end)}</h3>
        <p>
          {week.gymSessions} {week.gymSessions === 1 ? 'seduta' : 'sedute'}
          {' · '}
          {week.bike.count} {week.bike.count === 1 ? 'uscita' : 'uscite'}
          {week.nutritionLogged ? ` · ${week.nutritionLogged} ${week.nutritionLogged === 1 ? 'giorno pasti' : 'giorni pasti'}` : ''}
        </p>
      </div>

      <ol className="week-days">
        {week.days.map((day) => {
          const { utc, day: dayNum } = parseISODate(day.date);
          const marks = [
            day.gym ? 'Palestra' : null,
            day.bike ? 'Bici' : null,
            day.nutrition ? 'Pasti' : null,
          ].filter(Boolean);
          return (
            <li
              key={day.date}
              className={[
                'week-day',
                day.gym ? 'has-gym' : '',
                day.bike ? 'has-bike' : '',
                day.nutrition ? 'has-nutrition' : '',
              ].filter(Boolean).join(' ')}
            >
              <span className="week-day-name">{WEEKDAYS_SHORT[utc.getUTCDay()]}</span>
              <span className="week-day-num">{dayNum}</span>
              <span className="week-day-marks">{marks.length ? marks.join(' · ') : '—'}</span>
            </li>
          );
        })}
      </ol>

      <ul className="week-load">
        <li>
          <span>Palestra</span>
          <strong>
            {week.gymSessions
              ? `${formatNumber(week.gymVolume, 0)} kg · INOL ${formatNumber(week.gymInol, 2)}`
              : 'nessuna seduta'}
          </strong>
        </li>
        <li>
          <span>Bici</span>
          <strong>
            {week.bike.count
              ? `${formatHours(week.bike.hours)} · ${formatNumber(week.bike.tss, 0)} TSS · ${formatNumber(week.bike.workKj, 0)} kJ`
              : 'nessuna uscita'}
          </strong>
        </li>
        <li>
          <span>Nutrizione</span>
          <strong>
            {week.nutritionLogged
              ? `${week.nutritionLogged} ${week.nutritionLogged === 1 ? 'giorno registrato' : 'giorni registrati'}`
              : 'diario vuoto'}
          </strong>
        </li>
      </ul>
    </article>
  );
}

export default function BiciDashboard() {
  const rides = [...(ridesData.rides || [])].sort((a, b) => {
    const byDate = String(b.date).localeCompare(String(a.date));
    return byDate !== 0 ? byDate : String(b.id).localeCompare(String(a.id));
  });
  const pmc = ridesData.pmc || {};
  const ftp = ridesData.ftpWatts || 262;
  const asOf = pmc.asOf || rides[0]?.date;
  const latest = latestWeight(nutritionData.weightLog);
  const currentKg = latest?.weightKg ?? nutritionData.profile.currentWeightKg;
  const targetKg = nutritionData.profile.targetWeightKg;
  const wkgNow = wattsPerKg(ftp, currentKg);
  const wkgTarget = wattsPerKg(ftp, targetKg);
  const last7 = windowSummary(rides, asOf, 7);
  const last30 = windowSummary(rides, asOf, 30);

  const weeks = buildWeeklyOverview({
    asOf,
    weekCount: 8,
    workouts: workoutsData.workouts,
    rides,
    nutritionDays: nutritionData.days,
    workloadByDate: workloadReport.byDate,
  });

  const [filter, setFilter] = useState('all');
  const cutoff30 = addDays(asOf, -29);
  const visibleRides = rides.filter((ride) => {
    if (filter === '30d') return ride.date >= cutoff30 && ride.date <= asOf;
    if (filter === 'analysis') return Boolean(ride.hasCoachAnalysis || ride.verdict);
    return true;
  });

  return (
    <div className="wrap">
      <SiteNav />

      <header className="hero">
        <p className="kicker">Bici e visione d&apos;insieme</p>
        <h1>
          <span className="title-line">La Sacra</span>
          <span className="title-line title-accent">Gemma</span>
        </h1>
        <p className="lede">
          Forma CycloPower, carico settimanale tra palestra, bici e pasti, storico delle uscite.
        </p>
      </header>

      <main>
        <section className="summary" aria-labelledby="forma-heading">
          <h2 id="forma-heading" className="sr-only">Forma attuale</h2>
          <ul className="stats stats-kpis stats-kpis-bici">
            <li className="stat">
              <p className="stat-value">{formatNumber(pmc.ctl, 1)}</p>
              <p className="stat-label">CTL, forma</p>
            </li>
            <li className="stat">
              <p className="stat-value">{formatNumber(pmc.atl, 1)}</p>
              <p className="stat-label">ATL, fatica</p>
            </li>
            <li className="stat">
              <p className="stat-value">{formatSigned(pmc.tsb, 1)}</p>
              <p className="stat-label">TSB, {tsbLabel(pmc.tsb)}</p>
            </li>
            <li className="stat">
              <p className="stat-value">{formatNumber(ftp, 0)}</p>
              <p className="stat-label">FTP, W</p>
            </li>
            <li className="stat">
              <p className="stat-value stat-value-sm">
                {formatNumber(wkgNow, 2)} → {formatNumber(wkgTarget, 2)}
              </p>
              <p className="stat-label">W/kg ora → {formatNumber(targetKg, 0)} kg</p>
            </li>
            <li className="stat">
              <p className="stat-value stat-value-sm">{formatNumber(currentKg)} kg</p>
              <p className="stat-label">
                Peso usato per i W/kg
                {latest?.isIndicative ? <span className="stat-flag">Indicativo</span> : null}
              </p>
            </li>
          </ul>
          <p className="pmc-note">
            Forma aggiornata al {formatLongDate(asOf)}. I W/kg usano l&apos;ultimo peso in nutrizione.
          </p>
        </section>

        <section className="panel nutrition-panel" aria-labelledby="carico-heading">
          <div className="panel-head">
            <h2 id="carico-heading">Carico recente</h2>
            <p>Ore, chilometri e TSS delle uscite CycloPower negli ultimi 7 e 30 giorni.</p>
          </div>
          <div className="load-windows">
            <article className="load-window">
              <p className="session-kicker">Ultimi 7 giorni</p>
              <p className="load-window-main">{formatHours(last7.hours)}</p>
              <p>
                {formatNumber(last7.distanceKm, 0)} km · {formatNumber(last7.tss, 0)} TSS · {formatNumber(last7.workKj, 0)} kJ
              </p>
              <p className="load-window-meta">
                {last7.count} {last7.count === 1 ? 'uscita' : 'uscite'} dal {formatShortDate(last7.start)}
              </p>
            </article>
            <article className="load-window">
              <p className="session-kicker">Ultimi 30 giorni</p>
              <p className="load-window-main">{formatHours(last30.hours)}</p>
              <p>
                {formatNumber(last30.distanceKm, 0)} km · {formatNumber(last30.tss, 0)} TSS · {formatNumber(last30.workKj, 0)} kJ
              </p>
              <p className="load-window-meta">
                {last30.count} {last30.count === 1 ? 'uscita' : 'uscite'} dal {formatShortDate(last30.start)}
              </p>
            </article>
          </div>
        </section>

        <section className="sessions" aria-labelledby="insieme-heading">
          <h2 id="insieme-heading">Visione d&apos;insieme</h2>
          <p className="section-lead">
            Ultime 8 settimane: palestra (volume e INOL), bici (ore, TSS e kJ) e giorni del diario alimentare.
          </p>
          <div className="week-list">
            {[...weeks].reverse().map((week) => (
              <WeekCard key={week.start} week={week} />
            ))}
          </div>
        </section>

        <section className="sessions" aria-labelledby="storico-heading">
          <div className="panel-head ride-history-head">
            <h2 id="storico-heading">Storico uscite CycloPower</h2>
            <p>Dalla più recente. Ogni scheda apre l&apos;analisi completa su CycloPower.</p>
          </div>
          <div className="target-switch" role="group" aria-label="Filtro uscite">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={filter === item.id ? 'target-switch-btn is-selected' : 'target-switch-btn'}
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          {visibleRides.length === 0 ? (
            <p className="empty">Nessuna uscita in questo filtro.</p>
          ) : (
            <div className="ride-list">
              {visibleRides.map((ride) => (
                <RideCard key={ride.id} ride={ride} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <a
          href="https://www.pexels.com/photo/barbell-and-kettle-bell-on-a-black-mat-6628962/"
          rel="noreferrer"
        >
          Foto: Arturo EG / Pexels
        </a>
      </footer>
    </div>
  );
}
