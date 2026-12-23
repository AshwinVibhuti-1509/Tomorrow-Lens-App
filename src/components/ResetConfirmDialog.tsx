import { useEffect, useRef } from 'react';
import { RotateCcw, X } from 'lucide-react';

interface ResetConfirmDialogProps {
  isOpen: boolean;
  savedCount: number;
  currentTitle: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ResetConfirmDialog({
  isOpen,
  savedCount,
  currentTitle,
  onCancel,
  onConfirm,
}: ResetConfirmDialogProps) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Default focus to Cancel to avoid accidental destructive Enter presses.
    cancelBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        className="dialog-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="reset-dialog-title"
        aria-describedby="reset-dialog-desc"
      >
        <div className="dialog-head">
          <div className="dialog-title-wrap">
            <span className="dialog-icon" aria-hidden="true">
              <RotateCcw size={17} />
            </span>
            <h2 id="reset-dialog-title" className="dialog-title">
              Reset active simulation?
            </h2>
          </div>

          <button
            type="button"
            className="icon-btn"
            aria-label="Close reset dialog"
            onClick={onCancel}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <p id="reset-dialog-desc" className="dialog-body">
          This restores the default <strong>Exam Strategy</strong> decision,
          alternatives, parameter sliders, and simulation results (Run #1), discarding
          unsaved changes to <strong>{currentTitle}</strong>.
        </p>

        <p className="dialog-note">
          {savedCount > 0
            ? `Your ${savedCount} saved ${savedCount === 1 ? 'scenario' : 'scenarios'} in local storage will be preserved.`
            : 'Saved scenarios stored in your browser are never deleted by reset.'}
        </p>

        <div className="dialog-actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn-outline"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onConfirm}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Confirm Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
