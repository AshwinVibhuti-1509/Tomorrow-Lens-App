import { formatSigned } from '../simulation/engine';
import type { SimulationResult } from '../types/simulation';

interface HeroProps {
  result: SimulationResult;
  hasPendingChanges: boolean;
}

export function Hero({ result, hasPendingChanges }: HeroProps) {
  const avgUncertainty = Math.round(
    (result.pathA.overallUncertaintyBand + result.pathB.overallUncertaintyBand) / 2,
  );
  const leadingLabel =
    result.compositeDelta > 0
      ? result.pathA.label
      : result.compositeDelta < 0
        ? result.pathB.label
        : 'Even balance';

  return (
    <section id="top" className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="hero-eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            4D Pocket Concept · Transparent Scenario Instrument
          </p>
          <h1 className="hero-title">See tomorrow before choosing today.</h1>
          <p className="hero-description">
            Adjust effort, consistency, uncertainty, and available time to compare two
            branching decision paths across short-, medium-, and long-term horizons.
            Illustrative deterministic modeling — never fake prediction.
          </p>
        </div>

        <aside className="hero-telemetry" aria-label="Active simulation telemetry">
          <div className="telemetry-top">
            <span className="telemetry-tag">
              <span
                className={`status-indicator ${hasPendingChanges ? 'is-pending' : 'is-synced'}`}
                aria-hidden="true"
              />
              {hasPendingChanges ? 'Parameters adjusted' : `Simulation #${result.runNumber}`}
            </span>
            <span className="telemetry-note">Illustrative Model</span>
          </div>

          <div className="telemetry-grid">
            <div className="telemetry-cell">
              <span className="telemetry-label">Path A Balance</span>
              <span className="telemetry-value is-a">
                {result.pathA.compositeScore}
                <small>/100</small>
              </span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">Path B Balance</span>
              <span className="telemetry-value is-b">
                {result.pathB.compositeScore}
                <small>/100</small>
              </span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">A vs B Spread</span>
              <span className="telemetry-value">{formatSigned(result.compositeDelta)}</span>
            </div>
            <div className="telemetry-cell">
              <span className="telemetry-label">Uncertainty</span>
              <span className="telemetry-value">±{avgUncertainty}</span>
            </div>
          </div>

          <div className="telemetry-foot">
            Higher balance: <strong>{leadingLabel}</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}
