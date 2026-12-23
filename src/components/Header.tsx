import type { RefObject } from 'react';
import { Archive, RotateCcw } from 'lucide-react';

interface HeaderProps {
  savedCount: number;
  resetButtonRef?: RefObject<HTMLButtonElement | null>;
  onReset: () => void;
  onJumpToSaved: () => void;
}

export function TomorrowLensLogo() {
  return (
    <svg
      className="brand-logo"
      viewBox="0 0 36 36"
      width="34"
      height="34"
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="9"
        className="brand-logo-frame"
      />
      <circle cx="18" cy="18" r="10.5" className="brand-logo-ring" />
      <circle cx="18" cy="18" r="6.2" className="brand-logo-inner-ring" />
      <path
        d="M18 5.5V9M18 27V30.5M5.5 18H9M27 18H30.5"
        className="brand-logo-tick"
      />
      <path d="M18 18L26.5 12.2M18 18L26.5 23.8" className="brand-logo-ray" />
      <circle cx="18" cy="18" r="2.8" className="brand-logo-core" />
    </svg>
  );
}

export function Header({
  savedCount,
  resetButtonRef,
  onReset,
  onJumpToSaved,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand" aria-label="Tomorrow Lens home">
          <TomorrowLensLogo />
          <div className="brand-text">
            <span className="brand-name">Tomorrow Lens</span>
            <span className="brand-badge">Model v0.2 · Local Simulator</span>
          </div>
        </a>

        <nav className="header-nav" aria-label="Section navigation">
          <a href="#laboratory">Lab</a>
          <a href="#timeline">Timeline</a>
          <a href="#comparison">Comparison</a>
          <a href="#ripples">Ripple Engine</a>
          <a href="#assumptions">Assumptions</a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onJumpToSaved}
            aria-label={`Jump to saved scenarios (${savedCount} saved)`}
          >
            <Archive size={15} aria-hidden="true" />
            <span className="hide-xs">Saved</span>
            <span className="count-pill">{savedCount}</span>
          </button>

          <button
            ref={resetButtonRef}
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onReset}
            title="Reset scenario inputs and simulation to defaults"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}
