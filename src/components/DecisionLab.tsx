import {
  BookmarkPlus,
  BookOpen,
  Clock,
  Compass,
  FolderKanban,
  Info,
  Sparkles,
} from 'lucide-react';
import {
  PARAMETER_META,
  SCENARIO_PRESETS,
  getPresetById,
} from '../data/presets';
import type {
  ParameterKey,
  SimulationInputs,
} from '../types/simulation';

interface DecisionLabProps {
  draft: SimulationInputs;
  hasPendingChanges: boolean;
  sanitizationNotices: string[];
  saveMessage: { type: 'success' | 'error'; text: string } | null;
  onSelectPreset: (presetId: string) => void;
  onChangeText: (
    field: 'decisionTitle' | 'alternativeA' | 'alternativeB',
    value: string,
  ) => void;
  onChangeParam: (key: ParameterKey, value: number) => void;
  onExplore: () => void;
  onSaveScenario: () => void;
}

const PARAM_ORDER: ParameterKey[] = [
  'effort',
  'consistency',
  'uncertainty',
  'availableTime',
];

function getPresetIcon(presetId: string) {
  switch (presetId) {
    case 'exam-prep':
      return <BookOpen size={14} aria-hidden="true" />;
    case 'skill-learning':
      return <Sparkles size={14} aria-hidden="true" />;
    default:
      return <FolderKanban size={14} aria-hidden="true" />;
  }
}

export function DecisionLab({
  draft,
  hasPendingChanges,
  sanitizationNotices,
  saveMessage,
  onSelectPreset,
  onChangeText,
  onChangeParam,
  onExplore,
  onSaveScenario,
}: DecisionLabProps) {
  const activePreset = getPresetById(draft.presetId);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onExplore();
  };

  return (
    <section
      id="laboratory"
      className="panel lab-panel"
      aria-labelledby="lab-heading"
    >
      <div className="panel-header">
        <div>
          <span className="section-kicker">01 · Decision Laboratory</span>
          <h2 id="lab-heading" className="panel-title">
            Configure Decision
          </h2>
        </div>
        {hasPendingChanges ? (
          <span className="badge badge-pending">Pending run</span>
        ) : (
          <span className="badge badge-neutral">{activePreset.category}</span>
        )}
      </div>

      <div className="preset-group" role="group" aria-label="Preset scenarios">
        <span className="field-label">Preset Scenarios</span>
        <div className="preset-grid">
          {SCENARIO_PRESETS.map((preset) => {
            const isActive = preset.id === draft.presetId;
            return (
              <button
                key={preset.id}
                type="button"
                className={`preset-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectPreset(preset.id)}
                aria-pressed={isActive}
              >
                {getPresetIcon(preset.id)}
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
        <p className="field-hint">{activePreset.contextNote}</p>
      </div>

      <form className="lab-form" onSubmit={handleSubmit} noValidate>
        <div className="field-block">
          <label htmlFor="decision-title-input" className="field-label">
            Decision Title
          </label>
          <input
            id="decision-title-input"
            type="text"
            className="text-input"
            value={draft.decisionTitle}
            maxLength={96}
            placeholder="Describe the decision you are weighing..."
            onChange={(event) => onChangeText('decisionTitle', event.target.value)}
          />
        </div>

        <div className="alt-grid">
          <div className="field-block">
            <label htmlFor="alt-a-input" className="field-label with-swatch">
              <span className="swatch swatch-a" aria-hidden="true" />
              Alternative A
            </label>
            <input
              id="alt-a-input"
              type="text"
              className="text-input input-a"
              value={draft.alternativeA}
              maxLength={52}
              placeholder="Path A label"
              onChange={(event) => onChangeText('alternativeA', event.target.value)}
            />
            <span className="archetype-tag tag-a">
              {activePreset.profileA.shortLabel}
            </span>
          </div>

          <div className="field-block">
            <label htmlFor="alt-b-input" className="field-label with-swatch">
              <span className="swatch swatch-b" aria-hidden="true" />
              Alternative B
            </label>
            <input
              id="alt-b-input"
              type="text"
              className="text-input input-b"
              value={draft.alternativeB}
              maxLength={52}
              placeholder="Path B label"
              onChange={(event) => onChangeText('alternativeB', event.target.value)}
            />
            <span className="archetype-tag tag-b">
              {activePreset.profileB.shortLabel}
            </span>
          </div>
        </div>

        <div className="sliders-section">
          <div className="sliders-head">
            <span className="field-label">Simulation Parameters</span>
            <span className="sliders-scale">Scale 0–100</span>
          </div>

          {PARAM_ORDER.map((key) => {
            const meta = PARAMETER_META[key];
            const val = draft.params[key];
            return (
              <div key={key} className="slider-row">
                <div className="slider-label-row">
                  <label htmlFor={`param-${key}`} className="slider-label">
                    {key === 'availableTime' && (
                      <Clock size={13} aria-hidden="true" className="inline-icon" />
                    )}
                    {meta.label}
                  </label>
                  <output htmlFor={`param-${key}`} className="slider-value">
                    {val}
                    <span>{meta.unitLabel}</span>
                  </output>
                </div>

                <input
                  id={`param-${key}`}
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={val}
                  className={`range-input range-${key}`}
                  style={{ '--range-fill': `${val}%` } as React.CSSProperties}
                  onChange={(event) => onChangeParam(key, Number(event.target.value))}
                  aria-describedby={`param-${key}-hint`}
                />

                <div id={`param-${key}-hint`} className="slider-hints">
                  <span>{meta.lowHint}</span>
                  <span>{meta.highHint}</span>
                </div>
              </div>
            );
          })}
        </div>

        {sanitizationNotices.length > 0 && (
          <div className="inline-notice is-caution" role="status">
            <Info size={14} aria-hidden="true" />
            <div>
              {sanitizationNotices.map((notice) => (
                <p key={notice}>{notice}</p>
              ))}
            </div>
          </div>
        )}

        <div className="lab-actions">
          <button
            type="submit"
            className={`btn btn-primary btn-explore ${hasPendingChanges ? 'is-pulsing' : ''}`}
          >
            <Compass size={16} aria-hidden="true" />
            <span>Explore Futures</span>
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={onSaveScenario}
          >
            <BookmarkPlus size={15} aria-hidden="true" />
            <span>Save Scenario</span>
          </button>
        </div>

        {saveMessage && (
          <p
            className={`inline-feedback ${saveMessage.type === 'error' ? 'is-error' : 'is-success'}`}
            role="status"
            aria-live="polite"
          >
            {saveMessage.text}
          </p>
        )}
      </form>
    </section>
  );
}
