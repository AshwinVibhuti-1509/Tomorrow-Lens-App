import { ArrowDownRight, ArrowUpRight, Minus, Sparkles } from 'lucide-react';
import { METRIC_META } from '../data/presets';
import { formatSigned } from '../simulation/engine';
import type {
  MetricKey,
  SimulationResult,
  TimelineNode,
} from '../types/simulation';

interface BranchingTimelineProps {
  result: SimulationResult;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  hasPendingChanges: boolean;
}

const SVG_WIDTH = 820;
const SVG_HEIGHT = 336;
const ORIGIN_X = 88;
const ORIGIN_Y = 172;
const HORIZON_X: Record<TimelineNode['horizon'], number> = {
  short: 292,
  medium: 512,
  long: 730,
};
const CHART_TOP = 58;
const CHART_BOTTOM = 282;

const METRIC_KEYS: MetricKey[] = [
  'preparedness',
  'opportunity',
  'timePressure',
  'sustainability',
];

function scoreToY(score: number): number {
  const clamped = Math.min(100, Math.max(0, score));
  return CHART_BOTTOM - (clamped / 100) * (CHART_BOTTOM - CHART_TOP);
}

function buildCurvePath(
  points: Array<{ x: number; y: number }>,
): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const cpOffset = (curr.x - prev.x) * 0.48;
    d += ` C ${prev.x + cpOffset} ${prev.y}, ${curr.x - cpOffset} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  return d;
}

/**
 * Separates node centers subtly when two scores happen to land within 5 points
 * so both interactive targets remain crisp and independently clickable.
 */
function computeNodeCoordinates(result: SimulationResult) {
  const coordsA: Record<TimelineNode['horizon'], { x: number; y: number }> = {
    short: { x: HORIZON_X.short, y: 0 },
    medium: { x: HORIZON_X.medium, y: 0 },
    long: { x: HORIZON_X.long, y: 0 },
  };
  const coordsB: Record<TimelineNode['horizon'], { x: number; y: number }> = {
    short: { x: HORIZON_X.short, y: 0 },
    medium: { x: HORIZON_X.medium, y: 0 },
    long: { x: HORIZON_X.long, y: 0 },
  };

  result.pathA.nodes.forEach((nodeA, index) => {
    const nodeB = result.pathB.nodes[index];
    let yA = scoreToY(nodeA.compositeScore);
    let yB = scoreToY(nodeB.compositeScore);

    const minSeparation = 36;
    const diff = yA - yB;
    if (Math.abs(diff) < minSeparation) {
      const push = (minSeparation - Math.abs(diff)) / 2;
      if (diff <= 0) {
        yA = Math.max(CHART_TOP, yA - push);
        yB = Math.min(CHART_BOTTOM, yB + push);
      } else {
        yA = Math.min(CHART_BOTTOM, yA + push);
        yB = Math.max(CHART_TOP, yB - push);
      }
    }

    coordsA[nodeA.horizon] = { x: HORIZON_X[nodeA.horizon], y: yA };
    coordsB[nodeB.horizon] = { x: HORIZON_X[nodeB.horizon], y: yB };
  });

  return { coordsA, coordsB };
}

export function BranchingTimeline({
  result,
  selectedNodeId,
  onSelectNode,
  hasPendingChanges,
}: BranchingTimelineProps) {
  const allNodes = [...result.pathA.nodes, ...result.pathB.nodes];
  const selectedNode =
    allNodes.find((node) => node.id === selectedNodeId) ?? result.pathA.nodes[1];

  const { coordsA, coordsB } = computeNodeCoordinates(result);

  const pathPointsA = [
    { x: ORIGIN_X, y: ORIGIN_Y },
    ...result.pathA.nodes.map((node) => coordsA[node.horizon]),
  ];
  const pathPointsB = [
    { x: ORIGIN_X, y: ORIGIN_Y },
    ...result.pathB.nodes.map((node) => coordsB[node.horizon]),
  ];

  const curveA = buildCurvePath(pathPointsA);
  const curveB = buildCurvePath(pathPointsB);

  const handleNodeKeyDown = (
    event: React.KeyboardEvent<SVGGElement>,
    nodeId: string,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectNode(nodeId);
    }
  };

  const yTicks = [20, 50, 80];

  return (
    <section
      id="timeline"
      className="panel timeline-panel"
      aria-labelledby="timeline-heading"
    >
      <div className="panel-header timeline-head">
        <div>
          <span className="section-kicker">02 · Interactive Branching Timeline</span>
          <h2 id="timeline-heading" className="panel-title">
            {result.inputs.decisionTitle}
          </h2>
        </div>

        <div className="branch-legend" aria-label="Branch legend">
          <span className="legend-item">
            <span className="swatch swatch-a" aria-hidden="true" />
            <span className="legend-label">{result.pathA.label}</span>
          </span>
          <span className="legend-item">
            <span className="swatch swatch-b" aria-hidden="true" />
            <span className="legend-label">{result.pathB.label}</span>
          </span>
        </div>
      </div>

      <div className="timeline-meta-bar">
        <span>
          Click any horizon node to inspect score drivers and uncertainty spread.
        </span>
        <span className="meta-mono">
          {hasPendingChanges
            ? `Showing Run #${result.runNumber} (press Explore Futures to refresh)`
            : `Run #${result.runNumber} · Halo width = ±uncertainty band`}
        </span>
      </div>

      <div className="timeline-canvas-wrap">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="timeline-svg"
          role="img"
          aria-label={`Branching timeline comparing ${result.pathA.label} and ${result.pathB.label} across short-term, medium-term, and long-term outcomes.`}
        >
          {/* Reference horizontal lines */}
          {yTicks.map((tick) => {
            const y = scoreToY(tick);
            return (
              <g key={tick} className="axis-grid-group">
                <line
                  x1={ORIGIN_X}
                  y1={y}
                  x2={SVG_WIDTH - 36}
                  y2={y}
                  className="timeline-grid-line"
                />
                <text x={ORIGIN_X - 16} y={y + 4} textAnchor="end" className="timeline-axis-tick">
                  {tick}
                </text>
              </g>
            );
          })}

          <text x={ORIGIN_X - 16} y={70} textAnchor="end" className="timeline-axis-label">
            Balance
          </text>
          <text x={ORIGIN_X - 16} y={83} textAnchor="end" className="timeline-axis-label">
            (0–100)
          </text>

          {/* Vertical horizon guides */}
          {(['short', 'medium', 'long'] as const).map((horizon) => {
            const x = HORIZON_X[horizon];
            const label =
              horizon === 'short'
                ? 'SHORT-TERM'
                : horizon === 'medium'
                  ? 'MEDIUM-TERM'
                  : 'LONG-TERM';
            return (
              <g key={horizon}>
                <line
                  x1={x}
                  y1={42}
                  x2={x}
                  y2={CHART_BOTTOM + 12}
                  className="timeline-horizon-guide"
                />
                <text x={x} y={24} textAnchor="middle" className="timeline-horizon-title">
                  {label}
                </text>
                <text x={x} y={39} textAnchor="middle" className="timeline-horizon-sub">
                  {result.horizonTimeframes[horizon]}
                </text>
              </g>
            );
          })}

          <text x={ORIGIN_X} y={24} textAnchor="middle" className="timeline-horizon-title">
            ORIGIN
          </text>
          <text x={ORIGIN_X} y={39} textAnchor="middle" className="timeline-horizon-sub">
            Today
          </text>

          {/* Branch paths with draw animation tied to runNumber */}
          <g key={`paths-${result.runNumber}`}>
            <path d={curveB} className="branch-curve-glow branch-b-glow" />
            <path d={curveA} className="branch-curve-glow branch-a-glow" />
            <path d={curveB} className="branch-curve branch-b-curve" pathLength={100} />
            <path d={curveA} className="branch-curve branch-a-curve" pathLength={100} />
          </g>

          {/* Decision Origin Node */}
          <g className="origin-node" transform={`translate(${ORIGIN_X}, ${ORIGIN_Y})`}>
            <circle r="24" className="origin-halo" />
            <circle r="15" className="origin-core" />
            <circle r="5" className="origin-center" />
            <text y="38" textAnchor="middle" className="origin-label">
              Choice
            </text>
          </g>

          {/* Path B Horizon Nodes */}
          {result.pathB.nodes.map((node) => {
            const { x, y } = coordsB[node.horizon];
            const isSelected = selectedNode.id === node.id;
            const haloRadius = 21 + node.uncertaintyBand * 0.9;
            return (
              <g
                key={node.id}
                transform={`translate(${x}, ${y})`}
                className={`timeline-node node-b ${isSelected ? 'is-selected' : ''}`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${node.pathLabel}, ${node.horizonLabel} (${node.timeframe}): balance ${node.compositeScore} out of 100, plus or minus ${node.uncertaintyBand}`}
                onClick={() => onSelectNode(node.id)}
                onKeyDown={(e) => handleNodeKeyDown(e, node.id)}
              >
                <circle r={haloRadius} className="node-uncertainty-halo" />
                {isSelected && <circle r="25" className="node-selection-ring" />}
                <circle r="18" className="node-core" />
                <text y="4.5" textAnchor="middle" className="node-score-text">
                  {node.compositeScore}
                </text>
                <g transform="translate(0, 29)">
                  <rect
                    x="-26"
                    y="-8"
                    width="52"
                    height="15"
                    rx="7.5"
                    className="node-band-pill"
                  />
                  <text y="2.5" textAnchor="middle" className="node-band-text">
                    ±{node.uncertaintyBand}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Path A Horizon Nodes */}
          {result.pathA.nodes.map((node) => {
            const { x, y } = coordsA[node.horizon];
            const isSelected = selectedNode.id === node.id;
            const haloRadius = 21 + node.uncertaintyBand * 0.9;
            return (
              <g
                key={node.id}
                transform={`translate(${x}, ${y})`}
                className={`timeline-node node-a ${isSelected ? 'is-selected' : ''}`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${node.pathLabel}, ${node.horizonLabel} (${node.timeframe}): balance ${node.compositeScore} out of 100, plus or minus ${node.uncertaintyBand}`}
                onClick={() => onSelectNode(node.id)}
                onKeyDown={(e) => handleNodeKeyDown(e, node.id)}
              >
                <circle r={haloRadius} className="node-uncertainty-halo" />
                {isSelected && <circle r="25" className="node-selection-ring" />}
                <circle r="18" className="node-core" />
                <text y="4.5" textAnchor="middle" className="node-score-text">
                  {node.compositeScore}
                </text>
                <g transform="translate(0, -30)">
                  <rect
                    x="-26"
                    y="-8"
                    width="52"
                    height="15"
                    rx="7.5"
                    className="node-band-pill"
                  />
                  <text y="2.5" textAnchor="middle" className="node-band-text">
                    ±{node.uncertaintyBand}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected node quick-select strip for effortless mobile / keyboard scanning */}
      <div className="node-quick-strip" role="tablist" aria-label="Select timeline node">
        {allNodes.map((node) => {
          const isSelected = node.id === selectedNode.id;
          return (
            <button
              key={node.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`node-chip ${node.pathId === 'A' ? 'chip-a' : 'chip-b'} ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onSelectNode(node.id)}
            >
              <span className="chip-dot" aria-hidden="true" />
              <span>
                {node.pathId} · {node.horizonLabel.replace('-Term', '')}
              </span>
              <strong>{node.compositeScore}</strong>
            </button>
          );
        })}
      </div>

      {/* Node Inspector */}
      <div
        className={`node-inspector ${selectedNode.pathId === 'A' ? 'inspect-a' : 'inspect-b'}`}
        aria-live="polite"
      >
        <div className="inspector-head">
          <div className="inspector-title-group">
            <span className={`path-pill ${selectedNode.pathId === 'A' ? 'pill-a' : 'pill-b'}`}>
              Path {selectedNode.pathId} · {selectedNode.horizonLabel} ({selectedNode.timeframe})
            </span>
            <h3 className="inspector-title">{selectedNode.pathLabel}</h3>
          </div>

          <div className="inspector-score-box">
            <span className="score-box-label">Illustrative Balance</span>
            <div className="score-box-row">
              <strong>{selectedNode.compositeScore}</strong>
              <span className="score-range">
                /100 · range {selectedNode.lowerBound}–{selectedNode.upperBound} (±
                {selectedNode.uncertaintyBand})
              </span>
            </div>
          </div>
        </div>

        <p className="inspector-summary">{selectedNode.summary}</p>

        <div className="inspector-metrics">
          {METRIC_KEYS.map((key) => {
            const meta = METRIC_META[key];
            const val = selectedNode.metrics[key];
            return (
              <div key={key} className="mini-metric">
                <span className="mini-metric-label">
                  {meta.shortLabel}
                  {key === 'timePressure' ? ' ↓' : ''}
                </span>
                <div className="mini-metric-bar">
                  <div
                    className={`mini-metric-fill ${
                      key === 'timePressure'
                        ? val >= 65
                          ? 'is-strain'
                          : 'is-calm'
                        : selectedNode.pathId === 'A'
                          ? 'fill-a'
                          : 'fill-b'
                    }`}
                    style={{ width: `${val}%` }}
                  />
                </div>
                <strong className="mini-metric-val">{val}</strong>
              </div>
            );
          })}
        </div>

        <div className="factors-block">
          <div className="factors-heading">
            <Sparkles size={13} aria-hidden="true" />
            <span>Contributing Factors (relative to midpoint 50)</span>
          </div>

          <div className="factors-grid">
            {selectedNode.factors.map((factor) => {
              const Icon =
                factor.direction === 'up'
                  ? ArrowUpRight
                  : factor.direction === 'down'
                    ? ArrowDownRight
                    : Minus;
              return (
                <div key={factor.key} className="factor-card">
                  <div className="factor-top">
                    <span className="factor-name">
                      {factor.label} <small>({factor.inputValue}/100)</small>
                    </span>
                    <span className={`factor-impact is-${factor.direction}`}>
                      <Icon size={13} aria-hidden="true" />
                      {formatSigned(factor.impact)}
                    </span>
                  </div>
                  <p className="factor-note">{factor.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
