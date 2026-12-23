import { ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { METRIC_META } from '../data/presets';
import { DOCUMENTED_FORMULA_LINES } from '../simulation/engine';

export function AssumptionsPanel() {
  return (
    <section
      id="assumptions"
      className="panel assumptions-panel"
      aria-labelledby="assumptions-heading"
    >
      <div className="assumptions-grid">
        <div className="assumptions-col">
          <div className="assumptions-head">
            <SlidersHorizontal size={16} aria-hidden="true" />
            <h2 id="assumptions-heading" className="assumptions-title">
              Transparent Simulation Formulas
            </h2>
          </div>

          <p className="assumptions-text">
            Every number in Tomorrow Lens is produced deterministically in your browser
            using linear weighted equations bounded to <strong>0–100</strong>. Each preset
            pairs two structural strategy profiles (for example, steady cadence vs burst
            sprint) that remain clearly labeled even when you rename the alternatives.
          </p>

          <dl className="formula-list">
            {DOCUMENTED_FORMULA_LINES.map((item) => (
              <div key={item.metric} className="formula-row">
                <dt>{METRIC_META[item.metric].label}</dt>
                <dd>
                  <code>{item.equation}</code>
                </dd>
              </div>
            ))}
            <div className="formula-row">
              <dt>Composite</dt>
              <dd>
                <code>
                  0.34·Prepared + 0.28·Opportunity + 0.16·(100 − Pressure) + 0.22·Sustain
                </code>
              </dd>
            </div>
            <div className="formula-row">
              <dt>Band (±)</dt>
              <dd>
                <code>clamp(4 + 0.16·Uncertainty + horizonSpread + fragility, 4, 28)</code>
              </dd>
            </div>
          </dl>
        </div>

        <div className="assumptions-col limitations-col">
          <div className="assumptions-head">
            <ShieldAlert size={16} aria-hidden="true" />
            <h3 className="assumptions-title">Assumptions & Limitations</h3>
          </div>

          <ul className="limitations-list">
            <li>
              <strong>Illustrative only:</strong> Scores help visualize tradeoffs and
              relative sensitivity — they are not scientifically validated predictions or
              statistical probabilities.
            </li>
            <li>
              <strong>Simplified world model:</strong> Real outcomes also depend on health,
              mentorship, finances, luck, and shifting goals that four sliders cannot capture.
            </li>
            <li>
              <strong>Local-only privacy:</strong> All calculations and saved scenarios stay
              inside browser <code>localStorage</code> with zero backend or external APIs.
            </li>
            <li>
              <strong>Manual recalculation:</strong> Slider edits update parameter previews
              immediately; clicking <em>Explore Futures</em> commits the recalculated
              timeline and ripple snapshots.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
