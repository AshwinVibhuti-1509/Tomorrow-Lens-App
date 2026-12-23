import { METRIC_META } from '../data/presets';
import { formatSigned } from '../simulation/engine';
import type { MetricKey, SimulationResult } from '../types/simulation';

interface OutcomeComparisonProps {
  result: SimulationResult;
}

const METRIC_KEYS: MetricKey[] = [
  'preparedness',
  'opportunity',
  'timePressure',
  'sustainability',
];

function getDeltaTone(metric: MetricKey, deltaAminusB: number): 'a-leads' | 'b-leads' | 'even' {
  if (Math.abs(deltaAminusB) < 1) return 'even';
  // For timePressure, lower is calmer so negative delta means A is calmer/favorable.
  const aIsFavorable =
    metric === 'timePressure' ? deltaAminusB < 0 : deltaAminusB > 0;
  return aIsFavorable ? 'a-leads' : 'b-leads';
}

export function OutcomeComparison({ result }: OutcomeComparisonProps) {
  const { pathA, pathB, metricDeltas, compositeDelta } = result;

  return (
    <section
      id="comparison"
      className="panel comparison-panel"
      aria-labelledby="comparison-heading"
    >
      <div className="panel-header">
        <div>
          <span className="section-kicker">03 · Side-by-Side Comparison</span>
          <h2 id="comparison-heading" className="panel-title">
            Outcome Balance & Tradeoffs
          </h2>
        </div>
        <span className="badge badge-neutral">Illustrative scores (0–100)</span>
      </div>

      <div className="compare-summary-grid">
        <article className="compare-path-card card-a">
          <div className="compare-path-top">
            <span className="path-pill pill-a">Path A · {pathA.archetypeLabel}</span>
            <span className="uncertainty-tag">±{pathA.overallUncertaintyBand}</span>
          </div>
          <h3 className="compare-path-name">{pathA.label}</h3>
          <p className="compare-path-desc">{pathA.archetypeDescription}</p>
          <div className="compare-score-line">
            <span className="compare-big-score">{pathA.compositeScore}</span>
            <span className="compare-score-unit">/100 composite balance</span>
          </div>
        </article>

        <div className="compare-delta-spine" aria-label="Composite spread summary">
          <span className="spine-label">A − B</span>
          <strong className="spine-value">{formatSigned(compositeDelta)}</strong>
          <span className="spine-caption">
            {compositeDelta > 0
              ? 'Higher balance on A'
              : compositeDelta < 0
                ? 'Higher balance on B'
                : 'Equal balance'}
          </span>
        </div>

        <article className="compare-path-card card-b">
          <div className="compare-path-top">
            <span className="path-pill pill-b">Path B · {pathB.archetypeLabel}</span>
            <span className="uncertainty-tag">±{pathB.overallUncertaintyBand}</span>
          </div>
          <h3 className="compare-path-name">{pathB.label}</h3>
          <p className="compare-path-desc">{pathB.archetypeDescription}</p>
          <div className="compare-score-line">
            <span className="compare-big-score">{pathB.compositeScore}</span>
            <span className="compare-score-unit">/100 composite balance</span>
          </div>
        </article>
      </div>

      <div className="metric-comparison-list" role="table" aria-label="Outcome metric comparison">
        <div className="metric-row-head" role="row">
          <span role="columnheader">Metric</span>
          <span role="columnheader" className="align-right">
            {pathA.label}
          </span>
          <span role="columnheader" className="align-center">
            Δ (A − B)
          </span>
          <span role="columnheader">{pathB.label}</span>
        </div>

        {METRIC_KEYS.map((key) => {
          const meta = METRIC_META[key];
          const valA = pathA.metrics[key];
          const valB = pathB.metrics[key];
          const delta = metricDeltas[key];
          const tone = getDeltaTone(key, delta);
          const favorText =
            tone === 'even'
              ? 'Tie'
              : key === 'timePressure'
                ? tone === 'a-leads'
                  ? 'A calmer'
                  : 'B calmer'
                : tone === 'a-leads'
                  ? 'A higher'
                  : 'B higher';

          return (
            <div key={key} className="metric-compare-row" role="row">
              <div className="metric-info" role="cell">
                <div className="metric-title-line">
                  <strong>{meta.label}</strong>
                  <span
                    className={`polarity-tag ${key === 'timePressure' ? 'is-inverted' : ''}`}
                  >
                    {key === 'timePressure' ? 'Lower is calmer' : 'Higher is better'}
                  </span>
                </div>
                <p className="metric-desc">{meta.description}</p>
              </div>

              <div className="metric-gauge gauge-a" role="cell">
                <strong className="gauge-num num-a">{valA}</strong>
                <div className="gauge-track track-rtl" aria-hidden="true">
                  <div className="gauge-fill fill-a" style={{ width: `${valA}%` }} />
                </div>
              </div>

              <div className="metric-delta-cell" role="cell">
                <span className={`delta-badge tone-${tone}`}>
                  {formatSigned(delta)}
                </span>
                <small className="delta-note">{favorText}</small>
              </div>

              <div className="metric-gauge gauge-b" role="cell">
                <div className="gauge-track" aria-hidden="true">
                  <div className="gauge-fill fill-b" style={{ width: `${valB}%` }} />
                </div>
                <strong className="gauge-num num-b">{valB}</strong>
              </div>
            </div>
          );
        })}
      </div>

      <p className="panel-footnote">
        Scores are normalized to a documented 0–100 illustrative model scale for transparent
        scenario comparison. They are not scientifically validated probabilities or forecasts.
      </p>
    </section>
  );
}
