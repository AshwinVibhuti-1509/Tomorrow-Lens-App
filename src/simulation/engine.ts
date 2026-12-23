import {
  FALLBACK_LABELS,
  PARAMETER_META,
  RIPPLE_DRIVER_META,
  getPresetById,
} from '../data/presets';
import type {
  ContributingFactor,
  HorizonId,
  MetricKey,
  MetricWeights,
  OutcomeMetrics,
  ParameterKey,
  PathId,
  PathSimulationResult,
  RippleDriverKey,
  RippleSensitivityRow,
  SimulationInputs,
  SimulationParams,
  SimulationResult,
  StrategyProfile,
  TimelineNode,
} from '../types/simulation';

const HORIZON_ORDER: HorizonId[] = ['short', 'medium', 'long'];
const HORIZON_LABELS: Record<HorizonId, string> = {
  short: 'Short-Term',
  medium: 'Medium-Term',
  long: 'Long-Term',
};

const PARAM_KEYS: ParameterKey[] = [
  'effort',
  'consistency',
  'uncertainty',
  'availableTime',
];

const RIPPLE_DRIVERS: RippleDriverKey[] = [
  'effort',
  'consistency',
  'availableTime',
];

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function roundInt(value: number): number {
  return Math.round(clamp(value, 0, 100));
}

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function sanitizeNumber(
  value: unknown,
  fallback: number,
  min = 0,
  max = 100,
): { value: number; corrected: boolean } {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return { value: clamp(fallback, min, max), corrected: true };
  }
  const clamped = clamp(value, min, max);
  return { value: Math.round(clamped), corrected: clamped !== value };
}

export function sanitizeInputs(raw: SimulationInputs): {
  inputs: SimulationInputs;
  notices: string[];
} {
  const preset = getPresetById(raw.presetId);
  const notices: string[] = [];

  const titleTrimmed = raw.decisionTitle.trim().slice(0, 96);
  const altATrimmed = raw.alternativeA.trim().slice(0, 52);
  const altBTrimmed = raw.alternativeB.trim().slice(0, 52);

  if (!titleTrimmed) {
    notices.push(`Decision title was empty; restored "${FALLBACK_LABELS.decisionTitle}".`);
  }
  if (!altATrimmed) {
    notices.push(`Alternative A was empty; restored "${FALLBACK_LABELS.alternativeA}".`);
  }
  if (!altBTrimmed) {
    notices.push(`Alternative B was empty; restored "${FALLBACK_LABELS.alternativeB}".`);
  }

  const e = sanitizeNumber(raw.params.effort, preset.defaultParams.effort);
  const c = sanitizeNumber(raw.params.consistency, preset.defaultParams.consistency);
  const u = sanitizeNumber(raw.params.uncertainty, preset.defaultParams.uncertainty);
  const t = sanitizeNumber(raw.params.availableTime, preset.defaultParams.availableTime);

  if (e.corrected || c.corrected || u.corrected || t.corrected) {
    notices.push('Out-of-range or invalid parameter values were clamped to 0–100.');
  }

  return {
    inputs: {
      presetId: preset.id,
      decisionTitle: titleTrimmed || FALLBACK_LABELS.decisionTitle,
      alternativeA: altATrimmed || FALLBACK_LABELS.alternativeA,
      alternativeB: altBTrimmed || FALLBACK_LABELS.alternativeB,
      params: {
        effort: e.value,
        consistency: c.value,
        uncertainty: u.value,
        availableTime: t.value,
      },
    },
    notices,
  };
}

/**
 * Evaluates one metric formula without clamping to 0-100 so
 * callers can compute exact raw sensitivity or clamp consistently.
 */
function evaluateRawMetric(weights: MetricWeights, params: SimulationParams): number {
  let score =
    weights.base +
    weights.effort * params.effort +
    weights.consistency * params.consistency +
    weights.availableTime * params.availableTime +
    weights.uncertainty * params.uncertainty;

  if (
    typeof weights.effortKnee === 'number' &&
    typeof weights.effortKneeSlope === 'number' &&
    params.effort > weights.effortKnee
  ) {
    score -= (params.effort - weights.effortKnee) * weights.effortKneeSlope;
  }

  return score;
}

export function calculateBaseMetrics(
  profile: StrategyProfile,
  params: SimulationParams,
): OutcomeMetrics {
  return {
    preparedness: roundInt(evaluateRawMetric(profile.weights.preparedness, params)),
    opportunity: roundInt(evaluateRawMetric(profile.weights.opportunity, params)),
    timePressure: roundInt(evaluateRawMetric(profile.weights.timePressure, params)),
    sustainability: roundInt(evaluateRawMetric(profile.weights.sustainability, params)),
  };
}

