import { useEffect, useMemo, useRef, useState } from 'react';
import { AssumptionsPanel } from './components/AssumptionsPanel';
import { BranchingTimeline } from './components/BranchingTimeline';
import { DecisionLab } from './components/DecisionLab';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { OutcomeComparison } from './components/OutcomeComparison';
import { ResetConfirmDialog } from './components/ResetConfirmDialog';
import { RippleEffectEngine } from './components/RippleEffectEngine';
import { SavedScenariosBar } from './components/SavedScenariosBar';
import { DEFAULT_PRESET_ID } from './data/presets';
import {
  createInputsFromPreset,
  inputsEqual,
  runSimulation,
} from './simulation/engine';
import {
  createSavedScenarioFromResult,
  loadSavedScenarios,
  persistSavedScenarios,
} from './simulation/storage';
import type {
  ParameterKey,
  SavedScenario,
  SimulationInputs,
  SimulationResult,
} from './types/simulation';

function createInitialState(): {
  draft: SimulationInputs;
  result: SimulationResult;
} {
  const initialInputs = createInputsFromPreset(DEFAULT_PRESET_ID);
  return {
    draft: initialInputs,
    result: runSimulation(initialInputs, 1),
  };
}

export default function App() {
  const initial = useMemo(() => createInitialState(), []);
  const [draft, setDraft] = useState<SimulationInputs>(initial.draft);
  const [result, setResult] = useState<SimulationResult>(initial.result);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('A-medium');
  const [announcement, setAnnouncement] = useState<string>('');

  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([]);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState<boolean>(false);

  const feedbackTimerRef = useRef<number | null>(null);
  const resetButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const loaded = loadSavedScenarios();
    setSavedScenarios(loaded.scenarios);
    setStorageWarning(loaded.warning);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const hasPendingChanges = useMemo(
    () => !inputsEqual(draft, result.inputs),
    [draft, result.inputs],
  );

  const flashSaveMessage = (type: 'success' | 'error', text: string) => {
    setSaveMessage({ type, text });
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setSaveMessage(null);
    }, 4000);
  };

  const handleSelectPreset = (presetId: string) => {
    const nextInputs = createInputsFromPreset(presetId);
    const nextResult = runSimulation(nextInputs, result.runNumber + 1);
    setDraft(nextResult.inputs);
    setResult(nextResult);
    setSelectedNodeId('A-medium');
    setSaveMessage(null);
    setAnnouncement(
      `Loaded preset ${nextResult.inputs.decisionTitle}. Simulation run ${nextResult.runNumber} complete.`,
    );
  };

  const handleChangeText = (
    field: 'decisionTitle' | 'alternativeA' | 'alternativeB',
    value: string,
  ) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleChangeParam = (key: ParameterKey, value: number) => {
    const safeValue = Number.isFinite(value)
      ? Math.min(100, Math.max(0, Math.round(value)))
      : 50;
    setDraft((prev) => ({
      ...prev,
      params: {
        ...prev.params,
        [key]: safeValue,
      },
    }));
  };

  const handleExplore = () => {
    const nextResult = runSimulation(draft, result.runNumber + 1);
    setDraft(nextResult.inputs);
    setResult(nextResult);
    setAnnouncement(
      `Simulation run ${nextResult.runNumber} updated: ${nextResult.pathA.label} balance ${nextResult.pathA.compositeScore}, ${nextResult.pathB.label} balance ${nextResult.pathB.compositeScore}.`,
    );
  };

  const handleSaveCurrent = (customName?: string) => {
    // Run against latest draft so saved snapshots always match what the user tuned.
    const snapshotResult = hasPendingChanges
      ? runSimulation(draft, result.runNumber + 1)
      : result;

    if (hasPendingChanges) {
      setDraft(snapshotResult.inputs);
      setResult(snapshotResult);
    }

    const entry = createSavedScenarioFromResult(snapshotResult, customName);
    const updated = [entry, ...savedScenarios].slice(0, 18);
    const ok = persistSavedScenarios(updated);

    if (!ok) {
      flashSaveMessage(
        'error',
        'Could not save to browser storage (quota or privacy restriction).',
      );
      return;
    }

    setSavedScenarios(updated);
    flashSaveMessage('success', `Saved "${entry.name}" locally in this browser.`);
    setAnnouncement(`Saved scenario ${entry.name}.`);
  };

  const handleLoadScenario = (scenario: SavedScenario) => {
    const nextResult = runSimulation(scenario.inputs, result.runNumber + 1);
    setDraft(nextResult.inputs);
    setResult(nextResult);
    setSelectedNodeId('A-medium');
    flashSaveMessage('success', `Loaded "${scenario.name}".`);
    setAnnouncement(`Loaded saved scenario ${scenario.name}.`);
    document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteScenario = (scenarioId: string) => {
    const target = savedScenarios.find((s) => s.id === scenarioId);
    const updated = savedScenarios.filter((s) => s.id !== scenarioId);
    const ok = persistSavedScenarios(updated);
    setSavedScenarios(updated);
    if (!ok) {
      flashSaveMessage('error', 'Updated in view, but browser storage could not be updated.');
    } else if (target) {
      flashSaveMessage('success', `Deleted "${target.name}".`);
    }
  };

  const handleRequestReset = () => {
    setIsResetDialogOpen(true);
  };

  const handleCancelReset = () => {
    setIsResetDialogOpen(false);
    setAnnouncement('Reset cancelled. Current scenario unchanged.');
    window.requestAnimationFrame(() => resetButtonRef.current?.focus());
  };

  const handleConfirmReset = () => {
    const freshInputs = createInputsFromPreset(DEFAULT_PRESET_ID);
    const freshResult = runSimulation(freshInputs, 1);
    setDraft(freshResult.inputs);
    setResult(freshResult);
    setSelectedNodeId('A-medium');
    setSaveMessage(null);
    setIsResetDialogOpen(false);
    setAnnouncement(
      'Reset Tomorrow Lens to the default Exam Strategy scenario. Saved scenarios preserved.',
    );
    window.requestAnimationFrame(() => resetButtonRef.current?.focus());
  };

  const handleJumpToSaved = () => {
    document.getElementById('saved')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <Header
        savedCount={savedScenarios.length}
        resetButtonRef={resetButtonRef}
        onReset={handleRequestReset}
        onJumpToSaved={handleJumpToSaved}
      />

      <main className="main-stack">
        <Hero result={result} hasPendingChanges={hasPendingChanges} />

        <div className="container cockpit-grid">
          <DecisionLab
            draft={draft}
            hasPendingChanges={hasPendingChanges}
            sanitizationNotices={result.sanitizationNotices}
            saveMessage={saveMessage}
            onSelectPreset={handleSelectPreset}
            onChangeText={handleChangeText}
            onChangeParam={handleChangeParam}
            onExplore={handleExplore}
            onSaveScenario={() => handleSaveCurrent()}
          />

          <BranchingTimeline
            result={result}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            hasPendingChanges={hasPendingChanges}
          />
        </div>

        <div className="container">
          <OutcomeComparison result={result} />
        </div>

        <div className="container">
          <RippleEffectEngine result={result} />
        </div>

        <div className="container">
          <SavedScenariosBar
            scenarios={savedScenarios}
            storageWarning={storageWarning}
            onDismissWarning={() => setStorageWarning(null)}
            onSaveNamed={handleSaveCurrent}
            onLoadScenario={handleLoadScenario}
            onDeleteScenario={handleDeleteScenario}
          />
        </div>

        <div className="container">
          <AssumptionsPanel />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>
            <strong>Tomorrow Lens</strong> — See tomorrow before choosing today.
          </span>
          <span>
            Transparent illustrative scenario simulator · Zero external APIs · Built for
            DoraCode Mission 02
          </span>
        </div>
      </footer>

      <ResetConfirmDialog
        isOpen={isResetDialogOpen}
        savedCount={savedScenarios.length}
        currentTitle={draft.decisionTitle.trim() || result.inputs.decisionTitle}
        onCancel={handleCancelReset}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
