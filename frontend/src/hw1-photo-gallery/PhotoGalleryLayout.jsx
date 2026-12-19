import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { GALLERY_CATEGORIES, GALLERY_PHOTOS } from './galleryData.js';
import './PhotoGalleryLayout.css';

function normalizeCategory(rawCategory, categories) {
  if (!rawCategory) return 'all';
  return categories.includes(rawCategory) ? rawCategory : 'all';
}

export default function PhotoGalleryLayout({
  photos = GALLERY_PHOTOS,
  categories = GALLERY_CATEGORIES,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const dialogRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const activeCategory = normalizeCategory(searchParams.get('category'), categories);
  const selectedPhotoId = searchParams.get('photoId');

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'all') return photos;
    return photos.filter((photo) => photo.category === activeCategory);
  }, [activeCategory, photos]);

  const selectedPhoto = useMemo(() => {
    if (!selectedPhotoId) return null;
    return photos.find((photo) => photo.id === selectedPhotoId) ?? null;
  }, [photos, selectedPhotoId]);

  const hasInvalidPhotoId = Boolean(selectedPhotoId && !selectedPhoto);

  const activeIndex = useMemo(() => {
    if (!selectedPhoto) return -1;
    return filteredPhotos.findIndex((photo) => photo.id === selectedPhoto.id);
  }, [filteredPhotos, selectedPhoto]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedPhoto) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedPhoto]);

  const handleSelectCategory = (category) => {
    const next = new URLSearchParams(searchParams);
    if (category === 'all') {
      next.delete('category');
    } else {
      next.set('category', category);
    }
    next.delete('photoId');
    setSearchParams(next);
  };

  const handleOpenPhoto = (photoId, triggerEl) => {
    lastTriggerRef.current = triggerEl ?? null;
    const next = new URLSearchParams(searchParams);
    next.set('photoId', photoId);
    setSearchParams(next);
  };

  const handleCloseDialog = () => {
    if (!searchParams.has('photoId')) return;
    const next = new URLSearchParams(searchParams);
    next.delete('photoId');
    setSearchParams(next);
    lastTriggerRef.current?.focus();
  };

  const handleNavigate = (delta) => {
    if (activeIndex === -1 || filteredPhotos.length <= 1) return;
    const nextIndex = (activeIndex + delta + filteredPhotos.length) % filteredPhotos.length;
    const next = new URLSearchParams(searchParams);
    next.set('photoId', filteredPhotos[nextIndex].id);
    setSearchParams(next);
  };

  const handleDialogKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNavigate(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handleNavigate(-1);
    }
  };

  return (
    <section className="gallery-shell" aria-labelledby="gallery-heading">
      <header className="gallery-header">
        <div>
          <p className="gallery-eyebrow">HW1 · React Router v7 Deep Linking</p>
          <h1 id="gallery-heading">Photo &amp; Evidence Gallery</h1>
        </div>
        <nav className="gallery-categories" aria-label="Gallery categories">
          {categories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                className={isActive ? 'category-pill is-active' : 'category-pill'}
                aria-pressed={isActive}
                onClick={() => handleSelectCategory(category)}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            );
          })}
        </nav>
      </header>

      {hasInvalidPhotoId && (
        <div role="alert" className="gallery-alert">
          Photo with ID &ldquo;{selectedPhotoId}&rdquo; was not found. Select another exhibit below.
        </div>
      )}

      <main className="gallery-grid" aria-live="polite">
        {filteredPhotos.map((photo) => (
          <article key={photo.id} className="gallery-card">
            <button
              type="button"
              className="gallery-card-trigger"
              onClick={(event) => handleOpenPhoto(photo.id, event.currentTarget)}
              aria-label={`Open ${photo.title}`}
            >
              <div className="gallery-media">
                <img
                  src={photo.url}
                  alt={photo.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                />
              </div>
              <div className="gallery-card-body">
                <span className="gallery-badge">{photo.category}</span>
                <h2>{photo.title}</h2>
                <p>{photo.summary}</p>
              </div>
            </button>
          </article>
        ))}
      </main>

      <dialog
        ref={dialogRef}
        className="gallery-dialog"
        aria-labelledby={selectedPhoto ? 'lightbox-title' : undefined}
        onClose={handleCloseDialog}
        onKeyDown={handleDialogKeyDown}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            dialogRef.current.close();
          }
        }}
      >
        {selectedPhoto && (
          <div className="lightbox-content">
            <div className="lightbox-toolbar">
              <h2 id="lightbox-title">{selectedPhoto.title}</h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close photo dialog"
                onClick={() => dialogRef.current?.close()}
              >
                <span aria-hidden="true">&times;</span>
              </button>
            </div>

            <div className="lightbox-stage">
              <button
                type="button"
                className="icon-btn"
                aria-label="Previous photo"
                disabled={filteredPhotos.length <= 1}
                onClick={() => handleNavigate(-1)}
              >
                <span aria-hidden="true">&larr;</span>
              </button>

              <div className="lightbox-media">
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.alt}
                  width={800}
                  height={600}
                />
              </div>

              <button
                type="button"
                className="icon-btn"
                aria-label="Next photo"
                disabled={filteredPhotos.length <= 1}
                onClick={() => handleNavigate(1)}
              >
                <span aria-hidden="true">&rarr;</span>
              </button>
            </div>

            <dl className="lightbox-meta">
              <div>
                <dt>Category</dt>
                <dd>{selectedPhoto.category}</dd>
              </div>
              <div>
                <dt>Captured</dt>
                <dd>{selectedPhoto.capturedAt}</dd>
              </div>
              <div>
                <dt>Source</dt>
                <dd>{selectedPhoto.source}</dd>
              </div>
            </dl>
          </div>
        )}
      </dialog>
    </section>
  );
}