/**
 * Weighted balance score for visual branch height & comparison summaries.
 * Time pressure contributes inversely because lower pressure is calmer.
 */
export function calculateCompositeScore(metrics: OutcomeMetrics): number {
  const calmScore = 100 - metrics.timePressure;
  return roundInt(
    metrics.preparedness * 0.34 +
      metrics.opportunity * 0.28 +
      calmScore * 0.16 +
      metrics.sustainability * 0.22,
  );
}

/**
 * Computes transparent ± uncertainty band in documented range [4, 28].
 */
export function calculateUncertaintyBand(
  uncertainty: number,
  horizonSpread: number,
  fragilityBonus: number,
): number {
  return Math.round(clamp(4 + 0.16 * uncertainty + horizonSpread + fragilityBonus, 4, 28));
}

function buildContributingFactors(
  profile: StrategyProfile,
  params: SimulationParams,
  horizonShiftScale: number,
): ContributingFactor[] {
  return PARAM_KEYS.map((key) => {
    const val = params[key];
    // Centered relative to neutral midpoint (50) for transparent positive/negative signal.
    const centered = val - 50;
    const prepSlope = profile.weights.preparedness[key];
    const oppSlope = profile.weights.opportunity[key];
    const pressureSlope = -profile.weights.timePressure[key]; // invert: calmer is positive
    const sustainSlope = profile.weights.sustainability[key];

    let compositeSlope =
      prepSlope * 0.34 + oppSlope * 0.28 + pressureSlope * 0.16 + sustainSlope * 0.22;

    let fatiguePenalty = 0;
    if (
      key === 'effort' &&
      typeof profile.weights.sustainability.effortKnee === 'number' &&
      typeof profile.weights.sustainability.effortKneeSlope === 'number' &&
      val > profile.weights.sustainability.effortKnee
    ) {
      fatiguePenalty =
        (val - profile.weights.sustainability.effortKnee) *
        profile.weights.sustainability.effortKneeSlope *
        0.22;
    }

    const impact = roundOneDecimal(centered * compositeSlope * horizonShiftScale - fatiguePenalty);
    const direction: ContributingFactor['direction'] =
      impact > 0.4 ? 'up' : impact < -0.4 ? 'down' : 'neutral';

    return {
      key,
      label: PARAMETER_META[key].label,
      inputValue: val,
      impact,
      direction,
      note: profile.factorNotes[key],
    };
  });
}

function simulatePath(
  pathId: PathId,
  label: string,
  profile: StrategyProfile,
  params: SimulationParams,
  horizonTimeframes: Record<HorizonId, string>,
): PathSimulationResult {
  const baseMetrics = calculateBaseMetrics(profile, params);
  const overallComposite = calculateCompositeScore(baseMetrics);
  const overallUncertaintyBand = calculateUncertaintyBand(
    params.uncertainty,
    4,
    profile.fragilityBonus,
  );

  const horizonScaleMap: Record<HorizonId, number> = {
    short: 0.72,
    medium: 1.0,
    long: 1.24,
  };

  const nodes: TimelineNode[] = HORIZON_ORDER.map((horizon) => {
    const shift = profile.horizons[horizon];
    const nodeMetrics: OutcomeMetrics = {
      preparedness: roundInt(baseMetrics.preparedness + shift.preparedness),
      opportunity: roundInt(baseMetrics.opportunity + shift.opportunity),
      timePressure: roundInt(baseMetrics.timePressure + shift.timePressure),
      sustainability: roundInt(baseMetrics.sustainability + shift.sustainability),
    };
    const compositeScore = calculateCompositeScore(nodeMetrics);
    const uncertaintyBand = calculateUncertaintyBand(
      params.uncertainty,
      shift.uncertaintySpread,
      profile.fragilityBonus,
    );

    return {
      id: `${pathId}-${horizon}`,
      pathId,
      pathLabel: label,
      horizon,
      horizonLabel: HORIZON_LABELS[horizon],
      timeframe: horizonTimeframes[horizon],
      compositeScore,
      metrics: nodeMetrics,
      uncertaintyBand,
      lowerBound: roundInt(compositeScore - uncertaintyBand),
      upperBound: roundInt(compositeScore + uncertaintyBand),
      summary: shift.summary,
      factors: buildContributingFactors(profile, params, horizonScaleMap[horizon]),
    };
  });

  return {
    pathId,
    label,
    archetype: profile.archetype,
    archetypeLabel: profile.shortLabel,
    archetypeDescription: profile.description,
    metrics: baseMetrics,
    compositeScore: overallComposite,
    overallUncertaintyBand,
    nodes,
  };
}

