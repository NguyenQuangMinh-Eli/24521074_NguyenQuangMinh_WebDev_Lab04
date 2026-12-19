import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import PhotoGalleryLayout from '../PhotoGalleryLayout.jsx';
import { GALLERY_PHOTOS } from '../galleryData.js';

function LocationSpy() {
  const location = useLocation();
  return <output data-testid="location-spy">{location.pathname}{location.search}</output>;
}

function renderGallery(initialEntry = '/hw1') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path="/hw1"
          element={
            <>
              <PhotoGalleryLayout photos={GALLERY_PHOTOS} />
              <LocationSpy />
            </>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

beforeAll(() => {
  // jsdom does not implement HTMLDialogElement modal methods natively
  HTMLDialogElement.prototype.showModal = vi.fn(function showModal() {
    this.setAttribute('open', '');
  });
  HTMLDialogElement.prototype.close = vi.fn(function close() {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  });
});

describe('HW1 — PhotoGalleryLayout (Contract & Fail Tests)', () => {
  it('renders category navigation and all gallery photos by default', () => {
    renderGallery('/hw1');

    const nav = screen.getByRole('navigation', { name: /gallery categories/i });
    expect(within(nav).getByRole('button', { name: /^all$/i })).toHaveAttribute('aria-pressed', 'true');
    expect(within(nav).getByRole('button', { name: /evidence/i })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /arena/i })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: /players/i })).toBeInTheDocument();

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(GALLERY_PHOTOS.length);

    // Every image must have descriptive alt text
    for (const img of screen.getAllByRole('img')) {
      expect(img.getAttribute('alt')?.trim().length).toBeGreaterThan(0);
    }
  });

  it('filters photos via useSearchParams when a category is selected', async () => {
    const user = userEvent.setup();
    renderGallery('/hw1');

    const evidenceBtn = screen.getByRole('button', { name: /evidence/i });
    await user.click(evidenceBtn);

    expect(screen.getByTestId('location-spy')).toHaveTextContent('/hw1?category=evidence');
    expect(evidenceBtn).toHaveAttribute('aria-pressed', 'true');

    const expectedCount = GALLERY_PHOTOS.filter((p) => p.category === 'evidence').length;
    expect(screen.getAllByRole('article')).toHaveLength(expectedCount);
  });

  it('supports deep linking directly to a category and photoId via URL', () => {
    const target = GALLERY_PHOTOS.find((p) => p.category === 'evidence');
    renderGallery(`/hw1?category=evidence&photoId=${target.id}`);

    const dialog = screen.getByRole('dialog', { hidden: false });
    expect(dialog.tagName).toBe('DIALOG');
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
    expect(within(dialog).getByRole('heading', { name: target.title })).toBeInTheDocument();

    // Semantic <dl>/<dt>/<dd> metadata inside dialog
    expect(dialog.querySelector('dl')).not.toBeNull();
    expect(dialog.querySelectorAll('dt').length).toBeGreaterThanOrEqual(3);
    expect(dialog.querySelectorAll('dd').length).toBeGreaterThanOrEqual(3);
  });

  it('preserves category param when opening and closing the lightbox dialog', async () => {
    const user = userEvent.setup();
    const target = GALLERY_PHOTOS.find((p) => p.category === 'arena');
    renderGallery('/hw1?category=arena');

    const openBtn = screen.getByRole('button', { name: new RegExp(target.title, 'i') });
    await user.click(openBtn);

    expect(screen.getByTestId('location-spy')).toHaveTextContent(
      `/hw1?category=arena&photoId=${target.id}`
    );

    const closeBtn = screen.getByRole('button', { name: /close photo dialog/i });
    await user.click(closeBtn);

    expect(HTMLDialogElement.prototype.close).toHaveBeenCalled();
    expect(screen.getByTestId('location-spy')).toHaveTextContent('/hw1?category=arena');
    expect(screen.getByTestId('location-spy').textContent).not.toContain('photoId=');
  });

  it('syncs URL when native dialog fires close event (e.g. Escape key)', () => {
    const target = GALLERY_PHOTOS[0];
    renderGallery(`/hw1?photoId=${target.id}`);

    const dialog = screen.getByRole('dialog');
    fireEvent(dialog, new Event('close'));

    expect(screen.getByTestId('location-spy')).toHaveTextContent('/hw1');
    expect(screen.getByTestId('location-spy').textContent).not.toContain('photoId=');
  });

  it('exposes WCAG 2.2 AA aria-labels on icon-only lightbox controls and navigates prev/next', async () => {
    const user = userEvent.setup();
    const evidencePhotos = GALLERY_PHOTOS.filter((p) => p.category === 'evidence');
    renderGallery(`/hw1?category=evidence&photoId=${evidencePhotos[0].id}`);

    expect(screen.getByRole('button', { name: /close photo dialog/i })).toBeInTheDocument();
    const prevBtn = screen.getByRole('button', { name: /previous photo/i });
    const nextBtn = screen.getByRole('button', { name: /next photo/i });

    await user.click(nextBtn);
    expect(screen.getByTestId('location-spy')).toHaveTextContent(
      `/hw1?category=evidence&photoId=${evidencePhotos[1].id}`
    );

    await user.click(prevBtn);
    expect(screen.getByTestId('location-spy')).toHaveTextContent(
      `/hw1?category=evidence&photoId=${evidencePhotos[0].id}`
    );
  });

  it('shows an accessible alert and does not crash for an invalid photoId', () => {
    HTMLDialogElement.prototype.showModal.mockClear();
    renderGallery('/hw1?photoId=non-existent-id');

    expect(HTMLDialogElement.prototype.showModal).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/not found/i);
  });
});
