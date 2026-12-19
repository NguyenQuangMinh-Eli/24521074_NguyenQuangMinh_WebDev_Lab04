import { useCallback, useEffect, useState } from 'react';

function formatDuration(totalSeconds) {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds].map((v) => String(v).padStart(2, '0')).join(':');
}

export function useAppealSlaTimer(deadlineMs, { onResync } = {}) {
  const computeRemaining = useCallback(() => {
    return Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000));
  }, [deadlineMs]);

  const [remainingSeconds, setRemainingSeconds] = useState(computeRemaining);

  useEffect(() => {
    const syncNow = () => {
      setRemainingSeconds(computeRemaining());
      if (onResync) onResync();
    };

    // Sync immediately when deadline changes
    setRemainingSeconds(computeRemaining());

    const intervalId = window.setInterval(() => {
      setRemainingSeconds(computeRemaining());
    }, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncNow();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [computeRemaining, onResync]);

  return {
    remainingSeconds,
    isExpired: remainingSeconds === 0,
    formatted: formatDuration(remainingSeconds),
  };
}