function subtractMetrics(next: OutcomeMetrics, base: OutcomeMetrics): OutcomeMetrics {
  return {
    preparedness: roundOneDecimal(next.preparedness - base.preparedness),
    opportunity: roundOneDecimal(next.opportunity - base.opportunity),
    timePressure: roundOneDecimal(next.timePressure - base.timePressure),
    sustainability: roundOneDecimal(next.sustainability - base.sustainability),
  };
}

function computeRawMetricsUnrounded(
  profile: StrategyProfile,
  params: SimulationParams,
): OutcomeMetrics {
  return {
    preparedness: clamp(evaluateRawMetric(profile.weights.preparedness, params), 0, 100),
    opportunity: clamp(evaluateRawMetric(profile.weights.opportunity, params), 0, 100),
    timePressure: clamp(evaluateRawMetric(profile.weights.timePressure, params), 0, 100),
    sustainability: clamp(evaluateRawMetric(profile.weights.sustainability, params), 0, 100),
  };
}

function buildRippleExplanation(
  driver: RippleDriverKey,
  effectiveDelta: number,
  deltasA: OutcomeMetrics,
  deltasB: OutcomeMetrics,
  labelA: string,
  labelB: string,
): string {
  const dirLabel = effectiveDelta >= 0 ? `+${effectiveDelta}` : `${effectiveDelta}`;
  const fmt = (n: number) => (n > 0 ? `+${n}` : `${n}`);

  if (driver === 'effort') {
    const fatigueNote =
      deltasA.sustainability < 0 || deltasB.sustainability < 0
        ? 'Past its fatigue threshold, sustainability dips as strain rises.'
        : 'Sustainability remains stable at this effort level.';
    return `A ${dirLabel} shift in Effort moves preparedness ${fmt(deltasA.preparedness)} on ${labelA} vs ${fmt(deltasB.preparedness)} on ${labelB}. ${fatigueNote}`;
  }

  if (driver === 'consistency') {
    return `A ${dirLabel} shift in Consistency moves preparedness ${fmt(deltasA.preparedness)} and time pressure ${fmt(deltasA.timePressure)} on ${labelA}, compared with ${fmt(deltasB.preparedness)} and ${fmt(deltasB.timePressure)} on ${labelB}.`;
  }

  return `A ${dirLabel} shift in Available Time moves time pressure ${fmt(deltasA.timePressure)} on ${labelA} vs ${fmt(deltasB.timePressure)} on ${labelB}, expanding buffer for surprises and polish.`;
}

function calculateRippleRows(
  profileA: StrategyProfile,
  profileB: StrategyProfile,
  labelA: string,
  labelB: string,
  params: SimulationParams,
): RippleSensitivityRow[] {
  const probeStep = 10;
  const baseA = computeRawMetricsUnrounded(profileA, params);
  const baseB = computeRawMetricsUnrounded(profileB, params);

  return RIPPLE_DRIVERS.map((driver) => {
    const currentValue = params[driver];
    // Probe +10 when room exists; probe -10 when near ceiling (and flip sign so users always see per +10 direction or exact probe)
    const canStepUp = currentValue + probeStep <= 100;
    const effectiveDelta = canStepUp ? probeStep : -probeStep;
    const probedParams: SimulationParams = {
      ...params,
      [driver]: clamp(currentValue + effectiveDelta, 0, 100),
    };

    const nextA = computeRawMetricsUnrounded(profileA, probedParams);
    const nextB = computeRawMetricsUnrounded(profileB, probedParams);

    const deltasA = subtractMetrics(nextA, baseA);
    const deltasB = subtractMetrics(nextB, baseB);

    const compDeltaA =
      calculateCompositeScore(nextA) - calculateCompositeScore(baseA);
    const compDeltaB =
      calculateCompositeScore(nextB) - calculateCompositeScore(baseB);
    const avgMagnitude = (Math.abs(compDeltaA) + Math.abs(compDeltaB)) / 2;

    // Distinct horizon ripple weights communicate delayed compounding vs immediate strain
    const horizonImpact: Record<HorizonId, number> =
      driver === 'effort'
        ? {
            short: roundOneDecimal(avgMagnitude * 1.15),
            medium: roundOneDecimal(avgMagnitude * 0.9),
            long: roundOneDecimal(avgMagnitude * 0.65),
          }
        : driver === 'consistency'
          ? {
              short: roundOneDecimal(avgMagnitude * 0.55),
              medium: roundOneDecimal(avgMagnitude * 1.0),
              long: roundOneDecimal(avgMagnitude * 1.35),
            }
          : {
              short: roundOneDecimal(avgMagnitude * 1.05),
              medium: roundOneDecimal(avgMagnitude * 0.95),
              long: roundOneDecimal(avgMagnitude * 0.8),
            };

    return {
      driver,
      label: RIPPLE_DRIVER_META[driver].label,
      probeStep,
      currentValue,
      effectiveDelta,
      deltasA,
      deltasB,
      horizonImpact,
      explanation: buildRippleExplanation(
        driver,
        effectiveDelta,
        deltasA,
        deltasB,
        labelA,
        labelB,
      ),
    };
  });
}

