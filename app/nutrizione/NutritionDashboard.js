'use client';

import { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import nutritionData from '../../data/nutrition.json';
import ridesData from '../../data/rides.json';
import {
  DAY_TYPE_LABEL,
  firstWeight,
  latestWeight,
  macroPercents,
  mealTotals,
  ratioToTarget,
  remainingKg,
  targetForDayType,
  wattsPerKg,
  weightProgressPercent,
} from '../../lib/nutrition';
import { CYCLOPOWER_URL, addDays, formatDuration, rideKcal, ridesByDate } from '../../lib/rides';
import SiteNav from '../SiteNav';

const WEEKDAYS = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const MONTHS = [
  'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
  'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre',
];
const MONTHS_SHORT = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

const PLAN_TABS = [
  { id: 'why', label: 'Perché TKD' },
  { id: 'meals', label: 'Schema pasti' },
  { id: 'bike', label: 'Carboidrati bici' },
  { id: 'supplements', label: 'Integrazione' },
];

function parseISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month, day, utc: new Date(Date.UTC(year, month - 1, day)) };
}

function formatLongDate(iso) {
  const { year, month, day, utc } = parseISODate(iso);
  const weekday = WEEKDAYS[utc.getUTCDay()];
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${day} ${MONTHS[month - 1]} ${year}`;
}

function formatShortDate(iso) {
  const { day, month } = parseISODate(iso);
  return `${String(day).padStart(2, '0')} ${MONTHS_SHORT[month - 1]}`;
}

function formatChartDate(iso) {
  const { day, month } = parseISODate(iso);
  return `${day}/${month}`;
}

function useMedia(query) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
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

function formatSignedKg(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0 kg';
  const sign = n > 0 ? '−' : '+';
  return `${sign}${formatNumber(Math.abs(n))} kg`;
}

function formatPercent(value) {
  return `${Math.round(value)}%`;
}

function carbsLabel(target) {
  if (target.carbsNetMinG != null && target.carbsNetMaxG != null && target.carbsNetMinG !== target.carbsNetMaxG) {
    return `${formatNumber(target.carbsNetMinG, 0)}–${formatNumber(target.carbsNetMaxG, 0)} g`;
  }
  if (target.carbsNetMaxG != null) return `≤ ${formatNumber(target.carbsNetMaxG, 0)} g`;
  return `${formatNumber(target.carbsNetG, 0)} g`;
}

function fatLabel(target) {
  if (target.fatMinG != null && target.fatMaxG != null) {
    return `${formatNumber(target.fatMinG, 0)}–${formatNumber(target.fatMaxG, 0)} g`;
  }
  return `${formatNumber(target.fatG, 0)} g`;
}

function WeightTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-date">{point.fullDate}</p>
      <p className="chart-tooltip-value">{formatNumber(point.weightKg)} kg</p>
      {point.isIndicative ? <p className="chart-tooltip-row">Peso indicativo</p> : null}
      {point.note ? <p className="chart-tooltip-row">{point.note}</p> : null}
    </div>
  );
}

function MacroBar({ label, grams, percent, gramsLabel }) {
  return (
    <div className="macro-row">
      <div className="macro-row-head">
        <span>{label}</span>
        <strong>
          {gramsLabel || `${formatNumber(grams, 0)} g`}
          <span className="macro-pct"> · {formatPercent(percent)}</span>
        </strong>
      </div>
      <div className="macro-track" aria-hidden="true">
        <span className="macro-fill" style={{ width: `${Math.min(100, percent)}%` }} />
      </div>
    </div>
  );
}

function TargetCard({ target, selected, onSelect }) {
  const percents = macroPercents(target.proteinG, target.carbsNetG, target.fatG);
  return (
    <button
      type="button"
      className={selected ? 'target-card is-selected' : 'target-card'}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <p className="target-kicker">{target.protocol}</p>
      <h3>{target.label}</h3>
      <p className="target-kcal">
        {formatNumber(target.kcal, 0)}
        <span> kcal{target.kcalScalable ? ' circa' : ''}</span>
      </p>
      <MacroBar label="Proteine" grams={target.proteinG} percent={percents.protein} />
      <MacroBar
        label="Carboidrati netti"
        grams={target.carbsNetG}
        gramsLabel={carbsLabel(target)}
        percent={percents.carbs}
      />
      <MacroBar
        label="Grassi"
        grams={target.fatG}
        gramsLabel={fatLabel(target)}
        percent={percents.fat}
      />
      <p className="target-note">{target.note}</p>
    </button>
  );
}

function ProgressAgainstTarget({ label, value, target, unit, cap }) {
  const pct = Math.min(100, ratioToTarget(value, cap || target));
  const over = Number(value) > Number(target);
  return (
    <div className="day-macro">
      <div className="macro-row-head">
        <span>{label}</span>
        <strong>
          {formatNumber(value, 0)} / {formatNumber(target, 0)} {unit}
        </strong>
      </div>
      <div className="macro-track" aria-hidden="true">
        <span className={over ? 'macro-fill is-over' : 'macro-fill'} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function RideImpact({ rides }) {
  if (!rides?.length) return null;
  const tss = rides.reduce((sum, ride) => sum + (Number(ride.tss) || 0), 0);
  const kj = rides.reduce((sum, ride) => sum + (Number(ride.workKj) || 0), 0);
  const kcal = rideKcal({ workKj: kj });
  return (
    <p className="ride-impact">
      <span className="ride-impact-kicker">Bici</span>
      {rides.map((ride) => ride.name).join(' · ')}
      {' · '}
      TSS {formatNumber(tss, 0)}
      {' · '}
      {formatNumber(kj, 0)} kJ
      {kcal != null ? ` (≈ ${formatNumber(kcal, 0)} kcal bruciate in bici)` : ''}
    </p>
  );
}

function DayCard({ day, targets, rides, open, onToggle }) {
  const totals = mealTotals(day.meals);
  const target = targetForDayType(targets, day.dayType);
  const panelId = `giorno-${day.date}`;
  const typeLabel = DAY_TYPE_LABEL[day.dayType] || day.dayType;
  const carbCap = target?.carbsNetMaxG || target?.carbsNetG;

  return (
    <article className={open ? 'session is-open' : 'session'}>
      <h3 className="session-heading">
        <button
          type="button"
          className="session-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="session-kicker">{typeLabel}</span>
          <span className="session-date">
            <span className="session-date-text">{formatLongDate(day.date)}</span>
            <span className="session-chevron" aria-hidden="true" />
          </span>
          <span className="session-meta">
            {(day.meals || []).length} {(day.meals || []).length === 1 ? 'pasto' : 'pasti'}
            {target ? ` · target ${formatNumber(target.kcal, 0)} kcal` : ''}
            {rides?.length ? ` · bici TSS ${formatNumber(rides.reduce((sum, ride) => sum + (Number(ride.tss) || 0), 0), 0)}` : ''}
          </span>
          <span className="session-volume">
            <span className="volume-num">{formatNumber(totals.kcal, 0)}</span>
            <span className="volume-unit">kcal</span>
          </span>
        </button>
      </h3>

      <div id={panelId} className="session-body" hidden={!open}>
        <RideImpact rides={rides} />
        {target ? (
          <div className="day-macros">
            <ProgressAgainstTarget label="Calorie" value={totals.kcal} target={target.kcal} unit="kcal" />
            <ProgressAgainstTarget label="Proteine" value={totals.proteinG} target={target.proteinG} unit="g" />
            <ProgressAgainstTarget
              label="Carboidrati netti"
              value={totals.netCarbsG}
              target={carbCap}
              unit="g"
            />
            <ProgressAgainstTarget label="Grassi" value={totals.fatG} target={target.fatG} unit="g" />
          </div>
        ) : null}

        <div className="meal-list">
          {(day.meals || []).map((meal, index) => (
            <section className="meal-row" key={`${day.date}-${meal.time}-${index}`}>
              <p className="meal-time">{meal.time}</p>
              <div className="meal-main">
                <h4>{meal.name}</h4>
                <p>{(meal.items || []).join(' · ')}</p>
                {meal.note ? <p className="meal-note">{meal.note}</p> : null}
              </div>
              <p className="meal-macros">
                {formatNumber(meal.kcal, 0)} kcal
                <span>
                  P {formatNumber(meal.proteinG, 0)} · C {formatNumber(meal.netCarbsG, 0)} · G {formatNumber(meal.fatG, 0)}
                </span>
              </p>
            </section>
          ))}
        </div>

        {day.coachNote ? (
          <details className="analysis" open>
            <summary>
              Nota del coach
              <span className="sr-only"> del {formatLongDate(day.date)}</span>
            </summary>
            <p>{day.coachNote}</p>
          </details>
        ) : null}
      </div>
    </article>
  );
}

export default function NutritionDashboard() {
  const profile = nutritionData.profile;
  const targets = nutritionData.targets;
  const plan = nutritionData.plan;
  const weightLog = [...(nutritionData.weightLog || [])].sort((a, b) => a.date.localeCompare(b.date));
  const days = [...(nutritionData.days || [])].sort((a, b) => b.date.localeCompare(a.date));

  const latest = latestWeight(weightLog);
  const first = firstWeight(weightLog);
  const currentKg = latest?.weightKg ?? profile.currentWeightKg;
  const startKg = first?.weightKg ?? profile.currentWeightKg;
  const targetKg = profile.targetWeightKg;
  const indicative = Boolean(latest?.isIndicative ?? profile.currentWeightIsIndicative);
  const remaining = remainingKg(currentKg, targetKg);
  const progress = weightProgressPercent(startKg, currentKg, targetKg);
  const ftp = ridesData.ftpWatts || profile.ftpW;
  const wkgNow = wattsPerKg(ftp, currentKg);
  const wkgTarget = wattsPerKg(ftp, targetKg);
  const ridesOnDate = ridesByDate(ridesData.rides);
  const asOf = ridesData.pmc?.asOf || latest?.date;
  const recentRideDays = [...new Set((ridesData.rides || []).map((ride) => ride.date))]
    .filter((date) => asOf && date >= addDays(asOf, -13) && date <= asOf)
    .sort((a, b) => b.localeCompare(a));

  const [dayType, setDayType] = useState('rest');
  const [planTab, setPlanTab] = useState('why');
  const [openDays, setOpenDays] = useState(() => (days[0] ? { [days[0].date]: true } : {}));
  const compactChart = useMedia('(max-width: 759px)');

  const chartData = weightLog.map((entry) => ({
    date: compactChart ? formatChartDate(entry.date) : formatShortDate(entry.date),
    fullDate: formatLongDate(entry.date),
    weightKg: entry.weightKg,
    isIndicative: Boolean(entry.isIndicative),
    note: entry.note || '',
  }));

  const weights = chartData.map((point) => point.weightKg);
  const minW = Math.min(targetKg, ...weights);
  const maxW = Math.max(targetKg, ...weights);
  const domain = [Math.floor(minW - 2), Math.ceil(maxW + 2)];
  const chartSummary = chartData
    .map((point) => `${point.date}: ${formatNumber(point.weightKg)} kg${point.isIndicative ? ' indicativo' : ''}`)
    .join(', ');

  return (
    <div className="wrap">
      <SiteNav />

      <header className="hero">
        <p className="kicker">Piano alimentare</p>
        <h1>
          <span className="title-line">La Sacra</span>
          <span className="title-line title-accent">Gemma</span>
        </h1>
        <p className="lede">
          Targeted Keto per scendere a {formatNumber(targetKg, 0)} kg preservando la massa magra.
        </p>
      </header>

      <main>
        <section className="summary" aria-labelledby="profilo-heading">
          <h2 id="profilo-heading" className="sr-only">Profilo e obiettivo</h2>
          <ul className="stats stats-kpis">
            <li className="stat">
              <p className="stat-value">{formatNumber(currentKg)}</p>
              <p className="stat-label">
                Peso attuale, kg
                {indicative ? <span className="stat-flag">Indicativo</span> : null}
              </p>
            </li>
            <li className="stat">
              <p className="stat-value">{formatNumber(targetKg, 0)}</p>
              <p className="stat-label">Target, kg</p>
            </li>
            <li className="stat">
              <p className="stat-value">{formatSignedKg(remaining)}</p>
              <p className="stat-label">Delta rimanente</p>
            </li>
            <li className="stat">
              <p className="stat-value stat-value-sm">
                {formatNumber(wkgNow, 2)} → {formatNumber(wkgTarget, 2)}
              </p>
              <p className="stat-label">W/kg a {formatNumber(ftp, 0)} W FTP</p>
            </li>
            <li className="stat">
              <p className="stat-value stat-value-sm">{profile.protocol}</p>
              <p className="stat-label">Protocollo</p>
            </li>
            <li className="stat">
              <p className="stat-value">{formatNumber(profile.heightCm, 0)}</p>
              <p className="stat-label">Altezza, cm</p>
            </li>
          </ul>
        </section>

        <section className="panel chart-panel" aria-labelledby="peso-heading">
          <div className="panel-head">
            <h2 id="peso-heading">Andamento peso</h2>
            <p>
              Verso {formatNumber(targetKg, 0)} kg.
              {indicative ? ' Il peso attuale è indicativo, in attesa della bilancia.' : ''}
            </p>
          </div>

          <div className="weight-progress">
            <div className="macro-row-head">
              <span>
                {formatNumber(startKg)} kg → {formatNumber(targetKg, 0)} kg
              </span>
              <strong>{formatPercent(progress)}</strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              aria-label={`Avanzamento verso ${formatNumber(targetKg, 0)} kg`}
            >
              <span className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <p className="weight-progress-note">
              Mancano {formatNumber(Math.max(0, remaining))} kg. Ultima rilevazione {latest ? formatShortDate(latest.date) : '—'}.
            </p>
          </div>

          {chartData.length > 0 ? (
            <>
              <div
                className="chart-plot"
                role="img"
                aria-label={`Peso nel tempo rispetto al target di ${formatNumber(targetKg, 0)} kg. ${chartSummary}.`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      stroke="#b4b4b8"
                      tick={{ fill: '#b4b4b8', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      dy={8}
                      padding={{ left: 18, right: 18 }}
                    />
                    <YAxis
                      stroke="#b4b4b8"
                      tick={{ fill: '#b4b4b8', fontSize: 11 }}
                      width={48}
                      axisLine={false}
                      tickLine={false}
                      domain={domain}
                      tickFormatter={(value) => formatNumber(value)}
                    />
                    <Tooltip content={<WeightTooltip />} cursor={{ stroke: 'rgba(16,185,129,0.45)', strokeWidth: 1 }} />
                    <ReferenceLine
                      y={targetKg}
                      stroke="#6ee7b7"
                      strokeDasharray="6 5"
                      strokeWidth={2}
                    />
                    <Line
                      type="linear"
                      dataKey="weightKg"
                      name="Peso"
                      stroke="#10b981"
                      strokeWidth={3}
                      isAnimationActive={false}
                      dot={{ r: 5, fill: '#10b981', stroke: '#0a0a0b', strokeWidth: 2 }}
                      activeDot={{ r: 7, fill: '#ecfdf5', stroke: '#10b981', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <ul className="chart-legend">
                <li><span className="swatch swatch-solid" /> Peso, kg</li>
                <li><span className="swatch swatch-dashed" /> Target {formatNumber(targetKg, 0)} kg</li>
              </ul>
            </>
          ) : (
            <p className="empty">Nessuna pesata registrata ancora.</p>
          )}
        </section>

        <section className="panel nutrition-panel" aria-labelledby="target-heading">
          <div className="panel-head">
            <h2 id="target-heading">Target giornalieri</h2>
            <p>Riposo, palestra e bici: calorie e macro in grammi e percentuale sulle calorie dei macronutrienti.</p>
          </div>
          <div className="target-switch" role="group" aria-label="Tipo di giornata">
            {['rest', 'gym', 'bike'].map((id) => (
              <button
                key={id}
                type="button"
                className={dayType === id ? 'target-switch-btn is-selected' : 'target-switch-btn'}
                aria-pressed={dayType === id}
                onClick={() => setDayType(id)}
              >
                {DAY_TYPE_LABEL[id]}
              </button>
            ))}
          </div>
          <div className="target-grid">
            {['rest', 'gym', 'bike'].map((id) => (
              <TargetCard
                key={id}
                target={targets[id]}
                selected={dayType === id}
                onSelect={() => setDayType(id)}
              />
            ))}
          </div>
        </section>

        <section className="panel nutrition-panel" aria-labelledby="programma-heading">
          <div className="panel-head">
            <h2 id="programma-heading">Programma TKD completo</h2>
            <p>Protocollo, pasti, carboidrati in bici e integrazione.</p>
          </div>
          <div className="plan-tabs" role="tablist" aria-label="Sezioni del programma">
            {PLAN_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={planTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                className={planTab === tab.id ? 'plan-tab is-selected' : 'plan-tab'}
                onClick={() => setPlanTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {planTab === 'why' && (
            <div className="plan-body" role="tabpanel" id="panel-why" aria-labelledby="tab-why">
              <h3>{plan.rationale.title}</h3>
              {plan.rationale.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          )}

          {planTab === 'meals' && (
            <div className="plan-body" role="tabpanel" id="panel-meals" aria-labelledby="tab-meals">
              <h3>Schema pasti giornaliero</h3>
              {profile.foodPreferences ? (
                <div className="food-prefs">
                  <p>
                    <strong>Da evitare.</strong> {profile.foodPreferences.avoid.join(' ')}
                  </p>
                  <p>
                    <strong>Proteine abituali.</strong> {profile.foodPreferences.proteins.join(', ')}.
                    {' '}Pesce grasso come salmone o sgombro non è un alimento base.
                  </p>
                  <p>
                    <strong>Grassi.</strong> {profile.foodPreferences.breakfastFat}.
                    Cottura in {profile.foodPreferences.cookingOil}, condimento a crudo con {profile.foodPreferences.dressingOil}.
                  </p>
                  <p>
                    <strong>Spuntini keto.</strong> {profile.foodPreferences.snacks.join(', ')}.
                  </p>
                </div>
              ) : null}
              <div className="schedule-list">
                {plan.mealSchedule.map((meal) => (
                  <article className="schedule-card" key={`${meal.time}-${meal.name}`}>
                    <p className="schedule-time">{meal.time}</p>
                    <h4>{meal.name}</h4>
                    <p><strong>Adesso.</strong> {meal.current}</p>
                    <p><strong>Riposo e palestra.</strong> {meal.keto}</p>
                    <p><strong>Bici.</strong> {meal.bike}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {planTab === 'bike' && (
            <div className="plan-body" role="tabpanel" id="panel-bike" aria-labelledby="tab-bike">
              <h3>{plan.cyclingCarbs.title}</h3>
              <p>{plan.cyclingCarbs.intro}</p>
              <div className="schedule-list">
                {plan.cyclingCarbs.guides.map((guide) => (
                  <article className="schedule-card" key={guide.id}>
                    <p className="schedule-time">{guide.carbsNetG} netti</p>
                    <h4>{guide.label}</h4>
                    <p>{guide.timing}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {planTab === 'supplements' && (
            <div className="plan-body" role="tabpanel" id="panel-supplements" aria-labelledby="tab-supplements">
              <h3>{plan.supplements.title}</h3>
              <ul className="supp-list">
                {plan.supplements.morning.map((item) => (
                  <li key={item.name}>
                    <strong>{item.name}</strong>
                    <span>{item.when}</span>
                  </li>
                ))}
              </ul>
              <div className="schedule-list">
                {plan.supplements.electrolytes.map((item) => (
                  <article className="schedule-card" key={item.name}>
                    <h4>{item.name}</h4>
                    <p>{item.why}</p>
                  </article>
                ))}
              </div>
              {plan.supplements.notes.map((note) => (
                <p key={note}>{note}</p>
              ))}
            </div>
          )}
        </section>

        <section className="panel nutrition-panel" aria-labelledby="bici-impatto-heading">
          <div className="panel-head">
            <h2 id="bici-impatto-heading">Uscite e budget TKD</h2>
            <p>
              TSS e kJ delle pedalate recenti, da leggere insieme a calorie e carboidrati del giorno bici.
              I W/kg restano allineati a FTP {formatNumber(ftp, 0)} W e all&apos;ultimo peso.
            </p>
          </div>
          {recentRideDays.length === 0 ? (
            <p className="empty">Nessuna uscita CycloPower negli ultimi 14 giorni.</p>
          ) : (
            <div className="ride-impact-list">
              {recentRideDays.map((date) => {
                const dayRides = ridesOnDate[date] || [];
                const logged = days.find((day) => day.date === date);
                return (
                  <article className="ride-impact-card" key={date}>
                    <p className="session-kicker">{formatLongDate(date)}</p>
                    {dayRides.map((ride) => (
                      <p key={ride.id} className="ride-impact-line">
                        <strong>{ride.name}</strong>
                        {' · '}
                        {formatDuration(ride.durationSec)}
                        {' · TSS '}
                        {formatNumber(ride.tss, 0)}
                        {' · '}
                        {formatNumber(ride.workKj, 0)} kJ
                        {' '}
                        (≈ {formatNumber(rideKcal(ride), 0)} kcal)
                      </p>
                    ))}
                    <p className="ride-impact-note">
                      {logged
                        ? `Diario ${DAY_TYPE_LABEL[logged.dayType] || logged.dayType}: confronta i pasti con il target bici.`
                        : 'Nessun pasto registrato in questo giorno. Nei giorni di bici il piano prevede 80–120 g di carboidrati netti intorno alla seduta.'}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
          <p className="chart-note">
            Dettaglio e analisi su{' '}
            <a href={CYCLOPOWER_URL} rel="noreferrer" target="_blank">CycloPower</a>
            {' '}e nella sezione Bici.
          </p>
        </section>

        <section className="sessions" aria-labelledby="diario-heading">
          <h2 id="diario-heading">Diario alimentare</h2>
          {days.length === 0 ? (
            <p className="empty">
              Nessun pasto registrato ancora. I pasti che invii in chat verranno annotati qui, giorno per giorno, con calorie, macro e note del coach.
            </p>
          ) : (
            <div className="session-list">
              {days.map((day) => (
                <DayCard
                  key={day.date}
                  day={day}
                  targets={targets}
                  rides={ridesOnDate[day.date] || []}
                  open={Boolean(openDays[day.date])}
                  onToggle={() => {
                    setOpenDays((current) => ({
                      ...current,
                      [day.date]: !current[day.date],
                    }));
                  }}
                />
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
