import { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  BookmarkPlus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { getPresetById } from '../data/presets';
import type { SavedScenario } from '../types/simulation';

interface SavedScenariosBarProps {
  scenarios: SavedScenario[];
  storageWarning: string | null;
  onDismissWarning: () => void;
  onSaveNamed: (name: string) => void;
  onLoadScenario: (scenario: SavedScenario) => void;
  onDeleteScenario: (scenarioId: string) => void;
}

function formatSavedTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Saved locally';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function SavedScenariosBar({
  scenarios,
  storageWarning,
  onDismissWarning,
  onSaveNamed,
  onLoadScenario,
  onDeleteScenario,
}: SavedScenariosBarProps) {
  const [scenarioName, setScenarioName] = useState('');

  const handleSaveSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSaveNamed(scenarioName);
    setScenarioName('');
  };

  return (
    <section
      id="saved"
      className="panel saved-panel"
      aria-labelledby="saved-heading"
    >
      <div className="panel-header saved-head">
        <div>
          <span className="section-kicker">05 · Local Scenario Archive</span>
          <h2 id="saved-heading" className="panel-title">
            Saved Scenarios
          </h2>
        </div>

        <form className="quick-save-form" onSubmit={handleSaveSubmit}>
          <label htmlFor="save-scenario-name" className="sr-only">
            Custom name for saved scenario
          </label>
          <input
            id="save-scenario-name"
            type="text"
            className="text-input save-name-input"
            value={scenarioName}
            maxLength={80}
            placeholder="Optional label (defaults to title)"
            onChange={(event) => setScenarioName(event.target.value)}
          />
          <button type="submit" className="btn btn-outline btn-sm">
            <BookmarkPlus size={15} aria-hidden="true" />
            <span>Save Current</span>
          </button>
        </form>
      </div>

      {storageWarning && (
        <div className="inline-notice is-caution storage-warning" role="alert">
          <AlertTriangle size={15} aria-hidden="true" />
          <p>{storageWarning}</p>
          <button
            type="button"
            className="icon-btn"
            aria-label="Dismiss storage warning"
            onClick={onDismissWarning}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      )}

      {scenarios.length === 0 ? (
        <div className="empty-archive">
          <Archive size={20} aria-hidden="true" />
          <p>
            No scenarios saved in this browser yet. Tune parameters above and click{' '}
            <strong>Save Scenario</strong> to compare variations later.
          </p>
        </div>
      ) : (
        <div className="saved-grid">
          {scenarios.map((scenario) => {
            const preset = getPresetById(scenario.presetId);
            return (
              <article key={scenario.id} className="saved-card">
                <div className="saved-card-top">
                  <span className="badge badge-neutral">{preset.label}</span>
                  <span className="saved-time">{formatSavedTime(scenario.savedAt)}</span>
                </div>

                <h3 className="saved-card-title">{scenario.name}</h3>
                <p className="saved-card-paths">
                  <span className="swatch swatch-a" aria-hidden="true" />{' '}
                  {scenario.inputs.alternativeA}
                  <span className="saved-vs">vs</span>
                  <span className="swatch swatch-b" aria-hidden="true" />{' '}
                  {scenario.inputs.alternativeB}
                </p>

                <div className="saved-metrics">
                  <span>
                    Balance <strong>A {scenario.preview.compositeA}</strong> /{' '}
                    <strong>B {scenario.preview.compositeB}</strong>
                  </span>
                  <span className="saved-params">
                    E{scenario.inputs.params.effort} · C{scenario.inputs.params.consistency} · U
                    {scenario.inputs.params.uncertainty} · T{scenario.inputs.params.availableTime}
                  </span>
                </div>

                <div className="saved-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-xs"
                    onClick={() => onLoadScenario(scenario)}
                  >
                    <Upload size={13} aria-hidden="true" />
                    <span>Load</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs btn-danger-hover"
                    onClick={() => onDeleteScenario(scenario.id)}
                    aria-label={`Delete saved scenario ${scenario.name}`}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
