import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import FairPlayAppealPortal from '../FairPlayAppealPortal.jsx';
import DossierView from '../DossierView.jsx';
import { useAppealSlaTimer } from '../useAppealSlaTimer.js';
import { renderHook } from '@testing-library/react';

function renderPortal(initialEntry = '/hw3/dossier/himass') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/hw3" element={<FairPlayAppealPortal />}>
          <Route path="dossier/:playerID" element={<DossierView />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe('HW3 — FairPlayAppealPortal & useAppealSlaTimer', () => {
  it('renders Himass dossier and navigates to TanVuu dossier via multi-route Outlet', async () => {
    const user = userEvent.setup();
    renderPortal('/hw3/dossier/himass');

    expect(screen.getByRole('heading', { name: /himass/i })).toBeInTheDocument();
    expect(screen.getByTestId('disproportionality-matrix')).toBeInTheDocument();

    const tanvuuLink = screen.getByRole('link', { name: /tanvuu/i });
    await user.click(tanvuuLink);

    expect(screen.getByRole('heading', { name: /tanvuu/i })).toBeInTheDocument();
    expect(tanvuuLink).toHaveClass('active');
  });

  it('renders an accessible 404 alert boundary for unknown playerID', () => {
    renderPortal('/hw3/dossier/unknown-player');

    expect(screen.getByRole('alert')).toHaveTextContent(/404/i);
    expect(screen.getByRole('alert')).toHaveTextContent(/unknown-player/i);
  });

  it('validates appeal form synchronously with useId, aria-invalid, aria-describedby, and renders semantic <dl> ShowData', async () => {
    const user = userEvent.setup();
    renderPortal('/hw3/dossier/himass');

    const reasonInput = screen.getByLabelText(/appeal reason/i);
    const evidenceInput = screen.getByLabelText(/evidence url/i);
    const matchIdInput = screen.getByLabelText(/match id/i);

    // Initially invalid via synchronous Context validation
    expect(reasonInput).toHaveAttribute('aria-invalid', 'true');
    const describedById = reasonInput.getAttribute('aria-describedby');
    expect(describedById).toBeTruthy();
    expect(document.getElementById(describedById)).toHaveAttribute('role', 'alert');

    // Fill valid values
    await user.type(matchIdInput, 'PGC-2026-M08');
    await user.type(
      reasonInput,
      'Observer replay timestamp proves zero unauthorized overlay usage during final circle.'
    );
    await user.type(evidenceInput, 'https://tribunal.example.com/evidence/himass-m08');
    await user.click(screen.getByLabelText(/confirm evidence accuracy/i));

    expect(reasonInput).toHaveAttribute('aria-invalid', 'false');
    expect(evidenceInput).toHaveAttribute('aria-invalid', 'false');

    await user.click(screen.getByRole('button', { name: /submit appeal/i }));

    const inspector = screen.getByTestId('show-data-inspector');
    expect(inspector.tagName).toBe('DL');
    expect(inspector).toHaveTextContent('PGC-2026-M08');
    expect(inspector).toHaveTextContent('himass');
  });

  it('useAppealSlaTimer stays zero-drift via absolute timestamps and visibilitychange resync', () => {
    vi.useFakeTimers();
    const startMs = new Date('2026-12-19T12:00:00Z').getTime();
    vi.setSystemTime(startMs);
    const deadlineMs = startMs + 10 * 60 * 1000; // 10 minutes from start

    const { result, unmount } = renderHook(() => useAppealSlaTimer(deadlineMs));
    expect(result.current.remainingSeconds).toBe(600);
    expect(result.current.formatted).toBe('00:10:00');

    // Simulate background tab throttling: wall clock jumps 4 minutes without interval ticks
    act(() => {
      vi.setSystemTime(startMs + 4 * 60 * 1000);
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: 'visible',
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(result.current.remainingSeconds).toBe(360);
    expect(result.current.formatted).toBe('00:06:00');

    // Cleanup should remove visibilitychange listener safely without throwing
    const removeSpy = vi.spyOn(document, 'removeEventListener');
    unmount();
    expect(removeSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    removeSpy.mockRestore();
  });

  it('computes disproportionality ratio inside useMemo matrix for both players', () => {
    renderPortal('/hw3/dossier/tanvuu');
    const matrix = screen.getByTestId('disproportionality-matrix');
    expect(matrix.tagName).toBe('DL');
    expect(matrix).toHaveTextContent(/ratio/i);
  });
});
