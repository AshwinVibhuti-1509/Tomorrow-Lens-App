import { useState } from 'react';
import { METRIC_META, RIPPLE_DRIVER_META } from '../data/presets';
import { formatSigned } from '../simulation/engine';
import type {
  HorizonId,
  MetricKey,
  RippleDriverKey,
  SimulationResult,
} from '../types/simulation';

interface RippleEffectEngineProps {
  result: SimulationResult;
}

const METRIC_KEYS: MetricKey[] = [
  'preparedness',
  'opportunity',
  'timePressure',
  'sustainability',
];

const HORIZON_KEYS: HorizonId[] = ['short', 'medium', 'long'];

const HORIZON_DISPLAY: Record<HorizonId, string> = {
  short: 'Short-Term',
  medium: 'Medium-Term',
  long: 'Long-Term',
};

const DRIVER_Y: Record<RippleDriverKey, number> = {
  effort: 68,
  consistency: 155,
  availableTime: 242,
};

const METRIC_Y: Record<MetricKey, number> = {
  preparedness: 52,
  opportunity: 120,
  timePressure: 188,
  sustainability: 256,
};

const HORIZON_Y: Record<HorizonId, number> = {
  short: 74,
  medium: 155,
  long: 236,
};

const DRIVER_X = 112;
const METRIC_X = 460;
const HORIZON_X = 804;

function cubicLink(x1: number, y1: number, x2: number, y2: number): string {
  const mid = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
}

