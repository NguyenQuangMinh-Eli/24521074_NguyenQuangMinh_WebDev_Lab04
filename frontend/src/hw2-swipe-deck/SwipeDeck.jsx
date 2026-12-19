import { useMemo, useRef, useState } from 'react';
import { computeSwipeScore } from './swipeScore.js';
import { useSwipeProfiles } from './useSwipeProfiles.js';
import './SwipeDeck.css';

const DIRECTION_TO_TYPE = {
  right: 'LIKE',
  left: 'PASS',
  up: 'SUPER_LIKE',
};

const SWIPE_THRESHOLD_PX = 50;

export default function SwipeDeck({ profiles: initialProfiles, onSwipe }) {
  const { profiles, loading } = useSwipeProfiles(initialProfiles);
  const [history, setHistory] = useState([]);
  const [syncError, setSyncError] = useState(null);
  const startPosRef = useRef(null);

  // Derived active card and asymmetric score computed synchronously during render (zero useEffect)
  const currentIndex = history.length;
  const activeProfile = profiles[currentIndex] ?? null;
  const score = useMemo(() => computeSwipeScore(history), [history]);

  const recordSwipe = async (direction) => {
    if (!activeProfile) return;
    const type = DIRECTION_TO_TYPE[direction];
    if (!type) return;

    const entry = {
      profileId: activeProfile._id ?? activeProfile.id ?? activeProfile.name,
      profileName: activeProfile.name,
      direction,
      type,
      timestamp: Date.now(),
    };

    // Immutable LIFO push
    setHistory((prev) => [...prev, entry]);
    setSyncError(null);

    if (onSwipe) {
      onSwipe(entry);
      return;
    }

    try {
      const res = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: entry.profileId,
          direction: entry.direction,
          type: entry.type,
        }),
      });
      if (!res.ok) {
        setSyncError(`Sync warning: HTTP ${res.status}`);
      }
    } catch {
      // Offline mode keeps local LIFO stack responsive
    }
  };

  // Immutable LIFO pop
  const undoLastSwipe = () => {
    setHistory((prev) => prev.slice(0, -1));
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      recordSwipe('left');
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      recordSwipe('right');
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      recordSwipe('up');
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      undoLastSwipe();
    }
  };

  const handlePointerDown = (event) => {
    startPosRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event) => {
    if (!startPosRef.current) return;
    const dx = event.clientX - startPosRef.current.x;
    startPosRef.current = null;

    if (dx > SWIPE_THRESHOLD_PX) {
      recordSwipe('right');
    } else if (dx < -SWIPE_THRESHOLD_PX) {
      recordSwipe('left');
    }
  };

  const handlePointerCancel = () => {
    startPosRef.current = null;
  };

  return (
    <section
      className="swipe-shell"
      aria-labelledby="swipe-heading"
      data-testid="swipe-deck-region"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <header className="swipe-header">
        <div>
          <p className="swipe-eyebrow">HW2 · Full-Stack Swipe Engine</p>
          <h1 id="swipe-heading">Hẹn Hò Nhưng Không Yêu</h1>
        </div>
        <dl className="swipe-metrics">
          <div>
            <dt>Score</dt>
            <dd data-testid="swipe-score">{score}</dd>
          </div>
          <div>
            <dt>Swiped</dt>
            <dd>
              {history.length} / {profiles.length}
            </dd>
          </div>
        </dl>
      </header>

      <p className="swipe-hint">
        Keyboard: <strong>&larr;</strong> Pass (-5), <strong>&rarr;</strong> Like (+10),{' '}
        <strong>&uarr;</strong> Super (+20), <strong>Backspace</strong> Undo. Or drag card left/right (&gt;50px).
      </p>

      {syncError && (
        <div role="status" className="swipe-notice">
          {syncError}
        </div>
      )}

      <div className="swipe-stage">
        {loading ? (
          <div className="swipe-empty" aria-busy="true" aria-live="polite">
            Loading profiles...
          </div>
        ) : activeProfile ? (
          <article
            className="swipe-card"
            data-testid="active-swipe-card"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
          >
            <div className="swipe-card-banner" aria-hidden="true">
              {activeProfile.name.slice(0, 1)}
            </div>
            <div className="swipe-card-body">
              <h2>
                {activeProfile.name}, {activeProfile.age}
              </h2>
              <p className="swipe-role">{activeProfile.role}</p>
              <p className="swipe-bio">{activeProfile.bio}</p>
              {Array.isArray(activeProfile.tags) && activeProfile.tags.length > 0 && (
                <ul className="swipe-tags" aria-label="Profile interests">
                  {activeProfile.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ) : (
          <div className="swipe-empty" role="status">
            <h2>No more profiles</h2>
            <p>Final derived score: {score}. Press Backspace or Undo to review the stack.</p>
          </div>
        )}
      </div>

      <div className="swipe-actions" role="group" aria-label="Swipe actions">
        <button
          type="button"
          className="swipe-btn swipe-btn-pass"
          aria-label="Pass profile"
          disabled={!activeProfile}
          onClick={() => recordSwipe('left')}
        >
          <span aria-hidden="true">&times;</span>
        </button>
        <button
          type="button"
          className="swipe-btn swipe-btn-undo"
          aria-label="Undo last swipe"
          disabled={history.length === 0}
          onClick={undoLastSwipe}
        >
          <span aria-hidden="true">&#8630;</span>
        </button>
        <button
          type="button"
          className="swipe-btn swipe-btn-super"
          aria-label="Super like profile"
          disabled={!activeProfile}
          onClick={() => recordSwipe('up')}
        >
          <span aria-hidden="true">&#9733;</span>
        </button>
        <button
          type="button"
          className="swipe-btn swipe-btn-like"
          aria-label="Like profile"
          disabled={!activeProfile}
          onClick={() => recordSwipe('right')}
        >
          <span aria-hidden="true">&hearts;</span>
        </button>
      </div>
    </section>
  );
}
