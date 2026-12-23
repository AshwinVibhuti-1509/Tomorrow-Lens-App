import { SCENARIO_PRESETS } from '../data/presets';
import { clamp, sanitizeInputs } from './engine';
import type { SavedScenario, SimulationResult } from '../types/simulation';

export const STORAGE_KEY = 'tomorrow-lens.saved-scenarios.v1';
const MAX_SAVED_SCENARIOS = 18;

export interface LoadScenariosResult {
  scenarios: SavedScenario[];
  warning: string | null;
}

const VALID_PRESET_IDS = new Set(SCENARIO_PRESETS.map((p) => p.id));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateSavedScenario(entry: unknown): SavedScenario | null {
  if (!isRecord(entry)) return null;
  if (typeof entry.id !== 'string' || !entry.id.trim()) return null;
  if (typeof entry.name !== 'string' || !entry.name.trim()) return null;
  if (typeof entry.savedAt !== 'string' || Number.isNaN(Date.parse(entry.savedAt))) {
    return null;
  }
  if (!isRecord(entry.inputs) || !isRecord(entry.inputs.params)) return null;

  const presetId =
    typeof entry.presetId === 'string' && VALID_PRESET_IDS.has(entry.presetId)
      ? entry.presetId
      : SCENARIO_PRESETS[0].id;

  const rawInputs = entry.inputs;
  const rawParams = entry.inputs.params;

  const { inputs } = sanitizeInputs({
    presetId,
    decisionTitle: typeof rawInputs.decisionTitle === 'string' ? rawInputs.decisionTitle : '',
    alternativeA: typeof rawInputs.alternativeA === 'string' ? rawInputs.alternativeA : '',
    alternativeB: typeof rawInputs.alternativeB === 'string' ? rawInputs.alternativeB : '',
    params: {
      effort: typeof rawParams.effort === 'number' ? rawParams.effort : NaN,
      consistency: typeof rawParams.consistency === 'number' ? rawParams.consistency : NaN,
      uncertainty: typeof rawParams.uncertainty === 'number' ? rawParams.uncertainty : NaN,
      availableTime:
        typeof rawParams.availableTime === 'number' ? rawParams.availableTime : NaN,
    },
  });

  const rawPreview = isRecord(entry.preview) ? entry.preview : {};
  const preview = {
    compositeA: Math.round(
      clamp(typeof rawPreview.compositeA === 'number' ? rawPreview.compositeA : 50, 0, 100),
    ),
    compositeB: Math.round(
      clamp(typeof rawPreview.compositeB === 'number' ? rawPreview.compositeB : 50, 0, 100),
    ),
    pressureA: Math.round(
      clamp(typeof rawPreview.pressureA === 'number' ? rawPreview.pressureA : 50, 0, 100),
    ),
    pressureB: Math.round(
      clamp(typeof rawPreview.pressureB === 'number' ? rawPreview.pressureB : 50, 0, 100),
    ),
  };

  return {
    id: entry.id.slice(0, 64),
    name: entry.name.trim().slice(0, 80),
    savedAt: entry.savedAt,
    presetId,
    inputs,
    preview,
  };
}

export function loadSavedScenarios(): LoadScenariosResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { scenarios: [], warning: null };

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return {
        scenarios: [],
        warning:
          'Corrupted saved-scenario data was detected in browser storage and safely reset.',
      };
    }

    const valid: SavedScenario[] = [];
    let droppedCount = 0;

    for (const item of parsed) {
      const checked = validateSavedScenario(item);
      if (checked) {
        valid.push(checked);
      } else {
        droppedCount += 1;
      }
    }

    const limited = valid.slice(0, MAX_SAVED_SCENARIOS);
    if (droppedCount > 0) {
      persistSavedScenarios(limited);
      return {
        scenarios: limited,
        warning: `Removed ${droppedCount} unreadable saved ${droppedCount === 1 ? 'entry' : 'entries'} from browser storage.`,
      };
    }

    return { scenarios: limited, warning: null };
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage unavailable (private mode or blocked quota)
    }
    return {
      scenarios: [],
      warning:
        'Saved scenarios in local storage could not be read and were safely reset.',
    };
  }
}

export function persistSavedScenarios(scenarios: SavedScenario[]): boolean {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(scenarios.slice(0, MAX_SAVED_SCENARIOS)),
    );
    return true;
  } catch {
    return false;
  }
}

export function createSavedScenarioFromResult(
  result: SimulationResult,
  customName?: string,
): SavedScenario {
  const uniqueSuffix = Math.random().toString(36).slice(2, 7);
  const name = (customName ?? result.inputs.decisionTitle).trim().slice(0, 80);

  return {
    id: `tl-${Date.now()}-${uniqueSuffix}`,
    name: name || result.inputs.decisionTitle,
    savedAt: new Date().toISOString(),
    presetId: result.inputs.presetId,
    inputs: {
      ...result.inputs,
      params: { ...result.inputs.params },
    },
    preview: {
      compositeA: result.pathA.compositeScore,
      compositeB: result.pathB.compositeScore,
      pressureA: result.pathA.metrics.timePressure,
      pressureB: result.pathB.metrics.timePressure,
    },
  };
}