export function RippleEffectEngine({ result }: RippleEffectEngineProps) {
  const [activeDriver, setActiveDriver] = useState<RippleDriverKey>('consistency');

  const activeRow =
    result.rippleRows.find((row) => row.driver === activeDriver) ?? result.rippleRows[0];

  const maxHorizonImpact = Math.max(
    1,
    ...result.rippleRows.flatMap((row) => [
      row.horizonImpact.short,
      row.horizonImpact.medium,
      row.horizonImpact.long,
    ]),
  );

  // Average magnitude of a metric across active driver rows for dynamic line width
  const getDriverMetricMagnitude = (driver: RippleDriverKey, metric: MetricKey) => {
    const row = result.rippleRows.find((r) => r.driver === driver);
    if (!row) return 0;
    return (Math.abs(row.deltasA[metric]) + Math.abs(row.deltasB[metric])) / 2;
  };

  const getMetricHorizonWeight = (metric: MetricKey, horizon: HorizonId) => {
    const boost =
      activeRow.horizonImpact[horizon] / maxHorizonImpact;
    const metricStrength =
      (Math.abs(activeRow.deltasA[metric]) + Math.abs(activeRow.deltasB[metric])) / 2;
    const normalized = Math.min(1, (metricStrength / 5) * (0.45 + boost * 0.55));
    return normalized;
  };

  return (
    <section
      id="ripples"
      className="panel ripple-panel"
      aria-labelledby="ripple-heading"
    >
      <div className="panel-header ripple-head">
        <div>
          <span className="section-kicker">04 · Ripple Effect Engine</span>
          <h2 id="ripple-heading" className="panel-title">
            How Small Shifts Cascade Over Time
          </h2>
        </div>

        <div className="driver-tabs" role="tablist" aria-label="Select ripple driver">
          {result.rippleRows.map((row) => {
            const isActive = row.driver === activeDriver;
            return (
              <button
                key={row.driver}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`driver-tab driver-${row.driver} ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveDriver(row.driver)}
              >
                <span className="driver-tab-dot" aria-hidden="true" />
                <span>{row.label}</span>
                <span className="driver-tab-val">{row.currentValue}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="ripple-intro">
        {RIPPLE_DRIVER_META[activeDriver].tagline} Values below probe a deterministic{' '}
        <strong>{formatSigned(activeRow.effectiveDelta)}</strong>-point adjustment from the
        current slider setting ({activeRow.currentValue}/100).
      </p>

      <div className="ripple-layout">
        <div className="ripple-diagram-wrap">
          <svg
            viewBox="0 0 920 310"
            className="ripple-svg"
            role="img"
            aria-label={`Causal ripple map showing how ${activeRow.label} flows through preparedness, opportunity, time pressure, and sustainability into short-, medium-, and long-term outcomes.`}
          >
            {/* Column labels */}
            <text x={DRIVER_X} y={24} textAnchor="middle" className="ripple-col-label">
              1. PARAMETER
            </text>
            <text x={METRIC_X} y={24} textAnchor="middle" className="ripple-col-label">
              2. OUTCOME DRIVERS
            </text>
            <text x={HORIZON_X} y={24} textAnchor="middle" className="ripple-col-label">
              3. TIME HORIZONS
            </text>

            {/* Driver -> Metric connectors */}
            {result.rippleRows.map((row) => {
              const isActive = row.driver === activeDriver;
              return METRIC_KEYS.map((metric) => {
                const mag = getDriverMetricMagnitude(row.driver, metric);
                const strokeWidth = isActive ? Math.max(1.8, 1.3 + mag * 0.9) : 1.1;
                return (
                  <path
                    key={`${row.driver}-${metric}`}
                    d={cubicLink(
                      DRIVER_X + 74,
                      DRIVER_Y[row.driver],
                      METRIC_X - 88,
                      METRIC_Y[metric],
                    )}
                    className={`ripple-link ${isActive ? `is-active link-${row.driver}` : 'is-dim'}`}
                    style={{ strokeWidth }}
                  />
                );
              });
            })}

            {/* Metric -> Horizon connectors driven by active driver */}
            {METRIC_KEYS.map((metric) =>
              HORIZON_KEYS.map((horizon) => {
                const weight = getMetricHorizonWeight(metric, horizon);
                return (
                  <path
                    key={`${metric}-${horizon}`}
                    d={cubicLink(
                      METRIC_X + 88,
                      METRIC_Y[metric],
                      HORIZON_X - 78,
                      HORIZON_Y[horizon],
                    )}
                    className={`ripple-link link-horizon link-${activeDriver}`}
                    style={{
                      strokeWidth: 1.1 + weight * 3.4,
                      opacity: 0.22 + weight * 0.68,
                    }}
                  />
                );
              }),
            )}

            {/* Driver nodes (interactive) */}
            {result.rippleRows.map((row) => {
              const isActive = row.driver === activeDriver;
              return (
                <g
                  key={row.driver}
                  transform={`translate(${DRIVER_X}, ${DRIVER_Y[row.driver]})`}
                  className={`ripple-node ripple-driver-node node-${row.driver} ${isActive ? 'is-active' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isActive}
                  aria-label={`Inspect ${row.label} ripple effects`}
                  onClick={() => setActiveDriver(row.driver)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveDriver(row.driver);
                    }
                  }}
                >
                  <rect x="-74" y="-24" width="148" height="48" rx="10" className="r-box" />
                  <text y="-3" textAnchor="middle" className="r-title">
                    {row.label}
                  </text>
                  <text y="14" textAnchor="middle" className="r-sub">
                    {row.currentValue}/100 ({formatSigned(row.effectiveDelta)} probe)
                  </text>
                </g>
              );
            })}

            {/* Metric nodes */}
            {METRIC_KEYS.map((metric) => {
              const dA = activeRow.deltasA[metric];
              const dB = activeRow.deltasB[metric];
              return (
                <g
                  key={metric}
                  transform={`translate(${METRIC_X}, ${METRIC_Y[metric]})`}
                  className="ripple-node ripple-metric-node"
                >
                  <rect x="-88" y="-23" width="176" height="46" rx="10" className="r-box" />
                  <text y="-3" textAnchor="middle" className="r-title">
                    {METRIC_META[metric].label}
                  </text>
                  <text y="14" textAnchor="middle" className="r-sub">
                    A {formatSigned(dA)} · B {formatSigned(dB)}
                  </text>
                </g>
              );
            })}

            {/* Horizon nodes */}
            {HORIZON_KEYS.map((horizon) => {
              const magnitude = activeRow.horizonImpact[horizon];
              return (
                <g
                  key={horizon}
                  transform={`translate(${HORIZON_X}, ${HORIZON_Y[horizon]})`}
                  className={`ripple-node ripple-horizon-node node-${activeDriver}`}
                >
                  <rect x="-78" y="-25" width="156" height="50" rx="10" className="r-box" />
                  <text y="-4" textAnchor="middle" className="r-title">
                    {HORIZON_DISPLAY[horizon]}
                  </text>
                  <text y="14" textAnchor="middle" className="r-sub">
                    Ripple index {magnitude.toFixed(1)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="ripple-detail-card">
          <div className="ripple-detail-head">
            <span className={`driver-pill pill-${activeDriver}`}>
              {activeRow.label} · {formatSigned(activeRow.effectiveDelta)} pt probe
            </span>
            <span className="ripple-range-note">
              {activeRow.currentValue} → {activeRow.currentValue + activeRow.effectiveDelta}
            </span>
          </div>

          <p className="ripple-explanation">{activeRow.explanation}</p>

          <div className="ripple-matrix" role="table" aria-label="Marginal delta comparison">
            <div className="rm-head" role="row">
              <span role="columnheader">Outcome</span>
              <span role="columnheader" className="align-right">
                Path A Δ
              </span>
              <span role="columnheader" className="align-right">
                Path B Δ
              </span>
            </div>

            {METRIC_KEYS.map((metric) => {
              const dA = activeRow.deltasA[metric];
              const dB = activeRow.deltasB[metric];
              const favorable = (val: number) => {
                if (Math.abs(val) < 0.05) return 'neutral';
                const good = metric === 'timePressure' ? val < 0 : val > 0;
                return good ? 'good' : 'strain';
              };
              return (
                <div key={metric} className="rm-row" role="row">
                  <span role="cell" className="rm-metric">
                    {METRIC_META[metric].shortLabel}
                    {metric === 'timePressure' ? ' ↓' : ''}
                  </span>
                  <span role="cell" className={`rm-val is-${favorable(dA)}`}>
                    {formatSigned(dA)}
                  </span>
                  <span role="cell" className={`rm-val is-${favorable(dB)}`}>
                    {formatSigned(dB)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="horizon-ripple-bars">
            <span className="hrb-title">Weighted Consequence Reach by Horizon</span>
            {HORIZON_KEYS.map((horizon) => {
              const impact = activeRow.horizonImpact[horizon];
              const pct = Math.min(100, Math.round((impact / maxHorizonImpact) * 100));
              return (
                <div key={horizon} className="hrb-row">
                  <span className="hrb-label">
                    {HORIZON_DISPLAY[horizon]}
                    <small>{result.horizonTimeframes[horizon]}</small>
                  </span>
                  <div className="hrb-track">
                    <div
                      className={`hrb-fill fill-${activeDriver}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <strong className="hrb-val">{impact.toFixed(1)}</strong>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