export function runSimulation(
  rawInputs: SimulationInputs,
  runNumber: number,
): SimulationResult {
  const { inputs, notices } = sanitizeInputs(rawInputs);
  const preset = getPresetById(inputs.presetId);

  const pathA = simulatePath(
    'A',
    inputs.alternativeA,
    preset.profileA,
    inputs.params,
    preset.horizonTimeframes,
  );
  const pathB = simulatePath(
    'B',
    inputs.alternativeB,
    preset.profileB,
    inputs.params,
    preset.horizonTimeframes,
  );

  const metricDeltas: OutcomeMetrics = {
    preparedness: pathA.metrics.preparedness - pathB.metrics.preparedness,
    opportunity: pathA.metrics.opportunity - pathB.metrics.opportunity,
    timePressure: pathA.metrics.timePressure - pathB.metrics.timePressure,
    sustainability: pathA.metrics.sustainability - pathB.metrics.sustainability,
  };

  const compositeDelta = pathA.compositeScore - pathB.compositeScore;

  const rippleRows = calculateRippleRows(
    preset.profileA,
    preset.profileB,
    inputs.alternativeA,
    inputs.alternativeB,
    inputs.params,
  );

  return {
    runNumber,
    timestamp: new Date().toISOString(),
    inputs,
    sanitizationNotices: notices,
    horizonTimeframes: preset.horizonTimeframes,
    pathA,
    pathB,
    metricDeltas,
    compositeDelta,
    rippleRows,
  };
}

export function createInputsFromPreset(presetId: string): SimulationInputs {
  const preset = getPresetById(presetId);
  return {
    presetId: preset.id,
    decisionTitle: preset.decisionTitle,
    alternativeA: preset.alternativeA,
    alternativeB: preset.alternativeB,
    params: { ...preset.defaultParams },
  };
}

export function inputsEqual(a: SimulationInputs, b: SimulationInputs): boolean {
  return (
    a.presetId === b.presetId &&
    a.decisionTitle === b.decisionTitle &&
    a.alternativeA === b.alternativeA &&
    a.alternativeB === b.alternativeB &&
    a.params.effort === b.params.effort &&
    a.params.consistency === b.params.consistency &&
    a.params.uncertainty === b.params.uncertainty &&
    a.params.availableTime === b.params.availableTime
  );
}

export function formatSigned(value: number): string {
  if (Math.abs(value) < 0.05) return '0';
  const rounded = Number.isInteger(value) ? value : roundOneDecimal(value);
  return rounded > 0 ? `+${rounded}` : `${rounded}`;
}

export const DOCUMENTED_FORMULA_LINES: Array<{
  metric: MetricKey;
  equation: string;
}> = [
  {
    metric: 'preparedness',
    equation: 'clamp(base + wE·Effort + wC·Consistency + wT·Time − wU·Uncertainty, 0, 100)',
  },
  {
    metric: 'opportunity',
    equation: 'clamp(base + wE·Effort + wC·Consistency + wT·Time − wU·Uncertainty, 0, 100)',
  },
  {
    metric: 'timePressure',
    equation: 'clamp(base + wE·Effort − wC·Consistency − wT·Time + wU·Uncertainty, 0, 100)',
  },
  {
    metric: 'sustainability',
    equation: 'clamp(base + wE·Effort + wC·Consistency + wT·Time − wU·Uncertainty − fatigue(Effort), 0, 100)',
  },
];
