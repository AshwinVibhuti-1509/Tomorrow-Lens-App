export type PathId = 'A' | 'B';

export type HorizonId = 'short' | 'medium' | 'long';

export type MetricKey =
  | 'preparedness'
  | 'opportunity'
  | 'timePressure'
  | 'sustainability';

export type RippleDriverKey = 'effort' | 'consistency' | 'availableTime';

export type ParameterKey =
  | 'effort'
  | 'consistency'
  | 'uncertainty'
  | 'availableTime';

export type StrategyArchetype =
  | 'steady'
  | 'burst'
  | 'compound'
  | 'defer'
  | 'frontload'
  | 'backload';

export interface SimulationParams {
  effort: number;
  consistency: number;
  uncertainty: number;
  availableTime: number;
}

export interface MetricWeights {
  base: number;
  effort: number;
  consistency: number;
  availableTime: number;
  uncertainty: number;
  /** Optional fatigue threshold where extra effort lowers sustainability */
  effortKnee?: number;
  /** Optional penalty slope applied per effort point above effortKnee */
  effortKneeSlope?: number;
}

export interface HorizonShift {
  preparedness: number;
  opportunity: number;
  timePressure: number;
  sustainability: number;
  /** Multiplier for uncertainty spread at this horizon */
  uncertaintySpread: number;
  summary: string;
}

export interface StrategyProfile {
  archetype: StrategyArchetype;
  shortLabel: string;
  description: string;
  fragilityBonus: number;
  weights: Record<MetricKey, MetricWeights>;
  horizons: Record<HorizonId, HorizonShift>;
  factorNotes: Record<ParameterKey, string>;
}

export interface ScenarioPreset {
  id: string;
  label: string;
  category: string;
  decisionTitle: string;
  alternativeA: string;
  alternativeB: string;
  contextNote: string;
  defaultParams: SimulationParams;
  horizonTimeframes: Record<HorizonId, string>;
  profileA: StrategyProfile;
  profileB: StrategyProfile;
}

export interface SimulationInputs {
  presetId: string;
  decisionTitle: string;
  alternativeA: string;
  alternativeB: string;
  params: SimulationParams;
}

export interface OutcomeMetrics {
  preparedness: number;
  opportunity: number;
  timePressure: number;
  sustainability: number;
}

export interface ContributingFactor {
  key: ParameterKey;
  label: string;
  inputValue: number;
  impact: number;
  direction: 'up' | 'down' | 'neutral';
  note: string;
}

export interface TimelineNode {
  id: string;
  pathId: PathId;
  pathLabel: string;
  horizon: HorizonId;
  horizonLabel: string;
  timeframe: string;
  compositeScore: number;
  metrics: OutcomeMetrics;
  uncertaintyBand: number;
  lowerBound: number;
  upperBound: number;
  summary: string;
  factors: ContributingFactor[];
}

export interface PathSimulationResult {
  pathId: PathId;
  label: string;
  archetype: StrategyArchetype;
  archetypeLabel: string;
  archetypeDescription: string;
  metrics: OutcomeMetrics;
  compositeScore: number;
  overallUncertaintyBand: number;
  nodes: TimelineNode[];
}

export interface RippleSensitivityRow {
  driver: RippleDriverKey;
  label: string;
  probeStep: number;
  currentValue: number;
  effectiveDelta: number;
  deltasA: OutcomeMetrics;
  deltasB: OutcomeMetrics;
  horizonImpact: Record<HorizonId, number>;
  explanation: string;
}

export interface SimulationResult {
  runNumber: number;
  timestamp: string;
  inputs: SimulationInputs;
  sanitizationNotices: string[];
  horizonTimeframes: Record<HorizonId, string>;
  pathA: PathSimulationResult;
  pathB: PathSimulationResult;
  metricDeltas: OutcomeMetrics;
  compositeDelta: number;
  rippleRows: RippleSensitivityRow[];
}

export interface SavedScenario {
  id: string;
  name: string;
  savedAt: string;
  presetId: string;
  inputs: SimulationInputs;
  preview: {
    compositeA: number;
    compositeB: number;
    pressureA: number;
    pressureB: number;
  };
}
